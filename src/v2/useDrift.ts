import { useCallback, useEffect, useRef, useState } from 'react'
import { canMove } from './motion'

/** How many times the cards are repeated, so the row never runs out, even on a very wide screen. */
export const COPIES = 4
const SPEED = 38          // pixels a second
const REST = 3500         // after a swipe or an arrow, wait this long before moving on

/* A row of cards that moves slowly by itself and never ends. It is a normal scrolling row, so a swipe
   or a trackpad works too. It waits while the pointer or the keyboard is on it, and while paused.
   With loop off (a few filtered cards) it is a plain row that stands still. */
export function useDrift<T extends HTMLElement>(count: number, loop: boolean) {
  const ref = useRef<T>(null)
  const [paused, setPaused] = useState(() => !canMove())
  const off = useRef(paused)
  off.current = paused
  const rest = useRef(0)

  /** the length of one set of cards, and of one card with its gap */
  const size = useCallback(() => {
    const k = ref.current!.children as HTMLCollectionOf<HTMLElement>
    return { set: k[count].offsetLeft - k[0].offsetLeft, step: k[1].offsetLeft - k[0].offsetLeft }
  }, [count])
  /** back by one set (it looks the same), so there are always cards on both sides */
  const centre = useCallback(() => {
    const el = ref.current!, { set } = size()
    if (!set) return
    if (el.scrollLeft >= set * 1.5) el.scrollLeft -= set
    else if (el.scrollLeft < set * .5) el.scrollLeft += set
  }, [size])

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (!loop) { el.scrollLeft = 0; return }
    const pad = () => parseFloat(getComputedStyle(el).scrollPaddingLeft) || 0
    const start = () => { el.scrollLeft = size().set - pad() }   // the first card stands under the heading
    let raf = 0, last = 0, x = 0, over = false, moved = false
    start()
    const ro = new ResizeObserver(() => { if (moved) centre(); else start() })
    ro.observe(el)
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      const dt = Math.min(64, now - last); last = now
      if (off.current || over || now < rest.current || el.querySelector(':focus-visible')) { x = -1; return }
      if (x < 0 || Math.abs(el.scrollLeft - x) > 2) { centre(); x = el.scrollLeft }
      const { set } = size()
      x += dt / 1000 * SPEED
      if (x >= set * 1.5) x -= set
      moved = true
      el.scrollLeft = x
    }
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf)
      if (e.isIntersecting) { last = performance.now(); x = -1; raf = requestAnimationFrame(tick) }
    })
    io.observe(el)
    const hold = () => { rest.current = performance.now() + REST; moved = true }
    const enter = (e: PointerEvent) => { if (e.pointerType === 'mouse') over = true }
    const leave = () => { over = false }
    el.addEventListener('pointerenter', enter); el.addEventListener('pointerleave', leave)
    el.addEventListener('touchstart', hold, { passive: true }); el.addEventListener('touchmove', hold, { passive: true }); el.addEventListener('wheel', hold, { passive: true })
    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect()
      el.removeEventListener('pointerenter', enter); el.removeEventListener('pointerleave', leave)
      el.removeEventListener('touchstart', hold); el.removeEventListener('touchmove', hold); el.removeEventListener('wheel', hold)
    }
  }, [size, centre, loop])

  const go = (dir: 1 | -1) => {
    const el = ref.current
    if (!el) return
    rest.current = performance.now() + REST
    centre()
    el.scrollBy({ left: dir * size().step, behavior: canMove() ? 'smooth' : 'auto' })
  }
  return { ref, paused, toggle: () => setPaused(p => !p), go }
}
