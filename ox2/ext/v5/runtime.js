  E2C.v5nc = (X, c) => e2evs('dmg').filter(e => e.p === X.me && !e.cb && String((e.c || {}).l || '').includes(c.l)).reduce((a, e) => a + e.n, 0) >= num(X, c.n);
  // myriad: a token copy at each opponent but the one attacked; they are exiled at end of combat (the engine's mark for that: eoc)
  A.v5myr = async X => {
    const f = ref(X.src), s = f && f.zone === 'battlefield' ? f : null, d = s && s.x.atkP != null ? s.x.atkP : X.c.hitP, l = opponentsOf(X.me).filter(p => alive(p) && p !== d), got = []; X.did = false; if (!f || !l.length || (f.x.token && !s)) return;
    const all = l.length > 1 && await ask.yes(X, X.me, 'create a token copy of ' + cn(f) + ' attacking each of ' + l.map(nm).join(', ') + '?', true);
    for (const p of l) { if (!all && !(await ask.yes(X, X.me, 'create a token copy of ' + cn(f) + ' attacking ' + nm(p) + '?', true))) continue; await doit(X, { a: 'copytok', n: 1, o: { q: 'self' }, ex: { kw: [], ab: [] }, tap: 1 }); for (const u of (X.tags.created || []).slice()) { const t = ref(u); if (!t || t.zone !== 'battlefield') continue; joinAttack(t.x, p, null); t.x.eoc = true; got.push(u); } }
    X.tags.created = got; X.did = got.length > 0; mention(X, got); G.seq++; if (got.length) say(X, 'the tokens are exiled at end of combat');
  };
  // "…each player's turn, you may tap two untapped creatures you control. When you do, target creature that player controls …": "that player" is the one the trigger spoke of, not you, who tapped them (Kitt Kanto)
  { const when5 = A.when; A.when = async (X, n) => { if (!rx('\\bthat player\\b').test(n.t) || X.thatP !== X.me || !X.c || X.c.hitP == null) return when5.call(A, X, n); const o = X.thatP; X.thatP = X.c.hitP; try { return await when5.call(A, X, n); } finally { X.thatP = o; } }; }
  // "You may discard a card. If you do, …" with an empty hand: it cannot be done, so nothing is asked and the rest does not happen
  { const try5 = A.try; A.try = async (X, n) => { if (!n.s || n.s.a !== 'eng' || canDo(X, n.s)) return try5.call(A, X, n); X.did = false; if (n.els) await doit(X, n.els); }; }
  // "Other creatures you control get +2/+2 until end of turn. Put an indestructible counter on each of them.": with no other creature "them" is nobody, not this permanent (Summon: Knights of Round)
  { const eng5 = A.eng; A.eng = async (X, n) => { const st = n.prog && n.prog.steps[n.prog.steps.length - 1], none = st && st.op === 'pump' && st.all && !G.players.some((q, i) => q.z.battlefield.some(x => specMatch(st.all, x, i, X.me, X.src))); const r = await eng5.call(A, X, n); if (none) { X.those = []; X.it = []; } return r; }; }
