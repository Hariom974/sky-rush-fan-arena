# Sky Rush — Junie project guidelines

Project: Sky Rush — Cloud9 Fan Arena, a React 19 + TypeScript + Vite canvas mini-game
for Cloud9 x JetBrains: Sky's The Limit 2026 (Category 3, Event Mini Game).

## Conventions
- Game rules live in `src/lib/game.ts` as pure functions; every rule change needs a Vitest case in `src/lib/game.test.ts`.
- Rendering/engine lives in `src/App.tsx` (canvas). No emoji icons; inline SVG only.
- No backend, no API keys, no copyrighted assets, no Cloud9/JetBrains logos.
- Keep the 60-second round, combo cap x6, and daily-seed determinism intact.
- Run `npm test` and `npm run build` before committing.

## Suggested Junie tasks (for the verified JetBrains-tool step)
1. Review `src/lib/game.ts` for edge cases and suggest one additional unit test.
2. Inspect `src/App.tsx` for accessibility issues (focus states, aria labels).
3. Suggest a performance improvement for the canvas render loop.
