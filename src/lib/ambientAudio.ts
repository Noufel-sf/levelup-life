// Ambient Rain & Focus Soundscape Synthesizer (Web Audio API)
// 100% local, zero external network assets, persistent across tab navigation

export type AmbientChannelId =
  | 'lightRain'
  | 'heavyRain'
  | 'thunder'
  | 'brownNoise'
  | 'cyberPad'

export interface AmbientChannelConfig {
  id: AmbientChannelId
  name: string
  subtitle: string
  color: string
  defaultVolume: number
}

export const AMBIENT_CHANNELS: AmbientChannelConfig[] = [
  {
    id: 'lightRain',
    name: 'Soft Rain',
    subtitle: 'Gentle filtered window patter',
    color: '#22d3ee',
    defaultVolume: 0.75,
  },
  {
    id: 'heavyRain',
    name: 'Heavy Downpour',
    subtitle: 'Dynamic rooftop swell & wash',
    color: '#38bdf8',
    defaultVolume: 0.0,
  },
  {
    id: 'thunder',
    name: 'Distant Thunder',
    subtitle: 'Sub-bass storm rumble & rolls',
    color: '#a855f7',
    defaultVolume: 0.25,
  },
  {
    id: 'brownNoise',
    name: 'Focus Shield',
    subtitle: 'Warm brownian distraction blocker',
    color: '#ec4899',
    defaultVolume: 0.0,
  },
  {
    id: 'cyberPad',
    name: 'Midnight Synth',
    subtitle: 'Soft analog vaporwave drone',
    color: '#a3e635',
    defaultVolume: 0.0,
  },
]

export interface AmbientPreset {
  id: string
  name: string
  description: string
  volumes: Record<AmbientChannelId, number>
}

export const AMBIENT_PRESETS: AmbientPreset[] = [
  {
    id: 'pure-rain',
    name: 'Pure Rain',
    description: 'Clean, steady rainfall for distraction-free reading & coding',
    volumes: { lightRain: 0.85, heavyRain: 0, thunder: 0, brownNoise: 0, cyberPad: 0 },
  },
  {
    id: 'cyber-drizzle',
    name: 'Cyber Drizzle',
    description: 'Soft rain paired with distant thunder & subtle neon pad',
    volumes: { lightRain: 0.7, heavyRain: 0.15, thunder: 0.25, brownNoise: 0, cyberPad: 0.22 },
  },
  {
    id: 'midnight-monsoon',
    name: 'Midnight Monsoon',
    description: 'Heavy storm downpour with deep rolling thunder',
    volumes: { lightRain: 0.5, heavyRain: 0.8, thunder: 0.65, brownNoise: 0.15, cyberPad: 0 },
  },
  {
    id: 'focus-bunker',
    name: 'Focus Bunker',
    description: 'Rain layered over warm brownian noise to mask everything',
    volumes: { lightRain: 0.4, heavyRain: 0, thunder: 0, brownNoise: 0.75, cyberPad: 0 },
  },
]

export interface AmbientStateSnapshot {
  isPlaying: boolean
  masterVolume: number
  volumes: Record<AmbientChannelId, number>
  autoPlayWithFocus: boolean
}

const STORAGE_KEY_VOLUMES = 'lifeos_ambient_volumes'
const STORAGE_KEY_MASTER = 'lifeos_ambient_master_volume'
const STORAGE_KEY_AUTOFOCUS = 'lifeos_ambient_auto_focus'

class AmbientAudioEngine {
  private ctx: AudioContext | null = null
  private masterGain: GainNode | null = null
  private analyser: AnalyserNode | null = null
  private channelGains: Partial<Record<AmbientChannelId, GainNode>> = {}
  private activeNodes: AudioNode[] = []
  private thunderTimer: ReturnType<typeof setTimeout> | null = null

  private isPlaying: boolean = false
  private masterVolume: number = 0.7
  private autoPlayWithFocus: boolean = false
  private volumes: Record<AmbientChannelId, number> = {
    lightRain: 0.75,
    heavyRain: 0.0,
    thunder: 0.25,
    brownNoise: 0.0,
    cyberPad: 0.0,
  }

  private listeners: Set<(state: AmbientStateSnapshot) => void> = new Set()

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        const savedMaster = localStorage.getItem(STORAGE_KEY_MASTER)
        if (savedMaster !== null) {
          const parsed = parseFloat(savedMaster)
          if (!isNaN(parsed) && parsed >= 0 && parsed <= 1) {
            this.masterVolume = parsed
          }
        }
        const savedVols = localStorage.getItem(STORAGE_KEY_VOLUMES)
        if (savedVols) {
          const parsed = JSON.parse(savedVols)
          this.volumes = { ...this.volumes, ...parsed }
        }
        const savedAuto = localStorage.getItem(STORAGE_KEY_AUTOFOCUS)
        if (savedAuto !== null) {
          this.autoPlayWithFocus = savedAuto === 'true'
        }
      } catch {
        // Use defaults
      }
    }
  }

  public getState(): AmbientStateSnapshot {
    return {
      isPlaying: this.isPlaying,
      masterVolume: this.masterVolume,
      volumes: { ...this.volumes },
      autoPlayWithFocus: this.autoPlayWithFocus,
    }
  }

  public subscribe(cb: (state: AmbientStateSnapshot) => void): () => void {
    this.listeners.add(cb)
    return () => {
      this.listeners.delete(cb)
    }
  }

  private notify(): void {
    const snap = this.getState()
    this.listeners.forEach((cb) => cb(snap))
  }

  private createPinkNoiseBuffer(ctx: AudioContext, seconds: number = 4): AudioBuffer {
    const bufferSize = ctx.sampleRate * seconds
    const buffer = ctx.createBuffer(2, bufferSize, ctx.sampleRate)
    for (let ch = 0; ch < 2; ch++) {
      const output = buffer.getChannelData(ch)
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1
        b0 = 0.99886 * b0 + white * 0.0555179
        b1 = 0.99332 * b1 + white * 0.0750759
        b2 = 0.96900 * b2 + white * 0.1538520
        b3 = 0.86650 * b3 + white * 0.3104856
        b4 = 0.55000 * b4 + white * 0.5329522
        b5 = -0.7616 * b5 - white * 0.0168980
        output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.05
        b6 = white * 0.115926
      }
    }
    return buffer
  }

  private createBrownNoiseBuffer(ctx: AudioContext, seconds: number = 4): AudioBuffer {
    const bufferSize = ctx.sampleRate * seconds
    const buffer = ctx.createBuffer(2, bufferSize, ctx.sampleRate)
    for (let ch = 0; ch < 2; ch++) {
      const output = buffer.getChannelData(ch)
      let lastOut = 0.0
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1
        output[i] = (lastOut + 0.02 * white) / 1.02
        lastOut = output[i]
        output[i] *= 1.8
      }
    }
    return buffer
  }

  private buildAudioGraph(): void {
    if (typeof window === 'undefined') return
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext
      if (!AudioCtx) return
      this.ctx = new AudioCtx()
    }
    const ctx = this.ctx
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {})
    }

    // Master chain: MasterGain -> Analyser -> Destination
    this.masterGain = ctx.createGain()
    this.masterGain.gain.setValueAtTime(0.001, ctx.currentTime)
    this.masterGain.gain.exponentialRampToValueAtTime(
      Math.max(0.001, this.masterVolume),
      ctx.currentTime + 0.6
    )

    this.analyser = ctx.createAnalyser()
    this.analyser.fftSize = 64
    this.analyser.smoothingTimeConstant = 0.82

    this.masterGain.connect(this.analyser)
    this.analyser.connect(ctx.destination)

    const pinkBuffer = this.createPinkNoiseBuffer(ctx, 5)
    const brownBuffer = this.createBrownNoiseBuffer(ctx, 5)

    // 1. Soft Rain (Band-shaped Pink Noise)
    {
      const src = ctx.createBufferSource()
      src.buffer = pinkBuffer
      src.loop = true

      const hp = ctx.createBiquadFilter()
      hp.type = 'highpass'
      hp.frequency.value = 320

      const lp = ctx.createBiquadFilter()
      lp.type = 'lowpass'
      lp.frequency.value = 1850

      const gain = ctx.createGain()
      gain.gain.value = this.volumes.lightRain * 0.75

      src.connect(hp)
      hp.connect(lp)
      lp.connect(gain)
      gain.connect(this.masterGain)

      src.start()
      this.channelGains.lightRain = gain
      this.activeNodes.push(src, hp, lp, gain)
    }

    // 2. Heavy Downpour (Broader Pink Noise + slow LFO weather swell)
    {
      const src = ctx.createBufferSource()
      src.buffer = pinkBuffer
      src.loop = true
      src.playbackRate.value = 0.92

      const lp = ctx.createBiquadFilter()
      lp.type = 'lowpass'
      lp.frequency.value = 2600

      const swellGain = ctx.createGain()
      swellGain.gain.value = 0.85

      const lfo = ctx.createOscillator()
      lfo.type = 'sine'
      lfo.frequency.value = 0.12
      const lfoDepth = ctx.createGain()
      lfoDepth.gain.value = 0.15
      lfo.connect(lfoDepth)
      lfoDepth.connect(swellGain.gain)

      const gain = ctx.createGain()
      gain.gain.value = this.volumes.heavyRain * 0.8

      src.connect(lp)
      lp.connect(swellGain)
      swellGain.connect(gain)
      gain.connect(this.masterGain)

      src.start()
      lfo.start()
      this.channelGains.heavyRain = gain
      this.activeNodes.push(src, lp, swellGain, lfo, lfoDepth, gain)
    }

    // 3. Distant Thunder (Deep Sub-Bass Brown Noise + periodic rumbles)
    {
      const src = ctx.createBufferSource()
      src.buffer = brownBuffer
      src.loop = true

      const lp = ctx.createBiquadFilter()
      lp.type = 'lowpass'
      lp.frequency.value = 115

      const gain = ctx.createGain()
      gain.gain.value = this.volumes.thunder * 0.9

      src.connect(lp)
      lp.connect(gain)
      gain.connect(this.masterGain)

      src.start()
      this.channelGains.thunder = gain
      this.activeNodes.push(src, lp, gain)

      this.scheduleThunderClap(brownBuffer)
    }

    // 4. Focus Shield (Warm Brownian Noise)
    {
      const src = ctx.createBufferSource()
      src.buffer = brownBuffer
      src.loop = true

      const lp = ctx.createBiquadFilter()
      lp.type = 'lowpass'
      lp.frequency.value = 340

      const gain = ctx.createGain()
      gain.gain.value = this.volumes.brownNoise * 0.7

      src.connect(lp)
      lp.connect(gain)
      gain.connect(this.masterGain)

      src.start()
      this.channelGains.brownNoise = gain
      this.activeNodes.push(src, lp, gain)
    }

    // 5. Midnight Synth Pad (Warm analog chord: C3, G3, D4, E4)
    {
      const padGain = ctx.createGain()
      padGain.gain.value = this.volumes.cyberPad * 0.14

      const lp = ctx.createBiquadFilter()
      lp.type = 'lowpass'
      lp.frequency.value = 420

      padGain.connect(lp)
      lp.connect(this.masterGain)

      const freqs = [130.81, 196.0, 293.66, 329.63]
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator()
        osc.type = idx % 2 === 0 ? 'sine' : 'triangle'
        osc.frequency.value = f
        osc.detune.value = (idx - 1.5) * 4

        const oscGain = ctx.createGain()
        oscGain.gain.value = 0.25

        osc.connect(oscGain)
        oscGain.connect(padGain)
        osc.start()
        this.activeNodes.push(osc, oscGain)
      })

      this.channelGains.cyberPad = padGain
      this.activeNodes.push(padGain, lp)
    }
  }

  private scheduleThunderClap(brownBuffer: AudioBuffer): void {
    if (!this.isPlaying || !this.ctx || !this.masterGain) return
    const delayMs = 8000 + Math.random() * 14000
    this.thunderTimer = setTimeout(() => {
      if (!this.isPlaying || !this.ctx || !this.masterGain) return
      const vol = this.volumes.thunder
      if (vol > 0.05) {
        try {
          const ctx = this.ctx
          const src = ctx.createBufferSource()
          src.buffer = brownBuffer
          src.loop = true

          const lp = ctx.createBiquadFilter()
          lp.type = 'lowpass'
          lp.frequency.setValueAtTime(180, ctx.currentTime)
          lp.frequency.exponentialRampToValueAtTime(55, ctx.currentTime + 3.8)

          const env = ctx.createGain()
          const now = ctx.currentTime
          env.gain.setValueAtTime(0.001, now)
          env.gain.linearRampToValueAtTime(vol * 0.95, now + 0.35)
          env.gain.exponentialRampToValueAtTime(0.001, now + 4.2)

          src.connect(lp)
          lp.connect(env)
          env.connect(this.masterGain)

          src.start(now)
          src.stop(now + 4.3)
        } catch {
          // Ignore transient audio scheduling error
        }
      }
      this.scheduleThunderClap(brownBuffer)
    }, delayMs)
  }

  private teardownAudioGraph(): void {
    if (this.thunderTimer) {
      clearTimeout(this.thunderTimer)
      this.thunderTimer = null
    }
    this.activeNodes.forEach((node) => {
      try {
        if ('stop' in node && typeof (node as any).stop === 'function') {
          ;(node as any).stop()
        }
        node.disconnect()
      } catch {
        // Ignore already stopped
      }
    })
    this.activeNodes = []
    this.channelGains = {}
    if (this.masterGain) {
      try {
        this.masterGain.disconnect()
      } catch {}
      this.masterGain = null
    }
    if (this.analyser) {
      try {
        this.analyser.disconnect()
      } catch {}
      this.analyser = null
    }
  }

  public start(): void {
    if (this.isPlaying) return
    this.isPlaying = true
    this.buildAudioGraph()
    this.notify()
  }

  public stop(): void {
    if (!this.isPlaying) return
    this.isPlaying = false
    this.teardownAudioGraph()
    this.notify()
  }

  public toggle(): boolean {
    if (this.isPlaying) {
      this.stop()
    } else {
      this.start()
    }
    return this.isPlaying
  }

  public setMasterVolume(vol: number): void {
    this.masterVolume = Math.max(0, Math.min(1, vol))
    localStorage.setItem(STORAGE_KEY_MASTER, String(this.masterVolume))
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        Math.max(0.001, this.masterVolume),
        this.ctx.currentTime,
        0.05
      )
    }
    this.notify()
  }

  public setChannelVolume(id: AmbientChannelId, vol: number): void {
    const clamped = Math.max(0, Math.min(1, vol))
    this.volumes[id] = clamped
    localStorage.setItem(STORAGE_KEY_VOLUMES, JSON.stringify(this.volumes))

    const gainNode = this.channelGains[id]
    if (gainNode && this.ctx) {
      const scale =
        id === 'cyberPad'
          ? 0.14
          : id === 'thunder'
          ? 0.9
          : id === 'heavyRain'
          ? 0.8
          : id === 'lightRain'
          ? 0.75
          : 0.7
      gainNode.gain.setTargetAtTime(clamped * scale, this.ctx.currentTime, 0.05)
    }
    this.notify()
  }

  public applyPreset(preset: AmbientPreset): void {
    (Object.keys(preset.volumes) as AmbientChannelId[]).forEach((k) => {
      this.setChannelVolume(k, preset.volumes[k])
    })
    if (!this.isPlaying) {
      this.start()
    }
  }

  public setAutoPlayWithFocus(enabled: boolean): void {
    this.autoPlayWithFocus = enabled
    localStorage.setItem(STORAGE_KEY_AUTOFOCUS, String(enabled))
    this.notify()
  }

  public getFrequencyData(target: Uint8Array<ArrayBuffer>): boolean {
    if (!this.analyser || !this.isPlaying) return false
    this.analyser.getByteFrequencyData(target)
    return true
  }
}

export const ambientAudio = new AmbientAudioEngine()
