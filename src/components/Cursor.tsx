import { useEffect, useRef } from 'react'

// A custom pointer for mouse users: a red dot that tracks the pointer exactly,
// with no trailing ring. A click sends out a quick ripple from where it lands.
// It switches on at the first real mouse or trackpad movement rather than
// trusting media queries, which report many touch-screen laptops as
// touch-only, and steps aside whenever touch is used. Text fields keep their
// native cursor.

export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null)
  const ripple = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const d = dot.current!
    const r = ripple.current!
    const root = document.documentElement

    const onMove = (e: PointerEvent) => {
      // touch hands control back to the native cursor; a mouse takes it again
      if (e.pointerType === 'touch') {
        root.classList.remove('has-cursor')
        return
      }
      root.classList.add('has-cursor')
      d.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`
      if (!(e.target instanceof Element)) return
      // any movement over the page shows it again, so it can never stay hidden
      root.classList.toggle('cursor-hidden', !!e.target.closest('input, textarea'))
    }
    const onLeave = () => root.classList.add('cursor-hidden')
    const onEnter = () => root.classList.remove('cursor-hidden')
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === 'touch') {
        root.classList.remove('has-cursor')
        return
      }
      r.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`
      r.classList.remove('pulse')
      void r.offsetWidth // restart the ripple animation
      r.classList.add('pulse')
    }

    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerdown', onDown)
    root.addEventListener('pointerleave', onLeave)
    root.addEventListener('pointerenter', onEnter)

    return () => {
      root.classList.remove('has-cursor', 'cursor-hidden')
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      root.removeEventListener('pointerleave', onLeave)
      root.removeEventListener('pointerenter', onEnter)
    }
  }, [])

  return (
    <>
      <div ref={ripple} className="cursor-ring" aria-hidden="true" />
      <div ref={dot} className="cursor-dot" aria-hidden="true" />
    </>
  )
}
