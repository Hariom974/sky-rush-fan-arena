# JetBrains tool usage — honest status and exact steps

Hackathon requirement: use at least one JetBrains tool in development and document it.
**This file does not claim usage that has not happened yet.** Update the "Verified" section
only after a step below is actually completed, then copy that text into the Devpost submission.

## Research outcome (28 Dec 2026)

- **Junie CLI** (JetBrains' coding agent) installs on Linux/macOS/Windows
  (`curl -fsSL https://junie.jetbrains.com/install.sh | bash`, or `npm install -g @jetbrains/junie`,
  Windows: `powershell -NoProfile -ExecutionPolicy Bypass -Command "iex (irm 'https://junie.jetbrains.com/install.ps1')"`),
  but running it requires authentication: a JetBrains account (Junie Lite free model),
  a Junie API key from junie.jetbrains.com/cli, or a bring-your-own provider key.
  The build environment had no JetBrains account/token available, so no Junie agent task
  was run during the initial build. A `.junie/guidelines.md` project config is included so
  Junie picks up project conventions immediately.
- **WebStorm** is free for individual non-commercial use (learning, hobby, unpaid open source)
  and free for verified students (educational licence, 1 year renewable). It needs a
  JetBrains account sign-in inside the IDE, so it must be run by Hariom on his own PC.

## Exact steps for Boss (pick ONE, ~15 minutes) — do before Devpost submission

### Option A — Junie CLI (fastest, recommended)
1. On your Windows PC open PowerShell and run:
   `powershell -NoProfile -ExecutionPolicy Bypass -Command "iex (irm 'https://junie.jetbrains.com/install.ps1')"`
2. Clone/open this repo folder in a terminal, run `junie`, sign in with a free JetBrains
   account (create one at jetbrains.com if needed — Junie Lite is free).
3. Give Junie one real task, e.g.: "Review src/lib/game.ts and add one unit test for an
   uncovered edge case, then run npm test." Let it edit the file.
4. Commit Junie's change with a message like "Junie: add edge-case test for scoring".
5. Screenshot the Junie session (optional evidence) and note the Junie version (`junie --version`).

### Option B — WebStorm
1. Install WebStorm from jetbrains.com/webstorm (free non-commercial / student licence,
   sign in with JetBrains account inside the IDE).
2. Open this project folder; let it index; run the test suite from the IDE
   (right-click `src/lib/game.test.ts` → Run), and run code inspection
   (Code → Inspect Code) — fix or note one finding.
3. Make one small real edit in WebStorm (e.g. a README improvement) and commit it.
4. Note the WebStorm version (Help → About). The `.idea/` folder WebStorm creates can be committed as evidence.

## Verified usage (fill in ONLY after completing a step above)

- Tool + version: _<TODO>_
- What it was used for: _<TODO>_
- Evidence: _<commit hash / screenshot>_
