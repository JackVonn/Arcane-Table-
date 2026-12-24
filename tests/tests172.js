// @memory-storage
// Soverpain deck: Pride Sovereign's "{W}, {T}, Exert this creature" (a real cost: stays tapped through its controller's next untap step, then untaps; needs {W}; summoning sick refused),
// Hungry Lynx's protection from Rats (can't be blocked / damaged / targeted by Rats), Phantom Nishoba blocked by two creatures (one counter for one damage step, three burn spells = three counters).
// Real Oracle text. Expected: 20 checks (on the page before the fix 9 of them fail).
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const mk = (name, type, mana, text, pt, cmc, more) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: cmc || 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '', ...(more || {}) });
    const land = mk('Wastes', 'Basic Land', '', '{T}: Add {C}.');
    const bear = mk('Grizzly Bears', 'Creature — Bear', '{1}{G}', '', '2/2', 2), beast = mk('Test Beast', 'Creature — Beast', '{3}{G}', '', '4/4', 4);
    const bolt = mk('Lightning Bolt', 'Instant', '{R}', 'Lightning Bolt deals 3 damage to any target.', '', 1), shock = mk('Shock', 'Instant', '{R}', 'Shock deals 2 damage to any target.', '', 1);
    const rat = mk('Test Rat', 'Creature — Rat', '{1}', '', '1/1', 1);
    Cards.add([land, bear, beast, bolt, shock, rat]);
    showTab('play'); await wait(200);
    const P = i => G.players[i];
    const start = (n = 2) => {
      ACT = null;
      const seat = (name) => ({ name, bot: false, entries: [{ card: land, n: 60, cmdr: false }] });
      G = buildGame(['Ann', 'Bob', 'Cid'].slice(0, n).map(seat), 40, false);
      G.mull = {}; mullBusy = false; gateFor = 0; G.revealed = true; G.rules = true; G.active = 0; G.phase = 'main1'; G.draws = null;
      G.players.forEach(pl => { pl.z.hand.length = 0; });
      $('#autoUD').checked = true;
      render();
    };
    const put = (c, p = 0, o = {}) => { const y = inst(c, p); y.sick = false; Object.assign(y, o); P(p).z.battlefield.push(y); log('test: ' + c.name + ' is put down'); checkState(); render(); return y; };
    const give = (c, p = 0, zone = 'hand') => { const y = inst(c, p); if (zone === 'library') P(p).z.library.unshift(y); else P(p).z[zone].push(y); log('test: card'); render(); return y; };
    const where = x => (findInst(x.uid) || {}).zone;
    const settle = async () => { for (let k = 0; k < 60 && (stackItems().length || resolving); k++) { if (!resolving) await resolveTop(); await wait(50); } };
    const mana = (p, s) => { const po = poolOf(P(p)); for (const ch of s) po[ch]++; };
    let want = [], yes = true, optPick = 0, toasts = [], text = '0', many = [], asked = [];
    const toast0 = toast; toast = (m, t) => { toasts.push(String(m)); return toast0(m, t); };
    pickTarget = async (t, cands) => { const w = want.shift(); return cands.find(c => w && (w.p != null && c.k === 'player' ? c.p === w.p : c.uid === w.uid)) || cands[0]; };
    confirmBox = async (msg) => typeof yes === 'function' ? yes(String(msg)) : yes;
    pickOption = async (t, opts) => { asked.push(String(t) + ' :: ' + opts.join(' | ')); return typeof optPick === 'function' ? optPick(String(t), opts) : optPick; };
    pickMany = async () => many;
    pickPlayer = async (t, opts, d) => d != null ? d : opts[0];
    pickCards = async (t, items, o) => items.slice(0, (o && o.need) || 1).map(i => i.uid);
    askText = async () => text;
    const POOL = 'WWWWUUUUBBBBRRRRGGGGCCCCCCCC';
    const left = p => Object.values(P(p).pool || {}).reduce((s, v) => s + v, 0);
    const play = async (x, pool = POOL) => { const f = findInst(x.uid); P(f.p).pool = null; mana(f.p, pool); await playAny(f); await wait(60); await settle(); const l = left(f.p); P(f.p).pool = null; return l; };
    const cast = async (c, p = 0, pool = POOL) => { const x = give(c, p); await play(x, pool); return x; };
    const unread = c => unreadLines(c, trigLines(c)).map(u => u.text || u.line || u).join(' | ');
    const hand = p => P(p).z.hand.length;
    const menu = async (y, a, pool = POOL) => { const f = findInst(y.uid); P(f.p).pool = null; mana(f.p, pool); await ctxExtraAct(a, f); await wait(60); await settle(); const l = left(f.p); P(f.p).pool = null; return l; };
    const items = y => { const it = []; ctxExtra(it, findInst(y.uid)); return it.map(i => i[0] + '→' + i[1]).join(' | '); };
    const use = async (x, re, pool = POOL) => { const f = findInst(x.uid), ab = abilitiesOf(f.zone === 'battlefield' ? cardNow(f.x) : f.x.card).find(a => a.zone === f.zone && re.test(a.label || a.effect || '')); if (!ab) return 'no such ability'; P(f.p).pool = null; mana(f.p, pool); const r = await activate(f, ab); await wait(60); await settle(); const l = left(f.p); P(f.p).pool = null; return r === false ? 'refused' : l; };
    const combat = async () => { for (let i = 0; i < 8 && /^(attack|block|damage)$/.test(phase()); i++) { nextPhase(); await settle(); await wait(30); } };
    let a, b, c, l;
    const life = i => P(i).life;

    const tell = (n = 6) => G.log.slice(-n).map(e => e.msg).join(' | ');
    const pw = y => pt(findInst(y.uid).x, findInst(y.uid).p);
    const kwOf = y => kws(findInst(y.uid).x, findInst(y.uid).p);
    const turn = async () => { endTurn(); await settle(); await wait(40); };
    let d, h, l2, g, w, t, k, n0;
    const walkR = (n, p, loyalty) => { const y = put(C[n], p); y.counters.loyalty = loyalty; checkState(); return y; };
    const loy = y => (findInst(y.uid) || { x: { counters: {} } }).x.counters.loyalty;
    const names = (p, z) => P(p).z[z].map(y => y.card.name).join(', ');
    const P2 = y => pw(y).join('/');
    const attack2 = async (ap, xs, def) => { G.active = ap; G.viewHand = 0; G.phase = 'attack'; delete G.batk; for (const x of xs) toggleAttack(x, ap, def); render(); nextPhase(); render(); await wait(60); };
    const block = async (bb, aa) => { await clickBlock(findInst(bb.uid)); await clickBlock(findInst(aa.uid)); };
    const finish = async () => { for (let k = 0; k < 8 && phase() === 'block'; k++) { await doAct('nextphase', G.active); await wait(80); await settle(); } };
    const cur = y => findInst(y.uid);
    const ctrs = y => JSON.stringify(cur(y).x.counters);
    const toks = (p, re) => P(p).z.battlefield.filter(y => y.token && re.test(y.card.name + ' ' + y.card.type)).length;
    const jace = p => P(p).z.battlefield.find(y => y.token && y.card.name === 'Jace');
    const loyOf = y => y ? (cur(y).x.counters.loyalty || 0) : -1;
    const dummy = mk('Test Wall', 'Creature — Wall', '{1}', '', '0/4', 1);
    const pwk = (n, p = 0) => { const y = put(C[n], p); y.counters.loyalty = parseInt(C[n].loy, 10) || 3; checkState(); return y; };
    Cards.add([dummy]);
    pickMany = async (t, labels) => labels.map((_, i) => i);      // proliferate: tick everything

    let y, e;
    const reset = () => { yes = true; optPick = 0; many = []; want = []; text = '0'; asked = []; toasts = []; };
    const kw = y => [...kwOf(y)].join(',');
    const tp = y => !!cur(y).x.tapped;
    const toMain = async () => { for (let i = 0; i < 4 && phase() !== 'main1'; i++) { nextPhase(); await settle(); await wait(30); } await settle(); await wait(30); };
    // real Oracle text (Scryfall, as printed in the deck)
    const sov = mk('Pride Sovereign', 'Creature — Cat', '{2}{G}', "This creature gets +1/+1 for each other Cat you control.\n{W}, {T}, Exert this creature: Create two 1/1 white Cat creature tokens with lifelink. (An exerted creature won't untap during your next untap step.)", '2/2', 3);
    const lynx = mk('Hungry Lynx', 'Creature — Cat', '{1}{G}', "Cats you control have protection from Rats. (They can't be blocked, targeted, or dealt damage by Rats.)\nAt the beginning of your end step, target opponent creates a 1/1 black Rat creature token with deathtouch.\nWhenever a Rat dies, put a +1/+1 counter on each Cat you control.", '2/2', 2);
    const nish = mk('Phantom Nishoba', 'Creature — Cat Beast Spirit', '{5}{G}{W}', "Trample\nThis creature enters with seven +1/+1 counters on it.\nWhenever this creature deals damage, you gain that much life.\nIf damage would be dealt to this creature, prevent that damage. Remove a +1/+1 counter from this creature.", '0/0', 7);
    const cat = mk('Test Cat', 'Creature — Cat', '{W}', '', '1/1', 1);
    const pinger = mk('Test Rat Pinger', 'Creature — Rat', '{1}', '{T}: This creature deals 1 damage to target creature.', '1/1', 1);
    Cards.add([sov, lynx, nish, cat, pinger]);
    let b1, c1;
    const pickTarget0 = pickTarget;

    // ---------- Pride Sovereign: "{W}, {T}, Exert this creature" ----------
    reset(); start(2); a = put(sov, 0); c1 = put(cat, 0); b1 = put(cat, 0);
    ok('Pride Sovereign: +1/+1 for each other Cat (two): 4/4', P2(a) === '4/4', P2(a));
    { const f = cur(a), ab = abilitiesOf(cardNow(f.x)).find(q => /Exert/.test(q.label)); P(0).pool = null;
      ok('…the exert ability is a real cost, not left to the players: the UI offers it only when {W} can be paid, and it is shown as usable', !!ab && ab.cost.exert === true && ab.cost.other.length === 0 && !abUsable(f.x, 0, ab), ab ? JSON.stringify(ab.cost) : 'no ability');
      mana(0, 'W'); ok('…with {W} in the pool it is usable', abUsable(f.x, 0, ab), 'usable'); P(0).pool = null; }
    l = await use(a, /Create two/i, '');
    ok('Pride Sovereign: without {W} the ability is refused and nothing is tapped', l === 'refused' && !tp(a) && toks(0, /Cat/) === 0, String(l));
    l = await use(a, /Create two/i, 'W');
    ok('Pride Sovereign: {W}, {T}, Exert: two 1/1 white Cat tokens with lifelink, it is tapped, no mana left over', l === 0 && tp(a) && toks(0, /Cat/) === 2 && P(0).z.battlefield.filter(q => q.token).every(q => kwOf(q).has('lifelink') && /Cat/.test(q.card.type) && colorsOf(q.card).has('W')), l + ' ' + tp(a) + ' ' + toks(0, /Cat/));
    ok('…and it is exerted (the game remembers it) and now counts the new Cats: 6/6', cur(a).x.frozen === true && P2(a) === '6/6', cur(a).x.frozen + ' ' + P2(a));
    await turn(); ok('…it stays tapped through the opponent\'s turn', tp(a), String(tp(a)));
    await turn(); ok('…and does NOT untap in my next untap step ("an exerted creature won\'t untap during your next untap step")', tp(a) && G.active === 0 && cur(a).x.frozen !== true, tp(a) + ' ' + G.active + ' ' + cur(a).x.frozen);
    await turn(); await turn();
    ok('…it untaps in the untap step after that', !tp(a), String(tp(a)));
    reset(); start(2); a = put(sov, 0, { sick: true });
    l = await use(a, /Create two/i, 'W');
    ok('Pride Sovereign: a summoning-sick Sovereign can not pay {T}: refused, no tokens, not exerted', l === 'refused' && toks(0, /Cat/) === 0 && !cur(a).x.frozen, String(l));
    reset(); start(2); a = put(sov, 0); l = await use(a, /Create two/i, 'W'); const hadF = cur(a).x.frozen;
    moveInst(a.uid, 0, 'hand'); moveInst(a.uid, 0, 'battlefield');
    ok('…and an exerted creature that leaves and comes back is a new object: no longer exerted', hadF === true && !cur(a).x.frozen, String(cur(a).x.frozen));

    // ---------- Hungry Lynx: protection from Rats ----------
    reset(); start(2); a = put(lynx, 0); c1 = put(cat, 0); b1 = put(bear, 0);
    ok('Hungry Lynx: the Lynx and my other Cat have protection, the Bear does not', kw(a) === 'protection' && kw(c1) === 'protection' && kw(b1) === '', kw(a) + ' | ' + kw(c1) + ' | ' + kw(b1));
    ok('…the opponent\'s Cat does not', (() => { const o = put(cat, 1); return kw(o) === ''; })(), 'opp cat');
    reset(); start(2); a = put(lynx, 0); const r1 = put(rat, 1); G.active = 0;
    await attack2(0, [a], 1); await block(r1, a); await finish(); await settle(); await combat();
    ok('Hungry Lynx attacks, a Rat tries to block: it can not (protection: can\'t be blocked by Rats): Bob takes 2, the Rat lives', P(1).life === 38 && where(r1) === 'battlefield' && !(cur(a).x.dmg > 0), P(1).life + ' ' + where(r1));
    reset(); start(2); b1 = put(bear, 0); const r1b = put(rat, 1); G.active = 0;
    await attack2(0, [b1], 1); await block(r1b, b1); await finish(); await settle(); await combat();
    ok('…a Rat CAN block a Bear (no protection): the Rat dies, the Bear takes 1', where(r1b) === 'graveyard' && cur(b1).x.dmg === 1 && P(1).life === 40, where(r1b) + ' ' + cur(b1).x.dmg);
    reset(); start(2); a = put(lynx, 0); const r2 = put(rat, 1); G.active = 1;
    await attack2(1, [r2], 0); await block(a, r2); await finish(); await settle(); await combat();
    ok('Hungry Lynx blocks an attacking Rat: the damage the Rat deals to it is prevented (0 damage), the Rat dies', where(a) === 'battlefield' && !(cur(a).x.dmg > 0) && where(r2) === 'graveyard', where(a) + ' ' + (cur(a).x.dmg || 0) + ' ' + where(r2));
    reset(); start(2); a = put(lynx, 0); b1 = put(bear, 0); const pg = put(pinger, 1); let seen = null;
    pickTarget = async (t, cands) => { seen = cands.map(q => q.uid).filter(Boolean); return cands.find(q => q.uid === b1.uid) || cands[0]; };
    l = await use(pg, /deals 1 damage/i, '');
    ok('Hungry Lynx: a Rat\'s ability can not target the Lynx (protection), only the Bear', seen && seen.includes(b1.uid) && !seen.includes(a.uid) && cur(b1).x.dmg === 1, JSON.stringify(seen) + ' ' + a.uid + ' ' + b1.uid + ' dmg ' + cur(b1).x.dmg);
    pickTarget = pickTarget0;

    // ---------- Phantom Nishoba: several blockers hit it in one damage step ----------
    reset(); start(2); a = put(nish, 0, { counters: { '+1/+1': 7 } }); const k1 = put(beast, 1), k2 = put(beast, 1); G.active = 0; P(0).life = 20;
    await attack2(0, [a], 1); await block(k1, a); await block(k2, a); await finish(); await settle(); await combat();
    ok('Phantom Nishoba blocked by two 4/4s: all the damage dealt to it is prevented and only ONE +1/+1 counter comes off (all of it is one damage event)', ctrs(a) === '{"+1/+1":6}' && !(cur(a).x.dmg > 0) && where(a) === 'battlefield', ctrs(a) + ' ' + (cur(a).x.dmg || 0) + ' ' + tell(6));
    ok('…and Ann gains life equal to the damage Nishoba dealt (7, spread over the blockers)', P(0).life === 27, String(P(0).life));
    reset(); start(2); a = put(nish, 0, { counters: { '+1/+1': 7 } }); want = [{ uid: a.uid }]; await cast(shock, 1, 'R'); want = [{ uid: a.uid }]; await cast(shock, 1, 'R'); want = [{ uid: a.uid }]; await cast(bolt, 1, 'R');
    ok('Phantom Nishoba: three separate burn spells are three damage events: three counters come off (7 → 4), no damage marked', ctrs(a) === '{"+1/+1":4}' && !(cur(a).x.dmg > 0), ctrs(a));

  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
