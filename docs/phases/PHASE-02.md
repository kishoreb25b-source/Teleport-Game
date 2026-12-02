# PHASE 2: Project Architecture Inspection & Documentation

## Phase Objective
Thoroughly inspect the existing **Teleport Dash** project, document file-by-file responsibilities, inter-module communication, execution/input/teleport flows, and identify any structural issues or improvements without changing working gameplay.

## Existing Folder Structure
```text
Teleport game/
├── index.html
├── css/
│   └── styles.css
├── docs/
│   └── phases/
│       ├── PHASE-01.md
│       └── PHASE-02.md
└── js/
    ├── audio.js
    ├── input.js
    ├── levels.js
    ├── main.js
    ├── player.js
    └── renderer.js
```

## File-by-File Responsibilities
- `index.html` (79 lines): Defines the 4 screens (`screen-menu`, `screen-difficulty`, `screen-levels`, `screen-game`), HUD (`hud-level-name`, `hud-score`, `hud-timer`, Pause/Restart/Sound/Levels buttons), `960×540` `<canvas>`, and Pause/Win/Lose overlays.
- `css/styles.css` (143 lines): Dark gaming theme, `.screen.active` and `.overlay.active` visibility toggling, responsive `16:9` canvas scaling, and button/HUD layout.
- `js/input.js` (23 lines): Registers `keydown` listener, prevents default scrolling on `Space`/`ArrowUp`/`ArrowDown`, tracks non-repeating key presses in a `Set`, and exposes `initInput`, `consumePress`, and `clearInput`.
- `js/audio.js` (52 lines): Lazily creates/resumes `AudioContext` and synthesizes Jump, Dash, Teleport, Hit, and Win SFX with a shared `muted` flag (`setMuted`, `isMuted`).
- `js/levels.js` (101 lines): Exports `FLOOR_Y` (`470`), `CEILING_Y` (`70`), the 5 `LEVELS` (1 Easy, 2–3 Medium, 4–5 Hard), `getLevelsByDifficulty`, and `getObstacleRect`.
- `js/player.js` (90 lines): Exports `createPlayer`, `updatePlayer`, and `rectsOverlap`—handles automatic forward running, `Space` jump, `Shift` dash, `E` wall-to-wall teleport with obstacle/bounds validation, gravity, and surface attachment.
- `js/renderer.js` (67 lines): Exports `renderGame`—draws background, scrolling grid, floor/ceiling, visible obstacles, goal gate, teleport beam/ring effect, and the ninja.
- `js/main.js` (168 lines): Entry point—manages `gameState` (`MENU`, `PLAYING`, `PAUSED`, `WIN`, `LOSE`), `requestAnimationFrame` loop with clamped `dt`, camera follow (`cameraX`), collision/win checks, HUD updates, level unlocking, and UI event listeners.

## Game Execution Flow
1. `index.html` loads `js/main.js` as an ES module.
2. `main.js` calls `initInput()` and wires Menu, Difficulty, Level Select, HUD, and Overlay buttons.
3. Selecting an unlocked level calls `startLevel(level)`: creates the player via `createPlayer(level.speed)`, resets `cameraX`, `elapsed`, `score`, sets `gameState = 'PLAYING'`, and starts `requestAnimationFrame(loop)`.
4. Each frame in `loop(now)`:
   - Clamps `dt = Math.min((now - lastTime) / 1000, 0.05)`.
   - Checks `Escape`/`KeyP` (pause/resume) and `KeyR` (restart).
   - When `gameState === 'PLAYING'`: consumes `Space`/`Shift`/`KeyE`, calls `updatePlayer(...)`, updates `cameraX`, `elapsed`, `score`, and checks obstacle collisions (`LOSE`) or `player.x >= currentLevel.goalX` (`WIN`, unlocking `id + 1`).
   - Calls `renderGame(ctx, canvas, { player, level: currentLevel, cameraX })`.

## Input and Teleport Flow
1. `keydown` in `input.js` records `e.code` once per press (`!e.repeat`).
2. `main.js` consumes `KeyE` via `consumePress(['KeyE'])` and passes `actions.teleport` into `updatePlayer(...)`.
3. `player.js` checks `actions.teleport && player.teleportCooldown <= 0`:
   - Computes `nextSurface` (`floor` ↔ `ceiling`) and `nextY` (`FLOOR_Y - player.h` or `CEILING_Y`).
   - Validates `inBounds` and `!blocked` (no overlap with any `getObstacleRect(obs)`).
   - If valid: updates `surface`, `y`, resets `vy = 0`, sets `grounded = true`, starts `0.28s` cooldown, spawns `teleportEffect`, and calls `playTeleport()`.
   - If invalid: ignores the teleport so the ninja never teleports into an obstacle or out of bounds.

## Findings and Possible Improvements
- **No duplicate or unused code** across the 8 source files (723 total lines).
- **Audio:** Currently uses Web Audio API SFX only; background music and Medium-level jump scares (Levels 2 & 3) are not yet added.
- **Level Unlocking:** Stored in memory (`LEVELS[i].unlocked`); refreshing the page resets progress unless persisted (e.g., `localStorage`) in a future phase.
- **Minor UX:** `btn-next-level` is hidden on Level 5 win, which is clean; adding a brief visual indicator when a teleport is rejected could help player feedback later.

## Tests Performed and Actual Results
- **Static & structural inspection:** Verified all 8 source files (`index.html`, `css/styles.css`, `js/*.js`) and their exports/imports—no missing imports or unused files.
- **Gameplay:** No code was modified in Phase 2, preserving all Phase 1 behavior.

## Phase 2 Completion Status
**Completed**

## Suggested Commit Message
`docs: add Phase 2 architecture inspection and documentation`
