import { useEffect, useState } from 'react'
import type { Filters, Status } from './search/types'

/** Keeps the search and filters in the address bar, so a search can be shared or reloaded. */
export function useUrlState(states: string[], statuses: Status[]) {
  const [query, setQuery] = useState(() => new URLSearchParams(location.search).get('q') ?? '')
  const [filters, setFilters] = useState<Filters>(() => {
    const params = new URLSearchParams(location.search)
    return {
      state: states.find((state) => state === params.get('state')) ?? null,
      status: statuses.find((status) => status === params.get('status')) ?? null,
    }
  })

  useEffect(() => {
    const params = new URLSearchParams()
    if (query.trim()) params.set('q', query.trim().slice(0, 200))
    if (filters.state) params.set('state', filters.state)
    if (filters.status) params.set('status', filters.status)
    const timer = setTimeout(() => history.replaceState(null, '', params.size ? `?${params}` : location.pathname), 250)
    return () => clearTimeout(timer)
  }, [query, filters])

  return { query, setQuery, filters, setFilters }
}
