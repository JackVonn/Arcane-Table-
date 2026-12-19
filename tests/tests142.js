// @memory-storage
// Art and version: right-clicking a card (deck list, Cards tab) offers "Change art / version", which lists every printing of it (Scryfall, newest first) and the one you click is the one the deck uses.
//   bash run.sh tests142.js
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const until = async (fn, ms = 4000) => { for (let t = 0; t < ms && !fn(); t += 50) await wait(50); return !!fn(); };
  try {
    const realSf = sf, asked = [];
    const U = n => '00000000-0000-4000-8000-' + String(n).padStart(12, '0');
    const sol = (n, set, setName, num, date, more) => ({ object: 'card', id: U(n), name: 'Sol Ring', mana_cost: '{1}', cmc: 1, type_line: 'Artifact', oracle_text: '{T}: Add {C}{C}.', set, set_name: setName, collector_number: num, released_at: date,
      image_uris: { small: 'https://cards.scryfall.io/small/front/' + n + '.jpg', normal: 'https://cards.scryfall.io/normal/front/' + n + '.jpg' }, ...(more || {}) });
    const SOL = [[sol(3, 'cmm', 'Commander Masters', '410', '2023-08-04', { border_color: 'borderless' }), sol(2, 'c21', 'Commander 2021', '263', '2021-04-23'), sol(1, 'c13', 'Commander 2013', '269', '2013-11-01')],
                 [sol(4, 'lea', 'Limited Edition Alpha', '269', '1993-08-05', { promo: true }), sol(5, 'xxx', 'No Picture Set', '1', '1990-01-01', { image_uris: undefined })]];
    const face = (n, name, mana, type, text, pt, side) => ({ name, mana_cost: mana, type_line: type, oracle_text: text, power: pt[0], toughness: pt[1], image_uris: { small: `https://cards.scryfall.io/small/${side}/${n}.jpg`, normal: `https://cards.scryfall.io/normal/${side}/${n}.jpg` } });
    const del = (n, set, setName, num, date) => ({ object: 'card', id: U(n), name: 'Delver of Secrets // Insectile Aberration', layout: 'transform', cmc: 1, type_line: 'Creature — Human Wizard // Creature — Human Insect', set, set_name: setName, collector_number: num, released_at: date,
      card_faces: [face(n, 'Delver of Secrets', '{U}', 'Creature — Human Wizard', 'At the beginning of your upkeep, look at the top card of your library.', ['1', '1'], 'front'), face(n, 'Insectile Aberration', '', 'Creature — Human Insect', 'Flying', ['3', '2'], 'back')] });
    const DEL = [del(12, 'mid', 'Innistrad: Midnight Hunt', '47', '2021-09-24'), del(11, 'isd', 'Innistrad', '51', '2011-09-30')];
    sf = async url => {
      const u = decodeURIComponent(url); asked.push(u);
      if (!/cards\/search/.test(u)) return { data: [] };
      const pg = /[?&]page=2/.test(u) ? 1 : 0;
      if (/!"Sol Ring"/.test(u)) return { data: SOL[pg], has_more: pg === 0, next_page: 'https://api.scryfall.com/cards/search?unique=prints&order=released&dir=desc&q=%21%22Sol%20Ring%22&page=2', total_cards: 5 };
      if (/!"Delver of Secrets"/.test(u)) return { data: DEL, has_more: false, total_cards: 2 };
      throw new Error('Could not reach Scryfall. Check your internet connection.');
    };
    const solCard = slim(SOL[0][2]), delCard = slim(DEL[1]);
    const forest = { id: U(50), name: 'Forest', mana: '', cmc: 0, type: 'Basic Land — Forest', text: '({T}: Add {G}.)', pt: '', loy: '', img: 'https://cards.scryfall.io/normal/front/50.jpg', sm: 'https://cards.scryfall.io/small/front/50.jpg', back: '' };
    const hero = { id: 'custom-hero', custom: true, name: 'Test Hero', mana: '{1}{W}', cmc: 2, type: 'Creature — Human', text: '', pt: '2/2', loy: '', img: '', sm: '', back: '' };
    Cards.add([solCard, delCard, forest, hero]);
    decks.length = 0; const d = newDeck('Arts'); d.format = 'commander'; curDeck = d;
    deckAdd(d, solCard, 1); deckAdd(d, delCard, 1, true); deckAdd(d, forest, 35); deckAdd(d, hero, 1);
    showTab('decks'); renderDecks(); await wait(600);
    const lineOf = name => [...document.querySelectorAll('#deckMain .dline')].find(l => l.querySelector('.nm').textContent.includes(name));
    const D = () => decks.find(x => x.name === 'Arts');      // the deck as the page holds it now (it may reload the saved decks once, after the start)
    const entOf = name => D().cards.find(e => Cards.byId.get(e.id).name.includes(name));
    const open = () => $('#overlay').style.display === 'flex' && !!$('#overlay .artpick');
    const tiles = () => [...document.querySelectorAll('#apGrid .apt')];
    const rclick = el => { const ev = new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 200, clientY: 150 }); el.dispatchEvent(ev); return ev; };
    const openArt = async el => { rclick(el); await wait(30); const it = document.querySelector('#ctx [data-a="art"]'); if (it) it.click(); await wait(100); };
    const toasts = []; const toast0 = toast; toast = (m, t) => { toasts.push(String(m)); return toast0(m, t); };

    // ---------- the name says it can be clicked ----------
    const nm = lineOf('Sol Ring').querySelector('.nm');
    ok('a card name in the deck list says a right-click offers other art and versions', /Right-click for other art and versions/.test(nm.title), nm.title);
    nm.click(); await wait(100);
    ok('…a left click on the name does nothing', !open() && $('#ctx').style.display !== 'block' && asked.length === 0);
    const ev0 = rclick(nm); await wait(30);
    ok('right-clicking the card line shows a menu with the card name and Change art / version…', ev0.defaultPrevented && $('#ctx').style.display === 'block' && /Sol Ring/.test($('#ctx').textContent) && /Change art \/ version…/.test($('#ctx').textContent), $('#ctx').textContent);
    document.body.click(); await wait(30);
    ok('…a click anywhere else closes the menu', $('#ctx').style.display === 'none');
    const ev1 = rclick(lineOf('Sol Ring').querySelector('.mc')); await wait(30);
    ok('…it works anywhere on the line, not only on the name', ev1.defaultPrevented && $('#ctx').style.display === 'block');
    document.body.click(); await wait(30);
    const solC = Cards.byId.get(entOf('Sol Ring').id), uri0 = solC.uri;
    solC.uri = 'javascript:alert(1)'; rclick(lineOf('Sol Ring').querySelector('.nm')); await wait(30);
    ok('a card whose address is not a Scryfall page gets no link in the menu', $('#ctx').style.display === 'block' && !document.querySelector('#ctx a'));
    document.body.click(); await wait(30);
    solC.uri = 'https://scryfall.com/card/cmm/410/sol-ring'; rclick(lineOf('Sol Ring').querySelector('.nm')); await wait(30);
    ok('…a Scryfall address gets one', !!document.querySelector('#ctx a[href^="https://scryfall.com/"]'));
    document.body.click(); await wait(30); solC.uri = uri0;
    ok('only an https://scryfall.com/… address passes', scryUri({ uri: 'javascript:alert(1)' }) === '' && scryUri({ uri: 'data:text/html,x' }) === '' && scryUri({ uri: 'http://scryfall.com/card/x' }) === '' && scryUri({ uri: 'https://scryfall.com.evil.test/x' }) === '' && scryUri({ uri: 'https://scryfall.com@evil.test/x' }) === '' && scryUri({}) === '' && scryUri(null) === '' && scryUri({ uri: 'https://scryfall.com/card/x' }) === 'https://scryfall.com/card/x');
    ok('…and no link anywhere is built from a card address as it is', !/esc\(c\.uri\)/.test([...document.scripts].map(x => x.text).join('')));
    ok('right-clicking something that is not a card is left alone', !rclick(document.querySelector('#deckMain h2, #deckMain input') || document.body).defaultPrevented);

    // ---------- right click, Change art / version: every printing, newest first ----------
    await openArt(nm);
    ok('Change art / version… opens the art and version window', open());
    ok('…it asks Scryfall for every printing of that exact card, newest first', asked.some(q => /unique=prints/.test(q) && /order=released/.test(q) && /dir=desc/.test(q) && /!"Sol Ring"/.test(q)), asked.join(' | ').slice(0, 300));
    ok('…and goes on to the next page of printings', await until(() => asked.some(q => /page=2/.test(q))), asked.length + ' requests');
    ok('…every printing with a picture is listed (4 of 5: one has no picture)', await until(() => tiles().length === 4), tiles().length + ' | ' + $('#apInfo').textContent + ' | ' + asked.map(q => q.slice(-40)).join(' ; '));
    ok('…newest first', /2023/.test(tiles()[0].textContent) && /1993/.test(tiles()[3].textContent), tiles().map(t => t.textContent.replace(/\s+/g, ' ').slice(0, 50)).join(' | '));
    ok('…each tile has its picture, set, collector number and year', tiles().every(t => t.querySelector('img') && /#\d+/.test(t.textContent) && /\d{4}/.test(t.textContent)));
    ok('…a promo and a borderless version say so', /Promo/.test(tiles()[3].textContent) && /Borderless/.test(tiles()[0].textContent));
    ok('…the one in use is marked', tiles().filter(t => t.classList.contains('on')).length === 1 && /Commander 2013/.test(document.querySelector('#apGrid .apt.on').textContent) && /in use/.test(document.querySelector('#apGrid .apt.on').textContent));
    ok('…and the window says how many there are', /4 versions/.test($('#apInfo').textContent), $('#apInfo').textContent);
    // the filter
    $('#apFilter').value = 'commander master'; $('#apFilter').dispatchEvent(new Event('input'));
    ok('typing in the filter narrows the list (set name)', tiles().length === 1 && /Commander Masters/.test(tiles()[0].textContent), String(tiles().length));
    $('#apFilter').value = '2021'; $('#apFilter').dispatchEvent(new Event('input'));
    ok('…by year', tiles().length === 1 && /2021/.test(tiles()[0].textContent));
    $('#apFilter').value = 'promo'; $('#apFilter').dispatchEvent(new Event('input'));
    ok('…by a word like promo', tiles().length === 1 && /1993/.test(tiles()[0].textContent));
    $('#apFilter').value = 'zzzz'; $('#apFilter').dispatchEvent(new Event('input'));
    ok('…and says so when nothing matches', tiles().length === 0 && /No version matches/.test($('#apGrid').textContent));
    $('#apFilter').value = ''; $('#apFilter').dispatchEvent(new Event('input'));

    // ---------- choosing one ----------
    const prints = () => asked.filter(q => /unique=prints/.test(q)).length, before = prints(), ent = entOf('Sol Ring'), oldId = ent.id;
    tiles()[0].click(); await wait(100);
    ok('clicking a version closes the window', !open());
    ok('the deck line now holds that printing (the same line, the same count)', ent.id === U(3) && ent.n === 1 && D().cards.filter(e => Cards.byId.get(e.id).name === 'Sol Ring').length === 1, ent.id);
    ok('…its picture is that version\'s', /normal\/front\/3\.jpg/.test(Cards.byId.get(ent.id).img) && Cards.byId.get(ent.id).pr.set === 'CMM', Cards.byId.get(ent.id).img);
    ok('…the deck list shows the new printing and a toast says which', lineOf('Sol Ring').querySelector('.nm').dataset.prev === U(3) && toasts.some(t => /Sol Ring: now using Commander Masters #410/.test(t)), toasts.join(' | '));
    previewFor(lineOf('Sol Ring').querySelector('.nm'));
    ok('…the hover picture is that version\'s', PV.c && PV.c.id === U(3) && /front\/3\.jpg/.test(PV.c.img), PV.c && PV.c.img);
    ok('…a game gets that version\'s picture', deckEntries(D()).find(x => x.card.name === 'Sol Ring').card.img.endsWith('front/3.jpg'));
    ok('…it is kept in the card store for next time', (await DB.allCards()).some(c => c.id === U(3)));
    await openArt(lineOf('Sol Ring').querySelector('.nm'));
    ok('opening it again marks the new version, without asking Scryfall again', open() && /Commander Masters/.test(document.querySelector('#apGrid .apt.on').textContent) && prints() === before, prints() + ' vs ' + before);
    ok('…it lists the same versions', await until(() => tiles().length === 4));
    $('#apClose').click(); await wait(50);
    ok('Close closes it, changing nothing', !open() && ent.id === U(3));
    await openArt(lineOf('Sol Ring').querySelector('.nm'));
    document.querySelector('#apGrid .apt.on').click(); await wait(80);
    ok('clicking the one already in use just closes the window', !open() && ent.id === U(3));
    await openArt(lineOf('Sol Ring').querySelector('.nm'));
    $('#overlay').dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
    ok('a click on the dark background closes it too', !open());

    // ---------- the other buttons in the row are not the menu ----------
    const f = lineOf('Forest'); f.querySelector('[data-d="1"]').click(); await wait(60);
    ok('the + button adds a copy and does not open the window', entOf('Forest').n === 36 && !open());
    f.querySelector('[data-d="-1"]'); lineOf('Forest').querySelector('[data-d="-1"]').click(); await wait(60);
    ok('…the − button too', entOf('Forest').n === 35 && !open());
    lineOf('Delver').querySelector('[data-cm]').click(); await wait(60); lineOf('Delver').querySelector('[data-cm]').click(); await wait(60);
    ok('…and the commander crown', entOf('Delver').cmdr === true && !open());
    lineOf('Delver').querySelector('.flipn').click(); await wait(80);
    ok('…and the Flip button beside a two-sided card\'s name', !open());

    // ---------- a two-sided card ----------
    await openArt(lineOf('Delver').querySelector('.nm'));
    ok('a two-sided card is asked for by its front name', open() && asked.some(q => /!"Delver of Secrets"/.test(q)));
    ok('…both printings are listed', await until(() => tiles().length === 2));
    const e2 = entOf('Delver');
    tiles()[0].click(); await wait(100);
    const dc = Cards.byId.get(e2.id);
    ok('choosing one keeps the back side, the commander mark and the count', e2.id === U(12) && /back\/12\.jpg/.test(dc.back) && dc.layout === 'transform' && e2.cmdr === true && e2.n === 1, JSON.stringify([e2.id, dc.back, dc.layout, e2.cmdr]));
    ok('…and it is still two-sided in the deck list', !!lineOf('Delver').querySelector('.flipn'));

    // ---------- adding the card again keeps the chosen version ----------
    deckAdd(D(), solCard, 1);
    ok('adding the default printing of a card again adds to the line that has the chosen version', D().cards.filter(e => Cards.byId.get(e.id).name === 'Sol Ring').length === 1 && entOf('Sol Ring').n === 2 && entOf('Sol Ring').id === U(3), JSON.stringify(D().cards.filter(e => Cards.byId.get(e.id).name === 'Sol Ring')));
    deckAdd(D(), solCard, -1);
    // two lines of one card (from an older deck) come together when the same printing is chosen on one of them
    D().cards.push({ id: U(2), n: 1, cmdr: false }); Cards.byId.set(U(2), slim(SOL[0][1]));
    renderDecks(); await wait(60);
    const two = D().cards.filter(e => Cards.byId.get(e.id).name === 'Sol Ring');
    deckSetArt(D(), two[1], SOL[0][0] && { ...slim(SOL[0][0]), pr: printOf(SOL[0][0]) });
    ok('choosing a printing the deck already has on another line joins the lines', D().cards.filter(e => Cards.byId.get(e.id).name === 'Sol Ring').length === 1 && entOf('Sol Ring').n === 2);

    // ---------- a custom card, and no internet ----------
    const nAsk = prints();
    await openArt(lineOf('Test Hero').querySelector('.nm'));
    ok('a custom card has one picture: a message, no window, no request', !open() && toasts.some(t => /Test Hero is a custom card/.test(t)) && prints() === nAsk);
    await openArt(lineOf('Forest').querySelector('.nm')); await wait(60);
    ok('with no internet the window says so and still shows the one in use', open() && /Could not reach Scryfall/.test($('#apInfo').textContent) && tiles().length === 1 && tiles()[0].classList.contains('on'), $('#apInfo').textContent);
    $('#apClose').click(); await wait(50);
    ok('…and closes', !open());

    // ---------- the Cards tab ----------
    D().cards = D().cards.filter(e => Cards.byId.get(e.id).name !== 'Sol Ring'); renderDecks();
    showTab('cards'); renderAddTo(); $('#addTo').value = D().id; browseResults = [solCard]; browseTotal = 1; browsePage = 0; renderBrowse(); await wait(60);
    const tile0 = () => document.querySelector('#grid .tile[data-i="0"]');
    const n0 = prints();
    const ev2 = rclick(tile0()); await wait(30);
    ok('right-clicking a card in the Cards tab shows the same menu', ev2.defaultPrevented && $('#ctx').style.display === 'block' && /Sol Ring/.test($('#ctx').textContent) && !!document.querySelector('#ctx [data-a="art"]'));
    document.querySelector('#ctx [data-a="art"]').click(); await wait(100);
    ok('…Change art / version… lists the versions (already known: no new request)', open() && await until(() => tiles().length === 4) && prints() === n0, prints() + ' vs ' + n0);
    $('#apFilter').value = 'commander master'; $('#apFilter').dispatchEvent(new Event('input'));
    tiles()[0].click(); await wait(100);
    ok('choosing one puts that version in the list in place of the card', !open() && browseResults[0].id === U(3) && /front\/3\.jpg/.test(browseResults[0].img) && tile0().dataset.prev === U(3), browseResults[0].id);
    ok('…and a toast says which', toasts.some(t => /Sol Ring: Commander Masters #410/.test(t)), toasts.slice(-2).join(' | '));
    tile0().click(); await wait(60);
    ok('adding the card now adds that version to the deck', D().cards.filter(e => Cards.byId.get(e.id).name === 'Sol Ring').length === 1 && entOf('Sol Ring').id === U(3), JSON.stringify(D().cards.map(e => e.id.slice(-2))));
    sf = realSf; toast = toast0;
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
