/* Verify GitHub Pages deployment paths and static fallbacks. */
const fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..');
const slugs=['neon-drift','rune-raiders','skybound-sprint','crystal-cascade','hexfront-tactics','vault-of-echoes','starhold-defense'];
function fail(msg){console.error('FAIL',msg);process.exitCode=1}
const index=fs.readFileSync(path.join(root,'index.html'),'utf8');
if(!/currentGameId=null,currentGameMode='classic'/.test(index)||!/function openGame\(id,mode='classic'\)/.test(index))fail('Classic 2D is not the portal default');
if((index.match(/data-game-id="/g)||[]).length<7)fail('The static fallback catalog does not contain all 7 launch links');
const indexMarkup=index.replace(/<script[^>]*>[\s\S]*?<\/script>/gi,'');
if(/\sonclick\s*=/.test(indexMarkup))fail('Homepage still relies on inline onclick attributes');
if(!/function renderGames\(/.test(index))fail('Portal renderer is missing');
for(const slug of slugs){
  for(const dir of ['games','games3d']){
    const p=path.join(root,dir,slug,'index.html');
    if(!fs.existsSync(p))fail(`Missing ${dir}/${slug}/index.html`);
  }
  const classic=fs.readFileSync(path.join(root,'games',slug,'index.html'),'utf8');
  if(!classic.includes(`type:'playverse-classic-ready',gameId:'${slug}'`))fail(`${slug} lacks Classic ready handshake`);
  if(/src=["'][^"']*v=12\.1\.1/.test(classic))fail(`${slug} has stale V12.1 script cache token`);
  const three=fs.readFileSync(path.join(root,'games3d',slug,'index.html'),'utf8');
  for(const dep of ['assets/js/playverse-webgl.js','assets/js/playverse-3d-games.js']){
    if(!fs.existsSync(path.join(root,dep)))fail(`Missing 3D dependency ${dep}`);
  }
  if(!three.includes('3D ENGINE NOT READY'))fail(`${slug} lacks visible missing-engine fallback`);
}
// Check all static src/href paths in every HTML file, allowing only remote/data/hash URLs.
const htmlFiles=[];
function walk(dir){for(const entry of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,entry.name);if(entry.isDirectory())walk(p);else if(entry.name.endsWith('.html'))htmlFiles.push(p)}}
walk(root);
for(const file of htmlFiles){
 const text=fs.readFileSync(file,'utf8');
 for(const m of text.matchAll(/(?:src|href)=["']([^"'#]+)["']/g)){
  const ref=m[1];if(ref.includes('${')||/^(?:https?:|data:|mailto:|javascript:|about:)/i.test(ref))continue;
  const clean=ref.split('?')[0];if(!/\.(?:html|js|css|svg|png|jpe?g|webp|woff2?)$/i.test(clean))continue;const target=path.resolve(path.dirname(file),clean);
  if(!target.startsWith(root)||!fs.existsSync(target))fail(`Broken HTML ref: ${path.relative(root,file)} -> ${ref}`);
 }
}
if(!process.exitCode)console.log('PASS deployment audit: 7 Classic pages, 7 optional 3D pages, required 3D JS, static fallback cards, ready handshakes, and local HTML paths verified.');
