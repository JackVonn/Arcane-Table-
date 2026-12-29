module.exports = [
  // lines about entering that the older code only seems to carry out
  ['x4', "STM.set(key, r); return r;", "if (!r) r = S3.mine(line, card); STM.set(key, r); return r;"],
  ['p6', "if (k) draw(X.by, k); const us", "if (k) { draw(X.by, k); if (S3.more()) await S3.drain(); } const us"],
  // a line of several sentences, some carried out by the older reader and the rest by this one
  ['x4', "if (r && gs === 'part' && !EXP.partOK) r = null; }", "if (!r && gs == null) r = EXP.stMix(line, card); if (r && gs === 'part' && !EXP.partOK) r = null; }"],
  ['p6', "const win = Math.random() < 0.5;", "const win = S3.coin(X.by, i > 0 && !n.until);"],
  ['p6', ".filter(r => !us.includes(r.uid) && fit(X, o.f, r)), lo = o.q === 'all' ? l.length : 0, hi = o.q === 'all' ? 999", ".filter(r => !us.includes(r.uid) && fit(X, o.f, r) && S3.seekOK(X.by, p, r)), lo = o.q === 'all' ? l.length : 0, hi = o.q === 'all' ? 999"],
  ['p4', "  const TEXTN = text => {\n", "  const TEXTN = text => {\n    text = s3Rows(String(text));\n"],
  ['p5', "case 'roll': return X.roll;", "case 's3v': return EXP.s3.val(X, q); case 'roll': return X.roll;"],
  ['p6', "const k = Math.max(1, num(X, n.n)), r = []; for (let i = 0; i < k; i++) { const v = 1 + Math.floor(Math.random() * n.d);", "const r0 = S3.roll(X.by, Math.max(1, num(X, n.n)), n.d), k = r0.length, r = []; for (let i = 0; i < k; i++) { const v = r0[i];"],
  ['p6', "const f = A[n.a]; if (!f) { say(X, 'cannot carry out", "if (X.s3ent && S3.entNode(X, n)) return; const f = S3.act(A[n.a], n); if (!f) { say(X, 'cannot carry out"],
];
