'use client'

let bungeeAudio: HTMLAudioElement | null = null
let bungeeChecked = false
let bungeeAvailable = false

function playBungeeScreamWebAudio() {
  const Ctx = typeof window !== 'undefined' ? window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext : undefined
  if (!Ctx) return
  const ctx = new Ctx()
  const t0 = ctx.currentTime
  const master = ctx.createGain()
  master.gain.setValueAtTime(0.0001, t0)
  master.gain.exponentialRampToValueAtTime(0.32, t0 + 0.05)
  master.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.95)
  master.connect(ctx.destination)

  const osc = ctx.createOscillator()
  osc.type = 'sawtooth'
  osc.frequency.setValueAtTime(196, t0)
  osc.frequency.exponentialRampToValueAtTime(880, t0 + 0.5)
  osc.frequency.exponentialRampToValueAtTime(110, t0 + 0.9)
  osc.connect(master)

  const osc2 = ctx.createOscillator()
  osc2.type = 'square'
  osc2.frequency.setValueAtTime(293, t0)
  osc2.frequency.exponentialRampToValueAtTime(1318, t0 + 0.48)
  osc2.frequency.exponentialRampToValueAtTime(165, t0 + 0.88)
  const osc2Gain = ctx.createGain()
  osc2Gain.gain.setValueAtTime(0.35, t0)
  osc2.connect(osc2Gain)
  osc2Gain.connect(master)

  osc.start(t0)
  osc2.start(t0)
  osc.stop(t0 + 1)
  osc2.stop(t0 + 1)
  osc.onended = () => ctx.close().catch(() => {})
}

export function playBungeeScream() {
  if (typeof window === 'undefined') return
  if (bungeeChecked) {
    if (bungeeAvailable) {
      bungeeAudio?.play().catch(() => {})
    } else {
      playBungeeScreamWebAudio()
    }
    return
  }
  bungeeAudio = new Audio('/sounds/bungee.mp3')
  bungeeAudio.addEventListener(
    'canplaythrough',
    () => {
      bungeeChecked = true
      bungeeAvailable = true
      bungeeAudio!.play().catch(() => {})
    },
    { once: true },
  )
  bungeeAudio.addEventListener(
    'error',
    () => {
      bungeeChecked = true
      bungeeAvailable = false
      playBungeeScreamWebAudio()
    },
    { once: true },
  )
  bungeeAudio.load()
}
