/** Accent-, case- and apostrophe-insensitive, for search and ids. */
export const fold = (s: string): string =>
  String(s)
    .normalize('NFD')
    .replace(/[\u0300-\u036f\u064b-\u065f]/g, '')
    .replace(/[’‘]/g, "'")
    .toLowerCase()

export const slug = (s: string): string =>
  fold(s)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

/** Split the example around the part to highlight, keeping the prototype's matching. */
export function splitMark(text: string, part: string): [string, string, string] | null {
  const i = text.toLowerCase().indexOf(part.toLowerCase())
  if (i < 0) return null
  return [text.slice(0, i), text.slice(i, i + part.length), text.slice(i + part.length)]
}

/** Every run of the word the query matches, so search rows can set those letters in the accent. */
export function markAll(text: string, query: string): { t: string; hit: boolean }[] | null {
  const f = fold(query)
  if (!f) return null
  const ft = fold(text)
  if (ft.length !== text.length) return null
  const out: { t: string; hit: boolean }[] = []
  let i = 0
  while (i < ft.length) {
    const j = ft.indexOf(f, i)
    if (j < 0) {
      out.push({ t: text.slice(i), hit: false })
      break
    }
    if (j > i) out.push({ t: text.slice(i, j), hit: false })
    out.push({ t: text.slice(j, j + f.length), hit: true })
    i = j + f.length
  }
  return out.some((s) => s.hit) ? out : null
}
