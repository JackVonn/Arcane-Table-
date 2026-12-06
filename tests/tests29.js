// @memory-storage
// Deck maker: the "Quick add" search box with suggestions as you type.   bash run.sh tests29.js
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  confirmBox = async () => true;
  try {
    const mk = (name, type, mana, text, extra) => { const c = { id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: 0, type, text: text || '', pt: '', loy: '', img: '', sm: '', back: '', ...(extra || {}) }; Cards.add([c]); return c; };
    mk('Sol Ring', 'Artifact', '{1}', '{T}: Add {C}{C}.'); mk('Solemn Simulacrum', 'Artifact Creature — Golem', '{4}', ''); mk('Absolute Law', 'Enchantment', '{1}{W}', '');
    mk('Soldier', 'Token Creature — Soldier', '', ''); mk('Lightning Bolt', 'Instant', '{R}', ''); mk('Lim-Dûl\'s Vault', 'Instant', '{U}{B}', '');
    const boss = mk('Cat Boss', 'Legendary Creature — Cat', '{2}{G}{W}', 'Vigilance');
    decks.length = 0; const d = newDeck('Cats'); curDeck = d; deckAdd(d, boss, 1, true);
    // the card search on the internet: answered here, so the test needs no network
    let asked = [], net = true;
    const realSf = sf;
    sf = async (url, body) => {
      asked.push(url);
      if (!net) throw new Error('Could not reach Scryfall.');
      if (url.includes("cards/collection")) return { data: body.identifiers.map(i => i.name).filter(n => /^Sol/.test(n)).map(n => ({ object: 'card', id: 'net-' + n.toLowerCase().replace(/ /g, '-'), name: n, mana_cost: n === 'Solar Blaze' ? '{2}{R}{W}' : '', cmc: 0, type_line: n === 'Solar Blaze' ? 'Sorcery' : 'Artifact', oracle_text: '', color_identity: n === 'Solar Blaze' ? ['R', 'W'] : [] })) };
      if (/autocomplete/.test(url)) return { data: /q=sol/i.test(url) ? ['Sol Ring', 'Sol Talisman', 'Solar Blaze'] : [] };
      if (/named\?exact=Sol%20Talisman/.test(url)) return { object: 'card', id: 'net-sol-talisman', name: 'Sol Talisman', mana_cost: '', cmc: 0, type_line: 'Artifact', oracle_text: 'Suspend 3—{1}', color_identity: [] };
      if (/named\?exact=Solar%20Blaze/.test(url)) return { object: 'card', id: 'net-solar-blaze', name: 'Solar Blaze', mana_cost: '{2}{R}{W}', cmc: 4, type_line: 'Sorcery', oracle_text: '', color_identity: ['R', 'W'] };
      throw new Error('not found');
    };
    showTab('decks'); renderDecks(); await wait(200);
    const type = async v => { const i = $('#qaIn'); i.focus(); i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); await wait(500); };
    const key = async (k, shift) => { $('#qaIn').dispatchEvent(new KeyboardEvent('keydown', { key: k, shiftKey: !!shift, bubbles: true, cancelable: true })); await wait(400); };
    const rows = () => [...document.querySelectorAll('#qaList .qarow')].map(r => r.querySelector('.qn').textContent);
    const has = name => d.cards.some(e => (Cards.byId.get(e.id) || {}).name === name);

    ok('the deck page has a Quick add box', !!$('#qaIn') && /Quick add/.test($('#qaIn').placeholder) && $('#qaList').hidden);
    await type('s');
    ok('one letter is too little to suggest anything', $('#qaList').hidden && !asked.length);
    await type('sol');
    ok('typing "sol" lists matching cards, names that start with it first', !$('#qaList').hidden && rows().slice(0, 2).join('|') === 'Sol Ring|Solemn Simulacrum' && rows().includes('Absolute Law'), rows().join('|'));
    ok('…cards found on the internet are added to the list, without doubles', rows().includes('Sol Talisman') && rows().includes('Solar Blaze') && rows().filter(n => n === 'Sol Ring').length === 1, rows().join('|'));
    ok('…tokens are not offered', !rows().includes('Soldier'));
    ok('…the typed letters are shown in bold, and known cards show their cost and type', /<b>Sol<\/b> Ring/.test($('#qaList').innerHTML) && /\{1\} · Artifact/.test($('#qaList .qarow .qt').textContent), $('#qaList .qarow').innerHTML);
    ok('…the first one is highlighted', document.querySelectorAll('#qaList .qarow.on').length === 1 && document.querySelector('#qaList .qarow.on .qn').textContent === 'Sol Ring');
    const pvName = () => $('#preview').style.display === 'block' ? $('#preview').textContent : '';
    ok('the highlighted suggestion shows its card beside the list', /Sol Ring/.test(pvName()), pvName().slice(0, 60));
    ok('suggestions from the internet are fetched so they can be shown too (cost and type appear)', [...document.querySelectorAll('#qaList .qarow')].every(r => r.dataset.prev) && /Sorcery/.test($('#qaList').textContent), $('#qaList').textContent);
    const blaze = [...document.querySelectorAll('#qaList .qarow')].find(r => /Solar Blaze/.test(r.textContent));
    blaze.dispatchEvent(new MouseEvent('mouseover', { bubbles: true, clientX: 10 })); blaze.dispatchEvent(new MouseEvent('mousemove', { bubbles: true })); await wait(100);
    ok('hovering a suggestion shows that card and highlights it', /Solar Blaze/.test(pvName()) && blaze.classList.contains('on'), pvName().slice(0, 60));
    const first = document.querySelector('#qaList .qarow'); first.dispatchEvent(new MouseEvent('mousemove', { bubbles: true })); await wait(100);
    await key('ArrowDown');
    ok('…and the arrow keys change the card shown', /Solemn Simulacrum/.test(pvName()), pvName().slice(0, 60));
    ok('the down arrow moves the highlight', document.querySelector('#qaList .qarow.on .qn').textContent === 'Solemn Simulacrum');
    await key('ArrowUp'); await key('Enter');
    ok('Enter adds the highlighted card to the deck', has('Sol Ring') && /Sol Ring/.test($('#deckMain .dlist').textContent));
    ok('…and the box is empty and ready for the next card', $('#qaIn').value === '' && document.activeElement === $('#qaIn') && $('#qaList').hidden);

    await type('sol');
    const i = rows().indexOf('Sol Talisman');
    document.querySelectorAll('#qaList .qarow')[i].dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true })); await wait(500);
    ok('clicking a card this computer has not seen yet adds it', has('Sol Talisman'));

    await type('solar');
    await key('Enter');
    ok('a card outside the commander\'s colours is refused, with the reason', !has('Solar Blaze') && /Commander decks can only hold/.test($('#toast').textContent), $('#toast').textContent);
    await key('Enter', true);
    ok('…Shift+Enter adds it anyway', has('Solar Blaze'));

    await type('lim-dul');
    ok('accents don\'t have to be typed (Lim-Dûl)', rows()[0] === 'Lim-Dûl\'s Vault', rows().join('|'));
    await key('Escape');
    ok('Esc closes the list and the card shown', $('#qaList').hidden && !pvName());

    net = false;
    await type('light');
    ok('with no internet, cards already on this computer are still suggested', rows().join('|') === 'Lightning Bolt', rows().join('|'));
    await type('zzzz');
    ok('…and it says so when nothing matches', !$('#qaList').hidden && !rows().length && /could not be reached/.test($('#qaList').textContent), $('#qaList').textContent);
    net = true;
    await type('qqqq');
    ok('a name nothing is called says so', /No card is called/.test($('#qaList').textContent), $('#qaList').textContent);

    // --- Import and Export are two buttons beside Quick add ---
    const bar = $('#deckMain .qabar');
    ok('Import and Export are two buttons next to the Quick add box', !!bar && bar.contains($('#qaIn')) && !!$('#openImport') && !!$('#openExport') && bar.contains($('#openImport')) && bar.contains($('#openExport')));
    ok('…and the old import/export panel is gone from the page', !$('#deckMain #dImport') && !$('#deckMain #dExport') && !$('#deckMain .dimport'));
    const shown = () => $('#overlay').style.display === 'flex';
    $('#openExport').click(); await wait(200);
    ok('Export opens a window with the deck as text', shown() && /^Commander\n1 Cat Boss\n\nDeck\n/.test($('#dExport').value) && /1 Sol Ring/.test($('#dExport').value) && !!$('#copyExport') && !!$('#saveDeckFile'), $('#dExport') && $('#dExport').value);
    $('#ieClose').click(); await wait(100);
    ok('…Close shuts it', !shown());
    $('#openImport').click(); await wait(200);
    ok('Import opens a window to paste a list', shown() && !!$('#dImport') && !!$('#doImport') && !!$('#doReplace'));
    $('#doImport').click(); await wait(300);
    ok('…an empty list says there is nothing to import', shown() && /Nothing to import/.test($('#impStatus').textContent), $('#impStatus') && $('#impStatus').textContent);
    $('#dImport').value = '2 Lightning Bolt\n1 Solemn Simulacrum'; $('#doImport').click(); await wait(900);
    ok('…"Add to deck" adds the cards, closes the window and says so', !shown() && (d.cards.find(e => (Cards.byId.get(e.id) || {}).name === 'Lightning Bolt') || {}).n === 2 && has('Solemn Simulacrum') && has('Sol Ring') && /Imported 3 cards/.test($('#toast').textContent), d.cards.map(e => e.n + ' ' + (Cards.byId.get(e.id) || {}).name).join(', '));
    $('#openImport').click(); await wait(200);
    $('#dImport').value = 'Commander\n1 Cat Boss\n\nDeck\n1 Absolute Law\n1 No Such Card Anywhere'; $('#doReplace').click(); await wait(1200);
    ok('…"Replace deck" swaps the whole list (after asking)', d.cards.length === 2 && has('Absolute Law') && !has('Sol Ring') && d.cards.find(e => e.cmdr), d.cards.length);
    ok('…and a name it can\'t find keeps the window open with the reason', shown() && /Not found/.test($('#impStatus').textContent) && /no such card anywhere/i.test($('#impStatus').textContent) && /No Such Card/.test($('#dImport').value), $('#impStatus') ? $('#impStatus').textContent : 'closed');
    closeOverlay();

    // --- categories: drag cards between them, make and remove them ---
    for (const n of ['Sol Ring', 'Lightning Bolt', 'Solemn Simulacrum']) deckAdd(d, Cards.find(n), 1);
    renderDecks(); await wait(100);
    const cats = () => [...document.querySelectorAll('#deckMain .group')].map(g => g.dataset.cat);
    const inCat = cat => { const g = [...document.querySelectorAll('#deckMain .group')].find(g => g.dataset.cat === cat); return g ? [...g.querySelectorAll('.dline .nm')].map(n => n.textContent.trim().replace(/^✖ /, '')) : null; };
    const lineOf = name => [...document.querySelectorAll('#deckMain .dline')].find(l => l.querySelector('.nm').textContent.trim().replace(/^✖ /, '') === name);
    const drag = async (name, cat) => {
      const dt = new DataTransfer(), line = lineOf(name), g = [...document.querySelectorAll('#deckMain .group')].find(g => g.dataset.cat === cat);
      line.dispatchEvent(new DragEvent('dragstart', { bubbles: true, cancelable: true, dataTransfer: dt }));
      const over = new DragEvent('dragover', { bubbles: true, cancelable: true, dataTransfer: dt }); g.dispatchEvent(over);
      const lit = g.classList.contains('drop');
      g.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: dt })); line.dispatchEvent(new DragEvent('dragend', { bubbles: true }));
      await wait(150); return over.defaultPrevented && lit;
    };
    ok('cards start in the category for their type', inCat('Artifacts').join() === 'Sol Ring' && inCat('Creatures').join() === 'Solemn Simulacrum' && inCat('Instants').join() === 'Lightning Bolt' && inCat('Commander / Companion').join() === 'Cat Boss', cats().join('|'));
    ok('every card line can be dragged', [...document.querySelectorAll('#deckMain .dline')].every(l => l.draggable) && !!$('#newCat'));
    askText = async () => 'Ramp'; $('#newCat').click(); await wait(300);
    ok('"＋ Category" makes a new, empty category you can drop onto', cats().includes('Ramp') && inCat('Ramp').length === 0 && /Drag cards here/.test(document.querySelector('#deckMain .group[data-cat="Ramp"]').textContent), cats().join('|'));
    $('#newCat').click(); await wait(300);
    ok('…the same name twice is refused', cats().filter(c => c === 'Ramp').length === 1 && /already a category/.test($('#toast').textContent));
    const lit = await drag('Sol Ring', 'Ramp');
    ok('dragging a card onto a category moves it there (the category lights up while over it)', lit && inCat('Ramp').join() === 'Sol Ring' && !cats().includes('Artifacts'), `${lit} ${cats().join('|')}`);
    await drag('Solemn Simulacrum', 'Ramp');
    ok('…a second card too; the count in the heading follows', inCat('Ramp').length === 2 && /Ramp \(2\)/.test(document.querySelector('#deckMain .group[data-cat="Ramp"] h4').textContent));
    await drag('Lightning Bolt', 'Enchantments');
    ok('a card can also go into another built-in category', inCat('Enchantments').includes('Lightning Bolt') && !cats().includes('Instants'));
    await drag('Lightning Bolt', 'Commander / Companion');
    ok('dropping on Commander makes it a commander; dragging it out again undoes that', d.cards.find(e => Cards.byId.get(e.id).name === 'Lightning Bolt').cmdr === true);
    await drag('Lightning Bolt', 'Ramp');
    ok('…and back out', !d.cards.find(e => Cards.byId.get(e.id).name === 'Lightning Bolt').cmdr && inCat('Ramp').length === 3);
    showTab('browse'); showTab('decks'); await wait(100);
    ok('the arrangement is remembered', inCat('Ramp').length === 3 && d.cats.join() === 'Ramp');
    ok('the exported list still has every card', ['Sol Ring', 'Lightning Bolt', 'Solemn Simulacrum', 'Absolute Law'].every(n => exportDeck(d).includes('1 ' + n)));
    document.querySelector('#deckMain .group[data-cat="Ramp"] [data-catx]').click(); await wait(300);
    ok('removing a category you made keeps its cards: they go back to their own type', !cats().includes('Ramp') && inCat('Artifacts').join() === 'Sol Ring' && inCat('Instants').join() === 'Lightning Bolt' && d.cards.length === 5, cats().join('|'));
    document.querySelector('#deckMain .group[data-cat="Artifacts"] [data-catx]').click(); await wait(300);
    ok('a built-in category can be removed too: its cards wait under "Uncategorised"', !cats().includes('Artifacts') && inCat('Uncategorised').join() === 'Sol Ring', cats().join('|'));
    ok('Commander and Uncategorised have no remove button', !document.querySelector('#deckMain .group[data-cat="Commander / Companion"] [data-catx]') && !document.querySelector('#deckMain .group[data-cat="Uncategorised"] [data-catx]'));
    askText = async () => 'artifacts'; $('#newCat').click(); await wait(300);
    ok('…making a category with that name again brings it back', inCat('Artifacts').join() === 'Sol Ring' && !cats().includes('Uncategorised'), cats().join('|'));
    sf = realSf;
  } catch (e) { out.push('EXCEPTION ' + e.message + '\n' + (e.stack || '')); }
  document.body.insertAdjacentHTML('beforeend', '<pre id="testout">' + esc(out.concat(window.__errs.map(e => 'ERROR ' + e)).join('\n')) + '\nEND</pre>');
}, 1500));
