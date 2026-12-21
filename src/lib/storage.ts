import { LANGS, STORE_KEY, type Lang } from '../data/book'

export interface Batch {
  day: string
  ids: string[]
}

export interface Store {
  lang: Lang
  seen: Record<string, string>
  batch: Partial<Record<Lang, Batch>>
}

export function loadStore(): Store {
  const store: Store = { lang: 'en', seen: {}, batch: {} }
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY) || 'null')
    if (saved && typeof saved === 'object') {
      if (LANGS.includes(saved.lang)) store.lang = saved.lang
      if (saved.seen && typeof saved.seen === 'object') store.seen = saved.seen
      if (saved.batch && typeof saved.batch === 'object') store.batch = saved.batch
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
