// The stack is shown as cards at the top right of the table, with the buttons under it.
// Run with:  bash run.sh tests8.js      (add ?shot to the address to stop with two spells on the stack, for a screenshot)
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const mk = (name, type, mana, text, pt) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '' });
    const mountain = mk('Mountain', 'Basic Land — Mountain', '', '({T}: Add {R}.)'), island = mk('Island', 'Basic Land — Island', '', '({T}: Add {U}.)');
    G = buildGame([0, 1, 2].map(i => ({ name: ['Mike', 'Ana', 'Bo'][i], bot: false, entries: [{ card: mountain, n: 30, cmdr: false }] })), 40, false);
    const put = (card, p) => { const x = inst(card, p); delete x.sick; G.players[p].z.battlefield.push(x); return x; };
    const give = (card, p) => { const x = inst(card, p); G.players[p].z.hand.push(x); return x; };
    for (let i = 0; i < 3; i++) { put(mountain, 0); put(island, 1); }
    const bolt = give(mk('Lightning Bolt', 'Instant', '{R}', 'Lightning Bolt deals 3 damage to any target.'), 0);
    const cs = give(mk('Counterspell', 'Instant', '{U}{U}', 'Counter target spell.'), 1);
    showTab('play'); $('#autoPass').checked = false; render();
    const sb = $('#stackBox');
    ok('nothing on the stack: the panel is hidden', !sb.classList.contains('on') && getComputedStyle(sb).display === 'none');
    let want = 'Ana'; pickOption = async (t, labels) => labels.findIndex(l => l.includes(want));
    await playCard(findInst(bolt.uid));
    want = 'Lightning Bolt'; await playCard(findInst(cs.uid));
    if (new URLSearchParams(location.search).has('shot')) return;
    ok('the panel is part of the table area, not the side bar', sb.parentElement.id === 'tmain' && !document.querySelector('#tside #stackBox'));
    const r = sb.getBoundingClientRect(), t = $('#tmain').getBoundingClientRect();
    ok('it sits at the top right of the table, beside the next-step button', sb.classList.contains('on') && t.right - r.right < 260 && r.top - t.top < 30, `${Math.round(t.right - r.right)}/${Math.round(r.top - t.top)}`);
    const cards = [...sb.querySelectorAll('.stkc')];
    ok('one card per item on the stack', cards.length === 2, cards.length);
    ok('the newest is in front, on the right, and bigger', cards[1].classList.contains('top') && /Counterspell/.test(cards[1].title) && cards[1].getBoundingClientRect().width > cards[0].getBoundingClientRect().width);
    ok('it says what the top spell targets and who has priority', /→ Lightning Bolt/.test(sb.textContent) && /Priority: /.test(sb.textContent), sb.querySelector('.stkinfo').textContent.slice(0, 120));
    ok('the stack panel has no buttons: passing priority is the next-step button', !sb.querySelector('button') && $('#nextBtn').dataset.act === 'pass' && !$('#nextBtn').disabled && /Pass priority/.test($('#nextBtn').textContent), $('#nextBtn').textContent);
    ok('there is no "Resolve now" or "Counter": the stack resolves when every player has passed', !sb.querySelector('[data-act="resolve"]') && !sb.querySelector('[data-act="counter"]'));
    for (let k = 0; k < 12 && stackItems().length; k++) { const b = $('#nextBtn'); if (b && b.dataset.act === 'pass') b.click(); await wait(300); }
    ok('passing priority resolves the stack: Counterspell counters the Bolt', stackItems().length === 0 && (findInst(bolt.uid) || {}).zone === 'graveyard' && G.players[1].life === 40, stackItems().length);
    ok('the panel hides again when the stack is empty', !sb.classList.contains('on'));
  } catch (e) { out.push('EXCEPTION ' + e.message + '\n' + (e.stack || '')); }
  document.body.insertAdjacentHTML('beforeend', '<pre id="testout">' + esc(out.concat(window.__errs.map(e => 'ERROR ' + e)).join('\n')) + '\nEND</pre>');
}, 1500));
