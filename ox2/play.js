
// node play.js <page> <cards> <listfile.json> [from] [to]: carries out each effect of the list on a busy table and tells what happened
const fs = require('fs'), { load } = require('./env.js');
const [,, html, cardsFile, listFile, from = '0', to = '1e9', mode = 'text'] = process.argv;
const g = load(html, '', cardsFile);
process.on('unhandledRejection', e => { (g.__errs = g.__errs || []).push(String(e && e.stack || e)); });
g.setTimeout = (f, ms) => { const t = setTimeout(() => { try { f(); } catch (e) { (g.__errs = g.__errs || []).push(String(e.stack)); } }, 0); return 1; };
g.__errs = []; g.console = { log() {}, warn() {}, info() {}, debug() {}, error: (...a) => g.__errs.push(a.map(x => x && x.stack || String(x)).join(' ').slice(0, 600)), tail: () => '' };
g.__run(require('./setup.js'), 'play-setup');
if (process.env.OXTRACE) g.__run("for (const k of Object.keys(OX.TEST.A)) { const f = OX.TEST.A[k]; OX.TEST.A[k] = async function (X, n, m) { LOGS.push('> ' + k + ' it=' + X.it + ' those=' + X.those + ' pile=' + X.pile + ' did=' + X.did + ' n=' + X.n); return f.call(this, X, n, m); }; }");
(async () => {
  const list = JSON.parse(fs.readFileSync(listFile, 'utf8')).slice(+from, +to), out = [];
  for (const [card, rank, text] of list) {
    let r; g.__run('OX.TEST.force = 0'); try { r = await Promise.race([g.playOne(card, text), new Promise(z => setTimeout(() => z({ st: 'STUCK' }), 5000))]); } catch (e) { r = { st: 'EXC', e: String(e && e.stack || e).slice(0, 700) }; }
    const again = async (rich, force) => { g.__run('RICH = ' + rich + '; OX.TEST.force = ' + force); let q; try { q = await Promise.race([g.playOne(card, text), new Promise(z => setTimeout(() => z({ st: 'STUCK' }), 9000))]); } catch (e) { q = { st: 'EXC', e: String(e && e.stack || e).slice(0, 700) }; } g.__run('RICH = 0; OX.TEST.force = 0'); return { ...q, rich, force }; };
    const quiet = q => q.st === 'notarget' || (q.st === 'ok' && !q.d.length && !q.later);
    if (r && quiet(r)) { const q = await again(1, 0); r = q; if (quiet(q) && /\b(?:if|unless|as long as)\b/i.test(text)) { const w = await again(1, 1); if (!quiet(w)) r = w; } }
    out.push([card, rank, text, r]);
  }
  fs.writeFileSync(listFile.replace(/\.json$/, '') + '-out-' + from + '.json', JSON.stringify(out));
  console.log('done', out.length); process.exit(0);
})();
