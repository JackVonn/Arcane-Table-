// node merge.js <ox-src> <pristine page> <outdir> [part,part…]: puts all parts into one page. Every part's edits are taken as a difference to the common core, word by word, and laid over each other;
// only where two parts changed the very same words is there a conflict (written to conflicts.json; the first one's version is kept, unless resolve.json in outdir says otherwise)
const fs = require('fs'), path = require('path'), cp = require('child_process');
const [,, D, from, out, which] = process.argv; fs.mkdirSync(out, { recursive: true });
const rd = f => fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n'), norm = s => String(s).replace(/\r\n/g, '\n'), EXT = path.join(D, 'ext');
const names = which ? which.split(',') : fs.readdirSync(EXT).filter(n => fs.statSync(path.join(EXT, n)).isDirectory()).sort();
const P = ['p1', 'p2', 'p3', 'p4', 'x1', 'p5', 'p6', 'x2', 'x4', 'p9', 'x3'], T0 = {}; for (const p of P) T0[p] = rd(path.join(D, p + '.js')).trimEnd();
const log = []; let miss = 0; const NL = '¶NL¶';
const once = (s, a, b, what) => { const n = s.split(a).length - 1; if (n !== 1) { miss++; log.push('ANCHOR x' + n + ' in ' + what + ': ' + JSON.stringify(a.slice(0, 200))); return s; } return s.split(a).join(b); };
let H0 = rd(from); for (const [a, b] of require(path.join(D, 'hooks.js'))) H0 = once(H0, norm(a), norm(b), 'hooks.js');
const tok = s => s.match(/\n|[A-Za-z0-9_$]+|[ \t]+|[^A-Za-z0-9_$\s]|\s/g).map(t => t === '\n' ? NL : t).join('\n') + '\n', untok = s => s.replace(/\n$/, '').split('\n').map(t => t === NL ? '\n' : t).join('');
const confl = []; let RES = []; try { RES = JSON.parse(fs.readFileSync(path.join(out, 'resolve.json'), 'utf8')); } catch (e) {}
const merge = (ours, base, theirs, what) => { if (theirs === base) return ours; if (ours === base) return theirs; const f = k => path.join(out, 'm-' + k + '.txt'); fs.writeFileSync(f('o'), tok(ours)); fs.writeFileSync(f('b'), tok(base)); fs.writeFileSync(f('t'), tok(theirs));
  const r = cp.spawnSync('git', ['merge-file', '-p', '--diff3', '-L', 'OURS', '-L', 'BASE', '-L', 'THEIRS', f('o'), f('b'), f('t')], { encoding: 'utf8', maxBuffer: 1 << 30 }); if (r.status < 0 || r.status > 127 || r.stdout == null) throw new Error('merge ' + what + ' ' + r.status + ' ' + r.stderr);
  const L = r.stdout.split('\n'); if (L[L.length - 1] === '') L.pop(); const res = []; let m = null;
  for (let i = 0; i < L.length; i++) { const l = L[i];
    if (l === '<<<<<<< OURS') { m = { o: [], b: [], t: [], k: 'o' }; continue; } if (m && l === '||||||| BASE') { m.k = 'b'; continue; } if (m && l === '=======' && m.k === 'b') { m.k = 't'; continue; }
    if (m && l === '>>>>>>> THEIRS') { const J = a => a.length ? untok(a.join('\n') + '\n') : '', c = { n: confl.length, what, ours: J(m.o), base: J(m.b), theirs: J(m.t), ctx: J(res.slice(-60)), after: J(L.slice(i + 1, i + 40)) }; let pick = null;
      if (c.base === '') pick = c.ours + c.theirs; if (c.ours === c.theirs) pick = c.ours; const rs = RES.find(q => q.what === what && q.base === c.base && q.ours === c.ours && q.theirs === c.theirs); if (rs) { pick = rs.pick; c.done = 1; } c.auto = pick != null && !rs ? 1 : 0; confl.push(c);
      const v = pick != null ? pick : c.ours; if (v !== '') res.push(...tok(v).replace(/\n$/, '').split('\n')); m = null; continue; }
    if (m) m[m.k].push(l); else res.push(l); }
  return untok(res.join('\n')); };
const T = { ...T0 }; let H = H0; const add = { grammar: '', runtime: '', page: '' };
for (const n of names) { const d = path.join(EXT, n), has = f => fs.existsSync(path.join(d, f)), T1 = { ...T0 }; let H1 = H0;
  if (has('patch.js')) for (const [f0, a, b] of require(path.join(d, 'patch.js'))) { const f = f0.replace(/\.js$/, ''); T1[f] = once(T1[f], norm(a), norm(b), n + '/patch.js ' + f); }
  if (has('hooks.js')) for (const [a, b] of require(path.join(d, 'hooks.js'))) H1 = once(H1, norm(a), norm(b), n + '/hooks.js');
  for (const p of P) T[p] = merge(T[p], T0[p], T1[p], n + ' ' + p); H = merge(H, H0, H1, n + ' page');
  for (const k in add) if (has(k + '.js')) add[k] += '\n/* ' + n + ' */\n' + rd(path.join(d, k + '.js')).trimEnd(); }
const parts = [T.p1, T.p2, T.p3, T.p4, T.x1 + add.grammar, T.p5, T.p6, T.x2, T.x4 + add.runtime, T.p9, T.x3 + add.page].join('\n') + '\n';
const mark = '\n/* ---------- The stack and priority (rule 117) ---------- */'; if (H.split(mark).length !== 2) log.push('THE PLACE IN THE PAGE IS NOT THERE'); H = H.replace(mark, () => '\n' + parts + mark);
fs.writeFileSync(path.join(out, 'page.html'), H.replace(/\n/g, '\r\n')); fs.writeFileSync(path.join(out, 'conflicts.json'), JSON.stringify(confl)); fs.writeFileSync(path.join(out, 'parts.json'), JSON.stringify(T));
let syn = 'ok'; try { new (require('vm').Script)(H.slice(H.indexOf('\n<script>\n') + 10, H.lastIndexOf('\n</script>'))); } catch (e) { syn = 'SYNTAX ERROR: ' + String(e.stack).split('\n').slice(0, 6).join('\n').slice(0, 900); }
console.log('parts ' + names.join(',') + ' | edits that do not fit their own core: ' + miss + ' | conflicts: ' + confl.filter(c => !c.done && !c.auto).length + ' open, ' + confl.filter(c => c.auto).length + ' side by side, ' + confl.filter(c => c.done).length + ' settled | ' + H.length + ' | ' + syn); for (const l of log.slice(0, 60)) console.log(l);
