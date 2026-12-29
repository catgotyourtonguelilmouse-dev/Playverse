const fs=require('fs'),vm=require('vm'),assert=require('assert');
class GL{constructor(){Object.assign(this,{VERTEX_SHADER:1,FRAGMENT_SHADER:2,COMPILE_STATUS:3,LINK_STATUS:4,ARRAY_BUFFER:5,STATIC_DRAW:6,FLOAT:7,TRIANGLES:8,DEPTH_TEST:9,LEQUAL:10,CULL_FACE:11,COLOR_BUFFER_BIT:1,DEPTH_BUFFER_BIT:2})}createShader(){return{}}shaderSource(){}compileShader(){}getShaderParameter(){return true}getShaderInfoLog(){return''}createProgram(){return{}}attachShader(){}linkProgram(){}getProgramParameter(){return true}getProgramInfoLog(){return''}getAttribLocation(){return 0}getUniformLocation(){return{}}createBuffer(){return{}}bindBuffer(){}bufferData(){}viewport(){}enable(){}disable(){}depthFunc(){}useProgram(){}clearColor(){}clear(){}uniformMatrix4fv(){}uniform3fv(){}uniform1f(){}enableVertexAttribArray(){}vertexAttribPointer(){}drawArrays(){}}
class El{constructor(id=''){this.id=id;this.listeners={};this.children=[];this.textContent='';this.innerHTML='';this.classList={add(){},remove(){},toggle(){}};this.style={};this.dataset={};this.clientWidth=720;this.clientHeight=460;this.width=720;this.height=460}addEventListener(n,f){(this.listeners[n]??=[]).push(f)}appendChild(e){this.children.push(e)}getContext(){return new GL()}getBoundingClientRect(){return{left:0,top:0,width:720,height:460}}setPointerCapture(){}}
const els={};const document={hidden:false,fullscreenElement:null,addEventListener(){},exitFullscreen(){},getElementById(id){return els[id]||(els[id]=new El(id))},createElement(){return new El()},querySelector(s){return s==='canvas'?els.world:null}};const window={devicePixelRatio:1,location:{href:''},addEventListener(){},matchMedia(){return{matches:false}}};
const ctx=vm.createContext({window,document,console,Math,Number,String,Array,Object,Map,Set,Float32Array,Promise,localStorage:{getItem(){return '0'},setItem(){}},requestAnimationFrame(){return 1},cancelAnimationFrame(){},performance:{now(){return 1}}});
vm.runInContext(fs.readFileSync('assets/js/playverse-webgl.js','utf8'),ctx);vm.runInContext(fs.readFileSync('assets/js/playverse-3d-games.js','utf8'),ctx);
function app(id){const a=window.Playverse3DGames.start(id);assert(a,id+' app starts');a.game.begin();a.game.render(a.renderer,0,.016);return a}
{
 const a=app('neon-drift');a.game.score=1199;a.game.items=[];a.game.spawn=20;a.game.update(.1);assert.equal(a.state,'over','Neon contract should end at 1,200 points');
}
{
 const a=app('rune-raiders'),g=a.game;g.kills=8;g.spawn=20;g.update(.016);assert(g.enemies.some(e=>e.boss),'First Guardian should spawn');g.enemies.find(e=>e.boss).hp=0;g.update(.016);assert.equal(g.bosses,1);g.kills=17;g.spawn=20;g.update(.016);assert(g.enemies.some(e=>e.boss),'Second Guardian should spawn');g.enemies.find(e=>e.boss).hp=0;g.update(.016);assert.equal(a.state,'over','Second Guardian should complete campaign');
}
{
 const a=app('skybound-sprint');a.game.distance=2195;a.game.items=[];a.game.spawn=20;a.game.update(.1);assert.equal(a.state,'over','Sky route should finish at 2,200m');
}
{
 const a=app('crystal-cascade'),g=a.game;g.resolve([[0,0],[0,1],[0,2],[0,3]]);assert(g.score>=280,'Crystal match should award score');assert(g.moves===25,'Crystal match should not consume an extra move');
}
{
 const a=app('hexfront-tactics'),g=a.game;g.units=g.units.filter(u=>u.team===1);g.check();assert.equal(a.state,'over','Defeating all hostiles should win Hexfront');
}
{
 const a=app('vault-of-echoes'),g=a.game;g.floor=3;g.key.taken=true;g.boss=null;g.enemies=[];g.player={x:7,z:6};g.step(0,1);assert.equal(a.state,'over','Vault should exit after key and Warden are cleared');
}
console.log('Playverse V12 game-goal and core-logic checks passed for 6 games; Starhold uses the full campaign simulation.');
