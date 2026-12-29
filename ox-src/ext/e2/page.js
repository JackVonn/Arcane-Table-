
// Functions of the page that this part looks into first. They are wrapped here and not edited, so that other parts can still edit them.
{ const f = prevLeft; prevLeft = (t, n, name, src, combat) => { const q = OX.e2sh(t, n, name, src, combat); return q.end ? q.n : f(t, q.n, name, src, combat); }; }      // shields and damage that goes elsewhere
{ const f = dmgChange; dmgChange = (n, sx, sp, tgt, combat) => (OX.e2nc() ? n : f(n, sx, sp, tgt, combat)); }                                                           // redirected damage is not doubled twice
{ const f = watchUnblocked; watchUnblocked = () => f() + OX.e2unb(); }                                                                                                   // "attacks and isn't blocked" of waiting triggers
{ const f = watchDiscard; watchDiscard = (p, x) => { OX.e2disc(p, x); return f(p, x); }; }                                                                               // cards discarded, for "this turn"
{ const f = watchAttackDecl; watchAttackDecl = at => { if (at.length) OX.e2atk(at); return f(at); }; }                                                                   // creatures that attacked, for "this turn"
{ const f = runProgram; runProgram = async (prog, c) => { if (!G || !G.rules) return f(prog, c); const s = OX.e2src(c), w = OX.e2who(c.p); OX.e2open(1); try { return await f(prog, c); } finally { OX.e2src(s); OX.e2who(w); if (OX.e2open(-1) && G && G.rules) checkState(); } }; }      // whose effect it is, and what is doing it; what an effect has made waits for its counters until the effect is over (rule 704.4)
// What was paid for an activated ability: how many counters came off, what was tapped for it ("for each counter removed this way", "the creature tapped this way")
let E2PAY = null;
{ const f = extraCostPay; extraCostPay = (picked, x0, q) => { if (E2PAY && x0 && x0.uid === E2PAY.x.uid) for (const o of picked || []) { if (o.part.k === 'tapOther' || (o.part.k === 'named' && o.part.act === 'tap')) E2PAY.tap.push(...(o.xs || []).map(y => y.uid)); if (o.part.k === 'ctrAmong') E2PAY.n += (o.picks || []).length; if (o.part.k === 'ctrFrom') E2PAY.n += (o.xs || []).length; } return f(picked, x0, q); }; }
{ const f = pushAbility; pushAbility = (src, q, text, extra) => { if (E2PAY && extra && extra.kind === 'act' && src.uid === E2PAY.x.uid) { const tr = G.e2tr && /*detect*//mana from a treasure was spent to activate/i.test(text); if (tr || /\bthis way\b/i.test(text)) { const o = OX.e2paid(E2PAY); if (tr) o.tags = { ...(o.tags || {}), treas: [src.uid] }; extra = { ...extra, ctx: { ...(extra.ctx || {}), oxf: o } }; } } return f(src, q, text, extra); }; }
{ const f = parseAbilityCost; parseAbilityCost = s => f(String(s).replace(/*detect*//\btap an untapped (.+?) you control other than (?:~|this \w+)/i, 'Tap another untapped $1 you control')); }
{ const f = activate; activate = async (f0, ab, by) => {
  if (!G || !G.rules) return f(f0, ab, by); const p = by != null && ab.anyone ? by : f0.p, was = E2PAY, up = ab.kind === 'crew' ? new Set(G.players[p].z.battlefield.filter(y => !y.tapped).map(y => y.uid)) : null;
  delete G.e2tr; E2PAY = { x: f0.x, c: OX.e2ctrN(f0.x), n: 0, tap: [] }; let r; try { r = await f(f0, ab, by); } finally { E2PAY = was; } if (r === false || !G || !G.players[p]) return r;
  if (ab.zone === 'graveyard') G.players[p].e2gyA = turnKey();                                       // "if you've activated an ability of a card in a graveyard this turn"
  if (up) { const o = f0.x.e2crew && f0.x.e2crew.k === turnKey() ? f0.x.e2crew.l : []; f0.x.e2crew = { k: turnKey(), l: [...o, ...G.players[p].z.battlefield.filter(y => y.tapped && up.has(y.uid) && isCreature(y)).map(y => y.uid)] }; }      // "a creature that crewed it this turn"
  return r;
}; }
// Mana from a Treasure or from something snow: it is remembered while it waits in the pool, and when a payment uses it, G.e2tr and G.e2sn say so
const e2manaOf = x => (isSub(x, 'Treasure') ? 'n' : /\bSnow\b/.test(typeOf(x)) ? 's' : '');
{ const f = tapForMana; tapForMana = async (x, p) => { const pl = G && G.rules && G.players[p], w = pl ? e2manaOf(x) : '', a = w ? { ...(pl.pool || {}) } : null; const r = await f(x, p); if (w) { const k = turnKey() + phase(), t = pl.e2tm && pl.e2tm.k === k ? pl.e2tm : { k, n: {}, s: {} }; for (const c of MANA) { const v = ((pl.pool || {})[c] || 0) - (a[c] || 0); if (v > 0) t[w][c] = (t[w][c] || 0) + v; } pl.e2tm = t; } return r; }; }
{ const f = applyPlan; applyPlan = (p, plan) => {
  if (!G || !G.rules) return f(p, plan); const pl = G.players[p], a = { ...(pl.pool || {}) }, sn = {}; let tr = false;
  for (const u of plan.use) { const w = e2manaOf(u.x); if (w === 'n') tr = true; else if (w) for (const c of String(u.opt || '')) sn[c] = 1; }
  const r = f(p, plan), t = pl.e2tm;
  if (t && t.k === turnKey() + phase()) { for (const w of ['n', 's']) for (const c in t[w]) { const k = Math.min(t[w][c], Math.max(0, (a[c] || 0) - ((pl.pool || {})[c] || 0))); if (k > 0) { if (w === 'n') tr = true; else sn[c] = 1; t[w][c] -= k; } } } else delete pl.e2tm;
  if (tr) G.e2tr = 1; else delete G.e2tr; if (Object.keys(sn).length) G.e2sn = sn; else delete G.e2sn; return r;
}; }
