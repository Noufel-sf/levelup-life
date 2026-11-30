import React, { useEffect, useRef, useState } from 'react'
import {
  CloudRain,
  CloudLightning,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Radio,
  Sparkles,
  Waves,
  Crosshair,
  Sliders,
} from 'lucide-react'
import { RetroCard, RetroCardHeader, RetroCardTitle } from '@/components/8bit/RetroCard'
import { RetroButton } from '@/components/8bit/RetroButton'
import { RetroBadge } from '@/components/8bit/RetroBadge'
import {
  ambientAudio,
  AMBIENT_CHANNELS,
  AMBIENT_PRESETS,
  AmbientChannelId,
  AmbientStateSnapshot,
} from '@/lib/ambientAudio'
import { useFocus } from '@/context/FocusContext'
import { soundEngine } from '@/lib/sound'

interface RainDrop {
  x: number
  y: number
  len: number
  speed: number
  color: string
  opacity: number
}

export const RainView: React.FC = () => {
  const [state, setState] = useState<AmbientStateSnapshot>(() => ambientAudio.getState())
  const [bars, setBars] = useState<number[]>(() => Array(24).fill(6))
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const dropsRef = useRef<RainDrop[]>([])

  const { isRunning: isFocusRunning, timeFormatted, toggleTimer: toggleFocusTimer } = useFocus()

  useEffect(() => {
    const unsub = ambientAudio.subscribe((snap) => setState(snap))
    return unsub
  }, [])

  // Animated Pixel Rain Canvas + Live Audio Spectrum Bars
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animId: number
    const freqBuffer = new Uint8Array(new ArrayBuffer(32))

    const initDrops = (w: number, h: number) => {
      const colors = ['#22d3ee', '#38bdf8', '#a855f7', '#ec4899']
      const list: RainDrop[] = []
      for (let i = 0; i < 95; i++) {
        list.push({
          x: Math.random() * w,
          y: Math.random() * h,
          len: 8 + Math.random() * 16,
          speed: 3 + Math.random() * 5.5,
          color: colors[i % colors.length],
          opacity: 0.25 + Math.random() * 0.6,
        })
      }
      dropsRef.current = list
    }

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      canvas.width = Math.max(300, Math.floor(rect.width))
      canvas.height = Math.max(180, Math.floor(rect.height))
      if (dropsRef.current.length === 0) {
        initDrops(canvas.width, canvas.height)
      }
    }

    resize()
    window.addEventListener('resize', resize)

    let frameTick = 0
    const render = () => {
      const w = canvas.width
      const h = canvas.height
      ctx.fillStyle = 'rgba(11, 8, 22, 0.35)'
      ctx.fillRect(0, 0, w, h)

      // Subtle retro perspective horizon grid lines
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.08)'
      ctx.lineWidth = 1
      for (let gy = 24; gy < h; gy += 28) {
        ctx.beginPath()
        ctx.moveTo(0, gy)
        ctx.lineTo(w, gy)
        ctx.stroke()
      }

      const rainIntensity = state.isPlaying
        ? Math.max(0.25, state.volumes.lightRain * 0.6 + state.volumes.heavyRain * 0.9)
        : 0.1
      const activeCount = Math.floor(dropsRef.current.length * Math.min(1, rainIntensity + 0.2))

      for (let i = 0; i < activeCount; i++) {
        const d = dropsRef.current[i]
        ctx.strokeStyle = d.color
        ctx.globalAlpha = state.isPlaying ? d.opacity : d.opacity * 0.28
        ctx.lineWidth = state.volumes.heavyRain > 0.4 ? 2 : 1.5
        ctx.beginPath()
        ctx.moveTo(d.x, d.y)
        ctx.lineTo(d.x - 1.5, d.y + d.len)
        ctx.stroke()

        const speedMult = state.isPlaying ? 0.8 + state.volumes.heavyRain * 1.1 : 0.08
        d.y += d.speed * speedMult
        d.x -= 0.4 * speedMult

        if (d.y > h) {
          d.y = -d.len
          d.x = Math.random() * (w + 20)
        }
        if (d.x < 0) {
          d.x = w
        }
      }
      ctx.globalAlpha = 1

      // Update equalizer bars every 3 frames
      frameTick++
      if (frameTick % 3 === 0) {
        const hasAudio = ambientAudio.getFrequencyData(freqBuffer)
        if (hasAudio) {
          const nextBars: number[] = []
          for (let b = 0; b < 24; b++) {
            const val = freqBuffer[b % freqBuffer.length] || 0
            nextBars.push(Math.max(8, Math.min(100, Math.round((val / 255) * 100))))
          }
          setBars(nextBars)
        } else {
          setBars(Array(24).fill(6))
        }
      }

      animId = requestAnimationFrame(render)
    }

    animId = requestAnimationFrame(render)
    return () => {
      cancelAnimationFrame(animId)
      window.removeEventListener('resize', resize)
    }
  }, [state.isPlaying, state.volumes.lightRain, state.volumes.heavyRain])

  const handleTogglePlay = () => {
    soundEngine.playClick()
    ambientAudio.toggle()
  }

  return (
    <div className="space-y-6 pb-20 select-none relative font-mono">
      {/* Ambient Cyber Glow */}
      <div className="absolute top-6 left-10 w-80 h-80 bg-neon-cyan/10 rounded-full blur-[110px] pointer-events-none" />
      <div className="absolute top-36 right-10 w-80 h-80 bg-primary/10 rounded-full blur-[110px] pointer-events-none" />

      {/* Top Cyber Sanctuary Header */}
      <div className="bg-card border-2 border-neon-cyan p-5 shadow-[0_0_25px_rgba(34,211,238,0.2)] relative overflow-hidden">
        <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-neon-cyan shadow-[0_0_8px_#22d3ee]" />
        <span className="absolute -bottom-1 -left-1 w-2.5 h-2.5 bg-neon-pink shadow-[0_0_8px_#ec4899]" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 mb-1">
              <CloudRain className="w-4 h-4 text-neon-cyan" />
              <span className="font-pixel text-[10px] text-neon-cyan uppercase tracking-widest">
                ACOUSTIC SANCTUARY // FOCUS AUDIO SYNTHESIZER
              </span>
            </div>
            <h2 className="font-pixel text-base sm:text-lg text-foreground tracking-wider">
              CYBER RAIN DECK
            </h2>
            <p className="text-xs text-muted-foreground mt-1">
              100% local synthesized rain & storm acoustics. Plays continuously across all tabs while you conquer quests.
            </p>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            {/* Mini Focus Timer Link */}
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick()
                toggleFocusTimer()
              }}
              className={`px-3 py-2 border-2 text-xs flex items-center gap-2 transition-all cursor-pointer ${
                isFocusRunning
                  ? 'bg-neon-pink/15 border-neon-pink text-neon-pink shadow-[0_0_12px_rgba(236,72,153,0.3)]'
                  : 'bg-secondary border-border text-muted-foreground hover:border-neon-pink/60 hover:text-foreground'
              }`}
              title="Toggle Pomodoro Focus Sprint timer"
            >
              <Crosshair className={`w-3.5 h-3.5 ${isFocusRunning ? 'animate-spin' : ''}`} />
              <span className="font-pixel text-[10px]">{timeFormatted}</span>
              <span className="text-[9px] uppercase font-bold">
                {isFocusRunning ? 'SPRINT LIVE' : 'START SPRINT'}
              </span>
            </button>

            <RetroBadge variant={state.isPlaying ? 'green' : 'muted'} pixelFont>
              {state.isPlaying ? 'AUDIO ONLINE' : 'STANDBY'}
            </RetroBadge>
          </div>
        </div>
      </div>

      {/* Main Grid: Rain Viewport + Mixer Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 7 Cols: Animated Cyber Rain Deck & Transport */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-card border-2 border-neon-cyan/70 shadow-[0_0_25px_rgba(34,211,238,0.18)] p-4 relative overflow-hidden">
            {/* Animated Rain Viewport */}
            <div className="relative h-64 sm:h-72 border-2 border-border bg-[#0b0816] overflow-hidden mb-4">
              <canvas ref={canvasRef} className="w-full h-full block" />
              <div className="scanlines absolute inset-0 pointer-events-none opacity-25" />

              {/* Top Overlay Status */}
              <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
                <span className="px-2 py-0.5 bg-[#100b1d]/85 border border-neon-cyan/50 text-[9px] font-pixel text-neon-cyan">
                  {state.isPlaying ? 'WEATHER: ACTIVE RAINFALL' : 'WEATHER: PAUSED'}
                </span>
                {state.volumes.thunder > 0.1 && state.isPlaying && (
                  <span className="px-2 py-0.5 bg-[#100b1d]/85 border border-primary/60 text-[9px] font-pixel text-primary flex items-center gap-1">
                    <CloudLightning className="w-3 h-3" />
                    THUNDER ON
                  </span>
                )}
              </div>

              {/* Center Play/Pause Overlay Button */}
              <div className="absolute inset-0 flex items-center justify-center">
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  className={`px-6 py-3.5 border-2 font-pixel text-xs flex items-center gap-2.5 transition-all cursor-pointer backdrop-blur-sm ${
                    state.isPlaying
                      ? 'bg-[#100b1d]/85 border-neon-pink text-neon-pink hover:bg-neon-pink hover:text-black shadow-[0_0_25px_rgba(236,72,153,0.5)]'
                      : 'bg-neon-cyan text-black border-neon-cyan hover:bg-neon-cyan/90 shadow-[0_0_30px_rgba(34,211,238,0.6)]'
                  }`}
                >
                  {state.isPlaying ? (
                    <>
                      <Pause className="w-4 h-4 fill-current" />
                      <span>PAUSE RAIN</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 fill-current" />
                      <span>PLAY RAIN</span>
                    </>
                  )}
                </button>
              </div>

              {/* Bottom Audio Visualizer Bars */}
              <div className="absolute bottom-0 left-0 right-0 h-12 px-3 pb-1.5 flex items-end justify-between gap-1 pointer-events-none">
                {bars.map((height, idx) => (
                  <div
                    key={idx}
                    className="flex-1 bg-gradient-to-t from-neon-cyan via-primary to-neon-pink transition-all duration-100 opacity-80"
                    style={{ height: `${height}%` }}
                  />
                ))}
              </div>
            </div>

            {/* Master Volume & Auto-Focus Option */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3 bg-secondary/70 border border-border space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-foreground flex items-center gap-1.5">
                    {state.masterVolume === 0 ? (
                      <VolumeX className="w-3.5 h-3.5 text-neon-pink" />
                    ) : (
                      <Volume2 className="w-3.5 h-3.5 text-neon-cyan" />
                    )}
                    Master Rain Volume
                  </span>
                  <span className="font-pixel text-[10px] text-neon-cyan">
                    {Math.round(state.masterVolume * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={Math.round(state.masterVolume * 100)}
                  onChange={(e) => ambientAudio.setMasterVolume(Number(e.target.value) / 100)}
                  className="w-full accent-neon-cyan cursor-pointer"
                />
              </div>

              <div className="p-3 bg-secondary/70 border border-border flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-foreground text-xs flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-neon-yellow" />
                    Auto-Play in Focus Sprints
                  </span>
                  <input
                    type="checkbox"
                    checked={state.autoPlayWithFocus}
                    onChange={(e) => {
                      soundEngine.playClick()
                      ambientAudio.setAutoPlayWithFocus(e.target.checked)
                    }}
                    className="accent-neon-cyan w-4 h-4 cursor-pointer"
                  />
                </div>
                <p className="text-[10px] text-muted-foreground mt-1">
                  Automatically starts rain audio whenever a Pomodoro sprint begins.
                </p>
              </div>
            </div>
          </div>

          {/* 1-Click Weather Presets */}
          <RetroCard variant="accent-purple">
            <RetroCardHeader>
              <div className="flex items-center space-x-2">
                <Radio className="w-4 h-4 text-primary" />
                <RetroCardTitle pixelFont>ATMOSPHERE PRESETS</RetroCardTitle>
              </div>
              <RetroBadge variant="primary" pixelFont className="text-[7px]">
                1-CLICK MIX
              </RetroBadge>
            </RetroCardHeader>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {AMBIENT_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick()
                    ambientAudio.applyPreset(preset)
                  }}
                  className="p-3 bg-secondary/70 border border-border hover:border-neon-cyan hover:bg-secondary text-left transition-all cursor-pointer group"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-pixel text-[10px] text-foreground group-hover:text-neon-cyan transition-colors">
                      {preset.name}
                    </span>
                    <Play className="w-3 h-3 text-neon-cyan opacity-60 group-hover:opacity-100" />
                  </div>
                  <p className="text-[10px] text-muted-foreground leading-relaxed">
                    {preset.description}
                  </p>
                </button>
              ))}
            </div>
          </RetroCard>
        </div>

        {/* Right 5 Cols: 5-Channel Acoustic Layer Mixer */}
        <div className="lg:col-span-5 space-y-6">
          <RetroCard variant="accent-cyan" glow topStripe className="p-5">
            <RetroCardHeader className="pb-3 border-b border-border">
              <div className="flex items-center space-x-2">
                <Sliders className="w-4 h-4 text-neon-cyan" />
                <RetroCardTitle pixelFont>SOUND LAYER MIXER</RetroCardTitle>
              </div>
              <RetroBadge variant="cyan" pixelFont className="text-[7px]">
                5 CHANNELS
              </RetroBadge>
            </RetroCardHeader>

            <div className="space-y-4 py-3">
              {AMBIENT_CHANNELS.map((ch) => {
                const vol = state.volumes[ch.id] ?? 0
                const pct = Math.round(vol * 100)
                const isActive = pct > 0

                return (
                  <div
                    key={ch.id}
                    className={`p-3.5 bg-secondary/80 border transition-all ${
                      isActive
                        ? 'border-neon-cyan/60 shadow-[0_0_12px_rgba(34,211,238,0.12)]'
                        : 'border-border opacity-80'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        <span
                          className="w-2.5 h-2.5 inline-block"
                          style={{
                            backgroundColor: ch.color,
                            boxShadow: isActive ? `0 0 8px ${ch.color}` : 'none',
                          }}
                        />
                        <div>
                          <p className="text-xs font-bold text-foreground">{ch.name}</p>
                          <p className="text-[9px] text-muted-foreground">{ch.subtitle}</p>
                        </div>
                      </div>

                      <span
                        className="font-pixel text-[10px] px-1.5 py-0.5 bg-card border border-border"
                        style={{ color: isActive ? ch.color : '#94a3b8' }}
                      >
                        {pct}%
                      </span>
                    </div>

                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={pct}
                      onChange={(e) =>
                        ambientAudio.setChannelVolume(
                          ch.id as AmbientChannelId,
                          Number(e.target.value) / 100
                        )
                      }
                      className="w-full accent-neon-cyan cursor-pointer"
                    />
                  </div>
                )
              })}
            </div>

            <div className="pt-3 border-t border-border flex items-center justify-between text-[10px] text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <Waves className="w-3.5 h-3.5 text-neon-cyan" />
                Web Audio Pink & Brown Noise Engine
              </span>
              <RetroButton
                type="button"
                variant={state.isPlaying ? 'pink' : 'cyan'}
                size="sm"
                pixelFont
                onClick={handleTogglePlay}
              >
                {state.isPlaying ? 'STOP' : 'PLAY'}
              </RetroButton>
            </div>
          </RetroCard>
        </div>
      </div>
    </div>
  )
}
