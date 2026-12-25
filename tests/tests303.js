// Stops, as in Arena: a step the game always stops at for you, on your own turn ("my turn") or on another player's
// ("others' turns"). Set in the game menu or by clicking a step on the track; kept between visits; online they travel with the seat.
// Run with:  bash run.sh tests303.js
window.__oppStop = true;
window.__trigAsk = true;      // the boxes are as they come, so that nothing but the stops is written to a seat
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
    const clearStops = () => { STOPS = { m: [], t: [] }; try { localStorage.removeItem('at-stops'); } catch (e) { } };
    const start = (n = 2, bots = []) => {
      ACT = null;
      G = buildGame(['P0', 'P1', 'P2'].slice(0, n).map((name, i) => ({ name, bot: bots.includes(i), entries: [{ card: forest, n: 60, cmdr: false }] })), 20, false);
      G.mull = {}; mullBusy = false; gateFor = 0; G.revealed = true; G.rules = true; G.active = 0; G.phase = 'main1'; G.draws = null; G.online = false; NET = null;
      G.players.forEach(pl => { pl.z.hand.length = 0; });
      $('#oppStop').checked = true; $('#autoStep').checked = false; $('#autoPass').checked = true; $('#stopUD').checked = false;
      render();
    };
    const put = (c, p = 0, o = {}) => { const y = inst(c, p); y.sick = false; Object.assign(y, o); P(p).z.battlefield.push(y); return y; };
    const give = (c, p = 0) => { const y = inst(c, p); P(p).z.hand.push(y); return y; };
    const settle = async () => { for (let k = 0; k < 60 && (stackItems().length || resolving); k++) { if (!resolving) await resolveTop(); await wait(50); } };
    const nb = () => $('#nextBtn');
    const press = async () => { nb().click(); await wait(120); await settle(); render(); await wait(30); };
    const seatAs = me => { if (me == null) { G.online = false; NET = null; return; } G.online = true; NET = { me, room: 'TEST', cid: 'tst', v: 0, data: null, busy: true, dirty: false }; };
    const chips = k => [...document.querySelectorAll(`#stopsBox .stopc[data-i^="${k}:"]`)];
    const chip = i => document.querySelector(`#stopsBox .stopc[data-i="${i}"]`);
    const saved = () => { try { return JSON.parse(localStorage.getItem('at-stops') || 'null'); } catch (e) { return 'unreadable'; } };
    clearStops();

    // ---------- the two rows in the game menu ----------
    start();
    ok('the game menu has a row of stops for my turn (every step) and one for others\' turns', chips('m').length === 8 && chips('t').map(c => c.dataset.i).join() === 't:upkeep,t:draw,t:main1,t:block,t:main2,t:end', chips('m').length + ' / ' + chips('t').map(c => c.dataset.i).join());
    ok('none is set to begin with', !document.querySelector('#stopsBox .stopc.on') && !STOPS.m.length && !STOPS.t.length);
    chip('m:end').click(); await wait(60);
    ok('clicking one sets it', STOPS.m.join() === 'end' && chip('m:end').classList.contains('on') && !chip('t:end').classList.contains('on'), STOPS.m.join());
    ok('…and it is kept for the next visit', saved() && saved().m.join() === 'end' && saved().t.length === 0, JSON.stringify(saved()));
    chip('m:end').click(); await wait(60);
    ok('clicking it again clears it', !STOPS.m.length && !chip('m:end').classList.contains('on') && saved().m.length === 0);
    stopToggle('t', 'attack'); stopToggle('x', 'end'); stopToggle('m', 'nonsense');
    ok('a stop that makes no sense is not taken', !STOPS.m.length && !STOPS.t.length);

    // ---------- on my own turn: the step is never skipped for me ----------
    start(2, [1]); G.phase = 'end'; $('#autoStep').checked = true; stopToggle('m', 'end'); const t0 = G.turn;
    await wait(900);
    ok('a stop on my end step: step skipping leaves me there', phase() === 'end' && G.active === 0 && G.turn === t0, `${phase()} ${G.active}`);
    stopToggle('m', 'end'); await wait(900);
    ok('without it the empty end step is skipped as before', !(phase() === 'end' && G.active === 0 && G.turn === t0), `${phase()} ${G.active} ${G.turn}`);
    $('#autoStep').checked = false;

    start(2, [1]); stopToggle('m', 'upkeep'); G.phase = 'upkeep'; render();
    await wait(1300);
    ok('a stop on my upkeep: the game does not walk through it', phase() === 'upkeep' && G.active === 0, phase());
    nextPhase(); await wait(1300);
    ok('I go on, and the draw step (no stop there) is walked through as before', phase() === 'main1', phase());
    stopToggle('m', 'upkeep'); stopToggle('m', 'draw'); G.phase = 'upkeep'; render();
    await wait(1300);
    ok('a stop on my draw step only: upkeep is walked through and the game waits in the draw step', phase() === 'draw' && G.active === 0, phase());
    clearStops();

    // ---------- on another player's turn: I am asked before the step ends, even with nothing to do ----------
    start(); stopToggle('t', 'main1'); G.phase = 'main1'; render();
    nextPhase(); await wait(60);
    ok('P1 has a stop on other players\' main phase: P0 going to combat waits for P1', phase() === 'main1' && ewSeat() === 1 && /^P1: Pass ▶$/.test(nb().textContent), `${phase()} ${ewSeat()} ${nb().textContent}`);
    await press();
    ok('P1 passes and combat begins', phase() === 'attack' && G.active === 0, phase());
    G.phase = 'main2'; render(); nextPhase(); await wait(60);
    ok('no stop on the second main phase: nobody is asked there', phase() === 'end' && !ewOpen(), phase());
    clearStops();

    start(); stopToggle('t', 'end'); G.phase = 'end'; render();
    nextPhase(); await wait(60);
    ok('a stop on other players\' end step asks P1 even with nothing to do', phase() === 'end' && G.active === 0 && ewSeat() === 1, `${phase()} ${ewSeat()}`);
    await press();
    ok('…and the turn ends when P1 has passed', G.active === 1, G.active);
    clearStops();

    start(); stopToggle('t', 'upkeep'); G.phase = 'upkeep'; render();
    await wait(1300);
    ok('a stop on other players\' upkeep: P0\'s upkeep waits for P1', phase() === 'upkeep' && G.active === 0 && ewSeat() === 1, `${phase()} ${ewSeat()}`);
    await press(); await wait(1300);
    ok('P1 passes and the turn goes on to the main phase', phase() === 'main1' && G.active === 0, phase());
    clearStops();

    start(3, [1]); const atk = put(bear, 0); stopToggle('t', 'block'); G.phase = 'attack'; render();
    await toggleAttack(atk, 0, 1); nextPhase(); await wait(60); await settle();
    ok('a stop on other players\' block step: P2, who is not attacked and has nothing, still passes before damage', phase() === 'block' && dmgPeople().join() === '2', `${phase()} ${dmgPeople().join()}`);
    clearStops();

    // ---------- the step track: a click sets a stop for this kind of turn ----------
    start(); render();
    const tr = i => document.querySelector(`#phases span[data-i="${i}"]`);
    ok('on my own turn the track offers "my turn" stops on every step', !!tr('m:attack') && !!tr('m:upkeep') && !tr('t:end'));
    tr('m:attack').click(); await wait(60);
    ok('clicking a step on the track sets the stop and marks the step', STOPS.m.join() === 'attack' && tr('m:attack').classList.contains('stop') && chip('m:attack').classList.contains('on'), STOPS.m.join());
    clearStops();
    start(2, [0]); render();
    ok('on another player\'s turn it offers "others\' turns" stops, and none where nobody can be asked', !!tr('t:end') && !!tr('t:block') && !tr('t:attack') && !tr('t:damage') && !tr('m:end'));
    clearStops();

    // ---------- online: the stops travel with the seat ----------
    start(); seatAs(1); stopToggle('t', 'main1'); await wait(40);
    ok('online, my stops are written to my seat', P(1).pf && P(1).pf.st && P(1).pf.st.t.join() === 'main1' && P(1).pf.os === 1, JSON.stringify(P(1).pf || null));
    const keep = JSON.parse(JSON.stringify(P(1).pf));
    clearStops(); seatAs(0); P(1).pf = keep; render();
    ok('…so another screen knows about them, and its own stops do not count for that seat', stopHas(1, 'theirs', 'main1') && !stopHas(0, 'theirs', 'main1') && !P(0).pf, JSON.stringify(P(0).pf || null));
    G.phase = 'main1'; nextPhase(); await wait(60);
    ok('P0\'s screen waits for P1 at the main phase', ewSeat() === 1 && /^Waiting for P1$/.test(nb().textContent), nb().textContent);
    seatAs(1); render();
    ok('with no stops and the box ticked nothing is kept on the seat', !P(1).pf, JSON.stringify(P(1).pf || null));
    seatAs(null);

    // ---------- "Pass until end of turn" is gone for good ----------
    start(); put(forest, 0); put(forest, 0); const b = give(bear, 0); put(forest, 1); give(sip, 1); render();
    $('#autoPass').checked = false; await playCard(findInst(b.uid)); await wait(60); $('#autoPass').checked = true;
    G.yield = { 1: turnKey() };
    ok('there is no such button, and nothing left of it passes for a player', !document.querySelector('[data-act="yield"]') && prioSeat() === 1 && canRespond(1) === true);
    await settle();
    clearStops();
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
