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
      <div id="enquiry" className="max-w-3xl mx-auto px-4 sm:px-8 py-16 scroll-mt-20">
        <h2 className="text-2xl font-bold text-forest mb-2 text-center">Request a quote</h2>
        <p className="text-gray-500 text-sm text-center mb-8">
          Haven&apos;t picked your hampers yet?{' '}
          <Link to={catalogueUrl} className="text-forest font-semibold hover:underline">Browse the catalogue</Link>
          {' '}first. Prefer to talk?{' '}
          <a
            href={whatsappLink('Hi Snekart! I would like a quote for corporate / bulk hampers.')}
            target="_blank"
            rel="noopener noreferrer"
            className="text-forest font-semibold hover:underline"
          >
            WhatsApp us
          </a>
          {' '}or email{' '}
          <a href="mailto:team@snekart.in" className="text-forest font-semibold hover:underline">team@snekart.in</a>
        </p>

        {sent ? (
          <div className="bg-white border border-taupe rounded-2xl p-10 text-center" role="status">
            <div className="w-12 h-12 rounded-full bg-sage/40 flex items-center justify-center mx-auto mb-4">
              <svg className="w-6 h-6 text-forest" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5"/>
              </svg>
            </div>
            <p className="text-forest font-bold text-lg mb-2">Enquiry sent</p>
            <p className="text-gray-500 text-sm mb-6">{sent}</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                to={hasCorporate ? '/occasions/corporate' : '/occasions'}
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
          <form onSubmit={handleSubmit} noValidate className="bg-white border border-taupe rounded-2xl p-6 sm:p-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <Field label="Your name *" name="name" value={form.name} onChange={handleChange} error={errors.name} autoComplete="name" />
              <Field label="Company" name="company" value={form.company} onChange={handleChange} autoComplete="organization" placeholder="Optional" />
              <Field label="Phone / WhatsApp *" name="phone" type="tel" value={form.phone} onChange={handleChange} error={errors.phone} autoComplete="tel" placeholder="+91 98765 43210" />
              <Field label="Email *" name="email" type="email" value={form.email} onChange={handleChange} error={errors.email} autoComplete="email" />
              <Field label="Number of hampers *" name="quantity" type="number" min="1" inputMode="numeric" value={form.quantity} onChange={handleChange} error={errors.quantity} placeholder="e.g. 50" />
              <Select label="Budget per hamper" name="budget" value={form.budget} onChange={handleChange} options={BUDGETS} />
              <Select label="Occasion" name="occasion" value={form.occasion} onChange={handleChange} options={OCCASIONS} />
              <Field label="Delivery date" name="deliveryDate" type="date" value={form.deliveryDate} onChange={handleChange} onFocus={blockPastDates} />

              <div className="sm:col-span-2">
                <label htmlFor="enquiry-message" className="block text-forest text-xs font-semibold mb-1.5">Message</label>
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
              </div>

              {/* Spam trap: hidden from people, so only bots fill it in. */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="enquiry-website">Website</label>
                <input id="enquiry-website" name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={handleChange} />
              </div>
            </div>

            {sendError && <p className="text-red-500 text-sm mt-5" role="alert">{sendError}</p>}

            <button
              type="submit"
              disabled={sending}
              className="w-full mt-6 bg-forest text-white font-semibold py-3.5 rounded-xl hover:bg-forest/90 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {sending ? 'Sending…' : 'Send Enquiry'}
            </button>
            <p className="text-gray-400 text-xs text-center mt-3">We reply within one working day.</p>
          </form>
        )}
      </div>
    </div>
  )
}

const inputClass = `w-full bg-cream border rounded-xl px-4 py-2.5 text-sm text-forest placeholder-gray-300 outline-none transition-colors
  focus:border-forest focus:ring-1 focus:ring-forest`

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
      {error && <p id={`${id}-error`} className="text-red-400 text-xs mt-1">{error}</p>}
    </div>
  )
}

function Select({ label, name, value, onChange, options }) {
  const id = `enquiry-${name}`
  return (
    <div>
      <label htmlFor={id} className="block text-forest text-xs font-semibold mb-1.5">{label}</label>
      <select id={id} name={name} value={value} onChange={onChange} className={`${inputClass} border-taupe`}>
        <option value="">Choose…</option>
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  )
}
