# PHASE 3: Player Profile & Name Persistence

## Objective
Add a simple player profile with a player name that is saved in browser `localStorage`, loaded automatically on reopen, displayed on the main menu and in-game HUD, and editable via a **Change Name** option.

## Files Inspected
- `index.html`
- `css/styles.css`
- `js/main.js`

## Files Changed
- `index.html`: Added `#screen-profile` with `#form-profile` and `#input-player-name`, added `#menu-player-name` and `#btn-change-name` to `#screen-menu`, and added `#hud-player-name` to `#screen-game`.
- `css/styles.css`: Added `.input-name`, `.player-badge`, and `.hud-player` styles.
- `js/main.js`: Added `PROFILE_KEY` (`teleport_dash_player_name`), `applyPlayerName`, `initProfile`, form submit handler to save to `localStorage`, and `#btn-change-name` click handler.

## Implementation Summary
- On startup, `initProfile()` checks `localStorage.getItem('teleport_dash_player_name')`.
- If a saved name exists, it populates the menu and HUD and opens `#screen-menu`.
- If no saved name exists, it opens `#screen-profile` so the player can enter a name.
- Submitting `#form-profile` trims the input (defaulting to `'Ninja'` if empty), saves it to `localStorage`, updates `#menu-player-name` and `#hud-player-name`, and navigates to `#screen-menu`.
- Clicking **Change Name** on the main menu opens `#screen-profile` with the current name pre-filled.

## Tests Performed
- Inspected all modified HTML, CSS, and JS files to confirm matching element IDs (`#screen-profile`, `#form-profile`, `#input-player-name`, `#menu-player-name`, `#btn-change-name`, `#hud-player-name`).
- Verified existing gameplay modules (`js/player.js`, `js/levels.js`, `js/input.js`, `js/renderer.js`, `js/audio.js`) were untouched.
- Browser `localStorage` persistence and UI interaction are ready for manual verification via local server.

## Actual Results
- Code changes applied cleanly without altering ninja gameplay or controls.
- Pending manual browser verification of `localStorage` persistence across page reload.

## Suggested Commit Message
`feat: add player profile screen with localStorage name persistence`
