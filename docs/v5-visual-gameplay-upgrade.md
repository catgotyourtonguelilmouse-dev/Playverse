# Playverse v5.0 — Upgrade Notes

## Art and UI
- `assets/backgrounds/` contains the new Neon City, Rune Sanctum, Sky Isles and Crystal Cavern backdrops.
- `assets/icons/` contains four bespoke vector crests, one per original game.
- Portal game cards now show matching crests; nav/category icons have brighter, consistent visual treatment and focus states.
- All games now use a matching line-icon language for controls and ability actions.

## Mechanics
- Neon Drift: safe-lane multi-barrier patterns, near-miss combo chain and charge-building Nitro.
- Rune Raiders: ranged Wisp projectiles, Guardian radial volleys, Arcane Nova and Guardian spawn tracking by wave.
- Skybound Sprint: timed shield, magnet and boost pickups. Magnet attracts gems; shield negates one hit; boost increases speed and score.
- Crystal Cascade: 6+ crystal matches forge a Nova gem that clears a 3×3 region; booster glyphs are now vector icons.

## Validation
- JavaScript parser check run with Node.js on the portal and all four game pages.
- Browser-based Playwright testing was attempted, but the environment blocked local/file browser navigation; no claim of full interactive browser QA is made.
