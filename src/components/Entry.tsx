import { useEffect, useRef, useState } from 'react'
import type { Entry as EntryModel } from '../lib/notebook'
import { splitMark } from '../lib/text'
import { REDUCED } from '../lib/motion'
import type { KnownVariant } from '../lib/variant'
import { SpeakIcon } from './Icons'

interface EntryProps {
  entry: EntryModel
  index: number
  isWaiting: boolean
  open: boolean
  learned: boolean
  variant: KnownVariant
  pending: boolean
  leaving: boolean
  collapsing: boolean
  jump: boolean
  canSpeak: boolean
  speaking: string | null
  onToggle: (id: string) => void
  onSpeak: (key: string, text: string, entry: EntryModel, rate: number) => void
  onLearn: (id: string) => void
  onConfirm: (id: string) => void
}

export function Entry({
  entry,
  index,
  isWaiting,
  open,
  learned,
  variant,
  pending,
  leaving,
  collapsing,
  jump,
  canSpeak,
  speaking,
  onToggle,
  onSpeak,
  onLearn,
  onConfirm,
}: EntryProps) {
  const ref = useRef<HTMLLIElement>(null)
  const [shown, setShown] = useState(false)

  // Entries fade up as they come into view; a quiet re-render shows them at once.
  useEffect(() => {
    if (REDUCED || !('IntersectionObserver' in window)) {
      setShown(true)
      return
    }
    const io = new IntersectionObserver(
      (list) => {
        list.forEach((en) => {
          if (en.isIntersecting) {
            setShown(true)
            io.disconnect()
          }
        })
      },
      { threshold: 0.15, rootMargin: '0px 0px -4% 0px' },
    )
    if (ref.current) io.observe(ref.current)
    return () => io.disconnect()
  }, [])

  // A learned row folds away in 240ms before it moves to Known.
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (!collapsing) {
      el.style.maxHeight = ''
      return
    }
    el.style.maxHeight = el.scrollHeight + 'px'
    const raf = requestAnimationFrame(() => {
      el.style.maxHeight = '0px'
    })
    return () => cancelAnimationFrame(raf)
  }, [collapsing])

  const parts = splitMark(entry.example, entry.mark)
  const wordKey = entry.id + ':word'
  const sentenceKey = entry.id + ':sentence'
  const speechLabel = (what: string) => (canSpeak ? what : 'Speech is not available here')

  const classes = [
    'entry',
    isWaiting ? 'is-waiting' : '',
    open ? 'open' : '',
    shown ? 'in' : '',
    learned ? 'is-learned' : '',
    pending ? 'is-pending' : '',
    leaving ? 'is-leaving' : '',
    collapsing ? 'is-collapsing' : '',
    jump ? 'is-jump' : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <li
      ref={ref}
      data-id={entry.id}
      className={classes}
      style={{ ['--i' as string]: Math.min(index, 4) }}
      onClick={() => onToggle(entry.id)}
    >
      <div className="flex items-center gap-3 text-[11px] font-medium uppercase leading-none tracking-[.14em] text-muted">
        {variant === 'v1' ? (
          <button
            type="button"
            className={'knownbtn' + (learned ? ' is-on' : '')}
            aria-pressed={learned}
            aria-label={learned ? 'Mark as still learning' : 'Mark as known'}
            onClick={(e) => {
              e.stopPropagation()
              onLearn(entry.id)
            }}
          >
            <span className="kn-dot" aria-hidden="true">
              <svg viewBox="0 0 14 14">
                <path d="M2 7.4l3.2 3.1L12 3.6" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <span>{learned ? 'Known' : 'Still learning'}</span>
          </button>
        ) : (
          <button
            type="button"
            className={'learn' + (learned ? ' is-on' : '') + (pending ? ' is-candidate' : '')}
            aria-pressed={learned}
            aria-expanded={variant === 'v3' ? pending : undefined}
            aria-controls={variant === 'v3' ? 'c-' + entry.id : undefined}
            aria-label={learned ? 'Mark as still learning' : pending ? 'Mark as known, confirm' : 'Mark as known'}
            onClick={(e) => {
              e.stopPropagation()
              onLearn(entry.id)
            }}
          >
            <svg viewBox="0 0 14 14" aria-hidden="true">
              <path d="M2 7.4l3.2 3.1L12 3.6" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        )}
        {variant === 'v3' && pending ? (
          <button
            type="button"
            id={'c-' + entry.id}
            className="confirm"
            onClick={(e) => {
              e.stopPropagation()
              onConfirm(entry.id)
            }}
          >
            Mark known
          </button>
        ) : null}
        <span className="tabular-nums">{String(entry.no).padStart(2, '0')}</span>
        <span className="review">Review today</span>
      </div>

      <div className="mt-[18px] flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h2
            className="word m-0 break-words font-serif text-[clamp(2.25rem,10.5vw,2.875rem)] font-normal leading-[1.06] tracking-[-.02em]"
            lang={entry.lang}
          >
            {entry.word}
          </h2>
          <p className="mb-0 mt-[10px] text-base font-medium leading-[1.2] tracking-[.1em] text-muted [font-variant-caps:all-small-caps]">
            {entry.respell}
          </p>
        </div>
        <button
          type="button"
          className={'play' + (speaking === wordKey ? ' speaking' : '')}
          aria-label={speechLabel('Hear ' + entry.word)}
          disabled={!canSpeak}
          onClick={(e) => {
            e.stopPropagation()
            onSpeak(wordKey, entry.word, entry, 0.9)
          }}
        >
          <SpeakIcon />
        </button>
      </div>

      <p className="said mb-0 mt-[18px] flex flex-wrap items-baseline gap-x-3 gap-y-1 font-serif text-[18px] leading-[1.3] text-muted">
        {entry.wrong ? (
          <>
            <span className="text-[11px] font-medium uppercase leading-none tracking-[.14em]">You said</span>
            <del lang={entry.lang}>{entry.wrong}</del>
          </>
        ) : (
          <span className="text-[11px] font-medium uppercase leading-none tracking-[.14em]">New word</span>
        )}
      </p>

      <div className="sentence mt-[26px] flex items-start justify-between gap-2 pl-4">
        <p className="m-0 flex-1 font-serif text-[21px] leading-[1.45]" lang={entry.lang}>
          {parts ? (
            <>
              {parts[0]}
              <mark>{parts[1]}</mark>
              {parts[2]}
            </>
          ) : (
            entry.example
          )}
        </p>
        <button
          type="button"
          className={'say' + (speaking === sentenceKey ? ' speaking' : '')}
          aria-label={speechLabel('Hear the sentence')}
          disabled={!canSpeak}
          onClick={(e) => {
            e.stopPropagation()
            onSpeak(sentenceKey, entry.example, entry, 0.85)
          }}
        >
          <SpeakIcon />
        </button>
      </div>

      <div className="mt-[18px] flex items-center justify-between gap-4">
        <button
          type="button"
          className="inline-flex min-h-[48px] items-center gap-3 text-[15px] font-medium"
          aria-expanded={open}
          aria-controls={'d-' + entry.id}
        >
          <span className="plus" aria-hidden="true" />
          The rule
        </button>
        <span className="ar text-right font-arabic text-[26px] leading-[1.4] text-muted" lang="ar" dir="rtl">
          {entry.ar}
        </span>
      </div>

      <div className="detail-wrap" id={'d-' + entry.id}>
        <div className="detail">
          <p className="mb-2 mt-[2px] text-[19px] leading-[1.5]">{entry.rule}</p>
        </div>
      </div>
    </li>
  )
}
