import { BOOK, type Lang, type RawEntry } from '../data/book'
import { slug } from './text'

export interface Entry extends RawEntry {
  lang: Lang
  id: string
  no: number
}

const build = (lang: Lang): Entry[] => {
  const list: Entry[] = BOOK[lang].entries
    .map((e) => ({ ...e, lang, id: lang + '-' + slug(e.word), no: 0 }))
    .sort((a, b) => a.added.localeCompare(b.added))
  list.forEach((e, i) => { e.no = i + 1 }) // oldest is 01
  return list
}

/** Per section, oldest first, numbered. */
export const LIST: Record<Lang, Entry[]> = { en: build('en'), fr: build('fr') }

export const BYID: Record<string, Entry> = Object.fromEntries(
  [...LIST.en, ...LIST.fr].map((e) => [e.id, e]),
)
