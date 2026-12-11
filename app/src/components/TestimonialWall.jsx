import { useState } from 'react'

// Home-page testimonials (Admin → Testimonials), kept quiet and editorial: the first testimonial
// is shown large as a feature quote, the rest as simple cream cards in a masonry grid. A
// testimonial with a video shows the video with its words. Long lists show a few cards (2 on
// phones, 6 on larger screens) with a button for the rest; hidden cards stay in the page for
// search engines. Cards fade up gently on scroll where the browser supports scroll-driven
// animations (.note-reveal in index.css); elsewhere they simply appear.

// Tailwind needs whole class names, so the column count is picked from a fixed list.
const COLUMNS = { 1: 'max-w-xl', 2: 'sm:columns-2', 3: 'sm:columns-2 lg:columns-3' }

export default function TestimonialWall({ items }) {
  const [showAll, setShowAll] = useState(false)
  const [featured, ...rest] = items
  const columns = COLUMNS[Math.min(rest.length, 3)]

  // Before "show all": cards past the 2nd are hidden on phones, past the 6th everywhere.
  const collapseClass = i => {
    if (showAll) return ''
    if (i >= 6) return 'hidden'
    if (i >= 2) return 'hidden sm:block'
    return ''
  }
  const hasMore = rest.length > 2
  const moreOnLargeScreens = rest.length > 6

  return (
    <section className="bg-white py-24" aria-labelledby="testimonials-heading">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">

        {/* ── Heading ── */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-14">
          <div>
            <p className="text-marigold text-xs font-semibold uppercase tracking-[0.2em] mb-3">Testimonials</p>
            <h2 id="testimonials-heading" className="text-3xl sm:text-4xl font-bold text-forest leading-tight">
              Kind words from our customers
            </h2>
          </div>
          <p className="text-gray-500 text-sm">
            {items.length} {items.length === 1 ? 'review' : 'reviews'}
          </p>
        </div>

        {/* ── Feature quote ── */}
        <FeatureQuote t={featured} />

        {/* ── The rest ── */}
        {rest.length > 0 && (
          <div id="testimonial-grid" className={`mt-16 gap-6 ${columns}`}>
            {rest.map((t, i) => (
              <div key={t.id} className={`note-reveal break-inside-avoid mb-6 ${collapseClass(i)}`}>
                <QuoteCard t={t} />
              </div>
            ))}
          </div>
        )}

        {hasMore && !showAll && (
          <div className={`mt-4 flex justify-center ${moreOnLargeScreens ? '' : 'sm:hidden'}`}>
            <button
              type="button"
              onClick={() => setShowAll(true)}
              aria-expanded={false}
              aria-controls="testimonial-grid"
              className="border border-forest/20 text-forest text-sm font-medium px-6 py-2.5 rounded-lg hover:border-forest/50 transition-colors"
            >
              Show more reviews
            </button>
          </div>
        )}
      </div>
    </section>
  )
}

// The first testimonial, large: a thin rule, the words in big type, then who wrote it.
// With a video, the video sits beside the words on larger screens.
function FeatureQuote({ t }) {
  return (
    <figure className="note-reveal border-t border-taupe pt-12 grid gap-10 md:grid-cols-12 md:items-center">
      <div className={t.video ? 'md:col-span-8' : 'md:col-span-10'}>
        <QuoteMark className="w-8 h-6 text-marigold mb-6" />
        <blockquote className={`text-forest font-medium leading-snug tracking-tight ${t.quote.length > 260 ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-3xl'}`}>
          {t.quote}
        </blockquote>
        <Author t={t} className="mt-8" size="w-12 h-12" />
      </div>
      {t.video && (
        <div className="md:col-span-4">
          <Video t={t} className="max-w-xs md:ml-auto" />
        </div>
      )}
    </figure>
  )
}

// One of the other testimonials: a plain cream card.
function QuoteCard({ t }) {
  const [open, setOpen] = useState(false)
  const long = t.quote.length > 260

  return (
    <figure className="bg-cream rounded-2xl p-7 border border-transparent transition-colors duration-300 hover:border-taupe">
      {t.video && <Video t={t} className="mb-6" />}
      <QuoteMark className="w-5 h-4 text-marigold mb-4" />
      <blockquote className={`text-gray-700 text-[15px] leading-relaxed ${long && !open ? 'line-clamp-6' : ''}`}>
        {t.quote}
      </blockquote>
      {long && (
        <button
          type="button"
          onClick={() => setOpen(o => !o)}
          aria-expanded={open}
          className="mt-2 text-forest text-xs font-semibold hover:underline underline-offset-2"
        >
          {open ? 'Show less' : 'Read more'}
        </button>
      )}
      <Author t={t} className="mt-6" size="w-10 h-10" />
    </figure>
  )
}

function Author({ t, className = '', size }) {
  return (
    <figcaption className={`flex items-center gap-3 ${className}`}>
      <Avatar t={t} className={size} />
      <div className="min-w-0">
        <p className="text-forest text-sm font-semibold leading-tight truncate">{t.customerName}</p>
        {t.location && <p className="text-gray-500 text-xs mt-0.5 truncate">{t.location}</p>}
      </div>
    </figcaption>
  )
}

// With a cover photo, the video downloads only when played.
function Video({ t, className = '' }) {
  return (
    <video
      src={t.video}
      poster={t.image || undefined}
      controls
      playsInline
      preload={t.image ? 'none' : 'metadata'}
      aria-label={`Video review from ${t.customerName}`}
      className={`w-full aspect-[4/5] rounded-xl object-cover bg-taupe ${className}`}
    />
  )
}

function QuoteMark({ className }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 32 24" fill="currentColor" className={className}>
      <path d="M0 24V14.4C0 6.4 4.3 1.6 12.8 0l1.4 3.2C9.6 4.6 7.4 7.4 7.2 11.2H13V24H0zm18.4 0V14.4C18.4 6.4 22.7 1.6 31.2 0l1.4 3.2c-4.6 1.4-6.8 4.2-7 8H31V24H18.4z" />
    </svg>
  )
}

// The customer's photo, or their initials in a soft circle.
function Avatar({ t, className = '' }) {
  if (t.image) {
    return <img src={t.image} alt="" loading="lazy" className={`shrink-0 rounded-full object-cover bg-taupe ${className}`} />
  }
  const initials = t.customerName.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('')
  return (
    <span aria-hidden="true" className={`shrink-0 rounded-full bg-forest/10 text-forest text-xs font-semibold flex items-center justify-center ${className}`}>
      {initials}
    </span>
  )
}
