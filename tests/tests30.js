// @memory-storage
// Cards tab: custom cards live here, the format says "Commander", and the Gatherer-style advanced search.   bash run.sh tests30.js
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  confirmBox = async () => true;
  try {
    const asked = []; const realSf = sf;
    sf = async url => { asked.push(decodeURIComponent(url)); return { data: [], has_more: false, total_cards: 0 }; };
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
    ok('name words', q({ name: 'serra angel' }) === 'name:serra name:angel', q({ name: 'serra angel' }));
    ok('rules text: all words / any word / exact phrase', q({ text: 'draw card' }) === 'o:draw o:card' && q({ text: 'draw discard', textMode: 'any' }) === '(o:draw or o:discard)' && q({ text: 'draw a card', textMode: 'phrase' }) === 'o:"draw a card"', q({ text: 'draw discard', textMode: 'any' }));
    ok('type and subtype', q({ type: 'Legendary Creature', sub: 'Angel' }) === 't:Legendary t:Creature t:Angel', q({ type: 'Legendary Creature', sub: 'Angel' }));
    ok('colours: exactly / including / at most', q({ cols: ['W', 'U'] }) === 'c=wu' && q({ cols: ['R'], colMode: 'include' }) === 'c>=r' && q({ cols: ['G', 'W'], colMode: 'atmost' }) === 'c<=wg', `${q({ cols: ['W', 'U'] })} ${q({ cols: ['G', 'W'], colMode: 'atmost' })}`);
    ok('colourless, and colour identity', q({ cols: ['C'] }) === 'c=c' && q({ cols: ['B', 'G'], ident: true, colMode: 'atmost' }) === 'id<=bg', q({ cols: ['B', 'G'], ident: true, colMode: 'atmost' }));
    ok('ranges: the whole bar is no limit; otherwise from–to, "or more", "up to", "exactly"', q({ mv: [0, 16] }) === '' && q({ mv: [2, 5] }) === 'mv>=2 mv<=5' && q({ pow: [4, 16] }) === 'pow>=4' && q({ tou: [0, 2] }) === 'tou<=2' && q({ mv: [3, 3] }) === 'mv=3' && q({ mv: [0, 0] }) === 'mv=0' && q({ pow: [16, 16] }) === 'pow>=16', `${q({ mv: [2, 5] })} | ${q({ pow: [4, 16] })} | ${q({ tou: [0, 2] })} | ${q({ mv: [0, 0] })}`);
    ok('rarity, set, artist, flavour text and mana cost', q({ rar: ['rare', 'mythic'], set: 'MH3', artist: 'Rebecca Guay', flavor: 'the sea', mana: '{2}{W}{W}' }) === 'm:{2}{W}{W} (r:rare or r:mythic) e:mh3 a:"Rebecca Guay" ft:"the sea"', q({ rar: ['rare', 'mythic'], set: 'MH3', artist: 'Rebecca Guay', flavor: 'the sea', mana: '{2}{W}{W}' }));
    ok('an empty form asks for nothing', q({}) === '');

    // the window itself
    ok('there is an "Advanced search…" button on the Cards tab', !!$('#browse #advBtn'));
    $('#advBtn').click(); await wait(200);
    const shown = () => $('#overlay').style.display === 'flex';
    ok('it opens a form with Gatherer\'s kind of boxes', shown() && ['avName', 'avText', 'avType', 'avSub', 'avMana', 'avSet', 'avArtist', 'avFlavor', 'avFmt', 'avColMode'].every(id => $('#' + id)) && $$('#ovBox [data-col]').length === 6 && $$('#ovBox [data-rar]').length === 4);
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
    set('avType', 'Creature'); set('avSub', 'Angel'); slide('mv', 'rlo', 2); slide('mv', 'rhi', 5);
    ok('…the gold part of the bar covers the chosen range', fill.style.left === '12.5%' && fill.style.right === '68.75%' && rtxt('mv') === '2 to 5', `${fill.style.left} ${fill.style.right} ${rtxt('mv')}`);
    const w = $('#ovBox [data-col="W"]'); w.checked = true; w.dispatchEvent(new Event('change', { bubbles: true }));
    $('#avFmt').value = 'modern'; $('#avFmt').dispatchEvent(new Event('change', { bubbles: true })); await wait(100);
    ok('the search it will run is shown as you fill it in', /Search: t:Creature t:Angel c=w mv>=2 mv<=5/.test($('#avQ').textContent), $('#avQ').textContent);
    asked.length = 0; $('#avGo').click(); await wait(600);
    ok('Search closes the form and runs it, with the chosen format', !shown() && $("#q").value === "t:Creature t:Angel c=w mv>=2 mv<=5" && $('#fmt').value === 'modern' && asked.some(u => /q=t:Creature t:Angel c=w mv>=2 mv<=5 -game:arena f:modern/.test(u)), `${$('#q').value} | ${asked.join(' ')}`);
    $('#advBtn').click(); await wait(200);
    ok('opening it again shows what you filled in', $('#avSub').value === 'Angel' && rvals('mv') === '2-5' && rtxt('mv') === '2 to 5' && $('#ovBox [data-col="W"]').checked && $('#avFmt').value === 'modern', rvals('mv'));
    $('#avClear').click(); await wait(200);
    ok('Clear empties every box and puts the sliders back to "Any"', shown() && $('#avSub').value === '' && rvals('mv') === '0-16' && rtxt('mv') === 'Any' && !$('#ovBox [data-col="W"]').checked);
    $('#avClose').click(); await wait(100);
    ok('Close shuts it', !shown());
    const errs0 = window.__errs.length; const ask = askText('Name?', 'x'); await wait(100); $('#askIn').value = 'typed'; $('#askIn').dispatchEvent(new Event('input', { bubbles: true })); $('#askIn').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); if ($('#askOk')) $('#askOk').click();
    ok('other question windows still work after the form was used', (await ask) === 'typed' && window.__errs.length === errs0, window.__errs.slice(errs0).join(' '));
    sf = realSf;
  } catch (e) { out.push('EXCEPTION ' + e.message + '\n' + (e.stack || '')); }
  document.body.insertAdjacentHTML('beforeend', '<pre id="testout">' + esc(out.concat(window.__errs.map(e => 'ERROR ' + e)).join('\n')) + '\nEND</pre>');
}, 1500));
