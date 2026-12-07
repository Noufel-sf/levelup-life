import React, { useState, useEffect } from 'react'
import {
  Sparkles,
  ChevronRight,
  ChevronLeft,
  Rocket,
  Sword,
  Zap,
  Compass,
  Crosshair,
  CloudRain,
  User,
  Check,
  Terminal,
  X,
} from 'lucide-react'
import { RetroButton } from '@/components/8bit/RetroButton'
import { RetroInput } from '@/components/8bit/RetroInput'
import { RetroBadge } from '@/components/8bit/RetroBadge'
import { PixelAvatar } from '@/components/character/PixelAvatar'
import { AVATARS } from '@/lib/avatars'
import { soundEngine } from '@/lib/sound'
import { UserProfileDTO } from '@/types/ipc'

export const ONBOARDING_STORAGE_KEY = 'lifeos_onboarding_completed'

interface WelcomeOnboardingProps {
  isOpen: boolean
  profile: UserProfileDTO | null
  onComplete: () => void
  onRefreshProfile: () => void
}

const TOTAL_STEPS = 4

export const WelcomeOnboarding: React.FC<WelcomeOnboardingProps> = ({
  isOpen,
  profile,
  onComplete,
  onRefreshProfile,
}) => {
  const [step, setStep] = useState<number>(1)
  const [playerName, setPlayerName] = useState<string>(profile?.name || 'Player One')
  const [selectedAvatarId, setSelectedAvatarId] = useState<string>(
    profile?.avatarId || 'cyber-knight'
  )
  const [starterMission, setStarterMission] = useState<string>(
    'Plan my top 3 priorities for today'
  )
  const [createStarterMission, setCreateStarterMission] = useState<boolean>(true)
  const [isLaunching, setIsLaunching] = useState<boolean>(false)

  useEffect(() => {
    if (isOpen) {
      setStep(1)
      if (profile?.name) setPlayerName(profile.name)
      if (profile?.avatarId && AVATARS.some((a) => a.id === profile.avatarId)) {
        setSelectedAvatarId(profile.avatarId)
      }
    }
  }, [isOpen, profile])

  if (!isOpen) return null

  const handleSkip = () => {
    soundEngine.playClick()
    localStorage.setItem(ONBOARDING_STORAGE_KEY, 'true')
    onComplete()
  }

  const handleNext = () => {
    soundEngine.playClick()
    setStep((prev) => Math.min(TOTAL_STEPS, prev + 1))
  }

  const handlePrev = () => {
    soundEngine.playClick()
    setStep((prev) => Math.max(1, prev - 1))
  }

  const handleFinish = async () => {
    setIsLaunching(true)
    try {
      if (window.electronAPI?.updateProfile) {
        await window.electronAPI.updateProfile({
          name: playerName.trim() || 'Player One',
          avatarId: selectedAvatarId,
        })
      }

      if (
        createStarterMission &&
        starterMission.trim() &&
        window.electronAPI?.createTask
      ) {
        const now = new Date()
        const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
          2,
          '0'
        )}-${String(now.getDate()).padStart(2, '0')}`

        await window.electronAPI.createTask({
          title: starterMission.trim(),
          scheduledDate: todayStr,
          priority: 'HIGH',
          difficulty: 'EASY',
          estimatedMin: 15,
          xpReward: 15,
        })
      }

      soundEngine.playLevelUp()
      localStorage.setItem(ONBOARDING_STORAGE_KEY, 'true')
      onRefreshProfile()
      onComplete()
    } catch (err) {
      console.error('Failed to complete onboarding:', err)
      localStorage.setItem(ONBOARDING_STORAGE_KEY, 'true')
      onComplete()
    } finally {
      setIsLaunching(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 font-mono select-none">
      <div className="w-full max-w-2xl bg-[#100B1D] border-2 border-neon-cyan shadow-[0_0_45px_rgba(34,211,238,0.35)] relative overflow-hidden">
        {/* Scanlines & Corner Pixel Accents */}
        <div className="scanlines absolute inset-0 pointer-events-none opacity-20" />
        <span className="absolute top-0 right-0 w-3 h-3 bg-neon-pink shadow-[0_0_8px_#ec4899] pointer-events-none" />
        <span className="absolute bottom-0 left-0 w-3 h-3 bg-neon-green shadow-[0_0_8px_#a3e635] pointer-events-none" />

        {/* Top Bar: Step Progress + Skip */}
        <div className="px-5 py-3.5 bg-[#0a0714] border-b border-border flex items-center justify-between gap-3 relative z-10">
          <div className="flex items-center space-x-2">
            <Terminal className="w-4 h-4 text-neon-cyan" />
            <span className="font-pixel text-[10px] text-neon-cyan tracking-wider">
              LIFE OS // INITIALIZATION PROTOCOL
            </span>
          </div>

          <div className="flex items-center space-x-3">
            {/* Step Indicators */}
            <div className="flex items-center space-x-1.5">
              {[1, 2, 3, 4].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick()
                    setStep(s)
                  }}
                  className={`h-2 transition-all cursor-pointer ${
                    s === step
                      ? 'w-7 bg-neon-cyan shadow-[0_0_8px_#22d3ee]'
                      : s < step
                      ? 'w-4 bg-neon-green'
                      : 'w-4 bg-secondary border border-border'
                  }`}
                  title={`Step ${s} of ${TOTAL_STEPS}`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={handleSkip}
              className="text-[10px] text-muted-foreground hover:text-foreground flex items-center gap-1 cursor-pointer transition-colors"
              title="Skip welcome guide"
            >
              <span>SKIP</span>
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Main Step Body */}
        <div className="p-6 relative z-10 min-h-[360px] flex flex-col justify-between">
          {/* STEP 1: WELCOME & VISION */}
          {step === 1 && (
            <div className="space-y-5 animate-in fade-in duration-200">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-neon-cyan/15 border-2 border-neon-cyan flex items-center justify-center shadow-[0_0_20px_rgba(34,211,238,0.4)] shrink-0">
                  <Sparkles className="w-6 h-6 text-neon-cyan animate-pulse" />
                </div>
                <div>
                  <RetroBadge variant="cyan" pixelFont className="text-[7px] mb-1">
                    STEP 01 // SYSTEM BOOT
                  </RetroBadge>
                  <h2 className="font-pixel text-base sm:text-lg text-foreground tracking-wider">
                    WELCOME TO{' '}
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-neon-cyan via-primary to-neon-pink">
                      LIFE OS
                    </span>
                  </h2>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                Make progress your favorite game. LIFE OS turns your real-life goals, daily
                missions, habits, and deep focus sessions into a rewarding local-first RPG
                operating system.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="p-3 bg-secondary/70 border border-neon-cyan/40 space-y-1">
                  <div className="flex items-center space-x-2 text-neon-cyan font-bold text-xs">
                    <Sword className="w-4 h-4" />
                    <span>Quests & Daily Missions</span>
                  </div>
                  <p className="text-[10px] text-muted-foreground">
                    Break big ambitions into milestones and daily tasks that earn XP.
                  </p>
                </div>

                <div className="p-3 bg-secondary/70 border border-neon-pink/40 space-y-1">
                  <div className="flex items-center space-x-2 text-neon-pink font-bold text-xs">
                    <Zap className="w-4 h-4" />
                    <span>Non-Punitive Habits</span>
                  </div>
                  <p className="text-[10px] text-muted-foreground">
                    Build lasting consistency without guilt or lost XP on missed days.
                  </p>
                </div>

                <div className="p-3 bg-secondary/70 border border-neon-green/40 space-y-1">
                  <div className="flex items-center space-x-2 text-neon-green font-bold text-xs">
                    <Compass className="w-4 h-4" />
                    <span>Wheel of Life Balance</span>
                  </div>
                  <p className="text-[10px] text-muted-foreground">
                    Evaluate 10 life dimensions and set your top 3 sprint priorities.
                  </p>
                </div>

                <div className="p-3 bg-secondary/70 border border-primary/40 space-y-1">
                  <div className="flex items-center space-x-2 text-primary font-bold text-xs">
                    <CloudRain className="w-4 h-4" />
                    <span>Focus Deck & Rain Audio</span>
                  </div>
                  <p className="text-[10px] text-muted-foreground">
                    Run Pomodoro sprints with an always-on-top widget & ambient rain.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: OPERATIVE IDENTITY */}
          {step === 2 && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <div className="flex items-center justify-between">
                <div>
                  <RetroBadge variant="pink" pixelFont className="text-[7px] mb-1">
                    STEP 02 // CHARACTER CREATION
                  </RetroBadge>
                  <h2 className="font-pixel text-sm sm:text-base text-foreground tracking-wider flex items-center gap-2">
                    <User className="w-4 h-4 text-neon-pink" />
                    CREATE YOUR OPERATIVE
                  </h2>
                </div>

                <PixelAvatar
                  avatarId={selectedAvatarId}
                  size="lg"
                  showBorder
                  glow
                  className="border-neon-cyan"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-foreground mb-1">
                  Operative Call-Sign
                </label>
                <RetroInput
                  type="text"
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  placeholder="Enter your name or call-sign..."
                  maxLength={24}
                  className="font-pixel text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-foreground mb-2">
                  Choose Your Pixel Class
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {AVATARS.map((av) => {
                    const isSelected = selectedAvatarId === av.id
                    return (
                      <button
                        key={av.id}
                        type="button"
                        onClick={() => {
                          soundEngine.playClick()
                          setSelectedAvatarId(av.id)
                        }}
                        className={`p-2 bg-card border-2 flex flex-col items-center text-center transition-all cursor-pointer ${
                          isSelected
                            ? `${av.borderClass} ${av.glowClass} bg-secondary/80`
                            : 'border-border hover:border-muted-foreground/60'
                        }`}
                      >
                        <PixelAvatar
                          avatarId={av.id}
                          size="md"
                          showBorder={false}
                          className="mb-1"
                        />
                        <span className="font-pixel text-[7px] text-foreground truncate w-full">
                          {av.name}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: COMMAND DECK TOUR */}
          {step === 3 && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <div>
                <RetroBadge variant="green" pixelFont className="text-[7px] mb-1">
                  STEP 03 // SYSTEM NAVIGATION
                </RetroBadge>
                <h2 className="font-pixel text-sm sm:text-base text-foreground tracking-wider">
                  YOUR DAILY COMMAND WORKFLOW
                </h2>
              </div>

              <div className="space-y-2.5">
                <div className="p-3 bg-secondary/70 border-l-2 border-l-neon-cyan border border-border flex items-start space-x-3">
                  <span className="font-pixel text-xs text-neon-cyan font-bold mt-0.5">01</span>
                  <div>
                    <p className="text-xs font-bold text-foreground">
                      Plan Your Day on Dashboard & Planner
                    </p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">
                      Schedule tasks onto your timeline, avoid overloaded days, and check them off
                      to earn XP for your RPG attributes.
                    </p>
                  </div>
                </div>

                <div className="p-3 bg-secondary/70 border-l-2 border-l-neon-pink border border-border flex items-start space-x-3">
                  <span className="font-pixel text-xs text-neon-pink font-bold mt-0.5">02</span>
                  <div>
                    <p className="text-xs font-bold text-foreground">
                      Enter Deep Focus with Pomodoro + Rain Audio
                    </p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">
                      Start a 25m sprint right from the Dashboard, pop out the{' '}
                      <strong className="text-neon-cyan">FLOAT</strong> widget above your screens,
                      and turn on <strong className="text-neon-cyan">Rain Audio</strong>.
                    </p>
                  </div>
                </div>

                <div className="p-3 bg-secondary/70 border-l-2 border-l-neon-green border border-border flex items-start space-x-3">
                  <span className="font-pixel text-xs text-neon-green font-bold mt-0.5">03</span>
                  <div>
                    <p className="text-xs font-bold text-foreground">
                      Review Your Wheel of Life & Progress
                    </p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">
                      Click the Wheel of Life circle on the Dashboard to rate your 10 life pillars,
                      and use <kbd className="px-1 py-0.5 bg-card border border-border">Ctrl+K</kbd>{' '}
                      anytime for quick search.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: FIRST MISSION & LAUNCH */}
          {step === 4 && (
            <div className="space-y-5 animate-in fade-in duration-200">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-neon-green/15 border-2 border-neon-green flex items-center justify-center shadow-[0_0_20px_rgba(163,230,53,0.4)] shrink-0">
                  <Rocket className="w-6 h-6 text-neon-green" />
                </div>
                <div>
                  <RetroBadge variant="green" pixelFont className="text-[7px] mb-1">
                    STEP 04 // READY FOR DEPLOYMENT
                  </RetroBadge>
                  <h2 className="font-pixel text-sm sm:text-base text-foreground tracking-wider">
                    DEPLOY YOUR FIRST MISSION
                  </h2>
                </div>
              </div>

              <div className="p-4 bg-secondary/70 border border-border space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-foreground flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={createStarterMission}
                      onChange={(e) => setCreateStarterMission(e.target.checked)}
                      className="accent-neon-green w-4 h-4 cursor-pointer"
                    />
                    <span>Add a starter mission to Today's Plan (+15 XP)</span>
                  </label>
                </div>

                {createStarterMission && (
                  <RetroInput
                    type="text"
                    value={starterMission}
                    onChange={(e) => setStarterMission(e.target.value)}
                    placeholder="e.g. Set up my top 3 goals for this week..."
                    className="text-xs"
                  />
                )}
              </div>

              <div className="p-3.5 bg-card border border-neon-cyan/40 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <PixelAvatar avatarId={selectedAvatarId} size="md" showBorder glow />
                  <div>
                    <p className="font-pixel text-xs text-foreground">
                      {playerName.trim() || 'Player One'}
                    </p>
                    <p className="text-[10px] text-neon-cyan">
                      Lv.{profile?.level || 1} • Ready to level up reality
                    </p>
                  </div>
                </div>
                <span className="text-[9px] font-pixel text-neon-green flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" />
                  SYSTEM READY
                </span>
              </div>
            </div>
          )}

          {/* Bottom Navigation Footer */}
          <div className="pt-5 mt-5 border-t border-border flex items-center justify-between">
            <div className="text-[10px] text-muted-foreground">
              STEP {step} OF {TOTAL_STEPS}
            </div>

            <div className="flex items-center space-x-2">
              {step > 1 && (
                <RetroButton type="button" variant="ghost" size="sm" onClick={handlePrev}>
                  <ChevronLeft className="w-3.5 h-3.5 mr-1" />
                  Back
                </RetroButton>
              )}

              {step < TOTAL_STEPS ? (
                <RetroButton
                  type="button"
                  variant="cyan"
                  size="sm"
                  pixelFont
                  onClick={handleNext}
                >
                  Next
                  <ChevronRight className="w-3.5 h-3.5 ml-1" />
                </RetroButton>
              ) : (
                <RetroButton
                  type="button"
                  variant="green"
                  size="sm"
                  pixelFont
                  disabled={isLaunching}
                  onClick={handleFinish}
                >
                  <Rocket className="w-3.5 h-3.5 mr-1.5" />
                  {isLaunching ? 'LAUNCHING...' : 'LAUNCH LIFE OS'}
                </RetroButton>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
