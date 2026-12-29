# Playverse v9.0 — Graphics, Animation & Automation Upgrade

Playverse v9.0 keeps the V8.1 portal design and seven-game library, while upgrading what happens inside the games: character animation, motion, impact feedback, enemy/tower presentation, and offline automation.

## What changed in v9.0

### Graphics and animation
- **Rune Raiders:** added an eight-frame mage spellcasting sequence and integrated illustrated enemy sprites for Shades, Runners, Brutes and Guardians. The mage now has a cast pose, movement lean, aura pulse and dash afterimages; enemies have idle motion and health bars.
- **Neon Drift:** the car leans smoothly into lane changes, the chassis has subtle suspension motion, and the road gets speed-reactive perspective streaks and a near-miss pulse.
- **Skybound Sprint:** the runner now leans with jump velocity, compresses on landing, leaves dash echoes and footstep puffs, while clouds move at a separate parallax speed.
- **Hexfront Tactics:** squad movement now interpolates between tiles instead of teleporting; attacks show a travelling energy projectile and impacts animate.
- **Vault of Echoes:** player and enemy steps animate between tiles, attacks use a slash arc, and dungeon item icons are drawn as custom vector shapes instead of font glyphs. Ghouls now use an illustrated sprite.
- **Starhold Defense:** turrets recoil when firing, enemies bob and flash on damage, and projectiles have visible trails.
- **Crystal Cascade:** gem tiles use staggered entrance motion and clearer selected/special-crystal animation.

### Automation
- Real-time games automatically pause when the tab/app is hidden; players explicitly resume when they return.
- Game results and campaign events are tracked locally in the browser.
- Crystal Cascade automatically saves a stable puzzle board and restores it when reopened; starting a new round clears the old snapshot.
- Starhold Defense automatically saves the player's tower layout and restores it on reload during the build phase.
- Existing local best-score and progression records remain in place.
- The shared motion layer respects the device's `prefers-reduced-motion` accessibility setting.

**Storage note:** these automation features use the browser's local storage on that device/browser. They are not cloud saves or account sync.

## Games
1. Neon Drift — arcade racing / lane survival.
2. Rune Raiders — arena action / two-Guardian campaign.
3. Skybound Sprint — endless runner / 2,200-metre route.
4. Crystal Cascade — match-3 puzzle / 3,200-point mission.
5. Hexfront Tactics — turn-based squad strategy.
6. Vault of Echoes — three-floor dungeon roguelite.
7. Starhold Defense — ten-wave tower defense.

## Run locally
Extract the ZIP, open a terminal in the project folder and run:
```bash
python -m http.server 8000
```
Open http://localhost:8000. Serve from the project root so every local image, shared motion file and game page resolves correctly.

## Controls
- **Neon Drift:** A/D or arrows; Space pulse; Shift/X Nitro; touch buttons.
- **Rune Raiders:** WASD/arrows, touch-drag or on-screen D-pad; Space/Shift dash; Q/Nova; P/Pause.
- **Skybound Sprint:** Space/Up jump and double-jump; Down slide; Shift/X air dash; touch buttons.
- **Crystal Cascade:** tap/click adjacent crystals; Hammer and Shuffle boosters.
- **Hexfront Tactics:** tap an ally, then a highlighted tile or enemy.
- **Vault of Echoes:** WASD/arrows, tap an adjacent tile or use the on-screen D-pad; Strike, Potion and Interact.
- **Starhold Defense:** choose a tower, tap a glowing pad, then start the wave; tap a tower to upgrade or sell.

## Project status
The seven titles are Playverse Originals prototypes. No third-party game content is bundled or implied to be licensed. The FastAPI backend remains a local development scaffold; production authentication, database, object storage, deployment and cloud sync are not included.
