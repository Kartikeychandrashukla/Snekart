import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useProducts } from '../context/ProductsContext'
import { usePreload } from '../ssr/preload'
import { getTestimonials, getHomeSlides } from '../services/api'
import VideoReels from '../components/VideoReels'
import HamperLid from '../components/HamperLid'
import heroImage from '../assets/hero.jpeg'
import { thumbnailUrl, thumbnailSrcSet } from '../utils/images'
import { useTiers } from '../context/TiersContext'
import { tierBadgeClass } from '../utils/tiers'
import Seo from '../components/Seo'

// ── Component ─────────────────────────────────────────────────────────────────
export default function Home() {
  const { products } = useProducts()
  const preload = usePreload()
  // Products with a badge (set in Admin) are featured; until any have one, show the first few.
  const badged = products.filter(p => p.badge)
  const featuredKits = (badged.length > 0 ? badged : products).slice(0, 4)

  // Testimonials are written in Admin → Testimonials. The pre-rendered page starts with the
  // build-time list, then refreshes it quietly (same pattern as products).
  const [testimonials, setTestimonials] = useState(() => preload.testimonials ?? [])
  useEffect(() => {
    getTestimonials()
      // An admin's session also returns hidden drafts — the Home page only ever shows published ones.
      .then(list => list.filter(t => t.isPublished))
      .then(fresh => { if (fresh.length > 0 || !preload.testimonials) setTestimonials(fresh) })
      .catch(() => {})
  }, [preload.testimonials])

  // Video slides from Admin → Home Videos: build-time list first, then a quiet refresh.
  const [homeSlides, setHomeSlides] = useState(() => preload.homeSlides ?? [])
  useEffect(() => {
    getHomeSlides()
      .then(fresh => { if (fresh.length > 0 || !preload.homeSlides) setHomeSlides(fresh) })
      .catch(() => {})
  }, [preload.homeSlides])

  return (
    <div className="relative bg-cream">
      {/* The closed hamper lid: lifts away on the first scroll or tap */}
      <HamperLid />

      <Seo
        title="Snekart – Gift Hampers & Personalised Gifts in Lucknow"
        description="Thoughtful gift hampers delivered across Lucknow for birthdays, anniversaries, festivals and every occasion."
      />

      {/* ── HERO ─────────────────────────────────────────────────────────── */}
      <section
        className="relative bg-cover bg-center sm:aspect-[2/1]"
        style={{ backgroundImage: `url(${heroImage})` }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-cream via-cream/85 to-cream/25 sm:hidden" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-8 py-16">
          <div className="max-w-xl">
            <h1 className="text-5xl lg:text-6xl font-bold text-forest leading-tight mb-5">
              Gift Hampers,<br />Thoughtfully Curated.
            </h1>
            <p className="text-black text-lg leading-relaxed mb-8 max-w-md">
              Curated hampers for festivals, weddings, birthdays and corporate gifting — delivered across Lucknow.
            </p>
            <Link
              to="/occasions"
              className="inline-block bg-forest text-white text-sm font-medium px-7 py-3 rounded-lg hover:bg-forest/90 transition-colors"
            >
              Explore Hampers
            </Link>
          </div>
        </div>
      </section>

      {/* ── FEATURED HAMPERS: spotlight ──────────────────────────────────── */}
      <FeaturedSpotlight kits={featuredKits} />

      {/* ── VIDEO CAROUSEL (Admin → Home Videos; hidden until a slide has a video) ── */}
      <VideoReels slides={homeSlides} />

      {/* ── CORPORATE & BULK ORDERS ──────────────────────────────────────── */}
      <section className="bg-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-xl">
            <h2 className="text-2xl font-bold text-forest mb-2">Gifting for your team or clients?</h2>
            <p className="text-gray-500 text-sm leading-relaxed">
              Corporate and bulk hampers in any quantity, with your branding and a personal note.
              Pick from our catalogue and get a custom quote within one working day.
            </p>
          </div>
          {/* Red "Order Now" with a periodic shine sweep (none for reduced-motion visitors) */}
          <Link
            to="/corporate"
            aria-label="Order Now: corporate and bulk orders"
            className="group relative shrink-0 inline-flex items-center justify-center gap-2 overflow-hidden bg-festive text-white text-base font-bold tracking-wide px-9 py-4 rounded-xl shadow-lg shadow-festive/30 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-festive/40 hover:brightness-110"
          >
            <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/35 to-transparent animate-shine motion-reduce:hidden" />
            <span className="relative">Order Now</span>
            <span aria-hidden="true" className="relative transition-transform duration-300 group-hover:translate-x-1">→</span>
          </Link>
        </div>
      </section>

      {/* ── OCCASIONS RIBBON + WHY SNEKART (bento) ─────────────────────────── */}
      <OccasionRibbon categories={preload.categories} />
      <WhySnekart />

      {/* ── TESTIMONIALS (Admin → Testimonials; hidden until there is one) ──── */}
      {testimonials.length > 0 && <Testimonials items={testimonials} />}

    </div>
  )
}

// One testimonial at a time, in the dark-green band. Arrows appear when there is more than one.
// Media: a video (with the photo as its cover) if set, otherwise the photo in a circle,
// otherwise the original illustration.
function Testimonials({ items }) {
  const [index, setIndex] = useState(0)
  const t = items[Math.min(index, items.length - 1)]
  const go = step => setIndex(i => (i + step + items.length) % items.length)
  const long = t.quote.length > 220

  return (
    <section className="bg-forest py-16" aria-label="What our customers say">
      <div className="max-w-5xl mx-auto px-4 sm:px-8 flex flex-col md:flex-row items-center gap-10">

        {t.video ? (
          <video
            key={t.id}
            src={t.video}
            poster={t.image || undefined}
            controls
            playsInline
            preload="metadata"
            className="shrink-0 w-48 h-64 rounded-2xl object-cover bg-sage/20"
          />
        ) : t.image ? (
          <img
            src={t.image}
            alt={t.customerName}
            loading="lazy"
            className="shrink-0 w-32 h-32 rounded-full object-cover border-2 border-sage/40"
          />
        ) : (
          <div className="shrink-0 w-32 h-32 rounded-full bg-sage/20 flex items-center justify-center">
            <svg className="w-16 h-16 text-sage" fill="none" stroke="currentColor" strokeWidth="1" viewBox="0 0 64 64">
              <circle cx="32" cy="20" r="12"/>
              <path d="M10 54c0-12.15 9.85-22 22-22s22 9.85 22 22"/>
              <path d="M24 38 Q32 46 40 38" strokeLinecap="round"/>
            </svg>
          </div>
        )}

        {/* Quote */}
        <figure className="flex-1 text-center md:text-left">
          <span className="text-sage text-7xl font-serif leading-none block mb-2" aria-hidden="true">"</span>
          <blockquote className={`text-white font-medium leading-relaxed mb-4 ${long ? 'text-base md:text-lg' : 'text-xl md:text-2xl'}`}>
            {t.quote}
          </blockquote>
          <figcaption className="text-sage text-sm">
            – {t.customerName}{t.location ? `, ${t.location}` : ''}
          </figcaption>
        </figure>

        {/* Nav arrows */}
        {items.length > 1 && (
          <div className="flex gap-3 shrink-0">
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous testimonial"
              className="w-9 h-9 rounded-full border border-sage/40 text-sage flex items-center justify-center hover:bg-sage/10 transition-colors"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next testimonial"
              className="w-9 h-9 rounded-full border border-sage/40 text-sage flex items-center justify-center hover:bg-sage/10 transition-colors"
            >
              ›
            </button>
          </div>
        )}
      </div>
    </section>
  )
}

// ── Featured hampers ───────────────────────────────────────────────────────────
// A dark-green "shop window" right under the hero: one hamper shown large with its price tag,
// badge and what's inside, the rest as thumbnails that switch the spotlight. Featured = products
// with a badge (set in Admin → Products); until any have one, the first few products.
function FeaturedSpotlight({ kits }) {
  const [index, setIndex] = useState(0)
  const { tiers } = useTiers()
  const kit = kits[Math.min(index, kits.length - 1)]
  const inside = kit?.items ?? []

  return (
    <section className="relative overflow-hidden bg-forest py-20" aria-labelledby="featured-heading">
      {/* Soft colour glows, echoing the hero's gold ribbons and pastel boxes */}
      <div aria-hidden="true" className="pointer-events-none absolute -top-32 -right-24 w-[28rem] h-[28rem] rounded-full bg-marigold/25 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 -left-24 w-[26rem] h-[26rem] rounded-full bg-lavender/10 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute top-1/3 left-1/2 w-72 h-72 rounded-full bg-peach/10 blur-3xl" />

      <div className={`relative max-w-7xl mx-auto px-4 sm:px-8 grid gap-14 items-center ${kit ? 'lg:grid-cols-2' : ''}`}>

        {/* ── Words ── */}
        <div>
          <p className="flex items-center gap-3 text-marigold text-xs font-semibold uppercase tracking-[0.2em] mb-5">
            <span className="w-8 h-px bg-marigold" aria-hidden="true" />
            This season&apos;s favourites
          </p>
          <h2 id="featured-heading" className="text-4xl sm:text-5xl font-bold text-white leading-tight mb-5">
            Curated Hampers.<br />
            Made to <span className="italic text-marigold">Impress.</span>
          </h2>
          <p className="text-sage text-base leading-relaxed max-w-md mb-8">
            Every hamper is handpicked and beautifully packed — the kind of gift people remember.
          </p>

          <ul className="flex flex-wrap gap-2 mb-9">
            {['Handpicked items', 'Beautifully packed', 'Doorstep delivery'].map(point => (
              <li key={point} className="flex items-center gap-1.5 text-white/90 text-xs font-medium border border-white/15 bg-white/5 rounded-full px-3 py-1.5">
                <svg className="w-3.5 h-3.5 text-marigold" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                </svg>
                {point}
              </li>
            ))}
          </ul>

          <Link
            to="/occasions"
            className="inline-flex items-center gap-2 bg-marigold text-forest text-sm font-semibold px-7 py-3.5 rounded-lg hover:bg-warm transition-colors"
          >
            Shop All Hampers
            <span aria-hidden="true">→</span>
          </Link>

          {/* More favourites: switch the spotlight */}
          {kits.length > 1 && (
            <div className="mt-10">
              <p className="text-sage/80 text-xs uppercase tracking-wider mb-3">More favourites</p>
              <div className="flex gap-3">
                {kits.map((k, i) => (
                  <button
                    key={k.id}
                    type="button"
                    onClick={() => setIndex(i)}
                    aria-pressed={i === index}
                    aria-label={`Show ${k.name}`}
                    className={`w-16 h-16 rounded-xl overflow-hidden border-2 transition-all ${
                      i === index ? 'border-marigold scale-105' : 'border-white/10 opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img src={thumbnailUrl(k.image, 400)} alt="" loading="lazy" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ── Spotlight ── */}
        {kit && (
          <div className="relative mx-auto w-full max-w-md lg:max-w-none lg:pl-10 sm:pb-10">
            {/* Tilted colour card behind the photo */}
            <div aria-hidden="true" className="absolute top-6 left-6 right-2 lg:left-16 bottom-40 sm:bottom-16 rounded-3xl bg-lavender/80 rotate-6" />

            <div key={kit.id} className="relative animate-fade-up">
              {/* Photo, framed like a print */}
              <Link
                to={`/shop/${kit.slug}`}
                className="group block bg-cream p-3 rounded-3xl shadow-2xl -rotate-2 hover:rotate-0 transition-transform duration-500 max-w-sm sm:max-w-md"
              >
                <div className="relative aspect-[4/5] rounded-2xl overflow-hidden">
                  <img
                    src={thumbnailUrl(kit.image, 800)}
                    srcSet={thumbnailSrcSet(kit.image)}
                    sizes="(min-width: 640px) 440px, 90vw"
                    alt={kit.name}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  {kit.badge && (
                    <span className="absolute top-4 left-4 bg-marigold text-forest text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-full shadow">
                      {kit.badge}
                    </span>
                  )}
                </div>
              </Link>

              {/* Price tag hanging off the corner */}
              <div className="absolute -top-5 right-0 sm:right-6 lg:right-10 rotate-6 origin-top">
                <div className="mx-auto w-px h-6 bg-cream/70" aria-hidden="true" />
                <div className="relative bg-cream text-forest rounded-xl px-5 pt-5 pb-3 text-center shadow-xl">
                  <span aria-hidden="true" className="absolute top-2 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-forest/30" />
                  <p className="text-2xl font-bold leading-none">₹{Number(kit.price).toLocaleString('en-IN')}</p>
                  {kit.tierLabel && (
                    <span className={`inline-block mt-2 text-[10px] font-semibold px-2 py-0.5 rounded-full ${tierBadgeClass(tiers, kit.tier)}`}>
                      {kit.tierLabel}
                    </span>
                  )}
                </div>
              </div>

              {/* Rotating seal */}
              <Seal className="hidden sm:block absolute -left-8 lg:-left-14 bottom-24 w-28 h-28" />

              {/* What's inside */}
              {/* Phones: below the photo, overlapping its edge. Larger screens: floating over its corner. */}
              <div className="relative -mt-10 mx-4 sm:mx-0 sm:mt-0 sm:absolute sm:-bottom-8 sm:right-0 sm:w-72 bg-white rounded-2xl shadow-2xl p-5">
                <p className="text-forest font-bold leading-snug mb-1">{kit.name}</p>
                {inside.length > 0 && (
                  <>
                    <p className="text-gray-400 text-[11px] uppercase tracking-wider mb-2">What&apos;s inside</p>
                    <ul className="space-y-1 mb-3">
                      {inside.slice(0, 4).map(item => (
                        <li key={item} className="flex items-start gap-2 text-gray-600 text-xs leading-snug">
                          <span className="mt-1 w-1.5 h-1.5 rounded-full bg-marigold shrink-0" aria-hidden="true" />
                          {item}
                        </li>
                      ))}
                      {inside.length > 4 && <li className="text-gray-400 text-xs pl-3.5">+ {inside.length - 4} more</li>}
                    </ul>
                  </>
                )}
                <Link to={`/shop/${kit.slug}`} className="inline-flex items-center gap-1 text-forest text-sm font-semibold hover:underline">
                  View this hamper <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

// Round "stamp" that slowly turns (stops for visitors who prefer less motion).
function Seal({ className }) {
  return (
    <div className={className} aria-hidden="true">
      <div className="relative w-full h-full rounded-full bg-forest border border-marigold/60 shadow-xl">
        <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full animate-spin-slow motion-reduce:animate-none">
          <defs>
            <path id="seal-circle" d="M50,50 m-36,0 a36,36 0 1,1 72,0 a36,36 0 1,1 -72,0" />
          </defs>
          {/* textLength spreads the words evenly round the whole circle (2π × 36 ≈ 226) */}
          <text className="fill-marigold" style={{ fontSize: '10px', fontWeight: 600 }}>
            <textPath href="#seal-circle" textLength="222" lengthAdjust="spacing">HANDPACKED • WITH CARE •</textPath>
          </text>
        </svg>
        <svg viewBox="0 0 24 24" className="absolute inset-0 m-auto w-7 h-7 text-marigold" fill="currentColor">
          <path d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
        </svg>
      </div>
    </div>
  )
}

// ── Occasions ribbon ───────────────────────────────────────────────────────────
// A slightly tilted green band of festival and occasion names (from Admin → Categories), each a
// link to its page, scrolling sideways. Pauses on hover; stands still for reduced-motion visitors.
function OccasionRibbon({ categories }) {
  const items = [
    ...(categories?.Festival ?? []).map(c => ({ name: c.name, to: `/festivals/${c.slug}` })),
    ...(categories?.Occasion ?? []).map(c => ({ name: c.name, to: `/occasions/${c.slug}` })),
  ]
  if (items.length === 0) return null

  // Repeat short lists so one copy is wider than the screen (no gap in the loop).
  const copy = []
  while (copy.length < 14) copy.push(...items)

  const renderCopy = hidden => (
    <ul className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {copy.map((item, i) => (
        <li key={i} className="flex items-center">
          <Link
            to={item.to}
            tabIndex={hidden ? -1 : undefined}
            className="px-6 text-lg sm:text-xl font-semibold text-cream hover:text-marigold transition-colors whitespace-nowrap"
          >
            {item.name}
          </Link>
          <span className="text-marigold text-sm" aria-hidden="true">✦</span>
        </li>
      ))}
    </ul>
  )

  return (
    <nav aria-label="Shop by festival or occasion" className="overflow-hidden bg-cream py-10">
      <div className="-rotate-1 bg-forest py-4 shadow-lg motion-reduce:overflow-x-auto">
        <div className="flex w-max animate-marquee hover:[animation-play-state:paused] motion-reduce:animate-none">
          {renderCopy(false)}
          {renderCopy(true)}
        </div>
      </div>
    </nav>
  )
}

// ── Why Snekart: bento grid ────────────────────────────────────────────────────
// Four tiles of different sizes and colours instead of a plain row of icons.
function WhySnekart() {
  return (
    <section className="bg-cream pb-20" aria-labelledby="why-heading">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="max-w-2xl mb-10">
          <p className="text-marigold text-xs font-semibold uppercase tracking-[0.2em] mb-3">Why Snekart</p>
          <h2 id="why-heading" className="text-3xl sm:text-4xl font-bold text-forest leading-tight">
            Thoughtful from the first pick to the doorstep.
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 lg:auto-rows-[minmax(200px,auto)] gap-4">

          {/* Big photo tile */}
          <div
            className="relative sm:col-span-2 lg:row-span-2 min-h-[320px] rounded-3xl overflow-hidden bg-cover bg-[position:70%_60%]"
            style={{ backgroundImage: `url(${heroImage})` }}
          >
            <div className="absolute inset-0 bg-gradient-to-t from-forest via-forest/40 to-transparent" />
            <div className="absolute bottom-0 p-7 sm:p-9">
              <span className="inline-block bg-marigold text-forest text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full mb-4">
                Handpicked Quality
              </span>
              <p className="text-white text-2xl sm:text-3xl font-bold leading-snug max-w-md">
                Every item is chosen, checked and packed by hand.
              </p>
            </div>
          </div>

          {/* Delivery tile */}
          <div className="relative sm:col-span-2 rounded-3xl bg-peach p-7 pb-28 lg:pb-7 overflow-hidden transition-transform duration-300 hover:-translate-y-1">
            <p className="text-forest/60 text-xs font-semibold uppercase tracking-wider mb-2">Delivery</p>
            <h3 className="text-forest text-2xl font-bold mb-1">Delivered to Your Door</h3>
            <p className="text-forest/70 text-sm max-w-[16rem]">To homes and offices, packed with care.</p>
            {/* Route from shop to door */}
            <svg aria-hidden="true" viewBox="0 0 220 110" className="absolute right-4 bottom-3 w-48 sm:w-56 text-forest" fill="none">
              <path d="M18 88 C 60 20, 120 110, 196 34" stroke="currentColor" strokeWidth="2.5" strokeDasharray="6 7" strokeLinecap="round" opacity=".45" />
              <circle cx="18" cy="88" r="7" fill="currentColor" />
              <path d="M196 8c-8.3 0-15 6.5-15 14.6C181 33.5 196 48 196 48s15-14.5 15-25.4C211 14.5 204.3 8 196 8z" fill="#2F4A3F" />
              <circle cx="196" cy="22" r="5" fill="#F6C9B2" />
            </svg>
          </div>

          {/* Corporate tile (links to /corporate) */}
          <Link
            to="/corporate"
            className="group relative rounded-3xl bg-forest p-7 flex flex-col justify-between min-h-[200px] transition-transform duration-300 hover:-translate-y-1"
          >
            <div>
              <h3 className="text-white text-xl font-bold mb-1.5">Corporate &amp; Bulk Orders</h3>
              <p className="text-sage text-sm">Hampers for teams, clients and events.</p>
            </div>
            <span className="inline-flex items-center gap-2 text-marigold text-sm font-semibold mt-6">
              Get a quote
              <span className="w-8 h-8 rounded-full bg-marigold text-forest flex items-center justify-center transition-transform group-hover:translate-x-1" aria-hidden="true">→</span>
            </span>
          </Link>

          {/* Personalised tile, with a little gift note */}
          <div className="relative rounded-3xl bg-lavender p-7 min-h-[200px] overflow-hidden transition-transform duration-300 hover:-translate-y-1">
            <h3 className="text-forest text-xl font-bold mb-1.5">Personalised Gifting</h3>
            <p className="text-forest/70 text-sm mb-6">Put together for the person and the moment.</p>
            <div aria-hidden="true" className="absolute -right-3 -bottom-3 w-40 rotate-6 bg-white rounded-xl shadow-lg px-4 py-3">
              <p className="text-gray-400 text-[10px] uppercase tracking-wider mb-1">A note for you</p>
              <p className="text-forest text-sm italic leading-snug">“Made just for you, with love.” <span className="text-blush not-italic">♥</span></p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
