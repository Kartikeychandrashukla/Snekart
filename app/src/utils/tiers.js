// Tier badge colours. Admins pick one of these keys in Admin → Tiers; the API only accepts these
// keys (TierService.Colors). Full class names are written out so Tailwind keeps them in the CSS.
export const TIER_COLORS = {
  warm:     { label: 'Yellow',   badge: 'bg-warm text-forest' },
  sage:     { label: 'Sage',     badge: 'bg-sage text-forest' },
  forest:   { label: 'Forest',   badge: 'bg-forest text-white' },
  peach:    { label: 'Peach',    badge: 'bg-peach text-forest' },
  lavender: { label: 'Lavender', badge: 'bg-lavender text-forest' },
  dusty:    { label: 'Blue',     badge: 'bg-dusty text-forest' },
  blush:    { label: 'Pink',     badge: 'bg-blush text-forest' },
  marigold: { label: 'Marigold', badge: 'bg-marigold text-forest' },
  taupe:    { label: 'Taupe',    badge: 'bg-taupe text-forest' },
}

// The original three tiers' colours, used until the tier list has loaded (e.g. on the cart page).
const ORIGINAL = { 1: 'warm', 2: 'sage', 3: 'forest' }

// Badge classes for a product's tier id.
export function tierBadgeClass(tiers, tierId) {
  const key = tiers.find(t => t.id === tierId)?.color ?? ORIGINAL[tierId] ?? 'taupe'
  return (TIER_COLORS[key] ?? TIER_COLORS.taupe).badge
}

const rupees = n => `₹${Number(n).toLocaleString('en-IN')}`

// "₹399–599", "₹6,000+", "up to ₹599" or '' — the guide price range shown in Admin.
export function tierPriceRange(tier) {
  const { priceMin: min, priceMax: max } = tier ?? {}
  if (min != null && max != null) return `${rupees(min)}–${Number(max).toLocaleString('en-IN')}`
  if (min != null) return `${rupees(min)}+`
  if (max != null) return `up to ${rupees(max)}`
  return ''
}

// True when a price is outside the tier's guide range (Admin shows a gentle warning).
export function priceOutsideTier(tier, price) {
  if (!tier || price === '' || price == null || Number.isNaN(Number(price))) return false
  const p = Number(price)
  return (tier.priceMin != null && p < tier.priceMin) || (tier.priceMax != null && p > tier.priceMax)
}
