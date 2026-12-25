// Room for combat: an attacker that steps forward and leans, and a blocker that steps out, are drawn whole. A creature at
// the end of a full row is not cut off at the edge of the table, nor one in the front row at the middle.
// Run with:  bash run.sh tests307.js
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

    const beast = i => mk('Test Beast ' + i, 'Creature — Beast', '{2}{G}', '', '3/3'), guard = mk('Test Guard', 'Creature — Soldier', '{2}{W}', 'Vigilance', '2/4');
    const el = x => document.querySelector(`#boards .ci[data-uid="${x.uid}"]`);
    // is this card drawn whole inside its board's clip box?
    const whole = (x, root) => { const r = R(el(x)), b = R(root + ' .bf'); return r.left >= b.left - 0.5 && r.right <= b.right + 0.5 && r.top >= b.top - 0.5 && r.bottom <= b.bottom + 0.5; };
    const why = (x, root) => { const r = R(el(x)), b = R(root + ' .bf'); return [r.left - b.left, b.right - r.right, r.top - b.top, b.bottom - r.bottom].map(v => Math.round(v)).join('/'); };

    // ---------- my attackers, in rows of every length ----------
    await size(1600, 900);
    let bad = [], leaned = 0, ends = 0;
    for (let n = 9; n <= 24; n++) {
      start(2); const mine = []; for (let i = 0; i < n; i++) mine.push(put(beast(i), 0)); for (let i = 0; i < 5; i++) put(forest, 0);
      G.phase = 'attack'; render();
      await toggleAttack(mine[0], 0, 1); await toggleAttack(mine[n - 1], 0, 1); await toggleAttack(mine[n >> 1], 0, 1);
      render(); await wait(260);
      for (const x of [mine[0], mine[n - 1], mine[n >> 1]]) { if (el(x).classList.contains('atkpend')) leaned++; if (!whole(x, '.splitBot')) bad.push(n + ':' + why(x, '.splitBot')); }
      if (R(el(mine[0])).left - R('.splitBot .bf').left < 40) ends++;
    }
    ok('attackers I have chosen lean, wherever in the row they are', leaned === 48, leaned);
    ok('in rows of 9 to 24 creatures no leaning attacker is cut off at an edge or at the middle of the table', bad.length === 0, bad.join(' '));
    ok('…and some of those rows did reach the edge', ends >= 3, ends);

    // ---------- declared: tapped attackers, and one with vigilance that stays upright ----------
    start(2); const row = []; for (let i = 0; i < 15; i++) row.push(put(beast(i), 0)); const vg = put(guard, 0); row.unshift(put(beast(99), 0));
    G.phase = 'attack'; render();
    await toggleAttack(row[0], 0, 1); await toggleAttack(vg, 0, 1); await toggleAttack(row[15], 0, 1);
    nextPhase(); await wait(400); render(); await wait(260);
    ok('the attack is declared', phase() === 'block' && findInst(row[0].uid).x.tapped && !findInst(vg.uid).x.tapped, phase());
    ok('declared attackers are whole too: the tapped ones and the upright one with vigilance', whole(row[0], '.splitBot') && whole(vg, '.splitBot') && whole(row[15], '.splitBot'), [row[0], vg, row[15]].map(x => why(x, '.splitBot')).join(' '));
    const stepOf = x => new DOMMatrix(getComputedStyle(el(x)).transform).m42 / el(x).offsetWidth;      // how far it has moved up (−) or down (+), in card widths
    ok('an attacker has stepped towards the middle of the table, by a good part of its own size', stepOf(vg) < -0.12 && stepOf(row[0]) < -0.12 && stepOf(row[5]) === 0, `${stepOf(vg)} ${stepOf(row[0])} ${stepOf(row[5])}`);
    ok('…without reaching over it', R(el(vg)).top >= R('.splitBot').top && R(el(row[0])).top >= R('.splitBot').top);

    // ---------- an opponent's attackers come towards me ----------
    start(2); const theirs = []; for (let i = 0; i < 17; i++) theirs.push(put(beast(i), 1)); for (let i = 0; i < 5; i++) put(forest, 1);
    const blockers = []; for (let i = 0; i < 16; i++) blockers.push(put(beast(50 + i), 0));
    G.active = 1; G.phase = 'attack'; G.viewHand = 0; render();
    await toggleAttack(theirs[0], 1, 0); await toggleAttack(theirs[16], 1, 0); await toggleAttack(theirs[8], 1, 0);
    render(); await wait(260);
    ok('an opponent\'s leaning attackers are whole, at both ends of their row and in the middle', [theirs[0], theirs[16], theirs[8]].every(x => whole(x, '.opp')), [theirs[0], theirs[16], theirs[8]].map(x => why(x, '.opp')).join(' '));
    ok('…and have stepped towards me', stepOf(theirs[8]) > 0.12 && stepOf(theirs[0]) > 0.12 && stepOf(theirs[3]) === 0, `${stepOf(theirs[8])} ${stepOf(theirs[3])}`);
    nextPhase(); await wait(400);
    blockers[0].blk = theirs[0].uid; blockers[15].blk = theirs[16].uid; render(); await wait(260);
    ok('my blockers step out to meet them and are whole', el(blockers[0]).classList.contains('blking') && whole(blockers[0], '.splitBot') && whole(blockers[15], '.splitBot') && stepOf(blockers[0]) < -0.1 && stepOf(blockers[5]) === 0, [blockers[0], blockers[15]].map(x => why(x, '.splitBot')).join(' '));
    ok('attackers and blockers do not run into each other across the middle', R(el(theirs[0])).bottom <= R(el(blockers[0])).top + 1 && Math.max(...theirs.map(x => R(el(x)).bottom)) <= R('.opp').bottom + 0.5 && Math.min(...blockers.map(x => R(el(x)).top)) >= R('.splitBot').top - 0.5);

    // ---------- the same in a small window ----------
    await size(1024, 720);
    ok('small window: attackers and blockers are still whole', [theirs[0], theirs[16], theirs[8]].every(x => whole(x, '.opp')) && whole(blockers[0], '.splitBot') && whole(blockers[15], '.splitBot'), [theirs[0], theirs[16]].map(x => why(x, '.opp')).join(' ') + ' ' + [blockers[0], blockers[15]].map(x => why(x, '.splitBot')).join(' '));
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
