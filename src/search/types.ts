export type Status = 'Active' | 'Under Liquidation' | 'Amalgamated' | 'Strike Off'

export interface Company {
  id: string
  name: string
  oldName: string | null
  state: string
  incorporated: string // YYYY-MM-DD
  status: Status
  capital: number // paid-up capital in rupees
}

export interface Filters {
  state: string | null
  status: Status | null
}

/** Companies whose names have the same words, whatever the brackets or short forms. */
export interface Group {
  name: string
  score: number
  companies: Company[]
}

/** A word we read differently from how it was typed. */
export interface Correction {
  typed: string
  read: string
}

export interface Suggestion {
  query: string
  count: number
}

export interface SearchResult {
  kind: 'all' | 'name' | 'number'
  /** Companies that use the name today. */
  now: Group[]
  /** Companies that used the name in the past. Grouped by that old name. */
  before: Group[]
  /** True when the old-name matches are the better answer. */
  beforeFirst: boolean
  total: number
  corrections: Correction[]
  /** Words in the names that matched, for highlighting. */
  matched: Set<string>
  /** A state or year found inside the typed text, such as "Manthan Logistics Kerala". */
  hint: string | null
  /** A state typed with the name that has no match, so every match here is from another state. */
  missedState: string | null
  /** Number searches only: nothing was exact, so these are the closest numbers. */
  nearNumber: boolean
  /** Matches the filters are hiding. */
  hidden: Company[]
  /** What to try when nothing matches. */
  suggestions: Suggestion[]
  stateCounts: Map<string, number>
  statusCounts: Map<Status, number>
  /** The text was too long, so only the start was searched. */
  cut: boolean
}
