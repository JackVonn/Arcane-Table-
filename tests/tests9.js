// Profiles (sign in, sign out, PIN, record) and rooms (create, room code, start).
//   bash run.sh tests9.js            profiles only (the page is opened as a file)
//   bash run-server.sh tests9.js     the same plus the room checks, against a real server.ps1 on port 8799
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const until = async (fn, ms = 8000) => { for (let t = 0; t < ms; t += 100) { if (fn()) return true; await wait(100); } return false; };
  let confirms = [], texts = [];
  confirmBox = async () => (confirms.length ? confirms.shift() : true);
  askText = async (t, def) => (texts.length ? texts.shift() : def);
  try {
    try { localStorage.removeItem('at-profiles'); } catch { }
    PROF = { list: [], cur: null }; renderProfChip();
    const make = async (name, pin) => { const pr = profEdit(null); $('#peName').value = name; if (pin) $('#pePin').value = pin; $('#peOk').click(); return pr; };
    ok('signed out: the header offers Sign in', /Sign in/.test($('#profChip').textContent));
    const mike = await make('Mike');
    ok('a new profile signs you in', me() && me().name === 'Mike' && /Mike/.test($('#profChip').textContent), $('#profChip').textContent);
    ok('it is saved in this browser', JSON.parse(localStorage.getItem('at-profiles')).list.length === 1);
    const ana = await make('Ana', '1234');
    ok('second profile, with a PIN', me().name === 'Ana' && !!ana.pin && ana.pin !== '1234' && PROF.list.length === 2);
    ok('each profile has its own id for rooms', mike.cid !== ana.cid && clientId() === ana.cid);
    const dup = profEdit(null); $('#peName').value = 'mike'; $('#peOk').click(); await wait(50);
    ok('a second profile with the same name is refused', PROF.list.length === 2 && $('#overlay').style.display === 'flex');
    $('#peNo').click(); await dup;
    await profSignOut();
    ok('sign out', me() === null && /Sign in/.test($('#profChip').textContent) && JSON.parse(localStorage.getItem('at-profiles')).cur === null);
    let pr = profScreen(); await wait(50);
    ok('the sign-in screen lists the profiles', $$('#ovBox [data-i]').length === 2 && /Who is playing/.test($('#ovBox').textContent));
    $$('#ovBox [data-i]')[0].click(); await pr;
    ok('sign in without a PIN', me().name === 'Mike');
    texts = ['0000']; pr = profScreen(); await wait(50); $$('#ovBox [data-i]')[1].click(); await wait(150);
    ok('wrong PIN keeps you out', me().name === 'Mike');
    texts = ['1234']; $$('#ovBox [data-i]')[1].click(); await pr;
    ok('right PIN signs you in', me().name === 'Ana');
    profMenu(); await wait(50);
    ok('profile menu has edit, switch and sign out', !!$('#pmEdit') && !!$('#pmSwitch') && !!$('#pmOut'));
    $('#pmNo').click();

    // the Play tab before a game
    const mk = (name, type, mana, text, pt) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '' });
    const forest = mk('Forest', 'Basic Land — Forest', '', '({T}: Add {G}.)');
    Cards.add([forest]);
    if (!decks.length) { const d = newDeck('Test deck', 'casual'); d.cards = [{ id: forest.id, n: 40, cmdr: false }]; decks.push(d); }
    $('#tvKind').value = 'bf'; G = null; showTab('play'); await wait(100);
    ok('Play tab leads with a Create room button', !!$('#onCreate') && /Create room/.test($('#onCreate').textContent) && $('#onCreate').classList.contains('primary'));
    ok('and a place to type a room code', !!$('#joinCode') && !!$('#joinBtn'));
    ok('seat 1 on this computer is named after the profile', $('#seats .seat input').value === 'Ana', $('#seats .seat input').value);

    // the record
    G = buildGame([{ name: 'Ana', bot: false, entries: [{ card: forest, n: 30 }] }, { name: 'Bot 1', bot: true, entries: [{ card: forest, n: 30 }] }], 20, false);
    G.players[1].life = 0; render(); await wait(100); render();
    ok('winning a game goes on your record, once', me().stats.games === 1 && me().stats.wins === 1, JSON.stringify(me().stats));
    G = null; renderSetup();

    if (LOCAL) {
      const info = await (await fetch('/info')).json();
      ok('server: this browser is the host computer', info.isHost === true && 'hasTunnelProgram' in info, JSON.stringify(info));
      const bad = await fetch('/tunnel/start');
      ok('server: the internet link cannot be opened with a plain page visit', bad.status === 403);
      await wait(800);
      ok('a fresh browser gets no built-in decks by itself', !decks.some(d => d.starter), decks.map(d => d.name).join());
      if (!decks.length) { const d = newDeck('Test deck', 'casual'); d.cards = [{ id: forest.id, n: 40, cmdr: false }]; }      // (the page's own start-up may have reset the list after the deck above was made)
      renderSetup();
      $('#onCreate').click();
      ok('Create room opens a room', await until(() => NET && NET.data && NET.data.lobby && /Room/.test($('#setup h2').textContent), 40000), 'toast: ' + $('#toast').textContent + ' / decks: ' + decks.length + ' / onDeck: ' + ($('#onDeck') ? $('#onDeck').value : 'none'));
      const code = NET.room;
      ok('room code is 6 letters or numbers', /^[A-Z0-9]{6}$/.test(code), code);
      ok('the address bar holds the room link', location.hash === '#room=' + code);
      ok('I am in it as the host, with my picture', /Ana/.test($('#setup').textContent) && /HOST/.test($('#setup').textContent) && NET.data.lobby.seats[0].av === me().av);
      ok('the host is offered "Open to online players"', !!$('#jTunnel') && /Open to online players/.test($('#jTunnel').textContent));
      ok('the waiting screen shows the code for joining', !!$('#jCode') && $('#jCode').textContent.trim() === code && /Code for joining/.test($('#setup').textContent));
      ok('…with a button to copy it', !!$('#jCopyCode'));
      const onServer = await (await fetch('/room/' + code + '?v=0')).json();
      ok('the room is on the server', onServer.data.lobby.seats.length === 1 && onServer.data.lobby.seats[0].name === 'Ana');
      // a friend joins with the code (Mike, signed in on the same browser for the test)
      netLeave(); await wait(100);
      const prs = profScreen(); await wait(50); $$('#ovBox [data-i]')[0].click(); await prs;
      $('#joinCode').value = code.toLowerCase(); $('#joinBtn').click();
      ok('joining with the room code shows the room', await until(() => NET && NET.room === code && !!$('#jJoin')), $('#setup').textContent.slice(0, 80));
      $('#jJoin').click();
      ok('Join takes a seat', await until(() => NET && NET.data.lobby.seats.length === 2 && NET.data.lobby.seats[1].name === 'Mike'));
      ok('a guest cannot start the game', !$('#jStart'));
      // back to the host, who starts it
      netLeave(); await wait(100);
      texts = ['1234']; const prh = profScreen(); await wait(50); $$('#ovBox [data-i]')[1].click(); await prh;
      $('#joinCode').value = code; $('#joinBtn').click();
      ok('the host gets their seat back from the code', await until(() => NET && !!$('#jStart')));
      $('#jSize').value = '0'; $('#jSize').dispatchEvent(new Event('change')); await wait(600);
      $('#jStart').click();
      ok('Start game deals the game to both players', await until(() => G && G.online && G.players.length === 2 && NET.me === 0), G ? G.players.length : 'no game');
      ok('profile pictures show on the table', /Ana/.test($('#bfSeats').textContent) && G.players[0].av === me().av);
      const room = NET.room; await wait(800);
      await netForfeitLeave();
      ok('leaving a game that is going on forfeits it', !NET && !G);
      const after = await (await fetch('/room/' + room + '?v=0')).json(), gg = after.data && after.data.game && after.data.game.g;
      ok('…the room hears it: that player has lost, by forfeit, and the other one wins', !!gg && gg.players[0].lost === true && gg.players[0].forfeit === true && gg.over === true && gg.log.some(e => /Ana forfeits/.test(e.msg)), gg ? JSON.stringify(gg.players.map(q => [q.name, q.lost, q.forfeit])) + ' ' + gg.over : JSON.stringify(after).slice(0, 200));
    }
    try { localStorage.removeItem('at-profiles'); } catch { }
  } catch (e) { out.push('EXCEPTION ' + e.message + '\n' + (e.stack || '')); }
  document.body.insertAdjacentHTML('beforeend', '<pre id="testout">' + esc(out.concat(window.__errs.map(e => 'ERROR ' + e)).join('\n')) + '\nEND</pre>');
}, 2500));
