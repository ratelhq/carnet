import { useEffect, useMemo, useRef, useState } from 'react'
import type { Lang } from './data/book'
import { LIST, type Entry as EntryModel } from './lib/notebook'
import { loadStore, saveStore, type Order, type Show } from './lib/storage'
import { getBatch, waitingIds } from './lib/waiting'
import { today } from './lib/date'
import { REDUCED, scrollToY } from './lib/motion'
import { KNOWN_VARIANT } from './lib/variant'
import { useSpeech } from './hooks/useSpeech'
import { TopBar } from './components/TopBar'
import { Masthead } from './components/Masthead'
import { DayGroup } from './components/DayGroup'
import { BottomBar } from './components/BottomBar'
import { SearchSheet } from './components/SearchSheet'
import { FilterSheet } from './components/FilterSheet'

const firstStore = loadStore()

function groupByDay(items: EntryModel[]): { date: string; items: EntryModel[] }[] {
  const groups: { date: string; items: EntryModel[] }[] = []
  items.forEach((e) => {
    const last = groups[groups.length - 1]
    if (!last || last.date !== e.added) groups.push({ date: e.added, items: [e] })
    else last.items.push(e)
  })
  return groups
}

export default function App() {
  const [store, setStore] = useState(firstStore)
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({})
  const [sheet, setSheet] = useState<'search' | 'filter' | null>(null)
  const [collapsingId] = useState<string | null>(null)
  const [jumpId, setJumpId] = useState<string | null>(null)
  const [pendingJump, setPendingJump] = useState<string | null>(null)
  const [pending, setPending] = useState<string | null>(null)
  const [undo, setUndo] = useState<string | null>(null)
  const [leaving, setLeaving] = useState<string | null>(null)
  const undoBtn = useRef<HTMLButtonElement>(null)

  const speech = useSpeech()
  const lang = store.lang
  const batch = useMemo(() => getBatch(store, lang), [store, lang])
  const waiting = waitingIds(store, batch)
  const learned = store.learned

  // The day's batch is written once it is chosen; the notebook is saved as it changes.
  useEffect(() => {
    const cur = store.batch[lang]
    if (!cur || cur.day !== batch.day || cur.ids.join('|') !== batch.ids.join('|')) {
      setStore((s) => ({ ...s, batch: { ...s.batch, [lang]: batch } }))
    }
  }, [batch, lang, store.batch])

  useEffect(() => {
    saveStore(store)
  }, [store])

  const markSeen = (id: string) => {
    if (store.seen[id] === today()) return
    setStore((s) => ({ ...s, seen: { ...s.seen, [id]: today() } }))
  }

  const onToggle = (id: string) => {
    const open = !openIds[id]
    setOpenIds((o) => {
      const next = { ...o }
      if (open) next[id] = true
      else delete next[id]
      return next
    })
    if (open) markSeen(id)
  }

  const onSpeak = (key: string, text: string, entry: EntryModel, rate: number) => {
    speech.speak(key, text, entry.lang, rate)
    markSeen(entry.id)
  }

  const commitKnown = (id: string) => {
    setStore((s) => ({ ...s, learned: { ...s.learned, [id]: true } }))
  }

  const uncommitKnown = (id: string) => {
    setStore((s) => {
      const next = { ...s.learned }
      delete next[id]
      return { ...s, learned: next }
    })
  }

  /**
   * Marking a word known. Three builds, chosen with ?known=v1|v2|v3:
   * v1 toggles in place and never moves the row; v2 slides the row out and offers undo;
   * v3 asks for a second, deliberate tap.
   */
  const onLearn = (id: string) => {
    if (learned[id]) {
      uncommitKnown(id)
      setPending(null)
      return
    }
    if (KNOWN_VARIANT === 'v1') {
      commitKnown(id)
      return
    }
    if (KNOWN_VARIANT === 'v3') {
      if (pending === id) {
        commitKnown(id)
        setPending(null)
      } else {
        setPending(id)
      }
      return
    }
    setLeaving(id)
    window.setTimeout(() => {
      commitKnown(id)
      setLeaving(null)
      setUndo(id)
    }, REDUCED ? 0 : 180)
  }

  const onConfirm = (id: string) => {
    commitKnown(id)
    setPending(null)
  }

  const onUndo = () => {
    if (!undo) return
    const id = undo
    uncommitKnown(id)
    setUndo(null)
    window.setTimeout(() => {
      const el = document.querySelector('.entry[data-id="' + id + '"] .learn, .entry[data-id="' + id + '"] .knownbtn') as HTMLElement | null
      el?.focus()
    }, 60)
  }

  // v3: a tap anywhere else drops the candidate.
  useEffect(() => {
    if (!pending) return
    const onDown = (e: PointerEvent) => {
      const row = (e.target as HTMLElement).closest?.('.entry[data-id="' + pending + '"]')
      if (!row) setPending(null)
    }
    window.addEventListener('pointerdown', onDown, true)
    return () => window.removeEventListener('pointerdown', onDown, true)
  }, [pending])

  // v2: the undo line holds for five seconds, and takes focus so a keyboard user can act on it.
  useEffect(() => {
    if (!undo) return
    undoBtn.current?.focus()
    const t = window.setTimeout(() => setUndo(null), 5000)
    return () => window.clearTimeout(t)
  }, [undo])

  /** From the search sheet: land on the word, open it, and mark it briefly. */
  const onPick = (id: string) => {
    setOpenIds((o) => ({ ...o, [id]: true }))
    markSeen(id)
    if (store.show !== 'all') setStore((s) => ({ ...s, show: 'all' }))
    setPendingJump(id)
  }

  useEffect(() => {
    if (sheet !== null || !pendingJump) return
    const id = pendingJump
    setPendingJump(null)
    const el = document.querySelector('[data-id="' + id + '"]') as HTMLElement | null
    if (el) {
      const y = el.getBoundingClientRect().top + window.scrollY - 76
      scrollToY(y, 420)
    }
    setJumpId(id)
    const t = window.setTimeout(() => setJumpId((j) => (j === id ? null : j)), 1900)
    return () => window.clearTimeout(t)
  }, [sheet, pendingJump])

  const onLang = () => {
    const next: Lang = lang === 'en' ? 'fr' : 'en'
    speech.stop()
    setStore((s) => ({ ...s, lang: next }))
    setOpenIds({})
    setJumpId(null)
    window.scrollTo(0, 0)
  }

  const onWaiting = () => {
    setStore((s) => ({ ...s, show: s.show === 'waiting' ? 'all' : 'waiting' }))
  }

  const onOrder = (order: Order) => setStore((s) => ({ ...s, order }))
  const onShow = (show: Show) => setStore((s) => ({ ...s, show }))

  const all = LIST[lang]
  const visible = all.filter((e) => {
    if (store.show === 'waiting') return waiting.indexOf(e.id) > -1 && !learned[e.id]
    if (store.show === 'known') return !!learned[e.id]
    return true
  })
  const ordered = store.order === 'newest' ? visible.slice().reverse() : visible.slice()
  // v1 keeps a known word where it is; v2 and v3 move it to Known at the end.
  const inPlace = KNOWN_VARIANT === 'v1'
  const groups = groupByDay(ordered.filter((e) => (inPlace && store.show !== 'known') || !learned[e.id]))
  const knownItems = inPlace ? (store.show === 'known' ? ordered : []) : ordered.filter((e) => !!learned[e.id])

  const activeFull =
    store.show === 'waiting' ? 'Still waiting' : store.show === 'known' ? 'Known' : store.order === 'newest' ? 'Newest first' : 'Oldest first'
  const activeShort =
    store.show === 'waiting' ? 'Waiting' : store.show === 'known' ? 'Known' : store.order === 'newest' ? 'Newest' : 'Oldest'
  const countLabel = `${ordered.length} ${ordered.length === 1 ? 'entry' : 'entries'}`
  const counts = {
    all: all.length,
    waiting: all.filter((e) => waiting.indexOf(e.id) > -1 && !learned[e.id]).length,
    known: all.filter((e) => !!learned[e.id]).length,
  }
  const emptyText =
    store.show === 'waiting'
      ? 'Nothing waiting today.'
      : store.show === 'known'
        ? 'No known words yet.'
        : 'No entries yet.'

  let n = 0

  return (
    <>
      <div className="mx-auto max-w-[38rem] pb-[calc(120px+env(safe-area-inset-bottom))] pl-[max(22px,env(safe-area-inset-left))] pr-[max(22px,env(safe-area-inset-right))] pt-[18px]">
        <TopBar />

        <Masthead key={lang} lang={lang} left={waiting.length} total={batch.ids.length} onWaiting={onWaiting} countLabel={countLabel} activeFull={activeFull} activeShort={activeShort} />

        <main>
          <div className="mt-[18px] [&>section+section]:mt-[30px]">
            {groups.length === 0 && knownItems.length === 0 ? (
              <p className="py-10 text-muted">{emptyText}</p>
            ) : (
              <>
                {groups.map((g) => {
                  const start = n
                  n += g.items.length
                  return (
                    <DayGroup
                      key={g.date + start}
                      date={g.date}
                      items={g.items}
                      startIndex={start}
                      openIds={openIds}
                      learned={learned}
                      collapsingId={collapsingId}
                      jumpId={jumpId}
                      variant={KNOWN_VARIANT}
                      pendingId={pending}
                      leavingId={leaving}
                      isWaiting={(id) => waiting.indexOf(id) > -1}
                      canSpeak={speech.canSpeak}
                      speaking={speech.speaking}
                      onToggle={onToggle}
                      onSpeak={onSpeak}
                      onLearn={onLearn}
                      onConfirm={onConfirm}
                    />
                  )
                })}
                {knownItems.length > 0 && (
                  <DayGroup
                    known
                    items={knownItems}
                    startIndex={n}
                    openIds={openIds}
                    learned={learned}
                    collapsingId={collapsingId}
                    jumpId={jumpId}
                    variant={KNOWN_VARIANT}
                    pendingId={pending}
                    leavingId={leaving}
                    isWaiting={(id) => waiting.indexOf(id) > -1}
                    canSpeak={speech.canSpeak}
                    speaking={speech.speaking}
                    onToggle={onToggle}
                    onSpeak={onSpeak}
                    onLearn={onLearn}
                    onConfirm={onConfirm}
                  />
                )}
              </>
            )}
          </div>
        </main>
      </div>

      {undo ? (
        <div className="undo" role="status" aria-live="polite">
          <span>Known</span>
          <button type="button" className="undo-btn" ref={undoBtn} onClick={onUndo}>
            Undo
          </button>
        </div>
      ) : null}

      <BottomBar lang={lang} onSearch={() => setSheet('search')} onFilter={() => setSheet('filter')} onLang={onLang} />

      {sheet === 'search' && <SearchSheet items={all} onPick={onPick} onClose={() => setSheet(null)} />}
      {sheet === 'filter' && (
        <FilterSheet
          order={store.order}
          show={store.show}
          counts={counts}
          onOrder={onOrder}
          onShow={onShow}
          onClose={() => setSheet(null)}
        />
      )}
    </>
  )
}
