// Finds companies by company number: whole, part of it, or with a wrong character.
import { edits } from './text'
import type { Company } from './types'

/** O and 0, I and 1 are easy to mix up, so they count as the same. */
const plain = (text: string) => text.toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/O/g, '0').replace(/I/g, '1')

/** Returns the number inside the typed text, or null if it reads like a name. */
export function readNumber(query: string): string | null {
  const whole = query.toUpperCase().replace(/[^A-Z0-9]/g, '').match(/[UL]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}/)
  if (whole) return plain(whole[0])

  const parts = query.toLowerCase().split(/[^a-z0-9]+/).filter((part) => part && !/^(cin|no|number|company)$/.test(part))
  const hasName = parts.some((part) => /^[a-z]{4,}$/.test(part))
  return /\d/.test(query) && !hasName ? plain(parts.join('')) : null
}

export function findByNumber(companies: Company[], number: string): { found: Company[]; near: boolean } {
  if (number.length < 4) return { found: [], near: false }

  const has = companies.filter((company) => plain(company.id).includes(number))
  if (has.length) {
    const ending = has.filter((company) => plain(company.id).endsWith(number))
    return { found: ending.length ? ending : has, near: false }
  }

  // Nothing has this exact number. Look for one or two wrong characters.
  const distance = (company: Company) => {
    if (number.length >= 17) return edits(number, plain(company.id)).whole
    if (number.length === 6) return edits(number, plain(company.id).slice(-6)).whole + 1
    return Infinity
  }
  const scored = companies.map((company) => ({ company, off: distance(company) }))
  const best = Math.min(...scored.map((s) => s.off))
  return { found: best <= 2 ? scored.filter((s) => s.off === best).map((s) => s.company) : [], near: true }
}
