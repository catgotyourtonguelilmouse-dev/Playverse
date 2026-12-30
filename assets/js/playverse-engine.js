/* Playverse V10 shared 2D runtime.
   Lightweight, dependency-free systems for animation, particles, camera shake,
   tweens, input and frame timing. All time values are seconds. */
(function (global) {
  'use strict';
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const lerp=(a,b,t)=>a+(b-a)*t;
  const ease={
    linear:t=>t,
    outCubic:t=>1-Math.pow(1-t,3),
    inOutCubic:t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,
    outBack:t=>{const c=1.70158;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)}
  };

  class FrameClock {
    constructor(maxDelta=.04){this.last=0;this.maxDelta=maxDelta;this.elapsed=0}
    tick(timestamp){const dt=this.last?clamp((timestamp-this.last)/1000,0,this.maxDelta):0;this.last=timestamp;this.elapsed+=dt;return dt}
    reset(){this.last=0}
  }

  class SpriteAnimator {
    constructor(frames=[], clips={}) {
      this.frames=frames;this.clips={};this.name=null;this.index=0;this.acc=0;this.finished=false;this.playbackRate=1;
      Object.entries(clips).forEach(([name,clip])=>this.define(name,clip));
      const first=Object.keys(this.clips)[0];if(first)this.play(first);
    }
    define(name,clip){this.clips[name]={frames:clip.frames||[],fps:clip.fps||8,loop:clip.loop!==false,next:clip.next||null};return this}
    play(name,restart=true){
      if(!this.clips[name])return this;
      if(this.name===name&&!restart&&!this.finished)return this;
      this.name=name;this.index=0;this.acc=0;this.finished=false;return this;
    }
    update(dt){
      const clip=this.clips[this.name];if(!clip||this.finished||!clip.frames.length)return;
      this.acc+=Math.max(0,dt)*this.playbackRate;
      const frameTime=1/Math.max(1,clip.fps);
      let guard=0;
      while(this.acc>=frameTime&&guard++<12){
        this.acc-=frameTime;this.index++;
        if(this.index>=clip.frames.length){
          if(clip.loop)this.index=0;
          else {this.index=clip.frames.length-1;this.finished=true;if(clip.next)this.play(clip.next);break}
        }
      }
    }
    frameIndex(){const c=this.clips[this.name];return c&&c.frames.length?c.frames[this.index]:0}
    image(){return this.frames[this.frameIndex()]||null}
    draw(ctx,x,y,w,h,options={}){
      const img=this.image();if(!img||!img.complete||!img.naturalWidth)return false;
      ctx.save();ctx.globalAlpha*=options.alpha==null?1:options.alpha;
      ctx.translate(x,y);if(options.rotation)ctx.rotate(options.rotation);
      if(options.flipX)ctx.scale(-1,1);
      if(options.glow){ctx.shadowBlur=options.glow;ctx.shadowColor=options.glowColor||'#b985ff'}
      ctx.drawImage(img,-w/2,-h/2,w,h);ctx.restore();return true;
    }
  }

  class ParticleSystem {
    constructor(options={}) {
      this.baseMax=options.maxParticles||240;this.max=this.baseMax;this.particles=[];this.rings=[];
      let reduced=false,smallDevice=false;
      try{reduced=!!(global.matchMedia&&global.matchMedia('(prefers-reduced-motion: reduce)').matches);smallDevice=!!(global.matchMedia&&global.matchMedia('(max-width: 700px)').matches)||Number(global.navigator?.deviceMemory||8)<=4||Number(global.navigator?.hardwareConcurrency||8)<=4}catch(_){}
      let saved='high';try{saved=global.PlayverseAutomation?.quality||'high'}catch(_){}
      this.quality=options.quality||((reduced||smallDevice)?'low':saved);
      if(this.quality==='low')this.max=Math.min(this.baseMax,110);this.gravity=options.gravity==null?0:options.gravity;
    }
    setQuality(level){this.quality=level==='low'?'low':'high';this.max=this.quality==='low'?Math.min(this.baseMax,180):this.baseMax;if(this.particles.length>this.max)this.particles.splice(0,this.particles.length-this.max)}
    burst(x,y,color='#d7a2ff',count=14,options={}) {
      const scale=this.quality==='low'?.55:1,n=Math.max(1,Math.round(count*scale));
      for(let i=0;i<n;i++){
        if(this.particles.length>=this.max)this.particles.shift();
        const a=Math.random()*Math.PI*2,s=(options.speedMin||45)+Math.random()*(options.speedMax||220);
        const life=(options.lifeMin||.22)+Math.random()*(options.lifeMax||.52);
        this.particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life,max:life,size:(options.sizeMin||1.5)+Math.random()*(options.sizeMax||4.5),color,drag:options.drag||.985,gravity:options.gravity==null?this.gravity:options.gravity,shape:options.shape||'spark',rotation:Math.random()*6.28,spin:(Math.random()-.5)*9});
      }
      if(options.ring!==false)this.shockwave(x,y,color,options.radius||42,options.ringLife||.32);
    }
    shockwave(x,y,color='#fff',radius=48,life=.3){this.rings.push({x,y,color,radius,life,max:life})}
    trail(x,y,color='#d7a2ff',count=2){this.burst(x,y,color,count,{speedMin:8,speedMax:42,lifeMin:.1,lifeMax:.22,sizeMin:1,sizeMax:2,gravity:-4,ring:false})}
    update(dt){
      for(const p of this.particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=Math.pow(p.drag,dt*60);p.vy=p.vy*Math.pow(p.drag,dt*60)+p.gravity*dt;p.life-=dt;p.rotation+=p.spin*dt}
      this.particles=this.particles.filter(p=>p.life>0);
      for(const r of this.rings)r.life-=dt;
      this.rings=this.rings.filter(r=>r.life>0);
    }
    draw(ctx){
      ctx.save();ctx.globalCompositeOperation='lighter';
      for(const r of this.rings){const t=1-r.life/r.max;ctx.globalAlpha=(1-t)*.65;ctx.strokeStyle=r.color;ctx.lineWidth=Math.max(1,3*(1-t));ctx.shadowBlur=12;ctx.shadowColor=r.color;ctx.beginPath();ctx.arc(r.x,r.y,Math.max(2,r.radius*t),0,Math.PI*2);ctx.stroke()}
      for(const p of this.particles){const a=clamp(p.life/p.max,0,1);ctx.globalAlpha=a;ctx.fillStyle=p.color;ctx.strokeStyle=p.color;ctx.shadowBlur=7;ctx.shadowColor=p.color;
        if(p.shape==='dust'){ctx.beginPath();ctx.ellipse(p.x,p.y,p.size*1.8,p.size,0,0,Math.PI*2);ctx.fill()}
        else {ctx.lineWidth=Math.max(.7,p.size*.7);ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x-p.vx*.025,p.y-p.vy*.025);ctx.stroke();ctx.beginPath();ctx.arc(p.x,p.y,Math.max(.8,p.size*.48),0,Math.PI*2);ctx.fill()}
      }
      ctx.restore();
    }
    clear(){this.particles.length=0;this.rings.length=0}
  }

  class ScreenFX {
    constructor(){this.shakeTime=0;this.shakeDuration=0;this.shakePower=0;this.flashTime=0;this.flashColor='#fff'}
    shake(power=5,duration=.18){this.shakePower=Math.max(this.shakePower,power);this.shakeDuration=Math.max(this.shakeDuration,duration);this.shakeTime=this.shakeDuration}
    flash(color='#fff',duration=.12){this.flashColor=color;this.flashTime=Math.max(this.flashTime,duration)}
    update(dt){this.shakeTime=Math.max(0,this.shakeTime-dt);this.flashTime=Math.max(0,this.flashTime-dt);if(!this.shakeTime){this.shakePower=0;this.shakeDuration=0}}
    apply(ctx){if(this.shakeTime){const t=this.shakeTime/Math.max(.001,this.shakeDuration),p=this.shakePower*t;ctx.translate((Math.random()-.5)*p*2,(Math.random()-.5)*p*2)}}
    drawFlash(ctx,w,h){if(!this.flashTime)return;ctx.save();ctx.globalAlpha=clamp(this.flashTime/.12,0,1)*.24;ctx.fillStyle=this.flashColor;ctx.fillRect(0,0,w,h);ctx.restore()}
  }

  class TweenGroup {
    constructor(){this.items=[]}
    to(target,props,duration=.25,easing='outCubic',onComplete=null){
      const from={};Object.keys(props).forEach(k=>from[k]=Number(target[k])||0);
      this.items.push({target,from,to:{...props},duration:Math.max(.001,duration),time:0,ease:ease[easing]||ease.outCubic,onComplete});return target;
    }
    update(dt){
      for(const t of this.items){t.time+=dt;const p=clamp(t.time/t.duration,0,1),e=t.ease(p);for(const k of Object.keys(t.to))t.target[k]=lerp(t.from[k],t.to[k],e);if(p>=1){t.done=true;if(t.onComplete)t.onComplete()}}
      this.items=this.items.filter(t=>!t.done);
    }
    clear(){this.items.length=0}
  }

  class AdaptiveQuality {
    constructor(options={}){let mobile=false;try{mobile=!!(global.matchMedia&&global.matchMedia('(max-width: 700px)').matches)||Number(global.navigator?.deviceMemory||8)<=4||Number(global.navigator?.hardwareConcurrency||8)<=4}catch(_){};this.quality=options.initial||(mobile?'low':'high');try{if(global.PlayverseAutomation&&!mobile)this.quality=global.PlayverseAutomation.quality}catch(_){};this.onChange=options.onChange||(()=>{});this.sampleTime=0;this.samples=0;this.lowTime=0;this.highTime=0;this.lastFps=60}
    update(dt){if(!dt||dt<=0)return;this.sampleTime+=dt;this.samples++;if(this.sampleTime>=1){this.lastFps=this.samples/this.sampleTime;const period=this.sampleTime;this.sampleTime=0;this.samples=0;if(this.lastFps<43){this.lowTime+=period;this.highTime=0}else if(this.lastFps>53){this.highTime+=period;this.lowTime=0}else{this.lowTime=Math.max(0,this.lowTime-period*.5);this.highTime=0}if(this.quality!=='low'&&this.lowTime>=2.2)this.set('low');else if(this.quality!=='high'&&this.highTime>=6)this.set('high')}}
    set(level){const next=level==='low'?'low':'high';if(next===this.quality)return;this.quality=next;this.lowTime=0;this.highTime=0;try{if(global.PlayverseAutomation)global.PlayverseAutomation.quality=next}catch(_){};this.onChange(next)}
  }

  class Camera2D {
    constructor(){this.x=0;this.y=0;this.zoom=1;this.target=null;this.smoothing=9;this.shakeTime=0;this.shakeDuration=0;this.shakePower=0}
    follow(target,smoothing=9){this.target=target;this.smoothing=smoothing}
    kick(power=5,duration=.18){this.shakePower=Math.max(power,this.shakePower);this.shakeDuration=Math.max(duration,this.shakeDuration);this.shakeTime=this.shakeDuration}
    update(dt){if(this.target){const a=1-Math.exp(-this.smoothing*dt);this.x=lerp(this.x,this.target.x,a);this.y=lerp(this.y,this.target.y,a)}this.shakeTime=Math.max(0,this.shakeTime-dt)}
    apply(ctx,viewW,viewH){const decay=this.shakeDuration?this.shakeTime/this.shakeDuration:0;const j=this.shakePower*decay;ctx.translate(viewW/2+(Math.random()-.5)*j*2,viewH/2+(Math.random()-.5)*j*2);ctx.scale(this.zoom,this.zoom);ctx.translate(-this.x,-this.y)}
  }

  class FrameGate {
    constructor(fps){let mobile=false;try{mobile=!!(global.matchMedia&&global.matchMedia('(max-width: 700px)').matches)||Number(global.navigator?.deviceMemory||8)<=4||Number(global.navigator?.hardwareConcurrency||8)<=4}catch(_){};this.fps=fps||(mobile?30:45);this.interval=1000/this.fps;this.last=0;this.started=false}
    shouldRun(timestamp){if(!this.started){this.last=timestamp;this.started=true;return true}const elapsed=timestamp-this.last;if(elapsed+0.5<this.interval)return false;this.last=timestamp-(elapsed%this.interval);return true}
    reset(){this.last=0;this.started=false}
  }

  class InputRouter {
    constructor(target=window){this.keys=new Set();this.pointer={x:0,y:0,down:false,active:false};this.target=target;this._down=e=>this.keys.add(String(e.key).toLowerCase());this._up=e=>this.keys.delete(String(e.key).toLowerCase());target.addEventListener('keydown',this._down);target.addEventListener('keyup',this._up)}
    held(...keys){return keys.some(k=>this.keys.has(String(k).toLowerCase()))}
    attachPointer(el,mapper){
      const map=e=>{const r=el.getBoundingClientRect();const p=mapper?mapper(e,r):{x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height};this.pointer.x=p.x;this.pointer.y=p.y};
      el.addEventListener('pointerdown',e=>{this.pointer.down=true;this.pointer.active=true;map(e);el.setPointerCapture&&el.setPointerCapture(e.pointerId)});
      el.addEventListener('pointermove',e=>{if(this.pointer.down)map(e)});
      const up=()=>{this.pointer.down=false};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
      return this;
    }
    destroy(){this.target.removeEventListener('keydown',this._down);this.target.removeEventListener('keyup',this._up)}
  }

  class GameLoop {
    constructor({update,render,fixedStep=1/60,maxSteps=5}={}){this.update=update||(()=>{});this.render=render||(()=>{});this.fixedStep=fixedStep;this.maxSteps=maxSteps;this.acc=0;this.last=0;this.raf=0;this.running=false;this._tick=this._tick.bind(this)}
    start(){if(this.running)return;this.running=true;this.last=0;this.raf=requestAnimationFrame(this._tick)}
    stop(){this.running=false;cancelAnimationFrame(this.raf);this.acc=0}
    _tick(t){if(!this.running)return;const dt=this.last?clamp((t-this.last)/1000,0,.1):0;this.last=t;this.acc+=dt;let steps=0;while(this.acc>=this.fixedStep&&steps<this.maxSteps){this.update(this.fixedStep);this.acc-=this.fixedStep;steps++}if(steps===this.maxSteps)this.acc=0;this.render(this.acc/this.fixedStep);this.raf=requestAnimationFrame(this._tick)}
  }

  global.PlayverseEngine={version:'10.1.0',clamp,lerp,ease,FrameClock,FrameGate,SpriteAnimator,ParticleSystem,ScreenFX,TweenGroup,Camera2D,AdaptiveQuality,InputRouter,GameLoop};
})(window);
