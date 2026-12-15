// Auras that enchant a player (Curses): the player is remembered, and the steps, attacks, draws, spells and
// lasting rules that speak of "enchanted player" are theirs
//   bash run.sh tests94.js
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
    const opulence = mk('Test Opulence', 'Enchantment — Aura Curse', '{R}', 'Enchant player\nWhenever enchanted player is attacked, create a Gold token. Each opponent attacking that player does the same. (A Gold token is an artifact with "Sacrifice this token: Add one mana of any color.")', '', 1);
    const fraying = mk('Test Fraying', 'Enchantment — Aura Curse', '{2}{U}', 'Enchant player\nAt the beginning of each end step, enchanted player mills X cards, where X is the number of cards put into their graveyard from anywhere this turn.', '', 3);
    const unbinding = mk('Test Thirst', 'Enchantment — Aura Curse', '{4}{B}', "Enchant player\nAt the beginning of enchanted player's upkeep, that player loses 2 life.", '', 5);
    const haze = mk('Test Haze', 'Enchantment — Aura', '{2}{U}', "Enchant player\nAt the beginning of enchanted player's first upkeep each turn, that player gets an additional upkeep step after this step.", '', 3);
    const wisdom = mk("Test Fool's Wisdom", 'Enchantment — Aura Curse', '{4}{B}{B}', 'Enchant player\nWhenever enchanted player draws a card, they lose 2 life and you gain 2 life.', '', 6);
    const trespass = mk("Test Trespasser", 'Enchantment — Aura Curse', '{1}{B}', 'Enchant player\nWhenever a creature enchanted player controls enters, that player loses 1 life and you gain 1 life.', '', 2);
    const hold = mk("Test Death's Hold", 'Enchantment — Aura Curse', '{3}{B}{B}', 'Enchant player\nCreatures enchanted player controls get -1/-1.', '', 5);
    const wound = mk('Test Wound', 'Enchantment — Aura Curse', '{3}{B}{B}', "Enchant player\nEnchanted player can't gain life.", '', 5);
    const exhaust = mk('Test Exhaustion', 'Enchantment — Aura Curse', '{2}{W}{W}', "Enchant player\nEnchanted player can't cast more than one spell each turn.", '', 4);
    const blood = mk('Test Bloodletting', 'Enchantment — Aura Curse', '{3}{R}{R}', 'Enchant player\nIf a source would deal damage to enchanted player, it deals double that damage to that player instead.', '', 5);
    const stalked = mk('Test Stalked Prey', 'Enchantment — Aura Curse', '{1}{R}', 'Enchant player\nWhenever a creature deals combat damage to enchanted player, put a +1/+1 counter on that creature.', '', 2);
    const predation = mk('Test Predation', 'Enchantment — Aura Curse', '{2}{G}', 'Enchant player\nWhenever a creature attacks enchanted player, put a +1/+1 counter on it.', '', 3);
    const vengeance = mk('Test Vengeance', 'Enchantment — Aura Curse', '{B}', 'Enchant player\nWhenever enchanted player casts a spell, put a spite counter on this Aura.', '', 1);
    const truce = mk('Test Truce', 'Enchantment — Aura', '{1}{U}', "Enchant opponent\nAt the beginning of enchanted opponent's end step, you and that player each draw a card.", '', 2);
    const obsession = mk('Test Obsession', 'Enchantment — Aura Curse', '{4}{R}', "Enchant player\nAt the beginning of enchanted player's draw step, that player draws two additional cards.\nAt the beginning of enchanted player's end step, that player discards their hand.", '', 5);
    const graves = mk('Test Shallow Graves', 'Enchantment — Aura Curse', '{2}{B}', 'Enchant player\nWhenever a player attacks enchanted player with one or more creatures, that attacking player may create a tapped 2/2 black Zombie creature token.', '', 3);
    const lifer = mk('Test Lifer', 'Instant', '{W}', 'You gain 3 life.', '', 1);
    const mulch = mk('Test Mulch', 'Instant', '{B}', 'Mill three cards.', '', 1);
    const all = [land, bear, beast, relic, shock, opulence, fraying, unbinding, haze, wisdom, trespass, hold, wound, exhaust, blood, stalked, predation, vengeance, truce, obsession, graves, lifer, mulch];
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
    const toks = (p, re) => P(p).z.battlefield.filter(q => q.token && re.test(q.card.name + ' ' + q.card.type));
    const attack = async (as, p, d) => { G.phase = 'attack'; for (const a of [].concat(as)) await toggleAttack(a, p, d); await combat(); await drain(); };
    const gy = p => P(p).z.graveyard.length;
    // the Aura is cast by player p on player on
    const curse = async (c, p, on, pool) => { want = [{ p: on }]; const x = await cast(c, p, pool || POOL); await drain(); return x; };
    let a, t, g, w, e, n0, cu;

    for (const c of [opulence, fraying, unbinding, haze, wisdom, trespass, hold, wound, exhaust, blood, stalked, predation, vengeance, truce, obsession, graves])
      ok(`${c.name}: no line is left unread`, !unread(c), unread(c));

    // ---------- the Aura is on the player it was cast on ----------
    start(3); cu = await curse(opulence, 0, 2);
    ok('a Curse is attached to the player chosen and stays on the battlefield', where(cu) === 'battlefield' && cu.attP === 2 && said(/Test Opulence is attached to /), `${where(cu)} ${cu.attP} ${tail()}`);
    a = put(bear, 0); await attack(a, 0, 2);
    ok('Curse of Opulence: you attack the enchanted player — a Gold token for you', toks(0, /Gold/).length === 1 && toks(1, /Gold/).length === 0, `${toks(0, /Gold/).length} ${toks(1, /Gold/).length} ${tail(8)}`);
    await turn(); await toMain(); b = put(bear, 1); await attack(b, 1, 2);
    ok('…another player attacks them: a Gold token for you and one for the attacker', toks(0, /Gold/).length === 2 && toks(1, /Gold/).length === 1 && toks(2, /Gold/).length === 0, `${toks(0, /Gold/).length} ${toks(1, /Gold/).length} ${toks(2, /Gold/).length} ${tail(8)}`);
    await turn(); await toMain(); await turn(); await toMain(); n0 = toks(0, /Gold/).length; a.tapped = false; await attack(a, 0, 1);
    ok('…attacking someone else: nothing', toks(0, /Gold/).length === n0, `${toks(0, /Gold/).length} ${n0} ${tail()}`);

    // ---------- Fraying Sanity ----------
    start(); lib(1, 30); cu = await curse(fraying, 0, 1, 'UCC');
    P(1).z.hand.push(...[0, 1, 2].map(() => inst(land, 1))); for (const y of P(1).z.hand.slice(0, 3)) moveInst(y.uid, 1, 'graveyard');
    n0 = gy(1); await turn(); await drain();
    ok('Fraying Sanity: at the end step the enchanted player mills as many cards as went to their graveyard this turn', n0 === 3 && gy(1) === 6, `${n0} → ${gy(1)} ${tail(8)}`);

    // ---------- "At the beginning of enchanted player's upkeep" ----------
    start(3); cu = await curse(unbinding, 0, 1); l = P(1).life; await turn(); await toMain();
    ok('"enchanted player\'s upkeep": on their turn, that player loses 2 life', P(1).life === l - 2 && P(0).life === 40 && P(2).life === 40, `${P(0).life} ${P(1).life} ${P(2).life} ${tail(8)}`);
    await turn(); await toMain();
    ok('…not in another player\'s upkeep', P(1).life === l - 2 && P(2).life === 40, `${P(1).life} ${P(2).life}`);

    // ---------- Paradox Haze ----------
    start(); put(unbinding, 0).attP = 1; cu = await curse(haze, 0, 1, 'UCC'); l = P(1).life; await turn(); await toMain(); await drain();
    ok('Paradox Haze: an additional upkeep step — the upkeep trigger happens twice, the Haze only once', P(1).life === l - 4 && phase() === 'main1' && G.active === 1, `${l - P(1).life} ${phase()} ${G.active} ${tail(10)}`);

    // ---------- draws ----------
    start(); lib(1, 6); cu = await curse(wisdom, 0, 1); l = P(1).life; lf = P(0).life; await turn(); await toMain(); await drain();
    ok("Curse of Fool's Wisdom: the enchanted player draws — they lose 2, you gain 2", P(1).life === l - 2 && P(0).life === lf + 2, `${l - P(1).life} ${P(0).life - lf} ${tail(8)}`);

    // ---------- "a creature enchanted player controls enters" ----------
    start(); cu = await curse(trespass, 0, 1); await turn(); await toMain(); await cast(bear, 1, 'GC'); await drain();
    ok("Trespasser's Curse: their creature enters — they lose 1, you gain 1", P(1).life === 39 && P(0).life === 41, `${P(0).life} ${P(1).life} ${tail()}`);
    await turn(); await toMain(); await cast(bear, 0, 'GC'); await drain();
    ok('…your own creature: nothing', P(1).life === 39 && P(0).life === 41, `${P(0).life} ${P(1).life} ${tail()}`);

    // ---------- lasting rules ----------
    start(3); a = put(beast, 1); b = put(beast, 2); c = put(beast, 0); cu = await curse(hold, 0, 1); G.seq++; checkState();
    ok("Curse of Death's Hold: only the enchanted player's creatures get -1/-1", pt(a, 1).join('/') === '3/3' && pt(b, 2).join('/') === '4/4' && pt(c, 0).join('/') === '4/4', `${pt(a, 1)} ${pt(b, 2)} ${pt(c, 0)}`);
    start(3); cu = await curse(wound, 0, 1); await cast(lifer, 1, 'W'); await drain(); await cast(lifer, 2, 'W'); await drain();
    ok("\"Enchanted player can't gain life\": they don't, another player does", P(1).life === 40 && P(2).life === 43, `${P(1).life} ${P(2).life} ${tail()}`);
    start(3); cu = await curse(exhaust, 0, 1); await cast(lifer, 1, 'W'); await drain(); g = give(lifer, 1); await play(g, 'W'); await drain();
    ok('Curse of Exhaustion: the enchanted player\'s second spell this turn can\'t be cast', P(1).life === 43 && where(g) === 'hand', `${P(1).life} ${where(g)} ${toasts.slice(-1)}`);
    await cast(lifer, 2, 'W'); await drain(); await cast(lifer, 2, 'W'); await drain();
    ok('…another player is free', P(2).life === 46, `${P(2).life}`);
    start(3); cu = await curse(blood, 0, 1); want = [{ p: 1 }]; await cast(shock, 0, 'R'); await drain(); want = [{ p: 2 }]; await cast(shock, 0, 'R'); await drain();
    ok('Curse of Bloodletting: damage to the enchanted player is doubled, to another player not', P(1).life === 36 && P(2).life === 38, `${P(1).life} ${P(2).life} ${tail()}`);

    // ---------- combat ----------
    start(3); cu = await curse(stalked, 0, 1); a = put(bear, 0); await attack(a, 0, 1);
    ok('Curse of Stalked Prey: combat damage to the enchanted player — a +1/+1 counter on the creature', (a.counters['+1/+1'] || 0) === 1 && P(1).life === 38, `${JSON.stringify(a.counters)} ${P(1).life} ${tail(8)}`);
    start(3); cu = await curse(predation, 0, 1); a = put(bear, 0); b = put(bear, 0); G.phase = 'attack'; await toggleAttack(a, 0, 1); await toggleAttack(b, 0, 2); await combat(); await drain();
    ok('Curse of Predation: the creature attacking the enchanted player gets the counter, the other does not', (a.counters['+1/+1'] || 0) === 1 && !(b.counters['+1/+1'] > 0) && P(1).life === 37 && P(2).life === 38, `${JSON.stringify(a.counters)} ${JSON.stringify(b.counters)} ${P(1).life} ${P(2).life} ${tail(8)}`);
    start(3); cu = await curse(graves, 0, 2); await turn(); await toMain(); b = put(bear, 1); yes = true; await attack(b, 1, 2);
    ok('Curse of Shallow Graves: the attacking player may create the Zombie', toks(1, /Zombie/).length === 1 && toks(0, /Zombie/).length === 0, `${toks(0, /Zombie/).length} ${toks(1, /Zombie/).length} ${tail(8)}`);

    // ---------- spells ----------
    start(3); cu = await curse(vengeance, 0, 1); await cast(lifer, 1, 'W'); await drain(); await cast(lifer, 2, 'W'); await drain();
    ok('Curse of Vengeance: a spite counter for each spell the enchanted player casts, none for others', (cu.counters.spite || 0) === 1, `${JSON.stringify(cu.counters)} ${tail()}`);

    // ---------- "Enchant opponent", two steps ----------
    start(); lib(0, 5); lib(1, 5); cu = await curse(truce, 0, 1, 'UC'); await turn(); await toMain(); h = hand(0); l = hand(1); await turn(); await drain();
    ok('Tenuous Truce: at the enchanted opponent\'s end step you and that player each draw a card', hand(0) >= h + 1 && hand(1) === l + 1, `${hand(0) - h} ${hand(1) - l} ${tail(8)}`);
    start(); lib(1, 12); cu = await curse(obsession, 0, 1); h = hand(1); await turn(); await toMain(); await drain();
    ok('Curse of Obsession: two additional cards in their draw step', hand(1) === h + 3, `${hand(1) - h} ${tail(8)}`);
    await turn(); await drain();
    ok('…and their hand is discarded at their end step', hand(1) === 0, `${hand(1)} ${tail(8)}`);

    // ---------- the player leaves the game ----------
    start(3); cu = await curse(hold, 0, 1); P(1).life = 0; G.seq++; checkState(); await wait(60); checkState();
    ok('the enchanted player loses the game: the Aura goes to its owner\'s graveyard', where(cu) === 'graveyard' && !cu.attP, `${where(cu)} ${cu.attP} ${tail()}`);
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
