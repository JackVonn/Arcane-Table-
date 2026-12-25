// @memory-storage
// The Cards tab shows no number on the top left of each card (the place in the results, or the EDHREC rank): it only distracted from the cards.   bash run.sh tests179.js   (expects 8 checks)
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const mk = (id, name, type, mana, rank) => ({ id, name, type, mana: mana || '', cmc: 0, text: '', pt: '', loy: '', img: '', sm: '', back: '', ...(rank ? { rank } : {}) });
    const a = mk('t179-a', 'Test Alpha', 'Creature — Elf', '{G}', 12), b = mk('t179-b', 'Test Beta', 'Instant', '{R}', 1234), c = mk('t179-c', 'Test Gamma', 'Artifact', '{2}', 99999);
    Cards.add([a, b, c]);
    const d = newDeck('Test deck', 'casual'); d.cards = [{ id: a.id, n: 3, cmdr: false }]; if (!decks.includes(d)) decks.push(d);
    renderAddTo(); $('#addTo').value = d.id; showTab('browse');
    const show = async () => { browseResults = [a, b, c]; browseTotal = 3; browsePage = 0; renderBrowse(); await wait(60); };
    const tiles = () => [...document.querySelectorAll('#grid .tile')];
    // the default order: used to number the results 1, 2, 3
    $('#order').value = 'name'; await show();
    ok('three cards are shown', tiles().length === 3, String(tiles().length));
    ok('no tile has a number badge (there used to be 1, 2, 3)', !document.querySelector('#grid .rank') && tiles().every(t => !t.querySelector('.rank')), tiles().map(t => [...t.querySelectorAll('span')].map(s => s.className).join('+')).join(' / '));
    // by EDHREC popularity: used to show #12, #1,234, #99,999
    const opt = [...$('#order').options].find(o => o.value === 'edhrec'); if (opt) { $('#order').value = 'edhrec'; await show(); }
    ok('sorted by EDHREC rank: no rank number either', !!opt && !document.querySelector('#grid .rank') && !/#\s?(12|1,234|99,999)\b/.test($('#grid').innerText), $('#grid').innerText.replace(/\s+/g, ' ').slice(0, 80));
    ok('…and no tile text is a bare number except the "in deck" count', tiles().every(t => [...t.children].filter(e => e.tagName === 'SPAN' && !e.classList.contains('indeck') && /^[#\d,]+$/.test(e.textContent.trim())).length === 0));
    ok('a card that is in the deck still shows how many (top right)', !!tiles()[0].querySelector('.indeck') && tiles()[0].querySelector('.indeck').textContent === '3' && !tiles()[1].querySelector('.indeck'), tiles().map(t => (t.querySelector('.indeck') || {}).textContent).join(','));
    ok('the style for the old badge is gone', ![...document.styleSheets].some(s => { try { return [...s.cssRules].some(r => /\.tile\s+\.rank\b/.test(r.selectorText || '')); } catch { return false; } }));
    ok('each tile still has its card (name and cost) and its preview hook', tiles().every(t => t.dataset.prev && t.children.length >= 1 && /Test (Alpha|Beta|Gamma)/.test(t.textContent)), tiles().map(t => t.textContent.replace(/\s+/g, ' ').slice(0, 30)).join(' / '));
    tiles()[1].click(); await wait(60);
    ok('clicking a tile still adds the card to the deck', d.cards.some(e => e.id === b.id) || /is|outside|colours|added|Beta/i.test($('#toast').textContent), $('#toast').textContent.slice(0, 60));
  } catch (e) { out.push('EXCEPTION ' + e.message + '\n' + (e.stack || '')); }
  document.body.insertAdjacentHTML('beforeend', '<pre id="testout">' + esc(out.concat(window.__errs.map(e => 'ERROR ' + e)).join('\n')) + '\nEND</pre>');
}, 1500));
