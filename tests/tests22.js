// Arena-style interface: playable cards glow, arrows, mulligan screen, pass until end of turn, mana undo, bots.
// Run with:  bash run.sh tests22.js 200000
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const settle = async () => { for (let i = 0; i < 80 && (stackItems().length || resolving || tickBusy); i++) await wait(250); await wait(100); };
  const until = async (fn, ms = 8000) => { for (let t = 0; t < ms; t += 150) { if (fn()) return true; await wait(150); } return false; };
  let picks = [];
  pickOption = async (title, labels) => { const want = picks.shift(); if (want == null) return 0; if (typeof want === 'number') return want; const i = labels.findIndex(l => l.includes(want)); return i < 0 ? null : i; };
  confirmBox = async () => true; askText = async (t, d) => d;
  try {
    const mk = (name, type, mana, text, pt) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: (mana.match(/\{/g) || []).length, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '' });
    const forest = mk('Forest', 'Basic Land — Forest', '', '({T}: Add {G}.)');
    const put = (card, p, extra) => { const x = inst(card, p); delete x.sick; Object.assign(x, extra || {}); G.players[p].z.battlefield.push(x); return x; };
    const give = (card, p = 0) => { const x = inst(card, p); G.players[p].z.hand.push(x); return x; };
    const fresh = (lands = 3, seats = 2, bots = []) => { G = buildGame([...Array(seats).keys()].map(i => ({ name: 'P' + i, bot: bots.includes(i), entries: [{ card: forest, n: 40, cmdr: false }] })), 20, false); G.players.forEach(pl => { pl.z.library.push(...pl.z.hand.splice(0)); }); for (let i = 0; i < lands; i++) put(forest, 0); G.active = 0; G.phase = 'main1'; picks = []; render(); };
    const el = uid => document.querySelector(`#table .ci[data-uid="${uid}"]`);
    showTab('play');

    // ---- what I can play glows
    fresh(3);
    const cheap = give(mk('Cheap Bear', 'Creature — Bear', '{1}{G}', '', '2/2')), dear = give(mk('Dear Giant', 'Creature — Giant', '{5}{G}', '', '6/6'));
    const landC = give(forest), bolt = give(mk('Zap', 'Instant', '{G}', 'Zap deals 2 damage to any target.'));
    const elf = put(mk('Tapper', 'Creature — Elf', '{G}', '{1}, {T}: Draw a card.', '1/1'), 0), plain = put(mk('Plain', 'Creature — Bear', '{G}', '', '2/2'), 0);
    render();
    ok('a spell I can pay for glows in my hand', el(cheap.uid).classList.contains('playable'));
    ok('a spell I cannot pay for does not', !el(dear.uid).classList.contains('playable'));
    ok('a land glows while I may still play one', el(landC.uid).classList.contains('playable'));
    ok('a permanent with an ability I can use glows on the battlefield', el(elf.uid).classList.contains('canact') && !el(plain.uid).classList.contains('canact'));
    G.players[0].landsPlayed = 1; G.phase = 'attack'; render();
    ok('outside my main phase only instants glow', !el(cheap.uid).classList.contains('playable') && !el(landC.uid).classList.contains('playable') && el(bolt.uid).classList.contains('playable'));
    G.active = 1; G.phase = 'main1'; render();
    ok('on another player\'s turn with nothing on the stack, nothing glows', !el(bolt.uid).classList.contains('playable') && !el(elf.uid).classList.contains('canact'));

    // ---- arrows
    fresh(3);
    const target = put(mk('Target Bear', 'Creature — Bear', '{G}', '', '2/2'), 1);
    const zap = give(mk('Zap', 'Instant', '{G}', 'Zap deals 2 damage to any target.'));
    $('#autoPass').checked = false;                           // keep it on the stack
    picks = ['Target Bear']; await playCard(findInst(zap.uid)); await wait(500); drawArrows();
    const svg = document.getElementById('arrowLayer');
    ok('a spell on the stack draws a gold arrow to its target', !!svg && svg.querySelectorAll('path[stroke="#ffd166"]').length === 1, svg ? svg.innerHTML.length : 'no layer');
    ok('there is no "Pass until end of turn"', !document.querySelector('[data-act="yield"]'));
    ok('passing priority is the next-step button', $('#nextBtn').dataset.act === 'pass' && /Pass priority/.test($('#nextBtn').textContent), $('#nextBtn').textContent);
    G.passed = [0, 1]; await settle();
    $('#autoPass').checked = true;
    drawArrows();
    ok('when the stack is empty the arrow is gone', svg.querySelectorAll('path').length === 0, svg.querySelectorAll('path').length);
    const atk = put(mk('Raider', 'Creature — Orc', '{R}', '', '3/3'), 0);
    G.phase = 'attack'; await toggleAttack(atk, 0, 1); render(); drawArrows();
    ok('an attacker draws a red arrow to the player it attacks', svg.querySelectorAll('path[stroke="#ff5a4d"]').length === 1);
    const blocker = put(mk('Wall', 'Creature — Wall', '{W}', '', '0/4'), 1);
    blocker.blk = atk.uid; render(); drawArrows();
    ok('a blocker draws a blue arrow to what it blocks', svg.querySelectorAll('path[stroke="#5aa9ff"]').length === 1);

    // ---- taking back a land tapped for mana
    fresh(2);
    const land = G.players[0].z.battlefield[0];
    await tapForMana(land, 0);
    ok('tapping a land adds mana', land.tapped && poolOf(G.players[0]).G === 1);
    el(land.uid).click(); await wait(150);
    ok('clicking it again does not untap it (Arena has Undo for that)', land.tapped && poolOf(G.players[0]).G === 1, `${land.tapped} ${poolOf(G.players[0]).G}`);
    ok('…an "Undo mana" button is there while the mana is unspent', !!$('#undoBtn') && $('#undoBtn').style.display !== 'none');
    $('#undoBtn').click(); await wait(150);
    ok('Undo mana takes the mana back and untaps the land', !land.tapped && poolOf(G.players[0]).G === 0 && $('#undoBtn').style.display === 'none', `${land.tapped} ${poolOf(G.players[0]).G}`);
    await tapForMana(land, 0);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'z', bubbles: true })); await wait(150);
    ok('the Z key does the same', !land.tapped && poolOf(G.players[0]).G === 0);
    await tapForMana(land, 0);
    await playCard(findInst(give(mk('One Drop', 'Creature — Elf', '{G}', '', '1/1')).uid)); await wait(600); await settle();
    el(land.uid).click(); await wait(150);
    ok('once the mana is spent the land stays tapped', land.tapped === true);
    ok('…and there is nothing left to undo', !undoableMana(0) && $('#undoBtn').style.display === 'none');

    // ---- mulligan screen
    $('#overlay').style.display = 'none';
    G = buildGame([0, 1, 2].map(i => ({ name: 'P' + i, bot: i > 0, entries: [{ card: forest, n: 40, cmdr: false }] })), 40, false);
    openMulligans(G); render();
    ok('a new game asks me to keep or mulligan', await until(() => !!$('#mlKeep') && !!$('#mlMull')) && $('#ovBox .mullhand .ci') !== null, $('#ovBox').textContent.slice(0, 80));
    ok('…and shows my opening hand', document.querySelectorAll('#ovBox .mullhand .ci').length === G.players[0].z.hand.length && /land/.test($('#ovBox').textContent));
    ok('the game waits: bots do nothing until I decide', mullPending() && G.turn === 1 && G.active === 0);
    ok('the first mulligan is free with three players', /free/.test($('#mlMull').textContent));
    $('#mlMull').click();
    ok('Mulligan gives a new hand and asks again', await until(() => (G.players[0].mulls || 0) === 1 && !!$('#mlKeep')) && G.players[0].z.hand.length >= 7);
    ok('the next one would cost a card', /put 1 on the bottom/.test($('#mlMull').textContent), $('#mlMull') && $('#mlMull').textContent);
    $('#mlMull').click();
    ok('the second mulligan puts one card on the bottom: six are left', await until(() => (G.players[0].mulls || 0) === 2 && !!$('#mlKeep')) && G.players[0].z.hand.length === 6, G.players[0].z.hand.length);
    $('#mlKeep').click();
    ok('Keep starts the game', await until(() => !mullPending()) && G.log.some(l => /P0 keeps their hand/.test(l.msg)));
    ok('…and whoever goes first then draws for the first turn (tests319.js): seven', await until(() => G.players[0].z.hand.length === 7), G.players[0].z.hand.length);

    // ---- bots: blocks, attacks, chat
    fresh(0, 2, [1]);
    const big = put(mk('Ogre', 'Creature — Ogre', '{2}{R}{R}', '', '4/3'), 0);
    const w1 = put(mk('Guard A', 'Creature — Soldier', '{1}{W}', '', '2/3'), 1), w2 = put(mk('Guard B', 'Creature — Soldier', '{1}{W}', '', '2/3'), 1);
    G.phase = 'attack'; await toggleAttack(big, 0, 1); nextPhase();
    ok('a bot double-blocks a big attacker when two of its creatures kill it together', w1.blk === big.uid && w2.blk === big.uid, `${w1.blk} ${w2.blk}`);
    fresh(0, 2, [1]);
    G.players[1].life = 6;
    const hitter = put(mk('Knight', 'Creature — Knight', '{2}{W}', '', '3/3'), 0), mirror = put(mk('Mirror', 'Creature — Knight', '{3}{W}{W}', '', '3/3'), 1);
    G.phase = 'attack'; await toggleAttack(hitter, 0, 1); nextPhase();
    ok('a bot at low life trades its creature for the attacker', mirror.blk === hitter.uid);
    fresh(0, 2, [0]);
    G.players[1].life = 8;
    const a1 = put(mk('Bear A', 'Creature — Bear', '{1}{G}', '', '2/2'), 0), a2 = put(mk('Bear B', 'Creature — Bear', '{1}{G}', '', '2/2'), 0), a3 = put(mk('Bear C', 'Creature — Bear', '{1}{G}', '', '2/2'), 0);
    put(mk('Their Bear', 'Creature — Bear', '{1}{G}', '', '2/2'), 1);
    botAttack(0);
    ok('a bot attacks into an even trade when the defender is low', [a1, a2, a3].filter(x => x.atkP === 1).length === 3, [a1, a2, a3].filter(x => x.atkP === 1).length);
    fresh(0, 2, [0]);
    const s1 = put(mk('Small', 'Creature — Rat', '{B}', '', '1/1'), 0); put(mk('Wall', 'Creature — Wall', '{1}{W}', '', '0/4'), 1);
    botAttack(0);
    ok('…but does not throw a small creature into a wall', s1.atkP == null);
    fresh(4, 2, [0]);
    const pw = put({ ...mk('Test Walker', 'Legendary Planeswalker — Test', '{2}{G}', '+1: You gain 2 life.\n−3: Draw two cards.', ''), loy: '3' }, 0, { counters: { loyalty: 3 } });
    botKey = ''; for (let i = 0; i < 12 && pw.counters.loyalty === 3; i++) { botTick(); await wait(500); }
    await settle();
    ok('a bot uses its planeswalker\'s +1 ability on its turn', pw.counters.loyalty === 4 && G.players[0].life === 22, `${pw.counters.loyalty} ${G.players[0].life}`);
    CHAT.local = []; CHAT.key = null;
    botSay(0, 'hello');
    ok('bots say hello in the chat', chatList().length === 1 && chatList()[0].n === 'P0' && BOT_LINES.hello.includes(chatList()[0].m), JSON.stringify(chatList()));
    G.players[1].lost = true; checkState(); await wait(1300);
    ok('a bot that wins says good game', G.over && chatList().some(m => BOT_LINES.win.includes(m.m)), JSON.stringify(chatList().map(m => m.m)));
    ok('online bots have friendly names', BOT_NAMES.length >= 6 && BOT_NAMES.every(n => /^[A-Z][a-z]+$/.test(n)));
  } catch (e) { out.push('EXCEPTION ' + e.message + '\n' + (e.stack || '')); }
  document.body.insertAdjacentHTML('beforeend', '<pre id="testout">' + esc(out.concat(window.__errs.map(e => 'ERROR ' + e)).join('\n')) + '\nEND</pre>');
}, 1500));
