// Simulates WebGL being unavailable for each optional 3D game.
const fs = require('fs');
const vm = require('vm');
const ids = ['neon-drift','rune-raiders','skybound-sprint','crystal-cascade','hexfront-tactics','vault-of-echoes','starhold-defense'];
for (const id of ids) {
  const elements = {};
  class Element {
    constructor(name='') { this.id=name; this.textContent=''; this.innerHTML=''; this.style={}; this.className=''; this.listeners={}; this.classList={add(){},remove(){},toggle(){}}; }
    addEventListener(name,fn){(this.listeners[name] ||= []).push(fn)}
    getContext(){return null}
  }
  const document = {
    getElementById(name){return elements[name] ||= new Element(name)},
    createElement(){return new Element()},
    querySelector(){return null},
    addEventListener(){},
    fullscreenElement:null
  };
  const messages=[];
  const window = {
    parent:{postMessage(message){messages.push(message)}},
    location:{href:''},
    matchMedia(){return {matches:true}},
    navigator:{deviceMemory:2,hardwareConcurrency:4},
    addEventListener(){},removeEventListener(){}
  };
  const context = vm.createContext({window,document,console:{log:console.log,error(){}},Math,Number,String,Array,Object,Map,Set,Float32Array,Promise,requestAnimationFrame(){return 1},cancelAnimationFrame(){},performance:{now(){return 0}}});
  vm.runInContext(fs.readFileSync('assets/js/playverse-webgl.js','utf8'),context,{timeout:3000});
  vm.runInContext(fs.readFileSync('assets/js/playverse-3d-games.js','utf8'),context,{timeout:3000});
  const app = window.Playverse3DGames.start(id);
  if (app !== null) throw new Error(id+': expected WebGL initialization to fail');
  if (elements.overlayTitle.textContent !== '3D GRAPHICS UNAVAILABLE') throw new Error(id+': fallback title not displayed');
  if (elements.startGame.textContent !== 'OPEN CLASSIC 2D') throw new Error(id+': Classic fallback button missing');
  if (!messages.some(m=>m.type==='playverse-3d-fallback' && m.gameId===id)) throw new Error(id+': parent fallback notification missing');
  elements.startGame.onclick();
  if (!window.location.href.includes('../../games/'+id+'/index.html')) throw new Error(id+': fallback button does not navigate to Classic 2D');
  console.log('PASS',id,'WebGL unavailable → Classic 2D fallback');
}
console.log('Playverse v12.1.1 WebGL fallback smoke tests passed for all seven games.');
