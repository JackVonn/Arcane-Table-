// @memory-storage  (the test harness switches IndexedDB off, so the game uses its in-memory storage: headless Edge fast-forwards the clock past real disk writes)
// No decks come with the game. Built-in decks left by an earlier version are taken off the list once and
// kept aside; "Add the built-in decks" brings them back.   Run with:  bash run.sh tests10.js
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    ok('fresh browser: the deck list starts empty', decks.length === 0, decks.map(d => d.name).join());
    ok('fresh browser: the clean-up has been noted as done', (await DB.get('startersRemoved')) === true);
    ok('fresh browser: the Decks tab says so', (showTab('decks'), /No decks yet/.test($('#deckList').textContent) && /no decks yet/i.test($('#deckMain').textContent)));
    ok('fresh browser: the Play tab says to make a deck first', (showTab('play'), /no decks yet/i.test($('#setup').textContent) && !$('#onDeck').value));
    $('#onCreate').click(); await wait(200);
    ok('Create room without a deck is refused', NET === null && /deck|Start Arcane Table/i.test($('#toast').textContent), $('#toast').textContent);
    $('#startGame').click(); await wait(100);
    ok('Start game without a deck is refused', G === null);
    // what an earlier version would have left behind: two built-in decks (one of them edited) and one of the user's own
    const mk = (name, starter) => { const d = newDeck(name); if (starter) d.starter = starter; d.cards = [{ id: 'x-' + name, n: starter ? 99 : 60, cmdr: false }]; return d; };
    decks.length = 0;
    const a = mk('Freedom Fire', 'mike-1'); mk('The Ur-Dragon (Draconic Domination)', 'c17-ur-dragon'); mk('My Own Brew', '');
    a.cards.push({ id: 'x-edit', n: 1, cmdr: false });
    ok('(set-up) three decks planted', decks.length === 3, decks.length);
    await DB.set('decks', decks); await DB.del('startersRemoved'); await DB.del('decksArchived');
    await retireStarterDecks();
    ok('after the update: built-in decks are gone from the list', decks.length === 1 && decks[0].name === 'My Own Brew', decks.map(d => d.name).join());
    const arch = (await DB.get('decksArchived')) || [];
    ok('they were kept aside, edits included, not destroyed', arch.length === 2 && arch.find(d => d.name === 'Freedom Fire').cards.length === 2, arch.map(d => d.name).join());
    ok('the saved deck list no longer has them', ((await DB.get('decks')) || []).length === 1);
    showTab('decks');
    ok('the button says "Add the built-in decks"', /Add the built-in decks/.test($('#reStarters').textContent));
    $('#reStarters').click(); await wait(400);
    ok('and it offers the five built-in decks as well', $('#overlay').style.display === 'flex' && /five built-in decks/.test($('#ovBox').textContent) && /Bruvac/.test($('#ovBox').textContent) && /Myrel/.test($('#ovBox').textContent), $('#ovBox').textContent.slice(0, 80));
    $('#cNo').click(); await wait(200);
    ok('pressing it brings them back as they were', decks.length === 3 && decks.find(d => d.name === 'Freedom Fire').cards.length === 2 && ((await DB.get('decksArchived')) || []).length === 0, decks.map(d => d.name).join());
    await retireStarterDecks();
    ok('the clean-up only ever runs once: decks added back stay', decks.length === 3);
    // a profile's usual deck is nothing until one is picked
    try { localStorage.removeItem('at-profiles'); } catch { }
    PROF = { list: [], cur: null };
    const pr = profEdit(null); $('#peName').value = 'Newbie';
    ok('new profile: usual deck starts as (none)', $('#peDeck').value === '');
    $('#peOk').click(); const p = await pr;
    ok('new profile has no usual deck', !p.deck, p.deck);
    try { localStorage.removeItem('at-profiles'); } catch { }
    await DB.del('decks'); await DB.del('decksArchived'); await DB.del('startersRemoved');
  } catch (e) { out.push('EXCEPTION ' + e.message + '\n' + (e.stack || '')); }
  document.body.insertAdjacentHTML('beforeend', '<pre id="testout">' + esc(out.concat(window.__errs.map(e => 'ERROR ' + e)).join('\n')) + '\nEND</pre>');
}, 2500));
