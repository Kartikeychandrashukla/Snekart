import { useState } from 'react'
import { createTier, updateTier, deleteTier } from '../services/api'
import { TIER_COLORS } from '../utils/tiers'

const inputClass = 'w-full bg-cream border border-taupe rounded-xl px-4 py-2.5 text-sm text-forest placeholder-gray-300 outline-none focus:border-forest transition-colors'

function toFormState(t, nextOrder) {
  return {
    name:      t?.name ?? '',
    priceMin:  t?.priceMin ?? '',
    priceMax:  t?.priceMax ?? '',
    color:     t?.color ?? 'taupe',
    sortOrder: t?.sortOrder ?? nextOrder,
  }
}

const toPrice = v => (v === '' || v == null ? null : Number(v))

// Add / edit / delete one product tier. Renaming a tier also renames it on its products.
export default function AdminTierModal({ tier, nextOrder = 0, productCount = 0, onClose, onSaved, onToast }) {
  const isEdit = !!tier
  const [form, setForm] = useState(toFormState(tier, nextOrder))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)

  function setField(key, value) {
    setForm(f => ({ ...f, [key]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    const min = toPrice(form.priceMin)
    const max = toPrice(form.priceMax)
    if (!form.name.trim()) return setError('Tier name is required.')
    if (min != null && max != null && min > max) return setError('The lowest price must not be above the highest price.')

    const payload = { name: form.name.trim(), priceMin: min, priceMax: max, color: form.color, sortOrder: Number(form.sortOrder) || 0 }
    setSaving(true)
    try {
      const result = isEdit ? await updateTier(tier.id, payload) : await createTier(payload)
      onToast?.(result.message, 'success')
      await onSaved()
      onClose()
    } catch (err) {
      setError(err.message)
      setSaving(false)
    }
  }

  async function handleDelete() {
    setSaving(true)
    try {
      const result = await deleteTier(tier.id)
      onToast?.(result.message, 'success')
      await onSaved()
      onClose()
    } catch (err) {
      setError(err.message)
      setConfirmDelete(false)
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center px-4 py-8 overflow-y-auto">
      <div className="bg-white rounded-2xl p-4 sm:p-8 w-full max-w-md shadow-xl my-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-forest font-bold text-lg">{isEdit ? 'Edit Tier' : 'New Tier'}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-forest transition-colors">✕</button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="tier-name" className="text-xs text-gray-400 mb-1 block">Name</label>
            <input
              id="tier-name"
              type="text"
              value={form.name}
              onChange={e => setField('name', e.target.value)}
              placeholder="e.g. Premium Kit"
              maxLength={100}
              autoFocus
              className={inputClass}
            />
            {isEdit && productCount > 0 && (
              <p className="text-xs text-gray-300 mt-1">
                Renaming also updates the {productCount} product{productCount !== 1 ? 's' : ''} in this tier. Past orders keep the old name.
              </p>
            )}
          </div>

          <div>
            <p className="text-xs text-gray-400 mb-1">Price range (optional — a guide shown in the product form)</p>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="number"
                min="0"
                value={form.priceMin}
                onChange={e => setField('priceMin', e.target.value)}
                placeholder="From ₹"
                aria-label="Lowest price"
                className={inputClass}
              />
              <input
                type="number"
                min="0"
                value={form.priceMax}
                onChange={e => setField('priceMax', e.target.value)}
                placeholder="To ₹ (blank = no limit)"
                aria-label="Highest price"
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <p className="text-xs text-gray-400 mb-2">Badge colour</p>
            <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Badge colour">
              {Object.entries(TIER_COLORS).map(([key, c]) => (
                <button
                  key={key}
                  type="button"
                  role="radio"
                  aria-checked={form.color === key}
                  onClick={() => setField('color', key)}
                  className={`text-xs font-semibold px-2.5 py-1 rounded-full ${c.badge} ${
                    form.color === key ? 'ring-2 ring-offset-2 ring-forest' : 'opacity-80 hover:opacity-100'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
            <p className="text-xs text-gray-400 mt-3">
              Preview:{' '}
              <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${TIER_COLORS[form.color]?.badge}`}>
                {form.name.trim() || 'Tier name'}
              </span>
            </p>
          </div>

          <div>
            <label htmlFor="tier-order" className="text-xs text-gray-400 mb-1 block">Order (lower shows first)</label>
            <input
              id="tier-order"
              type="number"
              value={form.sortOrder}
              onChange={e => setField('sortOrder', e.target.value)}
              className={inputClass}
            />
          </div>

          {error && <p className="text-red-400 text-xs">{error}</p>}

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 bg-forest text-white font-semibold py-3 rounded-xl hover:bg-forest/90 transition-colors disabled:opacity-50"
            >
              {saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Add Tier'}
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
              {productCount > 0 ? (
                <p className="text-xs text-gray-300">
                  To delete this tier, first move its {productCount} product{productCount !== 1 ? 's' : ''} to another tier.
                </p>
              ) : confirmDelete ? (
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs text-red-400">Delete this tier permanently?</p>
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
                  Delete Tier
                </button>
              )}
            </div>
          )}
        </form>
      </div>
    </div>
  )
}
