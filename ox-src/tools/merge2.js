// node merge2.js <ox-src> <pristine page> <outdir> part,part,…: every part's exact edits, cut down to the words they really change, all laid on the common core at once.
// Only edits of different parts that touch the same words clash (conflicts2.json); settled ones are in <outdir>/resolve2.json as {file, base, vers:{part:text}, pick}
const fs = require('fs'), path = require('path');
const [,, D, from, out, which] = process.argv; fs.mkdirSync(out, { recursive: true });
const norm = s => String(s).replace(/\r\n/g, '\n'), rd = f => norm(fs.readFileSync(f, 'utf8')), EXT = path.join(D, 'ext'), names = which.split(',');
const P = ['p1', 'p2', 'p3', 'p4', 'x1', 'p5', 'p6', 'x2', 'x4', 'p9', 'x3'], T0 = {}; for (const p of P) T0[p] = rd(path.join(D, p + '.js')).trimEnd();
const log = []; let miss = 0;
let H0 = rd(from); for (const [a, b] of require(path.join(D, 'hooks.js'))) { const n = H0.split(norm(a)).length - 1; if (n !== 1) { miss++; log.push('CORE HOOK x' + n + ' ' + a.slice(0, 100)); continue; } H0 = H0.split(norm(a)).join(norm(b)); }
const tok = s => s.match(/[A-Za-z0-9_$]+|[ \t]+|[^A-Za-z0-9_$\s]|\s/g) || [];
// the edits of one part on one text, applied in turn (a later edit may change what an earlier one wrote): kept as pieces of the base
const diff = (A, B) => { const a = tok(A), b = tok(B); let s = 0; while (s < a.length && s < b.length && a[s] === b[s]) s++; let e = 0; while (e < a.length - s && e < b.length - s && a[a.length - 1 - e] === b[b.length - 1 - e]) e++;
  const x = a.slice(s, a.length - e), y = b.slice(s, b.length - e), n = x.length, m = y.length, len = l => l.reduce((q, t) => q + t.length, 0), at0 = len(a.slice(0, s)); if (!n && !m) return []; const whole = [{ i: at0, j: at0 + len(x), t: y.join('') }];
  if (!n || !m || n * m > 3e7) return whole; const W = m + 1, L = new Uint16Array((n + 1) * W); for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i * W + j] = x[i] === y[j] ? L[(i + 1) * W + j + 1] + 1 : Math.max(L[(i + 1) * W + j], L[i * W + j + 1]);
  const ops = []; let i = 0, j = 0, pos = at0, cur = null; const flush = () => { if (cur) { ops.push(cur); cur = null; } };
  while (i < n || j < m) { if (i < n && j < m && x[i] === y[j]) { flush(); pos += x[i].length; i++; j++; continue; } if (!cur) cur = { i: pos, j: pos, t: '' }; if (j < m && (i >= n || L[i * W + j + 1] >= L[(i + 1) * W + j])) { cur.t += y[j++]; } else { pos += x[i++].length; cur.j = pos; } } flush();
  const res = []; for (const o of ops) { const p = res[res.length - 1]; if (p && (o.i - p.j < 14 || !/[A-Za-z0-9_]{4}/.test(A.slice(p.j, o.i)))) { p.t += A.slice(p.j, o.i) + o.t; p.j = o.j; } else res.push({ ...o }); } return res; };
const atomsOf = (base, edits, what) => { // pieces: {b0,b1} unchanged base, or {b0,b1,t} replaced
  let cur = base; const segs = [{ b0: 0, b1: base.length }]; const txt = s => s.t != null ? s.t : base.slice(s.b0, s.b1);
  for (const [a0, b0] of edits) { const a = norm(a0), b = norm(b0), n = cur.split(a).length - 1; if (n !== 1) { miss++; log.push('ANCHOR x' + n + ' in ' + what + ': ' + JSON.stringify(a.slice(0, 200))); continue; } const at = cur.indexOf(a);
    for (const d of diff(a, b).reverse()) { const lo = at + d.i, hi = at + d.j; let pos = 0; const ns = []; let put = false; const ins = () => { if (!put) { put = true; ns.push({ hole: 1, t: d.t }); } };
      for (const s of segs) { const t = txt(s), s0 = pos, s1 = pos + t.length; pos = s1; if (s1 <= lo && !(s1 === lo && s.t != null && lo === hi) || s0 >= hi && !(s0 === lo && s1 === s0)) { if (s0 >= hi && s0 >= lo) ins(); ns.push(s); continue; }
        const l = Math.max(0, lo - s0), r = Math.min(t.length, hi - s0); if (s.t != null) { ns.push({ b0: s.b0, b1: s.b1, t: t.slice(0, l) + (put ? '' : d.t) + t.slice(Math.max(l, r)) }); put = true; } else { if (l > 0) ns.push({ b0: s.b0, b1: s.b0 + l }); ns.push({ b0: s.b0 + l, b1: s.b0 + Math.max(l, r), t: put ? '' : d.t }); put = true; if (r < t.length) ns.push({ b0: s.b0 + Math.max(l, r), b1: s.b1 }); } }
      ins(); for (let k = 0; k < ns.length; k++) if (ns[k].hole) { const p = ns[k - 1], bp = p ? p.b1 : 0; ns[k] = { b0: bp, b1: bp, t: d.t }; }
      segs.length = 0; segs.push(...ns); }
    cur = segs.map(txt).join(''); }
  const at = []; for (const s of segs) if (s.t != null) { const p = at[at.length - 1]; if (p && p.j === s.b0) { p.j = s.b1; p.t += s.t; } else at.push({ i: s.b0, j: s.b1, t: s.t }); }
  let chk = '', q = 0; for (const a of at) { chk += base.slice(q, a.i) + a.t; q = a.j; } chk += base.slice(q); if (chk !== cur) { miss++; log.push('PIECES DO NOT ADD UP in ' + what); } return at.filter(a => a.t !== base.slice(a.i, a.j)); };
let RES = []; try { RES = JSON.parse(fs.readFileSync(path.join(out, 'resolve2.json'), 'utf8')); } catch (e) {}
const confl = [], used = new Set(); let side = 0;
const lay = (base, byPart, file) => { const all = []; for (const [n, l] of byPart) for (const a of l) all.push({ ...a, n }); all.sort((a, b) => a.i - b.i || a.j - b.j); const groups = []; for (const a of all) { const g = groups[groups.length - 1]; if (g && (a.i < g.j || (a.i === g.j && (a.i === a.j || g.j === g.i || g.l.some(q => q.j === q.i && q.i === a.i))))) { g.l.push(a); g.j = Math.max(g.j, a.j); } else groups.push({ i: a.i, j: a.j, l: [a] }); }
  let r = '', q = 0; for (const g of groups) { r += base.slice(q, g.i); q = g.j; const parts = [...new Set(g.l.map(a => a.n))]; const ver = n => { let v = '', k = g.i; for (const a of g.l.filter(a => a.n === n)) { v += base.slice(k, a.i) + a.t; k = a.j; } return v + base.slice(k, g.j); };
    if (parts.length === 1) { r += ver(parts[0]); continue; } const vers = Object.fromEntries(parts.map(n => [n, ver(n)])), b = base.slice(g.i, g.j), vs = [...new Set(Object.values(vers))]; const k = RES.findIndex(e => e.file === file && e.base === b && JSON.stringify(e.vers) === JSON.stringify(vers));
    if (k >= 0) { used.add(k); r += RES[k].pick; continue; } if (vs.length === 1) { r += vs[0]; continue; } if (b === '') { side++; confl.push({ file, base: b, vers, auto: 1, ctx: base.slice(Math.max(0, g.i - 300), g.i), after: base.slice(g.j, g.j + 200) }); r += parts.map(n => vers[n]).join(''); continue; }
    confl.push({ file, base: b, vers, ctx: base.slice(Math.max(0, g.i - 500), g.i), after: base.slice(g.j, g.j + 300) }); r += vers[parts[0]]; }
  return r + base.slice(q); };
const eds = {}, hk = {}, add = { grammar: '', runtime: '', page: '' };
for (const n of names) { const d = path.join(EXT, n), has = f => fs.existsSync(path.join(d, f)); eds[n] = {}; if (has('patch.js')) for (const [f0, a, b] of require(path.join(d, 'patch.js'))) (eds[n][f0.replace(/\.js$/, '')] ||= []).push([a, b]); hk[n] = has('hooks.js') ? require(path.join(d, 'hooks.js')) : []; for (const k in add) if (has(k + '.js')) add[k] += '\n/* ' + n + ' */\n' + (k === 'grammar' && names.length === 9 ? "OXR.cur = '" + n + "';\n" : '') + rd(path.join(d, k + '.js')).trimEnd(); }
const T = {}; for (const p of P) T[p] = lay(T0[p], names.map(n => [n, atomsOf(T0[p], eds[n][p] || [], n + ' ' + p)]), p);
let H = lay(H0, names.map(n => [n, atomsOf(H0, hk[n], n + ' hooks')]), 'page');
const parts = [T.p1, T.p2, T.p3, T.p4, T.x1 + add.grammar + (names.length === 9 ? "\nOXR.cur = '';" : ''), T.p5, T.p6, T.x2, T.x4 + add.runtime, T.p9, T.x3 + add.page].join('\n') + '\n', mark = '\n/* ---------- The stack and priority (rule 117) ---------- */'; if (H.split(mark).length !== 2) log.push('THE PLACE IN THE PAGE IS NOT THERE'); H = H.replace(mark, () => '\n' + parts + mark);
fs.writeFileSync(path.join(out, 'page0.html'), H); const FX = path.join(D, 'ext-fix.js'); let fx = 0; if (names.length === 9 && fs.existsSync(FX)) for (const [a, b] of require(FX)) { const n = H.split(norm(a)).length - 1; if (n !== 1) { miss++; log.push('FIX x' + n + ': ' + JSON.stringify(a.slice(0, 200))); continue; } fx++; H = H.replace(norm(a), () => norm(b)); }
fs.writeFileSync(path.join(out, 'page.html'), H.replace(/\n/g, '\r\n')); fs.writeFileSync(path.join(out, 'conflicts2.json'), JSON.stringify(confl)); fs.writeFileSync(path.join(out, 'parts.json'), JSON.stringify(T));
let syn = 'ok'; try { new (require('vm').Script)(H.slice(H.indexOf('\n<script>\n') + 10, H.lastIndexOf('\n</script>'))); } catch (e) { syn = 'SYNTAX ERROR: ' + String(e.stack).split('\n').slice(0, 6).join('\n').slice(0, 900); }
console.log('parts ' + names.join(',') + ' | edits that do not fit their own core: ' + miss + ' | clashes: ' + confl.filter(c => !c.auto).length + ' open, ' + side + ' side by side, ' + used.size + ' settled, ' + (RES.length - used.size) + ' settled ones no longer there | fixes ' + fx + ' | ' + H.length + ' | ' + syn); for (const l of log.slice(0, 60)) console.log(l);
