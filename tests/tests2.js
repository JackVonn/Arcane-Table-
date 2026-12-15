window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const done = () => document.body.insertAdjacentHTML('beforeend', '<pre id="testout">' + esc(out.concat(window.__errs.map(e => 'ERROR ' + e)).join('\n')) + '\nEND</pre>');
  let picks = [], confirms = [], texts = [];
  pickOption = async (title, labels) => { const want = picks.shift(); if (want == null) return 0; const i = labels.findIndex(l => l.includes(want)); return i < 0 ? null : i; };
  confirmBox = async () => (confirms.length ? confirms.shift() : true);
  askText = async (t, def) => (texts.length ? texts.shift() : def);
  try {
    const mk = (name, type, mana, text, pt, loy) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: 0, type, text: text || '', pt: pt || '', loy: loy || '', img: '', sm: '', back: '' });
    const forest = mk('Forest', 'Basic Land — Forest', '', '({T}: Add {G}.)');
    const mountain = mk('Mountain', 'Basic Land — Mountain', '', '({T}: Add {R}.)');
    const islandC = mk('Island', 'Basic Land — Island', '', '({T}: Add {U}.)');
    const plains = mk('Plains', 'Basic Land — Plains', '', '({T}: Add {W}.)');
    const seats = (n, bots = []) => Array.from({ length: n }, (_, i) => ({ name: 'P' + i, bot: bots.includes(i), entries: [{ card: forest, n: 30, cmdr: false }] }));
    const put = (card, p, extra) => { const x = inst(card, p); delete x.sick; Object.assign(x, extra || {}); if (card.loy && !(extra && extra.counters)) x.counters = { loyalty: +card.loy }; G.players[p].z.battlefield.push(x); return x; };
    const give = (card, p) => { const x = inst(card, p); G.players[p].z.hand.push(x); return x; };
    const lands = (card, p, n) => { for (let i = 0; i < n; i++) put(card, p); };
    const logHas = re => G.log.some(l => re.test(l.msg));
    const tick = (ms = 60) => new Promise(r => setTimeout(r, ms));
    const settle = async () => { for (let i = 0; i < 60 && (stackItems().length || resolving || tickBusy); i++) await tick(250); await tick(100); };
    const zone = x => (findInst(x.uid) || {}).zone;
    const cast = async (x, ...p) => { picks = p; await playCard(findInst(x.uid)); };
    const fresh = (n = 3, bots = []) => { G = buildGame(seats(n, bots), 40, false); render(); };

    const bolt = mk('Lightning Bolt', 'Instant', '{R}', 'Lightning Bolt deals 3 damage to any target.');
    const bearC = mk('Green Bear', 'Creature — Bear', '{1}{G}', '', '2/2');

    // ---- parsing
    const P = t => effectProgram(t);
    ok('parse: destroy target creature', P('Destroy target creature.').steps[0].op === 'destroy' && P('Destroy target creature.').T.length === 1);
    ok('parse: bolt', P('~ deals 3 damage to any target.').steps[0].op === 'damage' && P('~ deals 3 damage to any target.').T[0].types.includes('player'));
    ok('parse: draw then discard', P('Draw two cards, then discard a card.').steps.map(s => s.op).join() === 'draw,discard', P('Draw two cards, then discard a card.').steps.map(s => s.op).join());
    ok('parse: cultivate', P('Search your library for up to two basic land cards, reveal those cards, put one onto the battlefield tapped and the other into your hand, then shuffle.').steps[0].dest === 'split');
    ok('parse: farseek', (P('Search your library for a Plains, Island, Swamp, or Mountain card, put it onto the battlefield tapped, then shuffle.').steps[0] || {}).op === 'search');
    ok('parse: unknown text is left by hand', P('Each player exchanges life totals with the moon.').manual.length === 1 && P('Each player sacrifices a creature of their choice.').manual.length === 0);
    ok('parse: odd target phrase is left by hand', P('Destroy target creature whose controller cast it from a graveyard.').manual.length === 1);
    ok('parse: "that was dealt damage this turn" is understood', P('Destroy target creature that was dealt damage this turn.').manual.length === 0);
    ok('parse: exiling a card from a graveyard is understood now', P('Exile target card from a graveyard.').manual.length === 0);
    ok('parse: pump with keyword', (() => { const s = P('Target creature gets +3/+3 and gains trample until end of turn.').steps[0]; return s.op === 'pump' && s.kw[0] === 'trample'; })());
    ok('parse: tokens', (() => { const s = P('Create two 1/1 white Soldier creature tokens.').steps[0]; return s.op === 'token' && s.pt === '1/1'; })());

    // ---- bolt a creature, with priority passing by itself
    fresh();
    lands(mountain, 0, 3);
    let bear = put(bearC, 1), b1 = give(bolt, 0);
    await cast(b1, 'Green Bear');
    ok('bolt is on the stack with its target', zone(b1) === 'stack' && b1.tg && b1.tg[0].uid === bear.uid);
    ok('caster has passed, next player has priority', prioSeat() === 1 || prioSeat() === 2 || prioSeat() === -2, prioSeat());
    await settle();
    ok('bolt resolved by itself: bear is dead', zone(bear) === 'graveyard' && zone(b1) === 'graveyard', zone(bear) + '/' + zone(b1));

    // ---- hexproof, shroud and ward
    const hexC = mk('Hex Guy', 'Creature — Elf', '{G}', 'Hexproof', '1/1'), wardC = mk('Ward Guy', 'Creature — Elf', '{G}', 'Ward {2}', '1/1');
    const hex = put(hexC, 1), ward = put(wardC, 1);
    ok('hexproof creature is not a legal target for an opponent', !candidates(parseSpec('creature'), 0, null).some(t => t.uid === hex.uid));
    ok('hexproof creature is a legal target for its controller', candidates(parseSpec('creature'), 1, null).some(t => t.uid === hex.uid));
    const b2 = give(bolt, 0);
    G.players[0].z.battlefield.forEach(x => { x.tapped = true; }); G.players[0].z.battlefield[0].tapped = false;     // one Mountain left
    await cast(b2, 'Ward Guy');
    ok('ward {2}: bolt can\'t be cast with one land', zone(b2) === 'hand');
    G.players[0].z.battlefield.forEach(x => { x.tapped = false; });
    await cast(b2, 'Ward Guy'); await settle();
    ok('ward {2}: paid with three lands, creature dies', zone(ward) === 'graveyard' && G.players[0].z.battlefield.filter(x => x.tapped).length === 3);

    // ---- swords to plowshares
    fresh();
    lands(plains, 0, 2);
    const golem = put(mk('Golem', 'Artifact Creature — Golem', '{3}', '', '3/3'), 1);
    const stp = give(mk('Swords to Plowshares', 'Instant', '{W}', 'Exile target creature. Its controller gains life equal to its power.'), 0);
    await cast(stp, 'Golem'); await settle();
    ok('swords: creature exiled, controller gains its power', zone(golem) === 'exile' && G.players[1].life === 43, G.players[1].life);

    // ---- counterspell in response
    fresh();
    lands(mountain, 0, 1); lands(islandC, 1, 2);
    const b3 = give(bolt, 0), cs = give(mk('Counterspell', 'Instant', '{U}{U}', 'Counter target spell.'), 1);
    await cast(b3, 'P1');
    await tick(1200);
    ok('player with a counterspell is not passed automatically', zone(b3) === 'stack' && prioSeat() === 1, prioSeat());
    await cast(cs, 'Lightning Bolt'); await settle();
    ok('counterspell counters the bolt', zone(b3) === 'graveyard' && zone(cs) === 'graveyard' && G.players[1].life === 40 && logHas(/Counterspell counters Lightning Bolt/), G.players[1].life);

    // ---- fizzle
    fresh();
    lands(mountain, 0, 1);
    bear = put(bearC, 1); const b4 = give(bolt, 0);
    G.players[1].z.hand.push(inst(cs.card, 1)); lands(islandC, 1, 2);            // keeps P1 from passing straight away
    await cast(b4, 'Green Bear');
    moveInst(bear.uid, 1, 'exile');
    passPriority(1); await settle();
    ok('spell with no legal target left does nothing (608.2b)', logHas(/targets are gone/) && zone(b4) === 'graveyard');

    // ---- sorceries: cultivate, draw, wrath
    fresh();
    lands(forest, 0, 6);
    const cult = give(mk('Cultivate', 'Sorcery', '{2}{G}', 'Search your library for up to two basic land cards, reveal those cards, put one onto the battlefield tapped and the other into your hand, then shuffle.'), 0);
    const hand0 = G.players[0].z.hand.length, bf0 = G.players[0].z.battlefield.length;
    await cast(cult, 'Forest', 'Forest'); await settle();
    ok('cultivate: one land onto the battlefield tapped, one to hand', G.players[0].z.battlefield.length === bf0 + 1 && G.players[0].z.hand.length === hand0, `${G.players[0].z.battlefield.length - bf0}/${G.players[0].z.hand.length - hand0}`);
    const div = give(mk('Divination', 'Sorcery', '{2}{G}', 'Draw two cards.'), 0), h1 = G.players[0].z.hand.length;
    G.players[0].z.battlefield.forEach(x => { x.tapped = false; });
    await cast(div); await settle();
    ok('draw two', G.players[0].z.hand.length === h1 + 1, G.players[0].z.hand.length - h1);
    const tough = put(mk('Stuffy', 'Creature — Golem', '{5}', 'Indestructible', '4/4'), 1), weak = put(bearC, 2), mineC = put(bearC, 0);
    G.players[0].z.battlefield.forEach(x => { x.tapped = false; });
    const wrath = give(mk('Wrath', 'Sorcery', '{2}{G}{G}', 'Destroy all creatures.'), 0);
    await cast(wrath); await settle();
    ok('wrath: creatures die, indestructible stays', zone(weak) === 'graveyard' && zone(mineC) === 'graveyard' && zone(tough) === 'battlefield');

    // ---- triggers on the stack
    fresh();
    lands(forest, 0, 4);
    const vis = give(mk('Elvish Visionary', 'Creature — Elf', '{1}{G}', 'When this creature enters, draw a card.', '1/1'), 0), h2 = G.players[0].z.hand.length;
    await cast(vis);
    await tick(700);
    await settle();
    ok('ETB trigger went on the stack and drew a card', zone(vis) === 'battlefield' && G.players[0].z.hand.length === h2 && logHas(/trigger goes on the stack/), G.players[0].z.hand.length - h2);
    const martyr = put(mk('Martyr', 'Creature — Cleric', '{W}', 'When this creature dies, you gain 2 life.', '1/1'), 0);
    martyr.dmg = 3; render(); await settle();
    ok('dies trigger: gained 2 life', G.players[0].life === 42, G.players[0].life);

    // ---- activated abilities: equip, loyalty, cost: effect
    const hostC = put(mk('Host', 'Creature — Bear', '{1}{G}', '', '2/2'), 0);
    const sword = put(mk('Sword', 'Artifact — Equipment', '{2}', 'Equipped creature gets +1/+1.\nEquip {1}'), 0);
    ok('abilitiesOf finds equip', abilitiesOf(sword.card).length === 1 && abilitiesOf(sword.card)[0].kind === 'equip');
    picks = ['Host']; await activate(findInst(sword.uid), abilitiesOf(sword.card)[0]); await settle();
    ok('equip attaches and pumps', sword.att === hostC.uid && pt(hostC, 0).join('/') === '3/3', pt(hostC, 0).join('/'));
    const pwC = mk('Test Walker', 'Legendary Planeswalker — Test', '{2}{U}', '+1: Draw a card.\n−2: Test Walker deals 3 damage to any target.', '', '4');
    const pw = put(pwC, 0), h3 = G.players[0].z.hand.length;
    ok('loyalty abilities parsed', abilitiesOf(pwC).length === 2 && abilitiesOf(pwC)[1].cost.loyalty === -2, abilitiesOf(pwC).map(a => a.cost.loyalty).join());
    await activate(findInst(pw.uid), abilitiesOf(pwC)[0]); await settle();
    ok('+1: loyalty 5 and a card drawn', pw.counters.loyalty === 5 && G.players[0].z.hand.length === h3 + 1);
    const again = await activate(findInst(pw.uid), abilitiesOf(pwC)[1]);
    ok('second loyalty ability in one turn is refused (606.3)', again === false && pw.counters.loyalty === 5);
    const rod = put(mk('Rod', 'Artifact', '{3}', '{1}, {T}: Rod deals 1 damage to any target.'), 0);
    G.players[0].z.battlefield.forEach(x => { if (x !== rod) x.tapped = false; });
    picks = ['P2']; await activate(findInst(rod.uid), abilitiesOf(rod.card)[0]); await settle();
    ok('{1}, {T}: 1 damage to a player', G.players[2].life === 39 && rod.tapped, G.players[2].life);

    // ---- flashback and kicker
    fresh();
    lands(mountain, 0, 6);
    const fbc = inst(mk('Think Again', 'Sorcery', '{1}{R}', 'Draw two cards.\nFlashback {2}{R}'), 0); G.players[0].z.graveyard.push(fbc);
    const h4 = G.players[0].z.hand.length;
    await ctxExtraAct('x:fb', findInst(fbc.uid)); await settle();
    ok('flashback: cast from the graveyard, then exiled', zone(fbc) === 'exile' && G.players[0].z.hand.length === h4 + 2, zone(fbc));
    const kick = give(mk('Kick Bolt', 'Instant', '{R}', 'Kicker {2}\nKick Bolt deals 2 damage to any target. If this spell was kicked, draw a card.'), 0), h5 = G.players[0].z.hand.length;
    await cast(kick, 'P1'); await settle();
    ok('kicker paid: damage and the extra card', G.players[1].life === 38 && G.players[0].z.hand.length === h5 && G.players[0].z.battlefield.filter(x => x.tapped).length === 6, `${G.players[1].life}/${G.players[0].z.hand.length - h5}`);

    // ---- modal spell
    fresh();
    lands(mountain, 0, 2);
    const charm = give(mk('Charm', 'Instant', '{R}{R}', 'Choose one —\n• Charm deals 4 damage to target player or planeswalker.\n• Permanents you control gain indestructible until end of turn.\n• Target creature gains double strike until end of turn.'), 0);
    await cast(charm, 'deals 4 damage', 'P2'); await settle();
    ok('modal: chosen mode resolves', G.players[2].life === 36, G.players[2].life);

    // ---- upkeep and draw steps
    fresh();
    const lib1 = G.players[1].z.library.length;
    G.players[0].z.hand.splice(7);
    endTurn();
    ok('new turn starts in upkeep', G.active === 1 && G.phase === 'upkeep', G.phase);
    await tick(1500);
    ok('game walks through draw to main by itself', G.phase === 'main1' && G.players[1].z.library.length === lib1 - 1, G.phase);

    // ---- attacking a planeswalker
    fresh();
    const pw2 = put(pwC, 1), hitter = put(mk('Hitter', 'Creature — Ogre', '{2}{R}', '', '3/3'), 0);
    G.phase = 'attack';
    await toggleAttack(hitter, 0, 'pw:' + pw2.uid);
    ok('creature attacks the planeswalker', hitter.atkPW === pw2.uid && hitter.atkP === 1);
    nextPhase(); nextPhase(); render();
    ok('combat damage removes loyalty', pw2.counters.loyalty === 1 && G.players[1].life === 40, pw2.counters.loyalty);
    nextPhase();

    // ---- dividing damage among blockers
    fresh();
    const big = put(mk('Big', 'Creature — Giant', '{4}{R}', '', '5/5'), 0), bA = put(bearC, 1), bB = put(mk('Wall', 'Creature — Wall', '{W}', '', '0/4'), 1);
    G.phase = 'attack'; await toggleAttack(big, 0, 1); nextPhase();
    bA.blk = big.uid; bB.blk = big.uid;
    texts = ['1, 4'];
    nextPhase(); await tick(200); render();
    ok('attacker divides damage as told: wall dies, bear lives', zone(bB) === 'graveyard' && zone(bA) === 'battlefield' && bA.dmg === 1, `${zone(bB)}/${zone(bA)}`);
    nextPhase();

    // ---- a bot casts removal
    fresh(3, [2]);
    lands(mountain, 2, 2);
    const victim = put(bearC, 0); G.players[2].z.hand.push(inst(bolt, 2));
    G.players[0].z.hand.splice(7);
    G.active = 2; G.phase = 'main1'; render();
    await tick(6000);
    ok('bot casts Lightning Bolt at something', logHas(/P2 casts Lightning Bolt/) && logHas(/Lightning Bolt: deals 3 damage/), G.log.slice(-12).map(l => l.msg).join(' | '));
    ok('no stuck stack after the bot turn', !stackItems().length);
  } catch (e) { out.push('EXCEPTION ' + e.message + '\n' + (e.stack || '')); }
  done();
}, 1500));
