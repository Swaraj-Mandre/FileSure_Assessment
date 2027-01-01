// Step 1 of a name search: work out which real words the person meant.
import { edits, sound } from './text'

export type Matches = Map<string, number> // word used in company names -> how close, 0 to 1

/** One word as typed (or two typed words that are really one) and what it could mean. */
export interface Term {
  typed: string
  matches: Matches
  guessed: boolean // true when we had to correct the spelling
}

/** Longer words may have more mistakes. One or two letters must be right. */
const allowedEdits = (length: number) => (length <= 2 ? 0 : length <= 5 ? 1 : length <= 9 ? 2 : 3)

function spelling(typed: string, word: string): number {
  const close = (a: string, b: string) => {
    if (a.length === 3 && a[0] !== b[0]) return 0 // "ago" may mean Agro, but never a word starting differently
    const { whole } = edits(a, b)
    return whole <= allowedEdits(a.length) ? 1 - whole / Math.max(a.length, b.length) : 0
  }
  const { start } = edits(typed, word)
  const unfinished = typed.length >= 5 && start <= 1 ? 0.7 * (1 - start / typed.length) : 0
  return Math.max(close(typed, word), 0.95 * close(sound(typed), sound(word)), unfinished)
}

/** Exact words win. Then words that start this way. Only then, corrected spellings. */
export function lookUp(typed: string, vocabulary: Iterable<string>): Term {
  const words = [...vocabulary]
  if (words.includes(typed)) return { typed, matches: new Map([[typed, 1]]), guessed: false }

  const starts = words.filter((word) => word.startsWith(typed))
  if (starts.length) {
    const matches = new Map(starts.map((word) => [word, 0.75 + (0.2 * typed.length) / word.length]))
    return { typed, matches, guessed: false }
  }

  const scored = words.map((word) => [word, spelling(typed, word)] as const)
  const best = Math.max(0, ...scored.map(([, score]) => score))
  return { typed, guessed: true, matches: new Map(scored.filter(([, s]) => s > 0 && s >= best - 0.05)) }
}

const closeness = (term: Term) => Math.max(0, ...term.matches.values())

/** Reads all typed words, joining "Blue Peak" and splitting "manthanlogistics" when that fits better. */
export function readTerms(typed: string[], vocabulary: Iterable<string>): Term[] {
  const words = [...vocabulary]
  const terms: Term[] = []
  for (let i = 0; i < typed.length; i++) {
    const one = lookUp(typed[i], words)

    if (i + 1 < typed.length) {
      const next = lookUp(typed[i + 1], words)
      const joined = lookUp(typed[i] + typed[i + 1], words)
      const needed = !joined.guessed || !one.matches.size || !next.matches.size
      if (needed && closeness(joined) > (closeness(one) + closeness(next)) / 2) {
        terms.push({ ...joined, typed: `${typed[i]} ${typed[i + 1]}` })
        i++
        continue
      }
    }

    terms.push(...(one.matches.size ? [one] : (split(typed[i], words) ?? [one])))
  }
  return terms
}

function split(typed: string, words: string[]): Term[] | null {
  let best: Term[] | null = null
  const fit = (pair: Term[] | null) => (pair ? closeness(pair[0]) + closeness(pair[1]) : 1.4)
  for (let at = 4; at <= typed.length - 4; at++) {
    const pair = [lookUp(typed.slice(0, at), words), lookUp(typed.slice(at), words)]
    if (pair.every((term) => term.matches.size) && fit(pair) > fit(best)) best = pair
  }
  return best
}
