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
