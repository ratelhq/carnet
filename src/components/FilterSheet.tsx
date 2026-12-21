import { useLayoutEffect, useRef, useState, type ReactElement } from 'react'
import type { Order, Show } from '../lib/storage'
import { Sheet } from './Sheet'

interface FilterSheetProps {
  order: Order
  show: Show
  counts: { all: number; waiting: number; known: number }
  onOrder: (o: Order) => void
  onShow: (s: Show) => void
  onClose: () => void
}

interface Opt {
  key: string
  label: string
  icon: ReactElement
  count?: number
}

const svg = (d: string) => (
  <svg className="wsvg" viewBox="0 0 15 15">
    <path d={d} />
  </svg>
)

const ICONS = {
  down: svg('M7.5 2.6v9.2M3.9 8.1l3.6 3.7 3.6-3.7'),
  up: svg('M7.5 12.4V3.2M3.9 6.9l3.6-3.7 3.6 3.7'),
  lines: svg('M2.6 4.2h9.8M2.6 7.5h9.8M2.6 10.8h6.2'),
  clock: (
    <svg className="wsvg" viewBox="0 0 15 15">
      <circle cx="7.5" cy="7.5" r="5.4" />
      <path d="M7.5 4.4v3.4l2.2 1.3" />
    </svg>
  ),
  check: svg('M2.9 7.9l3.1 3.1 6.2-6.5'),
}

/** One line of words, no boxes: the chosen word and its icon take the accent, and a drawn stroke slides under it. */
function WordRow({
  label,
  opts,
  value,
  spread = true,
  onChange,
}: {
  label: string
  opts: Opt[]
  value: string
  spread?: boolean
  onChange: (k: string) => void
}) {
  const words = useRef<Record<string, HTMLSpanElement | null>>({})
  const [mark, setMark] = useState({ x: 0, w: 0, y: 0 })

  useLayoutEffect(() => {
    const el = words.current[value]
    if (!el) return
    setMark({ x: el.offsetLeft, w: el.offsetWidth, y: el.offsetTop + el.offsetHeight + 1 })
  }, [value, opts])

  return (
    <div
      className={'wrow' + (spread ? '' : ' is-tight')}
      role="radiogroup"
      aria-label={label}
      data-counts={opts.some((o) => o.count != null) ? 'yes' : 'no'}
    >
      {opts.map((o) => (
        <button
          key={o.key}
          type="button"
          role="radio"
          aria-checked={value === o.key}
          className="wopt"
          onClick={() => onChange(o.key)}
        >
          <span className="wicon" aria-hidden="true">
            {o.icon}
          </span>
          <span className="wcol">
            <span
              className="ww"
              ref={(el) => {
                words.current[o.key] = el
              }}
            >
              {o.label}
            </span>
            {o.count == null ? null : <span className="wc">{o.count}</span>}
          </span>
        </button>
      ))}
      <svg
        className="wmark"
        style={{ width: mark.w, top: mark.y, transform: 'translateX(' + mark.x + 'px)' }}
        viewBox="0 0 100 10"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path d="M1.4 6.3C15 3.4 30 8 48 5.5S81 3 98.6 5.9" />
      </svg>
    </div>
  )
}

/** Two separate jobs: which way the list runs, and what it leaves in. Type only, one tap applies it. */
export function FilterSheet({ order, show, counts, onOrder, onShow, onClose }: FilterSheetProps) {
  const orders: Opt[] = [
    { key: 'newest', label: 'Newest', icon: ICONS.down, count: counts.all },
    { key: 'oldest', label: 'Oldest', icon: ICONS.up, count: counts.all },
  ]
  const shows: Opt[] = [
    { key: 'all', label: 'Everything', icon: ICONS.lines, count: counts.all },
    { key: 'waiting', label: 'Still waiting', icon: ICONS.clock, count: counts.waiting },
    { key: 'known', label: 'Known', icon: ICONS.check, count: counts.known },
  ]

  return (
    <Sheet label="Filter" onClose={onClose}>
      {() => (
        <div className="sheet-body px-5 pb-6 pt-2">
          <section className="fblock">
            <h2 className="fhead">Order</h2>
            <WordRow label="Order" opts={orders} value={order} spread={false} onChange={(k) => onOrder(k as Order)} />
          </section>

          <section className="fblock">
            <h2 className="fhead">Show</h2>
            <WordRow label="Show" opts={shows} value={show} onChange={(k) => onShow(k as Show)} />
          </section>
        </div>
      )}
    </Sheet>
  )
}
