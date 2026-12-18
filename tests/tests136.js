// Things the Myrel and Shirei decks needed (mock cards that carry the real wording; the real cards are tried in deck-myrel-shirei.js):
// Lolth's emblem ("lost less than 8 life this turn, they lose life equal to the difference"), "If you do, create a Zombie" after
// "exile ~, then return it transformed", a −X that returns a card with mana value X, an emblem that brings every creature that dies back,
// and Destroy all being simultaneous (a lord's indestructible is still there for the commander it protects).
//   bash run.sh tests136.js
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const mk = (name, type, mana, text, pt, cmc, more) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: cmc || 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '', ...(more || {}) });
    const land = mk('Wastes', 'Basic Land', '', '{T}: Add {C}.');
    const bear = mk('Grizzly Bears', 'Creature — Bear', '{1}{G}', '', '2/2', 2);
    const lolth = mk('Test Spider Queen', 'Legendary Planeswalker — Lolth', '{3}{B}{B}', '−8: You get an emblem with "Whenever an opponent is dealt combat damage by one or more creatures you control, if that player lost less than 8 life this turn, they lose life equal to the difference."', '', 5, { loy: '8' });
    const healer = mk('Test Healer', 'Creature — Human Cleric', '{1}{B}{B}', "Whenever another nontoken creature you control dies, exile ~, then return it to the battlefield transformed under its owner's control. If you do, create a 2/2 black Zombie creature token.", '1/1', 3);
    const necro = mk('Test Necromancer', 'Legendary Planeswalker — Liliana', '{3}{B}{B}', '−X: Return target nonlegendary creature card with mana value X from your graveyard to the battlefield.\n−1: You get an emblem with "Whenever a creature dies, return it to the battlefield under your control at the beginning of the next end step."', '', 5, { loy: '5' });
    const prot = mk('Test Protector', 'Creature — Human Soldier', '{2}{W}', 'Commander creatures you control get +2/+2 and have indestructible.', '3/3', 3);
    const wrath = mk('Test Wrath', 'Sorcery', '{2}{W}{W}', "Destroy all creatures. They can't be regenerated.", '', 4);
    const bolt = mk('Test Bolt', 'Instant', '{R}', 'Test Bolt deals 3 damage to any target.', '', 1);
    const cmc1 = mk('Test Squire', 'Creature — Human', '{W}', '', '1/1', 1);
    const cmc3 = mk('Test Knight', 'Creature — Human Knight', '{2}{W}', '', '3/3', 3);
    const blade = mk('Test Blade', 'Artifact — Equipment', '{1}', 'Equipped creature gets +2/+2 and has hexproof from monocolored.\nEquip {2}', '', 1);
    const shield = mk('Test Shield', 'Artifact — Equipment', '{2}', 'Equipped creature gets +0/+2 and has hexproof and "Whenever a creature with deathtouch blocks or becomes blocked by this creature, destroy that creature."\nEquip {2}', '', 2);
    const fire = mk('Chandra, Test Artisan', 'Legendary Planeswalker — Chandra', '{2}{R}{R}', 'Whenever one or more loyalty counters are removed from Chandra, she deals that much damage to target opponent or planeswalker.\n+1: You gain 1 life.\n−3: You gain 3 life.', '', 4, { loy: '4' });
    const helix = mk('Test Helix', 'Instant', '{R}{W}', 'Test Helix deals 3 damage to any target. You gain 3 life.', '', 2);
    const rock = mk('Test Rock', 'Artifact', '{2}', '{T}: Test Rock deals 1 damage to any target.', '', 2);
    const viper = mk('Test Viper', 'Creature — Snake', '{B}', 'Deathtouch', '1/1', 1);
    Cards.add([land, bear, lolth, healer, necro, prot, wrath, bolt, cmc1, cmc3, blade, shield, fire, helix, rock, viper]);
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
    const turn = async () => { endTurn(); await settle(); await wait(40); };
    const lib = (p, n = 8) => { for (let i = 0; i < n; i++) give(land, p, 'library'); };
    let d, w, h, t, l1, l2;
    const walk = (c0, p, n) => { const y = put(c0, p); y.counters.loyalty = n; return y; };
    const loy = y => (findInst(y.uid) || { x: { counters: {} } }).x.counters.loyalty;
    const dmg = y => (findInst(y.uid) || { x: {} }).x.dmg || 0;
    const tell = (n = 6) => G.log.slice(-n).map(e => e.msg).join(' | ');
    const toks = (p, re) => P(p).z.battlefield.filter(y => y.token && re.test(y.card.name));
    const kwOf = y => kws(findInst(y.uid).x, findInst(y.uid).p);
    const pw = y => pt(findInst(y.uid).x, findInst(y.uid).p);
    const names = (p, z) => P(p).z[z].map(y => y.card.name).join(', ');

    // ---------- every line is read ----------
    ok('Lolth\'s emblem, the Zombie after the transform and the −X / emblem of Liliana are read in full', [lolth, healer, necro].every(c0 => unread(c0) === ''), [lolth, healer, necro].map(c0 => c0.name + ': ' + unread(c0)).join(' ;; '));

    // ---------- Lolth's emblem ----------
    start(); a = walk(lolth, 0, 8); b = put(bear, 0); await use(a, /emblem/i, '');
    ok('−8: I get an emblem and the planeswalker is gone', P(0).z.battlefield.some(y => y.emblem) && where(a) === 'graveyard', names(0, 'battlefield') + ' ' + tell(4));
    l1 = life(1); hitPlayer(findInst(b.uid).x, 0, 1, 3, kwOf(b)); await settle();
    ok('…3 combat damage from a creature of mine: they lose 5 more, 8 in all', life(1) === l1 - 8, (life(1) - l1) + ' ' + tell(5));
    start(); a = walk(lolth, 0, 8); b = put(bear, 0); await use(a, /emblem/i, ''); l1 = life(1);
    for (let i = 0; i < 3; i++) { want = [{ p: 1 }]; await cast(bolt, 0, 'R'); }
    hitPlayer(findInst(b.uid).x, 0, 1, 2, kwOf(b)); await settle();
    ok('…having lost 9 already this turn: nothing on top of the 2 combat damage', life(1) === l1 - 11, (life(1) - l1) + ' ' + tell(5));
    start(); a = walk(lolth, 0, 8); await use(a, /emblem/i, ''); b = put(bear, 1); l1 = life(0); hitPlayer(findInst(b.uid).x, 1, 0, 3, kwOf(b)); await settle();
    ok("…a creature of the opponent's hurting me is none of its business", life(0) === l1 - 3, (life(0) - l1) + ' ' + tell(4));
    start(3); a = walk(lolth, 0, 8); b = put(bear, 0); c = put(bear, 0); await use(a, /emblem/i, ''); l1 = life(1); l2 = life(2);
    hitPlayer(findInst(b.uid).x, 0, 1, 2, kwOf(b)); hitPlayer(findInst(c.uid).x, 0, 2, 2, kwOf(c)); await settle();
    ok('…three players: each opponent that is hit loses up to 8 in all', life(1) === l1 - 8 && life(2) === l2 - 8, (life(1) - l1) + ' ' + (life(2) - l2));

    // ---------- "Exile ~, then return it transformed. If you do, create a Zombie." ----------
    start(); a = put(healer, 0); b = put(bear, 0); want = [{ uid: b.uid }]; await cast(bolt, 1, 'R');
    ok('another nontoken creature of mine dies: a 2/2 Zombie token', toks(0, /Zombie/).length === 1 && toks(0, /Zombie/).every(y => pw(y).join('/') === '2/2'), toks(0, /Zombie/).length + ' ' + tell(6));
    start(); a = put(healer, 0); b = put(bear, 0); b.token = true; want = [{ uid: b.uid }]; await cast(bolt, 1, 'R');
    ok('…a token dying does nothing', toks(0, /Zombie/).length === 0, String(toks(0, /Zombie/).length));
    start(); a = put(healer, 0); b = put(bear, 1); want = [{ uid: b.uid }]; await cast(bolt, 1, 'R');
    ok("…nor does the opponent's creature", toks(0, /Zombie/).length === 0, String(toks(0, /Zombie/).length));

    // ---------- −X: "mana value X" ----------
    start(); a = walk(necro, 0, 5); b = give(cmc3, 0, 'graveyard'); c = give(cmc1, 0, 'graveyard'); text = '3'; await use(a, /return target nonlegendary/i, ''); text = '0';
    ok('−X with X = 3 brings back the card with mana value 3, not the one with 1, and costs 3 loyalty', where(b) === 'battlefield' && where(c) === 'graveyard' && loy(a) === 2, where(b) + ' ' + where(c) + ' ' + loy(a) + ' ' + tell(4));
    start(); a = walk(necro, 0, 5); b = give(cmc3, 0, 'graveyard'); text = '2'; await use(a, /return target nonlegendary/i, ''); text = '0';
    ok('…X = 2 and no card with mana value 2: nothing comes back', where(b) === 'graveyard', where(b) + ' ' + tell(3));

    // ---------- "Whenever a creature dies, return it to the battlefield under your control at the beginning of the next end step" ----------
    start(); a = walk(necro, 0, 5); await use(a, /emblem/i, ''); b = put(bear, 1); want = [{ uid: b.uid }]; await cast(bolt, 0, 'R');
    ok('the emblem: a creature that dies is in the graveyard until the end step', where(b) === 'graveyard', where(b));
    await turn();
    ok('…and then it comes back under my control', where(b) === 'battlefield' && P(0).z.battlefield.some(y => y.uid === b.uid), where(b) + ' ' + tell(5));

    // ---------- Destroy all is simultaneous ----------
    start(); a = put(prot, 0); h = put(bear, 0, { cmdr: true }); c = put(bear, 1); await cast(wrath, 0, 'WWCC');
    ok("a lord's indestructible is still there for the commander it protects when everything is destroyed together", where(h) === 'battlefield' && where(a) === 'graveyard' && where(c) === 'graveyard', where(h) + ' ' + where(a) + ' ' + where(c));
    start(); h = put(bear, 0, { cmdr: true }); await cast(wrath, 0, 'WWCC');
    ok('…without it the commander is destroyed too', where(h) !== 'battlefield', where(h));

    // ---------- hexproof from monocolored ----------
    const attack2 = async (ap, xs, def) => { G.active = ap; G.viewHand = 0; G.phase = 'attack'; delete G.batk; for (const x of xs) toggleAttack(x, ap, def); render(); nextPhase(); render(); await wait(60); };
    const block = async (bb, aa) => { await clickBlock(findInst(bb.uid)); await clickBlock(findInst(aa.uid)); };
    const finish = async () => { for (let k = 0; k < 8 && phase() === 'block'; k++) { await doAct('nextphase', G.active); await wait(80); await settle(); } };
    start(); h = put(bear, 0); g = put(blade, 0); want = [{ uid: h.uid }]; await use(g, /equip/i, 'CC');
    const can = (srcCard, p = 1) => candidates(parseSpec('creature'), p, inst(srcCard, p)).some(c => c.uid === h.uid);
    ok('hexproof from monocolored: +2/+2 and the keyword, which is not plain hexproof', pw(h).join('/') === '4/4' && kwOf(h).has('hexproof from monocolored') && !kwOf(h).has('hexproof'), pw(h).join('/') + ' ' + [...kwOf(h)].join());
    ok('…a spell of one colour (red) of the opponent cannot target it', !can(bolt), String(can(bolt)));
    ok('…a two-colour spell can', can(helix), String(can(helix)));
    ok('…a colourless source can', can(rock), String(can(rock)));
    ok('…and its own controller can', can(bolt, 0), String(can(bolt, 0)));
    ok('…the equipment is read in full', unread(blade) === '', unread(blade));

    // ---------- "Whenever a creature with deathtouch blocks or becomes blocked by this creature, destroy that creature." ----------
    start(); h = put(bear, 0); g = put(shield, 0); want = [{ uid: h.uid }]; await use(g, /equip/i, 'CC'); b = put(viper, 1);
    await attack2(0, [h], 1); await block(b, h); await doAct('nextphase', 1); await wait(50); await settle(); await finish();
    ok('Mirror Shield: a creature with deathtouch blocks the equipped creature: it is destroyed, the Bears are not', where(b) === 'graveyard' && where(h) === 'battlefield', where(b) + ' ' + where(h) + ' ' + tell(5));
    start(); h = put(bear, 0); g = put(shield, 0); want = [{ uid: h.uid }]; await use(g, /equip/i, 'CC'); b = put(viper, 1);
    await attack2(1, [b], 0); await block(h, b); await doAct('nextphase', 0); await wait(50); await settle(); await finish();
    ok('…the equipped creature blocks one with deathtouch: it is destroyed too', where(b) === 'graveyard' && where(h) === 'battlefield', where(b) + ' ' + where(h) + ' ' + tell(5));
    start(); h = put(bear, 0); g = put(shield, 0); want = [{ uid: h.uid }]; await use(g, /equip/i, 'CC'); b = put(cmc3, 1);
    await attack2(1, [b], 0); await block(h, b); await doAct('nextphase', 0); await wait(50); await settle(); await finish();
    ok('…a creature without deathtouch is left alone by the shield (it dies only of damage: 2 against 3 toughness, no)', where(b) === 'battlefield' && where(h) === 'battlefield', where(b) + ' ' + where(h));

    // ---------- loyalty counters removed ----------
    const walkR = (c0, p, n) => { const y = put(c0, p); y.counters.loyalty = n; checkState(); return y; };
    start(); a = walkR(fire, 0, 4); l1 = life(1); await use(a, /gain 1 life/i, '');
    ok('Whenever loyalty counters are removed: a +1 removes none, no damage', loy(a) === 5 && life(1) === l1, loy(a) + ' ' + (life(1) - l1));
    start(); a = walkR(fire, 0, 4); l1 = life(1); want = [{ p: 1 }]; await use(a, /gain 3 life/i, '');
    ok('…a −3 removes three: 3 damage to the opponent I choose', loy(a) === 1 && life(1) === l1 - 3, loy(a) + ' ' + (life(1) - l1) + ' ' + tell(5));
    start(); a = walkR(fire, 0, 4); l1 = life(1); want = [{ uid: a.uid }, { p: 1 }]; await cast(bolt, 1, 'R');
    ok("…damage from the opponent's Bolt takes three: 3 damage back", loy(a) === 1 && life(1) === l1 - 3, loy(a) + ' ' + (life(1) - l1) + ' ' + tell(5));
    start(); a = walkR(fire, 0, 3); l1 = life(1); want = [{ p: 1 }]; await use(a, /gain 3 life/i, '');
    ok('…the last counters (it goes to the graveyard) still hurt', where(a) === 'graveyard' && life(1) === l1 - 3, where(a) + ' ' + (life(1) - l1));
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
