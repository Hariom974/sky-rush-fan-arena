# Sky Rush — Cloud9 Fan Arena

**A 60-second event-booth mini-game. Pilot a sky drone through a stadium skyline, collect energy orbs, thread target rings, dodge bug blocks, and top the arena leaderboard.**

Built solo by Hariom Kushwaha for **Cloud9 × JetBrains: Sky's The Limit 2026 — Category 3: Event Mini Game**. Original art and code throughout; no Cloud9 or JetBrains logos or copyrighted assets are used.

![Sky Rush home](submission/screenshots/01-home.png)

**Live demo:** _<parent agent: insert Vercel URL after deploy>_
**Video:** _<parent agent: insert YouTube URL after upload>_

## How to play

1. **Steer** with mouse, touch drag, WASD or arrow keys.
2. **Collect** amber energy orbs (+100) and fly through sky rings (+250; perfect centre +400).
3. **Chain** pickups without missing to raise the combo multiplier up to ×6.
4. **Dodge** `</>` bug blocks — each hit costs one hull; three hits ends the run.
5. **Grab power-ups:** Magnet pulls orbs in, Shield absorbs one hit, Slow-mo bends time.
6. You have **60 seconds**. Speed ramps from 1× to 1.9×; bug density rises late.

Modes: **Free run**, **Daily seed challenge** (same seeded course for every fan that day), and **Booth mode** (fullscreen, enlarged type/targets, QR join panel, local leaderboard for queues). Missions, settings (sound, reduced motion, colour-blind safe palette) and a downloadable score card are built in. Everything runs offline with zero backend and zero API keys; leaderboard and missions persist in `localStorage`.

## Tech

- React 19 + TypeScript + Vite, hand-written CSS design system
- Hand-written canvas game engine: pseudo-3D perspective projection, parallax stadium skyline, particles, screen shake, procedural WebAudio sound effects (no audio assets)
- Pure, unit-tested game core (`src/lib/game.ts`): seeded RNG (mulberry32), combo/scoring, spawn mix, collision, missions, leaderboard — **11 Vitest tests**
- Design references searched on 21st.dev (esports hero / animated leaderboard patterns, e.g. https://21st.dev/@xevrion/components/xevrion-leaderboard) — no component code was used; all UI code is original. No 21st.dev unlocks were spent on this project.
- JetBrains tooling: see `JETBRAINS.md` — a `.junie/guidelines.md` project config for Junie is included; verified tool usage is documented there honestly before submission.

## Run locally

```bash
npm install
npm run dev     # http://localhost:5173
npm test        # 11 unit tests
npm run build   # production build
```

## Licence

MIT — see `LICENSE`. Open source, free to fork for your own event booth.
