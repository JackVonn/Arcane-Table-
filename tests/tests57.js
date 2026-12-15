// What happened this turn, as a condition or an amount: "if you attacked this turn" (raid), "if you gained life this
// turn", "if a permanent left the battlefield under your control this turn" (revolt), "for each basic land type among
// lands you control" (domain), "creatures in your party", "for each creature that died this turn", and so on.
//   bash run.sh tests57.js
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const mk = (name, type, mana, text, pt, cmc) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: cmc || 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '' });
    const land = mk('Wastes', 'Basic Land', '', '{T}: Add {C}.');
    const plains = mk('Plains', 'Basic Land — Plains', '', '({T}: Add {W}.)'), island = mk('Island', 'Basic Land — Island', '', '({T}: Add {U}.)');
    const dual = mk('Test Badlands', 'Land — Swamp Mountain', '', '({T}: Add {B} or {R}.)');
    const bear = mk('Grizzly Bears', 'Creature — Bear', '{1}{G}', '', '2/2', 2);
    const hawk = mk('Test Hawk', 'Creature — Bird', '{1}{W}', 'Flying', '1/1', 2);
    const bolt = mk('Test Bolt', 'Instant', '{R}', 'Test Bolt deals 3 damage to any target.', '', 1);
    const raider = mk('Test Raider', 'Creature — Human Pirate', '{1}{R}', 'Raid — When this creature enters, if you attacked this turn, draw a card.', '2/1', 2);
    const sunmare = mk('Test Sunmare', 'Enchantment', '{2}{W}', 'At the beginning of each end step, if you gained life this turn, create a 2/2 white Horse creature token.', '', 3);
    const revolter = mk('Test Revolter', 'Creature — Human Rogue', '{1}{B}', 'Revolt — When this creature enters, if a permanent left the battlefield under your control this turn, put a +1/+1 counter on this creature.', '2/2', 2);
    const tribal = mk('Test Flames', 'Sorcery', '{1}{R}', 'Domain — Test Flames deals X damage to any target, where X is the number of basic land types among lands you control.', '', 2);
    const counsel = mk('Test Counsel', 'Instant', '{1}{U}', 'Domain — You gain 1 life for each basic land type among lands you control.', '', 2);
    const cleric = mk('Test Cleric', 'Creature — Human Cleric', '{W}', '', '1/1', 1), wiz = mk('Test Wizard', 'Creature — Human Wizard', '{U}', '', '1/1', 1), rw = mk('Test Rogue Wizard', 'Creature — Human Rogue Wizard', '{B}', '', '1/1', 1), warrior = mk('Test Warrior', 'Creature — Orc Warrior', '{R}', '', '2/1', 1);
    const partyGain = mk('Test Party', 'Sorcery', '{W}', 'You gain 1 life for each creature in your party.', '', 1);
    const mourn = mk('Test Mourning', 'Sorcery', '{B}', 'Draw a card for each creature that died this turn.', '', 1);
    const cmdr = mk('Test Commander', 'Legendary Creature — Human Knight', '{2}{W}', '', '3/3', 3);
    const all = [land, plains, island, dual, bear, hawk, bolt, raider, sunmare, revolter, tribal, counsel, cleric, wiz, rw, warrior, partyGain, mourn, cmdr];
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
    const put = (c, p = 0, o = {}) => { const y = inst(c, p); y.sick = false; Object.assign(y, o); P(p).z.battlefield.push(y); log('test: ' + c.name + ' is put down'); render(); return y; };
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
    const attack = async (y, def = 1) => { G.phase = 'attack'; await toggleAttack(y, findInst(y.uid).p, def); };
    const cond = (t, p = 0, src = null) => condCheck(t, p, src, null);
    const count = (t, p = 0, src = null) => countPhrase(t, p, src);
    let x, y, b, h;

    for (const c of [raider, sunmare, revolter, tribal, counsel, partyGain, mourn]) ok(`${c.name}: nothing is left to the players`, !unread(c), unread(c));

    // ---------- raid ----------
    start(); lib(0); h = hand(0); x = await cast(raider, 0);
    ok('Raid: without an attack this turn, nothing happens', hand(0) === h && cond('you attacked this turn') === false, `${hand(0) - h} ${cond('you attacked this turn')}`);
    start(); lib(0); b = put(bear, 0); await attack(b); nextPhase(); await settle(); G.phase = 'main2'; h = hand(0); x = await cast(raider, 0);
    ok('…after attacking, the card is drawn', hand(0) === h + 1 && cond('you attacked this turn') === true, `${hand(0) - h}`);
    ok('…the other player did not attack', cond('you attacked this turn', 1) === false);

    // ---------- life gained ----------
    start(); put(sunmare, 0);
    ok('"if you gained life this turn" is false at first', cond('you gained life this turn') === false);
    P(0).life += 3; checkState(); await settle();
    ok('…true after gaining life', cond('you gained life this turn') === true && cond('you gained 3 or more life this turn') === true && cond('you gained 4 or more life this turn') === false, [cond('you gained life this turn'), cond('you gained 3 or more life this turn'), cond('you gained 4 or more life this turn')].join());
    ok('…not for the other player', cond('you gained life this turn', 1) === false);
    endTurn(); await settle(); await wait(60);
    ok('…at the end step the Horse is made', P(0).z.battlefield.some(t => t.token && /Horse/.test(t.card.name)), P(0).z.battlefield.map(t => t.card.name).join());

    // ---------- revolt ----------
    start(); x = await cast(revolter, 0);
    ok('Revolt: nothing left the battlefield, no counter', !(x.counters['+1/+1'] > 0) && cond('a permanent left the battlefield under your control this turn') === false);
    start(); b = put(bear, 0); moveInst(b.uid, 0, 'graveyard'); await settle(); x = await cast(revolter, 0);
    ok('…after a permanent of yours left, it gets the counter', x.counters['+1/+1'] === 1, JSON.stringify(x.counters));

    // ---------- other things about this turn ----------
    start(); lib(0);
    ok('"you\'ve drawn two or more cards this turn": not yet', cond("you've drawn two or more cards this turn") === false);
    draw(0, 2);
    ok('…after drawing two', cond("you've drawn two or more cards this turn") === true && count("cards you've drawn this turn") === 2, count("cards you've drawn this turn"));
    start(); want = [{ p: 1 }];
    ok('"you\'ve cast a noncreature spell this turn": not yet', cond("you've cast a noncreature spell this turn") === false);
    await cast(bear, 0);
    ok('…a creature spell does not count', cond("you've cast a noncreature spell this turn") === false && cond("you've cast a creature spell this turn") === true);
    want = [{ p: 1 }]; await cast(bolt, 0);
    ok('…an instant does', cond("you've cast a noncreature spell this turn") === true && cond("you've cast an instant or sorcery spell this turn") === true);
    start(); G.monarch = 1;
    ok('"you\'re the monarch"', cond("you're the monarch", 1) === true && cond("you're the monarch", 0) === false);
    start(); put(plains, 1); put(island, 1); put(plains, 0);
    ok('"an opponent controls more lands than you"', cond('an opponent controls more lands than you', 0) === true && cond('an opponent controls more lands than you', 1) === false);
    start(); ok('"you control your commander": no', cond('you control your commander') === false); put(cmdr, 0, { cmdr: true });
    ok('…yes once it is on the battlefield', cond('you control your commander') === true);
    start(); give(bear, 1, 'graveyard'); give(bear, 1, 'graveyard'); give(bolt, 1, 'graveyard');
    ok('"an opponent has three or more cards in their graveyard"', cond('an opponent has three or more cards in their graveyard', 0) === true && cond('an opponent has four or more cards in their graveyard', 0) === false);
    start(); put(bear, 0); put(bear, 0); put(hawk, 0);
    ok('"creatures you control have total power 5 or greater"', cond('creatures you control have total power 5 or greater') === true && cond('creatures you control have total power 6 or greater') === false);

    // ---------- domain and friends ----------
    start(); put(plains, 0); put(plains, 0); put(island, 0); put(land, 0);
    ok('Domain: Plains, Plains, Island and a land with no type make two', count('basic land types among lands you control') === 2, count('basic land types among lands you control'));
    put(dual, 0);
    ok('…a Swamp Mountain adds two more', count('basic land types among lands you control') === 4, count('basic land types among lands you control'));
    ok('"differently named lands you control"', count('differently named lands you control') === 4, count('differently named lands you control'));
    want = [{ p: 1 }]; await cast(tribal, 0);
    ok('…a spell deals that much damage', P(1).life === 36, P(1).life);
    await cast(counsel, 0); checkState();
    ok('…and another gains that much life', P(0).life === 44, P(0).life);
    start(); put(bear, 0); put(hawk, 0); put(land, 0);
    ok('"colors among permanents you control"', count('colors among permanents you control') === 2, count('colors among permanents you control'));
    start(); give(bear, 0, 'graveyard'); give(bolt, 0, 'graveyard'); give(land, 0, 'graveyard'); give(bolt, 1, 'graveyard'); give(tribal, 1, 'graveyard');
    ok('"card types among cards in your graveyard"', count('card types among cards in your graveyard') === 3 && count('card types among cards in all graveyards') === 4, count('card types among cards in your graveyard') + ' ' + count('card types among cards in all graveyards'));

    // ---------- party ----------
    start(); put(cleric, 0); put(wiz, 0); put(rw, 0); put(bear, 0);
    ok('Party: a Cleric, a Wizard and a Rogue Wizard make three', count('creatures in your party') === 3, count('creatures in your party'));
    ok('…it is not a full party', cond('you have a full party') === false);
    put(warrior, 0);
    ok('…with a Warrior it is', count('creatures in your party') === 4 && cond('you have a full party') === true, count('creatures in your party'));
    await cast(partyGain, 0); checkState();
    ok('…a spell gains life for each', P(0).life === 44, P(0).life);

    // ---------- deaths ----------
    start(); lib(0); b = put(bear, 0); y = put(bear, 1); x = put(plains, 0);
    ok('"creatures that died this turn": none yet', count('creatures that died this turn') === 0);
    moveInst(b.uid, 0, 'graveyard'); moveInst(y.uid, 1, 'graveyard'); moveInst(x.uid, 0, 'graveyard'); await settle();
    ok('…two creatures died (the land does not count)', count('creatures that died this turn') === 2, count('creatures that died this turn'));
    h = hand(0); await cast(mourn, 0);
    ok('…a spell draws that many', hand(0) === h + 2, hand(0) - h);
    P(0).exp = 3; ok('"experience counters you have"', count('experience counters you have') === 3);
    P(0).tax = { 'Test Commander': 2 }; ok('"times you\'ve cast your commander from the command zone this game"', count("times you've cast your commander from the command zone this game") === 2);
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
