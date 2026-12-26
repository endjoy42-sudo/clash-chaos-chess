export type SoundThemeId = 'arena' | 'classic' | 'arcade'

class SoundEngine {
  muted = false
  theme: SoundThemeId = 'arena'
  private ctx: AudioContext | null = null

  private getCtx(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null
    if (!this.ctx) {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      if (Ctx) this.ctx = new Ctx()
    }
    if (this.ctx?.state === 'suspended') this.ctx.resume().catch(() => {})
    return this.ctx
  }

  private tone(freq: number, dur: number, type: OscillatorType = 'sine', gainVal = 0.16, slideTo?: number) {
    const ctx = this.getCtx()
    if (!ctx) return
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = this.theme === 'arcade' ? 'square' : type
    const now = ctx.currentTime
    osc.frequency.setValueAtTime(freq, now)
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur)
    gain.gain.setValueAtTime(gainVal, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + dur)
  }

  playMove() {
    if (this.theme === 'classic') return this.tone(175, 0.065, 'triangle', 0.22, 85)
    if (this.theme === 'arcade') return this.tone(330, 0.06, 'square', 0.1, 440)
    this.tone(240, 0.08, 'triangle', 0.18, 120)
  }

  playCapture() {
    if (this.theme === 'classic') return this.tone(130, 0.09, 'triangle', 0.28, 55)
    if (this.theme === 'arcade') return this.tone(220, 0.12, 'square', 0.14, 75)
    this.tone(180, 0.13, 'sawtooth', 0.2, 65)
  }

  playCheck() {
    this.tone(520, 0.11, 'triangle', 0.18)
    setTimeout(() => this.tone(680, 0.16, 'triangle', 0.2), 90)
  }

  playCardSelect() {
    if (this.theme === 'classic') return this.tone(420, 0.05, 'sine', 0.12)
    this.tone(480, 0.07, 'sine', 0.15, 640)
  }

  playCardCast(_cardId?: string) {
    this.tone(340, 0.14, 'triangle', 0.2, 680)
    setTimeout(() => this.tone(580, 0.18, 'sine', 0.16, 880), 80)
  }

  playExplosion() {
    this.tone(110, 0.28, 'sawtooth', 0.25, 32)
  }

  playChaosOpen() {
    [330, 440, 554, 659].forEach((f, i) => setTimeout(() => this.tone(f, 0.18, 'triangle', 0.18), i * 70))
  }

  playWin() {
    [440, 554, 659, 880].forEach((f, i) => setTimeout(() => this.tone(f, 0.22, 'triangle', 0.2), i * 95))
  }
}

export const sound = new SoundEngine()
