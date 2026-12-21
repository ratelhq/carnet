/**
 * The known-mark builds, kept behind ?known=v1 | v2 | v3 for comparison. Defaults to v1.
 */
export type KnownVariant = 'v1' | 'v2' | 'v3'

const known = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('known') : null

export const KNOWN_VARIANT: KnownVariant = known === 'v2' ? 'v2' : known === 'v3' ? 'v3' : 'v1'
