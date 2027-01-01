// Reads data/companies.csv, checks every row, and writes src/data/companies.json.
// It stops with a clear message if a row is wrong, so bad data never reaches the page.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const COLUMNS = 'company_number,name,old_name,state,incorporated,status,paid_up_capital_inr'
const STATUSES = ['Active', 'Under Liquidation', 'Amalgamated', 'Strike Off']

const [header, ...lines] = readFileSync('data/companies.csv', 'utf8').trim().split(/\r?\n/)
if (header !== COLUMNS) throw new Error(`Unexpected columns: ${header}`)

const seen = new Set()
const companies = lines.map((line, i) => {
  const fail = (why) => { throw new Error(`companies.csv line ${i + 2}: ${why}`) }
  if (line.includes('"')) fail('quoted values are not supported')
  const cells = line.split(',')
  if (cells.length !== 7) fail(`expected 7 values, found ${cells.length}`)
  const [id, name, oldName, state, incorporated, status, capital] = cells

  if (!/^[UL]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}$/.test(id)) fail(`bad company number ${id}`)
  if (seen.has(id)) fail(`repeated company number ${id}`)
  seen.add(id)
  if (!name || !state) fail('name or state is empty')
  if (Number.isNaN(Date.parse(incorporated))) fail(`bad date ${incorporated}`)
  if (!STATUSES.includes(status)) fail(`unknown status ${status}`)
  if (!/^\d+$/.test(capital)) fail(`bad capital ${capital}`)

  return { id, name, oldName: oldName || null, state, incorporated, status, capital: Number(capital) }
})

mkdirSync('src/data', { recursive: true })
writeFileSync('src/data/companies.json', JSON.stringify(companies))
console.log(`Checked ${companies.length} companies`)
