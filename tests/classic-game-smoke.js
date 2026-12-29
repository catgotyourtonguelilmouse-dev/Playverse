/* V12.2 Classic-game runtime smoke test. Uses a lightweight DOM/canvas mock. */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const root = path.resolve(__dirname, '..');
const slugs = ['neon-drift','rune-raiders','skybound-sprint','crystal-cascade','hexfront-tactics','vault-of-echoes','starhold-defense'];

class FakeClassList {
  constructor(el){this.el=el}
  _items(){return (this.el.className||'').split(/\s+/).filter(Boolean)}
  add(v){const a=this._items();if(!a.includes(v))a.push(v);this.el.className=a.join(' ')}
  remove(v){this.el.className=this._items().filter(x=>x!==v).join(' ')}
  contains(v){return this._items().includes(v)}
  toggle(v,force){const on=force===undefined?!this.contains(v):!!force;on?this.add(v):this.remove(v);return on}
}
const gradient={addColorStop(){}};
const ctx2d=new Proxy({
  createLinearGradient(){return gradient},createRadialGradient(){return gradient},
  measureText(t){return {width:String(t).length*7}},getImageData(){return {data:new Uint8ClampedArray(4)}},
  createImageData(){return {data:new Uint8ClampedArray(4)}},getTransform(){return {}},
  roundRect(){},setLineDash(){},
},{get(o,k){if(k in o)return o[k];return ()=>{}},set(o,k,v){o[k]=v;return true}});
let activeDocument=null;
class FakeElement {
  constructor(id='',tag='div',attrs={}){
    this.id=id;this.tagName=tag.toUpperCase();this.dataset={};this.attrs=attrs;for(const [k,v] of Object.entries(attrs))if(k.startsWith('data-'))this.dataset[k.slice(5).replace(/-([a-z])/g,(_,c)=>c.toUpperCase())]=v;this.className=attrs.class||'';this.classList=new FakeClassList(this);
    this.style={setProperty(){}};this.children=[];this.disabled=false;this.textContent='';this._innerHTML='';this.onclick=null;this.listeners={};this.width=Number(attrs.width)||960;this.height=Number(attrs.height)||600;this.value='';this.checked=false;this.parentElement=null;
  }
  set innerHTML(v){
    this._innerHTML=String(v);this.children=[];
    const idRe=/\bid=["']([^"']+)["']/g;let m;
    while((m=idRe.exec(this._innerHTML))){const el=activeDocument.getElementById(m[1]);this.children.push(el);el.parentElement=this}
    const bRe=/<button\b([^>]*)>([\s\S]*?)<\/button>/gi;
    while((m=bRe.exec(this._innerHTML))){const at={};for(const a of m[1].matchAll(/([\w-]+)=["']([^"']*)["']/g))at[a[1]]=a[2];const b=new FakeElement(at.id||'','button',at);b.textContent=m[2];b.parentElement=this;this.children.push(b);activeDocument._all.push(b);if(b.id)activeDocument._els[b.id]=b}
  }
  get innerHTML(){return this._innerHTML}
  addEventListener(n,fn){(this.listeners[n]??=[]).push(fn)}
  removeEventListener(){}
  fire(n,e={}){for(const fn of this.listeners[n]||[])fn({preventDefault(){},stopPropagation(){},pointerId:1,...e});if(n==='click'&&this.onclick)this.onclick({preventDefault(){},stopPropagation(){},pointerId:1,...e})}
  appendChild(el){el.parentElement=this;this.children.push(el);activeDocument._all.push(el);return el}
  setAttribute(k,v){this.attrs[k]=String(v)}
  getAttribute(k){return this.attrs[k]||null}
  closest(){return null}
  getBoundingClientRect(){return {left:0,top:0,width:this.width||960,height:this.height||600,right:this.width||960,bottom:this.height||600}}
  getContext(){return ctx2d}
  querySelector(sel){if(sel==='span'){if(!this._span)this._span=new FakeElement('','span');return this._span}if(sel==='canvas')return this.children.find(x=>x.tagName==='CANVAS')||null;return null}
  querySelectorAll(sel){if(sel==='button')return this.children.filter(x=>x.tagName==='BUTTON');return []}
  setPointerCapture(){}
  requestFullscreen(){return Promise.resolve()}
  focus(){}
  click(){this.fire('click')}
}
class FakeImage {
  constructor(){this.complete=true;this.naturalWidth=512;this.naturalHeight=512;this.width=512;this.height=512}
  set src(v){this._src=v}
  get src(){return this._src}
}
class FakeAudioContext {
  constructor(){this.currentTime=0;this.state='running';this.destination={}}
  resume(){return Promise.resolve()}
  createOscillator(){return {frequency:{value:0,setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){},start(){},stop(){},type:'sine'}}
  createGain(){return {gain:{value:0,setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){}}}
}
function makeEnvironment(html){
  const els={},all=[];
  const tagRe=/<([a-zA-Z0-9-]+)\b([^>]*)>/g;let m;
  while((m=tagRe.exec(html))){const attrs={};for(const a of m[2].matchAll(/([\w-]+)=["']([^"']*)["']/g))attrs[a[1]]=a[2];const e=new FakeElement(attrs.id||'',m[1],attrs);all.push(e);if(attrs.id)els[attrs.id]=e}
  const body=new FakeElement('body','body');
  const document={
    _els:els,_all:all,body,hidden:false,fullscreenElement:null,documentElement:new FakeElement('html','html'),
    getElementById(id){return this._els[id]||(this._els[id]=new FakeElement(id))},
    createElement(tag){const e=new FakeElement('',tag);this._all.push(e);return e},
    querySelector(sel){if(sel==='canvas')return this._all.find(e=>e.tagName==='CANVAS')||null;if(sel==='.game-shell')return this._all.find(e=>e.classList.contains('game-shell'))||null;return null},
    querySelectorAll(sel){if(sel.startsWith('.'))return this._all.filter(e=>e.classList.contains(sel.slice(1)));if(sel==='[data-dir]')return this._all.filter(e=>e.dataset.dir);if(sel==='[data-step]')return this._all.filter(e=>e.dataset.step);return []},
    addEventListener(){},removeEventListener(){},exitFullscreen(){this.fullscreenElement=null;return Promise.resolve()}
  };
  activeDocument=document;
  const storage=new Map();
  const parentMessages=[];
  const window={devicePixelRatio:1,innerWidth:390,innerHeight:844,navigator:{deviceMemory:4,hardwareConcurrency:4,userAgent:'PlayverseSmoke'},matchMedia(q){return {matches:q.includes('max-width')||false,addEventListener(){}}},addEventListener(){},removeEventListener(){},parent:{postMessage(message){parentMessages.push(message)}},location:{href:'http://localhost/'} };
  const rafQueue=[];let rafId=0;
  const sandbox={window,document,Image:FakeImage,AudioContext:FakeAudioContext,webkitAudioContext:FakeAudioContext,
    navigator:window.navigator,location:window.location,localStorage:{getItem(k){return storage.has(k)?storage.get(k):null},setItem(k,v){storage.set(k,String(v))},removeItem(k){storage.delete(k)}},
    requestAnimationFrame(fn){rafQueue.push(fn);return ++rafId},cancelAnimationFrame(){},setTimeout(){return 1},clearTimeout(){},
    performance:{now(){return 1000}},devicePixelRatio:1,innerWidth:390,innerHeight:844,
    console:{log(){},warn(){},error(){}},Math,Date,JSON,Map,Set,Array,Object,String,Number,Boolean,RegExp,Error,Promise,Float32Array,Uint8Array,Uint8ClampedArray,URL,
    getComputedStyle(){return {width:'960px',height:'600px',display:'block'}},
  };
  sandbox.window=sandbox; sandbox.parent=window.parent; sandbox.document=document; sandbox.navigator=window.navigator; sandbox.location=window.location; sandbox.matchMedia=window.matchMedia; sandbox.addEventListener=window.addEventListener; sandbox.removeEventListener=window.removeEventListener; sandbox.devicePixelRatio=1; sandbox.localStorage=window.localStorage;
  return {sandbox,document,window:sandbox,els,parentMessages};
}
function scriptBlocks(html){return [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)].map(m=>m[1]).filter(x=>x.trim())}
function runFile(ctx,rel){vm.runInContext(fs.readFileSync(path.join(root,rel),'utf8'),ctx,{timeout:5000,filename:rel})}
for(const slug of slugs){
  const rel=`games/${slug}/index.html`,html=fs.readFileSync(path.join(root,rel),'utf8');
  const env=makeEnvironment(html),ctx=vm.createContext(env.sandbox);
  try{
    runFile(ctx,'assets/js/playverse-automation.js');
    runFile(ctx,'assets/js/playverse-engine.js');
    runFile(ctx,'assets/js/playverse-3d.js');
    for(const js of scriptBlocks(html))vm.runInContext(js,ctx,{timeout:5000,filename:rel+':inline'});
    const expectedControls={
      'neon-drift':['soundToggle','fullscreenBtn','start','left','pause','pulse','nitro','right'],
      'rune-raiders':['soundToggle','fullscreenBtn','desktopPause','start','dash','novaBtn','pause'],
      'skybound-sprint':['soundToggle','fullscreenBtn','start','jump','slide','pause','dash'],
      'crystal-cascade':['soundToggle','fullscreenBtn','hammer','shuffle','new'],
      'hexfront-tactics':['sound','fullscreen','start','ability','endTurn','restart'],
      'vault-of-echoes':['sound','fullscreen','start','attack','potion','interact','restart'],
      'starhold-defense':['sound','pauseWave','fullscreen','start','waveBtn','upgrade','sell','restart']
    }[slug];
    const unwired=[];
    for(const id of expectedControls){const el=env.document.getElementById(id);if(!(typeof el.onclick==='function'||typeof el.onpointerdown==='function'||Object.values(el.listeners).some(a=>a.length)))unwired.push(id)}
    if(unwired.length)throw new Error('Controls without event handlers: '+unwired.join(', '));
    const ready=env.parentMessages.some(m=>m.type==='playverse-classic-ready'&&m.gameId===slug);
    if(!ready)throw new Error('Classic ready handshake was not emitted');
    if(slug==='rune-raiders'){
      const pad=env.document.querySelectorAll('[data-dir]');
      if(pad.length!==4||pad.some(b=>!(b.listeners.pointerdown?.length&&b.listeners.pointerup?.length)))throw new Error('Rune Raiders mobile D-pad buttons are not wired');
    }
    if(slug==='vault-of-echoes'){
      const pad=env.document.querySelectorAll('[data-step]');
      if(pad.length!==4||pad.some(b=>!(b.listeners.click?.length)))throw new Error('Vault movement D-pad buttons are not wired');
    }
    if(slug==='starhold-defense'){
      const builds=env.document.querySelectorAll('.build');
      if(builds.length!==3||builds.some(b=>typeof b.onclick!=='function'))throw new Error('Starhold tower-selection buttons are not wired');
    }
    if(slug==='crystal-cascade'){
      const tiles=env.document.getElementById('board').children;
      if(tiles.length!==64||tiles.some(b=>typeof b.onclick!=='function'))throw new Error('Crystal Cascade 64 tile buttons are not wired');
    }
    const start=env.document.getElementById('start');
    if(slug==='crystal-cascade'){
      const fresh=env.document.getElementById('new');
      if(typeof fresh.onclick!=='function')throw new Error('NEW ROUND control is not wired');
      fresh.onclick();
      const boardSize=vm.runInContext('board.length',ctx);
      if(boardSize!==8)throw new Error('Crystal Cascade board did not initialize as 8×8');
      vm.runInContext('pick(0,0)',ctx,{timeout:5000});
      const selected=vm.runInContext('selected!==null',ctx);
      if(!selected)throw new Error('Crystal Cascade first tile selection did not respond');
      vm.runInContext('pick(0,1)',ctx,{timeout:5000});
    }else{
      if(typeof start.onclick!=='function')throw new Error('Start/Deploy control is not wired');
      start.onclick();
    }
    const state=slug==='crystal-cascade'
      ? vm.runInContext("'board '+board.length+'x'+board[0].length+', moves '+moves",ctx)
      : vm.runInContext("typeof state==='undefined'?'unknown':state",ctx);
    if(slug==='neon-drift'&&state!=='playing')throw new Error('Neon Drift did not enter playing state');
    if(slug==='rune-raiders'&&state!=='playing')throw new Error('Rune Raiders did not enter playing state');
    if(slug==='skybound-sprint'&&state!=='playing')throw new Error('Skybound Sprint did not enter playing state');
    if(slug==='hexfront-tactics'&&state!=='playing')throw new Error('Hexfront did not enter playing state');
    if(slug==='vault-of-echoes'&&state!=='playing')throw new Error('Vault did not enter playing state');
    if(slug==='starhold-defense'&&state!=='playing')throw new Error('Starhold did not enter playing state');
    console.log('PASS',slug,'scripts initialized, primary controls wired, readiness handshake emitted, and game action executed; state='+state);
  }catch(error){
    console.error('FAIL',slug,String(error.stack||error).slice(0,1000));process.exitCode=1;
  }
}
