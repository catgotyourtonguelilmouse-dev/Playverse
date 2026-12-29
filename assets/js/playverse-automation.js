/* Playverse V10 local automation + motion preferences. Keep the V9 storage namespace for save compatibility. */
(function () {
  'use strict';
  const STORE = 'playverse_v9_';
  const safeRead = (key, fallback = null) => {
    try {
      const value = localStorage.getItem(STORE + key);
      return value == null ? fallback : JSON.parse(value);
    } catch (_) { return fallback; }
  };
  const safeWrite = (key, value) => {
    try { localStorage.setItem(STORE + key, JSON.stringify(value)); return true; }
    catch (_) { return false; }
  };
  const reduced = () => {
    try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }
    catch (_) { return false; }
  };
  const api = {
    get reducedMotion() { return reduced(); },
    get quality() { return safeRead('fx_quality', 'high'); },
    set quality(value) { safeWrite('fx_quality', value === 'low' ? 'low' : 'high'); },
    save(key, value) { return safeWrite('save_' + key, value); },
    load(key, fallback = null) { return safeRead('save_' + key, fallback); },
    track(game, event, detail = {}) {
      const all = safeRead('activity', []);
      all.push({ game, event, detail, at: Date.now() });
      safeWrite('activity', all.slice(-80));
      const totals = safeRead('totals', {});
      totals[game] = totals[game] || {};
      totals[game][event] = (totals[game][event] || 0) + 1;
      safeWrite('totals', totals);
    },
    pauseWhenHidden(callback) {
      if (typeof callback !== 'function') return () => {};
      const handler = () => { if (document.hidden) callback(); };
      document.addEventListener('visibilitychange', handler);
      window.addEventListener('pagehide', handler);
      return () => {
        document.removeEventListener('visibilitychange', handler);
        window.removeEventListener('pagehide', handler);
      };
    },
    clamp(value, min, max) { return Math.max(min, Math.min(max, value)); },
    easeOutCubic(t) { const x = this.clamp(t, 0, 1); return 1 - Math.pow(1 - x, 3); },
    reducedScale(value) { return reduced() ? 0 : value; }
  };
  window.PlayverseAutomation = api;
  document.documentElement.classList.toggle('pv-reduced-motion', reduced());
  if (window.matchMedia) {
    try { window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', e => document.documentElement.classList.toggle('pv-reduced-motion', e.matches)); }
    catch (_) {}
  }
})();
