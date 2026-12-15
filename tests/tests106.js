// Invite links opened in your own game: the room is on the host's computer, your profiles and decks are yours.
//   bash run-server.sh tests106.js      (this page is "your game" on port 8799; the host's game is a second server on 8798)
// @host 8798
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const until = async (fn, ms = 8000) => { for (let t = 0; t < ms; t += 100) { if (fn()) return true; await wait(100); } return false; };
  confirmBox = async () => true;
  const HOST = 'http://localhost:8798';
  try {
    if (!LOCAL) { ok('opened as a file: the room checks run with run-server.sh', true); throw 0; }
    try { localStorage.removeItem('at-profiles'); } catch { }
    PROF = { list: [], cur: null }; renderProfChip();
    const make = async name => { const pr = profEdit(null); $('#peName').value = name; $('#peOk').click(); return pr; };
    await make('Mike');
    await wait(800);
    const forest = { id: 'tf-forest', name: 'Forest', type: 'Basic Land — Forest', cost: '', text: '({T}: Add {G}.)' };
    Cards.add([forest]);
    const mine = newDeck('My own deck'); mine.cards = [{ id: forest.id, n: 40, cmdr: false }];
    ok('my own game knows its version', !!(await getInfo()).build, JSON.stringify(serverInfo));

    // the host makes a room on their computer (as their game does)
    const made = await (await fetch(HOST + '/room/new', { method: 'POST' })).json();
    const code = made.id;
    ok('the host\'s server lets my game reach its rooms', /^[A-Z0-9]{6}$/.test(code || ''), JSON.stringify(made));
    let v = 0;
    const put = async data => { const r = await (await fetch(`${HOST}/room/${code}?base=${v}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })).json(); v = r.v; };
    await put({ lobby: { host: 'host-cid', life: 40, seats: [{ cid: 'host-cid', name: 'Jack', av: '', deckName: 'His deck', count: 100, entries: [], build: 'someotherver' }] }, game: null });

    // a link that points my game at another computer asks first, and No means no
    let askedTxt = ''; confirmBox = async t => { askedTxt = t; return false; };
    location.hash = roomHash(code, HOST); await wait(600);
    ok('a link to a room on another computer asks first, naming that computer', askedTxt.includes(HOST) && askedTxt.includes(code), askedTxt);
    ok('…and No joins nothing', !NET && !location.hash, NET ? NET.base : location.hash);
    confirmBox = async () => true;

    // the invite opens in my game: #room=CODE&via=<the host's address>
    location.hash = roomHash(code, HOST);
    ok('the invite opens the room on the host\'s computer', await until(() => NET && NET.room === code && NET.base === HOST && !!$('#jJoin')), $('#setup').textContent.slice(0, 120));
    ok('…signed in as my own profile, with my own decks to pick from', /Joining as/.test($('#setup').textContent) && /Mike/.test($('#setup').textContent) && [...$('#jDeck').options].some(o => /My own deck/.test(o.textContent)));
    ok('…the link it shows is the host\'s', [...$$('#setup input[readonly]')].some(i => i.value === `${HOST}/arcane-table.html#room=${code}`), [...$$('#setup input[readonly]')].map(i => i.value).join(' | '));
    ok('…and it does not offer to open my computer to online players', !$('#jTunnel'));
    ok('the address bar keeps where the room is, so a reload finds it again', location.hash === roomHash(code, HOST), location.hash);
    $('#jDeck').value = mine.id; $('#jJoin').click();
    ok('Join takes a seat in the host\'s room', await until(() => NET && NET.data.lobby.seats.length === 2), JSON.stringify(NET && NET.data && NET.data.lobby.seats.map(x => x.name)));
    const there = await (await fetch(`${HOST}/room/${code}?v=0`)).json();
    v = there.v;
    ok('…the host\'s server has me, with my deck', there.data.lobby.seats[1].name === 'Mike' && there.data.lobby.seats[1].deckName === 'My own deck' && there.data.lobby.seats[1].count === 40);
    renderLobby(); await wait(300);
    ok('a player on a different version of the game is pointed out', /different version/.test($('#setup').textContent));
    const same = JSON.parse(JSON.stringify(there.data)); same.lobby.seats[0].build = serverInfo.build; await put(same);
    const odd = JSON.parse(JSON.stringify(same)); odd.lobby.seats[0].count = '<b id="injected">9</b>'; await put(odd);
    await until(() => typeof NET.data.lobby.seats[0].count === 'string'); renderLobby(); await wait(300);
    ok('what a room says about a deck\'s size is shown as a number only', !document.getElementById('injected') && /His deck · 0 cards/.test($('#setup').textContent), $('#setup').textContent.match(/His deck[^·]*·[^c]*cards/));
    ok('…and not when the versions match', await until(() => NET.data.lobby.seats[0].build === serverInfo.build) && (renderLobby(), await wait(300), !/different version/.test($('#setup').textContent)));

    // pasting the whole invite link in "Got a room code or invite link?"
    netLeave(); await wait(100);
    ok('leaving forgets the host\'s address', !roomBase() && !location.hash);
    renderSetup();
    $('#joinCode').value = `${HOST}/arcane-table.html#room=${code}`; $('#joinBtn').click();
    ok('pasting the invite link joins the room on the host\'s computer', await until(() => NET && NET.room === code && NET.base === HOST), NET ? NET.base : 'no room');
    netLeave(); await wait(100); renderSetup();
    $('#joinCode').value = code; $('#joinBtn').click();
    ok('a bare code still means a room on my own computer (there is none here)', await until(() => !NET), NET ? NET.base : '');
    ok('an address with a path is not taken as a room address', okBase('https://example.com/x') === '' && okBase('https://a.b:99') === 'https://a.b:99' && okBase('javascript:alert(1)') === '' && okBase('https://u:p@a.b') === '');
    location.hash = '#room=' + code + '&via=' + encodeURIComponent('https://example.com/steal');
    ok('…and an invite with a path in it opens nothing elsewhere', viaFromHash() === '');
    history.replaceState(null, '', location.pathname); await wait(300); if (NET) netLeave(); await wait(100);

    // the question someone gets who opened the invite link in the browser
    INVITE = code; render();
    ok('opened in the browser: it offers to open it in their own Arcane Table', !!$('#ivApp') && /Open in my Arcane Table/.test($('#ivApp').textContent) && !!$('#ivLocal') && !!$('#ivWeb'), $('#setup').textContent.slice(0, 100));
    ok('…or to play right there in the browser', /Play here in this browser/.test($('#ivWeb').textContent));
    INVITE = null; render();
  } catch (e) { if (e !== 0) out.push('EXCEPTION ' + e.message + '\n' + (e.stack || '')); }
  try { localStorage.removeItem('at-profiles'); } catch { }
  document.body.insertAdjacentHTML('beforeend', '<pre id="testout">' + esc(out.concat(window.__errs.map(e => 'ERROR ' + e)).join('\n')) + '\nEND</pre>');
}, 2500));
