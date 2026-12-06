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
    ok('mana value, power and toughness with their signs', q({ mvOp: '≤', mv: '3', powOp: '≥', pow: '4', touOp: '<', tou: '2' }) === 'mv<=3 pow>=4 tou<2', q({ mvOp: '≤', mv: '3', powOp: '≥', pow: '4', touOp: '<', tou: '2' }));
    ok('rarity, set, artist, flavour text and mana cost', q({ rar: ['rare', 'mythic'], set: 'MH3', artist: 'Rebecca Guay', flavor: 'the sea', mana: '{2}{W}{W}' }) === 'm:{2}{W}{W} (r:rare or r:mythic) e:mh3 a:"Rebecca Guay" ft:"the sea"', q({ rar: ['rare', 'mythic'], set: 'MH3', artist: 'Rebecca Guay', flavor: 'the sea', mana: '{2}{W}{W}' }));
    ok('an empty form asks for nothing', q({}) === '');

    // the window itself
    ok('there is an "Advanced search…" button on the Cards tab', !!$('#browse #advBtn'));
    $('#advBtn').click(); await wait(200);
    const shown = () => $('#overlay').style.display === 'flex';
    ok('it opens a form with Gatherer\'s kind of boxes', shown() && ['avName', 'avText', 'avType', 'avSub', 'avMana', 'avMv', 'avPow', 'avTou', 'avSet', 'avArtist', 'avFlavor', 'avFmt', 'avColMode'].every(id => $('#' + id)) && $$('#ovBox [data-col]').length === 6 && $$('#ovBox [data-rar]').length === 4);
    const set = (id, v) => { const el = $('#' + id); el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); };
    set('avType', 'Creature'); set('avSub', 'Angel'); set('avMv', '5'); $('#avMvOp').value = '≤'; $('#avMvOp').dispatchEvent(new Event('change', { bubbles: true }));
    const w = $('#ovBox [data-col="W"]'); w.checked = true; w.dispatchEvent(new Event('change', { bubbles: true }));
    $('#avFmt').value = 'modern'; $('#avFmt').dispatchEvent(new Event('change', { bubbles: true })); await wait(100);
    ok('the search it will run is shown as you fill it in', /Search: t:Creature t:Angel c=w mv<=5/.test($('#avQ').textContent), $('#avQ').textContent);
    asked.length = 0; $('#avGo').click(); await wait(600);
    ok('Search closes the form and runs it, with the chosen format', !shown() && $('#q').value === 't:Creature t:Angel c=w mv<=5' && $('#fmt').value === 'modern' && asked.some(u => /q=t:Creature t:Angel c=w mv<=5 -game:arena f:modern/.test(u)), `${$('#q').value} | ${asked.join(' ')}`);
    $('#advBtn').click(); await wait(200);
    ok('opening it again shows what you filled in', $('#avSub').value === 'Angel' && $('#avMv').value === '5' && $('#avMvOp').value === '≤' && $('#ovBox [data-col="W"]').checked && $('#avFmt').value === 'modern');
    $('#avClear').click(); await wait(200);
    ok('Clear empties every box', shown() && $('#avSub').value === '' && $('#avMv').value === '' && !$('#ovBox [data-col="W"]').checked);
    $('#avClose').click(); await wait(100);
    ok('Close shuts it', !shown());
    sf = realSf;
  } catch (e) { out.push('EXCEPTION ' + e.message + '\n' + (e.stack || '')); }
  document.body.insertAdjacentHTML('beforeend', '<pre id="testout">' + esc(out.concat(window.__errs.map(e => 'ERROR ' + e)).join('\n')) + '\nEND</pre>');
}, 1500));
