import type { Entry as EntryModel } from '../lib/notebook'
import { dayParts } from '../lib/date'
import { Entry } from './Entry'

interface DayGroupProps {
  date: string
  items: EntryModel[]
  startIndex: number
  openIds: Record<string, boolean>
  isWaiting: (id: string) => boolean
  revealAll: boolean
  canSpeak: boolean
  speaking: string | null
  onToggle: (id: string) => void
  onSpeak: (key: string, text: string, entry: EntryModel, rate: number) => void
}

/** One day: a big word for the day, the date small beside it. */
export function DayGroup({
  date,
  items,
  startIndex,
  openIds,
  isWaiting,
  revealAll,
  canSpeak,
  speaking,
  onToggle,
  onSpeak,
}: DayGroupProps) {
  const parts = dayParts(date)
  return (
    <section aria-label={parts.big + ', ' + parts.small}>
      <header className="sticky top-0 z-[4] flex items-baseline gap-3 border-b border-line bg-bg pb-3 pt-[18px]">
        <h3 className="m-0 font-serif text-[26px] font-normal leading-none tracking-[-.015em]">{parts.big}</h3>
        <span className="text-[13px] text-muted">{parts.small}</span>
        <span className="ml-auto whitespace-nowrap text-[13px] text-muted">
          {items.length} {items.length === 1 ? 'entry' : 'entries'}
        </span>
      </header>
      <ol className="m-0 list-none p-0">
        {items.map((entry, i) => (
          <Entry
            key={entry.id}
            entry={entry}
            index={startIndex + i}
            isWaiting={isWaiting(entry.id)}
            open={!!openIds[entry.id]}
            revealAll={revealAll}
            canSpeak={canSpeak}
            speaking={speaking}
            onToggle={onToggle}
            onSpeak={onSpeak}
          />
        ))}
      </ol>
    </section>
  )
}
