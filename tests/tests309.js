// Choosing a target: everything that may be chosen is ringed in gold (cards, life totals, the name tab of an opponent who is
// tucked away), the rest of the table is dimmed, and the bar says in plain words what is being chosen.
// Run with:  bash run.sh tests309.js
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

    window.__listTargets = false;
    document.documentElement.style.width = '1600px'; document.documentElement.style.height = '900px';      // a window of ordinary size (the test window is only 754 by 440)                      // targets are chosen on the table here, the way a player does it
    { const st = document.createElement('style'); st.textContent = '#boards,#boards *:not(.ci){transition:none!important}';      /* (cards keep their own transitions: the page must not need them switched off to fit a board) */ document.head.appendChild(st); }
    const zap = mk('Test Zap', 'Instant', '{G}', 'Test Zap deals 2 damage to any target.');
    const doom = mk('Test Doom', 'Instant', '{G}', 'Destroy target creature.');
    const gift = mk('Test Gift', 'Instant', '{G}', 'Target player draws a card.');
    const ghost = mk('Test Ghost', 'Creature — Spirit', '{1}{U}', 'Hexproof', '1/1');
    Cards.add([zap, doom, gift, ghost]);
    const el = x => document.querySelector(`#boards .ci[data-uid="${x.uid}"]`);
    const ringed = e => { const c = getComputedStyle(e); return e.classList.contains('tgok') && c.outlineStyle === 'solid' && parseFloat(c.outlineWidth) >= 2 && /255, 210, 74/.test(c.outlineColor); };
    const dimmed = e => /brightness\(0\.5\)/.test(getComputedStyle(e).filter);
    const lifeEl = p => p === G.viewHand ? $('#myLife .lv') : document.querySelector(`.oppLife[data-p="${p}"] .lv`);
    const bar = () => $('#tgBar') ? $('#tgBar').textContent : '';
    const cast = async c => { const s = give(c, 0); render(); const pr = playCard(findInst(s.uid)); await wait(350); return { s, pr }; };
    const table = n => { start(n); const o = {}; o.land = put(forest, 0); o.mine = put(bear, 0); o.theirs = put(bear, 1); o.ghost = put(ghost, 1); o.their2 = n > 2 ? put(bear, 2) : null; o.oland = put(forest, 1); render(); return o; };

    // ---------- any target ----------
    let t = table(3), c = await cast(zap);
    ok('a spell with "any target" asks on the table', document.body.classList.contains('tgpick') && !!$('#tgBar'), bar());
    ok('the bar says "choose any target", not "target any target"', /Test Zap: choose any target \(a creature, planeswalker, battle or player\)/.test(bar()) && !/target any target/.test(bar()), bar());
    { const br = R('#tgBar'), tm = R('#tmain'), bo = R('#boards');
      ok('the bar stands in the column at the right, under the button and above the Chat corner', $('#tgBar').classList.contains('rail') && br.left >= bo.right - 1 && br.right <= tm.right + 1 && br.bottom <= tm.bottom - 50 && br.top >= R('#nextBtn').bottom - 1 && br.width > 120, JSON.stringify([br.left, br.top, br.right, br.bottom].map(Math.round)) + ' boards end ' + Math.round(bo.right) + ' table ' + Math.round(tm.right) + 'x' + Math.round(tm.bottom) + ' button ' + Math.round(R('#nextBtn').bottom));
      ok('…where it covers no card, no life total and no name', !all('#boards .ci, #boards .lv, #boards .oppLife, #boards .oppTab, #myLife, #handbar .ci').some(e => vis(e) && hit(R(e), br)));
      ok('…and all of its words and buttons are inside it', $('#tgBar').scrollWidth <= $('#tgBar').clientWidth + 1 && all('#tgBar button').every(b => R(b).right <= br.right + 1 && R(b).bottom <= br.bottom + 1)); }
    ok('…and that a card or a life total can be clicked', /Click a card or a life total that is ringed in gold/.test(bar()), bar());
    ok('every creature that can be chosen is ringed in gold without the mouse on it', [t.mine, t.theirs, t.their2].every(x => ringed(el(x))));
    ok('the ring is quiet: no glow until the mouse is on a card or it is chosen', getComputedStyle(el(t.theirs)).boxShadow === getComputedStyle(el(t.ghost)).boxShadow && getComputedStyle(el(t.mine)).outlineWidth === '2px', getComputedStyle(el(t.theirs)).boxShadow);
    ok('…and so is every player\'s life total, mine too', [0, 1, 2].every(p => ringed(lifeEl(p))), [0, 1, 2].map(p => lifeEl(p) && lifeEl(p).className).join());
    ok('what cannot be chosen is not ringed and is dimmed: lands, and an opponent\'s creature with hexproof', [t.land, t.oland, t.ghost].every(x => !ringed(el(x)) && dimmed(el(x))) && !dimmed(el(t.theirs)));
    lifeEl(1).dispatchEvent(new MouseEvent('click', { bubbles: true })); await wait(300);
    ok('a click on a ringed life total chooses that player', stackItems().length === 1 && (stackItems()[0].x.tg || [])[0] && stackItems()[0].x.tg[0].k === 'player' && stackItems()[0].x.tg[0].p === 1, JSON.stringify(stackItems().map(f => f.x.tg)));
    ok('the bar and the rings are gone', !$('#tgBar') && !document.body.classList.contains('tgpick') && !document.querySelector('.tgok'));

    // ---------- target creature ----------
    t = table(3); c = await cast(doom);
    ok('"Destroy target creature": the bar says "choose target creature"', /Test Doom: choose target creature/.test(bar()) && !/any target/.test(bar()), bar());
    ok('…and only speaks of cards', /Click a card that is ringed in gold/.test(bar()) && !/life total/.test(bar()), bar());
    ok('creatures are ringed, life totals are not', [t.mine, t.theirs, t.their2].every(x => ringed(el(x))) && [0, 1, 2].every(p => !ringed(lifeEl(p))) && !ringed(el(t.ghost)));
    lifeEl(1).dispatchEvent(new MouseEvent('click', { bubbles: true })); await wait(150);
    ok('a click on a life total chooses nothing', !!$('#tgBar') && !stackItems().length);
    el(t.theirs).dispatchEvent(new MouseEvent('click', { bubbles: true })); await wait(300);
    ok('a click on a ringed creature chooses it', stackItems().length === 1 && stackItems()[0].x.tg[0].uid === t.theirs.uid && !$('#tgBar'));

    // ---------- target player ----------
    t = table(3); c = await cast(gift);
    ok('"Target player draws a card": the bar says "choose target player" and speaks of life totals only', /Test Gift: choose target player/.test(bar()) && /Click the life total, ringed in gold, of the player you choose/.test(bar()) && !/Click a card/.test(bar()), bar());
    ok('the three life totals are ringed and no card is', [0, 1, 2].every(p => ringed(lifeEl(p))) && !all('#boards .ci').some(ringed));
    lifeEl(0).dispatchEvent(new MouseEvent('click', { bubbles: true })); await wait(300);
    ok('I can choose myself by my own life total', stackItems().length === 1 && stackItems()[0].x.tg[0].k === 'player' && stackItems()[0].x.tg[0].p === 0);

    // ---------- an opponent who is tucked away to a name tab ----------
    start(4); put(forest, 0); G.active = 1; G.viewHand = 0; render(); await wait(100);
    ok('on one opponent\'s turn the other two are name tabs', $('.opp[data-opp="1"]').classList.contains('big') && $('.opp[data-opp="2"]').classList.contains('mini') && $('.opp[data-opp="3"]').classList.contains('mini'));
    c = await cast(gift);
    const tab = p => document.querySelector(`.opp[data-opp="${p}"] .oppTab`);
    ok('choosing a player: the name tabs of the two tucked-away opponents are ringed too', ringed(tab(2)) && ringed(tab(3)) && ringed(lifeEl(1)) && ringed(lifeEl(0)), [tab(2), tab(3)].map(e => e.className).join(' | '));
    tab(3).dispatchEvent(new MouseEvent('click', { bubbles: true })); await wait(300);
    ok('a click on a ringed name tab chooses that opponent', stackItems().length === 1 && stackItems()[0].x.tg[0].k === 'player' && stackItems()[0].x.tg[0].p === 3, JSON.stringify(stackItems().map(f => f.x.tg)));
    ok('the rings are gone from the tabs', !ringed(tab(2)) && !document.querySelector('.tgok'));
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
