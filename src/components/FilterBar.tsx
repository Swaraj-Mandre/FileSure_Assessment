import type { Filters, SearchResult, Status } from '../search/types'

const TRIES = [
  { text: 'Vasundhara Chemicals', why: 'misspelt' },
  { text: 'Udayan Healthcare', why: 'old name' },
  { text: '151649', why: 'end of a number' },
]

interface Props {
  states: string[]
  statuses: Status[]
  filters: Filters
  result: SearchResult
  showTries: boolean
  onChange: (filters: Filters) => void
  onTry: (text: string) => void
}

export function FilterBar({ states, statuses, filters, result, showTries, onChange, onTry }: Props) {
  return (
    <div className="bar">
      {showTries && (
        <p className="tries">
          <span>Try</span>
          {TRIES.map(({ text, why }) => (
            <button key={text} type="button" className="chip" onClick={() => onTry(text)}>{text} <small>{why}</small></button>
          ))}
        </p>
      )}
      <div className="filters">
        <label className={filters.state ? 'on' : ''}>
          <span>State</span>
          <select aria-label="State" value={filters.state ?? ''} onChange={(event) => onChange({ ...filters, state: event.target.value || null })}>
            <option value="">All states</option>
            {states.map((state) => <option key={state} value={state}>{state} ({result.stateCounts.get(state) ?? 0})</option>)}
          </select>
        </label>
        <label className={filters.status ? 'on' : ''}>
          <span>Status</span>
          <select aria-label="Status" value={filters.status ?? ''} onChange={(event) => onChange({ ...filters, status: (event.target.value || null) as Status | null })}>
            <option value="">Any status</option>
            {statuses.map((status) => <option key={status} value={status}>{status} ({result.statusCounts.get(status) ?? 0})</option>)}
          </select>
        </label>
        {(filters.state || filters.status) && (
          <button type="button" className="link" onClick={() => onChange({ state: null, status: null })}>Clear filters</button>
        )}
      </div>
    </div>
  )
}
