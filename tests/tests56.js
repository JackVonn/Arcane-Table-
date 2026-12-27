// What a card may be aimed at, when its words are joined by "or": "white or blue creature", "attacking or blocking
// creature", "artifact creature or black creature", "artifact, enchantment, or creature with power 4 or greater",
// "spell or permanent", "creature with no counters on it". Also Animate Dead and Dance of the Dead.
//   bash run.sh tests56.js
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const mk = (name, type, mana, text, pt, cmc) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: cmc || 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '' });
    const land = mk('Wastes', 'Basic Land', '', '{T}: Add {C}.');
    const bear = mk('Grizzly Bears', 'Creature — Bear', '{1}{G}', '', '2/2', 2);
    const hawk = mk('Test Hawk', 'Creature — Bird', '{1}{W}', 'Flying', '1/1', 2);
    const drake = mk('Test Drake', 'Creature — Drake', '{2}{U}', 'Flying', '2/2', 3);
    const zombie = mk('Test Zombie', 'Creature — Zombie', '{1}{B}', '', '2/2', 2);
    const golem = mk('Test Golem', 'Artifact Creature — Golem', '{3}', '', '3/3', 3);
    const big = mk('Test Big', 'Creature — Beast', '{3}{G}', '', '4/4', 4);
    const relic = mk('Test Relic', 'Artifact', '{1}', '', '', 1);
    const charm = mk('Test Charm', 'Enchantment', '{1}', '', '', 1);
    const walker = mk('Test Walker', 'Legendary Planeswalker — Test', '{3}', '', '', 3);
    const volley = mk('Test Volley', 'Instant', '{R}', 'Test Volley deals 4 damage to target white or blue creature.', '', 1);
    const verdict = mk('Test Verdict', 'Instant', '{3}{W}', 'Destroy target attacking or blocking creature.', '', 4);
    const purge = mk('Test Purge', 'Instant', '{1}{W}', 'Destroy target artifact creature or black creature.', '', 2);
    const exorcise = mk('Test Exorcise', 'Sorcery', '{1}{W}', 'Exile target artifact, enchantment, or creature with power 4 or greater.', '', 2);
    const heartless = mk('Test Heartless', 'Instant', '{1}{B}', 'Destroy target creature with no counters on it.', '', 2);
    const burn = mk('Test Burn', 'Instant', '{1}{R}', 'Test Burn deals 5 damage to target black or green creature or planeswalker.', '', 2);
    const unsub = mk('Test Unsubstantiate', 'Instant', '{1}{U}', 'Return target spell or creature to its owner\'s hand.', '', 2);
    const press = mk('Test Press', 'Instant', '{2}{U}', 'Return target spell or nonland permanent an opponent controls to its owner\'s hand.', '', 3);
    const blast = mk('Test Blast', 'Instant', '{R}', 'Counter target blue spell.', '', 1);
    const snip = mk('Test Snip', 'Instant', '{U}', 'Counter target spell with mana value 2 or less.', '', 1);
    const icy = mk('Test Icy', 'Instant', '{1}{U}', 'Counter target creature or legendary spell.', '', 2);
    const bolt = mk('Test Bolt', 'Instant', '{R}', 'Test Bolt deals 3 damage to any target.', '', 1);
    const think = mk('Test Think', 'Instant', '{1}{U}', 'Draw a card.', '', 2);
    const bigDraw = mk('Test Big Draw', 'Sorcery', '{3}{U}', 'Draw two cards.', '', 4);
    const saga = mk('Test Legend', 'Legendary Sorcery', '{1}{G}', 'You gain 3 life.', '', 2);
    const aegis = mk('Test Aegis', 'Enchantment', '{2}{W}', 'Artifacts and creatures you control have hexproof.', '', 3);
    const banner = mk('Test Banner', 'Enchantment', '{2}{W}', 'White and blue creatures you control get +1/+1.', '', 3);
    const bare = mk('Test Bare', 'Enchantment', '{1}{G}', 'Creatures you control with no counters on them get +1/+0.', '', 2);
    const animate = mk('Test Animate', 'Enchantment — Aura', '{1}{B}', 'Enchant creature card in a graveyard\nWhen Test Animate enters, if it\'s on the battlefield, it loses "enchant creature card in a graveyard" and gains "enchant creature put onto the battlefield with Test Animate." Return enchanted creature card to the battlefield under your control and attach Test Animate to it. When Test Animate leaves the battlefield, that creature\'s controller sacrifices it.\nEnchanted creature gets -1/-0.', '', 2);
    const dance = mk('Test Dance', 'Enchantment — Aura', '{1}{B}', 'Enchant creature card in a graveyard\nWhen Test Dance enters, if it\'s on the battlefield, it loses "enchant creature card in a graveyard" and gains "enchant creature put onto the battlefield with Test Dance." Put enchanted creature card onto the battlefield tapped under your control and attach Test Dance to it. When Test Dance leaves the battlefield, that creature\'s controller sacrifices it.\nEnchanted creature gets +1/+1 and doesn\'t untap during its controller\'s untap step.', '', 2);
    const necro = mk('Test Necromancy', 'Enchantment', '{2}{B}', 'When Test Necromancy enters, if it\'s on the battlefield, it becomes an Aura with "enchant creature put onto the battlefield with Test Necromancy." Put target creature card from a graveyard onto the battlefield under your control and attach Test Necromancy to it. When Test Necromancy leaves the battlefield, that creature\'s controller sacrifices it.', '', 3);
    Cards.add([land, bear, hawk, drake, zombie, golem, big, relic, charm, walker, volley, verdict, purge, exorcise, heartless, burn, unsub, press, blast, snip, icy, bolt, think, bigDraw, saga, aegis, banner, bare, animate, dance, necro]);
    showTab('play'); await wait(200);
    const P = i => G.players[i];
    const start = (n = 2) => {
      ACT = null;
      const seat = (name) => ({ name, bot: false, entries: [{ card: land, n: 60, cmdr: false }] });
      G = buildGame(['Ann', 'Bob', 'Cid'].slice(0, n).map(seat), 40, false);
      G.mull = {}; mullBusy = false; gateFor = 0; G.revealed = true; G.rules = true; G.active = 0; G.phase = 'main1';
      G.players.forEach(pl => { pl.z.hand.length = 0; });
      $('#autoUD').checked = true;
      render();
    };
    const put = (c, p = 0, o = {}) => { const y = inst(c, p); y.sick = false; Object.assign(y, o); P(p).z.battlefield.push(y); log('test: ' + c.name + ' is put down'); render(); return y; };
    const give = (c, p = 0, zone = 'hand') => { const y = inst(c, p); P(p).z[zone].push(y); log('test: card'); render(); return y; };
    const where = x => (findInst(x.uid) || {}).zone;
    const seatOf = x => (findInst(x.uid) || {}).p;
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
    const aims = (phrase, me = 0) => candidates(parseSpec(phrase), me, null).map(t => t.k === 'perm' ? findInst(t.uid).x.card.name.replace(/^Test /, '') + '@' + t.p : t.k).sort().join(',');
    const attack = async (y, def = 1) => { G.phase = 'attack'; await toggleAttack(y, findInst(y.uid).p, def); };
    let x, y, b, h, z, g, r, w;

    for (const c of [volley, verdict, purge, exorcise, heartless, burn, unsub, press, blast, snip, icy, aegis, banner, bare, animate, dance, necro]) ok(`${c.name}: nothing is left to the players`, !unread(c), unread(c));

    // ---------- colours joined by "or" ----------
    start(); b = put(bear, 1); h = put(hawk, 1); z = put(zombie, 1); g = put(golem, 1); y = put(drake, 0);
    ok('"white or blue creature": the white one and the blue one, nothing else', aims('white or blue creature') === 'Drake@0,Hawk@1', aims('white or blue creature'));
    ok('"green or white creature"', aims('green or white creature') === 'Grizzly Bears@1,Hawk@1', aims('green or white creature'));
    ok('"black or red permanent"', aims('black or red permanent') === 'Zombie@1', aims('black or red permanent'));
    ok('"blue or black creature with flying"', aims('blue or black creature with flying') === 'Drake@0', aims('blue or black creature with flying'));
    ok('"nonwhite creature" still means every one that is not white', aims('nonwhite creature') === 'Drake@0,Golem@1,Grizzly Bears@1,Zombie@1', aims('nonwhite creature'));
    want = [{ uid: h.uid }]; await cast(volley, 0);
    ok('…a spell that says so can be cast at the white creature, and it dies', where(h) === 'graveyard', where(h));
    start(); b = put(bear, 1); toasts = []; x = await cast(volley, 0);
    ok('…and with only a green creature around there is no legal target', where(x) === 'hand' && toasts.some(t => /no legal target/.test(t)), where(x) + ' ' + toasts.join('|'));
    start(); b = put(bear, 1); w = put(walker, 1, { counters: { loyalty: 4 } }); z = put(zombie, 1); h = put(hawk, 1);
    ok('"black or green creature or planeswalker": the colour is asked of both kinds', aims('black or green creature or planeswalker') === 'Grizzly Bears@1,Zombie@1', aims('black or green creature or planeswalker'));

    // ---------- attacking or blocking ----------
    start(); b = put(bear, 0); y = put(hawk, 0); await attack(b);
    ok('"attacking or blocking creature": the attacker, not the creature that stayed home', aims('attacking or blocking creature', 1) === 'Grizzly Bears@0', aims('attacking or blocking creature', 1));
    want = [{ uid: b.uid }]; await cast(verdict, 1);
    ok('…it is destroyed by a spell that says so', where(b) === 'graveyard', where(b));
    start(); b = put(bear, 0); y = put(hawk, 1, { tapped: true });
    ok('"attacking, blocking, or tapped creature": a tapped one counts', aims('attacking, blocking, or tapped creature') === 'Hawk@1', aims('attacking, blocking, or tapped creature'));
    ok('"nonartifact attacking creature": both words must hold', aims('nonartifact attacking creature') === '', aims('nonartifact attacking creature'));

    // ---------- each kind with its own words ----------
    start(); b = put(bear, 1); z = put(zombie, 1); g = put(golem, 1); r = put(relic, 1);
    ok('"artifact creature or black creature": the colourless artifact creature and the black creature', aims('artifact creature or black creature') === 'Golem@1,Zombie@1', aims('artifact creature or black creature'));
    want = [{ uid: g.uid }]; await cast(purge, 0);
    ok('…the artifact creature can be destroyed', where(g) === 'graveyard', where(g));
    start(); b = put(bear, 1); x = put(big, 1); g = put(golem, 1); r = put(relic, 1); y = put(charm, 1);
    ok('"artifact, enchantment, or creature with power 4 or greater": the power is asked of creatures only', aims('artifact, enchantment, or creature with power 4 or greater') === 'Big@1,Charm@1,Golem@1,Relic@1', aims('artifact, enchantment, or creature with power 4 or greater'));
    ok('"creature with power 4 or greater" alone is as before', aims('creature with power 4 or greater') === 'Big@1', aims('creature with power 4 or greater'));
    ok('"creature or planeswalker with mana value 3 or less" asks it of both', aims('creature or planeswalker with mana value 3 or less') === 'Golem@1,Grizzly Bears@1', aims('creature or planeswalker with mana value 3 or less'));
    want = [{ uid: r.uid }]; await cast(exorcise, 0);
    ok('…the plain artifact can be exiled', where(r) === 'exile', where(r));

    // ---------- no counters ----------
    start(); b = put(bear, 1); y = put(bear, 1, { counters: { '+1/+1': 1 } });
    ok('"creature with no counters on it": only the one without', candidates(parseSpec('creature with no counters on it'), 0, null).map(t => t.uid).join() === String(b.uid));
    ok('"creature with a +1/+1 counter on it": only the one with', candidates(parseSpec('creature with a +1/+1 counter on it'), 0, null).map(t => t.uid).join() === String(y.uid));
    want = [{ uid: b.uid }]; await cast(heartless, 0);
    ok('…it is destroyed', where(b) === 'graveyard' && where(y) === 'battlefield', where(b));
    start(); b = put(bear, 0); y = put(bear, 0, { counters: { '+1/+1': 1 } }); put(bare, 0);
    ok('"Creatures you control with no counters on them get +1/+0"', pt(b, 0).join('/') === '3/2' && pt(y, 0).join('/') === '3/3', pt(b, 0).join('/') + ' ' + pt(y, 0).join('/'));

    // ---------- a spell, or something on the battlefield ----------
    start(); b = put(bear, 1); r = put(relic, 1); want = [{ p: 0 }]; x = await hold(bolt, 1);
    ok('"spell or creature": the spell on the stack and the creature', candidates(parseSpec('spell or creature'), 0, null).map(t => t.k).sort().join() === 'perm,spell', candidates(parseSpec('spell or creature'), 0, null).map(t => t.k).join());
    want = [{ uid: x.uid }]; await cast(unsub, 0);
    ok('…the spell goes back to its owner\'s hand and never resolves', where(x) === 'hand' && seatOf(x) === 1 && P(0).life === 40, `${where(x)} ${seatOf(x)} ${P(0).life}`);
    want = [{ uid: b.uid }]; await cast(unsub, 0);
    ok('…and so can the creature', where(b) === 'hand', where(b));
    start(); b = put(bear, 1); r = put(relic, 1); y = put(land, 1); put(bear, 0);
    ok('"spell or nonland permanent an opponent controls": their nonland permanents', aims('spell or nonland permanent an opponent controls') === 'Grizzly Bears@1,Relic@1', aims('spell or nonland permanent an opponent controls'));
    want = [{ uid: r.uid }]; await cast(press, 0);
    ok('…one is returned', where(r) === 'hand', where(r));

    // ---------- which spells ----------
    start(); x = await hold(think, 1); want = [{ uid: x.uid }]; await cast(blast, 0);
    ok('"Counter target blue spell": a blue spell is countered', where(x) === 'graveyard' && P(1).z.hand.length === 0, where(x));
    start(); want = [{ p: 0 }]; x = await hold(bolt, 1); toasts = []; y = await hold(blast, 0);
    ok('…a red spell is not a legal target', where(y) === 'hand' && toasts.some(t => /no legal target/.test(t)), where(y)); await settle();
    start(); G.active = 1; x = await hold(bigDraw, 1); toasts = []; y = await hold(snip, 0);
    ok('"spell with mana value 2 or less": a spell that costs four is not a legal target', where(y) === 'hand' && toasts.some(t => /no legal target/.test(t)), where(y) + ' ' + where(x)); await settle();
    start(); x = await hold(think, 1); want = [{ uid: x.uid }]; await cast(snip, 0);
    ok('…a spell that costs two is countered', where(x) === 'graveyard', where(x));
    start(); G.active = 1; put(mk('Test Queen', 'Legendary Creature — Elf Noble', '{G}', '', '1/1', 1), 1); x = await hold(saga, 1); want = [{ uid: x.uid }]; await cast(icy, 0);      // a legendary sorcery needs a legendary creature
    ok('"creature or legendary spell": a legendary sorcery is countered', where(x) === 'graveyard' && P(1).life === 40, where(x) + ' ' + P(1).life);
    start(); x = await hold(think, 1); toasts = []; y = await hold(icy, 0);
    ok('…a plain instant is not a legal target', where(y) === 'hand' && toasts.some(t => /no legal target/.test(t)), where(y)); await settle();
    start(); G.active = 1; x = await hold(bear, 1); want = [{ uid: x.uid }]; await cast(icy, 0);
    ok('…a creature spell is countered', where(x) === 'graveyard', where(x));

    // ---------- groups ----------
    start(); b = put(bear, 0); r = put(relic, 0); y = put(charm, 0); put(aegis, 0); z = put(bear, 1);
    ok('"Artifacts and creatures you control have hexproof": either kind', kws(b, 0).has('hexproof') && kws(r, 0).has('hexproof') && !kws(y, 0).has('hexproof') && !kws(z, 1).has('hexproof'), [kws(b, 0).has('hexproof'), kws(r, 0).has('hexproof'), kws(y, 0).has('hexproof')].join());
    start(); b = put(bear, 0); h = put(hawk, 0); y = put(drake, 0); put(banner, 0);
    ok('"White and blue creatures you control get +1/+1": either colour', pt(h, 0).join('/') === '2/2' && pt(y, 0).join('/') === '3/3' && pt(b, 0).join('/') === '2/2', [pt(h, 0), pt(y, 0), pt(b, 0)].join(' '));

    {
      const elf = mk('Test Elf', 'Creature — Elf Druid', '{G}', '', '1/1', 1), wiz = mk('Test Wizard', 'Creature — Human Wizard', '{U}', '', '1/1', 1), hum = mk('Test Human', 'Creature — Human Soldier', '{W}', '', '1/1', 1);
      const snowy = mk('Test Snowman', 'Snow Creature — Elemental', '{2}', '', '2/2', 2), zomb = mk('Test Ghoul', 'Creature — Zombie', '{1}{B}', '', '2/2', 2), car = mk('Test Car', 'Artifact — Vehicle', '{2}', 'Crew 1', '3/3', 2);
      const two = mk('Test Two', 'Enchantment', '{2}', 'Green creatures and white creatures you control get +1/+1.', '', 2);
      const narfi = mk('Test Narfi', 'Enchantment', '{2}', 'Other snow and Zombie creatures you control get +1/+1.', '', 2);
      const allyl = mk('Test Landally', 'Enchantment', '{2}', 'Each land and Elf you control has hexproof.', '', 2);
      const hw = mk('Test Academy', 'Enchantment', '{2}', 'Human Wizards you control get +1/+1.', '', 2);
      const veh = mk('Test Garage', 'Enchantment', '{2}', 'Artifact creatures and Vehicles you control have vigilance.', '', 2);
      const tapd = mk('Test Frost', 'Enchantment', '{2}', 'Tapped artifacts and creatures you control have hexproof.', '', 2);
      Cards.add([elf, wiz, hum, snowy, zomb, car, two, narfi, allyl, hw, veh, tapd]);
      for (const c of [two, narfi, allyl, hw, veh, tapd]) ok(`${c.name}: nothing is left to the players`, !unread(c), unread(c));
      start(); b = put(bear, 0); h = put(hawk, 0); y = put(drake, 0); put(two, 0);
      ok('"Green creatures and white creatures you control get +1/+1": each kind with its own colour', pt(b, 0).join('/') === '3/3' && pt(h, 0).join('/') === '2/2' && pt(y, 0).join('/') === '2/2', [pt(b, 0), pt(h, 0), pt(y, 0)].join(' '));
      start(); b = put(bear, 0); x = put(snowy, 0); z = put(zomb, 0); put(narfi, 0);
      ok('"Other snow and Zombie creatures you control get +1/+1": a snow creature, a Zombie, not a Bear', pt(x, 0).join('/') === '3/3' && pt(z, 0).join('/') === '3/3' && pt(b, 0).join('/') === '2/2', [pt(x, 0), pt(z, 0), pt(b, 0)].join(' '));
      start(); b = put(bear, 0); x = put(elf, 0); y = put(land, 0); put(allyl, 0);
      ok('"Each land and Elf you control has hexproof": the land, the Elf, not the Bear', kws(y, 0).has('hexproof') && kws(x, 0).has('hexproof') && !kws(b, 0).has('hexproof'), [kws(y, 0).has('hexproof'), kws(x, 0).has('hexproof'), kws(b, 0).has('hexproof')].join());
      start(); x = put(wiz, 0); y = put(hum, 0); put(hw, 0);
      ok('"Human Wizards you control get +1/+1": both words must hold', pt(x, 0).join('/') === '2/2' && pt(y, 0).join('/') === '1/1', [pt(x, 0), pt(y, 0)].join(' '));
      start(); g = put(golem, 0); x = put(car, 0); b = put(bear, 0); put(veh, 0);
      ok('"Artifact creatures and Vehicles you control have vigilance": the Golem and the Vehicle', kws(g, 0).has('vigilance') && kws(x, 0).has('vigilance') && !kws(b, 0).has('vigilance'), [kws(g, 0).has('vigilance'), kws(x, 0).has('vigilance'), kws(b, 0).has('vigilance')].join());
      start(); r = put(relic, 0, { tapped: true }); b = put(bear, 0, { tapped: true }); y = put(bear, 0); put(tapd, 0);
      ok('"Tapped artifacts and creatures you control": the word in front holds for the whole list', kws(r, 0).has('hexproof') && kws(b, 0).has('hexproof') && !kws(y, 0).has('hexproof'), [kws(r, 0).has('hexproof'), kws(b, 0).has('hexproof'), kws(y, 0).has('hexproof')].join());
      // subtypes in what a spell may be aimed at
      const crash = mk('Test Crash', 'Instant', '{1}{R}', 'Destroy target Vehicle.', '', 2), smash = mk('Test Smash', 'Instant', '{1}{R}', 'Destroy target creature or Vehicle.', '', 2);
      const hunt = mk('Test Hunt', 'Sorcery', '{G}', 'Target Elf or Druid you control gets +2/+2 until end of turn.', '', 1), noH = mk('Test Purify', 'Instant', '{W}', 'Exile target non-Human creature.', '', 1);
      const noAtk = mk('Test Ambush', 'Instant', '{W}', 'Destroy target nonattacking creature.', '', 1);
      Cards.add([crash, smash, hunt, noH, noAtk]);
      for (const c of [crash, smash, hunt, noH, noAtk]) ok(`${c.name}: nothing is left to the players`, !unread(c), unread(c));
      start(); x = put(car, 1); b = put(bear, 1); r = put(relic, 1);
      ok('"target Vehicle": only the Vehicle', aims('Vehicle') === 'Car@1', aims('Vehicle'));
      ok('"creature or Vehicle": both', aims('creature or Vehicle') === 'Car@1,Grizzly Bears@1', aims('creature or Vehicle'));
      want = [{ uid: x.uid }]; await cast(crash, 0);
      ok('…the Vehicle is destroyed', where(x) === 'graveyard' && where(r) === 'battlefield', where(x));
      start(); x = put(elf, 0); y = put(hum, 0); z = put(wiz, 1);
      ok('"Elf or Druid you control"', aims('Elf or Druid you control') === 'Elf@0', aims('Elf or Druid you control'));
      ok('"non-Human creature"', aims('non-Human creature') === 'Elf@0', aims('non-Human creature'));
      ok('"swamps you control" in small letters is still a subtype', !parseSpec('swamps you control').loose && parseSpec('time you cast it').loose);
      start(); b = put(bear, 0); y = put(hawk, 0); await attack(b);
      ok('"nonattacking creature": the one that stayed home', aims('nonattacking creature', 1) === 'Hawk@0', aims('nonattacking creature', 1));
    }

    // ---------- Animate Dead ----------
    start(); give(bear, 0, 'graveyard'); x = give(big, 1, 'graveyard'); optPick = (t, opts) => opts.findIndex(o => /Test Big/.test(o));
    y = await cast(animate, 0);
    ok('Animate Dead: the creature card comes back under your control with the Aura on it', where(x) === 'battlefield' && seatOf(x) === 0 && y.att === x.uid && where(y) === 'battlefield', `${where(x)} ${seatOf(x)} ${y.att} ${where(y)}`);
    ok('…and it gets -1/-0', pt(x, 0).join('/') === '3/4', pt(x, 0).join('/'));
    moveInst(y.uid, 0, 'graveyard'); await settle(); await wait(60);
    ok('…when the Aura leaves, the creature is sacrificed (to its owner\'s graveyard)', where(x) === 'graveyard' && seatOf(x) === 1, `${where(x)} ${seatOf(x)} ` + G.log.slice(-6).map(e => e.msg).join(' // '));
    start(); x = give(big, 0, 'graveyard'); optPick = 0; y = await cast(dance, 0);
    ok('Dance of the Dead: it comes back tapped with +1/+1', where(x) === 'battlefield' && x.tapped && pt(x, 0).join('/') === '5/5', `${where(x)} ${x.tapped} ${pt(x, 0).join('/')}`);
    moveInst(x.uid, 0, 'exile'); checkState(); await wait(60);
    ok('…when the creature leaves, the Aura goes to the graveyard', where(y) === 'graveyard', where(y));
    start(); toasts = []; y = await cast(animate, 0);
    ok('…with no creature card in any graveyard it cannot be cast', where(y) === 'hand' && toasts.some(t => /no creature card/.test(t)), where(y) + ' ' + toasts.join('|'));
    start(); x = give(big, 1, 'graveyard'); optPick = 0; y = await cast(necro, 0);
    ok('Necromancy: the creature comes back and the enchantment is attached to it', where(x) === 'battlefield' && seatOf(x) === 0 && y.att === x.uid, `${where(x)} ${y.att}`);
    moveInst(x.uid, 0, 'exile'); checkState(); await wait(60);
    ok('…it is an Aura now: when the creature leaves, it goes to the graveyard', where(y) === 'graveyard', where(y));
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
