/* V12.6–V12.7 game script smoke tests after externalizing the game logic. */
const fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.resolve(__dirname,'..');
const ids=['pixel-paddock','rift-runner','gemsmith','paddle-panic','memory-matrix','asteroid-blitz','tower-tumble','shadow-circuit','orbital-salvage','spellforge-duel'];
for(const id of ids){
 const file=path.join(root,'assets/js/games',id+'.js');
 if(!fs.existsSync(file))throw Error(id+' game script is missing');
 const els={},messages=[],frames=[];
 const gradient={addColorStop(){}};
 const ctx=new Proxy({}, {get:(o,k)=>o[k]||(k==='createLinearGradient'||k==='createRadialGradient'?()=>gradient:()=>{}),set:(o,k,v)=>(o[k]=v,true)});
 class Element{constructor(id=''){this.id=id;this.textContent='';this.innerHTML='';this.style={};this.onclick=null;this.listeners={};this.children=[];this.dataset={};this.width=720;this.height=440;}
  addEventListener(type,fn){(this.listeners[type]??=[]).push(fn)}
  appendChild(child){this.children.push(child);return child}
  setPointerCapture(){}
  getContext(){return ctx}
  getBoundingClientRect(){return{left:0,top:0,width:720,height:440}}
 }
 const canvas=new Element('c');canvas.width=720;canvas.height=440;
 const controls=new Element('controls');
 const document={getElementById(id){return els[id]||(els[id]=id==='c'?canvas:new Element(id))},querySelector(sel){return sel==='.controls'?controls:null},createElement(){return new Element()},};
 const parent={postMessage:m=>messages.push(m)};
 const window={parent,PlayverseGameFeel:null,addEventListener(type,fn){(this.listeners??={})[type]??=[];(this.listeners[type]||=[]).push(fn)}};
 const sandbox={document,window,parent,location:{pathname:'/Playverse/games/'+id+'/index.html'},performance:{now:()=>1000},requestAnimationFrame(fn){frames.push(fn);return frames.length},cancelAnimationFrame(){},setTimeout(fn){return 1},clearTimeout(){},Math,Date,JSON,Map,Set,Array,Object,String,Number,Boolean,RegExp,Error,Promise,console};
 vm.createContext(sandbox);vm.runInContext(fs.readFileSync(file,'utf8'),sandbox,{timeout:5000,filename:id+'.js'});
 if(!messages.some(m=>m.type==='playverse-classic-ready'&&m.gameId===id))throw Error(id+' readiness handshake missing');
 for(const control of ['start','pause','restart'])if(typeof document.getElementById(control).onclick!=='function')throw Error(id+' '+control+' control missing');
 if(id==='spellforge-duel')for(const control of ['f','i','a'])if(typeof document.getElementById(control).onclick!=='function')throw Error(id+' spell control missing');
 if(['pixel-paddock','rift-runner','gemsmith','paddle-panic','memory-matrix','asteroid-blitz','tower-tumble'].includes(id)&&typeof document.getElementById('action').onclick!=='function')throw Error(id+' action control missing');
 document.getElementById('start').onclick();
 const frame=frames.shift();if(frame)frame(1016);
 document.getElementById('pause').onclick();document.getElementById('restart').onclick();
 if(canvas.listeners.pointerdown)for(const fn of canvas.listeners.pointerdown)fn({clientX:300,clientY:200});
 console.log('PASS',id,'initializes, announces readiness and wires start/pause/restart controls');
}
