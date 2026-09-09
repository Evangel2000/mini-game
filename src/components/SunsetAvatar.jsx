import { useMemo } from 'react'

// Deterministic PRNG so the rendered rays/sparkles are stable across renders.
function mulberry32(seed) {
  return function rand() {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const CENTER = 50
const HORIZON = 50

function buildRays({ count, edgeY, xStart, xEnd, minLen, maxLen, maxOpacity, minOpacity, rand }) {
  const source = { x: CENTER, y: HORIZON }
  const rays = []
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0.5 : i / (count - 1)
    const x = xStart + (xEnd - xStart) * t
    const distFromCenter = Math.abs(x - CENTER) / ((xEnd - xStart) / 2)
    const lenFactor = minLen + rand() * (maxLen - minLen)
    const x2 = source.x + (x - source.x) * lenFactor
    const y2 = source.y + (edgeY - source.y) * lenFactor
    const opacity = Math.max(minOpacity, maxOpacity * (1 - distFromCenter * 0.75) * (0.55 + rand() * 0.45))
    const width = 0.15 + rand() * 0.3
    rays.push({ x1: source.x, y1: source.y, x2, y2, opacity, width })
  }
  return rays
}

/**
 * Circular gold-on-black sunset avatar, rendered as a self-contained SVG
 * so it stays crisp at any size. Rays/sparkles are seeded, not random per
 * render, so the artwork is stable.
 */
export default function SunsetAvatar({ size = 128, className = '' }) {
  const { skyRays, waterRays, sparkles } = useMemo(() => {
    const rand = mulberry32(42)

    const skyRays = buildRays({
      count: 70,
      edgeY: 2,
      xStart: 6,
      xEnd: 94,
      minLen: 0.55,
      maxLen: 1,
      maxOpacity: 0.95,
      minOpacity: 0.05,
      rand,
    })

    const waterRays = buildRays({
      count: 60,
      edgeY: 97,
      xStart: 8,
      xEnd: 92,
      minLen: 0.2,
      maxLen: 0.85,
      maxOpacity: 0.6,
      minOpacity: 0.04,
      rand,
    })

    const sparkles = Array.from({ length: 60 }, () => ({
      x: 10 + rand() * 80,
      y: 53 + rand() * 44,
      r: 0.15 + rand() * 0.55,
      o: 0.1 + rand() * 0.55,
    }))

    return { skyRays, waterRays, sparkles }
  }, [])

  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-full bg-[#050509] ${className}`}
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 100 100" className="h-full w-full" role="img" aria-label="Golden sunset avatar">
        <defs>
          <radialGradient id="sa-bg" cx="50%" cy="50%" r="75%">
            <stop offset="0%" stopColor="#15141b" />
            <stop offset="55%" stopColor="#0a0a10" />
            <stop offset="100%" stopColor="#020203" />
          </radialGradient>
          <radialGradient id="sa-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffe9a8" stopOpacity="0.95" />
            <stop offset="35%" stopColor="#f6c453" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#f6c453" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="sa-ring" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fff3c4" />
            <stop offset="45%" stopColor="#e3a92a" />
            <stop offset="100%" stopColor="#a8720f" />
          </linearGradient>
          <clipPath id="sa-clip">
            <circle cx="50" cy="50" r="48.5" />
          </clipPath>
        </defs>

        <g clipPath="url(#sa-clip)">
          <rect x="0" y="0" width="100" height="100" fill="url(#sa-bg)" />
          <ellipse cx="50" cy="50" rx="46" ry="30" fill="url(#sa-glow)" />

          {skyRays.map((r, i) => (
            <line
              key={`sky-${i}`}
              x1={r.x1}
              y1={r.y1}
              x2={r.x2}
              y2={r.y2}
              stroke="#f7c65a"
              strokeWidth={r.width}
              strokeOpacity={r.opacity}
              strokeLinecap="round"
            />
          ))}

          {waterRays.map((r, i) => (
            <line
              key={`water-${i}`}
              x1={r.x1}
              y1={r.y1}
              x2={r.x2}
              y2={r.y2}
              stroke="#e0a83e"
              strokeWidth={r.width}
              strokeOpacity={r.opacity}
              strokeLinecap="round"
            />
          ))}

          {sparkles.map((s, i) => (
            <circle key={`sparkle-${i}`} cx={s.x} cy={s.y} r={s.r} fill="#f7c65a" fillOpacity={s.o} />
          ))}

          <line x1="2" y1="50" x2="98" y2="50" stroke="#ffe9a8" strokeWidth="0.9" strokeOpacity="0.9" />
        </g>

        <circle cx="50" cy="50" r="47.5" fill="none" stroke="url(#sa-ring)" strokeWidth="3" />
      </svg>
    </div>
  )
}
