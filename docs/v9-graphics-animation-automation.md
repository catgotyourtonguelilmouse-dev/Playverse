# Playverse v9.0 — Graphics, Animation & Automation

## Character and environment motion
- Rune mage spellcasting uses eight isolated frames in `assets/sprites/rune-cast/`.
- Neon Drift uses smoothed steering velocity to tilt the car and drives perspective streaks from road speed / Nitro state.
- Skybound Sprint derives lean from vertical velocity, applies landing squash, dash afterimages, footstep particles and cloud parallax.
- Hexfront Tactics interpolates unit positions over 240–260 ms and draws a short travelling projectile between attacker and target.
- Vault of Echoes interpolates player/enemy tile movement and draws a brief slash arc for melee attacks.
- Starhold Defense applies recoil to firing turrets, vertical idle motion to enemies, hit flashes and projectile trails.
- Crystal Cascade staggers tile entrance animations and pulses selected/special gems.

## Automated systems
- `assets/js/playverse-automation.js` provides safe local save/load, local game activity tracking, easing helpers and page-hidden callbacks.
- Real-time games auto-pause when the browser tab/app is hidden.
- Crystal Cascade stores a stable board snapshot after render and restores it on reopen. A new round starts fresh; a completed/failed mission clears the resumable snapshot.
- Starhold Defense stores built tower types, pads and upgrade levels, and restores the layout at startup when the saved setup is affordable from the initial credits.
- Motion CSS honors `prefers-reduced-motion`.

## Scope and limitations
- Local browser storage is device/browser-specific; this is not cloud synchronization.
- The mage cast animation uses eight authored frames; the other games use runtime transforms/interpolation and effects rather than full skeletal animation systems.
- Full interactive Chromium/Android validation could not run in this environment because local HTTP navigation returned `ERR_BLOCKED_BY_ADMINISTRATOR`. Static parsing, asset checks and logic-oriented smoke checks are recorded separately.
