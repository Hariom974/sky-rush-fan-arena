# Devpost Submission — Sky Rush: Cloud9 Fan Arena
### Cloud9 × JetBrains: Sky's The Limit 2026 · Category 3: Event Mini Game · Solo entry · Hariom Kushwaha

---

## Project name
**Sky Rush: Cloud9 Fan Arena**

## Tagline (≤200 chars)
A 60-second booth mini-game: pilot a sky drone, grab orbs, thread rings, dodge bugs, top the arena leaderboard — one tap to play, zero sign-up.

## Category
Category 3 — Event Mini Game (playable fan mini-game for events and activations).

## Built with (tags)
react, typescript, vite, javascript, canvas, webaudio, game-design, esports, localstorage, vitest, accessibility, jetbrains-junie

## Try it
- Live demo: _<parent agent: insert Vercel URL>_
- Code (public, MIT): _<parent agent: insert GitHub repo URL>_
- Video: _<parent agent: insert YouTube URL, ≤3 min voiceover>_
- Run locally: `npm install && npm run dev` — works fully offline, no keys, no sign-up.

**30-second judging path:** open the demo → Play now → steer with mouse → chain orbs/rings to raise the combo → dodge a bug block → finish the run → save your name to the board → toggle Booth mode to see the event-screen layout.

---

## Inspiration

Event booths live or die in the first five seconds. A fan walking past a Cloud9 × JetBrains activation won't read instructions, create an account, or wait for a download — but they will grab a controller for a 60-second challenge with their name on a leaderboard. Sky Rush is built for exactly that moment: sky/cloud energy for Cloud9, `</>` bug blocks and code-token orbs for JetBrains, and a loop anyone understands before the first orb arrives: fly, collect, thread rings, don't hit the bugs.

## What it does

You pilot a sky drone through a neon stadium skyline for 60 seconds. Amber energy orbs are worth 100 points; sky rings 250, with a perfect-centre bonus of 400. Chaining pickups without missing raises a combo multiplier up to ×6, while `</>` bug blocks cost hull — three hits ends the run. Power-ups keep runs dramatic: Magnet pulls orbs in, Shield absorbs a hit, Slow-mo bends time. Speed ramps from 1× to 1.9× and bug density rises, so the last 15 seconds are pure adrenaline with a live crowd meter reacting to your streak.

Built for real activations, not just a browser tab:
- **One-tap start, instant restart**, 60-second rounds sized for booth queues.
- **Booth mode:** fullscreen, enlarged type and targets, QR join panel for the venue code, local leaderboard that persists on the booth device.
- **Daily seed challenge:** a seeded course identical for every fan that day — fair, comparable scores for prizes.
- **Missions** (25 orbs, 3 perfect rings, clean run…) that give fans a reason for one more run.
- **Score card download** so fans share their run.
- **Accessibility:** keyboard play, reduced-motion mode, colour-blind safe palette, sound toggle, big touch targets.
- **Zero friction:** no sign-up, no backend, no API keys, works offline on venue Wi-Fi or none.

## How we built it

Solo build with React 19, TypeScript and Vite. The game engine is hand-written canvas: pseudo-3D perspective projection (entities scale and converge toward a stadium horizon), two-layer parallax skyline, particle bursts, screen shake, and a procedural WebAudio sound engine — every effect is synthesised in code, so there are zero audio assets and zero copyright risk. All art is original vector/canvas drawing; no Cloud9 or JetBrains logos or copyrighted assets are used.

The rules core (`src/lib/game.ts`) is pure and unit-tested: seeded RNG (mulberry32) for the daily challenge, combo/scoring maths, time-based spawn mix, collision and perfect-ring detection, missions, and leaderboard insertion — 11 Vitest tests, clean production build.

**JetBrains tool:** _<PLACEHOLDER — insert verified tool + version + how it was used, from JETBRAINS.md, only after Boss completes the Junie CLI or WebStorm step. A `.junie/guidelines.md` project config ships in the repo.>_

**Design references:** esports hero/leaderboard patterns were searched on 21st.dev for reference only; no component code was used and no unlocks were spent — all UI code is original.

**AI disclosure:** AI assistance (Muse) was used to write and test code under the entrant's direction, including game design iteration and submission assets. All gameplay, art and audio are original; no third-party game assets.

## Challenges we ran into

- **Readable speed:** pseudo-3D entities must telegraph early enough to dodge at 1.9× speed without feeling slow at 1×. Solved with perspective scaling curves and a spawn-mix that shifts harder over time, verified by unit tests on the difficulty ramp.
- **Combo fairness:** missing an orb resets the streak, so spawn lanes had to stay reachable — lane/height ranges are clamped to what the drone's steering speed can actually cover.
- **Booth reality:** venue screens are far away and queues are impatient, so booth mode scales type/targets, rounds are exactly 60 seconds, and the leaderboard is local-first with no network dependency.
- **Sound without assets:** procedural WebAudio tones pitched with the combo streak give feedback and tension with zero files.

## Accomplishments that we're proud of

- A complete, instantly playable event game — attract screen, HUD, combo system, power-ups, missions, leaderboard, booth mode — in one polished build.
- Deterministic daily-seed courses for fair prize play, proven by tests.
- Accessibility treated as a feature: reduced motion, colour-blind palette, full keyboard play.
- 11 passing unit tests on the game core; offline, zero-key, zero-backend deployment.

## What we learned

- Event games are a UX problem first: time-to-first-fun must be under five seconds, and every system (combo, crowd meter, missions) exists to buy one more run.
- Determinism is a feature for activations — seeded courses turn a mini-game into a fair competition.
- Constraints (no assets, no backend) produced a lighter, more reliable booth product.

## What's next for Sky Rush

- **Live event leaderboard** across booths (opt-in sync) and a big-screen spectator view.
- **Team/clan heats:** fans pick a side, aggregate scores light up the arena.
- **New arenas:** seasonal skylines and a JetBrains-themed "debug the build" bonus round.
- **Prize-ready admin:** reset board, export results CSV, anti-cheat score sanity checks.

---

## Screenshots (submission/screenshots/, 1500×1000)
1. `01-home.png` — attract/home screen with leaderboard
2. `02-gameplay.png` — mid-run HUD: score, timer, crowd meter, hull
3. `03-combo-powerup.png` — perfect ring combo moment with shield/magnet active
4. `04-gameover-leaderboard.png` — run summary, grade, save-to-board
5. `05-booth-mode.png` — booth/event mode with QR join panel

## Video
_<parent agent: insert YouTube URL>_ — ~2:45 voiceover walkthrough; script in `submission/video-script.md`.
