// node both.js <ox2 dir> <page> <cards> <names.json> <out.json> : every effect that BOTH readers can read is played with the one and with the other on the same table; what comes out differently is listed
const fs = require('fs'), path = require('path'); const [,, D, html, cardsFile, namesF, outF] = process.argv; process.chdir(D);
const { load } = require(path.join(D, 'env.js')); const g = load(html, '', cardsFile);
process.on('unhandledRejection', e => { (g.__errs = g.__errs || []).push(String(e && e.stack || e)); });
g.setTimeout = (f, ms) => { setTimeout(() => { try { f(); } catch (e) { (g.__errs = g.__errs || []).push(String(e.stack)); } }, 0); return 1; };
g.__errs = []; g.console = { log() {}, warn() {}, info() {}, debug() {}, error: (...a) => g.__errs.push(a.map(x => x && x.stack || String(x)).join(' ').slice(0, 600)), tail: () => '' };
g.__run(require(path.join(D, 'setup.js')), 'play-setup');
g.__run(fs.readFileSync(path.join(__dirname, 'in.js'), 'utf8'), 'both-in');
(async () => {
  const names = JSON.parse(fs.readFileSync(namesF, 'utf8')), out = []; let n = 0, same = 0;
  for (const nm of names) {
    fs.writeFileSync(outF + '.at', nm); let l = []; try { l = g.textsOf(nm); } catch (e) { out.push([nm, '', { exc: String(e.stack).slice(0, 300) }]); continue; }
    for (const t of l) { const r = []; for (const f of [0, 1]) { let q; try { q = await Promise.race([g.playBoth(nm, t, f), new Promise(z => setTimeout(() => z({ st: 'STUCK' }), 8000))]); } catch (e) { q = { st: 'EXC ' + String(e && e.stack || e).slice(0, 300) }; } r.push(q); } n++;
      const d = []; if (r[0].st !== r[1].st) d.push('state: ' + r[0].st + ' | ' + r[1].st); else for (const k of ['now', 'next', 'round']) { const a = r[0][k] || [], b = r[1][k] || [], A = a.filter(x => !b.includes(x)), B = b.filter(x => !a.includes(x)); if (A.length || B.length) { d.push(k + ': OLD ' + A.slice(0, 5).join(' ; ') + '  | NEW ' + B.slice(0, 5).join(' ; ')); break; } }
      if (d.length) out.push([nm, t, d, r[0].log, r[1].log, r[0].ask, r[1].ask]); else same++; }
    if (out.length % 5 === 0) fs.writeFileSync(outF, JSON.stringify({ n, same, out }));
  }
  fs.writeFileSync(outF, JSON.stringify({ n, same, out, end: 1 })); process.exit(0);
})();
