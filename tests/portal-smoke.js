/* Portal interaction smoke test: library render, search, category, Classic launch, optional 3D, fallback, close. */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const script = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)][0]?.[1];
if (!script) throw new Error('Homepage inline application script not found');

class ClassList {
  constructor(el){this.el=el}
  list(){return (this.el.className||'').split(/\s+/).filter(Boolean)}
  add(v){const a=this.list();if(!a.includes(v))a.push(v);this.el.className=a.join(' ')}
  remove(v){this.el.className=this.list().filter(x=>x!==v).join(' ')}
  contains(v){return this.list().includes(v)}
  toggle(v,force){const on=force===undefined?!this.contains(v):!!force;on?this.add(v):this.remove(v);return on}
}
class Element {
  constructor(tag='div',attrs={}){this.tagName=tag.toUpperCase();this.attrs={...attrs};this.id=attrs.id||'';this.dataset={};for(const [k,v] of Object.entries(attrs))if(k.startsWith('data-'))this.dataset[k.slice(5).replace(/-([a-z])/g,(_,c)=>c.toUpperCase())]=v;this.className=attrs.class||'';this.classList=new ClassList(this);this.children=[];this.parentElement=null;this.listeners={};this.style={};this.disabled=false;this.value='';this.textContent='';this._innerHTML='';this.href=attrs.href||'';this.src=attrs.src||'';this.contentWindow={};this.onclick=null}
  set innerHTML(v){this._innerHTML=String(v);this.children=[];const re=/<(a|button|iframe|div|span)\b([^>]*)>/gi;let m;while((m=re.exec(this._innerHTML))){const attrs={};for(const x of m[2].matchAll(/([\w-]+)=["']([^"']*)["']/g))attrs[x[1]]=x[2];const child=new Element(m[1],attrs);child.parentElement=this;this.children.push(child);document._all.push(child);if(child.id)document._els[child.id]=child}}
  get innerHTML(){return this._innerHTML}
  addEventListener(type,fn){(this.listeners[type]??=[]).push(fn)}
  removeEventListener(){}
  fire(type,event={}){for(const fn of this.listeners[type]||[])fn({target:this,preventDefault(){},stopPropagation(){},...event});if(type==='click'&&typeof this.onclick==='function')this.onclick({target:this,preventDefault(){},stopPropagation(){},...event})}
  querySelectorAll(sel){if(sel.startsWith('.'))return this.children.filter(x=>x.classList.contains(sel.slice(1)));if(sel==='button')return this.children.filter(x=>x.tagName==='BUTTON');return []}
  querySelector(sel){if(sel==='iframe')return this.children.find(x=>x.tagName==='IFRAME')||null;return null}
  closest(sel){if(sel.startsWith('[data-')){const key=sel.slice(6,-1).split('=')[0].replace(/-([a-z])/g,(_,c)=>c.toUpperCase());return Object.prototype.hasOwnProperty.call(this.dataset,key)?this:null}return null}
  setAttribute(k,v){this.attrs[k]=String(v)}
  remove(){if(this.parentElement)this.parentElement.children=this.parentElement.children.filter(x=>x!==this);if(this.id)delete document._els[this.id]}
  scrollIntoView(){}
  requestFullscreen(){return Promise.resolve()}
}
const document={_els:{},_all:[],listeners:{},fullscreenElement:null,
 getElementById(id){return this._els[id]||(this._els[id]=new Element('div',{id}))},
 querySelectorAll(sel){if(sel.startsWith('.'))return this._all.filter(x=>x.classList.contains(sel.slice(1)));if(sel.startsWith('[data-')){const key=sel.slice(6,-1).split('=')[0].replace(/-([a-z])/g,(_,c)=>c.toUpperCase());return this._all.filter(x=>Object.prototype.hasOwnProperty.call(x.dataset,key))}return []},
 querySelector(sel){if(sel==='#gamearea iframe')return this.getElementById('gamearea').querySelector('iframe');return null},
 addEventListener(type,fn){(this.listeners[type]??=[]).push(fn)},
 removeEventListener(){},exitFullscreen(){this.fullscreenElement=null;return Promise.resolve()}}
// Register static interactive controls from the root HTML as a browser would.
for(const m of html.matchAll(/<(button|a)\b([^>]*)>/gi)){
  const attrs={};for(const x of m[2].matchAll(/([\w-]+)=[\"']([^\"']*)[\"']/g))attrs[x[1]]=x[2];
  if(attrs['data-action']||attrs['data-game-id']){const el=new Element(m[1],attrs);document._all.push(el);if(el.id)document._els[el.id]=el;}
}
const window={addEventListener(type,fn){(this.listeners[type]??=[]).push(fn)},listeners:{},toastTimer:0};
const navigator={clipboard:{writeText(){return Promise.resolve()}}};
const location={href:'https://example.test/Playverse/index.html'};
const sandbox={document,window,navigator,location,console,Math,Date,JSON,Map,Set,Array,Object,String,Number,Boolean,RegExp,Error,Promise,setTimeout(){return 1},clearTimeout(){},URL};
vm.createContext(sandbox);
vm.runInContext(script,sandbox,{timeout:5000,filename:'index.html:inline'});
const grid=document.getElementById('gamegrid');
if(grid.children.filter(x=>x.dataset.gameId).length!==20)throw new Error('Homepage failed to render all twenty game cards');
if(document.getElementById('chips').children.filter(x=>x.dataset.cat).length!==12)throw new Error('Category controls did not render');

// Search and category controls must filter without destroying the library state.
const search=document.getElementById('search');search.value='vault';search.fire('input');
if(grid.children.filter(x=>x.dataset.gameId).length!==1||grid.children.find(x=>x.dataset.gameId)?.dataset.gameId!=='vault-of-echoes')throw new Error('Search did not filter the game library');
search.value='';search.fire('input');
const tactics=document.getElementById('chips').children.find(x=>x.dataset.cat==='Tactics');
if(!tactics||typeof tactics.onclick!=='function')throw new Error('Tactics category control was not bound');
tactics.onclick();
if(grid.children.filter(x=>x.dataset.gameId).length!==1||grid.children.find(x=>x.dataset.gameId)?.dataset.gameId!=='hexfront-tactics')throw new Error('Tactics category did not filter correctly');

// Restore All, then dispatch the exact delegated card click path.
vm.runInContext("setCategory('All')",sandbox);
const neon=grid.children.find(x=>x.dataset.gameId==='neon-drift');
if(!neon)throw new Error('Neon Drift card is missing after resetting category');
const clickHandlers=document.listeners.click||[];
for(const fn of clickHandlers)fn({target:neon,preventDefault(){},stopPropagation(){}});
if(document.getElementById('modalTitle').textContent!=='Neon Drift · CLASSIC')throw new Error('Homepage card did not open Classic 2D by default');
let frame=document.getElementById('gamearea').querySelector('iframe');
if(!frame||!frame.src.startsWith('games/neon-drift/index.html'))throw new Error('Classic game iframe path is incorrect');

// Optional 3D toggle must use the 3D path only after explicit user selection.
vm.runInContext('toggleGameMode()',sandbox);
frame=document.getElementById('gamearea').querySelector('iframe');
if(!frame||!frame.src.startsWith('games3d/neon-drift/index.html'))throw new Error('Try 3D did not select the optional 3D page');

// Simulate a missing 3D dependency notification; portal must switch back to Classic 2D.
const messageHandlers=window.listeners.message||[];
for(const fn of messageHandlers)fn({source:frame.contentWindow,data:{type:'playverse-3d-fallback',gameId:'neon-drift',reason:'simulated missing dependency'}});
frame=document.getElementById('gamearea').querySelector('iframe');
if(!frame||!frame.src.startsWith('games/neon-drift/index.html'))throw new Error('3D failure did not fall back to Classic 2D');

// Close button delegation must tear down the iframe and dismiss the modal.
const close=document.querySelectorAll('[data-action]').find(x=>x.dataset.action==='close-game');
if(!close)throw new Error('Close control missing');
for(const fn of clickHandlers)fn({target:close,preventDefault(){},stopPropagation(){}});
if(document.getElementById('gameModal').classList.contains('open'))throw new Error('Close control did not close the player');
console.log('PASS portal interactions: 20 game cards, 12 categories, search, filtering, Classic launch, explicit 3D toggle, 3D failure fallback, and close.');

for (const id of ['meteor-guard','circuit-bloom','pocket-bistro']) { const card=grid.children.find(x=>x.dataset.gameId===id); if(!card) throw new Error('New game missing: '+id); if(!fs.existsSync(path.join(root,'games',id,'index.html'))) throw new Error('New game page missing: '+id); }
console.log('PASS three new originals are listed and have local launch pages');
