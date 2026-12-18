// Three pieces of gear the game used to read only in part (real cards, window.__real, handed in by with-cards.sh):
// Dragonfire Blade (hexproof from monocolored), Mirror Shield (deathtouch blockers are destroyed), Chandra, Fire Artisan (loyalty removed: damage).
//   bash with-cards.sh deck-gear.js 900000
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const mk = (name, type, mana, text, pt, cmc, more) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: cmc || 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '', ...(more || {}) });
    const land = mk('Wastes', 'Basic Land', '', '{T}: Add {C}.');
    const real = window.__real || [];
    const RC = n => { const c = real.find(x => x.name === n); if (!c) throw new Error('no such real card: ' + n); return { ...c, img: '', sm: '', back: '' }; };
    const hawk = RC('Hawkeye, Young Avenger'), bear = RC('Grizzly Bears'), elf = RC('Llanowar Elves');
    const NAMES = ["Dragonfire Blade","Mirror Shield","Chandra, Fire Artisan","Lightning Bolt","Lightning Helix","Walking Ballista","Typhoid Rats"];
    const C = {}; for (const n of NAMES) C[n] = RC(n);
    const beast = mk('Test Beast', 'Creature — Beast', '{3}{G}', '', '4/4', 4);
    const walker = mk('Test Walker', 'Legendary Planeswalker — Test', '{2}{U}', '', '', 3, { loy: '3' });
    Cards.add([land, hawk, bear, elf, beast, walker, ...Object.values(C)]);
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
    const bolt = C['Lightning Bolt'];
    const attack2 = async (ap, xs, def) => { G.active = ap; G.viewHand = 0; G.phase = 'attack'; delete G.batk; for (const x of xs) toggleAttack(x, ap, def); render(); nextPhase(); render(); await wait(60); };
    const block = async (bb, aa) => { await clickBlock(findInst(bb.uid)); await clickBlock(findInst(aa.uid)); };
    const finish = async () => { for (let k = 0; k < 8 && phase() === 'block'; k++) { await doAct('nextphase', G.active); await wait(80); await settle(); } };
    const golem = mk('Test Golem', 'Artifact Creature — Golem', '{3}', '', '3/3', 3); Cards.add([golem]);
    const P2 = y => pw(y).join('/');

    // ---------- all three are read in full now ----------
    for (const n of ['Dragonfire Blade', 'Mirror Shield', 'Chandra, Fire Artisan']) ok(n + ' is read in full', unread(C[n]) === '' && cardGrants(C[n]).status !== 'part', unread(C[n]) + ' ' + cardGrants(C[n]).status);

    // ---------- Dragonfire Blade ----------
    start(); h = put(hawk, 0); g = put(C['Dragonfire Blade'], 0); want = [{ uid: h.uid }]; l = await use(g, /equip/i, 'CCC');
    ok('Dragonfire Blade: equip {4} costs {1} less for the creature\'s one colour: {3}, nothing left over', findInst(g.uid).x.att === h.uid && l === 0, String(findInst(g.uid).x.att) + ' left ' + l);
    ok('…+2/+2 and hexproof from monocolored (not plain hexproof)', P2(h) === '4/6' && kwOf(h).has('hexproof from monocolored') && !kwOf(h).has('hexproof'), P2(h) + ' ' + [...kwOf(h)].join());
    const can = (srcCard, p = 1) => candidates(parseSpec('creature'), p, inst(srcCard, p)).some(c => c.uid === h.uid);
    ok('…a red spell of the opponent (Lightning Bolt) cannot target her', !can(C['Lightning Bolt']), String(can(C['Lightning Bolt'])));
    ok('…a two-colour one (Lightning Helix) can', can(C['Lightning Helix']), String(can(C['Lightning Helix'])));
    ok('…and a colourless source (Walking Ballista) can', can(C['Walking Ballista']), String(can(C['Walking Ballista'])));
    ok('…and I can target her myself', can(C['Lightning Bolt'], 0), String(can(C['Lightning Bolt'], 0)));
    start(); h = put(hawk, 0); b = put(golem, 0); g = put(C['Dragonfire Blade'], 0); want = [{ uid: b.uid }]; l = await use(g, /equip/i, 'CCC');
    ok('…a colourless creature pays the whole {4}: three is not enough', findInst(g.uid).x.att == null, String(findInst(g.uid).x.att) + ' ' + l + ' ' + tell(2));
    want = [{ uid: b.uid }]; l = await use(g, /equip/i, 'CCCC');
    ok('…and four is', findInst(g.uid).x.att === b.uid && l === 0, String(findInst(g.uid).x.att) + ' left ' + l);

    // ---------- Mirror Shield ----------
    start(); h = put(hawk, 0); g = put(C['Mirror Shield'], 0); want = [{ uid: h.uid }]; await use(g, /equip/i, 'CC');
    ok('Mirror Shield: +0/+2 and hexproof', P2(h) === '2/6' && kwOf(h).has('hexproof'), P2(h) + ' ' + [...kwOf(h)].join());
    b = put(C['Typhoid Rats'], 1); await attack2(0, [h], 1); await block(b, h);  await doAct('nextphase', 1); await wait(50); await settle(); await finish();
    ok('…she attacks and a creature with deathtouch blocks her (Typhoid Rats): it is destroyed', where(b) === 'graveyard' && where(h) === 'battlefield', where(b) + ' ' + where(h) + ' ' + tell(6));
    start(); h = put(hawk, 0); g = put(C['Mirror Shield'], 0); want = [{ uid: h.uid }]; await use(g, /equip/i, 'CC');
    b = put(C['Typhoid Rats'], 1); await attack2(1, [b], 0); await block(h, b); await doAct('nextphase', 0); await wait(50); await settle(); await finish();
    ok('…she blocks a creature with deathtouch: it is destroyed too', where(b) === 'graveyard' && where(h) === 'battlefield', where(b) + ' ' + where(h) + ' ' + tell(6));
    start(); h = put(hawk, 0); g = put(C['Mirror Shield'], 0); want = [{ uid: h.uid }]; await use(g, /equip/i, 'CC');
    b = put(beast, 1); await attack2(1, [b], 0); await block(h, b); await doAct('nextphase', 0); await wait(50); await settle(); await finish();
    ok('…a creature without deathtouch is not (Test Beast 4/4 against her 2 power)', where(b) === 'battlefield' && where(h) === 'battlefield', where(b) + ' ' + where(h) + ' ' + tell(6));

    // ---------- Chandra, Fire Artisan ----------
    start(); w = walkR('Chandra, Fire Artisan', 0, 4); l = life(1); await use(w, /Exile the top card/i, '');
    ok('Chandra, Fire Artisan +1: loyalty goes up, nothing is removed, no damage', loy(w) === 5 && life(1) === l, loy(w) + ' ' + (life(1) - l));
    start(); w = walkR('Chandra, Fire Artisan', 0, 7); l = life(1); want = [{ p: 1 }]; await use(w, /top seven/i, '');
    ok('−7: seven loyalty counters removed: 7 damage to target opponent', life(1) === l - 7, (life(1) - l) + ' ' + tell(6));
    start(); w = walkR('Chandra, Fire Artisan', 0, 7); put(hawk, 0); l = life(1); want = [{ p: 1 }]; await use(w, /top seven/i, '');
    ok('…and with Hawkeye on the table it is 7 plus her power (2)', life(1) === l - 9, (life(1) - l) + ' ' + tell(6));
    start(); w = walkR('Chandra, Fire Artisan', 0, 5); l = life(1); want = [{ uid: w.uid }, { p: 1 }]; await cast(bolt, 1, 'R');
    ok('…an opponent\'s Lightning Bolt on her takes 3 loyalty counters: 3 damage back to that opponent', loy(w) === 2 && life(1) === l - 3, loy(w) + ' ' + (life(1) - l) + ' ' + tell(6));

  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
