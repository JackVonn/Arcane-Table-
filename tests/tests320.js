// The "next step" button in combat is lit exactly when pressing it works: a person who has to pass before combat damage (also one who is not attacked, or whose attacker
// has gone) can press it, and it is never lit for a seat this screen may not press for. It used to light up and then answer "It is P0's turn. Only P0 can move it along",
// and the game waited for that person for ever.            bash run.sh tests320.js 3000000      (expects 23 checks)
// (In the three-player scenes P1, who is attacked, holds a card to answer with, like P2: the game passes for a defender who has nothing to do, tests315.js, so
// one with an empty hand is not asked at all.)
window.__oppStop = true;      // the test pages switch "Stop on others' turns when I can act" off unless a test asks for it
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const mk = (name, type, mana, text, pt) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '' });
    const forest = mk('Forest', 'Basic Land — Forest', '', '({T}: Add {G}.)');
    const bear = mk('Test Bear', 'Creature — Bear', '{1}{G}', '', '2/2');
    const sip = mk('Test Sip', 'Instant', '{G}', 'You gain 2 life.');
    Cards.add([forest, bear, sip]);
    showTab('play'); await wait(200);
    const P = i => G.players[i];
    const start = (n = 2, bots = []) => {
      ACT = null;
      G = buildGame(['P0', 'P1', 'P2'].slice(0, n).map((name, i) => ({ name, bot: bots.includes(i), entries: [{ card: forest, n: 60, cmdr: false }] })), 20, false);
      G.mull = {}; mullBusy = false; gateFor = 0; G.revealed = true; G.rules = true; G.active = 0; G.phase = 'main2'; G.draws = null; G.online = false; NET = null;
      G.players.forEach(pl => { pl.z.hand.length = 0; });
      $('#oppStop').checked = true; $('#autoStep').checked = false; $('#autoPass').checked = true;
      render();
    };
    const put = (c, p = 0, o = {}) => { const y = inst(c, p); y.sick = false; Object.assign(y, o); P(p).z.battlefield.push(y); return y; };
    const give = (c, p = 0) => { const y = inst(c, p); P(p).z.hand.push(y); return y; };
    const arm = p => { put(forest, p); give(sip, p); render(); };
    const settle = async () => { for (let k = 0; k < 60 && (stackItems().length || resolving); k++) { if (!resolving) await resolveTop(); await wait(50); } };
    const nb = () => $('#nextBtn');
    const seatAs = me => { if (me == null) { G.online = false; NET = null; return; } G.online = true; NET = { me, room: 'TEST', cid: 'tst', v: 0, data: null, busy: true, dirty: false }; };
    let toasts = []; toast = m => { toasts.push(String(m)); };
    const refusal = () => toasts.filter(t => /Only .* can|can't|It is .*'s turn|Waiting for/.test(t));
    const snap = () => JSON.stringify([G.phase, G.atkPass, G.dmgOk, G.blkOk, G.blkDone, G.active, G.log.length, stackItems().length, G.passed, G.ewOk]);
    // stage 0: attackers declared, the defenders have not blocked; 1: all have blocked; 2: the attacking player has passed to damage; kill: the attacker is gone before damage
    const build = async (n, bots, def, armed, opp, stage, kill) => {
      start(n, bots); const atk = put(bear, 0); armed.forEach(arm); $('#oppStop').checked = opp;
      G.phase = 'attack'; render();
      await toggleAttack(atk, 0, def); nextPhase(); await wait(60); await settle();
      if (stage >= 1) { for (const d of blockWaiters()) blockDone(d); await wait(30); await settle(); }
      if (stage >= 2 && phase() === 'block' && !G.atkPass) { atkPassDmg(); render(); await wait(30); }
      if (kill) { const a = P(0).z.battlefield.find(y => y.card.name === 'Test Bear'); if (a) moveInst(a.uid, 0, 'graveyard'); await wait(30); await settle(); }
      render(); await wait(30);
    };
    const press = async () => { toasts.length = 0; nb().click(); await wait(130); await settle(); render(); await wait(30); };

    // ---------- two people online: the attacker is gone before damage, but P1 could still do something ----------
    await build(2, [], 1, [1], true, 2, true);
    seatAs(1); render(); await wait(30);
    ok('the attacker is out of combat, P1 still gets a say: P1 has to pass before damage', phase() === 'block' && G.atkPass && attackers().length === 0 && dmgWaiters().join() === '1', `${phase()} ${dmgWaiters().join()}`);
    ok('…so on P1\'s screen the button is lit and says "Pass to damage"', !nb().disabled && /Pass to damage/.test(nb().textContent), nb().textContent);
    await press();
    ok('pressing it passes: no "it is P0\'s turn", P1 is written down as passed', refusal().length === 0 && (G.dmgOk || []).includes(1) && G.log.some(l => /P1 passes to combat damage/.test(l.msg)), refusal().join(' | ') + ' ' + JSON.stringify(G.dmgOk));
    ok('…and P1\'s button goes quiet: nobody is waiting for P1 any more', nb().disabled && dmgWaiters().length === 0, nb().textContent);
    seatAs(0); render(); dmgGoTick(); await wait(80); await settle();
    ok('on P0\'s screen the game then goes on out of the block step (it does not wait for ever)', phase() !== 'block', phase());

    // ---------- three people online: P1 is attacked and passes, P2 is not attacked but could act and passes too ----------
    await build(3, [], 1, [1, 2], true, 2, false);
    seatAs(0); render();
    ok('P0 (attacking) sees that P1 and P2 have to pass first: grey, "Waiting for P1 and P2"', dmgWaiters().join() === '1,2' && nb().disabled && /Waiting for P1 and P2/.test(nb().textContent), nb().textContent);
    seatAs(1); render(); await wait(30);
    ok('P1 (attacked) has a lit "Pass to damage"', !nb().disabled && /Pass to damage/.test(nb().textContent), nb().textContent);
    await press();
    ok('…and P1 passes', refusal().length === 0 && (G.dmgOk || []).join() === '1', refusal().join(' | ') + JSON.stringify(G.dmgOk));
    seatAs(0); render();
    ok('P0 now waits for P2 only', dmgWaiters().join() === '2' && nb().disabled && /Waiting for P2/.test(nb().textContent), nb().textContent);
    seatAs(2); render(); await wait(30);
    ok('P2 is not attacked but could act: the button is lit, "Pass to damage"', !nb().disabled && /Pass to damage/.test(nb().textContent) && hasPrio(2), nb().textContent);
    await press();
    ok('P2 presses it and it passes (it used to say it was P0\'s turn)', refusal().length === 0 && (G.dmgOk || []).includes(2), refusal().join(' | '));
    seatAs(0); render(); dmgGoTick(); await wait(100); await settle();
    ok('then the damage is dealt', P(1).life === 18 && phase() !== 'block', `${P(1).life} ${phase()}`);

    // ---------- one shared screen: the button is lit for the seat that has to pass (its name is on the button), whichever hand is showing ----------
    await build(3, [], 1, [1, 2], true, 2, false);
    G.viewHand = 0; render();
    ok('P1 and P2 have to pass; with P0\'s hand showing the button is lit for the first, "P1: Pass to damage"', dmgWaiters().join() === '1,2' && !nb().disabled && /P1: Pass to damage/.test(nb().textContent), nb().textContent);
    G.viewHand = 2; render(); await wait(30);
    ok('with P2\'s hand showing (P2 is neither the attacker nor attacked) it is still lit for P1, and pressing it works (it used to say it was P0\'s turn)', !nb().disabled && /P1: Pass to damage/.test(nb().textContent), nb().textContent);
    await press();
    ok('…P1 has passed', refusal().length === 0 && (G.dmgOk || []).join() === '1', refusal().join(' | ') + JSON.stringify(G.dmgOk));
    ok('…and the button is now P2\'s, and works from where the screen is', !nb().disabled && /P2: Pass to damage/.test(nb().textContent), nb().textContent);
    await press();
    ok('…P2 passes too', refusal().length === 0 && (G.dmgOk || []).join() === '1,2', refusal().join(' | ') + JSON.stringify(G.dmgOk));
    await build(3, [], 1, [1, 2], true, 0, false);
    G.viewHand = 2; render();
    ok('P1 has to block, P2\'s hand is showing: "P1: Done blocking" is lit and works', blockWaiters().join() === '1' && !nb().disabled && /P1: Done blocking/.test(nb().textContent), nb().textContent);
    await press();
    ok('…P1 is done blocking', refusal().length === 0 && (G.blkOk || []).includes(1), refusal().join(' | ') + JSON.stringify(G.blkOk));
    start(2); G.phase = 'main1'; G.viewHand = 1; render();
    ok('the "go on" button of P0\'s turn is grey while P1\'s hand is showing (pressing it would be refused), and says whose turn it is', nb().disabled && /P0/.test(nb().textContent), nb().textContent);
    G.viewHand = 0; render();
    ok('…and lit with P0\'s hand showing', !nb().disabled, nb().textContent);

    // ---------- the whole combat: a lit button always works, in every state, for every seat ----------
    const bad = []; let runs = 0, lit = 0, grey = 0;
    const cfgs = [{ n: 2, bots: [], def: 1, label: '2 people' }, { n: 3, bots: [], def: 1, label: '3 people' }, { n: 3, bots: [2], def: 1, label: '2 people and a bot' }];
    for (const cfg of cfgs) for (const armed of [[1], [2], [1, 2]].filter(a => a.every(i => i < cfg.n && !cfg.bots.includes(i)))) for (const stage of [0, 1, 2]) for (const kill of [false, true]) for (const mode of ['online', 'shared']) {
      const humans = [...Array(cfg.n).keys()].filter(i => !cfg.bots.includes(i));
      if (mode === 'online' && cfg.bots.length) continue;
      for (const seat of humans) {
        const key = [cfg.label, 'armed ' + armed.join('+'), 'stage ' + stage, kill ? 'attacker gone' : 'attacker there', mode, 'P' + seat].join(', ');
        await build(cfg.n, cfg.bots, cfg.def, armed, true, stage, kill);
        if (mode === 'online') seatAs(seat); else G.viewHand = seat;
        render(); await wait(20); runs++;
        const b = nb(), shown = b.style.display !== 'none', text = b.textContent;
        const awaited = [blockWaiters(), dmgWaiters(), ewWaiters()].some(w => w.includes(seat)) && !stackItems().length;
        if (awaited && shown && b.disabled) bad.push(`grey while the game waits for P${seat}: ${key} :: "${text}"`);
        if (shown && !b.disabled) {
          lit++;
          const before = snap(); toasts.length = 0; b.click(); await wait(130); await settle(); render(); await wait(20);
          if (refusal().length) bad.push(`lit but refused: ${key} :: "${text}" -> ${refusal().join(' | ')}`);
          else if (before === snap()) bad.push(`lit but nothing happened: ${key} :: "${text}"`);
        } else grey++;
      }
    }
    ok(`every button that is lit works, and none is grey for someone the game waits for (${runs} combat states, ${lit} lit, ${grey} grey)`, bad.length === 0, bad.slice(0, 3).join(' || '));
    ok('the sweep reached many lit buttons, not just grey ones', lit > 20 && runs > 100, `${runs} ${lit}`);
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
