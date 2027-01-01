import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, test } from 'vitest'
import { Results } from '../src/components/Results'
import data from '../src/data/companies.json'
import { formatDate, formatRupees } from '../src/format'
import { buildIndex, search } from '../src/search/search'
import { toWords } from '../src/search/text'
import type { Company, Filters } from '../src/search/types'
import { nothing, queries } from './queries'

const companies = data as Company[]
const index = buildIndex(companies)
const none: Filters = { state: null, status: null }
const find = (typed: string, filters: Partial<Filters> = {}) => search(index, typed, { ...none, ...filters })
const ids = (groups: { companies: Company[] }[]) => groups.flatMap((g) => g.companies.map((c) => c.id))
const same = (a: string, b: string) => toWords(a).join(' ') === toWords(b).join(' ')
const firstName = (typed: string) => find(typed).now[0]?.name

describe('the whole list', () => {
  test('every exact name puts that name first, with every company that shares it', () => {
    for (const company of companies) {
      const top = find(company.name).now[0]
      expect(same(top.name, company.name), company.name).toBe(true)
      const expected = companies.filter((c) => same(c.name, company.name)).map((c) => c.id)
      expect(ids([top]).sort()).toEqual(expected.sort())
    }
  })

  test('every old name finds its company, marked as an old name, in the first group', () => {
    for (const company of companies.filter((c) => c.oldName)) {
      const { before } = find(company.oldName!)
      expect(same(before[0].name, company.oldName!), company.oldName!).toBe(true)
      expect(before[0].companies.map((c) => c.id)).toContain(company.id)
    }
  })

  test('every company number finds exactly one company: whole, or just the last 6 digits', () => {
    for (const { id } of companies) {
      expect(ids(find(id).now)).toEqual([id])
      expect(ids(find(id.slice(-6)).now)).toEqual([id])
    }
  })

  test('every company number still works with one wrong character', () => {
    // A different place for each company, so all 21 places are covered. ALL=1 tries every place for every company.
    for (const [i, { id }] of companies.entries()) {
      for (const at of process.env.ALL ? id.split('').keys() : [i % id.length]) {
        const wrong = id.slice(0, at) + (id[at] === '7' ? '4' : '7') + id.slice(at + 1)
        expect(ids(find(wrong).now), wrong).toEqual([id])
      }
    }
  }, 120_000)
})

describe.each(Object.entries(queries))('%s', (_, list) => {
  test.each(list)('$typed', ({ typed, want, old }) => {
    const { now, before } = find(typed)
    expect((old ? before : now)[0]?.name ?? 'nothing').toMatch(new RegExp(`^${want}`))
  })
})

describe('not in the list', () => {
  test.each(nothing)('%s finds nothing', (typed) => {
    const result = find(typed)
    expect([...result.now, ...result.before].map((g) => g.name)).toEqual([])
  })
  test('a real word next to an unknown one is offered as a next step', () => {
    expect(find('Mahindra Logistics').suggestions.map((s) => s.query)).toContain('Logistics')
  })
  test('nonsense gets no suggestions, even with a stray "a" in it', () => {
    expect(find('zzkkqq is a wwxxyy').suggestions).toEqual([])
  })
  test('two real words that never go together are both offered', () => {
    const missing = find('Nilgirica Xylophones')
    expect(missing.total).toBe(0)
    expect(missing.suggestions[0]).toEqual({ query: 'Nilgirica', count: expect.any(Number) })
  })
})

describe('company numbers', () => {
  test.each([
    ['u60537gj1991ptc129866', 'small letters'],
    ['U60537 GJ 1991 PTC 129866', 'spaces'],
    ['CIN: U60537GJ1991PTC129866', 'pasted with a label'],
    ['U6O537GJI99IPTCI29866', 'letter O and I instead of 0 and 1'],
    ['U60537GJ1991PTC12986', 'last digit missing'],
    ['U60537GJ1919PTC129866', 'two digits swapped'],
  ])('%s (%s)', (typed) => expect(ids(find(typed).now)).toEqual(['U60537GJ1991PTC129866']))

  test('a number that is not there finds nothing', () => expect(find('U99999ZZ1900PTC999999').total).toBe(0))
  test('a near number is marked as near, never as exact', () => {
    expect(find('U60537GJ1991PTC129867').nearNumber).toBe(true)
    expect(find('U60537GJ1991PTC129866').nearNumber).toBe(false)
  })
})

describe('telling companies apart', () => {
  test('no two companies look the same on the page (name, state and full date)', () => {
    expect(new Set(companies.map((c) => `${c.name}|${c.state}|${c.incorporated}`)).size).toBe(companies.length)
  })
  test('Active companies come first inside every group', () => {
    for (const { name } of companies) {
      const list = find(name).now[0].companies.map((c) => c.status === 'Active')
      expect(list).toEqual([...list].sort((a, b) => Number(b) - Number(a)))
    }
  })
  test('when the ending is not typed, the name with an Active company comes first', () => {
    for (const { name } of companies) {
      const groups = find(toWords(name).slice(0, 2).join(' ')).now.filter((g) => !toWords(g.name).includes('india'))
      const active = groups.map((g) => g.companies[0].status === 'Active')
      expect(active, name).toEqual([...active].sort((a, b) => Number(b) - Number(a)))
    }
  })
  test('no company is listed twice', () => {
    for (const typed of ['harbourly', 'india', 'foods', 'limited', 'e', '']) {
      const { now, before } = find(typed)
      const list = [...ids(now), ...ids(before)]
      expect(new Set(list).size).toBe(list.length)
    }
  })
  test('a state or year typed with the name narrows the list', () => {
    expect(find('Everline Agro 1987 ').now[0].companies.every((c) => c.incorporated.startsWith('1987'))).toBe(true)
    expect(find('Manthan Logistics Kerala').now.flatMap((g) => g.companies).every((c) => c.state === 'Kerala')).toBe(true)
  })
})

describe('a state typed with the name', () => {
  const page = (typed: string) => renderToStaticMarkup(
    createElement(Results, { result: find(typed), filters: none, onState: () => {}, onClearFilters: () => {} }))

  test('no match there: says so, and keeps the matches from other states', () => {
    const result = find('Manthan Logistics Gujarat')
    expect(result.missedState).toBe('Gujarat')
    expect(ids(result.now)).toEqual(ids(find('Manthan Logistics').now))
    expect(result.total).toBe(7)
    expect(result.stateCounts.has('Gujarat')).toBe(false)
  })
  test('no match there: the page never shows the others as if they were in that state', () => {
    const html = page('Manthan Logistics Gujarat')
    expect(html).toContain('No matches in Gujarat')
    expect(html).toContain('Matches in other states')
    expect(html).not.toContain('7 matches')
    expect(html).not.toContain('Know the state?')
  })
  test('a match there: shows exactly those companies, as before', () => {
    const result = find('Manthan Logistics Kerala')
    const expected = companies.filter((c) => c.name.startsWith('Manthan Logistics') && c.state === 'Kerala')
    expect(expected.length).toBe(1)
    expect(ids(result.now)).toEqual(expected.map((c) => c.id))
    expect(result.hint).toBe('Kerala')
    expect(result.missedState).toBe(null)
    expect(page('Manthan Logistics Kerala')).toContain('1 match<')
    expect(page('Manthan Logistics Kerala')).not.toContain('other states')
  })
  test('every name with every state: only companies from there, or a clear "none there"', () => {
    const states = [...new Set(companies.map((c) => c.state))]
    for (const name of new Set(companies.map((c) => c.name))) {
      for (const state of states) {
        const { stateCounts, missedState } = find(`${name} ${state}`)
        const onlyThere = stateCounts.size === 1 && stateCounts.has(state)
        expect(missedState, `${name} ${state}`).toBe(onlyThere ? null : state)
        if (missedState) expect(stateCounts.has(state)).toBe(false)
      }
    }
  }, 120_000)
  test('the state filter stays strict, with or without a typed state', () => {
    for (const typed of ['Manthan Logistics', 'Manthan Logistics Gujarat', 'Manthan Logistics Kerala']) {
      expect(find(typed, { state: 'Gujarat' }).total, typed).toBe(0)
    }
    expect(find('Manthan Logistics', { state: 'Gujarat' }).missedState).toBe(null)
    expect(find('Manthan Logistics', { state: 'Kerala' }).total).toBe(1)
  })
})

describe('filters', () => {
  test('matches hidden by a filter are reported, not lost', () => {
    const all = find('Manthan Logistics').total
    const filtered = find('Manthan Logistics', { state: 'Gujarat' })
    expect(filtered.total).toBe(0)
    expect(filtered.hidden.length).toBe(all)
  })
  test('state and status work together, and the counts add up', () => {
    const result = find('', { state: 'Kerala', status: 'Active' })
    const expected = companies.filter((c) => c.state === 'Kerala' && c.status === 'Active').length
    expect(result.total).toBe(expected)
    expect(result.stateCounts.get('Kerala')).toBe(expected)
    expect(result.statusCounts.get('Active')).toBe(expected)
  })
})

describe('odd input', () => {
  test('empty or spaces shows the whole list', () => expect(find('   ').total).toBe(600))
  test('very long text is cut, still answered, and says so', () => {
    const start = performance.now()
    const result = find('Manthan Logistics ' + 'x'.repeat(100_000))
    expect(result.cut).toBe(true)
    expect(performance.now() - start).toBeLessThan(200)
  })
  test('a guess is always reported as a guess', () => {
    expect(find('Vasundhara Chemicals').corrections).toEqual([{ typed: 'vasundhara', read: 'vasundhra' }])
    expect(find('Vasundhra Chemicals').corrections).toEqual([])
  })
  test('firstName works for a single letter', () => expect(firstName('v')).toMatch(/^Vasundhra/))
})

test('dates and amounts read the same way everywhere', () => {
  expect(formatDate('2005-09-16')).toBe('16 Sep 2005')
  expect(formatDate('2014-05-09')).toBe('9 May 2014')
  expect(formatRupees(14200000)).toBe('₹1.42 crore')
  expect(formatRupees(600000)).toBe('₹6 lakh')
})
