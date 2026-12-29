# Playverse v3 — Original Games Pack

Four original, self-contained browser games are included. They use HTML5 Canvas or DOM-based game boards, require no external game assets, and can be launched directly or from the Playverse player modal.

## 1. Neon Drift
**Genre:** Arcade / lane survival  
**Core loop:** Move between three lanes, dodge red barriers, collect energy cells, and spend energy to activate a temporary shield.  
**Systems:** Three lives, escalating speed, score, local best, energy meter, particles, pause and restart, keyboard and touch controls.

## 2. Rune Raiders
**Genre:** Action / arena survival  
**Core loop:** Move around an arena while the rune auto-targets nearby enemies. Defeat enemies, collect essence, level up, and select one of three upgrades.  
**Systems:** Multiple enemy archetypes, health and invulnerability, auto-fire projectiles, piercing, magnet radius, regeneration, upgrade choices, timer and kill count.

## 3. Skybound Sprint
**Genre:** Arcade / endless runner  
**Core loop:** Run across rooftops, use a double jump to clear spikes, slide under gates, avoid drones and collect gems.  
**Systems:** Procedural obstacle and gem spawning, three hearts, invulnerability frames, increasing speed, distance, local best, keyboard and touch controls.

## 4. Crystal Cascade
**Genre:** Puzzle / match-3  
**Core loop:** Swap adjacent crystals to make horizontal or vertical matches of three or more. Crystals fall and refill to create cascades. Reach the target score before moves run out.  
**Systems:** 8×8 board, 25 moves, cascading matches, longer-match bonuses, score target, reshuffle, local best.

## Technical notes
- Each game is a separate `games/<slug>/index.html`, so gameplay does not share state with the portal.
- The portal launches each game in an iframe and tears it down when the player closes the modal.
- Personal bests are saved locally in the browser via `localStorage`.
- These are Playverse Originals prototypes. No third-party game content is included or implied to be licensed.


## v5 additions
See `v5-visual-gameplay-upgrade.md` for the additional backdrops, SVG crests, control icons and expanded gameplay systems.
