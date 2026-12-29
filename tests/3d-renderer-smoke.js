const fs = require('fs');
const vm = require('vm');
const window = { matchMedia: () => ({ matches: false }) };
const context = vm.createContext({ window, Math, Number, String, Array, Object });
const source = fs.readFileSync('assets/js/playverse-3d.js', 'utf8');
vm.runInContext(source, context, { timeout: 3000 });
const api = window.Playverse3D;
if (!api || api.version !== '11.0.0') throw new Error('Playverse3D module did not register');
const gradient = { addColorStop() {} };
const ctx = new Proxy({ createLinearGradient: () => gradient, createRadialGradient: () => gradient }, {
  get(target, key) { return key in target ? target[key] : () => {}; },
  set(target, key, value) { target[key] = value; return true; }
});
api.box(ctx, 10, 10, 80, 45, 12, {});
api.isoTile(ctx, 60, 60, 32, 20, 8, {});
api.sphere(ctx, 50, 50, 14, '#a76cff');
api.column(ctx, 20, 120, 24, 70, 9);
api.road(ctx, 960, 600, 20, 4);
api.arena(ctx, 960, 600, 3);
api.skyGround(ctx, 960, 600, 12);
api.raisedTile(ctx, 20, 20, 80, 70, 8, 1, true);
api.towerBase(ctx, 70, 90, 28);
api.castShadow(ctx, 40, 40, 20);
api.damageFlash(ctx, 40, 40, 10);
const classes = { add() {} };
const stage = { classList: classes, dataset: {} };
const canvas = { parentElement: stage, classList: classes, dataset: {} };
api.mount(canvas, 'neon-drift');
api.gemBoard({ classList: classes, closest: () => ({ classList: classes }) });
console.log('Playverse V11 2.5D renderer smoke test passed');
