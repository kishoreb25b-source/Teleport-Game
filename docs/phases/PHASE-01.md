# PHASE 1: Automatic Running and Basic Teleport

## Objective
Build the first working version of **Teleport Dash**—a 2D side-scrolling ninja runner with automatic forward running, jumping (`Space`), dashing (`Shift`), and wall-to-wall teleporting (`E`) between the floor and opposite ceiling.

## Features Planned
- Main menu, difficulty selection (`Easy`, `Medium`, `Hard`), and 5-level progression.
- Automatic forward running while gameplay is active (stops on pause, continues on resume).
- Jump (`Space`) away from the current surface (floor or ceiling).
- Dash (`Shift`) with temporary speed boost and cooldown.
- Wall-to-wall teleport (`E`) between floor and ceiling with destination validation, cooldown, and visual effect.
- Obstacles, collision detection, camera follow, score/timer HUD, pause/restart, win/lose overlays, and Web Audio SFX.

## Automatic Running Requirements
- Ninja runs forward automatically using `baseSpeed * speedMultiplier * dt`.
- Movement only updates when `gameState === 'PLAYING'`.
- Pause (`Escape`, `P`, or Pause button) freezes movement; Resume continues from the exact position.
- Horizontal camera (`cameraX`) follows the ninja smoothly.

## Teleport Requirements
- Pressing `E` teleports the ninja between `FLOOR_Y` and `CEILING_Y`.
- Ninja remains attached to the destination surface and continues running forward.
- Destination is validated against canvas bounds and all obstacles; invalid teleports are rejected.
- Includes a `0.28s` cooldown and a cyan beam/ring visual effect.

## Files Inspected
- Workspace was empty (`.git/` only) at the start of this build.

## Files Modified / Created
- `index.html`
- `css/styles.css`
- `js/input.js`
- `js/audio.js`
- `js/levels.js`
- `js/player.js`
- `js/renderer.js`
- `js/main.js`

## Implementation Summary
- `js/player.js`: `createPlayer`, `updatePlayer`, `rectsOverlap` for automatic running, jumping, dashing, and validated wall-to-wall teleporting.
- `js/levels.js`: `FLOOR_Y`, `CEILING_Y`, 5 levels (`LEVELS`), and `getObstacleRect`.
- `js/renderer.js`: `renderGame` draws scrolling grid, floor, ceiling, obstacles, goal gate, teleport effect, and ninja.
- `js/main.js`: `requestAnimationFrame` loop, state machine (`MENU`, `PLAYING`, `PAUSED`, `WIN`, `LOSE`), HUD updates, and level unlocking.

## Testing Checklist
- [ ] Game starts successfully via local server
- [ ] Automatic running works
- [ ] `E` teleports from floor to ceiling
- [ ] `E` teleports back to the floor
- [ ] Ninja remains attached to the destination surface
- [ ] Invalid teleport destinations are rejected
- [ ] `Space` jump works on both floor and ceiling
- [ ] `Shift` dash works
- [ ] Pause and resume work
- [ ] No browser console errors

## Actual Test Results
- Pending manual browser verification via local server.

## Suggested Git Commit Message
`Implement Phase 1: automatic running and wall-to-wall teleport`

## Phase Status
**In Progress (Awaiting Browser Verification)**
