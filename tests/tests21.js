// Card text the game now does by itself: pay-if-you-do, conditions, counted amounts, sacrifices, attack taxes,
// exile-until, modes on permanents, scry buttons. Real card wordings.   Run with:  bash run.sh tests21.js
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const settle = async () => { for (let i = 0; i < 80 && (stackItems().length || resolving || tickBusy); i++) await wait(250); await wait(100); };
  let picks = [], yes = true, many = null, asked = [];
  pickOption = async (title, labels) => { asked.push(title + ' :: ' + labels.map(l => l.replace(/<[^>]+>/g, '')).join(' | ')); const want = picks.shift(); if (want == null) return 0; if (typeof want === 'number') return want; const i = labels.findIndex(l => l.includes(want)); return i < 0 ? null : i; };
  confirmBox = async () => yes; askText = async (t, d) => d;
  pickMany = async (title, labels, checked) => many ? many(labels) : [];
  try {
    const mk = (name, type, mana, text, pt) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '' });
    const forest = mk('Forest', 'Basic Land — Forest', '', '({T}: Add {G}.)');
    const put = (card, p, extra) => { const x = inst(card, p); delete x.sick; Object.assign(x, extra || {}); G.players[p].z.battlefield.push(x); return x; };
    const give = (card, p = 0) => { const x = inst(card, p); G.players[p].z.hand.push(x); return x; };
    const fresh = (lands = 8, seats = 3) => { G = buildGame([...Array(seats).keys()].map(i => ({ name: 'P' + i, bot: false, entries: [{ card: forest, n: 30, cmdr: false }] })), 40, false); for (let i = 0; i < lands; i++) put(forest, 0); G.active = 0; G.phase = 'main1'; picks = []; yes = true; asked = []; render(); };
    const cast = async (x, ...p) => { picks = p; await playCard(findInst(x.uid)); await wait(700); await settle(); };
    const etb = (name, text, cost = '{G}') => mk(name, 'Creature — Elf', cost, text, '1/1');
    const tappedLands = () => G.players[0].z.battlefield.filter(x => x.card.name === 'Forest' && x.tapped).length;
    const bf = (p, name) => G.players[p].z.battlefield.filter(x => x.card.name === name);
    const hand = () => G.players[0].z.hand.length;
    const byHand = () => G.log.filter(l => /by hand/i.test(l.msg)).map(l => l.msg);

    // ---- you may pay {2}. If you do, …
    fresh();
    let h = hand();
    await cast(give(etb('Payer', 'When this creature enters, you may pay {2}. If you do, draw a card.')));
    ok('"you may pay {2}. If you do, draw a card": paying taps 2 more lands and draws', tappedLands() === 3 && hand() === h + 1, `${tappedLands()} ${hand() - h}`);
    fresh(); yes = false; h = hand();
    await cast(give(etb('Payer', 'When this creature enters, you may pay {2}. If you do, draw a card.')));
    ok('…saying no pays nothing and draws nothing', tappedLands() === 1 && hand() === h, `${tappedLands()} ${hand() - h}`);
    fresh(1); h = hand();
    await cast(give(etb('Payer', 'When this creature enters, you may pay {2}. If you do, draw a card.')));
    ok('…with no mana left it cannot be paid', hand() === h && !byHand().length, byHand().join('|'));
    fresh();
    const vault = put(mk('Mana Vault', 'Artifact', '{1}', '{T}: Add {C}{C}{C}.\nThis artifact doesn\'t untap during your untap step.\nAt the beginning of your upkeep, you may pay {4}. If you do, untap this artifact.\nAt the beginning of your draw step, if this artifact is tapped, it deals 1 damage to you.'), 0, { tapped: true });
    fire(vault, 0, 'upkeepMine'); render(); await settle();
    ok('Mana Vault: paying {4} at upkeep untaps it', !vault.tapped && tappedLands() === 4, `${vault.tapped} ${tappedLands()}`);

    // ---- you may sacrifice a land. If you do, search…
    fresh();
    await cast(give(etb('Springbloom Druid', 'When this creature enters, you may sacrifice a land. If you do, search your library for up to two basic land cards, put them onto the battlefield tapped, then shuffle.')), 'Forest', 'Forest', 'Forest');
    ok('Springbloom Druid: sacrifice a land, fetch two tapped', bf(0, 'Forest').length === 9 && G.players[0].z.graveyard.some(x => x.card.name === 'Forest'), bf(0, 'Forest').length);

    // ---- graveyard
    fresh();
    const dead = inst(mk('Lost Spell', 'Sorcery', '{G}', 'Draw a card.'), 0); G.players[0].z.graveyard.push(dead);
    await cast(give(etb('Eternal Witness', 'When Eternal Witness enters, you may return target card from your graveyard to your hand.')), 'Lost Spell');
    ok('Eternal Witness: returns the chosen card from my graveyard to my hand', G.players[0].z.hand.some(x => x.uid === dead.uid), byHand().join('|'));
    fresh();
    const theirDead = inst(mk('Dead Giant', 'Creature — Giant', '{5}', '', '6/6'), 1); G.players[1].z.graveyard.push(theirDead);
    await cast(give(etb('Reanimator', 'When this creature enters, put target creature card from a graveyard onto the battlefield under your control.')), 'Dead Giant');
    ok('"creature card from a graveyard onto the battlefield under your control" takes an opponent\'s', G.players[0].z.battlefield.some(x => x.uid === theirDead.uid));

    // ---- Coiling Oracle
    fresh();
    G.players[0].z.library.unshift(inst(mk('Top Bear', 'Creature — Bear', '{1}{G}', '', '2/2'), 0)); h = hand();
    await cast(give(etb('Coiling Oracle', 'When Coiling Oracle enters, reveal the top card of your library. If it\'s a land card, put it onto the battlefield. Otherwise, put that card into your hand.')));
    ok('Coiling Oracle: a non-land goes to my hand', G.players[0].z.hand.some(x => x.card.name === 'Top Bear'));
    fresh();
    await cast(give(etb('Coiling Oracle', 'When Coiling Oracle enters, reveal the top card of your library. If it\'s a land card, put it onto the battlefield. Otherwise, put that card into your hand.')));
    ok('…a land goes onto the battlefield', bf(0, 'Forest').length === 9, bf(0, 'Forest').length);

    // ---- conditions
    const scuteC = mk('Scute Swarm', 'Creature — Insect', '{2}{G}', 'Landfall — Whenever a land you control enters, create a 1/1 green Insect creature token. If you control six or more lands, create a token that\'s a copy of this creature instead.', '1/1');
    fresh(3); put(scuteC, 0);
    G.players[0].z.hand.push(inst(forest, 0)); await playCard(findInst(G.players[0].z.hand[G.players[0].z.hand.length - 1].uid)); await wait(600); await settle();
    ok('Scute Swarm with 4 lands: a 1/1 Insect token', bf(0, 'Insect').length === 1 && bf(0, 'Scute Swarm').length === 1, `${bf(0, 'Insect').length} ${bf(0, 'Scute Swarm').length}`);
    fresh(5); put(scuteC, 0);
    G.players[0].z.hand.push(inst(forest, 0)); await playCard(findInst(G.players[0].z.hand[G.players[0].z.hand.length - 1].uid)); await wait(600); await settle();
    ok('Scute Swarm with 6 lands: a copy of itself instead', bf(0, 'Insect').length === 0 && bf(0, 'Scute Swarm').length === 2 && bf(0, 'Scute Swarm').some(x => x.token), `${bf(0, 'Insect').length} ${bf(0, 'Scute Swarm').length}`);
    const empathy = 'When this creature enters, draw a card if you control a creature with the greatest power among creatures on the battlefield. Otherwise, put a +1/+1 counter on a creature you control.';
    fresh(); h = hand();
    await cast(give(etb('Empath', empathy)));
    ok('Primal Empathy text: I have the biggest creature, so I draw', hand() === h + 1, hand() - h);
    fresh(); put(mk('Huge', 'Creature — Giant', '', '', '9/9'), 1); h = hand();
    const emp = give(etb('Empath', empathy)); await cast(emp);
    ok('…an opponent has a bigger one: a +1/+1 counter instead of a card', hand() === h && emp.counters['+1/+1'] === 1, `${hand() - h} ${JSON.stringify(emp.counters)}`);
    const mapC = mk('Archaeomancer\'s Map', 'Artifact', '{2}{W}', 'Whenever a land an opponent controls enters, if that player controls more lands than you, you may put a land card from your hand onto the battlefield.');
    fresh(1); put(mapC, 0); give(forest);
    for (let i = 0; i < 2; i++) put(forest, 1);
    G.active = 1; G.players[1].z.hand.push(inst(forest, 1)); await playCard(findInst(G.players[1].z.hand[G.players[1].z.hand.length - 1].uid)); await wait(600); await settle();
    ok('Archaeomancer\'s Map: opponent passes me in lands, I put a land from my hand onto the battlefield', bf(0, 'Forest').length === 2, bf(0, 'Forest').length);

    // ---- counted amounts
    fresh();
    put(mk('Bear', 'Creature — Bear', '', '', '2/2'), 0); put(mk('Bear', 'Creature — Bear', '', '', '2/2'), 0);
    await cast(give(etb('Sally', 'When this creature enters, create X 2/2 red Mutant creature tokens, where X is the number of nontoken creatures you control.')));
    ok('"where X is the number of nontoken creatures you control": 3 creatures, 3 tokens', bf(0, 'Mutant').length === 3, bf(0, 'Mutant').length);
    fresh(5);
    await cast(give(etb('Avenger', 'When this creature enters, create a 0/1 green Plant creature token for each land you control.')));
    ok('"a token for each land you control": 5 lands, 5 Plants', bf(0, 'Plant').length === 5, bf(0, 'Plant').length);
    fresh();
    put(mk('Aetherflux Reservoir', 'Artifact', '{4}', 'Whenever you cast a spell, you gain 1 life for each spell you\'ve cast this turn.\nPay 50 life: This artifact deals 50 damage to any target.'), 0);
    await cast(give(mk('Trinket A', 'Artifact', '{1}', ''))); await cast(give(mk('Trinket B', 'Artifact', '{1}', '')));
    ok('Aetherflux Reservoir: 1 life for the first spell, 2 for the second', G.players[0].life === 43, G.players[0].life + ' ' + JSON.stringify(G.log.slice(-9).map(l => l.msg)));
    fresh(); put(mk('Bear', 'Creature — Bear', '', '', '2/2'), 0); put(mk('Bear', 'Creature — Bear', '', '', '2/2'), 0);
    await cast(give(mk('Count Heal', 'Sorcery', '{G}', 'You gain life equal to the number of creatures you control.')));
    ok('"gain life equal to the number of creatures you control"', G.players[0].life === 42, G.players[0].life);

    // ---- second spell each turn
    fresh(); h = 0;
    put(mk('Second Sight', 'Enchantment', '{U}', 'Whenever you cast your second spell each turn, draw a card.'), 0);
    await cast(give(mk('Trinket A', 'Artifact', '{1}', ''))); const h1 = hand();
    await cast(give(mk('Trinket B', 'Artifact', '{1}', ''))); const h2 = hand();
    await cast(give(mk('Trinket C', 'Artifact', '{1}', ''))); const h3 = hand();
    ok('"your second spell each turn": only the second one draws', h2 === h1 + 1 && h3 === h2, `${h1} ${h2} ${h3}`);

    // ---- sacrifice of their choice, and "if the player can't"
    const wasi = mk('Wasitora, Nekoru Queen', 'Legendary Creature — Cat Dragon', '{2}{B}{R}{G}', 'Flying, trample\nWhenever Wasitora deals combat damage to a player, that player sacrifices a creature of their choice. If the player can\'t, you create a 3/3 black, red, and green Cat Dragon creature token with flying.', '5/4');
    const swing = async (x, def) => { G.phase = 'attack'; await toggleAttack(x, 0, def); nextPhase(); nextPhase(); render(); await settle(); };
    fresh(0, 3); let w = put(wasi, 0); const victim = put(mk('Victim', 'Creature — Goat', '', '', '0/1'), 1, { tapped: true });
    await swing(w, 1);
    ok('Wasitora: the player she hit sacrifices a creature', !findInst(victim.uid) || findInst(victim.uid).zone === 'graveyard', findInst(victim.uid) && findInst(victim.uid).zone);
    ok('…and I get no token', bf(0, 'Cat Dragon').length === 0);
    nextPhase();
    fresh(0, 3); w = put(wasi, 0);
    await swing(w, 2);
    ok('…a player with no creature: I create a 3/3 Cat Dragon with flying', bf(0, 'Cat Dragon').length === 1 && kws(bf(0, 'Cat Dragon')[0], 0).has('flying'), bf(0, 'Cat Dragon').length);
    nextPhase();
    fresh();
    const a1 = put(mk('Weak', 'Creature — Rat', '', '', '1/1'), 1), a2 = put(mk('Strong', 'Creature — Ogre', '{4}', '', '5/5'), 1), b1 = put(mk('Mine', 'Creature — Elf', '', '', '1/1'), 0);
    await cast(give(mk('Edict', 'Sorcery', '{G}', 'Each opponent sacrifices a creature of their choice.')), 'Strong');
    ok('"each opponent sacrifices a creature of their choice": that player chooses which', !G.players[1].z.battlefield.includes(a2) && G.players[1].z.battlefield.includes(a1) && G.players[0].z.battlefield.includes(b1));

    // ---- Propaganda
    fresh(3);
    put(mk('Propaganda', 'Enchantment', '{2}{U}', 'Creatures can\'t attack you unless their controller pays {2} for each creature they control that\'s attacking you.'), 1);
    const at1 = put(mk('Raider A', 'Creature — Orc', '', '', '2/2'), 0), at2 = put(mk('Raider B', 'Creature — Orc', '', '', '2/2'), 0);
    G.phase = 'attack'; await toggleAttack(at1, 0, 1);
    ok('Propaganda: attacking that player costs {2}, paid when the attacker is declared', at1.atkP === 1 && tappedLands() === 2, `${at1.atkP} ${tappedLands()}`);
    await toggleAttack(at2, 0, 1);
    ok('…with only 1 land left the second creature can\'t attack them', at2.atkP == null && tappedLands() === 2, `${at2.atkP} ${tappedLands()}`);
    await toggleAttack(at2, 0, 2);
    ok('…but it can attack another player for free', at2.atkP === 2 && tappedLands() === 2);

    // ---- exile until this leaves
    fresh();
    const prize = put(mk('Prize', 'Artifact', '{3}', ''), 1);
    const jailer = give(etb('Jailer', 'When this creature enters, exile target nonland permanent an opponent controls until this creature leaves the battlefield.'));
    await cast(jailer, 'Prize');
    ok('"exile target … until this leaves the battlefield": it is exiled', findInst(prize.uid).zone === 'exile', findInst(prize.uid).zone);
    moveInst(jailer.uid, 0, 'graveyard'); await wait(100);
    ok('…and comes back to its owner when the creature leaves', findInst(prize.uid).zone === 'battlefield' && findInst(prize.uid).p === 1, findInst(prize.uid).zone);

    // ---- modes on a permanent
    fresh();
    put(mk('Shadrix Silverquill', 'Legendary Creature — Elder Dragon', '{3}{W}{B}', 'Flying, double strike\nAt the beginning of combat on your turn, you may choose two. Each mode must target a different player.\n• Target player creates a 2/1 white and black Inkling creature token with flying.\n• Target player draws a card and loses 1 life.\n• Target player puts a +1/+1 counter on each creature they control.', '2/5'), 0);
    many = labels => [0, 1];
    picks = ['P0', 'P1'];
    const h4 = G.players[1].z.hand.length;
    nextPhase(); await wait(400); await settle();
    ok('Shadrix Silverquill: the modes are offered and two are chosen', bf(0, 'Inkling').length === 1 && kws(bf(0, 'Inkling')[0], 0).has('flying'), `${bf(0, 'Inkling').length} / ${byHand().join('|')}`);
    ok('…the other player draws a card and loses 1 life', G.players[1].z.hand.length === h4 + 1 && G.players[1].life === 39, `${G.players[1].z.hand.length - h4} ${G.players[1].life}`);
    many = null;

    // ---- scry with buttons
    fresh();
    const lib = G.players[0].z.library;
    const c1 = inst(mk('Keep Me', 'Creature — Bear', '{1}{G}', '', '2/2'), 0), c2 = inst(mk('Bottom Me', 'Creature — Bear', '{1}{G}', '', '2/2'), 0);
    lib.unshift(c2); lib.unshift(c1);
    await cast(give(etb('Seer', 'When this creature enters, scry 2.')), 0, 1);
    ok('scry 2: each card is asked about with two buttons', asked.filter(a => /scry 2 — card/.test(a)).length === 2 && asked.some(a => /keep on top \| → put on the bottom/.test(a)), asked.join(' || '));
    ok('…the kept card stays on top and the other goes to the bottom', lib[0] === c1 && lib[lib.length - 1] === c2, `${lib[0].card.name} ${lib[lib.length - 1].card.name}`);
    fresh();
    const lib2 = G.players[0].z.library, s1 = inst(mk('Grave Me', 'Sorcery', '{G}', ''), 0); lib2.unshift(s1);
    await cast(give(etb('Watcher', 'When this creature enters, surveil 1.')), 1);
    ok('surveil 1: "put into your graveyard" moves it there', G.players[0].z.graveyard.includes(s1));
    ok('none of this was left "by hand"', !byHand().length, byHand().join(' | '));
  } catch (e) { out.push('EXCEPTION ' + e.message + '\n' + (e.stack || '')); }
  document.body.insertAdjacentHTML('beforeend', '<pre id="testout">' + esc(out.concat(window.__errs.map(e => 'ERROR ' + e)).join('\n')) + '\nEND</pre>');
}, 1500));
