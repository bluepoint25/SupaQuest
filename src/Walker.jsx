import { useEffect, useState } from 'react'
import Supi from './Supi'
import { SPOTS, W, H, pointOn } from './WorldMap'

// Supi camina por el sendero desde la etapa anterior hasta la etapa actual.
export default function Walker({ cur }) {
  const from = Math.max(cur - 1, 0)
  const [pos, setPos] = useState(SPOTS[from])
  const [walking, setWalking] = useState(cur > 0)
  const [facing, setFacing] = useState(1)

  useEffect(() => {
    if (cur === 0) { setPos(SPOTS[0]); setWalking(false); return }
    const a = SPOTS[cur - 1], b = SPOTS[cur]
    setFacing(b.x >= a.x ? 1 : -1)
    setWalking(true)
    const dur = 2200, start = performance.now() + 350
    let raf
    const tick = (now) => {
      const k = Math.min(Math.max((now - start) / dur, 0), 1)
      const t = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2 // ease in-out
      setPos(pointOn(a, b, t))
      if (k < 1) raf = requestAnimationFrame(tick)
      else setWalking(false)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [cur])

  return (
    <div
      className={`walker ${walking ? 'walking' : 'idle'}`}
      style={{ left: `${(pos.x / W) * 100}%`, top: `${(pos.y / H) * 100}%` }}
      aria-hidden="true"
    >
      <div className="walker-body" style={{ '--face': facing }}>
        <Supi size={46} mood={walking ? 'happy' : 'wow'} />
      </div>
      <div className="walker-shadow" />
    </div>
  )
}
