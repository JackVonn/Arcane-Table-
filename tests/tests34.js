// @memory-storage
// Play: click a creature then who it attacks; one arrow per attacking group; piled lands and rocks; piles in the corner;
// the hand stays up while the mouse is near it; steps with nothing to do are skipped.   bash run.sh tests34.js 300000
window.__autoStep = true;                                    // this file tests the auto-skip, so leave it switched on
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    document.head.insertAdjacentHTML('beforeend', '<style>.ci,.opp,.opp>*{transition:none!important}#handbar,#tside{transition:none!important}</style>');
    const mk = (name, type, mana, text, pt) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: 2, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '' });
    const forest = mk('Forest', 'Basic Land — Forest', '', '({T}: Add {G}.)'), island = mk('Island', 'Basic Land — Island', '', '({T}: Add {U}.)'), bear = mk('Bear', 'Creature — Bear', '{1}{G}', '', '2/2'), ring = mk('Sol Ring', 'Artifact', '{1}', '{T}: Add {C}{C}.'), statue = mk('Statue', 'Artifact', '{2}', 'Nothing.'), walker = mk('Walker', 'Legendary Planeswalker — Test', '{3}', '+1: You gain 1 life.');
    walker.loy = '4';
    Cards.add([forest, island, bear, ring, statue, walker]);
    const entries = [{ card: forest, n: 40, cmdr: false }];
    const put = (card, p, extra) => { const x = inst(card, p); delete x.sick; Object.assign(x, extra || {}); if (card.loy) x.counters = { loyalty: +card.loy }; G.players[p].z.battlefield.push(x); return x; };
    const game = (n, bots = true) => { G = buildGame(['Mike', 'Ana', 'Bo', 'Cy'].slice(0, n).map((name, i) => ({ name, bot: bots && i > 0, entries })), 40, false); G.active = 0; G.phase = 'main1'; SPLIT.hover = null; atkSel = null; showTab('play'); };
    const el = uid => document.querySelector(`#table .ci[data-uid="${uid}"]`), click = async node => { node.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })); await wait(120); };
    const opp = i => $(`#boards .opp[data-opp="${i}"]`);
    $('#autoStep').checked = false;

    // --- attacking: the creature first, then who ---
    game(3); const b1 = put(bear, 0), b2 = put(bear, 0), b3 = put(bear, 0); const pw = put(walker, 2); G.phase = 'attack'; render(); await wait(100);
    ok('there is no "Attack…" button to press first any more, and no helper text', !$('#atkBox [data-act="atkmenu"]') && !/Click a creature, then who it attacks/.test($('#atkBox').textContent), $('#atkBox').textContent);
    await click(el(b1.uid));
    ok('clicking my creature picks it up: it is marked and nothing is attacked yet', atkSel === b1.uid && b1.atkP == null && el(b1.uid).classList.contains('atksel') && document.body.classList.contains('atkpick') && /Bear attacks… click the player or planeswalker/.test($('#atkBox').textContent));
    await click(opp(1).querySelector('.oppLife .lv'));
    ok('clicking a player then sends it at that player', b1.atkP === 1 && atkSel == null && !document.body.classList.contains('atkpick'), `${b1.atkP}`);
    await click(el(b2.uid)); await click(opp(1).querySelector('.pboard'));
    ok('anywhere on that player\'s side counts as clicking them', b2.atkP === 1);
    await click(el(b3.uid)); await click(el(pw.uid));
    ok('clicking a planeswalker attacks the planeswalker', b3.atkPW === pw.uid && b3.atkP === 2, `${b3.atkPW} ${b3.atkP}`);
    await click(el(b3.uid));
    ok('clicking an attacking creature again takes it back', b3.atkP == null && !b3.tapped && atkSel == null);
    await click(el(b3.uid)); await click($('#boards .splitBot .bf'));
    ok('clicking on nothing lets go of the creature', atkSel == null && b3.atkP == null);
    await click(el(b3.uid)); document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); await wait(50);
    ok('…and so does Esc', atkSel == null && b3.atkP == null);
    await click(el(b3.uid)); await click(opp(2).querySelector('.oppLife'));
    ok('each creature can go at a different player', b3.atkP === 2 && b3.atkPW == null && b1.atkP === 1);

    // --- one arrow for each group ---
    render(); drawArrows(); await wait(50);
    const reds = [...document.querySelectorAll('#arrowLayer path')].filter(p => p.getAttribute('stroke') === '#ff5a4d');
    ok('two creatures attacking Ana and one attacking Bo make two arrows, not three', reds.length === 2, reds.length);
    const start = p => p.getAttribute('d').match(/^M([\d.-]+),([\d.-]+)/).slice(1).map(Number), r = u => el(u).getBoundingClientRect();
    const g1 = { l: Math.min(r(b1.uid).left, r(b2.uid).left), r: Math.max(r(b1.uid).right, r(b2.uid).right), t: Math.min(r(b1.uid).top, r(b2.uid).top), b: Math.max(r(b1.uid).bottom, r(b2.uid).bottom) };
    const s1 = reds.map(start).find(s => s[0] > g1.l && s[0] < g1.r);
    ok('the arrow for a group starts in the middle of that group', !!s1 && Math.abs(s1[0] - (g1.l + g1.r) / 2) < 3 && Math.abs(s1[1] - (g1.t + g1.b) / 2) < 3, `${s1} vs ${(g1.l + g1.r) / 2},${(g1.t + g1.b) / 2}`);
    const life1 = opp(1).querySelector('.oppLife .lv').getBoundingClientRect(), end = p => p.getAttribute('d').match(/ ([\d.-]+),([\d.-]+)$/).slice(1).map(Number);
    ok('…and points at who they are attacking', reds.map(end).some(e => Math.hypot(e[0] - (life1.left + life1.width / 2), e[1] - (life1.top + life1.height / 2)) < 30), reds.map(end).join(' | '));
    endCombat(); G.phase = 'main1';

    // with one opponent and no planeswalker there is nothing to choose
    game(2); const solo = put(bear, 0); G.phase = 'attack'; render(); await wait(50);
    await click(el(solo.uid));
    ok('with one opponent a click attacks straight away', solo.atkP === 1 && atkSel == null);
    endCombat(); G.phase = 'main1';

    // --- lands and mana rocks in piles; piles of cards in the corner ---
    game(3); for (let k = 0; k < 4; k++) put(forest, 0, k === 3 ? { tapped: true } : {}); put(island, 0); put(ring, 0); put(ring, 0); const st = put(statue, 0); const cr = put(bear, 0);
    for (let k = 0; k < 3; k++) put(forest, 1);
    render(); await wait(100);
    const mineBot = $('#boards .splitBot'), stacks = [...mineBot.querySelectorAll('.bfrow.land .lstack')];
    ok('three untapped Forests are one pile marked ×3', stacks.some(s => s.querySelectorAll('.ci').length === 3 && /×3/.test(s.querySelector('.lcount').textContent) && /3 × Forest/.test(s.title)), stacks.map(s => s.title).join(' | '));
    ok('…the tapped Forest and the single Island stand apart', mineBot.querySelectorAll('.bfrow.land > .ci').length === 2 && [...mineBot.querySelectorAll('.bfrow.land > .ci')].some(c => c.classList.contains('tapped')));
    ok('mana rocks are piled in the back row with the lands', stacks.some(s => /2 × Sol Ring/.test(s.title)));
    ok('…other artifacts and creatures stay in the front row', !!mineBot.querySelector(`.bfrow:not(.land) .ci[data-uid="${st.uid}"]`) && !!mineBot.querySelector(`.bfrow:not(.land) .ci[data-uid="${cr.uid}"]`));
    const pile = stacks.find(s => /Forest/.test(s.title)), pc = [...pile.querySelectorAll('.ci')];
    ok('a pile overlaps its cards and takes far less room than three side by side', pile.getBoundingClientRect().width < pc[0].getBoundingClientRect().width * 1.8 && pc[1].getBoundingClientRect().left > pc[0].getBoundingClientRect().left, `${pile.getBoundingClientRect().width} ${pc[0].getBoundingClientRect().width}`);
    ok('every card in a pile can still be clicked (they keep their own ids)', new Set(pc.map(c => c.dataset.uid)).size === 3);
    ok('an opponent\'s lands are piled too', !!opp(1).querySelector('.bfrow.land .lstack'));
    const tm = $('#tmain').getBoundingClientRect(), mp = mineBot.querySelector('.piles').getBoundingClientRect(), hb = $('#handbar');
    ok('my library, graveyard and exile are in the lower left corner, beside the hand', mp.left - tm.left < 14 && tm.bottom - mp.bottom < 14 && mp.right < tm.left + tm.width / 2 && ['library', 'graveyard', 'exile'].every(z => mineBot.querySelector(`.piles [data-zone="${z}"]`)), `${Math.round(mp.left - tm.left)} ${Math.round(tm.bottom - mp.bottom)}`);
    ok('…the hand goes over them, not under', +getComputedStyle(hb).zIndex > (+getComputedStyle(mineBot.querySelector('.piles')).zIndex || 0));
    const ob = opp(1).getBoundingClientRect(), op = opp(1).querySelector('.piles').getBoundingClientRect();
    ok('an opponent\'s are in the matching corner of their side: the upper right, just under their hand', ob.right - op.right < 14 && op.top - ob.top < 32 && (op.left + op.right) / 2 > ob.left + ob.width / 2, `${Math.round(ob.right - op.right)} ${Math.round(op.top - ob.top)}`);

    // --- the hand stays up while the mouse is in range ---
    const move = async (x, y) => { document.dispatchEvent(new MouseEvent('mousemove', { bubbles: true, clientX: x, clientY: y })); await wait(30); };
    const cx = tm.left + tm.width / 2, up = () => hb.classList.contains('open');
    await move(cx, tm.top + 80);
    ok('the hand is down while the mouse is up on the table', !up());
    await move(cx, tm.bottom - 30);
    ok('it comes up when the mouse reaches the cards at the bottom', up());
    await move(cx, tm.bottom - 150); await move(cx + 60, tm.bottom - 190); await move(cx - 80, tm.bottom - 120);
    ok('it stays up while the mouse moves around over the raised hand (no flicker)', up());
    render(); await wait(50);
    ok('…and when the table redraws', up());
    await move(cx, tm.bottom - hb.offsetHeight - 80);
    ok('it goes down once the mouse is well above it', !up());
    await move(cx, tm.bottom - 100);
    ok('…and does not come back up from there: you have to go down to the cards', !up());
    const farLeft = Math.min(...[...hb.querySelectorAll('.hand .ci')].map(c => c.getBoundingClientRect().left)) - 90; await move(farLeft, tm.bottom - 20);
    ok('the corners beside the hand don\'t raise it', !up());
    ok('the rise no longer depends on what is exactly under the mouse', ![...document.styleSheets].flatMap(s => { try { return [...s.cssRules]; } catch (e) { return []; } }).some(r => /#handbar:hover/.test(r.selectorText || '')));

    // --- steps with nothing to do are skipped ---
    $('#autoStep').checked = true;
    game(2); G.players[0].z.hand.length = 0; G.players[0].z.hand.push(inst(bear, 0)); render();
    ok('there is a switch for it in the game menu, on by default', !!$('#tside #autoStep'));
    ok('with one card you can\'t pay for and nothing on the table, there is nothing you could do', canDoSomething(0) === false);
    const t0 = G.turn, a0 = G.active;
    const tA = Date.now(); for (let k = 0; k < 60 && G.active === a0 && G.turn === t0; k++) await wait(100); const took = Date.now() - tA;
    ok('…so the game walks through the steps and passes the turn by itself', G.active !== a0 || G.turn !== t0, `${G.active} ${G.turn} ${phase()}`);
    ok('…practically at once: four steps in well under three seconds', took < 2800, took + ' ms');
    game(2); G.players[0].z.hand.length = 0; G.players[0].z.hand.push(inst(forest, 0)); render();
    ok('a land you could play counts as something to do', canDoSomething(0) === true);
    await wait(3000);
    ok('…so the game waits in your main phase', G.active === 0 && phase() === 'main1');
    game(2); G.players[0].z.hand.length = 0; const atk = put(bear, 0); render(); await wait(3500);
    ok('nothing to play but a creature that can attack: it stops at the attack step', G.active === 0 && phase() === 'attack', phase());
    G.phase = 'main1'; $('#autoStep').checked = false; G.players[0].z.battlefield.length = 0; render(); await wait(3000);
    ok('with the switch off nothing is skipped', G.active === 0 && phase() === 'main1');


    // --- combat like Arena: lean until declared, then tap; hits are animated ---
    game(2, false); const c1 = put(bear, 0), c2 = put(mk('Guard', 'Creature — Soldier', '{W}', 'Vigilance', '2/2'), 0), blocker = put(bear, 1); G.phase = 'attack'; render(); await wait(50);
    await click(el(c1.uid)); await click(el(c2.uid));
    const tfm = u => new DOMMatrix(getComputedStyle(el(u)).transform), stepOf = u => tfm(u).m42 / el(u).offsetWidth, ang = u =>      /* stepOf: how far a card has stepped, as a share of its width (the step grows and shrinks with the card) */ Math.round(Math.atan2(tfm(u).b, tfm(u).a) * 180 / Math.PI);
    ok('a creature chosen to attack is not tapped yet: it leans and steps forward', c1.atkP === 1 && !c1.tapped && c1.atkPend === true && el(c1.uid).classList.contains('atkpend') && ang(c1.uid) > 10 && ang(c1.uid) < 40 && stepOf(c1.uid) < -0.12, `${ang(c1.uid)}° ${stepOf(c1.uid)}`);
    ok('…a creature with vigilance only steps forward', !c2.tapped && !c2.atkPend && ang(c2.uid) === 0 && stepOf(c2.uid) < -0.12, stepOf(c2.uid));
    await click(el(c1.uid));
    ok('…taking it back stands it up again, untapped', c1.atkP == null && !c1.tapped && !c1.atkPend && !el(c1.uid).classList.contains('atking'));
    await click(el(c1.uid));
    FXS.played.length = 0;
    nextPhase(); await wait(200);
    ok('declaring the attack taps the attackers (not the one with vigilance)', phase() === 'block' && c1.tapped && c1.atkTapped && !c1.atkPend && !c2.tapped && ang(c1.uid) === 90, `${phase()} ${c1.tapped} ${ang(c1.uid)}`);
    ok('…and they stay stepped forward', stepOf(c1.uid) < -0.12 && stepOf(c2.uid) < -0.12, `${stepOf(c1.uid)} ${stepOf(c2.uid)}`);
    blocker.blk = c1.uid; render(); await wait(50);
    ok('a blocker steps forward to meet its attacker', el(blocker.uid).classList.contains('blking') && stepOf(blocker.uid) > 0.1, stepOf(blocker.uid));
    const lifeBefore = G.players[1].life;
    nextPhase(); await wait(300);
    const hits = FXS.played.filter(e => e.t === 'hit');
    ok('combat damage plays a hit for each strike: attacker on blocker, blocker on attacker, and the unblocked one on the player', hits.length === 3 && hits.some(e => e.uid === c1.uid && e.toU === blocker.uid && e.n === 2) && hits.some(e => e.uid === blocker.uid && e.toU === c1.uid) && hits.some(e => e.uid === c2.uid && e.toP === 1 && e.toU == null), JSON.stringify(hits));
    ok('…one after another, not all at once', new Set(hits.map(e => e.d)).size === 3);
    ok('…and the damage is still dealt', G.players[1].life === lifeBefore - 2 && (findInst(c1.uid) || {}).zone === 'graveyard' && (findInst(blocker.uid) || {}).zone === 'graveyard');
    const before = document.querySelectorAll('#fxLayer > *').length; const ra = { left: 100, top: 300, width: 80, height: 110 }, rb = { left: 400, top: 60, width: 50, height: 50 };
    fxHit(c2.uid, ra, rb, 3, 0, true); await wait(30);
    ok('a hit is a copy of the card lunging at its target, with a flash and the damage number', !!document.querySelector('#fxLayer .fxhit .ci') && document.querySelectorAll('#fxLayer > *').length >= before + 3 && [...document.querySelectorAll('#fxLayer > *')].some(n => n.textContent === '−3'));

    // --- the hand is not redrawn when nothing in it changed (no flicker as the steps pass) ---
    $('#autoStep').checked = false; game(2); put(bear, 0); render(); await wait(100);
    const firstCard = $('#handbar .hand .ci'); firstCard.__same = true;
    G.phase = 'attack'; render(); G.phase = 'main2'; render(); nextPhase(); await wait(100);
    ok('going from step to step leaves the hand\'s cards exactly as they were', $('#handbar .hand .ci') === firstCard && $('#handbar .hand .ci').__same === true);
    draw(0, 1); render(); await wait(50);
    ok('drawing a card does redraw it', $('#handbar .hand .ci') !== firstCard && $('#handbar .hand').querySelectorAll('.ci').length === G.players[0].z.hand.length);
    ok('…and the new cards are put straight into place, without sliding', (() => { setHand($('#handbar').__html + ' '); return $('#handbar').classList.contains('noanim'); })());
    document.documentElement.style.width = '1600px'; document.documentElement.style.height = '900px'; render(); await wait(50);      // a window with room: in a small one the cards are made smaller until each board fits (tests306.js, tests308.js)
    const mineW = $('#boards .splitBot .bf .ci').getBoundingClientRect().width, rootCw = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--cw'));
    ok('cards on my battlefield are a quarter bigger than before (in a window with room for them)', Math.abs(mineW - rootCw * 1.25) < 2, `${mineW} vs ${rootCw}`);
    put(bear, 1); render(); await wait(50);
    ok('…and an opponent\'s are as big as mine when their side has the room', Math.abs($('#boards .opp .pboard .bf .ci').getBoundingClientRect().width - rootCw * 1.25) < 2, $('#boards .opp .pboard .bf .ci').getBoundingClientRect().width);
    document.documentElement.style.width = ''; document.documentElement.style.height = '';
  } catch (e) { out.push('EXCEPTION ' + e.message + '\n' + (e.stack || '')); }
  document.body.insertAdjacentHTML('beforeend', '<pre id="testout">' + esc(out.concat(window.__errs.map(e => 'ERROR ' + e)).join('\n')) + '\nEND</pre>');
}, 1500));
