// Chat.   bash run.sh tests19.js  (chat on one screen)   and   bash run-server.sh tests19.js  (chat in a real room)
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const until = async (fn, ms = 15000) => { for (let t = 0; t < ms; t += 200) { if (fn()) return true; await wait(200); } return false; };
  pickOption = async () => 0; confirmBox = async () => true; askText = async (t, d) => d;
  try {
    const mk = (name, type, mana, text, pt) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '' });
    const mountain = mk('Mountain', 'Basic Land — Mountain', '', '({T}: Add {R}.)');
    const box = () => document.getElementById('chatBox');
    const shown = () => box() && box().style.display !== 'none';
    const texts = () => [...box().querySelectorAll('#chatLog > div')].map(d => d.textContent);
    const server = location.protocol.startsWith('http');
    showTab('play');
    await wait(300);
    ok('no game and no room: the chat button is hidden', !shown());

    if (!server) {
      G = buildGame([0, 1].map(i => ({ name: 'P' + i, bot: i === 1, entries: [{ card: mountain, n: 30, cmdr: false }] })), 40, false); render();
      ok('in a game the chat button shows', shown() && /Chat/.test(box().querySelector('#chatBtn').textContent));
      ok('the chat window starts closed', box().querySelector('#chatPanel').style.display === 'none');
      box().querySelector('#chatBtn').click();
      ok('clicking the button opens it', box().querySelector('#chatPanel').style.display === 'flex' && /No messages yet/.test(box().querySelector('#chatLog').textContent));
      box().querySelector('#chatIn').value = 'hello <b>there</b>';
      box().querySelector('#chatForm').dispatchEvent(new Event('submit', { cancelable: true }));
      await wait(200);
      ok('typing and pressing Send shows the message', texts().length === 1 && /hello <b>there<\/b>/.test(texts()[0]), texts().join('|'));
      ok('the message is shown as text, never as page code', !box().querySelector('#chatLog b'));
      ok('the box is emptied after sending', box().querySelector('#chatIn').value === '');
      await chatSend('   ');
      ok('an empty message is not sent', texts().length === 1);
      await chatSend('x'.repeat(500));
      ok('a very long message is cut to 300 letters', chatList()[1].m.length === 300);
      const life = G.players[0].life; render();
      ok('chatting does not touch the game', G.players[0].life === life && G.log.every(l => !/hello/.test(l.msg)));
      showTab('decks'); await wait(100); chatRender();
      ok('during a match the other tabs cannot be opened, so the chat stays', shown() && $('#play').classList.contains('on'));
      G.over = true; render(); showTab('decks'); await wait(100); chatRender();
      ok('on other tabs (after the game) the chat is hidden', !shown());
    } else {
      const room = (await (await fetch('/room/new', { method: 'POST' })).json()).id;
      netStart(room); NET.data = {};
      await netModify(d => { d.lobby = { host: NET.cid, life: 40, seats: [{ cid: NET.cid, name: 'Ana', deckName: 'x', count: 30 }] }; d.game = null; });
      await wait(400);
      ok('in a room lobby the chat button shows', shown());
      box().querySelector('#chatBtn').click();
      await chatSend('hi from the lobby');
      ok('my message is saved in the room', (NET.data.chat || []).length === 1 && NET.data.chat[0].m === 'hi from the lobby');
      ok('…and shown in the window', texts().some(t => /hi from the lobby/.test(t)), texts().join('|'));
      // another computer writes into the room
      const other = async text => { const r = await roomGet(room, 0); const d = r.data; d.chat = [...(d.chat || []), { id: 'o' + Math.random(), cid: 'other-pc', n: 'Bo', av: '🐉', m: text, t: Date.now() }]; return roomPut(room, r.v, d); };
      box().querySelector('#chatBtn').click();                       // close the window
      await other('hello Ana');
      ok('a friend\'s message arrives by itself', await until(() => (NET.data.chat || []).length === 2));
      await wait(900);
      ok('…with the window closed, the button shows 1 unread', box().querySelector('#chatBadge').textContent === '1' && box().querySelector('#chatBadge').style.display !== 'none', box().querySelector('#chatBadge').textContent);
      ok('…and a pop-up shows who said what', /Bo: hello Ana/.test($('#toast').textContent), $('#toast').textContent);
      box().querySelector('#chatBtn').click(); await wait(100);
      ok('opening the window clears the unread count and shows both messages', box().querySelector('#chatBadge').style.display === 'none' && texts().length === 2 && /Bo/.test(texts()[1]), texts().join('|'));

      // during a game: chat must not undo a move
      await netModify(d => { const g = buildGame([{ name: 'Ana', cid: NET.cid, entries: [{ card: mountain, n: 30, cmdr: false }] }, { name: 'Bo', cid: 'other-pc', entries: [{ card: mountain, n: 30, cmdr: false }] }], 40, false); g.online = true; d.game = packGame(g); d.gv = (d.gv || 0) + 1; });
      ok('the game starts and the chat stays', await until(() => G && G.online && NET.me === 0) && (NET.data.chat || []).length === 2 && shown(), JSON.stringify([G.players.map(p => p.cid), NET.cid, !!G, G && G.online, NET.me, (NET.data.chat || []).length, shown(), $('#play').classList.contains('on')]));
      await wait(900);
      await other('nice move');                                     // the room changes on the server…
      G.players[0].life = 33; render();                             // …and I move before my screen has heard about it
      ok('a chat message arriving at the same moment does not undo my move', await until(() => !NET.dirty && !NET.busy && (NET.data.chat || []).length === 3) && G.players[0].life === 33, `${G.players[0].life} / ${(NET.data.chat || []).length}`);
      const srv = await roomGet(room, 0);
      ok('…the server has both my move and the message', srv.data.game.g.players[0].life === 33 && srv.data.chat.length === 3, `${srv.data.game.g.players[0].life} / ${srv.data.chat.length}`);
      ok('…and no "your move was undone" warning was shown', !/undone/.test($('#toast').textContent), $('#toast').textContent);
      G.players[0].life = 31; render();
      await until(() => !NET.dirty && !NET.busy); await wait(300);
      await other('gg'); await wait(1800);
      ok('a message while I am idle leaves my game exactly as it was', G.players[0].life === 31 && (NET.data.chat || []).length === 4, `${G.players[0].life} / ${(NET.data.chat || []).length}`);
      await chatSend('thanks');
      const srv2 = await roomGet(room, 0);
      ok('sending a message during the game keeps the game', srv2.data.chat.length === 5 && srv2.data.game.g.players[0].life === 31 && G.players[0].life === 31);
      netLeave(); await wait(300); chatRender();
      ok('leaving the room hides the chat', !shown());
    }
  } catch (e) { out.push('EXCEPTION ' + e.message + '\n' + (e.stack || '')); }
  document.body.insertAdjacentHTML('beforeend', '<pre id="testout">' + esc(out.concat(window.__errs.map(e => 'ERROR ' + e)).join('\n')) + '\nEND</pre>');
}, 1500));
