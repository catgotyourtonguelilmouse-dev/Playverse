/* Playverse V12.8 GameFeel: shared feedback, local progression, adaptive motion and safe session automation. */
(() => {
  'use strict';
  if (window.PlayverseGameFeel) return;
  const canvas = document.querySelector('canvas');
  const visualHost = canvas ? canvas.parentNode : document.querySelector('.board-shell, .stage, .board') || document.querySelector('.panel') || document.body;
  if (!visualHost) return;
  const gameId = (location.pathname.match(/\/games\/([^/]+)/) || [])[1] || document.title.toLowerCase().split(/[ ·—]/)[0].replace(/[^a-z0-9]+/g, '-');
  const KEY = 'playverse_v128_' + gameId;
  const safeRead = (key, fallback) => { try { const v = localStorage.getItem(KEY + '_' + key); return v == null ? fallback : JSON.parse(v); } catch (_) { return fallback; } };
  const safeWrite = (key, value) => { try { localStorage.setItem(KEY + '_' + key, JSON.stringify(value)); return true; } catch (_) { return false; } };
  const reducedQuery = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  const mobileQuery = window.matchMedia && window.matchMedia('(max-width: 700px)');
  const prefs = safeRead('prefs', { fx: !(reducedQuery && reducedQuery.matches), sound: false, quality: mobileQuery && mobileQuery.matches ? 'low' : 'high' });
  const data = safeRead('progress', { best: 0, plays: 0, tokens: 0, achievements: [], lastPlayed: 0 });
  let currentScore = 0, combo = 0, level = 1, mood = 'idle', quest = { text: 'Play a round', progress: 0, target: 1, done: false };
  let hiddenPauseUsed = false, audio = null, toastTimer = 0, lastInput = 0;
  const particles = [], rings = [], labels = [], pointer = { x: -100, y: -100, active: false };

  // Canvas wrapper keeps the effects layer aligned without intercepting game input.
  let wrap, fxCanvas = null, fx = null, domFxLayer = null;
  if (canvas) {
    wrap = document.createElement('div');
    wrap.className = 'pv-game-canvas-wrap';
    wrap.style.position = 'relative';
    wrap.style.width = '100%';
    visualHost.insertBefore(wrap, canvas);
    wrap.appendChild(canvas);
    fxCanvas = document.createElement('canvas');
    fxCanvas.className = 'pv-game-fx';
    fxCanvas.width = canvas.width;
    fxCanvas.height = canvas.height;
    fxCanvas.setAttribute('aria-hidden', 'true');
    fxCanvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;border-radius:inherit;';
    wrap.appendChild(fxCanvas);
    fx = fxCanvas.getContext('2d');
  } else {
    wrap = visualHost;
    if (!wrap.style.position) wrap.style.position = 'relative';
    domFxLayer = document.createElement('div');
    domFxLayer.className = 'pv-dom-fx';
    domFxLayer.setAttribute('aria-hidden', 'true');
    domFxLayer.style.cssText = 'position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:20;border-radius:inherit;';
    wrap.appendChild(domFxLayer);
  }

  // Compact character / status dock: animated mascot, persistent best and player settings.
  const dock = document.createElement('div');
  dock.className = 'pv-runtime-dock';
  dock.innerHTML = `
    <div class="pv-pip" aria-label="Pip game companion" title="Pip — your Playverse companion"><span class="pv-pip-orb"><i></i><i></i><b></b></span><span class="pv-pip-copy"><strong>PIP</strong><small class="pv-pip-state">READY</small></span></div>
    <div class="pv-runtime-stats"><span><small>BEST</small><b class="pv-best">${Number(data.best) || 0}</b></span><span><small>COMBO</small><b class="pv-combo">×0</b></span><span class="pv-quest"><small>SESSION QUEST</small><b class="pv-quest-text">Play a round</b></span></div>
    <div class="pv-runtime-tools"><button type="button" class="pv-tool pv-fx-toggle" aria-label="Toggle visual effects" title="Visual effects">✦ <small>FX</small></button><button type="button" class="pv-tool pv-sound-toggle" aria-label="Toggle sound effects" title="Sound effects">♫ <small>${prefs.sound ? 'ON' : 'OFF'}</small></button></div>`;
  wrap.parentNode.insertBefore(dock, wrap.nextSibling);
  const bestNode = dock.querySelector('.pv-best'), comboNode = dock.querySelector('.pv-combo'), questNode = dock.querySelector('.pv-quest-text'), pipNode = dock.querySelector('.pv-pip');

  // Small stylesheet is injected locally so all twenty games share one visual language.
  if (!document.getElementById('pv-gamefeel-style')) {
    const style = document.createElement('style'); style.id = 'pv-gamefeel-style';
    style.textContent = `
      .pv-game-canvas-wrap{overflow:hidden;border-radius:12px;isolation:isolate;box-shadow:0 8px 30px #03040b66,0 0 0 1px #ffffff10}
      .pv-game-canvas-wrap>canvas:first-child{display:block;position:relative;z-index:0;width:100%;height:auto}
      .pv-game-fx{z-index:1;opacity:1;mix-blend-mode:screen}.pv-dom-fx{mix-blend-mode:screen}
      .pv-dom-spark{position:absolute;width:5px;height:5px;border-radius:50%;animation:pvDomSpark .48s ease-out forwards;box-shadow:0 0 10px currentColor;background:currentColor}.pv-dom-label{position:absolute;font:900 13px system-ui;color:#fff;text-shadow:0 2px 8px #000,0 0 8px currentColor;animation:pvDomLabel .78s ease-out forwards;white-space:nowrap}
      .pv-runtime-dock{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin:10px 0 8px;padding:9px 11px;border:1px solid #ffffff18;border-radius:13px;background:linear-gradient(110deg,#171226,#111423);color:#f8f6ff;box-shadow:inset 0 1px #ffffff0b;}
      .pv-pip{display:flex;align-items:center;gap:8px;min-width:82px}.pv-pip-orb{width:32px;height:32px;position:relative;display:block;border-radius:50%;background:radial-gradient(circle at 34% 27%,#fff 0 4%,#a7f5ff 7%,#67b6ff 40%,#6955ca 76%);box-shadow:0 0 14px #72b9ff88,inset -4px -5px 9px #22164b88;animation:pvPipBob 2.5s ease-in-out infinite;}.pv-pip-orb i{position:absolute;width:4px;height:6px;top:12px;left:10px;border-radius:50%;background:#10152b}.pv-pip-orb i:nth-child(2){left:19px}.pv-pip-orb b{position:absolute;width:7px;height:3px;left:13px;top:21px;border-bottom:1.5px solid #172042;border-radius:0 0 8px 8px}.pv-pip-copy{display:grid;line-height:1.05}.pv-pip-copy strong{font-size:10px;letter-spacing:.15em}.pv-pip-copy small,.pv-runtime-stats small{font-size:8px;letter-spacing:.12em;color:#9186aa;font-weight:900}.pv-pip-state{color:#9cebd5!important}.pv-runtime-stats{display:flex;align-items:center;gap:15px;flex:1;min-width:190px}.pv-runtime-stats>span{display:grid;gap:2px}.pv-runtime-stats b{font-size:12px;font-variant-numeric:tabular-nums}.pv-runtime-stats .pv-quest{min-width:90px}.pv-runtime-stats .pv-quest b{font-size:10px;color:#cdb4ff;max-width:180px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.pv-runtime-tools{display:flex;gap:6px;margin-left:auto}.pv-tool{border:1px solid #51416b;border-radius:9px;padding:6px 9px;background:#211b33;color:#e5d8ff;font-weight:900;font-size:11px;cursor:pointer;transition:transform .16s,border-color .16s,background .16s}.pv-tool:hover{border-color:#b68cff;background:#302246;transform:translateY(-1px)}.pv-tool small{font-size:8px;opacity:.75}.pv-pip.is-happy .pv-pip-orb{filter:hue-rotate(35deg);animation:pvPipCelebrate .55s ease-in-out infinite alternate}.pv-pip.is-hurt .pv-pip-orb{filter:hue-rotate(125deg);animation:pvPipWobble .22s ease-in-out 3}.pv-pip.is-casting .pv-pip-orb{filter:hue-rotate(45deg) brightness(1.25);box-shadow:0 0 22px #d28cff}.pv-pip.is-alert .pv-pip-orb{filter:hue-rotate(150deg);animation:pvPipWobble .32s ease-in-out infinite}.pv-feel-toast{position:fixed;z-index:99999;left:50%;bottom:18px;transform:translate(-50%,18px);opacity:0;pointer-events:none;padding:9px 14px;border-radius:999px;background:#171226ed;border:1px solid #a77bdb;color:#fff;font:800 11px/1.2 system-ui;letter-spacing:.07em;box-shadow:0 10px 35px #0008;transition:opacity .2s,transform .2s}.pv-feel-toast.show{opacity:1;transform:translate(-50%,0)}.pv-runtime-dock button:focus-visible{outline:2px solid #d1a5ff;outline-offset:2px}@keyframes pvPipBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}@keyframes pvPipCelebrate{to{transform:translateY(-4px) rotate(8deg)}}@keyframes pvPipWobble{0%,100%{transform:rotate(0)}35%{transform:rotate(-10deg)}70%{transform:rotate(9deg)}}
      @media(max-width:600px){.pv-runtime-dock{gap:8px;padding:8px}.pv-runtime-stats{gap:10px;min-width:160px}.pv-runtime-stats .pv-quest{display:none}.pv-pip{min-width:68px}.pv-tool{padding:6px 7px}}
      @keyframes pvDomSpark{to{transform:translate(var(--dx),var(--dy)) scale(.1);opacity:0}}@keyframes pvDomLabel{to{transform:translateY(-24px);opacity:0}}
      @media(prefers-reduced-motion:reduce){.pv-pip-orb{animation:none!important}.pv-tool{transition:none!important}.pv-dom-spark,.pv-dom-label{animation:none!important;opacity:0!important}}
    `;
    document.head.appendChild(style);
  }

  const toastEl = document.createElement('div'); toastEl.className = 'pv-feel-toast'; toastEl.setAttribute('role', 'status'); document.body.appendChild(toastEl);
  function notify(message, kind = 'info') {
    toastEl.textContent = String(message).slice(0, 90); toastEl.dataset.kind = kind; toastEl.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => toastEl.classList.remove('show'), 1900);
  }
  function persist() { data.lastPlayed = Date.now(); safeWrite('progress', data); }
  function setMood(next, text) {
    mood = next || 'idle'; pipNode.classList.remove('is-happy', 'is-hurt', 'is-casting', 'is-alert');
    if (['happy', 'hurt', 'casting', 'alert'].includes(mood)) pipNode.classList.add('is-' + mood);
    const label = dock.querySelector('.pv-pip-state'); label.textContent = text || ({ idle: 'READY', happy: 'NICE!', hurt: 'OOPS!', casting: 'CASTING', alert: 'WATCH OUT!' }[mood] || 'READY');
  }
  function updateBest(score) {
    const n = Math.max(0, Math.floor(Number(score) || 0)); currentScore = n;
    if (n > (Number(data.best) || 0)) { data.best = n; bestNode.textContent = String(n); persist(); notify('NEW PERSONAL BEST · ' + n, 'success'); setMood('happy'); }
    if (n === 0) bestNode.textContent = String(Number(data.best) || 0);
    return n;
  }
  function setCombo(value) { combo = Math.max(0, Math.floor(Number(value) || 0)); comboNode.textContent = '×' + combo; if (combo >= 3) setMood('happy', 'COMBO!'); }
  function setLevel(value) { level = Math.max(1, Math.floor(Number(value) || 1)); }
  function setQuest(text, progress = 0, target = 1) {
    quest = { text: String(text || 'Play a round'), progress: Math.max(0, Number(progress) || 0), target: Math.max(1, Number(target) || 1), done: false };
    questNode.textContent = quest.text + ' ' + Math.min(quest.progress, quest.target) + '/' + quest.target;
    if (quest.progress >= quest.target) completeQuest();
  }
  function completeQuest() {
    if (quest.done) return; quest.done = true; data.tokens = (Number(data.tokens) || 0) + 10; persist(); notify('QUEST COMPLETE · +10 TOKENS', 'success'); setMood('happy', 'QUEST CLEAR');
  }
  function unlock(id, title) {
    const key = String(id || 'first-win'); if (!Array.isArray(data.achievements)) data.achievements = [];
    if (data.achievements.includes(key)) return false; data.achievements.push(key); persist(); notify('ACHIEVEMENT · ' + String(title || key).toUpperCase(), 'success'); setMood('happy', 'UNLOCKED'); return true;
  }
  function localPoint(e) {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) / Math.max(1, r.width) * fxCanvas.width, y: (e.clientY - r.top) / Math.max(1, r.height) * fxCanvas.height };
  }
  function burst(x, y, color = '#a98aff', count = 14) {
    if (!prefs.fx || (reducedQuery && reducedQuery.matches)) return;
    if (!fxCanvas && domFxLayer) { const rect = wrap.getBoundingClientRect(); const px = Number(x) || rect.width / 2, py = Number(y) || rect.height / 2; const n = Math.max(2, Math.min(16, count)); for (let i=0;i<n;i++) { const node=document.createElement('i'); const a=Math.random()*Math.PI*2, d=18+Math.random()*48; node.className='pv-dom-spark'; node.style.left=px+'px'; node.style.top=py+'px'; node.style.color=color; node.style.setProperty('--dx',Math.cos(a)*d+'px'); node.style.setProperty('--dy',Math.sin(a)*d+'px'); domFxLayer.appendChild(node); setTimeout(()=>node.remove(),520); } return; }
    const scale = prefs.quality === 'low' ? .48 : 1;
    for (let i = 0; i < Math.max(1, Math.round(count * scale)); i++) {
      const a = Math.random() * Math.PI * 2, speed = 35 + Math.random() * 175, life = .25 + Math.random() * .42;
      particles.push({ x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, life, max: life, size: 1.1 + Math.random() * 3.4, color });
    }
    rings.push({ x, y, life: .34, max: .34, color });
  }
  function floatText(x, y, text, color = '#fff') { if (!prefs.fx) return; if (!fxCanvas && domFxLayer) { const node=document.createElement('span'); node.className='pv-dom-label'; node.textContent=String(text).slice(0,30); node.style.left=(Number(x)||wrap.clientWidth/2)+'px'; node.style.top=(Number(y)||wrap.clientHeight/2)+'px'; node.style.color=color; domFxLayer.appendChild(node); setTimeout(()=>node.remove(),850); return; } labels.push({ x, y, text: String(text).slice(0, 30), color, life: .85, max: .85 }); }
  function shake(power = 4, duration = .18) { if (!prefs.fx || (reducedQuery && reducedQuery.matches)) return; const now = performance.now(); wrap.style.setProperty('--pv-shake', Math.min(9, Math.max(0, power)) + 'px'); wrap.classList.remove('pv-shaking'); void wrap.offsetWidth; wrap.style.animation = `pvGameShake ${Math.max(.08, Math.min(.4, duration))}s ease-out`; setTimeout(() => { wrap.style.animation = ''; }, duration * 1000 + 30); }
  function playTone(kind = 'tap') {
    if (!prefs.sound) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      if (!audio) audio = new AC(); if (audio.state === 'suspended') audio.resume();
      const osc = audio.createOscillator(), gain = audio.createGain(), t = audio.currentTime;
      const profiles = { tap: [520, .045, 'sine'], hit: [170, .1, 'triangle'], win: [790, .18, 'sine'], collect: [940, .07, 'triangle'], cast: [380, .13, 'sawtooth'], error: [125, .12, 'square'] };
      const p = profiles[kind] || profiles.tap; osc.type = p[2]; osc.frequency.setValueAtTime(p[0], t); osc.frequency.exponentialRampToValueAtTime(Math.max(60, p[0] * (kind === 'error' ? .65 : 1.35)), t + p[1]);
      gain.gain.setValueAtTime(.0001, t); gain.gain.exponentialRampToValueAtTime(.055, t + .008); gain.gain.exponentialRampToValueAtTime(.0001, t + p[1] + .025);
      osc.connect(gain); gain.connect(audio.destination); osc.start(t); osc.stop(t + p[1] + .04);
    } catch (_) { /* Audio is optional and must never interrupt gameplay. */ }
  }
  function resizeFx() { if (fxCanvas && canvas) { fxCanvas.width = canvas.width; fxCanvas.height = canvas.height; } }
  if (window.ResizeObserver && canvas) new ResizeObserver(resizeFx).observe(canvas);
  function drawFx(dt, now) {
    if (document.hidden || !fxCanvas || !fx) return;
    const w = fxCanvas.width, h = fxCanvas.height; fx.clearRect(0, 0, w, h);
    const ambientCount = prefs.fx && prefs.quality === 'high' && !(reducedQuery && reducedQuery.matches) ? 12 : 0;
    fx.save(); fx.globalCompositeOperation = 'lighter';
    for (let i = particles.length - 1; i >= 0; i--) { const p = particles[i]; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .985; p.vy = p.vy * .985 + 22 * dt; p.life -= dt; if (p.life <= 0) { particles.splice(i, 1); continue; } fx.globalAlpha = Math.max(0, p.life / p.max); fx.fillStyle = p.color; fx.shadowBlur = 9; fx.shadowColor = p.color; fx.beginPath(); fx.arc(p.x, p.y, p.size * Math.max(.25, p.life / p.max), 0, Math.PI * 2); fx.fill(); }
    for (let i = rings.length - 1; i >= 0; i--) { const r = rings[i]; r.life -= dt; if (r.life <= 0) { rings.splice(i, 1); continue; } const t = 1 - r.life / r.max; fx.globalAlpha = (1 - t) * .55; fx.strokeStyle = r.color; fx.lineWidth = 2; fx.shadowBlur = 10; fx.shadowColor = r.color; fx.beginPath(); fx.arc(r.x, r.y, 4 + t * 34, 0, Math.PI * 2); fx.stroke(); }
    for (let i = labels.length - 1; i >= 0; i--) { const l = labels[i]; l.y -= 24 * dt; l.life -= dt; if (l.life <= 0) { labels.splice(i, 1); continue; } fx.globalAlpha = Math.min(1, l.life * 2); fx.fillStyle = l.color; fx.font = '900 15px system-ui'; fx.textAlign = 'center'; fx.shadowBlur = 8; fx.shadowColor = l.color; fx.fillText(l.text, l.x, l.y); }
    if (pointer.active && now - lastInput < 700 && prefs.fx) { fx.globalAlpha = .36; fx.strokeStyle = '#d8c2ff'; fx.lineWidth = 1.2; fx.beginPath(); fx.arc(pointer.x, pointer.y, 5 + ((now - lastInput) % 700) / 700 * 13, 0, Math.PI * 2); fx.stroke(); }
    if (ambientCount) { for (let i = 0; i < ambientCount; i++) { const x = ((i * 137 + now * .006 * (i % 3 + 1)) % w), y = (i * 83 + Math.sin(now * .0007 + i) * 16) % h; fx.globalAlpha = .12 + .08 * Math.sin(now * .001 + i); fx.fillStyle = '#b9a8ff'; fx.fillRect(x, y, 2, 2); } }
    fx.restore();
  }
  let last = 0, raf = 0;
  function animate(now) { if (!last) last = now; const dt = Math.min(.04, Math.max(0, (now - last) / 1000)); last = now; drawFx(dt, now); raf = requestAnimationFrame(animate); }
  if (canvas && !(reducedQuery && reducedQuery.matches)) raf = requestAnimationFrame(animate);

  if (canvas) {
    canvas.addEventListener('pointermove', e => { const p = localPoint(e); pointer.x = p.x; pointer.y = p.y; pointer.active = true; }, { passive: true });
    canvas.addEventListener('pointerleave', () => { pointer.active = false; }, { passive: true });
    canvas.addEventListener('pointerdown', e => { const p = localPoint(e); lastInput = performance.now(); burst(p.x, p.y, '#b9a5ff', 6); playTone('tap'); setMood('casting', 'NICE MOVE'); setTimeout(() => { if (mood === 'casting') setMood('idle'); }, 430); }, { passive: true });
  } else { wrap.addEventListener('pointerdown', e => { const r=wrap.getBoundingClientRect(); lastInput=performance.now(); burst(e.clientX-r.left,e.clientY-r.top,'#b9a5ff',6); playTone('tap'); }, { passive: true });
  }
  window.addEventListener('keydown', e => { if (!e.repeat) { lastInput = performance.now(); if (e.key === ' ' || e.key.startsWith('Arrow')) playTone('tap'); } }, { passive: true });
  document.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; b.classList.add('pv-pressed'); setTimeout(() => b.classList.remove('pv-pressed'), 170); if (!b.classList.contains('pv-tool')) playTone('tap'); }, true);

  dock.querySelector('.pv-fx-toggle').addEventListener('click', () => { prefs.fx = !prefs.fx; safeWrite('prefs', prefs); notify('VISUAL FX ' + (prefs.fx ? 'ON' : 'OFF')); if (!prefs.fx) { particles.length = 0; rings.length = 0; labels.length = 0; } });
  dock.querySelector('.pv-sound-toggle').addEventListener('click', () => { prefs.sound = !prefs.sound; safeWrite('prefs', prefs); dock.querySelector('.pv-sound-toggle small').textContent = prefs.sound ? 'ON' : 'OFF'; notify('SOUND ' + (prefs.sound ? 'ON' : 'OFF')); if (prefs.sound) playTone('win'); });
  const startButton = document.getElementById('start');
  const restartButton = document.getElementById('restart');
  [startButton, restartButton].filter(Boolean).forEach(btn => btn.addEventListener('click', () => { data.plays = (Number(data.plays) || 0) + (btn === startButton ? 1 : 0); persist(); setMood('happy', 'LET\'S PLAY'); }, true));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      const pause = document.getElementById('pause');
      if (pause && !hiddenPauseUsed) { hiddenPauseUsed = true; pause.click(); notify('GAME PAUSED · APP HIDDEN'); }
    } else hiddenPauseUsed = false;
  });
  window.addEventListener('pagehide', () => { persist(); if (audio && audio.state !== 'closed') audio.close().catch(() => {}); });

  const api = {
    gameId, burst, floatText, shake, notify, setMood, setCombo, setLevel, setQuest, completeQuest, unlock, updateBest,
    addTokens(n = 1) { data.tokens = (Number(data.tokens) || 0) + Math.max(0, Math.floor(n)); persist(); },
    get best() { return Number(data.best) || 0; },
    get tokens() { return Number(data.tokens) || 0; },
    get fxEnabled() { return !!prefs.fx; },
    tone: playTone,
    point(x, y) { return { x: Number(x) || 0, y: Number(y) || 0 }; },
    resize: resizeFx
  };
  window.PlayverseGameFeel = api;
  if (!document.getElementById('pv-gamefeel-keyframes')) { const s = document.createElement('style'); s.id = 'pv-gamefeel-keyframes'; s.textContent = '@keyframes pvGameShake{0%,100%{transform:translate(0,0)}20%{transform:translate(calc(var(--pv-shake)*-1),1px)}40%{transform:translate(var(--pv-shake),-1px)}60%{transform:translate(calc(var(--pv-shake)*-.5),1px)}80%{transform:translate(calc(var(--pv-shake)*.45),0)}}.pv-pressed{transform:translateY(1px) scale(.98)!important}'; document.head.appendChild(s); }
})();
