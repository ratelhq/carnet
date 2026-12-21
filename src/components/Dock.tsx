import type { Lang } from '../data/book'
import { BOOK, LANGS } from '../data/book'

const MONO: Record<Lang, string> = { en: 'Aa', fr: 'é' }

/** The switch: two shapes, no frame. */
export function Dock({ lang, onSelect }: { lang: Lang; onSelect: (lang: Lang) => void }) {
  return (
    <nav
      className="fixed bottom-[calc(16px+env(safe-area-inset-bottom))] left-1/2 z-10 flex -translate-x-1/2 gap-2"
      aria-label="Sections"
    >
      {LANGS.map((l) => (
        <button key={l} type="button" className="seg" aria-pressed={l === lang} onClick={() => onSelect(l)}>
          <i className="mono w-14 flex-none text-center font-serif text-[19px] italic leading-none" aria-hidden="true">
            {MONO[l]}
          </i>
          <span className="lab">{BOOK[l].title}</span>
        </button>
      ))}
    </nav>
  )
}
