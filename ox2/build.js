
// node build.js <base page> <out page> [crlf|lf] [name,name…|all|none]: lays the parts in ext/<name>/ on the base page
//   ext/<name>/fix.js      module.exports = [[old, new, why], …] exact edits of the page (each old text exactly once, the reader included)
//   ext/<name>/grammar.js  more wordings (inside the reader, after all others)      ext/<name>/runtime.js  how they are carried out (inside the reader)      ext/<name>/page.js  code of the page itself
const fs = require('fs'), path = require('path'), D = __dirname, rd = f => fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
const [,, from, to, eol = 'crlf', which = 'all'] = process.argv, EXT = path.join(D, 'ext');
const names = which === 'none' ? [] : which === 'all' ? fs.readdirSync(EXT).sort() : which.split(',').filter(n => fs.existsSync(path.join(EXT, n)));
let h = rd(from), bad = 0; const norm = s => String(s).replace(/\r\n/g, '\n'), add = { grammar: '', runtime: '', page: '' };
const once = (s, a, b, what) => { const n = s.split(a).length - 1; if (n !== 1) { bad++; console.log('ANCHOR x' + n + ' in ' + what + ': ' + JSON.stringify(a.slice(0, 200))); return s; } return s.split(a).join(b); };
for (const n of names) { const d = path.join(EXT, n), has = f => fs.existsSync(path.join(d, f)); if (has('fix.js')) for (const [a, b] of require(path.join(d, 'fix.js'))) h = once(h, norm(a), norm(b), n + '/fix.js'); for (const k in add) if (has(k + '.js')) add[k] += '\n/* ' + n + ' */\n' + (k === 'grammar' ? "OXR.cur = '" + n + "';\n" : '') + rd(path.join(d, k + '.js')).trimEnd() + '\n'; }
h = once(h, '\n/*@GRAMMAR@*/\n', add.grammar + '\n/*@GRAMMAR@*/\n', 'base'); h = once(h, '\n/*@RUNTIME@*/', add.runtime + '\n/*@RUNTIME@*/', 'base'); h = once(h, '\n/*@PAGE@*/', add.page + '\n/*@PAGE@*/', 'base'); h = once(h, "/*@NAMES@*/]", names.map(n => ", '" + n + "'").join('') + "/*@NAMES@*/]", 'base');
if (bad) { console.log('NOT BUILT: ' + bad + ' edits did not fit'); process.exit(1); }
fs.writeFileSync(to, eol === 'lf' ? h : h.replace(/\n/g, '\r\n'));
try { new (require('vm').Script)(h.slice(h.indexOf('\n<script>\n') + 10, h.lastIndexOf('\n</script>'))); } catch (e) { console.log('SYNTAX ERROR: ' + String(e.stack).split('\n').slice(0, 6).join('\n')); process.exit(1); }
console.log('built', h.length, 'with [' + names.join(', ') + ']');
