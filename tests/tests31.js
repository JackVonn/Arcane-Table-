// @memory-storage
// Play: the hand is a fanned row that fits its bar, the opening hand shows the hover preview, cards slide aside.   bash run.sh tests31.js
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    document.head.insertAdjacentHTML('beforeend', '<style>.ci{transition:none!important}#tside{display:none!important}</style>');      // sizes are measured, so no half-finished slides
    const mk = (name, type, pt) => ({ id: 'tst-' + name.toLowerCase(), name, mana: '{1}', cmc: 1, type, text: '', pt: pt || '', loy: '', img: '', sm: '', back: '' });
    const forest = mk('Forest', 'Basic Land — Forest'), boss = mk('Boss', 'Legendary Creature — Cat', '3/3');
    Cards.add([forest, boss]);
    const entries = [{ card: forest, n: 60, cmdr: false }, { card: boss, n: 1, cmdr: true }];
    G = buildGame([{ name: 'Ana', bot: false, entries }, { name: 'Bot', bot: true, entries }], 40, false);
    showTab('play'); render(); await wait(200);
    const hand = () => $('#handbar .hand'), cards = () => [...hand().children].filter(el => el.classList.contains('ci'));
    const lefts = () => cards().map(c => c.getBoundingClientRect().left), step = () => { const l = lefts(); return l[2] - l[1]; };
    const fits = () => { const h = hand().getBoundingClientRect(), last = cards().pop().getBoundingClientRect(); return last.right <= h.right + 1 && hand().scrollWidth <= hand().clientWidth + 1; };
    const cw = () => cards()[0].getBoundingClientRect().width;
    ok('the hand is a fanned row with bigger cards than before', hand().classList.contains('fan') && cw() >= 115, cw());
    ok('the hand bar is taller, to make room', $('#handbar').getBoundingClientRect().height >= 185, $('#handbar').getBoundingClientRect().height);
    ok('the commander sits first in the row, then the 7 cards', cards().length === 8 && cards()[0].classList.contains('cmdr'));
    ok('everything fits in the bar: no scrolling sideways', fits(), `${hand().scrollWidth} ${hand().clientWidth}`);
    const s7 = step();
    draw(0, 3); render(); await wait(100);
    const room = hand().clientWidth - (cards().pop().getBoundingClientRect().right - hand().getBoundingClientRect().left);
    ok('with 10 cards they overlap, all fit, and room is kept for the card under the mouse to show in full', step() < cw() && fits() && room >= cw() - step() - 2, `${room} ${cw()} ${step()}`);
    draw(0, 11); render(); await wait(100);
    ok('with 21 cards they overlap more', cards().length === 22 && step() < s7 && step() < cw(), `${s7} → ${step()} of ${cw()} · ${hand().scrollWidth}/${hand().clientWidth}`);
    ok('…each card still shows a strip wide enough to grab', step() >= 14, step());
    const css = [...document.styleSheets].flatMap(s => { try { return [...s.cssRules]; } catch (e) { return []; } }).map(r => r.cssText || '');
    ok('the card after the one under the mouse slides aside to show it in full', css.some(t => /\.fan\s*>\s*\.ci:hover\s*\+\s*\.ci/.test(t) && /margin-left:\s*6px/.test(t)));
    ok('…the same for the pile in the command zone on the table', css.some(t => /\.bfcmd \.ci:hover\s*\+\s*\.ci/.test(t)));
    G.players[0].z.hand.length = 3; render(); await wait(100);
    ok('with a few cards they don\'t overlap at all', step() >= cw(), `${step()} ${cw()}`);
    ok('double-clicking a land in the hand still plays it', (() => { const el = cards().find(c => !c.classList.contains('cmdr')); el.dispatchEvent(new MouseEvent('dblclick', { bubbles: true })); return true; })() && (await wait(200), G.players[0].z.battlefield.length === 1));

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
