// Both sides of the table are centred on its middle, so the creatures of two players face each other; a lone opponent's
// cards are as big as mine; and no row of cards runs under a life total, a pile or the hand.
// Run with:  bash run.sh tests306.js
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const mk = (name, type, mana, text, pt, loy) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: 0, type, text: text || '', pt: pt || '', loy: loy || '', img: '', sm: '', back: '' });
    const forest = mk('Forest', 'Basic Land — Forest', '', '({T}: Add {G}.)');
    const bear = mk('Test Bear', 'Creature — Bear', '{1}{G}', '', '2/2');
    const sip = mk('Test Sip', 'Instant', '{G}', 'You gain 2 life.');
    const spark = mk('Test Spark', 'Instant', '{G}', 'Test Spark deals 3 damage to any target.');
    Cards.add([forest, bear, sip, spark]);
    showTab('play'); await wait(200);
    const P = i => G.players[i];
    const start = (n = 2, bots = []) => {
      ACT = null;
      G = buildGame(['P0', 'P1', 'P2', 'P3'].slice(0, n).map((name, i) => ({ name, bot: bots.includes(i), entries: [{ card: forest, n: 60, cmdr: false }] })), 20, false);
      G.mull = {}; mullBusy = false; gateFor = 0; G.revealed = true; G.rules = true; G.active = 0; G.phase = 'main1'; G.draws = null; G.online = false; NET = null; G.viewHand = 0;
      G.players.forEach(pl => { pl.z.hand.length = 0; });
      $('#autoStep').checked = false; $('#autoPass').checked = false; $('#byHand').checked = false;
      render();
    };
    const put = (c, p = 0, o = {}) => { const y = inst(c, p); y.sick = false; Object.assign(y, o); P(p).z.battlefield.push(y); return y; };
    const give = (c, p = 0, zone = 'hand') => { const y = inst(c, p); P(p).z[zone].push(y); return y; };
    const onStack = (c, p) => { const s = inst(c, p); P(p).z.stack.push(s); (G.stk = G.stk || []).push(s.uid); return s; };
    const R = e => (typeof e === 'string' ? $(e) : e).getBoundingClientRect();
    const hit = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
    const vis = e => { const r = R(e); return r.width > 0 && r.height > 0; };
    const all = q => [...document.querySelectorAll(q)];

    { const st = document.createElement('style'); st.textContent = '#boards,#boards *:not(.ci){transition:none!important}';      /* (cards keep their own transitions: the page must not need them switched off to fit a board) */ document.head.appendChild(st); }      // the table is measured where it comes to rest
    const size = async (w, h) => { document.documentElement.style.width = w + 'px'; document.documentElement.style.height = h + 'px'; render(); await wait(450); };
    const mid = els => (Math.min(...els.map(e => R(e).left)) + Math.max(...els.map(e => R(e).right))) / 2, cx = e => (R(e).left + R(e).right) / 2;
    const cardsOf = (root, land) => all(root + ' .bfrow' + (land ? '.land' : ':not(.land)') + ' .ci');
    const fitOf = root => +(document.querySelector(root + ' .pboard').style.getPropertyValue('--fit') || 1);
    const noScroll = root => { const b = document.querySelector(root + ' .bf'); return b.scrollHeight <= b.clientHeight + 1 && b.scrollWidth <= b.clientWidth + 1; };
    // my cards keep clear of my life total, my piles and the tops of my hand; an opponent's of their hand, life total and piles
    const mineClear = () => { const cs = all('.splitBot .bf .ci'), peek = R('.splitBot').bottom - 64; return cs.length > 0 && !cs.some(c => hit(R(c), R('#myLife')) || all('.splitBot .pile').some(p => vis(p) && hit(R(c), R(p))) || R(c).bottom > peek + 1 || R(c).top < R('.splitBot').top - 1); };
    const oppClear = o => { const cs = all(o + ' .bf .ci'), band = R(o).top + (all('.opp').length === 1 ? 56 : 84); return cs.length > 0 && !cs.some(c => R(c).top < band - 1 || hit(R(c), R(o + ' .oppLife')) || all(o + ' .pile').some(p => vis(p) && hit(R(c), R(p))) || R(c).bottom > R(o).bottom + 1 || R(c).left < R(o).left - 1 || R(c).right > R(o).right + 1); };

    const fill = (n, lands = 5, crs = 3) => { for (let p = 0; p < n; p++) { for (let i = 0; i < lands; i++) put(forest, p, { tapped: i === 0 }); for (let i = 0; i < crs; i++) put(mk('Test Beast ' + i, 'Creature — Beast', '{2}{G}', '', '3/3'), p); put(mk('Test Ring', 'Artifact', '{1}', '{T}: Add {C}{C}.'), p); } for (let i = 0; i < 7; i++) give(forest, 0); };

    // ---------- two players, a big window ----------
    start(2, [1]); fill(2); await size(1600, 900);
    const mineW = () => R(cardsOf('.splitBot')[0]).width, oppW = o => R(cardsOf(o)[0]).width;
    ok('my creatures are in the middle of my board, not in its corner', Math.abs(mid(cardsOf('.splitBot')) - cx($('.splitBot'))) < 3, `${mid(cardsOf('.splitBot'))} ${cx($('.splitBot'))}`);
    ok('…and so are my lands', Math.abs(mid(cardsOf('.splitBot', true)) - cx($('.splitBot'))) < 3, `${mid(cardsOf('.splitBot', true))} ${cx($('.splitBot'))}`);
    ok('the opponent\'s creatures face them across the middle', Math.abs(mid(cardsOf('.opp')) - cx($('.opp'))) < 3 && Math.abs(mid(cardsOf('.opp')) - mid(cardsOf('.splitBot'))) < 3, `${mid(cardsOf('.opp'))} ${mid(cardsOf('.splitBot'))}`);
    ok('…with their lands behind them, centred too', Math.abs(mid(cardsOf('.opp', true)) - cx($('.opp'))) < 3 && R(cardsOf('.opp', true)[0]).top < R(cardsOf('.opp')[0]).top && R(cardsOf('.splitBot', true)[0]).top > R(cardsOf('.splitBot')[0]).top);
    ok('my life total is under the middle of my board', Math.abs(cx($('#myLife .lv')) - mid(cardsOf('.splitBot'))) < 3, `${cx($('#myLife .lv'))} ${mid(cardsOf('.splitBot'))}`);
    ok('a lone opponent\'s life total stands beside their hand, at the far edge, not on top of it', R('.oppLife').right <= Math.min(...all('.oppHand .ci').map(c => R(c).left)) && R('.oppLife').bottom <= R('.opp').top + 60 && R('.oppLife').left >= R('.opp').left, `${R('.oppLife').right} ${Math.min(...all('.oppHand .ci').map(c => R(c).left))} ${R('.oppLife').bottom - R('.opp').top}`);
    ok('a lone opponent\'s cards are as big as mine', Math.abs(oppW('.opp') - mineW()) < 0.6 && mineW() > 90, `${oppW('.opp')} ${mineW()}`);
    ok('everything fits at full size: nothing is shrunk and no board scrolls', fitOf('.splitBot') === 1 && fitOf('.opp') === 1 && noScroll('.splitBot') && noScroll('.opp'), `${fitOf('.splitBot')} ${fitOf('.opp')}`);
    ok('my cards are clear of my life total, my piles and the tops of my hand', mineClear());
    ok('the opponent\'s cards are clear of their hand, life total and piles', oppClear('.opp'));
    ok('the opponent\'s piles are named in full', all('.opp .pile .pl').length >= 3 && all('.opp .pile .pl').every(l => !vis(l) || l.scrollWidth <= l.clientWidth + 1), all('.opp .pile .pl').map(l => l.textContent + ' ' + l.scrollWidth + '/' + l.clientWidth).join(' | '));

    // ---------- the same game in a small window ----------
    await size(1024, 720);
    ok('in a small window the cards are smaller instead of running under anything', fitOf('.splitBot') < 1 && fitOf('.opp') < 1 && mineW() < 90, `${fitOf('.splitBot')} ${fitOf('.opp')} ${mineW()}`);
    ok('…mine still clear of my life total, piles and hand', mineClear());
    ok('…the opponent\'s still clear of their hand, life total and piles', oppClear('.opp'));
    ok('…nothing scrolls, and both sides are still centred', noScroll('.splitBot') && noScroll('.opp') && Math.abs(mid(cardsOf('.splitBot')) - cx($('.splitBot'))) < 3 && Math.abs(mid(cardsOf('.opp')) - cx($('.opp'))) < 3, `${noScroll('.splitBot')} ${noScroll('.opp')} ${mid(cardsOf('.splitBot')) - cx($('.splitBot'))} ${mid(cardsOf('.opp')) - cx($('.opp'))}`);
    ok('…and no card is so small it cannot be told apart', mineW() >= 40 && oppW('.opp') >= 40, `${mineW()} ${oppW('.opp')}`);

    // ---------- four players ----------
    start(4, [1, 2, 3]); fill(4, 4, 2); await size(1600, 900);
    const os = [1, 2, 3].map(i => `.opp[data-opp="${i}"]`);
    ok('three opponents: each one\'s rows are centred on their own part of the table', os.every(o => Math.abs(mid(cardsOf(o)) - cx($(o))) < 3 && Math.abs(mid(cardsOf(o, true)) - cx($(o))) < 3), os.map(o => Math.round(mid(cardsOf(o)) - cx($(o)))).join());
    ok('…under their own life total, which with several opponents is in the middle of their far edge', os.every(o => Math.abs(cx($(o + ' .oppLife')) - cx($(o))) < 3));
    ok('…and clear of their hand, life total and piles', os.every(oppClear), os.map(oppClear).join());
    ok('with room for them, their cards are as big as mine, or nearly (nine tenths)', os.every(o => oppW(o) <= mineW() + 0.6 && oppW(o) >= mineW() * 0.9), os.map(o => oppW(o)).join() + ' ' + mineW());
    ok('mine are clear of my life total, piles and hand', mineClear());

    // ---------- the card size slider ----------
    const cs = $('#csize'), old = cs.value;
    cs.value = 120; cs.dispatchEvent(new Event('input', { bubbles: true })); await wait(100);
    ok('with the card size turned all the way up the cards are fitted again: nothing runs under anything', mineClear() && os.every(oppClear) && noScroll('.splitBot') && os.every(noScroll), `${fitOf('.splitBot')} ${os.map(fitOf).join()}`);
    cs.value = 56; cs.dispatchEvent(new Event('input', { bubbles: true })); await wait(100);
    ok('turned all the way down they are small and at their full (small) size', fitOf('.splitBot') === 1 && Math.abs(mineW() - 70) < 0.6, `${fitOf('.splitBot')} ${mineW()}`);
    cs.value = old; cs.dispatchEvent(new Event('input', { bubbles: true }));
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
