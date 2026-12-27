// The opening hand is seven cards for everybody. With three or more players nobody skips the first draw (rule 103.8c), but
// that card is drawn when the game begins, once everybody has kept their hand. It was dealt together with the opening hand, so
// the box of whoever goes first said "8 cards". With two players whoever goes first still skips the draw (rule 103.8a).
// Run with:  bash run.sh tests319.js 150000
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const until = async (fn, ms = 4000) => { for (let t = 0; t < ms; t += 50) { if (fn()) return true; await wait(50); } return !!fn(); };
  confirmBox = async () => true;
  try {
    const mk = (name, type, mana, text, pt) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '' });
    const forest = mk('Forest', 'Basic Land — Forest', '', '({T}: Add {G}.)');
    const giant = mk('Test Giant', 'Creature — Giant', '{5}{G}{G}', '', '7/7');
    const again = mk('Test Restart', 'Sorcery', '{0}', 'Restart the game, leaving in exile all non-Aura permanent cards exiled with Karn. Then put those cards onto the battlefield under your control.');
    Cards.add([forest, giant, again]);
    const P = i => G.players[i], hands = () => G.players.map(p => p.z.hand.length).join(',');
    const logAt = re => G.log.findIndex(l => re.test(l.msg)), logN = re => G.log.filter(l => re.test(l.msg)).length;
    const FIRST = /draws for (?:the|their) first turn/;
    // A game started the way the Start button starts it: the cards are dealt, then the opening hands are asked about
    const start = (n, bots = [], hide = false) => {
      closeOverlay(); TGT = null; NET = null;
      G = buildGame(['P0', 'P1', 'P2', 'P3'].slice(0, n).map((name, i) => ({ name, bot: bots.includes(i), entries: [{ card: forest, n: 24, cmdr: false }, { card: giant, n: 36, cmdr: false }] })), 40, hide);
      openMulligans(G);
      $('#autoStep').checked = false; if ($('#autoPass')) $('#autoPass').checked = false;
      showTab('play'); render();
    };
    const box = () => $('#overlay').style.display === 'flex' ? $('#overlay').textContent.replace(/\s+/g, ' ') : '';
    const boxFor = name => until(() => new RegExp(name + ': your opening hand').test(box()) && !!$('#mlKeep'));
    const keep = async name => { const there = await boxFor(name); if (there) $('#mlKeep').click(); await wait(80); return there; };

    // ---------- two players: seven each, and whoever goes first skips the draw ----------
    start(2);
    ok('two players: seven cards each', hands() === '7,7', hands());
    await keep('P1'); await keep('P0'); await wait(900);
    ok('…and nobody draws when both have kept: whoever goes first skips the first draw', hands() === '7,7' && logN(FIRST) === 0 && logAt(/skips the first draw/) >= 0, hands());

    // ---------- four players, one person and three bots ----------
    start(4, [1, 2, 3]);
    ok('four players: everybody is dealt seven, also whoever goes first', hands() === '7,7,7,7', hands());
    ok('the opening hand of whoever goes first is shown', await boxFor('P0'), box().slice(0, 60));
    ok('…and it says 7 cards', /your opening hand ?7 cards/.test(box()), box().slice(0, 60));
    await wait(700);
    ok('the first draw is not made while the hand is still being looked at', hands() === '7,7,7,7' && logN(FIRST) === 0, hands());
    await keep('P0');
    ok('once everybody has kept, whoever goes first draws for the first turn', await until(() => P(0).z.hand.length === 8, 2500), hands());
    ok('…the log says so, after "Everyone has kept"', logAt(FIRST) > logAt(/Everyone has kept/) && logAt(/Everyone has kept/) >= 0, G.log.slice(-4).map(l => l.msg).join(' | '));
    await wait(1200);
    ok('…one card, once, and the others still have seven', hands() === '8,7,7,7' && logN(FIRST) === 1, hands() + ' / ' + logN(FIRST));
    ok('…and it is still their first main phase', G.active === 0 && phase() === 'main1' && G.turn === 1, G.active + ' ' + phase());
    await doAct('mull', 0, {}, {});
    ok('a mulligan taken by hand after that keeps the card drawn for the turn (7 + 1)', P(0).z.hand.length === 8, hands());

    // ---------- whoever goes first takes a mulligan ----------
    start(4, [1, 2, 3]);
    await boxFor('P0'); $('#mlMull').click();
    ok('a mulligan by whoever goes first: the box comes back', await until(() => /mulligans taken: 1/.test(box()) && !!$('#mlKeep'), 3000), box().slice(0, 80));
    ok('…with seven cards again, not eight', P(0).z.hand.length === 7 && /your opening hand ?7 cards/.test(box()), hands() + ' ' + box().slice(0, 60));
    await keep('P0');
    ok('…and the first draw comes after the hand is kept', await until(() => P(0).z.hand.length === 8, 2500) && logN(FIRST) === 1, hands());

    // ---------- three people at one screen: asked one after another ----------
    start(3);
    ok('three people: seven each', hands() === '7,7,7', hands());
    await keep('P1'); await wait(500);
    ok('one has kept, two have not: no draw yet', hands() === '7,7,7' && logN(FIRST) === 0, hands());
    await keep('P2');
    ok('whoever goes first is asked last, with seven cards', await boxFor('P0') && /your opening hand ?7 cards/.test(box()) && hands() === '7,7,7', box().slice(0, 60) + ' ' + hands());
    await keep('P0');
    ok('all three have kept: whoever goes first draws, the others do not', await until(() => hands() === '8,7,7', 2500), hands());

    // ---------- the same with hidden hands, where the screen is handed over in between ----------
    start(3, [], true);
    for (let i = 0; i < 40 && mullPending(); i++) { if (gateUp() && $('#pgGo')) $('#pgGo').click(); else if ($('#mlKeep')) $('#mlKeep').click(); await wait(150); }
    for (let i = 0; i < 10 && gateUp(); i++) { $('#pgGo').click(); await wait(150); }
    ok('hidden hands: all three keep, then whoever goes first draws', !mullPending() && await until(() => hands() === '8,7,7', 2500) && logN(FIRST) === 1, hands() + ' pending ' + mullPending());

    // ---------- a bot goes first ----------
    start(3, [0, 2]);
    ok('a bot goes first: it is dealt seven too', hands() === '7,7,7', hands());
    await keep('P1');
    ok('…and draws for its first turn when the person has kept', await until(() => logAt(FIRST) >= 0, 2500), G.log.slice(-4).map(l => l.msg).join(' | '));
    const PLAY = /^P0: .*→ Battlefield|^P0 casts/; await until(() => logAt(PLAY) >= 0, 5000);
    ok('…before it plays anything', logAt(FIRST) >= 0 && logAt(PLAY) > logAt(FIRST), G.log.slice(-8).map(l => l.msg).join(' | '));

    // ---------- the game does not pass for you before that card has come ----------
    start(4, [1, 2, 3]);
    await boxFor('P0');
    { const pl = P(0), all = [...pl.z.hand.splice(0), ...pl.z.library.splice(0)], gi = all.filter(x => x.card.id === giant.id), fo = all.filter(x => x.card.id === forest.id);
      pl.z.hand.push(...gi.splice(0, 7)); pl.z.library.push(fo.shift(), ...gi, ...fo); }      // seven cards that cannot be played, and a land on top of the library
    $('#autoStep').checked = true;
    await keep('P0'); await wait(2500);
    ok('nothing playable in the seven, a land is drawn: the turn stays in the first main phase', G.active === 0 && phase() === 'main1' && P(0).z.hand.some(x => x.card.id === forest.id) && P(0).z.hand.length === 8, 'active ' + G.active + ' ' + phase() + ' hand ' + hands());
    $('#autoStep').checked = false;

    // ---------- the game is started again by a card (Karn Liberated) ----------
    start(3, [1, 2]);
    await keep('P0'); await until(() => P(0).z.hand.length === 8, 2500);
    const g0 = G, s = inst(again, 0); P(0).z.hand.push(s); render();
    playCard(findInst(s.uid));
    for (let i = 0; i < 30 && G === g0; i++) { if (stackItems().length && prioSeat() >= 0) passPriority(prioSeat()); await wait(250); }
    ok('a card starts the game again', G !== g0 && logAt(/restarts the game/) >= 0, G.log.slice(-5).map(l => l.msg).join(' | '));
    ok('…everybody is dealt seven again, also whoever starts it', await boxFor('P0') && hands() === '7,7,7' && /your opening hand ?7 cards/.test(box()), hands() + ' ' + box().slice(0, 60));
    const n0 = logN(FIRST);
    await keep('P0');
    ok('…and whoever restarted it draws once the hands are kept', await until(() => hands() === '8,7,7', 2500) && logN(FIRST) === n0 + 1, hands() + ' ' + logN(FIRST) + '/' + n0);
    closeOverlay();
  } catch (e) { out.push('THREW ' + (e && (e.stack || e.message))); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.concat(window.__errs.map(e => 'ERROR ' + e)).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 800));
