// Your own picture as a profile image, presence dots, speech bubbles at seats, pointing at a card, Thundering Raiju.
// bash run.sh tests27.js 200000      and      bash run-server.sh tests27.js   (room parts)
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const until = async (fn, ms = 15000) => { for (let t = 0; t < ms; t += 200) { if (fn()) return true; await wait(200); } return false; };
  const settle = async () => { for (let i = 0; i < 80 && (stackItems().length || resolving || tickBusy); i++) await wait(250); await wait(100); };
  pickOption = async () => 0; confirmBox = async () => true; askText = async (t, d) => d;
  try {
    const mk = (name, type, mana, text, pt) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '' });
    const forest = mk('Forest', 'Basic Land — Forest', '', '({T}: Add {G}.)');
    const put = (card, p, extra) => { const x = inst(card, p); delete x.sick; Object.assign(x, extra || {}); G.players[p].z.battlefield.push(x); return x; };
    // a small real picture, made here: a 200x120 canvas turned into a file
    const cv = document.createElement('canvas'); cv.width = 200; cv.height = 120; const cx = cv.getContext('2d'); cx.fillStyle = '#c33'; cx.fillRect(0, 0, 200, 120); cx.fillStyle = '#39f'; cx.fillRect(60, 20, 80, 80);
    const blob = await new Promise(r => cv.toBlob(r, 'image/png'));
    const file = new File([blob], 'me.png', { type: 'image/png' });
    const server = location.protocol.startsWith('http');
    showTab('play'); await wait(300);

    const pic = await shrinkImage(file);
    ok('a photo is shrunk to a small square picture', isImgAv(pic) && pic.length < 20000, pic.length);
    const dim = await new Promise(r => { const im = new Image(); im.onload = () => r(im.width + 'x' + im.height); im.src = pic; });
    ok('…96 by 96, cropped from the middle', dim === '96x96', dim);
    ok('a text file is refused', await shrinkImage(new File(['hello'], 'x.txt', { type: 'text/plain' })).then(() => false, () => true));
    ok('only real picture data is ever shown as a picture', avHTML('data:text/html;base64,PHNjcmlwdD4=') === '' && avHTML('data:image/png;base64,AA"onerror="x') === '' && /<img/.test(avHTML(pic)) && avHTML('🐉') === '🐉');
    ok('a symbol with page code in it is shown as plain text', avHTML('<b>x</b>') === '&lt;b&gt;x&lt;/b&gt;');

    // the profile window: upload button, preview, saved on the profile
    const done = profEdit(null); await wait(200);
    ok('the profile window has "Use my own picture"', !!$('#peUp') && !!$('#peFile') && $('#peFile').accept === 'image/*');
    const dt = new DataTransfer(); dt.items.add(file); $('#peFile').files = dt.files; $('#peFile').dispatchEvent(new Event('change'));
    ok('choosing a photo shows it as the preview', await until(() => !!$('#pePrev img'), 5000));
    $('#peName').value = 'Ana'; $('#peOk').click();
    const prof = await done;
    ok('the photo is saved as the profile picture', !!prof && isImgAv(prof.av) && me() && me().name === 'Ana', prof && String(prof.av).slice(0, 30));
    await wait(200);
    ok('it shows next to my name at the top of the page', !!document.querySelector('#profBtn img.avimg'));

    if (!server) {
      // offline game: picture at my seat, chat bubble, pointing
      $('#tableView').checked = false;
      G = buildGame([{ name: 'Ana', bot: false, entries: [{ card: forest, n: 30, cmdr: false }] }, { name: 'Bot', bot: true, entries: [{ card: forest, n: 30, cmdr: false }] }], 40, false); render();
      ok('my photo shows at my seat in the game', !!document.querySelector('#boards .pboard[data-p="0"] .phead img.avimg'), document.querySelector('#boards .phead').innerHTML.slice(0, 120));
      ok('a bot gets a sparkle instead', /✨/.test(document.querySelector('#boards .pboard[data-p="1"] .phead').textContent));
      CHAT.key = null; chatRender(); chatBubbles();
      await chatSend('hello table'); chatBubbles();
      const bub = [...document.querySelectorAll('#fxLayer .chatBubble')];
      ok('what I say pops up as a speech bubble at my seat', bub.length === 1 && bub[0].textContent === 'hello table', bub.map(b => b.textContent).join('|'));
      ok('my photo is not copied into every chat message', chatList().every(m => !isImgAv(m.av)) && /<img/.test(avHTML(chatAv(chatList()[0]))));
      const bear = put(mk('Bear', 'Creature — Bear', '{1}{G}', '', '2/2'), 1); render();
      document.querySelector(`#table .ci[data-uid="${bear.uid}"]`).dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 50, clientY: 50 }));
      const pt0 = document.querySelector('#ctx [data-a="point"]');
      ok('right-click offers "Point at this", also on an opponent\'s card', !!pt0);
      FXS.played.length = 0; pt0.click(); await wait(200);
      ok('pointing is shown on the card and written in the log', FXS.played.some(e => e.t === 'point' && e.uid === bear.uid && e.by === 'Ana') && G.log.some(l => /Ana points at Bear/.test(l.msg)));
      ok('there is a Sounds switch, and a chime never breaks anything', !!$('#soundOn') && (() => { try { chime('turn'); chime('chat'); return true; } catch (e) { return false; } })());

      // Thundering Raiju
      G = buildGame([0, 1, 2].map(i => ({ name: 'P' + i, bot: false, entries: [{ card: forest, n: 30, cmdr: false }] })), 40, false); G.active = 0; G.phase = 'main1';
      const raiju = put(mk('Thundering Raiju', 'Creature — Spirit', '{2}{R}{R}', 'Haste\nWhenever this creature attacks, put a +1/+1 counter on target creature you control. Then this creature deals X damage to each opponent, where X is the number of modified creatures you control other than this creature.', '3/3'), 0);
      const friend = put(mk('Friend', 'Creature — Fox', '{1}', '', '1/1'), 0), armed = put(mk('Armed', 'Creature — Fox', '{1}', '', '1/1'), 0);
      put(mk('Blade', 'Artifact — Equipment', '{1}', 'Equip {1}'), 0, { att: armed.uid }); render();
      let picks = ['Friend']; pickOption = async (t, labels) => { const w = picks.shift(); if (w == null) return 0; const i = labels.findIndex(l => l.includes(w)); return i < 0 ? 0 : i; };
      G.phase = 'attack'; await toggleAttack(raiju, 0, 1); nextPhase(); await wait(300); await settle();
      ok('Thundering Raiju: a counter on my creature, then 2 damage to each opponent (two modified creatures)', friend.counters['+1/+1'] === 1 && G.players[1].life === 38 && G.players[2].life === 38, `${JSON.stringify(friend.counters)} ${G.players.map(p => p.life).join()} ${G.log.filter(l => /by hand/.test(l.msg)).map(l => l.msg).join('|')}`);
    } else {
      // a real room: picture in the lobby, presence, a friend joining
      const room = (await (await fetch('/room/new', { method: 'POST' })).json()).id;
      netStart(room); NET.data = {};
      await netModify(d => { d.lobby = { host: NET.cid, life: 40, seats: [{ cid: NET.cid, name: 'Ana', av: me().av, deckName: 'x', count: 30 }] }; d.game = null; });
      await wait(500);
      ok('my photo shows in the room lobby', !!document.querySelector('#setup .ditem img.avimg'), $('#setup').innerHTML.length);
      ok('…with a green "here" dot', !!document.querySelector('#setup .ditem .presdot') && /here/.test(document.querySelector('#setup .ditem .presdot').title));
      const other = async fn => { const r = await roomGet(room, 0); const d = r.data; fn(d); return roomPut(room, r.v, d); };
      await other(d => { d.lobby.seats.push({ cid: 'pc-bo', name: 'Bo', av: '🐉', deckName: 'y', count: 30 }); d.seen = { ...(d.seen || {}), 'pc-bo': 1 }; });
      ok('a friend joining is announced', await until(() => /Bo joined the room/.test($('#toast').textContent)), $('#toast').textContent);
      ok('…and is listed as here', await until(() => document.querySelectorAll('#setup .ditem').length === 2) && !isAway('pc-bo'));
      presenceBeat(); await wait(800);
      const srv = await roomGet(room, 0);
      ok('my screen tells the room "I\'m here"', !!(srv.data.seen && srv.data.seen[NET.cid]), JSON.stringify(srv.data.seen));
      PRES.heard['pc-bo'] = Date.now() - 80000;                 // nothing heard from Bo for over a minute
      ok('someone who goes quiet is marked away', isAway('pc-bo') && /away/.test(presenceDot('pc-bo')) && !isAway(NET.cid));
      await other(d => { d.seen['pc-bo'] = 2; }); await until(() => !isAway('pc-bo'), 6000);
      ok('…and "here" again as soon as their screen is heard from', !isAway('pc-bo'));
      // in the game: photo at my seat (looked up from the room, not stored in the game), bubble for a friend's message
      $('#tableView').checked = false;
      await netModify(d => { const g = buildGame([{ name: 'Ana', cid: NET.cid, av: me().av, entries: [{ card: forest, n: 30, cmdr: false }] }, { name: 'Bo', cid: 'pc-bo', av: '🐉', entries: [{ card: forest, n: 30, cmdr: false }] }], 40, false); g.online = true; d.game = packGame(g); d.gv = (d.gv || 0) + 1; });
      await until(() => G && G.online && NET.me === 0); await wait(500);
      ok('in the online game my photo shows at my seat', !!document.querySelector('#boards .pboard[data-p="0"] .phead img.avimg'));
      ok('…but the photo is not stored in the game itself', !JSON.stringify(NET.data.game).includes('data:image'));
      ok('…and my friend\'s symbol shows at theirs', /🐉/.test(document.querySelector('#boards .pboard[data-p="1"] .phead').textContent));
      const before = G.players[0].life;
      await other(d => { d.chat = [...(d.chat || []), { id: 'b1', cid: 'pc-bo', n: 'Bo', av: '🐉', m: 'nice deck!', t: Date.now() }]; });
      ok('a friend\'s message pops up as a bubble at their seat', await until(() => [...document.querySelectorAll('#fxLayer .chatBubble')].some(b => b.textContent === 'nice deck!'), 8000));
      ok('…without disturbing the game', G.players[0].life === before && G.online);
      netLeave();
    }
  } catch (e) { out.push('EXCEPTION ' + e.message + '\n' + (e.stack || '')); }
  document.body.insertAdjacentHTML('beforeend', '<pre id="testout">' + esc(out.concat(window.__errs.map(e => 'ERROR ' + e)).join('\n')) + '\nEND</pre>');
}, 1500));
