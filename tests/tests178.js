// A commander that is sent away in a room: its owner is asked ON THEIR OWN COMPUTER (two tabs of one browser), nobody else is, and what they answer is what everyone sees.
//   bash run-server.sh tests178.js      (expects 18 checks)
// (eval / w.eval below only run the code strings written in this file, in this tab and in the second tab: that is how the existing two-tab tests drive a second player)
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const until = async (fn, ms = 15000) => { for (let t = 0; t < ms; t += 100) { try { if (fn()) return true; } catch { } await wait(100); } return false; };
  let askedHere = [], answerHere = true;
  confirmBox = async (msg, yes, no, must) => { askedHere.push({ msg: String(msg), yes, no, must }); return answerHere; };
  try {
    if (!LOCAL) { ok('this suite needs the server: bash run-server.sh tests178.js', true); throw 0; }
    try { localStorage.removeItem('at-profiles'); sessionStorage.clear(); } catch { }
    PROF = { list: [], cur: null }; PROF_SEEN.clear(); renderProfChip();
    const DECK = `(() => { const c = { id: 'tst-forest', name: 'Forest', mana: '', cmc: 0, type: 'Basic Land — Forest', text: '({T}: Add {G}.)', pt: '', loy: '', img: '', sm: '', back: '' };
      const k = { id: 'tst-cmd', name: 'Test Commander', mana: '{G}', cmc: 1, type: 'Legendary Creature — Elf', text: '', pt: '2/2', loy: '', img: '', sm: '', back: '' };
      Cards.add([c, k]); if (!decks.some(d => d.name === 'Test deck')) { const d = newDeck('Test deck', 'casual'); d.cards = [{ id: k.id, n: 1, cmdr: true }, { id: c.id, n: 39, cmdr: false }]; if (!decks.includes(d)) decks.push(d); } })()`;
    const MAKE = n => `(async () => { confirmBox = async () => true; const pr = profEdit(null); $('#peName').value = '${n}'; $('#peOk').click(); await pr; })()`;

    // ---- two players in a room ----
    await wait(800);
    await eval(MAKE('Mike')); eval(DECK);
    confirmBox = async (msg, yes, no, must) => { askedHere.push({ msg: String(msg), yes, no, must }); return answerHere; };      // MAKE set the plain one in this tab: put the recording one back
    G = null; showTab('play'); renderSetup(); await wait(100);
    $('#onCreate').click();
    ok('Mike opens a room', await until(() => NET && NET.data && NET.data.lobby, 40000), 'toast: ' + $('#toast').textContent);
    const code = NET.room;
    const fr = document.createElement('iframe'); fr.style.cssText = 'width:1200px;height:800px';
    fr.src = '/?player=2'; document.body.appendChild(fr);
    await new Promise(r => { fr.onload = r; });
    const w = fr.contentWindow, W = c => w.eval(c);
    await until(() => W('typeof profLoad') === 'function' && W('TAB_AS') === '2'); await wait(1200);
    await W(MAKE('Helda')); W(DECK);
    W(`window.__asked = []; window.__answer = true; confirmBox = async (msg, yes, no, must) => { window.__asked.push({ msg: String(msg), yes, no, must }); return window.__answer; }`);
    W(`showTab('play'); renderSetup()`); await wait(200);
    W(`$('#joinCode').value = '${code}'; $('#joinBtn').click()`);
    await until(() => W(`!!NET && NET.room === '${code}' && !!$('#jJoin')`));
    W(`$('#jJoin').click()`);
    ok('Helda takes a seat', await until(() => NET.data.lobby.seats.length === 2));
    await wait(700);
    $('#jStart').click();
    ok('the game starts in both tabs', await until(() => G && G.online && G.players.length === 2 && W('!!G && G.online && G.players.length === 2')));
    for (let i = 0; i < 40 && (mullPending() || W('mullPending()')); i++) { if ($('#mlKeep')) $('#mlKeep').click(); W(`$('#mlKeep') && $('#mlKeep').click()`); await wait(400); }
    ok('both keep their opening hands', await until(() => !mullPending() && !W('mullPending()')));
    askedHere.length = 0; W('window.__asked.length = 0');

    // ---- Helda's commander is exiled, from Mike's side (what his spell would do) ----
    const hc = () => G.players[1].z.command[0] || null;
    ok('each commander starts in the command zone', G.players[0].z.command.length === 1 && G.players[1].z.command.length === 1);
    const hUid = hc().uid;
    moveInst(hUid, 1, 'battlefield');      // out of the command zone onto the battlefield (cast and resolved, as far as this test is concerned): taking it out of the command zone is not asked about
    ok('it is on the battlefield and nobody is asked', G.players[1].z.battlefield.some(y => y.uid === hUid) && !(G.cmdAsk || []).length);
    await until(() => W(`G.players[1].z.battlefield.some(y => y.uid === ${hUid})`));
    moveInst(hUid, 1, 'exile');
    ok('it is in exile, on Mike\'s side at once', G.players[1].z.exile.some(y => y.uid === hUid));
    ok('…and Helda\'s tab sees it in exile, with the question waiting for her', await until(() => W(`G.players[1].z.exile.some(y => y.uid === ${hUid}) && G.cmdAsk && G.cmdAsk.length === 1`) || W(`G.players[1].z.command.some(y => y.uid === ${hUid})`)));
    ok('Helda is asked, on her own computer, about exile and the command zone', await until(() => W('window.__asked.length') === 1), W('JSON.stringify({ asked: window.__asked, ask: G.cmdAsk, ctl: canControl(1), asking: asking(), gate: gateUp(), mull: mullPending(), rules: G.rules, busy: NET.busy, dirty: NET.dirty, res: String(resolving), tick: String(tickBusy), cb: cmdBusy, zone: G.players[1].z.exile.length + "/" + G.players[1].z.command.length })'));
    const q = W('window.__asked[0]');
    ok('…the question names the card and has to be answered', /Test Commander/.test(q.msg) && /exile/.test(q.msg) && q.yes === 'Command zone' && /Leave it in exile/.test(q.no) && q.must === true, JSON.stringify(q));
    ok('she says "Command zone": it is there in her tab', await until(() => W(`G.players[1].z.command.some(y => y.uid === ${hUid})`)));
    ok('…and in Mike\'s tab: what she chose is what everyone sees', await until(() => G.players[1].z.command.some(y => y.uid === hUid) && !G.players[1].z.exile.some(y => y.uid === hUid)), JSON.stringify(G.players[1].z.command.map(y => y.card.name)));
    ok('…Mike was not asked anything about her card', askedHere.length === 0, JSON.stringify(askedHere));
    ok('…and nothing is left waiting, in either tab', await until(() => !(G.cmdAsk || []).length && !W('(G.cmdAsk || []).length')), JSON.stringify(G.cmdAsk));

    // ---- Mike's own commander dies and he says no ----
    askedHere.length = 0; answerHere = false;
    const mUid = G.players[0].z.command[0].uid;
    moveInst(mUid, 0, 'battlefield'); await until(() => W(`G.players[0].z.battlefield.some(y => y.uid === ${mUid})`));
    moveInst(mUid, 0, 'graveyard');
    ok('Mike is asked about his own commander, in his tab', await until(() => askedHere.length === 1 && /graveyard/.test(askedHere[0].msg)), JSON.stringify(askedHere));
    ok('he says "Leave it in your graveyard": it stays there, in both tabs', await until(() => !(G.cmdAsk || []).length && G.players[0].z.graveyard.some(y => y.uid === mUid) && W(`G.players[0].z.graveyard.some(y => y.uid === ${mUid})`) && !W('(G.cmdAsk || []).length')));
    ok('Helda was not asked about it', W('window.__asked.length') === 1, W('window.__asked.length'));
    ok('…and it is not asked again', await (async () => { await wait(1500); return askedHere.length === 1 && W('window.__asked.length') === 1; })());
  } catch (e) { if (e !== 0) out.push('EXCEPTION ' + e.message + '\n' + (e.stack || '')); }
  try { localStorage.removeItem('at-profiles'); } catch { }
  document.body.insertAdjacentHTML('beforeend', '<pre id="testout">' + esc(out.concat(window.__errs.map(e => 'ERROR ' + e)).join('\n')) + '\nEND</pre>');
}, 2500));
