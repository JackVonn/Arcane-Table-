// Battlefield (look-around) table view. Run with:  bash run.sh tests5.js
// With ?shot in the address (see shot.sh) it only sets the table up, so a screenshot can be taken.
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const q = new URLSearchParams(location.search), NP = +(q.get('n') || 4);
    const mk = (name, type, mana, text, pt, loy) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: 0, type, text: text || '', pt: pt || '', loy: loy || '', img: '', sm: '', back: '' });
    const forest = mk('Forest', 'Basic Land — Forest', '', '({T}: Add {G}.)');
    G = buildGame(Array.from({ length: NP }, (_, i) => ({ name: ['Mike', 'Ana', 'Bo', 'Cy', 'Di', 'Ed', 'Flo', 'Gus'][i], bot: i > 0, entries: [{ card: forest, n: 30, cmdr: false }, { card: mk('Boss ' + i, 'Legendary Creature — Dragon', '{4}{R}', 'Flying', '5/5'), n: 1, cmdr: true }] })), 40, false);
    const put = (card, p, extra) => { const x = inst(card, p); delete x.sick; Object.assign(x, extra || {}); G.players[p].z.battlefield.push(x); return x; };
    G.players.forEach((pl, p) => {
      for (let i = 0; i < 5 + p % 3; i++) put(forest, p, { tapped: i < 2 });
      put(mk('Bear ' + p, 'Creature — Bear', '{1}{G}', '', '2/2'), p); put(mk('Angel ' + p, 'Creature — Angel', '{3}{W}{W}', 'Flying, vigilance', '4/4'), p, { counters: { '+1/+1': 1 } });
      put(mk('Sol Ring', 'Artifact', '{1}', '{T}: Add {C}{C}.'), p); put(mk('Walker ' + p, 'Legendary Planeswalker — Test', '{2}{U}', '+1: Draw a card.', '', '4'), p, { counters: { loyalty: 4 } });
      pl.z.graveyard.push(inst(mk('Dead Card', 'Sorcery', '{1}{B}', 'Draw two cards.'), p));
    });
    $('#tvKind').value = 'bf'; showTab('play'); render();
    if (q.has('look')) { BFV.cur.s = BFV.tgt.s = +q.get('look'); }
    if (q.has('over')) { BFV.over = true; BFV.cur.z = 1; }
    await wait(600);
    if (q.has('shot')) return;
    ok('battlefield view is mounted', !!document.querySelector('#boards > #bfRoot') && $('#tvKind').value === 'bf');
    ok('one seat per player', document.querySelectorAll('#bfSeats .bfseat').length === NP, document.querySelectorAll('#bfSeats .bfseat').length);
    ok('table drawing has a field per seat', document.querySelectorAll('#bfTable polygon').length >= NP + 3);
    const seat0 = document.querySelector('#bfSeats .bfseat[data-p="0"]');
    ok('my seat holds my permanents', seat0.querySelectorAll('.ci[data-uid]').length >= 9, seat0.querySelectorAll('.ci[data-uid]').length);
    ok('my seat is the unrotated one', /rotate\(0(\.00)?deg\)/.test(seat0.style.transform), seat0.style.transform);
    ok('camera transform is applied', /scale\(/.test($('#bfWorld').style.transform), $('#bfWorld').style.transform);
    ok('background theme is set', /data:image\/svg/.test(BFV.root.style.backgroundImage));
    ok('who label', /Your battlefield/.test($('#bfWho').textContent), $('#bfWho').textContent);
    // look left: the next player
    BFV.tgt.s = BFV.cur.s = 1; bfTick(performance.now());            // (headless Edge runs few animation frames, so the camera is placed directly)
    ok('turning shows the next player', new RegExp(G.players[1].name).test($('#bfWho').textContent), $('#bfWho').textContent);
    $('#bfOver').click(); BFV.cur.z = 1; bfTick(performance.now());
    ok('whole-table button', /Whole table/.test($('#bfWho').textContent));
    $('#bfHome').click(); $('#bfOver').click(); BFV.cur.z = 0; BFV.cur.s = BFV.tgt.s; bfTick(performance.now());
    ok('home button returns to my seat', /Your battlefield/.test($('#bfWho').textContent), $('#bfWho').textContent);
    // clicking things still works through the rotated table
    const n0 = document.querySelectorAll('#boards .pboard').length;
    seat0.querySelector('.wlife').click(); await wait(100);
    ok('clicking a life total opens that full board beside the table', n0 === 0 && document.querySelectorAll('#boards .pboard').length === 1 && !!document.querySelector('#boards > #bfRoot'));
    document.querySelector('#bfSeats .bfseat[data-p="0"] .wlife').click(); await wait(100);
    ok('clicking it again closes it', document.querySelectorAll('#boards .pboard').length === 0);
    const h0 = G.players[0].z.hand.length;
    document.querySelector('#bfSeats .bfseat[data-p="0"] .wslot[data-zone="library"]').click(); await wait(100);
    ok('with the rules on, clicking my library does not draw: cards are drawn by the game', G.players[0].z.hand.length === h0);
    $('#byHand').checked = true; document.querySelector('#bfSeats .bfseat[data-p="0"] .wslot[data-zone="library"]').click(); await wait(100); $('#byHand').checked = false;
    ok('…with "Allow changes by hand" ticked, clicking my library draws a card', G.players[0].z.hand.length === h0 + 1);
    const land = G.players[0].z.battlefield.find(x => x.card.name === 'Forest' && !x.tapped);
    document.querySelector(`#bfSeats .ci[data-uid="${land.uid}"]`).click(); await wait(100);
    ok('clicking a land taps it for mana', land.tapped && G.players[0].pool && G.players[0].pool.G === 1);
    $('#bfTheme').value = 'Frost'; $('#bfTheme').dispatchEvent(new Event('change')); await wait(100);
    ok('theme can be changed', BFV.theme === 'Frost');
    $('#tvKind').value = 'pic'; $('#tvKind').dispatchEvent(new Event('change')); await wait(100);
    ok('picture table still available', !!document.querySelector('#stage') && !document.querySelector('#boards #bfRoot'));
    $('#tvKind').value = 'bf'; $('#tvKind').dispatchEvent(new Event('change')); await wait(100);
    ok('and back to the battlefield view', !!document.querySelector('#boards > #bfRoot') && document.querySelectorAll('#bfSeats .bfseat').length === NP);
    try { localStorage.removeItem('at-bftheme'); localStorage.removeItem('at-tvk'); } catch { }
  } catch (e) { out.push('EXCEPTION ' + e.message + '\n' + (e.stack || '')); }
  document.body.insertAdjacentHTML('beforeend', '<pre id="testout">' + esc(out.concat(window.__errs.map(e => 'ERROR ' + e)).join('\n')) + '\nEND</pre>');
}, 1500));
