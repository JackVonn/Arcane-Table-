// The Arena timer in an online room: no turn clock, the rope, timeouts, away players.   bash run-server.sh tests33.js
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const until = async (fn, ms = 15000) => { for (let t = 0; t < ms; t += 200) { if (fn()) return true; await wait(200); } return false; };
  try {
    const mk = (name, type) => ({ id: 'tst-' + name.toLowerCase(), name, mana: '', cmc: 0, type, text: '', pt: '', loy: '', img: '', sm: '', back: '' });
    const forest = mk('Forest', 'Basic Land — Forest');
    // earning timeouts needs no room
    const p0 = {}; ok('everyone starts with one timeout', timeoutsOf(p0) === 1);
    earnTimeout(p0); earnTimeout(p0); ok('two turns earn nothing yet', timeoutsOf(p0) === 1);
    earnTimeout(p0); ok('the third turn banks a second timeout', timeoutsOf(p0) === 2);
    for (let i = 0; i < 12; i++) earnTimeout(p0); ok('three is the most you can hold', timeoutsOf(p0) === 3 && TIMEOUT_MAX === 3);
    ok('the side panel offers the rope-and-timeouts timer, not a 90-second turn timer', /Turn timer \(online: rope \+ timeouts\)/.test($('#turnTimer').parentElement.textContent) && !/90/.test($('#turnTimer').parentElement.textContent) && typeof TURN_LIMIT === 'undefined');

    if (!location.protocol.startsWith('http')) { out.push('PASS (room parts need the server: bash run-server.sh tests33.js)'); }
    else {
      showTab('play');
      const room = (await (await fetch('/room/new', { method: 'POST' })).json()).id;
      netStart(room); NET.data = {};
      await netModify(d => { d.lobby = { host: NET.cid, life: 40, seats: [{ cid: NET.cid, name: 'Ana', av: '🐱', deckName: 'x', count: 30 }, { cid: 'pc-bo', name: 'Bo', av: '🐉', deckName: 'y', count: 30 }] };
        const g = buildGame([{ name: 'Ana', cid: NET.cid, entries: [{ card: forest, n: 30, cmdr: false }] }, { name: 'Bo', cid: 'pc-bo', entries: [{ card: forest, n: 30, cmdr: false }] }], 40, false); g.online = true; d.game = packGame(g); d.gv = (d.gv || 0) + 1; });
      await until(() => G && G.online && NET.me === 0); await wait(600);
      delete G.mull; G.active = 0; G.phase = 'main1'; render();
      const calm = () => until(() => !NET.busy && !NET.dirty && !resolving, 8000);
      const tick = async () => { await calm(); turnTimerTick(); await wait(60); };
      const rope = () => { const el = document.getElementById('rope'); return el && el.style.display === 'block' ? el : null; };
      ok('this screen is the host and it is my turn', isHost() && waitingOn() && waitingOn().seat === 0 && waitingOn().kind === 'turn', JSON.stringify(waitingOn()));
      ok('each player\'s timeouts show on their board', /⌛1/.test($('#boards').textContent));
      await tick();
      ok('nothing shows while a player is simply thinking', !rope() && !G.tmr && TT.seat === 0);
      TT.at = Date.now() - 40000; await tick();
      ok('there is no fixed turn clock: 40 seconds in, still nothing', !rope() && !G.tmr);
      TT.at = Date.now() - ROPE_THINK - 500; await tick(); await tick();
      ok('after a long think the rope appears', !!G.tmr && !!rope(), JSON.stringify(G.tmr));
      ok('…it says whose time is running out, the seconds and the timeouts left', /Your time is running out · \d+ s · ⌛ 1 timeout left/.test(rope().querySelector('.who').textContent), rope() && rope().textContent);
      const w0 = parseFloat(rope().querySelector('.burn').style.width);
      G.tmr.until = Date.now() + 10000; await tick();
      ok('…and the fuse burns shorter as time goes', parseFloat(rope().querySelector('.burn').style.width) < w0 && parseFloat(rope().querySelector('.burn').style.width) < 40, `${w0} → ${rope().querySelector('.burn').style.width}`);
      G.tmr.until = Date.now() - 10; await tick(); await tick();
      ok('when the rope burns out a timeout is used and the rope starts again', G.players[0].to === 0 && G.active === 0 && !!G.tmr && G.tmr.until > Date.now() + 20000 && /no timeouts left/.test(rope().querySelector('.who').textContent), `${G.players[0].to} ${G.active} ${rope() && rope().textContent}`);
      G.tmr.until = Date.now() - 10; await tick(); await wait(300);
      ok('with no timeouts left the game moves on: the turn ends', G.active === 1 && G.players[0].idle === 1 && G.log.some(l => /Ana ran out of time: their turn ends/.test(l.msg)), `${G.active} ${G.players[0].idle}`);
      ok('…the rope is gone for the next player', (await tick(), !rope()));
      // priority works the same way
      G.active = 0; G.phase = 'main1'; G.players[0].to = 0; render(); await tick();
      $('#autoPass').checked = false;                       // so priority really waits for the player
      const gg = inst(mk('Zap', 'Instant'), 1); G.players[1].z.stack.push(gg); (G.stk = G.stk || []).push(gg.uid); onStackPush(1); render();
      await calm();
      const w = waitingOn();
      if (w && w.kind === 'prio') {
        const said = () => G.log.some(l => /ran out of time: priority passes for them/.test(l.msg));
        for (let k = 0; k < 10 && !said(); k++) { const s = prioSeat(); if (s < 0) break; G.players[s].to = 0; await tick(); if (G.tmr && G.tmr.key.startsWith(s + '|prio')) G.tmr.until = Date.now() - 10; else TT.at = Date.now() - ROPE_THINK - 500; await tick(); await wait(200); }
        ok('a player holding priority too long passes automatically', said(), G.log.slice(-3).map(l => l.msg).join(' | '));
      } else ok('a player holding priority too long passes automatically', false, 'nobody had priority: ' + JSON.stringify(w));
      for (const f of stackItems()) removeFromStack(f.x.uid);
      $('#autoPass').checked = true;
      // away
      G.active = 1; G.phase = 'main1'; G.players[1].idle = AWAY_AFTER; G.players[1].to = 2; delete G.tmr; G.passed = []; render(); await tick();
      ok('a player who burned out three times in a row counts as away', waitingOn().seat === 1 && (G.players[1].idle || 0) >= 3);
      TT.at = Date.now() - 2000; await tick(); await wait(300);
      ok('…the game passes for them at once, without a rope and without using their timeouts', G.active === 0 && G.players[1].to === 2 && G.log.some(l => /Bo is away: their turn ends/.test(l.msg)), `${G.active} ${G.players[1].to}`);
      $('#turnTimer').checked = false; delete G.tmr; G.players[0].idle = 0; render(); await tick(); TT.at = Date.now() - 500000; await tick(); await tick();
      ok('with the Arena timer switched off nobody is hurried', !G.tmr && G.active === 0 && !rope());
      $('#turnTimer').checked = true;
      netLeave();
    }
  } catch (e) { out.push('EXCEPTION ' + e.message + '\n' + (e.stack || '')); }
  document.body.insertAdjacentHTML('beforeend', '<pre id="testout">' + esc(out.concat(window.__errs.map(e => 'ERROR ' + e)).join('\n')) + '\nEND</pre>');
}, 1500));
