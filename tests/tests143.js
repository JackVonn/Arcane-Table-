// Art and version (right-click, Change art / version…) against the real Scryfall, through the server: Sol Ring has dozens of printings, a basic land hundreds over several pages.
//   bash run-server.sh tests143.js   (needs Scryfall)
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const openArt = async el => { el.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 200, clientY: 150 })); await wait(30); const it = document.querySelector('#ctx [data-a="art"]'); if (it) it.click(); };
  const until = async (fn, ms = 60000) => { for (let t = 0; t < ms; t += 100) { try { if (fn()) return true; } catch { } await wait(100); } return false; };
  try {
    if (!LOCAL) { ok('this suite needs the server: bash run-server.sh tests143.js', true); throw 0; }
    await until(() => browseResults.length > 0, 30000);      // the page's start-up is over (it also reads the saved decks once)
    const miss = await resolveNames(['Sol Ring', 'Island']);
    ok('Sol Ring and Island are found', miss.length === 0, miss.join(', '));
    decks.length = 0; const d0 = newDeck('Real art'); d0.format = 'commander';
    deckAdd(d0, lookup('Sol Ring'), 1); deckAdd(d0, lookup('Island'), 30);
    showTab('decks'); renderDecks(); await wait(500);
    const D = () => decks.find(x => x.name === 'Real art'); curDeck = D(); renderDecks();
    const lineOf = name => [...document.querySelectorAll('#deckMain .dline')].find(l => l.querySelector('.nm').textContent.includes(name));
    const tiles = () => [...document.querySelectorAll('#apGrid .apt')];
    const done = () => /\d+ versions? ·/.test($('#apInfo').textContent);

    // Sol Ring
        let chosen = null; const realSet = deckSetArt;      // what the page did the moment a version was chosen (a late start-up read of the saved decks could replace the deck afterwards)
    deckSetArt = (dk, en, p) => { const before = en.id, r = realSet(dk, en, p); chosen = { before, id: en.id, card: Cards.byId.get(en.id), line: dk.cards.filter(e => e === en).length }; return r; };
    const was = Cards.byId.get(D().cards.find(e => /Sol Ring/.test(Cards.byId.get(e.id).name)).id);
    await openArt(lineOf('Sol Ring').querySelector('.nm'));
    ok('the window lists every printing of Sol Ring', await until(done) && tiles().length >= 40, tiles().length + ' / ' + $('#apInfo').textContent);
    ok('…each with a picture that comes through the server', tiles().every(t => /^\/img\?u=/.test(t.querySelector('img').getAttribute('src'))), (tiles()[0].querySelector('img') || {}).src);
    ok('…the one in use is among them', tiles().filter(t => t.classList.contains('on')).length === 1);
    const yrs = tiles().map(t => +(t.textContent.match(/ · (\d{4})/) || [])[1]).filter(Boolean);
    ok('…newest first', yrs.length > 20 && yrs[0] >= yrs[yrs.length - 1] && yrs.every((y, i) => i === 0 || y <= yrs[i - 1] + 0), yrs.slice(0, 5) + ' … ' + yrs.slice(-3));
    const pick = tiles().find(t => !t.classList.contains('on') && t.dataset.pid !== was.id);
    const pid = pick.dataset.pid; pick.click(); await wait(300);
        out.push('INFO pid ' + pid + ' toast ' + $('#toast').textContent + ' overlay ' + $('#overlay').style.display + ' entries ' + JSON.stringify(D().cards.filter(e => /Sol Ring/.test((Cards.byId.get(e.id) || {}).name)).map(e => e.id)) + ' curDeck is live ' + (curDeck === D()));
    const now = chosen && chosen.card;
    ok('clicking one makes the deck use it', !!now && now.id === pid && now.id !== was.id && now.name === 'Sol Ring' && chosen.line === 1, JSON.stringify(chosen && { before: chosen.before, id: chosen.id }));
    ok('…it is a different picture of the same card', !!now && /^https:\/\/cards\.scryfall\.io\//.test(now.img) && now.img !== was.img && now.text === was.text, now && now.img);
    ok('…and it is saved with the deck', (await DB.allCards()).some(c => c.id === pid) && JSON.stringify(await DB.get('decks')).includes(pid));

    // a basic land: several pages
    await openArt(lineOf('Island').querySelector('.nm'));
    ok('a basic land has hundreds of printings, loaded page by page', await until(done, 90000) && tiles().length >= 300, tiles().length + ' / ' + $('#apInfo').textContent);
    $('#apFilter').value = 'unstable'; $('#apFilter').dispatchEvent(new Event('input'));
    ok('…and the filter finds a set among them', tiles().length >= 1 && tiles().every(t => /unstable/i.test(t.textContent)), String(tiles().length));
    $('#apClose').click();
    ok('Close closes it', $('#overlay').style.display !== 'flex');
  } catch (e) { if (e !== 0) out.push('EXCEPTION ' + (e && e.message) + '\n' + ((e && e.stack) || '')); }
  document.body.insertAdjacentHTML('beforeend', '<pre id="testout">' + esc(out.concat((window.__errs || []).map(e => 'ERROR ' + e)).join('\n')) + '\nEND</pre>');
}, 2500));
