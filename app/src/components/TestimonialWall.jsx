import { useState } from 'react'
import { Link } from 'react-router-dom'

// Home-page "Wall of love": testimonials (Admin → Testimonials) pinned to the dark-green band
// like gift notes. Each note gets its own pastel paper, a slight tilt and a strip of tape, laid
// out as a masonry wall so several are read at once. A testimonial with a video becomes a
// polaroid. Long walls show a few notes (3 on phones, 6 on larger screens) with a button for
// the rest; the rest are still in the page for search engines. Notes rise in on scroll where the
// browser supports scroll-driven animations (.note-reveal in index.css); elsewhere they just appear.

const PAPERS = ['bg-lavender', 'bg-peach', 'bg-warm', 'bg-dusty', 'bg-cream', 'bg-blush']
const TILTS = ['-rotate-2', 'rotate-1', '-rotate-1', 'rotate-2', 'rotate-0', '-rotate-[1.5deg]']
const TAPES = ['bg-white/55', 'bg-marigold/60', 'bg-sage/70']
// Tailwind needs whole class names, so the column count is picked from a fixed list.
const COLUMNS = { 1: 'max-w-md mx-auto', 2: 'sm:columns-2 max-w-4xl mx-auto', 3: 'sm:columns-2 lg:columns-3' }

export default function TestimonialWall({ items }) {
  const [showAll, setShowAll] = useState(false)
  const columns = COLUMNS[Math.min(items.length, 3)]
  const faces = items.slice(0, 5)

  // Before "show all": notes past the 3rd are hidden on phones, past the 6th everywhere.
  const collapseClass = i => {
    if (showAll) return ''
    if (i >= 6) return 'hidden'
    if (i >= 3) return 'hidden sm:block'
    return ''
  }
  const hasMore = items.length > 3
  const moreOnLargeScreens = items.length > 6

  return (
    <section className="relative overflow-hidden bg-forest py-20" aria-labelledby="love-heading">
      {/* Pinboard dots and soft glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,0.08) 1px, transparent 1px)', backgroundSize: '22px 22px' }}
      />
      <div aria-hidden="true" className="pointer-events-none absolute -top-40 -left-24 w-[28rem] h-[28rem] rounded-full bg-marigold/15 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 -right-24 w-[30rem] h-[30rem] rounded-full bg-lavender/10 blur-3xl" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-8">

        {/* ── Heading + faces ── */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-14">
          <div className="max-w-2xl">
            <p className="flex items-center gap-3 text-marigold text-xs font-semibold uppercase tracking-[0.2em] mb-4">
              <span className="w-8 h-px bg-marigold" aria-hidden="true" />
              Wall of love
            </p>
            <h2 id="love-heading" className="text-4xl sm:text-5xl font-bold text-white leading-tight">
              Little notes from{' '}
              <span className="relative inline-block italic text-marigold">
                happy gifters.
                {/* Hand-drawn underline */}
                <svg aria-hidden="true" viewBox="0 0 200 12" preserveAspectRatio="none" className="absolute left-0 -bottom-2 w-full h-3 text-marigold/70" fill="none">
                  <path d="M2 8 C 50 2, 110 2, 198 7" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                </svg>
              </span>
            </h2>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex">
              {faces.map((t, i) => (
                <Avatar key={t.id} t={t} tone={`${PAPERS[i % PAPERS.length]} text-forest`} className={`w-11 h-11 text-xs ring-2 ring-forest ${i > 0 ? '-ml-2' : ''}`} />
              ))}
            </div>
            <p className="text-sage text-sm leading-snug">
              <span className="block text-white text-lg font-bold">
                {items.length} {items.length === 1 ? 'note' : 'notes'}
              </span>
              and counting <span className="text-blush" aria-hidden="true">♥</span>
            </p>
          </div>
        </div>

        {/* ── The wall ── */}
        <div id="love-wall" className={`gap-7 ${columns}`}>
          {items.map((t, i) => (
            <div key={t.id} className={`note-reveal break-inside-avoid pt-4 mb-7 ${collapseClass(i)}`}>
              {t.video
                ? <PolaroidNote t={t} tilt={TILTS[i % TILTS.length]} tape={TAPES[i % TAPES.length]} />
                : <PaperNote t={t} paper={PAPERS[i % PAPERS.length]} tilt={TILTS[i % TILTS.length]} tape={TAPES[i % TAPES.length]} />}
            </div>
          ))}
        </div>

        {/* ── More notes + call to action ── */}
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-4">
          {hasMore && !showAll && (
            <button
              type="button"
              onClick={() => setShowAll(true)}
              aria-expanded={false}
              aria-controls="love-wall"
              className={`inline-flex items-center gap-2 border border-white/25 text-white text-sm font-semibold px-6 py-3 rounded-lg hover:bg-white/10 transition-colors ${moreOnLargeScreens ? '' : 'sm:hidden'}`}
            >
              Read more notes
              <span aria-hidden="true">↓</span>
            </button>
          )}
          <Link
            to="/occasions"
            className="inline-flex items-center gap-2 bg-marigold text-forest text-sm font-semibold px-7 py-3 rounded-lg hover:bg-warm transition-colors"
          >
            Make someone&apos;s day
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </section>
  )
}

// A pastel gift note: tape on top, big quote mark, the words, then a dashed "tag" line with who wrote it.
function PaperNote({ t, paper, tilt, tape }) {
  const [open, setOpen] = useState(false)
  const long = t.quote.length > 280

  return (
    <figure className={`group relative ${paper} ${tilt} rounded-2xl px-7 pt-9 pb-6 shadow-xl shadow-black/25 transition-all duration-300 hover:rotate-0 hover:-translate-y-1.5 hover:shadow-2xl`}>
      <Tape className={tape} />
      <span aria-hidden="true" className="absolute top-3 right-5 font-serif text-7xl leading-none text-forest/15 select-none">&rdquo;</span>

      <blockquote className={`relative text-forest leading-relaxed ${t.quote.length < 120 ? 'text-xl font-semibold' : 'text-[15px] font-medium'} ${long && !open ? 'line-clamp-6' : ''}`}>
        {t.quote}
      </blockquote>
      {long && (
        <button
          type="button"
          onClick={() => setOpen(o => !o)}
          aria-expanded={open}
          className="mt-2 text-forest text-xs font-semibold underline underline-offset-2 hover:no-underline"
        >
          {open ? 'Show less' : 'Read more'}
        </button>
      )}

      <figcaption className="mt-5 pt-4 border-t border-dashed border-forest/25 flex items-center gap-3">
        <Avatar t={t} className="w-10 h-10 text-sm" />
        <div className="min-w-0">
          <p className="text-forest text-sm font-bold leading-tight truncate">{t.customerName}</p>
          {t.location && <p className="text-forest/70 text-xs truncate">{t.location}</p>}
        </div>
        <span aria-hidden="true" className="ml-auto text-festive/70 text-lg transition-transform duration-300 group-hover:scale-125">♥</span>
      </figcaption>
    </figure>
  )
}

// A testimonial with a video: a white polaroid frame, the video, and the words as its caption.
function PolaroidNote({ t, tilt, tape }) {
  return (
    <figure className={`relative bg-white ${tilt} rounded-md p-3 pb-5 shadow-xl shadow-black/30 transition-all duration-300 hover:rotate-0 hover:-translate-y-1.5 hover:shadow-2xl`}>
      <Tape className={tape} />
      <video
        src={t.video}
        poster={t.image || undefined}
        controls
        playsInline
        preload={t.image ? 'none' : 'metadata'}
        aria-label={`Video review from ${t.customerName}`}
        className="w-full aspect-[4/5] rounded-sm object-cover bg-forest/10"
      />
      <blockquote className="mt-4 px-1 text-forest text-sm italic leading-relaxed line-clamp-4">
        &ldquo;{t.quote}&rdquo;
      </blockquote>
      <figcaption className="mt-2 px-1 text-forest/70 text-xs">
        <span className="font-bold text-forest not-italic">{t.customerName}</span>
        {t.location ? ` · ${t.location}` : ''}
      </figcaption>
    </figure>
  )
}

// A strip of washi tape across the top edge.
function Tape({ className }) {
  return (
    <span
      aria-hidden="true"
      className={`absolute -top-3 left-1/2 -translate-x-1/2 -rotate-3 w-24 h-7 rounded-[2px] shadow-sm backdrop-blur-[1px] ${className}`}
    />
  )
}

// The customer's photo, or their initials in a circle (forest green unless a tone is given).
function Avatar({ t, className = '', tone = 'bg-forest text-marigold' }) {
  if (t.image) {
    return <img src={t.image} alt="" loading="lazy" className={`shrink-0 rounded-full object-cover bg-sage/30 ${className}`} />
  }
  const initials = t.customerName.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('')
  return (
    <span aria-hidden="true" className={`shrink-0 rounded-full ${tone} font-bold flex items-center justify-center ${className}`}>
      {initials || '♥'}
    </span>
  )
}
