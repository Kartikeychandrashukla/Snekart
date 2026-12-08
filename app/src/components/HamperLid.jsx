import { useEffect, useState } from 'react'
import { Bow } from './GiftRibbon'

// Plays once per page load: returning to Home from another page doesn't close the box again.
let openedThisVisit = false

const OPEN_MS = 1000        // how long the lid takes to lift away
const AUTO_OPEN_MS = 4000   // opens by itself if the visitor doesn't scroll
const OPEN_KEYS = new Set([' ', 'Enter', 'ArrowDown', 'PageDown', 'End', 'Tab'])

// The closed hamper lid over the top of the Home page. The first scroll, tap or key press
// lifts it away to show the page inside; it also opens by itself after a few seconds.
// The page can't scroll while the lid is on, so the hero is revealed in place.
// Skipped entirely for visitors who prefer reduced motion. Decoration only: screen readers
// read the page underneath as normal.
export default function HamperLid() {
  const [stage, setStage] = useState(() => (openedThisVisit ? 'gone' : 'closed')) // closed → opening → gone

  // Closed: hold the page still and wait for the first scroll, tap or key press (or the timer).
  useEffect(() => {
    if (stage !== 'closed') return
    openedThisVisit = true
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    // Already scrolled down (e.g. the browser restored the position): don't cover the page.
    if (window.scrollY > 40) {
      const raf = requestAnimationFrame(() => setStage('gone'))
      return () => cancelAnimationFrame(raf)
    }

    const html = document.documentElement
    html.style.overflow = 'hidden'
    const open = () => setStage('opening')
    const onKey = e => { if (OPEN_KEYS.has(e.key)) open() }
    window.addEventListener('wheel', open, { passive: true })
    window.addEventListener('touchmove', open, { passive: true })
    window.addEventListener('keydown', onKey)
    const autoTimer = setTimeout(open, AUTO_OPEN_MS)

    // Runs as soon as the lid starts opening, so the page scrolls freely again from then on.
    return () => {
      window.removeEventListener('wheel', open)
      window.removeEventListener('touchmove', open)
      window.removeEventListener('keydown', onKey)
      clearTimeout(autoTimer)
      html.style.overflow = ''
    }
  }, [stage])

  // Opening: remove the lid once it has lifted away.
  useEffect(() => {
    if (stage !== 'opening') return
    const timer = setTimeout(() => setStage('gone'), OPEN_MS)
    return () => clearTimeout(timer)
  }, [stage])

  if (stage === 'gone') return null
  const opening = stage === 'opening'

  return (
    <div
      aria-hidden="true"
      onClick={() => setStage('opening')}
      className={`absolute inset-x-0 top-0 z-30 h-[calc(100svh-4.5rem)] min-h-[26rem] motion-reduce:hidden ${opening ? 'pointer-events-none' : 'cursor-pointer'}`}
    >
      <div
        className="absolute inset-0 origin-bottom-left transition-[transform,opacity] duration-1000 ease-[cubic-bezier(0.65,0,0.35,1)]"
        style={opening ? { transform: 'translateY(-112%) rotate(-7deg)', opacity: 0.3 } : undefined}
      >
        {/* Lid surface */}
        <div className="relative h-full overflow-hidden rounded-b-[2rem] bg-forest shadow-[0_30px_60px_-20px_rgba(0,0,0,0.55)]">
          <div className="pointer-events-none absolute -top-32 -left-32 w-[28rem] h-[28rem] rounded-full bg-marigold/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-32 -right-32 w-[28rem] h-[28rem] rounded-full bg-lavender/10 blur-3xl" />

          {/* Crossed satin ribbons */}
          <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-10 sm:w-14 bg-gradient-to-r from-[#8F1C23] via-festive to-[#8F1C23] border-x-2 border-marigold/60" />
          <div className="absolute inset-x-0 top-[42%] -translate-y-1/2 h-10 sm:h-14 bg-gradient-to-b from-[#C93A43] via-festive to-[#8F1C23] border-y-2 border-marigold/60" />

          {/* Big bow where the ribbons cross (knot centre = 35% down the bow) */}
          <Bow className="absolute left-1/2 top-[42%] w-48 sm:w-64 h-[7.5rem] sm:h-40 -translate-x-1/2 -translate-y-[35%] drop-shadow-[0_8px_10px_rgba(0,0,0,0.35)]" />

          {/* Gift tag hanging off the bow */}
          <div className="absolute left-1/2 top-[42%] ml-10 sm:ml-16 mt-16 sm:mt-24 origin-top-left rotate-[8deg]">
            <div className="absolute -top-8 left-5 w-px h-9 bg-marigold/70 -rotate-[20deg] origin-bottom" />
            <div className="relative bg-cream text-forest rounded-lg rounded-tl-[1.25rem] shadow-xl px-5 pt-6 pb-4 w-40 sm:w-48">
              <span className="absolute top-2.5 left-4 w-3 h-3 rounded-full bg-forest ring-2 ring-marigold/60" />
              <p className="text-[10px] uppercase tracking-widest text-gray-400 mt-1">A gift from</p>
              <p className="font-bold text-lg leading-tight">Snekart</p>
              <p className="text-xs italic text-gray-500 mt-1">Handpacked with care <span className="text-blush not-italic">♥</span></p>
            </div>
          </div>

          {/* Hint */}
          <div className="absolute inset-x-0 bottom-12 sm:bottom-14 flex flex-col items-center gap-2 text-cream">
            <span className="text-xs sm:text-sm font-semibold uppercase tracking-[0.25em]">Scroll or tap to open</span>
            <svg className="w-6 h-6 text-marigold animate-bounce" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
            </svg>
          </div>

          {/* The lid's lip along the bottom edge */}
          <div className="absolute inset-x-0 bottom-0 h-5 bg-[#26402F] border-t border-marigold/40 rounded-b-[2rem]" />
        </div>
      </div>
    </div>
  )
}
