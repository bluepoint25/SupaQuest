// Supi: mascota original de SupaQuest (un ajolote verde con cresta de rayo).
// mood: 'happy' | 'think' | 'sad' | 'wow'
export default function Supi({ mood = 'happy', size = 96, className = '' }) {
  const eyes = {
    happy: (
      <>
        <path d="M38 52 q5 -6 10 0" stroke="#0b2a1e" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        <path d="M62 52 q5 -6 10 0" stroke="#0b2a1e" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      </>
    ),
    think: (
      <>
        <circle cx="43" cy="51" r="5" fill="#0b2a1e" />
        <circle cx="67" cy="51" r="5" fill="#0b2a1e" />
        <circle cx="45" cy="49" r="1.6" fill="#fff" />
        <circle cx="69" cy="49" r="1.6" fill="#fff" />
      </>
    ),
    sad: (
      <>
        <circle cx="43" cy="53" r="4.5" fill="#0b2a1e" />
        <circle cx="67" cy="53" r="4.5" fill="#0b2a1e" />
        <path d="M36 44 l12 3" stroke="#0b2a1e" strokeWidth="3" strokeLinecap="round" />
        <path d="M74 44 l-12 3" stroke="#0b2a1e" strokeWidth="3" strokeLinecap="round" />
      </>
    ),
    wow: (
      <>
        <circle cx="43" cy="51" r="6.5" fill="#0b2a1e" />
        <circle cx="67" cy="51" r="6.5" fill="#0b2a1e" />
        <circle cx="45.5" cy="48.5" r="2.2" fill="#fff" />
        <circle cx="69.5" cy="48.5" r="2.2" fill="#fff" />
      </>
    ),
  }[mood]

  const mouth = {
    happy: <path d="M47 64 q8 9 16 0" stroke="#0b2a1e" strokeWidth="3.5" fill="#e85d75" strokeLinecap="round" />,
    think: <path d="M50 66 h10" stroke="#0b2a1e" strokeWidth="3.5" strokeLinecap="round" />,
    sad: <path d="M48 69 q7 -7 14 0" stroke="#0b2a1e" strokeWidth="3.5" fill="none" strokeLinecap="round" />,
    wow: <ellipse cx="55" cy="67" rx="5" ry="6" fill="#0b2a1e" />,
  }[mood]

  return (
    <svg className={`supi ${className}`} width={size} height={size} viewBox="0 0 110 110" role="img" aria-label="Supi, tu compañero">
      {/* branquias */}
      <g fill="#ff8fab">
        <path d="M18 44 q-12 -6 -14 -16 q10 2 18 10z" />
        <path d="M16 56 q-14 0 -16 -8 q10 -2 18 4z" />
        <path d="M92 44 q12 -6 14 -16 q-10 2 -18 10z" />
        <path d="M94 56 q14 0 16 -8 q-10 -2 -18 4z" />
      </g>
      {/* cresta de rayo */}
      <path d="M58 2 L44 26 H55 L49 40 L68 16 H57 L63 2z" fill="#facc15" stroke="#b58900" strokeWidth="1.5" strokeLinejoin="round" />
      {/* cuerpo */}
      <ellipse cx="55" cy="58" rx="40" ry="36" fill="#3ecf8e" />
      <ellipse cx="55" cy="66" rx="28" ry="22" fill="#7ee8b5" opacity=".55" />
      {/* mejillas */}
      <circle cx="32" cy="63" r="5" fill="#ff8fab" opacity=".7" />
      <circle cx="78" cy="63" r="5" fill="#ff8fab" opacity=".7" />
      {eyes}
      {mouth}
      {/* patitas */}
      <ellipse cx="36" cy="92" rx="9" ry="5" fill="#24a06a" />
      <ellipse cx="74" cy="92" rx="9" ry="5" fill="#24a06a" />
    </svg>
  )
}
