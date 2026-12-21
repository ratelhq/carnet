import { useEffect, useRef, useState } from 'react'
import type { Entry } from '../lib/notebook'
import { fold, markAll } from '../lib/text'
import { Sheet } from './Sheet'

interface SearchSheetProps {
  items: Entry[]
  onPick: (id: string) => void
  onClose: () => void
}

/** The letters of a word that the query matches, in the accent. */
function Mark({ text, q }: { text: string; q: string }) {
  const segs = markAll(text, q)
  if (!segs) return <>{text}</>
  return (
    <>
      {segs.map((s, i) =>
        s.hit ? (
          <span key={i} className="hl">
            {s.t}
          </span>
        ) : (
          <span key={i}>{s.t}</span>
        ),
      )}
    </>
  )
}

/** Search this section: a field at the top, live rows under it, tap a row to land on it. */
export function SearchSheet({ items, onPick, onClose }: SearchSheetProps) {
  const input = useRef<HTMLInputElement>(null)
  const [q, setQ] = useState('')

  useEffect(() => {
    const t = window.setTimeout(() => input.current?.focus(), 60)
    return () => window.clearTimeout(t)
  }, [])

  const raw = q.trim()
  const f = fold(raw)
  const rows = items.filter((e) => !f || fold([e.word, e.wrong || '', e.rule, e.example, e.ar].join(' ')).indexOf(f) > -1)

  const clear = () => {
    setQ('')
    input.current?.focus()
  }

  return (
    <Sheet label="Search" onClose={onClose}>
      {(close) => (
        <>
          <div className="px-5 pb-2 pt-1">
            <div className="relative">
              <span className="field-glass" aria-hidden="true">
                <svg viewBox="0 0 24 24">
                  <circle cx="10.5" cy="10.5" r="6.5" />
                  <path d="M15.4 15.4L21 21" />
                </svg>
              </span>
              <input
                ref={input}
                type="search"
                className="sheet-input"
                placeholder="Search this section"
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                enterKeyHint="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
              {q ? (
                <button type="button" className="field-clear" onClick={clear} aria-label="Clear search">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M7 7l10 10M17 7L7 17" />
                  </svg>
                </button>
              ) : null}
            </div>
          </div>
          <div className="sheet-body px-5 pb-1">
            {rows.length ? (
              <ul className="m-0 list-none p-0">
                {rows.map((e) => (
                  <li key={e.id}>
                    <button
                      type="button"
                      className="result"
                      onClick={() => {
                        onPick(e.id)
                        close()
                      }}
                    >
                      <span className="w">
                        <Mark text={e.word} q={raw} />
                      </span>
                      <span className="r">
                        <Mark text={e.respell} q={raw} />
                      </span>
                      <span className="n">{String(e.no).padStart(2, '0')}</span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="empty">
                <p>{'Nothing matches \u201c' + raw + '\u201d.'}</p>
                <p className="hint">Try a word, a sound, or a rule.</p>
              </div>
            )}
          </div>
        </>
      )}
    </Sheet>
  )
}
