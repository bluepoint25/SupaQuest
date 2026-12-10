// Música original estilo 8-bit generada con Web Audio (sin archivos externos).
const BPM = 116
const STEP = 60 / BPM / 2 // corcheas
const _ = null
// 8 compases x 8 corcheas · progresión C - Am - F - G (pentatónica de Do)
const MELODY = [
  76, _, 79, 76, 72, 74, 76, _,
  81, _, 79, 76, 74, _, 72, _,
  72, 74, 76, _, 79, _, 76, 74,
  74, _, 79, _, 74, 76, 74, _,
  76, 79, 84, _, 81, 79, 76, _,
  81, _, 84, 81, 79, _, 76, _,
  72, _, 76, 79, 81, 79, 76, 74,
  79, _, 74, _, 72, _, _, _,
]
const ROOTS = [48, 45, 41, 43, 48, 45, 41, 43]
const KEY = 'sq-music'

let ctx = null
let master = null
let timer = null
let step = 0
let nextTime = 0

const freq = (m) => 440 * Math.pow(2, (m - 69) / 12)

function note(m, t, dur, type, vol) {
  const o = ctx.createOscillator()
  const g = ctx.createGain()
  o.type = type
  o.frequency.value = freq(m)
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(vol, t + 0.01)
  g.gain.exponentialRampToValueAtTime(0.001, t + dur)
  o.connect(g).connect(master)
  o.start(t)
  o.stop(t + dur + 0.02)
}

function tickNoise(t) {
  const len = Math.floor(ctx.sampleRate * 0.03)
  const buf = ctx.createBuffer(1, len, ctx.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len)
  const src = ctx.createBufferSource()
  const g = ctx.createGain()
  g.gain.value = 0.05
  src.buffer = buf
  src.connect(g).connect(master)
  src.start(t)
}

function schedule() {
  while (nextTime < ctx.currentTime + 0.15) {
    const i = step % MELODY.length
    const bar = Math.floor(i / 8)
    const m = MELODY[i]
    if (m) note(m, nextTime, STEP * 0.95, 'square', 0.07)
    const root = ROOTS[bar]
    note(root + (i % 2 ? 12 : 0), nextTime, STEP * 0.9, 'triangle', 0.16)
    if (i % 2) tickNoise(nextTime)
    nextTime += STEP
    step++
  }
}

export function musicEnabled() {
  return localStorage.getItem(KEY) !== 'off'
}

export function setMusicEnabled(on) {
  localStorage.setItem(KEY, on ? 'on' : 'off')
  on ? startMusic() : stopMusic()
}

export function startMusic() {
  if (timer) return
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return
    ctx = new AC()
    master = ctx.createGain()
    master.gain.value = 0.5
    master.connect(ctx.destination)
  }
  ctx.resume()
  master.gain.cancelScheduledValues(ctx.currentTime)
  master.gain.setValueAtTime(0.0001, ctx.currentTime)
  master.gain.exponentialRampToValueAtTime(0.5, ctx.currentTime + 1.2) // fade-in
  nextTime = ctx.currentTime + 0.1
  timer = setInterval(schedule, 25)
}

export function stopMusic() {
  if (timer) clearInterval(timer)
  timer = null
  if (ctx) ctx.suspend()
}
