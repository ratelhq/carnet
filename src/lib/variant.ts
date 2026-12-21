/**
 * Three ways to mark a word known, built so they can be compared side by side.
 * Pick one with ?known=v1 | v2 | v3. Defaults to v1.
 */
export type KnownVariant = 'v1' | 'v2' | 'v3'

const raw = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('known') : null

export const KNOWN_VARIANT: KnownVariant = raw === 'v2' ? 'v2' : raw === 'v3' ? 'v3' : 'v1'

