import { useState } from 'react'
import { Link } from 'react-router-dom'
import { submitEnquiry } from '../services/api'
import { usePreload } from '../ssr/preload'
import Seo from '../components/Seo'
import { whatsappLink } from '../config/contact'

const OCCASIONS = [
  'Diwali / festival gifting',
  'Employee gifting',
  'Client & partner gifting',
  'Employee onboarding kits',
  'Event or conference',
  'Wedding or family function',
  'Other',
]

const BUDGETS = [
  'Under ₹500',
  '₹500 – ₹1,000',
  '₹1,000 – ₹2,000',
  '₹2,000 – ₹5,000',
  'Above ₹5,000',
  'Not sure yet',
]

const benefits = [
  { title: 'Any budget, any quantity', desc: 'From 10 hampers to a few thousand, at a price that suits you.' },
  { title: 'Your brand, your note', desc: 'Add your logo, a personal message card or custom packaging.' },
  { title: 'Delivered across Lucknow', desc: 'To your office, or straight to each person’s door.' },
  { title: 'One point of contact', desc: 'One person handles your order from the quote to delivery.' },
]

const steps = [
  { n: '1', title: 'Choose your hampers', desc: 'Browse our corporate catalogue and note the hampers you like.' },
  { n: '2', title: 'Send an enquiry', desc: 'Tell us the hampers, quantity and date. It takes about a minute.' },
  { n: '3', title: 'Get a quote, we deliver', desc: 'We reply within one working day, then pack by hand and deliver on time.' },
]

const EMPTY = {
  name: '', company: '', phone: '', email: '', quantity: '',
  budget: '', occasion: '', deliveryDate: '', message: '', website: '',
}

// The same checks the API makes, so most mistakes are caught before sending.
function validate(form) {
  const errors = {}
  if (!form.name.trim()) errors.name = 'Please enter your name.'
  const digits = form.phone.replace(/[\s\-()]/g, '').replace(/^\+/, '')
  if (!/^\d{10,15}$/.test(digits)) errors.phone = 'Please enter a valid phone number.'
  if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) errors.email = 'Please enter a valid email address.'
  const qty = Number(form.quantity)
  if (!Number.isInteger(qty) || qty < 1) errors.quantity = 'Please enter how many hampers you need.'
  return errors
}

// Sets the date picker's earliest day when it's opened, so the pre-rendered HTML never carries
// the build day's date. The API rejects past dates anyway.
function blockPastDates(e) {
  e.target.min = todayIso()
}

function todayIso() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export default function Corporate() {
  const preload = usePreload()
  // The Corporate Gifting catalogue (Admin → Categories → Occasion "corporate"); all occasions if it's gone.
  const hasCorporate = preload.categories?.Occasion?.some(c => c.slug === 'corporate')
  const catalogueUrl = hasCorporate ? '/occasions/corporate' : '/occasions'

  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [sending, setSending] = useState(false)
  const [sendError, setSendError] = useState('')
  const [sent, setSent] = useState('')

  function handleChange(e) {
    const { name, value } = e.target
    setForm(f => ({ ...f, [name]: value }))
    if (errors[name]) setErrors(errs => ({ ...errs, [name]: undefined }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const found = validate(form)
    setErrors(found)
    if (Object.keys(found).length > 0) return

    setSending(true)
    setSendError('')
    try {
      const result = await submitEnquiry({
        ...form,
        quantity:     Number(form.quantity),
        deliveryDate: form.deliveryDate || null,
      })
      setSent(result.message)
      setForm(EMPTY)
    } catch (err) {
      setSendError(err.message)
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="bg-cream min-h-screen">
      <Seo
        title="Corporate Gift Hampers in Lucknow – Bulk Orders | Snekart"
        description="Corporate gift hampers in Lucknow for employees, clients and events. Tell us your quantity, budget and date, and get a custom quote within one working day."
      />

      {/* ── Hero ───────────────────────────────────────────────────────── */}
      <div className="bg-forest text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-8 py-20 text-center">
          <p className="text-sage text-sm font-semibold uppercase tracking-widest mb-4">Corporate &amp; Bulk Orders</p>
          <h1 className="text-4xl font-bold mb-5 leading-tight">
            Gift hampers for your<br />team, clients and events
          </h1>
          <p className="text-sage/80 text-base max-w-2xl mx-auto leading-relaxed mb-8">
            Thoughtfully curated hampers in any quantity, packed by hand and delivered across Lucknow.
            Tell us what you need and we&apos;ll send you a custom quote.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to={catalogueUrl}
              className="bg-white text-forest font-semibold px-8 py-3.5 rounded-xl hover:bg-cream transition-colors"
            >
              Browse Corporate Hampers
            </Link>
            <a
              href="#enquiry"
              className="border border-sage text-sage font-semibold px-8 py-3.5 rounded-xl hover:bg-white/10 transition-colors"
            >
              Get a Quote
            </a>
          </div>
        </div>
      </div>

      {/* ── Benefits ───────────────────────────────────────────────────── */}
      <div className="max-w-6xl mx-auto px-4 sm:px-8 py-16">
        <h2 className="text-2xl font-bold text-forest mb-10 text-center">Why companies choose Snekart</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {benefits.map(b => (
            <div key={b.title} className="bg-white border border-taupe rounded-2xl p-6">
              <h3 className="text-forest font-bold mb-2">{b.title}</h3>
              <p className="text-gray-500 text-sm leading-relaxed">{b.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── How it works ───────────────────────────────────────────────── */}
      <div className="bg-white border-y border-taupe">
        <div className="max-w-5xl mx-auto px-4 sm:px-8 py-16">
          <h2 className="text-2xl font-bold text-forest mb-10 text-center">How it works</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            {steps.map(s => (
              <div key={s.n} className="text-center">
                <div className="w-10 h-10 rounded-full bg-forest text-white font-bold flex items-center justify-center mx-auto mb-4">
                  {s.n}
                </div>
                <h3 className="text-forest font-bold mb-1.5">{s.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
          <div className="text-center mt-10">
            <Link
              to={catalogueUrl}
              className="inline-block bg-forest text-white text-sm font-semibold px-7 py-3 rounded-xl hover:bg-forest/90 transition-colors"
            >
              Browse Corporate Hampers
            </Link>
          </div>
        </div>
      </div>

      {/* ── Enquiry form ───────────────────────────────────────────────── */}
      <div id="enquiry" className="max-w-6xl mx-auto px-4 sm:px-8 py-16 sm:py-20 scroll-mt-20">
        <div className="grid lg:grid-cols-[2fr_3fr] bg-white rounded-3xl overflow-hidden border border-taupe shadow-xl shadow-forest/10">

          {/* Left: the pitch, a live gift-tag preview and other ways to reach us */}
          <div className="relative overflow-hidden bg-forest text-white p-8 sm:p-10 flex flex-col">
            <div aria-hidden="true" className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-marigold/20 blur-3xl" />
            <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-lavender/10 blur-3xl" />

            <div className="relative">
              <p className="text-marigold text-xs font-semibold uppercase tracking-widest mb-3">Request a quote</p>
              <h2 className="text-3xl font-bold leading-tight mb-4">
                Tell us what you need.<br className="hidden sm:block" />{' '}
                We&apos;ll <span className="italic text-marigold">handle the rest.</span>
              </h2>
              <p className="text-sage/80 text-sm leading-relaxed mb-6">
                Takes about a minute. We&apos;ll send you a custom quote within one working day.
              </p>
              <ul className="space-y-3 mb-8">
                {['Reply within one working day', 'Your logo and a personal note', 'One person from quote to delivery'].map(t => (
                  <li key={t} className="flex items-center gap-3 text-sm">
                    <span className="flex w-6 h-6 shrink-0 items-center justify-center rounded-full bg-marigold/20 text-marigold">
                      <svg aria-hidden="true" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={3} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                      </svg>
                    </span>
                    {t}
                  </li>
                ))}
              </ul>
            </div>

            <GiftTag form={form} />

            <div className="relative mt-auto pt-8 border-t border-white/10">
              <p className="text-sage/80 text-xs mb-3">Prefer to talk?</p>
              <div className="flex flex-wrap gap-2.5">
                <a
                  href={whatsappLink('Hi Snekart! I would like a quote for corporate / bulk hampers.')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-white/10 border border-white/15 hover:bg-white/20 text-white text-sm font-medium px-4 py-2 rounded-full transition-colors"
                >
                  <svg aria-hidden="true" viewBox="0 0 24 24" className="w-4 h-4 fill-[#25D366]"><path d={WHATSAPP_PATH} /></svg>
                  WhatsApp us
                </a>
                <a
                  href="mailto:team@snekart.in"
                  className="inline-flex items-center gap-2 bg-white/10 border border-white/15 hover:bg-white/20 text-white text-sm font-medium px-4 py-2 rounded-full transition-colors"
                >
                  <svg aria-hidden="true" className="w-4 h-4 text-marigold" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
                  </svg>
                  team@snekart.in
                </a>
              </div>
              <p className="text-sage/80 text-xs mt-5">
                Haven&apos;t picked your hampers yet?{' '}
                <Link to={catalogueUrl} className="text-marigold font-semibold hover:underline">Browse the catalogue →</Link>
              </p>
            </div>
          </div>

          {/* Right: the form, or the thank-you once sent */}
          <div className="p-6 sm:p-10">
            {sent ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-10 animate-fade-up" role="status">
                <div className="relative mb-6">
                  <span aria-hidden="true" className="absolute -top-2 -left-4 w-2.5 h-2.5 rounded-full bg-marigold" />
                  <span aria-hidden="true" className="absolute top-1 -right-5 w-2 h-2 rounded-full bg-blush" />
                  <span aria-hidden="true" className="absolute -bottom-1 -right-3 w-3 h-3 rounded-full bg-lavender" />
                  <span aria-hidden="true" className="absolute bottom-2 -left-6 w-1.5 h-1.5 rounded-full bg-festive" />
                  <div className="w-20 h-20 rounded-full bg-sage/40 flex items-center justify-center">
                    <svg aria-hidden="true" className="w-9 h-9 text-forest" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                    </svg>
                  </div>
                </div>
                <p className="text-forest font-bold text-2xl mb-2">Your enquiry is on its way!</p>
                <p className="text-gray-500 text-sm max-w-sm mb-8">{sent}</p>
                <div className="flex flex-col sm:flex-row gap-3">
                  <Link
                    to={catalogueUrl}
                    className="bg-forest text-white text-sm font-semibold px-6 py-3 rounded-xl hover:bg-forest/90 transition-colors"
                  >
                    Browse Hampers
                  </Link>
                  <button
                    type="button"
                    onClick={() => setSent('')}
                    className="border border-taupe text-forest text-sm font-semibold px-6 py-3 rounded-xl hover:border-forest transition-colors"
                  >
                    Send Another Enquiry
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-9">
                <Step n="1" title="About you">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field label="Your name *" name="name" value={form.name} onChange={handleChange} error={errors.name} autoComplete="name" />
                    <Field label="Company" name="company" value={form.company} onChange={handleChange} autoComplete="organization" placeholder="Optional" />
                    <Field label="Phone / WhatsApp *" name="phone" type="tel" value={form.phone} onChange={handleChange} error={errors.phone} autoComplete="tel" placeholder="+91 98765 43210" />
                    <Field label="Email *" name="email" type="email" value={form.email} onChange={handleChange} error={errors.email} autoComplete="email" placeholder="you@company.com" />
                  </div>
                </Step>

                <Step n="2" title="Your order">
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <Field label="Number of hampers *" name="quantity" type="number" min="1" inputMode="numeric" value={form.quantity} onChange={handleChange} error={errors.quantity} placeholder="e.g. 50" />
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {QUICK_QUANTITIES.map(q => (
                            <button
                              key={q}
                              type="button"
                              onClick={() => handleChange({ target: { name: 'quantity', value: String(q) } })}
                              aria-pressed={form.quantity === String(q)}
                              className={`text-xs font-medium px-2.5 py-1 rounded-full border transition-colors ${
                                form.quantity === String(q)
                                  ? 'bg-marigold/20 border-marigold text-forest'
                                  : 'border-taupe text-gray-500 hover:border-forest hover:text-forest'
                              }`}
                            >
                              {q}
                            </button>
                          ))}
                        </div>
                      </div>
                      <Field label="Delivery date" name="deliveryDate" type="date" value={form.deliveryDate} onChange={handleChange} onFocus={blockPastDates} />
                    </div>
                    <Chips label="Occasion" name="occasion" value={form.occasion} onChange={handleChange} options={OCCASIONS} />
                    <Chips label="Budget per hamper" name="budget" value={form.budget} onChange={handleChange} options={BUDGETS} />
                  </div>
                </Step>

                <Step n="3" title="Anything else?">
                  <label htmlFor="enquiry-message" className="sr-only">Message</label>
                  <textarea
                    id="enquiry-message"
                    name="message"
                    rows={4}
                    maxLength={2000}
                    value={form.message}
                    onChange={handleChange}
                    placeholder="Which hampers you liked, branding, delivery to several addresses…"
                    className={`${inputClass} border-taupe resize-y`}
                  />
                </Step>

                {/* Spam trap: hidden from people, so only bots fill it in. */}
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="enquiry-website">Website</label>
                  <input id="enquiry-website" name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={handleChange} />
                </div>

                <div>
                  {sendError && <p className="text-red-500 text-sm mb-4" role="alert">{sendError}</p>}
                  <button
                    type="submit"
                    disabled={sending}
                    className="group relative w-full inline-flex items-center justify-center gap-2 overflow-hidden bg-festive text-white font-bold tracking-wide py-4 rounded-xl shadow-lg shadow-festive/30 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-festive/40 hover:brightness-110 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0"
                  >
                    <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-1/4 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shine motion-reduce:hidden" />
                    <span className="relative">{sending ? 'Sending…' : 'Send Enquiry'}</span>
                    {!sending && <span aria-hidden="true" className="relative transition-transform duration-300 group-hover:translate-x-1">→</span>}
                  </button>
                  <p className="text-gray-400 text-xs text-center mt-3">We reply within one working day.</p>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

const QUICK_QUANTITIES = [25, 50, 100, 250, 500]

// Who the preview tag is addressed to, by occasion.
const TAG_RECIPIENT = {
  'Diwali / festival gifting':   'Everyone, this festive season',
  'Employee gifting':            'Our wonderful team',
  'Client & partner gifting':    'Our valued clients',
  'Employee onboarding kits':    'Our newest teammates',
  'Event or conference':         'Our guests',
  'Wedding or family function':  'Our dear guests',
}

// A gift tag on a string that fills in as the form is typed. Decoration only: hidden from
// screen readers, and from small screens to keep the form near the top there.
function GiftTag({ form }) {
  const from = form.company.trim() || form.name.trim() || 'Your company'
  const to = TAG_RECIPIENT[form.occasion] || 'Your team'
  const qty = Number(form.quantity) > 0 ? Number(form.quantity) : null
  return (
    <div aria-hidden="true" className="relative hidden lg:flex flex-1 items-center pt-8 pb-4 ml-6">
      <div className="relative w-64 -rotate-3 bg-cream text-forest rounded-xl rounded-tl-[2rem] shadow-2xl shadow-black/20 p-5 pt-7">
        <span className="absolute -top-10 left-[3.05rem] w-px h-12 bg-marigold/60" />
        <span className="absolute top-3 left-[2.6rem] w-3.5 h-3.5 rounded-full bg-forest ring-2 ring-marigold/60" />
        <p className="text-[10px] uppercase tracking-widest text-gray-400 mt-2">To</p>
        <p className="font-semibold text-sm truncate mb-2.5">{to}</p>
        <p className="text-[10px] uppercase tracking-widest text-gray-400">With love, from</p>
        <p className="font-semibold text-sm italic truncate">{from}</p>
        <div className="mt-4 pt-3 border-t border-dashed border-taupe flex items-center justify-between text-xs">
          <span className="text-gray-500">{qty ? `× ${qty.toLocaleString('en-IN')} hampers` : 'Handpacked with care'}</span>
          <span className="text-blush">♥</span>
        </div>
      </div>
    </div>
  )
}

function Step({ n, title, children }) {
  return (
    <section>
      <div className="flex items-center gap-3 mb-4">
        <span className="flex w-7 h-7 shrink-0 items-center justify-center rounded-full bg-forest text-white text-xs font-bold">{n}</span>
        <h3 className="text-forest font-bold">{title}</h3>
        <span aria-hidden="true" className="flex-1 h-px bg-taupe" />
      </div>
      {children}
    </section>
  )
}

const inputClass = `w-full bg-cream/60 border rounded-xl px-4 py-3 text-sm text-forest placeholder-gray-400 outline-none transition
  focus:bg-white focus:border-forest focus:ring-4 focus:ring-sage/40`

function Field({ label, name, error, type = 'text', ...rest }) {
  const id = `enquiry-${name}`
  return (
    <div>
      <label htmlFor={id} className="block text-forest text-xs font-semibold mb-1.5">{label}</label>
      <input
        id={id}
        name={name}
        type={type}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`${inputClass} ${error ? 'border-red-300' : 'border-taupe'}`}
        {...rest}
      />
      {error && <p id={`${id}-error`} className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  )
}

// One-tap choices (radio buttons styled as pills).
function Chips({ label, name, value, onChange, options }) {
  return (
    <fieldset>
      <legend className="block text-forest text-xs font-semibold mb-2">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map(o => (
          <label key={o} className="cursor-pointer">
            <input type="radio" name={name} value={o} checked={value === o} onChange={onChange} className="peer sr-only" />
            <span className="inline-block text-sm px-3.5 py-2 rounded-full border border-taupe bg-white text-forest transition-colors hover:border-forest peer-checked:bg-forest peer-checked:text-white peer-checked:border-forest peer-focus-visible:ring-2 peer-focus-visible:ring-marigold peer-focus-visible:ring-offset-2">
              {o}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

const WHATSAPP_PATH = 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z'
