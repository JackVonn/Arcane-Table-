// @memory-storage
// A commander that goes to a graveyard, exile, a hand or a library is no longer sent to the command zone by the game: its owner is ASKED (rules 903.9a and 903.9b say "may"), whatever
// the way it got there (damage, a spell, an exile effect, bounce, being put into the library). A bot says yes. A card you move yourself, or take out of the command zone, is not asked about.
// With the rules on the library no longer draws when you click it unless "Allow changes by hand" is ticked.   bash run.sh tests177.js   (expects 44 checks)
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const mk = (name, type, mana, text, pt, cmc) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: cmc || 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '' });
    const land = mk('Wastes', 'Basic Land', '', '{T}: Add {C}.');
    const okinec = mk('Test Okinec', 'Legendary Creature — Cat Noble', '{3}{G}{W}', '', '2/2', 5);
    const bear = mk('Test Bear', 'Creature — Bear', '{1}{G}', '', '2/2', 2);
    const doom = mk('Test Doom', 'Instant', '{1}{B}', 'Destroy target creature.', '', 2);
    const swords = mk('Test Swords', 'Instant', '{W}', 'Exile target creature. Its controller gains life equal to its power.', '', 1);
    const unsummon = mk('Test Unsummon', 'Instant', '{U}', "Return target creature to its owner's hand.", '', 1);
    Cards.add([land, okinec, bear, doom, swords, unsummon]);
    showTab('play'); await wait(200);
    const P = i => G.players[i];
    const start = (o = {}) => {
      ACT = null;
      const seat = (name, i) => ({ name, bot: !!(o.bot && i === 1), entries: [{ card: land, n: 60, cmdr: false }] });
      G = buildGame(['Ann', 'Bob'].map((nm, i) => seat(nm, i)), 40, false);
      G.mull = {}; mullBusy = false; gateFor = 0; G.revealed = true; G.rules = o.rules !== false; G.active = 0; G.phase = 'main1'; G.draws = null; G.viewHand = 0;
      G.players.forEach(pl => { pl.z.hand.length = 0; });
      $('#autoUD').checked = true; $('#byHand').checked = !!o.byHand;
      render();
    };
    const inst2 = (c, p, zone, o = {}) => { const y = inst(c, p); y.sick = false; Object.assign(y, o); P(p).z[zone].push(y); checkState(); render(); return y; };
    const cmdr = (p = 0, zone = 'battlefield') => inst2(okinec, p, zone, { cmdr: true });
    const where = x => (findInst(x.uid) || {}).zone;
    const settle = async () => { for (let k = 0; k < 60 && (stackItems().length || resolving); k++) { if (!resolving) await resolveTop(); await wait(50); } };
    const mana = (p, s) => { const po = poolOf(P(p)); for (const ch of s) po[ch]++; };
    let toasts = [], asked = [], answer = true, want = [];
    const toast0 = toast; toast = (m, t) => { toasts.push(String(m)); return toast0(m, t); };
    confirmBox = async (msg, yes, no, must) => { asked.push({ msg: String(msg), yes, no, must }); return typeof answer === 'function' ? answer() : answer; };
    pickTarget = async (t, cands) => { const w = want.shift(); return cands.find(c => w && c.uid === w.uid) || cands[0]; };
    pickOption = async () => 0; pickMany = async () => []; pickPlayer = async (t, opts, d) => d != null ? d : opts[0];
    const cast = async (c, p, pool) => { const y = inst(c, p); P(p).z.hand.push(y); P(p).pool = null; mana(p, pool); await playAny(findInst(y.uid)); await wait(60); await settle(); return y; };
    const pendingN = () => (G.cmdAsk || []).length;
    const reset = () => { asked = []; toasts = []; answer = true; want = []; };

    // ---------- killed ----------
    start(); reset(); const a1 = cmdr(); a1.dmg = 9; render();
    ok('a commander dies: it is in the graveyard, and the game has noted that its owner is to be asked', where(a1) === 'graveyard' && pendingN() === 1, where(a1) + ' ' + pendingN());
    ok('it is NOT sent to the command zone by itself', !P(0).z.command.some(y => y.uid === a1.uid) && asked.length === 0);
    await cmdOffers();
    ok('the owner is asked, once, with the card named and the two ways spelled out', asked.length === 1 && /Test Okinec/.test(asked[0].msg) && /your graveyard/.test(asked[0].msg) && /command zone/.test(asked[0].msg), asked.map(q => q.msg).join(' | '));
    ok('…the buttons say "Command zone" and "Leave it in your graveyard", and it has to be answered', asked[0].yes === 'Command zone' && asked[0].no === 'Leave it in your graveyard' && asked[0].must === true, JSON.stringify(asked[0]));
    ok('"Command zone": it goes there, and nothing is waiting any more', where(a1) === 'command' && pendingN() === 0, where(a1) + ' ' + pendingN());
    ok('…the log says what was chosen', G.log.some(l => /Ann puts Test Okinec into the command zone instead of graveyard/.test(l.msg)), G.log.slice(-3).map(l => l.msg).join(' | '));

    start(); reset(); answer = false; const a2 = cmdr(); a2.dmg = 9; render(); await cmdOffers();
    ok('"Leave it in your graveyard": it stays in the graveyard', where(a2) === 'graveyard' && pendingN() === 0, where(a2) + ' ' + pendingN());
    await cmdOffers(); await settle();
    ok('…and it is not asked again', asked.length === 1, String(asked.length));
    ok('…the log says it was left there', G.log.some(l => /Ann leaves Test Okinec in the graveyard/.test(l.msg)));

    // ---------- the ways a commander is sent away by a spell ----------
    start(); reset(); const a3 = cmdr(); want = [{ uid: a3.uid }]; await cast(doom, 1, 'BC');
    ok('destroyed by a spell: it is asked (after the spell resolved) and goes to the command zone on "yes"', asked.length === 1 && where(a3) === 'command', asked.length + ' ' + where(a3));
    start(); reset(); answer = false; const a4 = cmdr(); want = [{ uid: a4.uid }]; await cast(doom, 1, 'BC');
    ok('…and stays in the graveyard on "no"', asked.length === 1 && where(a4) === 'graveyard', asked.length + ' ' + where(a4));

    start(); reset(); const a5 = cmdr(); want = [{ uid: a5.uid }]; await cast(swords, 1, 'W');
    ok('exiled by a spell: it is asked about exile and may go to the command zone', asked.length === 1 && /exile/.test(asked[0].msg) && where(a5) === 'command', asked.map(q => q.msg).join(' | ') + ' ' + where(a5));
    start(); reset(); answer = false; const a6 = cmdr(); want = [{ uid: a6.uid }]; await cast(swords, 1, 'W');
    ok('…or stay in exile', where(a6) === 'exile' && /Leave it in exile/.test(asked[0].no), where(a6) + ' ' + (asked[0] && asked[0].no));

    start(); reset(); const a7 = cmdr(); want = [{ uid: a7.uid }]; await cast(unsummon, 1, 'U');
    ok('bounced to the hand: asked, and "yes" puts it into the command zone instead of the hand', asked.length === 1 && /your hand/.test(asked[0].msg) && where(a7) === 'command' && !P(0).z.hand.some(y => y.uid === a7.uid), asked.map(q => q.msg).join(' | ') + ' ' + where(a7));
    start(); reset(); answer = false; const a8 = cmdr(); want = [{ uid: a8.uid }]; await cast(unsummon, 1, 'U');
    ok('…"no" leaves it in the hand', where(a8) === 'hand');

    start(); reset(); const a9 = cmdr(); moveInst(a9.uid, 0, 'library'); await cmdOffers();
    ok('put into the library: asked about the library, and may go to the command zone', asked.length === 1 && /your library/.test(asked[0].msg) && where(a9) === 'command', asked.map(q => q.msg).join(' | ') + ' ' + where(a9));
    start(); reset(); answer = false; const a10 = cmdr(); moveInst(a10.uid, 0, 'library'); await cmdOffers();
    ok('…or stay on top of the library', where(a10) === 'library' && P(0).z.library[0].uid === a10.uid);

    start(); reset(); const a11 = cmdr(0, 'hand'); moveInst(a11.uid, 0, 'graveyard'); await cmdOffers();
    ok('a commander in the hand that is discarded is asked about too', asked.length === 1 && where(a11) === 'command', asked.length + ' ' + where(a11));
    start(); reset(); const a12 = cmdr(0, 'graveyard'); moveInst(a12.uid, 0, 'exile'); await cmdOffers();
    ok('graveyard to exile: asked again about the new place', asked.length === 1 && /exile/.test(asked[0].msg) && where(a12) === 'command', asked.map(q => q.msg).join(' | '));

    // ---------- the same card moved twice before it is asked ----------
    start(); reset(); answer = false; const a13 = cmdr(); moveInst(a13.uid, 0, 'graveyard'); moveInst(a13.uid, 0, 'exile');
    ok('moved again before the question: one question, about where it is now', pendingN() === 1);
    await cmdOffers();
    ok('…asked once, about exile', asked.length === 1 && /exile/.test(asked[0].msg), asked.map(q => q.msg).join(' | '));
    start(); reset(); const a14 = cmdr(), b14 = cmdr(); a14.dmg = 9; b14.dmg = 9; render();
    ok('two commanders die together: both are waiting', pendingN() === 2, String(pendingN()));
    await cmdOffers();
    ok('…each asked in turn, and both may go to the command zone', asked.length === 2 && where(a14) === 'command' && where(b14) === 'command', asked.length + ' ' + where(a14) + ' ' + where(b14));
    start(); reset(); const a15 = cmdr(); a15.dmg = 9; render(); moveInst(a15.uid, 0, 'battlefield');
    await cmdOffers();
    ok('back on the battlefield before it was asked: nothing is asked', asked.length === 0 && pendingN() === 0 && where(a15) === 'battlefield', asked.length + ' ' + pendingN());

    // ---------- when nothing is asked ----------
    start(); reset(); const c1 = cmdr(0, 'command'); moveInst(c1.uid, 0, 'hand');
    ok('taken out of the command zone (it is put into the hand by an effect): not asked', pendingN() === 0 && where(c1) === 'hand', pendingN() + ' ' + where(c1));
    start(); reset(); const n1 = inst2(bear, 0, 'battlefield'); n1.dmg = 9; render(); await cmdOffers();
    ok('an ordinary creature that dies: not asked', asked.length === 0 && pendingN() === 0 && where(n1) === 'graveyard');
    start({ rules: false }); reset(); const r1 = cmdr(); moveInst(r1.uid, 0, 'graveyard');
    ok('rules off: not asked, it just goes where it was moved', pendingN() === 0 && where(r1) === 'graveyard');
    start({ byHand: true }); reset(); const h1 = cmdr(); render();
    const el = document.querySelector('.ci[data-uid="' + h1.uid + '"]'); el.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 50, clientY: 50 }));
    const item = document.querySelector('#ctx [data-a="mv:graveyard"]'); if (item) item.click(); await wait(100); await cmdOffers();
    ok('a card moved by hand from its right-click menu: the player chose the place, so nothing is asked', !!item && where(h1) === 'graveyard' && asked.length === 0 && pendingN() === 0, (item ? where(h1) : 'no menu entry') + ' ' + asked.length);
    start({ byHand: true }); reset(); const h2 = cmdr(); render();
    const dt = new DataTransfer(), el2 = document.querySelector('.ci[data-uid="' + h2.uid + '"]'); el2.dispatchEvent(new DragEvent('dragstart', { bubbles: true, cancelable: true, dataTransfer: dt }));
    const gyz = [...document.querySelectorAll('.drop[data-zone="graveyard"]')].find(d => { const h = d.closest('[data-p]'); return h && +h.dataset.p === 0; });
    if (gyz) gyz.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: dt })); await wait(100); await cmdOffers();
    ok('dragged to the graveyard by hand: not asked either', !!gyz && where(h2) === 'graveyard' && asked.length === 0 && pendingN() === 0, (gyz ? where(h2) : 'no graveyard drop area') + ' ' + asked.length);

    // ---------- a bot, and a person at another computer ----------
    start({ bot: true }); reset(); const bb = cmdr(1); bb.dmg = 9; render(); await cmdOffers();
    ok('a bot\'s commander goes to the command zone without being asked', where(bb) === 'command' && asked.length === 0 && pendingN() === 0, where(bb) + ' ' + asked.length);
    start(); reset(); const rr = cmdr(1); rr.dmg = 9; render();
    const NET0 = NET; G.online = true; NET = { me: 0, cid: 'me', data: { lobby: { host: 'me' } } };      // this computer is Ann's; Bob is at another computer
    await cmdOffers();
    ok('a person at another computer is not asked here: their own computer asks them, and it waits meanwhile', asked.length === 0 && pendingN() === 1 && where(rr) === 'graveyard', asked.length + ' ' + pendingN());
    ok('…nothing else goes on meanwhile (the tick has nothing to do while it waits)', cmdPending() === true);
    delete G.online; NET = NET0;      // …and now it is Bob's own computer: here he is "me"
    await cmdOffers();
    ok('…and when it is their computer it is asked', asked.length === 1 && where(rr) === 'command', asked.length + ' ' + where(rr));

    // ---------- it is asked by the game on its own (the tick) ----------
    start(); reset(); const t1 = cmdr(); t1.dmg = 9; render();
    await priorityTick();
    ok('the next tick of the game asks it, with nobody doing anything', asked.length === 1 && where(t1) === 'command', asked.length + ' ' + where(t1));
    start(); reset(); const t2 = cmdr(); t2.dmg = 9; render(); const stackBefore = stackItems().length;
    ok('while it waits, the game does not carry on (a bot would not act, steps would not move)', cmdPending() && stackBefore === 0);

    // ---------- the question is not the "take back" question of an ability ----------
    start(); reset(); ACT = { uid: 0, seq: G.seq, live: true, asked: 0, spent: false }; const t3 = cmdr(); t3.dmg = 9; render(); await cmdOffers();
    ok('it never offers to "Cancel — don\'t use the ability", whatever was just activated', asked.length === 1 && asked[0].must === true && ACT.asked === 0, asked.length + ' ' + ACT.asked); ACT = null;

    // ---------- drawing ----------
    start(); reset(); const h0 = P(0).z.hand.length, lib0 = P(0).z.library.length;
    await doAct('draw', 0, { dataset: {} }, {});
    ok('rules on, "Allow changes by hand" off: the Draw button draws nothing and says why', P(0).z.hand.length === h0 && P(0).z.library.length === lib0 && /Allow changes by hand/.test(toasts[toasts.length - 1] || ''), toasts.join(' | '));
    toasts = [];
    await doAct('view', 0, { dataset: { zone: 'library' } }, {});
    ok('…clicking the library does not draw either', P(0).z.hand.length === h0 && /drawn by the game/.test(toasts[toasts.length - 1] || ''), P(0).z.hand.length + ' ' + toasts.join(' | '));
    const kind0 = $('#tvKind').value; $('#tvKind').value = 'bf'; render();      // the table view, where each library has its pointing-at text
    const tip = [...document.querySelectorAll('[data-zone="library"][title]')].map(d => d.title).join(' | ');
    ok('…and the library no longer says "Click to draw."', !/Click to draw/.test(tip) && /library/.test(tip), tip);
    start({ byHand: true }); reset(); const h3 = P(0).z.hand.length;
    await doAct('view', 0, { dataset: { zone: 'library' } }, {});
    ok('"Allow changes by hand" ticked: clicking the library draws a card', P(0).z.hand.length === h3 + 1, P(0).z.hand.length - h3 + ' drawn');
    await doAct('draw', 0, { dataset: {} }, {});
    ok('…and so does the Draw button', P(0).z.hand.length === h3 + 2, P(0).z.hand.length - h3 + ' drawn');
    $('#tvKind').value = 'bf'; render(); const tip2 = [...document.querySelectorAll('[data-zone="library"][title]')].map(d => d.title).join(' | ');
    $('#tvKind').value = kind0;
    ok('…and the library says "Click to draw." again', /Click to draw/.test(tip2), tip2);
    start({ rules: false }); reset(); const h4 = P(0).z.hand.length;
    await doAct('view', 0, { dataset: { zone: 'library' } }, {});
    ok('rules off: clicking the library draws, as before', P(0).z.hand.length === h4 + 1);
    start(); reset(); draw(0, 1);
    ok('the game itself still draws (draw step, card effects)', P(0).z.hand.length === 1);
  } catch (e) { out.push('EXCEPTION ' + e.message + '\n' + (e.stack || '')); }
  document.body.insertAdjacentHTML('beforeend', '<pre id="testout">' + esc(out.concat(window.__errs.map(e => 'ERROR ' + e)).join('\n')) + '\nEND</pre>');
}, 2500));
