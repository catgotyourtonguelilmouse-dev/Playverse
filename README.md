# Playverse V12.3.0 — Classic 2D Runtime Repair

This release targets the reported regression where Classic 2D games failed to initialize while optional 3D games continued to work.

## What changed
- All seven Classic game pages now embed the shared `PlayverseAutomation`, `PlayverseEngine`, and `Playverse3D` Canvas-depth modules directly in each page. Classic startup no longer depends on three separate JavaScript requests resolving inside the iframe.
- Shared motion and depth CSS is embedded in the Classic game pages too, avoiding stylesheet-path failures in the embedded player.
- Added a parent diagnostic bridge for script errors and unhandled promise rejections. Errors are surfaced in the player instead of leaving an indefinite loading state.
- Classic 2D remains the default. Optional WebGL/3D game pages and their engine files are preserved without gameplay changes.
- Portal cache token and release labels updated to V12.3.0.

## Deployment
1. Extract the entire ZIP.
2. Replace the contents of the GitHub Pages `Playverse` repository root with these files, keeping the root `index.html` at repository root.
3. Commit to the branch used by GitHub Pages.
4. Open `https://catgotyourtonguelilmouse-dev.github.io/Playverse/index.html?v=12.3.0` and hard-refresh once.
5. The homepage header should show `V12.3.0 · CLASSIC FIX`.

Do not upload only `index.html`. The game pages, artwork, `games3d/`, `assets/`, and engine files must stay in their original relative folders. Classic pages have self-contained runtime code; 3D pages still use their shared engine files.

## Verification
See `docs/v12.3-classic-repair.md` and `docs/v12.3-test-report.md`.

## V12.8 Game Feel Upgrade
The V12.8 build adds a shared in-game companion and feedback layer to all 20 Classic 2D games. The ten newest games have dedicated game scripts with stronger movement, combat, puzzle, survival and scoring rules. Local best scores and achievements are device/browser-specific; they are not cloud-synced.

## V12.8 Game Feel Upgrade
- Shared Pip companion, animation responses, particle effects, combo/quest feedback, local score/achievement tracking, and optional sound/effects preferences are included across all 20 Classic 2D game pages.
- Ten recent originals now use separately maintained game scripts with expanded mechanics and controls.
- GameFeel smoke tests cover both Canvas-based and DOM-based game layouts. See `docs/v12.8-game-feel-upgrade.md` for mechanics, verification and deployment notes.
- This archive is not published automatically. For GitHub Pages, copy the contents of the `Playverse/` directory into the repository root and push the full folder tree.


## V12.9 Realism Pass
The optional WebGL renderer now uses a more grounded procedural lighting model with a stronger directional key light, restrained specular response, subtle world-space surface breakup, and depth haze. The 3D hero, enemy and vehicle render helpers now add soft contact-grounding shapes. This remains the existing low-power custom WebGL renderer (not Three.js), with no external assets or new network dependencies. Classic 2D games and their launch paths are unchanged.
