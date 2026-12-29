// node lib-scan.js <ox2 dir> <page> <cards> <code.js> <out.json> <i> <n> : runs code.js (defines scanCard(name, card) which may return a list) over every n-th card of the library
const fs = require('fs'), path = require('path'); const [,, D, html, cardsFile, codeF, outF, i, n] = process.argv; process.chdir(D);
const { load } = require(path.join(D, 'env.js')); const g = load(html, '', cardsFile);
process.on('unhandledRejection', () => {}); g.console = { log() {}, warn() {}, info() {}, debug() {}, error() {}, tail: () => '' };
g.__run(require(path.join(D, 'setup.js')), 'play-setup'); g.__run(fs.readFileSync(path.join(__dirname, 'pre.js'), 'utf8') + '\n' + fs.readFileSync(codeF, 'utf8'), 'scan-code');
const names = g.scanNames(), out = [], errs = []; const t0 = Date.now();
for (let k = +i; k < names.length; k += +n) { try { const r = g.scanOne(names[k]); if (r && r.length) out.push(...r); } catch (e) { errs.push(names[k] + ': ' + String(e && e.message || e).slice(0, 160)); } if ((k - i) / n % 400 === 0) fs.writeFileSync(outF + '.at', String(k)); }
fs.writeFileSync(outF, JSON.stringify({ out, errs, ms: Date.now() - t0 })); process.exit(0);
