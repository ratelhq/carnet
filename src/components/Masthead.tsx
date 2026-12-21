import type { Lang } from '../data/book'
import { BOOK } from '../data/book'

const BUBBLE_PATH =
  'M24 2H116A22 22 0 0 1 138 24V42A22 22 0 0 1 116 64H46L27 81L30 64H24A22 22 0 0 1 2 42V24A22 22 0 0 1 24 2Z'

const SCRIBBLE: Record<Lang, string> = {
  en: 'M2 9C34 1 62 15 98 8S164 3 200 9S262 13 298 5',
  fr: 'M2 6C30 14 66 2 104 9S176 15 212 7S270 3 298 10',
}

const TILT: Record<Lang, number> = { en: 3, fr: -3 }

interface MastheadProps {
  lang: Lang
  left: number
  total: number
  onlyWaiting: boolean
  onWaiting: () => void
  entryCount: number
  hasQuery: boolean
  query: string
  onQuery: (value: string) => void
  onClear: () => void
}

/** A different opening for each section: bubble word, title letters, scribble. */
export function Masthead({
  lang,
  left,
  total,
  onlyWaiting,
  onWaiting,
  entryCount,
  hasQuery,
  query,
  onQuery,
  onClear,
}: MastheadProps) {
  const section = BOOK[lang]
  const disabled = left === 0

  return (
    <section className="relative mt-9" aria-labelledby="title">
      <div className="bubble absolute -right-1 -top-[10px] w-[132px]" aria-hidden="true">
        <svg viewBox="0 0 140 84" style={{ transform: `rotate(${TILT[lang]}deg)` }}>
          <path className="bub-line" pathLength={1} d={BUBBLE_PATH} />
          <g className="bub-dots">
            <circle cx="48" cy="33" r="4.5" />
            <circle cx="70" cy="33" r="4.5" />
            <circle cx="92" cy="33" r="4.5" />
          </g>
          <text className="bub-word" x="70" y="41">
            {section.hello}
          </text>
        </svg>
      </div>

      <p className="m-0 font-serif text-[22px] font-normal italic leading-none text-olive">Learning</p>

      <h1
        id="title"
        aria-label={section.title}
        className="mb-0 mt-10 font-serif text-[clamp(3.5rem,19vw,5.25rem)] font-normal leading-[.98] tracking-[-.035em]"
      >
        {Array.from(section.title).map((c, i) => (
          <span className="ch" aria-hidden="true" style={{ ['--i' as string]: i }} key={i}>
            {c}
          </span>
        ))}
      </h1>

      <svg className="scribble mt-[6px] block h-[14px] w-[min(74%,270px)] overflow-visible" viewBox="0 0 300 16" preserveAspectRatio="none" aria-hidden="true">
        <path d={SCRIBBLE[lang]} pathLength={1} vectorEffect="non-scaling-stroke" />
      </svg>

      <div className="mt-[22px] flex items-center justify-between gap-[14px]">
        <button
          type="button"
          className="inline-flex min-h-[44px] items-center gap-3 text-left text-sm text-muted"
          onClick={onWaiting}
          disabled={disabled}
        >
          <span className="inline-flex gap-[5px]" aria-hidden="true">
            {Array.from({ length: total }).map((_, i) => (
              <span className={'dot' + (i < total - left ? ' is-done' : '')} key={i} />
            ))}
          </span>
          <span className={disabled ? undefined : 'underline decoration-[#5a5748] underline-offset-4'}>
            {disabled
              ? 'All reviewed for today'
              : onlyWaiting
                ? `Showing ${left} waiting · show all`
                : `${left} ${left === 1 ? 'word' : 'words'} waiting today`}
          </span>
        </button>
        <p className="m-0 whitespace-nowrap text-[13px] text-muted">
          {entryCount} {entryCount === 1 ? 'entry' : 'entries'}
        </p>
      </div>

      <div className={'relative mt-2' + (hasQuery ? ' has-q' : '')}>
        <label className="sr-only" htmlFor="q">
          Search this section
        </label>
        <span className="pointer-events-none absolute left-[19px] top-1/2 -mt-[10px] h-5 w-5" aria-hidden="true">
          <svg viewBox="0 0 24 24" className="block h-full w-full fill-none stroke-muted stroke-2 [stroke-linecap:round]">
            <circle cx="10.5" cy="10.5" r="6.5" />
            <path d="M15.4 15.4L21 21" />
          </svg>
        </span>
        <input
          id="q"
          type="search"
          placeholder="Search"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          enterKeyHint="search"
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          className="block h-[52px] w-full appearance-none rounded-full border-0 bg-field py-0 pl-[50px] pr-12 text-[17px] text-ink caret-ink transition-[background] duration-200 placeholder:text-muted focus:bg-field-2 focus:outline-none"
        />
        <button
          type="button"
          aria-label="Clear search"
          onClick={onClear}
          className={
            'absolute right-1 top-1 grid h-11 w-11 place-items-center transition-opacity duration-200 ' +
            (hasQuery ? 'opacity-100' : 'pointer-events-none opacity-0')
          }
        >
          <svg viewBox="0 0 14 14" aria-hidden="true" className="h-3 w-3 fill-none stroke-muted stroke-[2.2] [stroke-linecap:round]">
            <path d="M2 2l10 10M12 2L2 12" />
          </svg>
        </button>
      </div>
    </section>
  )
}
