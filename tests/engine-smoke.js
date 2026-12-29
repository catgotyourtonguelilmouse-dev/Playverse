// Run with: node tests/engine-smoke.js
global.window=global;
global.matchMedia=()=>({matches:false});
global.PlayverseAutomation={quality:'high'};
require('../assets/js/playverse-engine.js');
const assert=require('assert');
const E=global.PlayverseEngine;

const clock=new E.FrameClock(.04);
clock.tick(100);
assert.strictEqual(clock.tick(200),.04,'FrameClock should clamp long frame gaps');

const frames=Array.from({length:8},()=>({complete:true,naturalWidth:8}));
const animator=new E.SpriteAnimator(frames,{
  idle:{frames:[0,1,2,3],fps:4,loop:true},
  cast:{frames:[4,5,6,7],fps:10,loop:false,next:'idle'}
});
animator.play('cast');
animator.update(.31);
assert.strictEqual(animator.frameIndex(),7,'cast animation should advance through its sequence');
animator.update(.2);
assert.strictEqual(animator.name,'idle','non-looping clip should transition back to idle');

const particles=new E.ParticleSystem({maxParticles:20});
particles.burst(20,30,'#fff',12);
assert(particles.particles.length>0,'particle burst should create particles');
particles.update(.1);
const ctx=new Proxy({
  save(){},restore(){},beginPath(){},arc(){},ellipse(){},moveTo(){},lineTo(){},fill(){},stroke(){}
},{get(o,k){return k in o?o[k]:(()=>{})},set(o,k,v){o[k]=v;return true}});
particles.draw(ctx);

const target={x:0};
const tweens=new E.TweenGroup();
tweens.to(target,{x:10},.5,'outCubic');
tweens.update(.25);
assert(target.x>0&&target.x<10,'tween should interpolate');

const fx=new E.ScreenFX();
fx.shake(5,.2);
fx.update(.05);
assert(fx.shakeTime>0&&fx.shakeTime<.2,'screen shake should decay with dt');

let qualityChange='';
const quality=new E.AdaptiveQuality({initial:'high',onChange:q=>qualityChange=q});
quality.set('low');
assert.strictEqual(qualityChange,'low','adaptive quality should notify on setting change');

console.log('PlayverseEngine smoke tests passed:',E.version);
