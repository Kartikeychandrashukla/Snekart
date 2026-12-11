import { useState } from 'react'
import {
  saveHomeSlide, deleteHomeSlide, uploadBlogVideo, uploadProductImage,
  deleteUploadedVideo, deleteUploadedImage,
} from '../services/api'
import { coverFromVideo } from '../utils/videoCover'

// Videos are stored in the database and sent from there to every visitor, so slide videos are
// kept small. The API itself accepts up to 50 MB.
const MAX_VIDEO_MB = 20

const inputClass = 'w-full bg-cream border border-taupe rounded-xl px-4 py-2.5 text-sm text-forest placeholder-gray-300 outline-none focus:border-forest focus:ring-1 focus:ring-forest transition-colors'

// Add, change or remove the video on one Home-page slide (slot 1–6).
export default function AdminHomeSlideModal({ slot, slide, onClose, onSaved, onToast }) {
  const [form, setForm] = useState({
    video:    slide?.video ?? '',
    poster:   slide?.poster ?? '',
    caption:  slide?.caption ?? '',
    linkUrl:  slide?.linkUrl ?? '',
    linkText: slide?.linkText ?? '',
  })
  const [uploading, setUploading] = useState(null) // 'video' | 'poster' | null
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [confirmRemove, setConfirmRemove] = useState(false)
  // Files uploaded in this window. Any not saved are deleted again on Cancel, so they don't
  // take up database space.
  const [newUploads, setNewUploads] = useState([])

  function setField(key, value) {
    setForm(f => ({ ...f, [key]: value }))
  }

  async function handleUpload(e, kind) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (kind === 'video' && file.size > MAX_VIDEO_MB * 1024 * 1024) {
      setError(`This video is ${(file.size / 1024 / 1024).toFixed(0)} MB. Please keep slide videos under ${MAX_VIDEO_MB} MB: 15–30 seconds at 720p is ideal.`)
      return
    }
    setError('')
    setUploading(kind)
    let uploaded = false
    try {
      const url = kind === 'video' ? await uploadBlogVideo(file) : await uploadProductImage(file)
      setNewUploads(list => [...list, url])
      setField(kind, url)
      uploaded = true
    } catch (err) {
      setError(err.message)
    } finally {
      setUploading(null)
    }
    // A new video with no cover yet gets one made from its own frame automatically: the cover
    // shows straight away on the Home page while the video itself loads.
    if (uploaded && kind === 'video' && !form.poster) await makeCover(file, { quiet: true })
  }

  // Makes a cover image from a frame of the video (the uploaded file, or the saved video fetched
  // again) and uploads it. quiet: a failure is not shown (the cover is optional).
  async function makeCover(source, { quiet = false } = {}) {
    setUploading('poster')
    try {
      const blob = source ?? await fetch(form.video).then(res => {
        if (!res.ok) throw new Error('Could not load the video to make a cover.')
        return res.blob()
      })
      const url = await uploadProductImage(await coverFromVideo(blob))
      setNewUploads(list => [...list, url])
      setField('poster', url)
    } catch (err) {
      if (!quiet) setError(err.message)
    } finally {
      setUploading(null)
    }
  }

  // Deletes uploaded files that nothing points at any more. Never fails the action.
  async function cleanUp(urls) {
    for (const url of urls) {
      try {
        if (url.includes('/api/uploads/video/')) await deleteUploadedVideo(url)
        else await deleteUploadedImage(url)
      } catch { /* leftover file; harmless */ }
    }
  }

  async function handleCancel() {
    await cleanUp(newUploads.filter(u => u !== slide?.video && u !== slide?.poster))
    onClose()
  }

  async function handleSave(e) {
    e.preventDefault()
    if (!form.video.trim()) {
      setError('Please upload a video for this slide.')
      return
    }
    setSaving(true)
    setError('')
    try {
      const result = await saveHomeSlide(slot, {
        video:    form.video.trim(),
        poster:   form.poster.trim(),
        caption:  form.caption.trim(),
        linkUrl:  form.linkUrl.trim(),
        linkText: form.linkText.trim(),
      })
      // Old files this slide no longer uses, plus uploads that were replaced before saving.
      const kept = [form.video, form.poster]
      await cleanUp([slide?.video, slide?.poster, ...newUploads].filter(u => u && !kept.includes(u)))
      onToast?.(result.message, 'success')
      await onSaved()
      onClose()
    } catch (err) {
      setError(err.message)
      setSaving(false)
    }
  }

  async function handleRemove() {
    setSaving(true)
    try {
      const result = await deleteHomeSlide(slot)
      await cleanUp([slide?.video, slide?.poster, ...newUploads].filter(Boolean))
      onToast?.(result.message || `Slide ${slot} removed.`, 'success')
      await onSaved()
      onClose()
    } catch (err) {
      setError(err.message)
      setSaving(false)
    }
  }

  const busy = saving || !!uploading

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center px-4 py-8 overflow-y-auto">
      <div className="bg-white rounded-2xl p-4 sm:p-8 w-full max-w-lg shadow-xl my-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-forest font-bold text-lg">Slide {slot}</h2>
          <button onClick={handleCancel} disabled={busy} aria-label="Close" className="text-gray-400 hover:text-forest transition-colors">✕</button>
        </div>

        <form onSubmit={handleSave} className="space-y-5">
          {/* Video + cover side by side */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-gray-400 mb-1">Video *</p>
              <div className="aspect-[9/16] rounded-xl overflow-hidden bg-cream border border-taupe flex items-center justify-center mb-2">
                {form.video
                  ? <video src={form.video} poster={form.poster || undefined} controls muted playsInline className="w-full h-full object-cover" />
                  : <span className="text-gray-300 text-xs text-center px-3">No video yet</span>}
              </div>
              <UploadButton
                label={uploading === 'video' ? 'Uploading…' : form.video ? 'Change Video' : 'Upload Video'}
                accept="video/mp4,video/webm,video/quicktime"
                disabled={busy}
                onChange={e => handleUpload(e, 'video')}
              />
            </div>
            <div>
              <p className="text-xs text-gray-400 mb-1">Cover image (optional)</p>
              <div className="relative aspect-[9/16] rounded-xl overflow-hidden bg-cream border border-taupe flex items-center justify-center mb-2">
                {form.poster
                  ? <img src={form.poster} alt="" className="w-full h-full object-cover" />
                  : <span className="text-gray-300 text-xs text-center px-3">Shown before the video plays</span>}
                {form.poster && (
                  <button
                    type="button"
                    onClick={() => setField('poster', '')}
                    aria-label="Remove cover image"
                    className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-forest text-white text-xs flex items-center justify-center"
                  >
                    ✕
                  </button>
                )}
              </div>
              <UploadButton
                label={uploading === 'poster' ? 'Uploading…' : form.poster ? 'Change Cover' : 'Upload Cover'}
                accept="image/*"
                disabled={busy}
                onChange={e => handleUpload(e, 'poster')}
              />
              {form.video && !form.poster && (
                <button
                  type="button"
                  onClick={() => makeCover()}
                  disabled={busy}
                  className="mt-2 w-full text-xs text-forest font-semibold hover:underline disabled:opacity-50 disabled:no-underline"
                >
                  Use a frame from the video
                </button>
              )}
            </div>
          </div>
          <p className="text-gray-400 text-xs -mt-2">
            Vertical videos (9:16, like Instagram Reels) look best. Keep them under {MAX_VIDEO_MB} MB:
            15–30 seconds at 720p is ideal. A cover is made from the video automatically; upload
            your own to change it. The cover shows instantly while the video loads.
          </p>

          <div>
            <label htmlFor="slide-caption" className="text-xs text-gray-400 mb-1 block">Caption (optional)</label>
            <input
              id="slide-caption"
              type="text"
              value={form.caption}
              onChange={e => setField('caption', e.target.value)}
              placeholder="e.g. Unboxing our Diwali Premium Hamper"
              maxLength={100}
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-[1fr_140px] gap-4">
            <div>
              <label htmlFor="slide-link" className="text-xs text-gray-400 mb-1 block">Button link (optional)</label>
              <input
                id="slide-link"
                type="text"
                value={form.linkUrl}
                onChange={e => setField('linkUrl', e.target.value)}
                placeholder="/shop/… or /festivals/diwali"
                maxLength={300}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="slide-link-text" className="text-xs text-gray-400 mb-1 block">Button text</label>
              <input
                id="slide-link-text"
                type="text"
                value={form.linkText}
                onChange={e => setField('linkText', e.target.value)}
                placeholder="Shop this"
                maxLength={40}
                className={inputClass}
              />
            </div>
          </div>
          <p className="text-gray-400 text-xs -mt-3">
            Tip: open the hamper on the website and copy the part of the address after snekart.in,
            e.g. <span className="text-forest">/shop/lavender-blessings-wedding-hamper</span>.
          </p>

          {error && <p className="text-red-500 text-xs" role="alert">{error}</p>}

          <div className="flex items-center gap-3 pt-1">
            <button
              type="submit"
              disabled={busy}
              className="flex-1 bg-forest text-white font-semibold py-3 rounded-xl hover:bg-forest/90 transition-colors disabled:opacity-50"
            >
              {saving ? 'Saving…' : 'Save Slide'}
            </button>
            <button type="button" onClick={handleCancel} disabled={busy} className="text-gray-400 text-sm hover:text-forest transition-colors px-4 py-3">
              Cancel
            </button>
          </div>

          {slide && (
            <div className="pt-3 border-t border-taupe">
              {confirmRemove ? (
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs text-red-400">Remove this video from the Home page?</p>
                  <div className="flex gap-2 shrink-0">
                    <button type="button" onClick={handleRemove} disabled={busy} className="text-xs font-semibold text-white bg-red-400 px-3 py-1.5 rounded-lg hover:bg-red-500">
                      Remove
                    </button>
                    <button type="button" onClick={() => setConfirmRemove(false)} className="text-xs text-gray-400 px-2">Keep</button>
                  </div>
                </div>
              ) : (
                <button type="button" onClick={() => setConfirmRemove(true)} className="text-xs text-red-400 hover:underline">
                  Remove this slide
                </button>
              )}
            </div>
          )}
        </form>
      </div>
    </div>
  )
}

function UploadButton({ label, accept, disabled, onChange }) {
  return (
    <label className={`block ${disabled ? 'cursor-wait' : 'cursor-pointer'}`}>
      <span className={`block text-center text-sm px-3 py-2 rounded-xl border transition-colors ${
        disabled ? 'bg-cream border-taupe text-gray-300' : 'bg-cream border-taupe text-forest hover:border-forest'
      }`}>
        {label}
      </span>
      <input type="file" accept={accept} onChange={onChange} disabled={disabled} className="hidden" />
    </label>
  )
}
