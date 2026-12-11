import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Seo from '../components/Seo'
import { useProducts } from '../context/ProductsContext'
import { useTiers } from '../context/TiersContext'
import { usePreload } from '../ssr/preload'
import { SITE, absoluteUrl } from '../seo/site'
import { thumbnailUrl, thumbnailSrcSet } from '../utils/images'
import heroImage from '../assets/hero.jpeg'
import logo from '../assets/logo.jpeg'

// ── About page ─────────────────────────────────────────────────────────────────
// One scrolling page, top to bottom: hero → origin story → feature panel → three promises →
// vision & mission → timeline → awards → team → stats. Flat, square-cornered, forest green as
// the accent. Everything worth editing lives in the constants just below.
//
// Sections with no content yet (AWARDS, TEAM) are hidden rather than shown with made-up entries.

// Founder's name: appears in the origin story and the Organization JSON-LD once filled in.
const FOUNDER = ''

// Optional photos for each slot (import them from ../assets, or paste a full URL). Any slot left
// as null uses a photo from the live catalogue instead, so the page never shows an empty box.
const PHOTOS = {
  hero:     heroImage,
  feature:  null,
  vision:   null,
  mission:  null,
  timeline: null,
}

const PROMISES = [
  { Icon: GiftIcon,  title: 'Curated for the moment', text: 'Every hamper starts with the occasion it is for.' },
  { Icon: HandIcon,  title: 'Packed by hand',         text: 'Every item is chosen, checked and packed by hand.' },
  { Icon: TagIcon,   title: 'For every budget',       text: 'Three price tiers, so no one is priced out of care.' },
]

const MILESTONES = [
  { year: 'Apr 2025', text: 'Snekart is founded in Lucknow.' },
  { year: 'Jun 2025', text: 'Soft launch, and our first 100 customers.' },
  { year: 'Jul 2025', text: 'Official launch, and our hampers go live on marketplaces.' },
  { year: 'Aug 2025', text: 'The Mood Box subscription launches.' },
  { year: 'Sep 2025', text: 'Our first festival season, working with creators across India.' },
]

// { name: 'Award name', by: 'Awarded by · Year' }. Section hidden while empty.
const AWARDS = []

// { name: 'Full name', role: 'Role', photo: importedImage or URL }. Section hidden while empty.
const TEAM = []

export default function AboutUs() {
  const { products } = useProducts()
  const { tiers } = useTiers()
  const { categories } = usePreload()

  // Catalogue photos fill any slot without its own photo (first products with an image).
  const catalogue = products.map(p => p.image).filter(Boolean)
  const photo = (slot, i) => PHOTOS[slot] ?? catalogue[i] ?? null

  const occasionCount = (categories?.Festival?.length ?? 0) + (categories?.Occasion?.length ?? 0)
  const stats = [
    { value: products.length, label: 'Hampers in our range' },
    { value: occasionCount,   label: 'Occasions & festivals' },
    { value: tiers.length,    label: 'Price tiers' },
    { value: 2025,            label: 'Founded in Lucknow', still: true },
  ].filter(s => s.value > 0)

  return (
    <div className="bg-cream">
      <Seo
        title="About Snekart – A Lucknow Gifting Brand"
        description="Founded in Lucknow in 2025, Snekart creates thoughtful, curated gift hampers for every feeling and occasion."
      />
      <OrganizationJsonLd />

      <Hero image={PHOTOS.hero} />
      <Story />
      <FeaturePanel image={photo('feature', 0)} />
      <Promises />
      <VisionMission vision={photo('vision', 1)} mission={photo('mission', 2)} />
      <Timeline image={photo('timeline', 3)} />
      {AWARDS.length > 0 && <Awards />}
      {TEAM.length > 0 && <Team />}
      {stats.length > 0 && <Stats stats={stats} />}
    </div>
  )
}

// ── Shared bits ────────────────────────────────────────────────────────────────

const H2 = 'text-3xl sm:text-4xl font-bold text-forest leading-tight'
const CONTAINER = 'max-w-7xl mx-auto px-4 sm:px-8'
const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2'

// An uploaded image gets its resized variants; bundled or external images are used as they are.
function Photo({ src, alt, className = '', sizes = '(min-width: 1024px) 50vw, 100vw', width = 1200, height = 675, priority = false }) {
  if (!src) return null
  return (
    <img
      src={thumbnailUrl(src, 800)}
      srcSet={thumbnailSrcSet(src)}
      sizes={sizes}
      alt={alt}
      width={width}
      height={height}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
      decoding="async"
      className={`block w-full object-cover ${className}`}
    />
  )
}

function OrganizationJsonLd() {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Snekart',
    url: SITE,
    logo: absoluteUrl(logo),
    foundingDate: '2025-04',
    foundingLocation: { '@type': 'Place', name: 'Lucknow, India' },
    ...(FOUNDER && { founder: { '@type': 'Person', name: FOUNDER } }),
  }
  // "<" escaped so the JSON can never close the <script> tag early.
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  )
}

// Horizontal scroller (CSS scroll-snap) with prev/next buttons that page by one screenful.
function useScroller() {
  const ref = useRef(null)
  const [edges, setEdges] = useState({ start: true, end: false })

  const update = useCallback(() => {
    const el = ref.current
    if (!el) return
    setEdges({
      start: el.scrollLeft <= 4,
      end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4,
    })
  }, [])

  useEffect(() => {
    const el = ref.current
    if (!el) return
    update()
    el.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      el.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [update])

  const page = dir => {
    const el = ref.current
    if (!el) return
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollBy({ left: dir * el.clientWidth, behavior: smooth ? 'smooth' : 'auto' })
  }

  return { ref, edges, prev: () => page(-1), next: () => page(1) }
}

function ArrowButton({ dir, onClick, disabled, label, tone = 'light' }) {
  const tones = {
    light: 'border-white/70 text-white hover:bg-white hover:text-forest focus-visible:outline-white',
    dark:  'border-forest/30 text-forest bg-white hover:bg-forest hover:text-white focus-visible:outline-forest',
  }
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className={`w-11 h-11 shrink-0 rounded-full border flex items-center justify-center transition-colors disabled:opacity-30 disabled:pointer-events-none ${FOCUS} ${tones[tone]}`}
    >
      <svg viewBox="0 0 24 24" className={`w-5 h-5 ${dir < 0 ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-6-6 6 6-6 6" />
      </svg>
    </button>
  )
}

const NO_SCROLLBAR = '[scrollbar-width:none] [&::-webkit-scrollbar]:hidden'

// ── 1. Hero ────────────────────────────────────────────────────────────────────

function Hero({ image }) {
  return (
    <section className="relative h-[340px] sm:h-[420px] lg:h-[480px] overflow-hidden bg-forest">
      <Photo src={image} alt="" priority sizes="100vw" width={1920} height={960} className="absolute inset-0 h-full" />
      <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-black/10" aria-hidden="true" />
      <div className={`relative h-full flex items-center ${CONTAINER}`}>
        <h1 className="text-white">
          <span className="block text-lg sm:text-xl font-light mb-2">About Snekart</span>
          <span className="block text-5xl lg:text-6xl font-bold leading-tight">Gifting with<br />meaning.</span>
        </h1>
      </div>
    </section>
  )
}

// ── 2. How it started ──────────────────────────────────────────────────────────

function Story() {
  const by = FOUNDER ? `, started by ${FOUNDER}` : ''
  return (
    <section className="py-16 sm:py-20" aria-labelledby="story-heading">
      <div className={CONTAINER}>
        <h2 id="story-heading" className={`${H2} mb-6`}>How it all started</h2>
        <p className="max-w-4xl text-gray-600 text-lg sm:text-xl leading-relaxed">
          Snekart began in Lucknow in April 2025{by}, because we noticed something missing: no brand
          was asking <em>how you feel</em> before selling you something. Everyone sold products. Nobody
          sold understanding. So we set out to build hampers around the moment they are for, and the
          person they are going to.
        </p>
      </div>
    </section>
  )
}

// ── 3. Feature panel ───────────────────────────────────────────────────────────

function FeaturePanel({ image }) {
  return (
    <section className="bg-taupe" aria-labelledby="feature-heading">
      <div className={`${CONTAINER} py-16 sm:py-20 grid grid-cols-1 lg:grid-cols-[11fr_9fr] gap-10 lg:gap-16 items-center`}>
        {image && <Photo src={image} alt="A Snekart gift hamper" className="aspect-[4/3]" width={1200} height={900} />}
        <div className={image ? '' : 'lg:col-span-2 max-w-3xl'}>
          <h2 id="feature-heading" className={`${H2} mb-5`}>Tell us the occasion. We will do the rest.</h2>
          <p className="text-gray-600 text-base sm:text-lg leading-relaxed mb-6">
            A festival, a wedding, a birthday or a thank-you to your team: there is a Snekart hamper
            made for exactly that moment. We curate every hamper around what it is for, so you never
            have to guess what to give.
          </p>
          <Link
            to="/occasions"
            className={`inline-flex items-center gap-1 text-forest text-sm font-semibold underline decoration-forest/30 underline-offset-4 hover:decoration-forest ${FOCUS} focus-visible:outline-forest`}
          >
            Shop by occasion <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </section>
  )
}

// ── 4. Three promises ──────────────────────────────────────────────────────────

function Promises() {
  return (
    <section className="py-16 sm:py-20" aria-labelledby="promises-heading">
      <div className={CONTAINER}>
        <h2 id="promises-heading" className={`${H2} text-center mb-12`}>What every hamper promises</h2>
        <ul className="grid grid-cols-1 sm:grid-cols-3 gap-10 sm:gap-8">
          {PROMISES.map(({ Icon, title, text }) => (
            <li key={title} className="text-center">
              <Icon className="w-14 h-14 mx-auto mb-5" />
              <h3 className="text-gray-900 text-lg sm:text-xl font-semibold mb-1.5">{title}</h3>
              <p className="text-gray-600 text-sm sm:text-base leading-relaxed max-w-xs mx-auto">{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

// Two-tone line icons: forest outline with one marigold fill.
function GiftIcon({ className }) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
      <rect x="9" y="22" width="30" height="18" className="fill-marigold/70" />
      <path className="stroke-forest" d="M7 15h34v7H7zM9 22v18h30V22M24 15v25M24 15c-3-6-11-7-11-2s8 2 11 2zm0 0c3-6 11-7 11-2s-8 2-11 2z" />
    </svg>
  )
}
function HandIcon({ className }) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      <rect x="17" y="8" width="14" height="12" className="fill-marigold/70" />
      <path className="stroke-forest" d="M17 8h14v12H17zM5 30h7l8 3h8a3 3 0 0 1 0 6h-9m9-6 11-5a3 3 0 0 1 3 5l-14 8H12M5 30v12h7V30" />
    </svg>
  )
}
function TagIcon({ className }) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
      <circle cx="31" cy="15" r="3.5" className="fill-marigold" />
      <path className="stroke-forest" d="M26 6h16v16L22 42 6 26 26 6z" />
      <circle cx="31" cy="15" r="3.5" className="stroke-forest" />
    </svg>
  )
}

// ── 5. Vision & mission ────────────────────────────────────────────────────────

function VisionMission({ vision, mission }) {
  const blocks = [
    {
      id: 'vision', title: 'Vision', image: vision,
      text: 'To be India’s most loved gifting brand by 2027, the first name people think of when a moment deserves more than a generic box.',
    },
    {
      id: 'mission', title: 'Mission', image: mission,
      text: 'Celebrate every moment and gift with meaning: a hamper curated for exactly the moment it is for, at a price that leaves no one out.',
    },
  ]
  return (
    <section className="pb-16 sm:pb-20" aria-label="Vision and mission">
      <div className={`${CONTAINER} grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-6`}>
        {blocks.map(b => (
          <article key={b.id} aria-labelledby={`${b.id}-heading`}>
            {b.image && <Photo src={b.image} alt="" className="aspect-video mb-6" sizes="(min-width: 768px) 50vw, 100vw" />}
            <h2 id={`${b.id}-heading`} className={`${H2} mb-3`}>{b.title}</h2>
            <p className="text-gray-600 text-base sm:text-lg leading-relaxed">{b.text}</p>
          </article>
        ))}
      </div>
    </section>
  )
}

// ── 6. Timeline ────────────────────────────────────────────────────────────────

function Timeline({ image }) {
  const { ref, edges, prev, next } = useScroller()
  return (
    <section className="relative overflow-hidden bg-forest text-white" aria-labelledby="timeline-heading">
      <Photo src={image} alt="" sizes="100vw" width={1920} height={1080} className="absolute inset-0 h-full" />
      <div className="absolute inset-0 bg-black/60" aria-hidden="true" />

      <div className={`relative ${CONTAINER} py-16 sm:py-20`}>
        <div className="flex items-end justify-between gap-6 mb-12">
          <h2 id="timeline-heading" className="text-3xl sm:text-4xl font-bold leading-tight">Our journey so far</h2>
          <div className="hidden sm:flex gap-3">
            <ArrowButton dir={-1} onClick={prev} disabled={edges.start} label="Previous milestones" />
            <ArrowButton dir={1} onClick={next} disabled={edges.end} label="Next milestones" />
          </div>
        </div>

        <ol
          ref={ref}
          tabIndex={0}
          aria-label="Milestones, scroll sideways for more"
          className={`flex overflow-x-auto snap-x snap-mandatory ${NO_SCROLLBAR} ${FOCUS} focus-visible:outline-white`}
        >
          {MILESTONES.map(m => (
            <li key={m.year} className="w-[85%] sm:w-1/2 lg:w-1/3 shrink-0 snap-start pr-8">
              <div className="relative h-4 mb-6" aria-hidden="true">
                <span className="absolute left-0 right-0 top-1/2 border-t-2 border-dashed border-white/50" />
                <span className="absolute left-0 top-0 w-4 h-4 rounded-full bg-white" />
              </div>
              <p className="text-3xl font-bold mb-2">{m.year}</p>
              <p className="text-white/90 text-base leading-relaxed max-w-xs">{m.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

// ── 7. Awards (hidden while AWARDS is empty) ───────────────────────────────────

function Awards() {
  return (
    <section className="py-16 sm:py-20" aria-labelledby="awards-heading">
      <div className={CONTAINER}>
        <h2 id="awards-heading" className={`${H2} text-center mb-12`}>Recognition</h2>
        <ul className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-10 max-w-4xl mx-auto">
          {AWARDS.map(a => (
            <li key={a.name} className="relative aspect-square max-w-[220px] w-full mx-auto flex flex-col items-center justify-center text-center px-10">
              <Laurel className="absolute inset-0 w-full h-full text-marigold" />
              <p className="relative text-gray-900 text-sm sm:text-lg font-semibold leading-snug">{a.name}</p>
              {a.by && <p className="relative text-gray-600 text-xs mt-1">{a.by}</p>}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

// A wreath of leaves along two arcs, open at the top.
function Laurel({ className }) {
  const leaves = []
  for (let i = 0; i < 9; i++) {
    const angle = 115 + i * 17 // degrees, from lower middle up the side
    const rad = (angle * Math.PI) / 180
    const x = 50 + 40 * Math.cos(rad)
    const y = 50 + 40 * Math.sin(rad)
    leaves.push({ x, y, rot: angle + 90 })
  }
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      {[1, -1].map(side => (
        <g key={side} transform={side < 0 ? 'translate(100 0) scale(-1 1)' : undefined}>
          <path d="M50 90 A40 40 0 0 1 14 30" fill="none" stroke="currentColor" strokeWidth="1.2" />
          {leaves.map((l, i) => (
            <ellipse key={i} cx={l.x} cy={l.y} rx="2.6" ry="6" fill="currentColor" transform={`rotate(${l.rot - 25} ${l.x} ${l.y}) translate(-4 0)`} />
          ))}
        </g>
      ))}
    </svg>
  )
}

// ── 8. Team (hidden while TEAM is empty) ───────────────────────────────────────

function Team() {
  const { ref, edges, next, prev } = useScroller()
  return (
    <section className="pb-16 sm:pb-20 pt-4" aria-labelledby="team-heading">
      <div className={CONTAINER}>
        <h2 id="team-heading" className={`${H2} text-center mb-3`}>The people behind Snekart</h2>
        <p className="text-gray-600 text-base sm:text-lg text-center mb-10">The small team that picks, packs and sends every hamper.</p>

        <div className="relative">
          <ul
            ref={ref}
            tabIndex={0}
            aria-label="Team members, scroll sideways for more"
            className={`flex gap-4 overflow-x-auto snap-x snap-mandatory ${NO_SCROLLBAR} ${FOCUS} focus-visible:outline-forest`}
          >
            {TEAM.map(p => (
              <li key={p.name} className="relative w-[80%] sm:w-[calc((100%-2rem)/3)] lg:w-[calc((100%-3rem)/4)] shrink-0 snap-start aspect-[2/3] bg-taupe overflow-hidden">
                <Photo src={p.photo} alt={`${p.name}, ${p.role}`} sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 80vw" width={600} height={900} className="h-full" />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-5 pt-16 text-white">
                  <p className="text-lg font-medium">{p.name}</p>
                  <p className="text-sm text-white/85">{p.role}</p>
                </div>
              </li>
            ))}
          </ul>
          <div className="hidden sm:flex absolute -right-5 top-1/2 -translate-y-1/2 flex-col gap-3">
            <ArrowButton dir={1} onClick={next} disabled={edges.end} label="Next team members" tone="dark" />
            <ArrowButton dir={-1} onClick={prev} disabled={edges.start} label="Previous team members" tone="dark" />
          </div>
        </div>
      </div>
    </section>
  )
}

// ── 9. Stats band ──────────────────────────────────────────────────────────────

function Stats({ stats }) {
  const ref = useRef(null)
  const [progress, setProgress] = useState(1) // 1 = final numbers (what the pre-rendered page shows)

  // Count up once when the band scrolls into view; skipped for reduced-motion visitors.
  useEffect(() => {
    const el = ref.current
    if (!el || !('IntersectionObserver' in window)) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let frame
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      const start = performance.now()
      const tick = now => {
        const t = Math.min((now - start) / 1200, 1)
        setProgress(1 - Math.pow(1 - t, 3)) // ease-out
        if (t < 1) frame = requestAnimationFrame(tick)
      }
      frame = requestAnimationFrame(tick)
    }, { threshold: 0.4 })
    observer.observe(el)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <section ref={ref} className="bg-forest text-white" aria-label="Snekart in numbers">
      <ul className={`${CONTAINER} py-10 flex flex-wrap justify-center gap-y-8 lg:divide-x lg:divide-dashed lg:divide-white/40`}>
        {stats.map(s => (
          <li key={s.label} className="w-1/2 lg:w-1/4 text-center px-4">
            <p className="text-4xl sm:text-5xl font-bold tabular-nums">
              {s.still ? s.value : Math.round(s.value * progress)}
            </p>
            <p className="text-sm text-white/85 mt-1">{s.label}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
