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
  if(!classic.includes('V12.2 STABLE'))fail(`${slug} still shows a stale in-game version badge`);
  if(!classic.includes('v=12.2.0'))fail(`${slug} does not cache-bust the V12.2 classic dependencies`);
  const three=fs.readFileSync(path.join(root,'games3d',slug,'index.html'),'utf8');
  if(!three.includes('v=12.2.0'))fail(`${slug} does not cache-bust the V12.2 3D dependencies`);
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
if(!process.exitCode)console.log(`PASS asset audit: 7 game covers, 7 SVG crests, 14 versioned game entries, and ${cssFiles.length} CSS files checked.`);
