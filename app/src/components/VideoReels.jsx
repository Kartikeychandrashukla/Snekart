import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { thumbnailUrl } from '../utils/images'

// Home-page video carousel, Reels-style: vertical (9:16) cards side by side — about 4 on a
// computer, 1½ on a phone — that swipe/scroll sideways and snap into place. Slides come from
// Admin → Home Videos (up to 6).
//
// Kept light on data: nothing about a video is downloaded until its card is about to come on
// screen (the <video> has no src before then, so the Home page itself loads without them). It
// then plays silently on loop while visible and pauses when it leaves. Cover images use the
// small cached 800px thumbnail.
// Visitors who prefer reduced motion get no autoplay — they tap to play.
export default function VideoReels({ slides }) {
  const trackRef = useRef(null)
  const [active, setActive] = useState(0)
  const [atStart, setAtStart] = useState(true)
  const [atEnd, setAtEnd] = useState(false)

  // Which card is first in view, and whether the arrows have anywhere to go.
  function measure() {
    const track = trackRef.current
    const first = track?.firstElementChild
    if (!track || !first) return
    const step = first.offsetWidth + 16 // card width + gap-4
    setActive(Math.min(slides.length - 1, Math.round(track.scrollLeft / step)))
    setAtStart(track.scrollLeft <= 2)
    setAtEnd(track.scrollLeft + track.clientWidth >= track.scrollWidth - 2)
  }

  // Measures once the cards are laid out, and again whenever the track changes size.
  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    const ro = new ResizeObserver(() => measure())
    ro.observe(track)
    return () => ro.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slides.length])

  if (slides.length === 0) return null

  function scrollByCards(direction) {
    const track = trackRef.current
    const first = track?.firstElementChild
    if (track && first) track.scrollBy({ left: direction * (first.offsetWidth + 16), behavior: 'smooth' })
  }

  function scrollToCard(i) {
    const track = trackRef.current
    const card = track?.children[i]
    if (track && card) track.scrollTo({ left: card.offsetLeft - track.firstElementChild.offsetLeft, behavior: 'smooth' })
  }

  return (
    <section className="bg-cream py-20" aria-labelledby="reels-heading">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="flex items-end justify-between gap-6 mb-8">
          <div>
            <p className="text-marigold text-xs font-semibold uppercase tracking-[0.2em] mb-3">Watch &amp; shop</p>
            <h2 id="reels-heading" className="text-3xl sm:text-4xl font-bold text-forest leading-tight">
              See our hampers in motion
            </h2>
          </div>
          {slides.length > 1 && (
            <div className="hidden sm:flex gap-2 shrink-0">
              <ArrowButton direction={-1} disabled={atStart} onClick={() => scrollByCards(-1)} />
              <ArrowButton direction={1} disabled={atEnd} onClick={() => scrollByCards(1)} />
            </div>
          )}
        </div>

        <ul
          ref={trackRef}
          onScroll={measure}
          className="flex gap-4 overflow-x-auto snap-x snap-mandatory -mx-4 px-4 scroll-px-4 sm:mx-0 sm:px-0 sm:scroll-px-0 pt-1 pb-8 -mb-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {slides.map((slide, i) => (
            <li
              key={slide.slot}
              className="snap-start shrink-0 w-[68%] sm:w-[calc((100%-1rem)/2.3)] md:w-[calc((100%-2rem)/3)] lg:w-[calc((100%-3rem)/4)]"
            >
              <ReelCard slide={slide} label={`Video ${i + 1} of ${slides.length}`} />
            </li>
          ))}
        </ul>

        {/* Dots */}
        {slides.length > 1 && (
          <div className="flex justify-center gap-2 mt-6">
            {slides.map((slide, i) => (
              <button
                key={slide.slot}
                type="button"
                onClick={() => scrollToCard(i)}
                aria-label={`Go to video ${i + 1}`}
                aria-current={i === active ? 'true' : undefined}
                className={`h-2 rounded-full transition-all ${i === active ? 'w-6 bg-forest' : 'w-2 bg-forest/25 hover:bg-forest/50'}`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

function ArrowButton({ direction, disabled, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={direction < 0 ? 'Previous videos' : 'Next videos'}
      className="w-11 h-11 rounded-full border border-forest text-forest flex items-center justify-center transition-colors hover:bg-forest hover:text-white disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-forest"
    >
      <span aria-hidden="true">{direction < 0 ? '←' : '→'}</span>
    </button>
  )
}

function ReelCard({ slide, label }) {
  const videoRef = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(true)
  const [near, setNear] = useState(false)

  // Give the video its src once the card is within ~300px of the screen; until then it costs nothing.
  useEffect(() => {
    const video = videoRef.current
    if (!video || near) return
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setNear(true)
    }, { rootMargin: '300px' })
    io.observe(video)
    return () => io.disconnect()
  }, [near])

  // Play while at least 60% on screen, pause otherwise (not for reduced-motion visitors).
  useEffect(() => {
    const video = videoRef.current
    if (!video || !near || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    video.muted = true // browsers only allow silent autoplay
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) video.play().catch(() => {})
      else video.pause()
    }, { threshold: 0.6 })
    io.observe(video)
    return () => io.disconnect()
  }, [near])

  function togglePlay() {
    const video = videoRef.current
    if (!video) return
    setNear(true)
    if (video.paused) video.play().catch(() => {})
    else video.pause()
  }

  function toggleSound() {
    const video = videoRef.current
    if (!video) return
    video.muted = !video.muted
    setMuted(video.muted)
    if (!video.muted && video.paused) video.play().catch(() => {})
  }

  const internal = slide.linkUrl?.startsWith('/')
  const linkText = slide.linkText || 'Shop this'

  return (
    <div className="group relative aspect-[9/16] rounded-3xl overflow-hidden bg-forest shadow-lg">
      <video
        ref={videoRef}
        // No src until the card is near the screen. Without a cover image, #t=0.1 makes phones
        // show the first frame instead of black.
        src={near ? (slide.poster ? slide.video : `${slide.video}#t=0.1`) : undefined}
        poster={slide.poster ? thumbnailUrl(slide.poster, 800) : undefined}
        preload={slide.poster ? 'none' : 'metadata'}
        muted
        loop
        playsInline
        aria-label={slide.caption || label}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onClick={togglePlay}
        className="absolute inset-0 w-full h-full object-cover cursor-pointer"
      />

      {/* Big play button while paused */}
      {!playing && (
        <button
          type="button"
          onClick={togglePlay}
          aria-label={`Play ${slide.caption || label}`}
          className="absolute inset-0 m-auto w-16 h-16 rounded-full bg-white/85 backdrop-blur text-forest flex items-center justify-center shadow-lg transition-transform hover:scale-105"
        >
          <svg viewBox="0 0 24 24" className="w-7 h-7 ml-1" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
        </button>
      )}

      {/* Sound on/off */}
      <button
        type="button"
        onClick={toggleSound}
        aria-label={muted ? 'Turn sound on' : 'Turn sound off'}
        className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/35 backdrop-blur text-white flex items-center justify-center hover:bg-black/50 transition-colors"
      >
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M11 5L6 9H2v6h4l5 4V5z" />
          {muted
            ? <path d="M23 9l-6 6M17 9l6 6" />
            : <path d="M15.54 8.46a5 5 0 010 7.07M19.07 4.93a10 10 0 010 14.14" />}
        </svg>
      </button>

      {/* Caption + button */}
      {(slide.caption || slide.linkUrl) && (
        <div className="absolute inset-x-0 bottom-0 p-4 pt-16 bg-gradient-to-t from-black/70 via-black/30 to-transparent pointer-events-none">
          {slide.caption && <p className="text-white text-sm font-semibold leading-snug mb-3">{slide.caption}</p>}
          {slide.linkUrl && (internal ? (
            <Link
              to={slide.linkUrl}
              className="pointer-events-auto inline-flex items-center gap-1.5 bg-white text-forest text-xs font-semibold px-4 py-2 rounded-full hover:bg-marigold transition-colors"
            >
              {linkText} <span aria-hidden="true">→</span>
            </Link>
          ) : (
            <a
              href={slide.linkUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="pointer-events-auto inline-flex items-center gap-1.5 bg-white text-forest text-xs font-semibold px-4 py-2 rounded-full hover:bg-marigold transition-colors"
            >
              {linkText} <span aria-hidden="true">→</span>
            </a>
          ))}
        </div>
      )}
    </div>
  )
}
