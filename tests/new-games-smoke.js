const fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.resolve(__dirname,'..');
function run(id){
 const html=fs.readFileSync(path.join(root,'games',id,'index.html'),'utf8');
 const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
 const els={};
 function el(id){return els[id]||(els[id]={id,textContent:'',innerHTML:'',style:{},onclick:null,disabled:false,children:[],querySelectorAll(){return []},addEventListener(){},getContext(){return ctx},getBoundingClientRect(){return {left:0,width:720}}})}
 const ctx=new Proxy({}, {get:(o,k)=>o[k]||(k==='createLinearGradient'?(()=>({addColorStop(){}})):(()=>{})),set:(o,k,v)=>(o[k]=v,true)});
 const messages=[];let raf=0;
 const document={hidden:false,getElementById:el,createElement(){return {style:{}}},addEventListener(){}};
 const window={parent:{postMessage:m=>messages.push(m)},addEventListener(){}};
 const sandbox={document,window,localStorage:{getItem(){return '0'},setItem(){}},Math,Date,JSON,Map,Set,Array,Object,String,Number,Boolean,RegExp,Error,Promise,requestAnimationFrame(){raf++;return raf},setInterval(){return 1},clearInterval(){},console};
 vm.createContext(sandbox);vm.runInContext(script,sandbox,{timeout:5000,filename:id});
 if(!messages.some(m=>m.type==='playverse-classic-ready'&&m.gameId===id))throw Error(id+' did not send ready handshake');
 if(id==='meteor-guard'){el('fire').onpointerdown();if(typeof el('restart').onclick!=='function')throw Error('Meteor restart not wired');}
 if(id==='circuit-bloom'){if(!el('board').innerHTML.includes('data-i'))throw Error('Circuit tiles not rendered');el('check').onclick();if(!el('msg').textContent)throw Error('Circuit check did not respond');}
 if(id==='pocket-bistro'){el('mix').onclick();el('cook').onclick();el('serve').onclick();if(String(el('served').textContent)!=='1')throw Error('Bistro order did not complete');}
 console.log('PASS '+id+' initializes, exposes controls and reports Classic readiness');
}
['meteor-guard','circuit-bloom','pocket-bistro'].forEach(run);
