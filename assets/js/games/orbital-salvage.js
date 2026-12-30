(() => {
  'use strict';
  const c=document.getElementById('c'),ctx=c.getContext('2d'),$=id=>document.getElementById(id),fx=window.PlayverseGameFeel,W=c.width,H=c.height;
  const keys=Object.create(null);let running=false,raf=0,last=0,now=0,state;
  const rand=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  function reset(){state={ship:{x:W/2,y:H/2,vx:0,vy:0,a:-Math.PI/2,inv:0},pods:[],rocks:[],shots:[],score:0,hull:3,spawn:0,rockSpawn:0,combo:0,beam:false,won:false,lost:false,elapsed:0,thruster:0,shield:0};for(let i=0;i<9;i++)spawnPod();for(let i=0;i<5;i++)spawnRock();draw(0);if(fx){fx.updateBest(0);fx.setCombo(0);fx.setQuest('Recover salvage pods',0,12);}}
  function spawnPod(){state.pods.push({x:rand(35,W-35),y:rand(42,H-42),vx:rand(-28,28),vy:rand(-28,28),rot:rand(0,6.28),spin:rand(-1.3,1.3),r:10+rand(0,3),phase:rand(0,6)});}
  function spawnRock(){state.rocks.push({x:rand(24,W-24),y:rand(24,H-24),vx:rand(-42,42),vy:rand(-42,42),r:rand(18,30),rot:rand(0,6.28),spin:rand(-.9,.9),seed:Math.random()*100});}
  function normAngle(a){while(a>Math.PI)a-=Math.PI*2;while(a< -Math.PI)a+=Math.PI*2;return a;}
  function useTractor(){state.beam=!state.beam;if(fx)fx.tone(state.beam?'cast':'tap');}
  function damage(){if(state.ship.inv>0||state.shield>0)return;state.hull--;state.ship.inv=1.7;state.ship.vx*=-.45;state.ship.vy*=-.45;if(fx){fx.shake(7,.22);fx.setMood('hurt');fx.tone('hit');fx.notify('HULL DAMAGE · '+state.hull+' LEFT');}if(state.hull<=0)state.lost=true;}
  function update(dt){state.elapsed+=dt;const p=state.ship;state.thruster*=Math.pow(.06,dt);
    if(keys.arrowleft||keys.a)p.a-=3.2*dt;if(keys.arrowright||keys.d)p.a+=3.2*dt;
    if(keys.arrowup||keys.w||keys.thrust){p.vx+=Math.cos(p.a)*250*dt;p.vy+=Math.sin(p.a)*250*dt;state.thruster=1;}
    if(keys.arrowdown||keys.s){p.vx*=Math.pow(.15,dt);p.vy*=Math.pow(.15,dt);}
    if(keys[' ']||keys.e||keys.tractor||keys.pointerBeam){state.beam=true;}else state.beam=false;
    p.vx*=Math.pow(.985,dt*60);p.vy*=Math.pow(.985,dt*60);const speed=Math.hypot(p.vx,p.vy);if(speed>255){p.vx*=255/speed;p.vy*=255/speed;}
    p.x=(p.x+p.vx*dt+W)%W;p.y=(p.y+p.vy*dt+H)%H;p.inv=Math.max(0,p.inv-dt);state.shield=Math.max(0,state.shield-dt);
    state.spawn-=dt;if(state.spawn<=0&&state.pods.length<14){spawnPod();state.spawn=1.25;}
    state.rockSpawn-=dt;if(state.rockSpawn<=0&&state.rocks.length<9){spawnRock();state.rockSpawn=3.2;}
    let nearest=null,nearDist=9999;if(state.beam){for(const pod of state.pods){const dx=normAngle(0);const d=Math.hypot(pod.x-p.x,pod.y-p.y);const angle=Math.atan2(pod.y-p.y,pod.x-p.x);const diff=Math.abs(normAngle(angle-p.a));if(d<185&&diff<1.15&&d<nearDist){nearDist=d;nearest=pod;}}}
    if(nearest){const dx=p.x-nearest.x,dy=p.y-nearest.y,d=Math.hypot(dx,dy)||1;nearest.vx+=dx/d*245*dt;nearest.vy+=dy/d*245*dt;nearest.vx*=Math.pow(.86,dt*60);nearest.vy*=Math.pow(.86,dt*60);if(fx&&Math.random()<dt*13){fx.burst(nearest.x,nearest.y,'#75e7ff',1);}}
    for(const pod of state.pods){pod.x=(pod.x+pod.vx*dt+W)%W;pod.y=(pod.y+pod.vy*dt+H)%H;pod.vx*=Math.pow(.995,dt*60);pod.vy*=Math.pow(.995,dt*60);pod.rot+=pod.spin*dt;if(Math.hypot(pod.x-p.x,pod.y-p.y)<22){state.pods.splice(state.pods.indexOf(pod),1);state.score+=100;state.combo++;state.shield=Math.max(state.shield,.45);if(fx){fx.updateBest(state.score);fx.setCombo(state.combo);fx.setQuest('Recover salvage pods',Math.floor(state.score/100),12);fx.burst(pod.x,pod.y,'#7cf4dc',20);fx.floatText(pod.x,pod.y-12,'+100 SALVAGE','#9bffe5');fx.tone('collect');if(state.combo>=3)fx.unlock('orbital-chain-'+state.combo,'Salvage streak '+state.combo);}if(state.score>=1200){state.won=true;}break;}}
    for(const r of state.rocks){r.x=(r.x+r.vx*dt+W)%W;r.y=(r.y+r.vy*dt+H)%H;r.rot+=r.spin*dt;if(Math.hypot(r.x-p.x,r.y-p.y)<r.r+12)damage();}
    if(state.beam&&nearest&&Math.random()<dt*5)state.combo=Math.max(0,state.combo);
  }
  function draw(t){ctx.clearRect(0,0,W,H);const g=ctx.createRadialGradient(500,80,12,500,80,600);g.addColorStop(0,'#1e3154');g.addColorStop(1,'#080d1c');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    for(let i=0;i<100;i++){const x=(i*137.5)%W,y=(i*83.3)%H;ctx.globalAlpha=.25+.25*Math.sin(t*.001+i);ctx.fillStyle='#d3e7ff';ctx.fillRect(x,y,1.4,1.4);}ctx.globalAlpha=1;
    // distant planet
    ctx.fillStyle='#28385e';ctx.beginPath();ctx.arc(585,325,85,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#6385bd66';ctx.lineWidth=12;ctx.beginPath();ctx.ellipse(585,325,123,30,-.35,0,Math.PI*2);ctx.stroke();
    for(const pod of state.pods){ctx.save();ctx.translate(pod.x,pod.y);ctx.rotate(pod.rot);ctx.shadowColor='#7df4e2';ctx.shadowBlur=14;ctx.fillStyle='#75f2dc';ctx.fillRect(-9,-9,18,18);ctx.shadowBlur=0;ctx.strokeStyle='#defdf8';ctx.lineWidth=2;ctx.strokeRect(-6,-6,12,12);ctx.fillStyle='#2d7d88';ctx.fillRect(-2,-2,4,4);ctx.restore();}
    for(const r of state.rocks){ctx.save();ctx.translate(r.x,r.y);ctx.rotate(r.rot);ctx.fillStyle='#8a7890';ctx.strokeStyle='#c1a6bd';ctx.lineWidth=2;ctx.beginPath();for(let i=0;i<9;i++){const a=i*Math.PI*2/9,rr=r.r*(.78+.18*Math.sin(i*12+r.seed));const x=Math.cos(a)*rr,y=Math.sin(a)*rr;i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();}
    const p=state.ship;
    if(state.beam){ctx.save();ctx.strokeStyle='#70efff';ctx.lineWidth=2+Math.sin(t*.02);ctx.globalAlpha=.56;ctx.shadowColor='#70efff';ctx.shadowBlur=14;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x+Math.cos(p.a)*195,p.y+Math.sin(p.a)*195);ctx.stroke();ctx.restore();}
    ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.a);if(state.ship.inv>0&&Math.floor(t/90)%2===0)ctx.globalAlpha=.4;if(state.thruster>.08){ctx.fillStyle='#ffb45f';ctx.shadowColor='#ff835d';ctx.shadowBlur=17;ctx.beginPath();ctx.moveTo(-9,-5);ctx.lineTo(-21-rand(0,5),0);ctx.lineTo(-9,5);ctx.fill();}ctx.shadowColor='#70dfff';ctx.shadowBlur=15;ctx.fillStyle='#72e9f2';ctx.beginPath();ctx.moveTo(20,0);ctx.lineTo(-12,-12);ctx.lineTo(-7,0);ctx.lineTo(-12,12);ctx.closePath();ctx.fill();ctx.shadowBlur=0;ctx.fillStyle='#1a3860';ctx.beginPath();ctx.ellipse(0,0,7,6,0,0,Math.PI*2);ctx.fill();ctx.restore();
    ctx.fillStyle='#fff';ctx.font='900 16px system-ui';ctx.fillText('SALVAGE '+state.score+'/1200',18,24);ctx.fillText('HULL '+ '◆'.repeat(state.hull),220,24);ctx.fillStyle=state.beam?'#7df5e8':'#b3a7c9';ctx.fillText(state.beam?'TRACTOR ACTIVE':'TRACTOR STANDBY',500,24);
    if(state.won||state.lost){ctx.fillStyle='#050816d9';ctx.fillRect(0,0,W,H);ctx.textAlign='center';ctx.fillStyle=state.won?'#8bf6e0':'#ff759f';ctx.font='900 34px system-ui';ctx.fillText(state.won?'SALVAGE CONTRACT COMPLETE':'SHIP LOST',W/2,H/2-10);ctx.fillStyle='#fff';ctx.font='15px system-ui';ctx.fillText('Recovered value: '+state.score+' credits',W/2,H/2+24);ctx.textAlign='left';}
  }
  function loop(t){if(!running)return;const dt=Math.min(.04,(t-last)/1000||.016);last=t;now=t;update(dt);draw(t);if(state.won||state.lost){running=false;return;}raf=requestAnimationFrame(loop);}
  function start(){if(running||state.won||state.lost)return;running=true;last=performance.now();raf=requestAnimationFrame(loop);if(fx)fx.setMood('happy','FLIGHT READY');}
  $('start').onclick=start;$('pause').onclick=()=>{running=false;cancelAnimationFrame(raf);$('msg').textContent='Paused';};$('restart').onclick=()=>{running=false;cancelAnimationFrame(raf);reset();$('msg').textContent='Ready';};
  const controls=$('.controls');function hold(label,key){const b=document.createElement('button');b.type='button';b.textContent=label;b.addEventListener('pointerdown',e=>{e.preventDefault();keys[key]=true;b.setPointerCapture?.(e.pointerId)});['pointerup','pointercancel','lostpointercapture'].forEach(ev=>b.addEventListener(ev,()=>keys[key]=false));controls.appendChild(b);}
  hold('↗ THRUST','thrust');hold('◉ TRACTOR','tractor');
  window.addEventListener('keydown',e=>{const k=e.key.toLowerCase();keys[k]=true;if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k))e.preventDefault();});window.addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
  c.addEventListener('pointerdown',e=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*W,y=(e.clientY-r.top)/r.height*H;state.ship.a=Math.atan2(y-state.ship.y,x-state.ship.x);keys.pointerBeam=true;setTimeout(()=>keys.pointerBeam=false,700);});
  reset();$('msg').textContent='WASD / arrows to steer and thrust · Hold SPACE / TRACTOR to pull cargo · Recover 12 pods.';parent.postMessage({type:'playverse-classic-ready',gameId:'orbital-salvage'},'*');
})();
