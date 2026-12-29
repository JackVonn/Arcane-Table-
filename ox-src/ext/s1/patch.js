// exact edits of the reader's own files: conditions and amounts of ext/s1, and two kinds of thing FILT did not know
module.exports = [
  // "you control no other creatures", "there are two or more other creatures on the battlefield": other than this one
  ['p2', "if (c && f) return { c: 'ctl', p, f, op: c.op, n: c.n, oth: c.oth ? 1 : 0, not: neg ? 1 : 0 }; }", "if (c && f) return { c: 'ctl', p, f, op: c.op, n: c.n, oth: c.oth || rx('^other ').test(q[2]) ? 1 : 0, not: neg ? 1 : 0 }; }"],
  ['p2', "if (c && f) return { c: 'cnt', o: { q: 'all', f }, op: c.op, n: c.n, not: m[1] === \"n't\" ? 1 : 0 };", "if (c && f) return { c: 'cnt', o: { q: 'all', f, ...(c.oth || rx('^other ').test(q[2]) ? { other: true } : {}) }, op: c.op, n: c.n, not: m[1] === \"n't\" ? 1 : 0 };"],
  // "an opponent has 10 or less life": any of them; "seven or more lands with different names": the names are counted
  ['p5', "const a = num(X, c.a), b = num(X, c.n); X.diff", "const b1 = s1AnyP(X, c); if (b1 != null) return inv(b1); const a = num(X, c.a), b = num(X, c.n); X.diff"],
  ['p5', "return inv(P.some(p => OPS[c.op](l.filter(r => r.p === p).length, num(X, c.n)))); }", "return inv(P.some(p => OPS[c.op](s1Cn(X, c.f, l.filter(r => r.p === p)), num(X, c.n)))); }"],
  ['p5', "case 'cnt': return inv(OPS[c.op](refsOf(X, c.o).length, num(X, c.n)));", "case 'cnt': return inv(OPS[c.op](s1Cn(X, c.o.f, refsOf(X, c.o)), num(X, c.n)));"],
  ['p5', "case 'init': return inv(G.initiative === X.me);", "case 's1': return inv(s1Cnd(X, c)); case 'not': return !s1Is(X, c.x);\n      case 'init': return inv(G.initiative === X.me);"],
  ['p5', "case 'nth': return X.nth || 1;", "case 's1': return s1Num(X, q);\n      case 'nth': return X.nth || 1;"],
  ['p5', "case 'outlaw': v = OUTLAW", "case 'transformed': v = bf && !!x.flipped; break; case 'foretold': v = r.zone === 'exile' && !!x.foretold; break; case 'stickered': v = !!x.stk; break;\n      case 'outlaw': v = OUTLAW"],
  ['p5', "v = nameOf(r) === String(n).toLowerCase(); break; }", "v = nameOf(r) === String(n).toLowerCase() || EXP.s1alias(X, r, String(n).toLowerCase()); break; }"],
  // "¤gv3": the permanent that gave the ability, named in it ("Put an aim counter on Hankyu.")
  ["p1", "    if (l === 'it') return { q: 'it' };", "    if (l === 'it') return { q: 'it' };\n    if ((m = l.match(rx('^¤g([vl])(\\\\d+)$')))) return { q: 's1gv', i: +m[2], lk: m[1] === 'l' ? 1 : 0 };"],
  ["p1", "    if (rx(\"^~'s owner$\").test(s)) return { p: 'selfown' };", "    if (rx(\"^~'s owner$\").test(s)) return { p: 'selfown' };\n    if ((m = s.match(rx(\"^¤g[vl](\\\\d+)'s controller$\")))) return { p: 's1gvc', i: +m[1] };"],
  ["p5", "      case 'host': { const s = ref(src),", "      case 's1gv': return R(s1GvRef(src, o.i, X.me, o.lk));\n      case 'host': { const s = ref(src),"],
  ["p5", "      case 'hostctrl': {", "      case 's1gvc': { const h = refsOf(X, { q: 's1gv', i: p.i, lk: 1 })[0]; l = h ? [ctrlOf(X, h.uid)] : []; if (h) mention(X, [h.uid]); break; }\n      case 'hostctrl': {"],
  // a copy that loses soulbond
  ["p6", "if (ex.pt) c.pt = ex.pt;", "if (ex.lose) tx = tx.split('\\n').filter(l => !l.toLowerCase().startsWith(ex.lose)).join('\\n'); if (ex.pt) c.pt = ex.pt;"],
];
