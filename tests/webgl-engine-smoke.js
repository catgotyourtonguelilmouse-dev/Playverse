const fs = require('fs');
const vm = require('vm');

class FakeGL {
  constructor(){ Object.assign(this,{VERTEX_SHADER:1,FRAGMENT_SHADER:2,COMPILE_STATUS:3,LINK_STATUS:4,ARRAY_BUFFER:5,STATIC_DRAW:6,FLOAT:7,TRIANGLES:8,DEPTH_TEST:9,LEQUAL:10,CULL_FACE:11,COLOR_BUFFER_BIT:1,DEPTH_BUFFER_BIT:2}); }
  createShader(){return {}} shaderSource(){} compileShader(){} getShaderParameter(){return true} getShaderInfoLog(){return ''}
  createProgram(){return {}} attachShader(){} linkProgram(){} getProgramParameter(){return true} getProgramInfoLog(){return ''}
  getAttribLocation(p,n){return n==='aPosition'?0:1} getUniformLocation(p,n){return {name:n}}
  createBuffer(){return {}} bindBuffer(){} bufferData(){} viewport(){} enable(){} disable(){} depthFunc(){} cullFace(){} useProgram(){}
  clearColor(){} clear(){} uniformMatrix4fv(){} uniform3fv(){} uniform1f(){} enableVertexAttribArray(){} vertexAttribPointer(){} drawArrays(){}
}
class FakeElement {
  constructor(id=''){this.id=id;this.listeners={};this.children=[];this.textContent='';this.innerHTML='';this.classList={add(){},remove(){},toggle(){}};this.style={};this.dataset={};this.clientWidth=720;this.clientHeight=460;this.width=720;this.height=460;}
  addEventListener(name,fn){(this.listeners[name]??=[]).push(fn)}
  appendChild(x){this.children.push(x)}
  setPointerCapture(){} requestFullscreen(){return Promise.resolve()}
  getContext(){return new FakeGL()}
  getBoundingClientRect(){return {left:0,top:0,width:720,height:460}}
  click(){for(const fn of this.listeners.click||[])fn({preventDefault(){}})}
}
const els={};
const document={hidden:false,fullscreenElement:null,addEventListener(){},exitFullscreen(){return Promise.resolve()},
 getElementById(id){return els[id]||(els[id]=new FakeElement(id))},
 createElement(){return new FakeElement()},
 querySelector(sel){return sel==='canvas'?els.world:null}};
const window={devicePixelRatio:1,addEventListener(){},removeEventListener(){},matchMedia(){return {matches:false}}};
const context=vm.createContext({window,document,console,Math,Number,String,Array,Object,Map,Set,Float32Array,Uint8Array,Promise,localStorage:{getItem(){return '0'},setItem(){}},requestAnimationFrame(){return 1},cancelAnimationFrame(){},performance:{now(){return 1}},devicePixelRatio:1});
vm.runInContext(fs.readFileSync('assets/js/playverse-webgl.js','utf8'),context,{timeout:3000});
vm.runInContext(fs.readFileSync('assets/js/playverse-3d-games.js','utf8'),context,{timeout:3000});
const ids=['neon-drift','rune-raiders','skybound-sprint','crystal-cascade','hexfront-tactics','vault-of-echoes','starhold-defense'];
for(const id of ids){
  for(const k of Object.keys(els))delete els[k];
  const app=context.window.Playverse3DGames.start(id);
  if(!app)throw new Error(id+': app did not start');
  if(app.state!=='ready'||app.raf!==0)throw new Error(id+': idle 3D app should not run an animation loop');
  app.game.begin();
  if(app.state!=='playing'||app.raf===0)throw new Error(id+': Start should begin the animation loop');
  app.togglePause();
  if(app.state!=='paused'||app.raf!==0)throw new Error(id+': Pause should cancel the animation loop');
  app.togglePause();
  if(app.state!=='playing'||app.raf===0)throw new Error(id+': Resume should restart the animation loop');
  for(let i=0;i<5;i++){app.game.update(.016);app.game.render(app.renderer,i*.016,.016)}
  if(id==='neon-drift'){app.game.action('pulse');app.keys['pad:left']=true;app.game.update(.016)}
  if(id==='rune-raiders'){app.game.action('dash');app.game.action('nova');app.game.update(.016)}
  if(id==='skybound-sprint'){app.game.action('jump');app.game.action('dash');app.game.update(.016)}
  if(id==='crystal-cascade'){app.game.pointer({x:360,y:230});app.game.pointer({x:390,y:230});app.game.update(.016)}
  if(id==='hexfront-tactics'){app.game.action('attack');app.game.endRound();app.game.update(.016)}
  if(id==='vault-of-echoes'){app.game.step(1,0);app.game.action('attack');app.game.update(.016)}
  if(id==='starhold-defense'){app.game.action('pulse');const p=app.renderer.project([-6,.25,3]);app.game.pointer({x:p.x,y:p.y});app.game.action('wave');app.game.update(.016)}
  app.finish('TEST COMPLETE','Loop shutdown check');
  if(app.raf!==0)throw new Error(id+': finish should cancel the animation loop');
  console.log('PASS',id,'idle/start/pause/resume/finish loop states, stats=',app.statsEl.innerHTML.length,'mesh=',Object.keys(app.renderer.buffers).length);
}
console.log('Playverse V12 3D game simulation smoke tests passed.');
