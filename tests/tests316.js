// Two players in a real room (two tabs of one browser): a person with nothing they could do is not asked for anything.
// Attacked with no creature that could block: no "Done blocking", no "Pass to damage", the combat goes on by itself in both
// tabs. With a creature that could block they are asked on their own screen, once. With only mana to spend on nothing
// (a rock, a Treasure, a Signet) they pass a spell by themselves; with an instant and a land for it the game waits for them.
//   bash run-server.sh tests316.js
// (eval and W() below run pieces of this file, fixed text, in this test page and in its second tab, as tests140 does: nothing from outside.)
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const until = async (fn, ms = 15000) => { for (let t = 0; t < ms; t += 100) { try { if (fn()) return true; } catch { } await wait(100); } return false; };
  confirmBox = async () => true;
  try {
    if (!LOCAL) { ok('this suite needs the server: bash run-server.sh tests316.js', true); throw 0; }
    try { localStorage.removeItem('at-profiles'); sessionStorage.clear(); } catch { }
    PROF = { list: [], cur: null }; PROF_SEEN.clear(); renderProfChip();
    // a deck of Forests and an instant that costs {G}: whoever has a land out and the instant in hand could always cast something
    // Forests and creature cards only: nobody can ever cast anything at instant speed unless the test hands it to them
    const DECK = `(() => { const mk = (id, name, type, mana, text, pt) => ({ id, name, mana, cmc: 0, type, text, pt: pt || '', loy: '', img: '', sm: '', back: '' });
      const c = mk('tst-forest', 'Forest', 'Basic Land — Forest', '', '({T}: Add {G}.)'), b = mk('tst-bear', 'Test Bear', 'Creature — Bear', '{1}{G}', '', '2/2');
      Cards.add([c, b, mk('tst-rock', 'Test Rock', 'Artifact', '{1}', '{T}: Add {C}{C}.'), mk('tst-treasure', 'Treasure', 'Token Artifact — Treasure', '', '{T}, Sacrifice this artifact: Add one mana of any color.'),
        mk('tst-signet', 'Test Signet', 'Artifact', '{2}', '{1}, {T}: Add {G}{U}.'), mk('tst-sip', 'Test Sip', 'Instant', '{G}', 'You gain 2 life.')]);
      if (!decks.some(d => d.name === 'Test deck')) { const d = newDeck('Test deck', 'casual'); d.cards = [{ id: c.id, n: 24, cmdr: false }, { id: b.id, n: 16, cmdr: false }]; if (!decks.includes(d)) decks.push(d); } })()`;
    const MAKE = n => `(async () => { confirmBox = async () => true; const pr = profEdit(null); $('#peName').value = '${n}'; $('#peOk').click(); await pr; })()`;

    // ---- tab one: Mike makes a room ----
    await wait(800);
    await eval(MAKE('Mike')); eval(DECK);
    ok('tab one is Mike', me() && me().name === 'Mike');
    G = null; showTab('play'); renderSetup(); await wait(100);
    $('#onCreate').click();
    ok('Mike opens a room', await until(() => NET && NET.data && NET.data.lobby, 40000), 'toast: ' + $('#toast').textContent);
    const code = NET.room;

    // ---- tab two: the same browser, opened with ?player=2 ----
    const fr = document.createElement('iframe'); fr.style.cssText = 'width:1200px;height:800px';
    fr.src = '/?player=2'; document.body.appendChild(fr);
    await new Promise(r => { fr.onload = r; });
    const w = fr.contentWindow, W = code => w.eval(code);
    ok('the second tab loads', await until(() => W('typeof profLoad') === 'function' && W('TAB_AS') === '2'));
    await wait(1200);
    ok('it does not start out as Mike', W('me()') === null, String(W('me() && me().name')));
    await W(MAKE('Helda')); W(DECK);
    ok('the second tab signs in as Helda', W('me().name') === 'Helda');
    ok('and the first tab is still Mike', me().name === 'Mike');
    ok('the browser\'s remembered profile is still Mike', JSON.parse(localStorage.getItem('at-profiles')).cur === me().id);
    ok('the two tabs have different room identities', W('clientId()') !== clientId());
    profSave();
    ok('tab one saving does not wipe out the profile made in tab two', JSON.parse(localStorage.getItem('at-profiles')).list.some(p => p.name === 'Helda'));
    w.location.reload(); await new Promise(r => { fr.onload = r; }); await until(() => W('typeof profLoad') === 'function'); await wait(1200);
    ok('reloading the second tab keeps it as Helda', W('me() && me().name') === 'Helda', String(W('me() && me().name')));
    W(DECK); W('confirmBox = async () => true');

    // ---- Helda joins with the code ----
    W(`showTab('play'); renderSetup()`); await wait(200);
    W(`$('#joinCode').value = '${code}'; $('#joinBtn').click()`);
    ok('Helda sees the room', await until(() => W(`!!NET && NET.room === '${code}' && !!$('#jJoin')`)), W(`$('#setup').textContent.slice(0, 90)`));
    W(`$('#jJoin').click()`);
    ok('and takes a seat of her own', await until(() => NET.data.lobby.seats.length === 2), JSON.stringify(NET.data.lobby.seats.map(s => s.name)));
    const seats = NET.data.lobby.seats;
    ok('the room holds two different players', seats.length === 2 && seats[0].cid !== seats[1].cid && seats[0].name === 'Mike' && seats[1].name === 'Helda', JSON.stringify(seats.map(s => s.name)));
    ok('only the host can start', !!$('#jStart') && !W(`!!$('#jStart')`));

    // ---- the game ----
    await wait(700);
    $('#jStart').click();
    ok('the game starts in both tabs', await until(() => G && G.online && G.players.length === 2 && W('!!G && G.online && G.players.length === 2')), 'tab1 ' + !!G + ' tab2 ' + W('!!G'));
    ok('Mike is seat 0 and Helda is seat 1', NET.me === 0 && W('NET.me') === 1, NET.me + '/' + W('NET.me'));
    ok('each sees their own hand', G.viewHand === 0 || mySeat() === 0, String(mySeat()));
    // opening hands: each keeps in their own tab
    for (let i = 0; i < 40 && (mullPending() || W('mullPending()')); i++) {
      if ($('#mlKeep')) $('#mlKeep').click();
      W(`$('#mlKeep') && $('#mlKeep').click()`);
      await wait(400);
    }
    ok('both keep their opening hands', await until(() => !mullPending() && !W('mullPending()')), 'tab1 ' + mullPending() + ' tab2 ' + W('mullPending()'));

    // ---- who attacks: whoever has the first turn. Everything a player does is done in their own tab ----
    const calm = () => !NET.busy && !NET.dirty && W('!NET.busy && !NET.dirty') && G.seq === W('G.seq');
    $('#autoStep').checked = false; W("$('#autoStep').checked = false");      // nothing walks on while the table is being laid
    ok('the first turn reaches a main phase in both tabs', await until(() => /^main/.test(phase()) && /^main/.test(W('phase()')) && G.active === W('G.active') && !stackItems().length && calm(), 15000), phase() + ' / ' + W('phase()'));
    const A = G.active, D = 1 - A, at = (seat, code) => seat === 0 ? eval(code) : W(code), both = code => eval(code) === true && W(code) === true;
    const WATCH = "window.__btn = new Set(); window.__toasts = new Set(); setInterval(() => { try { const b = $('#nextBtn'); if (b) window.__btn.add((b.disabled ? '(grey) ' : '') + b.textContent); const t = $('#toast'); if (t && t.textContent) window.__toasts.add(t.textContent); } catch (e) { } }, 60); $('#toast').textContent = '';";      // (what a toast said earlier, while the hands were kept, stays in the page: only what is said from here on counts)
    eval(WATCH); W(WATCH);
    // cards are made in this tab only (the host's), so the two tabs never hand out the same number twice
    const mkOn = (id, seat, zone = 'battlefield') => { const y = inst(Cards.byId.get(id), seat); y.sick = false; G.players[seat].z[zone].push(y); return y; };
    const inBoth = (seat, zone, n) => until(() => G.players[seat].z[zone].length === n && W(`G.players[${seat}].z.${zone}.length`) === n && calm(), 8000);
    const hand0 = G.players[A].z.hand.length;
    let atk = mkOn('tst-bear', A); mkOn('tst-forest', A, 'hand'); render();      // a land to play: the attacker's main phases never run away
    ok('the attacker has a creature, in both tabs', await inBoth(A, 'battlefield', 1) && await inBoth(A, 'hand', hand0 + 1));
    ok('the defender has no permanent and only lands and creature cards in hand', G.players[D].z.battlefield.length === 0 && G.players[D].z.hand.every(x => /Land|Creature/.test(x.card.type)));
    const attack = async () => {
      at(A, 'nextPhase(); render()');
      if (!await until(() => both("phase() === 'attack'") && calm(), 8000)) return false;
      await at(A, `toggleAttack(findInst(${JSON.stringify(atk.uid)}).x, ${A}, ${D})`);
      at(A, "nextPhase(); render(); $('#autoStep').checked = true");
      return until(() => at(A, "phase() !== 'attack'"), 5000);
    };
    const life0 = G.players[D].life, lifeD = () => [G.players[D].life, W(`G.players[${D}].life`)].join('/');

    // ---- attacked with nothing to block with and nothing to cast ----
    ok('the attack is declared', await attack(), at(A, 'phase()'));
    ok('nobody is waited for, in either tab', blockWaiters().length === 0 && W('blockWaiters().length') === 0 && dmgPeople().length === 0, blockWaiters().join() + ' / ' + W('blockWaiters().join()'));
    ok('the combat goes on by itself: the damage lands in both tabs', await until(() => lifeD() === (life0 - 2) + '/' + (life0 - 2), 12000), lifeD());
    ok('the defender was never asked: their button never said "Done blocking" or "Pass to damage"', !at(D, "[...window.__btn].some(t => /Done blocking|Pass to damage/.test(t))"), at(D, "[...window.__btn].join(' | ')"));
    ok('nor was the attacker asked to pass to damage', !at(A, "[...window.__btn].some(t => /Pass to damage/.test(t))"), at(A, "[...window.__btn].join(' | ')"));
    ok('the log has no "done blocking" and nobody "passes to combat damage"', !G.log.some(e => /is done blocking|passes to combat damage/.test(e.msg)) && !W("G.log.some(e => /is done blocking|passes to combat damage/.test(e.msg))"), G.log.slice(-5).map(e => e.msg).join(' | '));
    ok('both tabs come to the second main phase', await until(() => both("phase() === 'main2'") && calm(), 10000), phase() + ' / ' + W('phase()'));

    // ---- a second combat: now the defender has a creature that could block ----
    at(A, "$('#autoStep').checked = false");
    atk = mkOn('tst-bear', A); mkOn('tst-bear', D); G.extraCombat = 1; render();
    ok('the defender has a creature now, in both tabs', await inBoth(D, 'battlefield', 1) && await inBoth(A, 'battlefield', 2));
    ok('the second attack is declared', await attack(), at(A, 'phase()'));
    ok('the defender is asked on their own screen', await until(() => /Done blocking/.test(at(D, "$('#nextBtn').textContent")) && !at(D, "$('#nextBtn').disabled"), 10000), at(D, "$('#nextBtn').textContent"));
    ok('both tabs agree who is waited for', blockWaiters().join() === String(D) && W('blockWaiters().join()') === String(D), blockWaiters().join() + ' / ' + W('blockWaiters().join()'));
    await wait(2500);
    ok('the game waits for them: still the block step, no damage yet', both("phase() === 'block'") && lifeD() === (life0 - 2) + '/' + (life0 - 2), phase() + ' ' + lifeD());
    at(D, "$('#nextBtn').click()");
    ok('after "Done blocking" (no block) the damage comes by itself, in both tabs', await until(() => lifeD() === (life0 - 4) + '/' + (life0 - 4), 12000), lifeD());
    ok('they were done blocking once, and nobody passed to damage: there was nothing anybody could cast', G.log.filter(e => /is done blocking/.test(e.msg)).length === 1 && !G.log.some(e => /passes to combat damage/.test(e.msg)), G.log.slice(-6).map(e => e.msg).join(' | '));
    ok('…no "Pass to damage" on either button', !at(D, "[...window.__btn].some(t => /Pass to damage/.test(t))") && !at(A, "[...window.__btn].some(t => /Pass to damage/.test(t))"));
    ok('both tabs are back in the second main phase', await until(() => both("phase() === 'main2'") && !stackItems().length && calm(), 10000), phase() + ' / ' + W('phase()'));

    // ---- something on the stack: mana with nothing to spend it on is no reason to stop ----
    at(A, "$('#autoStep').checked = false");
    for (const id of ['tst-rock', 'tst-treasure', 'tst-signet']) mkOn(id, D);
    render();
    ok('the defender has a mana rock, a Treasure and a Signet, in both tabs', await inBoth(D, 'battlefield', 4));
    const lifeA = G.players[A].life, lifeAs = () => [G.players[A].life, W(`G.players[${A}].life`)].join('/');
    const trigger = () => { pushAbility(atk, A, 'You gain 1 life.', { kind: 'trig', ctx: {} }); render(); };
    trigger();
    ok('the trigger resolves by itself in both tabs: the other person passes without being asked', await until(() => !stackItems().length && !W('stackItems().length') && lifeAs() === (lifeA + 1) + '/' + (lifeA + 1), 12000), stackItems().length + ' ' + lifeAs());
    ok('nobody pressed "pass": the log has no "passes priority"', !G.log.some(e => /passes priority|passes until/.test(e.msg)), G.log.slice(-5).map(e => e.msg).join(' | '));

    // ---- CONTROL: with an instant and a land for it the game waits for them ----
    mkOn('tst-forest', D); mkOn('tst-sip', D, 'hand'); render();
    ok('the defender has a land and an instant, in both tabs', await inBoth(D, 'battlefield', 5));
    await wait(600);
    trigger();
    ok('now they are asked on their own screen', await until(() => at(D, `$('#nextBtn').dataset.act === 'pass' && !$('#nextBtn').disabled && stackItems().length === 1 && prioSeat() === ${D}`), 10000), at(D, "$('#nextBtn').textContent + ' ' + prioSeat()"));
    await wait(2500);
    ok('…and the game waits for them in both tabs', stackItems().length === 1 && W('stackItems().length') === 1 && lifeAs() === (lifeA + 1) + '/' + (lifeA + 1), stackItems().length + ' ' + lifeAs());
    at(D, "$('#nextBtn').click()");
    ok('they pass with their button, and it resolves', await until(() => !stackItems().length && !W('stackItems().length') && lifeAs() === (lifeA + 2) + '/' + (lifeA + 2), 12000), stackItems().length + ' ' + lifeAs());

    ok('both tabs still agree where the game is', await until(() => G.turn === W('G.turn') && G.active === W('G.active') && phase() === W('phase()') && calm(), 8000), G.turn + ' ' + G.active + ' ' + phase() + ' / ' + W('G.turn') + ' ' + W('G.active') + ' ' + W('phase()'));
    ok('no "moved at the same moment" in either tab, at any time', ![...window.__toasts].some(t => /moved at the same moment/.test(t)) && !W("[...window.__toasts].some(t => /moved at the same moment/.test(t))"), [...window.__toasts].join(' | ') + ' // ' + W("[...window.__toasts].join(' | ')"));
    netLeave(); W('netLeave()');
    try { localStorage.removeItem('at-profiles'); } catch { }
  } catch (e) { if (e !== 0) out.push('EXCEPTION ' + (e && e.message) + '\n' + ((e && e.stack) || '')); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.concat(window.__errs.map(e => 'ERROR ' + e)).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 2500));
