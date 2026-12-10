import { useEffect, useMemo, useState } from 'react'

export const PALETTE = ['#E9D9F7', '#C6A7E3', '#A173B7', '#5A3A2E', '#F3E8DB', '#3ecf8e', '#f2c14e']

// Serpentinas onduladas que caen al completar una etapa.
export default function Streamers({ count = 42, duration = 5200 }) {
  const [alive, setAlive] = useState(true)
  const pieces = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 900,
        dur: 2600 + Math.random() * 1800,
        rot: Math.round(Math.random() * 60 - 30),
        color: PALETTE[i % PALETTE.length],
        scale: 0.7 + Math.random() * 0.7,
      })),
    [count],
  )

  useEffect(() => {
    const t = setTimeout(() => setAlive(false), duration)
    return () => clearTimeout(t)
  }, [duration])

  if (!alive) return null
  return (
    <div className="streamers" aria-hidden="true">
      {pieces.map((p) => (
        <div
          key={p.id}
          className="streamer"
          style={{
            left: `${p.left}%`,
            '--delay': `${p.delay}ms`,
            '--dur': `${p.dur}ms`,
            '--rot': `${p.rot}deg`,
            scale: p.scale,
          }}
        >
          <svg viewBox="0 0 14 120" preserveAspectRatio="none">
            <path
              d="M7 0 C 14 15, 0 25, 7 40 S 0 65, 7 80 S 14 105, 7 120"
              stroke={p.color}
              strokeWidth="5"
              fill="none"
              strokeLinecap="round"
            />
          </svg>
        </div>
      ))}
    </div>
  )
}
