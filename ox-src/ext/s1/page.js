
/* ---------- s1: "Triggered abilities you control can't cause you to sacrifice or exile creature tokens you control." (The Master, Multiplied) ---------- */
{ const w = (f, g) => function (...a) { return g(f, ...a); };
  resolveAbility = w(resolveAbility, async (f, it, ...r) => { const a = it && it.x && it.x.abil, was = OX.s1trg(a && a.kind === 'trig' ? it.p : null); try { return await f(it, ...r); } finally { OX.s1trg(was); } });
  // "Casualty X. The copy isn't legendary and has starting loyalty X." (Ob Nixilis, the Adversary)
  copySpell = w(copySpell, async (f, uid, ...r) => { const g = findInst(uid), cx = g && g.x.cf ? g.x.cf.casX : null, made = await f(uid, ...r); if (cx != null && made && made.length) { delete g.x.cf.casX; for (const c of made) OX.s1casC(c, cx); } return made; });
  doScry = w(doScry, (f, p, n, kind, ...r) => { if (kind === 'surveil' && G && G.rules && G.players[p]) G.players[p].s1sv = turnKey(); return f(p, n, kind, ...r); });
  trigWatched = w(trigWatched, (f, l) => OX.s1tw(l) || f(l));
  // spells: cascade given by where the mana came from or by what was promised; split second by mana from artifacts
  castTriggers = w(castTriggers, async (f, uid, p, ...r) => { OX.s1spell(uid, p, (x, by) => { log(by + ': ' + x.card.name + ' has cascade', 't'); pushAbility(x, p, 'Cascade: exile cards from the top of your library until you exile a nonland card that costs less. You may cast it without paying its mana cost.', { kind: 'trig', ctx: {}, cascade: x.card.cmc || 0 }); }); return f(uid, p, ...r); });
  // "Whenever a mana ability of this creature resolves, …" (Tyvar the Bellicose)
  const s1Pool = p => { const pl = G.players[p] || {}; return Object.values(pl.pool || {}).reduce((n, v) => n + (+v || 0), 0) + (pl.rpool || []).length; };
  tapForMana = w(tapForMana, async (f, x, p, ...r) => { if (!G || !G.rules) return f(x, p, ...r); const n = s1Pool(p), was = !!x.tapped, out = await f(x, p, ...r), k = s1Pool(p) - n; if (k > 0 && !was) OX.s1made(x, p, k); return out; });
  applyPlan = w(applyPlan, (f, p, plan, ...r) => { const l = G && G.rules && plan ? (plan.use || []).map(u => [u.x, String(u.opt || '').length]) : [], out = f(p, plan, ...r); for (const [x, n] of l) OX.s1made(x, p, n); return out; });
  // "If a creature dying causes a triggered ability of this creature or an emblem you own to trigger, …" (The Masamune)
  extraTriggers = w(extraTriggers, (f, src, q) => { const l = f(src, q); if (!G.rules || !CAUSE || CAUSE.k !== 'die') return l; const m = OX.s1xt(src, q, CAUSE); return m.length ? [...l, ...m] : l; });
  laterDo = w(laterDo, (f, ...r) => { const was = OX.s1trg('any'); try { return f(...r); } finally { OX.s1trg(was); } });
  moveInst = w(moveInst, (f, uid, toP, z, ...r) => { if (z === 'graveyard' && G && G.rules) OX.s1masL(uid); if (z === 'exile' && G && G.rules && OX.s1trgOn()) { const e = findInst(uid); if (e && e.zone === 'battlefield' && OX.s1tokStays(e.x, e.p)) { log(e.x.card.name + ' stays: triggered abilities can\'t make ' + G.players[e.p].name + ' exile it', 't'); return; } } return f(uid, toP, z, ...r); });
}
