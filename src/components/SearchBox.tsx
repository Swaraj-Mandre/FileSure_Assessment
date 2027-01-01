import type { Ref } from 'react'

interface Props { value: string; onChange: (value: string) => void; ref: Ref<HTMLInputElement> }

export function SearchBox({ value, onChange, ref }: Props) {
  return (
    <form
      className="search"
      role="search"
      onSubmit={(event) => {
        event.preventDefault()
        ;(document.activeElement as HTMLElement | null)?.blur() // hides the phone keyboard
      }}
    >
      <div className="search-box">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>
        <input
          ref={ref}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={(event) => event.key === 'Escape' && onChange('')}
          aria-label="Company name, old name or company number"
          placeholder="Company name, old name or number"
          enterKeyHint="search"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          autoFocus={matchMedia('(min-width: 700px)').matches}
        />
        {value && <button type="button" className="clear" onClick={() => onChange('')} aria-label="Clear search">×</button>}
      </div>
    </form>
  )
}
