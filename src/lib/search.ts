import type { Entry } from './notebook'
import { fold } from './text'

/** Every entry whose word, correction, rule, example or meaning contains the query. */
export function searchRows(items: Entry[], q: string): Entry[] {
  const f = fold(q.trim())
  if (!f) return items
  return items.filter((e) => fold([e.word, e.wrong || '', e.rule, e.example, e.ar].join(' ')).indexOf(f) > -1)
}
