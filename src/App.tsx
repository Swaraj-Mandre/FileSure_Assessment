import { useDeferredValue, useEffect, useMemo, useRef } from 'react'
import data from './data/companies.json'
import { FilterBar } from './components/FilterBar'
import { NoMatch } from './components/NoMatch'
import { Results } from './components/Results'
import { SearchBox } from './components/SearchBox'
import { buildIndex, search } from './search/search'
import type { Company, Filters, Status } from './search/types'
import { useUrlState } from './useUrlState'

const companies = data as Company[]
const index = buildIndex(companies)
const STATES = [...new Set(companies.map((company) => company.state))].sort()
const STATUSES: Status[] = ['Active', 'Under Liquidation', 'Amalgamated', 'Strike Off']
const NO_FILTERS: Filters = { state: null, status: null }

export function App() {
  const { query, setQuery, filters, setFilters } = useUrlState(STATES, STATUSES)
  const typed = useDeferredValue(query)
  const result = useMemo(() => search(index, typed, filters), [typed, filters])
  const input = useRef<HTMLInputElement>(null)

  // "/" jumps to the search box, as on many sites.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const typing = (event.target as HTMLElement).closest('input, select, textarea')
      if (event.key === '/' && !typing) { event.preventDefault(); input.current?.focus() }
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [])

  const searchFor = (text: string) => { setQuery(text); scrollTo({ top: 0 }) }
  const clearFilters = () => setFilters(NO_FILTERS)

  return (
    <>
      <header className="top">
        <h1>Find the right company, <em>even if the name is a bit off.</em></h1>
        <p>Search by name, old name or company number.</p>
      </header>
      <SearchBox ref={input} value={query} onChange={setQuery} />
      <main>
        <FilterBar states={STATES} statuses={STATUSES} filters={filters} result={result} onChange={setFilters} onTry={searchFor} showTries={!query.trim()} />
        {result.total
          ? <Results key={`${typed}|${filters.state}|${filters.status}`} result={result} filters={filters} onState={(state) => setFilters({ ...filters, state })} onClearFilters={clearFilters} />
          : <NoMatch query={typed.trim()} result={result} filters={filters} onSearch={searchFor} onClearFilters={clearFilters} />}
      </main>
      <footer>Take-home project for FileSure by Swaraj Mandre. All {companies.length} companies are made up.</footer>
    </>
  )
}
