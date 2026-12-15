// More triggers (attacks, draws, deaths), choices as a card enters, more effects, crew, eternalize, rule-benders,
// emotes and the end-of-game card. Real card wordings.   Run with:  bash run.sh tests23.js 300000
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const settle = async () => { for (let i = 0; i < 80 && (stackItems().length || resolving || tickBusy); i++) await wait(250); await wait(100); };
  let picks = [], texts = [];
  pickOption = async (title, labels) => { const want = picks.shift(); if (want == null) return 0; if (typeof want === 'number') return want; const i = labels.findIndex(l => l.includes(want)); return i < 0 ? null : i; };
  confirmBox = async () => true; askText = async (t, d) => texts.length ? texts.shift() : d;
  try {
    const mk = (name, type, mana, text, pt) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: ((mana || '').match(/\{/g) || []).length, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '' });
    const mountain = mk('Mountain', 'Basic Land — Mountain', '', '({T}: Add {R}.)');
    const put = (card, p, extra) => { const x = inst(card, p); delete x.sick; Object.assign(x, extra || {}); G.players[p].z.battlefield.push(x); return x; };
    const give = (card, p = 0) => { const x = inst(card, p); G.players[p].z.hand.push(x); return x; };
    const fresh = (lands = 8, seats = 3) => { G = buildGame([...Array(seats).keys()].map(i => ({ name: 'P' + i, bot: false, entries: [{ card: mountain, n: 30, cmdr: false }] })), 40, false); for (let i = 0; i < lands; i++) put(mountain, 0); G.active = 0; G.phase = 'main1'; picks = []; texts = []; render(); };
    const cast = async (x, ...p) => { picks = p; await playCard(findInst(x.uid)); await wait(700); await settle(); };
    const swing = async (x, def) => { G.phase = 'attack'; await toggleAttack(x, 0, def); nextPhase(); await wait(300); await settle(); };
    const bf = (p, name) => G.players[p].z.battlefield.filter(x => x.card.name === name);
    const hand = (p = 0) => G.players[p].z.hand.length;
    const byHand = () => G.log.filter(l => /by hand/i.test(l.msg)).map(l => l.msg);
    const dragon = (n = 'Test Dragon') => mk(n, 'Creature — Dragon', '{4}{R}', 'Flying', '4/4');

    // ---- attack watchers
    fresh();
    put(mk('Dragon Lord', 'Enchantment', '{2}{R}', 'Whenever a Dragon you control attacks, create a 1/1 red Goblin creature token.'), 0);
    const d1 = put(dragon(), 0), bear = put(mk('Bear', 'Creature — Bear', '{1}{G}', '', '2/2'), 0);
    await swing(d1, 1);
    ok('"Whenever a Dragon you control attacks": my Dragon attacking makes a token', bf(0, 'Goblin').length === 1, bf(0, 'Goblin').length);
    endCombat(); G.phase = 'main1'; G.players[0].z.battlefield.forEach(x => { x.tapped = false; });
    await swing(bear, 1);
    ok('…a Bear attacking does not', bf(0, 'Goblin').length === 1, bf(0, 'Goblin').length);
    fresh();
    const kn = put(mk('Knight', 'Creature — Knight', '{1}{W}', '', '2/2'), 0);
    put(mk('Sword of Tests', 'Artifact — Equipment', '{2}', 'Equipped creature gets +1/+1.\nWhenever equipped creature attacks, you gain 2 life.\nEquip {1}'), 0, { att: kn.uid });
    await swing(kn, 1);
    ok('"Whenever equipped creature attacks": gains me 2 life', G.players[0].life === 42, G.players[0].life);
    fresh();
    const both = give(mk('Herald', 'Creature — Angel', '{2}', 'Whenever this creature enters or attacks, you gain 1 life.', '2/2'));
    await cast(both);
    ok('"enters or attacks": triggers on entering', G.players[0].life === 41, G.players[0].life);
    delete both.sick; await swing(both, 1);
    ok('…and again on attacking', G.players[0].life === 42, G.players[0].life);
    fresh();
    const lone = put(mk('Lone', 'Creature — Soldier', '{W}', '', '1/1'), 0); put(mk('Noble', 'Creature — Human Knight', '{W}', 'Exalted', '1/1'), 0); put(mk('Noble Two', 'Creature — Human Knight', '{W}', 'Flying, exalted', '1/1'), 0);
    await swing(lone, 1);
    ok('Exalted: a creature attacking alone gets +1/+1 for each instance', pt(lone, 0).join('/') === '3/3', pt(lone, 0).join('/'));

    // ---- "When this Equipment / Aura enters"
    fresh();
    await cast(give(mk('Fresh Blade', 'Artifact — Equipment', '{1}', 'When this Equipment enters, draw a card.\nEquip {1}')));
    ok('"When this Equipment enters" triggers', hand() === 8 + 0 || G.log.some(l => /Fresh Blade.*trigger goes on the stack/.test(l.msg)), G.log.slice(-4).map(l => l.msg).join('|'));

    // ---- draw watchers
    fresh();
    put(mk('Sheoldred-ish', 'Creature — Praetor', '{2}{B}{B}', 'Whenever you draw a card, you gain 2 life.\nWhenever an opponent draws a card, they lose 2 life.', '4/5'), 0);
    G.draws = null;                                   // the card drawn as the turn began is not part of this
    draw(0, 1); await settle();
    ok('"Whenever you draw a card": gains 2 life', G.players[0].life === 42, G.players[0].life);
    put(mk('Second Draw', 'Enchantment', '{U}', 'Whenever you draw your second card each turn, create a 1/1 blue Bird creature token with flying.'), 0);
    draw(0, 1); await settle();
    ok('"your second card each turn" triggers on the second draw', bf(0, 'Bird').length === 1 && G.players[0].life === 44, `${bf(0, 'Bird').length} ${G.players[0].life}`);
    draw(0, 1); await settle();
    ok('…and not on the third', bf(0, 'Bird').length === 1);

    // ---- death watchers
    fresh();
    put(mk('Blood Artist-ish', 'Creature — Vampire', '{1}{B}', 'Whenever another creature you control dies, you gain 1 life.', '0/1'), 0);
    const goner = put(mk('Goner', 'Creature — Rat', '{B}', '', '1/1'), 0), theirs = put(mk('Theirs', 'Creature — Rat', '{B}', '', '1/1'), 1);
    moveInst(goner.uid, 0, 'graveyard'); await settle();
    ok('"Whenever another creature you control dies": my creature dying gains 1 life', G.players[0].life === 41, G.players[0].life);
    moveInst(theirs.uid, 1, 'graveyard'); await settle();
    ok('…an opponent\'s creature dying does not', G.players[0].life === 41, G.players[0].life);
    fresh();
    put(mk('Cat Mourner', 'Enchantment', '{W}', 'Whenever one or more other Cats you control die, draw a card.'), 0);
    const c1 = put(mk('Cat A', 'Creature — Cat', '{W}', '', '1/1'), 0), c2 = put(mk('Cat B', 'Creature — Cat', '{W}', '', '1/1'), 0);
    let h = hand(); together(() => { moveInst(c1.uid, 0, 'graveyard'); moveInst(c2.uid, 0, 'graveyard'); }); await settle();
    ok('"one or more other Cats you control die": two dying together draw one card', hand() === h + 1, hand() - h);
    fresh();
    put(mk('Pride Leader', 'Creature — Cat', '{W}', 'Whenever this creature or another Cat you control enters, you gain 1 life.', '2/2'), 0);
    await cast(give(mk('Kitten', 'Creature — Cat', '{1}', '', '1/1')));
    await cast(give(mk('Pup', 'Creature — Dog', '{1}', '', '1/1')));
    ok('"this creature or another Cat you control enters": a Cat triggers it, a Dog does not', G.players[0].life === 41, G.players[0].life);

    // ---- choose a creature type
    fresh();
    for (let i = 0; i < 3; i++) give(dragon('Hand Dragon ' + i));
    const hornC = mk('Herald\'s Horn', 'Artifact', '{3}', 'As this artifact enters, choose a creature type.\nCreature spells you cast of the chosen type cost {1} less to cast.\nAt the beginning of your upkeep, look at the top card of your library. If it\'s a creature card of the chosen type, you may reveal it and put it into your hand.');
    texts = ['Dragon'];
    const horn = give(hornC); await cast(horn); await wait(200);
    ok('Herald\'s Horn asks for a creature type and remembers it', horn.chosen === 'Dragon', horn.chosen);
    G.players[0].z.battlefield.forEach(x => { x.tapped = false; });
    const dr = G.players[0].z.hand.find(x => /Hand Dragon/.test(x.card.name)); await cast(dr);
    ok('…Dragon spells then cost {1} less', G.players[0].z.battlefield.filter(x => x.card.name === 'Mountain' && x.tapped).length === 4, G.players[0].z.battlefield.filter(x => x.card.name === 'Mountain' && x.tapped).length + ' ' + JSON.stringify([costCut(dr.card, 0, []), horn.chosen, trigLines(horn.card)]));
    G.players[0].z.library.unshift(inst(dragon('Top Dragon'), 0)); h = hand();
    fire(horn, 0, 'upkeepMine'); render(); await settle();
    ok('…at upkeep a Dragon on top of the library goes to my hand', G.players[0].z.hand.some(x => x.card.name === 'Top Dragon'), byHand().join('|'));
    G.players[0].z.library.unshift(inst(mk('Top Bear', 'Creature — Bear', '{1}{G}', '', '2/2'), 0));
    fire(horn, 0, 'upkeepMine'); render(); await settle();
    ok('…a Bear on top stays there', G.players[0].z.library[0].card.name === 'Top Bear');
    fresh();
    picks = ['Dragons'];
    const siege = give(mk('Frontier Siege', 'Enchantment', '{3}', 'As this enchantment enters, choose Khans or Dragons.\n• Khans — At the beginning of your upkeep, you gain 2 life.\n• Dragons — At the beginning of your upkeep, draw a card.'));
    await playCard(findInst(siege.uid)); await wait(700); await settle(); await wait(200);
    ok('"choose Khans or Dragons" asks and remembers', siege.chosenMode === 'Dragons', siege.chosenMode + ' ' + findInst(siege.uid).zone + ' ' + JSON.stringify(G.log.slice(-4).map(l => l.msg)));
    h = hand(); fire(siege, 0, 'upkeepMine'); render(); await settle();
    ok('…only the chosen mode\'s ability works', hand() === h + 1 && G.players[0].life === 40, `${hand() - h} ${G.players[0].life}`);

    // ---- effects
    fresh();
    const model = put(mk('Model', 'Creature — Golem', '{3}', 'Trample', '3/3'), 1);
    await cast(give(mk('Copy Spell', 'Sorcery', '{R}', 'Create a token that\'s a copy of target creature.')), 'Model');
    ok('"a token that\'s a copy of target creature"', bf(0, 'Model').length === 1 && bf(0, 'Model')[0].token && pt(bf(0, 'Model')[0], 0).join('/') === '3/3');
    fresh();
    const lib = G.players[0].z.library, t1 = inst(mk('Dig A', 'Sorcery', '{R}', ''), 0), t2 = inst(mk('Dig B', 'Sorcery', '{R}', ''), 0), t3 = inst(mk('Dig C', 'Sorcery', '{R}', ''), 0);
    lib.unshift(t3); lib.unshift(t2); lib.unshift(t1);
    await cast(give(mk('Anticipate-ish', 'Instant', '{R}', 'Look at the top three cards of your library. Put one of them into your hand and the rest on the bottom of your library in any order.')), 'Dig B');
    ok('"look at the top three, one into your hand, the rest on the bottom"', G.players[0].z.hand.includes(t2) && lib.slice(-2).includes(t1) && lib.slice(-2).includes(t3));
    fresh();
    const l2 = G.players[0].z.library, found = inst(dragon('Deep Dragon'), 0); l2.splice(2, 0, found);
    await cast(give(mk('Reveal Spell', 'Sorcery', '{R}', 'Reveal cards from the top of your library until you reveal a creature card. Put that card into your hand and the rest on the bottom of your library in a random order.')));
    ok('"reveal until you reveal a creature card"', G.players[0].z.hand.includes(found) && l2.length === 22 - 0 || G.players[0].z.hand.includes(found), l2.length);
    fresh();
    const atk = put(mk('Attacker', 'Creature — Orc', '{R}', '', '3/3'), 0);
    await swing(atk, 1); nextPhase(); await wait(200); nextPhase();          // damage, then main 2
    const life1 = G.players[1].life;
    await cast(give(mk('Relentless-ish', 'Sorcery', '{2}{R}{R}', 'Untap all creatures that attacked this turn. After this main phase, there is an additional combat phase followed by an additional main phase.')));
    ok('"untap all creatures that attacked this turn"', !atk.tapped && life1 === 37, `${atk.tapped} ${life1}`);
    nextPhase();
    ok('"additional combat phase": leaving the main phase goes to combat again', phase() === 'attack', phase());
    await toggleAttack(atk, 0, 1); nextPhase(); await wait(200); nextPhase(); await wait(200);
    ok('…the creature attacks a second time this turn', G.players[1].life === 34, G.players[1].life);
    nextPhase(); nextPhase();
    ok('…and after that the turn goes on to the end step as usual', phase() === 'end', phase());
    fresh();
    const mine = put(mk('Mine', 'Creature — Elf', '{G}', '', '1/1'), 0); put(mk('Red Thing', 'Creature — Devil', '{R}', '', '1/1'), 1);
    await cast(give(mk('Gods Willing-ish', 'Instant', '{R}', 'Target creature you control gains protection from the color of your choice until end of turn.')), 'Mine', 'Red');
    ok('"protection from the color of your choice"', protections(mine, 0).includes('red'), protections(mine, 0).join());
    fresh();
    put(mk('Terror of the Peaks', 'Creature — Dragon', '{3}{R}{R}', 'Flying\nSpells your opponents cast that target this creature cost an additional 3 life to cast.\nWhenever another creature you control enters, this creature deals damage equal to that creature\'s power to any target.', '5/4'), 0);
    picks = ['P1'];
    const big = give(mk('Big Guy', 'Creature — Giant', '{3}{R}', '', '6/6')); await playCard(findInst(big.uid)); await wait(700); await settle();
    ok('Terror of the Peaks: a 6/6 entering deals 6 to the chosen target', G.players[1].life === 34, `${G.players[1].life} ${byHand().join('|')}`);
    fresh();
    for (let i = 0; i < 3; i++) give(mountain, 1);
    await cast(give(mk('Wheel-ish', 'Sorcery', '{2}{R}', 'Each player discards their hand, then draws seven cards.')));
    ok('"each player discards their hand, then draws seven cards"', hand(0) === 7 && hand(1) === 7 && G.players[1].z.graveyard.length >= 3, `${hand(0)} ${hand(1)}`);
    fresh();
    const cm = put(mk('Boss', 'Legendary Creature — Human', '{2}', '', '2/2'), 1, { cmdr: true }), gr = put(mk('Grunt', 'Creature — Orc', '{R}', '', '1/1'), 1);
    await cast(give(mk('Cmdr Wrath', 'Sorcery', '{3}{R}', 'Destroy all creatures and planeswalkers except for commanders.')));
    ok('"destroy all creatures … except for commanders"', G.players[1].z.battlefield.includes(cm) && !G.players[1].z.battlefield.includes(gr));
    fresh();
    const cold = put(mk('Cold', 'Creature — Yeti', '{2}', '', '2/2'), 1);
    await cast(give(mk('Frost', 'Instant', '{R}', 'Tap target creature. It doesn\'t untap during its controller\'s next untap step.')), 'Cold');
    ok('"tap it; it doesn\'t untap during its controller\'s next untap step"', cold.tapped && cold.frozen === true && !cold.counters.stun, JSON.stringify(cold.counters) + ' ' + cold.frozen);
    ok('none of these effects was left by hand', !byHand().length, byHand().join(' | '));

    // ---- rule-benders
    fresh();
    put(mk('Doubler', 'Enchantment', '{4}{G}', 'If one or more tokens would be created under your control, twice that many of those tokens are created instead.'), 0);
    await cast(give(mk('Two Goblins', 'Sorcery', '{R}', 'Create two 1/1 red Goblin creature tokens.')));
    ok('token doubling: "create two" makes four', bf(0, 'Goblin').length === 4, bf(0, 'Goblin').length);
    fresh();
    const sure = give(mk('Sure Thing', 'Creature — Wurm', '{R}', 'This spell can\'t be countered.', '6/6'));
    $('#autoPass').checked = false; await playCard(findInst(sure.uid)); await wait(300);
    counterSpell(sure.uid, 'Test Counter');
    ok('"This spell can\'t be countered" stays on the stack', findInst(sure.uid).zone === 'stack');
    $('#autoPass').checked = true; G.passed = [0, 1, 2]; await settle();
    fresh();
    put(mk('Crawlspace-ish', 'Artifact', '{3}', 'No more than one creature can attack you each combat.'), 1);
    const r1 = put(mk('R1', 'Creature — Orc', '{R}', '', '2/2'), 0), r2 = put(mk('R2', 'Creature — Orc', '{R}', '', '2/2'), 0);
    G.phase = 'attack'; await toggleAttack(r1, 0, 1); await toggleAttack(r2, 0, 1);
    ok('"no more than one creature can attack you each combat"', r1.atkP === 1 && r2.atkP == null);

    // ---- crew and eternalize
    fresh();
    const car = put(mk('Test Car', 'Artifact — Vehicle', '{3}', 'Crew 2', '5/4'), 0), pilot = put(mk('Pilot', 'Creature — Human Pilot', '{1}{W}', '', '2/2'), 0);
    ok('a Vehicle is not a creature until crewed', !isCreature(car));
    await activate(findInst(car.uid), abilitiesOf(car.card).find(a => a.kind === 'crew'));
    ok('Crew 2: tapping a 2-power creature makes it a creature this turn', isCreature(car) && pilot.tapped && pt(car, 0).join('/') === '5/4', `${isCreature(car)} ${pilot.tapped}`);
    await swing(car, 1); nextPhase(); await wait(200);
    ok('…it can attack and deal damage', G.players[1].life === 35, G.players[1].life);
    G.players[0].z.hand.length = Math.min(7, G.players[0].z.hand.length);
    nextPhase(); endTurn();
    ok('…and stops being a creature at end of turn', !isCreature(car));
    fresh();
    const et = inst(mk('Old Hero', 'Creature — Human Warrior', '{1}{W}', 'Vigilance\nEternalize {2}{W}{W}', '2/2'), 0); G.players[0].z.graveyard.push(et);
    const eab = abilitiesOf(et.card).find(a => a.kind === 'eternalize');
    ok('Eternalize is offered from the graveyard', !!eab && eab.zone === 'graveyard');
    put(mk('Plains', 'Basic Land — Plains', '', '({T}: Add {W}.)'), 0); put(mk('Plains', 'Basic Land — Plains', '', '({T}: Add {W}.)'), 0);
    await activate(findInst(et.uid), eab);
    const z = bf(0, 'Old Hero')[0];
    ok('…it exiles the card and makes a 4/4 Zombie token copy', findInst(et.uid).zone === 'exile' && !!z && z.token && pt(z, 0).join('/') === '4/4' && /Zombie/.test(z.card.type) && kws(z, 0).has('vigilance'), z && z.card.type);

    // ---- emotes and the end card
    showTab('play'); CHAT.local = []; CHAT.key = null; chatRender();
    const em = document.querySelector('#chatBox [data-emote="Good game"]');
    ok('the chat has one-click emotes', !!em && document.querySelectorAll('#chatBox [data-emote]').length >= 5);
    em.click(); await wait(200);
    ok('clicking one says it', chatList().some(m => m.m === 'Good game'));
    fresh(0, 2); G.players[1].lost = true; checkState(); render(); await wait(200);
    const card = document.getElementById('endCard');
    ok('when the game ends a summary card appears', !!card && card.style.display === 'block' && /wins|Victory/.test(card.textContent) && /turn 1/.test(card.textContent), card && card.textContent.slice(0, 80));
    ok('…it lists every player', /P0/.test(card.textContent) && /P1/.test(card.textContent));
    ok('…and does not block the game window', $('#overlay').style.display !== 'flex');
    card.querySelector('#endClose').click();
    ok('…"Look at the table" closes it', card.style.display === 'none');
  } catch (e) { out.push('EXCEPTION ' + e.message + '\n' + (e.stack || '')); }
  document.body.insertAdjacentHTML('beforeend', '<pre id="testout">' + esc(out.concat(window.__errs.map(e => 'ERROR ' + e)).join('\n')) + '\nEND</pre>');
}, 1500));
