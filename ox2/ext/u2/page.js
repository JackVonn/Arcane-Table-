
/* u2: always-on lines, the page's side */
// can the spell be paid for with this kicker, with everything that makes it cheaper or dearer (the first kicked spell each turn costs less)?
planPayment = s2Wrap(planPayment, (f, p, q) => { if (!q || !q.u2k) return f(p, q); const [f0, opt] = q.u2k; q.u2k = null; try { return u2KickPlan(f0, q, opt); } finally { q.u2k = [f0, opt]; } });
function u2KickPlan(f0, q, opt, n) {
  const c = f0.x.card, p = f0.p, k = { ...q, colored: q.colored.slice(), s2c: c }; if (!G.rules) return planPayment(p, k);
  if (f0.zone === 'command' && !OX.u2.tax(c)) k.generic += 2 * ((G.players[p].tax || {})[taxName(c)] || 0);
  if (opt.alt == null || opt.fb || opt.free || opt.kw || opt.nocost) { let m; OX.castNow({ x: f0.x, cf: {}, kicked: n || 1, fb: !!opt.fb }); try { m = costCut(c, p, [], 1, f0.zone); } finally { OX.castNow(null); } k.generic = Math.max(0, k.generic + m.more - m.cut); OX.costFix(k, m); }
  return planPayment(p, k);
}
const u2On = () => !!(G && G.rules);
GY_KIND['x:u2'] = 'may be cast';
activate = s2Wrap(activate, async (f, f0, ab, by) => { const ex = u2On() && ab && f0 && OX.u2.isEx(ab, f0.x), p = f0 && (by != null && ab && ab.anyone ? by : f0.p), out = await f(f0, ab, by); if (ex && out === true) { const t = s2T(); (t.u2ex = t.u2ex || []).push(p); G.seq++; } return out; });
// "You may pay {0} rather than pay the echo cost"
resolveAbility = s2Wrap(resolveAbility, (f, o, ...r) => { const a = u2On() && o && o.x && o.x.abil; if (a && String(a.text || '').includes('its echo is still due') && OX.u2.on('u2echo').some(e => e.p === o.p)) a.text = a.text.replace(new RegExp(' unless you .+$'), () => ' unless you pay {0}.'); return f(o, ...r); });
castTriggers = s2Wrap(castTriggers, async (f, uid, p, from, ...r) => {
  const g = u2On() && findInst(uid), who = g && g.x.cf ? g.x.cf.u2as : null, es = g && OX.u2.assist(p) ? OX.u2.on('u2assist').filter(e => e.p === p) : [], out = await f(uid, p, from, ...r);
  if (who != null) for (const e of es) pushAbility(e.x, p, 'You and that player each draw a card.', { kind: 'trig', ctx: { hitP: who } });
  return out;
});
castLock = s2Wrap(castLock, (f, p, card, zone) => { const w = f(p, card, zone); if (w || !u2On() || !card || zone !== 'command') return w; const n = OX.u2.tax(card), k = n ? n * ((G.players[p].tax || {})[taxName(card)] || 0) : 0; return k && G.players[p].life < k ? 'you can’t pay ' + k + ' life' : ''; });
// mana from snow sources as though it were mana of any color (Draugr Necromancer): the symbols the other sources can't pay are paid by snow permanents
planPayment = s2Wrap(planPayment, (f, p, cost) => {
  const r = f(p, cost); if (r || !u2On() || !OX.u2.snowOK(p, cost)) return r;
  const src = G.players[p].z.battlefield.filter(x => !x.faceDown && /\bSnow\b/.test(typeOf(x)) && canUseTap(x, p) && manaNow(x).some(a => !a.extra && !a.vary && (a.opts || []).length)), n = cost.colored.length; let best = null;
  for (let b = 1; b < 1 << n; b++) {
    const pips = [...Array(n).keys()].filter(i => b >> i & 1); if (pips.length > src.length || (best && pips.length >= best.k)) continue;
    const left = cost.colored.filter((_, i) => !(b >> i & 1)), use = src.slice().sort((a, c) => (left.some(q => manaNow(a).some(m => m.opts.some(o => q.some(k => o.includes(k))))) ? 1 : 0) - (left.some(q => manaNow(c).some(m => m.opts.some(o => q.some(k => o.includes(k))))) ? 1 : 0)).slice(0, pips.length);
    use.forEach(x => { x.tapped = true; }); let q; try { q = f(p, { ...cost, colored: left }); } finally { use.forEach(x => { x.tapped = false; }); }
    if (q) best = { k: pips.length, q: { ...q, use: [...q.use, ...use.map(x => { const a = manaNow(x).find(m => !m.extra && !m.vary && (m.opts || []).length); return { x, opt: a.opts[0], pain: a.pain || 0 }; })] } };
  }
  return best && best.q;
});


/* u2: batch 2: combat and damage */
strikeOf = s2Wrap(strikeOf, (f, x, p) => { const v = f(x, p); return u2On() ? OX.u2.strike(x, p, v) : v; });
askAssign = s2Wrap(askAssign, async (f, list) => { await f(u2On() ? list.filter(a => OX.u2.divs(a) !== 'div') : list); if (u2On()) await OX.u2.cbAsk(); });
const u2AskAssign = askAssign;      // (the scenes put a dummy in its place)
prevLeft = s2Wrap(prevLeft, (f, t, n, name, src, combat, ...r) => { if (u2On()) { n = OX.u2.hydra(t, n, src, combat); if (!(n > 0)) return 0; src = OX.u2.asSrc(src); } return f(t, n, name, src, combat, ...r); });
oxHurt = s2Wrap(oxHurt, (f, src, sp, to, n, ...r) => { if (u2On() && n > 0) OX.u2.mark(src, to, n); return f(src, sp, to, n, ...r); });


/* u2: batch 3: entering and becoming */
castLock = s2Wrap(castLock, (f, p, card, zone) => f(p, card, zone) || (u2On() && card ? OX.u2.ban(p, card) : ''));
suspendOf = s2Wrap(suspendOf, (f, c) => { const r = f(c); if (r) return r; const m = kwText(c).match(/*detect*//(?:^|\n)suspend x\s*[—-]\s*((?:\{[^}]+\})+)/i); return m ? { n: 'X', mana: m[1], x: 1 } : null; });
turnFaceUp = s2Wrap(turnFaceUp, (f, x, p, ...r) => { if (u2On() && x.faceDown && (findInst(x.uid) || {}).zone === 'battlefield') OX.u2.vesUp(x, p); return f(x, p, ...r); });
activate = s2Wrap(activate, async (f, f0, ab, by) => { if (u2On() && ab && ab.kind === 'faceup' && f0 && OX.u2.ves(f0.x.base || f0.x.card)) await OX.u2.vesAsk(f0.x, f0.p); return f(f0, ab, by); });
leaveBattlefield = s2Wrap(leaveBattlefield, (f, x, stays, ...r) => { const out = f(x, stays, ...r); if (!stays) for (const k of ['u2at', 'u2card', 'u2cl', 'u2cl0', 'u2m', 'u2ves', 'u2sto']) delete x[k]; return out; });
ifFalseNow = s2Wrap(ifFalseNow, (f, src, q, text, ctx) => { if (f(src, q, text, ctx)) return true; const m = u2On() && src && String(text).match(/^if (.+?) escaped, /i); return !!m && [src.card.name, src.card.name.split(' // ')[0].split(',')[0], '~', 'this creature'].some(n => n.toLowerCase() === m[1].toLowerCase()) && !((src.wasCf || {}).escaped || ((src.ent || {}).cf || {}).escaped); });
extraCostPay = s2Wrap(extraCostPay, (f, picked, x0, q) => { const us = u2On() && x0 && /exiled with (?:it|this|~)/i.test(String((x0.base || x0.card).text || '')) ? (picked || []).filter(o => o.part && (o.part.k === 's2' ? o.part.v === 'exile' : /^(?:gyExile|handExile|exileTop|e2xo)$/.test(o.part.k))).flatMap(o => (o.xs || []).map(y => y.uid)) : []; const r = f(picked, x0, q); const l = us.filter(u => (findInst(u) || {}).zone === 'exile'); if (l.length) x0.oxEx = [...(x0.oxEx || []), ...l]; return r; });


/* u2: batch 4: the rest */
trigLines = s2Wrap(trigLines, (f, card) => { const l = f(card); return card && /\bhaunt/i.test(card.text || '') ? OX.u2.haunt(l) : l; });
combatOn = s2Wrap(combatOn, (f, x, p) => { const l = f(x, p); return u2On() && l.some(r => r.y && r.y.u2ig && OX.u2.ignored(r.y, p)) ? l.filter(r => !OX.u2.ignored(r.y, p)) : l; });
candidates = s2Wrap(candidates, (f, sp, me, src) => (u2On() ? OX.u2.tgWall(f(sp, me, src), sp) : f(sp, me, src)));
OX.cands = s2Wrap(OX.cands, (f, sp, me, src) => (u2On() ? OX.u2.tgWall(f(sp, me, src), sp) : f(sp, me, src)));
playCard = s2Wrap(playCard, async (f, f0, ...a) => { if (u2On() && f0 && f0.x && f0.x.card) await OX.u2.askDamp(f0.p, f0.x.card); return f(f0, ...a); });
doSearch = s2Wrap(doSearch, async (f, p, s, ...r) => { if (u2On() && !(s && s.again)) await OX.u2.wurm(p); return f(p, s, ...r); });
draw = s2Wrap(draw, (f, p, n) => { if (!u2On() || DEALING || !OX.u2.on('u2kef').some(e => e.p === p)) return f(p, n); const cnt = () => (G.draws && G.draws.key === turnKey() ? G.draws.by[p] || 0 : 0), c = cnt(), had = new Set(G.players[p].z.hand.map(x => x.uid)), r = f(p, n); if (!c && cnt()) { const x = G.players[p].z.hand.find(x => !had.has(x.uid)); if (x) OX.u2.drew(p, x.uid); } return r; });
putCounters = s2Wrap(putCounters, (f, x, p, k, n, ...r) => { const m = k === '+1/+1' && n > 0 && u2On() ? OX.u2.moduN(x, p) : 0; if (m) log('Zabaz, the Glimmerwasp: ' + (n + m) + ' counters instead of ' + n, 't'); return f(x, p, k, n + m, ...r); });
e4Roll1 = s2Wrap(e4Roll1, async (f, p, n) => { const v = await f(p, n); return u2On() ? (await OX.u2.dice(p, [v], n))[0] : v; });
moveInst = s2Wrap(moveInst, (f, uid, toP, toZone, ...r) => { if (toZone === 'battlefield' && u2On()) { const g = findInst(uid), w = g && g.zone === 'battlefield' ? OX.u2.noCtl(g.x, g.p, toP) : ''; if (w) { log(w + ': ' + G.players[toP].name + ' can’t gain control of ' + g.x.card.name, 't'); return; } } return f(uid, toP, toZone, ...r); });
{ let on1 = false; untapOne = s2Wrap(untapOne, (f, x, p) => { const was = on1; on1 = true; try { return f(x, p); } finally { on1 = was; } }); staysTapped = s2Wrap(staysTapped, (f, x, p) => f(x, p) || (on1 && u2On() && !((x.counters || {}).stun > 0) ? OX.u2.leech(x, p) : '')); }
stepTriggers = s2Wrap(stepTriggers, (f, mine, ...r) => { const out = f(mine, ...r); if (mine === 'mainMine' && u2On() && G.players[G.active].rad > 0 && !G.players[G.active].lost) pushAbility({ uid: -1, card: { id: 'u2rad', name: 'Radiation' } }, G.active, OX.u2.radText, { kind: 'trig', ctx: {} }); return out; });
e4SeeFd = s2Wrap(e4SeeFd, (f, items, x, zone, p) => { if (f(items, x, zone, p)) return true; if (!u2On() || !x.faceDown || zone !== 'battlefield' || !x.base || G.viewHand == null || p === G.viewHand || !OX.u2.on('u2fd').some(e => e.p === G.viewHand)) return false; items.push(['-'], ['👁 It is ' + x.base.name, 'x:none']); return true; });
ctxExtra = s2Wrap(ctxExtra, (f, items, f0) => { const r = f(items, f0); if (u2On()) { const l = OX.u2.items(f0, actor()); if (l.length) items.push(['-'], ...l); } return r; });
ctxExtraAct = s2Wrap(ctxExtraAct, async (f, a, f0) => { if (!/^x:u2/.test(a)) return f(a, f0); await OX.u2.act(a, f0, actor()); render(); });
function u2Powder(p) { const pl = G.players[p], x = OX.u2.powder(p), n = pl.z.hand.length; if (!x) return false; log(pl.name + ' uses ' + x.card.name + ': the hand of ' + n + ' is exiled, and ' + n + ' new cards are drawn', 't'); for (const y of pl.z.hand.slice()) moveInst(y.uid, p, 'exile'); DEALING = true; try { draw(p, n); } finally { DEALING = false; } return true; }
function u2PowderBot(p) { for (let i = 0; i < 4 && u2Powder(p); i++) { const k = G.players[p].z.hand.filter(x => /\bLand\b/.test(x.card.type || '')).length; if (k >= 2 && k <= 5) return true; } return false; }
