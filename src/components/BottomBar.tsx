import type { Lang } from '../data/book'
import { BOOK } from '../data/book'

interface BottomBarProps {
  lang: Lang
  onSearch: () => void
  onFilter: () => void
  onLang: () => void
}

/** Search, filter, and the greeting pill that switches the language. */
export function BottomBar({ lang, onSearch, onFilter, onLang }: BottomBarProps) {
  const other: Lang = lang === 'en' ? 'fr' : 'en'
  return (
    <nav
      className="fixed bottom-[calc(16px+env(safe-area-inset-bottom))] left-1/2 z-10 flex -translate-x-1/2 items-center gap-[10px]"
      aria-label="Notebook"
    >
      <button type="button" className="bar-btn" onClick={onSearch} aria-label="Search">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="M15.4 15.4L21 21" />
        </svg>
      </button>
      <button type="button" className="bar-btn" onClick={onFilter} aria-label="Filter">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 7h16M7 12h10M10 17h4" />
        </svg>
      </button>
      <button type="button" className="lang-pill" onClick={onLang} aria-label={'Switch to ' + BOOK[other].title}>
        <i aria-hidden="true">{BOOK[other].hello}</i>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 9h13l-3-3M20 15H7l3 3" />
        </svg>
      </button>
    </nav>
  )
}
