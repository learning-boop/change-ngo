import { useEffect, useRef, useState } from 'react'
import { STORY_VIDEO, img } from '../shared'

/* ============================================================
   Film hero — the first thing on the home page.
   Faces from our story film (hero-faces.mp4: a boy praying, a
   grandmother, a smiling girl, a group of laughing children),
   cut from our-story.mp4 without its logos and end card. The
   film plays, rests a moment, fades and starts again. Headline,
   Donate and "Watch our story" sit on the dark side of the frame.
   Reduced motion: the laughing children as a still, nothing moves.
   ============================================================ */

const FILM = '/video/hero-faces.mp4'
const HOLD = 700   // ms to rest on the last frame before the film starts again

/**
 * The film's loop, shared by the heroes: play, rest on the last frame, fade to black, start again.
 * Pauses while off screen; the visitor can pause it. Nothing plays when reduced motion is asked for.
 */
export function useFilmLoop() {
  const vid = useRef<HTMLVideoElement>(null)
  const [reduced] = useState(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [dark, setDark] = useState(false)       // short fade to black between plays
  const [paused, setPaused] = useState(false)   // visitor paused the film
  const pausedRef = useRef(false)

  useEffect(() => {
    const v = vid.current
    if (!v || reduced) return
    let t1 = 0, t2 = 0, onScreen = true
    const play = () => { if (onScreen && !pausedRef.current) v.play().catch(() => {}) }
    const ended = () => {
      t1 = window.setTimeout(() => {
        setDark(true)
        t2 = window.setTimeout(() => { v.currentTime = 0; setDark(false); play() }, 900)
      }, HOLD)
    }
    v.addEventListener('ended', ended)
    // no point playing it while nobody can see it
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting
      if (!onScreen) v.pause()
      else if (!v.ended) play()
    }, { threshold: 0.15 })
    io.observe(v)
    return () => { v.removeEventListener('ended', ended); io.disconnect(); window.clearTimeout(t1); window.clearTimeout(t2) }
  }, [reduced])

  const togglePause = () => {
    const v = vid.current
    pausedRef.current = !pausedRef.current
    setPaused(pausedRef.current)
    if (!v) return
    if (pausedRef.current) v.pause()
    else if (!v.ended) v.play().catch(() => {})
  }

  return { vid, reduced, dark, paused, togglePause }
}

export const FILM_SRC = FILM

export default function FilmHero({ watch }: { watch: () => void }) {
  const { vid, reduced, dark, paused, togglePause } = useFilmLoop()
  const [shown, setShown] = useState(false)     // words rise in once the page has painted
  useEffect(() => {
    const r = requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)))
    return () => cancelAnimationFrame(r)
  }, [])

  return (
    <section className={`fh${shown ? ' in' : ''}`} id="top" aria-labelledby="fh-title">
      <div className={`fh-film${dark ? ' dark' : ''}`} aria-hidden="true">
        {reduced
          ? <img src={img('hero-faces-still')} alt="" />
          : <video ref={vid} src={FILM} poster={img('hero-faces-first')} autoPlay muted playsInline preload="auto" />}
      </div>
      <div className="fh-shade" aria-hidden="true" />

      <div className="fh-copy">
        <p className="fh-eye"><span />Change NGO · Vijayawada</p>
        <h1 id="fh-title" className="fh-title">
          <span className="ln"><span>A small step</span></span>{' '}
          <span className="ln"><span>changes lots</span></span>{' '}
          <span className="ln"><span>of <em>lives.</em></span></span>
        </h1>
        <p className="fh-lede">We work with people and communities across Andhra Pradesh on health, learning, safety and dignity, one small step at a time.</p>
        <div className="fh-ctas">
          <a className="cn-btn" href="#give-hope">Donate</a>
          {STORY_VIDEO && (
            <button type="button" className="cn-play" onClick={watch}>
              <span className="cn-play-disc"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M8 5.5v13l11-6.5Z" fill="currentColor" /></svg></span>
              Watch our story
            </button>
          )}
        </div>
      </div>

      <div className="fh-foot">
        <p className="fh-facts">19 programmes <i /> Vijayawada &amp; beyond</p>
        <a className="fh-down" href="#initiatives"><span>Explore our work</span><s aria-hidden="true" /></a>
        {!reduced && (
          <button type="button" className="fh-pause" onClick={togglePause} aria-pressed={paused} aria-label={paused ? 'Play the background film' : 'Pause the background film'}>
            {paused
              ? <svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true"><path d="M8 5.5v13l11-6.5Z" fill="currentColor" /></svg>
              : <svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor" /></svg>}
          </button>
        )}
      </div>
    </section>
  )
}
