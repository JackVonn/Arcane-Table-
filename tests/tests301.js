// A say for the other players before a step ends with nothing on the stack: in another player's end step, and before
// combat damage, a person who could cast or use something is asked first ("Stop on others' turns when I can act").
// Run with:  bash run.sh tests301.js
window.__oppStop = true;      // the test pages switch the box off unless a test asks for it
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const mk = (name, type, mana, text, pt) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '' });
    const forest = mk('Forest', 'Basic Land — Forest', '', '({T}: Add {G}.)');
    const bear = mk('Test Bear', 'Creature — Bear', '{1}{G}', '', '2/2');
    const sip = mk('Test Sip', 'Instant', '{G}', 'You gain 2 life.');
    Cards.add([forest, bear, sip]);
    showTab('play'); await wait(200);
    const P = i => G.players[i];
    const start = (n = 2, bots = []) => {
      ACT = null;
      G = buildGame(['P0', 'P1', 'P2'].slice(0, n).map((name, i) => ({ name, bot: bots.includes(i), entries: [{ card: forest, n: 60, cmdr: false }] })), 20, false);
      G.mull = {}; mullBusy = false; gateFor = 0; G.revealed = true; G.rules = true; G.active = 0; G.phase = 'main2'; G.draws = null; G.online = false; NET = null;
      G.players.forEach(pl => { pl.z.hand.length = 0; });
      $('#oppStop').checked = true; $('#autoStep').checked = false; $('#autoPass').checked = true;
      render();
    };
    const put = (c, p = 0, o = {}) => { const y = inst(c, p); y.sick = false; Object.assign(y, o); P(p).z.battlefield.push(y); return y; };
    const give = (c, p = 0) => { const y = inst(c, p); P(p).z.hand.push(y); return y; };
    const arm = p => { put(forest, p); const y = give(sip, p); render(); return y; };      // a land and an instant: something to do
    const settle = async () => { for (let k = 0; k < 60 && (stackItems().length || resolving); k++) { if (!resolving) await resolveTop(); await wait(50); } };
    const nb = () => $('#nextBtn');
    const press = async () => { nb().click(); await wait(120); await settle(); render(); await wait(30); };
    const seatAs = me => { if (me == null) { G.online = false; NET = null; return; } G.online = true; NET = { me, room: 'TEST', cid: 'tst', v: 0, data: null, busy: true, dirty: false }; };
    const el = uid => document.querySelector(`#table .ci[data-uid="${uid}"]`);

    // ---------- the end step: the other player could do something ----------
    start(); let s1 = arm(1);
    ok('the box is in the game menu and ticked', !!$('#tside #oppStop') && $('#oppStop').checked);
    G.phase = 'main1'; nextPhase(); await wait(40);
    ok('leaving the main phase asks nobody: there is no stop there', phase() === 'attack' && !ewOpen(), phase());
    G.phase = 'main2'; nextPhase(); await wait(40);
    ok('…nor leaving the second main phase', phase() === 'end' && !ewOpen() && G.active === 0, phase());
    nextPhase(); await wait(40);
    ok('P0 passes in the end step: the turn does not end, P1 is asked first', phase() === 'end' && G.active === 0 && ewOpen() && ewSeat() === 1, `${phase()} ${G.active} ${ewSeat()}`);
    ok('the log says so', G.log.some(l => /P0 passes: P1 may act before the end step ends/.test(l.msg)));
    ok('the button is P1\'s now and passes', nb().dataset.act === 'ewpass' && !nb().disabled && /^P1: Pass ▶$/.test(nb().textContent), nb().textContent);
    ok('P1 has priority and P0 has not', hasPrio(1) && !hasPrio(0));
    G.viewHand = 1; render(); await wait(40);
    ok('P1\'s instant glows', !!el(s1.uid) && el(s1.uid).classList.contains('playable'));
    ok('the timer would wait for P1', (waitingOn() || {}).seat === 1 && waitingOn().kind === 'ew');
    nextPhase(); await wait(40);
    ok('P0 pressing again changes nothing while P1 is asked', phase() === 'end' && G.active === 0 && ewSeat() === 1);
    await playCard(findInst(s1.uid)); await wait(60);
    ok('P1 casts the instant in P0\'s end step', stackItems().length === 1 && !ewOpen(), stackItems().length);
    await settle();
    ok('it resolves there', P(1).life === 22 && phase() === 'end' && G.active === 0, `${P(1).life} ${phase()}`);
    ok('afterwards P0 has priority again', hasPrio(0) && !hasPrio(1) && nb().dataset.act === 'nextphase');
    nextPhase(); await wait(80);
    ok('P0 passes again; P1 has nothing left to do, so the turn ends', G.active === 1, `${G.active} ${phase()}`);

    start(); s1 = arm(1); G.phase = 'end'; render();
    nextPhase(); await wait(40);
    ok('again P1 is asked', ewSeat() === 1 && G.active === 0);
    await press();
    ok('P1 presses Pass: the turn ends', G.active === 1 && P(1).z.hand.length >= 1, `${G.active} ${phase()}`);
    ok('…and the pass is in the log', G.log.some(l => /^P1 passes$/.test(l.msg)));

    start(); G.phase = 'end'; put(forest, 1); render();
    nextPhase(); await wait(60);
    ok('a player with nothing to do is not asked: the turn ends at once', G.active === 1, `${G.active} ${phase()}`);

    start(); s1 = arm(1); G.phase = 'end'; $('#oppStop').checked = false; render();
    nextPhase(); await wait(60);
    ok('with the box unticked nobody is asked', G.active === 1, `${G.active} ${phase()}`);

    // ---------- "End turn" from the main phase stops there too ----------
    start(); s1 = arm(1); G.phase = 'main1'; render();
    endTurn(); await wait(60);
    ok('End turn pressed in the main phase: the game stops in the end step for P1', phase() === 'end' && G.active === 0 && ewSeat() === 1 && G.endGo === true, `${phase()} ${G.active} ${ewSeat()}`);
    await press();
    ok('once P1 has passed the turn ends by itself', G.active === 1 && !G.endGo, `${G.active} ${phase()}`);

    // ---------- three players: asked in turn order; a player who is out is skipped ----------
    start(3); arm(1); arm(2); G.phase = 'end'; render();
    nextPhase(); await wait(40);
    ok('three players: P1 is asked first, P2 waits', ewSeat() === 1 && ewWaiters().join() === '1,2' && /^P1: Pass/.test(nb().textContent), ewWaiters().join());
    await press();
    ok('then P2', G.active === 0 && ewSeat() === 2 && /^P2: Pass/.test(nb().textContent), `${G.active} ${ewSeat()} ${nb().textContent}`);
    await press();
    ok('then the turn ends', G.active === 1, `${G.active} ${phase()}`);
    start(3); arm(1); arm(2); G.phase = 'end'; P(1).lost = true; render();
    nextPhase(); await wait(40);
    ok('a player who has lost is not asked', ewWaiters().join() === '2', ewWaiters().join());
    start(3, [1]); arm(1); arm(2); G.phase = 'end'; render();
    nextPhase(); await wait(40);
    ok('a bot is not asked', ewWaiters().join() === '2', ewWaiters().join());

    // ---------- a bot's turn waits for the people as well ----------
    start(2, [0]); s1 = arm(1); G.phase = 'end'; render();
    endTurn(); await wait(60);
    ok('a bot ending its turn waits for P1', G.active === 0 && phase() === 'end' && ewSeat() === 1 && nb().dataset.act === 'ewpass', `${G.active} ${phase()} ${nb().textContent}`);
    await press(); await wait(100);
    ok('P1 passes and the bot\'s turn ends', G.active === 1, `${G.active} ${phase()}`);

    // ---------- skipping steps does not skip the others' say ----------
    start(); s1 = arm(1); G.phase = 'end'; $('#autoStep').checked = true; render();
    await wait(900);
    ok('with step skipping on, my empty end step still waits for P1', G.active === 0 && phase() === 'end' && ewSeat() === 1, `${G.active} ${phase()} ${ewSeat()}`);
    $('#autoStep').checked = false;
    await press(); await wait(100);
    ok('…and ends when P1 has passed', G.active === 1, `${G.active} ${phase()}`);

    // ---------- online: each screen sees its own button; the setting travels with the seat ----------
    start(); s1 = arm(1); G.phase = 'end'; seatAs(0); render();
    nextPhase(); await wait(40);
    ok('online, on P0\'s screen: waiting for P1', ewSeat() === 1 && nb().disabled && /^Waiting for P1$/.test(nb().textContent), nb().textContent);
    seatAs(1); render();
    ok('online, on P1\'s screen: Pass', !nb().disabled && nb().dataset.act === 'ewpass' && /^Pass ▶$/.test(nb().textContent), nb().textContent);
    $('#oppStop').checked = false; render();
    ok('unticking the box on P1\'s screen is written to P1\'s seat', P(1).pf && P(1).pf.os === 0, JSON.stringify(P(1).pf || null));
    seatAs(0); $('#oppStop').checked = true; render();
    ok('…so P0\'s screen knows P1 is not to be asked (its own box does not count for P1)', !oppStopOn(1) && !ewWaiters().length && oppStopOn(0));
    seatAs(1); $('#oppStop').checked = true; render();
    ok('ticking it again is written too', (!P(1).pf || P(1).pf.os !== 0) && oppStopOn(1));
    seatAs(null);

    // ---------- combat: a person who is not attacked passes before damage when they could do something ----------
    start(3, [1]); const atk = put(bear, 0); const s2 = arm(2); G.phase = 'attack'; render();
    await toggleAttack(atk, 0, 1); nextPhase(); await wait(60); await settle();
    ok('P0 attacks the bot; P2 is not attacked but could do something: P2 passes before damage', phase() === 'block' && dmgPeople().join() === '2', `${phase()} ${dmgPeople().join()}`);
    await press();
    ok('P0 passes to damage first', G.atkPass === true && phase() === 'block' && dmgWaiters().join() === '2', `${G.atkPass} ${phase()} ${dmgWaiters().join()}`);
    ok('then the button is P2\'s, and P2 has priority', /^P2: Pass to damage ▶$/.test(nb().textContent) && hasPrio(2) && !hasPrio(0), nb().textContent);
    await press(); await wait(150); await settle();
    ok('P2 passes and the damage is dealt', P(1).life === 18 && phase() !== 'block', `${P(1).life} ${phase()}`);
    start(3, [1]); const atk2 = put(bear, 0); arm(2); $('#oppStop').checked = false; G.phase = 'attack'; render();
    await toggleAttack(atk2, 0, 1); nextPhase(); await wait(60); await settle();
    ok('with the box unticked P2 is not asked in combat', phase() === 'block' && dmgPeople().length === 0, dmgPeople().join());
    start(3, [1]); const atk3 = put(bear, 0); put(forest, 2); G.phase = 'attack'; render();
    await toggleAttack(atk3, 0, 1); nextPhase(); await wait(60); await settle();
    ok('a person with nothing to do is not asked in combat', phase() === 'block' && dmgPeople().length === 0, dmgPeople().join());
    start(); const atk4 = put(bear, 0); arm(1); G.phase = 'attack'; render();      // with nothing to block with and nothing to cast they would not be asked (tests315.js)
    await toggleAttack(atk4, 0, 1); nextPhase(); await wait(60); await settle();
    ok('a defending player who could cast something is asked in the block step, and may cast while there', blockWaiters().join() === '1' && hasPrio(1), blockWaiters().join());
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
