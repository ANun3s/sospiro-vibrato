/**
 * Paisagem sonora procedural: cordas com vibrato real (LFO no tom), harmónicos longos e água.
 * Nada é carregado nem tocado antes de um gesto do visitante.
 */
const CHORDS: Record<string, number[]> = {
  base: [98, 146.83, 220, 293.66], // Ré suspenso
  saida: [146.83, 220, 329.63, 440],
  coracao: [130.81, 196, 293.66, 392],
  fundo: [73.42, 110, 174.61, 261.63],
}
export class Soundscape {
  private ctx: AudioContext | null = null
  private master!: GainNode
  private voices: { osc: OscillatorNode[]; gain: GainNode; filter: BiquadFilterNode }[] = []
  private timer = 0
  volume = 0.5

  async start() {
    if (!this.ctx) this.build()
    await this.ctx!.resume()
    const t = this.ctx!.currentTime
    this.master.gain.cancelScheduledValues(t); this.master.gain.setTargetAtTime(this.volume * 0.5, t, 1.4)
  }
  stop() {
    if (!this.ctx) return
    this.master.gain.cancelScheduledValues(this.ctx.currentTime); this.master.gain.setTargetAtTime(0, this.ctx.currentTime, 0.5)
    clearTimeout(this.timer); this.timer = window.setTimeout(() => { void this.ctx?.suspend() }, 2400)
  }
  setVolume(v: number) { this.volume = v; if (this.ctx) this.master.gain.setTargetAtTime(v * 0.5, this.ctx.currentTime, 0.2) }
  chapter(id: string) {
    if (!this.ctx) return
    const c = CHORDS[id] ?? CHORDS.base, t = this.ctx.currentTime
    this.voices.forEach((v, i) => { v.osc.forEach((o, k) => o.frequency.setTargetAtTime(c[i] * (k ? 1.003 : 1), t, 1.8 + i * 0.5)); v.filter.frequency.setTargetAtTime(id === 'saida' ? 1500 : id === 'fundo' ? 520 : 900, t, 2.5) })
  }
  private build() {
    const ctx = (this.ctx = new AudioContext()), m = (this.master = ctx.createGain()); m.gain.value = 0
    // reverberação sintetizada
    const ir = ctx.createBuffer(2, ctx.sampleRate * 4, ctx.sampleRate)
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2.6) }
    const rev = ctx.createConvolver(); rev.buffer = ir
    const wet = ctx.createGain(); wet.gain.value = 0.55
    const comp = ctx.createDynamicsCompressor()
    m.connect(comp); comp.connect(ctx.destination); rev.connect(wet); wet.connect(m)
    CHORDS.base.forEach((f, i) => {
      const gain = ctx.createGain(), filter = ctx.createBiquadFilter(), pan = ctx.createStereoPanner()
      filter.type = 'lowpass'; filter.frequency.value = 900; filter.Q.value = 0.4; pan.pan.value = (i - 1.5) * 0.35; gain.gain.value = 0.05
      const lfo = ctx.createOscillator(), depth = ctx.createGain(); lfo.frequency.value = 4.6 + i * 0.23; depth.gain.value = f * 0.0045; lfo.connect(depth); lfo.start()
      const swell = ctx.createOscillator(), sg = ctx.createGain(); swell.frequency.value = 0.05 + i * 0.017; sg.gain.value = 0.028; swell.connect(sg); sg.connect(gain.gain); swell.start()
      const osc = [1, 1.003].map((k, j) => { const o = ctx.createOscillator(); o.type = j ? 'triangle' : 'sawtooth'; o.frequency.value = f * k; depth.connect(o.frequency); o.connect(filter); o.start(); return o })
      filter.connect(gain); gain.connect(pan); pan.connect(m); pan.connect(rev); this.voices.push({ osc, gain, filter })
    })
    // água: ruído filtrado com ondulação lenta
    const nb = ctx.createBuffer(1, ctx.sampleRate * 5, ctx.sampleRate), nd = nb.getChannelData(0); let b = 0
    for (let i = 0; i < nd.length; i++) { b = 0.97 * b + 0.03 * (Math.random() * 2 - 1); nd[i] = b * 4 }
    const n = ctx.createBufferSource(); n.buffer = nb; n.loop = true
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 620; bp.Q.value = 0.7
    const ng = ctx.createGain(); ng.gain.value = 0.05
    const wl = ctx.createOscillator(), wg = ctx.createGain(); wl.frequency.value = 0.11; wg.gain.value = 260; wl.connect(wg); wg.connect(bp.frequency); wl.start()
    n.connect(bp); bp.connect(ng); ng.connect(m); ng.connect(rev); n.start()
  }
}
