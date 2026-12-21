import { useEffect, useRef, useState, type ReactNode } from 'react'

interface SheetProps {
  label: string
  onClose: () => void
  children: (close: () => void) => ReactNode
}

/** The shell both sheets share: dim backdrop, grab handle, rise and sink, drag or backdrop to close. */
export function Sheet({ label, onClose, children }: SheetProps) {
  const panel = useRef<HTMLDivElement>(null)
  const [closing, setClosing] = useState(false)
  const drag = useRef({ on: false, y: 0, dy: 0 })

  const close = () => {
    if (closing) return
    setClosing(true)
    window.setTimeout(onClose, 200)
  }

  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const down = (e: React.PointerEvent) => {
    drag.current = { on: true, y: e.clientY, dy: 0 }
    ;(e.target as HTMLElement).setPointerCapture?.(e.pointerId)
    if (panel.current) panel.current.style.transition = 'none'
  }

  const move = (e: React.PointerEvent) => {
    if (!drag.current.on || !panel.current) return
    const dy = Math.max(0, e.clientY - drag.current.y)
    drag.current.dy = dy
    panel.current.style.transform = `translateY(${dy}px)`
  }

  const up = () => {
    if (!drag.current.on) return
    const { dy } = drag.current
    drag.current.on = false
    const el = panel.current
    if (!el) return
    if (dy > 90) {
      el.style.transition = ''
      el.style.transform = ''
      close()
      return
    }
    el.style.transition = 'transform .22s cubic-bezier(.3,1.3,.5,1)'
    el.style.transform = 'translateY(0px)'
    window.setTimeout(() => {
      if (el) {
        el.style.transition = ''
        el.style.transform = ''
      }
    }, 230)
  }

  return (
    <>
      <div className={'backdrop' + (closing ? ' is-closing' : '')} onClick={close} />
      <div
        ref={panel}
        className={'sheet' + (closing ? ' is-closing' : '')}
        role="dialog"
        aria-modal="true"
        aria-label={label}
      >
        <div className="sheet-grip" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
          <span />
        </div>
        {children(close)}
      </div>
    </>
  )
}
