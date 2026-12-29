// Loads the game's own script in Node with a stand-in page, so the text reader can be tried on every card in seconds.
const fs = require('fs'), vm = require('vm'), path = require('path');
function load(html, extra, cardsFile) {
  const page = fs.readFileSync(html, 'utf8').replace(/\r\n/g, '\n'), a = page.indexOf('\n<script>\n') + 10, b = page.lastIndexOf('\n</script>');
  const code = page.slice(a, b);
  const mk = tag => {
    const store = { tagName: String(tag || 'div').toUpperCase(), style: {}, dataset: {}, children: [], childNodes: [], value: '', checked: false, textContent: '', innerHTML: '', className: '', scrollTop: 0, scrollHeight: 0, offsetWidth: 100, offsetHeight: 100, clientWidth: 1000, clientHeight: 800 };
    store.classList = { add() {}, remove() {}, toggle() {}, contains() { return false; } };
    const fn = function () {};
    return new Proxy(fn, {
      get(t, k) { if (k in store) return store[k]; if (k === Symbol.toPrimitive) return () => ''; if (k === Symbol.iterator) return function* () {}; if (k === 'then') return undefined;
        if (k === 'getBoundingClientRect') return () => ({ left: 0, top: 0, right: 100, bottom: 100, width: 100, height: 100, x: 0, y: 0 });
        if (k === 'querySelectorAll' || k === 'getElementsByTagName' || k === 'getClientRects' || k === 'getAnimations') return () => [];
        if (k === 'querySelector' || k === 'closest' || k === 'nextElementSibling' || k === 'previousElementSibling') return k === 'querySelector' ? () => null : k === 'closest' ? () => null : null;
        if (k === 'parentNode' || k === 'parentElement') return null;
        if (k === 'getContext') return () => mk('ctx');
        if (k === 'getAttribute') return () => null; if (k === 'hasAttribute' || k === 'contains' || k === 'matches') return () => false;
        if (typeof k === 'string' && /^on/.test(k)) return null;
        return () => undefined; },
      set(t, k, v) { store[k] = v; return true; }, has(t, k) { return k in store; } });
  };
  const els = new Map(), el = id => { if (!els.has(id)) els.set(id, mk('div')); return els.get(id); };
  const ls = new Map();
  const g = {
    console: { ...console, warn() {} }, setTimeout: () => 0, clearTimeout: () => {}, setInterval: () => 0, clearInterval: () => {}, requestAnimationFrame: () => 0, cancelAnimationFrame: () => {}, queueMicrotask,
    performance: { now: () => 0 }, URLSearchParams, URL, TextEncoder, TextDecoder, crypto: globalThis.crypto, structuredClone, atob, btoa, Blob, AbortController,
    localStorage: { getItem: k => ls.has(k) ? ls.get(k) : null, setItem: (k, v) => ls.set(k, String(v)), removeItem: k => ls.delete(k), clear: () => ls.clear(), key: () => null, length: 0 },
    navigator: { userAgent: 'node', clipboard: {}, language: 'en', onLine: false, serviceWorker: undefined }, location: { search: '', hash: '', href: 'file:///x', protocol: 'file:', host: '', origin: 'null', pathname: '/x', reload() {} }, history: { replaceState() {}, pushState() {} },
    matchMedia: () => ({ matches: false, addEventListener() {}, addListener() {} }), getComputedStyle: () => new Proxy({}, { get: () => '' }), innerWidth: 1400, innerHeight: 900, devicePixelRatio: 1,
    fetch: () => new Promise(() => {}), indexedDB: undefined, Image: function () { return mk('img'); }, Audio: function () { return mk('audio'); }, WebSocket: function () { return mk(); }, EventSource: function () { return mk(); },
    ResizeObserver: function () { return { observe() {}, disconnect() {}, unobserve() {} }; }, MutationObserver: function () { return { observe() {}, disconnect() {}, takeRecords() { return []; } }; }, IntersectionObserver: function () { return { observe() {}, disconnect() {} }; },
    alert() {}, confirm: () => true, prompt: () => null, scrollTo() {}, open() {}, close() {}, focus() {}, addEventListener() {}, removeEventListener() {}, dispatchEvent() {}, postMessage() {}, Event: function () {}, CustomEvent: function () {}, Node: function () {}, Element: function () {}, HTMLElement: function () {}, Option: function () { return mk('option'); }, speechSynthesis: undefined, screen: { width: 1400, height: 900 },
  };
  g.document = new Proxy({ body: mk('body'), documentElement: mk('html'), head: mk('head'), activeElement: null, hidden: false, visibilityState: 'visible', title: '', cookie: '', readyState: 'complete', fonts: { ready: new Promise(() => {}), load: () => new Promise(() => {}) },
    getElementById: id => el(id), querySelector: s => el(s), querySelectorAll: () => [], getElementsByClassName: () => [], getElementsByTagName: () => [], createElement: t => mk(t), createElementNS: (n, t) => mk(t), createTextNode: () => mk('t'), createDocumentFragment: () => mk('f'), addEventListener() {}, removeEventListener() {}, hasFocus: () => true, execCommand() {}, elementFromPoint: () => null,
    scripts: [{ textContent: code }] }, { get: (t, k) => k in t ? t[k] : (typeof k === 'string' && /^on/.test(k) ? null : undefined), set: (t, k, v) => { t[k] = v; return true; } });
  g.window = g; g.self = g; g.globalThis = g; g.top = g; g.parent = g;
  vm.createContext(g);
  if (cardsFile) vm.runInContext(fs.readFileSync(cardsFile, 'utf8'), g, { filename: 'cards.js' });
  vm.runInContext(code + '\n;' + (extra || ''), g, { filename: 'page.js' });
  g.__run = (js, name) => vm.runInContext(js, g, { filename: name || 'run.js' });
  return g;
}
module.exports = { load };
