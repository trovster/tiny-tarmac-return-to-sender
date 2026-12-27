const MASTER = 0.75
type Wave = OscillatorType

/** Everything is synthesised: wind, an engine, cardboard, a mumble for everybody, and music only where a choice has put it. */
export class Sound {
  private ctx: AudioContext
  private master: GainNode
  private noise: AudioBuffer
  private wait: Record<string, number> = {}
  private wind: GainNode
  private beat = 0
  private nextBeat = 0
  /** Construct inside a tap or key press, which iOS needs before it will play sound. */
  constructor(muted: boolean) {
    const ctx = this.ctx = new AudioContext()
    this.master = ctx.createGain(); this.master.gain.value = muted ? 0 : MASTER; this.master.connect(ctx.destination)
    this.noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate)
    const data = this.noise.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    this.wind = ctx.createGain(); this.wind.gain.value = 0
    const air = ctx.createBufferSource(), low = ctx.createBiquadFilter(), gust = ctx.createOscillator(), depth = ctx.createGain()
    air.buffer = this.noise; air.loop = true; low.type = 'lowpass'; low.frequency.value = 420; gust.frequency.value = 0.09; depth.gain.value = 190
    gust.connect(depth).connect(low.frequency); air.connect(low).connect(this.wind).connect(this.master); air.start(); gust.start()
    void ctx.resume()
  }
  /** The air outside. `music` is how close the bakery is, 0 to 1, if there is dancing over it. */
  air(on: boolean, music: number) {
    const t = this.ctx.currentTime
    this.wind.gain.setTargetAtTime(on ? 0.05 : 0, t, 0.4)
    if (!on || music <= 0.02) { this.nextBeat = 0; return }
    if (t < this.nextBeat) return
    this.nextBeat = Math.max(t, this.nextBeat || t) + 0.27 // a waltz
    const TUNE = [76, 0, 74, 72, 0, 67, 69, 0, 72, 71, 0, 0, 74, 0, 72, 71, 0, 67, 65, 0, 71, 72, 0, 0], BASS = [48, 53, 50, 55, 50, 55, 48, 48], i = this.beat++ % TUNE.length, hz = (n: number) => 440 * 2 ** ((n - 69) / 12), root = BASS[Math.floor(i / 3)]
    if (TUNE[i]) this.tone('triangle', hz(TUNE[i]), hz(TUNE[i]), 0.42, 0.1 * music)
    if (i % 3 === 0) this.tone('sine', hz(root), hz(root), 0.4, 0.13 * music); else for (const k of [16, 19]) this.tone('sine', hz(root + k - (k === 16 && root === 50 ? 1 : 0)), hz(root + k), 0.16, 0.035 * music)
  }
  /** Not words, but the shape of them. */
  mumble([pitch, pace]: [number, number], words: string) {
    const n = Math.min(16, Math.max(2, Math.round(words.length / 7))), asks = words.endsWith('?')
    for (let i = 0; i < n; i++) { const up = asks && i > n - 3 ? 1.3 : 1 - i / n * 0.16, f = pitch * up * (0.88 + Math.random() * 0.26); if (Math.random() < 0.9) this.tone('triangle', f, f * (0.9 + Math.random() * 0.2), pace * 0.95, 0.1, 0.15 + i * pace) }
  }
  setMuted(muted: boolean) { this.master.gain.setTargetAtTime(muted ? 0 : MASTER, this.ctx.currentTime, 0.03) }
  wake() { void this.ctx.resume() }
  private tone(type: Wave, from: number, to: number, length: number, level: number, delay = 0) {
    const t = this.ctx.currentTime + delay, o = this.ctx.createOscillator(), g = this.ctx.createGain()
    o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + length)
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(level, t + 0.008); g.gain.setValueAtTime(level, t + Math.max(0.01, length * 0.35)); g.gain.exponentialRampToValueAtTime(0.0005, t + length)
    o.connect(g).connect(this.master); o.start(t); o.stop(t + length + 0.02)
  }
  private crunch(frequency: number, length: number, level: number, delay = 0, type: BiquadFilterType = 'lowpass') {
    const t = this.ctx.currentTime + delay, s = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain()
    s.buffer = this.noise; f.type = type; f.frequency.value = frequency
    g.gain.setValueAtTime(level, t); g.gain.exponentialRampToValueAtTime(0.0005, t + length)
    s.connect(f).connect(g).connect(this.master); s.start(t, Math.random()); s.stop(t + length)
  }
  /** A diesel pulling away. The heavier it is, the lower and the longer. */
  private engine(weight: number) {
    const t = this.ctx.currentTime, length = 1.5 + weight * 0.5, g = this.ctx.createGain(), f = this.ctx.createBiquadFilter(), low = 46 - weight * 12
    f.type = 'lowpass'; f.frequency.setValueAtTime(320, t); f.frequency.linearRampToValueAtTime(900, t + length)
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.2 + weight * 0.08, t + 0.12); g.gain.setValueAtTime(0.2, t + length * 0.5); g.gain.exponentialRampToValueAtTime(0.0005, t + length)
    f.connect(g).connect(this.master)
    for (const [k, level] of [[1, 0.5], [2.01, 0.3], [0.5, 0.5]]) {
      const o = this.ctx.createOscillator(), v = this.ctx.createGain()
      o.type = 'sawtooth'; v.gain.value = level
      o.frequency.setValueAtTime(low * k, t); o.frequency.linearRampToValueAtTime(low * 1.9 * k, t + length * 0.45); o.frequency.setValueAtTime(low * 1.35 * k, t + length * 0.47); o.frequency.linearRampToValueAtTime(low * 2.3 * k, t + length)
      o.connect(v).connect(f); o.start(t); o.stop(t + length + 0.02)
    }
  }
  play(name: 'drive' | 'knock' | 'door' | 'shut' | 'leave' | 'rub' | 'read' | 'page' | 'tap' | 'night' | 'morning' | 'light' | 'heavy' | 'soft' | 'ring' | 'hiss' | 'paper' | 'clink', power = 1) {
    const t = this.ctx.currentTime
    if (t < (this.wait[name] ?? 0)) return
    this.wait[name] = t + (name === 'rub' ? 0.09 : 0.03)
    switch (name) {
      case 'drive': this.engine(power); break
      case 'knock': for (const d of [0, 0.16, 0.32]) { this.tone('sine', 190, 120, 0.09, 0.26, d); this.crunch(900, 0.04, 0.16, d) } break
      case 'door': this.crunch(1300, 0.05, 0.14); this.tone('sawtooth', 240, 330, 0.3, 0.012, 0.05); break
      case 'shut': this.tone('sine', 130, 60, 0.16, 0.3); this.crunch(500, 0.12, 0.2); break
      case 'leave': this.crunch(520, 0.16, 0.28); this.tone('sine', 120, 55, 0.16, 0.28); [392, 494, 587].forEach((f, i) => this.tone('triangle', f, f, 0.4, 0.07, 0.25 + i * 0.13)); break
      case 'rub': this.crunch(2600 + Math.random() * 900, 0.1, 0.07, 0, 'bandpass'); break
      case 'read': this.tone('triangle', 587, 587, 0.16, 0.09); this.tone('triangle', 784, 784, 0.24, 0.09, 0.08); break
      case 'page': this.crunch(3200, 0.13, 0.12, 0, 'highpass'); break
      case 'night': [523, 440, 349, 262].forEach((f, i) => this.tone('sine', f, f, 0.9, 0.09, i * 0.22)); break
      case 'morning': [392, 523, 659].forEach((f, i) => this.tone('sine', f, f, 0.8, 0.09, i * 0.18)); break
      case 'light': for (const d of [0, 0.17, 0.3, 0.52]) { this.crunch(1100, 0.06, 0.2, d); this.tone('sine', 240, 150, 0.06, 0.12, d) } break
      case 'heavy': this.tone('sine', 110, 50, 0.2, 0.4); this.crunch(400, 0.16, 0.26); for (const d of [0.55, 0.95]) this.tone('square', 1900, 1500, 0.03, 0.05, d); break
      case 'soft': for (const d of [0, 0.3]) this.crunch(700, 0.35, 0.07, d); break
      case 'ring': for (const k of [1, 2.76, 5.4]) this.tone('sine', 523 * k, 523 * k, 1.1 / k, 0.13 / k); this.crunch(900, 0.05, 0.16); break
      case 'hiss': for (let i = 0; i < 12; i++) this.crunch(5200, 0.09, 0.05 + Math.random() * 0.05, i * 0.055, 'highpass'); break
      case 'paper': for (const d of [0, 0.14, 0.26]) this.crunch(1900, 0.09, 0.15, d, 'bandpass'); break
      case 'clink': for (const k of [1, 1.51]) this.tone('sine', 2350 * k, 2300 * k, 0.24, 0.09); this.crunch(3000, 0.03, 0.12); break
      case 'tap': this.tone('triangle', 520, 640, 0.07, 0.09); break
    }
  }
  dispose() { void this.ctx.close() }
}
