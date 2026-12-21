/** The notebook's date, written once when the page opens, as in the prototype. */
export const TODAY_LABEL = new Date().toLocaleDateString('en-GB', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
})

export function TopBar() {
  return (
    <header className="flex items-center justify-between">
      <span className="inline-flex items-center gap-[9px] text-base font-semibold leading-none tracking-[-0.01em]">
        <svg viewBox="0 0 14 18" aria-hidden="true" className="h-[17px] w-[13px] fill-muted">
          <path d="M1 1h12v16l-6-4.2L1 17z" />
        </svg>
        Carnet
      </span>
      <time className="text-[13px] text-muted">{TODAY_LABEL}</time>
    </header>
  )
}
