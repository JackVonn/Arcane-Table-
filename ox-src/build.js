
// node build.js <pristine page> <out page> [crlf|lf] [ext,ext…|all|none]: puts the reader, and the parts in ext/<name>/, into the page
//   ext/<name>/grammar.js  more wordings (after x1.js; inside the reader)      ext/<name>/runtime.js  how they are carried out (after x4.js; inside the reader)
//   ext/<name>/page.js     code of the page itself (after the reader)          ext/<name>/hooks.js    module.exports = [[old, new], …] exact edits of the page
//   ext/<name>/patch.js    module.exports = [['p4', old, new], …] exact edits of the reader's own files
const fs = require('fs'), path = require('path'), D = __dirname, rd = f => fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
const [,, from, to, eol = 'crlf', which = 'all'] = process.argv;
const EXT = path.join(D, 'ext'), names = !fs.existsSync(EXT) || which === 'none' ? [] : which === 'all' ? fs.readdirSync(EXT).sort() : which.split(',').filter(n => fs.existsSync(path.join(EXT, n)));
const T = {}; for (const p of ['p1', 'p2', 'p3', 'p4', 'x1', 'p5', 'p6', 'x2', 'x4', 'p9', 'x3']) T[p] = rd(path.join(D, p + '.js')).trimEnd();
let h = rd(from), bad = 0;
const once = (s, a, b, what) => { const n = s.split(a).length - 1; if (n !== 1) { bad++; console.log('ANCHOR x' + n + ' in ' + what + ': ' + JSON.stringify(a.slice(0, 160))); return s; } return s.split(a).join(b); };
const norm = s => String(s).replace(/\r\n/g, '\n');
for (const [a, b] of require('./hooks.js')) h = once(h, norm(a), norm(b), 'hooks.js');
const add = { grammar: '', runtime: '', page: '' };
for (const n of names) {
  const d = path.join(EXT, n), has = f => fs.existsSync(path.join(d, f));
  if (has('patch.js')) for (const [f, a, b] of require(path.join(d, 'patch.js'))) T[f.replace(/\.js$/, '')] = once(T[f.replace(/\.js$/, '')], norm(a), norm(b), n + '/patch.js ' + f);
  if (has('hooks.js')) for (const [a, b] of require(path.join(d, 'hooks.js'))) h = once(h, norm(a), norm(b), n + '/hooks.js');
  for (const k in add) if (has(k + '.js')) add[k] += '\n' + rd(path.join(d, k + '.js')).trimEnd();
}
const parts = [T.p1, T.p2, T.p3, T.p4, T.x1 + add.grammar, T.p5, T.p6, T.x2, T.x4 + add.runtime, T.p9, T.x3 + add.page].join('\n') + '\n';
h = once(h, '\n/* ---------- The stack and priority (rule 117) ---------- */', '\n' + parts + '\n/* ---------- The stack and priority (rule 117) ---------- */', 'the place in the page');
if (bad) { console.log('NOT BUILT: ' + bad + ' edits did not fit'); process.exit(1); }
fs.writeFileSync(to, eol === 'lf' ? h : h.replace(/\n/g, '\r\n'));
try { new (require('vm').Script)(h.slice(h.indexOf('\n<script>\n') + 10, h.lastIndexOf('\n</script>'))); } catch (e) { console.log('SYNTAX ERROR: ' + String(e.stack).split('\n').slice(0, 6).join('\n')); process.exit(1); }
console.log('built', h.length, parts.length, 'with [' + names.join(', ') + ']');
