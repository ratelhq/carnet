import type { Entry as EntryModel } from '../lib/notebook'
import type { KnownVariant } from '../lib/variant'
import { dayParts } from '../lib/date'
import { Entry } from './Entry'

interface DayGroupProps {
  date?: string
  known?: boolean
  items: EntryModel[]
  startIndex: number
  openIds: Record<string, boolean>
  learned: Record<string, true>
  collapsingId: string | null
  jumpId: string | null
  variant: KnownVariant
  pendingId: string | null
  leavingId: string | null
  isWaiting: (id: string) => boolean
  canSpeak: boolean
  speaking: string | null
  onToggle: (id: string) => void
  onSpeak: (key: string, text: string, entry: EntryModel, rate: number) => void
  onLearn: (id: string) => void
  onConfirm: (id: string) => void
}

/** One day: a big word for the day, the date small beside it. Known words get the same header. */
export function DayGroup({
  date,
  known,
  items,
  startIndex,
  openIds,
  learned,
  collapsingId,
  jumpId,
  variant,
  pendingId,
  leavingId,
  isWaiting,
  canSpeak,
  speaking,
  onToggle,
  onSpeak,
  onLearn,
  onConfirm,
}: DayGroupProps) {
  const parts = date ? dayParts(date) : null
  const label = known ? 'Known' : parts ? parts.big + ', ' + parts.small : ''
  return (
    <section aria-label={label}>
      <header className="sticky top-0 z-[4] flex items-baseline gap-3 border-b border-line bg-bg pb-3 pt-[18px]">
        <h3 className="m-0 font-serif text-[26px] font-normal leading-none tracking-[-.015em]">{known ? 'Known' : parts?.big}</h3>
        {!known && <span className="text-[13px] text-muted">{parts?.small}</span>}
        <span className="ml-auto whitespace-nowrap text-[13px] text-muted">
          {items.length} {items.length === 1 ? (known ? 'word' : 'entry') : known ? 'words' : 'entries'}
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
            learned={!!learned[entry.id]}
            variant={variant}
            pending={pendingId === entry.id}
            leaving={leavingId === entry.id}
            collapsing={collapsingId === entry.id}
            jump={jumpId === entry.id}
            canSpeak={canSpeak}
            speaking={speaking}
            onToggle={onToggle}
            onSpeak={onSpeak}
            onLearn={onLearn}
            onConfirm={onConfirm}
          />
        ))}
      </ol>
    </section>
  )
}
