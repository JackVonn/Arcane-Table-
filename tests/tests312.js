// When several triggers happen at the same time they go on the stack in turn order (the player whose turn it is first, so
// theirs happen last), and a player with two or more different ones chooses which of them happens first.
// Run with:  bash run.sh tests312.js
window.__trigAsk = true;
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const mk = (name, type, mana, text, pt, loy) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: 0, type, text: text || '', pt: pt || '', loy: loy || '', img: '', sm: '', back: '' });
    const forest = mk('Forest', 'Basic Land — Forest', '', '({T}: Add {G}.)');
    const spring = mk('Test Spring', 'Enchantment', '{G}', 'At the beginning of your upkeep, you gain 1 life.');
    const tome = mk('Test Tome', 'Enchantment', '{G}', 'At the beginning of your upkeep, draw a card.');
    const leech = mk('Test Leech', 'Enchantment', '{G}', 'At the beginning of each upkeep, you gain 1 life.');
    const rock = n => mk('Test Rock ' + n, 'Artifact', '{1}', '');
    const bell = mk('Test Bell', 'Artifact', '{1}', '');
    Cards.add([forest, spring, tome, leech, bell, ...'ABCDEFXYZ'.split('').map(rock)]);
    showTab('play'); await wait(200);
    const P = i => G.players[i];
    const start = (n = 2, bots = []) => {
      ACT = null; if ($('#overlay').style.display === 'flex') closeOverlay();
      G = buildGame(['P0', 'P1', 'P2', 'P3'].slice(0, n).map((name, i) => ({ name, bot: bots.includes(i), entries: [{ card: forest, n: 60, cmdr: false }] })), 20, false);
      G.mull = {}; mullBusy = false; gateFor = 0; G.revealed = true; G.rules = true; G.active = 0; G.phase = 'main1'; G.draws = null; G.online = false; NET = null; G.viewHand = 0;
      G.players.forEach(pl => { pl.z.hand.length = 0; });
      $('#autoStep').checked = false; $('#autoPass').checked = false; $('#byHand').checked = false; $('#trigAsk').checked = true;
      render();
    };
    const put = (c, p = 0, o = {}) => { const y = inst(c, p); y.sick = false; Object.assign(y, o); P(p).z.battlefield.push(y); return y; };
    const seatAs = me => { if (me == null) { G.online = false; NET = null; return; } G.online = true; NET = { me, room: 'TEST', cid: 'tst', v: 0, data: null, busy: true, dirty: false }; };
    const trig = (y, p, text) => pushAbility(y, p, text || 'You gain 1 life.', { kind: 'trig', ctx: {} });
    const rk = (n, p) => put(rock(n), p);
    const seats = () => stackItems().map(f => f.p).join('');
    const names = () => stackItems().map(f => f.x.abil.srcName.replace(/^Test (Rock )?/, '')).join(' ');
    const dlg = () => !!$('#tgoOk') && $('#overlay').style.display === 'flex';
    const rows = () => [...document.querySelectorAll('#ovBox .tgoRow')];
    const rowNames = () => rows().map(r => r.querySelector('b').textContent.replace(/^Test (Rock )?/, '')).join(' ');
    const mv = (i, d) => { const b = rows()[i].querySelector('button[data-mv="' + d + '"]'); if (b) b.click(); return !!b; };
    const done = async () => { $('#tgoOk').click(); await wait(60); };
    const nb = () => $('#nextBtn');
    const logHas = re => G.log.some(l => re.test(l.msg));

    // ---------- the box in the game menu ----------
    start();
    { const b = $('#trigAsk'), lab = b && b.closest('label'); let h = lab; while (h && !(h.classList && h.classList.contains('mh'))) h = h.previousElementSibling;
      ok('the game menu has a box "Ask the order of my triggers", ticked, among "How the game runs"', !!b && b.checked && /Ask the order of my triggers/.test(lab.textContent) && !!h && /How the game runs/.test(h.textContent), lab ? lab.textContent.trim() + ' / ' + (h ? h.textContent : 'no heading') : 'no box');
      ok('pointing at it says what it does', !!lab && /happen at the same time/.test(lab.title) && /which of them happens first/.test(lab.title), lab ? lab.title : ''); }

    // ---------- turn order: the player whose turn it is first (lowest), then the others as they sit ----------
    start(3); G.active = 1;
    { const a = rk('A', 0), b = rk('B', 2), c = rk('C', 1);
      trig(a, 0); trig(b, 2); trig(c, 1);
      ok('three players, each with one trigger, found in the order P0, P2, P1 on P1\'s turn: on the stack they lie P1, P2, P0 (P0\'s happens first, P1\'s last)', seats() === '120', seats());
      ok('…nobody is asked anything: each has only one', trigSeat() === -1 && !dlg());
      ok('…the player whose turn it is has priority first, and whoever has the top trigger has passed', prioSeat() === 1 && (G.passed || []).join() === '0', prioSeat() + ' / ' + (G.passed || []).join()); }
    start(3); G.active = 1;
    { const o = rk('X', 2), a = rk('A', 0), c = rk('C', 1);
      trig(o, 2);
      { const before = JSON.stringify(G);
        ok('one trigger is nothing to ask about; once the players are free to act the batch counts as settled, without the game being changed for it', trigTick() === false && JSON.stringify(G) === before); }
      trig(a, 0); trig(c, 1);
      ok('triggers that came earlier and were already there to be answered stay underneath: only the new ones are put in turn order', names() === 'X C A', names()); }
    start(2);
    { const x = rk('X', 0), y = rk('Y', 0), z = rk('Z', 1);
      trig(x, 0); trig(z, 1); trig(y, 0);
      ok('a player\'s own triggers keep the order the game found them in until that player says otherwise', names() === 'X Y Z', names());
      ok('…and with the other player\'s trigger on top, it is the player whose turn it is who may answer', prioSeat() === 0, String(prioSeat())); }
    start(2);
    { const x = rk('X', 0), z = rk('Z', 1), y = rk('Y', 0);
      trig(x, 0); trig(z, 1);
      passPriority(0);
      ok('once somebody has passed, the batch is closed', !G.tb);
      trig(y, 0);
      ok('…so a trigger that comes later goes on top, whoever has it', names() === 'X Z Y', names()); }
    start(2);
    { const x = rk('X', 1), y = rk('Y', 0);
      trig(x, 1); onStackPush(1);
      ok('casting or activating closes the batch as well', !G.tb);
      trig(y, 0);
      ok('…the trigger after it goes on top', names() === 'X Y', names()); }

    // ---------- the question: two upkeep triggers of mine, one of the other player's ----------
    start(2);
    put(spring, 0); put(tome, 0); put(leech, 1);
    G.active = 1; G.phase = 'end'; render(); await wait(60);
    endTurn(); await wait(1000);
    ok('P0\'s upkeep begins with three triggers on the stack: P0\'s two underneath, P1\'s on top', G.active === 0 && phase() === 'upkeep' && seats() === '001', G.active + ' ' + phase() + ' ' + seats() + ' ' + names());
    ok('P0 is asked which of their two triggers happens first', dlg() && /P0: which of your triggers happens first\?/.test($('#ovBox').textContent), $('#ovBox').textContent.slice(0, 90));
    const upper = stackItems()[1].x.abil.srcName.replace('Test ', ''), lower = stackItems()[0].x.abil.srcName.replace('Test ', '');
    ok('the question has a line for each of the two, and none for the other player\'s trigger', rows().length === 2 && !/Leech/.test(rowNames()), rowNames());
    ok('the line at the top is the one that would happen first as things stand, and the lines are numbered', rowNames() === upper + ' ' + lower && rows().map(r => r.querySelector('.tgoN').textContent).join() === '1,2', rowNames() + ' / ' + upper + ' ' + lower);
    ok('each line says what the trigger does', rows().every(r => /you gain 1 life|draw a card/i.test(r.querySelector('.tgoX').textContent)), rows().map(r => r.querySelector('.tgoX').textContent).join(' | '));
    ok('the question cannot be clicked away', ovMust());
    ok('while it is open the button is grey and says who is choosing', nb().disabled && /P0: ordering triggers/.test(nb().textContent), nb().textContent);
    ok('…and so does the line under the stack', /P0\s*is putting their triggers in order/.test($('#stackBox').textContent), $('#stackBox').textContent.slice(-80));
    ok('nobody has priority until the order is chosen', !hasPrio(0) && !hasPrio(1) && waitingOn() && waitingOn().kind === 'ord' && waitingOn().seat === 0, JSON.stringify(waitingOn()));
    ok('…passing is refused', (await doAct2('pass')) === false && (await doAct2('resall')) === false);
    ok('…and so is casting, with the reason', prioGate(1, 'cast that') === false && /P0 is putting their triggers in order/.test(($('#toast') || document.body).textContent), ($('#toast') || { textContent: '' }).textContent);
    await wait(1100);
    ok('nothing resolves while the question is open', stackItems().length === 3 && dlg(), String(stackItems().length));
    ok('the top line has only an arrow down, the bottom one only an arrow up', !mv(0, '-1') && !mv(1, '1') && rowNames() === upper + ' ' + lower, rowNames());
    mv(0, '1');
    ok('the arrow down moves a line down', rowNames() === lower + ' ' + upper, rowNames());
    mv(1, '-1');
    ok('the arrow up moves it back', rowNames() === upper + ' ' + lower, rowNames());
    { let threw = '';
      try {
        const dt = new DataTransfer(), r = rows();
        r[0].dispatchEvent(new DragEvent('dragstart', { bubbles: true, cancelable: true, dataTransfer: dt }));
        r[1].dispatchEvent(new DragEvent('dragover', { bubbles: true, cancelable: true, dataTransfer: dt }));
        r[1].dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: dt }));
      } catch (e) { threw = String(e); }
      ok('a line can be dragged onto another line\'s place', rowNames() === lower + ' ' + upper && !threw, rowNames() + ' ' + threw); }
    await done();
    ok('Done closes the question', !dlg() && $('#overlay').style.display !== 'flex');
    ok('P0\'s two triggers have changed places on the stack; the other player\'s is still on top', names() === upper + ' ' + lower + ' Leech', names());
    ok('the log says in which order they were put', logHas(new RegExp('P0 puts their triggers in order: Test ' + lower + ', then Test ' + upper)), G.log.slice(-2).map(l => l.msg).join(' | '));
    ok('the batch is closed and the game goes on: the player whose turn it is may answer the top trigger', !G.tb && !G.tbd && trigSeat() === -1 && prioSeat() === 0 && !nb().disabled && /Pass priority/.test(nb().textContent), nb().textContent);
    { const l1 = P(1).life, l0 = P(0).life, h0 = P(0).z.hand.length;
      await resolveTop(false);
      ok('the other player\'s trigger happens first', P(1).life === l1 + 1 && P(0).life === l0 && P(0).z.hand.length === h0, P(1).life + ' ' + P(0).life + ' ' + P(0).z.hand.length);
      await resolveTop(false);
      const lifeFirst = lower === 'Spring';
      ok('then the one P0 put first (' + lower + ')', lifeFirst ? P(0).life === l0 + 1 && P(0).z.hand.length === h0 : P(0).life === l0 && P(0).z.hand.length === h0 + 1, P(0).life + ' ' + P(0).z.hand.length);
      await resolveTop(false);
      ok('then the other one', P(0).life === l0 + 1 && P(0).z.hand.length === h0 + 1 && !stackItems().length, P(0).life + ' ' + P(0).z.hand.length); }

    // ---------- the same ability several times is one line ----------
    start(2);
    { const bs = [put(bell, 0), put(bell, 0), put(bell, 0)];
      for (const b of bs) trig(b, 0);
      await wait(700);
      ok('the same ability of three cards with one name is no choice: nobody is asked', !dlg() && trigSeat() === -1 && stackItems().length === 3); }
    start(2);
    { const bs = [put(bell, 0), put(bell, 0), put(bell, 0)], a = rk('A', 0);
      trig(bs[0], 0); trig(bs[1], 0); trig(a, 0, 'Draw a card.'); trig(bs[2], 0);
      await wait(700);
      ok('three of one and one of another: two lines, the three together as "×3"', dlg() && rows().length === 2 && /×3/.test(rows().find(r => /Bell/.test(r.textContent)).textContent) && !/×/.test(rows().find(r => /Rock A/.test(r.textContent)).textContent), rows().map(r => r.textContent).join(' | '));
      const first = rowNames().split(' ')[0];
      if (first === 'Bell') mv(0, '1');
      await done();
      ok('put the single one first and it lies on top, the three under it', names() === 'Bell Bell Bell A', names());
      ok('…and the log counts them', logHas(/P0 puts their triggers in order: Test Rock A, then Test Bell ×3/), G.log.slice(-1)[0].msg); }

    // ---------- the box unticked ----------
    start(2); $('#trigAsk').checked = false;
    { const a = rk('A', 0), b = rk('B', 0);
      trig(a, 0); trig(b, 0, 'Draw a card.');
      await wait(700);
      ok('with the box unticked nobody is asked: the triggers stay as the game found them', !dlg() && names() === 'A B' && trigSeat() === -1, names()); }

    // ---------- "Don't ask me again" ----------
    start(2);
    { const a = rk('A', 0), b = rk('B', 0);
      trig(a, 0); trig(b, 0, 'Draw a card.');
      await wait(700);
      ok('with the box ticked again the question is back', dlg() && rowNames() === 'B A', rowNames());
      $('#tgoNo').checked = true; mv(0, '1'); await done();
      ok('"Don\'t ask me again" still puts these in the order chosen', names() === 'B A', names());
      ok('…and unticks the box in the game menu', !$('#trigAsk').checked);
      for (let i = 0; i < 2; i++) await resolveTop(false);
      trig(a, 0); trig(b, 0, 'Draw a card.');
      await wait(700);
      ok('…so the next time nothing is asked', !dlg() && names() === 'A B', names()); }

    // ---------- bots are not asked ----------
    start(2, [1]);
    { const a = rk('A', 1), b = rk('B', 1), c = rk('C', 0);
      trig(a, 1); trig(b, 1, 'Draw a card.'); trig(c, 0);
      await wait(700);
      ok('a bot with two triggers is not asked, and I am not asked for it', !dlg() && trigSeat() === -1 && names() === 'C A B', names()); }

    // ---------- two people, two triggers each ----------
    start(2); G.active = 1;
    { const a = rk('A', 0), b = rk('B', 0), c = rk('C', 1), d = rk('D', 1);
      trig(a, 0); trig(c, 1); trig(b, 0, 'Draw a card.'); trig(d, 1, 'Draw a card.');
      ok('on P1\'s turn P1\'s two lie under P0\'s two', names() === 'C D A B', names());
      await wait(700);
      ok('the player whose turn it is chooses first', dlg() && /P1: which of your triggers/.test($('#ovBox').textContent) && rowNames() === 'D C', $('#ovBox').textContent.slice(0, 40) + ' / ' + rowNames());
      await done();
      ok('leaving the lines as they are leaves the stack as it is', names() === 'C D A B' && (G.tbd || []).join() === '1', names() + ' / ' + (G.tbd || []).join());
      await wait(700);
      ok('then the other player is asked about theirs', dlg() && /P0: which of your triggers/.test($('#ovBox').textContent) && rowNames() === 'B A', $('#ovBox').textContent.slice(0, 40) + ' / ' + rowNames());
      mv(0, '1'); await done();
      ok('each player\'s choice moves only their own triggers', names() === 'C D B A' && !G.tb && !G.tbd, names());
      await wait(700);
      ok('nobody is asked twice', !dlg()); }

    // ---------- the turn timer, and a question that is out of date ----------
    start(2);
    { const a = rk('A', 0), b = rk('B', 0);
      trig(a, 0); trig(b, 0, 'Draw a card.');
      await wait(700);
      const had = dlg();
      trigSkip(0);                                        // what the host's clock does when their time has run out
      await wait(700);
      ok('when the time runs out on the player who is choosing, the question goes away and the triggers stay as they were', had && !dlg() && $('#overlay').style.display !== 'flex' && names() === 'A B' && !logHas(/puts their triggers in order/), names()); }
    start(2);
    { const a = rk('A', 0), b = rk('B', 0);
      trig(a, 0); trig(b, 0, 'Draw a card.');
      await wait(700);
      const had = dlg();
      start(2); await wait(700);
      ok('a question left over from a game that is gone is taken away', had && !dlg() && $('#overlay').style.display !== 'flex' && !TRIG_Q); }

    // ---------- another computer's player ----------
    start(2); seatAs(0);
    { const a = rk('A', 1), b = rk('B', 1);
      trig(a, 1); trig(b, 1, 'Draw a card.');
      render();
      ok('online, when the other player has two triggers my screen waits for them', trigSeat() === 1 && trigTick() === true && !dlg());
      ok('…and says so on the grey button', nb().disabled && /P1: ordering triggers/.test(nb().textContent), nb().textContent);
      ok('…I cannot act meanwhile', !hasPrio(0) && prioGate(0, 'cast that') === false);
      P(1).pf = { os: 1, to: 0 };
      ok('if they have unticked their box, nobody waits', trigSeat() === -1);
      delete P(1).pf;
      seatAs(1); render();
      ok('on their own screen they are asked', trigTick() === true && dlg() && /P1: which of your triggers/.test($('#ovBox').textContent));
      mv(0, '1'); await done();
      ok('…and their answer is put on the stack', names() === 'B A' && !G.tb, names());
      $('#trigAsk').checked = false; render();
      ok('unticking the box is written to my seat, so every screen knows', !!P(1).pf && P(1).pf.to === 0, JSON.stringify(P(1).pf || null));
      $('#trigAsk').checked = true; render();
      ok('…and ticking it again takes that away', !P(1).pf || P(1).pf.to == null, JSON.stringify(P(1).pf || null));
      seatAs(null); }
    start(2);
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
