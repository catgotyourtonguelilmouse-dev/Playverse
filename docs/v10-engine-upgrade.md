# V10 Game Engine Upgrade

## Why this version exists
The previous release had useful isolated motion effects, but each game handled timing and feedback differently. V10 adds a shared runtime so animation clips, particles, impact responses, easing and quality choices behave consistently across the catalogue.

## Engine API
`assets/js/playverse-engine.js` exports `window.PlayverseEngine`:
- `FrameClock`
- `SpriteAnimator`
- `ParticleSystem`
- `ScreenFX`
- `TweenGroup`
- `Camera2D`
- `AdaptiveQuality`
- `InputRouter`
- `GameLoop`

The runtime has no CDN dependency and no third-party libraries.

## New authored sprite
The Rune Raiders mage has a proper 4-column × 2-row animation atlas and eight individual transparent frames:
- Frames 0–3: idle / spell preparation loop.
- Frames 4–7: spell gather, cast, projectile release and follow-through.
The game uses a named idle/cast animator with a non-looping cast clip that transitions back to idle.

## Integration map
- Neon Drift: clock + particles + screen FX + adaptive quality.
- Rune Raiders: sprite animator + clock + particles + screen FX + adaptive quality.
- Skybound Sprint: clock + particles + screen FX + adaptive quality.
- Crystal Cascade: eased score tween + match shatter / cascade board pulse.
- Hexfront Tactics: sprite idle/step pose motion + particles + screen FX + adaptive quality.
- Vault of Echoes: dust trails + pickup/trap/strike particles + hero breathing/turn pose + screen FX + adaptive quality.
- Starhold Defense: tower build and upgrade bursts + enemy impact/death particles + core damage shake + clock + screen FX + adaptive quality.

## Validation performed
- JavaScript syntax check across the portal and all game inline scripts.
- Engine module syntax check.
- Unit smoke tests for frame animation transitions, particle creation/update/draw, tween interpolation, frame-delta clamping and adaptive-quality switching.
- Static checks for local engine/sprite/background paths, DOM ID references and portal launch targets.
- Archive integrity check.

## Browser validation limitation
Playwright was attempted against a local HTTP server, but Chromium returned `ERR_BLOCKED_BY_ADMINISTRATOR` for localhost navigation. This prevents an honest full browser/device playtest claim. Use the included run instructions and manually verify the deployment on Android and desktop after replacing the hosted files.
