(() => {
  'use strict';
  const c=document.getElementById('c'),ctx=c.getContext('2d'),$=id=>document.getElementById(id),fx=window.PlayverseGameFeel,W=c.width,H=c.height;
  const colors=['#000','#57d8e7','#8a9dff','#bf83f5','#ef83bb','#ffc26e','#fff08d','#ffffff'];
  const symbols=['','◆','●','▲','✦','✚','⬟','★'];let running=false,raf=0,last=0,state;
  function newGem(){return Math.random()<.8?1+Math.floor(Math.random()*2):3;}
  function reset(){const b=Array(16).fill(0);[1,4,5,7,10,14].forEach(i=>b[i]=newGem());state={b,selected:-1,score:0,moves:0,combo:0,over:false,won:false,flash:Array(16).fill(0),pop:Array(16).fill(0),time:0};draw(0);fx?.updateBest(0);fx?.setCombo(0);fx?.setQuest('Forge a tier-5 gem',0,1);}
  function neighbours(i){const r=Math.floor(i/4),col=i%4,out=[];if(r>0)out.push(i-4);if(r<3)out.push(i+4);if(col>0)out.push(i-1);if(col<3)out.push(i+1);return out;}
  function spawn(){const empty=state.b.map((v,i)=>v===0?i:-1).filter(i=>i>=0);if(!empty.length)return false;const i=empty[Math.floor(Math.random()*empty.length)];state.b[i]=newGem();state.pop[i]=1;return true;}
  function checkEnd(){const hasSpace=state.b.some(v=>v===0);const hasPair=state.b.some((v,i)=>v>0&&neighbours(i).some(j=>state.b[j]===v));if(!hasSpace&&!hasPair)state.over=true;}
  function merge(a,b){const v=state.b[a];if(!v||state.b[b]!==v||!neighbours(a).includes(b))return false;state.b[b]=0;state.b[a]=Math.min(7,v+1);state.flash[a]=.35;state.pop[a]=1;state.combo++;state.moves++;state.score+=v*100*state.combo;if(fx){fx.updateBest(state.score);fx.setCombo(state.combo);fx.burst(110+(a%4)*125,80+Math.floor(a/4)*88,colors[v+1]||'#fff',18);fx.floatText(150+(a%4)*125,75+Math.floor(a/4)*88,'TIER '+(v+1)+' → '+(v+2),colors[v+1]);fx.tone('collect');}
    // Cascades merge neighbouring gems automatically, so a strong setup can chain.
    let chain=true;while(chain){chain=false;for(const n of neighbours(a)){if(state.b[n]===state.b[a]&&state.b[a]<7){state.b[n]=0;state.b[a]++;state.score+=state.b[a]*150*state.combo;state.flash[a]=.35;state.pop[a]=1;chain=true;if(fx){fx.burst(150+(a%4)*125,75+Math.floor(a/4)*88,colors[state.b[a]]||'#fff',12);fx.floatText(150+(a%4)*125,55+Math.floor(a/4)*88,'CHAIN!', '#fff1a8');}}}}
    if(state.b[a]===7){state.won=true;fx?.completeQuest();fx?.unlock('gemsmith-prism','Master Gemsmith');fx?.notify('PRISM GEM FORGED','success');fx?.tone('win');}
    spawn();checkEnd();return true;
  }
  function choose(i){if(!running||state.over||state.won)return;if(i<0||i>=16)return;if(state.b[i]===0){if(state.selected>=0){const from=state.selected;if(neighbours(from).includes(i)){state.b[i]=state.b[from];state.b[from]=0;state.moves++;state.selected=i;state.flash[i]=.2;fx?.tone('tap');}else state.selected=-1;}return;}
    if(state.selected<0){state.selected=i;state.combo=0;fx?.setCombo(0);fx?.tone('tap');return;}
    if(state.selected===i){state.selected=-1;return;}
    const from=state.selected;state.selected=-1;
    if(merge(from,i)){fx?.setQuest('Forge a tier-5 gem',state.b[0]===5||state.b[1]===5||state.b[2]===5||state.b[3]===5||state.b[4]===5||state.b[5]===5||state.b[6]===5||state.b[7]===5||state.b[8]===5||state.b[9]===5||state.b[10]===5||state.b[11]===5||state.b[12]===5||state.b[13]===5||state.b[14]===5||state.b[15]===5?1:0,1);}
    else{state.combo=0;if(fx){fx.tone('error');fx.notify('MATCH TWO ADJACENT GEMS OF THE SAME TIER');}}
  }
  function update(dt){state.time+=dt;for(let i=0;i<16;i++){state.flash[i]=Math.max(0,state.flash[i]-dt);state.pop[i]=Math.max(0,state.pop[i]-dt*3);}}
  function draw(t){ctx.clearRect(0,0,W,H);ctx.fillStyle='#101a2e';ctx.fillRect(0,0,W,H);const g=ctx.createRadialGradient(360,180,20,360,220,470);g.addColorStop(0,'#233e5a');g.addColorStop(1,'#0e1628');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    ctx.fillStyle='#d8e9ff';ctx.font='900 17px system-ui';ctx.fillText('SCORE '+state.score,18,26);ctx.fillText('MOVES '+state.moves,265,26);ctx.fillText('TIER 7 = PRISM',505,26);
    state.b.forEach((v,i)=>{const x=22+(i%4)*171,y=48+Math.floor(i/4)*91;ctx.fillStyle=state.selected===i?'#a58adb':'#1d2c45';ctx.beginPath();ctx.roundRect(x,y,158,79,13);ctx.fill();ctx.strokeStyle=state.selected===i?'#f6e3ff':'#506582';ctx.lineWidth=state.selected===i?3:1;ctx.stroke();if(v){const cx=x+79,cy=y+39,scale=1+Math.sin(t*.004+i)*.025+state.pop[i]*.18;ctx.save();ctx.translate(cx,cy);ctx.scale(scale,scale);ctx.shadowColor=colors[v];ctx.shadowBlur=13+state.flash[i]*30;ctx.fillStyle=colors[v];ctx.beginPath();ctx.arc(0,0,Math.min(28,12+v*2.1),0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle='#18223c';ctx.font='900 22px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(symbols[v],0,1);ctx.restore();ctx.textAlign='left';ctx.textBaseline='alphabetic';}else{ctx.fillStyle='#586b8666';ctx.font='11px system-ui';ctx.fillText('EMPTY',x+57,y+44);}});
    ctx.fillStyle='#bed0e7';ctx.font='12px system-ui';ctx.fillText('Tap a gem, then tap an ADJACENT equal gem to merge. Empty cells can be used to reposition.',22,428);
    if(state.won||state.over){ctx.fillStyle='#061020d9';ctx.fillRect(0,0,W,H);ctx.textAlign='center';ctx.fillStyle=state.won?'#fff0a1':'#ff8ca9';ctx.font='900 34px system-ui';ctx.fillText(state.won?'PRISM FORGED':'NO MORE MERGES',W/2,H/2-10);ctx.fillStyle='#fff';ctx.font='15px system-ui';ctx.fillText('Score: '+state.score+' · Moves: '+state.moves,W/2,H/2+23);ctx.textAlign='left';}
  }
  function loop(t){if(!running)return;const dt=Math.min(.04,(t-last)/1000||.016);last=t;update(dt);draw(t);if(state.won||state.over){running=false;return;}raf=requestAnimationFrame(loop);}
  function start(){if(running||state.won||state.over)return;running=true;last=performance.now();raf=requestAnimationFrame(loop);}
  $('start').onclick=start;$('pause').onclick=()=>{running=false;cancelAnimationFrame(raf);$('msg').textContent='Paused';};$('restart').onclick=()=>{running=false;cancelAnimationFrame(raf);reset();$('msg').textContent='Ready';};$('action').onclick=()=>{if(state.selected>=0){spawn();state.selected=-1;state.moves++;checkEnd();}};
  window.addEventListener('keydown',e=>{if(e.key==='Escape')state.selected=-1;});c.addEventListener('pointerdown',e=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*W,y=(e.clientY-r.top)/r.height*H;choose(Math.floor((y-48)/91)*4+Math.floor((x-22)/171));});
  reset();$('msg').textContent='Tap one gem, then an adjacent gem of the same tier to merge. Empty cells can be used to reposition.';parent.postMessage({type:'playverse-classic-ready',gameId:'gemsmith'},'*');
})();
