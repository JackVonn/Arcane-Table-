// What another player's browser sends as a number is never written into the page as markup: a life total, the timeouts,
// commander damage and the turn number are made numbers when a room's game arrives, and are escaped where they are shown.
// Run with:  bash run.sh tests314.js
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const mk = (name, type, mana, text, pt, loy) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: 0, type, text: text || '', pt: pt || '', loy: loy || '', img: '', sm: '', back: '' });
    const forest = mk('Forest', 'Basic Land — Forest', '', '({T}: Add {G}.)');
    Cards.add([forest]);
    showTab('play'); await wait(200);
    const P = i => G.players[i];
    const start = (n = 2, bots = []) => {
      ACT = null; if ($('#overlay').style.display === 'flex') closeOverlay();
      G = buildGame(['P0', 'P1', 'P2', 'P3'].slice(0, n).map((name, i) => ({ name, bot: bots.includes(i), entries: [{ card: forest, n: 60, cmdr: false }] })), 20, false);
      G.mull = {}; mullBusy = false; gateFor = 0; G.revealed = true; G.rules = true; G.active = 0; G.phase = 'main1'; G.draws = null; G.online = false; NET = null; G.viewHand = 0;
      G.players.forEach(pl => { pl.z.hand.length = 0; });
      $('#autoStep').checked = false; $('#autoPass').checked = false; $('#byHand').checked = false;
      render();
    };
    const seatAs = me => { if (me == null) { G.online = false; NET = null; return; } G.online = true; NET = { me, room: 'TEST', cid: 'tst', v: 0, data: null, busy: true, dirty: false }; };
    // markup that would show up as an element with an id, and run a line of script, if it were ever written into the page as it is
    const evil = id => '<img id="' + id + '" src="x:" onerror="window.__pwn = (window.__pwn || 0) + 1">';
    const leaked = () => [...document.querySelectorAll('[id^="xss"]')].map(e => e.id).join();
    const clean = () => !leaked() && !window.__pwn;

    // ---------- when a room's game arrives ----------
    start(2);
    { const p = JSON.parse(JSON.stringify(packGame(G)));
      p.g.players[1].life = evil('xss1'); p.g.players[0].life = null; p.g.players[1].to = evil('xss2'); p.g.players[1].cmdDmg = { Boss: evil('xss3'), Other: '30' }; p.g.players[0].cmdDmg = evil('xss5'); p.g.turn = evil('xss4');
      const g = unpackGame(p);
      ok('a life total that is not a number is made one as the game arrives', typeof g.players[1].life === 'number' && typeof g.players[0].life === 'number', typeof g.players[1].life + ' ' + typeof g.players[0].life);
      ok('so are the timeouts', typeof g.players[1].to === 'number', typeof g.players[1].to);
      ok('so is commander damage, each amount of it', !!g.players[1].cmdDmg && Object.values(g.players[1].cmdDmg).every(v => typeof v === 'number') && g.players[1].cmdDmg.Other === 30, JSON.stringify(g.players[1].cmdDmg));
      ok('commander damage that is no list at all is dropped', !g.players[0].cmdDmg || typeof g.players[0].cmdDmg === 'object', JSON.stringify(g.players[0].cmdDmg || null));
      ok('so is the turn number', typeof g.turn === 'number', typeof g.turn); }
    start(2);
    { P(1).life = 17; P(1).to = 2; P(1).cmdDmg = { Boss: 5 }; G.turn = 4;
      const g = unpackGame(JSON.parse(JSON.stringify(packGame(G))));
      ok('honest numbers arrive as they were sent', g.players[1].life === 17 && g.players[1].to === 2 && g.players[1].cmdDmg.Boss === 5 && g.turn === 4 && g.players[0].life === 20 && g.players[0].to == null, JSON.stringify([g.players[1].life, g.players[1].to, g.players[1].cmdDmg, g.turn, g.players[0].life])); }

    // ---------- and where they are shown, should one get through all the same ----------
    start(2);
    P(1).life = evil('xssA'); P(0).life = evil('xssB'); render(); await wait(200);
    ok('two players: neither life total is written into the table as markup', clean(), leaked() + ' ' + (window.__pwn || 0));
    ok('…it is shown as the text it is', /<img/.test(($('#boards .oppLife .lv') || {}).textContent || '') && /<img/.test(($('#myLife .lv') || {}).textContent || ''), (($('#boards .oppLife .lv') || {}).textContent || '').slice(0, 30));
    { listTarget('Pick a player', [{ k: 'player', p: 1 }, { k: 'player', p: 0 }], 'Nobody', false); await wait(120);
      ok('nor in the list that asks for a target', clean() && $('#overlay').style.display === 'flex', leaked());
      closeOverlay(); }
    start(4);
    for (let i = 0; i < 4; i++) P(i).life = evil('xssC' + i);
    render(); await wait(200);
    ok('four players: nor on the name tabs of the opponents who are tucked away', clean() && document.querySelectorAll('#boards .oppTab').length > 0, leaked() + ' tabs ' + document.querySelectorAll('#boards .oppTab').length);
    start(1); seatAs(0);
    P(0).life = evil('xssD'); P(0).to = evil('xssE'); P(0).cmdDmg = { Boss: evil('xssF') };
    render(); await wait(200);
    ok('a board on its own (a game for one, online): nor the life total, the timeouts or commander damage', clean() && !!document.querySelector('#boards .pboard'), leaked());
    seatAs(null);
    start(2);
    G.turn = evil('xssG');
    passGate(1, 'a test'); await wait(100);
    ok('nor the turn number on the screen that hands the game over', clean() && $('#passgate').style.display === 'flex', leaked());
    $('#passgate').style.display = 'none'; gateFor = 0;
    G.over = true; render(); endCard(); await wait(150);
    ok('nor on the card that sums up a finished game', clean() && !!$('#endCard') && $('#endCard').style.display !== 'none', leaked());
    G.over = false; if ($('#endCard')) $('#endCard').style.display = 'none'; endShown = null;
    await wait(500);
    ok('no line of script from any of them ever ran', !window.__pwn, String(window.__pwn || 0));
    start(2);
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
