// Sagas and their chapters, read ahead, Class levels, phasing, soulbond.
//   bash run.sh tests63.js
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
    const SAGA = n => `(As this Saga enters and after your draw step, add a lore counter. Sacrifice after ${n}.)`;
    const saga = mk('Test History', 'Enchantment — Saga', '{1}{W}', `${SAGA('III')}\nI, II — You gain 2 life.\nIII — Creatures you control get +2/+1 until end of turn.`, '', 2);
    const summon = mk('Summon: Test Odin', 'Enchantment Creature — Saga Knight', '{2}{B}', `${SAGA('II')}\nI — Gungnir — Each opponent loses 3 life.\nII — Hall of Sorrow — Draw two cards.`, '3/3', 3);
    const ahead = mk('Test Titans', 'Enchantment — Saga', '{2}{U}', 'Read ahead (Choose a chapter and start with that many lore counters. Add one after your draw step. Skipped chapters don\'t trigger. Sacrifice after III.)\nI — You gain 5 life.\nII — Draw a card.\nIII — Each opponent loses 4 life.', '', 3);
    const journey = mk('Test Journeys // Test Seeker', 'Enchantment — Saga // Enchantment Creature — Human Monk', '{1}{G}',
      'Test Journeys: (As this Saga enters and after your draw step, add a lore counter.)\nI — You gain 3 life.\nII — Exile this Saga, then return it to the battlefield transformed under your control.\n\nTest Seeker: Vigilance', '', 2, two('transform', { bpt: '3/3', bcol: 'G' }));
    const lorer = mk('Test Lorekeeper', 'Artifact', '{1}', '{1}: Put a lore counter on target Saga you control.', '', 1);
    const prolif = mk('Test Prolif', 'Sorcery', '{1}', 'Proliferate.', '', 1);
    const wizard = mk('Test Class', 'Enchantment — Class', '{U}', '(Gain the next level as a sorcery to add its ability.)\nYou have no maximum hand size.\n{2}{U}: Level 2\nWhen this Class becomes level 2, draw two cards.\n{4}{U}: Level 3\nWhenever you draw a card, you gain 1 life.', '', 1);
    const barb = mk('Test Barbarian', 'Enchantment — Class', '{R}', '(Gain the next level as a sorcery to add its ability.)\nCreatures you control have menace.\n{1}{R}: Level 2\nCreatures you control get +1/+0.\n{2}{R}: Level 3\nCreatures you control have haste.', '', 1);
    const breeze = mk('Test Breezekeeper', 'Creature — Djinn', '{3}{U}', 'Flying\nPhasing (This phases in or out before you untap during each of your untap steps. While it\'s phased out, it\'s treated as though it doesn\'t exist.)', '4/4', 4);
    const ripple = mk('Test Ripple', 'Instant', '{1}{U}', 'Target artifact, creature, or land phases out.', '', 2);
    const protect = mk('Test Protection', 'Instant', '{2}{W}', 'All permanents you control phase out.', '', 3);
    const conceal = mk('Test Concealment', 'Instant', '{2}{W}', 'Any number of target nonland permanents you control phase out.', '', 3);
    const efreet = mk('Test Efreet', 'Creature — Efreet', '{2}{U}', '{U}: This creature phases out.\nWhenever this creature phases in, you gain 1 life.', '3/1', 3);
    const aura = mk('Test Curse', 'Enchantment — Aura', '{U}', 'Enchant creature\nEnchanted creature gets +1/+1.', '', 1);
    const leaver = mk('Test Leaver', 'Creature — Spirit', '{1}{W}', 'When this creature enters, you gain 1 life.\nWhen this creature leaves the battlefield, you lose 1 life.', '1/1', 2);
    const SB = '(You may pair this creature with another unpaired creature when either enters. They remain paired for as long as you control both of them.)';
    const paladin = mk('Test Paladin', 'Creature — Human Knight', '{1}{W}{W}', `Soulbond ${SB}\nAs long as this creature is paired with another creature, both creatures have double strike.`, '2/2', 3);
    const lookout = mk('Test Lookout', 'Creature — Human Scout', '{2}{U}', `Soulbond ${SB}\nAs long as Test Lookout is paired with another creature, each of those creatures has "Whenever this creature deals damage to an opponent, draw a card."`, '2/1', 3);
    const mage = mk('Test Forcemage', 'Creature — Human Shaman', '{2}{G}', `Soulbond ${SB}\nAs long as this creature is paired with another creature, each of those creatures gets +1/+1.`, '2/2', 3);
    const all = [land, bear, beast, relic, shock, saga, summon, ahead, journey, lorer, prolif, wizard, barb, breeze, ripple, protect, conceal, efreet, aura, leaver, paladin, lookout, mage];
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

    for (const c of [saga, summon, ahead, journey, lorer, wizard, barb, breeze, ripple, protect, conceal, efreet, paladin, lookout, mage]) {
      ok(`${c.name}: nothing is left to the players`, !unread(c), unread(c));
      if (layoutOf(c)) ok(`…nor on its other part (${faceCard(c, 1).name})`, !unread(faceCard(c, 1)), unread(faceCard(c, 1)));
    }
    ok('A chapter is a trigger the game watches', trigWatched('When chapter I/II of ~ begins, draw a card.') && chaptersOf(saga).length === 2 && sagaMax(saga) === 3, JSON.stringify(chaptersOf(saga)));
    ok('…a name in front of a chapter is dropped', chaptersOf(summon).map(c => c.effect).join(' | ') === 'Each opponent loses 3 life. | Draw two cards.', chaptersOf(summon).map(c => c.effect).join(' | '));

    // ---------- Sagas ----------
    start(); lib(0); lib(1); l = P(0).life; x = await cast(saga, 0, 'WC');
    ok('A Saga enters with a lore counter and its first chapter happens', where(x) === 'battlefield' && x.counters.lore === 1 && P(0).life === l + 2, `${where(x)} ${JSON.stringify(x.counters)} ${P(0).life - l}`);
    await turn(); await toMain();
    ok('…no counter on another player\'s turn', x.counters.lore === 1 && G.active === 1, `${x.counters.lore} ${G.active}`);
    await turn(); await toMain();
    ok('…after its controller\'s draw step: one more, and chapter "I, II" happens again', x.counters.lore === 2 && P(0).life === l + 4 && where(x) === 'battlefield', `${x.counters.lore} ${P(0).life - l} ${where(x)}`);
    b = put(bear, 0); await round();
    ok('…the last chapter happens', pt(b, 0).join('/') === '4/3', pt(b, 0).join('/'));
    ok('…and then the Saga is sacrificed', where(x) === 'graveyard', where(x));
    start(); x = put(saga, 0); x.counters.lore = 3; ctrPut(x, 0, 'lore', 1, 0); checkState();
    ok('…not while its last chapter is still on the stack', where(x) === 'battlefield' && stackItems().length === 1, `${where(x)} ${stackItems().length}`);
    await settle(); checkState();
    ok('…only once that has happened', where(x) === 'graveyard', where(x));
    start(); lib(0); lib(1); l = P(1).life; x = await cast(summon, 0, 'BCC');
    ok('A Saga creature: "I — Gungnir — Each opponent loses 3 life"', P(1).life === l - 3 && isCreature(x) && x.counters.lore === 1, `${P(1).life - l} ${JSON.stringify(x.counters)}`);
    h = hand(0); await round();
    ok('…its last chapter, then it is sacrificed', hand(0) === h + 3 && where(x) === 'graveyard', `${hand(0) - h} ${where(x)}`);
    start(); lib(0); lib(1); optPick = (t) => /read ahead/.test(t) ? 1 : 0; l = P(0).life; h = hand(0); x = give(ahead, 0); await play(x, 'UCC');
    ok('Read ahead asks which chapter to start at', asked.some(a => /read ahead/.test(a) && /Chapter I \| Chapter II \| Chapter III/.test(a)), asked.slice(-1)[0]);
    ok('…starting at chapter II: that chapter happens, the one skipped does not', x.counters.lore === 2 && P(0).life === l && hand(0) === h + 1, `${JSON.stringify(x.counters)} ${P(0).life - l} ${hand(0) - h}`);
    l = P(1).life; await round();
    ok('…then chapter III and the sacrifice', P(1).life === l - 4 && where(x) === 'graveyard', `${P(1).life - l} ${where(x)}`);
    optPick = 0; start(); lib(0); l = P(0).life; x = await cast(ahead, 0, 'UCC');
    ok('…or it starts at chapter I like any Saga', x.counters.lore === 1 && P(0).life === l + 5, `${JSON.stringify(x.counters)} ${P(0).life - l}`);
    start(); lib(0); lib(1); l = P(0).life; x = await cast(journey, 0, 'GC');
    ok('A Saga with another face: chapter I', x.counters.lore === 1 && P(0).life === l + 3 && x.card.id === journey.id && !x.flipped, `${JSON.stringify(x.counters)} ${P(0).life - l} ${x.card.name}`);
    await round();
    ok('…"Exile this Saga, then return it to the battlefield transformed under your control"', where(x) === 'battlefield' && x.flipped && x.card.name === 'Test Seeker' && pt(x, 0).join('/') === '3/3' && !x.counters.lore, `${where(x)} ${x.flipped} ${x.card.name} ${JSON.stringify(x.counters)}`);
    await round();
    ok('…the creature it became is not a Saga: no counters, no sacrifice', where(x) === 'battlefield' && !x.counters.lore, `${where(x)} ${JSON.stringify(x.counters)}`);
    start(); x = put(saga, 0); x.counters.lore = 1; y = put(lorer, 0); l = P(0).life; want = [{ uid: x.uid }]; r = await use(y, /lore counter/, 'C');
    ok('A lore counter put on by an effect starts the next chapter', x.counters.lore === 2 && P(0).life === l + 2, `${r} ${JSON.stringify(x.counters)} ${P(0).life - l}`);
    many = [0]; l = P(0).life; await cast(prolif, 0, 'C');
    ok('…so does proliferate — here the last one', x.counters.lore === 3 || where(x) === 'graveyard', `${JSON.stringify(x.counters)} ${where(x)}`);
    ok('…and the Saga goes once it is done', where(x) === 'graveyard', where(x));
    many = [];

    // ---------- Classes ----------
    start(); lib(0); b = put(bear, 0); x = await cast(barb, 0, 'R');
    ok('A Class at level 1 has only its first ability', kws(b, 0).has('menace') && pt(b, 0).join('/') === '2/2' && !kws(b, 0).has('haste'), `${[...kws(b, 0)]} ${pt(b, 0).join('/')}`);
    r = await use(x, /Level 2/, 'RC');
    ok('…level 2 adds the next', x.level === 2 && pt(b, 0).join('/') === '3/2' && !kws(b, 0).has('haste') && kws(b, 0).has('menace'), `${r} ${x.level} ${pt(b, 0).join('/')} ${[...kws(b, 0)]}`);
    r = await use(x, /Level 3/, 'RCC');
    ok('…level 3 adds the last', x.level === 3 && kws(b, 0).has('haste') && kws(b, 0).has('menace') && pt(b, 0).join('/') === '3/2', `${r} ${x.level} ${pt(b, 0).join('/')} ${[...kws(b, 0)]}`);
    { const pk = packGame(G); G = unpackGame(JSON.parse(JSON.stringify(pk))); checkState(); render(); x = findInst(x.uid).x; b = findInst(b.uid).x; }
    ok('…a saved game keeps the level', x.level === 3 && kws(b, 0).has('haste'), `${x.level}`);
    moveInst(x.uid, 0, 'hand'); checkState();
    ok('…a Class that leaves forgets its level and is the whole card again', !x.level && x.card.id === barb.id && !x.base && !kws(b, 0).has('menace'), `${x.level} ${x.card.id}`);
    start(); lib(0, 12); x = await cast(wizard, 0, 'U'); l = P(0).life; draw(0, 1); await settle();
    ok('A level-3 trigger does not happen at level 1', P(0).life === l && (x.level || 1) === 1, `${P(0).life - l}`);
    h = hand(0); r = await use(x, /Level 2/, 'UCC');
    ok('"When this Class becomes level 2, draw two cards"', x.level === 2 && hand(0) === h + 2 && P(0).life === l, `${r} ${x.level} ${hand(0) - h} ${P(0).life - l}`);
    r = await use(x, /Level 3/, 'UCCCC'); draw(0, 1); await settle();
    ok('…at level 3 its last ability works', x.level === 3 && P(0).life === l + 1, `${r} ${x.level} ${P(0).life - l}`);

    // ---------- phasing ----------
    start(); lib(0); lib(1); x = put(breeze, 0); x.counters['+1/+1'] = 2; y = put(aura, 0); y.att = x.uid;
    ok('Phasing is a keyword the game knows', kws(x, 0).has('phasing') && pt(x, 0).join('/') === '7/7', `${[...kws(x, 0)]} ${pt(x, 0).join('/')}`);
    await turn();
    ok('…nothing happens on another player\'s turn', where(x) === 'battlefield', where(x));
    await turn();
    ok('…it phases out before its controller untaps, with what is attached to it', where(x) === 'phased' && where(y) === 'phased' && !P(0).z.battlefield.includes(x), `${where(x)} ${where(y)}`);
    ok('…the player\'s marker says so', /◌ 2/.test(extrasHTML(P(0), 0)) && /Test Breezekeeper/.test(extrasHTML(P(0), 0)), extrasHTML(P(0), 0).slice(-160));
    await turn(); await turn();
    ok('…and phases in at the next one, with its counters and its Aura', where(x) === 'battlefield' && where(y) === 'battlefield' && y.att === x.uid && x.counters['+1/+1'] === 2 && pt(x, 0).join('/') === '7/7', `${where(x)} ${where(y)} ${y.att === x.uid} ${pt(x, 0).join('/')}`);
    start(); lib(0); lib(1); b = put(leaver, 1); l = P(1).life; want = [{ uid: b.uid }]; await cast(ripple, 0, 'UC');
    ok('"Target artifact, creature, or land phases out": nothing "leaves"', where(b) === 'phased' && P(1).life === l, `${where(b)} ${P(1).life - l}`);
    await turn();
    ok('…it comes back at its controller\'s untap step, and nothing "enters"', where(b) === 'battlefield' && P(1).life === l && !b.sick, `${where(b)} ${P(1).life - l}`);
    start(); lib(0); lib(1); b = put(bear, 0); put(land, 0); y = put(relic, 0); await cast(protect, 0, 'WCC');
    ok('"All permanents you control phase out"', P(0).z.battlefield.length === 0 && P(0).z.phased.length === 3, `${P(0).z.battlefield.length} ${(P(0).z.phased || []).length}`);
    await turn();
    ok('…they stay away during the other player\'s turn', P(0).z.battlefield.length === 0 && P(0).z.phased.length === 3);
    await turn();
    ok('…and all come back', P(0).z.battlefield.length === 3 && !P(0).z.phased.length, `${P(0).z.battlefield.length} ${P(0).z.phased.length}`);
    start(); b = put(bear, 0); y = put(relic, 0); put(land, 0); many = [1]; await cast(conceal, 0, 'WCC'); many = [];
    ok('"Any number of target nonland permanents you control phase out": the ones chosen', where(b) === 'battlefield' && where(y) === 'phased', `${where(b)} ${where(y)}`);
    start(); lib(0); lib(1); x = put(efreet, 0); r = await use(x, /phases out/, 'U');
    ok('"{U}: This creature phases out"', where(x) === 'phased', `${r} ${where(x)}`);
    l = P(0).life; await turn(); await turn();
    ok('"Whenever this creature phases in"', where(x) === 'battlefield' && P(0).life === l + 1, `${where(x)} ${P(0).life - l}`);
    start(); x = put(bear, 0); G.phase = 'attack'; await toggleAttack(x, 0, 1); phaseOut(x, 0, 'test');
    ok('An attacking creature that phases out is out of combat', where(x) === 'phased' && x.atkP == null, `${where(x)} ${x.atkP}`);
    { const pk = packGame(G); G = unpackGame(JSON.parse(JSON.stringify(pk))); checkState(); render(); }
    ok('A saved game keeps what is phased out', P(0).z.phased && P(0).z.phased.length === 1 && P(0).z.phased[0].card.name === 'Grizzly Bears', JSON.stringify(Object.keys(P(0).z)));

    // ---------- soulbond ----------
    start(); b = put(bear, 0); yes = true; x = await cast(paladin, 0, 'WWC');
    ok('Soulbond: as it enters it is paired with another creature', x.pair === b.uid && b.pair === x.uid, `${x.pair} ${b.uid}`);
    ok('…both have what the pair shares', kws(x, 0).has('double strike') && kws(b, 0).has('double strike'), `${[...kws(x, 0)]} | ${[...kws(b, 0)]}`);
    moveInst(b.uid, 0, 'graveyard'); checkState();
    ok('…when one of them leaves they are unpaired', x.pair == null && !kws(x, 0).has('double strike'), `${x.pair} ${[...kws(x, 0)]}`);
    y = await cast(beast, 0, 'GCCC');
    ok('…another creature entering can be paired with it', x.pair === y.uid && y.pair === x.uid && kws(y, 0).has('double strike'), `${x.pair} ${y.uid}`);
    b = await cast(bear, 0, 'GC');
    ok('…a third creature is not paired', b.pair == null && !kws(b, 0).has('double strike') && x.pair === y.uid, `${b.pair}`);
    start(); b = put(bear, 0); yes = false; x = await cast(paladin, 0, 'WWC'); yes = true;
    ok('…pairing is a choice', x.pair == null && b.pair == null && !kws(b, 0).has('double strike'));
    start(); b = put(bear, 0); x = await cast(mage, 0, 'GCC');
    ok('"each of those creatures gets +1/+1"', pt(x, 0).join('/') === '3/3' && pt(b, 0).join('/') === '3/3', `${pt(x, 0).join('/')} ${pt(b, 0).join('/')}`);
    start(); lib(0); b = put(bear, 0); x = await cast(lookout, 0, 'UCC'); h = hand(0);
    G.phase = 'attack'; await toggleAttack(b, 0, 1); await combat();
    ok('…an ability in quotes is shared too: the partner deals damage and its controller draws', x.pair === b.uid && hand(0) === h + 1, `${x.pair === b.uid} ${hand(0) - h}`);
    start(); b = put(bear, 1); x = await cast(paladin, 0, 'WWC');
    ok('…never with another player\'s creature', x.pair == null && b.pair == null);
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
