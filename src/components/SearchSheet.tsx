import { useEffect, useRef, useState } from 'react'
import type { Entry } from '../lib/notebook'
import { searchRows } from '../lib/search'
import { Mark } from './Mark'
import { Sheet } from './Sheet'

interface SearchSheetProps {
  items: Entry[]
  onPick: (id: string) => void
  onClose: () => void
}

/**
 * Search this section: the query in the big serif on a drawn rule, a bare plus and X either side,
 * then hairline rows — the query itself first, then every match with its letters in the accent.
 */
export function SearchSheet({ items, onPick, onClose }: SearchSheetProps) {
  const input = useRef<HTMLInputElement>(null)
  const mirror = useRef<HTMLSpanElement>(null)
  const [q, setQ] = useState('')
  const [ruleW, setRuleW] = useState(18)

  useEffect(() => {
    const t = window.setTimeout(() => input.current?.focus(), 60)
    return () => window.clearTimeout(t)
  }, [])

  // The drawn rule under the query follows the typed word, up to the width of the field.
  useEffect(() => {
    const el = mirror.current
    if (el) setRuleW(Math.max(18, Math.min(el.offsetWidth + 2, 250)))
  }, [q])

  const rows = searchRows(items, q)
  const raw = q.trim()

  const clear = () => {
    setQ('')
    input.current?.focus()
  }

  return (
    <Sheet label="Search" onClose={onClose}>
      {(close) => (
        <>
          <div className="q-card q-card-query">
            <div className="q-field">
              <input
                ref={input}
                type="search"
                className="q-input"
                placeholder="Search"
                aria-label="Search this section"
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                enterKeyHint="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
              <span ref={mirror} className="q-mirror" aria-hidden="true">
                {q || ' '}
              </span>
              <span className="q-rule" style={{ width: ruleW }} aria-hidden="true" />
            </div>
            <button type="button" className="q-x" onClick={clear} aria-label="Clear search">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>

          <div className="q-card-list">
            <div className="sheet-body q-scroll">
            {rows.length === 0 ? (
              <div className="empty">
                <p>{raw ? 'Nothing matches \u201c' + raw + '\u201d.' : 'Nothing in this notebook yet.'}</p>
                <p className="hint">{raw ? 'Try a word, a sound, or a rule.' : 'Words you add will appear here.'}</p>
              </div>
            ) : (
              <ul className="q-list">
                {rows.map((e) => (
                  <li key={e.id}>
                    <button
                      type="button"
                      className="q-hit"
                      onClick={() => {
                        onPick(e.id)
                        close()
                      }}
                    >
                      <span className="q-text">
                        <span className="q-title">
                          <Mark text={e.word} q={q} />
                        </span>
                        <span className="q-sub">{e.respell}</span>
                      </span>
                      <span className="q-go" aria-hidden="true">
                        <svg viewBox="0 0 24 24">
                          <path d="M8 16L16 8M9.5 8H16v6.5" />
                        </svg>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            </div>
          </div>
        </>
      )}
    </Sheet>
  )
}
