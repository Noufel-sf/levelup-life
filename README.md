# LIFE OS — Desktop Productivity RPG

> **Make progress your favorite game.**

**LIFE OS** is a local-first desktop productivity application built with **Electron, React, TypeScript, Vite, Tailwind CSS, and SQLite (Prisma)**. Designed with a retro-cyberpunk arcade aesthetic, it turns your real-life goals, daily missions, habits, and deep focus sessions into a clean, rewarding RPG progression system.

---

## Core Features

- **Command Dashboard**: View today's planner missions, daily habit protocols, your Wheel of Life balance snapshot, and an integrated Pomodoro focus runner in one place.
- **Weekly & Daily Planner + Calendar**: Organize tasks across your week, time-block your day, manage your quest backlog, and avoid overloaded days.
- **Quests & Milestones**: Structure long-term **Main Quests** into **Milestones** and **Daily Missions** with progressive XP rewards.
- **Non-Punitive Habit Tracking**: Build daily and weekly consistency without manipulative streak penalties or lost XP.
- **Wheel of Life (عجلة حياتي)**: Evaluate 10 life dimensions on an interactive 1–10 polar chart, select your top 3 sprint priorities, and define concrete next action steps.
- **Focus Cyberdeck & Floating Mini Widget**: Run `25m`, `45m`, or `60m` focus sprints and pop out the **Always-On-Top draggable mini widget (`FLOAT`)** to keep your timer visible above all windows.
- **Cyber Rain Deck**: 100% offline Web Audio API soundscape mixer (*Soft Rain*, *Heavy Downpour*, *Distant Thunder*, *Focus Shield*, *Midnight Synth*) with live spectrum visualizer and optional Pomodoro auto-play.
- **Progress, Skills & Achievements**: Track lifetime XP, character level, 6 RPG attributes (*Knowledge*, *Focus*, *Discipline*, *Health*, *Creativity*, *Social*), and unlockable achievement trophies.
- **Operative Identity & Settings**: Choose from 8 retro pixel avatar classes, equip level-unlocked titles, toggle 8-bit chiptune sound FX, receive Worldwide Wisdom notifications, and export/restore JSON backups from the local Data Vault.
- **First-Time Welcome Wizard**: Guided 4-step initialization flow for setting your call-sign, pixel avatar, and first mission (replayable anytime from **Settings → Welcome Guide**).

---

## Tech Stack

- **Desktop & Frontend**: Electron, React 18, TypeScript, Vite, Tailwind CSS
- **Database**: SQLite + Prisma ORM (local persistence, zero cloud lock-in)
- **Charts & Audio**: Recharts, custom SVG charts, Web Audio API (chiptune FX + ambient rain synthesizer)

---

## Getting Started

### Prerequisites

- **Node.js** (v18+ recommended)
- **pnpm**

### 1. Install Dependencies

```bash
pnpm install
```

### 2. Initialize Local SQLite Database

```bash
pnpm run db:generate
pnpm run db:push
```

### 3. Run in Development

Start the Vite dev server (which also launches Electron via `vite-plugin-electron`):

```bash
pnpm run dev
```

Or build the bundle and launch Electron directly:

```bash
pnpm exec vite build
pnpm start
```

### 4. Build Windows Installer / Portable `.exe`

```bash
pnpm run build:win
```

Output artifacts are generated in the `release/` directory (NSIS installer + portable executable).

---

## Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `Ctrl + K` | Open Quick Command Palette (Omnibar) |
| `Ctrl + ,` | Open System Settings |

---

## Project Structure

```text
├── electron/          # Electron main process, IPC handlers, SQLite/Prisma services
├── prisma/            # Prisma schema and local SQLite database
├── public/            # App icons & static assets
├── src/
│   ├── components/    # 8-bit UI primitives, floating HUDs, onboarding, sidebar, palette
│   ├── context/       # FocusContext (Pomodoro & mini-mode state)
│   ├── features/      # Dashboard, Calendar, Planner, Quests, Habits, Wheel, Progress, Focus, Rain, Settings
│   ├── hooks/         # Reusable React hooks (e.g. useClickOutside)
│   ├── lib/           # Sound FX engine, ambient rain synthesizer, avatars, quotes, Wheel of Life storage
│   └── types/         # Typed Electron IPC contracts
└── electron-builder.json5
```
