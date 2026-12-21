import { useEffect, useMemo, useState } from 'react'
import type { Lang } from './data/book'
import { LIST, type Entry as EntryModel } from './lib/notebook'
import { loadStore, saveStore, type Store } from './lib/storage'
import { getBatch, waitingIds } from './lib/waiting'
import { today } from './lib/date'
import { fold } from './lib/text'
import { useSpeech } from './hooks/useSpeech'
import { TopBar } from './components/TopBar'
import { Masthead } from './components/Masthead'
import { DayGroup } from './components/DayGroup'
import { Dock } from './components/Dock'

const firstStore = loadStore()

/** Newest first, filtered by the waiting set and the search, exactly as the prototype does. */
function itemsFor(store: Store, lang: Lang, query: string, onlyWaiting: boolean): EntryModel[] {
  const waiting = waitingIds(store, getBatch(store, lang))
  const q = fold(query.trim())
  return LIST[lang]
    .slice()
    .reverse()
    .filter((e) => {
      if (onlyWaiting && waiting.indexOf(e.id) < 0) return false
      return !q || fold([e.word, e.wrong || '', e.rule, e.example, e.ar].join(' ')).indexOf(q) > -1
    })
}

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
  const [query, setQuery] = useState('')
  const [onlyWaiting, setOnlyWaiting] = useState(false)
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({})
  const [view, setView] = useState<EntryModel[]>(() => itemsFor(firstStore, firstStore.lang, '', false))
  const [revealAll, setRevealAll] = useState(false)
  const [runId, setRunId] = useState(0)

  const speech = useSpeech()
  const lang = store.lang
  const batch = useMemo(() => getBatch(store, lang), [store, lang])
  const waiting = waitingIds(store, batch)

  // The day's batch is written once it is chosen; the notebook is saved as it changes.
  useEffect(() => {
    const cur = store.batch[lang]
    if (!cur || cur.day !== batch.day || cur.ids.join('|') !== batch.ids.join('|')) {
      setStore((s) => ({ ...s, batch: { ...s.batch, [lang]: batch } }))
    }
  }, [batch, lang, store.batch])

  useEffect(() => { saveStore(store) }, [store])

  const markSeen = (id: string) => {
    if (store.seen[id] === today()) return
    setStore((s) => ({ ...s, seen: { ...s.seen, [id]: today() } }))
  }

  const show = (nextQuery: string, nextWaiting: boolean, animate: boolean) => {
    setView(itemsFor(store, lang, nextQuery, nextWaiting))
    setRevealAll(!animate)
  }

  const onQuery = (value: string) => {
    setQuery(value)
    show(value, onlyWaiting, false)
  }

  const onClear = () => {
    setQuery('')
    show('', onlyWaiting, false)
    document.getElementById('q')?.focus()
  }

  const onWaiting = () => {
    const next = !onlyWaiting
    setOnlyWaiting(next)
    show(query, next, false)
  }

  const onLang = (next: Lang) => {
    if (next === lang) return
    speech.stop()
    const nextStore: Store = { ...store, lang: next }
    setStore(nextStore)
    setOnlyWaiting(false)
    setQuery('')
    setOpenIds({})
    setView(itemsFor(nextStore, next, '', false))
    setRunId((n) => n + 1)
    setRevealAll(false)
    window.scrollTo(0, 0)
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

  const groups = groupByDay(view)
  const raw = query.trim()
  let n = 0

  return (
    <>
      <div className="mx-auto max-w-[38rem] pb-[calc(120px+env(safe-area-inset-bottom))] pl-[max(22px,env(safe-area-inset-left))] pr-[max(22px,env(safe-area-inset-right))] pt-[18px]">
        <TopBar />

        <Masthead
          key={lang}
          lang={lang}
          left={waiting.length}
          total={batch.ids.length}
          onlyWaiting={onlyWaiting}
          onWaiting={onWaiting}
          entryCount={LIST[lang].length}
          hasQuery={query !== ''}
          query={query}
          onQuery={onQuery}
          onClear={onClear}
        />

        <main>
          <div key={runId} className="mt-[18px] [&>section+section]:mt-[30px]">
            {groups.length === 0 ? (
              <p className="py-10 text-muted">{raw ? 'Nothing matches “' + raw + '”.' : 'No entries yet.'}</p>
            ) : (
              groups.map((g) => {
                const start = n
                n += g.items.length
                return (
                  <DayGroup
                    key={g.date + start}
                    date={g.date}
                    items={g.items}
                    startIndex={start}
                    openIds={openIds}
                    isWaiting={(id) => waiting.indexOf(id) > -1}
                    revealAll={revealAll}
                    canSpeak={speech.canSpeak}
                    speaking={speech.speaking}
                    onToggle={onToggle}
                    onSpeak={onSpeak}
                  />
                )
              })
            )}
          </div>
        </main>
      </div>

      <Dock lang={lang} onSelect={onLang} />
    </>
  )
}
