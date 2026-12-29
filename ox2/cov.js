
// node cov.js page cards badjson [mode] : how much of what is left the new reader can read
const { load } = require('./env.js'), fs = require('fs'), path = require('path');
const [,, html, cards, badf, shard, nsh] = process.argv, t0 = Date.now();
if (shard == null) { const cp = require('child_process'), N = +process.env.JOBS || 5; let done = 0; const parts = [];
  for (let i = 0; i < N; i++) { const c = cp.spawn(process.execPath, [__filename, html, cards, badf, i, N], { stdio: ['ignore', 'ignore', 'pipe'] }); let er = ''; c.stderr.on('data', d => er += d); c.on('exit', code => { if (code) console.log('shard', i, code, er.slice(0, 1500)); parts[i] = code ? [] : JSON.parse(fs.readFileSync(path.join(path.dirname(badf), 'cov-part' + i + '.json'), 'utf8')); if (++done === N) fin(parts.flat()); }); }
} else { work(+shard, +nsh); }
function fin(rows) { let ok = 0, okp = 0, pop = 0, err = 0; const B = new Map();
  for (const [r, e, c, rk] of rows) { if (rk <= 3000) pop++; if (r[0] === 1) { ok++; if (rk <= 3000) okp++; } else if (r[0] === 2) { err++; const k = 'ERR ' + r[1]; const v = B.get(k) || [0, 0, c]; v[0]++; B.set(k, v); } else for (const b of r[1]) { const v = B.get(b) || [0, 0, c]; v[0]++; if (rk <= 3000) v[1]++; B.set(b, v); } }
  console.log('effects', rows.length, 'read', ok, (100 * ok / rows.length).toFixed(1) + '%', 'popular', okp + '/' + pop, 'errors', err, 'ms', Date.now() - t0);
  fs.writeFileSync(path.join(path.dirname(badf), 'cov-bad.json'), JSON.stringify([...B].sort((a, b) => (b[1][0] + 3 * b[1][1]) - (a[1][0] + 3 * a[1][1]))));
  fs.writeFileSync(path.join(path.dirname(badf), 'cov-ok.json'), JSON.stringify(rows.map(([r, e, c, rk, n]) => [r[0], e, c, rk, n])));
}
function work(sh, nn) {

const g = load(html, '', cards);
const bad = JSON.parse(fs.readFileSync(badf, 'utf8')), uniq = new Map();
for (const [c, r, e] of bad) { const v = uniq.get(e); if (!v) uniq.set(e, { c, r, n: 1 }); else { v.n++; if (r < v.r) { v.r = r; v.c = c; } } }
g.__U = [...uniq].map(([e, v]) => [e, v.c, v.r, v.n]).filter((_, i) => i % nn === sh);
const res = JSON.parse(g.__run("OX_ON = true; JSON.stringify(__U.map(([e,c,r,n]) => { try { const p = OX.parse(e); return p.l ? [1] : [0, p.bad]; } catch (x) { return [2, String(x.stack).slice(0, 300)]; } }))"));
fs.writeFileSync(path.join(path.dirname(badf), 'cov-part' + sh + '.json'), JSON.stringify(res.map((r, i) => [r, ...g.__U[i]])));
process.exit(0);
}
