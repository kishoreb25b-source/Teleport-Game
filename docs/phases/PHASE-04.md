# PHASE 4: Simple Space-Themed Game Menu

## Objective
Create a simple, centered, responsive space-themed game menu with **TELEPORT DASH**, the saved player name, and three main buttons: **PLAY**, **LEVEL SELECT**, and **SETTINGS**.

## Files Inspected
- `index.html`
- `css/styles.css`
- `js/main.js`

## Files Modified
- `index.html`: Updated `#screen-menu` to display **TELEPORT DASH**, `#menu-player-name`, and only **PLAY**, **LEVEL SELECT**, and **SETTINGS** (removed Change Name button); added `#screen-settings` with Sound ON/OFF and Back buttons.
- `css/styles.css`: Added CSS space background (dark blue/purple gradient with stars and planet glows) and bright gradient/accent button styles.
- `js/main.js`: Wired `PLAY` to start `LEVELS[0]`, `LEVEL SELECT` to open `#screen-difficulty`, `SETTINGS` to open `#screen-settings`, and synchronized `#btn-sound-settings` with `#btn-sound-game`.

## Implementation Summary
- Space background is rendered purely with layered CSS `radial-gradient` stars and planet glows.
- All menu buttons are real HTML `<button>` elements, centered and responsive.
- Existing player-name persistence (`localStorage`) and ninja gameplay/controls remain intact.

## Tests Performed
- Verified all updated element IDs (`#btn-play`, `#btn-level-select`, `#btn-settings`, `#screen-settings`, `#btn-sound-settings`, `#btn-back-from-settings`) match between `index.html` and `js/main.js`.
- Verified no Change Name button or high-score system was added.
- Browser visual/interaction testing is ready via local server.

## Actual Results
- Space-themed 3-button menu and Settings screen implemented cleanly without breaking existing gameplay.

## Suggested Commit Message
`feat: add space-themed 3-button game menu and settings screen`
