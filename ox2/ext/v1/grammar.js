
// "each opponent who doesn't": the seats that said no a moment ago (X.didntP), not one answer for all; and such a sentence behind "If you do, each opponent may …" is part of that "if you do" (Braids, Arisen Nightmare)
function v1Who(l) {
  const multi = n => n && typeof n === 'object' && (Array.isArray(n) ? n.some(multi) : ((n.a === 'may' && n.who && ['opps', 'all', 'others'].includes(n.who.p)) || Object.keys(n).some(k => k !== 'prog' && multi(n[k]))));
  const own = n => { if (n && (n.a === 'eachP' || n.a === 'by') && n.p && ['opps', 'all'].includes(n.p.p) && n.p.if && ['did', 'didnt'].includes(n.p.if.c)) { const no = n.p.if.c === 'didnt', op = n.p.p === 'opps'; return { ...n, p: { p: op ? (no ? 'e3didnt' : 'e3did') : no ? 'didntP' : 'didP' } }; } return n; };
  const WHO = ['didP', 'didntP', 'e3did', 'e3didnt'];
  for (let i = 1; i < l.length; i++) { let j = i - 1; const b = own(l[i]); if (b !== l[i] && multi(l.slice(0, i))) l[i] = b; if (b && b.p && WHO.includes(b.p.p) && l[j] && l[j].a === 'may' && !(l[j].who && ['opps', 'all', 'others'].includes(l[j].who.p)) && l[j].then && multi(l[j].then)) { const t = l[j].then; l[j].then = { a: 'seq', l: [...(t.a === 'seq' ? t.l : [t]), b] }; l.splice(i, 1); i--; } }
  return l;
}
