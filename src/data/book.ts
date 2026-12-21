/* ------------------------------------------------------------------
   THE WORDS. Every word the notebook shows comes from ./words.json.
   To add, change or remove a word, edit that file and nothing else:
     word     the correct version
     wrong    what you said (null for a new word)
     respell  plain respelling, lowercase, hyphenated
     rule     one sentence
     example  one sentence that contains the word
     mark     the part of the example to highlight
     ar       Arabic meaning
     added    YYYY-MM-DD
   ------------------------------------------------------------------ */
import words from './words.json'

export type Lang = 'en' | 'fr'

export const LANGS: Lang[] = ['en', 'fr']

export const DAILY = 5 // words per day, per section
export const STORE_KEY = 'carnet.v2'

export interface RawEntry {
  word: string
  wrong: string | null
  respell: string
  rule: string
  example: string
  mark: string
  ar: string
  added: string
}

export interface Section {
  title: string
  hello: string
  entries: RawEntry[]
}

const RAW = words as unknown as Record<Lang, Section>

/** The notebook, read from words.json: the one place a word lives. */
export const BOOK: Record<Lang, Section> = {
  en: { ...RAW.en, entries: RAW.en.entries },
  fr: { ...RAW.fr, entries: RAW.fr.entries },
}
