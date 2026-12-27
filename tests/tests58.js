// Cards printed in bands: levelers (Level up, "LEVEL 1-2 / 3/3 / text") and Spacecraft and Planets with station
// ("9+ | Flying"). And the smaller keywords of the same batch.
//   bash run.sh tests58.js
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const mk = (name, type, mana, text, pt, cmc) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: cmc || 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '' });
    const land = mk('Wastes', 'Basic Land', '', '{T}: Add {C}.');
    const bear = mk('Grizzly Bears', 'Creature — Bear', '{1}{G}', '', '2/2', 2);
    const big = mk('Test Big', 'Creature — Beast', '{3}{G}', '', '4/4', 4);
    const huge = mk('Test Huge', 'Creature — Beast', '{4}{G}', '', '5/5', 5);
    const enforcer = mk('Test Enforcer', 'Creature — Human Warrior', '{B}', 'Level up {4} ({4}: Put a level counter on this. Level up only as a sorcery.)\nLEVEL 1-2\n3/3\nLEVEL 3+\n5/5\nFlying', '1/1', 1);
    const caller = mk('Test Tuskcaller', 'Creature — Human Shaman', '{1}{G}', 'Level up {1}{G} ({1}{G}: Put a level counter on this. Level up only as a sorcery.)\nLEVEL 2-5\n1/1\n{T}: Create a 3/3 green Elephant creature token.\nLEVEL 6+\n1/1\n{T}: Create two 3/3 green Elephant creature tokens.', '1/1', 2);
    const rammer = mk('Test Rammer', 'Artifact — Spacecraft', '{3}{W}', 'When this Spacecraft enters, create a 2/2 colorless Robot artifact creature token.\nStation (Tap another creature you control: Put charge counters equal to its power on this Spacecraft. Station only as a sorcery. It\'s an artifact creature at 9+.)\n9+ | Flying, first strike', '3/4', 4);
    const craft = mk('Test Research Craft', 'Artifact — Spacecraft', '{2}{U}', 'Station (Tap another creature you control: Put charge counters equal to its power on this Spacecraft. Station only as a sorcery. It\'s an artifact creature at 12+.)\n3+ | Whenever you cast an artifact spell, draw a card.\n12+ | Flying', '0/8', 3);
    const planet = mk('Test Planet', 'Land — Planet', '', 'This land enters tapped.\n{T}: Add {G}.\nStation (Tap another creature you control: Put charge counters equal to its power on this Planet. Station only as a sorcery.)\n12+ | {2}, {T}: Draw a card.', '', 0);
    const relic = mk('Test Relic', 'Artifact', '{1}', '', '', 1);
    const racer = mk('Test Racer', 'Creature — Goblin Pilot', '{1}{R}', 'Exhaust — {2}: Put two +1/+1 counters on this creature. (Activate each exhaust ability only once.)', '2/2', 2);
    const boaster = mk('Test Boaster', 'Creature — Human Berserker', '{1}{R}', 'Boast — {1}: Draw a card. (Activate only if this creature attacked this turn and only once each turn.)', '2/2', 2);
    const seer = mk('Test Forecaster', 'Creature — Bird', '{2}{W}', 'Forecast — {1}{W}, Reveal Test Forecaster from your hand: You gain 2 life. (Activate only during your upkeep and only once each turn.)', '1/1', 3);
    const speedster = mk('Test Speedster', 'Creature — Zombie', '{1}{B}', 'Start your engines! (If you have no speed, it starts at 1. It increases once on each of your turns when an opponent loses life. Max speed is 4.)\nMax speed — This creature gets +2/+2 and has menace.', '2/2', 2);
    const guzzler = mk('Test Guzzler', 'Creature — Zombie', '{B}', 'Start your engines!\nMax speed — {1}, Sacrifice this creature: Draw a card.', '1/1', 1);
    const regent = mk('Test Regent', 'Creature — Zombie', '{B}', 'Start your engines!\nMax speed — At the beginning of your end step, create a 2/2 black Zombie creature token.', '1/1', 1);
    const breaker = mk('Test Breaker', 'Enchantment', '{B}', 'Start your engines!\n{1}, Sacrifice this enchantment: You gain life equal to your speed.', '', 1);
    const thirsty = mk('Test Thirsty', 'Creature — Vampire', '{1}{R}', 'Bloodthirst 2 (If an opponent was dealt damage this turn, this creature enters with two +1/+1 counters on it.)', '1/1', 2);
    const bolt = mk('Test Bolt', 'Instant', '{R}', 'Test Bolt deals 3 damage to any target.', '', 1);
    const lantern = mk('Test Lantern', 'Artifact', '{4}', 'Sunburst (This enters with a charge counter on it for each color of mana spent to cast it.)', '', 4);
    const golem = mk('Test Sun Golem', 'Artifact Creature — Golem', '{3}', 'Sunburst', '0/0', 3);
    const hydra = mk('Test Ravenous', 'Creature — Hydra', '{X}{G}', 'Trample\nRavenous (This creature enters with X +1/+1 counters on it. If X is 5 or more, draw a card when it enters.)', '0/0', 1);
    const thug = mk('Test Thug', 'Creature — Ogre', '{1}{R}', 'Unleash (You may have this creature enter with a +1/+1 counter on it. It can\'t block as long as it has a +1/+1 counter on it.)', '2/2', 2);
    const maw = mk('Test Maw', 'Creature — Dragon', '{3}{R}', 'Flying\nDevour 2 (As this creature enters, you may sacrifice any number of creatures. This creature enters with twice that many +1/+1 counters on it.)\nWhen this creature enters, it deals damage to target opponent equal to the number of creatures it devoured.', '1/1', 4);
    const scav = mk('Test Scavenged', 'Creature — Plant Zombie', '{2}{G}', 'Scavenge {1}{G} ({1}{G}, Exile this card from your graveyard: Put a number of +1/+1 counters equal to this card\'s power on target creature. Scavenge only as a sorcery.)', '3/2', 3);
    const ghost = mk('Test Encorer', 'Creature — Spirit', '{2}{U}', 'Flying\nEncore {2}{U} ({2}{U}, Exile this card from your graveyard: For each opponent, create a token copy that attacks that opponent this turn if able. They gain haste. Sacrifice them at the beginning of the next end step. Activate only as a sorcery.)', '2/2', 3);
    const mount = mk('Test Mount', 'Creature — Horse Mount', '{1}{W}', 'Whenever this creature attacks while saddled, draw a card.\nSaddle 2 (Tap any number of other creatures you control with total power 2 or more: This Mount becomes saddled until end of turn. Saddle only as a sorcery.)', '2/2', 2);
    const ramp = mk('Test Rampager', 'Creature — Giant', '{3}{R}', 'Rampage 2 (Whenever this creature becomes blocked, it gets +2/+2 until end of turn for each creature blocking it beyond the first.)', '3/3', 4);
    const recruit = mk('Test Enlister', 'Creature — Human Soldier', '{1}{W}', 'Enlist (As this creature attacks, you may tap a nonattacking creature you control without summoning sickness. When you do, add its power to this creature\'s until end of turn.)', '2/2', 2);
    const troll = mk('Test Dredger', 'Creature — Troll', '{2}{G}', 'Dredge 2 (If you would draw a card, you may instead mill two cards. If you do, return this card from your graveyard to your hand.)', '3/3', 3);
    const kase = mk('Test Case', 'Enchantment — Case', '{U}', 'When this Case enters, create a Clue token.\nTo solve — You control three or more artifacts. (If unsolved, solve at the beginning of your end step.)\nSolved — {1}, Sacrifice this Case: Draw two cards.', '', 1);
    const kase2 = mk('Test Express Case', 'Enchantment — Case', '{W}', 'To solve — Three or more creatures attacked this turn. (If unsolved, solve at the beginning of your end step.)\nSolved — Creatures you control get +1/+1.', '', 1);
    const kase3 = mk('Test Lab Case', 'Enchantment — Case', '{R}', 'To solve — You\'ve cast four or more instant and sorcery spells this turn. (If unsolved, solve at the beginning of your end step.)\nSolved — Whenever you cast an instant or sorcery spell, draw a card.', '', 1);
    const all = [land, bear, big, huge, enforcer, caller, rammer, craft, planet, relic, racer, boaster, seer, speedster, guzzler, regent, breaker, thirsty, bolt, lantern, golem, hydra, thug, maw, scav, ghost, mount, ramp, recruit, troll, kase, kase2, kase3];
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
    const give = (c, p = 0, zone = 'hand') => { const y = inst(c, p); P(p).z[zone].push(y); log('test: card'); render(); return y; };
    const where = x => (findInst(x.uid) || {}).zone;
    const settle = async () => { for (let k = 0; k < 60 && (stackItems().length || resolving); k++) { if (!resolving) await resolveTop(); await wait(50); } };
    const mana = (p, s) => { const po = poolOf(P(p)); for (const ch of s) po[ch]++; };
    let want = [], yes = true, optPick = 0, toasts = [], text = '0';
    const toast0 = toast; toast = (m, t) => { toasts.push(String(m)); return toast0(m, t); };
    pickTarget = async (t, cands) => { const w = want.shift(); return cands.find(c => w && (w.p != null && c.k === 'player' ? c.p === w.p : c.uid === w.uid)) || cands[0]; };
    confirmBox = async (msg) => typeof yes === 'function' ? yes(String(msg)) : yes;
    pickOption = async (t, opts) => typeof optPick === 'function' ? optPick(String(t), opts) : optPick;
    pickMany = async (t, items, o) => items.slice(0, (o && o.need) || 1).map(i => i.uid);
    pickCards = async (t, items, o) => items.slice(0, (o && o.need) || 1).map(i => i.uid);
    pickPlayer = async (t, opts, d) => d != null ? d : opts[0];
    askText = async () => text;
    const POOL = 'WWWWUUUUBBBBRRRRGGGGCCCCCCCC';
    const hold = async (c, p = 0, pool = POOL) => { const x = give(c, p); P(p).pool = null; mana(p, pool); await playCard(findInst(x.uid)); await wait(60); return x; };
    const cast = async (c, p = 0, pool = POOL) => { const x = await hold(c, p, pool); await settle(); P(p).pool = null; return x; };
    const unread = c => unreadLines(c, trigLines(c)).map(u => u.text || u.line || u).join(' | ');
    const hand = p => P(p).z.hand.length;
    const lib = (p, n = 8) => { for (let i = 0; i < n; i++) give(land, p, 'library'); };
    const use = async (x, re, pool = POOL) => { const f = findInst(x.uid), ab = abilitiesOf(f.x.card).find(a => a.zone === f.zone && re.test(a.label || a.effect || '')); if (!ab) return 'no such ability'; P(f.p).pool = null; mana(f.p, pool); const r = await activate(f, ab); await wait(60); await settle(); P(f.p).pool = null; return r; };
    const toks = (p, re) => P(p).z.battlefield.filter(t => t.token && (!re || re.test(t.card.name)));
    let x, y, b, h;

    for (const c of [enforcer, caller, rammer, craft, planet]) ok(`${c.name}: nothing is left to the players`, !unread(c), unread(c));

    // ---------- level up ----------
    start(); x = put(enforcer, 0);
    ok('A leveler with no level counters has its printed size and none of the band text', pt(x, 0).join('/') === '1/1' && !kws(x, 0).has('flying'), pt(x, 0).join('/'));
    await use(x, /level counter/i);
    ok('Level up {4}: a level counter, and the LEVEL 1-2 band gives 3/3', x.counters.level === 1 && pt(x, 0).join('/') === '3/3' && !kws(x, 0).has('flying'), `${x.counters.level} ${pt(x, 0).join('/')}`);
    await use(x, /level counter/i); await use(x, /level counter/i);
    ok('…at level 3 the LEVEL 3+ band: 5/5 with flying', x.counters.level === 3 && pt(x, 0).join('/') === '5/5' && kws(x, 0).has('flying'), `${x.counters.level} ${pt(x, 0).join('/')} ${kws(x, 0).has('flying')}`);
    G.phase = 'attack'; toasts = []; await use(x, /level counter/i); G.phase = 'main1';
    ok('…level up only as a sorcery', x.counters.level === 3, x.counters.level);
    moveInst(x.uid, 0, 'hand');
    ok('…back in the hand it is the printed card again', x.card === enforcer && !x.base, x.card.id);
    start(); x = put(caller, 0); checkState();
    ok('A band\'s ability is not there below its level', !abilitiesOf(x.card).some(a => /Elephant/.test(a.effect || '')), abilitiesOf(x.card).map(a => a.effect).join('|'));
    x.counters.level = 2; checkState(); await use(x, /Elephant/);
    ok('…at level 2 it can be used', toks(0, /Elephant/).length === 1, toks(0).length);
    x.counters.level = 6; x.tapped = false; checkState(); await use(x, /Elephant/);
    ok('…at level 6 the other band\'s ability takes its place', toks(0, /Elephant/).length === 3, toks(0).length);

    // ---------- station ----------
    start(); lib(0); x = await cast(rammer, 0); b = put(big, 0); y = put(huge, 0);
    ok('A Spacecraft enters as an artifact that is not a creature', where(x) === 'battlefield' && !isCreature(x) && toks(0, /Robot/).length === 1, `${where(x)} ${isCreature(x)}`);
    optPick = (t, opts) => opts.findIndex(o => /Test Big/.test(o)); await use(x, /^Station/);
    ok('Station: tapping a 4/4 puts four charge counters on it', x.counters.charge === 4 && b.tapped && !isCreature(x), `${x.counters.charge} ${b.tapped}`);
    optPick = (t, opts) => opts.findIndex(o => /Test Huge/.test(o)); await use(x, /^Station/);
    ok('…at nine it is an artifact creature with its printed size, flying and first strike', x.counters.charge === 9 && isCreature(x) && pt(x, 0).join('/') === '3/4' && kws(x, 0).has('flying') && kws(x, 0).has('first strike'), `${x.counters.charge} ${isCreature(x)} ${pt(x, 0).join('/')}`);
    start(); lib(0); x = put(craft, 0); h = hand(0); await cast(relic, 0);
    ok('A "3+" ability does nothing before three counters', hand(0) === h, hand(0) - h);
    x.counters.charge = 3; checkState(); h = hand(0); await cast(relic, 0);
    ok('…and works from three', hand(0) === h + 1 && !isCreature(x), hand(0) - h);
    x.counters.charge = 12; checkState(); h = hand(0); await cast(relic, 0);
    ok('…at twelve both bands hold and it is a creature', hand(0) === h + 1 && isCreature(x) && kws(x, 0).has('flying'), `${hand(0) - h} ${isCreature(x)}`);
    start(); lib(0); x = put(planet, 0); b = put(bear, 0);
    ok('A Planet below its band has only its own abilities', !abilitiesOf(x.card).some(a => /Draw a card/.test(a.effect || '')) && abilitiesOf(x.card).some(a => a.kind === 'station'));
    x.counters.charge = 12; checkState(); h = hand(0); await use(x, /Draw a card/);
    ok('…at twelve the band\'s ability can be used; it is still not a creature', hand(0) === h + 1 && !isCreature(x), hand(0) - h);
    G.phase = 'attack'; x.counters.charge = 0; b.tapped = false; checkState(); await use(x, /^Station/); G.phase = 'main1';
    ok('…station only as a sorcery', !x.counters.charge && !b.tapped, x.counters.charge);
    // a game sent to another tab keeps the printed card
    { const g2 = unpackGame(JSON.parse(JSON.stringify(packGame(G)))), x2 = g2.players[0].z.battlefield.find(t => t.uid === x.uid); x.counters.charge = 12; checkState();
      const g3 = unpackGame(JSON.parse(JSON.stringify(packGame(G)))), x3 = g3.players[0].z.battlefield.find(t => t.uid === x.uid);
      ok('A packed game keeps the printed card behind a band', !!x3 && !!x3.base && x3.base.id === planet.id && x3.card.band === planet.id && Cards.find('Test Planet').id === planet.id && !Cards.find('Test Planet').band, x3 && x3.card.id); }

    // ---------- words in front of a dash that are rules ----------
    for (const c of [racer, boaster, seer, speedster, guzzler, regent, breaker, thirsty, lantern, golem, hydra, thug, maw, scav, ghost, mount, ramp, recruit, troll, kase, kase2, kase3]) ok(`${c.name}: nothing is left to the players`, !unread(c), unread(c));
    const attack = async (y, def = 1) => { G.phase = 'attack'; await toggleAttack(y, findInst(y.uid).p, def); };
    const declare = async () => { nextPhase(); await settle(); await wait(40); };
    const menu = async (y, a, pool = POOL) => { const f = findInst(y.uid); P(f.p).pool = null; mana(f.p, pool); await ctxExtraAct(a, f); await wait(60); await settle(); P(f.p).pool = null; };
    start(); x = put(racer, 0);
    await use(x, /counters/);
    ok('Exhaust: the ability is used', x.counters['+1/+1'] === 2, JSON.stringify(x.counters));
    toasts = []; await use(x, /counters/);
    ok('…and never again', x.counters['+1/+1'] === 2 && toasts.some(t => /only once/.test(t)), toasts.join('|'));
    G.turn++; toasts = []; await use(x, /counters/);
    ok('…not on a later turn either', x.counters['+1/+1'] === 2, JSON.stringify(x.counters));
    start(); lib(0); x = put(boaster, 0); h = hand(0); toasts = []; await use(x, /Draw a card/);
    ok('Boast: not before the creature has attacked', hand(0) === h && toasts.some(t => /attacked this turn/.test(t)), toasts.join('|'));
    await attack(x); await declare(); h = hand(0); await use(x, /Draw a card/);
    ok('…after attacking it can be used', hand(0) === h + 1, hand(0) - h);
    await use(x, /Draw a card/);
    ok('…once each turn', hand(0) === h + 1, hand(0) - h);
    start(); x = give(seer, 0); h = P(0).life; toasts = [];
    { const f = findInst(x.uid), ab = abilitiesOf(x.card).find(a => a.zone === 'hand'); ok('Forecast is an ability of the card in your hand', !!ab, abilitiesOf(x.card).map(a => a.zone + ':' + a.label).join('|'));
      if (ab) { mana(0, 'WW'); await activate(f, ab); await settle(); ok('…not outside your upkeep', P(0).life === h && where(x) === 'hand', toasts.join('|'));
        G.phase = 'upkeep'; P(0).pool = null; mana(0, 'WW'); await activate(findInst(x.uid), ab); await settle(); ok('…in your upkeep it is revealed and stays in your hand', P(0).life === h + 2 && where(x) === 'hand', `${P(0).life - h} ${where(x)}`);
        P(0).pool = null; mana(0, 'WW'); await activate(findInst(x.uid), ab); await settle(); ok('…once each turn', P(0).life === h + 2, P(0).life - h); } }

    // ---------- speed ----------
    start(); x = put(speedster, 0);
    ok('Start your engines!: your speed starts at 1', P(0).speed === 1 && pt(x, 0).join('/') === '2/2', `${P(0).speed} ${pt(x, 0).join('/')}`);
    P(1).life -= 2; lostLife(1, 2); checkState();
    ok('…an opponent losing life on your turn makes it 2', P(0).speed === 2, P(0).speed);
    P(1).life -= 2; lostLife(1, 2); checkState();
    ok('…only once each turn', P(0).speed === 2, P(0).speed);
    G.active = 1; G.turn++; P(1).life -= 1; lostLife(1, 1);
    ok('…not on another player\'s turn', P(0).speed === 2, P(0).speed);
    G.active = 0; G.turn++; P(1).life -= 1; lostLife(1, 1); G.turn += 2; P(1).life -= 1; lostLife(1, 1); G.turn += 2; P(1).life -= 1; lostLife(1, 1); checkState();
    ok('…and it stops at 4: max speed, and what the card says then holds', P(0).speed === 4 && pt(x, 0).join('/') === '4/4' && kws(x, 0).has('menace'), `${P(0).speed} ${pt(x, 0).join('/')}`);
    ok('"you have max speed" and "your speed" can be asked', condCheck('you have max speed', 0, null, null) === true && condCheck('you have max speed', 1, null, null) === false && amountOf('your speed', 0, null, null) === 4);
    start(); lib(0); x = put(guzzler, 0); h = hand(0); toasts = []; await use(x, /Draw a card/);
    ok('A max speed ability can\'t be used below max speed', hand(0) === h && where(x) === 'battlefield' && toasts.some(t => /max speed/.test(t)), toasts.join('|'));
    P(0).speed = 4; await use(x, /Draw a card/);
    ok('…at max speed it can', hand(0) === h + 1 && where(x) === 'graveyard', `${hand(0) - h} ${where(x)}`);
    start(); x = put(regent, 0); endTurn(); await settle(); await wait(60);
    ok('A max speed trigger does nothing below max speed', !toks(0, /Zombie/).length, toks(0).length);
    start(); x = put(regent, 0); P(0).speed = 4; endTurn(); await settle(); await wait(60);
    ok('…and happens at max speed', toks(0, /Zombie/).length === 1, toks(0).length);
    start(); x = put(breaker, 0); P(0).speed = 3; h = P(0).life; await use(x, /gain life/);
    ok('"life equal to your speed"', P(0).life === h + 3, P(0).life - h);

    // ---------- enters with counters ----------
    start(); x = await cast(thirsty, 0);
    ok('Bloodthirst: no counters when no opponent was dealt damage', !x.counters['+1/+1'] && pt(x, 0).join('/') === '1/1', JSON.stringify(x.counters));
    start(); want = [{ p: 1 }]; await cast(bolt, 0); x = await cast(thirsty, 0);
    ok('…two +1/+1 counters after an opponent was dealt damage this turn', x.counters['+1/+1'] === 2 && pt(x, 0).join('/') === '3/3', JSON.stringify(x.counters));
    start(); x = await cast(lantern, 0, 'WUBR');
    ok('Sunburst: a charge counter for each colour of mana spent', x.counters.charge === 4, JSON.stringify(x.counters));
    start(); x = await cast(lantern, 0, 'WWCC');
    ok('…one colour, one counter', x.counters.charge === 1, JSON.stringify(x.counters));
    start(); x = await cast(golem, 0, 'WUB');
    ok('…a creature gets +1/+1 counters instead', x.counters['+1/+1'] === 3 && where(x) === 'battlefield', JSON.stringify(x.counters));
    start(); lib(0); text = '5'; h = hand(0); x = await cast(hydra, 0, 'GCCCCC');
    ok('Ravenous: X +1/+1 counters, and a card when X is 5 or more', x.counters['+1/+1'] === 5 && hand(0) === h + 1, `${JSON.stringify(x.counters)} ${hand(0) - h}`);
    start(); lib(0); text = '2'; h = hand(0); x = await cast(hydra, 0, 'GCC');
    ok('…no card when X is less', x.counters['+1/+1'] === 2 && hand(0) === h, `${JSON.stringify(x.counters)} ${hand(0) - h}`);
    start(); yes = true; x = await cast(thug, 0); y = put(big, 1);
    ok('Unleash: it enters with a +1/+1 counter if you say so', x.counters['+1/+1'] === 1, JSON.stringify(x.counters));
    ok('…and then it can\'t block', /unleashed/.test(cantBlock(x, 0, y, 1) || ''), cantBlock(x, 0, y, 1));
    start(); yes = false; x = await cast(thug, 0); y = put(big, 1); yes = true;
    ok('…without the counter it blocks as usual', !x.counters['+1/+1'] && !cantBlock(x, 0, y, 1), cantBlock(x, 0, y, 1));
    start(); b = put(bear, 0); y = put(big, 0); h = P(1).life;
    pickMany = async (t, labels, checked) => (Array.isArray(labels) && Array.isArray(checked) && labels.length === 2 ? [0, 1] : []); { const pc0 = pickCards; pickCards = async (t, items) => items.map(i => i.uid); x = await cast(maw, 0); pickCards = pc0; }
    pickMany = async (t, items, o) => items.slice(0, (o && o.need) || 1).map(i => i.uid);
    ok('Devour 2: two creatures eaten, four +1/+1 counters', x.counters['+1/+1'] === 4 && where(b) === 'graveyard' && where(y) === 'graveyard', `${JSON.stringify(x.counters)} ${where(b)} ${where(y)}`);
    ok('…"the number of creatures it devoured" is known', P(1).life === h - 2, P(1).life - h);

    // ---------- from the graveyard ----------
    start(); b = put(bear, 0); x = give(scav, 0, 'graveyard'); want = [{ uid: b.uid }]; await use(x, /^Scavenge/);
    ok('Scavenge: the card is exiled and its power goes on a creature as +1/+1 counters', where(x) === 'exile' && b.counters['+1/+1'] === 3, `${where(x)} ${JSON.stringify(b.counters)}`);
    start(3); x = give(ghost, 0, 'graveyard'); await use(x, /^Encore/);
    { const ts = toks(0, /Encorer/);
      ok('Encore: a token copy for each opponent, with haste', where(x) === 'exile' && ts.length === 2 && ts.every(t => kws(t, 0).has('haste') && kws(t, 0).has('flying')), `${where(x)} ${ts.length}`);
      ok('…each is to attack its own opponent', ts.map(t => t.mustAtk && t.mustAtk.p).sort().join() === '1,2', ts.map(t => t.mustAtk && t.mustAtk.p).join());
      endTurn(); await settle(); await wait(60);
      ok('…and they are sacrificed at the beginning of the next end step', !toks(0, /Encorer/).length, toks(0).length); }
    ok('The real card is still the one found by name', Cards.find('Test Encorer').id === ghost.id, Cards.find('Test Encorer').id);

    // ---------- combat ----------
    start(); lib(0); x = put(mount, 0); b = put(bear, 0); h = hand(0);
    await attack(x); await declare();
    ok('A Mount that is not saddled attacks without its bonus', hand(0) === h, hand(0) - h);
    start(); lib(0); x = put(mount, 0); b = put(bear, 0); h = hand(0);
    await use(x, /^Saddle/);
    ok('Saddle 2: another creature with power 2 is tapped, the Mount is saddled', b.tapped && x.saddledT === turnKey() && !x.tapped, `${b.tapped} ${x.saddledT}`);
    await attack(x); await declare();
    ok('…"attacks while saddled" happens', hand(0) === h + 1, hand(0) - h);
    start(); x = put(ramp, 0); b = put(bear, 1); y = put(big, 1); const z3 = put(bear, 1);
    await attack(x); await declare();
    b.blk = x.uid; y.blk = x.uid; z3.blk = x.uid; blockTriggers(); await settle();
    ok('Rampage 2: +2/+2 for each blocker beyond the first', pt(x, 0).join('/') === '7/7', pt(x, 0).join('/'));
    start(); x = put(recruit, 0); y = put(big, 0); yes = true;
    await attack(x); await declare();
    ok('Enlist: another creature is tapped and its power is added', y.tapped && pt(x, 0).join('/') === '6/2', `${y.tapped} ${pt(x, 0).join('/')}`);
    start(); x = put(recruit, 0); yes = true; await attack(x); await declare();
    ok('…with nobody to enlist nothing happens', pt(x, 0).join('/') === '2/2', pt(x, 0).join('/'));

    // ---------- dredge ----------
    start(); lib(0, 6); x = give(troll, 0, 'graveyard'); h = hand(0);
    await menu(x, 'x:dredge');
    ok('Dredge is chosen from the graveyard', P(0).dredge === x.uid, P(0).dredge);
    { const l0 = P(0).z.library.length; draw(0, 1);
      ok('…the next draw is replaced: two cards milled, the card back in hand', where(x) === 'hand' && P(0).z.library.length === l0 - 2 && hand(0) === h + 1 && P(0).z.graveyard.length === 2, `${where(x)} ${l0 - P(0).z.library.length} ${hand(0) - h}`);
      draw(0, 1);
      ok('…and only that one', P(0).z.library.length === l0 - 3 && hand(0) === h + 2, `${l0 - P(0).z.library.length} ${hand(0) - h}`); }
    start(); P(0).z.library.length = 1; x = give(troll, 0, 'graveyard'); P(0).dredge = x.uid; draw(0, 1);
    ok('…not with fewer cards in the library than the number', where(x) === 'graveyard' && hand(0) === 1, `${where(x)} ${hand(0)}`);

    // ---------- Cases ----------
    start(); lib(0); x = await cast(kase, 0); put(relic, 0); h = hand(0); toasts = [];
    await use(x, /Draw two/);
    ok('A Case\'s "Solved" ability can\'t be used while it is unsolved', hand(0) === h && where(x) === 'battlefield', toasts.join('|'));
    endTurn(); await settle(); await wait(60);
    ok('…two artifacts are not three: still unsolved after the end step', !x.solved, x.solved);
    start(); lib(0); x = await cast(kase, 0); put(relic, 0); put(relic, 0); h = hand(0);
    endTurn(); await settle(); await wait(60);
    ok('…with three artifacts it is solved at the beginning of your end step', x.solved === true, x.solved);
    G.active = 0; G.phase = 'main1'; h = hand(0); await use(x, /Draw two/);
    ok('…and then the ability can be used', hand(0) === h + 2 && where(x) === 'graveyard', `${hand(0) - h} ${where(x)}`);
    start(); x = put(kase2, 0); b = put(bear, 0);
    ok('A solved Case\'s static ability is off while unsolved', pt(b, 0).join('/') === '2/2', pt(b, 0).join('/'));
    x.solved = true; checkState();
    ok('…and on once solved', pt(b, 0).join('/') === '3/3', pt(b, 0).join('/'));
    start(); x = put(kase2, 0); b = put(bear, 0); y = put(bear, 0); const b3 = put(bear, 0);
    await attack(b); await attack(y); await attack(b3); await declare();
    ok('"Three or more creatures attacked this turn"', condCheck('three or more creatures attacked this turn', 0, null, null) === true && condCheck('four or more creatures attacked this turn', 0, null, null) === false);
    start(); lib(0); x = put(kase3, 0); h = hand(0); want = [{ p: 1 }]; await cast(bolt, 0);
    ok('A "Solved" trigger does nothing while unsolved', hand(0) === h, hand(0) - h);
    x.solved = true; h = hand(0); want = [{ p: 1 }]; await cast(bolt, 0);
    ok('…and works once solved', hand(0) === h + 1, hand(0) - h);
    ok('"You\'ve cast four or more instant and sorcery spells this turn" counts them', condCheck("you've cast two or more instant and sorcery spells this turn", 0, null, null) === true && condCheck("you've cast four or more instant and sorcery spells this turn", 0, null, null) === false);
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
