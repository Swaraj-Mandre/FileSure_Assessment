// Runs the same searches through our engine and through Fuse.js, a popular ready-made library.
// Run it with: npm run compare
import Fuse from 'fuse.js'
import { test } from 'vitest'
import data from '../src/data/companies.json'
import { buildIndex, search } from '../src/search/search'
import { toWords } from '../src/search/text'
import type { Company } from '../src/search/types'
import { nothing, queries } from './queries'

const companies = data as Company[]
const index = buildIndex(companies)
const keys = ['name', 'oldName', 'id']
const fuse = new Fuse(companies, { keys })
const tuned = new Fuse(companies, { keys, threshold: 0.4, ignoreLocation: true })

type Engine = (typed: string) => { name?: string; oldName?: string | null }
const engines: Record<string, Engine> = {
  ours: (typed) => {
    const { now, before } = search(index, typed, { state: null, status: null })
    return { name: now[0]?.name, oldName: before[0]?.name }
  },
  'Fuse.js default': (typed) => fuse.search(typed)[0]?.item ?? {},
  'Fuse.js tuned': (typed) => tuned.search(typed)[0]?.item ?? {},
}

// One random mistake in each of the first two words of all 600 names. Same mistakes on every run.
// SEED=5 npm run compare tries different mistakes.
let seed = Number(process.env.SEED ?? 2027)
const random = (max: number) => (seed = (seed * 48271) % 2147483647) % max
function mistake(word: string) {
  const at = 1 + random(word.length - 2)
  const letter = 'abcdefghijklmnopqrstuvwxyz'[random(26)]
  return [
    word.slice(0, at) + word.slice(at + 1),
    word.slice(0, at) + letter + word.slice(at),
    word.slice(0, at) + letter + word.slice(at + 1),
    word.slice(0, at) + word[at + 1] + word[at] + word.slice(at + 2),
  ][random(4)]
}
const firstTwo = (name = '') => toWords(name).slice(0, 2).join(' ')
const random600 = companies.map((c) => ({ typed: toWords(c.name).slice(0, 2).map(mistake).join(' '), want: firstTwo(c.name) }))

test('compare', () => {
  const score = (engine: Engine) => {
    const row: Record<string, string> = {}
    for (const [label, list] of Object.entries(queries)) {
      const right = list.filter(({ typed, want, old }) => {
        const top = engine(typed)
        return toWords((old ? top.oldName : top.name) ?? '').join(' ').startsWith(toWords(want).join(' '))
      })
      row[label] = `${right.length}/${list.length}`
    }
    row['random: a mistake in both words, all 600'] = `${random600.filter((q) => firstTwo(engine(q.typed).name) === q.want).length}/600`
    row['not in the list: correctly finds nothing'] = `${nothing.filter((typed) => !engine(typed).name && !engine(typed).oldName).length}/${nothing.length}`
    return row
  }
  const rows = Object.fromEntries(Object.entries(engines).map(([name, engine]) => [name, score(engine)]))
  for (const label of Object.keys(rows.ours)) {
    console.log(label.padEnd(48), ...Object.entries(rows).map(([name, row]) => `${name}: ${row[label]}`.padEnd(26)))
  }
  const wrong = random600.filter((q) => firstTwo(engines.ours(q.typed).name) !== q.want)
  console.log('\nOurs, first misses:', wrong.slice(0, 8).map((q) => `${q.typed} (wanted ${q.want}, got ${firstTwo(engines.ours(q.typed).name) || 'nothing'})`))
}, 120_000)
