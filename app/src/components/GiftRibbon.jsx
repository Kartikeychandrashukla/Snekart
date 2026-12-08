// A satin gift ribbon with a bow in the middle, like the band round a hamper.
// Used along the bottom of the header and across the top of the footer. Decoration only:
// hidden from screen readers and never in the way of clicks.
export default function GiftRibbon({ className = '' }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none relative h-2 ${className}`}>
      {/* The band: red satin with thin gold edges */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#C93A43] via-festive to-[#8F1C23] border-y border-marigold/60" />

      {/* The bow, its knot centred on the band and its tails hanging below */}
      <Bow className="absolute left-1/2 -top-2 w-14 h-[35px] -translate-x-1/2 drop-shadow-[0_2px_2px_rgba(0,0,0,0.18)]" />
    </div>
  )
}

// The red satin bow on its own (64×40 box; the knot's centre is at 50% across, 35% down).
export function Bow({ className = '' }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 64 40" className={className}>
      {/* Tails */}
      <path d="M30 15 L19 38 L24.5 35.5 L27.5 39.5 L33 17 Z" fill="#9A1D25" />
      <path d="M34 15 L45 38 L39.5 35.5 L36.5 39.5 L31 17 Z" fill="#9A1D25" />
      {/* Loops */}
      <path d="M32 14 C22 0 3 2 7 14 C9 22 24 20 32 14 Z" fill="#B4232C" />
      <path d="M32 14 C42 0 61 2 57 14 C55 22 40 20 32 14 Z" fill="#B4232C" />
      {/* Inner fold shading and a satin highlight on each loop */}
      <path d="M32 14 C25 7 14 7 14 12 C16 16 25 16 32 14 Z" fill="#7E161D" opacity="0.55" />
      <path d="M32 14 C39 7 50 7 50 12 C48 16 39 16 32 14 Z" fill="#7E161D" opacity="0.55" />
      <path d="M10 10 C13 5 19 4 23 6" fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M54 10 C51 5 45 4 41 6" fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="1.5" strokeLinecap="round" />
      {/* Knot, with a gold edge to match the band */}
      <rect x="27.5" y="8.5" width="9" height="11" rx="3" fill="#9A1D25" stroke="#E3A857" strokeOpacity="0.7" />
    </svg>
  )
}
