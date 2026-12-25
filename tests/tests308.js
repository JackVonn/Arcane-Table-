// Crowded boards fit: with thirty permanents a side, three opponents and a small window, every card is on the table,
// whole, clear of the life totals, the piles and the hand, and nothing has to be scrolled. Pointing at an opponent makes
// their cards bigger.
// Run with:  bash run.sh tests308.js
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

    // thirty permanents for a player: ten lands (four of them the same), fourteen creatures (some tapped), six other things
    const crowd = p => { for (let i = 0; i < 4; i++) put(forest, p, { tapped: i < 2 }); for (let i = 0; i < 6; i++) put(mk('Test Land ' + i, 'Land', '', '{T}: Add {C}.'), p, { tapped: i % 3 === 0 });
      for (let i = 0; i < 14; i++) put(mk('Test Critter ' + i, 'Creature — Beast', '{2}{G}', '', (1 + i % 4) + '/' + (1 + i % 3)), p, { tapped: i % 5 === 0 });
      for (let i = 0; i < 3; i++) put(mk('Test Relic ' + i, 'Artifact', '{2}', 'Whenever a creature dies, you gain 1 life.'), p); for (let i = 0; i < 3; i++) put(mk('Test Charm ' + i, 'Enchantment', '{1}{W}', 'Creatures you control get +0/+1.'), p); };
    const os = [1, 2, 3].map(i => `.opp[data-opp="${i}"]`);
    const wOf = root => Math.min(...all(root + ' .bf .ci:not(.tapped)').map(c => R(c).width));
    const allThere = (root, p) => all(root + ' .bf .ci').length === P(p).z.battlefield.length && all(root + ' .bf .ci').every(vis);
    const inside = root => { const b = R(root + ' .bf'); return all(root + ' .bf .ci').every(c => { const r = R(c); return r.left >= b.left - 0.5 && r.right <= b.right + 0.5 && r.top >= b.top - 0.5 && r.bottom <= b.bottom + 0.5; }); };

    // ---------- four players, thirty permanents each, a small window ----------
    start(4, [1, 2, 3]); for (let p = 0; p < 4; p++) crowd(p); for (let i = 0; i < 7; i++) give(forest, 0);
    await size(1024, 720);
    ok('every player has thirty permanents', G.players.every(pl => pl.z.battlefield.length === 30));
    ok('small window, three opponents: every one of their cards is on the table', os.every((o, k) => allThere(o, k + 1)), os.map(o => all(o + ' .bf .ci').length).join());
    ok('…whole: none cut off at an edge of their part of the table', os.every(inside));
    ok('…clear of their hand, life total and piles', os.every(oppClear), os.map(oppClear).join());
    ok('…and no opponent\'s board has to be scrolled', os.every(noScroll), os.map(fitOf).join());
    ok('in so narrow a part of the table their life total stands clear of their piles', os.every(o => R(o + ' .oppLife').left >= R(o).left && !all(o + ' .pile').some(p => vis(p) && hit(R(o + ' .oppLife'), R(p)))), os.map(o => Math.round(R(o + ' .oppLife').right - R(o).left) + '/' + Math.round(Math.min(...all(o + ' .pile').filter(vis).map(p => R(p).left)) - R(o).left)).join());
    ok('my own thirty are all there, whole, clear of my life total, piles and hand, with nothing to scroll', allThere('.splitBot', 0) && inside('.splitBot') && mineClear() && noScroll('.splitBot'), fitOf('.splitBot'));
    const small = os.map(wOf), mineSmall = wOf('.splitBot');
    ok('the cards are small but there: an opponent\'s at least 36 wide, mine at least 40', small.every(w => w >= 36) && mineSmall >= 40, small.map(w => w.toFixed(1)).join() + ' / ' + mineSmall.toFixed(1));
    const lapped = root => document.querySelector(root + ' .pboard').classList.contains('lap');
    const apart = root => { const cs = all(root + ' .bfrow:not(.land) > .ci:not(.tapped)').map(c => R(c)); return !cs.some((a, i) => cs.some((b, j) => j > i && hit(a, b))); };
    const strips = root => { const cs = all(root + ' .bfrow > *').map(c => R(c)).sort((a, b) => a.top - b.top || a.left - b.left); return cs.every((a, i) => i === 0 || Math.abs(cs[i - 1].top - a.top) > 4 || a.left - cs[i - 1].left >= 8); };
    ok('where a board is too full for that, its cards lie over each other in their rows, each showing a strip at least 8 wide; elsewhere no two cards touch', os.concat(['.splitBot']).every(root => lapped(root) ? strips(root) : apart(root)), os.concat(['.splitBot']).map(root => lapped(root) ? 'lap' : 'apart').join());

    // ---------- pointing at an opponent ----------
    $(os[1]).dispatchEvent(new MouseEvent('mouseover', { bubbles: true })); await wait(700);
    ok('pointing at an opponent gives them most of the far side', $(os[1]).classList.contains('big') && $(os[0]).classList.contains('mini') && R(os[1]).width > 3 * R(os[0]).width, `${R(os[1]).width} ${R(os[0]).width}`);
    const bigW = wOf(os[1]);
    const lapOf = root => +(document.querySelector(root + ' .pboard').style.getPropertyValue('--lap') || 0);
    ok('…and their cards are drawn bigger for it, lying over each other less', bigW > small[1] * 1.15 && lapOf(os[1]) < 0.62, `${small[1].toFixed(1)} -> ${bigW.toFixed(1)} lap ${lapOf(os[1])}`);
    ok('…still all there, whole, clear of hand, life total and piles, nothing to scroll', allThere(os[1], 2) && inside(os[1]) && oppClear(os[1]) && noScroll(os[1]));
    $('#boards').dispatchEvent(new MouseEvent('mouseleave', { bubbles: false })); await wait(700);
    ok('the mouse leaves: the three share the far side again and all fit as before', !$(os[1]).classList.contains('big') && os.every(o => oppClear(o) && noScroll(o) && inside(o)) && Math.abs(wOf(os[1]) - small[1]) < 1, `${wOf(os[1])} ${small[1]}`);

    // ---------- the opponent whose turn it is has the big share by itself ----------
    G.active = 2; render(); await wait(700);
    ok('on an opponent\'s turn their board is the big one, fitted for its size', $(os[1]).classList.contains('big') && wOf(os[1]) > small[1] * 1.15 && oppClear(os[1]) && noScroll(os[1]) && inside(os[1]), wOf(os[1]).toFixed(1));
    G.active = 0; render(); await wait(700);

    // ---------- a big window ----------
    await size(1600, 900);
    ok('big window: the life totals are back in the middle of each opponent\'s far edge, clear of the piles', os.every(o => Math.abs(cx($(o + ' .oppLife')) - cx($(o))) < 3 && !all(o + ' .pile').some(p => vis(p) && hit(R(o + ' .oppLife'), R(p)))));
    ok('big window: everything fits and the cards are bigger than in the small one', os.every(o => oppClear(o) && noScroll(o) && inside(o)) && mineClear() && noScroll('.splitBot') && os.every((o, k) => wOf(o) > small[k]) && wOf('.splitBot') > mineSmall, os.map(o => wOf(o).toFixed(1)).join() + ' / ' + wOf('.splitBot').toFixed(1));

    // ---------- two players, thirty permanents each, a small window ----------
    start(2, [1]); crowd(0); crowd(1); for (let i = 0; i < 7; i++) give(forest, 0);
    await size(1024, 720);
    ok('two players, small window: all sixty cards are there, whole, clear of everything, nothing to scroll', allThere('.opp', 1) && allThere('.splitBot', 0) && inside('.opp') && inside('.splitBot') && oppClear('.opp') && mineClear() && noScroll('.opp') && noScroll('.splitBot'));
    ok('…at a size that can be read: at least 36 wide on both sides', wOf('.opp') >= 36 && wOf('.splitBot') >= 36, `${wOf('.opp').toFixed(1)} ${wOf('.splitBot').toFixed(1)}`);

    // ---------- far too many ----------
    start(2, [1]); for (let i = 0; i < 150; i++) put(mk('Test Horde ' + i, 'Creature — Rat', '{B}', '', '1/1'), 1); put(bear, 0);
    await size(1600, 900);
    ok('a hundred and fifty creatures on one side of a big window still fit, lying over each other', allThere('.opp', 1) && inside('.opp') && oppClear('.opp') && noScroll('.opp') && lapped('.opp') && wOf('.opp') >= 28, `${fitOf('.opp')} ${wOf('.opp')}`);
    for (let i = 0; i < 650; i++) put(mk('Test Swarm ' + i, 'Creature — Insect', '{G}', '', '1/1'), 1);
    render(); await wait(300);
    ok('eight hundred do not: the cards stop getting smaller at a point and that board scrolls instead', fitOf('.opp') === FIT_MIN && !noScroll('.opp') && wOf('.opp') > 20 && getComputedStyle($('.opp .bf')).overflowY === 'auto', `${fitOf('.opp')} ${wOf('.opp')} ${getComputedStyle($('.opp .bf')).overflowY}`);
    ok('a board that fits has no scroll bar to come and go', getComputedStyle($('.splitBot .bf')).overflowY === 'hidden');
    ok('…while my own single creature is at full size', fitOf('.splitBot') === 1);
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
