import { LANGS, STORE_KEY, type Lang } from '../data/book'

export type Order = 'newest' | 'oldest'
export type Show = 'all' | 'waiting' | 'known'

export interface Batch {
  day: string
  ids: string[]
}

export interface Store {
  lang: Lang
  seen: Record<string, string>
  batch: Partial<Record<Lang, Batch>>
  order: Order
  show: Show
  learned: Record<string, true>
}

const ORDERS: Order[] = ['newest', 'oldest']
const SHOWS: Show[] = ['all', 'waiting', 'known']

export function loadStore(): Store {
  const store: Store = {
    lang: 'en',
    seen: {},
    batch: {},
    order: 'newest',
    show: 'all',
    learned: {},
  }
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY) || 'null')
    if (saved && typeof saved === 'object') {
      if (LANGS.includes(saved.lang)) store.lang = saved.lang
      if (saved.seen && typeof saved.seen === 'object') store.seen = saved.seen
      if (saved.batch && typeof saved.batch === 'object') store.batch = saved.batch
      if (ORDERS.includes(saved.order)) store.order = saved.order
      if (SHOWS.includes(saved.show)) store.show = saved.show
      if (saved.learned && typeof saved.learned === 'object') store.learned = saved.learned
    }
  } catch {
    /* a broken or blocked store just starts fresh */
  }
  return store
}

export function saveStore(store: Store): void {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(store))
  } catch {
    /* private mode or a full quota: the notebook still works for this visit */
  }
}
