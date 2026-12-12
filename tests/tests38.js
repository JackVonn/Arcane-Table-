// The pass screen: several people playing on one shared screen.   bash run.sh tests38.js
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const until = async (fn, ms = 8000) => { for (let t = 0; t < ms; t += 100) { if (fn()) return true; await wait(100); } return false; };
  pickOption = async () => 0; confirmBox = async () => true; askText = async (t, d) => d;
  try {
    const mk = (name, type, mana, text, pt) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '' });
    const mountain = mk('Mountain', 'Basic Land — Mountain', '', '({T}: Add {R}.)');
    const gate = () => document.getElementById('passgate');
    const up = () => gate().style.display === 'flex';
    const gtext = () => gate().textContent;
    const seats = list => list.map(s => ({ name: s.name, bot: !!s.bot, entries: [{ card: mountain, n: 30, cmdr: false }] }));
    const trim = p => { const h = G.players[p].z.hand; if (h.length > 7) h.splice(7); };
    showTab('play');
    await wait(200);

    // ---- when the screen is handed over, and when it is not ----
    ok('no game: no pass screen', !up() && !gateNeeded(0));

    G = buildGame(seats([{ name: 'Mike' }, { name: 'Bot 1', bot: true }]), 40, true); render();
    ok('one person and a bot: hands are not hidden at all', G.revealed === true);
    ok('one person and a bot: no screen to pass', !gateNeeded(0) && !up());

    G = buildGame(seats([{ name: 'Mike' }, { name: 'Christian' }]), 40, false); render();
    ok('two people with hiding switched off: no pass screen', !gateNeeded(1) && !up());

    G = buildGame(seats([{ name: 'Mike' }, { name: 'Christian' }]), 40, true); render();
    ok('two people with hiding on: the hand starts hidden', G.revealed === false);
    ok('a pass is wanted for the other seat', gateNeeded(1));
    ok('a finished game is never gated', (G.over = true, !gateNeeded(1)), (G.over = false, ''));

    // ---- the screen itself ----
    passGate(1, 'Christian’s turn begins.');
    ok('it covers the whole window', up() && gate().offsetWidth >= document.documentElement.clientWidth
      && gate().offsetHeight >= document.documentElement.clientHeight);
    ok('it is above everything else', +getComputedStyle(gate()).zIndex >= 9000, getComputedStyle(gate()).zIndex);
    ok('it is not see-through', getComputedStyle(gate()).backgroundImage !== 'none');
    ok('it names the player to pass to', /Christian/.test(gtext()));
    ok('it does not name the player handing it over', !/Mike/.test(gtext()));
    ok('the button is theirs to press', /I'm Christian/.test(document.getElementById('pgGo').textContent));
    ok('the first time it says who starts', /First to play/i.test(gate().querySelector('.pgTo').textContent));

    // ---- confirming it ----
    document.getElementById('pgGo').click();
    await wait(50);
    ok('pressing it puts the screen away', !up() && gate().innerHTML === '');
    ok('and shows that player their own hand', G.viewHand === 1 && G.revealed === true);
    ok('the same player is not asked twice', !gateNeeded(1));
    ok('but the other player is', gateNeeded(0));
    passGate(0, 'x');
    ok('later passes say to hand it over', /Pass the screen to/i.test(gate().querySelector('.pgTo').textContent));
    document.getElementById('pgGo').click(); await wait(50);

    // ---- the turn passing ----
    G = buildGame(seats([{ name: 'Mike' }, { name: 'Christian' }, { name: 'Bot 2', bot: true }]), 40, true); render();
    gateFor = 0; G.viewHand = 0; G.revealed = true; render();          // Mike is holding it and has his hand up
    trim(0); endTurn(); await wait(80);
    ok('ending a turn covers the screen at once', up(), 'active=' + G.active);
    ok('it names whoever is next', /Christian/.test(gtext()));
    ok('the last player\'s hand is put away first', G.revealed === false);
    const hand = document.getElementById('handbar');
    ok('no cards of anyone\'s are left on show behind it', !hand.querySelector('.hand.fan .ci'));
    document.getElementById('pgGo').click(); await wait(80);
    ok('after confirming, the new player sees their hand', G.viewHand === 1 && G.revealed === true && gateFor === 1);

    trim(1); endTurn(); await wait(80);
    ok('a bot\'s turn needs no pass screen', !up() && G.players[G.active].bot, 'active=' + G.active);
    trim(G.active); endTurn(); await wait(80);
    ok('coming back round to a person asks again', up() && /Mike/.test(gtext()), 'active=' + G.active);
    document.getElementById('pgGo').click(); await wait(80);

    // ---- the game waits while the screen is being handed over ----
    passGate(1, 'x');
    ok('the rules engine is held while it is up', String(priorityTick).includes('gateUp()'));
    ok('steps are not skipped while it is up', String(autoStepTick).includes('gateUp()'));
    ok('bots do not move while it is up', String(botTick).includes('gateUp()'));
    const before = JSON.stringify({ a: G.active, t: G.turn, p: G.phase });
    await wait(600);
    ok('nothing moved on by itself', JSON.stringify({ a: G.active, t: G.turn, p: G.phase }) === before);
    document.getElementById('pgGo').click(); await wait(50);

    // ---- the opening hands: the leak this closes ----
    G = buildGame(seats([{ name: 'Mike' }, { name: 'Christian' }]), 40, true); render();
    openMulligans(G);
    mullCheck();
    // Mike goes first, so Christian is asked for his hand first and Mike last: that leaves Mike
    // holding the screen when his turn begins, instead of stranding it with whoever was asked last.
    ok('the first opening hand is gated too', await until(() => up()), 'gate never came up');
    ok('and the hand is not on screen yet', document.getElementById('overlay').style.display !== 'flex');
    ok('the player who does not go first is asked first', /Christian/.test(gtext()) && !/Mike/.test(gtext()), gtext().slice(0, 80));
    document.getElementById('pgGo').click();
    ok('after confirming, their opening hand is shown', await until(() => document.getElementById('overlay').style.display === 'flex'), 'mulligan box never opened');
    ok('it is the right hand', /Christian: your opening hand/.test(document.getElementById('ovBox').textContent));
    document.getElementById('mlKeep').click();
    ok('then the screen is passed before the next opening hand', await until(() => up()), 'second gate never came up');
    ok('and that one names the player who goes first', /Mike/.test(gtext()) && !/Christian/.test(gtext()));
    document.getElementById('pgGo').click();
    ok('the second opening hand follows', await until(() => /Mike: your opening hand/.test(document.getElementById('ovBox').textContent)), 'second hand never shown');
    document.getElementById('mlKeep').click(); await wait(200);
    ok('with everyone kept, no screen is left up', !up());

    // ---- the screen must end up with whoever's turn it is (the bug this fixes) ----
    // Before: the opening hands were asked for in seat order, so the screen was left with the last
    // player asked while it was the first player's turn, and there was no way to hand it back.
    const ovOpen = () => document.getElementById('overlay').style.display === 'flex';
    const startGameOf = async list => {
      gateFor = -1; mullBusy = false; try { closeOverlay(); } catch { } try { gateClose(); } catch { }
      G = buildGame(seats(list), 40, true); openMulligans(G); render();
      const order = [];
      for (let i = 0; i < 40; i++) {
        mullCheck(); await wait(120);
        if (up()) { order.push('pass:' + gate().querySelector('.pgName').textContent); document.getElementById('pgGo').click(); await wait(100); continue; }
        if (ovOpen() && document.getElementById('mlKeep')) { document.getElementById('mlKeep').click(); await wait(100); continue; }
        if (!mullPending()) break;
      }
      return order;
    };

    let order = await startGameOf([{ name: 'Mike' }, { name: 'Christian' }, { name: 'Jack' }]);
    ok('three people: once the opening hands are done the screen is the starting player\'s',
      G.viewHand === G.active && G.active === 0, `shows ${G.viewHand} (${G.players[G.viewHand].name}), turn ${G.active}`);
    ok('and that player can see their hand', G.revealed === true && gateFor === 0);
    ok('the one who goes first is asked for their hand last, so they still hold the screen',
      order.length === 3 && order[2] === 'pass:Mike', order.join(' -> '));
    ok('nobody is left pressing "Show hand"', !document.querySelector('#handbar [data-act="reveal"]'));
    ok('no pass screen is left up', !up());

    // the view keeps following whoever's turn it is, round after round
    const seen = [];
    for (let t = 0; t < 4; t++) {
      trim(G.active); endTurn(); await wait(100);
      if (up()) { document.getElementById('pgGo').click(); await wait(100); }
      seen.push(`${G.players[G.active].name}=>${G.players[G.viewHand].name}`);
    }
    ok('every turn is shown from the view of the player whose turn it is',
      seen.every(s => s.split('=>')[0] === s.split('=>')[1]), seen.join(', '));

    // a bot going first has no hand to show, so a person's view is kept until it is a person's turn
    order = await startGameOf([{ name: 'Botty', bot: true }, { name: 'Mike' }, { name: 'Christian' }]);
    ok('with a bot first, nobody is asked to take the screen for the bot', !G.players[G.viewHand].bot);
    ok('and the first person asked is not the bot', order.length === 2 && !order.includes('pass:Botty'), order.join(' -> '));
    trim(G.active); endTurn(); await wait(100);
    ok('when the turn reaches a person, the screen is passed to them', up() && /Mike/.test(gtext()), 'active=' + G.active);
    document.getElementById('pgGo').click(); await wait(100);
    ok('and it is their own view they get', G.viewHand === G.active && G.revealed === true);

    // ---- the hand must never be blank with nothing to press (the old "Show hand" leftovers) ----
    // Hiding a hand used to mean blanking it and waiting for a "Show hand" button. Two routes still
    // did that after the pass screen arrived, and left a player looking at no cards at all: the very
    // start of a game, and "Show the hand of <name>" in the game menu.
    const blank = () => {
      const bar = document.getElementById('handbar');
      return bar.querySelectorAll('.hand .ci').length === 0 && !up();
    };
    const cardsShown = () => document.getElementById('handbar').querySelectorAll('.hand .ci').length;

    gateFor = -1; mullBusy = false; try { closeOverlay(); } catch { } try { gateClose(); } catch { }
    G = buildGame(seats([{ name: 'Mike' }, { name: 'Christian' }, { name: 'Helda' }]), 40, true);
    openMulligans(G); render(); await wait(120);
    ok('at the very start the screen is never blank: the pass screen is up', !blank(), `gate=${up()} cards=${cardsShown()}`);

    // play the opening hands out so somebody is holding the screen
    for (let i = 0; i < 40; i++) {
      mullCheck(); await wait(110);
      if (up()) { document.getElementById('pgGo').click(); await wait(90); continue; }
      if (ovOpen() && document.getElementById('mlKeep')) { document.getElementById('mlKeep').click(); await wait(90); continue; }
      if (!mullPending()) break;
    }
    ok('the player holding the screen sees their cards, not a button', cardsShown() > 0 && !up(), `cards=${cardsShown()}`);
    ok('and no "Show hand" button is in the way', !document.querySelector('#handbar [data-act="reveal"]'));

    // the game menu's "Show the hand of <name>"
    const them = G.players.findIndex((pl, i) => !pl.bot && i !== G.viewHand);
    passHandTo(them); render(); await wait(120);
    ok('asking to see another player\'s hand puts the pass screen up, not a blank hand', !blank() && up(), `gate=${up()} cards=${cardsShown()}`);
    ok('and it names that player', new RegExp(G.players[them].name).test(gtext()), gtext().slice(0, 60));
    document.getElementById('pgGo').click(); await wait(100);
    ok('once they take it, their cards are shown', G.viewHand === them && cardsShown() > 0, `cards=${cardsShown()}`);

    // asking for the hand of whoever already holds the screen shows it straight away
    passHandTo(them); render(); await wait(100);
    ok('the player already holding the screen is not asked again', !up() && cardsShown() > 0);

    // hiding your own hand on purpose still works, and comes back
    const act = el => { const h = document.createElement('div'); h.dataset.act = el; return h; };
    G.revealed = false; render(); await wait(80);
    ok('"Hide hand" still covers your own hand', cardsShown() === 0 && !!document.querySelector('#handbar [data-act="reveal"]'));
    document.querySelector('#handbar [data-act="reveal"]').click(); await wait(100);
    ok('and pressing "Show hand" brings it back', cardsShown() > 0, `cards=${cardsShown()}`);

    // ---- an online room has nothing to pass ----
    G = buildGame(seats([{ name: 'Mike' }, { name: 'Christian' }]), 40, true); G.online = true; render();
    ok('in a room each player has their own screen, so no pass', !gateNeeded(0) && !gateNeeded(1) && !up());
  } catch (e) { out.push('FAIL threw :: ' + (e && (e.stack || e.message))); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.concat((window.__errs || []).map(e => 'ERROR ' + e)).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 400));
