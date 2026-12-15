// "You may play that card this turn" said about what an effect has just exiled or milled; Emry, Lurker of the Loch;
// Tablet of Discovery, Containment Construct; "You may pay {X}. When you do, …"; Yuriko, Twilight Prophet
//   bash run.sh tests91.js
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const mk = (name, type, mana, text, pt, cmc, more) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: cmc || 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '', ...(more || {}) });
    const two = (lay, b) => ({ layout: lay, bmana: '', bpt: '', bloy: '', bcol: '', ...(b || {}) });
    const land = mk('Wastes', 'Basic Land', '', '{T}: Add {C}.');
    const bear = mk('Grizzly Bears', 'Creature — Bear', '{1}{G}', '', '2/2', 2);
    const beast = mk('Test Beast', 'Creature — Beast', '{3}{G}', '', '4/4', 4);
    const relic = mk('Test Relic', 'Artifact', '{1}', '', '', 1);
    const shock = mk('Test Shock', 'Instant', '{R}', 'Test Shock deals 2 damage to any target.', '', 1);
    const emry = mk('Test Emry', 'Legendary Creature — Merfolk Wizard', '{2}{U}', '{T}: Choose target artifact card in your graveyard. You may cast that card this turn.', '1/2', 3);
    const tablet = mk('Test Tablet', 'Artifact', '{2}{R}', 'When this artifact enters, mill a card. You may play that card this turn.\n{T}: Add {R}.', '', 3);
    const construct = mk('Test Construct', 'Artifact Creature — Construct', '{1}{B}{R}', 'Flying, haste\nWhenever you discard a card, you may exile that card from your graveyard. If you do, you may play that card this turn.', '2/1', 3);
    const rummage = mk('Test Rummage', 'Instant', '{R}', 'Discard a card.', '', 1);
    const thief = mk('Test Thief', 'Creature — Human Rogue', '{2}{U}', 'When this creature enters, exile target instant or sorcery card from an opponent\'s graveyard. You may cast it this turn.', '2/2', 3);
    const tune = mk('Test Tune', 'Sorcery', '{1}{U}', 'Look at the top four cards of your library. Put one of them into your hand and the rest on the bottom of your library in any order. Proliferate.', '', 2);
    const thrash = mk('Test Thrasher', 'Sorcery', '{R}', 'Exile the top two cards of your library. Choose one of them. You may play that card this turn.', '', 1);
    const electro = mk('Test Electro', 'Legendary Creature — Human Villain', '{1}{R}{R}', 'Whenever Test Electro attacks, you may pay {X}. When you do, he deals X damage to target player.', '2/3', 3);
    const owl = mk('Test Owl', 'Legendary Creature — Bird Spirit', '{2}{U}{U}', 'When Test Owl enters, you may pay {X}. If you do, put X +1/+1 counters on him.', '1/1', 4);
    const yuriko = mk('Test Yuriko', 'Legendary Creature — Human Ninja', '{1}{U}{B}', 'Whenever a Ninja you control deals combat damage to a player, reveal the top card of your library and put that card into your hand. Each opponent loses life equal to that card\'s mana value.', '1/3', 3);
    const prophet = mk('Test Prophet', 'Creature — Vampire Cleric', '{2}{B}{B}', 'Flying\nAt the beginning of your upkeep, reveal the top card of your library and put it into your hand. Each opponent loses X life and you gain X life, where X is that card\'s mana value.', '2/4', 4);
    const arena = mk('Test Arena', 'Enchantment', '{2}{B}', 'Whenever one or more creatures you control deal combat damage to a player, you may reveal the top card of your library and put it into your hand. If you do, you lose life equal to its mana value.', '', 3);
    const adept = mk('Test Adept', 'Creature — Kithkin Wizard', '{1}{W}{U}', 'Whenever this creature deals combat damage to a player, reveal the top card of your library and put that card into your hand. You gain life equal to its mana value.', '2/2', 3);
    const offering = mk('Test Offering', 'Instant', '{1}{W}', 'Destroy target artifact. You gain life equal to its mana value.', '', 2);
    const all = [land, bear, beast, relic, shock, emry, tablet, construct, rummage, thief, tune, thrash, electro, owl, yuriko, prophet, arena, adept, offering];
    Cards.add(all);
    showTab('play'); await wait(200);
    const P = i => G.players[i];
    const start = (n = 2) => {
      ACT = null;
      const seat = (name) => ({ name, bot: false, entries: [{ card: land, n: 60, cmdr: false }] });
      G = buildGame(['Ann', 'Bob', 'Cid'].slice(0, n).map(seat), 40, false);
      G.mull = {}; mullBusy = false; gateFor = 0; G.revealed = true; G.rules = true; G.active = 0; G.phase = 'main1'; G.draws = null;
      G.players.forEach(pl => { pl.z.hand.length = 0; });
      $('#autoUD').checked = true;
      render();
    };
    const put = (c, p = 0, o = {}) => { const y = inst(c, p); y.sick = false; Object.assign(y, o); P(p).z.battlefield.push(y); log('test: ' + c.name + ' is put down'); checkState(); render(); return y; };
    const give = (c, p = 0, zone = 'hand') => { const y = inst(c, p); if (zone === 'library') P(p).z.library.unshift(y); else P(p).z[zone].push(y); log('test: card'); render(); return y; };
    const where = x => (findInst(x.uid) || {}).zone;
    const settle = async () => { for (let k = 0; k < 60 && (stackItems().length || resolving); k++) { if (!resolving) await resolveTop(); await wait(50); } };
    const mana = (p, s) => { const po = poolOf(P(p)); for (const ch of s) po[ch]++; };
    let want = [], yes = true, optPick = 0, toasts = [], text = '0', many = [], asked = [];
    const toast0 = toast; toast = (m, t) => { toasts.push(String(m)); return toast0(m, t); };
    pickTarget = async (t, cands) => { const w = want.shift(); return cands.find(c => w && (w.p != null && c.k === 'player' ? c.p === w.p : c.uid === w.uid)) || cands[0]; };
    confirmBox = async (msg) => typeof yes === 'function' ? yes(String(msg)) : yes;
    pickOption = async (t, opts) => { asked.push(String(t) + ' :: ' + opts.join(' | ')); return typeof optPick === 'function' ? optPick(String(t), opts) : optPick; };
    pickMany = async () => many;
    pickPlayer = async (t, opts, d) => d != null ? d : opts[0];
    pickCards = async (t, items, o) => items.slice(0, (o && o.need) || 1).map(i => i.uid);
    askText = async () => text;
    const POOL = 'WWWWUUUUBBBBRRRRGGGGCCCCCCCC';
    const left = p => Object.values(P(p).pool || {}).reduce((s, v) => s + v, 0);
    const play = async (x, pool = POOL) => { const f = findInst(x.uid); P(f.p).pool = null; mana(f.p, pool); await playAny(f); await wait(60); await settle(); const l = left(f.p); P(f.p).pool = null; return l; };
    const cast = async (c, p = 0, pool = POOL) => { const x = give(c, p); await play(x, pool); return x; };
    const unread = c => unreadLines(c, trigLines(c)).map(u => u.text || u.line || u).join(' | ');
    const hand = p => P(p).z.hand.length;
    const menu = async (y, a, pool = POOL) => { const f = findInst(y.uid); P(f.p).pool = null; mana(f.p, pool); await ctxExtraAct(a, f); await wait(60); await settle(); const l = left(f.p); P(f.p).pool = null; return l; };
    const items = y => { const it = []; ctxExtra(it, findInst(y.uid)); return it.map(i => i[0] + '→' + i[1]).join(' | '); };
    const use = async (x, re, pool = POOL) => { const f = findInst(x.uid), ab = abilitiesOf(f.zone === 'battlefield' ? cardNow(f.x) : f.x.card).find(a => a.zone === f.zone && re.test(a.label || a.effect || '')); if (!ab) return 'no such ability'; P(f.p).pool = null; mana(f.p, pool); const r = await activate(f, ab); await wait(60); await settle(); const l = left(f.p); P(f.p).pool = null; return r === false ? 'refused' : l; };
    const combat = async () => { for (let i = 0; i < 8 && /^(attack|block|damage)$/.test(phase()); i++) { nextPhase(); await settle(); await wait(30); } };
    const turn = async () => { endTurn(); await wait(60); await settle(); await wait(60); };
    const lib = (p, n = 6) => { for (let i = 0; i < n; i++) give(land, p, 'library'); };
    let x, y, b, h, l, lf, r;
    const toMain = async () => { for (let i = 0; i < 4 && phase() !== 'main1'; i++) { nextPhase(); await settle(); await wait(30); } await settle(); await wait(30); };      // the game may have walked through upkeep and draw by itself
    const round = async () => { await turn(); await toMain(); await turn(); await toMain(); };      // the other player's turn, then back to this one's main phase
    const said = re => G.log.some(e => re.test(e.msg));
    const tail = (n = 6) => G.log.slice(-n).map(e => e.msg).join(' | ');
    const drain = async () => { for (let i = 0; i < 8 && (stackItems().length || resolving); i++) { await settle(); await wait(40); } };
    const enter = async (c, p = 0) => { const g0 = give(c, p); moveInst(g0.uid, p, 'battlefield'); await wait(40); await drain(); return g0; };
    let a, t, n0, g, g2, z, k, c1, c2, c3;

    for (const c of [emry, tablet, construct, thief, tune])
      ok(`${c.name}: no line is left unread`, !unread(c), unread(c));

    // ---------- Emry ----------
    start(); a = put(emry, 0); a.sick = false; g = give(relic, 0, 'graveyard'); g2 = give(bear, 0, 'graveyard'); optPick = 0; await use(a, /Choose target artifact card/i, ''); await drain();
    ok('Emry: the artifact card in your graveyard may be cast this turn', g.gyT === turnKey() && /x:gyc/.test(items(g)) && !/x:gyc/.test(items(g2)), `${g.gyT} ${items(g)} ${tail()}`);
    await menu(g, 'x:gyc', 'C'); await drain();
    ok('…and it is, from the graveyard, for its mana cost', where(g) === 'battlefield', `${where(g)} ${tail()}`);
    start(); a = put(emry, 0); a.sick = false; g = give(relic, 0, 'graveyard'); optPick = 0; await use(a, /Choose target artifact card/i, ''); await drain(); await turn(); await toMain();
    ok('…the next turn it is no longer offered', !/x:gyc/.test(items(g)), items(g));

    // ---------- "Mill a card. You may play that card this turn." ----------
    start(); g = give(relic, 0, 'library'); a = await enter(tablet, 0);
    ok('Tablet of Discovery: the milled card may be played this turn', where(g) === 'graveyard' && /x:gyc/.test(items(g)), `${where(g)} ${items(g)} ${tail()}`);
    await menu(g, 'x:gyc', 'C'); await drain();
    ok('…cast from the graveyard', where(g) === 'battlefield', `${where(g)} ${tail()}`);

    // ---------- "you may exile that card from your graveyard. If you do, you may play that card this turn." ----------
    start(); put(construct, 0); g = give(relic, 0); yes = true; await cast(rummage, 0, 'R'); await drain();
    ok('Containment Construct: the discarded card is exiled and may be played', where(g) === 'exile' && mayPlay(g, 0), `${where(g)} ${JSON.stringify(g.mp)} ${tail()}`);
    await play(g, 'C'); await drain();
    ok('…and it is played from exile', where(g) === 'battlefield', `${where(g)} ${tail()}`);
    start(); put(construct, 0); g = give(relic, 0); yes = false; await cast(rummage, 0, 'R'); await drain(); yes = true;
    ok('…or left in the graveyard, with no permission', where(g) === 'graveyard' && !g.mp && !/x:gyc/.test(items(g)), `${where(g)} ${JSON.stringify(g.mp)} ${tail()}`);

    // ---------- "exile target instant or sorcery card from an opponent's graveyard. You may cast it this turn." ----------
    start(); g = give(shock, 1, 'graveyard'); optPick = 0; want = [g]; a = await enter(thief, 0);
    ok('the exiled card may be cast by the one who exiled it', where(g) === 'exile' && mayPlay(g, 0) && !mayPlay(g, 1), `${where(g)} ${JSON.stringify(g.mp)} ${tail()}`);
    want = [{ p: 1 }]; await play(g, 'R'); await drain();
    ok('…and is', P(1).life === 38, `${P(1).life} ${where(g)} ${tail()}`);

    // ---------- a sentence after "…in any order." is not swallowed ----------
    start(); a = put(bear, 0); a.counters = { '+1/+1': 1 }; h = hand(0); optPick = 0; many = [0]; await cast(tune, 0, 'UC'); await drain(); many = [];
    ok('"Look at the top four… Proliferate.": a card in hand and one more counter', hand(0) === h + 1 && a.counters['+1/+1'] === 2, `${hand(0) - h} ${JSON.stringify(a.counters)} ${tail()}`);

    // ---------- a part left by hand in between: no card is guessed ----------
    start(); c1 = give(relic, 0, 'library'); c2 = give(bear, 0, 'library'); await cast(thrash, 0, 'R'); await drain();
    ok('"…Choose one of them. You may play that card this turn.": left to the players, neither card gets the permission', where(c1) === 'exile' && where(c2) === 'exile' && !c1.mp && !c2.mp && said(/by hand/i), `${where(c1)} ${where(c2)} ${JSON.stringify(c1.mp)} ${tail()}`);


    // ---------- "You may pay {X}. When you do, …" ----------
    ok('Electro: no line is left unread', !unread(electro), unread(electro));
    const tappedLands = () => P(0).z.battlefield.filter(q => /Land/.test(q.card.type) && q.tapped).length;
    start(); a = put(electro, 0); put(land, 0); put(land, 0); put(land, 0); text = '3'; want = [{ p: 1 }]; G.phase = 'attack'; await toggleAttack(a, 0, 1); await combat(); await drain();
    ok('"You may pay {X}. When you do, he deals X damage to target player": X = 3', P(1).life === 35 && tappedLands() === 3, `${P(1).life} ${tappedLands()} ${tail(8)}`);
    start(); a = put(electro, 0); put(land, 0); put(land, 0); put(land, 0); text = ''; want = [{ p: 1 }]; G.phase = 'attack'; await toggleAttack(a, 0, 1); await combat(); await drain();
    ok('…nothing typed: nothing paid, only the combat damage', P(1).life === 38 && tappedLands() === 0, `${P(1).life} ${tappedLands()} ${tail(8)}`);
    start(); a = put(electro, 0); put(land, 0); put(land, 0); text = '5'; want = [{ p: 1 }]; G.phase = 'attack'; await toggleAttack(a, 0, 1); await combat(); await drain(); text = '0';
    ok('…more than can be paid: nothing happens', P(1).life === 38 && tappedLands() === 0, `${P(1).life} ${tappedLands()} ${tail(8)}`);
    start(); P(0).pool = null; mana(0, 'CC'); text = '2'; g = give(owl, 0); moveInst(g.uid, 0, 'battlefield'); await wait(40); await drain(); text = '0';
    ok('"…put X +1/+1 counters on him"', (g.counters['+1/+1'] || 0) === 2, `${JSON.stringify(g.counters)} ${tail()}`);

    // ---------- Yuriko: "reveal the top card… Each opponent loses life equal to that card's mana value." ----------
    for (const c of [yuriko, prophet, arena, adept, offering])
      ok(`${c.name}: no line is left unread`, !unread(c), unread(c));
    start(3); a = put(yuriko, 0); g = give(beast, 0, 'library'); h = hand(0); G.phase = 'attack'; await toggleAttack(a, 0, 1); await combat(); await drain();
    ok('Yuriko: the top card goes to hand and each opponent loses its mana value', where(g) === 'hand' && hand(0) === h + 1 && P(1).life === 40 - 1 - 4 && P(2).life === 36 && P(0).life === 40, `${where(g)} ${P(0).life} ${P(1).life} ${P(2).life} ${tail(8)}`);
    start(); a = put(prophet, 0); await round(); g = give(beast, 0, 'library'); l = P(0).life; lf = P(1).life; await round(); await drain();
    ok('Twilight Prophet: X is that card\'s mana value — they lose 4, you gain 4', where(g) === 'hand' && P(1).life === lf - 4 && P(0).life === l + 4, `${where(g)} ${P(0).life - l} ${P(1).life - lf} ${tail(8)}`);
    start(); put(arena, 0); a = put(bear, 0); g = give(beast, 0, 'library'); yes = true; G.phase = 'attack'; await toggleAttack(a, 0, 1); await combat(); await drain();
    ok('Stronghold Arena: you may — the card, and 4 life lost', where(g) === 'hand' && P(0).life === 36, `${where(g)} ${P(0).life} ${tail(8)}`);
    start(); put(arena, 0); a = put(bear, 0); g = give(beast, 0, 'library'); yes = false; G.phase = 'attack'; await toggleAttack(a, 0, 1); await combat(); await drain(); yes = true;
    ok('…or not: no card, no life lost', where(g) === 'library' && P(0).life === 40, `${where(g)} ${P(0).life} ${tail(8)}`);
    start(); a = put(adept, 0); g = give(beast, 0, 'library'); G.phase = 'attack'; await toggleAttack(a, 0, 1); await combat(); await drain();
    ok('Augury Adept: you gain life equal to its mana value', where(g) === 'hand' && P(0).life === 44, `${where(g)} ${P(0).life} ${tail(8)}`);
    start(); a = put(yuriko, 0); P(0).z.library.length = 0; G.phase = 'attack'; await toggleAttack(a, 0, 1); await combat(); await drain();
    ok('…an empty library: nothing revealed, no life lost beyond the combat damage', P(1).life === 39, `${P(1).life} ${tail(8)}`);
    const relic3 = mk('Test Relic Three', 'Artifact', '{3}', '', '', 3);
    start(); a = put(relic3, 1); want = [a]; await cast(offering, 0, 'WC'); await drain();
    ok('Divine Offering: "its" is the artifact destroyed', where(a) === 'graveyard' && P(0).life === 43, `${where(a)} ${P(0).life} ${tail()}`);
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
