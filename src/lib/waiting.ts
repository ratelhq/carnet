import { DAILY, type Lang } from '../data/book'
import { BYID, LIST } from './notebook'
import { today } from './date'
import type { Batch, Store } from './storage'

/* Each day, each section gets a batch: the 5 words you opened longest ago
   (never-opened first). A word is reviewed once you open its rule or play it. */
export function getBatch(store: Store, lang: Lang): Batch {
  const t = today()
  const existing = store.batch[lang]
  if (existing && existing.day === t) return existing
  const ids = LIST[lang]
    .slice()
    .sort((x, y) =>
      (store.seen[x.id] || '').localeCompare(store.seen[y.id] || '') || x.added.localeCompare(y.added),
    )
    .slice(0, DAILY)
    .map((e) => e.id)
  return { day: t, ids }
}

/** The batch words still unreviewed today. */
export function waitingIds(store: Store, batch: Batch): string[] {
  const t = today()
  // A word already known is not waiting to be reviewed.
  return batch.ids.filter((id) => store.seen[id] !== t && !store.learned[id] && !!BYID[id])
}
