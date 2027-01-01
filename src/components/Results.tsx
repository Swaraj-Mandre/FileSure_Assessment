import { useState } from 'react'
import { plural } from '../format'
import type { Filters, Group, SearchResult } from '../search/types'
import { GroupCard } from './GroupCard'

const PAGE = 12
const size = (groups: Group[]) => groups.reduce((sum, group) => sum + group.companies.length, 0)

interface Props {
  result: SearchResult
  filters: Filters
  onState: (state: string) => void
  onClearFilters: () => void
}

export function Results({ result, filters, onState, onClearFilters }: Props) {
  const { kind, now, before, total, hidden, missedState } = result
  const states = [...result.stateCounts].sort((a, b) => b[1] - a[1])
  const canNarrow = kind === 'name' && !filters.state && !result.hint && !missedState && total > 1 && states.length > 1

  const nowSection = now.length > 0 && (
    <Section key="now" id="now" title={before.length ? 'Use this name now' : null} groups={now} matched={result.matched} />
  )
  const beforeSection = before.length > 0 && (
    <Section key="before" id="before" old title="Used to have this name" groups={before} matched={result.matched} />
  )

  return (
    <>
      <div className="summary" role="status">
        <p className="count">
          {kind === 'all' ? <>{plural(total, 'company')}, A to Z</>
            : missedState ? <>No matches in {missedState}</>
            : before.length && now.length ? <>{plural(size(now), 'company')} with this name now, <a href="#before">{size(before)} used to have it</a></>
            : before.length ? <>{plural(total, 'company')} used to have this name</>
            : result.nearNumber ? <>Closest company number</>
            : <>{plural(total, 'match')}</>}
        </p>
        <Notes result={result} />
        {hidden.length > 0 && kind !== 'all' && (
          <p>Your filters hide {plural(hidden.length, 'other match')}. <button type="button" className="link" onClick={onClearFilters}>Show all</button></p>
        )}
      </div>
      {canNarrow && (
        <p className="narrow">
          <span>Know the state?</span>
          {states.slice(0, 10).map(([state, count]) => (
            <button key={state} type="button" className="chip" onClick={() => onState(state)}>{state} <small>{count}</small></button>
          ))}
        </p>
      )}
      {missedState && <h2>Matches in other states ({total})</h2>}
      {result.beforeFirst ? [beforeSection, nowSection] : [nowSection, beforeSection]}
    </>
  )
}

/** Says plainly when we changed or guessed something. */
function Notes({ result }: { result: SearchResult }) {
  return (
    <>
      {result.corrections.length > 0 && (
        <p>No company is spelled “{result.corrections.map((c) => c.typed).join(' ')}”. Showing <strong className="word">{result.corrections.map((c) => c.read).join(' ')}</strong>.</p>
      )}
      {result.hint && <p>Showing only <strong>{result.hint}</strong>, because you typed it.</p>}
      {result.nearNumber && <p><strong>No company has this exact number.</strong> Check it carefully before you use it.</p>}
      {result.cut && <p>That is a long search, so only the first part was used.</p>}
    </>
  )
}

interface SectionProps { id: string; title: string | null; groups: Group[]; matched: Set<string>; old?: boolean }

function Section({ id, title, groups, matched, old = false }: SectionProps) {
  const [shown, setShown] = useState(PAGE)
  return (
    <section id={id}>
      {title && <h2>{title}</h2>}
      {groups.slice(0, shown).map((group) => <GroupCard key={group.name} group={group} matched={matched} old={old} />)}
      {groups.length > shown && (
        <button type="button" className="more" onClick={() => setShown(shown + PAGE * 2)}>Show more ({groups.length - shown} names left)</button>
      )}
    </section>
  )
}
