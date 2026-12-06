// @memory-storage
// Play: the split table. Your board is the whole bottom; opponents share the top; the one under the mouse or on turn grows.   bash run.sh tests32.js
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    document.head.insertAdjacentHTML('beforeend', '<style>.ci{transition:none!important}#tside{display:none!important}</style>');
    const mk = (name, type, pt) => ({ id: 'tst-' + name.toLowerCase(), name, mana: '{1}', cmc: 1, type, text: '', pt: pt || '', loy: '', img: '', sm: '', back: '' });
    const forest = mk('Forest', 'Basic Land — Forest'), bear = mk('Bear', 'Creature — Bear', '2/2');
    Cards.add([forest, bear]);
    const entries = [{ card: forest, n: 30, cmdr: false }, { card: bear, n: 30, cmdr: false }];
    const game = n => { G = buildGame(['Mike', 'Ana', 'Bo', 'Cy', 'Di'].slice(0, n).map((name, i) => ({ name, bot: i > 0, entries })), 40, false); G.players.forEach((pl, p) => { const x = inst(bear, p); delete x.sick; pl.z.battlefield.push(x); }); SPLIT.hover = null; showTab('play'); render(); };
    const W = el => el.getBoundingClientRect().width, opp = i => $(`#boards .opp[data-opp="${i}"]`), vis = el => !!el && el.getBoundingClientRect().width > 0 && getComputedStyle(el).display !== 'none';
    const over = el => el.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));

    ok('the split table is the table style a new player gets', $('#tvKind').value === 'split' && [...$('#tvKind').options].map(o => o.value).join() === 'split,bf,pic');
    game(4); await wait(200);
    const top = $('#boards .splitTop'), bot = $('#boards .splitBot'), bw = W($('#boards'));
    ok('the table is divided into your opponents\' side on top and your side below', $('#boards').classList.contains('split') && !!top && !!bot && top.getBoundingClientRect().bottom <= bot.getBoundingClientRect().top + 1);
    ok('the bottom is all your own board, the full width', bot.querySelectorAll('.pboard').length === 1 && bot.querySelector('.pboard').dataset.p === '0' && W(bot.querySelector('.pboard')) > bw - 20, `${W(bot.querySelector('.pboard'))} ${bw}`);
    ok('with nobody pointed at and on your own turn, three opponents get a third of the top each', [1, 2, 3].every(i => vis(opp(i).querySelector('.pboard')) && Math.abs(W(opp(i)) - W(opp(1))) < 2) && W(opp(1)) > bw / 3 - 12, [1, 2, 3].map(i => Math.round(W(opp(i)))).join());
    over(opp(2).querySelector('.pboard')); await wait(50);
    ok('pointing at an opponent makes their board take most of the top', opp(2).classList.contains('big') && W(opp(2)) > bw * 0.7 && vis(opp(2).querySelector('.pboard')), Math.round(W(opp(2))) + ' of ' + Math.round(bw));
    ok('…and the others shrink to their names at the sides', [1, 3].every(i => opp(i).classList.contains('mini') && W(opp(i)) < 60 && !vis(opp(i).querySelector('.pboard')) && vis(opp(i).querySelector('.oppTab')) && new RegExp(G.players[i].name).test(opp(i).querySelector('.oppTab').textContent)) && opp(1).getBoundingClientRect().left < opp(2).getBoundingClientRect().left && opp(3).getBoundingClientRect().left > opp(2).getBoundingClientRect().left);
    ok('…a name tab shows that player\'s life', /♥ 40/.test(opp(1).querySelector('.oppTab').textContent));
    over(opp(3).querySelector('.oppTab')); await wait(50);
    ok('pointing at one of those names switches the big board to that player', opp(3).classList.contains('big') && W(opp(3)) > bw * 0.7 && opp(2).classList.contains('mini'));
    render(); await wait(50);
    ok('it stays that way while the game redraws', opp(3).classList.contains('big') && opp(1).classList.contains('mini'));
    $('#boards').dispatchEvent(new MouseEvent('mouseleave')); await wait(50);
    ok('moving the mouse away goes back to equal shares', [1, 2, 3].every(i => !opp(i).classList.contains('big') && !opp(i).classList.contains('mini')));
    G.active = 2; G.phase = 'main1'; render(); await wait(50);
    ok('on an opponent\'s turn their board is the big one', opp(2).classList.contains('big') && opp(1).classList.contains('mini') && opp(3).classList.contains('mini') && /TURN/.test(opp(2).querySelector('.phead').textContent));
    over(opp(1).querySelector('.oppTab')); await wait(50);
    ok('…unless you point at another: the mouse wins', opp(1).classList.contains('big') && opp(2).classList.contains('mini') && /TURN/.test(opp(2).querySelector('.oppTab').textContent));
    $('#boards').dispatchEvent(new MouseEvent('mouseleave')); await wait(50);
    ok('…and it returns to the player on turn afterwards', opp(2).classList.contains('big'));
    ok('your own board never moves: still the whole bottom', $('#boards .splitBot .pboard').dataset.p === '0' && W($('#boards .splitBot .pboard')) > bw - 20);
    ok('cards on the big board can be used as usual (they carry their ids)', !!opp(2).querySelector('.pboard .ci[data-uid]') && !!$('#boards .splitBot .ci[data-uid]'));
    ok('the by-hand buttons are tucked away while changes by hand are off', !vis($('#boards .splitBot [data-act="shuffle"]')) && vis($('#boards .splitBot [data-act="life"]')));
    $('#byHand').checked = true; render(); await wait(50);
    ok('…and come back when "Allow changes by hand" is ticked', vis($('#boards .splitBot [data-act="shuffle"]')));
    $('#byHand').checked = false;

    game(2); await wait(100);
    ok('with one opponent the whole top is theirs', W(opp(1)) > W($('#boards')) - 20 && vis(opp(1).querySelector('.pboard')) && !opp(1).classList.contains('mini'));
    G.active = 1; render(); await wait(50);
    ok('…on their turn too', vis(opp(1).querySelector('.pboard')) && W(opp(1)) > W($('#boards')) - 20);
    game(5); await wait(100);
    ok('the shape is the same with four opponents: a quarter each, you below', [1, 2, 3, 4].every(i => Math.abs(W(opp(i)) - W(opp(1))) < 2) && $('#boards .splitBot .pboard').dataset.p === '0' && !$('#bfRoot, #boards .stage'), [1, 2, 3, 4].map(i => Math.round(W(opp(i)))).join());
    G.viewHand = 2; render(); await wait(50);
    ok('whoever is looking has their own board at the bottom', $('#boards .splitBot .pboard').dataset.p === '2' && !opp(2) && !!opp(0));
    $('#tvKind').value = 'bf'; $('#tvKind').dispatchEvent(new Event('change')); await wait(100);
    ok('the other table styles are still there to choose', !!$('#boards > #bfRoot') && !$('#boards').classList.contains('split'));
    $('#tvKind').value = 'split'; $('#tvKind').dispatchEvent(new Event('change')); await wait(100);
    ok('…and switching back works', $('#boards').classList.contains('split') && !!$('#boards .splitBot'));
  } catch (e) { out.push('EXCEPTION ' + e.message + '\n' + (e.stack || '')); }
  document.body.insertAdjacentHTML('beforeend', '<pre id="testout">' + esc(out.concat(window.__errs.map(e => 'ERROR ' + e)).join('\n')) + '\nEND</pre>');
}, 1500));
