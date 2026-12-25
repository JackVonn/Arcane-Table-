// Casting a spell, playing a land or using an ability takes priority: a player's own double-click or menu choice is refused
// while somebody else has it. What a card effect casts, and "Allow changes by hand", are not held to it.
// Run with:  bash run.sh tests302.js
window.__oppStop = true;
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const mk = (name, type, mana, text, pt) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '' });
    const forest = mk('Forest', 'Basic Land — Forest', '', '({T}: Add {G}.)');
    const bear = mk('Test Bear', 'Creature — Bear', '{1}{G}', '', '2/2');
    const sip = mk('Test Sip', 'Instant', '{G}', 'You gain 2 life.');
    const echo = mk('Test Echo', 'Instant', '{4}{G}', 'You gain 1 life.\nFlashback {G}');
    const pinger = mk('Test Pinger', 'Creature — Wizard', '{1}{R}', '{T}: Test Pinger deals 1 damage to any target.', '1/1');
    Cards.add([forest, bear, sip, echo, pinger]);
    showTab('play'); await wait(200);
    const P = i => G.players[i];
    const start = (n = 2) => {
      ACT = null;
      G = buildGame(['P0', 'P1', 'P2'].slice(0, n).map(name => ({ name, bot: false, entries: [{ card: forest, n: 60, cmdr: false }] })), 20, false);
      G.mull = {}; mullBusy = false; gateFor = 0; G.revealed = true; G.rules = true; G.active = 0; G.phase = 'main1'; G.draws = null; G.online = false; NET = null;
      G.players.forEach(pl => { pl.z.hand.length = 0; });
      $('#oppStop').checked = true; $('#autoStep').checked = false; $('#autoPass').checked = false; $('#byHand').checked = false;
      toasts.length = 0; render();
    };
    const put = (c, p = 0, o = {}) => { const y = inst(c, p); y.sick = false; Object.assign(y, o); P(p).z.battlefield.push(y); return y; };
    const give = (c, p = 0, zone = 'hand') => { const y = inst(c, p); P(p).z[zone].push(y); return y; };
    const settle = async () => { for (let k = 0; k < 60 && (stackItems().length || resolving); k++) { if (!resolving) await resolveTop(); await wait(50); } };
    const toasts = []; const toast0 = toast; toast = (m, t) => { toasts.push(String(m)); return toast0(m, t); };
    const last = () => toasts[toasts.length - 1] || '';
    const show = async p => { G.viewHand = p; render(); await wait(40); };
    const el = x => document.querySelector(`#table .ci[data-uid="${x.uid}"]`);
    const dbl = async x => { const e = el(x); if (!e) return false; e.dispatchEvent(new MouseEvent('dblclick', { bubbles: true })); await wait(200); return true; };
    const menu = async (x, a) => { const e = el(x); if (!e) return 'not on screen'; e.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true })); await wait(80); const it = document.querySelector(`#ctx [data-a="${a}"]`); if (!it) return 'no such item: ' + [...document.querySelectorAll('#ctx [data-a]')].map(d => d.dataset.a).join(' '); it.click(); await wait(200); return ''; };
    pickTarget = async (t, cands) => cands.find(c => c.k === 'player' && c.p === 0) || cands[0];
    const where = x => (findInst(x.uid) || {}).zone;

    // ---------- another player's main phase, nothing on the stack ----------
    start(); put(forest, 1); let s1 = give(sip, 1), l1 = give(forest, 1); await show(1);
    ok('P1\'s instant does not glow in P0\'s main phase', !!el(s1) && !el(s1).classList.contains('playable'));
    await dbl(s1);
    ok('double-clicking it does not cast it', where(s1) === 'hand' && !stackItems().length, where(s1));
    ok('…and says why', /^P1 can't play Test Sip now: it is P0's main phase and nothing is on the stack/.test(last()), last());
    await dbl(l1);
    ok('a land is refused the same way', where(l1) === 'hand' && /^P1 can't play Forest now: it is P0's main phase/.test(last()), last());
    await playCard(findInst(s1.uid)); await wait(60);
    ok('a card effect that casts for a player is not held to this', stackItems().length === 1, stackItems().length);
    await settle();
    s1 = give(sip, 1); P(1).z.battlefield.forEach(y => { y.tapped = false; }); $('#byHand').checked = true; await show(1); toasts.length = 0;
    await dbl(s1);
    ok('with "Allow changes by hand" ticked the table decides: it is cast', stackItems().length === 1 && !toasts.some(t => /can't play/.test(t)), toasts.join(' | '));
    await settle(); $('#byHand').checked = false;

    // ---------- answering a spell ----------
    start(); put(forest, 0); put(forest, 0); const b0 = give(bear, 0); put(forest, 1); s1 = give(sip, 1); await show(0);
    await dbl(b0);
    ok('the player whose turn it is casts as before', stackItems().length === 1 && prioSeat() === 1, `${stackItems().length} ${prioSeat()}`);
    await show(1);
    ok('now P1\'s instant glows', el(s1).classList.contains('playable'));
    await dbl(s1);
    ok('…and P1 may answer', stackItems().length === 2 && !/can't/.test(last()), `${stackItems().length} ${last()}`);
    await settle();
    ok('both resolve', P(1).life === 22 && where(b0) === 'battlefield', `${P(1).life} ${where(b0)}`);

    start(3); put(forest, 0); put(forest, 0); const b1 = give(bear, 0); put(forest, 2); const s2 = give(sip, 2); await show(0);
    await dbl(b1); await show(2);
    await dbl(s2);
    ok('three players: P2 may not jump in while P1 is being asked', stackItems().length === 1 && where(s2) === 'hand' && /^P2 can't play Test Sip now: P1 has priority/.test(last()), last());
    passPriority(1); await wait(40);
    await dbl(s2);
    ok('…but may once P1 has passed', stackItems().length === 2, `${stackItems().length} ${last()}`);
    await settle();

    // ---------- the end step: whoever passed waits ----------
    start(); put(forest, 0); const s0 = give(sip, 0); put(forest, 1); s1 = give(sip, 1); G.phase = 'end'; render();
    nextPhase(); await wait(40); await show(0);
    ok('P0 passes in the end step and P1 is asked', ewSeat() === 1);
    await dbl(s0);
    ok('P0 has passed: no casting until P1 is done', where(s0) === 'hand' && !stackItems().length && /^P0 can't play Test Sip now: you have passed, and P1 acts before the end step ends/.test(last()), last());
    await show(1); await dbl(s1);
    ok('P1 may cast there', stackItems().length === 1, `${stackItems().length} ${last()}`);
    await settle();

    // ---------- an ability from the right-click menu ----------
    start(); put(forest, 0); put(forest, 0); const b2 = give(bear, 0); const pg = put(pinger, 1); await show(1);
    let r = await menu(pg, 'x:ab:0');
    ok('an ability chosen from the menu is refused without priority', r === '' && !pg.tapped && !stackItems().length && /^P1 can't do that now: it is P0's main phase/.test(last()), r + ' ' + last());
    await show(0); await dbl(b2); await show(1);
    r = await menu(pg, 'x:ab:0');
    ok('…and works once P1 has priority', r === '' && pg.tapped && stackItems().length === 2, `${r} ${pg.tapped} ${stackItems().length} ${last()}`);
    await settle();
    ok('it resolves', P(0).life === 19, P(0).life);

    // ---------- a flashback card in the graveyard ----------
    start(); put(forest, 1); const e1 = give(echo, 1, 'graveyard'); await show(1);
    if (el(e1)) { await dbl(e1); ok('casting from the graveyard is refused without priority', where(e1) === 'graveyard' && !stackItems().length && /^P1 can't cast Test Echo now/.test(last()), last()); }
    else ok('casting from the graveyard is refused without priority (the card is offered on screen)', false, 'the graveyard card is not on screen');

    // ---------- combat: the defending player may act while blocking; the attacker waits after passing to damage ----------
    start(); const at = put(bear, 0); put(forest, 0); const sA = give(sip, 0); put(forest, 1); s1 = give(sip, 1); put(forest, 1); give(sip, 1); G.phase = 'attack'; render();      // two of each: after casting one, P1 still has something to do before damage
    await toggleAttack(at, 0, 1); nextPhase(); await wait(60); await settle();
    ok('P1 is blocking', phase() === 'block' && blockWaiters().join() === '1');
    await show(1); await dbl(s1);
    ok('the defending player may cast while choosing blockers', stackItems().length === 1, `${stackItems().length} ${last()}`);
    await settle();
    blockDone(1); await wait(60); atkPassDmg(); render(); await wait(40);
    ok('P0 passes to damage and P1 is asked', G.atkPass === true && dmgWaiters().join() === '1', dmgWaiters().join());
    await show(0); await dbl(sA);
    ok('P0 has passed: no casting until P1 has passed too', where(sA) === 'hand' && /^P0 can't play Test Sip now: you have passed to combat damage/.test(last()), last());
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
