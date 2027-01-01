// Small text helpers. Nothing here knows about companies.

const SHORT_FORMS: Record<string, string[]> = {
  pvt: ['private'],
  ltd: ['limited'],
  pvtltd: ['private', 'limited'],
}
const IGNORED = new Set(['and', 'the', 'co', 'company'])

/** "M/s Blue-Peak (India) Pvt. Ltd." becomes [blue, peak, india, private, limited]. */
export function toWords(text: string): string[] {
  const words = text
    .normalize('NFKD')
    .replace(/[\u0300-\u036f'’]/g, '')
    .toLowerCase()
    .replace(/^\s*m\/s\b\.?/, '')
    .split(/[^a-z0-9]+/)
    .filter((word) => word && !IGNORED.has(word))

  return words.flatMap((word, i) => {
    const isPrivate = word === 'p' && /^(ltd|limited)$/.test(words[i + 1] ?? '')
    return isPrivate ? ['private'] : (SHORT_FORMS[word] ?? [word])
  })
}

/** Writes a word the way it sounds, so Cauvery and Kaveri, or Yashodip and Yashodeep, come close. */
export function sound(word: string): string {
  return word
    .replace(/ph/g, 'f')
    .replace(/([bcdgjkst])h/g, '$1')
    .replace(/[cq]/g, 'k')
    .replace(/w/g, 'v')
    .replace(/z/g, 's')
    .replace(/ee|y/g, 'i')
    .replace(/oo/g, 'u')
    .replace(/(.)\1+/g, '$1')
}

/**
 * Counts the edits between two words: add, drop, change, or swap two neighbours.
 * `whole` compares both words fully. `start` compares against the best beginning of `word`,
 * for someone who is still typing.
 */
export function edits(typed: string, word: string): { whole: number; start: number } {
  const rows = [Array.from({ length: word.length + 1 }, (_, j) => j)]
  for (let i = 1; i <= typed.length; i++) {
    const row = [i]
    for (let j = 1; j <= word.length; j++) {
      const change = rows[i - 1][j - 1] + (typed[i - 1] === word[j - 1] ? 0 : 1)
      row[j] = Math.min(rows[i - 1][j] + 1, row[j - 1] + 1, change)
      const swapped = i > 1 && j > 1 && typed[i - 1] === word[j - 2] && typed[i - 2] === word[j - 1]
      if (swapped) row[j] = Math.min(row[j], rows[i - 2][j - 2] + 1)
    }
    rows.push(row)
  }
  const last = rows[typed.length]
  return { whole: last[word.length], start: Math.min(...last) }
}
