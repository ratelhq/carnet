/** Today as YYYY-MM-DD in local time (en-CA gives that shape). */
export const today = (): string => new Date().toLocaleDateString('en-CA')

export interface DayParts {
  big: string
  small: string
}

/** A day's header: a big word for the day, the date small beside it. */
export function dayParts(iso: string): DayParts {
  const d = new Date(iso + 'T12:00:00')
  const diff = Math.round((new Date(today() + 'T12:00:00').getTime() - d.getTime()) / 864e5)
  const sameYear = d.getFullYear() === new Date().getFullYear()
  if (diff === 0 || diff === 1) {
    return {
      big: diff === 0 ? 'Today' : 'Yesterday',
      small: d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }),
    }
  }
  return {
    big: d.toLocaleDateString('en-GB', { weekday: 'long' }),
    small: d.toLocaleDateString('en-GB', sameYear
      ? { day: 'numeric', month: 'long' }
      : { day: 'numeric', month: 'long', year: 'numeric' }),
  }
}
