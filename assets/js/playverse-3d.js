/* Playverse V11.0 2.5D depth renderer — Canvas-native, mobile-safe, no external dependencies. */
(function(global){
'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,t)=>a+(b-a)*t;
function poly(g,pts,fill,stroke,sw=1){g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)g.lineTo(pts[i][0],pts[i][1]);g.closePath();if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=sw;g.stroke()}}
function gradient(g,x,y,w,h,a,b){const q=g.createLinearGradient(x,y,x+w,y+h);q.addColorStop(0,a);q.addColorStop(1,b);return q}
function box(g,x,y,w,h,d,colors={}){
 const top=colors.top||'#71839f',front=colors.front||'#263953',side=colors.side||'#17253a',edge=colors.edge||'#a9c9ed';
 g.save();g.shadowColor=colors.shadow||'#0009';g.shadowBlur=colors.shadowBlur||10;g.shadowOffsetY=d*.65;
 poly(g,[[x,y],[x+w,y],[x+w,y+h],[x,y+h]],top,colors.stroke||edge,1);
 g.shadowBlur=0;g.shadowOffsetY=0;
 poly(g,[[x,y+h],[x+w,y+h],[x+w-d*.45,y+h+d],[x-d*.45,y+h+d]],front,edge,.8);
 poly(g,[[x+w,y],[x+w,y+h],[x+w-d*.45,y+h+d],[x+w-d*.45,y+d]],side,edge,.8);
 const gl=gradient(g,x,y,w,h,'#ffffff35','#ffffff00');poly(g,[[x+2,y+2],[x+w-2,y+2],[x+w-2,y+h-2],[x+2,y+h-2]],gl,null);
 g.restore();
}
function isoTile(g,cx,cy,rx,ry,d,colors={}){
 const top=colors.top||'#526983',front=colors.front||'#273d56',side=colors.side||'#172b42',edge=colors.edge||'#9ab8d2';
 const pts=[[cx,cy-ry],[cx+rx,cy],[cx,cy+ry],[cx-rx,cy]];
 g.save();g.shadowColor=colors.shadow||'#0009';g.shadowBlur=colors.shadowBlur||9;g.shadowOffsetY=d;
 poly(g,pts,top,edge,1);g.shadowBlur=0;g.shadowOffsetY=0;
 poly(g,[[cx-rx,cy],[cx,cy+ry],[cx,cy+ry+d],[cx-rx,cy+d]],front,edge,.7);
 poly(g,[[cx,cy+ry],[cx+rx,cy],[cx+rx,cy+d],[cx,cy+ry+d]],side,edge,.7);
 poly(g,[[cx,cy-ry],[cx+rx,cy],[cx,cy+ry],[cx-rx,cy]],gradient(g,cx-rx,cy-ry,rx*2,ry*2,'#ffffff40','#ffffff03'),null);
 g.restore();
}
function sphere(g,x,y,r,color,opts={}){
 g.save();g.globalAlpha=opts.alpha==null?1:opts.alpha;
 if(opts.shadow!==false){g.fillStyle='#0008';g.beginPath();g.ellipse(x+2,y+r*.82,r*.92,r*.27,0,0,Math.PI*2);g.fill()}
 const gr=g.createRadialGradient(x-r*.35,y-r*.45,1,x,y,r*1.2);gr.addColorStop(0,opts.highlight||'#ffffff');gr.addColorStop(.24,color);gr.addColorStop(1,opts.dark||'#101426');
 g.shadowBlur=opts.glow||0;g.shadowColor=color;g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();g.shadowBlur=0;
 g.fillStyle='#ffffff75';g.beginPath();g.ellipse(x-r*.27,y-r*.36,r*.25,r*.13,-.5,0,Math.PI*2);g.fill();g.restore();
}
function column(g,x,y,w,h,d,accent='#ba8aff'){
 g.save();g.fillStyle='#0008';g.beginPath();g.ellipse(x+w/2,y+h+4,w*.9,8,0,0,Math.PI*2);g.fill();
 box(g,x,y-h,w,h,d,{top:'#c0aecb',front:'#40334e',side:'#241d37',edge:'#a48db6',shadow:'#000b',shadowBlur:12});
 g.fillStyle=accent;g.shadowBlur=15;g.shadowColor=accent;g.fillRect(x+w*.18,y-h+8,w*.18,h-16);g.fillRect(x+w*.64,y-h+8,w*.12,h-16);g.fillStyle='#f1e5ff';g.fillRect(x-3,y-h-4,w+6,6);g.restore();
}
function road(g,w,h,offset=0,time=0){
 g.save();
 poly(g,[[w*.17,h*.03],[w*.83,h*.03],[w*.995,h],[w*.005,h]],'#11132a','#a45cff66',2);
 // raised road shoulders and reflective bevels
 poly(g,[[w*.17,h*.03],[w*.205,h*.03],[w*.04,h],[w*.005,h]],'#24304d','#8c6bff66',1);
 poly(g,[[w*.795,h*.03],[w*.83,h*.03],[w*.995,h],[w*.96,h]],'#24304d','#8c6bff66',1);
 for(let i=0;i<2;i++){
  const top=w*(.37+i*.26),bottom=w*(.31+i*.38);
  g.strokeStyle=i?'#5ff5ff9a':'#d95cffaa';g.lineWidth=2;g.shadowBlur=11;g.shadowColor=g.strokeStyle;g.beginPath();g.moveTo(top,h*.04);g.lineTo(bottom,h);g.stroke();
 }
 g.shadowBlur=0;
 for(let i=0;i<12;i++){
   const t=((i/12+(offset*.003)%1)%1);const y=h*(.12+t*.88),p=(y/h);
   const x1=w*(.5-p*.22),x2=w*(.5+p*.22),ww=1+p*3;
   g.fillStyle=i%2?'#a7f5ffbb':'#fa8bffbb';g.fillRect(x1-ww,y,ww*2,2+p*3);g.fillRect(x2-ww,y,ww*2,2+p*3);
 }
 // animated reflective bars in the road surface
 g.globalAlpha=.12;for(let i=0;i<7;i++){const y=((i*91+time*105)%(h+80))-30;g.fillStyle=i%2?'#9ffbff':'#ff72dc';g.fillRect(w*.25,y,w*.5,1.5)}
 g.restore();
}
function arena(g,w,h,time=0){
 g.save();
 // raised circular arena plinth and concentric bevels
 g.fillStyle='#0008';g.beginPath();g.ellipse(w*.5,h*.56,w*.34,h*.23,0,0,Math.PI*2);g.fill();
 g.fillStyle='#1a1731';g.strokeStyle='#8c6bc2';g.lineWidth=3;g.beginPath();g.ellipse(w*.5,h*.54,w*.34,h*.22,0,0,Math.PI*2);g.fill();g.stroke();
 g.fillStyle=gradient(g,w*.2,h*.32,w*.6,h*.43,'#51416c','#171a31');g.beginPath();g.ellipse(w*.5,h*.51,w*.32,h*.195,0,0,Math.PI*2);g.fill();
 g.strokeStyle='#bf8cff65';g.lineWidth=2;for(let i=0;i<3;i++){g.beginPath();g.ellipse(w*.5,h*.51,w*(.17+i*.065),h*(.1+i*.04),0,time*.12+i,time*.12+i+Math.PI*1.65);g.stroke()}
 const pulse=.5+.5*Math.sin(time*2.1);g.strokeStyle='#b68aff';g.globalAlpha=.25+pulse*.25;g.lineWidth=2;g.beginPath();g.ellipse(w*.5,h*.51,w*.22,h*.13,0,0,Math.PI*2);g.stroke();
 column(g,w*.12,h*.69,32,82,10,'#9b79d8');column(g,w*.84,h*.69,32,82,10,'#9b79d8');column(g,w*.22,h*.28,26,58,8,'#c085ff');column(g,w*.75,h*.28,26,58,8,'#c085ff');
 g.restore();
}
function skyGround(g,w,h,offset=0){
 g.save();
 const top=410,side=88;
 // suspended island body with sloped rocky underside
 poly(g,[[0,top],[w,top],[w*.88,top+side],[w*.12,top+side]],gradient(g,0,top,w,side,'#17465e','#092b43'),'#8ce8db66',1);
 poly(g,[[0,top],[w,top],[w,top+7],[0,top+7]],'#77e9d1','#e1fff5',1);
 // segmented grassy stone top
 for(let i=0;i<16;i++){
   const x=i*w/16,ww=w/16+2;
   poly(g,[[x,top+8],[x+ww,top+8],[x+ww-2,top+20],[x+2,top+20]],i%2?'#2c876f':'#337f70','#9ff4d966',.6);
 }
 for(let i=0;i<9;i++){
   const x=((i*131-offset*1.3)%(w+170)+w+170)%(w+170)-85;
   const y=top-18-(i%3)*14;const ww=34+(i%3)*9;
   poly(g,[[x-ww,y],[x+ww,y],[x+ww*.62,y+22],[x-ww*.62,y+22]],'#5a8875','#c2edc9aa',1);
   poly(g,[[x-ww*.62,y+22],[x+ww*.62,y+22],[x+ww*.35,y+48],[x-ww*.4,y+46]],'#214c59','#6cc9b2aa',1);
 }
 // gold sunlit edge
 g.strokeStyle='#c6ffe9';g.globalAlpha=.45;g.lineWidth=3;g.beginPath();g.moveTo(0,top+9);g.lineTo(w,top+9);g.stroke();g.restore();
}
function raisedTile(g,x,y,w,h,d,variant=0,highlight=false){
 const palette=[
  {top:'#426078',front:'#20374f',side:'#15283e',edge:'#7599b6'},
  {top:'#48546c',front:'#252d43',side:'#182033',edge:'#988ba8'},
  {top:'#554566',front:'#30213f',side:'#1d162e',edge:'#a88ab9'}
 ];const c=palette[Math.abs(variant)%palette.length];
 box(g,x,y,w,h,d,{...c,edge:highlight?'#9df7ff':c.edge,shadow:highlight?'#4bdcff66':'#0009',shadowBlur:highlight?15:8});
 if(highlight){g.save();g.strokeStyle='#a8faff';g.globalAlpha=.72;g.lineWidth=2;g.strokeRect(x+4,y+4,w-8,h-8);g.restore()}
}
function towerBase(g,x,y,r=28,color='#64e9ff'){
 g.save();g.fillStyle='#0009';g.beginPath();g.ellipse(x,y+15,r*1.15,r*.45,0,0,Math.PI*2);g.fill();
 g.fillStyle='#17283c';g.strokeStyle='#829db2';g.lineWidth=2;g.beginPath();g.ellipse(x,y+5,r,r*.56,0,0,Math.PI*2);g.fill();g.stroke();
 g.fillStyle='#304d66';g.beginPath();g.ellipse(x,y,r*.88,r*.46,0,0,Math.PI*2);g.fill();g.strokeStyle=color;g.shadowBlur=14;g.shadowColor=color;g.stroke();g.shadowBlur=0;
 g.strokeStyle='#d8faff';g.lineWidth=2;g.beginPath();g.ellipse(x,y,r*.58,r*.3,0,0,Math.PI*2);g.stroke();g.restore();
}
function gemBoard(root){
 if(!root)return;root.classList.add('pv3d-board');const shell=root.closest('.board-shell');if(shell)shell.classList.add('pv3d-board-shell');
}
function mount(canvas,preset){
 if(!canvas)return null;const stage=canvas.parentElement;if(stage){stage.classList.add('pv3d-stage','pv3d-'+preset);stage.dataset.pv3d=preset}
 canvas.classList.add('pv3d-surface');canvas.dataset.pv3d=preset;
 return {preset,canvas,stage};
}
function castShadow(g,x,y,rx,ry=rx*.32,alpha=.35){g.save();g.fillStyle=`rgba(0,0,0,${alpha})`;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill();g.restore()}
function damageFlash(g,x,y,r,color='#fff'){g.save();g.globalAlpha=.75;g.strokeStyle=color;g.lineWidth=4;g.shadowBlur=18;g.shadowColor=color;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.stroke();g.restore()}
global.Playverse3D={version:'11.0.0',clamp,lerp,poly,box,isoTile,sphere,column,road,arena,skyGround,raisedTile,towerBase,gemBoard,mount,castShadow,damageFlash};
})(window);
