// Three at the table in a real room (two tabs of one browser and a bot): the opening hand is seven cards for everybody.
// Whoever goes first draws for the first turn when all hands are kept, once, at their own screen, also when somebody at
// another screen was the last to keep. It was dealt with the opening hand, whose box then said "8 cards".
//   bash run-server.sh tests330.js
// (eval and W() below run pieces of this file, fixed text, in this test page and in its second tab, as tests140 does: nothing from outside.)
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const until = async (fn, ms = 15000) => { for (let t = 0; t < ms; t += 100) { try { if (fn()) return true; } catch { } await wait(100); } return false; };
  confirmBox = async () => true;
  try {
    if (!LOCAL) { ok('this suite needs the server: bash run-server.sh tests330.js', true); throw 0; }
    try { localStorage.removeItem('at-profiles'); sessionStorage.clear(); } catch { }
    PROF = { list: [], cur: null }; PROF_SEEN.clear(); renderProfChip();
    const DECK = `(() => { const mk = (id, name, type, mana, text, pt) => ({ id, name, mana, cmc: 0, type, text, pt: pt || '', loy: '', img: '', sm: '', back: '' });
      const c = mk('tst-forest', 'Forest', 'Basic Land — Forest', '', '({T}: Add {G}.)'), b = mk('tst-bear', 'Test Bear', 'Creature — Bear', '{1}{G}', '', '2/2');
      Cards.add([c, b]);
      if (!decks.some(d => d.name === 'Test deck')) { const d = newDeck('Test deck', 'casual'); d.cards = [{ id: c.id, n: 24, cmdr: false }, { id: b.id, n: 16, cmdr: false }]; if (!decks.includes(d)) decks.push(d); } })()`;
    const MAKE = n => `(async () => { confirmBox = async () => true; const pr = profEdit(null); $('#peName').value = '${n}'; $('#peOk').click(); await pr; })()`;

    // ---- tab one: Mike makes a room ----
    await wait(800);
    await eval(MAKE('Mike')); eval(DECK);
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
    await W(MAKE('Helda')); W(DECK); W('confirmBox = async () => true');
    W(`showTab('play'); renderSetup()`); await wait(200);
    W(`$('#joinCode').value = '${code}'; $('#joinBtn').click()`);
    ok('Helda sees the room', await until(() => W(`!!NET && NET.room === '${code}' && !!$('#jJoin')`)), W(`$('#setup').textContent.slice(0, 90)`));
    W(`$('#jJoin').click()`);
    ok('and takes a seat of her own', await until(() => NET.data.lobby.seats.length === 2), JSON.stringify(NET.data.lobby.seats.map(s => s.name)));
    await until(() => !!$('#jAddBot'));
    $('#jAddBot').click();
    ok('Mike adds a bot: three at the table', await until(() => NET.data.lobby.seats.length === 3 && NET.data.lobby.seats[2].bot), JSON.stringify(NET.data.lobby.seats.map(s => s.name)));

    // ---- the game ----
    await wait(700);
    $('#jStart').click();
    ok('the game starts in both tabs', await until(() => G && G.online && G.players.length === 3 && W('!!G && G.online && G.players.length === 3')), 'tab1 ' + !!G + ' tab2 ' + W('!!G'));
    ok('Mike is seat 0 and goes first, Helda is seat 1', NET.me === 0 && W('NET.me') === 1 && G.active === 0, NET.me + '/' + W('NET.me') + ' active ' + G.active);
    $('#autoStep').checked = false; W("$('#autoStep').checked = false");      // the turn stays where it is: only the first draw is looked at
    const WATCH = "window.__toasts = new Set(); setInterval(() => { try { const t = $('#toast'); if (t && t.textContent) window.__toasts.add(t.textContent); } catch (e) { } }, 60); $('#toast').textContent = '';";
    eval(WATCH); W(WATCH);
    const HANDS = "G.players.map(p => p.z.hand.length).join(',')", FIRSTN = "G.log.filter(l => /draws for (?:the|their) first turn/.test(l.msg)).length";
    const hands = () => eval(HANDS) + ' / ' + W(HANDS);
    const calm = () => !NET.busy && !NET.dirty && W('!NET.busy && !NET.dirty') && G.seq === W('G.seq');
    ok('everybody is dealt seven cards, at both screens', eval(HANDS) === '7,7,7' && W(HANDS) === '7,7,7', hands());
    ok('the box of Mike, who goes first, says 7 cards', await until(() => $('#overlay').style.display === 'flex' && /your opening hand ?7 cards/.test($('#overlay').textContent.replace(/\s+/g, ' '))), $('#overlay').textContent.replace(/\s+/g, ' ').slice(0, 60));
    ok('…and so does Helda\'s', await until(() => W("$('#overlay').style.display === 'flex' && /your opening hand ?7 cards/.test($('#overlay').textContent.replace(/\\s+/g, ' '))")), W("$('#overlay').textContent.replace(/\\s+/g, ' ').slice(0, 60)"));

    // Mike keeps first: his draw has to wait for Helda
    $('#mlKeep').click();
    ok('Mike keeps, and Helda\'s screen sees it', await until(() => W("!!G.mull && G.mull[0] === 'keep'") && G.mull[0] === 'keep'), JSON.stringify(G.mull) + ' / ' + W('JSON.stringify(G.mull)'));
    await wait(1500);
    ok('Helda has not kept yet: Mike has drawn nothing', eval(HANDS) === '7,7,7' && W(HANDS) === '7,7,7' && eval(FIRSTN) === 0 && W(FIRSTN) === 0, hands());
    W("$('#mlKeep').click()");
    ok('Helda keeps: all hands are kept at both screens', await until(() => !mullPending() && !W('mullPending()')), 'tab1 ' + mullPending() + ' tab2 ' + W('mullPending()'));
    ok('Mike draws for the first turn, and both screens see it', await until(() => eval(HANDS) === '8,7,7' && W(HANDS) === '8,7,7', 12000), hands());
    await wait(2500); await until(calm, 8000);
    ok('…one card, once: the hands stay 8, 7 and 7 at both screens', eval(HANDS) === '8,7,7' && W(HANDS) === '8,7,7' && eval(FIRSTN) === 1 && W(FIRSTN) === 1, hands() + ' said ' + eval(FIRSTN) + '/' + W(FIRSTN));
    ok('…it is still Mike\'s first main phase', G.active === 0 && phase() === 'main1' && W('G.active') === 0 && W('phase()') === 'main1', G.active + ' ' + phase() + ' / ' + W('G.active') + ' ' + W('phase()'));
    ok('no "moved at the same moment" in either tab', ![...window.__toasts].some(t => /moved at the same moment/.test(t)) && !W("[...window.__toasts].some(t => /moved at the same moment/.test(t))"), [...window.__toasts].join(' | ') + ' // ' + W("[...window.__toasts].join(' | ')"));
    netLeave(); W('netLeave()');
    try { localStorage.removeItem('at-profiles'); } catch { }
  } catch (e) { if (e !== 0) out.push('EXCEPTION ' + (e && e.message) + '\n' + ((e && e.stack) || '')); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.concat(window.__errs.map(e => 'ERROR ' + e)).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 2500));
