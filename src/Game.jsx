import { useCallback, useEffect, useMemo, useState } from 'react'
import Walker from './Walker'
import { musicEnabled, setMusicEnabled, startMusic, stopMusic } from './music'
import WorldMap, { SPOTS, W as MAP_W, H as MAP_H } from './WorldMap'
import confetti from 'canvas-confetti'
import { supabase } from './supabase'
import { UNITS, ALL_MEDALS, CERTIFICATES } from './lessons'
import { HINTS, CHEERS, COMFORT, pick as pick_ } from './hints'
import Supi from './Supi'
import Streamers, { PALETTE } from './Streamers'

const AVATARS = ['🦖', '🦊', '🐙', '🐼', '🦄', '🐸', '🤖', '👾', '🐧', '🦉']
const MAX_HEARTS = 3

const shuffle = (arr) => {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export default function Game() {
  const [session, setSession] = useState(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setReady(true)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => sub.subscription.unsubscribe()
  }, [])

  if (!ready) return <div className="center"><Supi className="bounce" /></div>
  return session ? <Home session={session} /> : <AuthScreen />
}

/* ---------------- AUTH ---------------- */
function AuthScreen() {
  const [mode, setMode] = useState('signup')
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setMsg('')
    const { data, error } =
      mode === 'signup'
        ? await supabase.auth.signUp({ email, password, options: { data: { username } } })
        : await supabase.auth.signInWithPassword({ email, password })
    setBusy(false)
    if (error) return setMsg(error.message)
    if (mode === 'signup' && !data.session) setMsg('Revisa tu correo para confirmar la cuenta 📬')
  }

  return (
    <div className="landing">
      <div className="hero">
        <div className="hero-supi">
          <Supi size={120} className="bounce" />
          <div className="speech">¡Hola! Soy <b>Supi</b> 👋 Te acompaño en cada lección y te doy pistas si te trabas.</div>
        </div>
        <h1>Supa<span>Quest</span></h1>
        <p className="tagline">
          Imagínate aprender y jugar al mismo tiempo… <b>eso es SupaQuest</b>.
          <br />¡Aprende <b>Supabase</b> y <b>Vercel</b> con diversión! 🎉
        </p>
        <div className="pills">
          <span>🐘 Postgres</span><span>🔐 Auth</span><span>🛡️ RLS</span><span>🗂️ Storage</span>
          <span>⚡ Realtime</span><span>🌐 Edge</span><span>▲ Vercel</span>
        </div>
      </div>
      <form className="card auth" onSubmit={submit}>
        <div className="tabs small">
          <button type="button" className={mode === 'signup' ? 'on' : ''} onClick={() => setMode('signup')}>Crear cuenta</button>
          <button type="button" className={mode === 'login' ? 'on' : ''} onClick={() => setMode('login')}>Entrar</button>
        </div>
        {mode === 'signup' && (
          <input placeholder="Tu nombre de jugador" value={username} onChange={(e) => setUsername(e.target.value)} required minLength={2} maxLength={18} />
        )}
        <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input type="password" placeholder="Contraseña (mín. 6)" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
        <button className="btn primary" disabled={busy}>{busy ? '...' : mode === 'signup' ? '¡Empezar a jugar!' : 'Entrar'}</button>
        {msg && <p className="msg">{msg}</p>}
      </form>
      <p className="footnote">Hecho con Supabase Auth + Database + Realtime · desplegado en Vercel</p>
    </div>
  )
}

/* ---------------- HOME ---------------- */
function Home({ session }) {
  const uid = session.user.id
  const [profile, setProfile] = useState(null)
  const [done, setDone] = useState({}) // lesson_id -> best_correct
  const [medals, setMedals] = useState([])
  const [tab, setTab] = useState('path')
  const [lesson, setLesson] = useState(null)
  const [result, setResult] = useState(null)
  const [cert, setCert] = useState(null)
  const [party, setParty] = useState(0) // cada etapa completada lanza serpentinas
  const [music, setMusic] = useState(musicEnabled())

  // Música al entrar. Si el navegador bloquea el audio, arranca con el primer clic/tecla.
  useEffect(() => {
    if (!music) return
    startMusic()
    const kick = () => startMusic()
    window.addEventListener('pointerdown', kick, { once: true })
    window.addEventListener('keydown', kick, { once: true })
    return () => {
      window.removeEventListener('pointerdown', kick)
      window.removeEventListener('keydown', kick)
      stopMusic()
    }
  }, [music])

  const toggleMusic = () => {
    setMusicEnabled(!music)
    setMusic(!music)
  }

  const load = useCallback(async () => {
    const [p, c, m] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', uid).single(),
      supabase.from('completions').select('lesson_id,best_correct').eq('user_id', uid),
      supabase.from('medals').select('medal_id,earned_at').eq('user_id', uid),
    ])
    if (p.data) setProfile(p.data)
    setDone(Object.fromEntries((c.data || []).map((r) => [r.lesson_id, r.best_correct])))
    setMedals(m.data || [])
  }, [uid])

  useEffect(() => { load() }, [load])

  const medalSet = useMemo(() => new Set(medals.map((m) => m.medal_id)), [medals])

  const finishLesson = async (unit, correct, total) => {
    const award = ['medal_first', unit.medal.id]
    if (correct === total) award.push('medal_perfect')
    if ((profile?.xp || 0) + correct * 10 >= 100) award.push('medal_xp100')
    const { data, error } = await supabase.rpc('complete_lesson', {
      p_lesson: unit.id, p_correct: correct, p_total: total, p_medals: award,
    })
    setLesson(null)
    if (error) return alert(error.message)
    setResult({ unit, correct, total, ...data })
    setParty((n) => n + 1)
    confetti({ particleCount: correct >= total - 1 ? 160 : 80, spread: 90, origin: { y: 0.6 }, colors: PALETTE })
    load()
  }

  if (!profile) return <div className="center"><Supi className="bounce" /></div>

  if (lesson) return <Lesson unit={lesson} onExit={() => setLesson(null)} onFinish={finishLesson} />

  return (
    <div className="app">
      <header className="top">
        <div className="brand"><Supi size={40} /> Supa<span>Quest</span></div>
        <div className="stats">
          <span title="Racha">🔥 {profile.streak}</span>
          <span title="XP">💎 {profile.xp} XP</span>
          <span className="me">{profile.avatar} {profile.username}</span>
          <button
            className={`music-btn ${music ? '' : 'off'}`}
            onClick={toggleMusic}
            title={music ? 'Silenciar música' : 'Activar música'}
            aria-label={music ? 'Silenciar música' : 'Activar música'}
          >
            {music ? '🔊' : '🔇'}
          </button>
        </div>
      </header>

      <nav className="tabs">
        <button className={tab === 'path' ? 'on' : ''} onClick={() => setTab('path')}>🗺️ Camino</button>
        <button className={tab === 'top' ? 'on' : ''} onClick={() => setTab('top')}>🏆 Top Global</button>
        <button className={tab === 'badges' ? 'on' : ''} onClick={() => setTab('badges')}>🎖️ Logros</button>
      </nav>

      <main>
        {tab === 'path' && <Path done={done} onStart={setLesson} />}
        {tab === 'top' && <Leaderboard uid={uid} />}
        {tab === 'badges' && (
          <Badges profile={profile} done={done} medalSet={medalSet} onCert={setCert} onProfile={setProfile} />
        )}
      </main>

      {result && <ResultModal result={result} onClose={() => setResult(null)} onTop={() => { setResult(null); setTab('top') }} />}
      {cert && <Certificate cert={cert} profile={profile} onClose={() => setCert(null)} />}
      {party > 0 && <Streamers key={party} />}
    </div>
  )
}

/* ---------------- PATH ---------------- */
function Path({ done, onStart }) {
  const completed = UNITS.filter((u) => done[u.id] !== undefined).length
  return (
    <div className="path">
      <div className="progress-head">
        <div>
          <h2>Tu camino</h2>
          <p>{completed} de {UNITS.length} unidades completadas</p>
        </div>
        <div className="bar"><div style={{ width: `${(completed / UNITS.length) * 100}%` }} /></div>
      </div>
      <div className="worldmap">
        <WorldMap done={UNITS.map((u) => done[u.id] !== undefined)} />
        <Walker cur={Math.min(completed, UNITS.length - 1)} />
        {UNITS.map((u, i) => {
          const unlocked = i === 0 || done[UNITS[i - 1].id] !== undefined
          const best = done[u.id]
          const isDone = best !== undefined
          const s = SPOTS[i]
          return (
            <div
              key={u.id}
              className={`spot ${unlocked && !isDone ? 'current' : ''}`}
              style={{ left: `${(s.x / MAP_W) * 100}%`, top: `${(s.y / MAP_H) * 100}%` }}
            >
              <button
                className={`bubble ${isDone ? 'done' : ''} ${unlocked ? '' : 'locked'}`}
                style={{ '--c': u.color }}
                disabled={!unlocked}
                onClick={() => onStart(u)}
                title={u.title}
              >
                <span className="ic">{unlocked ? u.icon : '🔒'}</span>
              </button>
              <div className="label">
                <b>{u.title}</b>
                <small>
                  {!unlocked ? 'Bloqueada' : isDone ? `Mejor: ${best}/${u.questions.length} ${best === u.questions.length ? '⭐' : ''}` : '¡Juega aquí!'}
                </small>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

/* ---------------- LESSON ---------------- */
function Lesson({ unit, onExit, onFinish }) {
  const questions = unit.questions
  const [idx, setIdx] = useState(0)
  const [hearts, setHearts] = useState(MAX_HEARTS)
  const [correct, setCorrect] = useState(0)
  const [pick, setPick] = useState(null)
  const [order, setOrder] = useState([])
  const [status, setStatus] = useState(null) // null | 'ok' | 'bad'
  const [failed, setFailed] = useState(false)
  const [sending, setSending] = useState(false)
  const [hidden, setHidden] = useState([]) // opciones eliminadas por Supi
  const [chat, setChat] = useState([{ from: 'supi', text: `¡Vamos con ${unit.title}! Si te trabas, pídeme ayuda 👇` }])
  const [mood, setMood] = useState('happy')
  const [usedHint, setUsedHint] = useState(false)
  const [usedCut, setUsedCut] = useState(false)

  const q = questions[idx]
  const pool = useMemo(() => (q.type === 'order' ? shuffle(q.items) : []), [q])

  const canCheck = q.type === 'order' ? order.length === q.items.length : pick !== null

  const say = (text, who = 'supi') => setChat((c) => [...c.slice(-2), { from: who, text }])

  const askHint = () => {
    setUsedHint(true)
    setMood('think')
    say('💡 ¿Me das una pista?', 'me')
    setTimeout(() => say(HINTS[unit.id]?.[idx] || q.tip), 350)
  }

  const askCut = () => {
    setUsedCut(true)
    setMood('wow')
    if (q.type === 'order') {
      say('🧩 ¿Cuál es el primer paso?', 'me')
      setOrder([q.items[0]])
      setTimeout(() => say(`El primer paso es "${q.items[0]}". ¡Ahora ordena el resto!`), 350)
      return
    }
    say('✂️ ¡Quita dos opciones malas!', 'me')
    const wrong = q.options.map((_, i) => i).filter((i) => i !== q.answer)
    const cut = shuffle(wrong).slice(0, 2)
    setHidden(cut)
    if (cut.includes(pick)) setPick(null)
    setTimeout(() => say('¡Listo! Taché dos opciones. Ahora es 50/50 🎯'), 350)
  }

  const check = () => {
    const ok = q.type === 'order' ? order.every((it, i) => it === q.items[i]) : pick === q.answer
    setStatus(ok ? 'ok' : 'bad')
    setMood(ok ? 'happy' : 'sad')
    say(ok ? pick_(CHEERS) : pick_(COMFORT))
    if (ok) setCorrect((c) => c + 1)
    else setHearts((h) => h - 1)
  }

  const next = async () => {
    if (status === 'bad' && hearts <= 0) return setFailed(true)
    if (idx + 1 >= questions.length) {
      setSending(true)
      await onFinish(unit, correct, questions.length)
      return
    }
    setIdx(idx + 1)
    setPick(null)
    setOrder([])
    setStatus(null)
    setHidden([])
    setUsedHint(false)
    setUsedCut(false)
    setMood('happy')
    say(`Pregunta ${idx + 2} de ${questions.length}. ¡Tú puedes! 💪`)
  }

  if (failed) {
    return (
      <div className="lesson center col">
        <Supi mood="sad" size={120} />
        <h2>¡Sin vidas!</h2>
        <p>Supi dice: cada error enseña. Vuelve a intentarlo, ya sabes más que antes 💚</p>
        <button className="btn primary" onClick={onExit}>Volver al camino</button>
      </div>
    )
  }

  const renderCode = () => {
    const [a, b] = q.code.split('___')
    const fill = pick !== null ? q.options[pick] : '____'
    return (
      <pre className="code">
        {a}<span className={`blank ${pick !== null ? 'filled' : ''}`}>{fill}</span>{b}
      </pre>
    )
  }

  return (
    <div className="lesson">
      <div className="lesson-top">
        <button className="x" onClick={onExit} aria-label="Salir">✕</button>
        <div className="bar"><div style={{ width: `${((idx + (status ? 1 : 0)) / questions.length) * 100}%` }} /></div>
        <div className="hearts">{'❤️'.repeat(Math.max(hearts, 0))}{'🖤'.repeat(MAX_HEARTS - Math.max(hearts, 0))}</div>
      </div>

      <div className="q">
        <div className="unit-tag">{unit.icon} {unit.title}</div>
        <h2>{q.prompt}</h2>
        {q.type === 'code' && renderCode()}

        {(q.type === 'choice' || q.type === 'code') && (
          <div className={`options ${q.type === 'code' ? 'grid' : ''}`}>
            {q.options.map((o, i) => (
              <button
                key={o}
                disabled={!!status || hidden.includes(i)}
                className={`opt ${hidden.includes(i) ? 'gone' : ''} ${pick === i ? 'sel' : ''} ${status && i === q.answer ? 'right' : ''} ${status === 'bad' && pick === i ? 'wrong' : ''} ${q.type === 'code' ? 'mono' : ''}`}
                onClick={() => setPick(i)}
              >
                {o}
              </button>
            ))}
          </div>
        )}

        {q.type === 'order' && (
          <>
            <div className="order-slot">
              {order.length === 0 && <span className="hint">Toca los pasos en orden 👇</span>}
              {order.map((it, i) => (
                <button key={it} className="chip in" disabled={!!status} onClick={() => setOrder(order.filter((x) => x !== it))}>
                  <b>{i + 1}</b> {it}
                </button>
              ))}
            </div>
            <div className="order-pool">
              {pool.map((it) => (
                <button key={it} className="chip" disabled={order.includes(it) || !!status} onClick={() => setOrder([...order, it])}>
                  {it}
                </button>
              ))}
            </div>
            {status === 'bad' && <p className="solution">Orden correcto: {q.items.join(' → ')}</p>}
          </>
        )}

        <div className="buddy">
          <Supi mood={mood} size={84} className={mood === 'happy' && status === 'ok' ? 'bounce' : ''} />
          <div className="buddy-chat">
            <div className="buddy-msgs">
              {chat.map((m, i) => (
                <div key={i} className={`msg-b ${m.from}`}>{m.text}</div>
              ))}
            </div>
            {!status && (
              <div className="buddy-actions">
                <button className="chip" disabled={usedHint} onClick={askHint}>💡 Pista</button>
                <button className="chip" disabled={usedCut} onClick={askCut}>
                  {q.type === 'order' ? '🧩 Primer paso' : '✂️ Quitar 2'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className={`footer ${status || ''}`}>
        {status && (
          <div className="feedback">
            <b>{status === 'ok' ? '¡Excelente! +10 XP' : 'Casi…'}</b>
            <span>{q.tip}</span>
          </div>
        )}
        {!status ? (
          <button className="btn primary" disabled={!canCheck} onClick={check}>Comprobar</button>
        ) : (
          <button className={`btn ${status === 'ok' ? 'primary' : 'danger'}`} disabled={sending} onClick={next}>
            {sending ? 'Guardando…' : idx + 1 >= questions.length ? 'Terminar' : 'Continuar'}
          </button>
        )}
      </div>
    </div>
  )
}

/* ---------------- RESULT ---------------- */
function ResultModal({ result, onClose, onTop }) {
  const newMedals = ALL_MEDALS.filter((m) => (result.new_medals || []).includes(m.id))
  return (
    <div className="modal" onClick={onClose}>
      <div className="card result" onClick={(e) => e.stopPropagation()}>
        <Supi mood="wow" size={110} className="bounce" />
        <h2>¡Lección completada!</h2>
        <p>{result.unit.title}: {result.correct}/{result.total} correctas</p>
        <div className="result-stats">
          <div><b>+{result.gained}</b><small>XP ganada</small></div>
          <div><b>{result.xp}</b><small>XP total</small></div>
          <div><b>🔥 {result.streak}</b><small>racha</small></div>
        </div>
        {newMedals.length > 0 && (
          <div className="new-medals">
            <h3>¡Nuevas medallas!</h3>
            <div className="medal-row">
              {newMedals.map((m) => (
                <div key={m.id} className="medal earned pop"><span>{m.icon}</span><small>{m.name}</small></div>
              ))}
            </div>
          </div>
        )}
        <div className="row">
          <button className="btn" onClick={onTop}>🏆 Ver Top Global</button>
          <button className="btn primary" onClick={onClose}>Seguir aprendiendo</button>
        </div>
      </div>
    </div>
  )
}

/* ---------------- LEADERBOARD (Realtime) ---------------- */
function Leaderboard({ uid }) {
  const [rows, setRows] = useState([])
  const [live, setLive] = useState(false)
  const [flash, setFlash] = useState(null)

  const fetchTop = useCallback(async () => {
    const { data } = await supabase.from('profiles').select('id,username,avatar,xp,streak').order('xp', { ascending: false }).limit(50)
    setRows(data || [])
  }, [])

  useEffect(() => {
    fetchTop()
    const ch = supabase
      .channel('top-global')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, (payload) => {
        setFlash(payload.new?.id || null)
        fetchTop()
        setTimeout(() => setFlash(null), 1500)
      })
      .subscribe((s) => setLive(s === 'SUBSCRIBED'))
    return () => { supabase.removeChannel(ch) }
  }, [fetchTop])

  const myRank = rows.findIndex((r) => r.id === uid) + 1
  const medal = (i) => (i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`)

  return (
    <div className="board">
      <div className="board-head">
        <h2>🏆 Top Global de Expertos</h2>
        <span className={`live ${live ? 'on' : ''}`}>● {live ? 'EN VIVO' : 'conectando'}</span>
      </div>
      {myRank > 0 && <p className="myrank">Estás en el puesto <b>#{myRank}</b> de {rows.length}. ¡Sigue sumando XP!</p>}
      <ol>
        {rows.map((r, i) => (
          <li key={r.id} className={`${r.id === uid ? 'me' : ''} ${flash === r.id ? 'flash' : ''} ${i < 3 ? 'podium' : ''}`}>
            <span className="rank">{medal(i)}</span>
            <span className="av">{r.avatar}</span>
            <span className="name">{r.username}{r.id === uid && ' (tú)'}</span>
            <span className="streak">🔥{r.streak}</span>
            <span className="xp">{r.xp} XP</span>
          </li>
        ))}
      </ol>
    </div>
  )
}

/* ---------------- BADGES & CERTS ---------------- */
function Badges({ profile, done, medalSet, onCert, onProfile }) {
  const setAvatar = async (a) => {
    const { data, error } = await supabase.from('profiles').update({ avatar: a }).eq('id', profile.id).select().single()
    if (!error && data) onProfile(data)
  }
  return (
    <div className="badges">
      <section className="card">
        <h3>Tu avatar</h3>
        <div className="avatars">
          {AVATARS.map((a) => (
            <button key={a} className={profile.avatar === a ? 'on' : ''} onClick={() => setAvatar(a)}>{a}</button>
          ))}
        </div>
      </section>

      <section>
        <h2>🎖️ Medallas <small>{medalSet.size}/{ALL_MEDALS.length}</small></h2>
        <div className="medal-grid">
          {ALL_MEDALS.map((m) => (
            <div key={m.id} className={`medal ${medalSet.has(m.id) ? 'earned' : ''}`} title={m.desc}>
              <span>{m.icon}</span>
              <small>{m.name}</small>
              <em>{m.desc}</em>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2>📜 Certificados</h2>
        <div className="cert-list">
          {CERTIFICATES.map((c) => {
            const got = c.units.filter((u) => done[u] !== undefined).length
            const earned = got === c.units.length
            return (
              <div key={c.id} className={`cert-card ${earned ? 'earned' : ''}`}>
                <div>
                  <b>{earned ? '📜' : '🔒'} {c.name}</b>
                  <small>{c.desc}</small>
                  <div className="bar thin"><div style={{ width: `${(got / c.units.length) * 100}%` }} /></div>
                  <small>{got}/{c.units.length} unidades</small>
                </div>
                <button className="btn primary" disabled={!earned} onClick={() => onCert(c)}>Ver</button>
              </div>
            )
          })}
        </div>
      </section>

      <button className="btn ghost" onClick={() => supabase.auth.signOut()}>Cerrar sesión</button>
    </div>
  )
}

function Certificate({ cert, profile, onClose }) {
  const date = new Date().toLocaleDateString('es-CL', { day: 'numeric', month: 'long', year: 'numeric' })
  return (
    <div className="modal" onClick={onClose}>
      <div className="certificate" onClick={(e) => e.stopPropagation()}>
        <div className="seal">⚡</div>
        <small>SupaQuest certifica que</small>
        <h1>{profile.avatar} {profile.username}</h1>
        <small>completó con éxito el track</small>
        <h2>{cert.name}</h2>
        <p>{cert.desc}</p>
        <div className="cert-foot">
          <span>{date}</span>
          <span>{profile.xp} XP</span>
        </div>
        <div className="row noprint">
          <button className="btn" onClick={() => window.print()}>🖨️ Imprimir</button>
          <button className="btn primary" onClick={onClose}>Cerrar</button>
        </div>
      </div>
    </div>
  )
}
