# Playverse V12.0 — Real 3D Gameplay

V12 is the first real-time 3D gameplay pass for the seven Playverse Originals. The V11 2.5D/Canvas games remain intact as **Classic 2D** versions; the portal launches the new WebGL 3D versions by default and includes a mode switch in the game player.

## What is actually 3D in V12

- A custom, dependency-free **WebGL 1** renderer with a perspective projection, depth buffer, directional lighting, specular highlights, fog and emissive materials.
- Real 3D triangle meshes for cubes, spheres, cylinders, cones, octahedra, toruses and extruded hexagonal floor tiles.
- Procedurally assembled low-poly characters, vehicles, monsters, turrets, projectiles, platforms, roads and dungeon geometry.
- Three-dimensional camera placement and perspective projection in every game; mouse/touch picking is projected back into the 3D world.
- Frame-time-based movement, collision/damage rules, attack projectiles, jump physics, tower targeting and turn-based tactical interactions.
- Responsive game layouts, on-screen movement controls, fullscreen, pause and automatic fallback to the Classic 2D game when WebGL is unavailable.

**Technical scope:** V12 is real-time polygonal WebGL gameplay using procedural low-poly mesh models. It is not yet a full commercial-grade 3D production: it does not include imported rigged GLB characters, skeletal animation clips, baked shadow maps, multiplayer, or a full physics middleware. Those are planned next steps.

## Games

| Game | V12 3D mode |
|---|---|
| Neon Drift | Three-lane perspective racer with a 3D car, road barriers, pickups, Pulse and Nitro |
| Rune Raiders | 3D arena action RPG with a low-poly mage, pursuing monsters, auto-target projectiles, Dash and Arcane Nova |
| Skybound Sprint | 3D floating-island runner with lanes, jump/double-jump, slide, dash, hazards and gems |
| Crystal Cascade | Perspective 3D match-3 board with beveled gems, row/column breakers, Prism and Nova specials, cascades and a 25-move objective |
| Hexfront Tactics | Raised hex battlefield, squad models, AP movement, attacks, abilities, enemy turns and beacon control |
| Vault of Echoes | 3D stone dungeon, walls, keys, enemies, turn-based movement, potions and three-floor escape |
| Starhold Defense | 3D battlefield route, turret pads, tower targeting/projectiles and a ten-wave campaign |

## Run locally

From the extracted project root:

```bash
python -m http.server 8000
```

Open `http://localhost:8000` in a current browser with WebGL enabled. The site uses no external CDN or runtime graphics dependency. Serve the folder over `localhost` or HTTPS for the most reliable WebGL behavior; some local file-preview apps and `content://` viewers disable WebGL. If WebGL is unavailable, the 3D game screen provides a button to open its Classic 2D counterpart.

## Controls

- **Neon Drift:** Left/right or A/D to change lanes; Pulse and Nitro buttons; P pauses.
- **Rune Raiders:** WASD/arrows or on-screen D-pad to move; Dash and Arcane Nova buttons; auto-target attacks.
- **Skybound Sprint:** Left/right or A/D; Jump for double-jump; Slide and Air Dash buttons.
- **Crystal Cascade:** Tap/click one gem, then an adjacent gem. Four-match creates a row/column breaker; five-match creates a Prism; six or more creates a 3×3 Nova. Special gems activate their effect when matched or swapped; Shuffle is a limited utility action.
- **Hexfront Tactics:** Tap an ally to select it; choose Move/Attack/Unit Skill, then tap a tile or enemy; End Round advances enemy actions.
- **Vault of Echoes:** WASD/arrows, on-screen D-pad or tap an adjacent tile; Strike and Potion actions.
- **Starhold Defense:** Select Pulse/Frost/Siege; tap a marked pad to build; select a built tower and upgrade it; start each wave.

## Project layout

- `index.html` — Playverse portal; 3D is the default launch mode, with a Classic 2D switch.
- `games3d/<slug>/index.html` — new WebGL 3D game pages.
- `games/<slug>/index.html` — retained Classic 2D game pages.
- `assets/js/playverse-webgl.js` — shared WebGL renderer and procedural mesh library.
- `assets/js/playverse-3d-games.js` — seven game simulations and controls.
- `backend/app/main.py` — catalog/launch API; launch defaults to `mode=3d`, with `mode=classic` supported.
- `tests/` — simulated renderer/game smoke tests and campaign simulation.

## Backend

```bash
cd backend
python -m venv .venv
pip install -r requirements.txt
uvicorn app.main:app --reload
```

`POST /v1/games/{slug}/launch` returns the WebGL path by default. Pass `?mode=classic` for the retained 2D game. Production still requires authentication, persistent database integration, signed launch URLs, deployment and operational security.

## Verification

See `docs/v12-3d-upgrade.md` and `docs/v12-test-report.md`. Source parsing, mock-WebGL renderer/game startup, special-gem rules, objective checks, browser fallback, portal mode selection, API launch paths, asset paths and the Starhold ten-wave scripted campaign are covered. This environment's Chromium build has WebGL disabled, so a real GPU-backed rendering session could not be completed here; test on the target Android and desktop browsers before public launch.
