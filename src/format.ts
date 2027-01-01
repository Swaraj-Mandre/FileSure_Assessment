const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** 2014-05-09 becomes "9 May 2014". */
export function formatDate(iso: string): string {
  const [year, month, day] = iso.split('-').map(Number)
  return `${day} ${MONTHS[month - 1]} ${year}`
}

/** 14200000 becomes "₹1.42 crore", 600000 becomes "₹6 lakh". */
export function formatRupees(amount: number): string {
  const [size, unit] = amount >= 1e7 ? [1e7, 'crore'] : [1e5, 'lakh']
  return `₹${(amount / size).toLocaleString('en-IN', { maximumFractionDigits: 2 })} ${unit}`
}

/** plural(1, 'company') is "1 company", plural(3, 'company') is "3 companies". */
export function plural(count: number, word: string): string {
  const many = word.endsWith('y') ? `${word.slice(0, -1)}ies` : word.endsWith('ch') ? `${word}es` : `${word}s`
  return `${count.toLocaleString('en-IN')} ${count === 1 ? word : many}`
}

/** The chosen filters in words: "in Gujarat with status Active". */
export function describe({ state, status }: { state: string | null; status: string | null }): string {
  return [state && `in ${state}`, status && `with status ${status}`].filter(Boolean).join(' ')
}
