// Two players in a real room (two tabs of one browser): choosing targets. The spell being aimed is shown on the stack at its
// own screen only, with the button saying Cancel; nothing is sent until it is cast; the other screen then sees it with its
// arrows. A trigger whose target is chosen as it resolves asks its own player with a lit button. And a target that is asked
// of the player at the other screen arrives there with a button that says what a press does.
//   bash run-server.sh tests318.js
// (eval and W() below run pieces of this file, fixed text, in this test page and in its second tab, as tests140 does: nothing from outside.)
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const until = async (fn, ms = 15000) => { for (let t = 0; t < ms; t += 100) { try { if (fn()) return true; } catch { } await wait(100); } return false; };
  confirmBox = async () => true;
  try {
    if (!LOCAL) { ok('this suite needs the server: bash run-server.sh tests318.js', true); throw 0; }
    try { localStorage.removeItem('at-profiles'); sessionStorage.clear(); } catch { }
    PROF = { list: [], cur: null }; PROF_SEEN.clear(); renderProfChip();
    // Forests and creature cards only; the spells of this test are handed out by the test itself
    const DECK = `(() => { const mk = (id, name, type, mana, text, pt) => ({ id, name, mana, cmc: 0, type, text, pt: pt || '', loy: '', img: '', sm: '', back: '' });
      const c = mk('tst-forest', 'Forest', 'Basic Land — Forest', '', '({T}: Add {G}.)'), b = mk('tst-bear', 'Test Bear', 'Creature — Bear', '{1}{G}', '', '2/2');
      Cards.add([c, b, mk('tst-twin', 'Test Twin Doom', 'Sorcery', '{G}', 'Destroy two target creatures.'), mk('tst-shocker', 'Test Shocker', 'Creature — Wizard', '{G}', 'When this creature enters, it deals 2 damage to any target.', '1/1')]);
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
    window.__listTargets = false;      // targets are chosen on the table in both tabs, the way players do it (the second tab does so anyway)
    const seqs = () => G.seq + '/' + W('G.seq');
    const card = x => `document.querySelector('#boards .ci[data-uid="${x.uid}"]')`;
    const arrowsAre = n => `(drawArrows(), document.querySelectorAll('#arrowLayer polygon').length) === ${n}`;
    // three lands and a creature for the player whose turn it is, three creatures for the other one
    for (let i = 0; i < 3; i++) mkOn('tst-forest', A);
    mkOn('tst-bear', A); const b1 = mkOn('tst-bear', D), b2 = mkOn('tst-bear', D), b3 = mkOn('tst-bear', D);
    const hand0 = G.players[A].z.hand.length;
    const twin = mkOn('tst-twin', A, 'hand'), shock = mkOn('tst-shocker', A, 'hand'); render();
    ok('the table is laid in both tabs', await inBoth(D, 'battlefield', 3) && await inBoth(A, 'battlefield', 4) && await inBoth(A, 'hand', hand0 + 2));

    // ---- a spell with two targets, cast at its own screen ----
    const seq0 = G.seq;
    at(A, `window.__pc = playCard(findInst(${twin.uid})); 0`);
    ok('a spell with two targets: its own screen shows it on the stack, and the button says Cancel', await until(() => at(A, "!!TGT && !!document.querySelector('#stackBox .stkc.pend') && /Cancel/.test($('#nextBtn').textContent) && !$('#nextBtn').disabled && !$('#nextBtn').classList.contains('waiting')"), 8000), at(A, "$('#nextBtn').textContent"));
    at(A, card(b1) + '.click()'); await wait(800);
    ok('…the first target is marked there, with an arrow from the spell', at(A, `!!TGT && ${card(b1)}.classList.contains('tgsel') && ${arrowsAre(1)}`) === true);
    ok('…and the other screen sees none of it: nothing on the stack, no mark, no question, nothing sent', at(D, "!stackItems().length && !document.querySelector('.stkc.pend') && !document.querySelector('.tgsel') && !TGT") === true && G.seq === seq0 && W('G.seq') === seq0, seqs() + ' was ' + seq0);
    at(A, card(b1) + '.click()'); await wait(400);
    ok('…a click on it takes it back', at(A, `!!TGT && !${card(b1)}.classList.contains('tgsel') && ${arrowsAre(0)}`) === true);
    at(A, card(b1) + '.click()'); await wait(400); at(A, card(b2) + '.click()'); await wait(600);
    ok('with both chosen it waits for the button, which says Done, and still nothing is sent', at(A, `!!TGT && /Done: 2 targets/.test($('#nextBtn').textContent) && !$('#nextBtn').disabled && ${card(b1)}.classList.contains('tgsel') && ${card(b2)}.classList.contains('tgsel') && ${arrowsAre(2)}`) === true && at(D, "!stackItems().length && !TGT && !document.querySelector('.tgsel')") === true && G.seq === seq0 && W('G.seq') === seq0, at(A, "$('#nextBtn').textContent") + ' ' + seqs() + ' was ' + seq0);
    at(A, "$('#nextBtn').click()");
    ok('Done casts it: on the stack in both tabs with both targets, or resolved already', await until(() => (both(`stackItems().length === 1 && JSON.stringify((stackItems()[0].x.tg || []).map(t => t.uid)) === '${JSON.stringify([b1.uid, b2.uid])}'`) || both(`!stackItems().length && G.players[${D}].z.battlefield.length === 1`)) && calm(), 12000), seqs() + ' stack ' + stackItems().length);
    ok('it resolves: both creatures are gone in both tabs, the third is left', await until(() => both(`!stackItems().length && G.players[${D}].z.battlefield.length === 1 && G.players[${D}].z.battlefield[0].uid === ${b3.uid}`) && calm(), 15000), G.players[D].z.battlefield.length + ' / ' + W(`G.players[${D}].z.battlefield.length`));
    ok('…and nothing of the choosing is left on either screen', both("!TGT && !document.querySelector('.tgsel') && !document.querySelector('.stkc.pend') && !asking()"));

    // ---- a trigger whose target is chosen as it resolves ----
    at(A, `window.__pc = playCard(findInst(${shock.uid})); 0`);
    ok('a trigger that needs a target: its player is asked on their own screen, with a lit button that says to choose', await until(() => at(A, "!!TGT && /Choose a target/.test($('#nextBtn').textContent) && !$('#nextBtn').disabled && !$('#nextBtn').classList.contains('waiting')"), 25000), at(A, "$('#nextBtn').textContent + ' / stack ' + stackItems().length + ' / TGT ' + !!TGT"));
    ok('…the other player is not', at(D, '!TGT') === true);
    at(A, card(b3) + '.click()');
    ok('the click is the target: the trigger resolves and the creature dies in both tabs', await until(() => both(`!stackItems().length && G.players[${D}].z.battlefield.length === 0`) && calm(), 15000), G.players[D].z.battlefield.length + ' / ' + W(`G.players[${D}].z.battlefield.length`));

    // ---- a target asked of the player at the other screen (a question that travels through the room) ----
    const c1 = mkOn('tst-bear', D), c2 = mkOn('tst-bear', D); render();
    ok('two new creatures, in both tabs', await inBoth(D, 'battlefield', 2));
    const ask = (must, opt) => at(A, `window.__far = 'waiting'; qTarget(${D}, 'Test: choose a creature', [{ k: 'perm', uid: ${c1.uid}, p: ${D} }, { k: 'perm', uid: ${c2.uid}, p: ${D} }], undefined, ${must}, { opt: ${opt}, cast: false }).then(v => { window.__far = v; }); 0`);
    ask(true, false);
    ok('a needed target: the button of the player who is asked is lit and says to choose', await until(() => at(D, "!!TGT && /Choose a target/.test($('#nextBtn').textContent) && !$('#nextBtn').disabled && !$('#nextBtn').classList.contains('waiting')"), 15000), at(D, "$('#nextBtn').textContent + ' / TGT ' + !!TGT"));
    at(D, card(c2) + '.click()');
    ok('…and their click answers it', await until(() => at(A, `!!window.__far && window.__far.uid === ${c2.uid}`) === true, 12000), at(A, 'JSON.stringify(window.__far)'));
    await until(() => calm() && at(D, '!TGT') === true && !farBusy() && !W('farBusy()'), 8000);
    ask(false, true);
    ok('an optional one: their button says "No target"', await until(() => at(D, "!!TGT && /No target/.test($('#nextBtn').textContent) && !$('#nextBtn').disabled"), 15000), at(D, "$('#nextBtn').textContent + ' / TGT ' + !!TGT"));
    at(D, "$('#nextBtn').click()");
    ok('…and a press answers "none"', await until(() => at(A, 'window.__far === null') === true, 12000), at(A, 'JSON.stringify(window.__far)'));

    ok('…and the one who answered is not told to wait for a player who is choosing', at(D, "[...window.__toasts].some(t => /One moment/.test(t))") === false, at(D, "[...window.__toasts].join(' | ')"));
    ok('both tabs still agree where the game is', await until(() => G.turn === W('G.turn') && G.active === W('G.active') && phase() === W('phase()') && calm(), 8000), G.turn + ' ' + G.active + ' ' + phase() + ' / ' + W('G.turn') + ' ' + W('G.active') + ' ' + W('phase()'));
    ok('no "moved at the same moment" in either tab, at any time', ![...window.__toasts].some(t => /moved at the same moment/.test(t)) && !W("[...window.__toasts].some(t => /moved at the same moment/.test(t))"), [...window.__toasts].join(' | ') + ' // ' + W("[...window.__toasts].join(' | ')"));
    netLeave(); W('netLeave()');
    try { localStorage.removeItem('at-profiles'); } catch { }
  } catch (e) { if (e !== 0) out.push('EXCEPTION ' + (e && e.message) + '\n' + ((e && e.stack) || '')); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.concat(window.__errs.map(e => 'ERROR ' + e)).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 2500));
