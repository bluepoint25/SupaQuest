// Mapa de mundo estilo retro (diseño original) con la paleta de SupaQuest.
// Todo vive en un viewBox fijo de 400x1000: las etapas tienen coordenadas fijas,
// así el camino siempre se dibuja sin medir el DOM.

export const W = 400
export const H = 1000

// posición de cada etapa en el mapa
export const SPOTS = [
  { x: 105, y: 85 }, { x: 285, y: 165 },
  { x: 295, y: 335 }, { x: 110, y: 425 },
  { x: 110, y: 585 }, { x: 290, y: 665 },
  { x: 295, y: 830 }, { x: 140, y: 915 },
]

const ISLANDS = [
  { d: 'M40 70 Q40 25 110 30 Q200 20 280 60 Q365 80 360 170 Q362 225 290 228 Q190 235 110 200 Q38 170 40 70 Z', top: '#cfe9c9', dots: '#b5dcae' },
  { d: 'M70 330 Q60 280 160 285 Q300 270 360 300 Q385 360 330 400 Q260 470 150 475 Q50 480 52 410 Q48 360 70 330 Z', top: '#e6efc6', dots: '#d2e0a6' },
  { d: 'M45 590 Q40 530 140 535 Q250 540 330 600 Q375 640 340 700 Q290 735 190 720 Q60 705 45 640 Z', top: '#f1dcc0', dots: '#e3c4a0' },
  { d: 'M90 860 Q80 790 200 785 Q330 775 365 830 Q385 900 300 945 Q210 980 120 960 Q70 940 90 860 Z', top: '#cfe9c9', dots: '#b5dcae' },
]

// tramos que cruzan agua (índice del tramo i -> i+1)
const BRIDGES = new Set([1, 3, 5])

const TREES = [
  [60, 120], [75, 150], [330, 95], [345, 120], [200, 60], [215, 205],
  [330, 445], [355, 330], [75, 455], [195, 300],
  [300, 715], [70, 680], [200, 560],
  [340, 905], [110, 860], [250, 960],
]
const ROCKS = [[210, 640], [230, 655], [250, 600], [160, 690], [320, 620]]
const WAVES = [
  [20, 260], [370, 250], [200, 250], [30, 510], [380, 500], [220, 505],
  [15, 760], [370, 760], [200, 755], [30, 985], [380, 980], [380, 20], [20, 20],
]

// casita: x,y = base centro
function House({ x, y, lit, roof }) {
  return (
    <g transform={`translate(${x - 14} ${y - 26})`}>
      <ellipse cx="14" cy="26" rx="14" ry="2.5" fill="rgba(90,58,46,.18)" />
      <rect x="18" y="2" width="4" height="8" fill="#7a5246" />
      <rect x="4" y="11" width="20" height="15" rx="1.5" fill="#fffaf4" stroke="#5A3A2E" strokeWidth="1.3" />
      <path d="M1 13 L14 2 L27 13 Z" fill={roof} stroke="#5A3A2E" strokeWidth="1.3" strokeLinejoin="round" />
      <rect x="12" y="18" width="5" height="8" rx="1" fill="#5A3A2E" />
      <rect x="6" y="15" width="4" height="4" fill={lit ? '#f9d56e' : '#C6A7E3'} stroke="#5A3A2E" strokeWidth=".8" />
      <rect x="19" y="15" width="4" height="4" fill={lit ? '#f9d56e' : '#C6A7E3'} stroke="#5A3A2E" strokeWidth=".8" />
    </g>
  )
}

function Tree({ x, y }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="0" cy="9" rx="8" ry="2" fill="rgba(90,58,46,.15)" />
      <rect x="-1.5" y="2" width="3" height="7" fill="#7a5246" />
      <circle cx="0" cy="-3" r="8" fill="#6fbf86" />
      <circle cx="-3" cy="-5" r="3" fill="#8fd3a1" />
    </g>
  )
}

function seg(a, b) {
  const dy = b.y - a.y
  return `M ${a.x} ${a.y} C ${a.x} ${a.y + dy * 0.6}, ${b.x} ${b.y - dy * 0.6}, ${b.x} ${b.y}`
}

export default function WorldMap({ done }) {
  const segs = SPOTS.slice(1).map((p, i) => ({ d: seg(SPOTS[i], p), i }))
  return (
    <svg className="worldmap-bg" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
      <defs>
        <pattern id="water" width="40" height="40" patternUnits="userSpaceOnUse">
          <rect width="40" height="40" fill="#cdb8ec" />
          <path d="M4 12 q4 -4 8 0 t8 0" stroke="#e4d6f7" strokeWidth="1.6" fill="none" />
          <path d="M22 30 q4 -4 8 0 t8 0" stroke="#e4d6f7" strokeWidth="1.6" fill="none" />
        </pattern>
      </defs>

      {/* mar */}
      <rect width={W} height={H} rx="22" fill="url(#water)" />

      {/* espuma alrededor de islas */}
      {ISLANDS.map((isl, k) => (
        <path key={'f' + k} d={isl.d} fill="none" stroke="#f3ecfb" strokeWidth="10" opacity=".7" />
      ))}

      {/* acantilado + superficie */}
      {ISLANDS.map((isl, k) => (
        <g key={k}>
          <path d={isl.d} transform="translate(0 14)" fill="#a87b63" stroke="#5A3A2E" strokeWidth="2" />
          <path d={isl.d} transform="translate(0 7)" fill="#c49a7e" />
          <path d={isl.d} fill={isl.top} stroke="#5A3A2E" strokeWidth="2" />
        </g>
      ))}

      {/* textura de pasto / arena */}
      {ISLANDS.map((isl, k) =>
        [0, 1, 2, 3, 4, 5].map((j) => (
          <circle key={`t${k}-${j}`} cx={80 + ((j * 53 + k * 31) % 240)} cy={[60, 340, 600, 850][k] + ((j * 37) % 90)} r="3" fill={isl.dots} />
        )),
      )}

      {/* olas sueltas */}
      {WAVES.map(([x, y], k) => (
        <path key={'w' + k} d={`M${x - 8} ${y} q4 -5 8 0 t8 0`} stroke="#f3ecfb" strokeWidth="2" fill="none" />
      ))}

      {/* rocas en la isla desierto */}
      {ROCKS.map(([x, y], k) => (
        <path key={'r' + k} d={`M${x - 7} ${y + 4} L${x - 3} ${y - 5} L${x + 4} ${y - 6} L${x + 8} ${y + 4} Z`} fill="#c49a7e" stroke="#5A3A2E" strokeWidth="1.2" />
      ))}

      {/* camino: base de tierra */}
      {segs.map(({ d, i }) =>
        BRIDGES.has(i) ? (
          <g key={'b' + i}>
            <path d={d} stroke="#5A3A2E" strokeWidth="18" fill="none" />
            <path d={d} stroke="#b7865f" strokeWidth="14" fill="none" />
            <path d={d} stroke="#5A3A2E" strokeWidth="14" strokeDasharray="1.5 7" fill="none" />
          </g>
        ) : (
          <path key={'p' + i} d={d} stroke="#ead8bf" strokeWidth="14" strokeLinecap="round" fill="none" />
        ),
      )}

      {/* puntitos del sendero: morados si ya lo recorriste */}
      {segs.map(({ d, i }) => (
        <path
          key={'d' + i}
          d={d}
          stroke={done[i] ? '#A173B7' : '#8c6f63'}
          strokeWidth={done[i] ? 6 : 5}
          strokeLinecap="round"
          strokeDasharray="0 13"
          fill="none"
        />
      ))}

      {TREES.map(([x, y], k) => <Tree key={'tr' + k} x={x} y={y} />)}

      {/* una casita junto a cada etapa: se ilumina al completarla */}
      {SPOTS.map((s, i) => (
        <House
          key={'h' + i}
          x={s.x + (s.x < 200 ? 62 : -62)}
          y={s.y + 4}
          lit={done[i]}
          roof={['#A173B7', '#5A3A2E', '#C6A7E3'][i % 3]}
        />
      ))}

      {/* bandera de meta */}
      <g transform={`translate(${SPOTS[7].x + 50} ${SPOTS[7].y + 30})`}>
        <rect x="0" y="-30" width="2.5" height="32" fill="#5A3A2E" />
        <path d="M2.5 -30 L24 -23 L2.5 -16 Z" fill={done[7] ? '#f2c14e' : '#A173B7'} stroke="#5A3A2E" strokeWidth="1" />
      </g>
    </svg>
  )
}

// Punto sobre la curva entre dos etapas (misma curva que dibuja seg()).
export function pointOn(a, b, t) {
  const dy = b.y - a.y
  const p1 = { x: a.x, y: a.y + dy * 0.6 }
  const p2 = { x: b.x, y: b.y - dy * 0.6 }
  const u = 1 - t
  return {
    x: u * u * u * a.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * b.x,
    y: u * u * u * a.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * b.y,
  }
}
