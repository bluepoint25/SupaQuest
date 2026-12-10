import { useLayoutEffect, useState } from 'react'

// Casita con techo morado; si la etapa está completa, se le prenden las luces.
export function House({ lit, roof = '#A173B7', size = 64 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <ellipse cx="32" cy="59" rx="24" ry="4" fill="rgba(90,58,46,.15)" />
      <rect x="40" y="10" width="7" height="14" fill="#7a5246" />
      {lit && <circle cx="43.5" cy="6" r="3" fill="#E9D9F7" opacity=".9" />}
      <rect x="12" y="28" width="40" height="29" rx="3" fill="#fffaf4" stroke="#5A3A2E" strokeWidth="2" />
      <path d="M6 31 L32 9 L58 31 Z" fill={roof} stroke="#5A3A2E" strokeWidth="2" strokeLinejoin="round" />
      <rect x="27" y="40" width="11" height="17" rx="2" fill="#5A3A2E" />
      <circle cx="35" cy="49" r="1.2" fill="#f2c14e" />
      <rect x="16" y="36" width="8" height="8" rx="1.5" fill={lit ? '#f9d56e' : '#C6A7E3'} stroke="#5A3A2E" strokeWidth="1.5" />
      <rect x="42" y="36" width="8" height="8" rx="1.5" fill={lit ? '#f9d56e' : '#C6A7E3'} stroke="#5A3A2E" strokeWidth="1.5" />
      {lit && <rect x="14" y="34" width="38" height="12" fill="#f9d56e" opacity=".18" />}
    </svg>
  )
}

export function Tree({ size = 40 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <rect x="18" y="26" width="4" height="10" fill="#7a5246" />
      <circle cx="20" cy="18" r="11" fill="#b48ccb" />
      <circle cx="14" cy="22" r="7" fill="#C6A7E3" />
      <circle cx="26" cy="22" r="7" fill="#A173B7" />
    </svg>
  )
}

// Dibuja un camino curvo que pasa por el centro de cada burbuja.
export default function Road({ containerRef, bubbleRefs, done }) {
  const [geo, setGeo] = useState({ w: 0, h: 0, pts: [] })

  useLayoutEffect(() => {
    const el = containerRef.current
    if (!el) return
    const measure = () => {
      const box = el.getBoundingClientRect()
      const pts = [...el.querySelectorAll('.bubble')].map((b) => {
        const r = b.getBoundingClientRect()
        return { x: r.left - box.left + r.width / 2, y: r.top - box.top + r.height / 2 }
      })
      setGeo({ w: box.width, h: box.height, pts })
    }
    measure()
    const raf = requestAnimationFrame(measure)
    const t = setTimeout(measure, 400) // por si cargan fuentes y cambia el layout
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(t)
      ro.disconnect()
    }
  }, [containerRef, bubbleRefs])

  const { w, h, pts } = geo
  if (pts.length < 2) return null

  const seg = (a, b) => {
    const dy = b.y - a.y
    return `M ${a.x} ${a.y} C ${a.x} ${a.y + dy * 0.55}, ${b.x} ${b.y - dy * 0.55}, ${b.x} ${b.y}`
  }
  const full = pts.slice(1).map((p, i) => seg(pts[i], p)).join(' ')

  return (
    <svg className="road" width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
      {/* borde y tierra del camino */}
      <path d={full} stroke="#d9c4ae" strokeWidth="38" fill="none" strokeLinecap="round" />
      <path d={full} stroke="#ecdcc8" strokeWidth="30" fill="none" strokeLinecap="round" />
      {/* tramos ya recorridos */}
      {pts.slice(1).map((p, i) =>
        done[i] ? <path key={i} d={seg(pts[i], p)} stroke="#d9c2ef" strokeWidth="30" fill="none" strokeLinecap="round" /> : null,
      )}
      {/* línea central punteada */}
      <path d={full} stroke="#fffaf4" strokeWidth="4" strokeDasharray="10 12" fill="none" strokeLinecap="round" />
    </svg>
  )
}
