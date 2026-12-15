// Several targets at once ("any number of target…", "X target…"), Decimate, Wurmcoil Engine, Noxious Gearhulk, Homeward Path,
// Whip of Erebos and unearth, Second Harvest, Scapeshift, Past in Flames, Valakut
//   bash run.sh tests88.js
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
    const plains = mk('Plains', 'Basic Land — Plains', '', '{T}: Add {W}.', '', 0);
    const forest = mk('Forest', 'Basic Land — Forest', '', '{T}: Add {G}.', '', 0);
    const mountain = mk('Mountain', 'Basic Land — Mountain', '', '{T}: Add {R}.', '', 0);
    const charm = mk('Test Charm', 'Enchantment', '{W}', '', '', 1);
    const dragon = mk('Test Dragon', 'Creature — Dragon', '{4}{R}{R}', 'Flying', '5/5', 6);
    const interlude = mk('Test Interlude', 'Instant', '{2}{W}', 'Exile any number of target creatures you control. Return those cards to the battlefield under their owner\'s control at the beginning of the next end step.', '', 3);
    const swine = mk('Test Swine', 'Sorcery', '{X}{U}{U}', 'Exile X target creatures. For each creature exiled this way, its controller creates a 2/2 green Boar creature token.', '', 2);
    const pest = mk('Test Infestation', 'Sorcery', '{X}{X}{G}', 'Destroy up to X target artifacts and/or enchantments.', '', 1);
    const decimate = mk('Test Decimate', 'Sorcery', '{2}{R}{G}', 'Destroy target artifact, target creature, target enchantment, and target land.', '', 4);
    const wurmcoil = mk('Test Wurmcoil', 'Artifact Creature — Phyrexian Wurm', '{6}', 'Deathtouch, lifelink\nWhen this creature dies, create a 3/3 colorless Phyrexian Wurm artifact creature token with deathtouch and a 3/3 colorless Phyrexian Wurm artifact creature token with lifelink.', '6/6', 6);
    const persist = mk('Test Persist', 'Sorcery', '{1}{B}', 'Return target nonlegendary creature card from your graveyard to the battlefield with a -1/-1 counter on it.', '', 2);
    const gearhulk = mk('Test Gearhulk', 'Artifact Creature — Construct', '{4}{B}{B}', 'Menace\nWhen this creature enters, you may destroy another target creature. If a creature is destroyed this way, you gain life equal to its toughness.', '5/4', 6);
    const shatter = mk('Test Shatter', 'Instant', '{2}{B}', 'Each opponent sacrifices a creature or planeswalker with the greatest mana value among creatures and planeswalkers they control.', '', 3);
    const path = mk('Test Path', 'Land', '', '{T}: Add {C}.\n{T}: Each player gains control of all creatures they own.', '', 0);
    const wish = mk('Test Talisman', 'Artifact', '{1}{B}', 'This artifact enters with three wish counters on it.\n{1}, {T}, Remove a wish counter from this artifact: Search your library for a card, put it into your hand, then shuffle. An opponent gains control of this artifact. Activate only during your turn.', '', 2);
    const jewel = mk('Test Jewel', 'Artifact', '{6}', 'When this artifact enters, draw three cards.\n{T}: Add three mana of any one color.\nWhenever one or more creatures an opponent controls attack you and aren\'t blocked, that player draws three cards and gains control of this artifact. Untap it.', '', 6);
    const verge = mk('Test Verge', 'Land', '', 'This land enters tapped.\n{T}: Add {C}.\n{2}, {T}, Sacrifice this land: Search your library for a Forest card and a Plains card, put them onto the battlefield tapped, then shuffle.', '', 0);
    const bauble = mk('Test Bauble', 'Artifact', '{0}', '{T}, Sacrifice this artifact: Look at the top card of target player\'s library.', '', 0);
    const heritage = mk('Test Heritage', 'Enchantment', '{2}{W}', 'Whenever one or more creatures attack, you may have target attacking creature gain double strike until end of turn.', '', 3);
    const whip = mk('Test Whip', 'Legendary Enchantment Artifact', '{2}{B}{B}', 'Creatures you control have lifelink.\n{2}{B}{B}, {T}: Return target creature card from your graveyard to the battlefield. It gains haste. Exile it at the beginning of the next end step. If it would leave the battlefield, exile it instead of putting it anywhere else. Activate only as a sorcery.', '', 4);
    const digger = mk('Test Digger', 'Creature — Zombie', '{1}{B}', 'Unearth {B} ({B}: Return this card from your graveyard to the battlefield. It gains haste. Exile it at the beginning of the next end step or if it would leave the battlefield. Unearth only as a sorcery.)', '2/1', 2);
    const soldiers = mk('Test Muster', 'Sorcery', '{1}{W}', 'Create two 1/1 white Soldier creature tokens.', '', 2);
    const harvest = mk('Test Harvest', 'Instant', '{2}{G}{G}', 'For each token you control, create a token that\'s a copy of that permanent.', '', 4);
    const oran = mk('Test Vastwood', 'Land', '', '{T}: Add {C}.\n{T}: Put a +1/+1 counter on each green creature that entered this turn.', '', 0);
    const shift = mk('Test Shift', 'Sorcery', '{2}{G}{G}', 'Sacrifice any number of lands. Search your library for up to that many land cards, put them onto the battlefield tapped, then shuffle.', '', 4);
    const defense = mk('Test Defense', 'Enchantment', '{3}{G}', 'At the beginning of your upkeep, if an opponent controls three or more creatures, sacrifice this enchantment, search your library for up to two creature cards, put those cards onto the battlefield, then shuffle.', '', 4);
    const rosie = mk('Test Rosie', 'Legendary Creature — Halfling Peasant', '{2}{W}', 'When Test Rosie enters, put a +1/+1 counter on target creature you control other than Test Rosie.', '1/1', 3);
    const endur = mk('Test Endurance', 'Creature — Elemental Incarnation', '{1}{G}{G}', 'Flash\nReach\nWhen this creature enters, up to one target player puts all the cards from their graveyard on the bottom of their library in a random order.', '3/4', 3);
    const flames = mk('Test Flames', 'Sorcery', '{3}{R}', 'Each instant and sorcery card in your graveyard gains flashback until end of turn. The flashback cost is equal to its mana cost.\nFlashback {4}{R}', '', 4);
    const haven = mk('Test Haven', 'Land', '', '{T}: Add {C}.\n{2}, {T}, Sacrifice this land: Return target Dragon creature card or Ugin planeswalker card from your graveyard to your hand.', '', 0);
    const ascend = mk('Test Ascendancy', 'Enchantment', '{G}{U}', 'At the beginning of your upkeep, if this enchantment has twenty or more growth counters on it, you win the game.', '', 2);
    const valakut = mk('Test Pinnacle', 'Land', '', 'This land enters tapped.\nWhenever a Mountain enters under your control, if you control at least five other Mountains, you may have this land deal 3 damage to any target.\n{T}: Add {R}.', '', 0);
    const ugin = mk('Test Ineffable', 'Sorcery', '{3}', 'Destroy target permanent that\'s one or more colors.', '', 3);
    const all = [land, bear, beast, relic, shock, plains, forest, mountain, charm, dragon, interlude, swine, pest, decimate, wurmcoil, persist, gearhulk, shatter, path, wish, jewel, verge, bauble, heritage, whip, digger, soldiers, harvest, oran, shift, defense, rosie, endur, flames, haven, ascend, valakut, ugin];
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
    const toks = (p, re) => P(p).z.battlefield.filter(q => q.token && re.test(q.card.name + ' ' + q.card.type));
    const drain = async () => { for (let i = 0; i < 8 && (stackItems().length || resolving); i++) { await settle(); await wait(40); } };
    const choose = re => { optPick = (t2, opts) => { const i = opts.findIndex(o => re.test(o)); return i < 0 ? 0 : i; }; };
    const attack = async (a, p, d) => { G.phase = 'attack'; await toggleAttack(a, p, d); await combat(); await drain(); };
    const bf = p => P(p).z.battlefield;
    const lands = p => bf(p).filter(q => /\bLand\b/.test(q.card.type)).length;
    const enter = async (c, p = 0) => { const g0 = give(c, p); moveInst(g0.uid, p, 'battlefield'); await wait(40); await drain(); return g0; };
    // targets: exactly the ones named, and no more once the list is empty
    const pickTarget0 = pickTarget;
    const strict = () => { pickTarget = async (t2, cands) => { const w = want.shift(); return w ? cands.find(q => (w.p != null && q.k === 'player' ? q.p === w.p : q.uid === w.uid)) || null : null; }; };
    const loose = () => { pickTarget = pickTarget0; };
    let a, t, n0, g, g2, z, k, c1, c2, c3;

    for (const c of [interlude, swine, pest, decimate, wurmcoil, persist, gearhulk, shatter, path, wish, jewel, verge, bauble, heritage, whip, digger, harvest, oran, shift, defense, rosie, endur, flames, haven, ascend, valakut, ugin])
      ok(`${c.name}: no line is left unread`, !unread(c), unread(c));

    // ---------- "any number of target…", "X target…", "up to X target…" ----------
    strict();
    start(); c1 = put(bear, 0); c2 = put(beast, 0); c3 = put(bear, 0); want = [c1, c2]; await cast(interlude, 0, 'WCC'); await drain();
    ok('Eerie Interlude: the two creatures named are exiled, the third stays', where(c1) === 'exile' && where(c2) === 'exile' && where(c3) === 'battlefield' && !said(/by hand/i), `${where(c1)} ${where(c2)} ${where(c3)} ${tail()}`);
    for (let i = 0; i < 12 && phase() !== 'end'; i++) { nextPhase(); await settle(); await wait(30); } await drain();
    ok('…and both come back at the beginning of the end step', where(c1) === 'battlefield' && where(c2) === 'battlefield', `${phase()} ${where(c1)} ${where(c2)} ${tail()}`);
    start(); c1 = put(bear, 0); want = []; await cast(interlude, 0, 'WCC'); await drain();
    ok('…cast with no target at all: nothing is exiled', where(c1) === 'battlefield', `${where(c1)} ${tail()}`);
    start(); c1 = put(bear, 0); c2 = put(beast, 1); c3 = put(beast, 1); text = '2'; want = [c1, c2]; await cast(swine, 0, 'UUCC'); await drain();
    ok('Curse of the Swine (X=2): two creatures exiled, a Boar for each controller', where(c1) === 'exile' && where(c2) === 'exile' && where(c3) === 'battlefield' && toks(0, /Boar/).length === 1 && toks(1, /Boar/).length === 1 && !said(/by hand/i), `${where(c1)} ${where(c2)} ${where(c3)} ${toks(0, /Boar/).length} ${toks(1, /Boar/).length} ${tail()}`);
    start(); c1 = put(bear, 0); text = '2'; want = [c1]; g = give(swine, 0); P(0).pool = null; mana(0, 'UUCC'); await playAny(findInst(g.uid)); await wait(60); await drain();
    ok('…X=2 with one creature to target: it can\'t be cast', where(g) === 'hand' && where(c1) === 'battlefield', `${where(g)} ${where(c1)} ${tail()}`);
    P(0).pool = null;
    start(); c1 = put(bear, 1); text = '0'; want = []; g = give(swine, 0); await play(g, 'UU'); await drain();
    ok('…X=0: cast with no targets, nothing happens', where(g) === 'graveyard' && where(c1) === 'battlefield', `${where(g)} ${where(c1)} ${tail()}`);
    start(); c1 = put(relic, 1); c2 = put(charm, 1); c3 = put(relic, 1); text = '2'; want = [c2]; await cast(pest, 0, 'GCCCC'); await drain();
    ok('"Destroy up to X target artifacts and/or enchantments" (X=2, one chosen)', where(c2) === 'graveyard' && where(c1) === 'battlefield' && where(c3) === 'battlefield', `${where(c1)} ${where(c2)} ${where(c3)} ${tail()}`);
    text = '0'; loose();

    // ---------- Decimate ----------
    start(); c1 = put(relic, 1); c2 = put(beast, 1); c3 = put(charm, 1); g = put(land, 1); z = put(bear, 1); want = [c1, c2, c3, g]; await cast(decimate, 0, 'RGCC'); await drain();
    ok('Decimate: an artifact, a creature, an enchantment and a land are destroyed', [c1, c2, c3, g].every(q => where(q) === 'graveyard') && where(z) === 'battlefield', `${[c1, c2, c3, g, z].map(where).join(' ')} ${tail()}`);
    start(); c1 = put(relic, 1); c2 = put(beast, 1); g = put(land, 1); a = give(decimate, 0); P(0).pool = null; mana(0, 'RGCC'); await playAny(findInst(a.uid)); await wait(60); await drain(); P(0).pool = null;
    ok('…without an enchantment to target it can\'t be cast', where(a) === 'hand' && where(c1) === 'battlefield', `${where(a)} ${tail()}`);

    // ---------- Wurmcoil Engine ----------
    start(); a = put(wurmcoil, 0); toGrave(a); checkState(); await drain(); t = toks(0, /Wurm/);
    ok('Wurmcoil Engine: two 3/3 Wurms, one with deathtouch and one with lifelink', t.length === 2 && t.every(q => pt(q, 0).join('/') === '3/3' && /Artifact/.test(q.card.type)) && t.filter(q => kws(q, 0).has('deathtouch')).length === 1 && t.filter(q => kws(q, 0).has('lifelink')).length === 1, `${t.length} ${t.map(q => [...kws(q, 0)].join('+')).join(' / ')} ${tail()}`);

    // ---------- Persist ----------
    start(); g = give(bear, 0, 'graveyard'); await cast(persist, 0, 'BC'); await drain();
    ok('Persist: the creature card comes back with a -1/-1 counter', where(g) === 'battlefield' && (g.counters['-1/-1'] || 0) === 1 && pt(g, 0).join('/') === '1/1', `${where(g)} ${JSON.stringify(g.counters)} ${tail()}`);

    // ---------- Noxious Gearhulk ----------
    start(); c1 = put(beast, 1); want = [c1]; yes = true; a = await enter(gearhulk, 0);
    ok('Noxious Gearhulk: the creature is destroyed and you gain life equal to its toughness', where(c1) === 'graveyard' && P(0).life === 44, `${where(c1)} ${P(0).life} ${tail()}`);
    start(); c1 = put(beast, 1); want = [c1]; yes = false; a = await enter(gearhulk, 0); yes = true;
    ok('…"you may" refused: nothing is destroyed and no life is gained', where(c1) === 'battlefield' && P(0).life === 40, `${where(c1)} ${P(0).life} ${tail()}`);

    // ---------- Soul Shatter ----------
    start(); c1 = put(bear, 1); c2 = put(beast, 1); optPick = 0; asked = []; await cast(shatter, 0, 'BCC'); await drain();
    ok('Soul Shatter: the one with the greatest mana value is sacrificed, with no choice', where(c2) === 'graveyard' && where(c1) === 'battlefield' && !asked.some(q => /sacrifice which/i.test(q)), `${where(c1)} ${where(c2)} ${asked.join(' ## ').slice(0, 200)} ${tail()}`);

    // ---------- Homeward Path, Wishclaw Talisman, Coveted Jewel ----------
    start(); a = put(path, 0); c1 = put(bear, 0); c1.owner = 1; c2 = put(beast, 1); c2.owner = 0; c3 = put(bear, 0); await use(a, /gains control of all creatures/i, ''); await drain();
    ok('Homeward Path: every creature goes back to its owner', findInst(c1.uid).p === 1 && findInst(c2.uid).p === 0 && findInst(c3.uid).p === 0, `${findInst(c1.uid).p} ${findInst(c2.uid).p} ${findInst(c3.uid).p} ${tail()}`);
    start(); a = put(wish, 0); a.counters = { wish: 3 }; optPick = 0; await use(a, /Search your library/i, 'C'); await drain();
    ok('Wishclaw Talisman: a card is fetched and an opponent gains control of it', hand(0) === 1 && findInst(a.uid).p === 1 && a.counters.wish === 2 && !said(/by hand/i), `${hand(0)} ${findInst(a.uid).p} ${JSON.stringify(a.counters)} ${tail()}`);
    start(); a = put(jewel, 0); b = put(bear, 1); await turn(); await toMain(); h = hand(1); a.tapped = true; await attack(b, 1, 0);
    ok('Coveted Jewel: an unblocked attacker\'s controller draws three cards and takes it, untapped', findInst(a.uid).p === 1 && hand(1) === h + 3 && !a.tapped && P(0).life === 38, `${findInst(a.uid).p} ${hand(1) - h} ${a.tapped} ${P(0).life} ${tail(8)}`);

    // ---------- Krosan Verge ----------
    start(); a = put(verge, 0); c1 = give(forest, 0, 'library'); c2 = give(plains, 0, 'library'); optPick = 0; await use(a, /Search your library/i, 'CC'); await drain();
    ok('Krosan Verge: a Forest and a Plains, both tapped', where(c1) === 'battlefield' && where(c2) === 'battlefield' && c1.tapped && c2.tapped && where(a) === 'graveyard' && !said(/by hand/i), `${where(c1)} ${where(c2)} ${c1.tapped} ${c2.tapped} ${tail()}`);

    // ---------- Mishra's Bauble ----------
    start(); a = put(bauble, 0); g = give(dragon, 1, 'library'); want = [{ p: 1 }]; asked = []; await use(a, /Look at the top card/i, ''); await drain();
    ok('Mishra\'s Bauble: the top card of that player\'s library is shown', asked.some(q => /Test Dragon/.test(q)) && where(g) === 'library' && P(1).z.library[0] === g, `${asked.join(' ## ').slice(0, 200)} ${tail()}`);

    // ---------- Duelist's Heritage ----------
    start(); put(heritage, 0); a = put(beast, 0); want = [a]; yes = true; await attack(a, 0, 1);
    ok('Duelist\'s Heritage: the attacker gains double strike', P(1).life === 32, `${P(1).life} ${tail(8)}`);
    start(); put(heritage, 0); a = put(beast, 0); want = [a]; yes = false; await attack(a, 0, 1); yes = true;
    ok('…or not, if you choose not to', P(1).life === 36, `${P(1).life} ${tail(8)}`);

    // ---------- Whip of Erebos, unearth ----------
    start(); a = put(whip, 0); g = give(bear, 0, 'graveyard'); optPick = 0; await use(a, /Return target creature card/i, 'BBCC'); await drain();
    ok('Whip of Erebos: the creature returns with haste', where(g) === 'battlefield' && kws(g, 0).has('haste') && g.exLv === true, `${where(g)} ${g.exLv} ${tail()}`);
    toGrave(g); checkState(); await drain();
    ok('…and is exiled if it would leave the battlefield', where(g) === 'exile', `${where(g)} ${tail()}`);
    start(); a = put(whip, 0); g = give(bear, 0, 'graveyard'); optPick = 0; await use(a, /Return target creature card/i, 'BBCC'); await drain(); moveInst(g.uid, 0, 'hand'); await drain();
    ok('…even when it would go back to its owner\'s hand', where(g) === 'exile', `${where(g)} ${tail()}`);
    start(); g = give(digger, 0, 'graveyard'); r = await use(g, /unearth|Return this card/i, 'B'); await drain();
    ok('Unearth: it returns with haste', where(g) === 'battlefield' && kws(g, 0).has('haste'), `${r} ${where(g)} ${tail()}`);
    toGrave(g); checkState(); await drain();
    ok('…and is exiled if it would leave the battlefield', where(g) === 'exile', `${where(g)} ${tail()}`);

    // ---------- Second Harvest; "that entered this turn" ----------
    start(); await cast(soldiers, 0, 'WC'); await drain(); put(bear, 0); await cast(harvest, 0, 'GGCC'); await drain();
    ok('Second Harvest: a copy of each token you control', toks(0, /Soldier/).length === 4 && bf(0).length === 5 && !said(/by hand/i), `${toks(0, /Soldier/).length} ${bf(0).length} ${tail()}`);
    start(); await cast(soldiers, 0, 'WC'); await drain(); await round(); await cast(soldiers, 0, 'WC'); await drain();
    await runProgram(effectProgram("For each token you control that entered this turn, create a token that's a copy of it."), { p: 0, src: null, name: 'Test Pride', x: 0, tg: [] }); await drain();
    ok('"For each token you control that entered this turn…": only the new ones are copied', toks(0, /Soldier/).length === 6, `${toks(0, /Soldier/).length} ${tail()}`);
    start(); a = put(oran, 0); c1 = put(bear, 0); c2 = await cast(bear, 0, 'GC'); await drain(); c3 = await cast(relic, 0, 'C'); await use(a, /Put a \+1\/\+1 counter/i, ''); await drain();
    ok('Oran-Rief: a counter on each green creature that entered this turn, and on no other', (c2.counters['+1/+1'] || 0) === 1 && !(c1.counters['+1/+1'] > 0) && !(c3.counters['+1/+1'] > 0), `${JSON.stringify(c1.counters)} ${JSON.stringify(c2.counters)} ${tail()}`);

    // ---------- Scapeshift, Defense of the Heart ----------
    start(); put(land, 0); put(land, 0); put(land, 0); many = [0, 1]; optPick = 0; await cast(shift, 0, 'GGCC'); await drain(); many = [];
    ok('Scapeshift: two lands sacrificed, two fetched tapped', lands(0) === 3 && P(0).z.graveyard.filter(q => /Land/.test(q.card.type)).length === 2 && bf(0).filter(q => q.tapped).length === 2 && !said(/by hand/i), `${lands(0)} ${P(0).z.graveyard.length} ${bf(0).filter(q => q.tapped).length} ${tail()}`);
    start(); put(land, 0); many = []; optPick = 0; n0 = P(0).z.library.length; await cast(shift, 0, 'GGCC'); await drain();
    ok('…nothing sacrificed: nothing fetched', lands(0) === 1 && P(0).z.library.length === n0, `${lands(0)} ${P(0).z.library.length - n0} ${tail()}`);
    start(); a = put(defense, 0); put(bear, 1); put(bear, 1); put(bear, 1); await turn(); await toMain(); c1 = give(beast, 0, 'library'); c2 = give(dragon, 0, 'library'); choose(/Test Beast|Test Dragon/); await turn(); await toMain();
    ok('Defense of the Heart: sacrificed at upkeep for two creature cards', where(a) === 'graveyard' && where(c1) === 'battlefield' && where(c2) === 'battlefield', `${where(a)} ${where(c1)} ${where(c2)} ${tail(8)}`);
    start(); a = put(defense, 0); put(bear, 1); put(bear, 1); n0 = G.log.length; await round();
    ok('…with only two creatures over there it does not trigger', where(a) === 'battlefield' && !G.log.slice(n0).some(e => /Test Defense.*trigger/i.test(e.msg)), `${where(a)} ${tail()}`);

    // ---------- Rosie Cotton, Endurance, Past in Flames, Haven of the Spirit Dragon ----------
    start(); c1 = put(bear, 0); g = give(rosie, 0); want = [g]; await play(g, 'WCC'); await drain();
    ok('"…target creature you control other than ~": it can\'t be the creature itself', (c1.counters['+1/+1'] || 0) === 1 && !(g.counters['+1/+1'] > 0), `${JSON.stringify(c1.counters)} ${JSON.stringify(g.counters)} ${tail()}`);
    start(); give(bear, 1, 'graveyard'); give(shock, 1, 'graveyard'); give(relic, 1, 'graveyard'); n0 = P(1).z.library.length; want = [{ p: 1 }]; await enter(endur, 0);
    ok('Endurance: that player\'s graveyard goes to the bottom of their library', P(1).z.graveyard.length === 0 && P(1).z.library.length === n0 + 3 && P(1).z.library.slice(-3).every(q => q.card.name !== 'Wastes'), `${P(1).z.graveyard.length} ${P(1).z.library.length - n0} ${tail()}`);
    start(); g = give(shock, 0, 'graveyard'); g2 = give(bear, 0, 'graveyard'); await cast(flames, 0, 'RCCC'); await drain();
    ok('Past in Flames: instants and sorceries in your graveyard gain flashback', g.fbT === turnKey() && g2.fbT == null && /x:fbt/.test(items(g)) && !/x:fbt/.test(items(g2)), `${g.fbT} ${items(g)} ${tail()}`);
    want = [{ p: 1 }]; await menu(g, 'x:fbt', 'R'); await drain();
    ok('…and one is cast from there for its mana cost, then exiled', P(1).life === 38 && where(g) === 'exile', `${P(1).life} ${where(g)} ${tail()}`);
    start(); a = put(haven, 0); g = give(dragon, 0, 'graveyard'); g2 = give(bear, 0, 'graveyard'); optPick = 0; await use(a, /Return target Dragon/i, 'CC'); await drain();
    ok('Haven of the Spirit Dragon: a Dragon creature card comes back, nothing else is offered', where(g) === 'hand' && where(g2) === 'graveyard', `${where(g)} ${where(g2)} ${tail()}`);

    // ---------- conditions ----------
    start(); a = put(ascend, 0); a.counters = { growth: 19 }; n0 = G.log.length; await round();
    ok('Simic Ascendancy with 19 growth counters: no trigger', !G.over && !G.log.slice(n0).some(e => /Test Ascendancy.*trigger/i.test(e.msg)), tail());
    a.counters = { growth: 20 }; await round();
    ok('…with twenty: you win the game', said(/Ann wins|wins the game/i) || P(1).lost === true, `${G.over} ${P(1).lost} ${tail()}`);
    start(); P(0).z.library.length = 0; give(land, 0, 'library'); await runProgram(effectProgram('Draw a card. Then if your library has no cards in it, you win the game.'), { p: 0, src: null, name: 'Test Jace', x: 0, tg: [] }); await drain();
    ok('"Then if your library has no cards in it, you win the game"', said(/wins the game/i) || P(1).lost === true, `${P(1).lost} ${tail()}`);
    start(); a = put(valakut, 0); for (let i = 0; i < 5; i++) put(mountain, 0); g = give(mountain, 0); want = [{ p: 1 }]; yes = true; await play(g, ''); await drain();
    ok('Valakut: the sixth Mountain enters with five others — 3 damage', P(1).life === 37, `${P(1).life} ${tail()}`);
    start(); a = put(valakut, 0); for (let i = 0; i < 4; i++) put(mountain, 0); g = give(mountain, 0); want = [{ p: 1 }]; yes = true; await play(g, ''); await drain();
    ok('…the fifth Mountain, with four others — nothing', P(1).life === 40, `${P(1).life} ${tail()}`);
    start(); c1 = put(relic, 1); c2 = put(bear, 1); want = [c1]; await cast(ugin, 0, 'CCC'); await drain();
    ok('"Destroy target permanent that\'s one or more colors": a colourless one is no target', where(c1) === 'battlefield' && where(c2) === 'graveyard', `${where(c1)} ${where(c2)} ${tail()}`);
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
