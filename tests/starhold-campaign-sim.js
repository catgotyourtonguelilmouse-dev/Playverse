const fs=require('fs'),vm=require('vm');
class GL{constructor(){Object.assign(this,{VERTEX_SHADER:1,FRAGMENT_SHADER:2,COMPILE_STATUS:3,LINK_STATUS:4,ARRAY_BUFFER:5,STATIC_DRAW:6,FLOAT:7,TRIANGLES:8,DEPTH_TEST:9,LEQUAL:10,CULL_FACE:11,COLOR_BUFFER_BIT:1,DEPTH_BUFFER_BIT:2})}createShader(){return{}}shaderSource(){}compileShader(){}getShaderParameter(){return true}getShaderInfoLog(){return''}createProgram(){return{}}attachShader(){}linkProgram(){}getProgramParameter(){return true}getProgramInfoLog(){return''}getAttribLocation(){return 0}getUniformLocation(){return{}}createBuffer(){return{}}bindBuffer(){}bufferData(){}viewport(){}enable(){}disable(){}depthFunc(){}useProgram(){}clearColor(){}clear(){}uniformMatrix4fv(){}uniform3fv(){}uniform1f(){}enableVertexAttribArray(){}vertexAttribPointer(){}drawArrays(){}}
class El{constructor(id=''){this.id=id;this.listeners={};this.children=[];this.textContent='';this.innerHTML='';this.classList={add(){},remove(){},toggle(){}};this.style={};this.dataset={};this.clientWidth=720;this.clientHeight=460;this.width=720;this.height=460}addEventListener(n,f){(this.listeners[n]??=[]).push(f)}appendChild(e){this.children.push(e)}getContext(){return new GL()}getBoundingClientRect(){return{left:0,top:0,width:720,height:460}}setPointerCapture(){}}
const els={};const document={hidden:false,fullscreenElement:null,addEventListener(){},exitFullscreen(){},getElementById(id){return els[id]||(els[id]=new El(id))},createElement(){return new El()},querySelector(s){return s==='canvas'?els.world:null}};const window={devicePixelRatio:1,addEventListener(){},matchMedia(){return{matches:false}}};
const ctx=vm.createContext({window,document,console,Math,Number,String,Array,Object,Map,Set,Float32Array,Promise,localStorage:{getItem(){return '0'},setItem(){}},requestAnimationFrame(){return 1},cancelAnimationFrame(){},performance:{now(){return 1}}});
vm.runInContext(fs.readFileSync('assets/js/playverse-webgl.js','utf8'),ctx);vm.runInContext(fs.readFileSync('assets/js/playverse-3d-games.js','utf8'),ctx);
const app=window.Playverse3DGames.start('starhold-defense');const g=app.game;g.begin();g.render(app.renderer,0,.016);
function build(type,pad){g.action(type);const [x,z]=g.pads[pad],p=app.renderer.project([x,.25,z]);g.pointer({x:p.x,y:p.y})}
build('pulse',0);build('pulse',2);build('frost',4);build('cannon',7);
let steps=0;
while(g.core>0&&steps<500000&&!(g.wave===10&&!g.active&&g.enemies.length===0)){
 if(!g.active&&g.enemies.length===0){
   if(g.wave>0){if(g.credits>=70&&g.towers.length<7)build('pulse',Math.min(7,g.towers.length+1));if(g.credits>=90&&g.towers.length<7)build('frost',Math.min(7,g.towers.length+1));}
   if(g.wave<10)g.startWave();
 }
 g.update(.04);steps++;
}
console.log(JSON.stringify({wave:g.wave,core:g.core,credits:g.credits,towers:g.towers.length,enemyCount:g.enemies.length,active:g.active,steps,state:app.state}));
