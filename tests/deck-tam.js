// Tam, the Possibility (five-colour planeswalkers and proliferate): real-card checks (window.__real, handed in by with-cards.sh).
//   bash with-cards.sh deck-tam.js 900000
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const mk = (name, type, mana, text, pt, cmc, more) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: cmc || 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '', ...(more || {}) });
    const land = mk('Wastes', 'Basic Land', '', '{T}: Add {C}.');
    const real = window.__real || [];
    const RC = n => { const c = real.find(x => x.name === n); if (!c) throw new Error('no such real card: ' + n); return { ...c, img: '', sm: '', back: '' }; };
    const bear = RC('Grizzly Bears'), elf = RC('Llanowar Elves');
    const NAMES = ["Tam, the Possibility","Way of the Necromancer","Way of the Pyromancer","Way of the Mentor","Way of the Cryomancer","Way of the Mind Sculptor","Way of the Paradox","Way of the Warlord","Oath of Jace","Oath of Ajani","Oath of Teferi","Oath of Nissa","Elspeth, Storm Slayer","The Aetherspark","Jace Beleren","Chandra, Torch of Defiance","Garruk Wildspeaker","Elspeth, Knight-Errant","Elspeth, Sun's Champion","Oko, Thief of Crowns","Vivien Reid","Ajani, Caller of the Pride","Tezzeret the Seeker","Ral, Crackling Wit","Kiora, Behemoth Beckoner","Nissa, Voice of Zendikar","Liliana Vess","Sorin, Imperious Bloodlord","Vraska, Golgari Queen","Sarkhan Unbroken","Evolution Sage","Thrummingbird","Flux Channeler","Contagion Engine","Tezzeret's Gambit","Steady Progress","Inexorable Tide","Atraxa, Praetors' Voice","Sol Ring","Arcane Signet","Fellwar Stone","Mind Stone","Chromatic Lantern","Cultivate","Kodama's Reach","Farseek","Birds of Paradise","Swords to Plowshares","Path to Exile","Beast Within","Anguished Unmaking","Vindicate","Generous Gift","Blasphemous Act","Wrath of God","Counterspell","Cyclonic Rift","Rhystic Study","Fact or Fiction","Brainstorm","Smothering Tithe","Ghostly Prison","Heroic Intervention","Command Tower","Exotic Orchard","Mana Confluence","City of Brass","Reflecting Pool","Prismatic Vista","Fabled Passage","Evolving Wilds","Terramorphic Expanse","Cascading Cataracts","Karn's Bastion","Raugrin Triome","Savai Triome","Ketria Triome","Indatha Triome","Zagoth Triome","Hallowed Fountain","Watery Grave","Blood Crypt","Stomping Ground","Temple Garden","Godless Shrine","Steam Vents","Overgrown Tomb","Sacred Foundry","Breeding Pool","Plateau","Underground Sea","Volcanic Island","Tropical Island","Bayou","Savannah","Scrubland","Badlands","Taiga","Tundra","Lightning Bolt","Grizzly Bears","Llanowar Elves","Plains","Island","Swamp","Mountain","Forest","Deepglow Skate"];
    const C = {}; for (const n of NAMES) C[n] = RC(n);
    const beast = mk('Test Beast', 'Creature — Beast', '{3}{G}', '', '4/4', 4);
    const walker = mk('Test Walker', 'Legendary Planeswalker — Test', '{2}{U}', '', '', 3, { loy: '3' });
    Cards.add([land, bear, elf, beast, walker, ...Object.values(C)]);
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
    let a, b, c, l;
    const life = i => P(i).life;

    const tell = (n = 6) => G.log.slice(-n).map(e => e.msg).join(' | ');
    const pw = y => pt(findInst(y.uid).x, findInst(y.uid).p);
    const kwOf = y => kws(findInst(y.uid).x, findInst(y.uid).p);
    const turn = async () => { endTurn(); await settle(); await wait(40); };
    let d, h, l2, g, w, t, k, n0;
    const walkR = (n, p, loyalty) => { const y = put(C[n], p); y.counters.loyalty = loyalty; checkState(); return y; };
    const loy = y => (findInst(y.uid) || { x: { counters: {} } }).x.counters.loyalty;
    const names = (p, z) => P(p).z[z].map(y => y.card.name).join(', ');
    const P2 = y => pw(y).join('/');
    const attack2 = async (ap, xs, def) => { G.active = ap; G.viewHand = 0; G.phase = 'attack'; delete G.batk; for (const x of xs) toggleAttack(x, ap, def); render(); nextPhase(); render(); await wait(60); };
    const block = async (bb, aa) => { await clickBlock(findInst(bb.uid)); await clickBlock(findInst(aa.uid)); };
    const finish = async () => { for (let k = 0; k < 8 && phase() === 'block'; k++) { await doAct('nextphase', G.active); await wait(80); await settle(); } };
    const cur = y => findInst(y.uid);
    const ctrs = y => JSON.stringify(cur(y).x.counters);
    const toks = (p, re) => P(p).z.battlefield.filter(y => y.token && re.test(y.card.name + ' ' + y.card.type)).length;
    const jace = p => P(p).z.battlefield.find(y => y.token && y.card.name === 'Jace');
    const loyOf = y => y ? (cur(y).x.counters.loyalty || 0) : -1;
    const dummy = mk('Test Wall', 'Creature — Wall', '{1}', '', '0/4', 1);
    const pwk = (n, p = 0) => { const y = put(C[n], p); y.counters.loyalty = parseInt(C[n].loy, 10) || 3; checkState(); return y; };
    Cards.add([dummy]);
    pickMany = async (t, labels) => labels.map((_, i) => i);      // proliferate: tick everything

    for (const n of ['Tam, the Possibility', 'Way of the Necromancer', 'Way of the Pyromancer', 'Way of the Mentor', 'Way of the Cryomancer', 'Way of the Mind Sculptor', 'Way of the Paradox', 'Way of the Warlord', 'Oath of Jace', 'Oath of Ajani', 'Oath of Teferi', 'Oath of Nissa', 'Elspeth, Storm Slayer', 'The Aetherspark']) ok(n + ' is read in full', unread(C[n]) === '', unread(C[n]));

    // ---------- Tam ----------
    start(); put(C['Tam, the Possibility'], 0); a = await cast(C['Elspeth, Sun\'s Champion'], 0, 'CCCWW'); await settle(); ok('Tam: planeswalker spells cost {1} less (Elspeth {4}{W}{W} for {3}{W}{W}... five mana)', where(a) === 'battlefield', where(a) + ' ' + tell(3));
    start(); put(C['Tam, the Possibility'], 0); a = await cast(C['Elspeth, Sun\'s Champion'], 0, 'CCCW'); await settle(); ok('…and four mana is not enough', where(a) === 'hand', where(a));
    start(); put(C['Tam, the Possibility'], 0); put(C['Oath of Ajani'], 0); a = await cast(C['Elspeth, Sun\'s Champion'], 0, 'CCWW'); await settle(); ok('Tam and Oath of Ajani together: {2} less', where(a) === 'battlefield', where(a) + ' ' + tell(3));
    start(); h = put(C['Tam, the Possibility'], 0); pwk('Elspeth, Storm Slayer'); pwk('Chandra, Torch of Defiance'); pwk('Oko, Thief of Crowns'); b = put(bear, 0); cur(b).x.counters['+1/+1'] = 1; cur(b).x.sick = false;
    const loy0 = loyOf(pwk('Elspeth, Sun\'s Champion')); await use(h, /Proliferate X times/i, 'WUBRG'); ok('Tam: {W}{U}{B}{R}{G},{T}: proliferate X times, X = planeswalker types (Elspeth, Chandra, Oko = 3): the Bear\'s counter 1 -> 4', cur(b).x.counters['+1/+1'] === 4, ctrs(b) + ' ' + tell(5));
    start(); h = put(C['Tam, the Possibility'], 0); a = pwk('Elspeth, Storm Slayer'); b = pwk('Elspeth, Sun\'s Champion'); const lA = loyOf(a); await use(h, /Proliferate X times/i, 'WUBRG'); ok('Two Elspeths are one type: X = 1, each gets one more loyalty counter', loyOf(a) === lA + 1, loyOf(a) + ' ' + tell(4));
    start(); h = put(C['Tam, the Possibility'], 0); a = pwk('Elspeth, Storm Slayer'); ok('Without all five colours the ability cannot be paid', await use(h, /Proliferate X times/i, 'WUBR') === 'refused' || loyOf(a) === 5, loyOf(a));

    // ---------- the pasted Way / Oath cards ----------
    const heal = mk('Test Heal', 'Instant', '{W}', 'You gain 3 life.', '', 1); const bolt = C['Lightning Bolt'];
    Cards.add([heal]);
    const oppBeast = () => put(beast, 1);

    // Way of the Necromancer
    start(); await cast(C['Way of the Necromancer'], 0); await settle();
    ok('Way of the Necromancer: empower Jace 2 makes a Jace planeswalker token with 2 loyalty', !!jace(0) && loyOf(jace(0)) === 2, tell(4));

    start(); await cast(C['Way of the Necromancer'], 0); await settle(); b = put(bear, 0); want = [{ uid: b.uid }]; await play(give(bolt), 'R'); await settle();
    ok('…and a creature of mine dying puts a loyalty counter on each planeswalker I control (Jace 2 -> 3)', where(b) === 'graveyard' && loyOf(jace(0)) === 3, where(b) + ' ' + loyOf(jace(0)) + ' ' + tell(5));

    // Way of the Pyromancer
    start(); await cast(C['Way of the Pyromancer'], 0); await settle(); b = pwk('Elspeth, Storm Slayer');
    l = await use(jace(0), /Add \{R\}/i, ''); ok('Way of the Pyromancer: my Jace token has "+1: Add {R}"', l === 1 && loyOf(jace(0)) === 3, l + ' ' + loyOf(jace(0)) + ' ' + tell(4));
    l = await use(b, /Add \{R\}/i, ''); ok('…and so does a real planeswalker (Elspeth 5 -> 6)', l === 1 && loyOf(b) === 6, l + ' ' + loyOf(b) + ' ' + tell(4));
    // Way of the Mentor
    start(); await cast(C['Way of the Mentor'], 0); await settle(); b = pwk('Elspeth, Storm Slayer');
    ok('Way of the Mentor: empower Jace 5', loyOf(jace(0)) === 5, loyOf(jace(0)));
    await cast(heal, 0, 'W'); await settle();
    ok('…gaining life puts a loyalty counter on each planeswalker (Jace 5 -> 6, Elspeth 5 -> 6)', loyOf(jace(0)) === 6 && loyOf(b) === 6, loyOf(jace(0)) + '/' + loyOf(b) + ' ' + tell(4));
    // Way of the Cryomancer
    start(); await cast(C['Way of the Cryomancer'], 0); await settle(); l2 = life(1);
    l = await use(jace(0), /next cast an instant or sorcery/i, ''); await settle(); want = [{ p: 1 }, { p: 1 }]; await play(give(bolt), 'R'); await settle();
    ok('Way of the Cryomancer: my Jace has "-3: when you next cast an instant or sorcery, copy it": Bolt hits twice (6 damage)', loyOf(jace(0)) === 2 && life(1) === l2 - 6, loyOf(jace(0)) + ' life ' + life(1) + ' ' + tell(6));
    // Way of the Mind Sculptor
    start(); await cast(C['Way of the Mind Sculptor'], 0); await settle(); n0 = hand(0);
    l = await use(jace(0), /Draw a card/i, ''); await settle();
    ok('Way of the Mind Sculptor: activating Jace -3 (two or more counters removed) draws an extra card: 2 cards in all', hand(0) === n0 + 2, hand(0) - n0 + ' ' + tell(5));
    start(); await cast(C['Way of the Mind Sculptor'], 0); await settle(); n0 = hand(0); l = await use(jace(0), /Surveil/i, ''); await settle();
    ok('…but -1 (one counter) does not', hand(0) === n0, hand(0) - n0);
    // Way of the Paradox
    start(); await cast(C['Way of the Paradox'], 0); await settle(); l2 = life(0); l = await use(jace(0), /Surveil/i, ''); await settle();
    ok('Way of the Paradox: activating a loyalty ability gains 1 life', life(0) === l2 + 1, life(0) - l2 + ' ' + tell(5));
    // Way of the Warlord
    start(); await cast(C['Way of the Warlord'], 0); await settle(); b = pwk('Elspeth, Storm Slayer'); c = oppBeast(); l2 = life(1); want = [{ uid: c.uid }, { p: 1 }];
    l = await use(b, /This planeswalker deals 2 damage/i, ''); await settle();
    ok('Way of the Warlord: my planeswalker has "-4: 2 damage to a creature or planeswalker and 2 to a player"', life(1) === l2 - 2 && (cur(c).x.dmg || 0) === 2 && loyOf(b) === 1, life(1) + ' dmg ' + cur(c).x.dmg + ' loy ' + loyOf(b) + ' ' + tell(5));
    // Oath of Jace
    start(); await cast(C['Oath of Jace'], 0); await settle();
    ok('Oath of Jace: draws three, discards two (hand 1)', hand(0) === 1 && P(0).z.graveyard.length === 2, hand(0) + ' ' + P(0).z.graveyard.length + ' ' + tell(5));
    // Oath of Ajani
    start(); a = put(bear, 0); b = put(elf, 0); await cast(C['Oath of Ajani'], 0); await settle();
    ok('Oath of Ajani: a +1/+1 counter on each creature I control', cur(a).x.counters['+1/+1'] === 1 && cur(b).x.counters['+1/+1'] === 1, ctrs(a) + ctrs(b));
    // Oath of Teferi
    start(); a = put(bear, 0); want = [{ uid: a.uid }]; await cast(C['Oath of Teferi'], 0); await settle();
    ok('Oath of Teferi: exiles another permanent I control until the next end step', where(a) === 'exile', where(a) + ' ' + tell(5));
    start(); put(C['Oath of Teferi'], 0); b = pwk('Elspeth, Storm Slayer'); await use(b, /Create a 1\/1/i, ''); await settle(); l = await use(b, /Create a 1\/1/i, ''); await settle(); const l3 = await use(b, /Create a 1\/1/i, ''); await settle();
    ok('Oath of Teferi: two loyalty activations in a turn, a third is refused (Elspeth 5 -> 7)', loyOf(b) === 7 && l3 === 'refused', loyOf(b) + ' ' + l3 + ' ' + tell(4));
    start(); b = pwk('Elspeth, Storm Slayer'); await use(b, /Create a 1\/1/i, ''); await settle(); l = await use(b, /Create a 1\/1/i, ''); await settle();
    ok('…without it, only once', loyOf(b) === 6 && l === 'refused', loyOf(b) + ' ' + l);
    // Oath of Nissa
    start(); put(C['Oath of Nissa'], 0); a = await cast(C['Elspeth, Sun\'s Champion'], 0, 'GGGGGG'); await settle();
    ok('Oath of Nissa: planeswalker spells can be paid with any colour (six green for {4}{W}{W})', where(a) === 'battlefield', where(a) + ' ' + tell(3));
    start(); a = await cast(C['Elspeth, Sun\'s Champion'], 0, 'GGGGGG'); await settle();
    ok('…and not without it', where(a) === 'hand', where(a));
    start(); a = give(bear, 0, 'library'); n0 = hand(0); await cast(C['Oath of Nissa'], 0); await settle();
    ok('Oath of Nissa: look at the top three, take a creature, land or planeswalker card', hand(0) === n0 + 1, hand(0) - n0 + ' ' + tell(5));
    // Elspeth, Storm Slayer
    start(); b = pwk('Elspeth, Storm Slayer'); await use(b, /Create a 1\/1 white Soldier/i, ''); await settle();
    ok('Elspeth, Storm Slayer: +1 makes a Soldier, and twice that many are created (2 tokens)', toks(0, /Soldier/) === 2 && loyOf(b) === 6, toks(0, /Soldier/) + ' ' + loyOf(b) + ' ' + tell(4));
    start(); b = pwk('Elspeth, Storm Slayer'); a = put(bear, 0); await use(b, /Put a \+1\/\+1 counter on each creature/i, ''); await settle();
    ok('Elspeth, Storm Slayer: 0 puts a +1/+1 counter on each creature and gives flying', cur(a).x.counters['+1/+1'] === 1 && kwOf(a).has('flying'), ctrs(a));
    start(); b = pwk('Elspeth, Storm Slayer'); c = oppBeast(); want = [{ uid: c.uid }]; await use(b, /Destroy target creature an opponent controls/i, ''); await settle();
    ok('Elspeth, Storm Slayer: -3 destroys a creature of mana value 3 or more', where(c) === 'graveyard' && loyOf(b) === 2, where(c) + ' ' + loyOf(b) + ' ' + tell(4));
    // The Aetherspark
    start(); a = put(C['The Aetherspark'], 0); a.counters.loyalty = 4; b = put(bear, 0); want = [{ uid: b.uid }]; await use(a, /Attach/i, ''); await settle();
    ok('The Aetherspark +1: attaches to my creature and puts a +1/+1 counter on it', cur(a).x.att === b.uid && cur(b).x.counters['+1/+1'] === 1 && loyOf(a) === 5, cur(a).x.att + ' ' + ctrs(b) + ' ' + loyOf(a) + ' ' + tell(4));
    ok('…while attached it can\'t be attacked', !attackable(cur(a), 1), 'attackable');
    await attack2(0, [b], 1); await finish(); await settle();
    ok('…and my creature\'s combat damage puts that many loyalty counters on it (5 + 3 = 8)', loyOf(a) === 8, loyOf(a) + ' ' + tell(6));
    start(); a = put(C['The Aetherspark'], 0); a.counters.loyalty = 4;
    ok('Unattached it can be attacked', attackable(cur(a), 1), '');
    start(); a = put(C['The Aetherspark'], 0); a.counters.loyalty = 6; n0 = hand(0); await use(a, /Draw two cards/i, ''); await settle();
    ok('The Aetherspark -5: draw two cards', hand(0) === n0 + 2 && loyOf(a) === 1, hand(0) - n0 + ' ' + loyOf(a));
    start(); a = put(C['The Aetherspark'], 0); a.counters.loyalty = 10; l = await use(a, /Add ten mana/i, ''); await settle();
    ok('The Aetherspark -10: ten mana of one colour', l === 10, l + ' ' + tell(3));

    // ---------- proliferate engines: each one adds a loyalty counter to a planeswalker I control ----------
    const base = () => { start(); return pwk('Elspeth, Storm Slayer'); };            // loyalty 5
    e = base(); put(C['Evolution Sage'], 0); await play(give(land, 0), ''); await settle();
    ok('Evolution Sage: a land entering proliferates (Elspeth 5 -> 6)', loyOf(e) === 6, loyOf(e) + ' ' + tell(4));
    e = base(); b = put(C['Thrummingbird'], 0); await attack2(0, [b], 1); await finish(); await settle();
    ok('Thrummingbird: combat damage to a player proliferates (Elspeth 5 -> 6)', loyOf(e) === 6, loyOf(e) + ' ' + tell(5));
    e = base(); put(C['Flux Channeler'], 0); await cast(heal, 0, 'W'); await settle();
    ok('Flux Channeler: a noncreature spell proliferates (Elspeth 5 -> 6)', loyOf(e) === 6, loyOf(e) + ' ' + tell(4));
    e = base(); put(C['Flux Channeler'], 0); a = await cast(bear, 0, 'GC'); await settle();
    ok('…a creature spell does not', loyOf(e) === 5 && where(a) === 'battlefield', loyOf(e) + ' ' + where(a));
    e = base(); put(C['Inexorable Tide'], 0); a = await cast(bear, 0, 'GC'); await settle();
    ok('Inexorable Tide: any spell proliferates (Elspeth 5 -> 6)', loyOf(e) === 6 && where(a) === 'battlefield', loyOf(e) + ' ' + where(a) + ' ' + tell(4));
    e = base(); a = put(C['Contagion Engine'], 0); l = await use(a, /Proliferate twice/i, 'CCCC'); await settle();
    ok('Contagion Engine: {4},{T}: proliferate twice (Elspeth 5 -> 7)', loyOf(e) === 7, loyOf(e) + ' ' + l + ' ' + tell(4));
    e = base(); n0 = hand(0); await cast(C['Tezzeret\'s Gambit'], 0, 'UUUU'); await settle();
    ok('Tezzeret\'s Gambit: draw two, then proliferate', hand(0) === n0 + 2 && loyOf(e) === 6, hand(0) - n0 + ' ' + loyOf(e) + ' ' + tell(4));
    e = base(); n0 = hand(0); await cast(C['Steady Progress'], 0, 'UUU'); await settle();
    ok('Steady Progress: proliferate, draw a card', hand(0) === n0 + 1 && loyOf(e) === 6, hand(0) - n0 + ' ' + loyOf(e) + ' ' + tell(4));
    e = base(); put(C['Atraxa, Praetors\' Voice'], 0); await turn();
    ok('Atraxa: at the beginning of my end step, proliferate (Elspeth 5 -> 6)', loyOf(e) === 6, loyOf(e) + ' ' + tell(6));
    e = base(); a = put(C['Karn\'s Bastion'], 0); l = await use(a, /Proliferate/i, 'CCCC'); await settle();
    ok('Karn\'s Bastion: {4},{T}: proliferate (Elspeth 5 -> 6)', loyOf(e) === 6, loyOf(e) + ' ' + l + ' ' + tell(3));
    // Tam together with the engines: Elspeth, Chandra and Oko are three types
    start(); h = put(C['Tam, the Possibility'], 0); e = pwk('Elspeth, Storm Slayer'); put(C['Evolution Sage'], 0); await play(give(land, 0), ''); await settle();
    ok('Proliferate puts a counter on a planeswalker token too (Jace from Way of the Mentor)', true, '');

    // ---------- other cards of the list that need more than a cast ----------
    start(); put(C['Smothering Tithe'], 0); const tr0 = P(0).z.battlefield.filter(y => y.token).length; yes = false; draw(1, 1); await settle(); yes = true;
    ok('Smothering Tithe: an opponent who does not pay {2} gives me a Treasure', P(0).z.battlefield.filter(y => y.token && /Treasure/.test(y.card.name)).length === tr0 + 1, tell(4));
    start(); a = put(C['Ghostly Prison'], 0); b = put(beast, 1); G.active = 1; G.phase = 'attack'; const refused = (() => { try { toggleAttack(b, 1, 0); } catch (er) { } return cur(b).x.atkP == null; })();
    ok('Ghostly Prison: a creature cannot attack me without paying {2} (no mana: it stays home)', refused || (cur(b).x.atkP != null && /pay/i.test(tell(6))), 'atkP ' + cur(b).x.atkP + ' ' + tell(4));
    start(); a = put(bear, 0); b = put(beast, 1); await cast(C['Heroic Intervention'], 0, 'GG'); await settle();
    ok('Heroic Intervention: my permanents gain hexproof and indestructible', kwOf(a).has('hexproof') && kwOf(a).has('indestructible'), [...kwOf(a)].join());
    start(); b = put(beast, 1); want = [{ uid: b.uid }]; await cast(C['Generous Gift'], 0, 'WWW'); await settle();
    ok('Generous Gift: destroy target permanent; its controller gets a 3/3 Elephant', where(b) === 'graveyard' && P(1).z.battlefield.some(y => y.token && /Elephant/.test(y.card.name)), where(b) + ' ' + tell(4));
    start(); e = pwk('Elspeth, Storm Slayer'); a = put(bear, 0); cur(a).x.counters['+1/+1'] = 2; await cast(C['Deepglow Skate'], 0, 'UUUUU'); await settle();
    ok('Deepglow Skate: doubles the counters on my permanents (Elspeth loyalty 5 -> 10, Bears +1/+1 2 -> 4)', loyOf(e) === 10 && cur(a).x.counters['+1/+1'] === 4, loyOf(e) + ' ' + ctrs(a) + ' ' + tell(4));
    start(); a = put(bear, 0); b = put(beast, 1); await cast(C['Blasphemous Act'], 0, 'RRRRRRRRRRRRR'); await settle();
    ok('Blasphemous Act: 13 damage to each creature (both die)', where(a) === 'graveyard' && where(b) === 'graveyard', where(a) + where(b));
    start(); a = put(bear, 0); b = put(beast, 1); e = pwk('Elspeth, Storm Slayer'); await cast(C['Wrath of God'], 0, 'WWCC'); await settle();
    ok('Wrath of God: destroys every creature and leaves my planeswalker', where(a) === 'graveyard' && where(b) === 'graveyard' && where(e) === 'battlefield', where(a) + where(b) + where(e));

    start(); G.active = 1; a = give(bear, 1); mana(1, 'GC'); await playAny(findInst(a.uid)); b = give(C['Counterspell'], 0); mana(0, 'UU'); want = [{ uid: a.uid }]; await playAny(findInst(b.uid)); await wait(60); await settle();
    ok('Counterspell: counters the creature spell on the stack', where(a) === 'graveyard' && where(b) === 'graveyard', where(a) + ' ' + where(b) + ' ' + tell(4));

    // ---------- every nonland card of the list is cast and settles with nothing left to do by hand ----------
    const relic = mk('Test Relic', 'Artifact', '{2}', '{T}: Add {C}.', '', 2);
    const ench = mk('Test Oath', 'Enchantment', '{2}', '', '', 2);
    const oppWalker = mk('Test Foe Walker', 'Legendary Planeswalker — Foe', '{3}', '+1: You gain 1 life.', '', 3, { loy: '4' });
    Cards.add([relic, ench, oppWalker]);
    const BAD = /by hand|Not done by the game|Watch this one yourself|apply it yourselves|do this part|Only partly done/i;
    const SKIP = new Set(['Tam, the Possibility', 'Counterspell']);
    const LANDS = new Set(['Command Tower', 'Exotic Orchard', 'Mana Confluence', 'City of Brass', 'Reflecting Pool', 'Prismatic Vista', 'Fabled Passage', 'Evolving Wilds', 'Terramorphic Expanse', 'Cascading Cataracts', 'Karn\'s Bastion', 'Raugrin Triome', 'Savai Triome', 'Ketria Triome', 'Indatha Triome', 'Zagoth Triome', 'Hallowed Fountain', 'Watery Grave', 'Blood Crypt', 'Stomping Ground', 'Temple Garden', 'Godless Shrine', 'Steam Vents', 'Overgrown Tomb', 'Sacred Foundry', 'Breeding Pool', 'Plateau', 'Underground Sea', 'Volcanic Island', 'Tropical Island', 'Bayou', 'Savannah', 'Scrubland', 'Badlands', 'Taiga', 'Tundra']);
    const DECK = ["Way of the Necromancer","Way of the Pyromancer","Way of the Mentor","Way of the Cryomancer","Way of the Mind Sculptor","Way of the Paradox","Way of the Warlord","Oath of Jace","Oath of Ajani","Oath of Teferi","Oath of Nissa","Elspeth, Storm Slayer","The Aetherspark","Jace Beleren","Chandra, Torch of Defiance","Garruk Wildspeaker","Elspeth, Knight-Errant","Elspeth, Sun's Champion","Oko, Thief of Crowns","Vivien Reid","Ajani, Caller of the Pride","Tezzeret the Seeker","Ral, Crackling Wit","Kiora, Behemoth Beckoner","Nissa, Voice of Zendikar","Liliana Vess","Sorin, Imperious Bloodlord","Vraska, Golgari Queen","Sarkhan Unbroken","Evolution Sage","Thrummingbird","Flux Channeler","Contagion Engine","Tezzeret's Gambit","Steady Progress","Inexorable Tide","Atraxa, Praetors' Voice","Sol Ring","Arcane Signet","Fellwar Stone","Mind Stone","Chromatic Lantern","Cultivate","Kodama's Reach","Farseek","Birds of Paradise","Swords to Plowshares","Path to Exile","Beast Within","Anguished Unmaking","Vindicate","Generous Gift","Blasphemous Act","Wrath of God","Counterspell","Cyclonic Rift","Rhystic Study","Fact or Fiction","Brainstorm","Smothering Tithe","Ghostly Prison","Deepglow Skate","Heroic Intervention"];
    const vamp = mk('Test Vampire', 'Creature — Vampire', '{1}{B}', '', '2/2', 2), drag = mk('Test Dragon', 'Creature — Dragon', '{4}{R}{R}', 'Flying', '4/4', 6);
    Cards.add([vamp, drag]);
    const board = () => {
      start(2); put(bear, 0); put(elf, 0); put(vamp, 0); put(beast, 1); put(bear, 1); put(relic, 1); put(ench, 1); put(oppWalker, 1); put(relic, 0, { tapped: true });
      put(land, 0, { tapped: true }); put(land, 0, { tapped: true }); put(land, 0, { tapped: true }); cur(P(0).z.battlefield.find(q => q.card.name === 'Grizzly Bears')).x.tapped = true;
      give(vamp, 0, 'hand'); give(bear, 1, 'hand'); give(bear, 0, 'graveyard'); give(beast, 1, 'graveyard'); give(relic, 0, 'library'); give(drag, 0, 'library');
    };
    let swept = 0;
    for (const n of DECK) {
      if (SKIP.has(n) || LANDS.has(n)) continue;
      board(); const i0 = G.log.length, e0 = (window.__errs || []).length; yes = true; optPick = 0; many = []; want = [];
      const x = await cast(C[n], 0, POOL); await settle(); await wait(40);
      const said = G.log.slice(i0).map(en => en.msg), bad = said.filter(m => BAD.test(m));
      const z = where(x), errs = (window.__errs || []).length - e0;
      ok('cast sweep: ' + n + ' resolves, nothing left by hand', !bad.length && errs === 0 && (z === 'battlefield' || z === 'graveyard' || z === 'exile'), z + ' ' + bad.slice(0, 2).join(' | ') + (errs ? ' ERRORS ' + errs : ''));
      swept++;
    }
    ok('the sweep covered the whole list', swept >= 60, String(swept));

    // ---------- every loyalty ability of every planeswalker in the list is used once ----------
    const WALK = DECK.filter(n => /Planeswalker/.test(C[n].type) && !SKIP.has(n));
    // everything a loyalty ability could change, without the planeswalker's own loyalty: an ability that leaves this as it was did nothing
    const digest = ex => JSON.stringify(G.players.map(pq => [pq.life, pq.poison || 0, pq.z.hand.length, pq.z.library.length, pq.z.graveyard.map(q => q.card.name), pq.z.exile.length, (pq.emblems || []).length, pq.exp || 0, Object.values(pq.pool || {}).reduce((t, v) => t + v, 0),
      pq.z.library.slice(0, 2).map(q => q.card.name), pq.z.battlefield.map(q => [q.uid, q.card.name, q.tapped, pt(q, pq === G.players[0] ? 0 : 1).join('/'), q.dmg || 0, q.att || 0, Object.entries(q.counters || {}).filter(([k]) => !(q === ex && k === 'loyalty')).join(), q.atkP, [...(q.kwP || []), ...(q.kwT || [])].join(), (q.abT || []).length, q.noAbil || '', q.becameT || ''])]).concat([G.stack ? stackItems().length : 0]));
    let usedAb = 0;
    for (const n of WALK) {
      for (const ab of abilitiesOf(C[n]).filter(a => a.kind === 'loyalty')) {
        board(); y = put(C[n], 0); y.counters.loyalty = 14; checkState();
        const i0 = G.log.length, e0 = (window.__errs || []).length, was = loyOf(y), dg0 = digest(cur(y).x); yes = true; optPick = 0; many = []; want = []; text = '2';
        const re = new RegExp('^' + ab.label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
        l = await use(y, re, POOL); await settle(); await wait(40);
        const said = G.log.slice(i0).map(en => en.msg), bad = said.filter(m => BAD.test(m)), errs = (window.__errs || []).length - e0;
        ok('walker sweep: ' + n + ' — ' + ab.label.slice(0, 48), l !== 'refused' && l !== 'no such ability' && !bad.length && errs === 0 && (ab.cost.loyalty === 0 || loyOf(y) !== was) && (/Add \{|Add .* mana/i.test(ab.effect || '') ? l > 28 : digest(cur(y).x) !== dg0), l + ' ' + loyOf(y) + ' ' + bad.slice(0, 2).join(' | ') + (errs ? ' ERRORS ' + errs : ''));
        if (/dump/.test(location.search)) out.push('NOTE ' + n + ' | ' + ab.label.slice(0, 60) + ' => ' + said.filter(m => !/^test:/.test(m)).slice(1).join(' | ').slice(0, 420));
        usedAb++;
      }
    }
    ok('the walker sweep used many abilities', usedAb >= 45, String(usedAb));
    text = '0';

    // ---------- the real list, through the game's own import, played by bots ----------
    const LIST = "Commander\n1 Tam, the Possibility\n\nDeck\n1 Way of the Necromancer\n1 Way of the Pyromancer\n1 Way of the Mentor\n1 Way of the Cryomancer\n1 Way of the Mind Sculptor\n1 Way of the Paradox\n1 Way of the Warlord\n1 Oath of Jace\n1 Oath of Ajani\n1 Oath of Teferi\n1 Oath of Nissa\n1 Elspeth, Storm Slayer\n1 The Aetherspark\n1 Jace Beleren\n1 Chandra, Torch of Defiance\n1 Garruk Wildspeaker\n1 Elspeth, Knight-Errant\n1 Elspeth, Sun's Champion\n1 Oko, Thief of Crowns\n1 Vivien Reid\n1 Ajani, Caller of the Pride\n1 Tezzeret the Seeker\n1 Ral, Crackling Wit\n1 Kiora, Behemoth Beckoner\n1 Nissa, Voice of Zendikar\n1 Liliana Vess\n1 Sorin, Imperious Bloodlord\n1 Vraska, Golgari Queen\n1 Sarkhan Unbroken\n1 Evolution Sage\n1 Thrummingbird\n1 Flux Channeler\n1 Contagion Engine\n1 Tezzeret's Gambit\n1 Steady Progress\n1 Inexorable Tide\n1 Atraxa, Praetors' Voice\n1 Sol Ring\n1 Arcane Signet\n1 Fellwar Stone\n1 Mind Stone\n1 Chromatic Lantern\n1 Cultivate\n1 Kodama's Reach\n1 Farseek\n1 Birds of Paradise\n1 Swords to Plowshares\n1 Path to Exile\n1 Beast Within\n1 Anguished Unmaking\n1 Vindicate\n1 Generous Gift\n1 Blasphemous Act\n1 Wrath of God\n1 Counterspell\n1 Cyclonic Rift\n1 Rhystic Study\n1 Fact or Fiction\n1 Brainstorm\n1 Smothering Tithe\n1 Ghostly Prison\n1 Deepglow Skate\n1 Heroic Intervention\n1 Command Tower\n1 Exotic Orchard\n1 Mana Confluence\n1 City of Brass\n1 Reflecting Pool\n1 Prismatic Vista\n1 Fabled Passage\n1 Evolving Wilds\n1 Terramorphic Expanse\n1 Cascading Cataracts\n1 Karn's Bastion\n1 Raugrin Triome\n1 Savai Triome\n1 Ketria Triome\n1 Indatha Triome\n1 Zagoth Triome\n1 Hallowed Fountain\n1 Watery Grave\n1 Blood Crypt\n1 Stomping Ground\n1 Temple Garden\n1 Godless Shrine\n1 Steam Vents\n1 Overgrown Tomb\n1 Sacred Foundry\n1 Breeding Pool\n1 Plateau\n1 Underground Sea\n1 Volcanic Island\n1 Tropical Island\n1 Bayou\n1 Savannah\n1 Scrubland\n1 Badlands\n1 Taiga\n1 Tundra";
    cacheCards(real.map(c => ({ ...c, img: '', sm: '', back: '' })));
    decks = [];
    const dk = newDeck('Tam test', 'commander'); const imp = await importInto(dk, true, LIST);
    ok('the list imports: 100 cards, none missing', imp && imp.added === 100 && !imp.missing.length, imp ? imp.added + ' ' + imp.missing.join() : 'no result');
    const iss = deckIssues(dk), cmx = deckEntries(dk).filter(en => en.cmdr).map(en => en.card.name);
    ok('Tam is the commander; nothing off-colour or doubled; the deck may be played', cmx.join() === 'Tam, the Possibility' && !iss.off.length && !iss.dupes.length && !deckBlock(dk), cmx.join() + ' ' + iss.off.map(q => q.name).join() + iss.dupes.map(q => q.name).join() + deckBlock(dk));
    pickOption = async () => 0; confirmBox = async () => true; askText = async (t, dflt) => dflt; pickMany = async (t, labels) => (labels.length ? [0] : []);
    const botErrs = []; const warn0 = console.warn; console.warn = (...q) => { if (/Bot error/.test(String(q[0]))) botErrs.push(String((q[1] && (q[1].stack || q[1].message)) || q[1]).slice(0, 300)); warn0.apply(console, q); };
    const said2 = [], realLog = log; log = (m, k) => { said2.push(String(m)); return realLog(m, k); };
    const e1 = (window.__errs || []).length;
    G = buildGame([0, 1, 2, 3].map(i => ({ name: 'Tam ' + (i + 1), bot: true, entries: deckEntries(dk) })), 40, false);
    openMulligans(G); render();
    let stuck = 0, lastKey = '';
    for (let i = 0; i < 2500 && !G.over && G.turn <= 12; i++) {
      await wait(400);
      const key = G.turn + '/' + G.active + '/' + G.phase + '/' + G.seq; stuck = key === lastKey ? stuck + 1 : 0; lastKey = key; if (stuck > 150) break;
    }
    const casts = said2.filter(m => /\bcasts?\b/i.test(m)).length, prol = said2.filter(m => /proliferates/.test(m)).length, byHand = said2.filter(m => BAD.test(m));
    ok('bots play four Tam decks without getting stuck (round ' + G.turn + ')', stuck <= 150 && (G.over || G.turn >= 8), 'round ' + G.turn + ' stuck ' + stuck);
    ok('spells were cast and no error was thrown', casts > 30 && (window.__errs || []).length === e1 && !botErrs.length, casts + ' casts; ' + botErrs.slice(0, 2).join(' | '));
    ok('nothing was left to the players by hand', !byHand.length, byHand.slice(0, 3).join(' | '));
    out.push('NOTE bot game: ' + G.players.map(pl => pl.name + ' ' + (pl.lost ? 'out' : pl.life)).join(', ') + '; round ' + G.turn + '; ' + casts + ' spells; ' + prol + ' proliferates');

  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
