
/* ---------- s2: what happened this turn, for the lines that ask (costs, conditions, "once each turn") ---------- */
function s2T() {
  const k = turnKey(); if (G.s2T && G.s2T.k === k && G.s2T.ent) return G.s2T; const o = G.s2T;
  if (o && o.a != null && o.ent) G.s2L = { ...(G.s2L || {}), [o.a]: { cast: o.cast.some(c => c.p === o.a) ? 1 : 0, put: o.ent.some(m => m.p === o.a && !m.tok) ? 1 : 0, atk: o.atk.filter(q => q.p === o.a).map(q => q.uid) } };      // what the player did in their last turn
  return (G.s2T = { k, a: G.active, cast: [], sac: [], mv: [], crime: [], disc: [], atk: [], dmg: [], ab: [], ent: [], scry: [], blk: [], vent: [], nrg: {} });
}
const s2Tog = fn => together(fn);                              // the page's own "all at once" (the reader has another thing by that name)
const s2Wrap = (f, w) => function (...a) { return w(f, ...a); };
buildGame = s2Wrap(buildGame, (f, seats, life, ...r) => { const g = f(seats, life, ...r); if (G) G.life0 = +life || 40; return g; });
moveInst = s2Wrap(moveInst, (f, uid, toP, z, ...r) => {
  if (!G || !G.rules) return f(uid, toP, z, ...r); const a = findInst(uid); if (!a || a.x.abil || a.zone === z) return f(uid, toP, z, ...r);
  if (z === 'battlefield' && a.zone !== 'stack') { const no = OX.noEnter(a.x, a.zone); if (no) { log(`${no}: ${a.x.card.name} can't enter the battlefield`, 't'); return; } }
  const m = { uid, card: cardNow(a.x), z1: a.zone, z2: z, p: a.p, o: a.x.owner, ty: a.zone === 'battlefield' ? typeOf(a.x) : String(a.x.card.type || '').split(' // ')[0], cr: a.zone === 'battlefield' && isCreature(a.x) ? 1 : 0, tok: a.x.token ? 1 : 0 }; if (z === 'graveyard' && a.zone === 'battlefield' && (a.x.counters || {}).oil > 0) s2T().oilO = 1;
  if (m.z1 === 'library' && m.z2 === 'hand' || m.z2 === 'library' && m.z1 !== 'battlefield' && m.z1 !== 'graveyard') return f(uid, toP, z, ...r);
  const gv = a.zone === 'battlefield' && z !== 'battlefield' && !a.x.faceDown ? givenTo(a.x) : null; if (gv && gv.lines.length) a.x.s2gv = { lines: gv.lines.slice(), lost: gv.lost, rm: null };
  const t = s2T(); t.mv.push(m); if (t.mv.length > 300) t.mv.shift();
  if (m.z1 === 'stack' && z !== 'battlefield') delete a.x.s2w;
  const out = f(uid, toP, z, ...r), b = findInst(uid); m.z2 = b ? b.zone : 'gone'; return out;
});
watchSac = s2Wrap(watchSac, (f, x, p, ...r) => { if (G.rules && x && x.card) { const t = s2T(); if (t.sac.length < 200) t.sac.push({ uid: x.uid, card: cardNow(x), p, tok: x.token ? 1 : 0 }); } return f(x, p, ...r); });
watchDiscard = s2Wrap(watchDiscard, (f, p, ...r) => { if (G.rules) { s2T().disc.push(p); G.seq++; } return f(p, ...r); });
targetsChosen = s2Wrap(targetsChosen, (f, p, tg, ...r) => { if (G.rules && Array.isArray(tg) && tg.some(t => { if (!t) return false; if (t.k === 'player') return t.p !== p; const g = t.uid != null ? findInst(t.uid) : null; return !!g && g.p !== p; })) { const t = s2T(); if (!t.crime.includes(p)) t.crime.push(p); } return f(p, tg, ...r); });
watchAttackDecl = s2Wrap(watchAttackDecl, (f, at, ...r) => { if (G.rules) { for (const a of at) s2T().atk.push({ p: a.p, uid: a.x.uid, on: a.x.atkP }); G.seq++; } return f(at, ...r); });
castTriggers = s2Wrap(castTriggers, (f, uid, p, from, ...r) => { const g = G.rules && findInst(uid); if (g) { const cf = g.x.cf || {}; s2T().cast.push({ uid, p, o: g.x.owner, card: g.x.card, z: from, xv: g.x.xv || 0, alt: cf.alt || '', ...(g.x.faceDown ? { fd: 1 } : {}) }); if (cf.s2) { OX.s2use(cf.s2); if (cf.s2.gain) { G.players.forEach((pl, i) => { if (i !== p && !pl.lost) pl.life += cf.s2.gain; }); log(g.x.card.name + ': each other player gains ' + cf.s2.gain + ' life', 't'); delete cf.s2.gain; } } G.seq++; } return f(uid, p, from, ...r); });
leaveBattlefield = s2Wrap(leaveBattlefield, (f, x, stays, ...r) => { const out = f(x, stays, ...r); if (!stays) for (const k of ['s2U', 's2cols', 's2w', 's2sac', 's2pw', 's2stuck', 's2oil', 's2ft', 'kwOffP']) delete x[k]; return out; });
// an ability a permanent was given ("When this creature dies, …") still triggers as it leaves
let s2Left = null;
givenTo = s2Wrap(givenTo, (f, x) => f(x) || (s2Left && x && s2Left.uid === x.uid ? s2Left.g : null));
leftTriggers = s2Wrap(leftTriggers, (f, x, ...r) => { const g = x.s2gv; delete x.s2gv; if (!g) return f(x, ...r); const w = s2Left; s2Left = { uid: x.uid, g }; try { return f(x, ...r); } finally { s2Left = w; } });
checkState = s2Wrap(checkState, (f, ...r) => { if (G && G.rules) for (const [i, pl] of G.players.entries()) { const v = +pl.energy || 0; if (pl.s2e > v) { const t = s2T(); t.nrg[i] = (t.nrg[i] || 0) + pl.s2e - v; } if (v || pl.s2e) pl.s2e = v; } const out = f(...r); if (G && G.rules) { s2T(); OX.oilWatch(); OX.ctrWatch(); OX.stuck(); OX.offAtt(); } return out; });

/* ---------- s2: costs ---------- */
// a price of our own making: { k: 's2', v: 'discard' | 'sac' | 'exile' | …, … } — which cards or permanents, and what happens to them
extraCostPools = s2Wrap(extraCostPools, (f, co, x0, q) => { const l = f(co, x0, q); let own = 0; for (const e of l) { if (e.part.k === 's2') { own = 1; Object.assign(e, OX.S2.pool(e.part, x0, q, co)); } if (G && G.rules && e.pool && (e.part.k === 'sac' || (e.part.k === 'named' && e.part.act === 'sacrifice'))) { const n = e.pool.length; e.pool = e.pool.filter(y => !OX.noSac(y, q, 1)); if (e.pool.length < n && e.pool.length < (e.part.n || 1)) e.ok = false; } } if (l.length > 1 && l.every(e => e.ok) && !OX.S2.match(l, q)) l[l.length - 1].ok = false; return l; });
extraCostChoose = s2Wrap(extraCostChoose, async (f, co, x0, q, bot, name) => {
  const S = OX.S2, ps = co.parts || []; let out;
  if (!ps.some(e => e.k === 's2')) out = await f(co, x0, q, bot, name);
  else {
    if (!extraCostOK(co, x0, q)) { if (!bot) toast(name + ": you can't pay that cost right now", 3400); return null; }
    const st = { x: null, taken: new Set(), min: S.abNow && S.abNow.s2min ? 1 : 0 }; out = [];
    for (const part of ps) {
      let o; if (part.k === 's2') o = await S.choose(part, x0, q, bot, name, st, co); else { const l = await f({ ...co, parts: [part] }, x0, q, bot, name); o = l && l[0]; if (o) o.xs.forEach(y => st.taken.add(y.uid)); }
      if (!o) return null; out.push(o); if (o.x != null && st.x == null) st.x = o.x;
    }
    if (st.x != null) out.x = st.x; if (S.abNow && S.abNow.s2xp === 'pow') { const y = out.flatMap(o => o.xs)[0], g = y && findInst(y.uid); if (g) out.x = Math.max(0, pt(g.x, g.p)[0]); }      // "the power of the creature tapped this way"
  }
  // what is tapped or used up as the price can't make mana for it too
  if (out) { S.pick = out; const h = S.hold = S.hold || []; for (const o of out) for (const y of o.xs || []) if (o.part.k === 'tapOther' || o.part.v === 'tap' || /sacrifice (?:~|this [a-z]+|[A-Z][a-z]+)[^:\n]*: add/i.test(cardNow(y).text || '')) h.push(y.uid); }
  return out;
});
extraCostPay = s2Wrap(extraCostPay, (f, picked, x0, q) => {
  const S = OX.S2, said = [], was = { sac: 'sacrificed', gyExile: 'exiled', handExile: 'exiled', discard: 'discarded', bounce: 'returned', tapOther: 'tapped' }; if (!(S.paid && S.paid.open === x0.uid)) S.payStart(x0);
  for (const o of picked) { if (was[o.part.k] && G && G.rules) S.payNote(was[o.part.k], o.xs.map(y => findInst(y.uid)).filter(Boolean)); said.push(o.part.k === 's2' ? S.pay(o, x0, q) : f([o], x0, q)); }
  S.hold = null; return said.filter(Boolean).join(', ');
});
abilitiesOf = s2Wrap(abilitiesOf, (f, card) => memoize(card, 's2abil', () => OX.abList(f(card), card)));
pushAbility = s2Wrap(pushAbility, (f, src, q, text, extra, ...r) => f(src, q, text, extra && G && G.rules ? OX.payMark(src, extra, text) : extra, ...r));
draw = s2Wrap(draw, (f, p, ...r) => { if (!G || !G.rules || DEALING) return f(p, ...r); const n = G.players[p].z.hand.length, out = f(p, ...r), h = G.players[p].z.hand; if (h.length > n) { const t = s2T(); (t.drew = t.drew || {})[p] = h[h.length - 1].uid; } return out; });
const hasFlash0 = hasFlash;
playCard = s2Wrap(playCard, async (f, f0, ...a) => { const sorc = f0.p === G.active && /^main/.test(phase()) && !stackItems().length, z = f0.zone; try { return await f(f0, ...a); } finally { OX.S2.hold = null; OX.S2.pick = null; OX.castNow(null); if (G && G.rules && z !== 'stack') { const g = findInst(f0.x.uid); if (g && g.zone === 'stack') OX.flashSac(g.x.card, g.x, sorc); } } });
costCut = s2Wrap(costCut, (f, card, p, tg, quiet, from) => OX.costAdd(f(card, p, tg, quiet, from), card, p, tg, quiet, from));
altCosts = s2Wrap(altCosts, (f, c, p, zone) => OX.altsAdd(zone === 'hand' && G && G.rules ? [...f(c, p, zone), ...OX.kwAlts(c)] : f(c, p, zone), c, p, zone));
hasFlash = s2Wrap(hasFlash, (f, c, p) => f(c, p) || !!(G && G.rules && (OX.altFlash(c, p) || OX.flashOK(c, p))));
castLock = s2Wrap(castLock, (f, p, card, zone) => f(p, card, zone) || (G && G.rules && card ? OX.castWhy(p, card, zone) || OX.addlWhy(card, p, zone) : ''));

// milled and surveilled cards, for "cards in your graveyard that were milled this turn"
const s2Mark = (from, w) => { const l = s2T().mv; for (let i = from; i < l.length; i++) if (l[i].z1 === 'library' && l[i].z2 === 'graveyard') l[i].w = w; };
millCards = s2Wrap(millCards, (f, ...a) => { if (!G || !G.rules) return f(...a); const n = s2T().mv.length, out = f(...a); s2Mark(n, 'mill'); return out; });
doScry = s2Wrap(doScry, async (f, p, n, kind, ...r) => { if (G && G.rules && !s2T().scry.includes(p)) { s2T().scry.push(p); G.seq++; } if (!G || !G.rules || kind !== 'surveil') return f(p, n, kind, ...r); const k = s2T().mv.length, out = await f(p, n, kind, ...r); s2Mark(k, 'surv'); return out; });

/* ---------- s2: playing cards from elsewhere ---------- */
const topCard0 = topCard, S2Z = ['library', 'exile', 'graveyard'];
topCard = s2Wrap(topCard, (f, p) => { const t = f(p); if (!G || !G.rules || (t && t.play)) return t; const pl = G.players[p], x = pl && pl.z.library[0]; return x && OX.mayHas(x.uid, p) ? { x, play: true } : x && !t && OX.lookTop(p) ? { x, play: false } : t; });
playAny = s2Wrap(playAny, (f, f0, opt) => (G && G.rules && !(opt && opt.s2m) && S2Z.includes(f0.zone) && OX.mayHas(f0.x.uid, f0.p) ? OX.mayDo(f0.x.uid, f0.p) : f(f0, opt)));
playableNow = s2Wrap(playableNow, (f, x, p, zone) => { if (!G || !G.rules || !S2Z.includes(zone)) return f(x, p, zone); const l = OX.mays(p).filter(w => w.uid === x.uid); if (l.some(w => OX.mayNow(w, p))) return true; return zone === 'library' && l.length && !(t => t && t.play)(topCard0(p)) ? false : f(x, p, zone); });
canDoSomething = s2Wrap(canDoSomething, (f, p) => f(p) || !!(G && G.rules && OX.mays(p).some(w => { try { return OX.mayNow(w, p); } catch (e) { return false; } })));
ctxExtra = s2Wrap(ctxExtra, (f, items, o) => { f(items, o); if (G && G.rules) { const l = OX.mayItems(o); if (l.length) items.push(['-'], ...l.map(q => [q[0], q[1]])); } });
ctxExtraAct = s2Wrap(ctxExtraAct, (f, a, o) => (String(a).startsWith('x:s2m:') ? OX.mayAct(a, o) : f(a, o)));
gyCasts = s2Wrap(gyCasts, (f, x, p) => { const l = f(x, p); if (!G || !G.rules || !canControl(p)) return l; return [...l, ...OX.mayItems({ x, p, zone: 'graveyard' }, [p])]; });
enterBattlefield = s2Wrap(enterBattlefield, (f, x, ...r) => { const w = x.s2w; if (w) { delete x.s2w; OX.wayEnter(x, w); if (w.sacC) x.s2sac = 1; } const out = f(x, ...r); if (G && G.rules) { const g = findInst(x.uid); if (g && g.zone === 'battlefield') { const l = s2T().ent; l.push({ uid: x.uid, card: cardNow(x), p: g.p, ty: typeOf(x), tok: x.token ? 1 : 0 }); G.seq++; if (l.length > 300) l.shift(); if (!x.faceDown && /choose two colors/.test(x.card.text || '')) OX.enCols(x); } } return out; });
castCost = s2Wrap(castCost, (f, c, ...r) => { const o = f(c, ...r); o.s2c = c; if (G && G.rules && OX.noMana(c)) { const ok = OX.noManaOK(c, r[0], o); o.colored = []; o.generic = ok ? 0 : 999; } return o; });
planPayment = s2Wrap(planPayment, (f, p, cost) => {
  const c = OX.widen(p, cost), go = () => (G && G.rules && c.colored.some(q => q.phy) && OX.payWhy(p, { life: 1 }) ? planPayment0(p, c) : f(p, c)); const hold = (OX.S2.hold || []).map(u => findInst(u)).filter(g => g && g.zone === 'battlefield' && !g.x.tapped); if (!hold.length) return go();
  hold.forEach(g => { g.x.tapped = true; }); try { return go(); } finally { hold.forEach(g => { g.x.tapped = false; }); }      // what is tapped or given up as part of the price can't make mana for it as well
});
botStep = s2Wrap(botStep, async (f, p, pl, key) => {
  if (G.rules && /^main/.test(phase()) && !stackItems().length) { const w = OX.botMay(p); if (w) { botSkip.add(w.uid); if (await OX.mayDo(w.uid, p)) return; } }
  return f(p, pl, key);
});

/* ---------- s2: what abilities cost ---------- */
manaNow = s2Wrap(manaNow, (f, x) => { let l = f(x); if (!l.length || !G || !G.rules) return l;
  // Angel of Jubilation, Yasharn: no life is paid, and nothing of that kind sacrificed, for a mana ability either
  if (l.some(a => /\b(?:pay \d+ life|sacrifice)\b/i.test(a.extra || ''))) { const q = (findInst(x.uid) || {}).p; if (q != null) { const noL = !!OX.payWhy(q, { life: 1 }); l = l.filter(a => !(noL && /\bpay \d+ life\b/i.test(a.extra || '')) && !(/\bsacrifice (?:~|this [a-z]+)\b/i.test(a.extra || '') && OX.noSac(x, q, 1))); if (!l.length) return l; } }
  const n = OX.manaLife(x), g = OX.s2more(x); if (n) l = l.map(a => ({ ...a, pain: (a.pain || 0) + n })); return g ? l.map(a => ({ ...a, extra: '{' + g + '}' + (a.extra ? ', ' + a.extra : '') })) : l; });
uncounterable = s2Wrap(uncounterable, (f, g) => f(g) || (g && g.x && g.x.cf && g.x.cf.s2nc) || '');
abOnlyWhy = s2Wrap(abOnlyWhy, (f, ab, x, q) => { const why = f(ab, x, q) || (G && G.rules ? OX.actWhy(x, q, ab) : ''); if (!G || !G.rules || why) return why; if (/^power-up\b/i.test(String(ab.label || '')) && x.s2pw && (x.s2pw['a' + strHash(ab.label)] || 0) > OX.exhMore(x, q, ab)) return 'Each power-up ability can be used only once, and that one has been'; return why; });
abUsable = s2Wrap(abUsable, (f, x, p, ab) => f(x, p, G && G.rules ? OX.abWith(x, p, ab) : ab));
activate = s2Wrap(activate, async (f, f0, ab, by) => {
  if (!G || !G.rules || !ab) return f(f0, ab, by); const p = by != null && ab.anyone ? by : f0.p, uid = f0.x.uid, card = f0.x.card, pl = G.players[p];
  if (ab.kind === 'crew' && !isCreature(f0.x)) {
    const pw = OX.crewAlt(f0.x, p);
    if (pw.length) {
      const hands = pl.z.battlefield.filter(y => y.uid !== uid && isCreature(y) && !y.tapped).reduce((a, y) => a + Math.max(0, pt(y, p)[0]), 0) >= ab.n; let how = hands ? 0 : 1;
      if (!pl.bot) { const i = await pickOption(card.name + ': crew it how?', ['Tap creatures with total power ' + ab.n + ' or more' + (hands ? '' : ' <span class="dim">(you cannot do this now)</span>'), 'Remove a loyalty counter from a planeswalker you control']); if (i == null) return false; how = i; } else if (how === 1 && !pw.some(y => y.counters.loyalty > 3)) return false;
      if (how === 1) {
        let y = pw.slice().sort((a, b) => b.counters.loyalty - a.counters.loyalty)[0]; if (!pl.bot && pw.length > 1) { const i = await pickOption(card.name + ': from which planeswalker?', pw.map(o => esc(o.card.name) + ' <span class="dim">(' + o.counters.loyalty + ')</span>')); if (i == null) return false; y = pw[i]; }
        const cur = findInst(uid); if (!cur || cur.zone !== 'battlefield') return false; y.counters.loyalty--; cur.x.crewT = turnKey(); s2T().ab.push({ uid, p, kind: 'crew', label: ab.label, card, mana: 0 }); log(pl.name + ' crews ' + card.name + ' by removing a loyalty counter from ' + y.card.name + ': it is a creature until end of turn', 't'); checkState(); render(); return true;
      }
    }
  }
  const w0 = OX.S2.abNow, w1 = OX.S2.tgAb; OX.S2.abNow = ab; OX.S2.tgAb = true; let out; try { out = await f(f0, OX.abWith(f0.x, p, ab), by); } finally { OX.S2.abNow = w0; OX.S2.tgAb = w1; OX.S2.hold = null; OX.S2.pick = null; OX.S2.paid = null; }
  if (out === true) { s2T().ab.push({ uid, p, kind: ab.kind, label: ab.label, card, mana: ab.mana ? 1 : 0 }); if (/^power-up\b/i.test(String(ab.label || ''))) { const g = findInst(uid); if (g) { g.x.s2pw = g.x.s2pw || {}; const k = 'a' + strHash(ab.label); g.x.s2pw[k] = (g.x.s2pw[k] || 0) + 1; } } G.seq++; }
  return out;
});

/* ---------- s2: what is forbidden, required, or done as though it were otherwise ---------- */
let s2KM = null;                                               // for a moment: which keywords count as though they were not there (or were)
const s2Mask = (m, fn) => { const w = s2KM; s2KM = m; try { return fn(); } finally { s2KM = w; } }, s2On = () => !!(G && G.rules);
kws = s2Wrap(kws, (f, x, p) => { const s = f(x, p); if (x.kwOffP) x.kwOffP.forEach(k => s.delete(k)); if (!x.faceDown && !x.noAb && s2HexU(x.card) && !(x.atkP != null || (x.blk != null && s2HexU(x.card) === 2))) s.add('hexproof'); if (G && G.rules && OX.allWither()) s.add('wither'); return s2KM ? s2KM(s, x, p) : s; });
spellKwGivers = s2Wrap(spellKwGivers, (f, c, p, kw, zone) => { const l = f(c, p, kw, zone); return s2On() ? [...l, ...OX.kwGivers(c, p, kw, zone)] : l; });
const defenderFree0 = defenderFree;
defenderFree = s2Wrap(defenderFree, (f, x, p) => f(x, p) || (s2On() && OX.defFree(x, p)));
combatOn = s2Wrap(combatOn, (f, x, p) => { const l = f(x, p); return s2On() ? OX.combatMore(l, x, p) : l; });
attackWhyNot = s2Wrap(attackWhyNot, (f, x, p, def) => f(x, p, def) || (s2On() ? OX.atkWhy(x, p, def) : ''));
cantBlock = s2Wrap(cantBlock, (f, b, bp, a, ap) => { if (!s2On()) return f(b, bp, a, ap); const m = OX.blockMask(b, bp, a, ap); return (m ? s2Mask(m, () => f(b, bp, a, ap)) : f(b, bp, a, ap)) || OX.pairWhy(b, bp, a, ap); });
thruOn = s2Wrap(thruOn, (f, a, ap) => f(a, ap) || (s2On() && OX.thru(a, ap)));
blockTriggers = s2Wrap(blockTriggers, (f, ...a) => { if (s2On()) { OX.blkMark(); G.seq++; } return f(...a); });
unpreventable = s2Wrap(unpreventable, (f, src, combat) => f(src, combat) || (s2On() && OX.noPrev(combat)));
candidates = s2Wrap(candidates, (f, sp, me, src) => { if (!s2On()) return f(sp, me, src); const m = OX.hexMask(me); return OX.tgFilter(m ? s2Mask(m, () => f(sp, me, src)) : f(sp, me, src), me, src); });
OX.cands = s2Wrap(OX.cands, (f, sp, me, src) => (s2On() ? OX.tgFilter(f(sp, me, src), me, src) : f(sp, me, src)));
playerShield = s2Wrap(playerShield, (f, i, me, src) => (s2On() && i !== me && OX.hexPl(i, me) ? f(i, i, src) : f(i, me, src)));
wardOther = s2Wrap(wardOther, (f, tg, ...r) => f(s2On() ? OX.wardOff(tg) : tg, ...r));
landLimit = s2Wrap(landLimit, (f, p) => (s2On() && OX.noLands(p) ? 0 : f(p)));
abilitiesOff = s2Wrap(abilitiesOff, (f, x, p, m) => f(x, p, m) || (s2On() ? OX.actOff(x, p, m) : ''));
staysTapped = s2Wrap(staysTapped, (f, x, p) => f(x, p) || (s2On() ? OX.stays(x, p) : ''));
ctrBoost = s2Wrap(ctrBoost, (f, x, p, n, kind, ...r) => { const k = f(x, p, n, kind, ...r); return s2On() && k > 0 ? OX.ctrMay(x, p, k, kind) : k; });
draw = s2Wrap(draw, (f, p, ...r) => { const no = s2On() && !DEALING ? OX.noDraw(p) : ''; if (no) { log(no + ': ' + G.players[p].name + ' can\'t draw cards', 't'); return; } return f(p, ...r); });
noLifeGain = s2Wrap(noLifeGain, (f, i) => f(i) || (s2On() ? OX.noGain(i) : ''));
doSearch = s2Wrap(doSearch, async (f, p, s, ...r) => (s2On() && await OX.noSearch(p, OX.resBy(p), p) ? undefined : f(p, s, ...r)));
transformNow = s2Wrap(transformNow, (f, x, p, ...r) => { const no = s2On() ? OX.noFlip(x, p) : ''; if (no) { log(no + ': ' + x.card.name + ' can\'t transform', 't'); return false; } return f(x, p, ...r); });
turnFaceUp = s2Wrap(turnFaceUp, (f, x, p, ...r) => (s2On() && OX.actWhy(x, p, { kind: 'faceup', cost: {} }) ? false : f(x, p, ...r)));
phaseIn = s2Wrap(phaseIn, (f, ...a) => (s2On() && OX.noPhase() ? false : f(...a)));
// a permanent that can't be sacrificed stays where it is, whatever asked for it
let s2Keep = null;
watchSac = s2Wrap(watchSac, (f, x, p, ...r) => { if (s2On() && x && OX.noSac(x, p)) { s2Keep = x.uid; log(x.card.name + ' can\'t be sacrificed', 't'); return; } return f(x, p, ...r); });
toGrave = s2Wrap(toGrave, (f, x, ...r) => { if (s2Keep != null && x && x.uid === s2Keep) { s2Keep = null; return; } return f(x, ...r); });
playableNow = s2Wrap(playableNow, (f, x, p, zone) => f(x, p, zone) && !(s2On() && /\bLand\b/.test((x.card.type || '').split(' // ')[0]) && OX.landWhy(x, p, zone)));
OX.turnBegins = s2Wrap(OX.turnBegins, (f, ...a) => { if (s2On()) { s2T(); if (G.s2xt === 1) G.s2xt = turnKey(); } return f(...a); });
srcDamagePlayer = s2Wrap(srcDamagePlayer, (f, p, target, n, src, combat) => { if (s2On() && n > 0) OX.hurt(p, target, n, src, combat); const out = f(p, target, n, src, combat); if (s2On()) G.seq++; return out; });
venture = s2Wrap(venture, async (f, p, ...r) => { const no = s2On() ? OX.ventNo(p) : ''; if (no) { log(no + ': ' + G.players[p].name + ' can\'t venture into the dungeon again this turn', 't'); return; } return f(p, ...r); });

/* ---------- s2: lines the page seemed to carry out and did not ---------- */
staticRead0 = s2Wrap(staticRead0, (f, line, card) => (OX.wrongRead(line) ? false : f(line, card)));
staticPrev = s2Wrap(staticPrev, (f, src, t, combat) => f(src, t, combat) || (s2On() ? OX.prevS(t, combat) : ''));
// "~ has hexproof unless it's attacking or blocking." → 2, "… unless it's attacking" → 1
const s2HexM = new Map(); function s2HexU(c) { const k = c.id + '|' + c.text; let v = s2HexM.get(k); if (v == null) { v = 0; if (String(c.text).includes('hexproof unless')) for (const l of trigLines(c)) { const m = l.match(/^~ has hexproof unless it's attacking( or blocking)?\.?$/i); if (m) v = m[1] ? 2 : 1; } s2HexM.set(k, v); } return v; }
// The part that reads bonuses (s1) takes over every line the page can't read, also some of mine, and carries out only what its own
// kinds know ("can only attack alone" did nothing, Pithing Needle stopped mana abilities too). Lines of these kinds stay with this part.
if (OX.s1ctx) { const s2c0 = OX.s1ctx, s2K = new Set(['noAct', 'noSac', 'atkNot', 'blkAs', 'noUntap', 'may', 'spKw', 'noFlip', 'noTgt', 'defFree', 'anyM']);
  const s2Mine = (l, c) => { let n = null; try { n = OX.lineSt(l) || OX.lineSt(l.split(c.name.split(' // ')[0]).join('~')); } catch (e) { return false; } return !!n && (n.k === 'many' ? n.l : [n]).some(q => s2K.has(q.k)); };
  OX.s1ctx = (card, ...a) => { const f = s2c0(card, ...a); return line => f(line != null && s2Mine(line, card) ? '• ' + line : line); }; }
// The part for replacement effects (s3) also reads "Exile a creature you control" as a price of its own. In a line this part reads, the
// exiled card has to be remembered ("the exiled creature's mana value"), so it is paid here; s3's note for a permanent that enters stays.
if (OX.s3 && OX.s3.costParse) { const s3c0 = OX.s3.costParse;
  OX.s3.costParse = (t0, co) => { const t = String(t0).trim().replace(/\.$/, ''); if (/^exile .+ you control$/i.test(t)) { const q = { mana: '', other: [] }; let ok = false; try { ok = OX.S2.part(t, q); } catch (e) { ok = false; } if (ok && (q.parts || []).length && q.parts.every(a => a.k === 's2')) return OX.S2.part(t, co); } return s3c0(t0, co); };
  extraCostPay = s2Wrap(extraCostPay, (f, picked, x0, q) => { const us = (picked || []).filter(o => o.part && o.part.k === 's2' && o.part.v === 'exile').flatMap(o => (o.xs || []).map(y => y.uid)); const r = f(picked, x0, q); if (us.length && x0) { const g = findInst(x0.uid); if (!g || g.zone !== 'battlefield') x0.s3cx = us; } return r; }); }
// The part for spells (e1) asks for the same optional price of a creature card (Gorex: "exile any number of creature cards …, {2} less for each"): asked and taken off once, here
if (OX.e1Cost) { const e1c0 = OX.e1Cost; OX.e1Cost = async o => (OX.s2wayOwn(o.c) ? null : e1c0(o)); }
