# Playverse V12.2.0 — Stability Repair

This release repairs the V12.0 deployment regression and makes Classic 2D the safe launch path again. The seven 2D games remain the default. WebGL 3D is optional and isolated behind an explicit **Try 3D** action.

## What changed
- Seven static Classic 2D links are shipped directly in the homepage HTML. The catalogue remains usable even if the homepage application script fails.
- Homepage controls use delegated JavaScript event handling instead of inline `onclick` HTML attributes.
- All game-card and hero launches default to `games/<slug>/index.html`.
- A Classic game posts a readiness handshake after its key start/interaction controls have been registered. The player displays a useful error/direct link if a Classic page fails to become ready.
- 3D pages guard their engine dependencies. Missing scripts or WebGL initialization errors show a visible Classic 2D fallback.
- The portal falls back to Classic 2D if an optional 3D page does not announce readiness within 8.5 seconds.
- The API launch default is now Classic 2D too; `?mode=3d` remains available for an explicit 3D launch.
- Visible game-page version badges and local cache tokens are aligned to V12.2.0.

## Deploy to GitHub Pages
1. Download and extract this ZIP.
2. Open the extracted folder containing `index.html`.
3. Upload **all contents of that folder** to the root of the `Playverse` repository (the same level where the current `index.html` lives). Do not upload only the homepage, and do not place the folder inside another folder.
4. Commit the changes to the branch/folder configured for GitHub Pages.
5. Wait for the GitHub Pages deployment to finish.
6. Confirm `.nojekyll` is at the repository root, hard-refresh the site, and check that the homepage header says `V12.2.0 · STABLE`.

The repository is published below `/Playverse/`; all web paths in this build are relative so they continue to resolve beneath that project path.

## Run locally
From this folder:
```bash
python -m http.server 8000
```
Open `http://localhost:8000`.

## Tests
```bash
node tests/deployment-audit.js
node tests/portal-smoke.js
node tests/classic-game-smoke.js
node tests/full-asset-audit.js
node tests/recovery-fallback-smoke.js
node tests/webgl-engine-smoke.js
node tests/crystal-specials-smoke.js
node tests/game-logic-smoke.js
node tests/starhold-campaign-sim.js
python tests/api-launch-smoke.py
```

## Scope and limitations
- The GitHub Pages site is static; the FastAPI project is a separate development scaffold and is not connected to Pages by default.
- Local/mock runtime tests and syntax checks pass, but a full real Android GPU/browser session could not be run in this environment. Verify the deployed build on the target Android browser after upload.
- No new features or new games are included in this stability release.
