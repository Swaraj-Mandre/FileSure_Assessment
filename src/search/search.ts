// The search engine. Plain functions: no page, no network, so it can be tested alone.
import { findByNumber, readNumber } from './number'
import { toWords } from './text'
import type { Company, Filters, Group, SearchResult, Status, Suggestion } from './types'
import { lookUp, readTerms, type Term } from './words'

const MAX_LENGTH = 120
/** These words help to rank, but a company is never ruled out for not having them. */
const ENDINGS = new Set(['private', 'limited'])
const OPTIONAL = new Set([...ENDINGS, 'india'])
/** Order inside a group of same-name companies. */
const STATUS_ORDER: Status[] = ['Active', 'Under Liquidation', 'Amalgamated', 'Strike Off']

interface Entry { company: Company; text: string; words: string[]; old: boolean }
interface Match { company: Company; text: string; old: boolean; score: number }

export interface Index {
  companies: Company[]
  entries: Entry[]
  /** Every word used in a name, with its weight. Rare words weigh more than common ones. */
  weights: Map<string, number>
}

export function buildIndex(companies: Company[]): Index {
  const entries = companies.flatMap((company): Entry[] => {
    const now = { company, text: company.name, words: toWords(company.name), old: false }
    if (!company.oldName) return [now]
    return [now, { company, text: company.oldName, words: toWords(company.oldName), old: true }]
  })
  const uses = new Map<string, number>()
  for (const { words } of entries) for (const word of new Set(words)) uses.set(word, (uses.get(word) ?? 0) + 1)
  const weights = new Map([...uses].map(([word, count]) => [word, 0.1 + Math.log(entries.length / count)]))
  return { companies, entries, weights }
}

export function search(index: Index, query: string, filters: Filters): SearchResult {
  const text = query.trim().slice(0, MAX_LENGTH)
  const number = readNumber(text)
  const result = !text ? browse(index) : number ? byNumber(index, number) : byName(index, text)
  return { ...applyFilters(result, filters), cut: query.trim().length > MAX_LENGTH }
}

interface Found {
  kind: SearchResult['kind']
  matches: Match[]
  terms: Term[]
  hint: string | null
  missedState: string | null
  nearNumber: boolean
  suggestions: Suggestion[]
}
const found = (kind: Found['kind'], matches: Match[], rest: Partial<Found> = {}): Found =>
  ({ kind, matches, terms: [], hint: null, missedState: null, nearNumber: false, suggestions: [], ...rest })

const asMatch = (company: Company): Match => ({ company, text: company.name, old: false, score: 1 })

const browse = (index: Index) => found('all', index.companies.map(asMatch))

function byNumber(index: Index, number: string): Found {
  const { found: companies, near } = findByNumber(index.companies, number)
  return found('number', companies.map(asMatch), { nearNumber: near && companies.length > 0 })
}

function byName(index: Index, text: string): Found {
  const { words, hint, isState, fits } = takeHint(index, toWords(text))
  const terms = readTerms(words, index.weights.keys())
  const all = words.length ? matchNames(index, terms) : hint ? index.companies.map(asMatch) : []

  const narrowed = hint ? all.filter((match) => fits(match.company)) : all
  const matches = narrowed.length ? narrowed : all
  return found('name', matches, {
    terms,
    hint: narrowed.length ? hint : null,
    missedState: isState && all.length && !narrowed.length ? hint : null,
    suggestions: matches.length ? [] : suggest(index, terms),
  })
}

/** Takes a state or a year out of the typed words: "Everline Agro 1987", "Manthan Logistics Kerala". */
function takeHint(index: Index, words: string[]) {
  const text = ` ${words.join(' ')} `
  for (const state of new Set(index.companies.map((company) => company.state))) {
    const part = ` ${state.toLowerCase()} `
    if (text.includes(part)) {
      return { words: toWords(text.replace(part, ' ')), hint: state, isState: true, fits: (c: Company) => c.state === state }
    }
  }
  const year = words.find((word) => /^(19|20)\d\d$/.test(word)) ?? null
  const rest = words.filter((word) => word !== year)
  return { words: rest, hint: year, isState: false, fits: (c: Company) => c.incorporated.startsWith(year ?? '') }
}

/** Keeps each company whose current or old name has every typed word, and scores how well it fits. */
function matchNames(index: Index, terms: Term[]): Match[] {
  const weigh = (term: Term) => Math.max(...[...term.matches.keys()].map((word) => index.weights.get(word)!))
  if (terms.some((term) => !term.matches.size)) return []
  const totalWeight = terms.reduce((sum, term) => sum + weigh(term), 0)
  // "Private" and "Limited" only count if the person typed one of them.
  const typedEnding = terms.some((term) => [...ENDINGS].some((ending) => term.matches.has(ending)))
  const length = (words: string[]) => (typedEnding ? words : words.filter((word) => !ENDINGS.has(word))).length

  const best = new Map<string, Match>()
  for (const { company, text, words, old } of index.entries) {
    let score = 0
    let fits = true
    for (const term of terms) {
      const closest = Math.max(0, ...words.map((word) => term.matches.get(word) ?? 0))
      const optional = [...term.matches.keys()].every((word) => OPTIONAL.has(word))
      if (!closest && !optional) { fits = false; break }
      score += closest * weigh(term)
    }
    if (!fits) continue
    // A name with extra words the person did not type is a slightly worse fit.
    score = score / totalWeight - 0.01 * Math.max(0, length(words) - terms.length)
    if (score > (best.get(company.id)?.score ?? -1)) best.set(company.id, { company, text, old, score })
  }
  return [...best.values()]
}

/** Nothing matched. Offer shorter searches that do work. */
function suggest(index: Index, terms: Term[]): Suggestion[] {
  const tries = terms.filter((term) => term.typed.length >= 3).flatMap((term) => {
    const close = term.matches.size ? [...term.matches] : [...lookUp(term.typed.slice(0, 4), index.weights.keys()).matches]
    return close.filter(([word]) => !OPTIONAL.has(word)).sort((a, b) => b[1] - a[1]).slice(0, 2)
  })
  return [...new Set(tries.map(([word]) => word))].slice(0, 3).map((word) => ({
    query: word[0].toUpperCase() + word.slice(1),
    count: matchNames(index, [lookUp(word, index.weights.keys())]).length,
  }))
}

function applyFilters({ matches, terms, ...rest }: Found, filters: Filters): Omit<SearchResult, 'cut'> {
  const inState = (match: Match) => !filters.state || match.company.state === filters.state
  const inStatus = (match: Match) => !filters.status || match.company.status === filters.status
  const shown = matches.filter((match) => inState(match) && inStatus(match))

  const now = group(shown.filter((match) => !match.old), rest.kind === 'all')
  const before = group(shown.filter((match) => match.old))
  return {
    ...rest,
    now,
    before,
    beforeFirst: before.length > 0 && before[0].score > (now[0]?.score ?? 0),
    total: shown.length,
    corrections: terms.filter((term) => term.guessed && term.matches.size).map((term) => ({
      typed: term.typed,
      read: [...term.matches].sort((a, b) => b[1] - a[1]).map(([word]) => word).join(' or '),
    })),
    matched: new Set(terms.flatMap((term) => [...term.matches.keys()])),
    hidden: matches.filter((match) => !shown.includes(match)).map((match) => match.company),
    stateCounts: count(matches.filter(inStatus), (match) => match.company.state),
    statusCounts: count(matches.filter(inState), (match) => match.company.status),
  }
}

function count<T>(matches: Match[], key: (match: Match) => T): Map<T, number> {
  const counts = new Map<T, number>()
  for (const match of matches) counts.set(key(match), (counts.get(key(match)) ?? 0) + 1)
  return counts
}

/**
 * Puts same-name companies together: best fit first, and Active companies first inside each group.
 * Names count as the same when their words are the same, so "X (India) Pvt Ltd" joins "X India Private Limited".
 */
function group(matches: Match[], aToZ = false): Group[] {
  const groups = new Map<string, Group>()
  for (const { company, text, score } of matches) {
    const key = toWords(text).join(' ')
    const entry = groups.get(key) ?? { name: text, score, companies: [] }
    entry.companies.push(company)
    groups.set(key, entry)
  }
  const rank = (company: Company) => STATUS_ORDER.indexOf(company.status)
  const list = [...groups.values()]
  for (const { companies } of list) {
    companies.sort((a, b) => rank(a) - rank(b) || b.incorporated.localeCompare(a.incorporated))
  }
  const points = (entry: Group) => Math.round(entry.score * 1000)
  return list.sort((a, b) =>
    points(b) - points(a) ||
    (aToZ ? 0 : rank(a.companies[0]) - rank(b.companies[0])) ||
    a.name.localeCompare(b.name))
}
