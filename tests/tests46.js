// Sentences the game used to read wrongly without saying so, each with a real card: tokens whose text goes on after
// the keywords ("for each…", "where X is…", "named…", "tapped and attacking", ", then populate"), mana whose amount is
// counted, bonuses "for each…", "each other opponent", keywords the game has no rules for, numbers above ten.
//   bash run.sh tests46.js
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const mk = (name, type, mana, text, pt, cmc) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: cmc || 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '' });
    const land = mk('Wastes', 'Basic Land', '', '{T}: Add {C}.');
    const forest = mk('Forest', 'Basic Land — Forest', '', '({T}: Add {G}.)');
    const bear = mk('Grizzly Bears', 'Creature — Bear', '{1}{G}', '', '2/2', 2);
    const elf = mk('Test Elf', 'Creature — Elf', '{G}', '', '1/1', 1);
    const relic = mk('Test Relic', 'Artifact', '{1}', '', '', 1);
    const charm = mk('Test Charm', 'Enchantment', '{G}{G}', '', '', 2);
    const legion = mk('Assemble the Legion', 'Enchantment', '', 'At the beginning of your upkeep, put a muster counter on this enchantment. Then create a 1/1 red and white Soldier creature token with haste for each muster counter on this enchantment.');
    const keeper = mk('Hallowed Spiritkeeper', 'Creature — Avatar', '', 'Vigilance\nWhen this creature dies, create X 1/1 white Spirit creature tokens with flying, where X is the number of creature cards in your graveyard.', '3/2');
    const herd = mk('Storm Herd', 'Sorcery', '', 'Create X 1/1 white Pegasus creature tokens with flying, where X is your life total.');
    const warleader = mk('Leonin Warleader', 'Creature — Cat Soldier', '', 'Whenever this creature attacks, create two 1/1 white Cat creature tokens with lifelink that are tapped and attacking.', '4/4');
    const eyes = mk('Eyes in the Skies', 'Instant', '', "Create a 1/1 white Bird creature token with flying, then populate. (Create a token that's a copy of a creature token you control.)");
    const patrol = mk('Jungle Patrol', 'Creature — Human Soldier', '', '{1}{G}, {T}: Create a 0/1 green Wall creature token with defender named Wood.\nSacrifice a token named Wood: Add {R}.', '3/2');
    const sword = mk("Valkyrie's Sword", 'Artifact — Equipment', '', 'When this Equipment enters, you may pay {4}{W}. If you do, create a 4/4 white Angel Warrior creature token with flying and vigilance, then attach this Equipment to it.\nEquipped creature gets +2/+1.\nEquip {3}');
    const ritual = mk('Cabal Ritual', 'Instant', '', 'Add {B}{B}{B}.\nThreshold — Add {B}{B}{B}{B}{B} instead if there are seven or more cards in your graveyard.');
    const hymn = mk('Battle Hymn', 'Instant', '', 'Add {R} for each creature you control.');
    const morphose = mk('Manamorphose', 'Instant', '', 'Add two mana in any combination of colors.\nDraw a card.');
    const cradle = mk("Gaea's Cradle", 'Legendary Land', '', '{T}: Add {G} for each creature you control.');
    const weaver = mk('Sanctum Weaver', 'Enchantment Creature — Dryad', '', '{T}: Add X mana of any one color, where X is the number of enchantments you control.', '0/2');
    const druid = mk('Karametra\'s Acolyte', 'Creature — Human Druid', '{3}{G}', '{T}: Add an amount of {G} equal to your devotion to green.', '1/4');
    const marwyn = mk('Marwyn, the Nurturer', 'Legendary Creature — Elf Druid', '{2}{G}', "Whenever another Elf you control enters, put a +1/+1 counter on Marwyn.\n{T}: Add an amount of {G} equal to Marwyn's power.", '1/1');
    const nim = mk('Hunger of the Nim', 'Sorcery', '', 'Target creature gets +1/+0 until end of turn for each artifact you control.');
    const sanity = mk('Fractured Sanity', 'Sorcery', '', 'Each opponent mills fourteen cards.\nCycling {1}{U} ({1}{U}, Discard this card: Draw a card.)\nWhen you cycle this card, each opponent mills four cards.');
    const clutch = mk("Traitor's Clutch", 'Instant', '', 'Target creature gets +1/+0, becomes black, and gains shadow until end of turn. (It can block or be blocked by only creatures with shadow.)');
    const spreader = mk('Test Spreader', 'Creature — Elemental', '', 'Whenever this creature deals combat damage to an opponent, it deals 2 damage to each other opponent.', '2/2');
    const lifer = mk('Test Lifer', 'Sorcery', '', 'You gain life equal to the greatest power among creatures you control.');
    const devo = mk('Test Devotee', 'Sorcery', '', 'Draw X cards, where X is your devotion to green.');
    Cards.add([land, forest, bear, elf, relic, charm, legion, keeper, herd, warleader, eyes, patrol, sword, ritual, hymn, morphose, cradle, weaver, druid, marwyn, nim, sanity, clutch, spreader, lifer, devo]);
    showTab('play'); await wait(200);
    const P = i => G.players[i];
    const said = re => G.log.some(e => re.test(e.msg));
    const start = (three) => {
      ACT = null;
      const seat = (name) => ({ name, bot: false, entries: [{ card: land, n: 60, cmdr: false }] });
      G = buildGame(three ? [seat('Ann'), seat('Bob'), seat('Cy')] : [seat('Ann'), seat('Bob')], 40, false);
      G.mull = {}; mullBusy = false; gateFor = 0; G.revealed = true; G.rules = true; G.active = 0; G.phase = 'main1';
      G.players.forEach(pl => { pl.z.hand.length = 0; });
      render();
    };
    const put = (c, p = 0) => { const y = inst(c, p); y.sick = false; P(p).z.battlefield.push(y); render(); return y; };
    const give = (c, p = 0, zone = 'hand') => { const y = inst(c, p); P(p).z[zone].push(y); render(); return y; };
    const where = x => (findInst(x.uid) || {}).zone;
    const settle = async () => { for (let k = 0; k < 40 && (stackItems().length || resolving); k++) { if (!resolving) await resolveTop(); await wait(60); } };
    const mana = (p, s) => { const po = poolOf(P(p)); for (const ch of s) po[ch]++; };
    const pool = p => Object.entries(poolOf(P(p))).filter(([, n]) => n).map(([k, n]) => k.repeat(n)).join('').split('').sort().join('');
    const toks = (p, re) => P(p).z.battlefield.filter(y => y.token && re.test(y.card.name + ' ' + y.card.type));
    let want = null, picks = [];
    pickTarget = async (t, cands) => cands.find(c => want && (want.p != null && c.k === 'player' ? c.p === want.p : c.uid === want.uid)) || cands[0];
    confirmBox = async () => true;
    pickOption = async (title, labels) => { const w = picks.shift(); const i = w ? labels.findIndex(l => l.includes(w)) : 0; return i < 0 ? 0 : i; };
    const cast = async (c, p = 0, tg = null) => { want = tg; const x = give(c, p); await playCard(findInst(x.uid)); await wait(100); await settle(); return x; };
    const use = async (x, i = 0, tg = null) => { want = tg; const f = findInst(x.uid); const r = await activate(f, abilitiesOf(x.card)[i]); await wait(60); return r; };
    const steps = t => effectProgram(t).steps.map(s => s.op).join(',');

    // ---- tokens "for each …" ----
    start();
    let lg = put(legion); lg.counters = { muster: 2 };
    stepTriggers('upkeepMine', 'upkeepAny'); await settle();
    ok('Assemble the Legion: a muster counter, then one Soldier for each counter (3)', lg.counters.muster === 3 && toks(0, /Soldier/).length === 3, lg.counters.muster + ' counters, ' + toks(0, /Soldier/).length + ' tokens');
    ok('…and the tokens have haste, nothing else written on them', toks(0, /Soldier/).every(t => t.card.text === 'Haste'), toks(0, /Soldier/).map(t => t.card.text).join('|'));

    // ---- tokens ", where X is the number of …" ----
    start();
    let hk = put(keeper); give(bear, 0, 'graveyard'); give(elf, 0, 'graveyard');
    moveInst(hk.uid, 0, 'graveyard'); await settle();
    ok('Hallowed Spiritkeeper: X Spirits, X = creature cards in the graveyard (itself too: 3)', toks(0, /Spirit/).length === 3 && toks(0, /Spirit/)[0].card.text === 'Flying', toks(0, /Spirit/).length);

    // ---- an X the game can't work out is not treated as zero in silence… it can now: your life total ----
    start();
    P(0).life = 7;
    await cast(herd);
    ok('Storm Herd: X is your life total (7 Pegasus)', toks(0, /Pegasus/).length === 7, toks(0, /Pegasus/).length);
    ok('a token sentence with a tail the game does not understand is left to the players, not half-done', effectProgram('Create a 1/1 green Insect creature token with flying named Butterfly at the beginning of the next end step.').manual.length === 1 && effectProgram('Create a 2/2 black Zombie creature token with decayed for each spell and ability countered this way.').manual.length === 1);

    // ---- "that are tapped and attacking" ----
    start(true);
    let wl = put(warleader);
    G.phase = 'attack'; wl.atkP = 2; wl.atk = P(2).name; wl.tapped = true;
    fire(wl, 0, 'attack'); await settle();
    const cats = toks(0, /Cat/);
    ok('Leonin Warleader: two Cats', cats.length === 2 && cats[0].card.text === 'Lifelink', cats.length + ' ' + (cats[0] && cats[0].card.text));
    ok('…tapped and attacking the player the Warleader attacks', cats.length === 2 && cats.every(t => t.tapped && t.atkP === 2), cats.map(t => t.tapped + '/' + t.atkP).join(' '));
    G.phase = 'main1';

    // ---- ", then populate": the token is made, the rest is said ----
    start();
    await cast(eyes);
    ok('Eyes in the Skies: the Bird is made', toks(0, /Bird/).length >= 1 && toks(0, /Bird/)[0].card.text === 'Flying', toks(0, /Bird/).map(t => t.card.text).join('|'));
    ok('…and it populates: a second Bird token', said(/populates: another Bird token/i) && P(0).z.battlefield.filter(x => x.token && x.card.name === 'Bird').length === 2, G.log.slice(-4).map(e => e.msg).join(' | '));

    // ---- "named Wood" ----
    start();
    let jp = put(patrol); mana(0, 'CG');
    await use(jp, 0); await settle();
    const wood = toks(0, /Wall/);
    ok('Jungle Patrol: a 0/1 green Wall with defender named Wood', wood.length === 1 && wood[0].card.name === 'Wood' && wood[0].card.text === 'Defender' && /Wall/.test(wood[0].card.type) && wood[0].card.pt === '0/1', wood.map(t => t.card.name + '|' + t.card.type + '|' + t.card.text).join());

    // ---- "…with flying and vigilance, then attach this Equipment to it" ----
    start();
    mana(0, 'CCCCW');
    const vs = await cast(sword);
    const angel = toks(0, /Angel/)[0];
    ok("Valkyrie's Sword: pay {4}{W}, a 4/4 Angel Warrior with flying and vigilance", !!angel && angel.card.text === 'Flying, vigilance' && kws(angel, 0).has('flying') && kws(angel, 0).has('vigilance'), angel && angel.card.text);
    ok('…and the Sword is attached to it', !!angel && vs.att === angel.uid && pt(angel, 0).join('/') === '6/5', angel && String(vs.att) + ' ' + pt(angel, 0).join('/'));

    // ---- mana: "instead if", "for each", combinations ----
    start();
    await cast(ritual);
    ok('Cabal Ritual without threshold: {B}{B}{B}, not eight', pool(0) === 'BBB', pool(0));
    ok('…the threshold line is read as "this instead, with seven cards in the graveyard"', effectProgram(ritual.text).steps.filter(s => s.op === 'mana').length === 2 && !!effectProgram(ritual.text).steps[1].iff && !!effectProgram(ritual.text).steps[0].unless, steps(ritual.text) + ' ' + JSON.stringify(effectProgram(ritual.text).steps.map(s => [s.iff, s.unless])));
    start();
    for (let i = 0; i < 7; i++) give(bear, 0, 'graveyard');
    await cast(ritual);
    ok('Cabal Ritual with threshold: {B}{B}{B}{B}{B}, not eight', pool(0) === 'BBBBB', pool(0));
    start();
    put(bear); put(elf); put(elf);
    await cast(hymn);
    ok('Battle Hymn: {R} for each creature you control (3)', pool(0) === 'RRR', pool(0));
    start();
    picks = ['{U}', '{R}'];
    const h0 = P(0).z.hand.length;
    await cast(morphose);
    ok('Manamorphose: two mana in any combination, colour by colour', pool(0) === 'RU', pool(0));
    ok('…and a card', P(0).z.hand.length === h0 + 1);
    picks = [];

    // ---- mana abilities whose amount is counted ----
    start();
    let gc = put(cradle); put(bear); put(elf); put(elf);
    await tapForMana(gc, 0);
    ok("Gaea's Cradle: {G} for each creature you control (3)", pool(0) === 'GGG' && gc.tapped, pool(0));
    ok('…and the log no longer tells the player to add the rest by hand', !said(/amount varies/i) && manaAbilities(cradle)[0].vary !== '' && !manaAbilities(cradle)[0].extra, JSON.stringify(manaAbilities(cradle)[0]));
    start();
    gc = put(cradle);
    await tapForMana(gc, 0);
    ok("Gaea's Cradle with no creatures: no mana", pool(0) === '' && gc.tapped, pool(0));
    start();
    let sw = put(weaver); put(charm); put(charm);
    picks = ['{U}'];
    await tapForMana(sw, 0);
    ok('Sanctum Weaver: X mana of one colour, X = enchantments you control (itself and two more)', pool(0) === 'UUU', pool(0));
    picks = [];
    start();
    let ka = put(druid); put(charm);
    await tapForMana(ka, 0);
    ok("Karametra's Acolyte: devotion to green (its own {G} and the Charm's {G}{G} = 3)", pool(0) === 'GGG', pool(0));
    start();
    let mw = put(marwyn); mw.counters = { '+1/+1': 3 };
    await tapForMana(mw, 0);
    ok("Marwyn: an amount of {G} equal to her power (4)", pool(0) === 'GGGG', pool(0));
    ok('a payment worked out by the game never taps a counted source for one mana', (() => { start(); const c2 = put(cradle); put(bear); put(bear); const plan = planPayment(0, parseCost('{G}')); return !plan; })());

    // ---- "+1/+0 until end of turn for each artifact you control" ----
    start();
    let b1 = put(bear); put(relic); put(relic); put(relic);
    await cast(nim, 0, { uid: b1.uid });
    ok('Hunger of the Nim: +1/+0 for each artifact (three: 5/2)', pt(b1, 0).join('/') === '5/2', pt(b1, 0).join('/'));

    // ---- numbers above ten ----
    start();
    const lib0 = P(1).z.library.length;
    await cast(sanity);
    ok('Fractured Sanity: each opponent mills fourteen cards', P(1).z.library.length === lib0 - 14, lib0 - P(1).z.library.length);
    ok('…the "When you cycle this card" line is not carried out when it is cast', lib0 - P(1).z.library.length === 14);

    // ---- a keyword the game has no rules for is not dropped from a bonus ----
    start();
    b1 = put(bear);
    await cast(clutch, 0, { uid: b1.uid });
    ok("Traitor's Clutch is left to the players (shadow, becoming black) rather than half-done in silence", said(/Traitor's Clutch: do this part by hand/i), G.log.slice(-3).map(e => e.msg).join(' | '));

    // ---- "each other opponent" ----
    start(true);
    let sp = put(spreader);
    hitPlayer(sp, 0, 1, 2, kws(sp, 0), true); await settle();
    ok('"each other opponent": the one who was hit is not hit again, the other is', P(1).life === 38 && P(2).life === 38, P(1).life + '/' + P(2).life);

    // ---- amounts in words ----
    start();
    put(bear); const big = put(bear); big.counters = { '+1/+1': 3 };
    await cast(lifer);
    ok('"life equal to the greatest power among creatures you control" (5)', P(0).life === 45, P(0).life);
    start();
    put(charm); put(mk('Test Hydra', 'Creature — Hydra', '{G}{G}{G}', '', '3/3', 3));
    const hh = P(0).z.hand.length;
    await cast(devo);
    ok('"draw X cards, where X is your devotion to green" (5)', P(0).z.hand.length === hh + 5, P(0).z.hand.length - hh);
    ok('an amount in words the game does not know is not read as zero', effectProgram('Draw X cards, where X is the number of dice you have rolled this game.').manual.length === 1);
  } catch (e) { ok('threw', false, (e && (e.stack || e.message)) || String(e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 400));
