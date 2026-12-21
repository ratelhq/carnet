import { useEffect, useRef, useState, type ReactNode } from 'react'
import { REDUCED } from '../lib/motion'
import { useBodyLock } from '../hooks/useBodyLock'

interface SheetProps {
  label: string
  onClose: () => void
  children: (close: () => void) => ReactNode
}

const SLOP = 5
const FLICK = 0.5
const CLOSE_RATIO = 0.3

/**
 * The shell every bottom sheet shares.
 * The sheet moves only by its handle: the sheet follows the finger, resists above its top edge,
 * snaps back under the threshold, and dismisses past it or on a flick. A swipe in the content
 * scrolls the content and never lifts the sheet, even with the list at the top.
 */
export function Sheet({ label, onClose, children }: SheetProps) {
  const panel = useRef<HTMLDivElement>(null)
  const back = useRef<HTMLDivElement>(null)
  const [closing, setClosing] = useState(false)
  const gone = useRef(false)

  const close = () => {
    if (gone.current) return
    gone.current = true
    setClosing(true)
    const el = panel.current
    const h = el ? el.offsetHeight : 400
    if (el) {
      el.style.animation = 'none'
      el.style.willChange = 'transform'
      el.style.transition = REDUCED ? 'none' : 'transform .2s cubic-bezier(.2,.8,.2,1)'
      el.style.transform = 'translateY(' + (h + 60) + 'px)'
    }
    if (back.current) {
      back.current.style.animation = 'none'
      back.current.style.transition = REDUCED ? 'none' : 'opacity .2s linear'
      back.current.style.opacity = '0'
    }
    window.setTimeout(onClose, REDUCED ? 0 : 200)
  }

  // Lock the page behind the sheet and put the scroll back exactly where it was.
  useBodyLock()

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // One gesture state for the whole sheet; touch is handled natively so we can stop the list scrolling.
  useEffect(() => {
    const el = panel.current
    if (!el) return
    const s = { armed: false, on: false, y: 0, dy: 0, ly: 0, lt: 0, v: 0 }
    let swallow = 0

    const begin = (target: EventTarget | null, y: number) => {
      if (gone.current) return
      const t = target as HTMLElement | null
      // A surface with its own gesture (the dial) keeps it.
      if (t?.closest?.('[data-no-drag]')) return
      // Only the handle (or a header marked as one) moves the sheet. Everything else is content:
      // it scrolls, and it never lifts the sheet, even at the top of the list.
      if (!t?.closest?.('.sheet-grip, .sheet-head')) return
      s.armed = true
      s.on = false
      s.y = y
      s.dy = 0
      s.ly = y
      s.lt = performance.now()
      s.v = 0
    }

    const move = (y: number, ev?: Event) => {
      if (!s.armed) return
      const dy = y - s.y
      if (!s.on) {
        if (Math.abs(dy) < SLOP) return
        s.on = true
        el.style.animation = 'none'
        el.style.transition = 'none'
        el.style.willChange = 'transform'
        if (back.current) {
          back.current.style.animation = 'none'
          back.current.style.transition = 'none'
        }
      }
      if (ev && ev.cancelable) ev.preventDefault()
      const now = performance.now()
      const dt = now - s.lt
      if (dt > 0) {
        s.v = (y - s.ly) / dt
        s.ly = y
        s.lt = now
      }
      s.dy = dy
      const ty = dy < 0 ? Math.max(-28, dy * 0.28) : dy
      el.style.transform = 'translateY(' + ty + 'px)'
      const h = el.offsetHeight || 1
      const p = Math.min(1, Math.max(0, ty / h))
      if (back.current) back.current.style.opacity = String(1 - p)
    }

    const end = () => {
      if (!s.armed) return
      s.armed = false
      if (!s.on) return
      s.on = false
      const h = el.offsetHeight || 1
      const dy = Math.max(0, s.dy)
      swallow = performance.now()
      if (dy > h * CLOSE_RATIO || (s.v > FLICK && dy > 16)) {
        close()
        return
      }
      el.style.transition = REDUCED ? 'none' : 'transform .26s cubic-bezier(.22,1,.36,1)'
      el.style.transform = 'translateY(0px)'
      if (back.current) {
        back.current.style.transition = REDUCED ? 'none' : 'opacity .26s ease'
        back.current.style.opacity = '1'
      }
      window.setTimeout(() => {
        const p = panel.current
        if (p) {
          p.style.transition = ''
          p.style.transform = ''
          p.style.willChange = ''
        }
        if (back.current) {
          back.current.style.transition = ''
          back.current.style.opacity = ''
        }
      }, REDUCED ? 0 : 280)
    }

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return
      begin(e.target, e.touches[0].clientY)
    }
    const onTouchMove = (e: TouchEvent) => {
      if (!s.armed || e.touches.length !== 1) return
      move(e.touches[0].clientY, e)
    }
    const onTouchEnd = () => end()

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      begin(e.target, e.clientY)
    }
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      move(e.clientY)
    }
    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      end()
    }
    // A drag must not end as a tap on whatever sat under the finger.
    const onClick = (e: MouseEvent) => {
      if (swallow && performance.now() - swallow < 260) {
        e.stopPropagation()
        e.preventDefault()
        swallow = 0
      }
    }

    el.addEventListener('touchstart', onTouchStart, { passive: true })
    el.addEventListener('touchmove', onTouchMove, { passive: false })
    el.addEventListener('touchend', onTouchEnd)
    el.addEventListener('touchcancel', onTouchEnd)
    el.addEventListener('pointerdown', onPointerDown)
    // The mouse can leave the sheet mid-drag; the gesture still has to end.
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
    window.addEventListener('pointercancel', onPointerUp)
    el.addEventListener('click', onClick, true)
    return () => {
      el.removeEventListener('touchstart', onTouchStart)
      el.removeEventListener('touchmove', onTouchMove)
      el.removeEventListener('touchend', onTouchEnd)
      el.removeEventListener('touchcancel', onTouchEnd)
      el.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('pointercancel', onPointerUp)
      el.removeEventListener('click', onClick, true)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <>
      <div ref={back} className={'backdrop' + (closing ? ' is-closing' : '')} onClick={close} />
      <div ref={panel} className={'sheet' + (closing ? ' is-closing' : '')} role="dialog" aria-modal="true" aria-label={label}>
        <div className="sheet-grip" aria-hidden="true">
          <span />
        </div>
        {children(close)}
      </div>
    </>
  )
}
