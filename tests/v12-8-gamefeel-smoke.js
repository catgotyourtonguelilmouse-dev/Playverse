'use strict';
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const source = fs.readFileSync(path.join(__dirname, '../assets/js/playverse-gamefeel.js'), 'utf8');

class MockElement {
  constructor(tag = 'div') {
    this.tagName = tag.toUpperCase(); this.children = []; this.parentNode = null; this.listeners = {};
    this.style = { position: '', cssText: '', setProperty() {} }; this.dataset = {}; this.attributes = {};
    this.className = ''; this.textContent = ''; this.id = ''; this.offsetWidth = 0;
    this.clientWidth = 720; this.clientHeight = 440; this._queries = new Map();
    this.classList = { add: (...v) => { this._classes = new Set([...(this._classes || []), ...v]); },
      remove: (...v) => { this._classes = this._classes || new Set(); v.forEach(x => this._classes.delete(x)); },
      contains: v => (this._classes || new Set()).has(v) };
  }
  appendChild(node) { if (node.parentNode) node.parentNode.removeChild(node); this.children.push(node); node.parentNode = this; return node; }
  insertBefore(node, ref) { if (node.parentNode) node.parentNode.removeChild(node); const i = ref ? this.children.indexOf(ref) : -1; if (i < 0) this.children.push(node); else this.children.splice(i, 0, node); node.parentNode = this; return node; }
  removeChild(node) { const i = this.children.indexOf(node); if (i >= 0) this.children.splice(i, 1); node.parentNode = null; }
  remove() { if (this.parentNode) this.parentNode.removeChild(this); }
  get nextSibling() { if (!this.parentNode) return null; const a = this.parentNode.children, i = a.indexOf(this); return a[i + 1] || null; }
  addEventListener(type, fn) { (this.listeners[type] ||= []).push(fn); }
  setAttribute(k, v) { this.attributes[k] = String(v); }
  getBoundingClientRect() { return { left: 0, top: 0, width: 720, height: 440 }; }
  querySelector(sel) { if (!this._queries.has(sel)) this._queries.set(sel, new MockElement('span')); return this._queries.get(sel); }
  getContext() { return {}; }
}

function runCase(kind) {
  const body = new MockElement('body'), head = new MockElement('head'), host = new MockElement('section');
  let canvas = null;
  if (kind === 'canvas') { canvas = new MockElement('canvas'); canvas.width = 720; canvas.height = 440; host.appendChild(canvas); }
  body.appendChild(host);
  const ids = new Map();
  const document = {
    body, head, hidden: false, title: 'Test Game · Playverse',
    querySelector(sel) { if (sel === 'canvas') return canvas; if (sel === '.board-shell, .stage, .board') return kind === 'dom' ? host : null; if (sel === '.panel') return null; return null; },
    createElement(tag) { return new MockElement(tag); },
    getElementById(id) { return ids.get(id) || null; },
    addEventListener() {}
  };
  const originalAppendHead = head.appendChild.bind(head);
  head.appendChild = node => { if (node.id) ids.set(node.id, node); return originalAppendHead(node); };
  const local = new Map();
  const window = { matchMedia: () => ({ matches: false }), addEventListener() {} };
  const context = {
    window, document, location: { pathname: `/games/${kind}-test/index.html` },
    localStorage: { getItem: k => local.has(k) ? local.get(k) : null, setItem: (k, v) => local.set(k, v) },
    performance: { now: () => 100 }, Date, Math, JSON,
    requestAnimationFrame: () => 1, cancelAnimationFrame() {},
    setTimeout, clearTimeout, console
  };
  window.document = document;
  vm.runInNewContext(source, context, { filename: 'playverse-gamefeel.js' });
  const api = window.PlayverseGameFeel;
  if (!api) throw new Error(`${kind}: shared API was not installed`);
  api.setMood('happy'); api.setCombo(4); api.setQuest('Collect stars', 1, 3);
  api.updateBest(42); api.addTokens(2); api.unlock('smoke-test', 'Smoke Test');
  api.burst(110, 100, '#a98aff', 5); api.floatText(110, 100, '+10');
  if (!body.children.some(n => n.className === 'pv-feel-toast')) throw new Error(`${kind}: feedback toast missing`);
  const dockParent = kind === 'canvas' ? host : body;
  if (!dockParent.children.some(n => n.className === 'pv-runtime-dock')) throw new Error(`${kind}: companion dock missing`);
  const saved = [...local.values()].map(v => JSON.parse(v));
  if (!saved.some(v => v.best === 42 && v.tokens === 2 && v.achievements.includes('smoke-test'))) throw new Error(`${kind}: local progress did not persist`);
  console.log(`PASS shared GameFeel initializes for ${kind}-based game, renders companion/feedback, and persists local progression`);
}
runCase('canvas');
runCase('dom');
