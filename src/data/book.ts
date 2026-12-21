/* ------------------------------------------------------------------
   THE WORDS. One file per language: ./words.en.json and ./words.fr.json.
   To add, change or remove a word, edit that language's file and nothing else.
   Each entry keeps this shape:
     word     the correct version
     wrong    what you said (null for a new word)
     respell  plain respelling, lowercase, hyphenated
     rule     one sentence
     example  one sentence that contains the word
     mark     the part of the example to highlight
     ar       Arabic meaning
     added    YYYY-MM-DD
   ------------------------------------------------------------------ */
import en from './words.en.json'
import fr from './words.fr.json'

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

/** Each section reads its own file: English from words.en.json, French from words.fr.json. */
export const BOOK: Record<Lang, Section> = {
  en: en as Section,
  fr: fr as Section,
}
