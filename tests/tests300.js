// Auto-pass ("Auto-pass when I can't respond") and step skipping use the same test as the glow on the screen:
// what can be cast for another cost, with a cost reducer or with flash from elsewhere stops the game for you,
// and so do cycling and flashback; a mana rock or mana creature alone does not.
// Run with:  bash run.sh tests300.js
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const mk = (name, type, mana, text, pt) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '' });
    const forest = mk('Forest', 'Basic Land — Forest', '', '({T}: Add {G}.)');
    const bear = mk('Test Bear', 'Creature — Bear', '{1}{G}', '', '2/2');
    const rock = mk('Test Rock', 'Artifact', '{1}', '{T}: Add {C}{C}.'), elf = mk('Test Elf', 'Creature — Elf', '{G}', '{T}: Add {G}.', '1/1');
    const lifecost = mk('Test Lifecost', 'Instant', '{3}{U}{U}', "You may pay 2 life rather than pay this spell's mana cost.\nYou gain 1 life.");
    const tre = mk('Treasure', 'Token Artifact — Treasure', '', '{T}, Sacrifice this artifact: Add one mana of any color.');
    const car = mk('Test Car', 'Artifact — Vehicle', '{2}', 'Crew 1', '3/3');
    G = buildGame([0, 1, 2].map(i => ({ name: 'P' + i, bot: false, entries: [{ card: forest, n: 30, cmdr: false }] })), 40, false);
    const put = (card, p, extra) => { const x = inst(card, p); delete x.sick; Object.assign(x, extra || {}); G.players[p].z.battlefield.push(x); return x; };
    const into = (zone, card, p) => { const x = inst(card, p); G.players[p].z[zone].push(x); return x; };
    const reset = p => { const z = G.players[p].z; z.hand.length = 0; z.battlefield.length = 0; z.graveyard.length = 0; z.command.length = 0; };
    const lands = (p, n, tapped) => { for (let i = 0; i < n; i++) put(forest, p, { tapped: !!tapped }); };
    showTab('play'); render();

    // --- your own steps (nothing on the stack): what keeps "Skip steps where I can't do anything" from skipping ---
    G.active = 0; G.phase = 'end';
    reset(0); ok('my end step, nothing at all: nothing to stop for', couldAct(0) === false);
    reset(0); put(rock, 0); ok('my end step, only an untapped mana rock: nothing to stop for', couldAct(0) === false);
    reset(0); put(elf, 0); ok('my end step, only an untapped mana creature: nothing to stop for', couldAct(0) === false);
    reset(0); put(tre, 0); ok('my end step, an untapped Treasure and nothing to spend it on: nothing to stop for', couldAct(0) === false);
    reset(0); put(tre, 0); into('hand', mk('Test Sip', 'Instant', '{G}', 'You gain 2 life.'), 0); ok('my end step, a Treasure and a {G} instant only it could pay for: the game stops for me', couldAct(0) === true);
    G.phase = 'main1'; reset(0); put(rock, 0); ok('my main phase, only a mana rock: nothing I could do', canDoSomething(0) === false);
    reset(0); put(tre, 0); ok('my main phase, a Treasure and nothing to spend it on: nothing I could do', canDoSomething(0) === false); G.phase = 'end';
    reset(0); lands(0, 1); into('hand', mk('Test Sip', 'Instant', '{G}', 'You gain 2 life.'), 0); ok('my end step, a land and a {G} instant: the game stops for me', couldAct(0) === true);
    reset(0); lands(0, 4, true); into('hand', lifecost, 0); ok('my end step, tapped out with an instant I can pay life for: the game stops for me', couldAct(0) === true);
    reset(0); put(car, 0); put(bear, 0); ok('my end step, a Vehicle I could crew: the game stops for me, as before', couldAct(0) === true);
    reset(0); lands(0, 2); into('hand', bear, 0); ok('my end step, a creature spell I could only cast in my main phase: nothing to stop for', couldAct(0) === false);

    // --- answering a spell: P0 casts a Bear, the others are asked in turn ---
    reset(0); G.phase = 'main1'; lands(0, 4);
    const b = into('hand', bear, 0); render();
    $('#autoPass').checked = false;
    await Promise.race([playCard(findInst(b.uid)), wait(2500)]);
    $('#autoPass').checked = true;
    ok('the Bear is on the stack and P1 is asked first', stackItems().length === 1 && prioSeat() === 1, stackItems().length + ' ' + prioSeat());
    const asks = () => canRespond(1);
    reset(1); ok('nothing at all: passed for me', asks() === false);
    reset(1); lands(1, 3); ok('three untapped lands and no cards: passed for me', asks() === false);
    reset(1); put(rock, 1); ok('only an untapped mana rock: passed for me (there is nothing to spend the mana on)', asks() === false);
    reset(1); put(elf, 1); ok('only an untapped mana creature: passed for me', asks() === false);
    reset(1); put(tre, 1); ok('an untapped Treasure and nothing to spend it on: passed for me', asks() === false);
    reset(1); put(tre, 1); into('hand', mk('Test Sip', 'Instant', '{G}', 'You gain 2 life.'), 1); ok('a Treasure and a {G} instant only it could pay for: I am asked', asks() === true);
    reset(1); lands(1, 2); into('hand', bear, 1); ok('lands and a creature spell with no flash: passed for me', asks() === false);
    reset(1); lands(1, 1); { const x = into('hand', mk('Test Sip', 'Instant', '{G}', 'You gain 2 life.'), 1); ok('a land and a {G} instant: I am asked', asks() === true && playableNow(x, 1, 'hand')); }
    reset(1); { const x = into('hand', mk('Test Sip', 'Instant', '{G}', 'You gain 2 life.'), 1); ok('the same instant with no mana: passed for me', asks() === false && !playableNow(x, 1, 'hand')); }
    reset(1); lands(1, 4, true); { const x = into('hand', lifecost, 1); ok('tapped out, an instant I can pay 2 life for instead: I am asked', asks() === true && playableNow(x, 1, 'hand')); }
    reset(1); lands(1, 4, true); { const x = into('hand', mk('Test Freebie', 'Instant', '{2}{G}', "If you control a Forest, you may cast this spell without paying its mana cost.\nYou gain 1 life."), 1); ok('tapped out, an instant that is free with a Forest: I am asked', asks() === true && playableNow(x, 1, 'hand')); }
    reset(1); lands(1, 1); into('graveyard', mk('Test Echo', 'Instant', '{4}{G}', 'You gain 1 life.\nFlashback {G}'), 1); ok('a land and an instant with flashback {G} in my graveyard: I am asked', asks() === true);
    reset(1); lands(1, 1, true); into('graveyard', mk('Test Echo', 'Instant', '{4}{G}', 'You gain 1 life.\nFlashback {G}'), 1); ok('the same with the land tapped: passed for me', asks() === false);
    reset(1); lands(1, 1); into('graveyard', mk('Test Slow Echo', 'Sorcery', '{4}{G}', 'You gain 1 life.\nFlashback {G}'), 1); ok('a sorcery with flashback is no answer: passed for me', asks() === false);
    reset(1); put(mk('Test Altar', 'Artifact', '{1}', 'Sacrifice a creature: You gain 1 life.'), 1); put(bear, 1); ok('a sacrifice outlet and a creature: I am asked', asks() === true);
    reset(1); lands(1, 1); into('hand', mk('Test Cycler', 'Creature — Beast', '{5}{G}', 'Cycling {G}', '5/5'), 1); ok('a land and a card with cycling {G}: I am asked', asks() === true);
    reset(1); into('hand', mk('Test Cycler', 'Creature — Beast', '{5}{G}', 'Cycling {G}', '5/5'), 1); ok('cycling I cannot pay for: passed for me', asks() === false);
    reset(1); lands(1, 1); { const x = inst(mk('Test Flash Boss', 'Legendary Creature — Elf', '{G}', 'Flash', '1/1'), 1); x.cmdr = true; G.players[1].z.command.push(x); ok('a land and a commander with flash in the command zone: I am asked', asks() === true && playableNow(x, 1, 'command')); }
    reset(1); lands(1, 1); put(mk('Test Prism', 'Artifact', '{2}', 'Instant spells you cast cost {1} less to cast.'), 1); { const x = into('hand', mk('Test Bigsip', 'Instant', '{1}{G}', 'You gain 3 life.'), 1); ok('one land, a {1}{G} instant and a cost reducer: I am asked', asks() === true && playableNow(x, 1, 'hand')); }
    reset(1); lands(1, 2); into('hand', mk('Test Ambusher', 'Creature — Cat', '{1}{G}', 'Flash', '2/2'), 1); ok('two lands and a creature with flash: I am asked', asks() === true);
    reset(1); lands(1, 2); put(mk('Test Orrery', 'Artifact', '{4}', 'You may cast spells as though they had flash.'), 1); into('hand', bear, 1); ok('two lands and a creature given flash by a permanent: I am asked', asks() === true);
    reset(1); lands(1, 2); put(mk('Test Pinger', 'Creature — Wizard', '{1}{R}', '{T}: Test Pinger deals 1 damage to any target.', '1/1'), 1); ok('an untapped creature with a tap ability: I am asked', asks() === true);
    reset(1); put(car, 1); put(bear, 1); ok('a Vehicle I could crew is no answer to a spell: passed for me', asks() === false);
    $('#autoPass').checked = false;
    reset(1); ok('with auto-pass switched off I am always asked', asks() === true);
    $('#autoPass').checked = true;
    G.players[1].bot = true; ok('a bot is never asked through this', asks() === false); G.players[1].bot = false;
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
