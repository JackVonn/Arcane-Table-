// Two players in a real room (two tabs of one browser): when the player at the other screen has two triggers at the same
// moment, they are asked for the order on their own screen while this one waits; and the server hands out no table pictures.
//   bash run-server.sh tests313.js
// (eval and W() below run pieces of this file, fixed text, in this test page and in its second tab, as tests140 does: nothing from outside.)
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const until = async (fn, ms = 15000) => { for (let t = 0; t < ms; t += 100) { try { if (fn()) return true; } catch { } await wait(100); } return false; };
  confirmBox = async () => true;
  try {
    if (!LOCAL) { ok('this suite needs the server: bash run-server.sh tests313.js', true); throw 0; }
    try { localStorage.removeItem('at-profiles'); sessionStorage.clear(); } catch { }
    PROF = { list: [], cur: null }; PROF_SEEN.clear(); renderProfChip();
    // a deck of Forests and an instant that costs {G}: whoever has a land out and the instant in hand could always cast something
    const DECK = `(() => { const c = { id: 'tst-forest', name: 'Forest', mana: '', cmc: 0, type: 'Basic Land — Forest', text: '({T}: Add {G}.)', pt: '', loy: '', img: '', sm: '', back: '' };
      const g = { id: 'tst-growth', name: 'Test Growth', mana: '{G}', cmc: 1, type: 'Instant', text: 'Target creature gets +3/+3 until end of turn.', pt: '', loy: '', img: '', sm: '', back: '' };
      const bl = { id: 'tst-bell', name: 'Test Bell', mana: '{1}', cmc: 1, type: 'Artifact', text: '', pt: '', loy: '', img: '', sm: '', back: '' }, hn = { id: 'tst-horn', name: 'Test Horn', mana: '{1}', cmc: 1, type: 'Artifact', text: '', pt: '', loy: '', img: '', sm: '', back: '' };
      Cards.add([c, g, bl, hn]); if (!decks.some(d => d.name === 'Test deck')) { const d = newDeck('Test deck', 'casual'); d.cards = [{ id: c.id, n: 24, cmdr: false }, { id: g.id, n: 16, cmdr: false }]; if (!decks.includes(d)) decks.push(d); } })()`;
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
    // Both tabs pressed Keep in the same instant above, which no two people manage: one of the presses can come back as "moved at the same
    // moment". That is this test's doing, so the message is taken off here: the check at the end is about what follows.
    await wait(600); $('#toast').textContent = ''; W("$('#toast').textContent = ''");

    // ---- the server hands out the pages and nothing else: the table pictures are gone ----
    // (the answer is read to its end: left unread, a page of several MB fills the connection and the server, which answers one
    // request at a time, waits on it for minutes with every other request behind it)
    { const st = async u => { try { const r = await fetch(u); await r.arrayBuffer(); return r.status; } catch (e) { return String(e); } };
      ok('the game page comes from the server', (await st('/arcane-table.html')) === 200);
      ok('the card finder too', (await st('/card-finder.html')) === 200);
      ok('a table picture is no longer handed out', (await st('/battlefields/square-4p.jpg')) === 404, String(await st('/battlefields/square-4p.jpg')));
      ok('nor any other picture or file beside the pages', (await st('/battlefields/triangle-3p.jpg')) === 404 && (await st('/server.ps1')) === 404);
      ok('the game page does not ask for one', !/battlefields\//.test(await (await fetch('/arcane-table.html')).text())); }

    // ---- Helda, at the other screen, gets two triggers at the same moment ----
    const calm = () => !NET.busy && !NET.dirty && W('!NET.busy && !NET.dirty') && G.seq === W('G.seq');
    ok('the first turn reaches a main phase in both tabs', await until(() => /^main/.test(phase()) && /^main/.test(W('phase()')) && G.active === W('G.active') && !stackItems().length && calm(), 15000), phase() + ' / ' + W('phase()'));
    ok('tab one is a test page, with its own box unticked; in tab two the box is ticked, as it comes', !$('#trigAsk').checked && W("$('#trigAsk').checked"));
    const names = () => stackItems().map(f => f.x.abil ? f.x.abil.srcName.replace('Test ', '') : f.x.card.name).join(' ');
    const NAMES = "stackItems().map(f => f.x.abil ? f.x.abil.srcName.replace('Test ', '') : f.x.card.name).join(' ')";
    const inject = () => {
      const pl = G.players[1], have = id => pl.z.battlefield.find(x => x.card.id === id);
      const mk = id => { const y = inst(Cards.byId.get(id), 1); y.sick = false; pl.z.battlefield.push(y); return y; };
      const a = have('tst-bell') || mk('tst-bell'), b = have('tst-horn') || mk('tst-horn');
      pushAbility(a, 1, 'You gain 1 life.', { kind: 'trig', ctx: {} }); pushAbility(b, 1, 'Draw a card.', { kind: 'trig', ctx: {} });
      render();
    };
    const life0 = G.players[1].life, hand0 = G.players[1].z.hand.length;
    inject();
    ok('her two triggers are on the stack in both tabs', await until(() => names() === 'Bell Horn' && W(NAMES) === 'Bell Horn', 8000), names() + ' / ' + W(NAMES));
    ok('she is asked on her own screen which happens first', await until(() => W("!!$('#tgoOk') && $('#overlay').style.display === 'flex'"), 8000) && /Helda: which of your triggers happens first\?/.test(W("$('#ovBox').textContent")), W("$('#ovBox').textContent.slice(0, 80)"));
    ok('her question has the two lines, the one that would happen first at the top', W("[...document.querySelectorAll('#ovBox .tgoRow b')].map(b => b.textContent).join()") === 'Test Horn,Test Bell', W("[...document.querySelectorAll('#ovBox .tgoRow b')].map(b => b.textContent).join()"));
    ok('Mike is not asked for her', !$('#tgoOk') && trigSeat() === 1, String(trigSeat()));
    ok('…his button is grey and says she is choosing', $('#nextBtn').disabled && /Helda: ordering triggers/.test($('#nextBtn').textContent), $('#nextBtn').textContent);
    ok('…and he cannot act meanwhile', !hasPrio(0) && prioGate(0, 'cast that') === false);
    await wait(2500);
    ok('nothing resolves while she is choosing', names() === 'Bell Horn' && W(NAMES) === 'Bell Horn' && G.players[1].life === life0 && W("!!$('#tgoOk')"), names() + ' / ' + W(NAMES));
    W("document.querySelector('#ovBox .tgoRow button[data-mv=\"1\"]').click()");
    ok('she moves the top line down', W("[...document.querySelectorAll('#ovBox .tgoRow b')].map(b => b.textContent).join()") === 'Test Bell,Test Horn');
    // what happens first, seen from Mike's tab: her life when one of the two is left
    let mid = null; const watch = setInterval(() => { try { if (!mid && G && stackItems().length === 1 && !/Horn Bell|Bell Horn/.test(names())) mid = { left: names(), life: G.players[1].life, hand: G.players[1].z.hand.length }; } catch (e) { } }, 40);
    W("$('#tgoOk').click()");
    ok('her answer reaches Mike\'s tab: the two have changed places', await until(() => /^Horn Bell$|^Horn$|^$/.test(names()) && (mid || names() === 'Horn Bell' || logSeen()), 8000), names());
    function logSeen() { return G.log.some(l => /Helda puts their triggers in order: Test Bell, then Test Horn/.test(l.msg)); }
    ok('the log says so in both tabs', await until(() => logSeen() && W("G.log.some(l => /Helda puts their triggers in order: Test Bell, then Test Horn/.test(l.msg))"), 8000));
    // whoever is asked passes with their own button; the rest goes by itself
    for (let i = 0; i < 60 && (stackItems().length || W('stackItems().length')); i++) {
      if ($('#nextBtn').dataset.act === 'pass' && !$('#nextBtn').disabled && stackItems().length) $('#nextBtn').click();
      W("$('#nextBtn').dataset.act === 'pass' && !$('#nextBtn').disabled && stackItems().length && $('#nextBtn').click()");
      await wait(250);
    }
    clearInterval(watch);
    ok('both triggers resolve, in both tabs', await until(() => !stackItems().length && !W('stackItems().length') && G.players[1].life === life0 + 1 && W('G.players[1].life') === life0 + 1 && G.players[1].z.hand.length === hand0 + 1 && W('G.players[1].z.hand.length') === hand0 + 1, 10000), G.players[1].life + ' ' + G.players[1].z.hand.length + ' / ' + W('G.players[1].life') + ' ' + W('G.players[1].z.hand.length'));
    ok('the one she put first happened first: she gained the life while the draw was still on the stack', !!mid && mid.left === 'Horn' && mid.life === life0 + 1 && mid.hand === hand0, JSON.stringify(mid));
    ok('nobody is waited for any more', trigSeat() === -1 && W('trigSeat()') === -1 && !W("!!$('#tgoOk')"));

    // ---- she unticks her box: every screen knows, and nobody waits ----
    W("$('#trigAsk').checked = false; render()");
    ok('her unticked box reaches Mike\'s tab with her seat', await until(() => G.players[1].pf && G.players[1].pf.to === 0 && calm(), 8000), JSON.stringify(G.players[1].pf || null));
    const life1 = G.players[1].life, hand1 = G.players[1].z.hand.length;
    inject();
    await wait(1500);
    ok('with two triggers again nobody is asked and nobody waits', !W("!!$('#tgoOk')") && !$('#tgoOk') && trigSeat() === -1 && W('trigSeat()') === -1, String(trigSeat()));
    for (let i = 0; i < 60 && (stackItems().length || W('stackItems().length')); i++) {
      if ($('#nextBtn').dataset.act === 'pass' && !$('#nextBtn').disabled && stackItems().length) $('#nextBtn').click();
      W("$('#nextBtn').dataset.act === 'pass' && !$('#nextBtn').disabled && stackItems().length && $('#nextBtn').click()");
      await wait(250);
    }
    ok('they resolve as the game found them, in both tabs', await until(() => !stackItems().length && !W('stackItems().length') && G.players[1].life === life1 + 1 && W('G.players[1].life') === life1 + 1 && W('G.players[1].z.hand.length') === hand1 + 1, 10000), G.players[1].life + ' / ' + W('G.players[1].life') + ' ' + W('G.players[1].z.hand.length'));
    ok('both tabs still agree where the game is', await until(() => G.turn === W('G.turn') && G.active === W('G.active') && phase() === W('phase()') && calm(), 8000), G.turn + ' ' + G.active + ' ' + phase() + ' / ' + W('G.turn') + ' ' + W('G.active') + ' ' + W('phase()'));
    ok('no "moved at the same moment" in either tab', !/moved at the same moment/.test($('#toast').textContent) && !/moved at the same moment/.test(W("$('#toast').textContent")), $('#toast').textContent + ' / ' + W("$('#toast').textContent"));
    netLeave(); W('netLeave()');
    try { localStorage.removeItem('at-profiles'); } catch { }
  } catch (e) { if (e !== 0) out.push('EXCEPTION ' + (e && e.message) + '\n' + ((e && e.stack) || '')); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.concat(window.__errs.map(e => 'ERROR ' + e)).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 2500));
