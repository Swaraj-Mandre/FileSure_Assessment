import { useRef, useState } from 'react'
import { formatDate, formatRupees } from '../format'
import { toWords } from '../search/text'
import type { Company, Group, Status } from '../search/types'

const MEANING: Record<Status, string> = {
  Active: 'Registered and running',
  'Under Liquidation': 'Being closed down',
  Amalgamated: 'Merged into another company',
  'Strike Off': 'Removed from the register',
}

interface Props { group: Group; matched: Set<string>; old: boolean }

/** One name, and every company that has it. The details that tell them apart line up in columns. */
export function GroupCard({ group, matched, old }: Props) {
  const { name, companies } = group
  return (
    <article className="card">
      <header>
        <h3><Highlight text={name} matched={matched} /></h3>
        {companies.length > 1 && <span className="twins">{companies.length} companies, same name</span>}
      </header>
      {companies.length > 1 && <p className="tell">{howToTell(companies)}</p>}
      <div className="row labels" aria-hidden="true">
        <span>State</span><span>Incorporated</span><span>Status</span><span>Paid-up capital</span><span>Company number</span>
      </div>
      <ul>
        {companies.map((company) => <Row key={company.id} company={company} title={name} old={old} />)}
      </ul>
    </article>
  )
}

/** Points at the detail that really separates these companies. */
function howToTell(companies: Company[]): string {
  const states = companies.map((company) => company.state)
  const shared = states.find((state, i) => states.indexOf(state) !== i)
  return shared
    ? `These are different companies. More than one is in ${shared}, so check the full date too.`
    : 'These are different companies, each in a different state.'
}

function Row({ company, title, old }: { company: Company; title: string; old: boolean }) {
  const written = old ? company.oldName : company.name
  return (
    <li className="row">
      {old && <p className="wide">Now called <strong>{company.name}</strong></p>}
      <span className="state">{company.state}</span>
      <span className="date"><i>Incorporated </i>{formatDate(company.incorporated)}</span>
      <span className="status"><b className={`badge ${company.status.toLowerCase().replace(' ', '-')}`}>{company.status}</b><small>{MEANING[company.status]}</small></span>
      <span className="capital"><i>Paid-up capital </i>{formatRupees(company.capital)}</span>
      <CopyNumber id={company.id} />
      {written !== title && <p className="wide">Written as {written}</p>}
      {!old && company.oldName && <p className="wide">Formerly {company.oldName}</p>}
    </li>
  )
}

function CopyNumber({ id }: { id: string }) {
  const [label, setLabel] = useState('Copy')
  const number = useRef<HTMLElement>(null)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(id)
      setLabel('Copied')
    } catch {
      // Some browsers block copying. Select the number, so one more key press or tap copies it.
      getSelection()?.selectAllChildren(number.current!)
      setLabel('Selected')
    }
    setTimeout(() => setLabel('Copy'), 2000)
  }
  return (
    <span className="number">
      <code ref={number}>{id}</code>
      <button type="button" onClick={copy} aria-label={`Copy company number ${id}`}>{label}</button>
    </span>
  )
}

function Highlight({ text, matched }: { text: string; matched: Set<string> }) {
  return text.split(/(\s+)/).map((part, i) =>
    toWords(part).some((word) => matched.has(word)) ? <mark key={i}>{part}</mark> : part)
}
