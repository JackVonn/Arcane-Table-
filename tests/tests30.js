// @memory-storage
// Cards tab: custom cards live here, the format says "Commander", and the Gatherer-style advanced search.   bash run.sh tests30.js 400000
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  confirmBox = async () => true;
  try {
    const asked = []; const realSf = sf;
    let totalCards = 0;                                      // how many cards the pretend card search has
    sf = async url => {
      asked.push(decodeURIComponent(url));
      if (/catalog\/creature-types/.test(url)) return { data: ['Camel', 'Carrier', 'Cat', 'Dog', 'Elf', 'Angel'] };
      if (/catalog\//.test(url)) return { data: [] };
      if (!/cards\/search/.test(url) || !totalCards) return { data: [], has_more: false, total_cards: 0 };
      const pg = +((url.match(/[?&]page=(\d+)/) || [])[1] || 1), from = (pg - 1) * 175, n = Math.max(0, Math.min(175, totalCards - from));
      return { data: Array.from({ length: n }, (_, k) => ({ object: 'card', id: 'pg-' + (from + k), name: 'Card ' + (from + k + 1), mana_cost: '{1}', cmc: 1, type_line: 'Artifact', oracle_text: '' })), has_more: from + n < totalCards, next_page: url.replace(/[?&]page=\d+/, '') + '&page=' + (pg + 1), total_cards: totalCards };
    };
    const hero = { id: 'custom-hero', custom: true, name: 'Test Hero', mana: '{1}{W}', cmc: 2, type: 'Creature — Human', text: '', pt: '2/2', loy: '', img: '', sm: '', back: '' };
    Cards.add([hero]);
    decks.length = 0; const d = newDeck('Mine'); d.format = 'casual'; curDeck = d; renderAddTo();
    showTab('browse'); await wait(200);

    // custom cards are on the Cards tab
    ok('the custom cards box is on the Cards tab, not the Decks tab', !!$('#browse #customBox') && !!$('#browse #newCustom') && !!$('#browse #cardFile') && !!$('#browse #saveCustoms') && !$('#decks #customList') && !/Custom cards/.test($('#decks').textContent));
    ok('…it lists the custom cards and how many there are', /Test Hero/.test($('#customList').textContent) && /\(1\)/.test($('#customCount').textContent), $('#customCount').textContent);
    $('#customList [data-cadd]').click(); await wait(200);
    ok('…"+" adds one to the deck chosen at "Click adds to"', d.cards.some(e => e.id === 'custom-hero') && /Added to Mine/.test($('#toast').textContent));
    ok('…Edit and New still open the card maker', (() => { $('#customList [data-cedit]').click(); const open = $('#overlay').style.display === 'flex'; closeOverlay(); return open; })());

    // the format box
    const labels = [...$('#fmt').options].map(o => o.textContent.trim());
    ok('the format is called "Commander", not "Commander-legal"', labels[0] === 'Commander' && !labels.some(l => /legal/i.test(l)) && $('#fmt').value === 'commander', labels.join('|'));

    // advanced search: the form → one search
    const E = ADV_EMPTY();
    const q = v => advQuery({ ...E, ...v });
    ok('card name: all words / any word / exactly this name', q({ name: 'serra angel' }) === 'name:serra name:angel' && q({ name: 'serra angel', nameMode: 'any' }) === '(name:serra or name:angel)' && q({ name: 'Serra Angel', nameMode: 'exact' }) === '!"Serra Angel"', q({ name: 'Serra Angel', nameMode: 'exact' }));
    ok('rules text: all words / any word / exact phrase', q({ text: 'draw card' }) === 'o:draw o:card' && q({ text: 'draw discard', textMode: 'any' }) === '(o:draw or o:discard)' && q({ text: 'draw a card', textMode: 'phrase' }) === 'o:"draw a card"', q({ text: 'draw discard', textMode: 'any' }));
    ok('types and subtypes joined with "and"', q({ types: ['Legendary', 'Creature'], subs: ['Cat', 'Angel'] }) === 't:legendary t:creature t:cat t:angel', q({ types: ['Legendary', 'Creature'], subs: ['Cat', 'Angel'] }));
    ok('…or with "or": every Cat and every Dog', q({ subs: ['Cat', 'Dog'], subMode: 'or' }) === '(t:cat or t:dog)' && q({ types: ['Artifact', 'Enchantment'], typeMode: 'or', subs: ['Cat'] }) === '(t:artifact or t:enchantment) t:cat' && q({ subs: ['Time Lord'] }) === 't:"time lord"', q({ subs: ['Cat', 'Dog'], subMode: 'or' }));
    ok('colours: exactly / including / at most', q({ cols: ['W', 'U'] }) === 'c=wu' && q({ cols: ['R'], colMode: 'include' }) === 'c>=r' && q({ cols: ['G', 'W'], colMode: 'atmost' }) === 'c<=wg', `${q({ cols: ['W', 'U'] })} ${q({ cols: ['G', 'W'], colMode: 'atmost' })}`);
    ok('colourless, and colour identity', q({ cols: ['C'] }) === 'c=c' && q({ cols: ['B', 'G'], ident: true, colMode: 'atmost' }) === 'id<=bg', q({ cols: ['B', 'G'], ident: true, colMode: 'atmost' }));
    ok('ranges: the whole bar is no limit; otherwise from–to, "or more", "up to", "exactly"', q({ mv: [0, 16] }) === '' && q({ mv: [2, 5] }) === 'mv>=2 mv<=5' && q({ pow: [4, 16] }) === 'pow>=4' && q({ tou: [0, 2] }) === 'tou<=2' && q({ mv: [3, 3] }) === 'mv=3' && q({ mv: [0, 0] }) === 'mv=0' && q({ pow: [16, 16] }) === 'pow>=16', `${q({ mv: [2, 5] })} | ${q({ pow: [4, 16] })} | ${q({ tou: [0, 2] })} | ${q({ mv: [0, 0] })}`);
    ok('rarity, set, artist, flavour text and mana cost', q({ rar: ['rare', 'mythic'], set: 'MH3', artist: 'Rebecca Guay', flavor: 'the sea', mana: '{2}{W}{W}' }) === 'm:{2}{W}{W} (r:rare or r:mythic) e:mh3 a:"Rebecca Guay" ft:"the sea"', q({ rar: ['rare', 'mythic'], set: 'MH3', artist: 'Rebecca Guay', flavor: 'the sea', mana: '{2}{W}{W}' }));
    ok('an empty form asks for nothing', q({}) === '');

    // the window itself
    ok('there is an "Advanced search…" button on the Cards tab', !!$('#browse #advBtn'));
    $('#advBtn').click(); await wait(200);
    const shown = () => $('#overlay').style.display === 'flex';
    ok('it opens a form with Gatherer\'s kind of boxes', shown() && ['avName', 'avNameMode', 'avText', 'avType', 'avTypeMode', 'avSub', 'avSubMode', 'avMana', 'avSet', 'avArtist', 'avFlavor', 'avFmt', 'avColMode'].every(id => $('#' + id)) && $$('#ovBox [data-col]').length === 6 && $$('#ovBox [data-rar]').length === 4);
    const slide = (key, which, v) => { const el = $(`#ovBox [data-rng="${key}"] .${which}`); el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); };
    const rtxt = key => $(`#ovBox [data-rng="${key}"] .rtxt`).textContent, rvals = key => [+$(`#ovBox [data-rng="${key}"] .rlo`).value, +$(`#ovBox [data-rng="${key}"] .rhi`).value].join('-');
    ok('mana value, power and toughness are each one bar with two sliders, starting at "Any"', ['mv', 'pow', 'tou'].every(k => $$(`#ovBox [data-rng="${k}"] input[type=range]`).length === 2 && rtxt(k) === 'Any') && !$('#avMv') && !$('#avMvOp'), ['mv', 'pow', 'tou'].map(rtxt).join('|'));
    slide('pow', 'rlo', 4); slide('tou', 'rhi', 3);
    ok('…the words beside the bar follow the sliders', rtxt('pow') === '4 or more' && rtxt('tou') === 'up to 3', `${rtxt('pow')} | ${rtxt('tou')}`);
    slide('tou', 'rlo', 9);
    ok('…the two sliders can\'t cross: the other one is pushed along', rvals('tou') === '9-9' && rtxt('tou') === 'exactly 9', rvals('tou') + ' ' + rtxt('tou'));
    const set = (id, v) => { const el = $('#' + id); el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); };
    slide('pow', 'rlo', 0); slide('tou', 'rlo', 0); slide('tou', 'rhi', 16);
    const fill = $('#ovBox [data-rng="mv"] .rfill');
    const tag = async (id, text) => { const el = $('#' + id); el.focus(); el.value = text; el.dispatchEvent(new Event('input', { bubbles: true })); await wait(30); el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })); await wait(30); };
    const tagsOf = key => $$(`#ovBox [data-tags="${key}"] .tag`).map(t => t.textContent.replace('×', ''));
    await tag('avType', 'crea'); await tag('avSub', 'Angel'); slide('mv', 'rlo', 2); slide('mv', 'rhi', 5);
    ok('…the gold part of the bar covers the chosen range', fill.style.left === '12.5%' && fill.style.right === '68.75%' && rtxt('mv') === '2 to 5', `${fill.style.left} ${fill.style.right} ${rtxt('mv')}`);
    const w = $('#ovBox [data-col="W"]'); w.checked = true; w.dispatchEvent(new Event('change', { bubbles: true }));
    $('#avFmt').value = 'modern'; $('#avFmt').dispatchEvent(new Event('change', { bubbles: true })); await wait(100);
    ok('the search it will run is shown as you fill it in', /Search: t:creature t:angel c=w mv>=2 mv<=5/.test($('#avQ').textContent), $('#avQ').textContent);
    asked.length = 0; $('#avGo').click(); await wait(600);
    ok('Search closes the form and runs it, with the chosen format', !shown() && $("#q").value === "t:creature t:angel c=w mv>=2 mv<=5" && $('#fmt').value === 'modern' && asked.some(u => /q=t:creature t:angel c=w mv>=2 mv<=5 f:modern/.test(u)), `${$('#q').value} | ${asked.join(' ')}`);
    $('#advBtn').click(); await wait(200);
    ok('opening it again shows what you filled in', tagsOf('subs').join() === 'Angel' && tagsOf('types').join() === 'Creature' && rvals('mv') === '2-5' && rtxt('mv') === '2 to 5' && $('#ovBox [data-col="W"]').checked && $('#avFmt').value === 'modern', tagsOf('subs').join() + ' ' + rvals('mv'));
    $('#avClear').click(); await wait(200);
    ok('Clear empties every box and puts the sliders back to "Any"', shown() && !tagsOf('subs').length && !tagsOf('types').length && rvals('mv') === '0-16' && rtxt('mv') === 'Any' && !$('#ovBox [data-col="W"]').checked);

    // --- type and subtype boxes: suggestions, Enter adds a tag, and / or ---
    const sug = key => $$(`#ovBox [data-tags="${key}"] .tagopt`).map(o => o.textContent), sugOpen = key => !$(`#ovBox [data-tags="${key}"] .tagsug`).hidden;
    const typeIn = async (id, text) => { const el = $('#' + id); el.focus(); el.value = text; el.dispatchEvent(new Event('input', { bubbles: true })); await wait(40); };
    const press = async (id, key) => { $('#' + id).dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })); await wait(40); };
    ok('card name, rules text, type and subtype each have a dropdown beside them', [...$('#avNameMode').options].map(o => o.value).join() === 'all,any,exact' && [...$('#avTextMode').options].map(o => o.value).join() === 'all,any,phrase' && [...$('#avTypeMode').options].map(o => o.value).join() === 'and,or' && [...$('#avSubMode').options].map(o => o.value).join() === 'and,or');
    ok('the and / or dropdowns just say "and" and "or"', [...$('#avTypeMode').options].map(o => o.textContent).join() === 'and,or' && [...$('#avSubMode').options].map(o => o.textContent).join() === 'and,or');
    { const bx = $('#ovBox').getBoundingClientRect(), out2 = $$('#ovBox .adv > *, #ovBox .adv select, #ovBox .adv input, #ovBox .rng, #ovBox .tags, #ovBox .row button').filter(el => { const r = el.getBoundingClientRect(); return r.width && (r.right > bx.right + 0.5 || r.left < bx.left - 0.5); }).map(el => el.id || el.className || el.tagName);
      ok('the window is wide enough to hold every box, dropdown and bar', !out2.length && $('#ovBox .adv').scrollWidth <= $('#ovBox .adv').clientWidth + 1, out2.join(', ') + ' box ' + Math.round(bx.width) + ' window ' + innerWidth); }
    $('#avType').dispatchEvent(new FocusEvent('focusin', { bubbles: true })); await wait(50);
    ok('clicking into Type lists the types there are', sugOpen('types') && ['Artifact', 'Creature', 'Legendary', 'Planeswalker'].every(t => sug('types').includes(t)), sug('types').join());
    await typeIn('avSub', 'ca');
    ok('typing in Subtype narrows the list: what starts with it first', sugOpen('subs') && sug('subs')[0] === 'Cat' && sug('subs').every(s => /ca/i.test(s)), sug('subs').join());
    ok('…subtypes fetched from the card database are offered too', sug('subs').includes('Camel') && sug('subs').includes('Carrier'), sug('subs').join());
    await press('avSub', 'Enter');
    ok('Enter adds it as a tag and empties the box for the next one', tagsOf('subs').join() === 'Cat' && $('#avSub').value === '' && shown(), tagsOf('subs').join());
    await typeIn('avSub', 'ang'); await press('avSub', 'Enter');
    ok('Cat and Angel with "and": the search is for Cat Angels', tagsOf('subs').join() === 'Cat,Angel' && /Search: t:cat t:angel$/.test($('#avQ').textContent), $('#avQ').textContent);
    await press('avSub', 'Backspace');
    ok('Backspace in the empty box takes the last tag off', tagsOf('subs').join() === 'Cat');
    await typeIn('avSub', 'do'); await press('avSub', 'ArrowDown'); await press('avSub', 'ArrowUp'); await press('avSub', 'Enter');
    $('#avSubMode').value = 'or'; $('#avSubMode').dispatchEvent(new Event('change', { bubbles: true })); await wait(40);
    ok('Cat and Dog with "or": any card that is a Cat or a Dog', tagsOf('subs').join() === 'Cat,Dog' && /Search: \(t:cat or t:dog\)$/.test($('#avQ').textContent), $('#avQ').textContent);
    ok('a tag already chosen is not suggested again', (await typeIn('avSub', 'cat'), !sug('subs').includes('Cat')), sug('subs').join());
    await typeIn('avSub', 'zzgl');
    ok('an unknown word says so, and Enter still uses it', /Press Enter to use/.test($('#ovBox [data-tags="subs"] .tagsug').textContent) && (await press('avSub', 'Enter'), tagsOf('subs').join() === 'Cat,Dog,Zzgl'), tagsOf('subs').join());
    $$('#ovBox [data-tags="subs"] .tag button')[2].dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true })); await wait(40);
    ok('the × on a tag removes it', tagsOf('subs').join() === 'Cat,Dog');
    await typeIn('avSub', 'elf');
    ok('a word typed but not entered still counts in the search', /\(t:cat or t:dog or t:elf\)/.test($('#avQ').textContent), $('#avQ').textContent);
    await typeIn('avSub', ''); asked.length = 0; await press('avSub', 'Enter'); await wait(500);
    ok('Enter in the empty box runs the search', !shown() && $('#q').value === '(t:cat or t:dog)' && asked.some(u => /q=\(t:cat or t:dog\) f:modern/.test(u)), `${shown()} ${$('#q').value}`);
    $('#advBtn').click(); await wait(200); $('#avClear').click(); await wait(200);
    $('#avClose').click(); await wait(100);
    ok('Close shuts it', !shown());

    // --- the toolbar and pages of 1000 ---
    const bar = $('#browse .toolbar'), kids = [...bar.children], sepAt = kids.indexOf($('.sep', bar));
    ok('"Not on Arena" and "Fetch top" are gone, and so is "Load more"', !$('#notArena') && !$('#fetchTop') && !$('#more') && !/Arena|Fetch top/.test(bar.textContent));
    ok('the sort dropdown sits on the right, beside "Click adds to"', kids.findIndex(k => k.contains($('#order'))) > sepAt && kids.findIndex(k => k.contains($('#addTo'))) === kids.findIndex(k => k.contains($('#order'))) + 1 && kids.findIndex(k => k.contains($('#fmt'))) < sepAt);
    totalCards = 2300; asked.length = 0; $('#q').value = ''; $('#fmt').value = 'commander';
    await runSearch(); await wait(300);
    const tiles = () => document.querySelectorAll('#grid .tile').length, reqs = () => asked.filter(u => /cards\/search/.test(u)).length;
    ok('a search no longer adds "not on Arena"', !asked.some(u => /arena/.test(u)) && /q=f:commander/.test(asked[0]), asked[0]);
    ok('the first page shows 1000 cards', tiles() === 1000 && document.querySelector('#grid .tile').dataset.i === '0', tiles());
    ok('…and only that page was fetched (6 requests of 175), not the rest', reqs() === 6 && browseResults.length === 1050, `${reqs()} ${browseResults.length}`);
    ok('the line above says which cards and which page', /Cards 1–1,000 of 2,300 · page 1 of 3/.test($('#bstatus').textContent), $('#bstatus').textContent);
    ok('there is an arrow to the next page, and none back on the first page', $('#pgPrev').hidden && !$('#pgNext').hidden && $('#pgNext').classList.contains('pgArrow'));
    $('#pgNext').click(); await wait(400);
    ok('the next arrow fetches page 2 only then, and shows cards 1001–2000', reqs() === 12 && tiles() === 1000 && document.querySelector('#grid .tile').dataset.i === '1000' && /Cards 1,001–2,000 of 2,300 · page 2 of 3/.test($('#bstatus').textContent), `${reqs()} ${tiles()} ${$('#bstatus').textContent}`);
    ok('…now both arrows show', !$('#pgPrev').hidden && !$('#pgNext').hidden);
    $('#pgPrev').click(); await wait(200);
    ok('going back shows page 1 again without fetching anything', reqs() === 12 && document.querySelector('#grid .tile').dataset.i === '0' && /page 1 of 3/.test($('#bstatus').textContent), reqs());
    $('#pgNext').click(); await wait(200); $('#pgNext').click(); await wait(400);
    ok('the last page has the 300 cards that are left, and no next arrow', tiles() === 300 && reqs() === 14 && $('#pgNext').hidden && !$('#pgPrev').hidden && /Cards 2,001–2,300 of 2,300 · page 3 of 3/.test($('#bstatus').textContent), `${tiles()} ${reqs()} ${$('#bstatus').textContent}`);
    document.querySelector('#grid .tile').click(); await wait(100);
    ok('clicking a card on a later page adds that card', d.cards.some(e => e.id === 'pg-2000'), d.cards.map(e => e.id).join());
    totalCards = 40; asked.length = 0; await runSearch(); await wait(200);
    ok('a small search is one page with no arrows', tiles() === 40 && reqs() === 1 && $('#pgPrev').hidden && $('#pgNext').hidden && /Cards 1–40 of 40\./.test($('#bstatus').textContent), $('#bstatus').textContent);
    totalCards = 0;

    // --- a custom card drawn by the game shows its artwork in the hover preview ---
    const cv2 = document.createElement('canvas'); cv2.width = 300; cv2.height = 200; cv2.getContext('2d').fillRect(0, 0, 300, 200);
    Cards.add([{ id: 'custom-zero', custom: true, name: '0', mana: '{1}', cmc: 1, type: 'Creature — Cat', text: 'Flying', pt: '1/1', loy: '', img: '', sm: '', art: cv2.toDataURL('image/jpeg'), back: '' }]);
    renderBrowse(); $('#customBox').open = true; await wait(100);
    $('#customList [data-prev="custom-zero"]').dispatchEvent(new MouseEvent('mouseover', { bubbles: true, clientX: 10 })); await wait(100);
    const pfa = $('#preview .fa'), pfr = $('#preview .frame'), ph = el => Math.round(el.getBoundingClientRect().height);
    ok('hovering the custom card "0" shows its artwork (the art box has a real height)', $('#preview').style.display === 'block' && !!pfa && ph(pfa) > 100 && /^url\("data:image/.test(getComputedStyle(pfa).backgroundImage), pfa ? ph(pfa) : 'no art box');
    ok('…and the name, art, type, text and power/toughness all fit inside the card', pfr.scrollHeight <= pfr.clientHeight + 1 && ph($('#preview .fx')) > 80 && /^0/.test($('#preview .fn').textContent), `${pfr.scrollHeight} ${pfr.clientHeight} ${ph($('#preview .fx'))}`);
    const errs0 = window.__errs.length; const ask = askText('Name?', 'x'); await wait(100); $('#askIn').value = 'typed'; $('#askIn').dispatchEvent(new Event('input', { bubbles: true })); $('#askIn').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); if ($('#askOk')) $('#askOk').click();
    ok('other question windows still work after the form was used', (await ask) === 'typed' && window.__errs.length === errs0, window.__errs.slice(errs0).join(' '));
    sf = realSf;
  } catch (e) { out.push('EXCEPTION ' + e.message + '\n' + (e.stack || '')); }
  document.body.insertAdjacentHTML('beforeend', '<pre id="testout">' + esc(out.concat(window.__errs.map(e => 'ERROR ' + e)).join('\n')) + '\nEND</pre>');
}, 1500));
