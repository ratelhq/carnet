import { useEffect } from 'react'

/** Hold the page behind an overlay still, and put the scroll back exactly where it was. */
export function useBodyLock(): void {
  useEffect(() => {
    const y = window.scrollY
    const b = document.body
    const prev = {
      position: b.style.position,
      top: b.style.top,
      left: b.style.left,
      right: b.style.right,
      overflow: b.style.overflow,
    }
    b.style.position = 'fixed'
    b.style.top = -y + 'px'
    b.style.left = '0'
    b.style.right = '0'
    b.style.overflow = 'hidden'
    return () => {
      b.style.position = prev.position
      b.style.top = prev.top
      b.style.left = prev.left
      b.style.right = prev.right
      b.style.overflow = prev.overflow
      window.scrollTo(0, y)
    }
  }, [])
}
