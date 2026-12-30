/* Verify images, icons, CSS url() assets and versioned local game entry points. */
const fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..');
const slugs=['neon-drift','rune-raiders','skybound-sprint','crystal-cascade','hexfront-tactics','vault-of-echoes','starhold-defense'];
function fail(m){console.error('FAIL',m);process.exitCode=1}
const home=fs.readFileSync(path.join(root,'index.html'),'utf8');
const cardMatches=[...home.matchAll(/\{id:'([^']+)'[^\n]*?art:'([^']+)'/g)];
for(const slug of slugs){
  const art=cardMatches.find(m=>m[1]===slug)?.[2];
  if(!art)fail(`No homepage art mapping for ${slug}`);
  else if(!fs.existsSync(path.join(root,'assets','games',art+'.webp')))fail(`Missing cover art ${art}.webp`);
  if(!fs.existsSync(path.join(root,'assets','icons',slug+'.svg')))fail(`Missing game crest for ${slug}`);
  const classic=fs.readFileSync(path.join(root,'games',slug,'index.html'),'utf8');
  if(!classic.includes('V12.3 CLASSIC FIX'))fail(`${slug} does not show the V12.3 Classic repair badge`);
  for(const name of ['automation','engine','depth-renderer','motion','depth-style'])if(!classic.includes(`data-pv-classic-bundle=\"${name}\"`))fail(`${slug} is missing the inline ${name} bundle`);
  if(/<script[^>]+src=[\"']\S*playverse-(?:automation|engine|3d)\.js/i.test(classic))fail(`${slug} still requests shared Classic runtime files externally`);
  const three=fs.readFileSync(path.join(root,'games3d',slug,'index.html'),'utf8');
  if(!three.includes('v=12.2.0'))fail(`${slug} optional 3D dependencies changed unexpectedly`);
}
const cssFiles=[];
function walk(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isDirectory())walk(p);else if(p.endsWith('.css'))cssFiles.push(p)}}
walk(root);
for(const file of cssFiles){
  const css=fs.readFileSync(file,'utf8');
  for(const m of css.matchAll(/url\(\s*['\"]?([^'\")]+)['\"]?\s*\)/g)){
    const ref=m[1].trim();
    if(!ref||/^(?:https?:|data:|blob:|#)/i.test(ref)||ref.startsWith('var('))continue;
    const target=path.resolve(path.dirname(file),ref.split('?')[0]);
    if(!target.startsWith(root)||!fs.existsSync(target))fail(`Missing CSS asset ${path.relative(root,file)} -> ${ref}`);
  }
}
if(!process.exitCode)console.log(`PASS asset audit: 7 game covers, 7 SVG crests, 7 self-contained Classic pages, 7 preserved 3D entries, and ${cssFiles.length} CSS files checked.`);
