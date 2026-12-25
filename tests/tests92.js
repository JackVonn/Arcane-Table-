// Cards of the built-in decks that still left something to the players: Court of Cunning, Priest of Forgotten Gods,
// Bow of Nylea, Finale of Glory, Neheb, Stuffy Doll, Unbreakable Formation, Odric, Ram Through, Wheel of Misfortune, Fact or Fiction, Coat of Arms
//   bash run.sh tests92.js
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const mk = (name, type, mana, text, pt, cmc, more) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: cmc || 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '', ...(more || {}) });
    const two = (lay, b) => ({ layout: lay, bmana: '', bpt: '', bloy: '', bcol: '', ...(b || {}) });
    const land = mk('Wastes', 'Basic Land', '', '{T}: Add {C}.');
    const bear = mk('Grizzly Bears', 'Creature — Bear', '{1}{G}', '', '2/2', 2);
    const beast = mk('Test Beast', 'Creature — Beast', '{3}{G}', '', '4/4', 4);
    const relic = mk('Test Relic', 'Artifact', '{1}', '', '', 1);
    const shock = mk('Test Shock', 'Instant', '{R}', 'Test Shock deals 2 damage to any target.', '', 1);
    const court = mk('Test Court', 'Enchantment', '{1}{U}{U}', "At the beginning of your upkeep, any number of target players each mill two cards. If you're the monarch, each of those players mills ten cards instead.", '', 3);
    const priest = mk('Test Priest', 'Creature — Human Cleric', '{1}{B}', '{T}: Any number of target players each lose 2 life and sacrifice a creature of their choice. You add {B}{B} and draw a card.', '1/2', 2);
    const bow = mk('Test Bow', 'Sorcery', '{G}', 'Put up to four target cards from your graveyard on the bottom of your library in any order.', '', 1);
    const finale = mk('Test Finale', 'Sorcery', '{X}{W}{W}', 'Create X 2/2 white Soldier creature tokens with vigilance. If X is 10 or more, also create X 4/4 white Angel creature tokens with flying and vigilance.', '', 2);
    const neheb = mk('Test Neheb', 'Legendary Creature — Zombie Minotaur Warrior', '{3}{R}{R}', 'At the beginning of each of your postcombat main phases, add {R} for each 1 life your opponents have lost this turn.', '4/6', 5);
    const kin = mk('Test Steam-Kin', 'Creature — Elemental', '{1}{R}', 'Whenever you cast a red spell, if this creature has fewer than three +1/+1 counters on it, put a +1/+1 counter on this creature.', '1/1', 2);
    const girl = mk('Test Killer', 'Legendary Creature — Human Assassin', '{2}{B}{B}', 'Whenever a creature an opponent controls dies, if its toughness was less than 1, draw a card.', '4/4', 4);
    const shrink = mk('Test Shrink', 'Instant', '{B}', 'Target creature gets -3/-3 until end of turn.', '', 1);
    const doll = mk('Test Doll', 'Artifact Creature — Construct', '{5}', 'As this creature enters, choose a player.\nIndestructible\nWhenever this creature is dealt damage, it deals that much damage to the chosen player.\n{T}: This creature deals 1 damage to itself.', '0/1', 5);
    const formation = mk('Test Formation', 'Instant', '{2}{W}', 'Creatures you control gain indestructible until end of turn.\nAddendum — If you cast this spell during your main phase, put a +1/+1 counter on each of those creatures and they gain vigilance until end of turn.', '', 3);
    const mastery = mk('Test Mastery', 'Sorcery', '{3}{R}', "Exile target card that's an instant or sorcery from your graveyard. For each card exiled this way, copy it, and you may cast the copy without paying its mana cost. Exile Test Mastery.", '', 4);
    const odric = mk('Test Odric', 'Legendary Creature — Human Soldier', '{3}{W}', 'At the beginning of each combat, creatures you control gain first strike until end of turn if a creature you control has first strike. The same is true for flying, deathtouch, double strike, haste, hexproof, indestructible, lifelink, menace, reach, skulk, trample, and vigilance.', '3/3', 4);
    const flyer = mk('Test Flyer', 'Creature — Bird', '{1}{W}', 'Flying, lifelink', '1/1', 2);
    const ram = mk('Test Ram', 'Instant', '{1}{G}', "Target creature you control deals damage equal to its power to target creature you don't control. If the creature you control has trample, excess damage is dealt to that creature's controller instead.", '', 2);
    const trampler = mk('Test Trampler', 'Creature — Beast', '{4}{G}', 'Trample', '6/6', 5);
    const wheel = mk('Test Misfortune', 'Sorcery', '{2}{R}', "Each player secretly chooses a number 0 or greater, then all players reveal those numbers simultaneously and determine the highest and lowest numbers revealed this way. Test Misfortune deals damage equal to the highest number to each player who chose that number. Each player who didn't choose the lowest number discards their hand, then draws seven cards.", '', 3);
    const fof = mk('Test Fiction', 'Instant', '{3}{U}', 'Reveal the top five cards of your library. An opponent separates those cards into two piles. Put one pile into your hand and the other into your graveyard.', '', 4);
    const augury = mk('Test Augury', 'Instant', '{2}{U}{R}', 'Reveal the top five cards of your library and separate them into two piles. An opponent chooses one of those piles. Put that pile into your hand and the other into your graveyard.', '', 4);
    const coat = mk('Test Coat', 'Artifact', '{5}', 'Each creature gets +1/+1 for each other creature on the battlefield that shares at least one creature type with it.', '', 5);
    const animosity = mk('Test Animosity', 'Enchantment', '{2}{R}', 'Whenever a creature you control attacks, it gets +1/+0 until end of turn for each other attacking creature that shares a creature type with it.', '', 3);
    const dominance = mk('Test Dominance', 'Sorcery', '{5}{B}{B}', "Choose a creature type. Destroy all creatures that aren't of the chosen type.", '', 7);
    const melody = mk('Test Melody', 'Sorcery', '{3}{U}', 'Choose a creature type. Draw a card for each permanent you control of that type.', '', 4);
    const sanity = mk('Test Sanity', 'Sorcery', '{U}{U}{U}', 'Each opponent mills fourteen cards.\nCycling {1}{U}\nWhen you cycle this card, each opponent mills four cards.', '', 3);
    const elf = mk('Test Elf', 'Creature — Elf Druid', '{G}', '', '1/1', 1);
    const mimic = mk('Test Mimic', 'Creature — Shapeshifter', '{1}', 'Changeling', '1/1', 1);
    const all = [land, bear, beast, relic, shock, court, priest, bow, finale, neheb, kin, girl, shrink, doll, formation, mastery, odric, flyer, ram, trampler, wheel, fof, augury, coat, animosity, dominance, melody, sanity, elf, mimic];
    Cards.add(all);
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
    arrangeCards = async (t, cards, rows, start) => rows.map((r, i) => (start && start[i] ? start[i] : i === 0 ? cards : []).slice());      // the order offered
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
    const turn = async () => { endTurn(); await wait(60); await settle(); await wait(60); };
    const lib = (p, n = 6) => { for (let i = 0; i < n; i++) give(land, p, 'library'); };
    let x, y, b, h, l, lf, r;
    const toMain = async () => { for (let i = 0; i < 4 && phase() !== 'main1'; i++) { nextPhase(); await settle(); await wait(30); } await settle(); await wait(30); };      // the game may have walked through upkeep and draw by itself
    const round = async () => { await turn(); await toMain(); await turn(); await toMain(); };      // the other player's turn, then back to this one's main phase
    const said = re => G.log.some(e => re.test(e.msg));
    const tail = (n = 6) => G.log.slice(-n).map(e => e.msg).join(' | ');
    const drain = async () => { for (let i = 0; i < 8 && (stackItems().length || resolving); i++) { await settle(); await wait(40); } };
    const enter = async (c, p = 0) => { const g0 = give(c, p); moveInst(g0.uid, p, 'battlefield'); await wait(40); await drain(); return g0; };
    const toks = (p, re) => P(p).z.battlefield.filter(q => q.token && re.test(q.card.name + ' ' + q.card.type));
    const attack = async (as, p, d) => { G.phase = 'attack'; for (const a of [].concat(as)) await toggleAttack(a, p, d); await combat(); await drain(); };
    const pickTarget0 = pickTarget, pickCards0 = pickCards, askText0 = askText;
    const strict = () => { pickTarget = async (t2, cands) => { const w = want.shift(); return w ? cands.find(q => (w.p != null && q.k === 'player' ? q.p === w.p : q.uid === w.uid)) || null : null; }; };
    const loose = () => { pickTarget = pickTarget0; };
    const gy = p => P(p).z.graveyard.length;
    let a, t, n0, g, g2, g3, z, k, c1, c2, c3, c4, c5, b1, b2;

    for (const c of [court, priest, bow, finale, neheb, kin, girl, doll, formation, mastery, odric, ram, wheel, fof, augury, coat, animosity, dominance, melody, sanity])
      ok(`${c.name}: no line is left unread`, !unread(c), unread(c));

    // ---------- Court of Cunning: any number of target players ----------
    start(3); a = put(court, 0); lib(0, 20); lib(1, 20); lib(2, 20); strict(); want = [{ p: 1 }, { p: 2 }]; await round(); await round(); await drain(); loose();
    ok('Court of Cunning: the two players chosen each mill two, the third none', gy(1) === 2 && gy(2) === 2 && gy(0) === 0, `${gy(0)} ${gy(1)} ${gy(2)} ${tail(8)}`);
    start(3); a = put(court, 0); lib(0, 20); lib(1, 20); lib(2, 20); G.monarch = 0; strict(); want = [{ p: 1 }]; await round(); await round(); await drain(); loose();
    ok('…the monarch: ten instead, and only the player chosen', gy(1) === 10 && gy(2) === 0, `${gy(0)} ${gy(1)} ${gy(2)} ${tail(8)}`);

    // ---------- Priest of Forgotten Gods ----------
    start(3); a = put(priest, 0); b1 = put(bear, 1); b2 = put(bear, 2); h = hand(0); strict(); want = [{ p: 1 }, { p: 2 }]; await use(a, /Any number/i, ''); await drain(); loose();
    ok('Priest of Forgotten Gods: each player chosen loses 2 and sacrifices a creature; you draw', P(1).life === 38 && P(2).life === 38 && where(b1) === 'graveyard' && where(b2) === 'graveyard' && hand(0) === h + 1, `${P(1).life} ${P(2).life} ${where(b1)} ${where(b2)} ${hand(0) - h} ${tail(8)}`);
    start(3); a = put(priest, 0); b1 = put(bear, 1); b2 = put(bear, 2); strict(); want = [{ p: 2 }]; await use(a, /Any number/i, ''); await drain(); loose();
    ok('…only one chosen: the other is left alone', P(1).life === 40 && P(2).life === 38 && where(b1) === 'battlefield' && where(b2) === 'graveyard', `${P(1).life} ${P(2).life} ${where(b1)} ${where(b2)} ${tail(8)}`);

    // ---------- Bow of Nylea ----------
    start(); g = give(relic, 0, 'graveyard'); g2 = give(bear, 0, 'graveyard'); g3 = give(beast, 0, 'graveyard'); n0 = P(0).z.library.length;
    strict(); want = [g, g3]; await cast(bow, 0, 'G'); await drain(); loose();
    z = P(0).z.library.slice(-2).map(q => q.uid);
    ok('Bow of Nylea: the cards chosen go to the bottom of the library, the other stays', where(g) === 'library' && where(g3) === 'library' && where(g2) === 'graveyard' && z.includes(g.uid) && z.includes(g3.uid) && P(0).z.library.length === n0 + 2, `${where(g)} ${where(g2)} ${where(g3)} ${tail()}`);

    // ---------- Finale of Glory ----------
    start(); text = '2'; await cast(finale, 0, 'WWCC'); await drain();
    ok('Finale of Glory, X = 2: two Soldiers, no Angels', toks(0, /Soldier/).length === 2 && toks(0, /Angel/).length === 0, `${toks(0, /Soldier/).length} ${toks(0, /Angel/).length} ${tail()}`);
    start(); text = '10'; await cast(finale, 0, 'WWCCCCCCCCCC'); await drain(); text = '0';
    ok('…X = 10: ten Soldiers and also ten Angels', toks(0, /Soldier/).length === 10 && toks(0, /Angel/).length === 10, `${toks(0, /Soldier/).length} ${toks(0, /Angel/).length} ${tail()}`);

    // ---------- Neheb, the Eternal ----------
    start(); put(neheb, 0); a = put(beast, 0); G.phase = 'attack'; await toggleAttack(a, 0, 1); for (let i = 0; i < 8 && phase() !== 'main2'; i++) { nextPhase(); await settle(); await wait(30); } await drain();
    ok('Neheb, the Eternal: {R} for each 1 life the opponents lost this turn', (P(0).pool || {}).R === 4, `${JSON.stringify(P(0).pool)} ${phase()} ${tail(8)}`);

    // ---------- Runaway Steam-Kin ----------
    start(); a = put(kin, 0); want = [{ p: 1 }]; await cast(shock, 0, 'R'); await drain();
    ok('Runaway Steam-Kin: a red spell, a counter', (a.counters['+1/+1'] || 0) === 1, `${JSON.stringify(a.counters)} ${tail()}`);
    a.counters['+1/+1'] = 3; G.seq++; checkState(); want = [{ p: 1 }]; await cast(shock, 0, 'R'); await drain();
    ok('…with three counters on it: no fourth', a.counters['+1/+1'] === 3, `${JSON.stringify(a.counters)} ${tail()}`);

    // ---------- Massacre Girl, Known Killer ----------
    start(); put(girl, 0); b = put(bear, 1); h = hand(0); want = [b]; await cast(shrink, 0, 'B'); await drain();
    ok('Massacre Girl, Known Killer: a creature that died with toughness below 1 — a card', where(b) === 'graveyard' && hand(0) === h + 1, `${where(b)} ${hand(0) - h} ${tail()}`);
    start(); put(girl, 0); b = put(bear, 1); h = hand(0); want = [b]; await cast(shock, 0, 'R'); await drain();
    ok('…one that died of damage: no card', where(b) === 'graveyard' && hand(0) === h, `${where(b)} ${hand(0) - h} ${tail()}`);

    // ---------- Stuffy Doll ----------
    start(); a = await enter(doll, 0); a.sick = false;
    ok('Stuffy Doll: "choose a player" offers an opponent first', a.chosenP === 1, `${a.chosenP}`);
    await use(a, /deals 1 damage to itself/i, ''); await drain();
    ok('…it damages itself, and the chosen player is dealt as much', P(1).life === 39 && where(a) === 'battlefield', `${P(1).life} ${where(a)} ${tail()}`);
    want = [a]; await cast(shock, 0, 'R'); await drain();
    ok('…2 more from a Shock', P(1).life === 37, `${P(1).life} ${tail()}`);

    // ---------- addendum ----------
    start(); a = put(bear, 0); await cast(formation, 0, 'WCC'); await drain();
    ok('Unbreakable Formation in your main phase: indestructible, a counter and vigilance', (a.counters['+1/+1'] || 0) === 1 && kws(a, 0).has('indestructible') && kws(a, 0).has('vigilance'), `${JSON.stringify(a.counters)} ${[...kws(a, 0)].join(',')} ${tail()}`);
    start(); a = put(bear, 0); await turn(); await toMain(); await cast(formation, 0, 'WCC'); await drain();
    ok('…on another player\'s turn: indestructible only', !(a.counters['+1/+1'] > 0) && kws(a, 0).has('indestructible') && !kws(a, 0).has('vigilance'), `${JSON.stringify(a.counters)} ${[...kws(a, 0)].join(',')} ${tail()}`);

    // ---------- Mizzix's Mastery ----------
    start(); g = give(shock, 0, 'graveyard'); t = give(mastery, 0); want = [g, { p: 1 }]; optPick = 0; await play(t, 'RCCC'); await drain();
    ok("Mizzix's Mastery: the instant is cast from the graveyard for nothing and ends up exiled, like the Mastery", P(1).life === 38 && where(g) === 'exile' && where(t) === 'exile', `${P(1).life} ${where(g)} ${where(t)} ${tail(8)}`);

    // ---------- Odric, Lunarch Marshal ----------
    start(); a = put(odric, 0); b = put(flyer, 0); c1 = put(bear, 0); G.phase = 'main1'; for (let i = 0; i < 4 && phase() !== 'attack'; i++) { nextPhase(); await settle(); await wait(30); } await drain();
    ok('Odric, Lunarch Marshal: what one creature has, all have', kws(c1, 0).has('flying') && kws(c1, 0).has('lifelink') && kws(a, 0).has('flying') && !kws(c1, 0).has('first strike'), `${phase()} ${[...kws(c1, 0)].join(',')} ${tail()}`);

    // ---------- Ram Through ----------
    start(); a = put(trampler, 0); b = put(bear, 1); want = [a, b]; await cast(ram, 0, 'GC'); await drain();
    ok('Ram Through with trample: 2 to the creature, 4 to its controller', where(b) === 'graveyard' && P(1).life === 36, `${where(b)} ${P(1).life} ${tail()}`);
    start(); a = put(beast, 0); b = put(bear, 1); want = [a, b]; await cast(ram, 0, 'GC'); await drain();
    ok('…without trample: all of it to the creature', where(b) === 'graveyard' && P(1).life === 40, `${where(b)} ${P(1).life} ${tail()}`);

    // ---------- Wheel of Misfortune ----------
    start(); lib(0, 10); lib(1, 10); give(bear, 0); give(bear, 0); give(beast, 1);
    askText = async t2 => /Ann/.test(String(t2)) ? '3' : '0'; await cast(wheel, 0, 'RCC'); await drain(); askText = askText0;
    ok('Wheel of Misfortune: the highest number takes that much damage and wheels; the lowest keeps their hand', P(0).life === 37 && P(1).life === 40 && hand(0) === 7 && hand(1) === 1, `${P(0).life} ${P(1).life} ${hand(0)} ${hand(1)} ${tail(8)}`);
    start(); lib(0, 10); lib(1, 10); give(beast, 1);
    askText = async () => '2'; await cast(wheel, 0, 'RCC'); await drain(); askText = askText0;
    ok('…the same number from everyone: all take it, nobody discards', P(0).life === 38 && P(1).life === 38 && hand(1) === 1, `${P(0).life} ${P(1).life} ${hand(0)} ${hand(1)} ${tail(8)}`);

    // ---------- Fact or Fiction ----------
    start(); c5 = give(land, 0, 'library'); c4 = give(relic, 0, 'library'); c3 = give(beast, 0, 'library'); c2 = give(bear, 0, 'library'); c1 = give(shock, 0, 'library');
    many = [0, 1]; optPick = 1; h = hand(0); await cast(fof, 0, 'UCCC'); await drain(); many = []; optPick = 0;
    ok('Fact or Fiction: the opponent makes the piles, you take one; the other goes to the graveyard', where(c1) === 'graveyard' && where(c2) === 'graveyard' && where(c3) === 'hand' && where(c4) === 'hand' && where(c5) === 'hand' && hand(0) === h + 3, `${[c1, c2, c3, c4, c5].map(where).join(' ')} ${tail(8)}`);
    start(); c5 = give(land, 0, 'library'); c4 = give(relic, 0, 'library'); c3 = give(beast, 0, 'library'); c2 = give(bear, 0, 'library'); c1 = give(shock, 0, 'library');
    many = [2]; optPick = 0; await cast(augury, 0, 'URCC'); await drain(); many = [];
    ok('Steam Augury: you make the piles, the opponent chooses which one you get', where(c3) === 'hand' && where(c1) === 'graveyard' && where(c2) === 'graveyard' && where(c4) === 'graveyard' && where(c5) === 'graveyard', `${[c1, c2, c3, c4, c5].map(where).join(' ')} ${tail(8)}`);

    // ---------- Coat of Arms ----------
    start(); put(coat, 0); a = put(bear, 0); b = put(bear, 1); c1 = put(beast, 0); c2 = put(mimic, 1); G.seq++; checkState();
    ok('Coat of Arms: each Bear counts the other Bear and the changeling; the Beast only the changeling', pt(a, 0).join('/') === '4/4' && pt(b, 1).join('/') === '4/4' && pt(c1, 0).join('/') === '5/5' && pt(c2, 1).join('/') === '4/4', `${pt(a, 0)} ${pt(b, 1)} ${pt(c1, 0)} ${pt(c2, 1)}`);

    // ---------- Shared Animosity ----------
    start(); put(animosity, 0); a = put(bear, 0); b = put(bear, 0); c1 = put(beast, 0); await attack([a, b, c1], 0, 1);
    ok('Shared Animosity: each Bear gets +1/+0 for the other Bear; the Beast nothing', P(1).life === 40 - 3 - 3 - 4, `${P(1).life} ${tail(10)}`);

    // ---------- "Choose a creature type. …" ----------
    start(); a = put(bear, 0); b = put(bear, 1); c1 = put(beast, 1); c2 = put(elf, 0); text = 'Bear'; await cast(dominance, 0, 'BBCCCCC'); await drain();
    ok('Kindred Dominance: every creature that is not of the chosen type is destroyed', where(a) === 'battlefield' && where(b) === 'battlefield' && where(c1) === 'graveyard' && where(c2) === 'graveyard', `${[a, b, c1, c2].map(where).join(' ')} ${tail()}`);
    start(); lib(0, 8); put(elf, 0); put(elf, 0); put(bear, 0); h = hand(0); text = 'elf'; await cast(melody, 0, 'UCCC'); await drain(); text = '0';
    ok('Distant Melody: a card for each permanent of the type named', hand(0) === h + 2, `${hand(0) - h} ${tail()}`);

    // ---------- "When you cycle this card, …" on a sorcery ----------
    start(); lib(1, 30); await cast(sanity, 0, 'UUU'); await drain();
    ok('Fractured Sanity cast: fourteen cards, and nothing is left to do by hand', gy(1) === 14 && !said(/by hand/i), `${gy(1)} ${tail()}`);
    start(); lib(0, 4); lib(1, 30); g = give(sanity, 0); r = items(g);
    await menu(g, (r.match(/→(x:[a-z0-9:]+)/i) || [])[1] || 'x:cycle', 'UC'); await drain();
    ok('…cycled: each opponent mills four', gy(1) === 4 && where(g) === 'graveyard', `${gy(1)} ${where(g)} ${r} ${tail()}`);
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
