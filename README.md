# Playverse v8.1 — Stabilized Mobile Build

This release prioritizes playability and consistency across the seven existing originals rather than adding more titles.

## v8.1 fixes
- Fullscreen canvas sizing now preserves each game's native aspect ratio on mobile, removing the tall black letterbox gaps shown in the phone screenshots.
- Hexfront's start/reset action now dismisses its blocking deployment overlay; beacon progress now correctly displays `/2`; allied durability and enemy attack limits are rebalanced.
- Starhold's victory/defeat screen now reports score and core integrity, disables wave controls after campaign end, and restores them on redeploy.
- Vault fullscreen icon styling now uses a visible outlined icon.

## Main fixes
- Clear win conditions for Neon Drift and Skybound Sprint; a two-Guardian campaign finish for Rune Raiders.
- Crystal Cascade's standard mission goal lowered from 4,000 to 3,200 points.
- Vault of Echoes now reveals the starting room, has a friendlier starting kit, uses cardinal pathfinding for enemies, requires keys and the Warden before leaving the final floor, and has an on-screen touch D-pad.
- Rune Raiders now has a touch D-pad and a reduced damage/spawn curve.
- Starhold Defense's duplicate simulation function has been removed; build-pad touch hit areas are enlarged and starting resources/core health are more forgiving.
- Hexfront Tactics has lower enemy pressure, higher ally durability, a shorter beacon-hold objective and illustrated squad/enemy sprites.
- Vault and Starhold now use new character/turret/enemy sprites within the actual game canvas.
- The portal and all individual games retain fullscreen controls.

## Games
1. Neon Drift — arcade racer, 1,200-point sector contract.
2. Rune Raiders — arena action campaign, defeat two Sanctum Guardians on waves 3 and 6.
3. Skybound Sprint — platform runner, clear the 2,200-metre route.
4. Crystal Cascade — match-3 puzzle, 3,200-point target in 25 moves.
5. Hexfront Tactics — turn-based squad strategy, defeat the commander or hold both beacons for two rounds.
6. Vault of Echoes — three-floor turn-based dungeon, collect each key and defeat the final Warden.
7. Starhold Defense — ten-wave tower defense.

## Run locally
Extract the ZIP, open a terminal in the project folder and run:
```bash
python -m http.server 8000
```
Open http://localhost:8000. Serve from the project root so all game pages, artwork and sprite paths resolve.

## Controls
- **Neon Drift:** A/D or arrows; Space pulse; Shift/X Nitro; touch buttons.
- **Rune Raiders:** WASD/arrows, touch-drag or on-screen D-pad; Space/Shift dash; Q/Nova; P/Pause.
- **Skybound Sprint:** Space/Up jump and double-jump; Down slide; Shift/X air dash; touch buttons.
- **Crystal Cascade:** tap/click adjacent crystals; Hammer and Shuffle boosters.
- **Hexfront Tactics:** tap an ally, then highlighted tile or enemy; action/turn buttons.
- **Vault of Echoes:** WASD/arrows, tap an adjacent tile or use the on-screen D-pad; Strike, Potion and Interact buttons.
- **Starhold Defense:** choose tower type, tap a glowing pad, then start the wave; tap a tower to upgrade or sell.

## Validation scope
The JavaScript syntax, Python backend syntax, static asset references, floor-map reachability and package integrity are checked in the included report. Browser automation is blocked from opening local files in this environment, so this build does not claim full end-to-end browser/device playtesting. Please test the included games in desktop and mobile browsers before public launch.

## Important
The four legacy games and three strategy games are Playverse Originals prototypes. No third-party game content is bundled or implied to be licensed. The backend remains a local scaffold and is not deployed or connected to PostgreSQL, Supabase or production object storage.
