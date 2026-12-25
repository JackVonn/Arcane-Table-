// The stack, the turn and the action button have a column of their own at the right of the table: nothing in it lies
// over a card, and the button keeps its place whether or not there is a stack.
// Run with:  bash run.sh tests304.js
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

    // ---------- four players, full boards ----------
    start(4);
    for (let p = 0; p < 4; p++) { for (let i = 0; i < 7; i++) put(forest, p); for (let i = 0; i < 6; i++) put(mk('Test Beast ' + i, 'Creature — Beast', '{2}{G}', '', '3/3'), p); }
    for (let i = 0; i < 7; i++) give(forest, 0);
    render(); await wait(450);
    const colLeft = () => R('#boards').right;
    ok('the table ends where the column begins: the boards do not reach under the button', R('#boards').right <= R('#goBox').left && R('#tmain').right - R('#boards').right >= 150, `${R('#boards').right} ${R('#goBox').left} ${R('#tmain').right}`);
    ok('no card on the table lies under the action button, the turn line or the game-menu button', !all('#boards .ci').some(c => vis(c) && [...$('#goBox').children].some(b => vis(b) && hit(R(c), R(b)))));
    ok('the rightmost opponent\'s piles are clear of it too', all('.opp .pile').length >= 6 && !all('.opp .pile').some(c => vis(c) && hit(R(c), R('#goBox'))));
    ok('the hand ends where the column begins', R('#handbar').right <= R('#goBox').left + 0.5 && !all('#handbar .ci').some(c => hit(R(c), R('#nextBtn'))), `${R('#handbar').right} ${R('#goBox').left}`);
    ok('my life total is still in the middle of my board, over the middle of the hand', Math.abs((R('#myLife').left + R('#myLife').right) / 2 - (R('#handbar').left + R('#handbar').right) / 2) < 3, `${(R('#myLife').left + R('#myLife').right) / 2} ${(R('#handbar').left + R('#handbar').right) / 2}`);
    const btnTop = R('#nextBtn').top, btnLeft = R('#nextBtn').left;

    // ---------- the stack is in the column, above the button ----------
    const stackOk = n => { const s = R('#stackBox'); return s.left >= colLeft() - 0.5 && s.right <= R('#tmain').right + 0.5 && s.bottom <= R('#goCap').top + 0.5 && all('#stackBox .stkc').length === n && all('#stackBox .stkc').every(c => R(c).left >= colLeft() - 0.5 && R(c).right <= R('#tmain').right + 0.5); };
    onStack(spark, 0); onStackPush(0); render(); await wait(60);
    ok('one spell on the stack: it is drawn in the column, above the turn line', $('#stackBox').classList.contains('on') && stackOk(1), JSON.stringify(R('#stackBox')));
    ok('the button has not moved', Math.abs(R('#nextBtn').top - btnTop) < 0.5 && Math.abs(R('#nextBtn').left - btnLeft) < 0.5 && $('#nextBtn').dataset.act === 'pass', `${R('#nextBtn').top} ${btnTop}`);
    ok('no card on the table lies under the stack', !all('#boards .ci').some(c => vis(c) && hit(R(c), R('#stackBox'))));
    onStack(sip, 1); onStack(spark, 2); onStackPush(2); render(); await wait(60);
    ok('three on the stack: still inside the column', stackOk(3), JSON.stringify(R('#stackBox')));
    const tops = all('#stackBox .stkc'), tr = R(tops[2]);
    ok('the newest is in front, whole; each older one shows a strip beside it', tops[2].classList.contains('top') && R(tops[0]).left < R(tops[1]).left && R(tops[1]).left < tr.left && R(tops[1]).left - R(tops[0]).left >= 6 && tr.width > R(tops[0]).width, `${R(tops[0]).left} ${R(tops[1]).left} ${tr.left}`);
    for (let i = 0; i < 9; i++) onStack(i % 2 ? sip : spark, i % 4);
    onStackPush(0); render(); await wait(60);
    ok('twelve on the stack: still inside the column, the newest whole', stackOk(12) && R(all('#stackBox .stkc')[11]).right <= R('#tmain').right, JSON.stringify(R('#stackBox')));
    ok('…and what the stack says (whose priority it is) is not cut off', R('#stackBox .stkinfo').bottom <= R('#stackBox').bottom + 0.5 && /Priority: /.test($('#stackBox .stkinfo').textContent), `${R('#stackBox .stkinfo').bottom} ${R('#stackBox').bottom}`);
    ok('the button has still not moved', Math.abs(R('#nextBtn').top - btnTop) < 0.5, `${R('#nextBtn').top} ${btnTop}`);
    P(0).z.stack.length = P(1).z.stack.length = P(2).z.stack.length = P(3).z.stack.length = 0; G.stk = []; G.passed = []; render(); await wait(60);
    ok('the stack empties: the box goes away and the button is where it was', !$('#stackBox').classList.contains('on') && Math.abs(R('#nextBtn').top - btnTop) < 0.5);

    // ---------- two players ----------
    start(2); for (let i = 0; i < 20; i++) { put(forest, 1); put(bear, 1); put(bear, 0); }
    render(); await wait(450);
    ok('two players: nothing of either board under the button', !all('#boards .ci').some(c => vis(c) && hit(R(c), R('#goBox'))) && R('.opp').right <= R('#goBox').left);

    // ---------- a game for one ----------
    start(1); for (let i = 0; i < 5; i++) put(forest, 0);
    give(bear, 0, 'graveyard'); render(); await wait(200);
    ok('a game for one: the button is not over the piles', all('.pile').length >= 3 && !all('.pile').some(c => vis(c) && hit(R(c), R('#goBox'))) && R('.pboard').right <= R('#goBox').left, `${R('.pboard').right} ${R('#goBox').left}`);
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
