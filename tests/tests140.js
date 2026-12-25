// Two players in a real room (two tabs of one browser): on each turn the one whose turn it is holds a land and an instant they could cast,
// and the game still walks through their upkeep and draw by itself.   bash run-server.sh tests140.js
window.__oppStop = true;      // the box "Stop on others' turns when I can act" stays ticked in tab one too, as it is in a real game
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const until = async (fn, ms = 15000) => { for (let t = 0; t < ms; t += 100) { try { if (fn()) return true; } catch { } await wait(100); } return false; };
  confirmBox = async () => true;
  try {
    if (!LOCAL) { ok('this suite needs the server: bash run-server.sh tests140.js', true); throw 0; }
    try { localStorage.removeItem('at-profiles'); sessionStorage.clear(); } catch { }
    PROF = { list: [], cur: null }; PROF_SEEN.clear(); renderProfChip();
    // a deck of Forests and an instant that costs {G}: whoever has a land out and the instant in hand could always cast something
    const DECK = `(() => { const c = { id: 'tst-forest', name: 'Forest', mana: '', cmc: 0, type: 'Basic Land — Forest', text: '({T}: Add {G}.)', pt: '', loy: '', img: '', sm: '', back: '' };
      const g = { id: 'tst-growth', name: 'Test Growth', mana: '{G}', cmc: 1, type: 'Instant', text: 'Target creature gets +3/+3 until end of turn.', pt: '', loy: '', img: '', sm: '', back: '' };
      Cards.add([c, g]); if (!decks.some(d => d.name === 'Test deck')) { const d = newDeck('Test deck', 'casual'); d.cards = [{ id: c.id, n: 24, cmdr: false }, { id: g.id, n: 16, cmdr: false }]; if (!decks.includes(d)) decks.push(d); } })()`;
    const MAKE = n => `(async () => { confirmBox = async () => true; const pr = profEdit(null); $('#peName').value = '${n}'; $('#peOk').click(); await pr; })()`;

    // ---- tab one: Mike makes a room ----
    await wait(800);
    await eval(MAKE('Mike')); eval(DECK);
    ok('tab one is Mike', me() && me().name === 'Mike');
    G = null; showTab('play'); renderSetup(); await wait(100);
    $('#onCreate').click();
    ok('Mike opens a room', await until(() => NET && NET.data && NET.data.lobby, 40000), 'toast: ' + $('#toast').textContent);
    const code = NET.room;

    // ---- tab two: the same browser, opened with ?player=2 ----
    const fr = document.createElement('iframe'); fr.style.cssText = 'width:1200px;height:800px';
    fr.src = '/?player=2'; document.body.appendChild(fr);
    await new Promise(r => { fr.onload = r; });
    const w = fr.contentWindow, W = code => w.eval(code);
    ok('the second tab loads', await until(() => W('typeof profLoad') === 'function' && W('TAB_AS') === '2'));
    await wait(1200);
    ok('it does not start out as Mike', W('me()') === null, String(W('me() && me().name')));
    await W(MAKE('Helda')); W(DECK);
    ok('the second tab signs in as Helda', W('me().name') === 'Helda');
    ok('and the first tab is still Mike', me().name === 'Mike');
    ok('the browser\'s remembered profile is still Mike', JSON.parse(localStorage.getItem('at-profiles')).cur === me().id);
    ok('the two tabs have different room identities', W('clientId()') !== clientId());
    profSave();
    ok('tab one saving does not wipe out the profile made in tab two', JSON.parse(localStorage.getItem('at-profiles')).list.some(p => p.name === 'Helda'));
    w.location.reload(); await new Promise(r => { fr.onload = r; }); await until(() => W('typeof profLoad') === 'function'); await wait(1200);
    ok('reloading the second tab keeps it as Helda', W('me() && me().name') === 'Helda', String(W('me() && me().name')));
    W(DECK); W('confirmBox = async () => true');

    // ---- Helda joins with the code ----
    W(`showTab('play'); renderSetup()`); await wait(200);
    W(`$('#joinCode').value = '${code}'; $('#joinBtn').click()`);
    ok('Helda sees the room', await until(() => W(`!!NET && NET.room === '${code}' && !!$('#jJoin')`)), W(`$('#setup').textContent.slice(0, 90)`));
    W(`$('#jJoin').click()`);
    ok('and takes a seat of her own', await until(() => NET.data.lobby.seats.length === 2), JSON.stringify(NET.data.lobby.seats.map(s => s.name)));
    const seats = NET.data.lobby.seats;
    ok('the room holds two different players', seats.length === 2 && seats[0].cid !== seats[1].cid && seats[0].name === 'Mike' && seats[1].name === 'Helda', JSON.stringify(seats.map(s => s.name)));
    ok('only the host can start', !!$('#jStart') && !W(`!!$('#jStart')`));

    // ---- the game ----
    await wait(700);
    $('#jStart').click();
    ok('the game starts in both tabs', await until(() => G && G.online && G.players.length === 2 && W('!!G && G.online && G.players.length === 2')), 'tab1 ' + !!G + ' tab2 ' + W('!!G'));
    ok('Mike is seat 0 and Helda is seat 1', NET.me === 0 && W('NET.me') === 1, NET.me + '/' + W('NET.me'));
    ok('each sees their own hand', G.viewHand === 0 || mySeat() === 0, String(mySeat()));
    // opening hands: each keeps in their own tab
    for (let i = 0; i < 40 && (mullPending() || W('mullPending()')); i++) {
      if ($('#mlKeep')) $('#mlKeep').click();
      W(`$('#mlKeep') && $('#mlKeep').click()`);
      await wait(400);
    }
    ok('both keep their opening hands', await until(() => !mullPending() && !W('mullPending()')), 'tab1 ' + mullPending() + ' tab2 ' + W('mullPending()'));
    ok('the box "Stop at upkeep + draw" is not ticked in either tab', !$('#stopUD').checked && !W(`$('#stopUD').checked`));

    // ---- six turns, the players taking them in turn: each one holds a land and an instant they could cast, and their upkeep and draw are walked through by themselves ----
    let couldCount = 0, walked = 0, stuck = [], asked = 0, askedCould = 0, waited = 0, ended = 0, askedIn = [], waitTxt = [], endTxt = [];
    for (let n = 0; n < 6; n++) {
      await until(() => G.active === W('G.active') && G.turn === W('G.turn'), 8000);
      const act = G.active, A = act === 0 ? (c => eval(c)) : W;
      const t0 = Date.now();
      const got = await until(() => /^main/.test(A('phase()')), 9000);
      const cd = A('couldAct(G.active)');
      if (cd) couldCount++;
      if (got) walked++; else stuck.push(`turn ${G.turn} seat ${act}: ${A('phase()')} stack ${A('stackItems().length')} couldAct ${cd}`);
      // a land, so the next turn there is an untapped one and the instant could be cast
      try { await A(`(async () => { const l = G.players[${act}].z.hand.find(x => /Land/.test(x.card.type)); if (l && /^main/.test(phase())) await playCard(findInst(l.uid)); })()`); } catch { }
      await wait(500);
      // The player whose turn it is goes on step by step. Before the end step ends the other player is asked, because they hold an instant they could
      // cast ("Stop on others' turns when I can act" is on, as it comes): they pass with their own button, in their own tab, and only then does the turn end.
      const B = act === 0 ? W : (c => eval(c)), other = 1 - act;
      for (let i = 0; i < 24 && A('G.active') === act; i++) {
        if (B(`!!G && ewOpen() && ewSeat() === ${other} && $('#nextBtn').dataset.act === 'ewpass' && !$('#nextBtn').disabled`)) {
          asked++; askedIn.push(B('phase()'));
          if (B(`respondableAs(${other})`)) askedCould++;
          if (await until(() => A(`ewOpen() && $('#nextBtn').disabled`) && new RegExp('Waiting for ' + G.players[other].name).test(A(`$('#nextBtn').textContent`)), 3000)) waited++; else waitTxt.push(A(`$('#nextBtn').textContent`));
          B(`$('#nextBtn').click()`);      // (G.turn counts rounds of the table, so the turn having ended shows in whose turn it is)
          const say = `'turn ' + G.turn + ' ' + phase() + ' open ' + ewOpen() + ' waiters [' + ewWaiters().join() + '] eok ' + JSON.stringify(G.eok || null) + ' seq ' + G.seq + ' endGo ' + G.endGo`;
          if (await until(() => G.active !== act && W('G.active') !== act, 8000)) ended++; else endTxt.push(`seat ${act} active: their tab ${A(say)} | the other tab ${B(say)}`);
          continue;
        }
        A(`G.active === ${act} && !stackItems().length && !ewOpen() && (phase() === 'end' ? endTurn() : nextPhase())`); await wait(700);
      }
      await until(() => G.active !== act && W('G.active') !== act, 8000);
    }
    ok('every turn went from the upkeep to the main phase by itself', walked === 6, `walked ${walked} of 6; stuck: ` + stuck.join(' ; '));
    ok('at least three of those turns were ones where something could have been cast', couldCount >= 3, 'couldAct was true in ' + couldCount);
    ok('the box "Stop on others\' turns when I can act" is ticked in both tabs, as it comes', $('#oppStop').checked && W(`$('#oppStop').checked`));
    ok('the other player was asked before the turn ended whenever they could cast their instant, in the end step only', asked >= 3 && askedCould === asked && askedIn.every(p => p === 'end'), `asked ${asked}, could act ${askedCould}, in ${askedIn.join()}`);
    ok('while they were asked, the player whose turn it was saw "Waiting for …" on a grey button', waited === asked, `${waited} of ${asked}: ${waitTxt.join(' | ')}`);
    ok('their pass ended the turn in both tabs', ended === asked, `${ended} of ${asked}: ${endTxt.join(' ; ')}`);
    ok('both tabs still agree where the game is', await until(() => G.turn === W('G.turn') && G.active === W('G.active')), G.turn + '/' + G.active + ' vs ' + W('G.turn') + '/' + W('G.active'));
    netLeave(); W('netLeave()');
    try { localStorage.removeItem('at-profiles'); } catch { }
  } catch (e) { if (e !== 0) out.push('EXCEPTION ' + (e && e.message) + '\n' + ((e && e.stack) || '')); }
  document.body.insertAdjacentHTML('beforeend', '<pre id="testout">' + esc(out.concat(window.__errs.map(e => 'ERROR ' + e)).join('\n')) + '\nEND</pre>');
}, 2500));
