// An illegal deck in a real room (two tabs of one browser): Mike's Commander deck has a custom card in it. Helda sees the card and votes,
// the host waits, a rejected deck is fixed on a copy (the saved deck stays as it is) and then the game starts with the fixed deck.
//   bash run-server.sh tests145.js
// (eval / w.eval below only run the code strings written in this file, in this tab and in the second tab: that is how the existing two-tab tests drive a second player)
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const until = async (fn, ms = 15000) => { for (let t = 0; t < ms; t += 100) { try { if (fn()) return true; } catch { } await wait(100); } return false; };
  confirmBox = async () => true;
  try {
    if (!LOCAL) { ok('this suite needs the server: bash run-server.sh tests145.js', true); throw 0; }
    try { localStorage.removeItem('at-profiles'); sessionStorage.clear(); } catch { }
    PROF = { list: [], cur: null }; PROF_SEEN.clear(); renderProfChip();
    // 100 cards: a colourless commander, basic lands, and for Mike one custom card
    const MKDECK = (name, brew) => `(() => { const m = (id, nm, extra = {}) => ({ id, name: nm, mana: '', cmc: 0, type: 'Artifact', text: '', pt: '', loy: '', img: '', sm: '', back: '', ci: '', ...extra });
      Cards.add([m('tst-cmd', 'Test Commander', { type: 'Legendary Artifact Creature — Golem', pt: '2/2' }), m('tst-wastes', 'Wastes', { type: 'Basic Land', text: '({T}: Add {C}.)' }), m('custom-brew', 'Home Brew', { custom: true })]);
      if (!decks.some(d => d.name === '${name}')) { const d = newDeck('${name}'); d.cards = [{ id: 'tst-cmd', n: 1, cmdr: true }, ${brew ? "{ id: 'custom-brew', n: 1, cmdr: false }, " : ''}{ id: 'tst-wastes', n: ${brew ? 98 : 99}, cmdr: false }]; if (!decks.includes(d)) decks.push(d); } })()`;
    const MAKE = n => `(async () => { confirmBox = async () => true; const pr = profEdit(null); $('#peName').value = '${n}'; $('#peOk').click(); await pr; })()`;

    // ---- tab one: Mike makes a room with the deck that has the custom card ----
    await wait(800);
    await eval(MAKE('Mike')); eval(MKDECK('Mike deck', true));
    G = null; showTab('play'); renderSetup(); await wait(100);
    $('#onCreate').click();
    ok('Mike opens a room with a deck that is not legal (a custom card): it is not refused', await until(() => NET && NET.data && NET.data.lobby, 40000), 'toast: ' + $('#toast').textContent);
    const code = NET.room;
    ok('his seat carries what makes it illegal', !!NET.data.lobby.seats[0].review && NET.data.lobby.seats[0].review.cards[0].n === 'Home Brew' && /custom card/.test(NET.data.lobby.seats[0].review.cards[0].w), JSON.stringify(NET.data.lobby.seats[0].review));
    await until(() => $('#jStart'));
    ok('alone in the room there is nobody to ask, so he can start', !!$('#jStart') && !$('#jStart').disabled && !!document.querySelector('#setup .rvbox'));

    // ---- tab two: Helda, with a legal deck ----
    const fr = document.createElement('iframe'); fr.style.cssText = 'width:1200px;height:800px';
    fr.src = '/?player=2'; document.body.appendChild(fr);
    await new Promise(r => { fr.onload = r; });
    const w = fr.contentWindow, W = c => w.eval(c);
    await until(() => W('typeof profLoad') === 'function' && W('TAB_AS') === '2'); await wait(1200);
    await W(MAKE('Helda')); W(MKDECK('Helda deck', false));
    W('confirmBox = async () => true'); W(`showTab('play'); renderSetup()`); await wait(200);
    W(`$('#joinCode').value = '${code}'; $('#joinBtn').click()`);
    ok('Helda sees the room', await until(() => W(`!!NET && NET.room === '${code}' && !!$('#jJoin')`)));
    W(`$('#jDeck').value = decks.find(d => d.name === 'Helda deck').id; $('#jJoin').click()`);      // the two tabs share the saved decks: she picks her own
    ok('and takes a seat', await until(() => NET.data.lobby.seats.length === 2));
    ok('her own deck is legal: nothing on her seat', NET.data.lobby.seats[1].review === null, JSON.stringify(NET.data.lobby.seats[1].review));

    // ---- she is asked ----
    const box1 = () => W(`(document.querySelector('#setup .rvbox') || {}).textContent || ''`);
    ok('Helda sees the card that makes Mike\'s deck illegal, and can approve or reject', await until(() => /Home Brew/.test(box1()) && /custom card/.test(box1()) && W(`!!document.querySelector('[data-vote="ok"]') && !!document.querySelector('[data-vote="no"]')`)), box1().slice(0, 200));
    ok('Mike\'s game waits: Start is off and he is told why', await until(() => $('#jStart') && $('#jStart').disabled && $('#rvWait') && /can start once Mike has a deck the room accepts/.test($('#rvWait').textContent)), $('#rvWait') && $('#rvWait').textContent);
    ok('Mike has a button to fix his deck, and cannot vote on it', !!$('#rvFix') && !document.querySelector('#setup [data-vote]'));

    // ---- she approves, then changes her mind ----
    W(`document.querySelector('[data-vote="ok"]').click()`);
    ok('approved: Mike can start', await until(() => $('#jStart') && !$('#jStart').disabled && /Approved/.test((document.querySelector('#setup .rvbox') || {}).textContent || '')), (document.querySelector('#setup .rvbox') || {}).textContent);
    W(`document.querySelector('[data-vote="no"]').click()`);
    ok('rejected: Start is off again and Mike is told to fix it', await until(() => $('#jStart') && $('#jStart').disabled && /turned this deck down/.test((document.querySelector('#setup .rvbox') || {}).textContent || '')));
    ok('…and Helda sees that Mike has to fix it', await until(() => /Mike has to fix this deck before the game can start/.test(box1())), box1());

    // ---- Mike fixes it on a copy ----
    $('#rvFix').click();
    ok('Mike gets a Decks screen with a copy of his deck', await until(() => FIX && $('#decks').classList.contains('on') && /Still not legal: Home Brew/.test($('#fixBar').textContent)), $('#fixBar').textContent);
    ok('…it is only a copy: his deck list is that one deck', decks.length === 1 && decks[0].gameCopy === true && $$('#deckList .ditem').length === 1);
    document.querySelector('#deckMain .dline[data-id="custom-brew"] [data-d="-1"]').click(); await wait(100);
    document.querySelector('#deckMain .dline[data-id="tst-wastes"] [data-d="1"]').click(); await wait(100);
    ok('he replaces the custom card with a land: legal now', /✔ Legal now/.test($('#fixBar').textContent) && !$('#fixUse').disabled, $('#fixBar').textContent);
    $('#fixUse').click();
    ok('his seat in the room is legal, with no review', await until(() => !FIX && NET.data.lobby.seats[0].review === null && !NET.data.lobby.seats[0].entries.some(e => e.card.id === 'custom-brew')), JSON.stringify(NET.data.lobby.seats[0].review));
    ok('…the lobby shows no vote any more, in both tabs, and Mike can start', await until(() => !document.querySelector('#setup .rvbox') && !W(`!!document.querySelector('#setup .rvbox')`) && $('#jStart') && !$('#jStart').disabled));
    const saved = decks.find(d => d.name === 'Mike deck'), inDb = ((await DB.get('decks')) || []).find(d => d.name === 'Mike deck');
    ok('Mike\'s saved deck still has the custom card, in the page and in what is stored', decks.length >= 1 && saved && saved.cards.some(e => e.id === 'custom-brew') && deckCount(saved) === 100 && inDb && inDb.cards.some(e => e.id === 'custom-brew'), JSON.stringify(saved && saved.cards));
    ok('…and nothing is left of the copy', !FIX && !decks.some(d => d.gameCopy) && !((await DB.get('decks')) || []).some(d => d.gameCopy));

    // ---- Helda picks the deck with the custom card herself: now Mike is asked ----
    W(`$('#jDeck').value = decks.find(d => d.name === 'Mike deck').id; $('#jSwap').click()`);
    ok('Helda switches to it: her seat carries the review, and she is told the room will be asked', await until(() => NET.data.lobby.seats[1].review && NET.data.lobby.seats[1].review.cards[0].n === 'Home Brew' && W(`/not a legal Commander deck/.test($('#toast').textContent)`)), W(`$('#toast').textContent`));
    ok('Mike is asked, with buttons, and the game waits for him', await until(() => /Helda/.test((document.querySelector('#setup .rvbox') || {}).textContent || '') && !!document.querySelector('#setup [data-vote="ok"]') && $('#jStart').disabled));
    document.querySelector('#setup [data-vote="ok"]').click();
    ok('he approves it: the game can start', await until(() => !$('#jStart').disabled && /Approved/.test((document.querySelector('#setup .rvbox') || {}).textContent || '')));
    W(`$('#jDeck').value = decks.find(d => d.name === 'Helda deck').id; $('#jSwap').click()`);
    ok('Helda goes back to her own deck: the vote is gone', await until(() => NET.data.lobby.seats[1].review === null && !document.querySelector('#setup .rvbox') && !$('#jStart').disabled));

    // ---- the game uses the fixed deck ----
    $('#jSize').value = '0'; $('#jSize').dispatchEvent(new Event('change')); await wait(700);
    $('#jStart').click();
    ok('the game starts in both tabs', await until(() => G && G.online && G.players.length === 2 && W('!!G && G.online && G.players.length === 2')), 'tab1 ' + !!G + ' tab2 ' + W('!!G'));
    const cardsOf = g => g.players[0].z && Object.values(g.players[0].z).flat().map(x => x.card.name);
    const all = cardsOf(G);
    ok('Mike plays the fixed deck: 100 cards, no Home Brew', all.length === 100 && !all.includes('Home Brew') && all.filter(n => n === 'Wastes').length === 99, all.length + ' cards, ' + all.filter(n => n === 'Wastes').length + ' Wastes');
    ok('Helda sees the same game', W(`Object.values(G.players[0].z).flat().filter(x => x.card.name === 'Home Brew').length`) === 0 && W(`Object.values(G.players[0].z).flat().length`) === 100);
  } catch (e) { if (e !== 0) out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
