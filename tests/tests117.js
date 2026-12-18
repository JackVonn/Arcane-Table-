// Card texts the game did not act on: Visions of Beyond, Keening Stone, Increasing Confusion, Borrowing 100,000 Arrows,
// Grindstone, Sphinx's Tutelage, Incinerate, Banefire, Questing Beast; a question left open does not block the next game.
//   bash run.sh tests117.js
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
    const visions = mk('Visions of Beyond', 'Instant', '{U}', 'Draw a card. If a graveyard has twenty or more cards in it, draw three cards instead.', '', 1);
    const stone = mk('Keening Stone', 'Artifact', '{6}', "{5}, {T}: Target player mills X cards, where X is the number of cards in that player's graveyard.", '', 6);
    const confusion = mk('Increasing Confusion', 'Sorcery', '{X}{U}', "Target player mills X cards. If this spell was cast from a graveyard, that player mills twice that many cards instead.\nFlashback {X}{U} (You may cast this card from your graveyard for its flashback cost. Then exile it.)", '', 1);
    const arrows = mk('Borrowing 100,000 Arrows', 'Sorcery', '{2}{U}', 'Draw a card for each tapped creature target opponent controls.', '', 3);
    const grind = mk('Grindstone', 'Artifact', '{1}', '{3}, {T}: Target player mills two cards. If two cards that share a color were milled this way, repeat this process.', '', 1);
    const tutelage = mk("Sphinx's Tutelage", 'Enchantment', '{2}{U}', "Whenever you draw a card, target opponent mills two cards. If two nonland cards that share a color were milled this way, repeat this process.\n{5}{U}: Draw a card, then discard a card.", '', 3);
    const incinerate = mk('Incinerate', 'Instant', '{1}{R}', "Incinerate deals 3 damage to any target. A creature dealt damage this way can't be regenerated this turn.", '', 2);
    const banefire = mk('Banefire', 'Sorcery', '{X}{R}', "Banefire deals X damage to any target.\nIf X is 5 or more, this spell can't be countered and the damage can't be prevented.", '', 1);
    const quester = mk('Questing Beast', 'Legendary Creature — Beast', '{2}{G}{G}', "Vigilance, deathtouch, haste\nQuesting Beast can't be blocked by creatures with power 2 or less.\nCombat damage that would be dealt by creatures you control can't be prevented.\nWhenever Questing Beast deals combat damage to an opponent, it deals that much damage to target planeswalker that player controls.", '4/4', 4);
    const regen = mk('Test Regenerator', 'Creature — Troll', '{1}{G}', '{G}: Regenerate this creature.', '2/2', 2);
    const redA = mk('Test Red A', 'Creature — Goblin', '{1}{R}', '', '2/1', 2), redB = mk('Test Red B', 'Creature — Goblin', '{R}', '', '1/1', 1);
    const blueC = mk('Test Blue C', 'Creature — Bird', '{1}{U}', '', '1/2', 2), greenD = mk('Test Green D', 'Creature — Elf', '{G}', '', '1/1', 1);
    const gold = mk('Test Gold E', 'Creature — Elf', '{R}{G}', '', '2/2', 2);
    const all = [visions, stone, confusion, arrows, grind, tutelage, incinerate, banefire, quester, regen, redA, redB, blueC, greenD, gold];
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
    const gyEl = y => document.querySelector(`#handbar .gyplay[data-uid="${y.uid}"], .hand .gyplay[data-uid="${y.uid}"]`);
    const dbl = async el => { el.dispatchEvent(new MouseEvent('dblclick', { bubbles: true })); await wait(120); await settle(); };
    const fill = (p, c, n, zone) => { for (let i = 0; i < n; i++) give(c, p, zone); };
    const gyN = p => P(p).z.graveyard.length;
    const libN = p => P(p).z.library.length;
    for (const c of [visions, stone, confusion, arrows, grind, tutelage, incinerate, banefire, quester]) ok(`${c.name}: nothing is left to the players`, !unread(c), unread(c));

    // ---------- Visions of Beyond ----------
    start(); lib(0, 8); fill(1, land, 19, 'graveyard'); let h0 = hand(0);
    await cast(visions, 0, 'U'); ok('with 19 cards in the graveyards it draws one', hand(0) === h0 + 1, `${hand(0) - h0}`);
    start(); lib(0, 8); fill(1, land, 20, 'graveyard'); h0 = hand(0);
    await cast(visions, 0, 'U'); ok('with 20 cards in one graveyard (an opponent\'s) it draws three', hand(0) === h0 + 3, `${hand(0) - h0}`);
    start(); lib(0, 8); fill(0, land, 12, 'graveyard'); fill(1, land, 12, 'graveyard'); h0 = hand(0);
    await cast(visions, 0, 'U'); ok('twenty cards between two graveyards is not twenty in a graveyard: one card', hand(0) === h0 + 1, `${hand(0) - h0}`);
    ok('…and it asked nothing by hand', !toasts.some(t => /by hand/i.test(t)));

    // ---------- Keening Stone ----------
    start(); x = put(stone, 0); fill(1, land, 5, 'graveyard'); fill(1, land, 30, 'library'); want = [{ p: 1 }];
    let g0 = gyN(1), l0 = libN(1); r = await use(x, /mills/, 'CCCCC'); await settle();
    ok('Keening Stone mills as many cards as are in that player\'s graveyard (5 → 10)', gyN(1) === g0 * 2 && libN(1) === l0 - 5, `${g0} → ${gyN(1)}, library ${l0} → ${libN(1)} ${r}`);
    ok('…and the Stone is tapped', findInst(x.uid).x.tapped === true);
    start(); x = put(stone, 0); fill(0, land, 3, 'graveyard'); fill(1, land, 30, 'library'); want = [{ p: 1 }]; l0 = libN(1);
    r = await use(x, /mills/, 'CCCCC'); await settle();
    ok('with an empty graveyard it mills nothing (and the target\'s own graveyard is what counts, not yours)', gyN(1) === 0 && libN(1) === l0 && gyN(0) === 3, `${gyN(1)} ${libN(1)} ${l0}`);
    ok('…and nothing is left to do by hand', !toasts.some(t => /by hand/i.test(t)), toasts.filter(t => /by hand/i.test(t)).join(' / '));

    // ---------- Increasing Confusion ----------
    start(); fill(1, land, 30, 'library'); text = '3'; want = [{ p: 1 }]; mana(0, 'UUUU'); y = give(confusion, 0); await playAny(findInst(y.uid)); await wait(80); await settle();
    ok('cast from the hand with X = 3 it mills three', gyN(1) === 3 && where(y) === 'graveyard', `${gyN(1)} ${where(y)} ${toasts.slice(-1)}`);
    P(0).pool = null; text = '2'; want = [{ p: 1 }]; mana(0, 'UUU'); g0 = gyN(1);
    ok('then it can be cast with flashback', !!gyEl(y), gyEl(y) ? '' : 'not shown');
    if (gyEl(y)) await dbl(gyEl(y));
    ok('with flashback and X = 2 it mills twice that many: four', gyN(1) === g0 + 4 && where(y) === 'exile', `${gyN(1) - g0} ${where(y)} ${toasts.slice(-1)}`);

    // ---------- Borrowing 100,000 Arrows ----------
    start(); lib(0, 8); put(bear, 1, { tapped: true }); put(bear, 1, { tapped: true }); put(bear, 1); put(beast, 0, { tapped: true }); want = [{ p: 1 }]; h0 = hand(0);
    await cast(arrows, 0, 'UUU'); ok('it draws a card for each tapped creature the target opponent controls (2 of 3; yours does not count)', hand(0) === h0 + 2, `${hand(0) - h0}`);
    ok('…and nothing is left to do by hand', !toasts.some(t => /by hand/i.test(t)), toasts.filter(t => /by hand/i.test(t)).join(' / '));
    start(); lib(0, 8); put(bear, 1); want = [{ p: 1 }]; h0 = hand(0);
    await cast(arrows, 0, 'UUU'); ok('with none tapped it draws nothing', hand(0) === h0, `${hand(0) - h0}`);

    // ---------- Grindstone ----------
    const lib2 = (p, cs) => { P(p).z.library.length = 0; for (const c of cs.slice().reverse()) give(c, p, 'library'); };
    start(); x = put(grind, 0); lib2(1, [redA, redB, blueC, greenD, land, land, land, land]); want = [{ p: 1 }];
    r = await use(x, /mills/, 'CCC'); await settle();
    ok('two red cards share a color: it mills again (and then blue + green do not: 4 cards in all)', gyN(1) === 4 && libN(1) === 4, `${gyN(1)} milled, library ${libN(1)} ${r}`);
    start(); x = put(grind, 0); lib2(1, [redA, blueC, redB, greenD, land, land]); want = [{ p: 1 }];
    r = await use(x, /mills/, 'CCC'); await settle();
    ok('red and blue share nothing: it mills two and stops', gyN(1) === 2 && libN(1) === 4, `${gyN(1)} ${libN(1)}`);
    start(); x = put(grind, 0); lib2(1, [gold, redA, greenD, blueC, redB, land, land]); want = [{ p: 1 }];
    r = await use(x, /mills/, 'CCC'); await settle();
    ok('a red-green card and a red one share red: again; then green and blue: stop (4 cards)', gyN(1) === 4 && libN(1) === 3, `${gyN(1)} ${libN(1)}`);
    start(); x = put(grind, 0); lib2(1, [redA, redB, redA, redB]); want = [{ p: 1 }];
    r = await use(x, /mills/, 'CCC'); await settle();
    ok('it stops when the library runs out', gyN(1) === 4 && libN(1) === 0, `${gyN(1)} ${libN(1)}`);
    start(); x = put(grind, 0); lib2(1, [land, land, land, land, redA, redB]); want = [{ p: 1 }];
    r = await use(x, /mills/, 'CCC'); await settle();
    ok('two lands share no color: it stops', gyN(1) === 2 && libN(1) === 4, `${gyN(1)} ${libN(1)}`);

    // ---------- Sphinx's Tutelage ----------
    start(); lib(0, 8); put(tutelage, 0); lib2(1, [redA, redB, blueC, greenD, land, land, land, land]); want = [{ p: 1 }, { p: 1 }, { p: 1 }]; h0 = hand(0);
    draw(0, 1); await wait(80); await settle();
    ok('whenever you draw, the opponent mills two, and two nonland cards sharing a color mean it repeats', gyN(1) === 4 && libN(1) === 4, `${gyN(1)} ${libN(1)} ${toasts.slice(-1)}`);
    start(); lib(0, 8); put(tutelage, 0); lib2(1, [redA, blueC, redB, land]); want = [{ p: 1 }]; draw(0, 1); await wait(80); await settle();
    ok('without a shared color it mills two once', gyN(1) === 2, `${gyN(1)}`);
    ok('…and nothing was left to do by hand', !toasts.some(t => /by hand/i.test(t)), toasts.filter(t => /by hand/i.test(t)).join(' / '));

    // ---------- Incinerate ----------
    start(); put(land, 1); y = put(regen, 1); y.regen = 1; mana(0, 'RR'); want = [{ uid: y.uid }]; mana(0, 'RR');
    let ins = give(incinerate, 0); await play(ins, 'RR');
    ok('a regeneration shield does not save the creature it was dealt 3 damage', where(y) === 'graveyard', `${where(y)} regen ${y.regen}`);
    start(); y = put(regen, 1); y.regen = 1; ins = give(shock, 0); want = [{ uid: y.uid }]; await play(ins, 'RR');
    ok('(with an ordinary Shock the shield is still used: 2 damage to a 2/2 regenerates)', where(y) === 'battlefield' && y.tapped === true, `${where(y)} tapped ${y.tapped}`);
    start(); y = put(regen, 1); y.regen = 1; y.noRegenT = undefined; want = [{ uid: y.uid }]; ins = give(incinerate, 0); await play(ins, 'RR');
    start(); y = put(bear, 1); want = [{ uid: y.uid }]; ins = give(incinerate, 0); await play(ins, 'RR');
    ok('Incinerate still kills an ordinary creature, and nothing is left to do by hand', where(y) === 'graveyard' && !toasts.some(t => /by hand/i.test(t)), `${where(y)} ${toasts.filter(t => /by hand/i.test(t)).join(' / ')}`);

    // ---------- Banefire ----------
    start(); G.prevAll = turnKey(); text = '5'; want = [{ p: 1 }]; mana(0, 'RRRRRR'); y = give(banefire, 0); await playAny(findInst(y.uid)); await wait(80); await settle();
    ok('Banefire with X = 5 deals its damage even when all damage would be prevented', P(1).life === 35, `life ${P(1).life}`);
    start(); G.prevAll = turnKey(); text = '4'; want = [{ p: 1 }]; mana(0, 'RRRRR'); y = give(banefire, 0); await playAny(findInst(y.uid)); await wait(80); await settle();
    ok('…with X = 4 the damage is prevented', P(1).life === 40, `life ${P(1).life}`);

    // ---------- Questing Beast ----------
    start(); G.prevAll = turnKey(); G.active = 0; put(land, 0); y = put(beast, 0); x = put(quester, 0); G.phase = 'attack';
    toggleAttack(y, 0, 1); await settle(); nextPhase(); await settle(); await combat();
    ok('with Questing Beast, combat damage by your creatures can\'t be prevented', P(1).life === 36, `life ${P(1).life}`);
    start(); G.prevAll = turnKey(); G.active = 0; y = put(beast, 0); G.phase = 'attack';
    toggleAttack(y, 0, 1); await settle(); nextPhase(); await settle(); await combat();
    ok('…without it the same damage is prevented', P(1).life === 40, `life ${P(1).life}`);
    start(); G.active = 0; y = put(beast, 0); G.phase = 'attack';
    toggleAttack(y, 0, 1); await settle(); nextPhase(); await settle(); await combat();
    ok('(and with nothing to prevent it the 4/4 does hit for 4)', P(1).life === 36, `life ${P(1).life}`);
    start(); G.fog = turnKey(); G.active = 0; put(land, 0); y = put(beast, 0); x = put(quester, 0); G.phase = 'attack';
    toggleAttack(y, 0, 1); await settle(); nextPhase(); await settle(); await combat();
    ok('Fog does not stop the combat damage of creatures you control while you have Questing Beast', P(1).life === 36, `life ${P(1).life}`);
    start(); G.fog = turnKey(); G.active = 0; y = put(beast, 0); G.phase = 'attack';
    toggleAttack(y, 0, 1); await settle(); nextPhase(); await settle(); await combat();
    ok('…and without it Fog still does', P(1).life === 40, `life ${P(1).life}`);

    // ---------- a question left open when its game was replaced ----------
    start(); const oldG = G; start(); discardBusy = gameKey(oldG); for (let i = 0; i < 9; i++) give(land, 0, 'hand');
    await askDiscard(0, 2); await settle();
    ok('a leftover "discarding" flag from an earlier game does not stop the next game\'s discard', hand(0) === 7 || (G.active === 1 && hand(0) === 7), `hand ${hand(0)} busy ${discardBusy === false ? 'no' : 'yes'}`);
    ok('…and the flag is cleared afterwards', discardBusy === false, String(discardBusy === false));
    start(); discardBusy = gameKey(G); for (let i = 0; i < 9; i++) give(land, 0, 'hand'); const n9 = hand(0);
    await askDiscard(0, 2); await wait(60);
    ok('while the same game is asking, a second ask is ignored', hand(0) === n9, `hand ${hand(0)}`);
    discardBusy = false;
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
