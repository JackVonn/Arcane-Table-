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
    ok('the first opening hand is gated too', await until(() => up()), 'gate never came up');
    ok('and the hand is not on screen yet', document.getElementById('overlay').style.display !== 'flex');
    ok('it names the player whose hand it is', /Mike/.test(gtext()));
    document.getElementById('pgGo').click();
    ok('after confirming, their opening hand is shown', await until(() => document.getElementById('overlay').style.display === 'flex'), 'mulligan box never opened');
    ok('it is the right hand', /Mike: your opening hand/.test(document.getElementById('ovBox').textContent));
    document.getElementById('mlKeep').click();
    ok('then the screen is passed before the next opening hand', await until(() => up()), 'second gate never came up');
    ok('and that one names the second player', /Christian/.test(gtext()) && !/Mike/.test(gtext()));
    document.getElementById('pgGo').click();
    ok('the second opening hand follows', await until(() => /Christian: your opening hand/.test(document.getElementById('ovBox').textContent)), 'second hand never shown');
    document.getElementById('mlKeep').click(); await wait(200);
    ok('with everyone kept, no screen is left up', !up());

    // ---- an online room has nothing to pass ----
    G = buildGame(seats([{ name: 'Mike' }, { name: 'Christian' }]), 40, true); G.online = true; render();
    ok('in a room each player has their own screen, so no pass', !gateNeeded(0) && !gateNeeded(1) && !up());
  } catch (e) { out.push('FAIL threw :: ' + (e && (e.stack || e.message))); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.concat((window.__errs || []).map(e => 'ERROR ' + e)).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 400));
