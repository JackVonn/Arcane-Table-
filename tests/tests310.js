// The red attack arrow starts at the attackers and ends at the life total of the player they attack: mine at the bottom
// of my board, an opponent's at the far edge, and the name tab of an opponent who is tucked away.
// Run with:  bash run.sh tests310.js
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

    const beast = i => mk('Test Beast ' + i, 'Creature — Beast', '{2}{G}', '', '3/3');
    const el = x => document.querySelector(`#boards .ci[data-uid="${x.uid}"]`);
    // the red arrows as drawn: where each starts and where its head is
    const arrows = () => { drawArrows(); return [...document.querySelectorAll('#arrowLayer path[stroke="#ff5a4d"]')].map(p => { const m = p.getAttribute('d').match(/^M([\d.-]+),([\d.-]+) Q[\d.-]+,[\d.-]+ ([\d.-]+),([\d.-]+)$/); return m ? { from: [+m[1], +m[2]], to: [+m[3], +m[4]] } : null; }).filter(Boolean); };
    const near = (pt, e, slack = 24) => { const r = R(e); return pt[0] >= r.left - slack && pt[0] <= r.right + slack && pt[1] >= r.top - slack && pt[1] <= r.bottom + slack; };
    const inRect = (pt, e) => near(pt, e, 2);
    const say = a => a.map(x => x.from.map(Math.round).join(',') + '>' + x.to.map(Math.round).join(',')).join(' ');

    // ---------- an opponent attacks me ----------
    await size(1600, 900);
    start(2); const th = []; for (let i = 0; i < 6; i++) th.push(put(beast(i), 1)); for (let i = 0; i < 12; i++) put(forest, 0); for (let i = 0; i < 8; i++) put(beast(20 + i), 0);
    for (let i = 0; i < 7; i++) give(forest, 0);
    G.active = 1; G.phase = 'attack'; G.viewHand = 0; render();
    await toggleAttack(th[1], 1, 0); await toggleAttack(th[2], 1, 0); render(); await wait(200);
    let a = arrows();
    ok('an opponent attacks me: one red arrow', a.length === 1, say(a));
    ok('it starts at the attackers', a.length === 1 && near(a[0].from, el(th[1]), 60) && a[0].from[1] < R('.splitBot').top, say(a));
    ok('…and its head is at my life total', a.length === 1 && near(a[0].to, $('#myLife .lv')), say(a) + ' life ' + JSON.stringify(R('#myLife .lv')));
    ok('…not on one of my cards', a.length === 1 && !all('.splitBot .bf .ci').some(c => inRect(a[0].to, c)), say(a));

    // ---------- the window changes size ----------
    document.documentElement.style.width = '1100px'; document.documentElement.style.height = '700px'; window.dispatchEvent(new Event('resize')); await wait(60);
    a = [...document.querySelectorAll('#arrowLayer path[stroke="#ff5a4d"]')].map(p => { const m = p.getAttribute('d').match(/ ([\d.-]+),([\d.-]+)$/); return [+m[1], +m[2]]; });
    ok('when the window changes size the arrow is drawn again at once, still ending at my life total', a.length === 1 && near(a[0], $('#myLife .lv')), JSON.stringify(a) + ' life ' + JSON.stringify(R('#myLife .lv')));
    await size(1600, 900);

    // ---------- I attack a lone opponent ----------
    start(2); const mine = []; for (let i = 0; i < 5; i++) mine.push(put(beast(i), 0)); for (let i = 0; i < 9; i++) put(forest, 1); for (let i = 0; i < 6; i++) put(beast(30 + i), 1);
    G.phase = 'attack'; render();
    await toggleAttack(mine[0], 0, 1); await toggleAttack(mine[4], 0, 1); render(); await wait(200);
    a = arrows();
    ok('I attack: the arrow starts at my attackers and its head is at the opponent\'s life total', a.length === 1 && a[0].from[1] > R('.splitBot').top && near(a[0].to, $('.oppLife .lv')), say(a) + ' life ' + JSON.stringify(R('.oppLife .lv')));
    ok('…not on one of their cards', a.length === 1 && !all('.opp .bf .ci').some(c => inRect(a[0].to, c)));

    // ---------- three opponents: one arrow for each player attacked ----------
    start(4); const m2 = []; for (let i = 0; i < 6; i++) m2.push(put(beast(i), 0)); for (let p = 1; p < 4; p++) for (let i = 0; i < 4; i++) put(beast(40 + p * 10 + i), p);
    G.phase = 'attack'; render();
    await toggleAttack(m2[0], 0, 1); await toggleAttack(m2[1], 0, 3); await toggleAttack(m2[2], 0, 3); render(); await wait(200);
    a = arrows();
    const life = p => document.querySelector(`.oppLife[data-p="${p}"] .lv`);
    ok('attacking two of three opponents: two arrows, one to each one\'s life total', a.length === 2 && a.some(x => near(x.to, life(1))) && a.some(x => near(x.to, life(3))) && !a.some(x => near(x.to, life(2))), say(a));

    // ---------- an opponent who is tucked away ----------
    $('.opp[data-opp="1"]').dispatchEvent(new MouseEvent('mouseover', { bubbles: true })); await wait(120);
    ok('pointing at one opponent tucks the other two away', $('.opp[data-opp="3"]').classList.contains('mini') && $('.opp[data-opp="1"]').classList.contains('big'));
    a = arrows();
    const tab3 = $('.opp[data-opp="3"] .oppTab');
    ok('the arrow to a tucked-away opponent ends at their name tab', a.length === 2 && a.some(x => inRect(x.to, tab3) || near(x.to, tab3, 16)) && a.some(x => near(x.to, life(1))), say(a) + ' tab ' + JSON.stringify(R(tab3)));
    ok('…which is on screen', R(tab3).width > 20 && R(tab3).height > 20 && +getComputedStyle(tab3).opacity === 1);
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
