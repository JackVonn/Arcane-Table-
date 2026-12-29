
// node audit.js <page.html> <cards.js> <q> [badfile]
const { load } = require('./env.js'), fs = require('fs'), path = require('path');
const [,, html, cards, Q, badf] = process.argv; const t0 = Date.now();
const g = load(html, '', cards); let out = '';
g.__bad = [];
let la = fs.readFileSync(path.join(__dirname, '..', 'tests', 'lib-audit.js'), 'utf8').replace(/\r\n/g, '\n');
la = la.replace("return pr; } catch (er)", "if (pr.manual.length) window.__bad.push([curCard, curRank, e, pr.manual]); return pr; } catch (er)").replace("let curCard = '',", "let curRank = 0, curCard = '',").replace("curCard = c.name;", "curCard = c.name; curRank = c.rank || 99999;");
g.addEventListener = (e, f) => f(); g.setTimeout = f => { f(); return 0; }; g.location.search = '?q=' + Q;
g.document.body = new Proxy({}, { get: (t, k) => k === 'insertAdjacentHTML' ? (p, h) => { out += h; } : () => {} });
g.esc = s => s;
g.__run(la.replace(/esc\(out\.join/, '(out.join'), 'lib-audit.js');
if (badf) fs.writeFileSync(badf, JSON.stringify(g.__bad));
process.stdout.write(out.replace('<pre id="testout">', '').replace(/\nEND<\/pre>/, '') + '\n[' + (Date.now() - t0) + ' ms]\n');
