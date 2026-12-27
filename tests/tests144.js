// @memory-storage
// An illegal deck in a room: illegal cards (custom, banned) are shown, the others vote, half or more rejecting means the player fixes a copy of the deck
// (only for that game), and the host waits for the vote.  The room itself is stood in for here; tests145.js does it in a real room.
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const until = async (fn, ms = 4000) => { for (let t = 0; t < ms; t += 50) { try { if (fn()) return true; } catch { } await wait(50); } return false; };
  const realNM = netModify, realSf = sf, realSet = DB.set;
  try {
    await wait(700);
    const mk = (id, name, extra = {}) => ({ id, name, mana: '', cmc: 0, type: 'Artifact', text: '', pt: '', loy: '', img: '', sm: '', back: '', ci: '', ...extra });
    const U = n => '00000000-0000-4000-8000-' + String(n).padStart(12, '0');
    const cmd = mk('tst-cmd', 'Test Commander', { type: 'Legendary Artifact Creature — Golem', pt: '2/2' });
    const wastes = mk('tst-wastes', 'Wastes', { type: 'Basic Land', text: '({T}: Add {C}.)' });
    const brew = mk('custom-brew', 'Home Brew', { custom: true });
    const ban = mk(U(1), 'Banned Thing', { lg: 'banned' }), nlg = mk(U(2), 'Silver Thing', { lg: 'not_legal' }), fine = mk(U(3), 'Fine Thing', { lg: 'legal' });
    const red = mk('tst-red', 'Red Thing', { ci: 'R', mana: '{R}' });
    const unknown = mk(U(4), 'Unknown Thing');                // saved by an earlier version: no word on Commander legality
    Cards.add([cmd, wastes, brew, ban, nlg, fine, red, unknown]);
    const deckOf = (name, extra, opts = {}) => {
      const cards = [{ id: 'tst-cmd', n: 1, cmdr: true }, ...extra.map(id => ({ id, n: 1, cmdr: false }))];
      cards.push({ id: 'tst-wastes', n: (opts.total || 100) - cards.reduce((a, e) => a + e.n, 0), cmdr: false });
      return { id: 'd-' + name.replace(/\W/g, ''), name, format: opts.format || 'commander', cards };
    };
    const legalDeck = deckOf('Legal deck', [U(3)]);
    const badDeck = deckOf('Bad deck', ['custom-brew']);
    decks.length = 0; decks.push(badDeck, legalDeck); curDeck = badDeck;

    // ---------- which cards are illegal ----------
    ok('a custom card is an illegal card', illegalWhy(brew) === 'custom card');
    ok('a card Scryfall lists as banned in Commander is one', illegalWhy(ban) === 'banned in Commander');
    ok('…and one that is not legal in Commander', illegalWhy(nlg) === 'not legal in Commander');
    ok('…a legal card, or one with no word on it yet, is not', illegalWhy(fine) === '' && illegalWhy(unknown) === '' && illegalWhy(wastes) === '');
    const iss = deckIssues(deckOf('Mixed', ['custom-brew', U(1), U(2), U(3)]));
    ok('the deck check lists the illegal cards with the reason', iss.bad.length === 3 && iss.bad.some(x => x.c.name === 'Home Brew' && x.why === 'custom card') && iss.bad.some(x => x.c.name === 'Banned Thing' && /banned/.test(x.why)) && iss.bad.some(x => x.c.name === 'Silver Thing'), JSON.stringify(iss.bad.map(x => x.c.name + ':' + x.why)));
    ok('a legal deck has none', deckIssues(legalDeck).bad.length === 0 && !deckIssues(legalDeck).notes.length);
    ok('the Commander count of the test decks is 100', deckCount(legalDeck) === 100 && deckCount(badDeck) === 100);

    // ---------- the Decks tab shows them ----------
    curDeck = badDeck; showTab('decks'); renderDecks();
    let banner = $('#deckMain').textContent;
    ok('the Decks tab says which cards are not legal in Commander', /Not legal in Commander:\s*Home Brew \(custom card\)/.test(banner) && !/✔ Legal Commander deck/.test(banner), banner.slice(0, 300));
    curDeck = legalDeck; renderDecks();
    ok('…and a legal deck still gets its tick', /✔ Legal Commander deck/.test($('#deckMain').textContent) && !/Not legal in Commander/.test($('#deckMain').textContent));

    // ---------- what goes on the seat ----------
    ok('a legal Commander deck has nothing to approve', deckReview(legalDeck) === null);
    ok('…and neither has a deck of another format', deckReview(deckOf('Casual', ['custom-brew'], { format: 'casual' })) === null);
    const rv = deckReview(badDeck);
    ok('a deck with a custom card needs approval, naming the card and why', rv && rv.cards.length === 1 && rv.cards[0].n === 'Home Brew' && /custom card/.test(rv.cards[0].w) && !rv.notes.length && typeof rv.votes === 'object' && !Object.keys(rv.votes).length, JSON.stringify(rv));
    const rv2 = deckReview(deckOf('Wrong', ['tst-red', 'custom-brew', U(1)]));
    ok('every reason a card is wrong is on its line, one line per card', rv2.cards.length === 3 && /outside the commander's colours \(red\)/.test(rv2.cards.find(k => k.n === 'Red Thing').w), JSON.stringify(rv2.cards));
    const dup = deckOf('Dup', [U(3)]); dup.cards.find(e => e.id === U(3)).n = 2; dup.cards.find(e => e.id === 'tst-wastes').n -= 1;
    ok('extra copies of a card are named too', deckReview(dup).cards.some(k => k.n === 'Fine Thing' && /more than one copy/.test(k.w)), JSON.stringify(deckReview(dup)));
    const short = deckOf('Short', [], { total: 98 });
    ok('a deck that is not 100 cards says so', deckReview(short).notes.some(n => /98 cards/.test(n)) && deckReview(short).cards.length === 0, JSON.stringify(deckReview(short)));
    const nocmd = deckOf('No cmd', []); nocmd.cards.forEach(e => e.cmdr = false);
    ok('…and one with no commander marked', deckReview(nocmd).notes.some(n => /No commander is marked/.test(n)), JSON.stringify(deckReview(nocmd)));
    ok('the seat made from an illegal deck carries the review, from a legal one none', seatFrom('Me', badDeck).review.cards[0].n === 'Home Brew' && seatFrom('Me', legalDeck).review === null);
    const many = deckOf('Many', []); for (let i = 0; i < 70; i++) { const c = mk('custom-m' + i, 'Brew ' + i, { custom: true }); Cards.add([c]); many.cards.push({ id: c.id, n: 1, cmdr: false }); } many.cards.find(e => e.id === 'tst-wastes').n -= 70;
    ok('a very long list is cut short, and says how many more', deckReview(many).cards.length === 60 && deckReview(many).more === 10);

    // ---------- the vote: half or more rejecting, more than half approving ----------
    const seatsOf = (n, votes, extra = []) => {
      const owner = { cid: 'o', name: 'Owner', review: { cards: [], notes: [], votes: {} } }, vs = Array.from({ length: n }, (_, i) => ({ cid: 'v' + i, name: 'V' + i })).concat(extra);
      vs.forEach((v, i) => { if (votes[i]) owner.review.votes[v.cid] = votes[i]; });
      return [owner, ...vs];
    };
    const st = (n, votes, extra) => { const s = seatsOf(n, votes, extra); return reviewTally(s[0], s).state; };
    ok('alone in the room: nobody to ask, so it can be played', st(0, []) === 'approved');
    ok('one other: waiting, approved, rejected', st(1, []) === 'pending' && st(1, ['ok']) === 'approved' && st(1, ['no']) === 'rejected');
    ok('two others: one no is half, so rejected', st(2, ['no']) === 'rejected' && st(2, ['ok', 'no']) === 'rejected' && st(2, ['ok', 'ok']) === 'approved' && st(2, ['ok']) === 'pending');
    ok('three others: two approvals settle it, one no does not, two do', st(3, ['ok', 'ok']) === 'approved' && st(3, ['no']) === 'pending' && st(3, ['no', 'no']) === 'rejected' && st(3, ['ok', 'no']) === 'pending');
    ok('four others: two no is half, three approvals settle it, two and one do not', st(4, ['no', 'no']) === 'rejected' && st(4, ['ok', 'ok', 'ok']) === 'approved' && st(4, ['ok', 'ok', 'no']) === 'pending' && st(4, ['ok', 'ok']) === 'pending');
    ok('bots do not vote', st(1, ['no'], [{ cid: 'bot-1', name: 'Bot', bot: true }]) === 'rejected' && st(0, [], [{ cid: 'bot-1', name: 'Bot', bot: true }]) === 'approved');
    ok('a vote from someone who has left does not count', (() => { const s = seatsOf(2, ['ok', 'ok']); s[0].review.votes.gone = 'no'; s[0].review.votes.gone2 = 'no'; return reviewTally(s[0], s).state === 'approved'; })());
    ok('a deck with no review is simply legal, and bad data does not break it', (() => { const s = seatsOf(1, []); s[0].review.votes = 'x'; const a = reviewTally(s[0], s).state, b = reviewTally({ cid: 'o' }, s).state, c = reviewTally({ cid: 'o', review: 5 }, s).state; return a === 'pending' && b === 'legal' && c === 'legal'; })());
    NET = { cid: 'me' }; PRES.heard.v0 = Date.now() - 200000;
    ok('someone who has gone quiet is not asked, and their vote does not count', (() => { const s = seatsOf(2, ['no', 'ok']); return reviewTally(s[0], s).n === 1 && reviewTally(s[0], s).state === 'approved'; })());
    delete PRES.heard.v0; NET = null;

    // ---------- the lobby: the cards, the vote, and the host waiting ----------
    serverInfo = {};
    const me0 = clientId();
    let modified = 0;
    netModify = async fn => { const d = JSON.parse(JSON.stringify(NET.data)); if (fn(d) === false) return false; modified++; NET.data = d; NET.v++; return true; };
    const nasty = '<img src=x onerror="window.__pwn=1">Mike';
    const mike = { cid: 'cid-mike', name: nasty, deckName: 'Bad "deck"', count: 100, entries: deckEntries(badDeck), review: deckReview(badDeck) };
    const mine = { cid: me0, name: 'Me', deckName: 'Legal deck', count: 100, entries: deckEntries(legalDeck), review: null };
    NET = { room: 'TEST', cid: me0, v: 1, data: { lobby: { host: 'cid-mike', size: 2, life: 40, seats: [mike, mine] }, game: null }, fails: 0, base: '' };
    showTab('play'); await renderLobby(); await wait(60);
    const box = () => document.querySelector('#setup .rvbox');
    ok('another player\'s illegal deck is shown to me with the card that makes it illegal', !!box() && /Home Brew/.test(box().textContent) && /custom card/.test(box().textContent) && /not a legal Commander deck/.test(box().textContent), box() && box().textContent.slice(0, 200));
    ok('…a name from another browser is text, never markup', !box().querySelector('img') && window.__pwn === undefined && /<img src=x/.test(box().textContent));
    ok('…I can approve or reject it, and have nothing to fix', !!box().querySelector('[data-vote="ok"]') && !!box().querySelector('[data-vote="no"]') && !$('#rvFix'));
    ok('…it says nobody has voted yet', /0 approve · 0 reject · 1 still to vote/.test(box().textContent), box().textContent);
    box().querySelector('[data-vote="no"]').click(); await wait(60); await renderLobby(); await wait(60);
    ok('rejecting is a vote on that player\'s seat', modified - (NET.data.far ? 1 : 0) === 1 && NET.data.lobby.seats[0].review.votes[me0] === 'no', modified + ' ' + JSON.stringify(NET.data.lobby.seats[0].review.votes));
    ok('…and says they have to fix it before the game can start', box().classList.contains('rej') && /has to fix this deck before the game can start/.test(box().textContent) && /1 reject/.test(box().textContent) && box().querySelector('[data-vote="no"]').classList.contains('mine'));
    box().querySelector('[data-vote="ok"]').click(); await wait(60); await renderLobby(); await wait(60);
    ok('I can change my mind: one vote each, not two', Object.keys(NET.data.lobby.seats[0].review.votes).length === 1 && NET.data.lobby.seats[0].review.votes[me0] === 'ok' && box().classList.contains('ok') && /Approved/.test(box().textContent));
    const stale = box().querySelector('[data-vote="no"]'), was = modified; NET.data.lobby.seats[0].review = null;      // the owner has fixed the deck meanwhile
    stale.click(); await wait(60);
    ok('a vote on a deck that has been fixed meanwhile is dropped', modified === was && NET.data.lobby.seats[0].review === null);

    // the host's own illegal deck: the Start button waits for the others
    const helda = { cid: 'cid-helda', name: 'Helda', deckName: 'Legal deck', count: 100, entries: deckEntries(legalDeck), review: null };
    const myBad = { cid: me0, name: 'Me', deckName: 'Bad deck', count: 100, entries: deckEntries(badDeck), review: deckReview(badDeck) };
    NET.data = { lobby: { host: me0, size: 2, life: 40, seats: [myBad, helda] }, game: null }; NET.v++;
    await renderLobby(); await wait(60);
    ok('my own illegal deck: I am told to fix it or wait, with a button to fix it, and cannot vote on it', /Waiting for the others/.test(box().textContent) && !!$('#rvFix') && !box().querySelector('[data-vote]'));
    ok('the host cannot start while it waits', $('#jStart').disabled && /can start once Me has a deck the room accepts/.test($('#rvWait').textContent), $('#rvWait') && $('#rvWait').textContent);
    const toasts = []; const toast0 = toast; toast = (m, t) => { toasts.push(String(m)); return toast0(m, t); };
    $('#jStart').disabled = false; $('#jStart').click(); await wait(60);
    ok('…and pressing it anyway does not start a game', G === null && toasts.some(t => /Waiting for the room to accept Me's deck/.test(t)), toasts.join(' | '));
    NET.data.lobby.seats[0].review.votes['cid-helda'] = 'no'; await renderLobby(); await wait(60);
    ok('rejected: Start still waits and the panel says to fix it', $('#jStart').disabled && /turned this deck down/.test(box().textContent));
    NET.data.lobby.seats[0].review.votes['cid-helda'] = 'ok'; await renderLobby(); await wait(60);
    ok('approved: the host can start, and nothing is waited for', !$('#jStart').disabled && !$('#rvWait') && /Approved/.test(box().textContent) && !$('#rvFix'));
    NET.data.lobby.seats[0].review = null; await renderLobby(); await wait(60);
    ok('a legal deck has no panel at all', !box() && !$('#rvWait') && !$('#jStart').disabled);

    // ---------- fixing a rejected deck, on a copy ----------
    const sets = []; DB.set = (k, v) => { sets.push(k); return realSet.call(DB, k, v); };
    const savedBefore = JSON.stringify(badDeck.cards), savedList = decks;
    const rejected = () => { const s = { cid: me0, name: 'Me', deckName: 'Bad deck', count: 100, entries: deckEntries(badDeck), review: deckReview(badDeck) }; s.review.votes['cid-helda'] = 'no'; return s; };
    NET.data = { lobby: { host: me0, size: 2, life: 40, seats: [rejected(), helda] }, game: null }; NET.v++;
    curDeck = legalDeck; await renderLobby(); await wait(60);
    $('#rvFix').click(); await until(() => FIX && FIX.copy);
    ok('Fix my deck opens the Decks tab on a copy of the deck, in a deck list of its own', !!FIX && $('#decks').classList.contains('on') && decks.length === 1 && decks[0] === FIX.copy && curDeck === FIX.copy && curDeck !== badDeck && curDeck.name === 'Bad deck' && $$('#deckList .ditem').length === 1);
    ok('…a bar says what is going on, and that the saved deck stays as it is', document.body.classList.contains('fixing') && getComputedStyle($('#fixBar')).display === 'flex' && /Fixing your deck for room TEST/.test($('#fixBar').textContent) && /saved deck stays as it is/.test($('#fixBar').textContent));
    ok('…it says what is still wrong, and the deck cannot be used yet', /Still not legal: Home Brew/.test($('#fixBar').textContent) && $('#fixUse').disabled);
    ok('…the deck cannot be renamed, deleted or given another format, and no deck can be added', ['#newDeck', '#reStarters', '#dName', '#dFormat', '#dupDeck', '#delDeck'].every(s => getComputedStyle($(s)).display === 'none'));
    ok('…it is the Decks tab: the same list with the same buttons, the card lines and the legality note', $$('#deckMain .dline').length >= 2 && !!$('#qaIn') && !!$('#openImport') && /Not legal in Commander/.test($('#deckMain').textContent));
    ok('…the Cards tab adds to it', $$('#addTo option').length === 1 && $('#addTo').value === curDeck.id);
    const line = id => $(`#deckMain .dline[data-id="${id}"]`);
    line('custom-brew').querySelector('[data-d="-1"]').click(); await wait(60);
    ok('removing the card: now it is 99 cards, and says so', !line('custom-brew') && /Still not legal: 99 cards/.test($('#fixBar').textContent) && $('#fixUse').disabled, $('#fixBar').textContent);
    line('tst-wastes').querySelector('[data-d="1"]').click(); await wait(60);
    ok('adding one back: legal, and the deck can be used', /✔ Legal now/.test($('#fixBar').textContent) && !$('#fixUse').disabled);
    ok('nothing of this was saved, and the saved deck is as it was', !sets.includes('decks') && JSON.stringify(badDeck.cards) === savedBefore && savedList.includes(badDeck));
    const before = modified;
    $('#fixUse').click(); await until(() => !FIX);
    const seat = NET.data.lobby.seats[0];
    ok('Use this deck puts the fixed deck on my seat in the room and clears the review', modified === before + 1 && seat.review === null && !seat.entries.some(e => e.card.id === 'custom-brew') && seat.entries.reduce((a, e) => a + e.n, 0) === 100 && seat.deckName === 'Bad deck');
    ok('…my decks are back as they were (the list, the open deck, the saved card list)', decks === savedList && decks.length === 2 && decks[0] === badDeck && curDeck === legalDeck && JSON.stringify(badDeck.cards) === savedBefore && !document.body.classList.contains('fixing'));
    ok('…I am back in the room, told that the saved deck is unchanged', $('#play').classList.contains('on') && toasts.some(t => /saved deck is unchanged/.test(t)));
    ok('…and nothing was written over the saved decks in all that time', !sets.includes('decks'));
    // cancel
    NET.data.lobby.seats[0] = rejected(); NET.v++; await renderLobby(); await wait(60);
    $('#rvFix').click(); await until(() => FIX);
    line('custom-brew').querySelector('[data-d="-1"]').click(); await wait(60);
    const m2 = modified; $('#fixCancel').click(); await wait(60);
    ok('Cancel drops the copy: nothing changes in the room, my decks are back', !FIX && modified === m2 && decks === savedList && JSON.stringify(badDeck.cards) === savedBefore && NET.data.lobby.seats[0].review && $('#play').classList.contains('on'));
    // leaving the room, or the game starting, while fixing
    $('#rvFix').click(); await until(() => FIX);
    netLeave(); await wait(60);
    ok('leaving the room while fixing drops the copy too', !FIX && decks === savedList && !document.body.classList.contains('fixing'));
    NET = { room: 'TEST', cid: me0, v: 1, data: { lobby: { host: me0, size: 2, life: 40, seats: [rejected(), helda] }, game: null }, fails: 0, base: '' };
    await renderLobby(); await wait(60); $('#rvFix').click(); await until(() => FIX);
    NET.data.game = { g: {} }; fixGuard(); await wait(30);
    ok('a game that starts while fixing drops the copy and says which deck is played', !FIX && decks === savedList && toasts.some(t => /The game has started/.test(t)));
    NET.data.game = null;
    // still illegal: not accepted
    await renderLobby(); await wait(60); $('#rvFix').click(); await until(() => FIX);
    const m3 = modified; await fixDone(); await wait(30);
    ok('Use this deck refuses a deck that is still illegal', !!FIX && modified === m3 && toasts.some(t => /Still not legal/.test(t)));
    fixEnd();
    // the deck is gone from this computer: the copy is made from what the seat holds
    decks.length = 0; decks.push(legalDeck); curDeck = legalDeck;
    NET.data = { lobby: { host: me0, size: 2, life: 40, seats: [{ ...rejected(), deckName: 'Gone deck' }, helda] }, game: null }; NET.v++;
    await fixStart();
    ok('a deck that is no longer on this computer is fixed from what the seat holds', !!FIX && FIX.copy.name === 'Gone deck' && deckCount(FIX.copy) === 100 && FIX.copy.cards.some(e => e.id === 'custom-brew'));
    fixEnd();
    decks.length = 0; decks.push(badDeck, legalDeck); curDeck = badDeck;

    // ---------- Commander legality from Scryfall, for cards an earlier version saved without it ----------
    const asked = []; sf = async (url, body) => { asked.push(JSON.stringify(body)); return { data: [{ id: U(4), legalities: { commander: 'banned' } }] }; };
    const withU = deckOf('With unknown', [U(4), 'custom-brew', 'tst-red']);
    ok('before it is asked, nothing is known: the card passes', deckReview(withU).cards.every(k => k.n !== 'Unknown Thing'));
    const n1 = await ensureLegality(withU);
    ok('Scryfall is asked once, only for the Scryfall cards that lack it (not custom or made-up ones)', n1 === 1 && asked.length === 1 && asked[0].includes(U(4)) && !/custom-brew|tst-red|tst-wastes/.test(asked[0]), asked.join(' | '));
    ok('…then the deck check knows the card is banned', Cards.byId.get(U(4)).lg === 'banned' && deckReview(withU).cards.some(k => k.n === 'Unknown Thing' && /banned/.test(k.w)));
    ok('…and it is not asked again', (await ensureLegality(withU)) === 0 && asked.length === 1);
    ok('…it is kept with the card for next time', (await DB.allCards()).some(c => c.id === U(4) && c.lg === 'banned'));
    const unk2 = mk(U(5), 'Unknown Two'); Cards.add([unk2]); const d2 = deckOf('Two', [U(5)]);
    sf = async () => { throw new Error('Could not reach Scryfall. Check your internet connection.'); };
    ok('with no internet it just carries on, and asks again next time', (await ensureLegality(d2)) === 0 && !LGTRY.has(U(5)));
    sf = async () => ({ data: [{ id: U(5), legalities: { commander: 'legal' } }] });
    ok('…which finds the card legal', (await ensureLegality(d2)) === 1 && Cards.byId.get(U(5)).lg === 'legal' && deckReview(d2) === null);
    ok('slim keeps Scryfall\'s Commander word', slim({ id: U(6), name: 'X', legalities: { commander: 'not_legal' } }).lg === 'not_legal' && slim({ id: U(7), name: 'Y' }).lg === undefined);
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  netModify = realNM; sf = realSf; DB.set = realSet; try { fixEnd(); } catch (e) { } NET = null;
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
