# Playverse V12.0 — Real 3D Gameplay Upgrade

## Architecture

V12 adds a shared WebGL 1 renderer rather than using a CSS perspective trick or a pre-rendered game background. The renderer compiles vertex/fragment shaders, creates triangle meshes, maintains projection and view matrices, writes model transforms, enables a depth buffer, and applies directional diffuse/specular lighting, emissive accents and distance fog.

Meshes are generated locally at runtime: flat-shaded cube, UV sphere, cylinder, cone, octahedron, torus and an extruded hex tile. Game actors are assembled from these mesh parts into low-poly characters, cars, enemies and towers. This keeps the release offline-capable and avoids CDN/runtime licensing dependencies.

## 3D game ports

### Neon Drift
A perspective three-lane road, car body/cabin/wheels, side architecture, barriers and energy pickups. Steering changes lanes; collision consumes lives; Pulse blocks a collision and Nitro increases speed. The sector target is 1,200 points.

### Rune Raiders
A 3D arena with perimeter pillars, a low-poly mage, pursuing creatures and Guardians, homing auto-fire projectiles, dash movement and a radial Nova attack. The campaign ends after two Guardians are defeated. Defeated enemies restore a small amount of health to keep the campaign playable.

### Skybound Sprint
A floating-island world with an auto-running character, lane shifts, vertical jump/double-jump physics, slide, air dash, spike/gate hazards and sky gems. The route target is 2,200 metres.

### Crystal Cascade
An angled perspective board of raised tiles and faceted octahedral gems. Adjacent swaps are checked for horizontal/vertical runs; matched groups score, collapse and refill to produce cascades. Four-matches create row/column sweep gems, five-matches create Prism gems that clear their colour, and six-plus matches create Nova gems that clear a 3×3 area. The mission is 3,200 points in 25 moves.

### Hexfront Tactics
An extruded hex battlefield with team models, health indicators, beacons and turn-based actions. Movement uses odd-row offset hex adjacency; attacks use hex distance; enemy turns select a closer unoccupied neighboring hex; beacon hold is counted only at round boundaries.

### Vault of Echoes
A top-down perspective dungeon made from raised stone floor cells and wall meshes. The player moves one tile per turn, attacks adjacent monsters, uses healing potions, collects a key on every floor and must defeat the final Warden before exiting the third floor.

### Starhold Defense
A 3D route battlefield with build pads, turret bases, enemies, projectiles, targeting ranges and ten progressively harder waves. Wave rewards provide credits and a small core repair between rounds.

## Platform behavior

- Each game page has fullscreen and pause controls.
- Keyboard, pointer/touch and on-screen controls are available as appropriate to the game's mechanics.
- Renderer dimensions follow the canvas size and device pixel ratio (capped for mobile GPU cost).
- The portal launches `games3d/` by default and can switch to the retained `games/` Classic 2D page.
- If WebGL initialization fails, the page presents an explicit Classic 2D fallback button instead of leaving a blank game screen.

## Deliberate limitations

This is the first gameplay conversion, not the final art/production pass. Actors are procedural low-poly mesh assemblies rather than imported rigged characters. Lighting is shader-based directional/specular shading and emissive glow; full shadow maps, normal maps, PBR materials, skeletal animation, model import tooling, multiplayer and advanced physics remain future work.
