# Playverse V11.0 — 3D Look Upgrade

V11 builds on the V10 shared runtime and gives all seven browser games a cohesive 2.5D / 3D-style presentation. This is a Canvas-native renderer, not a full polygonal 3D engine or a Three.js/WebGL conversion. It uses perspective, extruded geometry, beveled tiles, volumetric-style lighting, raised platforms, 3D-style props, depth shadows and richer environment artwork while keeping the established controls and game mechanics.

## Visual upgrades
- New 3D environment artwork for Neon Drift, Rune Raiders, Skybound Sprint and Hexfront Tactics.
- Shared `assets/js/playverse-3d.js` module with cuboids, isometric tiles, spheres, columns, raised paths, sky platforms, arena plinths, tower bases and canvas perspective mounting.
- Neon Drift: layered perspective highway, raised neon barriers and glossy drone orbs.
- Rune Raiders: raised ritual arena, dimensional pillars, orb/projectile shading and depth shadows.
- Skybound Sprint: floating-island ground slab, layered platforms and extruded spike hazards.
- Crystal Cascade: perspective board tilt, beveled tile wells and deeper gem shadows.
- Hexfront Tactics: raised tactical floor tiles, extruded cover and character ground shadows.
- Vault of Echoes: raised stone floors/walls, stronger torch illumination and character/enemy ground shadows.
- Starhold Defense: double-depth road bed, raised turret bases, enemy shadows and dimensional projectiles.

## Run the 2.5D renderer smoke test
```bash
node tests/3d-renderer-smoke.js
```

## Run locally
Extract the ZIP, run `python -m http.server 8000` from the project root, then open `http://localhost:8000`. All assets are local; no external runtime CDN is required.

## Controls and compatibility
Existing keyboard/touch controls, fullscreen controls, game objectives and V10 runtime/animation systems are retained. Perspective tilt is deliberately subtle and reduced on small screens and devices requesting reduced motion.

## Important technical scope
This release delivers a **2.5D / 3D-style Canvas upgrade**. It does not replace the games with full 3D polygonal models or a WebGL scene graph. That would be a larger engine migration requiring true 3D assets, collision volumes, camera rigs and per-game conversion. The current version keeps the working V10 games playable while adding depth to their visuals.
