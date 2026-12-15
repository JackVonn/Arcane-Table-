// Triggers found missing by trig-audit.sh (which reads every Commander-legal card): leaves the battlefield, "this or another
// creature dies", is dealt damage, "whenever you attack", blocks / becomes blocked, sacrifice, tapped for mana, cast triggers
// with conditions, "when you cast this spell", counters put on, typed discards, more steps, tokens dying, legends' short names.
// bash run.sh tests36.js 400000
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const settle = async () => { for (let i = 0; i < 80 && (stackItems().length || resolving || tickBusy); i++) await wait(250); await wait(100); };
  let picks = [];
  pickOption = async (t, labels) => { const w = picks.shift(); if (w == null) return 0; const i = labels.findIndex(l => l.includes(w)); return i < 0 ? 0 : i; };
  confirmBox = async () => true; askText = async (t, d) => d;
  try {
    let seq = 0;
    const mk = (name, type, mana, text, pt, cmc) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-') + '-' + (++seq), name, mana: mana || '', cmc: cmc || 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '' });
    const forest = mk('Forest', 'Basic Land — Forest', '', '({T}: Add {G}.)');
    const put = (card, p, extra) => { const x = inst(card, p); delete x.sick; Object.assign(x, extra || {}); G.players[p].z.battlefield.push(x); return x; };
    const give = (card, p = 0, zone = 'hand') => { const x = inst(card, p); if (zone === 'library') G.players[p].z.library.unshift(x); else G.players[p].z[zone].push(x); return x; };
    const game = (n = 2) => { G = buildGame(Array.from({ length: n }, (_, i) => ({ name: 'P' + i, bot: false, entries: [{ card: forest, n: 30, cmdr: false }] })), 40, false); G.active = 0; G.phase = 'main1'; picks = []; for (let i = 0; i < 6; i++) put(forest, 0); render(); };
    const cast = async (x, ...p) => { picks = p; await playCard(findInst(x.uid)); await wait(700); await settle(); };
    const hand = p => G.players[p].z.hand.length, life = p => G.players[p].life, zoneOf = x => (findInst(x.uid) || {}).zone;
    const bear = () => mk('Bear', 'Creature — Bear', '{1}{G}', '', '2/2', 2);
    const ench = (name, text) => mk(name, 'Enchantment', '{1}', text);
    showTab('play'); $('#tableView').checked = false; await wait(300);

    // --- dies / leaves the battlefield ---
    game();
    const artist = put(mk('Blood Artist', 'Creature — Vampire', '{1}{B}', 'Whenever Blood Artist or another creature dies, you gain 1 life.', '0/1', 2), 0);
    const b1 = put(bear(), 1);
    let l0 = life(0);
    moveInst(b1.uid, 1, 'graveyard'); await settle();
    ok('"this or another creature dies" sees another creature die', life(0) === l0 + 1, life(0));
    moveInst(artist.uid, 0, 'graveyard'); await settle();
    ok('"this or another creature dies" sees itself die', life(0) === l0 + 2, life(0));

    game();
    const walker = put(mk('Walker', 'Creature — Elemental', '{4}{G}', 'When this creature leaves the battlefield, draw a card.', '7/7', 5), 0);
    let h0 = hand(0);
    moveInst(walker.uid, 0, 'exile'); await settle();
    ok('"when this creature leaves the battlefield" triggers when it is exiled', hand(0) === h0 + 1, hand(0));
    put(ench('Leaver Watch', 'Whenever a creature you control leaves the battlefield, you gain 1 life.'), 0);
    const b2 = put(bear(), 0), b3 = put(bear(), 1); l0 = life(0);
    moveInst(b2.uid, 0, 'hand'); await settle();
    moveInst(b3.uid, 1, 'hand'); await settle();
    ok('"whenever a creature you control leaves the battlefield" counts only your own', life(0) === l0 + 1, life(0));

    game();
    const host = put(bear(), 0);
    put(mk('Demonic Vigor', 'Enchantment — Aura', '{B}', 'Enchant creature\nWhen enchanted creature dies, draw a card.'), 0, { att: host.uid });
    h0 = hand(0);
    moveInst(host.uid, 0, 'graveyard'); await settle();
    ok('"when enchanted creature dies" (with "when", not "whenever") triggers', hand(0) === h0 + 1, hand(0));

    game();
    const spine = put(mk('Spine', 'Artifact', '{7}', 'When this artifact is put into a graveyard from the battlefield, you gain 3 life.'), 0);
    put(ench('Scrap Watch', 'Whenever an artifact is put into a graveyard from the battlefield, draw a card.'), 0);
    l0 = life(0); h0 = hand(0);
    moveInst(spine.uid, 0, 'graveyard'); await settle();
    ok('an artifact going to the graveyard sets off its own ability', life(0) === l0 + 3, life(0));
    ok('…and "whenever an artifact is put into a graveyard from the battlefield"', hand(0) === h0 + 1, hand(0));
    const god = put(mk('Eternal', 'Creature — God', '{3}{B}{B}', 'When Eternal dies or is put into exile from the battlefield, you gain 2 life.', '5/6', 5), 0);
    l0 = life(0); moveInst(god.uid, 0, 'exile'); await settle();
    ok('"dies or is put into exile from the battlefield" triggers on exile', life(0) === l0 + 2, life(0));

    game();
    const tok = inst(mk('Pest', 'Token Creature — Pest', '', 'When this token dies, you gain 1 life.', '1/1'), 0, true); delete tok.sick; G.players[0].z.battlefield.push(tok);
    l0 = life(0); moveInst(tok.uid, 0, 'graveyard'); await settle();
    ok('a token\'s own "when this token dies" ability triggers', life(0) === l0 + 1, life(0));

    game();
    put(ench('Counter Watch', 'Whenever a creature you control with a +1/+1 counter on it dies, draw a card.'), 0);
    const plain = put(bear(), 0), grown = put(bear(), 0, { counters: { '+1/+1': 1 } });
    h0 = hand(0);
    moveInst(plain.uid, 0, 'graveyard'); await settle();
    ok('"a creature with a +1/+1 counter on it dies" ignores one without a counter', hand(0) === h0, hand(0));
    moveInst(grown.uid, 0, 'graveyard'); await settle();
    ok('…and sees the one that had a counter as it died', hand(0) === h0 + 1, hand(0));

    // --- damage ---
    game();
    const raptor = put(mk('Raptor', 'Creature — Dinosaur', '{2}{R}', 'Whenever this creature is dealt damage, you gain 1 life.', '2/5', 3), 0);
    put(ench('Dino Watch', 'Whenever a Dinosaur you control is dealt damage, draw a card.'), 0);
    const foe = put(bear(), 1);
    l0 = life(0); h0 = hand(0);
    damageCreature({ x: raptor, p: 0 }, 1, new Set(), { x: foe, p: 1 }); await settle();
    ok('"whenever this creature is dealt damage" triggers', life(0) === l0 + 1, life(0));
    ok('"whenever a Dinosaur you control is dealt damage" triggers', hand(0) === h0 + 1, hand(0));

    // --- attacking ---
    game();
    put(ench('Attack Watch', 'Whenever you attack, you gain 1 life.'), 0);
    put(ench('Pair Watch', 'Whenever you attack with two or more creatures, draw a card.'), 0);
    put(ench('Dragon Watch', 'Whenever one or more Bears you control attack, each opponent loses 1 life.'), 0);
    const a1 = put(bear(), 0), a2 = put(bear(), 0);
    l0 = life(0); h0 = hand(0); let e0 = life(1);
    G.phase = 'attack'; await toggleAttack(a1, 0, 1); nextPhase(); await wait(300); await settle();
    ok('"whenever you attack" triggers once when attackers are declared', life(0) === l0 + 1, life(0));
    ok('"whenever you attack with two or more creatures" does not trigger for one attacker', hand(0) === h0, hand(0));
    ok('"whenever one or more Bears you control attack" triggers', life(1) === e0 - 1, life(1));
    game();
    put(ench('Pair Watch', 'Whenever you attack with two or more creatures, draw a card.'), 0);
    const c1 = put(bear(), 0), c2 = put(bear(), 0); h0 = hand(0);
    G.phase = 'attack'; await toggleAttack(c1, 0, 1); await toggleAttack(c2, 0, 1); nextPhase(); await wait(300); await settle();
    ok('"whenever you attack with two or more creatures" triggers for two', hand(0) === h0 + 1, hand(0));

    // --- blocking ---
    game();
    const wall = put(mk('Wall', 'Creature — Wall', '{1}{W}', 'Whenever this creature blocks, you gain 2 life.', '0/4', 2), 0);
    const charger = put(mk('Charger', 'Creature — Beast', '{2}{R}', 'Whenever this creature becomes blocked, each opponent loses 1 life.', '2/2', 3), 1);
    l0 = life(0);
    G.active = 1; G.phase = 'attack'; await toggleAttack(charger, 1, 0); nextPhase(); await wait(300); await settle();
    wall.blk = charger.uid;
    nextPhase(); await wait(400); await settle(); await wait(400);
    ok('"whenever this creature blocks" triggers when blockers are declared', life(0) >= l0 + 1, life(0));
    ok('"whenever this creature becomes blocked" triggers', life(0) === l0 + 2 - 1, life(0));
    ok('after the block triggers resolve, the game moves on to combat damage by itself', phase() !== 'block', phase());

    game();
    const lancer = put(bear(), 0);
    put(mk('Jitte', 'Artifact — Equipment', '{2}', 'Whenever equipped creature deals combat damage, you gain 1 life.\nEquip {2}'), 0, { att: lancer.uid });
    l0 = life(0);
    G.phase = 'attack'; await toggleAttack(lancer, 0, 1); nextPhase(); await wait(300); await settle(); nextPhase(); await wait(300); await settle();
    ok('"whenever equipped creature deals combat damage" (to anything) triggers', life(0) === l0 + 1, life(0));

    // --- sacrifice, tokens, lands, graveyard ---
    game();
    put(ench('Sac Watch', 'Whenever you sacrifice a permanent, you gain 1 life.'), 0);
    put(ench('Clue Watch', 'Whenever you sacrifice a Clue, draw a card.'), 0);
    const victim = put(bear(), 0); l0 = life(0); h0 = hand(0);
    watchSac(victim, 0); moveInst(victim.uid, 0, 'graveyard'); await settle();
    ok('"whenever you sacrifice a permanent" triggers', life(0) === l0 + 1, life(0));
    ok('"whenever you sacrifice a Clue" does not trigger for a Bear', hand(0) === h0, hand(0));

    game();
    put(ench('Token Watch', 'Whenever you create a token, you gain 1 life.'), 0);
    l0 = life(0);
    await runTrigger(G.players[0].z.battlefield[0], 0, 'Create a Treasure token.'); await settle();
    for (let k = 0; k < 12 && stackItems().length; k++) { const s9 = prioSeat(); if (s9 >= 0) passPriority(s9); await settle(); }      // a Treasure is an ability you could use: auto-pass waits for you, so pass
    ok('"whenever you create a token" triggers', life(0) === l0 + 1 && !G.log.some(l => /by hand/.test(l.msg)), life(0));

    game();
    put(ench('Land Watch', 'Whenever an opponent plays a land, you gain 1 life.'), 0);
    const land = give(forest, 1); l0 = life(0);
    G.active = 1; G.phase = 'main1'; await playCard(findInst(land.uid)); await wait(300); await settle();
    ok('"whenever an opponent plays a land" triggers', zoneOf(land) === 'battlefield' && life(0) === l0 + 1, `${zoneOf(land)} ${life(0)}`);

    game();
    put(ench('Grave Watch', 'Whenever one or more cards leave your graveyard, you gain 1 life.'), 0);
    const dead = give(bear(), 0, 'graveyard'); l0 = life(0);
    moveInst(dead.uid, 0, 'exile'); await settle();
    ok('"whenever one or more cards leave your graveyard" triggers', life(0) === l0 + 1, life(0));

    // --- mana ---
    game();
    const f0 = G.players[0].z.battlefield[0];
    put(mk('Wild Growth', 'Enchantment — Aura', '{G}', 'Enchant land\nWhenever enchanted land is tapped for mana, its controller adds an additional {G}.'), 0, { att: f0.uid });
    await tapForMana(f0, 0);
    ok('a land with Wild Growth on it taps for two mana', (G.players[0].pool || {}).G === 2, JSON.stringify(G.players[0].pool));
    game();
    put(mk('Revenant', 'Creature — Vampire', '{4}{B}{B}', 'Whenever you tap a Forest for mana, add an additional {G}.', '4/4', 6), 0);
    await tapForMana(G.players[0].z.battlefield[0], 0);
    ok('"whenever you tap a Forest for mana, add an additional {G}" adds the mana', (G.players[0].pool || {}).G === 2, JSON.stringify(G.players[0].pool));

    // --- casting ---
    game();
    const titan = give(mk('Titan', 'Creature — Eldrazi', '{5}', 'When you cast this spell, draw a card.', '5/5', 5)); h0 = hand(0);
    await cast(titan);
    ok('"when you cast this spell" triggers as it is cast', zoneOf(titan) === 'battlefield' && hand(0) === h0, `${zoneOf(titan)} ${hand(0)} ${h0}`);
    game();
    put(ench('Big Watch', 'Whenever you cast a creature spell with mana value 3 or greater, you gain 1 life.'), 0);
    const small = give(bear()), big = give(mk('Big', 'Creature — Beast', '{2}{G}', '', '3/3', 3)); l0 = life(0);
    await cast(small);
    ok('"a creature spell with mana value 3 or greater" ignores a two-mana creature', life(0) === l0, life(0));
    await cast(big);
    ok('…and triggers for a three-mana creature', life(0) === l0 + 1, life(0));
    game();
    put(ench('Turn Watch', 'Whenever an opponent casts a spell during your turn, you gain 1 life.'), 1);
    const mine = give(bear()); l0 = life(1);
    await cast(mine);
    ok('"whenever an opponent casts a spell during your turn" does not trigger on their own turn', life(1) === l0, life(1));

    // --- counters, discards, cycling ---
    game();
    const mage = put(mk('Fathom', 'Creature — Wizard', '{2}{G}{U}', 'Whenever one or more +1/+1 counters are put on this creature, draw a card.', '1/1', 4), 0);
    h0 = hand(0);
    await runTrigger(mage, 0, 'Put a +1/+1 counter on ~.'); await settle();
    ok('"whenever one or more +1/+1 counters are put on this creature" triggers', mage.counters['+1/+1'] === 1 && hand(0) === h0 + 1, `${mage.counters['+1/+1']} ${hand(0)}`);

    game();
    put(ench('Waste', 'Whenever an opponent discards a land card, you gain 3 life.\nWhenever an opponent discards a creature card, draw a card.'), 0);
    const dl = give(forest, 1); l0 = life(0); h0 = hand(0);
    moveInst(dl.uid, 1, 'graveyard'); await settle();
    ok('"whenever an opponent discards a land card" triggers for a land', life(0) === l0 + 3, life(0));
    ok('…and the creature-card half does not', hand(0) === h0, hand(0));

    game();
    const cyc = give(mk('Mammoth', 'Creature — Elephant', '{5}{G}{G}', 'Cycling {2}\nWhen you cycle this card, you gain 3 life.', '9/7', 7));
    l0 = life(0); h0 = hand(0);
    const cab = abilitiesOf(cyc.card).find(a => a.kind === 'cycling');
    await activate(findInst(cyc.uid), cab); await wait(400); await settle();
    ok('"when you cycle this card" triggers, and the card is still drawn', life(0) === l0 + 3 && hand(0) === h0, `${life(0)} ${hand(0)} ${h0}`);

    // --- steps ---
    game();
    put(ench('Dusk', 'At the beginning of the end step, you gain 1 life.'), 0);
    put(ench('Second Wind', 'At the beginning of your postcombat main phase, draw a card.'), 0);
    l0 = life(0); h0 = hand(0);
    G.phase = 'attack'; nextPhase(); await wait(300); await settle();
    ok('"at the beginning of your postcombat main phase" triggers', phase() === 'main2' && hand(0) === h0 + 1, `${phase()} ${hand(0)}`);
    nextPhase(); await wait(300); await settle();
    ok('"at the beginning of the end step" triggers', life(0) === l0 + 1, life(0));

    // --- how the text is read ---
    const loran = mk('Loran of the Third Path', 'Legendary Creature — Human Artificer', '{2}{W}', 'Vigilance\nWhen Loran enters, you gain 2 life.', '2/1', 3);
    ok('a legend called by the start of its name is understood ("When Loran enters")', trigLines(loran).some(l => TRIG.etb.test(l)), trigLines(loran).join(' / '));
    game();
    const lo = give(loran); l0 = life(0);
    moveInst(lo.uid, 0, 'battlefield'); await settle();
    ok('…and its ability triggers', life(0) === l0 + 2, life(0));
    const bean = mk('Beanstalk', 'Enchantment', '{1}{G}', 'When this enchantment enters and whenever you cast a spell with mana value 5 or greater, draw a card.');
    ok('two triggers sharing one effect are read as two abilities', trigLines(bean).length === 2 && TRIG.etb.test(trigLines(bean)[0]) && CAST_RE.test(trigLines(bean)[1]), trigLines(bean).join(' / '));
    const cls = mk('Talent', 'Enchantment — Class', '{U}', 'When this Class enters, draw a card.');
    ok('"When this Class enters" is an enters ability', TRIG.etb.test(trigLines(cls)[0]));
    ok('"this turn" is not mistaken for the card itself', !TRIG.attack.test('Whenever this turn attacks, draw a card.'));
    game();
    put(ench('Kin Watch', 'When a Bear you control enters, you gain 1 life.'), 0);
    const nb = give(bear()); l0 = life(0);
    moveInst(nb.uid, 0, 'battlefield'); await settle();
    ok('"When a Bear you control enters" (with "when") triggers', life(0) === l0 + 1, life(0));
  } catch (e) { out.push('EXCEPTION ' + e.message + '\n' + (e.stack || '')); }
  document.body.insertAdjacentHTML('beforeend', '<pre id="testout">' + esc(out.concat(window.__errs.map(e => 'ERROR ' + e)).join('\n')) + '\nEND</pre>');
}, 1500));
