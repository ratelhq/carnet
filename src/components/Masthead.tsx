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
  onWaiting: () => void
  countLabel: string
  activeFull: string
  activeShort: string
}

/** A different opening for each section: bubble word, title letters, scribble. */
export function Masthead({ lang, left, total, onWaiting, countLabel, activeFull, activeShort }: MastheadProps) {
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

      <p className="m-0 font-serif text-[22px] font-normal italic leading-none text-muted">Learning</p>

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

      <div className="mt-[22px] flex flex-wrap items-center justify-between gap-x-[14px] gap-y-1">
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
          <span className={disabled ? 'whitespace-nowrap' : 'whitespace-nowrap underline decoration-[#5a5748] underline-offset-4'}>
            {total === 0
              ? 'Nothing to review yet'
              : disabled
                ? 'All reviewed for today'
                : `${left} ${left === 1 ? 'word' : 'words'} waiting today`}
          </span>
        </button>
        <p className="m-0 w-full whitespace-nowrap text-right text-[13px] leading-[1.35] text-muted sm:w-auto">
          {countLabel} ·{' '}
          <span className="hidden sm:inline">{activeFull}</span>
          <span className="sm:hidden">{activeShort}</span>
        </p>
      </div>
    </section>
  )
}
