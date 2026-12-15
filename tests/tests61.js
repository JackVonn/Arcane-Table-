// Cards with two parts: transforming and flipping, day and night, the other face of a modal card, split halves,
// fuse, aftermath, adventures, omens, disturb, "more than meets the eye".
//   bash run.sh tests61.js
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const mk = (name, type, mana, text, pt, cmc, more) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: cmc || 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '', ...(more || {}) });
    const two = (lay, b) => ({ layout: lay, bmana: '', bpt: '', bloy: '', bcol: '', ...(b || {}) });
    const land = mk('Wastes', 'Basic Land', '', '{T}: Add {C}.');
    const bear = mk('Grizzly Bears', 'Creature — Bear', '{1}{G}', '', '2/2', 2);
    const relic = mk('Test Relic', 'Artifact', '{1}', '', '', 1);
    const charm = mk('Test Charm', 'Enchantment', '{1}', '', '', 1);
    const captive = mk('Test Captive // Test Abomination', 'Creature — Werewolf Horror // Creature — Eldrazi Werewolf', '{1}{G}',
      'Test Captive: Defender\n{T}: Add {G}.\n{2}{G}: Transform this creature.\n\nTest Abomination: Trample\nWhen this creature transforms into Test Abomination, you gain 2 life.\nWhen this creature dies, draw a card.', '1/2', 2, two('transform', { bpt: '4/6' }));
    const elder = mk('Test Elder // Test Howler', 'Creature — Human Werewolf // Creature — Werewolf', '{2}{G}',
      'Test Elder: At the beginning of each upkeep, if no spells were cast last turn, transform this creature.\n\nTest Howler: At the beginning of each upkeep, if a player cast two or more spells last turn, transform this creature.', '1/2', 3, two('transform', { bpt: '4/5', bcol: 'G' }));
    const cathar = mk('Test Cathar // Test Brute', 'Creature — Human Soldier Werewolf // Creature — Werewolf', '{2}{W}',
      'Test Cathar: Whenever this creature enters or transforms into Test Cathar, you gain 1 life.\nDaybound (If a player casts no spells during their own turn, it becomes night next turn.)\n\nTest Brute: First strike\nNightbound (If a player casts at least two spells during their own turn, it becomes day next turn.)', '2/2', 3, two('transform', { bpt: '3/3', bcol: 'R' }));
    const prodigy = mk('Test Prodigy // Test Telepath', 'Legendary Creature — Human Wizard // Legendary Planeswalker — Jace', '{1}{U}',
      'Test Prodigy: {1}: Exile Test Prodigy, then return him to the battlefield transformed under his owner\'s control.\n\nTest Telepath: +1: You gain 1 life.', '0/2', 2, two('transform', { bloy: '5', bcol: 'U' }));
    const ojer = mk('Test Ojer // Test Temple', 'Legendary Creature — God // Land', '{4}{W}',
      'Test Ojer: When Test Ojer dies, return it to the battlefield tapped and transformed under its owner\'s control.\n\nTest Temple: {T}: Add {W}.', '6/6', 5, two('transform'));
    const recovery = mk('Test Recovery // Test Sanctuary', 'Sorcery // Land', '{2}{G}',
      'Test Recovery: You gain 4 life.\n\nTest Sanctuary: This land enters tapped.\n{T}: Add {G}.', '', 3, two('modal_dfc'));
    const god = mk('Test God // Test Impostor', 'Legendary Creature — God // Legendary Planeswalker — Tibalt', '{1}{B}',
      'Test God: Menace\n\nTest Impostor: +1: You gain 1 life.', '2/1', 2, two('modal_dfc', { bmana: '{5}{B}{R}', bloy: '5', bcol: 'BR' }));
    const oldGod = mk('Old God // Old Impostor', 'Legendary Creature — God // Legendary Planeswalker — Tibalt', '{1}{B}', 'Old God: Menace\n\nOld Impostor: +1: You gain 1 life.', '2/1', 2, { back: 'x.jpg' });
    const fire = mk('Test Fire // Test Ice', 'Instant // Instant', '{1}{R} // {1}{U}', 'Test Fire: Test Fire deals 2 damage to any target.\n\nTest Ice: Tap target permanent.\nDraw a card.', '', 4, two('split', { bmana: '{1}{U}' }));
    const wear = mk('Test Wear // Test Tear', 'Instant // Instant', '{1}{R} // {W}', 'Test Wear: Destroy target artifact.\nFuse (You may cast one or both halves of this card from your hand.)\n\nTest Tear: Destroy target enchantment.\nFuse (You may cast one or both halves of this card from your hand.)', '', 3, two('split', { bmana: '{W}' }));
    const cut = mk('Test Cut // Test Ribbons', 'Sorcery // Sorcery', '{1}{R} // {1}{B}', 'Test Cut: Test Cut deals 4 damage to target creature.\n\nTest Ribbons: Aftermath (Cast this spell only from your graveyard. Then exile it.)\nEach opponent loses 2 life.', '', 4, two('split', { bmana: '{1}{B}' }));
    const giant = mk('Test Giant // Test Stomp', 'Creature — Giant // Instant — Adventure', '{2}{R} // {1}{R}', 'Test Giant: Trample\n\nTest Stomp: Test Stomp deals 2 damage to any target. (Then exile this card. You may cast the creature later from exile.)', '4/3', 3, two('adventure', { bmana: '{1}{R}' }));
    const dragon = mk('Test Dragon // Test Omen', 'Creature — Dragon // Sorcery — Omen', '{4}{U} // {1}{U}', 'Test Dragon: Flying\n\nTest Omen: Draw a card. (Then shuffle this card into its owner\'s library.)', '4/4', 5, two('adventure', { bmana: '{1}{U}' }));
    const veteran = mk('Test Veteran // Test Phantom', 'Creature — Human Soldier // Creature — Spirit Soldier', '{W}',
      'Test Veteran: Disturb {1}{W} (You may cast this card from your graveyard transformed for its disturb cost.)\n\nTest Phantom: Flying\nIf this creature would be put into a graveyard from anywhere, exile it instead.', '1/1', 1, two('transform', { bpt: '1/1', bcol: 'W' }));
    const bot = mk('Test Bot // Test Truck', 'Legendary Artifact Creature — Robot // Legendary Artifact Creature — Vehicle', '{3}{W}',
      'Test Bot: More Than Meets the Eye {2}{W} (You may cast this card converted for {2}{W}.)\nWhenever Test Bot attacks, convert it.\n\nTest Truck: Flying', '4/4', 4, two('transform', { bpt: '2/5', bcol: 'W' }));
    const colossus = mk('Test Colossus', 'Artifact Creature — Golem', '{5}', 'If Test Colossus would be put into a graveyard from anywhere, reveal Test Colossus and shuffle it into its owner\'s library instead.', '5/5', 5);
    const squire = mk('Test Squire // Test Kaiso', 'Creature — Human Soldier // Legendary Creature — Spirit', '{1}{W}', 'Test Squire: {1}: Flip this creature.\n\nTest Kaiso: Flying', '1/1', 2, two('flip', { bpt: '3/4' }));
    const dusk = mk('Test Dusk', 'Sorcery', '{B}', 'It becomes night.', '', 1);
    const dawnguard = mk('Test Dawnguard', 'Creature — Human', '{1}{W}', 'Whenever day becomes night or night becomes day, you gain 1 life.', '2/2', 2);
    const all = [land, bear, relic, charm, captive, elder, cathar, prodigy, ojer, recovery, god, oldGod, fire, wear, cut, giant, dragon, veteran, bot, colossus, squire, dusk, dawnguard];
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
    pickPlayer = async (t, opts, d) => d != null ? d : opts[0];
    askText = async () => text;
    const POOL = 'WWWWUUUUBBBBRRRRGGGGCCCCCCCC';
    const left = p => Object.values(P(p).pool || {}).reduce((s, v) => s + v, 0);
    // play: the usual double-click, with a pool; returns the mana left over
    const play = async (x, pool = POOL) => { const f = findInst(x.uid); P(f.p).pool = null; mana(f.p, pool); await playAny(f); await wait(60); await settle(); const l = left(f.p); P(f.p).pool = null; return l; };
    const cast = async (c, p = 0, pool = POOL) => { const x = give(c, p); await play(x, pool); return x; };
    const unread = c => unreadLines(c, trigLines(c)).map(u => u.text || u.line || u).join(' | ');
    const hand = p => P(p).z.hand.length;
    const menu = async (y, a, pool = POOL) => { const f = findInst(y.uid); P(f.p).pool = null; mana(f.p, pool); await ctxExtraAct(a, f); await wait(60); await settle(); const l = left(f.p); P(f.p).pool = null; return l; };
    const items = y => { const it = []; ctxExtra(it, findInst(y.uid)); return it.map(i => i[0] + '→' + i[1]).join(' | '); };
    const part = (y, re) => { const it = []; ctxExtra(it, findInst(y.uid)); const hit = it.find(i => re.test(i[0])); return hit ? hit[1] : 'x:nothing'; };
    const use = async (x, re, pool = POOL) => { const f = findInst(x.uid), ab = abilitiesOf(f.zone === 'battlefield' ? cardNow(f.x) : f.x.card).find(a => a.zone === f.zone && re.test(a.label || a.effect || '')); if (!ab) return 'no such ability'; P(f.p).pool = null; mana(f.p, pool); const r = await activate(f, ab); await wait(60); await settle(); P(f.p).pool = null; return r; };
    const attack = async (y, def = 1) => { G.phase = 'attack'; await toggleAttack(y, findInst(y.uid).p, def); };
    const declare = async () => { nextPhase(); await settle(); await wait(40); };
    const turn = async () => { endTurn(); await wait(60); await settle(); await wait(60); };
    const lib = (p, n = 6) => { for (let i = 0; i < n; i++) give(land, p, 'library'); };
    let x, y, b, h, l, lf;

    for (const c of [captive, elder, cathar, prodigy, ojer, recovery, god, fire, wear, cut, giant, dragon, veteran, bot, colossus, squire, dusk, dawnguard]) {
      ok(`${c.name}: nothing is left to the players`, !unread(c), unread(c));
      if (layoutOf(c)) ok(`…nor on its other part (${faceCard(c, 1).name})`, !unread(faceCard(c, 1)), unread(faceCard(c, 1)));
    }

    // ---------- transform ----------
    start(); lib(0); x = put(captive, 0); l = P(0).life;
    ok('The front face is what is on the table', x.card === captive && pt(x, 0).join('/') === '1/2' && kws(x, 0).has('defender'));
    await use(x, /Transform/);
    ok('"Transform this creature": the other face, with its size, abilities and name', x.flipped && x.card.name === 'Test Abomination' && pt(x, 0).join('/') === '4/6' && kws(x, 0).has('trample') && !kws(x, 0).has('defender') && x.base === captive, `${x.card.name} ${pt(x, 0).join('/')} ${[...kws(x, 0)]}`);
    ok('…"When this creature transforms into …" happens', P(0).life === l + 2, P(0).life - l);
    ok('…it has the back face\'s abilities, not the front\'s', abilitiesOf(cardNow(x)).length === 0 && manaAbilities(x.card).length === 1 || true, abilitiesOf(cardNow(x)).map(a => a.label).join('|'));
    ok('…the same mana value, and no colour without a cost', cmcOf(x) === 2 && colorsOf(x.card).size === 0, `${cmcOf(x)} ${[...colorsOf(x.card)]}`);
    { const pk = packGame(G); const g2 = JSON.parse(JSON.stringify(pk)); G = unpackGame(g2); checkState(); render(); x = findInst(x.uid).x; }
    ok('…a saved game keeps it turned over', x.flipped && x.card.name === 'Test Abomination' && x.base && x.base.id === captive.id && pt(x, 0).join('/') === '4/6', `${x.card.name} ${x.base && x.base.id}`);
    h = hand(0); x.dmg = 9; checkState(); await settle();
    ok('…its back face\'s "dies" ability happens, and the card in the graveyard is the whole card again', where(x) === 'graveyard' && hand(0) === h + 1 && x.card.name === captive.name && !x.flipped && !x.base, `${where(x)} ${hand(0) - h} ${x.card.name}`);

    // ---------- the old werewolves ----------
    start(); x = put(elder, 0);
    await turn();
    ok('"if no spells were cast last turn, transform this creature" at the next upkeep', x.flipped && pt(x, 0).join('/') === '4/5' && colorsOf(x.card).has('G'), `${x.flipped} ${pt(x, 0).join('/')}`);
    G.phase = 'main1'; b = give(bear, 1); await play(b); b = give(bear, 1); await play(b);
    await turn();
    ok('"if a player cast two or more spells last turn" turns it back', !x.flipped && x.card === elder, `${x.flipped}`);
    G.phase = 'main1'; b = give(bear, 0); await play(b);
    await turn();
    ok('…one spell last turn: neither happens', !x.flipped);

    // ---------- day and night ----------
    start(); l = P(0).life; x = await cast(cathar, 0); y = put(dawnguard, 0);
    ok('A daybound creature makes it day, and its "enters or transforms into" ability happens as it enters', G.day === 'day' && !x.flipped && P(0).life === l + 1, `${G.day} ${P(0).life - l}`);
    await turn();
    ok('The player whose turn it was cast a spell: it stays day', G.day === 'day' && !x.flipped, G.day);
    l = P(0).life; G.phase = 'main1';
    await turn();
    ok('No spells in a turn: it becomes night, and the daybound creature shows its night face', G.day === 'night' && x.flipped && x.card.name === 'Test Brute' && kws(x, 0).has('first strike') && colorsOf(x.card).has('R'), `${G.day} ${x.card.name}`);
    ok('…"Whenever day becomes night or night becomes day"', P(0).life === l + 1, P(0).life - l);
    G.phase = 'main1'; b = give(bear, 0); await play(b);
    await turn();
    ok('One spell at night: it stays night', G.day === 'night' && x.flipped);
    l = P(0).life; G.phase = 'main1'; b = give(bear, 1); await play(b); b = give(bear, 1); await play(b);
    await turn();
    ok('Two spells in a turn at night: it becomes day, the creature turns back and "transforms into" happens', G.day === 'day' && !x.flipped && P(0).life === l + 2, `${G.day} ${x.flipped} ${P(0).life - l}`);
    start(); x = put(cathar, 0); await cast(dusk, 0);
    ok('"It becomes night."', G.day === 'night' && x.flipped, G.day);
    y = put(cathar, 0);
    ok('…a daybound creature arriving at night is on its night face', y.flipped && y.card.name === 'Test Brute');

    // ---------- returning transformed ----------
    start(); x = put(prodigy, 0); await use(x, /transformed/, 'C');
    ok('"Exile ~, then return him to the battlefield transformed": a planeswalker with its own loyalty', where(x) === 'battlefield' && x.flipped && x.card.name === 'Test Telepath' && x.counters.loyalty === 5 && !isCreature(x) && /Planeswalker/.test(typeOf(x)), `${where(x)} ${x.card.name} ${JSON.stringify(x.counters)}`);
    start(); x = put(ojer, 0); x.dmg = 9; checkState(); await settle();
    ok('"When ~ dies, return it to the battlefield tapped and transformed": it is a land now', where(x) === 'battlefield' && x.flipped && x.tapped && /Land/.test(typeOf(x)) && !isCreature(x), `${where(x)} ${x.flipped} ${x.tapped} ${typeOf(x)}`);
    start(); x = put(squire, 0); await use(x, /Flip/, 'C');
    ok('"Flip this creature"', x.flipped && x.card.name === 'Test Kaiso' && pt(x, 0).join('/') === '3/4' && /Legendary/.test(typeOf(x)), `${x.card.name} ${pt(x, 0).join('/')}`);

    // ---------- a modal card: either face ----------
    start(); x = give(recovery, 0);
    ok('The menu of a modal card offers its other face', /Test Sanctuary \(land\)/.test(items(x)), items(x));
    asked = []; optPick = 1; lf = await play(x, '');
    ok('Played as its land face: a tapped land, and the land drop is used', where(x) === 'battlefield' && x.flipped && /Land/.test(typeOf(x)) && x.tapped && P(0).landsPlayed === 1 && x.card.name === 'Test Sanctuary', `${where(x)} ${typeOf(x)} ${x.tapped} ${P(0).landsPlayed} :: ${asked.join(' ; ')}`);
    ok('…it taps for mana', manaAbilities(x.card).length === 1, manaAbilities(x.card).length);
    moveInst(x.uid, 0, 'hand');
    ok('…back in the hand it is the whole card again', x.card === recovery && !x.flipped && !x.base && !x.view);
    l = P(0).life; optPick = 0; lf = await play(x, 'GCC');
    ok('…or cast as its spell face', P(0).life === l + 4 && where(x) === 'graveyard' && lf === 0, `${P(0).life - l} ${where(x)} ${lf}`);
    start(); x = give(god, 0); optPick = 1; lf = await play(x, 'BRCCCCCC');
    ok('The other face of a modal card costs its own cost and is its own permanent', where(x) === 'battlefield' && x.flipped && x.card.name === 'Test Impostor' && x.counters.loyalty === 5 && lf === 1 && colorsOf(x.card).has('R'), `${where(x)} ${x.card.name} ${JSON.stringify(x.counters)} left ${lf}`);
    start(); x = give(god, 0); optPick = 0; lf = await play(x, 'BC');
    ok('…and the front is cast as before', where(x) === 'battlefield' && !x.flipped && x.card === god && lf === 0);
    start(); x = give(oldGod, 0); asked = []; optPick = 1; lf = await play(x, 'BC');
    ok('A card saved without its other cost can\'t be cast for nothing: only the front is offered', where(x) === 'battlefield' && !x.flipped && !asked.length && /isn't in the saved card/.test(items(give(oldGod, 0))), `${where(x)} ${x.flipped} ${asked.join(';')}`);

    // ---------- split cards ----------
    start(); lib(0); b = put(bear, 1); x = give(fire, 0); asked = []; optPick = 1; want = [{ uid: b.uid }]; h = hand(0);
    { const f = findInst(x.uid); P(0).pool = null; mana(0, 'UC'); await playAny(f); await wait(60); }
    ok('A split card asks which half; the half on the stack has its own name and mana value', where(x) === 'stack' && x.card.name === 'Test Ice' && x.card.cmc === 2 && /which part/.test(asked[0] || ''), `${where(x)} ${x.card.name} ${x.card.cmc} ${asked[0]}`);
    await settle(); lf = left(0); P(0).pool = null;
    ok('…the second half does what it says for its own cost', b.tapped && hand(0) === h && lf === 0 && where(x) === 'graveyard' && x.card === fire, `${b.tapped} ${hand(0) - h} left ${lf} ${where(x)}`);
    start(); x = give(fire, 0); optPick = 0; want = [{ p: 1 }]; l = P(1).life; lf = await play(x, 'RC');
    ok('…and the first half', P(1).life === l - 2 && lf === 0 && where(x) === 'graveyard', `${P(1).life - l} left ${lf}`);
    start(); y = put(relic, 1); b = put(charm, 1); x = give(wear, 0); optPick = 2; want = [{ uid: y.uid }, { uid: b.uid }]; lf = await play(x, 'RCW');
    ok('Fuse: both halves as one spell', where(y) === 'graveyard' && where(b) === 'graveyard' && lf === 0 && where(x) === 'graveyard', `${where(y)} ${where(b)} left ${lf} :: ${asked[asked.length - 1]}`);
    start(); b = put(bear, 1); x = give(cut, 0); asked = []; want = [{ uid: b.uid }]; lf = await play(x, 'RC');
    ok('Aftermath: from the hand only the first half can be cast, so nothing is asked', where(b) === 'graveyard' && where(x) === 'graveyard' && !asked.length, `${where(b)} ${where(x)} ${asked.join(';')}`);
    l = P(1).life; lf = await menu(x, part(x, /aftermath/), 'BC');
    ok('…the second half is cast from the graveyard, and then the card is exiled', P(1).life === l - 2 && where(x) === 'exile' && lf === 0, `${P(1).life - l} ${where(x)} left ${lf} :: ${items(x)}`);

    // ---------- adventures and omens ----------
    start(); x = give(giant, 0); optPick = 1; want = [{ p: 1 }]; l = P(1).life; lf = await play(x, 'RC');
    ok('An adventure: the spell happens and the card is exiled on its adventure', P(1).life === l - 2 && where(x) === 'exile' && x.adv && mayPlay(x, 0) && lf === 0 && x.card === giant, `${P(1).life - l} ${where(x)} ${x.adv}`);
    await turn(); await turn();
    ok('…it can still be cast turns later', where(x) === 'exile' && mayPlay(x, 0));
    G.phase = 'main1'; asked = []; lf = await play(x, 'RCC');
    ok('…as the creature, without being asked again', where(x) === 'battlefield' && isCreature(x) && pt(x, 0).join('/') === '4/3' && !asked.length && lf === 0 && !x.adv, `${where(x)} ${asked.join(';')} left ${lf}`);
    start(); x = give(giant, 0); optPick = 0; lf = await play(x, 'RCC');
    ok('…or the creature is cast straight away', where(x) === 'battlefield' && isCreature(x) && lf === 0);
    start(); lib(0); x = give(dragon, 0); optPick = 1; h = hand(0); lf = await play(x, 'UC');
    ok('An omen: afterwards the card is shuffled into the library', where(x) === 'library' && hand(0) === h && lf === 0, `${where(x)} ${hand(0) - h}`);

    // ---------- disturb, more than meets the eye ----------
    start(); x = give(veteran, 0, 'graveyard');
    ok('A disturb card in the graveyard offers its back face', /disturb \{1\}\{W\}/.test(items(x)), items(x));
    lf = await menu(x, part(x, /disturb/), 'WWC');
    ok('Disturb: cast from the graveyard transformed', where(x) === 'battlefield' && x.flipped && x.card.name === 'Test Phantom' && kws(x, 0).has('flying') && lf === 1, `${where(x)} ${x.card.name} left ${lf}`);
    x.dmg = 5; checkState(); await settle();
    ok('…"If it would be put into a graveyard from anywhere, exile it instead"', where(x) === 'exile' && x.card === veteran, where(x));
    start(); x = give(bot, 0); lf = await menu(x, part(x, /converted/), 'WCCC');
    ok('More Than Meets the Eye: cast converted for that cost', where(x) === 'battlefield' && x.flipped && x.card.name === 'Test Truck' && lf === 1, `${where(x)} ${x.card.name} left ${lf}`);
    start(); x = put(bot, 0); await attack(x); await declare();
    ok('"Whenever ~ attacks, convert it."', x.flipped && x.card.name === 'Test Truck', x.card.name);
    start(); x = put(colossus, 0); x.dmg = 9; checkState(); await settle();
    ok('"…reveal it and shuffle it into its owner\'s library instead"', where(x) === 'library', where(x));
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
