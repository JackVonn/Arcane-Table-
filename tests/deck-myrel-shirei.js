// The cards of the Myrel and Shirei decks that the game used to leave to the players (real cards, window.__real, handed in by with-cards.sh):
// Lolth's emblem, Liliana's Zombie, Esper Sentinel, Shirei's return, Syr Konrad, echo, wither, Crypt Rats, Pestilence, the Soldier lords and so on.
//   bash with-cards.sh deck-myrel-shirei.js 900000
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
    const NAMES = ["Lightning Bolt","Esper Sentinel","Lolth, Spider Queen","Liliana, Heretical Healer // Liliana, Defiant Necromancer","Syr Konrad, the Grim","Reassembling Skeleton","Bone Shredder","Massacre Girl, Known Killer","Apprentice Necromancer","Crypt Rats","Pestilence","Thraben Inspector","Doom Blade","Wrath of God","Field Marshal","Benalish Marshal","Adeline, Resplendent Cathar","Daru Warchief","Hero of Bladehold","Skullclamp","Mobilization","Anointed Procession","Vanquisher's Banner","Elesh Norn, Grand Cenobite","Haliya, Guided by Light","Door of Destinies","Thalia, Guardian of Thraben","Captain of the Watch","Valiant Veteran","Intangible Virtue","Metallic Mimic","Bastion Protector"];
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

    const shirei = RC("Shirei, Shizo's Caretaker"), myrel = RC('Myrel, Shield of Argive');
    Cards.add([shirei, myrel]);
    const tell = (n = 6) => G.log.slice(-n).map(e => e.msg).join(' | ');
    const pw = y => pt(findInst(y.uid).x, findInst(y.uid).p);
    const kwOf = y => kws(findInst(y.uid).x, findInst(y.uid).p);
    const turn = async () => { endTurn(); await settle(); await wait(40); };
    let d, h, l2, g, w, t, k, n0;
    const walkR = (c0, p, loyalty) => { const y = put(c0, p); y.counters.loyalty = loyalty; return y; };
    const loy = y => (findInst(y.uid) || { x: { counters: {} } }).x.counters.loyalty;
    const toks = (p, re) => P(p).z.battlefield.filter(y => y.token && re.test(y.card.name));
    const names = (p, z) => P(p).z[z].map(y => y.card.name).join(', ');
    const bolt = C['Lightning Bolt'], swamp = mk('Swamp', 'Basic Land', '', '{T}: Add {B}.'); Cards.add([swamp]);
    const read = n => unread(C[n]) === '' && cardGrants(C[n]).status !== 'part';

    // ---------- every one of them is read in full ----------
    for (const n of ['Esper Sentinel', 'Lolth, Spider Queen', 'Liliana, Heretical Healer // Liliana, Defiant Necromancer', 'Syr Konrad, the Grim', 'Bone Shredder', 'Massacre Girl, Known Killer', 'Apprentice Necromancer', 'Crypt Rats', 'Pestilence']) ok(n + ' is read in full', read(n), unread(C[n]));
    ok("Shirei, Shizo's Caretaker is read in full", unread(shirei) === '', unread(shirei));

    // ---------- Esper Sentinel ----------
    start(); a = put(C['Esper Sentinel'], 0); n0 = hand(0); G.active = 1; yes = false; want = [{ p: 1 }]; await cast(bolt, 1, 'R');
    ok("Esper Sentinel: the opponent's first noncreature spell, and they don't pay {1}: a card is drawn", hand(0) === n0 + 1, (hand(0) - n0) + ' ' + tell(5));
    n0 = hand(0); want = [{ p: 1 }]; await cast(bolt, 1, 'R');
    ok('…not for the second one that turn', hand(0) === n0, String(hand(0) - n0));
    start(); a = put(C['Esper Sentinel'], 0); put(land, 1); n0 = hand(0); G.active = 1; yes = true; want = [{ p: 1 }]; await cast(bolt, 1, 'R');
    ok('…and if they pay {1} (its power) nothing is drawn', hand(0) === n0, (hand(0) - n0) + ' ' + tell(5));
    start(); a = put(C['Esper Sentinel'], 0); n0 = hand(0); G.active = 1; yes = false; await cast(C['Thraben Inspector'], 1, 'W');
    ok('…a creature spell does not count', hand(0) === n0, String(hand(0) - n0)); yes = true;

    // ---------- Shirei ----------
    start(); h = put(shirei, 0, { cmdr: true }); a = put(C['Reassembling Skeleton'], 0); yes = true; want = [{ uid: a.uid }]; await cast(bolt, 1, 'R');
    ok('Shirei: a creature with power 1 dies (Reassembling Skeleton)', where(a) === 'graveyard', where(a) + ' ' + tell(4));
    await turn();
    ok('…and at the beginning of the next end step it comes back, with Shirei still there', where(a) === 'battlefield', where(a) + ' ' + tell(6));
    start(); h = put(shirei, 0, { cmdr: true }); a = put(C['Reassembling Skeleton'], 0); yes = true; want = [{ uid: a.uid }]; await cast(bolt, 1, 'R'); want = [{ uid: h.uid }]; await cast(bolt, 1, 'R');
    await turn();
    ok('…but not when Shirei has died by then', where(a) === 'graveyard', where(a) + ' ' + where(h) + ' ' + tell(6));
    start(); h = put(shirei, 0, { cmdr: true }); a = put(bear, 0); yes = true; want = [{ uid: a.uid }]; await cast(bolt, 1, 'R'); await turn();
    ok('…and a creature with power 2 stays dead (Grizzly Bears)', where(a) === 'graveyard', where(a));

    // ---------- Syr Konrad, the Grim ----------
    start(); k = put(C['Syr Konrad, the Grim'], 0); a = put(bear, 0); l = life(1); want = [{ uid: a.uid }]; await cast(bolt, 1, 'R');
    ok('Syr Konrad: another creature dies: 1 damage to each opponent', life(1) === l - 1, (life(1) - l) + ' ' + tell(5));
    start(); k = put(C['Syr Konrad, the Grim'], 0); a = give(bear, 1, 'hand'); l = life(1); moveInst(a.uid, 1, 'graveyard'); await settle();
    ok('…a creature card put into a graveyard from anywhere else (discarded): 1 damage', life(1) === l - 1, (life(1) - l) + ' ' + tell(5));
    start(); k = put(C['Syr Konrad, the Grim'], 0); a = give(bear, 0, 'graveyard'); l = life(1); moveInst(a.uid, 0, 'hand'); await settle();
    ok('…a creature card leaves my graveyard: 1 damage', life(1) === l - 1, (life(1) - l) + ' ' + tell(5));
    start(); k = put(C['Syr Konrad, the Grim'], 0); a = give(C['Thraben Inspector'], 0, 'graveyard'); b = give(C['Doom Blade'], 0, 'graveyard'); l = life(1); moveInst(b.uid, 0, 'hand'); await settle();
    ok('…a card that is not a creature leaving it does nothing', life(1) === l, String(life(1) - l));

    // ---------- Bone Shredder (echo) ----------
    start(); a = put(bear, 1); yes = false; want = [{ uid: a.uid }]; await cast(C['Bone Shredder'], 0, 'BBB');
    ok('Bone Shredder: destroys the nonblack creature', where(a) === 'graveyard', where(a) + ' ' + tell(4));
    g = P(0).z.battlefield.find(y => y.card.name === 'Bone Shredder');
    await turn(); await turn();
    ok("…and in my next upkeep, echo not paid: it is sacrificed", !!g && where(g) === 'graveyard', (g ? where(g) : 'not cast') + ' ' + tell(6));
    start(); a = put(bear, 1); yes = true; want = [{ uid: a.uid }]; await cast(C['Bone Shredder'], 0, 'BBB'); g = P(0).z.battlefield.find(y => y.card.name === 'Bone Shredder');
    put(swamp, 0); put(land, 0); put(land, 0); await turn(); await turn(); yes = true;
    ok('…echo paid: it stays', !!g && where(g) === 'battlefield', (g ? where(g) : 'not cast') + ' ' + tell(6));

    // ---------- Massacre Girl, Known Killer ----------
    start(); k = put(C['Massacre Girl, Known Killer'], 0); a = put(bear, 0); b = put(C['Reassembling Skeleton'], 0);
    ok('Massacre Girl, Known Killer: my creatures have wither', kwOf(a).has('wither') && kwOf(b).has('wither') && kwOf(k).has('wither'), [...kwOf(a)].join());

    // ---------- Apprentice Necromancer ----------
    start(); a = put(C['Apprentice Necromancer'], 0); b = give(bear, 0, 'graveyard'); want = [{ uid: b.uid }]; await use(a, /return target creature card/i, 'B');
    ok('Apprentice Necromancer: {B}, {T}, sacrifice: the creature card returns', where(a) === 'graveyard' && where(b) === 'battlefield', where(a) + ' ' + where(b) + ' ' + tell(5));
    ok('…with haste', kwOf(b).has('haste'), [...kwOf(b)].join());
    await turn();
    ok('…and is sacrificed at the beginning of the next end step', where(b) === 'graveyard', where(b) + ' ' + tell(5));

    // ---------- Crypt Rats and Pestilence ----------
    start(); a = put(C['Crypt Rats'], 0); b = put(bear, 1); l = life(0); l2 = life(1); text = '2'; await use(a, /damage to each creature and each player/i, 'BB');
    text = '0';
    ok('Crypt Rats: X = 2 with black mana: 2 damage to each creature and each player', where(b) === 'graveyard' && life(0) === l - 2 && life(1) === l2 - 2, where(b) + ' ' + (life(0) - l) + ' ' + (life(1) - l2) + ' ' + tell(4));
    start(); a = put(C['Crypt Rats'], 0); b = put(bear, 1); l = life(1); text = '2'; await use(a, /damage to each creature and each player/i, 'CC'); text = '0';
    ok('…colourless mana cannot be spent on X', where(b) === 'battlefield' && life(1) === l, where(b) + ' ' + (life(1) - l) + ' ' + tell(4));
    start(); a = put(C['Pestilence'], 0); b = put(bear, 1); l = life(0); l2 = life(1); await use(a, /damage to each creature and each player/i, 'B');
    ok('Pestilence: {B}: 1 damage to each creature and each player', life(0) === l - 1 && life(1) === l2 - 1 && (findInst(b.uid).x.dmg || 0) === 1, (life(0) - l) + ' ' + (life(1) - l2) + ' ' + tell(4));
    start(); a = put(C['Pestilence'], 0); await turn();
    ok('…with no creature on the battlefield it is sacrificed at the end step', where(a) === 'graveyard', where(a) + ' ' + tell(4));
    start(); a = put(C['Pestilence'], 0); b = put(bear, 1); await turn();
    ok('…with a creature there it stays', where(a) === 'battlefield', where(a));

    // ---------- Lolth, Spider Queen ----------
    start(); a = walkR(C['Lolth, Spider Queen'], 0, 5); n0 = hand(0); l = life(0); await use(a, /draw a card/i, '');
    ok('Lolth 0: draw a card and lose 1 life', hand(0) === n0 + 1 && life(0) === l - 1 && loy(a) === 5, (hand(0) - n0) + ' ' + (life(0) - l) + ' ' + loy(a));
    start(); a = walkR(C['Lolth, Spider Queen'], 0, 5); await use(a, /spider/i, '');
    ok('−3: two 2/1 Spiders with reach and menace', toks(0, /Spider/).length === 2 && loy(a) === 2 && toks(0, /Spider/).every(y => { const q = pw(y), kk = kwOf(y); return q[0] === 2 && q[1] === 1 && kk.has('reach') && kk.has('menace'); }), toks(0, /Spider/).length + ' ' + loy(a) + ' ' + toks(0, /Spider/).map(y => pw(y).join('/') + [...kwOf(y)].join()).join(','));
    start(); a = walkR(C['Lolth, Spider Queen'], 0, 3); b = put(bear, 0); want = [{ uid: b.uid }]; await cast(bolt, 1, 'R');
    ok('…a creature of mine dies: a loyalty counter on Lolth', loy(a) === 4, String(loy(a)));
    start(); a = walkR(C['Lolth, Spider Queen'], 0, 8); b = put(bear, 0); await use(a, /emblem/i, '');
    ok('−8: I get an emblem, and the planeswalker is gone (8 loyalty used)', P(0).z.battlefield.some(y => y.emblem) && where(a) === 'graveyard', P(0).z.battlefield.map(y => y.card.name).join() + ' ' + tell(5));
    l = life(1); hitPlayer(findInst(b.uid).x, 0, 1, 3, kwOf(b)); await settle();
    ok('…a creature of mine deals 3 combat damage: the opponent loses 5 more, 8 in all', life(1) === l - 8, (life(1) - l) + ' ' + tell(6));
    start(); a = walkR(C['Lolth, Spider Queen'], 0, 8); b = put(bear, 0); await use(a, /emblem/i, ''); l = life(1);
    want = [{ p: 1 }]; await cast(bolt, 0, 'R'); want = [{ p: 1 }]; await cast(bolt, 0, 'R'); want = [{ p: 1 }]; await cast(bolt, 0, 'R'); hitPlayer(findInst(b.uid).x, 0, 1, 2, kwOf(b)); await settle();
    ok('…having already lost 9 this turn: only the combat damage (2) on top', life(1) === l - 11, (life(1) - l) + ' ' + tell(6));
    start(); a = walkR(C['Lolth, Spider Queen'], 0, 8); await use(a, /emblem/i, ''); b = put(bear, 1); l = life(0); hitPlayer(findInst(b.uid).x, 1, 0, 3, kwOf(b)); await settle();
    ok("…a creature of the opponent's deals combat damage to me: only the 3", life(0) === l - 3, (life(0) - l) + ' ' + tell(6));

    // ---------- Liliana, Heretical Healer ----------
    start(); a = put(C['Liliana, Heretical Healer // Liliana, Defiant Necromancer'], 0); b = put(bear, 0); want = [{ uid: b.uid }]; await cast(bolt, 1, 'R');
    ok('Liliana, Heretical Healer: another nontoken creature of mine dies: she comes back transformed', P(0).z.battlefield.some(y => y.uid === a.uid && /Defiant Necromancer/.test(cardNow(y).name)), P(0).z.battlefield.map(y => y.card.name + '/' + cardNow(y).name).join() + ' ' + tell(6));
    ok('…and a 2/2 black Zombie token is created', toks(0, /Zombie/).length === 1 && toks(0, /Zombie/).every(y => pw(y).join('/') === '2/2'), toks(0, /Zombie/).length + ' ' + tell(6));
    k = P(0).z.battlefield.find(y => y.uid === a.uid);
    ok('…as a planeswalker with 3 loyalty', !!k && loy(a) === 3, String(loy(a)) + ' ' + items(a));
    n0 = hand(0); put(bear, 1); P(0).z.hand.push(inst(bear, 0)); P(1).z.hand.push(inst(bear, 1)); await use(a, /discards? a card/i, ''); await settle();
    ok('+2: each player discards a card', P(0).z.hand.length === 0 && P(1).z.hand.length === 0 && loy(a) === 5, P(0).z.hand.length + ' ' + P(1).z.hand.length + ' ' + loy(a) + ' ' + tell(5));
    start(); a = put(C['Liliana, Heretical Healer // Liliana, Defiant Necromancer'], 0); b = put(bear, 0); want = [{ uid: b.uid }]; await cast(bolt, 1, 'R'); a = P(0).z.battlefield.find(y => y.uid === a.uid);
    b = give(bear, 0, 'graveyard'); g = give(C['Thraben Inspector'], 0, 'graveyard'); text = '2'; await use(a, /return target nonlegendary creature card/i, ''); text = '0';
    ok('−X: X = 2 returns a nonlegendary creature card with mana value 2 from my graveyard (not the one with mana value 1)', P(0).z.battlefield.some(y => y.card.name === 'Grizzly Bears') && where(g) === 'graveyard' && loy(a) === 1, names(0, 'battlefield') + ' | ' + names(0, 'graveyard') + ' ' + loy(a) + ' ' + tell(5));
    start(); a = put(C['Liliana, Heretical Healer // Liliana, Defiant Necromancer'], 0); b = put(bear, 0); want = [{ uid: b.uid }]; await cast(bolt, 1, 'R'); a = P(0).z.battlefield.find(y => y.uid === a.uid); a.counters.loyalty = 8;
    await use(a, /emblem/i, ''); b = put(bear, 1); want = [{ uid: b.uid }]; await cast(bolt, 0, 'R'); await turn();
    ok('−8: the emblem brings a creature that dies back at the beginning of the next end step', where(b) === 'battlefield' && P(0).z.battlefield.some(y => y.uid === b.uid), where(b) + ' ' + tell(14));


    // ================= Myrel's deck: the Soldier lords, anthems and the rest =================
    let x;
    const col = w0 => (t0, opts) => opts.findIndex(o => new RegExp(w0, 'i').test(String(o)));
    const sold = C['Thraben Inspector'];                      // Human Soldier 1/2
    const attack = async (x, def = 1) => { G.phase = 'attack'; await toggleAttack(x, findInst(x.uid).p, def); };
    const declared = async () => { nextPhase(); await settle(); };      // attackers are declared: attack triggers happen
    const P2 = y => pw(y).join('/');
    const fs0 = y => kwOf(y).has('first strike');

    start(); a = put(C['Field Marshal'], 0); b = put(sold, 0); c = put(bear, 0); d = put(sold, 1);
    ok('Field Marshal: other Soldiers (mine and theirs) get +1/+1 and first strike, itself and the Bears do not', P2(b) === '2/3' && fs0(b) && P2(d) === '2/3' && fs0(d) && P2(c) === '2/2' && !fs0(c) && P2(a) === '2/2' && !fs0(a), [P2(b), fs0(b), P2(d), P2(c), P2(a)].join(' '));
    start(); a = put(C['Benalish Marshal'], 0); b = put(bear, 0); c = put(bear, 1);
    ok('Benalish Marshal: other creatures I control get +1/+1 (not the opponent\'s, not itself)', P2(b) === '3/3' && P2(c) === '2/2' && P2(a) === '3/3', [P2(b), P2(c), P2(a)].join(' '));
    start(); a = put(C['Daru Warchief'], 0); b = put(sold, 0); c = put(bear, 0); d = put(sold, 1);
    ok('Daru Warchief: my Soldiers get +1/+2 (itself too), the Bears and the opponent\'s Soldier do not', P2(b) === '2/4' && P2(a) === '2/3' && P2(c) === '2/2' && P2(d) === '1/2', [P2(b), P2(a), P2(c), P2(d)].join(' '));
    start(); a = put(C['Daru Warchief'], 0); await cast(C['Captain of the Watch'], 0, 'WWCCC');
    ok('…and Soldier spells cost {1} less: Captain of the Watch ({4}{W}{W}) is cast with five mana', P(0).z.battlefield.some(y => y.card.name === 'Captain of the Watch'), names(0, 'battlefield') + ' ' + tell(3));
    start(); await cast(C['Captain of the Watch'], 0, 'WWCCC');
    ok('…which five mana do not pay without it', !P(0).z.battlefield.some(y => y.card.name === 'Captain of the Watch'), names(0, 'battlefield'));
    start(); await cast(C['Captain of the Watch'], 0, 'WWCCCC'); a = P(0).z.battlefield.find(y => y.card.name === 'Captain of the Watch');
    ok('Captain of the Watch: three 1/1 Soldier tokens that are 2/2 with vigilance; itself 3/3', toks(0, /Soldier/).length === 3 && toks(0, /Soldier/).every(y => P2(y) === '2/2' && kwOf(y).has('vigilance')) && !!a && P2(a) === '3/3', toks(0, /Soldier/).map(P2).join(',') + ' ' + (a ? P2(a) : 'none'));
    start(); a = put(C['Valiant Veteran'], 0); b = put(sold, 0); c = put(bear, 0);
    ok('Valiant Veteran: other Soldiers I control get +1/+1', P2(b) === '2/3' && P2(c) === '2/2' && P2(a) === '2/2', [P2(b), P2(c), P2(a)].join(' '));
    start(); a = put(C['Intangible Virtue'], 0); b = put(bear, 0); b.token = true; c = put(bear, 0); d = put(bear, 1); d.token = true;
    ok('Intangible Virtue: my creature tokens get +1/+1 and vigilance; my other creatures and their tokens do not', P2(b) === '3/3' && kwOf(b).has('vigilance') && P2(c) === '2/2' && P2(d) === '2/2', [P2(b), P2(c), P2(d)].join(' '));
    start(); a = put(C['Mobilization'], 0); b = put(sold, 0); c = put(bear, 0);
    ok('Mobilization: Soldier creatures have vigilance', kwOf(b).has('vigilance') && !kwOf(c).has('vigilance'), [...kwOf(b)].join());
    await use(a, /Create a 1\/1 white Soldier/i, 'WCC');
    ok('…and {2}{W} makes a 1/1 white Soldier token', toks(0, /Soldier/).length === 1, String(toks(0, /Soldier/).length) + ' ' + tell(3));
    start(); a = put(C['Mobilization'], 0); put(C['Anointed Procession'], 0); await use(a, /Create a 1\/1 white Soldier/i, 'WCC');
    ok('Anointed Procession: the token ability makes twice as many (2)', toks(0, /Soldier/).length === 2, String(toks(0, /Soldier/).length) + ' ' + tell(3));
    start(); put(C['Anointed Procession'], 0); await cast(C['Captain of the Watch'], 0, 'WWCCCC');
    ok('…and Captain of the Watch\'s three become six', toks(0, /Soldier/).length === 6, String(toks(0, /Soldier/).length));
    start(); put(C['Anointed Procession'], 1); a = put(C['Mobilization'], 0); await use(a, /Create a 1\/1 white Soldier/i, 'WCC');
    ok('…the opponent\'s Anointed Procession does nothing for my tokens', toks(0, /Soldier/).length === 1, String(toks(0, /Soldier/).length));

    start(); text = 'Soldier'; a = await cast(C["Vanquisher's Banner"], 0, 'CCCCC'); text = '0'; await wait(80); b = put(sold, 0); c = put(bear, 0);
    ok("Vanquisher's Banner: chosen type Soldier: my Soldiers get +1/+1, the Bears do not", P2(b) === '2/3' && P2(c) === '2/2', [P2(b), P2(c)].join(' ') + ' ' + asked.slice(-1));
    n0 = hand(0); await cast(sold, 0, 'W');
    ok('…and casting a Soldier creature spell draws a card', hand(0) === n0 + 1, String(hand(0) - n0));
    n0 = hand(0); await cast(bear, 0, 'GG');
    ok('…not casting a Bears', hand(0) === n0, String(hand(0) - n0));
    start(); text = 'Soldier'; a = await cast(C['Door of Destinies'], 0, 'CCCC'); text = '0'; await wait(80); b = put(sold, 0);
    ok('Door of Destinies: no counters yet, Soldiers 1/2', (findInst(a.uid).x.counters.charge || 0) === 0 && P2(b) === '1/2', JSON.stringify(findInst(a.uid).x.counters) + ' ' + P2(b));
    await cast(sold, 0, 'W'); await cast(sold, 0, 'W');
    ok('…casting two Soldier spells: two charge counters, and my Soldiers get +2/+2', (findInst(a.uid).x.counters.charge || 0) === 2 && P2(b) === '3/4', JSON.stringify(findInst(a.uid).x.counters) + ' ' + P2(b));
    start(); text = 'Soldier'; a = await cast(C['Metallic Mimic'], 0, 'CC'); text = '0'; await wait(80); b = await cast(sold, 0, 'W'); b = P(0).z.battlefield.find(y => y.card.name === 'Thraben Inspector');
    ok('Metallic Mimic: a Soldier of mine enters with an additional +1/+1 counter', !!b && (findInst(b.uid).x.counters['+1/+1'] || 0) === 1 && P2(b) === '2/3', b ? JSON.stringify(findInst(b.uid).x.counters) + ' ' + P2(b) : 'none');
    start(); text = 'Soldier'; a = await cast(C['Metallic Mimic'], 0, 'CC'); text = '0'; await wait(80);
    ok('…and the Mimic itself is a Soldier too', isSub(findInst(a.uid).x, 'Soldier'), String(isSub(findInst(a.uid).x, 'Soldier')));
    start(); a = put(C['Elesh Norn, Grand Cenobite'], 0); b = put(bear, 0); c = put(beast, 1);
    ok("Elesh Norn: my other creatures +2/+2, the opponent's creatures −2/−2", P2(b) === '4/4' && P2(c) === '2/2' && P2(a) === '4/7', [P2(b), P2(c), P2(a)].join(' '));
    start(); a = put(C['Elesh Norn, Grand Cenobite'], 0); b = put(bear, 1);
    ok('…which kills a 2/2 of theirs', where(b) === 'graveyard', where(b));
    start(); a = put(C['Bastion Protector'], 0); h = put(myrel, 0, { cmdr: true }); b = put(bear, 0);
    ok('Bastion Protector: my commander gets +2/+2 and indestructible, the Bears do not', pw(h)[0] === 5 && pw(h)[1] === 6 && kwOf(h).has('indestructible') && !kwOf(b).has('indestructible') && P2(b) === '2/2', P2(h) + ' ' + [...kwOf(h)].join() + ' ' + P2(b));
    await cast(C['Wrath of God'], 0, 'WWCC');
    ok('…and Wrath of God destroys everything but my commander', where(h) === 'battlefield' && where(b) === 'graveyard' && where(a) === 'graveyard', where(h) + ' ' + where(b) + ' ' + where(a));
    start(); a = put(C['Thalia, Guardian of Thraben'], 0); x = give(bolt, 1); G.active = 1; P(1).pool = null; mana(1, 'R'); want = [{ p: 0 }]; await playAny(findInst(x.uid)); await wait(60); await settle(); P(1).pool = null;
    ok('Thalia, Guardian of Thraben: a noncreature spell costs {1} more (one red is not enough)', where(x) === 'hand', where(x) + ' ' + tell(3));
    x = give(bolt, 1); P(1).pool = null; mana(1, 'RC'); want = [{ p: 0 }]; await playAny(findInst(x.uid)); await wait(60); await settle(); P(1).pool = null;
    ok('…and with {R}{C} it is cast', where(x) === 'graveyard', where(x));
    start(); a = put(C['Thalia, Guardian of Thraben'], 0); n0 = P(0).z.battlefield.length; await cast(sold, 0, 'W');
    ok('…a creature spell costs the same', P(0).z.battlefield.some(y => y.card.name === 'Thraben Inspector'), names(0, 'battlefield'));
    start(); a = put(C['Skullclamp'], 0); b = put(sold, 0); want = [{ uid: b.uid }]; await use(a, /equip/i, 'C');
    ok('Skullclamp: equipped Thraben Inspector is 2/1', P2(b) === '2/1', P2(b));
    n0 = hand(0); want = [{ uid: b.uid }]; await cast(bolt, 1, 'R');
    ok('…and when it dies I draw two cards', where(b) === 'graveyard' && hand(0) === n0 + 2, where(b) + ' ' + (hand(0) - n0) + ' ' + tell(4));
    start(); h = put(myrel, 0, { cmdr: true }); G.active = 0; x = give(bolt, 1); P(1).pool = null; mana(1, 'R'); want = [{ p: 0 }]; await playAny(findInst(x.uid)); await wait(60); await settle(); P(1).pool = null;
    ok('Myrel: during my turn the opponent cannot cast spells', where(x) === 'hand', where(x) + ' ' + tell(3));
    G.active = 1; P(1).pool = null; mana(1, 'R'); want = [{ p: 0 }]; await playAny(findInst(x.uid)); await wait(60); await settle(); P(1).pool = null;
    ok('…but can in their own', where(x) === 'graveyard', where(x));
    start(); h = put(myrel, 0, { cmdr: true }); a = put(C['Crypt Rats'], 1); l = life(0); G.active = 0; text = '1'; await use(a, /damage to each creature and each player/i, 'B'); text = '0';
    ok('…nor activate the abilities of their creatures (Crypt Rats)', life(0) === l, (life(0) - l) + ' ' + tell(3));
    G.active = 1; text = '1'; await use(a, /damage to each creature and each player/i, 'B'); text = '0';
    ok('…but can in their own turn', life(0) === l - 1, (life(0) - l) + ' ' + tell(3));
    start(); h = put(myrel, 0, { cmdr: true }); a = put(sold, 0);
    await attack(h); await declared();
    ok('Myrel attacks: a 1/1 colorless Soldier artifact token for each Soldier I control (Myrel and the Inspector: two)', toks(0, /Soldier/).length === 2 && toks(0, /Soldier/).every(y => P2(y) === '1/1'), toks(0, /Soldier/).length + ' ' + tell(5));
    start(); a = put(C['Adeline, Resplendent Cathar'], 0); b = put(bear, 0); c = put(bear, 0);
    ok("Adeline: power equals the number of creatures I control (3), toughness 4, vigilance", pw(a)[0] === 3 && pw(a)[1] === 4 && kwOf(a).has('vigilance'), P2(a) + ' ' + [...kwOf(a)].join());
    await attack(a); await declared();
    ok('…whenever I attack, a 1/1 white Human token for each opponent, tapped and attacking', toks(0, /Human/).length === 1 && toks(0, /Human/).every(y => y.tapped && P2(y) === '1/1'), toks(0, /Human/).length + ' ' + tell(4));
    start(); a = put(C['Hero of Bladehold'], 0); b = put(bear, 0); await attack(b); await attack(a); await declared();
    ok('Hero of Bladehold: two 1/1 Soldier tokens tapped and attacking, and battle cry: +1/+0 for the Bears', toks(0, /Soldier/).length === 2 && P2(b) === '3/2', toks(0, /Soldier/).length + ' ' + P2(b) + ' ' + tell(5));
    start(); a = give(C['Haliya, Guided by Light'], 0); l = life(0); P(0).pool = null; mana(0, 'W'); optPick = col('warp'); await playAny(findInst(a.uid)); optPick = 0; await wait(60); await settle(); P(0).pool = null;
    ok('Haliya, Guided by Light: cast for her warp cost {W}, she enters and I gain 1 life', where(a) === 'battlefield' && life(0) === l + 1, where(a) + ' ' + (life(0) - l) + ' ' + tell(5));
    await turn();
    ok('…at the beginning of the next end step she is exiled (warp)', where(a) === 'exile', where(a) + ' ' + tell(4));

  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
