// Round of rules learned from the 1000 most-played Commander cards and from bot games:
// combat-damage / discard / life-loss triggers, draw-step and main-phase triggers, extra costs to cast, playing from exile,
// lands from the graveyard, flash for everything, "can't cast during your turn", cascade, changeling, affinity and more.
// bash run.sh tests28.js 400000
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
    const combat = async (...atk) => { G.phase = 'attack'; for (const a of atk) await toggleAttack(a, 0, 1); nextPhase(); await wait(300); await settle(); nextPhase(); await wait(300); await settle(); nextPhase(); await wait(200); await settle(); };
    const bear = () => mk('Bear', 'Creature — Bear', '{1}{G}', '', '2/2', 2);
    const byHand = () => G.log.filter(l => /by hand/.test(l.msg)).map(l => l.msg).join(' | ');
    showTab('play'); await wait(300);

    // --- combat damage to a player ---
    game();
    put(mk('Coastal Piracy', 'Enchantment', '{2}{U}{U}', 'Whenever a creature you control deals combat damage to an opponent, you may draw a card.'), 0);
    put(mk('Face-Breaker', 'Creature — Human', '{2}{R}', 'Whenever one or more creatures you control deal combat damage to a player, create a Treasure token.', '2/3'), 0);
    const a1 = put(bear(), 0), a2 = put(bear(), 0);
    put(mk('Jitte', 'Artifact — Equipment', '{2}', 'Whenever equipped creature deals combat damage to a player, you gain 2 life.\nEquip {2}'), 0, { att: a1.uid });
    let h0 = hand(0);
    await combat(a1, a2);
    for (let k = 0; k < 12 && stackItems().length; k++) { const s9 = prioSeat(); if (s9 >= 0) passPriority(s9); await settle(); }      // a Treasure is an ability you could use: auto-pass waits for you, so pass
    ok('two creatures hit a player: "whenever a creature you control deals combat damage" draws a card for each', hand(0) === h0 + 2 && life(1) === 36, `${hand(0) - h0} ${life(1)} ${byHand()}`);
    ok('…"one or more creatures" makes just one Treasure', G.players[0].z.battlefield.filter(x => /Treasure/.test(x.card.name)).length === 1);
    ok('…and "equipped creature deals combat damage" gains the life', life(0) === 42, life(0));

    // --- discard and life loss ---
    game();
    put(mk('Bone Miser', 'Enchantment', '{1}', 'Whenever you discard a card, you gain 1 life.'), 0);
    put(mk('Liliana\'s Thing', 'Enchantment', '{1}', 'Whenever an opponent discards a card, that player loses 2 life.'), 0);
    moveInst(G.players[0].z.hand[0].uid, 0, 'graveyard'); await settle();
    moveInst(G.players[1].z.hand[0].uid, 1, 'graveyard'); await settle();
    ok('"Whenever you discard a card" and "whenever an opponent discards a card" both work', life(0) === 41 && life(1) === 38, `${life(0)} ${life(1)}`);
    game(3);
    put(mk('Exquisite Blood', 'Enchantment', '{4}{B}', 'Whenever an opponent loses life, you gain that much life.'), 0);
    G.players[1].life -= 3; checkState(); await settle();
    ok('Exquisite Blood: an opponent loses 3, you gain 3', life(0) === 43 && life(1) === 37, `${life(0)}`);
    G.players[2].life -= 4; checkState(); await settle();
    ok('"if a player lost 4 or more life this turn" is known', condCheck('a player lost 4 or more life this turn', 0, null, null) === true && condCheck('you lost life this turn', 0, null, null) === false && !effectProgram('if a player lost 4 or more life this turn, you draw a card.').manual.length);
    const scy = put(mk('Reaper\'s Scythe', 'Artifact — Equipment', '{2}', 'At the beginning of your end step, put a soul counter on this Equipment for each player who lost life this turn.\nEquip {2}'), 0);
    G.phase = 'main2'; nextPhase(); await wait(300); await settle();
    ok('Reaper\'s Scythe counts the players who lost life this turn', scy.counters.soul === 2, JSON.stringify(scy.counters) + byHand());

    // --- draw step and first main phase ---
    game();
    put(mk('Step Watcher', 'Enchantment', '{1}', 'At the beginning of your draw step, you gain 1 life.\nAt the beginning of your first main phase, each opponent loses 1 life.'), 0);
    G.phase = 'upkeep'; nextPhase(); await wait(300); await settle();
    ok('"At the beginning of your draw step" triggers', life(0) === 41 && phase() === 'draw', `${life(0)} ${phase()}`);
    nextPhase(); await wait(300); await settle();
    ok('"At the beginning of your first main phase" triggers', life(1) === 39 && phase() === 'main1', `${life(1)} ${phase()}`);

    // --- one or more enter ---
    game();
    put(mk('Welcoming Vampire', 'Creature — Vampire', '{2}{W}', 'Whenever one or more other creatures you control with power 2 or less enter, draw a card.', '2/3'), 0);
    const e1 = give(bear()), e2 = give(bear()), big = give(mk('Giant', 'Creature — Giant', '{4}', '', '5/5'));
    h0 = hand(0);
    together(() => { moveInst(e1.uid, 0, 'battlefield'); moveInst(e2.uid, 0, 'battlefield'); }); await settle();
    ok('two small creatures arriving together draw one card', hand(0) === h0 - 2 + 1, hand(0) - h0);
    await wait(200); h0 = hand(0); moveInst(big.uid, 0, 'battlefield'); await settle();
    ok('…a big one does not', hand(0) === h0 - 1);

    // --- lands from the graveyard, flash for everything, "can't cast during your turn" ---
    game();
    const gl = give(forest, 0, 'graveyard');
    ok('a land in the graveyard is not playable by itself', !playableNow(gl, 0, 'graveyard'));
    put(mk('Crucible of Worlds', 'Artifact', '{3}', 'You may play lands from your graveyard.'), 0); render();
    ok('with Crucible of Worlds it is', playableNow(gl, 0, 'graveyard'));
    await playCard(findInst(gl.uid)); await wait(200);
    ok('…and playing it uses the land for the turn', zoneOf(gl) === 'battlefield' && G.players[0].landsPlayed === 1);
    game();
    const fl = give(bear()); G.active = 1; G.phase = 'main1';
    await playCard(findInst(fl.uid)); await wait(300);
    ok('a creature can\'t be cast on another player\'s turn', zoneOf(fl) === 'hand');
    put(mk('Vedalken Orrery', 'Artifact', '{4}', 'You may cast spells as though they had flash.'), 0);
    await playCard(findInst(fl.uid)); await wait(500);
    ok('…unless Vedalken Orrery gives everything flash', zoneOf(fl) === 'stack' || zoneOf(fl) === 'battlefield', zoneOf(fl));
    await settle();
    put(mk('Grand Abolisher', 'Creature — Human Cleric', '{W}{W}', 'During your turn, your opponents can\'t cast spells or activate abilities of artifacts, creatures, or enchantments.\nYour opponents can\'t cast spells during your turn.', '2/2'), 1);
    const fl2 = give(bear());
    await playCard(findInst(fl2.uid)); await wait(300);
    ok('Grand Abolisher: opponents can\'t cast spells during its controller\'s turn', zoneOf(fl2) === 'hand' && !playableNow(fl2, 0, 'hand'));
    G.active = 0; await playCard(findInst(fl2.uid)); await wait(300);
    ok('…but can on their own turn', zoneOf(fl2) !== 'hand'); await settle();

    // --- additional costs ---
    game();
    const rites = () => mk('Village Rites', 'Instant', '{G}', 'As an additional cost to cast this spell, sacrifice a creature.\nDraw two cards.', '', 1);
    const r0 = give(rites());
    await playCard(findInst(r0.uid)); await wait(300);
    ok('Village Rites can\'t be cast with no creature to sacrifice', zoneOf(r0) === 'hand');
    const small = put(mk('Goat', 'Creature — Goat', '{W}', '', '0/1', 1), 0), fat = put(mk('Ogre', 'Creature — Ogre', '{3}', '', '4/4', 4), 0);
    h0 = hand(0);
    await cast(r0, 'Goat');
    ok('…with one: the chosen creature is sacrificed and two cards are drawn', zoneOf(small) === 'graveyard' && zoneOf(fat) === 'battlefield' && hand(0) === h0 - 1 + 2, `${zoneOf(small)} ${hand(0) - h0} ${byHand()}`);
    const fling = give(mk('Fling', 'Instant', '{G}{G}', 'As an additional cost to cast this spell, sacrifice a creature.\nFling deals damage equal to the sacrificed creature\'s power to any target.', '', 2));
    await cast(fling, 'P1');
    ok('Fling: sacrificing the 4/4 deals 4 damage', zoneOf(fat) === 'graveyard' && life(1) === 36, `${zoneOf(fat)} ${life(1)} ${byHand()}`);
    const thrill = give(mk('Thrill of Possibility', 'Instant', '{1}{G}', 'As an additional cost to cast this spell, discard a card.\nDraw two cards.', '', 2));
    h0 = hand(0); const g0 = G.players[0].z.graveyard.length;
    await cast(thrill);
    ok('Thrill of Possibility: discards another card, then draws two', hand(0) === h0 - 2 + 2 && G.players[0].z.graveyard.length === g0 + 2 && zoneOf(thrill) === 'graveyard', `${hand(0) - h0} ${G.players[0].z.graveyard.length - g0}`);
    ok('the extra-cost line is no longer left "by hand"', !byHand(), byHand());

    // --- playing from exile ---
    game();
    put(mk('Wild-Magic Thing', 'Enchantment', '{1}', 'Whenever you play a land from exile or cast a spell from exile, you gain 2 life.'), 0);
    const src = put(mk('Outpost Siege', 'Enchantment', '{3}{R}', 'At the beginning of your upkeep, exile the top card of your library. Until end of turn, you may play that card.'), 0);
    const topLand = give(forest, 0, 'library');
    await runTrigger(src, 0, 'exile the top card of your library. Until end of turn, you may play that card.'); await settle(); render();
    ok('"Exile the top card of your library. You may play it this turn": it is exiled and marked playable', zoneOf(topLand) === 'exile' && mayPlay(topLand, 0) && !byHand(), `${zoneOf(topLand)} ${byHand()}`);
    ok('…it waits next to the hand', !!document.querySelector(`#table .ci.mayplay[data-uid="${topLand.uid}"]`));
    ok('…and is playable now', playableNow(topLand, 0, 'exile'));
    await playCard(findInst(topLand.uid)); await settle();
    ok('…playing the land from exile works and "play a land from exile" triggers', zoneOf(topLand) === 'battlefield' && life(0) === 42, `${zoneOf(topLand)} ${life(0)}`);
    const topBear = give(bear(), 0, 'library');
    await runTrigger(src, 0, 'Exile the top card of your library. You may play it this turn.'); await settle();
    await cast(topBear);
    ok('…a spell can be cast from exile too', zoneOf(topBear) === 'battlefield' && life(0) === 44, `${zoneOf(topBear)} ${life(0)}`);
    const t3 = give(bear(), 0, 'library'), t4 = give(bear(), 0, 'library');
    await runTrigger(src, 0, 'Exile the top two cards of your library. Until the end of your next turn, you may play those cards.'); await settle();
    ok('two cards "until the end of your next turn"', mayPlay(t3, 0) && mayPlay(t4, 0) && t3.mp.next === 1);
    const t5 = give(bear(), 0, 'library');
    await runTrigger(src, 0, 'Exile the top card of your library. You may play it this turn.'); await settle();
    while (G.players[0].z.hand.length > 7) G.players[0].z.hand.pop();
    endTurn(); await wait(200);
    ok('at end of turn "this turn" runs out, "until your next turn" stays', !t5.mp && mayPlay(t3, 0) && zoneOf(t5) === 'exile');
    while (G.players[1].z.hand.length > 7) G.players[1].z.hand.pop();
    G.phase = 'main1'; endTurn(); await wait(200); await settle();
    ok('…still there on my next turn', G.active === 0 && mayPlay(t3, 0), `${G.active}`);
    while (G.players[0].z.hand.length > 7) G.players[0].z.hand.pop();
    G.phase = 'main1'; endTurn(); await wait(200);
    ok('…and gone when that turn ends', !t3.mp);
    ok('Cait Sith: "scry 1, then exile the top card of your library. You may play that card this turn." is understood', !effectProgram('scry 1, then exile the top card of your library. You may play that card this turn.').manual.length);

    // --- small effects ---
    game();
    const lib = [give(mk('C', 'Sorcery', '{1}', ''), 0, 'library'), give(mk('B', 'Sorcery', '{1}', ''), 0, 'library'), give(mk('A', 'Sorcery', '{1}', ''), 0, 'library')];
    picks = ['C', 'B'];
    await runTrigger(src, 0, 'Look at the top three cards of your library, then put them back in any order.'); await settle();
    ok('"Look at the top three cards, then put them back in any order"', G.players[0].z.library.slice(0, 3).map(x => x.card.name).join('') === 'CBA', G.players[0].z.library.slice(0, 3).map(x => x.card.name).join(''));
    const gy1 = give(forest, 0, 'graveyard'), gy2 = give(forest, 0, 'graveyard'), gy3 = give(bear(), 0, 'graveyard');
    await cast(give(mk('Splendid Reclamation', 'Sorcery', '{3}{G}', 'Return all land cards from your graveyard to the battlefield tapped.', '', 4)));
    ok('Splendid Reclamation returns every land tapped, and nothing else', zoneOf(gy1) === 'battlefield' && zoneOf(gy2) === 'battlefield' && gy1.tapped && zoneOf(gy3) === 'graveyard', byHand());
    const ad = put(mk('Adapter', 'Creature — Mutant', '{1}', '{1}: Adapt 2.', '1/1'), 0);
    await runTrigger(ad, 0, 'Adapt 2.'); await settle(); await runTrigger(ad, 0, 'Adapt 2.'); await settle();
    ok('Adapt 2 gives two counters once, not twice', ad.counters['+1/+1'] === 2, JSON.stringify(ad.counters));
    const weak = put(mk('Weakling', 'Creature — Elf', '{1}', '', '3/1'), 0);
    await runTrigger(ad, 0, 'Bolster 2.'); await settle();
    ok('Bolster 2 goes on the creature with the least toughness', weak.counters['+1/+1'] === 2, JSON.stringify(weak.counters) + byHand());
    ok('"Then shuffle", "This spell can\'t be countered" and a copy of a token are understood', ['Draw a card. Then shuffle.', 'This spell can\'t be countered.\nDraw two cards.', 'Create a token that\'s a copy of target token you control.'].every(t => !effectProgram(t).manual.length), ['Draw a card. Then shuffle.', 'This spell can\'t be countered.\nDraw two cards.', 'Create a token that\'s a copy of target token you control.'].map(t => effectProgram(t).manual.join('/')).join(' ; '));

    // --- the Enduring cycle ---
    game();
    const end = put(mk('Enduring Vitality', 'Enchantment Creature — Elk Glimmer', '{1}{G}{G}', 'Vigilance\nWhen Enduring Vitality dies, if it was a creature, return it to the battlefield under its owner\'s control. It\'s an enchantment. (It\'s not a creature.)', '3/3'), 0);
    moveInst(end.uid, 0, 'graveyard'); await settle();
    ok('Enduring Vitality dies and comes back as an enchantment that is not a creature', zoneOf(end) === 'battlefield' && !isCreature(end) && typeOf(end) === 'Enchantment', `${zoneOf(end)} ${typeOf(end)} ${byHand()}`);
    moveInst(end.uid, 0, 'graveyard'); await settle();
    ok('…destroyed again, it stays in the graveyard', zoneOf(end) === 'graveyard');

    // --- free casting: Torrential Gearhulk and cascade ---
    game();
    const opt = give(mk('Opt-ish', 'Instant', '{U}', 'Draw two cards.', '', 1), 0, 'graveyard');
    const hulk = put(mk('Torrential Gearhulk', 'Artifact Creature — Construct', '{4}{U}{U}', 'Flash\nWhen this creature enters, you may cast target instant card from your graveyard without paying its mana cost. If that spell would be put into your graveyard, exile it instead.', '5/6'), 0);
    h0 = hand(0);
    pickTarget = async (t, c) => c[0]; pickCards = async (t, items) => items.map(i => i.uid);      // "target instant card" is asked for as a target
    fire(hulk, 0, 'etb'); await wait(700); await settle();
    ok('Torrential Gearhulk casts an instant from the graveyard for free, and it is exiled afterwards', hand(0) === h0 + 2 && zoneOf(opt) === 'exile' && G.players[0].z.battlefield.filter(x => /Forest/.test(x.card.name) && x.tapped).length === 0, `${hand(0) - h0} ${zoneOf(opt)} ${byHand()}`);
    game();
    const cHit = give(mk('Small Bear', 'Creature — Bear', '{1}{G}', '', '2/2', 2), 0, 'library'), cBig = give(mk('Huge', 'Creature — Giant', '{5}', '', '6/6', 5), 0, 'library'), cLand = give(forest, 0, 'library');
    const libN = G.players[0].z.library.length;
    await cast(give(mk('Bloodbraid Elf', 'Creature — Elf Berserker', '{2}{G}{G}', 'Haste\nCascade', '3/2', 4)));
    ok('Cascade: the first cheaper nonland card is cast for free', zoneOf(cHit) === 'battlefield', zoneOf(cHit) + ' ' + byHand());
    ok('…what was passed over goes to the bottom of the library', zoneOf(cBig) === 'library' && zoneOf(cLand) === 'library' && G.players[0].z.library.length === libN - 1 && G.players[0].z.library.indexOf(cBig) >= libN - 3, `${zoneOf(cBig)} ${G.players[0].z.library.indexOf(cBig)} of ${G.players[0].z.library.length}`);

    // --- Goblin Guide, changeling, affinity ---
    game();
    const guide = put(mk('Goblin Guide', 'Creature — Goblin Scout', '{R}', 'Haste\nWhenever this creature attacks, defending player reveals the top card of their library. If it\'s a land card, that player puts it into their hand.', '2/2'), 0);
    const h1 = hand(1);
    G.phase = 'attack'; await toggleAttack(guide, 0, 1); nextPhase(); await wait(300); await settle();
    ok('Goblin Guide: the defending player reveals a land and takes it', hand(1) === h1 + 1 && !byHand(), `${hand(1) - h1} ${byHand()}`);
    game();
    put(mk('Cat Lord', 'Creature — Cat', '{2}', 'Other Cats you control get +1/+1.', '2/2'), 0);
    const mimic = put(mk('Mimic', 'Creature — Shapeshifter', '{1}', 'Changeling', '1/1'), 0), dog = put(mk('Dog', 'Creature — Dog', '{1}', '', '1/1'), 0);
    ok('a changeling counts as every creature type', pt(mimic, 0).join('/') === '2/2' && pt(dog, 0).join('/') === '1/1', pt(mimic, 0).join('/'));
    put(mk('Bauble', 'Artifact', '{0}', ''), 0); put(mk('Bauble', 'Artifact', '{0}', ''), 0);
    const frog = mk('Frogmite', 'Artifact Creature — Frog', '{4}', 'Affinity for artifacts', '2/2', 4);
    ok('Affinity for artifacts: {1} less for each artifact you control', costCut(frog, 0, []).cut === 2, costCut(frog, 0, []).cut);

    // --- second batch ---
    game();
    put(mk('Once Only', 'Enchantment', '{1}', 'Whenever you gain life, draw a card. This ability triggers only once each turn.'), 0);
    h0 = hand(0);
    G.players[0].life += 2; checkState(); await settle(); G.players[0].life += 2; checkState(); await settle();
    ok('"This ability triggers only once each turn" is kept to', hand(0) === h0 + 1 && !byHand(), `${hand(0) - h0} ${byHand()}`);
    game();
    const germ = put(mk('Germ', 'Creature — Germ', '{1}', '', '1/1'), 0);
    put(mk('Skullclamp', 'Artifact — Equipment', '{1}', 'Equipped creature gets +1/-1.\nWhenever equipped creature dies, draw two cards.\nEquip {1}'), 0, { att: germ.uid });
    h0 = hand(0); render(); checkState(); await settle();
    ok('Skullclamp: the equipped 1/1 dies (toughness 0) and two cards are drawn', zoneOf(germ) === 'graveyard' && hand(0) === h0 + 2, `${zoneOf(germ)} ${hand(0) - h0}`);
    game();
    const bs = give(mk('Brainstorm', 'Instant', '{G}', 'Draw three cards, then put two cards from your hand on top of your library in any order.', '', 1));
    h0 = hand(0); const keepA = G.players[0].z.hand[0], keepB = G.players[0].z.hand[1];
    keepA.card = mk('Keep A', 'Sorcery', '{1}', ''); keepB.card = mk('Keep B', 'Sorcery', '{1}', '');
    await cast(bs, 'Keep A', 'Keep B');
    ok('Brainstorm: draw three, then two chosen cards go back on top (the last chosen on top)', hand(0) === h0 - 1 + 3 - 2 && G.players[0].z.library[0] === keepB && G.players[0].z.library[1] === keepA && !byHand(), `${hand(0) - h0} ${G.players[0].z.library.slice(0, 2).map(x => x.card.name)} ${byHand()}`);
    game();
    put(mk('Hardened Scales', 'Enchantment', '{G}', 'If one or more +1/+1 counters would be put on a creature you control, that many plus one +1/+1 counters are put on it instead.'), 0);
    const hs = put(bear(), 0);
    await cast(give(mk('Grow', 'Sorcery', '{G}', 'Put two +1/+1 counters on target creature.', '', 1)), 'Bear');
    ok('Hardened Scales: two counters become three', hs.counters['+1/+1'] === 3, JSON.stringify(hs.counters));
    put(mk('Branching Evolution', 'Enchantment', '{2}{G}', 'If one or more +1/+1 counters would be put on a creature you control, twice that many +1/+1 counters are put on that creature instead.'), 0);
    await cast(give(mk('Grow', 'Sorcery', '{G}', 'Put two +1/+1 counters on target creature.', '', 1)), 'Bear');
    ok('…and with Branching Evolution too: two become six (plus one first, then doubled: the order is its controller\'s to choose)', hs.counters['+1/+1'] === 9, JSON.stringify(hs.counters));
    game();
    put(mk('Boon Reflection', 'Enchantment', '{4}{W}', 'If you would gain life, you gain twice that much life instead.'), 0);
    await cast(give(mk('Heal', 'Sorcery', '{G}', 'You gain 3 life.', '', 1)));
    ok('Boon Reflection: gaining 3 life gains 6', life(0) === 46, life(0));
    game();
    put(mk('Courser of Kruphix', 'Enchantment Creature — Centaur', '{1}{G}{G}', 'Play with the top card of your library revealed.\nYou may play lands from the top of your library.\nLandfall — Whenever a land you control enters, you gain 1 life.', '2/4'), 0);
    const tl = give(forest, 0, 'library'); render();
    ok('Courser of Kruphix: a land on top of the library is shown by the hand and can be played', !!document.querySelector(`#table .ci.mayplay[data-uid="${tl.uid}"]`) && topPlay(tl, 0) && playableNow(tl, 0, 'library'));
    await playCard(findInst(tl.uid)); await settle();
    ok('…playing it from there works (and Landfall sees it)', zoneOf(tl) === 'battlefield' && life(0) === 41, `${zoneOf(tl)} ${life(0)}`);
    const tb = give(bear(), 0, 'library'); render();
    ok('…a creature on top is shown but can only be looked at', !!document.querySelector(`#table .ci.mayplay.lookonly[data-uid="${tb.uid}"]`) && !topPlay(tb, 0));
    put(mk('Vizier of the Menagerie', 'Creature — Naga Cleric', '{3}{G}', 'You may look at the top card of your library any time.\nYou may cast creature spells from the top of your library.', '3/4'), 0); render();
    ok('…until Vizier of the Menagerie lets creature spells be cast from there', topPlay(tb, 0));
    await cast(tb);
    ok('…and it is cast from the library', zoneOf(tb) === 'battlefield');
    game();
    put(mk('Destiny Spinner', 'Enchantment Creature — Human', '{1}{G}', 'Creature and enchantment spells you control can\'t be countered.\nSpells you control can\'t be countered.', '2/3'), 0);
    const safe = give(bear()); await playCard(findInst(safe.uid)); await wait(300);
    counterSpell(safe.uid, 'Test');
    ok('"Spells you control can\'t be countered" protects a spell on the stack', zoneOf(safe) === 'stack'); await settle();
    game();
    put(mk('Authority of the Consuls', 'Enchantment', '{W}', 'Creatures your opponents control enter tapped.\nWhenever a creature an opponent controls enters, you gain 1 life.'), 1);
    const tapped = give(bear()), mine = give(forest);
    moveInst(tapped.uid, 0, 'battlefield'); moveInst(mine.uid, 0, 'battlefield'); await settle();
    ok('Authority of the Consuls: an opponent\'s creature enters tapped (their land does not) and its controller gains 1', tapped.tapped === true && !mine.tapped && life(1) === 41, `${tapped.tapped} ${mine.tapped} ${life(1)}`);
    game();
    const elf = put(mk('Elf', 'Creature — Elf', '{G}', '', '1/1'), 0), orc = put(mk('Orc', 'Creature — Orc', '{R}', '', '1/1'), 0);
    elf.card.mana = '{G}'; orc.card.mana = '{R}';
    put(mk('Vanquisher\'s Banner', 'Artifact', '{5}', 'As this artifact enters, choose a creature type.\nCreatures you control of the chosen type get +1/+1.'), 0, { chosen: 'Elf' });
    render();
    ok('Vanquisher\'s Banner: only creatures of the chosen type get +1/+1', pt(elf, 0).join('/') === '2/2' && pt(orc, 0).join('/') === '1/1', `${pt(elf, 0)} ${pt(orc, 0)}`);
    const sun = give(mk('Caged Sun', 'Artifact', '{6}', 'As this artifact enters, choose a color.\nCreatures you control of the chosen color get +1/+1.'));
    picks = ['Red']; moveInst(sun.uid, 0, 'battlefield'); await wait(300); render();
    ok('Caged Sun: choose a color as it enters; creatures of that color get +1/+1', sun.chosenCol === 'red' && pt(orc, 0).join('/') === '2/2' && pt(elf, 0).join('/') === '2/2', `${sun.chosenCol} ${pt(orc, 0)} ${pt(elf, 0)}`);
    game();
    give(bear(), 1, 'graveyard'); const h00 = hand(0);
    G.players[1].z.hand.length = 3;
    await cast(give(mk('Windfall', 'Sorcery', '{G}', 'Each player discards their hand, then draws cards equal to the greatest number of cards a player discarded this way.', '', 1)));
    ok('Windfall: everyone discards and draws as many as the biggest hand', hand(0) === h00 && hand(1) === h00, `${hand(0)} ${hand(1)} ${h00}`);
    await cast(give(mk('Relic', 'Sorcery', '{G}', 'Exile all graveyards.', '', 1)));
    ok('"Exile all graveyards"', G.players.every(q => q.z.graveyard.length <= 1) && G.players[1].z.exile.length >= 4, `${G.players.map(q => q.z.graveyard.length)} ${G.players[1].z.exile.length}`);

    // --- third batch (from the second round of bot games) ---
    game();
    const healer = put(mk('Healer', 'Creature — Cleric', '{1}{W}', 'When this creature enters, you gain 2 life.', '1/1'), 0, { counters: { '+1/+1': 1 } });
    await cast(give(mk('Ephemerate', 'Instant', '{G}', 'Exile target creature you control, then return it to the battlefield under its owner\'s control.', '', 1)), 'Healer');
    ok('Ephemerate: the creature leaves and comes back (its "enters" ability happens again, counters are gone)', zoneOf(healer) === 'battlefield' && life(0) === 42 && !healer.counters['+1/+1'] && !byHand(), `${zoneOf(healer)} ${life(0)} ${JSON.stringify(healer.counters)} ${byHand()}`);
    const host = put(bear(), 0);
    const growth = put(mk('Hydra\'s Growth', 'Enchantment — Aura', '{G}', 'Enchant creature\nAt the beginning of your upkeep, put a +1/+1 counter on enchanted creature.'), 0, { att: host.uid });
    await runTrigger(growth, 0, 'put a +1/+1 counter on enchanted creature.'); await settle();
    ok('"…on enchanted creature" means the creature the Aura is on', host.counters['+1/+1'] === 1 && !byHand(), JSON.stringify(host.counters) + byHand());
    const vault = put(mk('Mana Vault', 'Artifact', '{1}', 'At the beginning of your upkeep, if this artifact is tapped, it deals 1 damage to you.'), 0, { tapped: true });
    await runTrigger(vault, 0, 'if this artifact is tapped, it deals 1 damage to you.'); await settle();
    vault.tapped = false; await runTrigger(vault, 0, 'if this artifact is tapped, it deals 1 damage to you.'); await settle();
    ok('Mana Vault hurts only while it is tapped', life(0) === 41 && !byHand(), `${life(0)} ${byHand()}`);
    ok('"tap target creature defending player controls" is understood', !effectProgram('Tap target creature defending player controls.').manual.length);
  } catch (e) { out.push('EXCEPTION ' + e.message + '\n' + (e.stack || '')); }
  document.body.insertAdjacentHTML('beforeend', '<pre id="testout">' + esc(out.concat(window.__errs.map(e => 'ERROR ' + e)).join('\n')) + '\nEND</pre>');
}, 1500));
