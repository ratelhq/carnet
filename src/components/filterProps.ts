import type { Order, Show } from '../lib/storage'

export interface FilterCounts {
  all: number
  waiting: number
  known: number
}

export interface FilterProps {
  order: Order
  show: Show
  counts: FilterCounts
  onOrder: (o: Order) => void
  onShow: (s: Show) => void
  onClose: () => void
}

export const SHOW_OPTS: { key: Show; label: string; short: string }[] = [
  { key: 'all', label: 'Everything', short: 'everything' },
  { key: 'waiting', label: 'Still waiting', short: 'still waiting' },
  { key: 'known', label: 'Known', short: 'known' },
]

export const ORDER_OPTS: { key: Order; label: string; short: string }[] = [
  { key: 'newest', label: 'Newest first', short: 'newest first' },
  { key: 'oldest', label: 'Oldest first', short: 'oldest first' },
]

export const countOf = (counts: FilterCounts, k: Show) =>
  k === 'all' ? counts.all : k === 'waiting' ? counts.waiting : counts.known
