(() => {
  'use strict';
  const canvas = document.getElementById('c'), ctx = canvas.getContext('2d');
  const $ = id => document.getElementById(id);
  const W = canvas.width, H = canvas.height, COLS = 12, ROWS = 7, CELL = 56, OX = 24, OY = 24;
  const fx = window.PlayverseGameFeel;
  const walls = new Set(['2,0','2,1','2,2','2,4','2,5','4,1','4,2','4,3','4,5','5,5','6,1','6,2','6,3','6,4','8,0','8,1','8,3','8,4','8,5','9,5','10,2','10,3']);
  const shardsAt = [[3,0],[7,6],[10,1]];
  const patrols = [ { route:[[5,0],[5,1],[5,2],[5,3],[5,4],[5,3],[5,2],[5,1]], index:0, t:0 }, { route:[[9,0],[10,0],[11,0],[11,1],[11,2],[10,2],[9,2],[9,1]], index:0, t:.3 } ];
  const keys = Object.create(null); let running = false, raf = 0, last = 0, tick = 0;
  let state;
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  function reset() {
    state = { p:{x:1,y:1,px:1,py:1,move:0,step:0}, guards:patrols.map(g=>({route:g.route.map(p=>p.slice()),index:0,x:g.route[0][0],y:g.route[0][1],t:g.t,alert:0})), shards:shardsAt.map(p=>({x:p[0],y:p[1],taken:false,phase:Math.random()*6})), alert:0, hp:3, score:0, decoy:0, decoyPoint:null, invuln:0, won:false, lost:false, elapsed:0 };
    patrols.forEach(g=>g.index=0); draw(0); if(fx){fx.updateBest(0);fx.setCombo(0);fx.setQuest('Collect data shards',0,3);fx.setMood('idle');}
  }
  function cellCenter(x,y){return {x:OX+x*CELL+CELL/2,y:OY+y*CELL+CELL/2};}
  function blocked(x,y){return x<0||y<0||x>=COLS||y>=ROWS||walls.has(x+','+y);}
  function move(dx,dy){if(!running||state.won||state.lost)return;const p=state.p,nx=p.x+dx,ny=p.y+dy;if(Math.abs(dx)+Math.abs(dy)!==1||blocked(nx,ny))return;
    p.px=p.x;p.py=p.y;p.x=nx;p.y=ny;p.move=.14;p.step++; if(fx){const c=cellCenter(nx,ny);fx.burst(c.x,c.y,'#9b8cff',4);fx.tone('tap');}
    const shard=state.shards.find(s=>!s.taken&&s.x===nx&&s.y===ny);if(shard){shard.taken=true;state.score+=100;if(fx){fx.updateBest(state.score);fx.floatText(cellCenter(nx,ny).x,cellCenter(nx,ny).y-10,'DATA +100','#70f4e5');fx.tone('collect');fx.setQuest('Collect data shards',state.shards.filter(s=>s.taken).length,3);fx.unlock('shadow-shard-'+state.shards.filter(s=>s.taken).length,'Data shard secured');}}
    if(nx===11&&ny===6){if(state.shards.every(s=>s.taken)){state.won=true;state.score+=250;if(fx){fx.updateBest(state.score);fx.completeQuest();fx.unlock('shadow-escape','Ghost in the machine');fx.tone('win');fx.notify('SYSTEM BREACHED · ESCAPE COMPLETE','success');}}else if(fx)fx.notify('EXIT LOCKED · FIND ALL 3 SHARDS');}
    checkGuardContact();
  }
  function checkGuardContact(){const p=state.p;if(state.invuln>0)return;for(const g of state.guards){if(g.x===p.x&&g.y===p.y){state.hp--;state.alert=1;state.invuln=1.4;if(fx){fx.shake(6,.2);fx.setMood('hurt');fx.tone('hit');fx.notify('DETECTED · RELOCATING');}p.x=1;p.y=1;if(state.hp<=0)state.lost=true;break;}}}
  function useDecoy(){if(!running||state.decoy>0||state.won||state.lost)return;state.decoy=6;state.decoyPoint={x:state.p.x,y:state.p.y};if(fx){const p=cellCenter(state.p.x,state.p.y);fx.burst(p.x,p.y,'#e28cff',20);fx.notify('DECOY PULSE · DRONES DISTRACTED');fx.tone('cast');}}
  function canSee(g){const p=state.p;const dx=p.x-g.x,dy=p.y-g.y;if(Math.abs(dx)+Math.abs(dy)<=1)return true;if(Math.abs(dx)<=3&&dy===0){const s=Math.sign(dx);for(let x=g.x+s;x!==p.x;x+=s)if(blocked(x,g.y))return false;return true;}if(Math.abs(dy)<=3&&dx===0){const s=Math.sign(dy);for(let y=g.y+s;y!==p.y;y+=s)if(blocked(g.x,y))return false;return true;}return false;}
  function update(dt){tick+=dt;state.elapsed+=dt;state.p.move=Math.max(0,state.p.move-dt);state.invuln=Math.max(0,state.invuln-dt);state.decoy=Math.max(0,state.decoy-dt);if(state.decoy<=0)state.decoyPoint=null;
    if(keys.arrowleft||keys.a){move(-1,0);keys.arrowleft=keys.a=false;}else if(keys.arrowright||keys.d){move(1,0);keys.arrowright=keys.d=false;}else if(keys.arrowup||keys.w){move(0,-1);keys.arrowup=keys.w=false;}else if(keys.arrowdown||keys.s){move(0,1);keys.arrowdown=keys.s=false;}
    let detected=false;
    for(const g of state.guards){g.t-=dt;if(g.t<=0){g.t=.58+Math.random()*.16;let target=state.decoyPoint||state.p;let next=g.route[(g.index+1)%g.route.length];if(state.decoyPoint){const nearer=g.route.map((q,i)=>({q,i,d:Math.abs(q[0]-target.x)+Math.abs(q[1]-target.y)})).sort((a,b)=>a.d-b.d)[0];g.index=nearer.i;next=g.route[g.index];}else{g.index=(g.index+1)%g.route.length;}if(!blocked(next[0],next[1])){g.x=next[0];g.y=next[1];}}
      const sees=canSee(g);g.alert=Math.max(0,Math.min(1,g.alert+(sees?dt*1.6:-dt*.7)));if(sees&&!state.decoyPoint)detected=true;if(g.x===state.p.x&&g.y===state.p.y)checkGuardContact();}
    state.alert=clamp(state.alert+(detected?dt*.62:-dt*.32),0,1);if(state.alert>=1&&state.invuln<=0){state.hp--;state.alert=.25;state.invuln=1.7;if(fx){fx.shake(5,.18);fx.setMood('hurt');fx.notify('ALARM PULSE · MOVE TO COVER');}state.p.x=1;state.p.y=1;if(state.hp<=0)state.lost=true;}
  }
  function draw(now){ctx.clearRect(0,0,W,H);const bg=ctx.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#10172a');bg.addColorStop(1,'#090b18');ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
    for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++){const px=OX+x*CELL,py=OY+y*CELL;ctx.fillStyle=(x+y)%2?'#19243a':'#1d2941';ctx.fillRect(px+2,py+2,CELL-4,CELL-4);ctx.strokeStyle='#34456366';ctx.strokeRect(px+2,py+2,CELL-4,CELL-4);if(walls.has(x+','+y)){ctx.fillStyle='#303b58';ctx.fillRect(px+1,py+1,CELL-2,CELL-2);ctx.fillStyle='#566887';ctx.fillRect(px+7,py+7,CELL-14,5);ctx.fillStyle='#12182b';ctx.fillRect(px+7,py+16,CELL-14,CELL-23);}}
    // exit portal
    const ex=cellCenter(11,6);ctx.save();ctx.translate(ex.x,ex.y);ctx.rotate(Math.sin(now*.001)*.08);ctx.strokeStyle=state.shards.every(s=>s.taken)?'#73f4da':'#f15b89';ctx.lineWidth=4;ctx.shadowColor=ctx.strokeStyle;ctx.shadowBlur=18;ctx.beginPath();ctx.ellipse(0,0,17,23,0,0,Math.PI*2);ctx.stroke();ctx.fillStyle='#baf9ff33';ctx.beginPath();ctx.ellipse(0,0,10,16,0,0,Math.PI*2);ctx.fill();ctx.restore();
    for(const s of state.shards){if(s.taken)continue;const p=cellCenter(s.x,s.y),pulse=1+Math.sin(now*.006+s.phase)*.16;ctx.save();ctx.translate(p.x,p.y);ctx.rotate(now*.0012+s.phase);ctx.scale(pulse,pulse);ctx.shadowBlur=19;ctx.shadowColor='#5cffe9';ctx.fillStyle='#66f4df';ctx.beginPath();ctx.moveTo(0,-14);ctx.lineTo(11,0);ctx.lineTo(0,14);ctx.lineTo(-11,0);ctx.closePath();ctx.fill();ctx.fillStyle='#fff';ctx.fillRect(-2,-7,4,14);ctx.restore();}
    if(state.decoyPoint){const p=cellCenter(state.decoyPoint.x,state.decoyPoint.y);ctx.strokeStyle='#e18cff';ctx.globalAlpha=.7;ctx.lineWidth=2;ctx.beginPath();ctx.arc(p.x,p.y,18+Math.sin(now*.02)*8,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=1;}
    for(const g of state.guards){const p=cellCenter(g.x,g.y),pulse=1+Math.sin(now*.008)*.08;ctx.save();ctx.translate(p.x,p.y);ctx.scale(pulse,pulse);ctx.shadowColor=g.alert>.4?'#ff557c':'#f05d92';ctx.shadowBlur=14;ctx.fillStyle='#ff557c';ctx.beginPath();ctx.moveTo(0,-17);ctx.lineTo(16,0);ctx.lineTo(0,17);ctx.lineTo(-16,0);ctx.closePath();ctx.fill();ctx.shadowBlur=0;ctx.fillStyle='#250b22';ctx.fillRect(-8,-3,16,6);ctx.fillStyle='#fff';ctx.fillRect(-5,-2,4,3);ctx.fillRect(2,-2,4,3);ctx.restore();}
    const p=cellCenter(state.p.x,state.p.y),blink=Math.sin(now*.012)>0.96;ctx.save();ctx.translate(p.x,p.y+Math.sin(now*.007)*2);ctx.globalAlpha=state.invuln>0&&Math.floor(now/100)%2===0?.45:1;ctx.shadowColor='#a58cff';ctx.shadowBlur=18;ctx.fillStyle='#a88cff';ctx.beginPath();ctx.arc(0,0,15,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle='#261b4e';ctx.beginPath();ctx.ellipse(0,3,10,8,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#fff';ctx.fillRect(-6,-3,4,4);ctx.fillRect(3,-3,4,4);if(blink){ctx.fillStyle='#261b4e';ctx.fillRect(-7,-3,5,2);ctx.fillRect(2,-3,5,2);}ctx.restore();
    ctx.fillStyle='#fff';ctx.font='900 15px system-ui';ctx.fillText('SHARDS '+state.shards.filter(s=>s.taken).length+'/3',18,20);ctx.fillText('INTEGRITY '+state.hp+'/3',184,20);ctx.fillText('SCORE '+state.score,340,20);ctx.fillStyle='#321b30';ctx.fillRect(510,10,170,12);ctx.fillStyle=state.alert>.68?'#ff527d':'#dba6ff';ctx.fillRect(510,10,170*state.alert,12);ctx.fillStyle='#d4c7e9';ctx.font='9px system-ui';ctx.fillText('SECURITY ALERT',510,34);
    if(state.won||state.lost){ctx.fillStyle='#070817dd';ctx.fillRect(0,0,W,H);ctx.textAlign='center';ctx.fillStyle=state.won?'#8cf5df':'#ff7b9c';ctx.font='900 34px system-ui';ctx.fillText(state.won?'GHOST PROTOCOL COMPLETE':'SIGNAL LOST',W/2,H/2-10);ctx.fillStyle='#fff';ctx.font='15px system-ui';ctx.fillText(state.won?'You escaped with '+state.score+' data points.':'The security grid captured your signal.',W/2,H/2+24);ctx.textAlign='left';}
  }
  function loop(now){if(!running)return;const dt=Math.min(.04,(now-last)/1000||.016);last=now;update(dt);draw(now);if(state.won||state.lost){running=false;return;}raf=requestAnimationFrame(loop);}
  function start(){if(running||state.won||state.lost)return;running=true;last=performance.now();raf=requestAnimationFrame(loop);if(fx){fx.setMood('happy','INFILTRATING');fx.setQuest('Collect data shards',state.shards.filter(s=>s.taken).length,3);}}
  $('start').onclick=start;$('pause').onclick=()=>{running=false;cancelAnimationFrame(raf);$('msg').textContent='Paused';};$('restart').onclick=()=>{running=false;cancelAnimationFrame(raf);reset();$('msg').textContent='Ready';};
  const decoy=document.createElement('button');decoy.textContent='◎ DECOY · SPACE';decoy.type='button';decoy.addEventListener('click',useDecoy);$('.controls').appendChild(decoy);
  window.addEventListener('keydown',e=>{const key=e.key.toLowerCase();if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(key))e.preventDefault();keys[key]=true;if(key===' '){useDecoy();}});window.addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
  canvas.addEventListener('pointerdown',e=>{if(!running)return;const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*W,y=(e.clientY-r.top)/r.height*H,cx=Math.floor((x-OX)/CELL),cy=Math.floor((y-OY)/CELL);const dx=cx-state.p.x,dy=cy-state.p.y;if(Math.abs(dx)+Math.abs(dy)===1)move(dx,dy);else if(Math.abs(dx)>Math.abs(dy))move(Math.sign(dx),0);else move(0,Math.sign(dy));});
  reset();$('msg').textContent='WASD / arrows: move · SPACE: decoy pulse · collect all shards, then reach the exit.';parent.postMessage({type:'playverse-classic-ready',gameId:'shadow-circuit'},'*');
})();
