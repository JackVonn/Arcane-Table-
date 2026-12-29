
const { load } = require('./env.js'), fs = require('fs'), path = require('path');
const [,, html, cards, badf, N] = process.argv;
const ox = ['p1','p2','p3','p4','p9'].map(f => fs.readFileSync(path.join(__dirname, f + '.js'), 'utf8')).join('\n');
const g = load(html, ox + '\n;globalThis.OX = OX;', cards);
const bad = JSON.parse(fs.readFileSync(badf, 'utf8')); const U = [...new Set(bad.map(b => b[2]))]; const step = Math.floor(U.length / +N);
g.__U = U.filter((_, i) => i % step === 0);
g.__perf = performance;
const out = g.__run("(() => { const t = []; for (const e of __U) { const a = __perf.now(); try { OX.parse(e); } catch (x) {} t.push([__perf.now() - a, e]); } t.sort((a, b) => b[0] - a[0]); return JSON.stringify({ sum: t.reduce((s, q) => s + q[0], 0), top: t.slice(0, 10) }); })()");
console.log(out);
