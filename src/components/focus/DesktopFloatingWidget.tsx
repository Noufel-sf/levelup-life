import React from 'react'
import {
  Play,
  Pause,
  Maximize2,
  Flame,
} from 'lucide-react'
import { useFocus, MODE_CONFIGS } from '@/context/FocusContext'
import { soundEngine } from '@/lib/sound'

export const DesktopFloatingWidget: React.FC = () => {
  const {
    mode,
    timeFormatted,
    isRunning,
    progressPercent,
    toggleTimer,
    exitMiniMode,
    selectedTask,
    customGoal,
  } = useFocus()

  const objectiveName = selectedTask
    ? selectedTask.title
    : customGoal || MODE_CONFIGS[mode].label

  return (
    <div
      style={{ WebkitAppRegion: 'drag' } as React.CSSProperties}
      className="app-drag-region h-screen w-screen bg-[#121020] border-2 border-neon-pink shadow-[0_0_25px_rgba(236,72,153,0.4)] px-3.5 py-2 flex items-center justify-between space-x-3 relative font-mono text-xs select-none overflow-hidden rounded-none cursor-move"
    >
      {/* DEV SCOPE Scanlines */}
      <div className="scanlines absolute inset-0 pointer-events-none opacity-20 rounded-none" />

      {/* Neon corner accents */}
      <span className="absolute top-0 right-0 w-2 h-2 bg-neon-pink shadow-[0_0_6px_#ec4899] pointer-events-none rounded-none" />
      <span className="absolute bottom-0 left-0 w-2 h-2 bg-neon-cyan shadow-[0_0_6px_#22d3ee] pointer-events-none rounded-none" />

      {/* Left: Flame Icon + Time & Objective (pointer-events-none so dragging works everywhere) */}
      <div className="flex items-center space-x-3 min-w-0 flex-1 pointer-events-none">
        <div className="w-8 h-8 bg-neon-pink/20 border border-neon-pink flex items-center justify-center text-neon-pink shrink-0 rounded-none">
          <Flame className={`w-4 h-4 ${isRunning ? 'animate-bounce' : ''}`} />
        </div>

        <div className="min-w-0 flex-1">
          <div className="font-pixel text-base text-foreground tracking-wider font-bold leading-tight">
            {timeFormatted}
          </div>
          <p className="text-[10px] text-muted-foreground truncate mt-0.5" title={objectiveName}>
            {objectiveName}
          </p>
        </div>
      </div>

      {/* Right: Action Controls (no-drag so clicking works) */}
      <div
        style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}
        className="no-drag flex items-center space-x-1.5 pl-2.5 border-l border-border shrink-0"
      >
        <button
          type="button"
          style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}
          onClick={() => {
            soundEngine.playClick()
            toggleTimer()
          }}
          className={`no-drag w-7 h-7 flex items-center justify-center border cursor-pointer transition-all rounded-none ${
            isRunning
              ? 'bg-secondary border-border text-foreground hover:border-foreground'
              : 'bg-neon-pink text-black border-neon-pink shadow-[0_0_10px_rgba(236,72,153,0.5)]'
          }`}
          title={isRunning ? 'Pause Timer' : 'Resume Sprint'}
        >
          {isRunning ? (
            <Pause className="w-3.5 h-3.5" />
          ) : (
            <Play className="w-3.5 h-3.5 fill-current" />
          )}
        </button>

        {/* Expand Back to Full App */}
        <button
          type="button"
          style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}
          onClick={() => {
            soundEngine.playClick()
            exitMiniMode()
          }}
          className="no-drag px-2 py-1.5 bg-neon-cyan/15 hover:bg-neon-cyan/30 border border-neon-cyan/50 text-neon-cyan text-[9px] font-pixel cursor-pointer transition-all flex items-center gap-1 shadow-[0_0_8px_rgba(34,211,238,0.2)] rounded-none"
          title="Expand back to full LIFE OS"
        >
          <Maximize2 className="w-3 h-3 text-neon-cyan" />
          <span>EXPAND</span>
        </button>
      </div>

      {/* Bottom Thin Progress Bar */}
      <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-secondary overflow-hidden pointer-events-none rounded-none">
        <div
          className={`h-full transition-all duration-300 rounded-none ${
            MODE_CONFIGS[mode].isBreak
              ? 'bg-neon-green shadow-[0_0_6px_#a3e635]'
              : 'bg-neon-pink shadow-[0_0_6px_#ec4899]'
          }`}
          style={{ width: `${progressPercent}%` }}
        />
      </div>
    </div>
  )
}
