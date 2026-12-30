const fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..');
const slugs=['neon-drift','rune-raiders','skybound-sprint','crystal-cascade','hexfront-tactics','vault-of-echoes','starhold-defense'];
for(const slug of slugs){
 const file=path.join(root,'games',slug,'index.html'),html=fs.readFileSync(file,'utf8');
 for(const name of ['automation','engine','depth-renderer','motion','depth-style']){
  if(!html.includes(`data-pv-classic-bundle="${name}"`))throw new Error(`${slug}: missing inline ${name} bundle`);
 }
 if(/<script[^>]+src=["'][^"']*playverse-(?:automation|engine|3d)\.js/i.test(html))throw new Error(`${slug}: Classic still has external shared runtime requests`);
 if(!html.includes(`type:'playverse-classic-ready',gameId:'${slug}'`))throw new Error(`${slug}: ready handshake missing`);
 if(!html.includes(`playverse-classic-error`))throw new Error(`${slug}: error bridge missing`);
 console.log('PASS',slug,'self-contained Classic runtime/styles and diagnostic bridge');
}
console.log('PASS all seven Classic pages are self-contained');
