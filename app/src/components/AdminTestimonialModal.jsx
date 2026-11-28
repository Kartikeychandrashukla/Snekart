import { useState } from 'react'
import { createTestimonial, updateTestimonial, deleteTestimonial, uploadProductImage, uploadBlogVideo } from '../services/api'

const QUOTE_LIMIT = 1000
const inputClass = 'w-full bg-cream border border-taupe rounded-xl px-4 py-2.5 text-sm text-forest placeholder-gray-300 outline-none focus:border-forest transition-colors'

function toFormState(t) {
  return {
    customerName: t?.customerName ?? '',
    location:     t?.location ?? '',
    quote:        t?.quote ?? '',
    image:        t?.image ?? '',
    video:        t?.video ?? '',
    isPublished:  t?.isPublished ?? true,
    sortOrder:    t?.sortOrder ?? 0,
  }
}

// Add / edit / delete one Home-page testimonial. Text is required; a photo and a video are both
// optional. If both are set, the video plays on Home and the photo is its cover image.
export default function AdminTestimonialModal({ testimonial, onClose, onSaved, onToast }) {
  const isEdit = !!testimonial
  const [form, setForm] = useState(toFormState(testimonial))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [uploading, setUploading] = useState(null) // 'image' | 'video' | null

  function setField(key, value) {
    setForm(f => ({ ...f, [key]: value }))
  }

  async function handleUpload(e, kind) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(kind)
    try {
      const url = kind === 'image' ? await uploadProductImage(file) : await uploadBlogVideo(file)
      setField(kind, url)
    } catch (err) {
      onToast?.(err.message, 'error')
    } finally {
      setUploading(null)
      e.target.value = ''
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (!form.customerName.trim() || !form.quote.trim()) {
      setError('Customer name and the testimonial text are required.')
      return
    }

    const payload = {
      customerName: form.customerName.trim(),
      location:     form.location.trim(),
      quote:        form.quote.trim(),
      image:        form.image.trim(),
      video:        form.video.trim(),
      isPublished:  form.isPublished,
      sortOrder:    Number(form.sortOrder) || 0,
    }

    setSaving(true)
    try {
      const result = isEdit
        ? await updateTestimonial(testimonial.id, payload)
        : await createTestimonial(payload)
      onToast?.(result.message, 'success')
      await onSaved()
      onClose()
    } catch (err) {
      onToast?.(err.message, 'error')
      setSaving(false)
    }
  }

  async function handleDelete() {
    setSaving(true)
    try {
      const result = await deleteTestimonial(testimonial.id)
      onToast?.(result.message, 'success')
      await onSaved()
      onClose()
    } catch (err) {
      onToast?.(err.message, 'error')
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center px-4 py-8 overflow-y-auto">
      <div className="bg-white rounded-2xl p-4 sm:p-8 w-full max-w-lg shadow-xl my-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-forest font-bold text-lg">{isEdit ? 'Edit Testimonial' : 'New Testimonial'}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-forest transition-colors">✕</button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Customer name</label>
              <input
                type="text"
                value={form.customerName}
                onChange={e => setField('customerName', e.target.value)}
                placeholder="e.g. Priya S."
                maxLength={100}
                className={inputClass}
              />
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Location (optional)</label>
              <input
                type="text"
                value={form.location}
                onChange={e => setField('location', e.target.value)}
                placeholder="e.g. Gomti Nagar, Lucknow"
                maxLength={100}
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs text-gray-400">Testimonial (the customer's own words)</label>
              <span className={`text-xs ${form.quote.length > QUOTE_LIMIT ? 'text-red-400' : 'text-gray-300'}`}>
                {form.quote.length}/{QUOTE_LIMIT}
              </span>
            </div>
            <textarea
              value={form.quote}
              onChange={e => setField('quote', e.target.value)}
              rows={4}
              className={`${inputClass} resize-none`}
            />
          </div>

          {/* Photo */}
          <div>
            <label className="text-xs text-gray-400 mb-1 block">Photo (optional — the customer, or the hamper they received)</label>
            <div className="flex items-center gap-3">
              {form.image && (
                <div className="relative w-14 h-14 shrink-0">
                  <img src={form.image} alt="" className="w-14 h-14 rounded-full object-cover border border-taupe" />
                  <button
                    type="button"
                    onClick={() => setField('image', '')}
                    aria-label="Remove photo"
                    className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-forest text-white text-xs leading-none flex items-center justify-center hover:bg-forest/90 transition-colors"
                  >
                    ✕
                  </button>
                </div>
              )}
              <label className="flex-1 cursor-pointer">
                <span className={`block text-center text-sm px-4 py-2.5 rounded-xl border transition-colors ${
                  uploading === 'image'
                    ? 'bg-cream border-taupe text-gray-300 cursor-wait'
                    : 'bg-cream border-taupe text-forest hover:border-forest'
                }`}>
                  {uploading === 'image' ? 'Uploading...' : form.image ? 'Change Photo' : 'Upload Photo'}
                </span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  onChange={e => handleUpload(e, 'image')}
                  disabled={!!uploading}
                  className="hidden"
                />
              </label>
            </div>
            <input
              type="text"
              value={form.image}
              onChange={e => setField('image', e.target.value)}
              placeholder="or paste an image URL"
              className={`${inputClass} mt-2`}
            />
          </div>

          {/* Video */}
          <div>
            <label className="text-xs text-gray-400 mb-1 block">Video (optional — mp4, webm or mov, up to 50 MB)</label>
            {form.video && (
              <div className="relative mb-2">
                <video controls src={form.video} poster={form.image || undefined} className="w-full rounded-lg border border-taupe" />
                <button
                  type="button"
                  onClick={() => setField('video', '')}
                  aria-label="Remove video"
                  className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-forest text-white text-xs leading-none flex items-center justify-center hover:bg-forest/90 transition-colors"
                >
                  ✕
                </button>
              </div>
            )}
            <label className="cursor-pointer block">
              <span className={`block text-center text-sm px-4 py-2.5 rounded-xl border transition-colors ${
                uploading === 'video'
                  ? 'bg-cream border-taupe text-gray-300 cursor-wait'
                  : 'bg-cream border-taupe text-forest hover:border-forest'
              }`}>
                {uploading === 'video' ? 'Uploading...' : form.video ? 'Change Video' : 'Upload Video'}
              </span>
              <input
                type="file"
                accept="video/mp4,video/webm,video/quicktime"
                onChange={e => handleUpload(e, 'video')}
                disabled={!!uploading}
                className="hidden"
              />
            </label>
            <input
              type="text"
              value={form.video}
              onChange={e => setField('video', e.target.value)}
              placeholder="or paste a video URL"
              className={`${inputClass} mt-2`}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Order (lower shows first)</label>
              <input
                type="number"
                value={form.sortOrder}
                onChange={e => setField('sortOrder', e.target.value)}
                className={inputClass}
              />
            </div>
            <label className="flex items-center gap-2 text-sm text-forest cursor-pointer py-2.5">
              <input
                type="checkbox"
                checked={form.isPublished}
                onChange={e => setField('isPublished', e.target.checked)}
                className="accent-forest w-4 h-4"
              />
              Show on the website
            </label>
          </div>

          {error && <p className="text-red-400 text-xs">{error}</p>}

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={saving || !!uploading}
              className="flex-1 bg-forest text-white font-semibold py-3 rounded-xl hover:bg-forest/90 transition-colors disabled:opacity-50"
            >
              {saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Add Testimonial'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="text-gray-400 text-sm hover:text-forest transition-colors px-4 py-3"
            >
              Cancel
            </button>
          </div>

          {isEdit && (
            <div className="pt-3 border-t border-taupe">
              {confirmDelete ? (
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs text-red-400">Delete this testimonial permanently?</p>
                  <div className="flex gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={handleDelete}
                      disabled={saving}
                      className="text-xs bg-red-400 text-white px-3 py-1.5 rounded-lg hover:bg-red-500 transition-colors disabled:opacity-50"
                    >
                      Confirm Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="text-xs text-gray-400 hover:text-forest transition-colors px-3 py-1.5"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="text-xs text-red-400 hover:text-red-500 transition-colors"
                >
                  Delete Testimonial
                </button>
              )}
            </div>
          )}
        </form>
      </div>
    </div>
  )
}
