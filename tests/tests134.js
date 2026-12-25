// Damage to a target player (or planeswalker) and everything they control, and "up to six targets": the Chandra planeswalkers'
// big minus abilities (Bold Pyromancer, Flame's Fury, Pyrogenius, Nalaar, the Firebrand). Hawkeye, Young Avenger adds to every hit.
//   bash run.sh tests134.js
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const mk = (name, type, mana, text, pt, cmc, more) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: cmc || 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '', ...(more || {}) });
    const land = mk('Wastes', 'Basic Land', '', '{T}: Add {C}.');
    const hawk = mk('Hawkeye, Young Avenger', 'Legendary Creature — Human Archer Hero', '{3}{R}', "Reach\nIf a source you control would deal noncombat damage to an opponent or a permanent an opponent controls, instead it deals that much damage plus X, where X is Hawkeye's power.", '2/4', 4);
    const bear = mk('Grizzly Bears', 'Creature — Bear', '{1}{G}', '', '2/2', 2);
    const beast = mk('Test Beast', 'Creature — Beast', '{3}{G}', '', '4/4', 4);
    const walker = mk('Test Walker', 'Legendary Planeswalker — Test', '{2}{U}', '', '', 3, { loy: '6' });
    const pyro = mk('Chandra, Pyrogenius', 'Legendary Planeswalker — Chandra', '{4}{R}{R}', "+2: Chandra deals 2 damage to each opponent.\n−3: Chandra deals 4 damage to target creature.\n−10: Chandra deals 6 damage to target player or planeswalker and each creature that player or that planeswalker's controller controls.", '', 6, { loy: '5' });
    const nal = mk('Chandra Nalaar', 'Legendary Planeswalker — Chandra', '{3}{R}{R}', "+1: Chandra Nalaar deals 1 damage to target player or planeswalker.\n−X: Chandra Nalaar deals X damage to target creature.\n−8: Chandra Nalaar deals 10 damage to target player or planeswalker and each creature that player or that planeswalker's controller controls.", '', 5, { loy: '6' });
    const bold = mk('Chandra, Bold Pyromancer', 'Legendary Planeswalker — Chandra', '{4}{R}{R}', "+1: Add {R}{R}. Chandra deals 2 damage to target player.\n−3: Chandra deals 3 damage to target creature or planeswalker.\n−7: Chandra deals 10 damage to target player and each creature and planeswalker they control.", '', 6, { loy: '5' });
    const fury = mk("Chandra, Flame's Fury", 'Legendary Planeswalker — Chandra', '{4}{R}{R}', "+1: Chandra deals 2 damage to any target.\n−2: Chandra deals 4 damage to target creature and 2 damage to that creature's controller.\n−8: Chandra deals 10 damage to target player and each creature that player controls.", '', 6, { loy: '4' });
    const fire = mk('Chandra, the Firebrand', 'Legendary Planeswalker — Chandra', '{3}{R}', "+1: Chandra deals 1 damage to any target.\n−2: When you next cast an instant or sorcery spell this turn, copy that spell. You may choose new targets for the copy.\n−6: Chandra deals 6 damage to each of up to six targets.", '', 4, { loy: '4' });
    const torch = mk('Chandra, Torch of Defiance', 'Legendary Planeswalker — Chandra', '{2}{R}{R}', "+1: Exile the top card of your library. You may cast that card. If you don't, Chandra deals 2 damage to each opponent.\n+1: Add {R}{R}.\n−3: Chandra deals 4 damage to target creature.\n−7: You get an emblem with \"Whenever you cast a spell, this emblem deals 5 damage to any target.\"", '', 4, { loy: '4' });
    const bolt = mk('Test Bolt', 'Instant', '{R}', 'Test Bolt deals 3 damage to any target.', '', 1);
    const cat = mk("Chandra, Flame's Catalyst", 'Legendary Planeswalker — Chandra', '{4}{R}{R}', "+1: Chandra deals 3 damage to each opponent.\n−2: You may cast target red instant or sorcery card from your graveyard. If that spell would be put into your graveyard, exile it instead.\n−8: Discard your hand, then draw seven cards. Until end of turn, you may cast spells from your hand without paying their mana costs.", '', 6, { loy: '4' });
    const aco = mk('Chandra, Acolyte of Flame', 'Legendary Planeswalker — Chandra', '{1}{R}{R}', "0: Put a loyalty counter on each red planeswalker you control.\n0: Create two 1/1 red Elemental creature tokens. They gain haste. Sacrifice them at the beginning of the next end step.\n−2: You may cast target instant or sorcery card with mana value 3 or less from your graveyard. If that spell would be put into your graveyard, exile it instead.", '', 3, { loy: '4' });
    const ign = mk('Test Inferno', 'Sorcery', '{3}{R}{R}', 'Test Inferno deals 5 damage to any target.', '', 5);
    const rbear = mk('Red Bear', 'Creature — Bear', '{1}{R}', '', '2/2', 2);
    const inf = mk('Chandra, Awakened Inferno', 'Legendary Planeswalker — Chandra', '{4}{R}{R}', "This spell can't be countered.\n+2: Each opponent gets an emblem with \"At the beginning of your upkeep, this emblem deals 1 damage to you.\"\n−3: Chandra deals 3 damage to each non-Elemental creature.\n−X: Chandra deals X damage to target creature or planeswalker. If a permanent dealt damage this way would die this turn, exile it instead.", '', 6, { loy: '6' });
    const fl = mk('Chandra, Flamecaller', 'Legendary Planeswalker — Chandra', '{4}{R}{R}', "+1: Create two 3/1 red Elemental creature tokens with haste. Exile them at the beginning of the next end step.\n0: Discard all the cards in your hand, then draw that many cards plus one.\n−X: Chandra deals X damage to each creature.", '', 6, { loy: '4' });
    const nov = mk('Chandra, Novice Pyromancer', 'Legendary Planeswalker — Chandra', '{3}{R}', "+1: Elementals you control get +2/+0 until end of turn.\n−1: Add {R}{R}.\n−2: Chandra deals 2 damage to any target.", '', 4, { loy: '4' });
    const elem = mk('Test Elemental', 'Creature — Elemental', '{2}{R}', '', '3/3', 3);
    const man = mk('Test Human', 'Creature — Human', '{2}{W}', '', '3/3', 3);
    Cards.add([land, hawk, bear, beast, walker, pyro, nal, bold, fury, fire, torch, bolt, cat, aco, ign, rbear, inf, fl, nov, elem, man]);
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

    // ---------- the cards are read in full ----------
    ok('Pyrogenius, Nalaar, Bold Pyromancer and Flame\'s Fury: nothing is left to the players', [pyro, nal, bold, fury].every(c0 => unread(c0) === ''), [pyro, nal, bold, fury].map(c0 => c0.name + ': ' + unread(c0)).join(' ;; '));

    // ---------- Pyrogenius -10: 6 damage to the player and each creature they control ----------
    start(); w = walk(pyro, 0, 11); a = put(beast, 1); b = put(bear, 1); c = put(bear, 0); l = life(1); want = [{ p: 1 }]; await use(w, /6 damage/i, '');
    ok('Pyrogenius: the player takes 6 and every creature they control takes 6', life(1) === l - 6 && where(a) === 'graveyard' && where(b) === 'graveyard', life(1) - l + ' ' + where(a) + ' ' + where(b) + ' ' + tell());
    ok('…nothing of mine is touched, and the loyalty is paid', where(c) === 'battlefield' && dmg(c) === 0 && life(0) === 40 && loy(w) === 1, where(c) + ' ' + dmg(c) + ' ' + life(0) + ' ' + loy(w));
    start(3); w = walk(pyro, 0, 11); a = put(bear, 1); b = put(bear, 2); l1 = life(1); l2 = life(2); want = [{ p: 2 }]; await use(w, /6 damage/i, '');
    ok('…with three players only the chosen player and their creatures', life(2) === l2 - 6 && life(1) === l1 && where(b) === 'graveyard' && where(a) === 'battlefield', life(2) - l2 + ' ' + life(1) + ' ' + where(a) + ' ' + where(b));

    // ---------- Nalaar -8: aimed at a planeswalker, it is that walker and its controller's creatures ----------
    start(); w = walk(nal, 0, 8); t = walk(walker, 1, 6); a = put(beast, 1); b = put(bear, 0); l = life(1); want = [t]; await use(w, /10 damage/i, '');
    ok('Nalaar: aimed at a planeswalker, the walker and every creature its controller has take 10', where(t) === 'graveyard' && where(a) === 'graveyard' && where(b) === 'battlefield', where(t) + ' ' + where(a) + ' ' + where(b) + ' ' + tell());
    ok('…the planeswalker\'s controller loses no life', life(1) === l, life(1) - l);
    start(); w = walk(nal, 0, 8); t = walk(walker, 1, 6); a = put(beast, 1); l = life(1); want = [{ p: 1 }]; await use(w, /10 damage/i, '');
    ok('Nalaar: aimed at the player, the player takes 10 and the creatures die, the planeswalker stays', life(1) === l - 10 && where(a) === 'graveyard' && where(t) === 'battlefield' && loy(t) === 6, life(1) - l + ' ' + where(a) + ' ' + where(t) + ' ' + loy(t));

    // ---------- Bold Pyromancer -7: the player and their creatures and planeswalkers ----------
    start(); w = walk(bold, 0, 7); t = walk(walker, 1, 6); a = put(beast, 1); b = put(bear, 0); c = walk(walker, 0, 3); l = life(1); want = [{ p: 1 }]; await use(w, /10 damage/i, '');
    ok('Bold Pyromancer: the player, each creature and each planeswalker they control', life(1) === l - 10 && where(a) === 'graveyard' && where(t) === 'graveyard', life(1) - l + ' ' + where(a) + ' ' + where(t) + ' ' + tell());
    ok('…and none of mine', where(b) === 'battlefield' && where(c) === 'battlefield' && loy(c) === 3 && life(0) === 40, where(b) + ' ' + where(c) + ' ' + loy(c) + ' ' + life(0));

    // ---------- Flame's Fury -8 ----------
    start(); w = walk(fury, 0, 8); a = put(beast, 1); b = put(beast, 0); l = life(1); want = [{ p: 1 }]; await use(w, /10 damage/i, '');
    ok("Flame's Fury: 10 to the player and each creature they control", life(1) === l - 10 && where(a) === 'graveyard' && where(b) === 'battlefield', life(1) - l + ' ' + where(a) + ' ' + where(b) + ' ' + tell());

    // ---------- with Hawkeye every one of the hits is bigger ----------
    // it uses its last loyalty and is gone before the damage is dealt: still the source
    start(); put(hawk, 0); w = walk(pyro, 0, 10); a = put(beast, 1); l = life(1); want = [{ p: 1 }]; await use(w, /6 damage/i, '');
    ok('Hawkeye (power 2): the player takes 6 + 2, and the creature takes 6 + 2 as well', life(1) === l - 8 && dmg(a) === 0 && where(a) === 'graveyard', life(1) - l + ' ' + where(a) + ' ' + tell());
    start(); put(hawk, 1); w = walk(pyro, 0, 10); a = put(bear, 1); l = life(1); want = [{ p: 1 }]; await use(w, /6 damage/i, '');
    ok("…an opponent's Hawkeye adds nothing to my damage", life(1) === l - 6, life(1) - l);

    // ---------- Chandra, Torch of Defiance +1: cast the exiled card, or 2 damage to each opponent ----------
    ok('Torch of Defiance is read in full', unread(torch) === '', unread(torch));
    start(); w = walk(torch, 0, 4); give(rbear, 0, 'library'); l = life(1); optPick = 0; await use(w, /exile the top card/i, 'RC');
    ok('Torch +1: I cast the exiled card (the bear lands) and the opponent takes nothing', life(1) === l && P(0).z.battlefield.some(q => q.card.name === 'Red Bear') && loy(w) === 5, life(1) - l + ' ' + P(0).z.battlefield.map(q => q.card.name) + ' ' + loy(w) + ' ' + tell(8));
    start(); w = walk(torch, 0, 4); a = give(rbear, 0, 'library'); l = life(1); optPick = 1; await use(w, /exile the top card/i, 'RC');
    ok("Torch +1: I don't cast it: 2 damage to each opponent, and the card stays in exile", life(1) === l - 2 && where(a) === 'exile' && !(findInst(a.uid).x.mp), life(1) - l + ' ' + where(a) + ' ' + tell(6));
    start(); w = walk(torch, 0, 4); a = give(rbear, 0, 'library'); l = life(1); optPick = 0; await use(w, /exile the top card/i, '');
    ok('Torch +1: I choose to cast it but cannot pay: it is not cast, so 2 damage', life(1) === l - 2 && where(a) === 'exile', life(1) - l + ' ' + where(a) + ' ' + tell(8));
    start(); w = walk(torch, 0, 4); a = give(land, 0, 'library'); l = life(1); await use(w, /exile the top card/i, 'RC');
    ok('Torch +1: a land cannot be cast: 2 damage', life(1) === l - 2 && where(a) === 'exile', life(1) - l + ' ' + where(a) + ' ' + tell(6));
    start(3); put(hawk, 0); w = walk(torch, 0, 4); give(land, 0, 'library'); l1 = life(1); l2 = life(2); await use(w, /exile the top card/i, '');
    ok('…with Hawkeye (power 2) each opponent takes 2 + 2', life(1) === l1 - 4 && life(2) === l2 - 4, life(1) - l1 + ' ' + (life(2) - l2));
    start(); w = walk(torch, 0, 4); a = give(rbear, 0, 'library'); l = life(1); optPick = 0; await use(w, /exile the top card/i, 'RC');
    ok('Torch +1: the card was cast from exile, no longer there', where(a) === 'battlefield', where(a));

    // ---------- Flame's Catalyst and Acolyte of Flame: cast an instant or sorcery from the graveyard, paying for it ----------
    ok("Catalyst's +1 and −2, and Acolyte's 0s and −2 are read; Catalyst's −8 is the only line left", unread(cat) !== undefined && !/cast target red instant/i.test(unread(cat)) && !/Create two 1\/1|loyalty counter on each|cast target instant or sorcery card with/i.test(unread(aco)), unread(cat) + ' ;; ' + unread(aco));
    start(); w = walk(cat, 0, 4); a = give(bolt, 0, 'graveyard'); l = life(1); optPick = 0; want = [{ uid: (/beast/i.test(a.card.name) ? b : a).uid }, { p: 1 }]; await use(w, /cast target red instant/i, 'R');
    ok('Catalyst −2: Test Bolt is cast from the graveyard for {R}, hits the player for 3, and is exiled', life(1) === l - 3 && where(a) === 'exile', life(1) - l + ' ' + where(a) + ' ' + tell(8));
    start(); w = walk(cat, 0, 4); a = give(bolt, 0, 'graveyard'); l = life(1); optPick = 0; want = [{ uid: (/beast/i.test(a.card.name) ? b : a).uid }, { p: 1 }]; await use(w, /cast target red instant/i, '');
    ok('…without the mana it is not cast and stays in the graveyard', life(1) === l && where(a) === 'graveyard', life(1) - l + ' ' + where(a) + ' ' + tell(6));
    start(); w = walk(cat, 0, 4); a = give(beast, 0, 'graveyard'); b = give(ign, 0, 'graveyard'); l = life(1); optPick = 0; want = [{ uid: (/beast/i.test(a.card.name) ? b : a).uid }, { p: 1 }]; await use(w, /cast target red instant/i, 'RRRRRCC');
    ok('…only a red instant or sorcery can be chosen: the Beast is not', where(a) === 'graveyard' && where(b) === 'exile' && life(1) === l - 5, where(a) + ' ' + where(b) + ' ' + (life(1) - l));
    start(); put(hawk, 0); w = walk(cat, 0, 4); a = give(bolt, 0, 'graveyard'); l = life(1); optPick = 0; want = [{ uid: (/beast/i.test(a.card.name) ? b : a).uid }, { p: 1 }]; await use(w, /cast target red instant/i, 'R');
    ok('…with Hawkeye the recast Bolt hits for 3 + 2', life(1) === l - 5, life(1) - l);
    start(); w = walk(aco, 0, 4); a = give(bolt, 0, 'graveyard'); b = give(ign, 0, 'graveyard'); l = life(1); optPick = 0; want = [{ uid: (/beast/i.test(a.card.name) ? b : a).uid }, { p: 1 }]; await use(w, /cast target instant or sorcery/i, 'RCCCCC');
    ok('Acolyte −2: only mana value 3 or less (the Bolt, not the 5-mana Inferno)', where(a) === 'exile' && where(b) === 'graveyard' && life(1) === l - 3, where(a) + ' ' + where(b) + ' ' + (life(1) - l) + ' ' + tell(6));

    // ---------- the Firebrand -2: the next instant or sorcery is copied ----------
    start(); w = walk(fire, 0, 4); a = give(bolt, 0); l = life(1); await use(w, /next cast an instant/i, ''); want = [{ p: 1 }, { p: 1 }]; await play(a, 'R'); await settle();
    ok('Firebrand −2: the next Test Bolt is copied: two bolts for 3 each', life(1) === l - 6, life(1) - l + ' ' + tell(10));
    b = give(bolt, 0); want = [{ p: 1 }]; await play(b, 'R'); await settle();
    ok('…and only the next one: the second Bolt is not copied', life(1) === l - 9, life(1) - l);
    start(); w = walk(fire, 0, 4); a = give(beast, 0); await use(w, /next cast an instant/i, ''); await play(a, 'CCCCC'); await settle(); b = give(bolt, 0); want = [{ p: 1 }, { p: 1 }]; l = life(1); await play(b, 'R'); await settle();
    ok('…a creature spell is not an instant or sorcery: the Bolt after it is the one copied', life(1) === l - 6, life(1) - l);

    // ---------- Flame's Catalyst −8: draw seven, then cast spells from hand for free ----------
    start(); w = walk(cat, 0, 8); give(rbear, 0); for (let i = 0; i < 7; i++) give(bolt, 0, 'library'); await use(w, /Discard your hand/i, '');
    ok("Catalyst −8: the old hand is gone, seven Bolts are drawn", hand(0) === 7 && P(0).z.hand.every(q => q.card.name === 'Test Bolt'), hand(0) + ' ' + P(0).z.hand.map(q => q.card.name).join(',') + ' ' + tell(6));
    a = P(0).z.hand[0]; l = life(1); want = [{ p: 1 }, { p: 1 }, { p: 1 }]; await play(a, ''); await settle(); b = P(0).z.hand[0]; await play(b, ''); await settle();
    ok('…and they are cast with no mana at all: 3 + 3 damage', life(1) === l - 6 && hand(0) === 5, life(1) - l + ' ' + hand(0) + ' ' + tell(8));
    await turn(); await turn(); a = give(bolt, 0); l = life(1); await play(a, ''); await settle();
    ok('…but only this turn: later a Bolt costs mana again', where(a) === 'hand' && life(1) === l, where(a) + ' ' + (life(1) - l));

    // ---------- Awakened Inferno ----------
    ok('Awakened Inferno is read in full', unread(inf) === '', unread(inf));
    start(); w = walk(inf, 0, 4); await use(w, /emblem/i, '');
    ok('Inferno +2: each opponent gets an emblem', P(1).z.battlefield.filter(q => q.emblem).length === 1 && P(0).z.battlefield.filter(q => q.emblem).length === 0 && loy(w) === 6, P(1).z.battlefield.filter(q => q.emblem).length + ' ' + loy(w) + ' ' + tell(5));
    l = life(1); l1 = life(0); await turn(); await settle(); await wait(100);
    ok("…at the beginning of that opponent's upkeep the emblem deals 1 damage to them (and not to me)", life(1) === l - 1 && life(0) === l1, life(1) - l + ' ' + (life(0) - l1) + ' ' + tell(6));
    start(3); w = walk(inf, 0, 4); await use(w, /emblem/i, '');
    ok('…with three players each opponent gets one', P(1).z.battlefield.filter(q => q.emblem).length === 1 && P(2).z.battlefield.filter(q => q.emblem).length === 1, '');
    start(); w = walk(inf, 0, 5); a = put(elem, 1); b = put(man, 1); await use(w, /3 damage to each non-Elemental/i, '');
    ok('Inferno −3: 3 damage to each non-Elemental creature: the Human dies, the Elemental lives', where(b) === 'graveyard' && where(a) === 'battlefield', where(a) + ' ' + where(b) + ' ' + tell(5));

    // ---------- Flamecaller and Novice Pyromancer ----------
    ok('Flamecaller and Novice Pyromancer are read in full', unread(fl) === '' && unread(nov) === '', unread(fl) + ' ;; ' + unread(nov));
    start(); w = walk(fl, 0, 4); await use(w, /Create two 3\/1/i, ''); a = P(0).z.battlefield.filter(q => q.token);
    ok('Flamecaller +1: two 3/1 Elementals with haste', a.length === 2 && a.every(q => pt(q, 0).join('/') === '3/1' && kws(q, 0).has('haste')) && loy(w) === 5, a.length + ' ' + a.map(q => pt(q, 0)).join(' ') + ' ' + loy(w));
    await turn(); await settle(); ok('…and they are gone at the end of the turn', P(0).z.battlefield.filter(q => q.token).length === 0, P(0).z.battlefield.map(q => q.card.name).join(','));
    start(); w = walk(fl, 0, 4); give(rbear, 0); give(bolt, 0); lib(0, 8); await use(w, /Discard all the cards/i, '');
    ok('Flamecaller 0: two cards discarded, three drawn', hand(0) === 3 && P(0).z.graveyard.length === 2, hand(0) + ' ' + P(0).z.graveyard.length + ' ' + tell(5));
    start(); w = walk(fl, 0, 6); a = put(beast, 1); b = put(rbear, 0); c = put(bear, 1); text = '2'; await use(w, /damage to each creature/i, '');
    ok('Flamecaller −X with X = 2: each creature takes 2 (the bear dies, the 4/4 does not)', where(c) === 'graveyard' && where(a) === 'battlefield' && dmg(a) === 2 && where(b) === 'graveyard' && loy(w) === 4, where(a) + ' ' + dmg(a) + ' ' + where(b) + ' ' + where(c) + ' ' + loy(w) + ' ' + tell(6));
    start(); w = walk(nov, 0, 4); l = life(1); want = [{ p: 1 }]; await use(w, /2 damage to any target/i, '');
    ok('Novice Pyromancer −2: 2 damage to any target', life(1) === l - 2 && loy(w) === 2, life(1) - l + ' ' + loy(w));
    start(); w = walk(nov, 0, 4); l = await use(w, /Add \{R\}\{R\}/i, '');
    ok('Novice Pyromancer −1: RR for mana', l === 2 && loy(w) === 3, l + ' ' + loy(w));

    // ---------- the Firebrand -6: up to six targets ----------
    start(3); w = walk(fire, 0, 6); a = put(beast, 1); b = put(beast, 2); c = put(bear, 1); l1 = life(1); l2 = life(2); want = [a, b, { p: 1 }, c]; await use(w, /6 damage/i, '');
    ok('the Firebrand: six damage to each of the targets I choose (two beasts, a player and a bear)', where(a) === 'graveyard' && where(b) === 'graveyard' && where(c) === 'graveyard' && life(1) === l1 - 6 && life(2) === l2, where(a) + ' ' + where(b) + ' ' + where(c) + ' ' + (life(1) - l1) + ' ' + (life(2) - l2) + ' ' + tell(8));
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
