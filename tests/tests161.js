// The room lobby has an "Add bot" button and a dropdown for the deck the bot plays (instead of "Table size" and "Bots play"): the host adds bots one
// at a time, each shows as a seat (BOT) with a Remove button, a game starts with exactly the seats that are there, the bots stay in the lobby between games,
// and when the host leaves a person (never a bot) takes over.   bash run-server.sh tests161.js     (needs the real server; the second "tab" is a frame on the same page)
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const until = async (fn, ms = 15000) => { for (let t = 0; t < ms; t += 100) { try { if (fn()) return true; } catch { } await wait(100); } return false; };
  confirmBox = async () => true;
  try {
    if (!LOCAL) { ok('this suite needs the server: bash run-server.sh tests161.js', true); throw 0; }
    try { localStorage.removeItem('at-profiles'); sessionStorage.clear(); } catch { }
    PROF = { list: [], cur: null }; PROF_SEEN.clear(); renderProfChip();
    // eval / w.eval below only run strings written in this test (the second tab is driven that way, as in tests41.js): no outside data goes in
    const MK = (name) => `(() => { const c = { id: 'tst-forest', name: 'Forest', mana: '', cmc: 0, type: 'Basic Land — Forest', text: '({T}: Add {G}.)', pt: '', loy: '', img: '', sm: '', back: '' };
      Cards.add([c]); for (const nm of ${JSON.stringify(name)}) if (!decks.some(d => d.name === nm)) { const d = newDeck(nm, 'casual'); d.cards = [{ id: c.id, n: 40, cmdr: false }]; if (!decks.includes(d)) decks.push(d); } })()`;
    const DECKS_MIKE = MK(['Test deck', 'Second deck']), DECKS_HELDA = MK(['Test deck']) + '; (() => { for (let i = decks.length - 1; i >= 0; i--) if (decks[i].name !== "Test deck") decks.splice(i, 1); })()';       // Helda has no "Second deck" (the two windows share one browser's storage here, so she can pick up Mike's deck from it: take it off her list)
    const MAKE = n => `(async () => { confirmBox = async () => true; const pr = profEdit(null); $('#peName').value = '${n}'; $('#peOk').click(); await pr; })()`;

    // ---- Mike makes a room ----
    await wait(800);
    await eval(MAKE('Mike')); eval(DECKS_MIKE);
    G = null; showTab('play'); renderSetup(); await wait(100);
    $('#onCreate').click();
    ok('Mike opens a room', await until(() => NET && NET.data && NET.data.lobby, 40000), 'toast: ' + $('#toast').textContent);
    const code = NET.room;
    await until(() => $('#jAddBot'));
    const seatsNow = () => NET.data.lobby.seats, botsNow = () => seatsNow().filter(s => s.bot);

    // ---- what the host sees ----
    ok('the old table size and "Bots play" controls are gone', !$('#jSize') && !/Table size|Only the people here|Bots play|bots take the empty/.test($('#setup').textContent), $('#setup').textContent.slice(0, 80));
    ok('there is an Add bot button and a dropdown for the bot\'s deck', !!$('#jAddBot') && $('#jAddBot').textContent === 'Add bot' && !!$('#jBotDeck'));
    const optNames = [...$('#jBotDeck').options].map(o => o.textContent);
    ok('the dropdown offers a random deck and each of the host\'s decks', optNames.length === 3 && /random/.test(optNames[0]) && optNames.some(n => /^Test deck \(40\) · G$/.test(n)) && optNames.some(n => /^Second deck \(40\) · G$/.test(n)), optNames.join(' | '));
    ok('a new room has no bots: just the host', seatsNow().length === 1 && /Start game \(1 player\)/.test($('#jStart').textContent), $('#jStart').textContent);
    const idOf = nm => decks.find(d => d.name === nm).id;
    const addBot = async val => { const n = seatsNow().length; $('#jBotDeck').value = val; $('#jBotDeck').dispatchEvent(new Event('change')); $('#jAddBot').click(); return await until(() => seatsNow().length === n + 1); };

    // ---- Add bot, with a chosen deck ----
    ok('Add bot puts a bot in the next seat', await addBot(idOf('Second deck')), String(seatsNow().length));
    const b1 = seatsNow()[1];
    ok('the bot plays the deck that was chosen', b1.bot === true && b1.deckName === 'Second deck' && b1.count === 40 && /^bot-/.test(b1.cid), JSON.stringify({ ...b1, entries: b1.entries && b1.entries.length }));
    ok('the seat carries only the deck\'s name (no 40 cards in the room data)', !Array.isArray(b1.entries), JSON.stringify(Object.keys(b1)));
    ok('the list shows it with a BOT tag, its deck and a Remove button', /BOT/.test($('#setup').textContent) && $$('[data-rmbot]', $('#setup')).length === 1 && /Second deck · 40 cards/.test($('#setup').textContent));
    ok('the Start button counts people and bots', /Start game \(1 player \+ 1 bot\)/.test($('#jStart').textContent), $('#jStart').textContent);
    ok('the dropdown keeps the deck that was picked', $('#jBotDeck').value === idOf('Second deck'), $('#jBotDeck').value);
    ok('the next bot can play another deck', await addBot(idOf('Test deck')) && seatsNow()[2].deckName === 'Test deck', JSON.stringify(seatsNow().map(s => s.deckName)));
    ok('the random choice picks one of the host\'s decks', await addBot('') && ['Test deck', 'Second deck'].includes(seatsNow()[3].deckName), seatsNow()[3] && seatsNow()[3].deckName);
    ok('every bot has its own name', new Set(botsNow().map(s => s.name)).size === 3 && botsNow().every(s => ['Ember', 'Glim', 'Flicker', 'Wisp', 'Pip', 'Mote', 'Zap'].includes(s.name)), botsNow().map(s => s.name).join());

    // ---- Remove ----
    const gone = seatsNow()[1].cid, goneName = seatsNow()[1].name, keep = seatsNow().filter(s => s.bot && s.cid !== gone).map(s => s.cid + '/' + s.deckName).join();
    $$('[data-rmbot]', $('#setup'))[0].click();
    ok('Remove takes that bot out of the room', await until(() => seatsNow().length === 3 && !seatsNow().some(s => s.cid === gone)), JSON.stringify(seatsNow().map(s => s.name)));
    ok('the other bots stay as they were', botsNow().length === 2 && botsNow().map(s => s.cid + '/' + s.deckName).join() === keep, botsNow().map(s => s.cid + '/' + s.deckName).join() + ' vs ' + keep);
    ok('a new bot takes the first free name', await addBot('') && seatsNow().some(s => s.bot && s.name === goneName), seatsNow().map(s => s.name).join());

    // ---- the room fills up ----
    for (let k = 0; k < 8 && seatsNow().length < 8; k++) await addBot('');
    ok('the table takes at most 8 seats', seatsNow().length === 8 && $('#jAddBot').disabled, seatsNow().length + ' ' + $('#jAddBot').disabled);
    ok('the names go on past the list (Ember 2…)', botsNow().every(s => s.name) && new Set(seatsNow().map(s => s.name)).size === 8, seatsNow().map(s => s.name).join());
    while (seatsNow().length > 3) { const n = seatsNow().length; $$('[data-rmbot]', $('#setup'))[0].click(); await until(() => seatsNow().length === n - 1); }
    ok('Mike and two bots are left', seatsNow().length === 3 && botsNow().length === 2 && !$('#jAddBot').disabled, seatsNow().map(s => s.name).join());

    // ---- Helda joins in a second tab ----
    const fr = document.createElement('iframe'); fr.style.cssText = 'width:1200px;height:800px';
    fr.src = '/?player=2'; document.body.appendChild(fr);
    await new Promise(r => { fr.onload = r; });
    const w = fr.contentWindow, W = c => w.eval(c);
    await until(() => W('typeof profLoad') === 'function' && W('TAB_AS') === '2'); await wait(1200);
    await W(MAKE('Helda')); W(DECKS_HELDA); W('confirmBox = async () => true');
    W(`showTab('play'); renderSetup()`); await wait(200);
    W(`$('#joinCode').value = '${code}'; $('#joinBtn').click()`);
    ok('Helda sees the room with the bots in it', await until(() => W(`!!NET && NET.room === '${code}' && !!$('#jJoin') && /BOT/.test($('#setup').textContent)`)), W(`$('#setup').textContent.slice(0, 90)`));
    ok('Helda has no Add bot button, no dropdown and no Remove buttons', W(`!$('#jAddBot') && !$('#jBotDeck') && !document.querySelector('[data-rmbot]')`));
    W(`$('#jJoin').click()`);
    ok('Helda takes a seat after the bots', await until(() => seatsNow().length === 4), JSON.stringify(seatsNow().map(s => s.name)));
    ok('only the host can start', !!$('#jStart') && !W(`!!$('#jStart')`));
    ok('Helda sees "Waiting for the host" and nothing about empty seats', W(`/Waiting for the host to start the game…/.test($('#setup').textContent) && !/empty seat/.test($('#setup').textContent)`));

    // ---- the game: exactly the seats there are, the bots get their decks' cards ----
    await wait(700);
    const cidMike = clientId(), cidHelda = W('clientId()');
    $('#jStart').click();
    ok('the game starts in both tabs with two people and two bots', await until(() => G && G.online && G.players.length === 4 && W('!!G && G.online && G.players.length === 4')), 'tab1 ' + (G && G.players.length) + ' tab2 ' + W('G ? G.players.length : 0'));
    const wantOrder = ['Mike', ...botsNow().map(s => s.name + '*'), 'Helda'].join();      // the seats keep the order of the room: Mike, the bots he added, then Helda who came after
    ok('the seats are Mike, the two bots, Helda', G.players.map(p => p.name + (p.bot ? '*' : '')).join() === wantOrder, G.players.map(p => p.name + (p.bot ? '*' : '')).join() + ' vs ' + wantOrder);
    const cardsOf = p => Object.values(p.z).flat().length;
    ok('each bot has its deck\'s 40 cards', G.players.filter(p => p.bot).every(p => cardsOf(p) === 40), G.players.map(p => p.name + ':' + cardsOf(p)).join());
    ok('the bots are the ones that were added (names and decks)', botsNow().length === 2 && botsNow().every(s => G.players.some(p => p.bot && p.name === s.name)), botsNow().map(s => s.name).join() + ' vs ' + G.players.map(p => p.name).join());
    ok('Helda sees the same four players', W(`G.players.map(p => p.name).join()`) === G.players.map(p => p.name).join());
    ok('the bots\' seats in the room still carry their deck names, no cards', botsNow().every(s => s.deckName && !Array.isArray(s.entries)), JSON.stringify(botsNow().map(s => [s.name, s.deckName, s.entries && s.entries.length])));

    // ---- back to the lobby: the bots stay ----
    const before = botsNow().map(s => s.name + '/' + s.deckName).join();
    await netBackToLobby();
    ok('back in the waiting room the bots are still in their seats', await until(() => !G && !NET.data.game && botsNow().length === 2 && !!$('#jStart')) && botsNow().map(s => s.name + '/' + s.deckName).join() === before, botsNow().map(s => s.name).join());
    ok('Helda is back in the waiting room too, bots in the list', await until(() => W(`!G && !!NET && !NET.data.game && /BOT/.test($('#setup').textContent) && !!$('#jLeave')`)));
    ok('everyone\'s own game gives their deck back', await until(() => seatsNow().filter(s => !s.bot).every(s => Array.isArray(s.entries))), JSON.stringify(seatsNow().map(s => [s.name, !!s.entries])));
    await wait(500);

    // ---- the host leaves: a person takes over, the bots stay ----
    $('#jLeave').click();
    ok('Mike leaves the room', await until(() => !NET), String(!!NET));
    ok('Helda is the host now (never a bot) and the bots are still there', await until(() => W(`NET.data.lobby.host === clientId() && NET.data.lobby.seats.filter(s => s.bot).length === 2 && NET.data.lobby.seats.length === 3`)), W(`JSON.stringify(NET.data.lobby.seats.map(s => [s.name, !!s.bot])) + ' host ' + NET.data.lobby.host`));
    ok('Helda gets the Add bot button and the Remove buttons', await until(() => W(`!!$('#jAddBot') && !!$('#jBotDeck') && document.querySelectorAll('[data-rmbot]').length === 2`)));
    // the two windows share one browser's storage: her page can read Mike's "Second deck" back from it a moment late. Take it off her list first, as the earlier line did
    W(`for (let i = decks.length - 1; i >= 0; i--) if (decks[i].name !== 'Test deck') decks.splice(i, 1); renderLobby()`); await wait(300);
    ok('her dropdown lists only her own decks', W(`[...$('#jBotDeck').options].map(o => o.textContent).join('|')`) === 'a random deck of mine|Test deck (40) · G', W(`[...$('#jBotDeck').options].map(o => o.textContent).join('|')`));
    await wait(1200);
    ok('Helda\'s deck is in her seat again', await until(() => W(`NET.data.lobby.seats.filter(s => !s.bot).every(s => Array.isArray(s.entries))`)));
    // the bots were picked with Mike's decks; the new host starts: a bot whose deck she doesn't have plays one of hers
    W(`$('#jStart').click()`);
    ok('Helda starts a game with the two bots', await until(() => W(`!!G && G.online && G.players.length === 3`)), W(`G ? G.players.length : 0`));
    ok('the bots have 40 cards each even though one deck is not on her computer', W(`G.players.filter(p => p.bot).length === 2 && G.players.filter(p => p.bot).every(p => Object.values(p.z).flat().length === 40)`), W(`G.players.map(p => p.name + ':' + Object.values(p.z).flat().length).join()`));
    ok('no error was thrown', (window.__errs || []).length === 0 && W(`(window.__errs || []).length`) === 0, JSON.stringify((window.__errs || []).concat(W(`window.__errs || []`))));
  } catch (e) { if (e !== 0) out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout'; pre.textContent = out.join('\n') + '\nEND'; document.body.appendChild(pre);
}, 600));
