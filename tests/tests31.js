// @memory-storage
// Play: the hand is a fanned row that fits its bar, the opening hand shows the hover preview, cards slide aside.   bash run.sh tests31.js
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    document.head.insertAdjacentHTML('beforeend', '<style>.ci{transition:none!important}</style>');      // sizes are measured, so no half-finished slides
    const mk = (name, type, pt) => ({ id: 'tst-' + name.toLowerCase(), name, mana: '{1}', cmc: 1, type, text: '', pt: pt || '', loy: '', img: '', sm: '', back: '' });
    const forest = mk('Forest', 'Basic Land — Forest'), boss = mk('Boss', 'Legendary Creature — Cat', '3/3');
    Cards.add([forest, boss]);
    const entries = [{ card: forest, n: 60, cmdr: false }, { card: boss, n: 1, cmdr: true }];
    G = buildGame([{ name: 'Ana', bot: false, entries }, { name: 'Bot', bot: true, entries }], 40, false);
    showTab('play'); render(); await wait(200);
    const hand = () => $('#handbar .hand'), cards = () => [...hand().children].filter(el => el.classList.contains('ci'));
    const lefts = () => cards().map(c => c.offsetLeft), step = () => { const l = lefts(); return l[2] - l[1]; };      // positions before the tilt of the curve
    const fits = () => { const cs = cards(), a = cs[0], z = cs[cs.length - 1]; return a.offsetLeft >= hand().offsetLeft - 1 && z.offsetLeft + z.offsetWidth <= hand().offsetLeft + hand().offsetWidth + 1; };
    const cw = () => cards()[0].offsetWidth;
    ok('the hand is a fanned row with bigger cards than before (in a narrow window they give a little, never below 84)', hand().classList.contains('fan') && ($('#handbar').getBoundingClientRect().width >= 770 ? cw() >= 115 : cw() >= 84 && cw() > 76), `${cw()} in a bar of ${Math.round($('#handbar').getBoundingClientRect().width)}`);
    ok('the hand bar is taller, to make room', $('#handbar').getBoundingClientRect().height >= 185, $('#handbar').getBoundingClientRect().height);
    ok('the 7 cards come first and the commander waits at the right end of the hand', cards().length === 8 && cards()[7].classList.contains('cmdr') && !cards()[0].classList.contains('cmdr') && cards()[7].getBoundingClientRect().left > cards()[6].getBoundingClientRect().left);
    ok('…and there is no command zone pile on the table any more', [...document.querySelectorAll('#boards .pile[data-zone="command"]')].every(p => getComputedStyle(p).display === 'none') && getComputedStyle(document.querySelector('#boards .pile[data-zone="library"]')).display !== 'none');
    ok('the commander of an opponent shows face up at the left end of their hand of card backs (mine is at my right: turned around)', (() => { const o = [...document.querySelectorAll('#boards .opp .oppHand .ci')]; return o.length === 8 && o[0].classList.contains('cmdr') && o[0].dataset.prev === boss.id && !o[0].querySelector('.cback') && o.slice(1).every(c => c.querySelector('.cback')) && o[0].getBoundingClientRect().left < o[1].getBoundingClientRect().left; })());
    ok('everything fits in the bar: no scrolling sideways', fits(), `${hand().scrollWidth} ${hand().clientWidth}`);
    const s7 = step();
    draw(0, 3); render(); await wait(100);
    const room = hand().offsetWidth - (cards().pop().offsetLeft + cw() - cards()[0].offsetLeft);
    ok('with 10 cards they overlap, all fit, and room is kept for the card under the mouse to show in full', step() < cw() && fits() && room >= cw() - step() - 2, `${room} ${cw()} ${step()}`);
    draw(0, 11); render(); await wait(100);
    ok('with 21 cards they overlap more', cards().length === 22 && step() < s7 && step() < cw(), `${s7} → ${step()} of ${cw()} · ${hand().scrollWidth}/${hand().clientWidth}`);
    ok('…each card still shows a strip wide enough to grab', step() >= 14, step());
    const css = [...document.styleSheets].flatMap(s => { try { return [...s.cssRules]; } catch (e) { return []; } }).map(r => r.cssText || '');
    ok('the card after the one under the mouse slides aside to show it in full', css.some(t => /\.fan\s*>\s*\.ci:hover\s*\+\s*\.ci/.test(t) && /margin-left:\s*6px/.test(t)));
    G.players[0].z.hand.length = 3; render(); await wait(100);
    ok('with a few cards they don\'t overlap at all', step() >= cw(), `${step()} ${cw()}`);
    ok('double-clicking a land in the hand still plays it', (() => { const el = cards().find(c => !c.classList.contains('cmdr')); el.dispatchEvent(new MouseEvent('dblclick', { bubbles: true })); return true; })() && (await wait(200), G.players[0].z.battlefield.length === 1));


    // --- only the cards, held in a curve ---
    G = buildGame([{ name: 'Ana', bot: false, entries }, { name: 'Bot', bot: true, entries }], 40, false); showTab('play'); render(); await wait(100);
    ok('the hand is just the cards: no name, no buttons beside it', !$('#handbar .hinfo') && !$('#handbar button') && [...$('#handbar').children].length === 1 && $('#handbar').children[0] === hand());
    ok('…whose hand it is and "Hide hand" are in the game menu instead', /Ana's hand \(7\)/.test($('#handTools').textContent) && !!$('#handTools [data-act="hide"]') && !!$('#handTools [data-act="viewhand"]'));
    const rot = c => parseFloat(c.style.getPropertyValue('--rot')), dy = c => parseFloat(c.style.getPropertyValue('--dy')), cs = cards(), mid = cs[Math.floor(cs.length / 2)];
    ok('the hand is held in a curve: the left cards lean left, the right cards lean right', hand().classList.contains('arc') && rot(cs[0]) < -5 && rot(cs[cs.length - 1]) > 5 && rot(cs[1]) > rot(cs[0]) && rot(cs[cs.length - 1]) > rot(cs[cs.length - 2]), cs.map(rot).join());
    ok('…and the ends sit lower than the middle', dy(cs[0]) > 10 && dy(cs[cs.length - 1]) > 10 && dy(mid) < 3 && Math.abs(dy(cs[0]) - dy(cs[cs.length - 1])) < 1, cs.map(dy).join());
    const tf = getComputedStyle(cs[0]).transform;
    ok('…the tilt is really applied to the cards', tf && tf !== 'none' && new DOMMatrix(tf).b < -0.05, tf);
    ok('the card under the mouse straightens up and lifts', [...document.styleSheets].flatMap(s => { try { return [...s.cssRules]; } catch (e) { return []; } }).some(r => /\.arc\s*>\s*\.ci:hover/.test(r.selectorText || '') && /rotate\(0deg\)/.test(r.cssText)));
    ok('the hand is in the middle of the boards (the table without the column at the right)', Math.abs((cs[0].getBoundingClientRect().left + cs[cs.length - 1].getBoundingClientRect().right) / 2 - ($('#boards').getBoundingClientRect().left + $('#boards').getBoundingClientRect().width / 2)) < 40, `${Math.round((cs[0].getBoundingClientRect().left + cs[cs.length - 1].getBoundingClientRect().right) / 2)} of ${Math.round($('#boards').getBoundingClientRect().left + $('#boards').getBoundingClientRect().width / 2)}`);
    G.revealed = false; render(); await wait(50);
    ok('a hidden hand shows only the "Show hand" button, and that is not tucked away', !!$('#handbar [data-act="reveal"]') && $('#handbar').classList.contains('shown'));
    $('#handbar [data-act="reveal"]').click(); await wait(100);
    ok('…pressing it shows the cards again', cards().length === 8 && !$('#handbar').classList.contains('shown'));

    // the opening hand
    G = buildGame([{ name: 'Ana', bot: false, entries }, { name: 'Bot', bot: true, entries }], 40, false);
    openMulligans(G); render(); await wait(600);
    const mh = $('#ovBox .mullhand'), mc = mh ? [...mh.querySelectorAll('.ci')] : [];
    ok('the opening hand is a fanned row too', !!mh && mh.classList.contains('fan') && mc.length === 7 && mc.every(c => c.dataset.prev));
    const box = $('#ovBox').getBoundingClientRect();
    ok('…it stays inside its window', mc.every(c => c.getBoundingClientRect().right <= box.right + 1 && c.getBoundingClientRect().left >= box.left - 1), `${Math.round(mc[6].getBoundingClientRect().right)} ${Math.round(box.right)}`);
    mc[2].dispatchEvent(new MouseEvent('mouseover', { bubbles: true, clientX: 10 })); await wait(100);
    const pz = +getComputedStyle($('#preview')).zIndex, oz = +getComputedStyle($('#overlay')).zIndex;
    ok('hovering a card in the opening hand shows the big preview, in front of the window', $('#preview').style.display === 'block' && /Forest/.test($('#preview').textContent) && pz > oz, `${pz} ${oz}`);
    const pr = $('#preview').getBoundingClientRect(), at = document.elementFromPoint(pr.left + 20, pr.top + 20);
    ok('…and the preview never blocks clicks on what is under it', getComputedStyle($('#preview')).pointerEvents === 'none' && !(at && at.closest('#preview')));
    $('#mlKeep').click(); await wait(300);
    showTab('browse'); await wait(100);
    ok('the page arrows on the Cards tab stay hidden when there is one page', getComputedStyle($('#pgPrev')).display === 'none' && getComputedStyle($('#pgNext')).display === 'none');
  } catch (e) { out.push('EXCEPTION ' + e.message + '\n' + (e.stack || '')); }
  document.body.insertAdjacentHTML('beforeend', '<pre id="testout">' + esc(out.concat(window.__errs.map(e => 'ERROR ' + e)).join('\n')) + '\nEND</pre>');
}, 1500));
