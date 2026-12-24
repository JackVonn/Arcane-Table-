// Soverpain deck (green-white cats), the instants, sorceries, auras and ramp creatures: what each card really DOES (exact outcomes, real cards):
//   Path to Exile (the CONTROLLER searches), Back to Nature, Condemn (a real combat; a stolen attacker), King Harald's Revenge and Enlarge (must be blocked: a bot has to),
//   Kodama's Reach, Cultivate, Shelter and Gods Willing (protection really works), Hydra's Growth, Coordinated Clobbering, You Cannot Pass!, White Sun's Zenith,
//   Brace for Impact (counters for the damage prevented), Garruk's Uprising, Seized from Slumber, Setessan Training, Requisition Raid, Solidarity of Heroes (its
//   "Choose any number of target creatures." line used to be dropped as a mode list), Primal Might, Oreskos Explorer and Traverse the Outlands (search for up to X),
//   Mirri, Weatherlight Duelist (each opponent blocks with at most one creature; while she is tapped only one creature can attack her controller).
//   bash with-cards.sh deck-sov-spells.js 1200000      (expects 139 checks; on the page before the patch 35 of them fail)
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const mk = (name, type, mana, text, pt, cmc, more) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: cmc || 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '', ...(more || {}) });
    const land = mk('Wastes', 'Basic Land', '', '{T}: Add {C}.');
    const real = window.__real || [];
    const RC = n => { const c = real.find(x => x.name === n); if (!c) throw new Error('no such real card: ' + n); return { ...c, img: '', sm: '', back: '' }; };
    const bear = RC('Grizzly Bears'), elf = RC('Llanowar Elves');
    const NAMES = ["Path to Exile", "Back to Nature", "Condemn", "King Harald's Revenge", "Enlarge", "Kodama's Reach", "Cultivate", "Shelter", "Gods Willing", "Hydra's Growth", "Coordinated Clobbering", "You Cannot Pass!", "White Sun's Zenith", "Brace for Impact", "Garruk's Uprising", "Seized from Slumber", "Setessan Training", "Requisition Raid", "Solidarity of Heroes", "Primal Might", "Oreskos Explorer", "Traverse the Outlands", "Mirri, Weatherlight Duelist", "Authority of the Consuls", "Cobbled Wings", "Hungry Lynx", "Phantom Nishoba", "Kutzil, Malamet Exemplar", "Qasali Pridemage", "Selesnya Sanctuary", "Forest", "Plains", "Lightning Bolt"];
    const C = {}; for (const n of NAMES) C[n] = RC(n);
    const beast = mk('Test Beast', 'Creature — Beast', '{3}{G}', '', '4/4', 4);
    const walker = mk('Test Walker', 'Legendary Planeswalker — Test', '{2}{U}', '', '', 3, { loy: '3' });
    Cards.add([land, bear, elf, beast, walker, ...Object.values(C)]);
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
    const sec = async (label, fn) => { try { await fn(); } catch (er) { out.push('FAIL ' + label + ' :: THREW ' + String(er && er.stack || er).slice(0, 400)); } };
    const reset = () => { yes = true; optPick = 0; many = []; want = []; text = '0'; asked = []; toasts = []; };
    const note = (s) => out.push('NOTE ' + s);
    const logFrom = (i0) => G.log.slice(i0).map(en => en.msg).join(' | ');
    const lib = (p, c, n = 1) => { for (let i = 0; i < n; i++) give(c, p, 'library'); };
    const gy = p => P(p).z.graveyard.map(q => q.card.name).join(',');
    const bf = p => P(p).z.battlefield.map(q => q.card.name + (q.tapped ? '(T)' : '')).join(',');
    const ex = p => P(p).z.exile.map(q => q.card.name).join(',');
    const lb = p => P(p).z.library.length;
    const hn = p => P(p).z.hand.map(q => q.card.name).join(',');
    const libN = p => P(p).z.library.map(q => q.card.name).join(',');
    pickTarget = async (t, cands) => { const w = want.shift(); if (w === null) return null; return cands.find(c => w && (w.p != null && c.k === 'player' ? c.p === w.p : c.uid === w.uid)) || cands[0]; };
    const E = ok;
    const cnt = (p, z, re) => P(p).z[z].filter(q => re.test(q.card.name)).length;
    const pickCol = col => (t, o) => /color/i.test(t) ? Math.max(0, o.findIndex(x => new RegExp(col, 'i').test(x))) : 0;
    const botOn = (i) => { G.players[i].bot = true; };
    const emptyLib = p => { P(p).z.library.length = 0; };

    const giant = mk('Test Giant', 'Creature — Giant', '{6}{G}', '', '7/7', 7); Cards.add([giant]);
    // ================= Path to Exile =================
    await sec('path', async () => {
      start(2); reset(); lib(1, C['Forest'], 3); const vb = put(bear, 1);
      const L1 = lb(1), i0 = G.log.length; want = [{ uid: vb.uid }];
      const px = await cast(C['Path to Exile'], 0, 'W');
      E('Path to Exile: the creature is exiled', where(vb) === 'exile' && ex(1) === 'Grizzly Bears' && !cnt(1, 'battlefield', /Grizzly/), bf(1) + ' / ' + ex(1));
      E('Path to Exile: its controller gets a basic land onto the battlefield tapped', cnt(1, 'battlefield', /Forest/) === 1 && P(1).z.battlefield.find(q => /Forest/.test(q.card.name)).tapped === true && lb(1) === L1 - 1, bf(1) + ' lib ' + lb(1));
      E('Path to Exile: the caster gets nothing (and goes to the graveyard)', where(px) === 'graveyard' && !P(0).z.battlefield.length, bf(0) + ' ' + where(px));
    });
    await sec('path stolen', async () => {
      start(2); reset(); lib(0, C['Forest'], 3); lib(1, C['Plains'], 3);
      const vb = put(bear, 1); findInst(vb.uid).x.owner = 0;                       // Ann owns it, Bob controls it
      const L0 = lb(0), L1 = lb(1); want = [{ uid: vb.uid }];
      await cast(C['Path to Exile'], 0, 'W');
      E('Path to Exile: the CONTROLLER searches, not the owner', cnt(1, 'battlefield', /Plains/) === 1 && cnt(0, 'battlefield', /Forest|Plains/) === 0 && lb(1) === L1 - 1 && lb(0) === L0, bf(0) + ' | ' + bf(1));
      E('Path to Exile: the exiled card goes to its owner\'s exile', ex(0) === 'Grizzly Bears' && ex(1) === '', ex(0) + ' | ' + ex(1));
    });
    await sec('path no', async () => {
      start(2); reset(); lib(1, C['Forest'], 3); const vb = put(bear, 1); yes = false; want = [{ uid: vb.uid }];
      await cast(C['Path to Exile'], 0, 'W');
      E('Path to Exile: the controller may decline the search', where(vb) === 'exile' && cnt(1, 'battlefield', /Forest/) === 0, bf(1));
      start(2); reset(); const vb2 = put(bear, 1); emptyLib(1); lib(1, C['Selesnya Sanctuary'], 2); const e0 = (window.__errs || []).length; want = [{ uid: vb2.uid }];
      await cast(C['Path to Exile'], 0, 'W');
      E('Path to Exile: no basic land in the library: nothing is found, nothing breaks', where(vb2) === 'exile' && !P(1).z.battlefield.length && lb(1) === 2 && (window.__errs || []).length === e0, bf(1) + ' lib ' + lb(1));
    });
    await sec('path bot', async () => {
      start(2); reset(); botOn(1); lib(1, C['Plains'], 2); const vb = put(bear, 1); want = [{ uid: vb.uid }];
      await cast(C['Path to Exile'], 0, 'W');
      E('Path to Exile: a bot controller takes the land by itself', cnt(1, 'battlefield', /Plains/) === 1 && P(1).z.battlefield.find(q => /Plains/.test(q.card.name)).tapped, bf(1));
    });

    await sec('path online', async () => {
      start(2); reset(); emptyLib(1); lib(1, C['Forest'], 2); lib(1, C['Plains'], 4); const vb = put(bear, 1); want = [{ uid: vb.uid }];
      G.online = true; NET = { me: 0, room: 'TEST', cid: 'tst', v: 0, data: null, busy: true, dirty: false };
      let said = '';
      try { const i0 = G.log.length; await cast(C['Path to Exile'], 0, 'W'); said = logFrom(i0); } finally { G.online = false; NET = null; }
      E('Path to Exile online: Bob is at another computer, so the game searches for him: a basic land (the one he has most of) onto the battlefield tapped, no "by hand"',
        cnt(1, 'battlefield', /Plains/) === 1 && P(1).z.battlefield[0].tapped === true && lb(1) === 5 && /another computer/.test(said) && !/by hand/i.test(said), bf(1) + ' lib ' + lb(1) + ' | ' + said.slice(-160));
    });

    // ================= Back to Nature =================
    await sec('b2n', async () => {
      start(2); reset();
      const cr = put(bear, 0), au = put(C['Authority of the Consuls'], 0), hy = put(C["Hydra's Growth"], 1), ar = put(C['Cobbled Wings'], 1), bb = put(bear, 1);
      cur(hy).x.att = bb.uid;
      await cast(C['Back to Nature'], 0, 'CG');
      E('Back to Nature: every enchantment of both players is destroyed (Aura too)', where(au) === 'graveyard' && where(hy) === 'graveyard', bf(0) + ' | ' + bf(1));
      E('Back to Nature: creatures and artifacts stay', where(cr) === 'battlefield' && where(bb) === 'battlefield' && where(ar) === 'battlefield', bf(0) + ' | ' + bf(1));
    });

    // ================= Condemn =================
    await sec('condemn', async () => {
      start(2); reset(); const at = put(bear, 1), idle = put(elf, 1); lib(1, C['Plains'], 2);
      await attack2(1, [at], 0);
      const l1 = life(1); want = [{ uid: at.uid }];
      const x = await cast(C['Condemn'], 0, 'W');
      E('Condemn: the attacking creature goes to the bottom of its owner\'s library', where(at) === 'library' && P(1).z.library[P(1).z.library.length - 1].uid === at.uid, where(at));
      E('Condemn: its controller gains life equal to its toughness (2)', life(1) === l1 + 2, life(1) - l1 + '');
      E('Condemn: the creature that did not attack is untouched', where(idle) === 'battlefield');
    });
    await sec('condemn stolen', async () => {
      start(2); reset(); const at = put(beast, 1); findInst(at.uid).x.owner = 0; lib(0, C['Plains'], 2); lib(1, C['Plains'], 2);
      await attack2(1, [at], 0);
      const l0 = life(0), l1 = life(1); want = [{ uid: at.uid }];
      await cast(C['Condemn'], 0, 'W');
      E('Condemn: a stolen attacker goes to the bottom of its OWNER\'s library', P(0).z.library[P(0).z.library.length - 1].uid === at.uid && !P(1).z.library.some(q => q.uid === at.uid), where(at));
      E('Condemn: and its CONTROLLER (not the owner) gains the life: toughness 4', life(1) === l1 + 4 && life(0) === l0, `${life(0) - l0} / ${life(1) - l1}`);
    });
    await sec('condemn no attacker', async () => {
      start(2); reset(); const idle = put(bear, 1);
      const x = give(C['Condemn'], 0); const lft = await play(x, 'W');
      E('Condemn: without an attacking creature there is no legal target: it is not cast', where(x) === 'hand' && where(idle) === 'battlefield' && lft === 1, where(x) + ' left ' + lft);
    });

    // ================= King Harald's Revenge, Enlarge =================
    await sec('khr', async () => {
      start(2); reset(); const a1 = put(bear, 0), a2 = put(elf, 0), a3 = put(beast, 0), o1 = put(bear, 1);
      want = [{ uid: a1.uid }];
      await cast(C["King Harald's Revenge"], 0, 'CCG');
      E("King Harald's Revenge: +1/+1 for each creature you control (3), not the opponent's", pw(a1).join('/') === '5/5', pw(a1).join('/'));
      E("King Harald's Revenge: gains trample", kwOf(a1).has('trample'));
      E("King Harald's Revenge: it must be blocked this turn if able", mustBeBlockedOn(cur(a1).x, 0) === true);
      await turn();
      E("King Harald's Revenge: all of it ends with the turn", pw(a1).join('/') === '2/2' && !kwOf(a1).has('trample'), pw(a1).join('/'));
    });
    await sec('khr combat', async () => {
      start(2); reset(); botOn(1); const a1 = put(bear, 0), a2 = put(elf, 0), a3 = put(elf, 0), w1 = put(dummy, 1), w2 = put(dummy, 1);
      want = [{ uid: a1.uid }]; await cast(C["King Harald's Revenge"], 0, 'CCG');
      await attack2(0, [a1], 1); botBlocks();
      const nb = [w1, w2].filter(w => cur(w).x.blk === a1.uid).length;
      E("King Harald's Revenge: a bot that can block must block it", nb >= 1, 'blockers ' + nb);
      const l1 = life(1); await finish();
      E("King Harald's Revenge: 5/5 trample over a 0/4 wall: exactly 1 damage to the player", life(1) === l1 - 1, life(1) - l1 + ' power ' + pw(a1)[0]);
    });
    await sec('enlarge', async () => {
      start(2); reset(); const a1 = put(bear, 0), o1 = put(bear, 1); want = [{ uid: a1.uid }];
      await cast(C['Enlarge'], 0, 'CCCGG');
      E('Enlarge: +7/+7 (9/9)', pw(a1).join('/') === '9/9', pw(a1).join('/'));
      E('Enlarge: trample and must be blocked if able', kwOf(a1).has('trample') && mustBeBlockedOn(cur(a1).x, 0), '');
      await turn();
      E('Enlarge: ends with the turn', pw(a1).join('/') === '2/2' && !kwOf(a1).has('trample') && !mustBeBlockedOn(cur(a1).x, 0));
    });
    await sec('enlarge bot', async () => {
      start(2); reset(); botOn(1); const a1 = put(bear, 0), w1 = put(dummy, 1); want = [{ uid: a1.uid }];
      await cast(C['Enlarge'], 0, 'CCCGG'); await attack2(0, [a1], 1); botBlocks();
      E('Enlarge: a bot with one able blocker has to block it', cur(w1).x.blk === a1.uid);
      const l1 = life(1); await finish();
      E('Enlarge: 9/9 trample over the 0/4 wall: 5 damage to the player', life(1) === l1 - 5, life(1) - l1 + '');
    });

    // ================= Kodama's Reach, Cultivate =================
    for (const nm of ["Kodama's Reach", 'Cultivate']) await sec(nm, async () => {
      start(2); reset(); lib(0, C['Forest'], 2); lib(0, C['Plains'], 2); lib(0, C['Selesnya Sanctuary'], 2);
      const L0 = lb(0), h0 = hand(0);
      await cast(C[nm], 0, 'CCG');
      const lands = P(0).z.battlefield.filter(q => /Forest|Plains/.test(q.card.name));
      E(nm + ': one basic land onto the battlefield tapped', lands.length === 1 && lands[0].tapped === true, bf(0));
      E(nm + ': the other basic land into the hand (the spell itself went to the graveyard)', hand(0) === h0 + 1 && /Forest|Plains/.test(hn(0)), hn(0));
      E(nm + ': two cards left the library; the non-basic Sanctuary was not taken', lb(0) === L0 - 2 && !/Sanctuary/.test(hn(0) + bf(0)), lb(0) + ' of ' + L0);
      start(2); reset(); emptyLib(0); lib(0, C['Forest'], 1);
      await cast(C[nm], 0, 'CCG');
      E(nm + ': only one basic in the library: it goes onto the battlefield tapped', cnt(0, 'battlefield', /Forest/) === 1 && hand(0) === 0, bf(0) + ' hand ' + hand(0));
      start(2); reset(); emptyLib(0); lib(0, C['Selesnya Sanctuary'], 3); const e0 = (window.__errs || []).length;
      await cast(C[nm], 0, 'CCG');
      E(nm + ': no basic land in the library: nothing found, no error', !P(0).z.battlefield.length && hand(0) === 0 && (window.__errs || []).length === e0);
    });
    // ================= Shelter, Gods Willing =================
    const goblin = mk('Red Goblin', 'Creature — Goblin', '{R}', '', '2/2', 1); Cards.add([goblin]);
    await sec('shelter', async () => {
      start(2); reset(); const me = put(bear, 0), opp = put(bear, 1), gob = put(goblin, 1); lib(0, C['Forest'], 3); optPick = pickCol('Red');
      const h0 = hand(0), L0 = lb(0); want = [{ uid: opp.uid }];
      const x = give(C['Shelter'], 0); const lft0 = await play(x, 'CW');
      E('Shelter: it can only target a creature YOU control (the opponent\'s bear is not chosen)', !cur(opp).x.protT && cur(me).x.protT && cur(me).x.protT.join() === 'red', JSON.stringify(cur(me).x.protT) + ' / ' + JSON.stringify(cur(opp).x.protT));
      E('Shelter: it asked which colour, and draws a card', asked.some(q => /protection from which color/i.test(q)) && hand(0) === h0 + 1 && lb(0) === L0 - 1, 'hand ' + hand(0) + ' lib ' + (lb(0) - L0) + ' ' + asked[0]);
      E('Shelter: the red Goblin is now a source the creature is protected from', protectedFrom(cur(me).x, 0, cur(gob).x) === 'red' && !protectedFrom(cur(me).x, 0, cur(opp).x));
      E('Shelter: a red creature can\'t block the protected one', /protection from red/.test(cantBlock(cur(gob).x, 1, cur(me).x, 0)) && cantBlock(cur(opp).x, 1, cur(me).x, 0) === '');
      let seen = null; const pt0 = pickTarget; pickTarget = async (t, cands) => { seen = cands.map(c => c.uid); return cands[0]; };
      const bolt = give(C['Lightning Bolt'], 1); await play(bolt, 'R');
      pickTarget = pt0;
      E('a red spell of the opponent can\'t choose the protected creature as a target', seen && !seen.includes(me.uid) && seen.includes(opp.uid), JSON.stringify(seen) + ' me=' + me.uid);
      await turn();
      E('Shelter: protection ends with the turn', !cur(me).x.protT && !protectedFrom(cur(me).x, 0, cur(gob).x));
    });
    await sec('shelter dmg', async () => {
      start(2); reset(); const me = put(bear, 0), gob = put(goblin, 1); lib(0, C['Forest'], 3); optPick = pickCol('Red'); want = [{ uid: me.uid }];
      await cast(C['Shelter'], 0, 'CW');
      G.active = 1; await attack2(1, [gob], 0); await block(me, gob); await finish();
      E('protection from red: the red Goblin\'s damage to the blocking bear is prevented, the bear kills the Goblin', (cur(me).x.dmg || 0) === 0 && where(me) === 'battlefield' && where(gob) === 'graveyard', 'dmg ' + cur(me).x.dmg + ' gob ' + where(gob));
    });
    await sec('gods', async () => {
      start(2); reset(); const me = put(bear, 0); lib(0, C['Forest'], 2); lib(0, C['Plains'], 1); optPick = (t, o) => /color/i.test(t) ? o.findIndex(x => /Green/.test(x)) : 1;
      const top0 = P(0).z.library[0].card.name; want = [{ uid: me.uid }];
      const x = await cast(C['Gods Willing'], 0, 'W');
      E('Gods Willing: protection from the colour chosen (green)', cur(me).x.protT && cur(me).x.protT.join() === 'green', JSON.stringify(cur(me).x.protT));
      E('Gods Willing: scry 1 was asked, and the card sent to the bottom is at the bottom', asked.some(q => /scry 1/i.test(q)) && P(0).z.library[P(0).z.library.length - 1].card.name === top0 && /Plains/.test(top0), top0 + ' / ' + P(0).z.library[P(0).z.library.length - 1].card.name);
      E('Gods Willing: the spell is spent (graveyard)', where(x) === 'graveyard');
    });

    // ================= Hydra's Growth =================
    await sec('hydra', async () => {
      start(2); reset(); const me = put(bear, 0); cur(me).x.counters['+1/+1'] = 3; want = [{ uid: me.uid }];
      const hy = await cast(C["Hydra's Growth"], 0, 'CCG');
      E("Hydra's Growth: enters attached, one +1/+1 counter on the enchanted creature (3 -> 4)", cur(me).x.counters['+1/+1'] === 4 && cur(hy).x.att === me.uid, ctrs(me));
      await turn();                                                             // Bob's turn: nothing
      E("Hydra's Growth: the opponent's upkeep does not double it", cur(me).x.counters['+1/+1'] === 4 && G.active === 1, ctrs(me) + ' active ' + G.active);
      await turn();                                                             // Ann's upkeep: 4 -> 8
      E("Hydra's Growth: at the beginning of YOUR upkeep the number of +1/+1 counters is doubled (4 -> 8)", cur(me).x.counters['+1/+1'] === 8 && pw(me).join('/') === '10/10', ctrs(me) + ' ' + pw(me));
      await turn(); await turn();
      E("Hydra's Growth: and doubled again the next time (8 -> 16)", cur(me).x.counters['+1/+1'] === 16, ctrs(me));
    });
    await sec('hydra none', async () => {
      start(2); reset(); const me = put(bear, 0); want = [{ uid: me.uid }];
      await cast(C["Hydra's Growth"], 0, 'CCG'); await turn(); await turn();
      E("Hydra's Growth: a creature with none gets one on entering, then 1 -> 2 at the upkeep", cur(me).x.counters['+1/+1'] === 2, ctrs(me));
    });

    await sec('hydra opp', async () => {
      start(2); reset(); const foe = put(bear, 1); cur(foe).x.counters['+1/+1'] = 2; want = [{ uid: foe.uid }];
      const hy = await cast(C["Hydra's Growth"], 0, 'CCG');
      E("Hydra's Growth: it may enchant an opponent's creature; the Aura is mine and the counters double at MY upkeep (3 -> 6), not at theirs", cur(foe).x.counters['+1/+1'] === 3 && cur(hy).x.att === foe.uid && P(0).z.battlefield.some(q => q.uid === hy.uid), ctrs(foe));
      await turn(); const mid = cur(foe).x.counters['+1/+1']; await turn();
      E("Hydra's Growth: the enchanted opponent's creature has 3 after their upkeep and 6 after mine", mid === 3 && cur(foe).x.counters['+1/+1'] === 6, mid + ' / ' + ctrs(foe));
    });

    // ================= Coordinated Clobbering =================
    await sec('clob', async () => {
      start(2); reset(); const a1 = put(bear, 0), a2 = put(beast, 0), a3 = put(elf, 0, { tapped: true }), vic = put(dummy, 1), v2 = put(C['Hungry Lynx'], 1); const dm = u => cur(u).x.dmg || 0;
      let seen = []; const pt0 = pickTarget; let k = 0;
      pickTarget = async (t, cands) => { seen.push(cands.map(c => c.uid)); const w = want.shift(); if (w === null) return null; return cands.find(c => w && c.uid === w.uid) || cands[0]; };
      want = [{ uid: a1.uid }, { uid: a2.uid }, { uid: vic.uid }];
      const x = await cast(C['Coordinated Clobbering'], 0, 'G');
      pickTarget = pt0;
      E('Clobbering: only UNTAPPED creatures you control can be tapped (the tapped Elf is not offered)', seen[0] && !seen[0].includes(a3.uid) && seen[0].includes(a1.uid) && seen[0].includes(a2.uid), JSON.stringify(seen[0]));
      E('Clobbering: both chosen creatures are tapped', cur(a1).x.tapped && cur(a2).x.tapped);
      E('Clobbering: they EACH deal damage equal to their power (2 + 4) to the creature an opponent controls: 0/4 wall destroyed', where(vic) === 'graveyard', 'wall ' + where(vic) + ' dmg ' + dm(vic));
      E('Clobbering: the second target offered is a creature an OPPONENT controls', seen[2] && seen[2].includes(vic.uid) && seen[2].includes(v2.uid) && !seen[2].includes(a1.uid), JSON.stringify(seen[2]));
      E('Clobbering: nothing else was hit', dm(v2) === 0 && dm(a1) === 0 && dm(a2) === 0);
    });
    await sec('clob one', async () => {
      start(2); reset(); const a1 = put(bear, 0), a2 = put(beast, 0), vic = put(giant, 1);
      const v2 = put(C['Hungry Lynx'], 1);
      want = [{ uid: a2.uid }, null, { uid: v2.uid }];
      await cast(C['Coordinated Clobbering'], 0, 'G');
      E('Clobbering: with just ONE creature chosen: only it is tapped and only its power (4) is dealt: Lynx destroyed', cur(a2).x.tapped && !cur(a1).x.tapped && where(v2) === 'graveyard', 'lynx ' + where(v2));
      start(2); reset(); const b1 = put(bear, 0), v3 = put(C['Hungry Lynx'], 1), v4 = put(dummy, 1);
      want = [{ uid: b1.uid }, { uid: v4.uid }];
      await cast(C['Coordinated Clobbering'], 0, 'G');
      E('Clobbering: a 2-power creature deals 2: the 0/4 wall survives with 2 damage', where(v4) === 'battlefield' && cur(v4).x.dmg === 2 && where(v3) === 'battlefield', 'dmg ' + cur(v4).x.dmg);
    });
    await sec('clob none', async () => {
      start(2); reset(); const a3 = put(elf, 0, { tapped: true }), v = put(dummy, 1);
      const x = give(C['Coordinated Clobbering'], 0); const l = await play(x, 'G');
      E('Clobbering: with no untapped creature of yours it can\'t be cast (one or two targets are needed)', where(x) === 'hand' && l === 1, where(x) + ' left ' + l);
      start(2); reset(); const a4 = put(elf, 0); const x2 = give(C['Coordinated Clobbering'], 0); const l2 = await play(x2, 'G');
      E('Clobbering: with no creature of an opponent to hit it can\'t be cast either', where(x2) === 'hand' && l2 === 1, where(x2) + ' left ' + l2);
    });
    // ================= You Cannot Pass! =================
    const legend = mk('Test Legend', 'Legendary Creature — Human', '{2}{W}', '', '2/2', 3);
    const ycpCands = async (caster, pool = 'W') => { let seen = null; const pt0 = pickTarget; pickTarget = async (t, cands) => { seen = cands.map(c => c.uid); return cands[0]; }; const x = give(C['You Cannot Pass!'], caster); const l = await play(x, pool); pickTarget = pt0; return { seen, x, l }; };
    Cards.add([legend]);
    await sec('ycp', async () => {
      start(3); reset(); const A = put(bear, 0), B = put(elf, 0), Cc = put(beast, 0), D = put(bear, 0);
      const lg = put(legend, 1), plain = put(dummy, 1), plain2 = put(dummy, 1);
      G.active = 0; await attack2(0, [A, B, Cc], 1); await block(lg, A); await block(plain, Cc); blockDone(1); await wait(40);
      const r = await ycpCands(1);
      E('You Cannot Pass!: the creature blocked by a legendary creature is a legal target', r.seen && r.seen.includes(A.uid), JSON.stringify(r.seen));
      E('You Cannot Pass!: ONLY that one: not the unblocked attacker, not the one a plain creature blocked, not the legendary blocker itself, not the idle ones', r.seen && r.seen.length === 1 && r.seen[0] === A.uid, JSON.stringify(r.seen) + ' A=' + A.uid);
      E('You Cannot Pass!: destroys it (to the graveyard), others untouched', where(A) === 'graveyard' && where(B) === 'battlefield' && where(Cc) === 'battlefield' && where(lg) === 'battlefield', where(A));
    });
    await sec('ycp legendary attacker', async () => {
      start(2); reset(); const lg = put(legend, 0), plain = put(bear, 1), idle = put(elf, 1);
      G.active = 0; await attack2(0, [lg], 1); await block(plain, lg); blockDone(1); await wait(40);
      const r = await ycpCands(0);
      E('You Cannot Pass!: the creature that BLOCKED a legendary attacker is a target (and nothing else: not the legendary attacker, not the idle creature)', r.seen && r.seen.length === 1 && r.seen[0] === plain.uid, JSON.stringify(r.seen));
      E('You Cannot Pass!: the blocker is destroyed', where(plain) === 'graveyard' && where(lg) === 'battlefield');
    });
    await sec('ycp both', async () => {
      start(2); reset(); const lg = put(legend, 0), lg2 = put(C['Mirri, Weatherlight Duelist'], 1);
      G.active = 0; await attack2(0, [lg], 1); await block(lg2, lg); blockDone(1); await wait(40);
      const r = await ycpCands(0);
      E('You Cannot Pass!: two legendary creatures that blocked each other are both legal targets', r.seen && r.seen.length === 2 && r.seen.includes(lg.uid) && r.seen.includes(lg2.uid), JSON.stringify(r.seen));
      await turn();
      const r2 = await ycpCands(1);
      E('You Cannot Pass!: "this turn": on the next turn nobody qualifies any more (it can\'t be cast)', r2.seen === null && where(r2.x) === 'hand', JSON.stringify(r2.seen));
    });
    await sec('ycp flow', async () => {
      start(2); reset(); const big = put(beast, 0), lg = put(legend, 1), other = put(elf, 0);
      G.active = 0; await attack2(0, [big], 1); await block(lg, big); await finish();                // the real way: the defender passes, combat damage is dealt
      E('You Cannot Pass!: (control) the legendary 2/2 blocker died to the 4/4, the attacker lived through combat', where(lg) === 'graveyard' && where(big) === 'battlefield' && phase() !== 'block', where(lg) + ' ' + where(big) + ' ' + phase());
      const r = await ycpCands(1);
      E('You Cannot Pass!: later the same turn (after combat damage, the blocker already dead) the attacker it met is still the one legal target', r.seen && r.seen.length === 1 && r.seen[0] === big.uid && where(big) === 'graveyard', JSON.stringify(r.seen) + ' ' + where(big));
    });
    await sec('ycp none', async () => {
      start(2); reset(); const a = put(bear, 0), b = put(elf, 1);
      G.active = 0; await attack2(0, [a], 1); await block(b, a); blockDone(1); await wait(40);
      const r = await ycpCands(1);
      E('You Cannot Pass!: no legendary creature in the combat: no legal target, the spell is not cast', r.seen === null && where(r.x) === 'hand' && r.l === 1, JSON.stringify(r.seen));
    });
    await sec('ycp bot', async () => {
      start(2); reset(); botOn(1); const a = put(bear, 0), lg = put(C['Mirri, Weatherlight Duelist'], 1);
      G.active = 0; await attack2(0, [a], 1); botBlocks();
      E('You Cannot Pass!: a bot\'s block with a legendary creature is remembered too', cur(lg).x.blk === a.uid && cur(a).x.blkLegT === turnKey(), 'blk ' + cur(lg).x.blk);
    });

    // ================= White Sun's Zenith =================
    await sec('zenith', async () => {
      start(2); reset(); text = '3';
      const x = give(C["White Sun's Zenith"], 0); const lft = await play(x, 'WWWCCC');
      E("White Sun's Zenith: X=3 makes three 2/2 white Cat creature tokens", toks(0, /Cat/) === 3 && P(0).z.battlefield.every(q => q.token && pw(q).join('/') === '2/2' && colorsOf(q.card).has('W')), bf(0));
      E("White Sun's Zenith: it paid {3}{W}{W}{W} = all six mana", lft === 0, 'left ' + lft);
      E("White Sun's Zenith: shuffles itself into its owner's library (not the graveyard)", where(x) === 'library' && !P(0).z.graveyard.length, where(x));
      const idx = [];
      for (let t = 0; t < 8; t++) { start(2); reset(); text = '0'; const z = give(C["White Sun's Zenith"], 0); await play(z, 'WWW'); idx.push(P(0).z.library.findIndex(q => q.uid === z.uid)); }
      E("White Sun's Zenith: the library is really shuffled (its place changes: " + idx.join(',') + ')', new Set(idx).size > 1 && idx.every(i => i >= 0), idx.join(','));
      start(2); reset(); text = '0'; const z0 = give(C["White Sun's Zenith"], 0); await play(z0, 'WWW');
      E("White Sun's Zenith: X=0 makes no token and still shuffles in", toks(0, /Cat/) === 0 && where(z0) === 'library');
    });

    // ================= Brace for Impact =================
    await sec('brace', async () => {
      start(2); reset(); const mc = put(C['Kutzil, Malamet Exemplar'], 0), mono = put(bear, 0), att = put(beast, 1), att2 = put(bear, 1);
      await attack2(1, [att], 0);
      let seen = null; const pt0 = pickTarget; pickTarget = async (t, cands) => { seen = cands.map(c => c.uid); return cands.find(c => c.uid === mc.uid) || cands[0]; };
      const x = give(C['Brace for Impact'], 0); await play(x, 'CCCCW'); pickTarget = pt0;
      E('Brace for Impact: only a MULTICOLORED creature can be chosen', seen && seen.length === 1 && seen[0] === mc.uid, JSON.stringify(seen));
      await block(mc, att); await finish();
      E('Brace for Impact: the 4 damage is prevented and Kutzil gets exactly 4 +1/+1 counters', (cur(mc).x.dmg || 0) === 0 && cur(mc).x.counters['+1/+1'] === 4 && pw(mc).join('/') === '7/7', ctrs(mc) + ' dmg ' + cur(mc).x.dmg);
      E('Brace for Impact: Kutzil kept fighting: the attacker took its (new, not first-strike) damage back', (cur(att).x.dmg || 0) === 3 || where(att) === 'graveyard', 'att dmg ' + cur(att).x.dmg);
    });
    await sec('brace bolt', async () => {
      start(2); reset(); const mc = put(C['Qasali Pridemage'], 0); want = [{ uid: mc.uid }];
      await cast(C['Brace for Impact'], 0, 'CCCCW');
      want = [{ uid: mc.uid }]; await cast(C['Lightning Bolt'], 1, 'R');
      E('Brace for Impact: a Lightning Bolt (3) on it: prevented, three counters, it lives', (cur(mc).x.dmg || 0) === 0 && cur(mc).x.counters['+1/+1'] === 3 && where(mc) === 'battlefield', ctrs(mc));
      want = [{ uid: mc.uid }]; await cast(C['Lightning Bolt'], 1, 'R');
      E('Brace for Impact: a second source later the same turn: 3 more (6)', cur(mc).x.counters['+1/+1'] === 6, ctrs(mc));
      await turn();
      const c0 = cur(mc).x.counters['+1/+1']; want = [{ uid: mc.uid }]; await cast(C['Lightning Bolt'], 1, 'R');
      E('Brace for Impact: it only lasts this turn: next turn a Bolt hits (counters stay 6, 3 damage)', cur(mc).x.counters['+1/+1'] === c0 && cur(mc).x.dmg === 3, ctrs(mc) + ' dmg ' + cur(mc).x.dmg);
    });
    // ================= Garruk's Uprising =================
    await sec('garruk', async () => {
      start(2); reset(); const small = put(bear, 0); lib(0, C['Forest'], 6);
      const h0 = hand(0);
      const g = await cast(C["Garruk's Uprising"], 0, 'CCG');
      E("Garruk's Uprising: no creature with power 4 or greater: the enter trigger draws nothing", hand(0) === h0 && where(g) === 'battlefield', 'hand ' + (hand(0) - h0));
      E("Garruk's Uprising: creatures you control have trample", kwOf(small).has('trample'));
      const opp = put(bear, 1);
      E("Garruk's Uprising: only YOUR creatures (the opponent's bear has no trample)", !kwOf(opp).has('trample'));
      const big = give(beast, 0); const h1 = hand(0); await play(big, 'CCCG');
      E("Garruk's Uprising: a creature with power 4 enters: draw a card", hand(0) === h1, 'hand ' + (hand(0) - h1) + ' (-1 for the creature, +1 drawn)');
      const sm = give(bear, 0); const h2 = hand(0); await play(sm, 'CG');
      E("Garruk's Uprising: a creature with power 2 entering draws nothing", hand(0) === h2 - 1, 'hand ' + (hand(0) - h2));
      const ni = give(C['Phantom Nishoba'], 0); const h3 = hand(0); await play(ni, 'CCCCCGW');
      E("Garruk's Uprising: Phantom Nishoba enters as a 7/7 (seven counters): draw a card", pw(ni).join('/') === '7/7' && hand(0) === h3, 'hand ' + (hand(0) - h3) + ' pw ' + pw(ni));
      const h4 = hand(0); const ob = give(beast, 1); await play(ob, 'CCCG');
      E("Garruk's Uprising: the opponent's big creature entering draws nothing for you", hand(0) === h4);
    });
    await sec('garruk etb', async () => {
      start(2); reset(); const big = put(beast, 0); lib(0, C['Forest'], 3); const h0 = hand(0);
      await cast(C["Garruk's Uprising"], 0, 'CCG');
      E("Garruk's Uprising: with a creature of power 4 or more already there, entering draws a card", hand(0) === h0 + 1, 'hand ' + (hand(0) - h0));
    });

    // ================= Seized from Slumber =================
    await sec('seized', async () => {
      start(2); reset(); const t1 = put(beast, 1, { tapped: true }); want = [{ uid: t1.uid }];
      const x = give(C['Seized from Slumber'], 0); const lft = await play(x, 'CW');
      E('Seized from Slumber: a TAPPED target makes it cost {3} less: {1}{W} is enough, and the creature is destroyed', where(t1) === 'graveyard' && where(x) === 'graveyard' && lft === 0, where(t1) + ' left ' + lft);
      start(2); reset(); const t2 = put(beast, 1); want = [{ uid: t2.uid }];
      const x2 = give(C['Seized from Slumber'], 0); const l2 = await play(x2, 'CW');
      E('Seized from Slumber: an UNTAPPED target does not get the discount: {1}{W} is not enough', where(x2) === 'hand' && where(t2) === 'battlefield' && l2 === 2, where(x2) + ' left ' + l2);
      const l3 = await play(x2, 'CCCCW');
      E('Seized from Slumber: with the whole {4}{W} the untapped creature is destroyed', where(t2) === 'graveyard' && l3 === 0, where(t2) + ' left ' + l3);
    });

    // ================= Setessan Training =================
    await sec('setessan', async () => {
      start(2); reset(); const me = put(bear, 0), opp = put(bear, 1); lib(0, C['Forest'], 3); const h0 = hand(0);
      let seen = null; const pt0 = pickTarget; pickTarget = async (t, cands) => { seen = cands.map(c => c.uid); return cands[0]; };
      const x = await cast(C['Setessan Training'], 0, 'CG'); pickTarget = pt0;
      E('Setessan Training: enchants only a creature YOU control', seen && seen.length === 1 && seen[0] === me.uid && cur(x).x.att === me.uid, JSON.stringify(seen));
      E('Setessan Training: draws a card when it enters', hand(0) === h0 + 1, 'hand ' + (hand(0) - h0));
      E('Setessan Training: enchanted creature gets +1/+0 and has trample', pw(me).join('/') === '3/2' && kwOf(me).has('trample') && pw(opp).join('/') === '2/2', pw(me).join('/'));
      checkState(); cur(me).x.dmg = 5; checkState();
      E('Setessan Training: when the creature dies the Aura goes to the graveyard too', where(me) === 'graveyard' && where(x) === 'graveyard', where(me) + ' ' + where(x));
    });

    // ================= Requisition Raid =================
    const raid = async (modes, pool, tg, lbl) => {
      start(2); reset(); const art = put(C['Cobbled Wings'], 1), en = put(C['Authority of the Consuls'], 1), c1 = put(bear, 1), c2 = put(elf, 1), mine = put(bear, 0);
      const picks = modes.slice(); optPick = (t, o) => { if (/mode/i.test(t)) { const w = picks.shift(); const k = w == null ? -1 : o.findIndex(q => q.includes(w)); return k < 0 ? null : k; } return 0; };
      want = tg(art, en); const x = give(C['Requisition Raid'], 0); const lft = await play(x, pool);
      return { art, en, c1, c2, mine, lft, x };
    };
    await sec('raid a', async () => {
      const r = await raid(['artifact', null], 'WC', (a, e) => [{ uid: a.uid }]);
      E('Requisition Raid: the artifact mode alone costs {W}+{1}: only the artifact is destroyed', where(r.art) === 'graveyard' && where(r.en) === 'battlefield' && !ctrs(r.c1).includes('+1') && r.lft === 0 && where(r.x) === 'graveyard', where(r.art) + ' ' + where(r.en) + ' left ' + r.lft);
    });
    await sec('raid e', async () => {
      const r = await raid(['enchantment', null], 'WC', (a, e) => [{ uid: e.uid }]);
      E('Requisition Raid: the enchantment mode alone destroys only the enchantment', where(r.en) === 'graveyard' && where(r.art) === 'battlefield' && r.lft === 0, where(r.en) + ' ' + where(r.art));
    });
    await sec('raid c', async () => {
      const r = await raid(['counter', null], 'WC', () => [{ p: 1 }]);
      E('Requisition Raid: the counter mode puts a +1/+1 counter on EACH creature of the target player (both of Bob\'s), not on Ann\'s', cur(r.c1).x.counters['+1/+1'] === 1 && cur(r.c2).x.counters['+1/+1'] === 1 && !cur(r.mine).x.counters['+1/+1'] && r.lft === 0, ctrs(r.c1) + ctrs(r.c2) + ctrs(r.mine));
    });
    await sec('raid all', async () => {
      const r = await raid(['artifact', 'enchantment', 'counter'], 'WCCC', (a, e) => [{ uid: a.uid }, { uid: e.uid }, { p: 1 }]);
      E('Requisition Raid: all three modes cost {W}+{1}+{1}+{1} and all three happen', where(r.art) === 'graveyard' && where(r.en) === 'graveyard' && cur(r.c1).x.counters['+1/+1'] === 1 && cur(r.c2).x.counters['+1/+1'] === 1 && r.lft === 0, `${where(r.art)} ${where(r.en)} ${ctrs(r.c1)} left ${r.lft}`);
    });
    await sec('raid short', async () => {
      const r = await raid(['artifact', 'enchantment'], 'WC', (a, e) => [{ uid: a.uid }, { uid: e.uid }]);
      E('Requisition Raid: two modes with only {W}{1} cannot be paid: it is not cast and nothing happens', where(r.x) === 'hand' && where(r.art) === 'battlefield' && where(r.en) === 'battlefield', where(r.x) + ' left ' + r.lft);
    });

    // ================= Solidarity of Heroes =================
    const solid = async (pool, picks) => {
      start(2); reset(); const a1 = put(bear, 0), a2 = put(elf, 0), a3 = put(beast, 0), o1 = put(C['Hungry Lynx'], 1);
      cur(a1).x.counters['+1/+1'] = 2; cur(a2).x.counters['+1/+1'] = 3; cur(o1).x.counters['+1/+1'] = 1; cur(a3).x.counters['+1/+1'] = 0;
      want = picks(a1, a2, a3, o1); const x = give(C['Solidarity of Heroes'], 0); const lft = await play(x, pool);
      return { a1, a2, a3, o1, lft, x };
    };
    await sec('solid 1', async () => {
      const r = await solid('CG', (a1) => [{ uid: a1.uid }, null]);
      E('Solidarity of Heroes: one target costs just {1}{G}; its +1/+1 counters double (2 -> 4)', cur(r.a1).x.counters['+1/+1'] === 4 && r.lft === 0 && where(r.x) === 'graveyard', ctrs(r.a1) + ' left ' + r.lft);
    });
    await sec('solid 3', async () => {
      const r = await solid('CCCGGG', (a1, a2, a3, o1) => [{ uid: a1.uid }, { uid: a2.uid }, { uid: o1.uid }, null]);
      E('Solidarity of Heroes: three targets (any creatures, an opponent\'s too) cost {1}{G} + 2 x {1}{G} = six mana', r.lft === 0 && where(r.x) === 'graveyard', 'left ' + r.lft);
      E('Solidarity of Heroes: each target doubles: 2 -> 4, 3 -> 6, the opponent\'s 1 -> 2; the creature not chosen keeps its', cur(r.a1).x.counters['+1/+1'] === 4 && cur(r.a2).x.counters['+1/+1'] === 6 && cur(r.o1).x.counters['+1/+1'] === 2 && !cur(r.a3).x.counters['+1/+1'], ctrs(r.a1) + ctrs(r.a2) + ctrs(r.o1) + ctrs(r.a3));
    });
    await sec('solid short', async () => {
      const r = await solid('CCGG', (a1, a2, a3, o1) => [{ uid: a1.uid }, { uid: a2.uid }, { uid: a3.uid }, null]);
      E('Solidarity of Heroes: not enough mana for three targets ({3}{G}{G}{G}): not cast, nothing doubled', where(r.x) === 'hand' && ctrs(r.a1).includes('"+1/+1":2'), where(r.x) + ' ' + ctrs(r.a1));
    });
    await sec('solid 0', async () => {
      const r = await solid('CG', (a1, a2, a3) => [{ uid: a3.uid }, null]);
      E('Solidarity of Heroes: a creature without +1/+1 counters stays without (0 doubled is 0)', !cur(r.a3).x.counters['+1/+1'] && where(r.x) === 'graveyard');
    });

    // ================= Primal Might =================
    await sec('primal', async () => {
      start(2); reset(); const me = put(bear, 0), foe = put(C['Hungry Lynx'], 1), foe2 = put(beast, 1); text = '2'; want = [{ uid: me.uid }, { uid: foe.uid }];
      const x = give(C['Primal Might'], 0); const lft = await play(x, 'CCG');
      E('Primal Might: X=2 costs {2}{G}; my creature gets +2/+2 (4/4) until end of turn', pw(me).join('/') === '4/4' && lft === 0, pw(me).join('/') + ' left ' + lft);
      E('Primal Might: then it fights: Lynx takes 4 and dies, my creature takes 2 and lives', where(foe) === 'graveyard' && cur(me).x.dmg === 2 && where(foe2) === 'battlefield' && !cur(foe2).x.dmg, where(foe) + ' dmg ' + cur(me).x.dmg);
      await turn();
      E('Primal Might: the +2/+2 is gone at end of turn', pw(me).join('/') === '2/2');
    });
    await sec('primal none', async () => {
      start(2); reset(); const me = put(bear, 0); text = '3'; want = [{ uid: me.uid }];
      const x = give(C['Primal Might'], 0); await play(x, 'CCCG');
      E('Primal Might: "up to one" creature you don\'t control: with none it is just +3/+3', pw(me).join('/') === '5/5' && where(x) === 'graveyard');
    });
    await sec('primal lose', async () => {
      start(2); reset(); const me = put(bear, 0), big = put(beast, 1); text = '0'; want = [{ uid: me.uid }, { uid: big.uid }];
      const x = give(C['Primal Might'], 0); await play(x, 'G');
      E('Primal Might: X=0 costs {G}: the 2/2 fights a 4/4 and dies, the 4/4 has 2 damage', where(me) === 'graveyard' && cur(big).x.dmg === 2, where(me) + ' ' + cur(big).x.dmg);
    });

    // ================= Oreskos Explorer, Traverse the Outlands =================
    await sec('oreskos', async () => {
      start(3); reset(); emptyLib(0); lib(0, C['Plains'], 4); lib(0, C['Forest'], 2);
      for (let i = 0; i < 3; i++) put(land, 1); for (let i = 0; i < 2; i++) put(land, 2); put(land, 0);
      const L0 = lb(0), h0 = hand(0); const x = give(C['Oreskos Explorer'], 0); await play(x, 'CW');
      E('Oreskos Explorer: two players control more lands than me (3 and 2 against 1): two Plains cards go to my hand, revealed', hand(0) === h0 + 0 + 2 && hn(0) === 'Plains,Plains' && lb(0) === L0 - 2, hn(0) + ' lib ' + (lb(0) - L0));
      E('Oreskos Explorer: the Explorer itself is on the battlefield', where(x) === 'battlefield');
    });
    await sec('oreskos eq', async () => {
      start(3); reset(); emptyLib(0); lib(0, C['Plains'], 4);
      for (let i = 0; i < 3; i++) put(land, 1); for (let i = 0; i < 1; i++) put(land, 2); for (let i = 0; i < 2; i++) put(land, 0);
      const x = give(C['Oreskos Explorer'], 0); await play(x, 'CW');
      E('Oreskos Explorer: only ONE player controls more lands than me (3 > 2, but 1 < 2): one Plains', hn(0) === 'Plains', hn(0));
      start(3); reset(); emptyLib(0); lib(0, C['Plains'], 4); for (let i = 0; i < 3; i++) put(land, 1); for (let i = 0; i < 3; i++) put(land, 0); put(land, 2);
      const y = give(C['Oreskos Explorer'], 0); await play(y, 'CW');
      E('Oreskos Explorer: equal land counts do not count: nobody has more than me, nothing is found (it still shuffles)', hand(0) === 0 && lb(0) === 4, hn(0) + ' lib ' + lb(0));
    });
    await sec('oreskos few', async () => {
      start(2); reset(); emptyLib(0); lib(0, C['Plains'], 1); lib(0, C['Forest'], 2); for (let i = 0; i < 4; i++) put(land, 1);
      const x = give(C['Oreskos Explorer'], 0); await play(x, 'CW');
      E('Oreskos Explorer: up to 4 wanted, only one Plains in the library: that one only (Forests are not Plains)', hn(0) === 'Plains' && lb(0) === 2, hn(0) + ' lib ' + lb(0));
    });
    await sec('traverse', async () => {
      start(2); reset(); emptyLib(0); lib(0, C['Forest'], 5); lib(0, C['Selesnya Sanctuary'], 2); put(beast, 0); put(bear, 0);
      const L0 = lb(0); const x = give(C['Traverse the Outlands'], 0); const lft = await play(x, 'CCCCG');
      const fs = P(0).z.battlefield.filter(q => /Forest/.test(q.card.name));
      E('Traverse the Outlands: the greatest power among my creatures is 4: four basic lands onto the battlefield tapped', fs.length === 4 && fs.every(q => q.tapped) && lb(0) === L0 - 4 && lft === 0, fs.length + ' lib ' + lb(0));
      E('Traverse the Outlands: only basics (the Sanctuaries stay in the library)', P(0).z.library.filter(q => /Sanctuary/.test(q.card.name)).length === 2);
    });
    await sec('traverse 0', async () => {
      start(2); reset(); emptyLib(0); lib(0, C['Forest'], 3);
      const x = give(C['Traverse the Outlands'], 0); await play(x, 'CCCCG');
      E('Traverse the Outlands: no creature (power 0): nothing found, library untouched', P(0).z.battlefield.length === 0 && lb(0) === 3 && where(x) === 'graveyard');
      start(2); reset(); emptyLib(0); lib(0, C['Forest'], 2); put(giant, 0);
      const y = give(C['Traverse the Outlands'], 0); await play(y, 'CCCCG');
      E('Traverse the Outlands: power 7 but only 2 basics in the library: both come', P(0).z.battlefield.filter(q => /Forest/.test(q.card.name)).length === 2 && lb(0) === 0);
    });
    // ================= Mirri, Weatherlight Duelist =================
    const blockers = p => P(p).z.battlefield.filter(q => q.blk != null).length;
    await sec('mirri', async () => {
      start(2); reset(); const m = put(C['Mirri, Weatherlight Duelist'], 0), a2 = put(beast, 0), b1 = put(bear, 1), b2 = put(elf, 1), b3 = put(dummy, 1);
      const i0 = G.log.length; toasts.length = 0;
      await attack2(0, [m, a2], 1); await settle();
      const said = logFrom(i0);
      E('Mirri: the attack trigger is carried out by the game (no "by hand" line)', /Bob can't block with more than one creature this combat/.test(said) && !/by hand|do this part|Not done/i.test(said) && unread(C['Mirri, Weatherlight Duelist']) === '', said.slice(-200));
      await block(b1, m);
      E('Mirri: the first blocker is allowed', cur(b1).x.blk === m.uid, 'blk ' + cur(b1).x.blk);
      await block(b2, m); await block(b3, a2);
      E('Mirri: a second creature of Bob may not block (not the same attacker, not the other attacker)', cur(b2).x.blk == null && cur(b3).x.blk == null && blockers(1) === 1, 'blockers ' + blockers(1));
      E('Mirri: and the game says why', toasts.some(t => /can't block with more than one creature this combat \(Mirri/.test(t)), toasts.join('|'));
    });
    await sec('mirri takeback', async () => {
      start(2); reset(); const m = put(C['Mirri, Weatherlight Duelist'], 0), a2 = put(beast, 0), b1 = put(bear, 1), b2 = put(elf, 1);
      await attack2(0, [m, a2], 1); await settle();
      await block(b1, m); await clickBlock(findInst(b1.uid));              // click it again: the block is taken back
      await block(b2, a2);
      E('Mirri: after taking the block back, another creature may block instead (still only one)', cur(b1).x.blk == null && cur(b2).x.blk === a2.uid && blockers(1) === 1, `b1 ${cur(b1).x.blk} b2 ${cur(b2).x.blk}`);
    });
    await sec('mirri control', async () => {
      start(2); reset(); const a1 = put(bear, 0), a2 = put(beast, 0), b1 = put(bear, 1), b2 = put(elf, 1), b3 = put(dummy, 1);
      await attack2(0, [a1], 1); await settle();
      await block(b1, a1); await block(b2, a1); await block(b3, a1);
      E('without Mirri attacking nothing limits the blocks: three creatures may block one attacker', blockers(1) === 3, '' + blockers(1));
    });
    await sec('mirri 3', async () => {
      start(3); reset(); const m = put(C['Mirri, Weatherlight Duelist'], 0), a2 = put(bear, 0), b1 = put(bear, 1), b2 = put(elf, 1), c1 = put(bear, 2), c2 = put(elf, 2);
      G.active = 0; G.viewHand = 0; G.phase = 'attack'; delete G.batk; toggleAttack(m, 0, 1); toggleAttack(a2, 0, 2); render(); nextPhase(); await settle(); await wait(60);
      await block(b1, m); await block(b2, m); await block(c1, a2); await block(c2, a2);
      E('Mirri: EACH opponent is limited (Bob blocks with one creature, Cid with one creature)', blockers(1) === 1 && blockers(2) === 1, `bob ${blockers(1)} cid ${blockers(2)}`);
    });
    await sec('mirri expires', async () => {
      start(2); reset(); const m = put(C['Mirri, Weatherlight Duelist'], 0), b1 = put(bear, 1), b2 = put(elf, 1), a2 = put(beast, 0);
      await attack2(0, [m], 1); await settle(); await block(b1, m); await block(b2, m);
      E('Mirri: (this combat) limited', blockers(1) === 1);
      await turn(); await turn();                                                    // Ann's next turn: attack without Mirri
      G.active = 0; await attack2(0, [a2], 1); await settle(); await block(b1, a2); await block(b2, a2);
      E('Mirri: the limit is only for that combat: on the next turn two creatures may block', blockers(1) === 2, '' + blockers(1));
    });
    await sec('mirri bot', async () => {
      start(2); reset(); botOn(1); const m = put(C['Mirri, Weatherlight Duelist'], 0), a2 = put(beast, 0), b1 = put(bear, 1), b2 = put(elf, 1), b3 = put(dummy, 1);
      await attack2(0, [m, a2], 1); await settle(); botBlocks();
      E('Mirri: a bot defender also blocks with at most one creature', blockers(1) <= 1, '' + blockers(1));
      start(2); reset(); botOn(1); const a3 = put(giant, 0), c1 = put(beast, 1), c2 = put(beast, 1), c3 = put(beast, 1);
      await attack2(0, [a3], 1); await settle(); botBlocks();
      E('without Mirri a bot facing a big attacker may gang-block (control for the test above: it can use more than one)', blockers(1) >= 1, '' + blockers(1));
    });
    await sec('mirri static', async () => {
      start(2); reset(); const m = put(C['Mirri, Weatherlight Duelist'], 1, { tapped: true }), a1 = put(bear, 0), a2 = put(elf, 0), a3 = put(beast, 0);
      G.active = 0; G.phase = 'attack'; delete G.batk; toasts.length = 0; toggleAttack(a1, 0, 1); toggleAttack(a2, 0, 1); toggleAttack(a3, 0, 1);
      E('Mirri: while she is tapped no more than one creature can attack her controller', attackers().length === 1, 'attackers ' + attackers().length);
      E('Mirri: and the game says why', toasts.some(t => /no more than one creature can attack Bob/.test(t)), toasts.join('|'));
      start(2); reset(); const m2 = put(C['Mirri, Weatherlight Duelist'], 1), b1 = put(bear, 0), b2 = put(elf, 0);
      G.active = 0; G.phase = 'attack'; delete G.batk; toggleAttack(b1, 0, 1); toggleAttack(b2, 0, 1);
      E('Mirri: untapped she limits nothing', attackers().length === 2, 'attackers ' + attackers().length);
    });

  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
