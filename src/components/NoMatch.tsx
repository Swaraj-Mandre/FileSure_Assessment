import { describe, plural } from '../format'
import { readNumber } from '../search/number'
import type { Filters, SearchResult } from '../search/types'

interface Props {
  query: string
  result: SearchResult
  filters: Filters
  onSearch: (text: string) => void
  onClearFilters: () => void
}

export function NoMatch({ query, result, filters, onSearch, onClearFilters }: Props) {
  const { hidden, suggestions } = result
  const short = query.length > 60 ? `${query.slice(0, 60)}…` : query

  if (hidden.length) {
    const places = [...new Set(hidden.map((company) => company.state))].sort()
    return (
      <div className="empty" role="status">
        <h2>{query ? <>No match for “{short}”</> : 'No company'} {describe(filters)}</h2>
        <p>There {hidden.length === 1 ? 'is' : 'are'} {plural(hidden.length, 'match')} without {filters.state && filters.status ? 'these filters' : 'this filter'}{query && places.length <= 6 ? `, in ${places.join(', ')}` : ''}.</p>
        <button type="button" className="main" onClick={onClearFilters}>{hidden.length === 1 ? 'Show it' : `Show all ${hidden.length}`}</button>
      </div>
    )
  }

  const number = readNumber(query)
  return (
    <div className="empty" role="status">
      <h2>No company matches “{short}”</h2>
      {number && number.length < 4 && <p>Type at least 4 characters of the company number.</p>}
      {suggestions.length > 0 && (
        <>
          <p>Try one of these instead:</p>
          <p className="narrow">
            {suggestions.map(({ query: word, count }) => (
              <button key={word} type="button" className="chip" onClick={() => onSearch(word)}>{word} <small>{count}</small></button>
            ))}
          </p>
        </>
      )}
      <p>{suggestions.length > 0 ? 'Or:' : 'What to try next:'}</p>
      <ul>
        <li>Type only the first word of the name.</li>
        <li>Type an old name, if the company has changed it.</li>
        <li>Type the last 6 digits of the company number.</li>
      </ul>
      <button type="button" className="link" onClick={() => onSearch('')}>Start again</button>
    </div>
  )
}
