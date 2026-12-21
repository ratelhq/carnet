import { useRef, useState } from 'react'
import type { Order, Show } from '../lib/storage'
import { Sheet } from './Sheet'
import { ORDER_OPTS, SHOW_OPTS, countOf, type FilterProps } from './filterProps'

/** A count that ticks when it changes. */
function Num({ value }: { value: number }) {
  return (
    <span className="num">
      <span key={value}>{value}</span>
    </span>
  )
}

/** One scale: a drawn hairline, ticks at the joins, and a notch that slides to where you are. */
function Scale<T extends string>({
  opts,
  value,
  counts,
  onChange,
  label,
}: {
  opts: { key: T; label: string }[]
  value: T
  counts?: (k: T) => number
  onChange: (k: T) => void
  label: string
}) {
  const line = useRef<HTMLDivElement>(null)
  const [drag, setDrag] = useState<number | null>(null)
  const i = Math.max(0, opts.findIndex((o) => o.key === value))
  const at = drag === null ? (i + 0.5) / opts.length : drag

  const frac = (clientX: number) => {
    const el = line.current
    if (!el) return 0
    const r = el.getBoundingClientRect()
    return Math.min(0.9999, Math.max(0, (clientX - r.left) / r.width))
  }

  const settle = (f: number) => {
    const k = Math.min(opts.length - 1, Math.max(0, Math.floor(f * opts.length)))
    if (opts[k].key !== value) onChange(opts[k].key)
  }

  return (
    <div className="scale" role="group" aria-label={label}>
      <div
        className="scale-line"
        ref={line}
        onPointerDown={(e) => {
          ;(e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId)
          setDrag(frac(e.clientX))
        }}
        onPointerMove={(e) => {
          if (drag !== null) setDrag(frac(e.clientX))
        }}
        onPointerUp={(e) => {
          if (drag === null) return
          settle(frac(e.clientX))
          setDrag(null)
        }}
        onPointerCancel={() => {
          if (drag !== null) {
            settle(drag)
            setDrag(null)
          }
        }}
      >
        <svg className="scale-rule" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 5.3C18 4.4 36 5.9 54 5.1S83 4.5 100 5.4" />
        </svg>
        {Array.from({ length: opts.length + 1 }).map((_, k) => (
          <span
            key={k}
            className="scale-tick"
            style={{ left: (k / opts.length) * 100 + '%', height: 8 + ((k * 5) % 4) }}
            aria-hidden="true"
          />
        ))}
        <span
          className={'scale-notch' + (drag === null ? '' : ' is-dragging')}
          style={{ left: at * 100 + '%' }}
          aria-hidden="true"
        />
      </div>
      <div className="scale-labels">
        {opts.map((o) => (
          <button
            key={o.key}
            type="button"
            className={'scale-l' + (value === o.key ? ' is-on' : '')}
            aria-pressed={value === o.key}
            onClick={() => onChange(o.key)}
          >
            <span className="scale-w">{o.label}</span>
            {counts ? (
              <span className="scale-c">
                <Num value={counts(o.key)} />
              </span>
            ) : null}
          </button>
        ))}
      </div>
    </div>
  )
}

/** The filter: two scales, Show and Order. Tap a name or drag the notch; the notch slides, the counts tick. */
export function FilterSheet({ order, show, counts, onOrder, onShow, onClose }: FilterProps) {
  return (
    <Sheet label="Filter" onClose={onClose}>
      {() => (
        <div className="sheet-body px-5 pb-9 pt-5">
          <p className="scale-label">Show</p>
          <Scale<Show> label="Show" opts={SHOW_OPTS} value={show} counts={(k) => countOf(counts, k)} onChange={onShow} />
          <p className="scale-label">Order</p>
          <Scale<Order> label="Order" opts={ORDER_OPTS} value={order} onChange={onOrder} />
        </div>
      )}
    </Sheet>
  )
}
