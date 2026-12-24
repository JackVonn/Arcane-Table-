// A real room with one person and a bot: on each of the person's turns they hold a land and an instant they could cast,
// and the game still walks through their upkeep and draw by itself.   bash run-server.sh tests141.js
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const until = async (fn, ms = 15000) => { for (let t = 0; t < ms; t += 100) { try { if (fn()) return true; } catch { } await wait(100); } return false; };
  confirmBox = async () => true;
  try {
    if (!LOCAL) { ok('this suite needs the server: bash run-server.sh tests141.js', true); throw 0; }
    try { localStorage.removeItem('at-profiles'); sessionStorage.clear(); } catch { }
    PROF = { list: [], cur: null }; PROF_SEEN.clear(); renderProfChip();
    // a deck of Forests and an instant that costs {G}: whoever has a land out and the instant in hand could always cast something
    const DECK = `(() => { const c = { id: 'tst-forest', name: 'Forest', mana: '', cmc: 0, type: 'Basic Land — Forest', text: '({T}: Add {G}.)', pt: '', loy: '', img: '', sm: '', back: '' };
      const g = { id: 'tst-growth', name: 'Test Growth', mana: '{G}', cmc: 1, type: 'Instant', text: 'Target creature gets +3/+3 until end of turn.', pt: '', loy: '', img: '', sm: '', back: '' };
      Cards.add([c, g]); if (!decks.some(d => d.name === 'Test deck')) { const d = newDeck('Test deck'); d.cards = [{ id: c.id, n: 24, cmdr: false }, { id: g.id, n: 16, cmdr: false }]; if (!decks.includes(d)) decks.push(d); } })()`;
    const MAKE = n => `(async () => { confirmBox = async () => true; const pr = profEdit(null); $('#peName').value = '${n}'; $('#peOk').click(); await pr; })()`;

    // ---- tab one: Mike makes a room ----
    await wait(800);
    await eval(MAKE('Mike')); eval(DECK);
    ok('tab one is Mike', me() && me().name === 'Mike');
    G = null; showTab('play'); renderSetup(); await wait(100);
    $('#onCreate').click();
    ok('Mike opens a room', await until(() => NET && NET.data && NET.data.lobby, 40000), 'toast: ' + $('#toast').textContent);
    const code = NET.room;

    // ---- Mike starts a game against one bot ----
    $('#jAddBot').click(); await until(() => NET.data.lobby.seats.length === 2); await wait(700);
    $('#jStart').click();
    ok('the game starts with Mike and a bot', await until(() => G && G.online && G.players.length === 2 && G.players[1].bot), 'players ' + (G && G.players.length));
    ok('this page drives the bot (it is the host)', botDriver() && isHost());
    for (let i = 0; i < 40 && mullPending(); i++) { if ($('#mlKeep')) $('#mlKeep').click(); await wait(400); }
    ok('Mike keeps his opening hand', await until(() => !mullPending()), String(mullPending()));
    ok('the box "Stop at upkeep + draw" is not ticked', !$('#stopUD').checked);

    // ---- six of Mike's turns, the bot taking its own in between ----
    let couldCount = 0, walked = 0, stuck = [], mine = 0;
    for (let guard = 0; guard < 3000 && mine < 6 && !G.over; guard++) {
      if (G.active !== 0) {
        const ps = prioSeat(); if (ps === 0 && G.active !== 0) passPriority(0);       // the bot cast something: Mike presses Pass
        if ((phase() === 'block' || phase() === 'damage') && !asking() && !stackItems().length) { const nb = $('#nextBtn'); if (nb && !nb.disabled && G.players[1].z.battlefield.some(x => x.atkP != null)) nb.click(); }
        await wait(200); continue;
      }
      mine++;
      const got = await until(() => /^main/.test(phase()), 9000);
      const cd = couldAct(0);
      if (cd) couldCount++;
      if (got) walked++; else stuck.push(`turn ${G.turn}: ${phase()} stack ${stackItems().length} couldAct ${cd} online-busy ${NET.busy}/${NET.dirty}`);
      try { const l = G.players[0].z.hand.find(x => /Land/.test(x.card.type)); if (l && /^main/.test(phase())) await playCard(findInst(l.uid)); } catch { }
      await wait(500);
      for (let i = 0; i < 14 && G.active === 0; i++) { G.active === 0 && !stackItems().length && (phase() === 'end' ? endTurn() : nextPhase()); await wait(700); }
    }
    ok('six turns of Mike were played', mine === 6, 'mine ' + mine);
    ok('every one of them went from the upkeep to the main phase by itself', walked === mine, `walked ${walked} of ${mine}; stuck: ` + stuck.join(' ; '));
    ok('at least three of those turns were ones where something could have been cast', couldCount >= 3, 'couldAct was true in ' + couldCount);
    netLeave();
    try { localStorage.removeItem('at-profiles'); } catch { }
  } catch (e) { if (e !== 0) out.push('EXCEPTION ' + (e && e.message) + '\n' + ((e && e.stack) || '')); }
  document.body.insertAdjacentHTML('beforeend', '<pre id="testout">' + esc(out.concat(window.__errs.map(e => 'ERROR ' + e)).join('\n')) + '\nEND</pre>');
}, 2500));
