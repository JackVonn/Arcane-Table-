// The counters and tokens of the new Tam, the Possibility list (real cards, handed in by with-cards.sh): Doubling Season, Lae'zel, Pir, Tekuthal, Deepglow Skate,
// Flux Channeler, Atraxa, Elspeth Storm Slayer, the Ways and the Oaths; every outcome is checked (zone, counters, loyalty, tokens, life, mana), not whether a line is "read".
//   bash with-cards.sh deck-tam-counters.js 900000      (expects 86 checks, all PASS; 41 of them FAIL on the page without agent 4's patch)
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
    const NAMES = ["Tam, the Possibility", "Way of the Necromancer", "Way of the Pyromancer", "Way of the Mentor", "Way of the Cryomancer", "Way of the Mind Sculptor", "Way of the Paradox", "Way of the Warlord", "Oath of Jace", "Oath of Ajani", "Oath of Teferi", "Oath of Nissa", "Elspeth, Storm Slayer", "The Aetherspark", "Elspeth, Sun's Champion", "The Wandering Emperor", "Gideon, Ally of Zendikar", "Ajani Steadfast", "Ajani, the Greathearted", "The Wanderer", "Teferi, Hero of Dominaria", "Teferi, Who Slows the Sunset", "Sorin, Vengeful Bloodlord", "Narset of the Ancient Way", "Oko, Thief of Crowns", "Kasmina, Enigma Sage", "Vraska, Golgari Queen", "Professor Dellian Fel", "Liliana, Dreadhorde General", "Garruk Wildspeaker", "Vivien, Monsters' Advocate", "Chandra, Torch of Defiance", "Chandra, Acolyte of Flame", "Sarkhan the Masterless", "Ral, Crackling Wit", "Sarkhan Unbroken", "Saheeli, Sublime Artificer", "Jace, the Mind Sculptor", "Sol Ring", "Arcane Signet", "Mox Amber", "Gideon's Memorial", "Esika, God of the Tree // The Prismatic Bridge", "Ichormoon Gauntlet", "Doubling Season", "Brokers Ascendancy", "Sanctum Lurker", "Carth the Lion", "The Chain Veil", "Lae'zel, Vlaakith's Champion", "Pir, Imaginative Rascal", "Deepglow Skate", "Spark Double", "Atraxa, Praetors' Voice", "Tekuthal, Inquiry Dominus", "Flux Channeler", "Sphere of Safety", "Shalai, Voice of Plenty", "Tomik, Orzhov Lawmage", "Mutational Advantage", "Settle the Wreckage", "Swords to Plowshares", "Path to Exile", "Call the Gatewatch", "Ignite the Beacon", "Liliana the Faultless", "Tundra", "Underground Sea", "Badlands", "Taiga", "Savannah", "Scrubland", "Volcanic Island", "Bayou", "Plateau", "Tropical Island", "Hallowed Fountain", "Watery Grave", "Blood Crypt", "Stomping Ground", "Temple Garden", "Godless Shrine", "Steam Vents", "Overgrown Tomb", "Sacred Foundry", "Breeding Pool", "Indatha Triome", "Ketria Triome", "Raugrin Triome", "Savai Triome", "Zagoth Triome", "Interplanar Beacon", "Karn's Bastion", "Command Tower", "Exotic Orchard", "Mana Confluence", "Misty Rainforest", "Windswept Heath", "Flooded Strand", "Bloodstained Mire", "Jace Beleren", "Elspeth, Knight-Errant", "Vivien Reid", "Ajani, Caller of the Pride", "Tezzeret the Seeker", "Kiora, Behemoth Beckoner", "Nissa, Voice of Zendikar", "Liliana Vess", "Sorin, Imperious Bloodlord", "Evolution Sage", "Thrummingbird", "Contagion Engine", "Tezzeret's Gambit", "Steady Progress", "Inexorable Tide", "Fellwar Stone", "Mind Stone", "Chromatic Lantern", "Cultivate", "Kodama's Reach", "Farseek", "Birds of Paradise", "Beast Within", "Anguished Unmaking", "Vindicate", "Generous Gift", "Blasphemous Act", "Wrath of God", "Counterspell", "Cyclonic Rift", "Rhystic Study", "Fact or Fiction", "Brainstorm", "Smothering Tithe", "Ghostly Prison", "Heroic Intervention", "City of Brass", "Reflecting Pool", "Prismatic Vista", "Fabled Passage", "Evolving Wilds", "Terramorphic Expanse", "Cascading Cataracts", "Lightning Bolt", "Grizzly Bears", "Llanowar Elves", "Plains", "Island", "Swamp", "Mountain", "Forest"];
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

    let y, e;
    // ============ counters and tokens: Doubling Season, Lae'zel, Pir, Tekuthal, Deepglow Skate, proliferate ============
    const sec = async (label, fn) => { try { await fn(); } catch (er) { out.push('FAIL ' + label + ' :: THREW ' + String(er && er.stack || er).slice(0, 400)); } };
    const reset = () => { yes = true; optPick = 0; many = []; want = []; text = '0'; asked = []; toasts = []; };
    const note = (s) => out.push('NOTE ' + s);
    const bf = (p, n) => P(p).z.battlefield.filter(q => q.card.name === n);
    const DS = 'Doubling Season', LZ = 'Lae\'zel, Vlaakith\'s Champion', PIR = 'Pir, Imaginative Rascal', TEK = 'Tekuthal, Inquiry Dominus';
    const c1 = y => (cur(y).x.counters['+1/+1'] || 0);
    const DECK_WALK = NAMES.slice(0, 100).filter(n => /Planeswalker/.test(C[n].type));
    const oppBeast = () => put(beast, 1);
    const ow = mk('Test Foe Walker', 'Legendary Planeswalker — Foe', '{3}', '', '', 3, { loy: '5' });
    const energyC = mk('Test Energy', 'Sorcery', '{G}', 'You get {E}{E}.', '', 1), expC = mk('Test Experience', 'Sorcery', '{G}', 'You get an experience counter.', '', 1);
    Cards.add([ow, energyC, expC]);

    // ---------- the audit reads every line of these cards ----------
    for (const n of [DS, LZ, PIR, TEK, 'Deepglow Skate', 'Flux Channeler', 'Atraxa, Praetors\' Voice', 'Elspeth, Storm Slayer']) ok(n + ' is read in full (nothing "apply it yourselves")', unread(C[n]) === '', unread(C[n]));

    // ---------- Doubling Season ----------
    await sec('ds-enter', async () => {
      reset(); start(); put(C[DS], 0); a = await cast(C['Elspeth, Sun\'s Champion'], 0, 'WWWWWW'); await settle();
      e = bf(0, 'Elspeth, Sun\'s Champion')[0];
      ok('Doubling Season: a planeswalker enters with twice its loyalty (Elspeth, Sun\'s Champion 4 -> 8)', !!e && loyOf(e) === 8, (e ? loyOf(e) : 'not on the battlefield') + ' ' + tell(4));
      await use(e, /Create three 1\/1/i, ''); await settle();
      ok('…its +1 puts ONE loyalty counter on it, not two (the cost is not an effect): 8 -> 9, and three Soldiers are made twice: six', loyOf(e) === 9 && toks(0, /Soldier/) === 6, loyOf(e) + ' ' + toks(0, /Soldier/) + ' ' + tell(5));
    });
    await sec('ds-oath-ajani', async () => {
      reset(); start(); put(C[DS], 0); a = put(bear, 0); b = put(bear, 1); await cast(C['Oath of Ajani'], 0, 'GW'); await settle();
      ok('Doubling Season + Oath of Ajani: my Bear gets two +1/+1 counters', c1(a) === 2, ctrs(a) + ' ' + tell(3));
      ok('…an opponent\'s Bear is not mine: none (Oath only puts them on creatures I control)', c1(b) === 0, ctrs(b));
    });
    await sec('ds-mine-only', async () => {
      reset(); start(3); put(C[DS], 1); a = put(bear, 0); await cast(C['Oath of Ajani'], 0, 'GW'); await settle();
      ok('An opponent\'s Doubling Season does nothing for my counters (1)', c1(a) === 1, ctrs(a));
      reset(); start(); put(C[DS], 1); b = pwk('Elspeth, Storm Slayer'); await use(b, /Create a 1\/1/i, ''); await settle();
      ok('…nor for my tokens (Elspeth, Storm Slayer alone: two Soldiers)', toks(0, /Soldier/) === 2, String(toks(0, /Soldier/)));
    });
    await sec('ds-tokens', async () => {
      reset(); start(); put(C[DS], 0); b = pwk('Garruk Wildspeaker'); await use(b, /Create a 3\/3 green Beast/i, ''); await settle();
      ok('Doubling Season + Garruk -1: two Beasts', toks(0, /Beast/) === 2 && loyOf(b) === 2, toks(0, /Beast/) + ' ' + loyOf(b));
      reset(); start(); put(C[DS], 0); put(C['Elspeth, Storm Slayer'], 0); b = pwk('Garruk Wildspeaker'); await use(b, /Create a 3\/3 green Beast/i, ''); await settle();
      ok('Doubling Season AND Elspeth, Storm Slayer: both replace the token event, 1 -> 2 -> 4 Beasts', toks(0, /Beast/) === 4, toks(0, /Beast/) + ' ' + tell(4));
      reset(); start(); put(C[DS], 0); put(C['Elspeth, Storm Slayer'], 0); b = pwk('Elspeth, Sun\'s Champion'); await use(b, /Create three 1\/1/i, ''); await settle();
      ok('…three Soldiers from Elspeth, Sun\'s Champion: twelve', toks(0, /Soldier/) === 12, String(toks(0, /Soldier/)));
      reset(); start(); put(C[DS], 0); put(C['Smothering Tithe'], 0); yes = false; draw(1, 1); await settle(); yes = true;
      ok('Doubling Season + Smothering Tithe: two Treasures', toks(0, /Treasure/) === 2, String(toks(0, /Treasure/)));
      reset(); start(); put(C[DS], 0); b = pwk('Oko, Thief of Crowns'); await use(b, /Create a Food token/i, ''); await settle();
      ok('Doubling Season + Oko +2: two Food and loyalty 4+2 = 6', toks(0, /Food/) === 2 && loyOf(b) === 6, toks(0, /Food/) + ' ' + loyOf(b));
      reset(); start(); put(C[DS], 1); put(C['Elspeth, Storm Slayer'], 0); y = put(relic0 = mk('Test Relic', 'Artifact', '{1}', '', '', 1), 1); want = [{ uid: y.uid }]; await cast(C['Beast Within'], 0, 'CCG'); await settle();
      ok('Doubling Season of the Beast\'s CONTROLLER (the opponent) doubles THEIR Beast: two for them, none for me', toks(1, /Beast/) === 2 && toks(0, /Beast/) === 0, toks(1, /Beast/) + '/' + toks(0, /Beast/));
    });
    await sec('ds-way', async () => {
      reset(); start(); put(C[DS], 0); await cast(C['Way of the Mentor'], 0, 'CCW'); await settle();
      ok('Doubling Season + Way of the Mentor (empower Jace 5): exactly one Jace is left and has 10 loyalty (the second token has none and dies)', P(0).z.battlefield.filter(q => q.token && q.card.name === 'Jace').length === 1 && loyOf(jace(0)) === 10, P(0).z.battlefield.filter(q => q.token && q.card.name === 'Jace').map(loyOf).join() + ' ' + tell(5));
      reset(); start(); put(C[DS], 0); await cast(C['Way of the Necromancer'], 0, 'CB'); await settle(); b = put(bear, 0); const lj = loyOf(jace(0)); want = [{ uid: b.uid }]; await play(give(C['Lightning Bolt']), 'R'); await settle();
      ok('Way of the Necromancer (empower 2 = 4 with Doubling Season); a creature of mine dies: the loyalty counter is doubled, 4 -> 6', lj === 4 && loyOf(jace(0)) === 6, lj + ' -> ' + loyOf(jace(0)) + ' ' + tell(4));
    });
    await sec('ds-proliferate', async () => {
      reset(); start(); put(C[DS], 0); a = put(bear, 0); a.counters['+1/+1'] = 2; e = pwk('Elspeth, Storm Slayer'); await cast(C['Steady Progress'], 0, 'UUU'); await settle();
      ok('Doubling Season + proliferate: my Bear +1/+1 2 -> 4, Elspeth loyalty 5 -> 7', c1(a) === 4 && loyOf(e) === 7, ctrs(a) + ' ' + loyOf(e) + ' ' + tell(4));
      reset(); start(3); put(C[DS], 0); a = put(bear, 1); a.counters['+1/+1'] = 2; await cast(C['Steady Progress'], 0, 'UUU'); await settle();
      ok('…an opponent\'s Bear is proliferated by one only (2 -> 3)', c1(a) === 3, ctrs(a));
    });
    await sec('ds-skate', async () => {
      reset(); start(); put(C[DS], 0); a = put(bear, 0); a.counters['+1/+1'] = 2; e = pwk('Elspeth, Storm Slayer'); want = [{ uid: a.uid }, { uid: e.uid }]; many = [0, 1]; await cast(C['Deepglow Skate'], 0, 'UUUUU'); await settle();
      ok('Doubling Season + Deepglow Skate: "double" puts that many more and Doubling Season doubles THAT: Bear 2 -> 6, Elspeth 5 -> 15', c1(a) === 6 && loyOf(e) === 15, ctrs(a) + ' ' + loyOf(e) + ' ' + tell(4));
    });
    await sec('ds-blink', async () => {
      reset(); start(); put(C[DS], 0); b = pwk('Elspeth, Storm Slayer'); want = [{ uid: b.uid }]; await cast(C['Oath of Teferi'], 0, 'WWUUU'); await settle(); await turn();
      e = bf(0, 'Elspeth, Storm Slayer')[0];
      ok('Doubling Season + Oath of Teferi blink: she returns with twice 5 = 10', !!e && loyOf(e) === 10, e ? loyOf(e) + '' : 'not back');
    });

    await sec('bot-blink', async () => {
      // a bot casting Oath of Teferi used to choose no target ("no target was chosen, so it does nothing"): exile meant "an enemy permanent" to it
      reset(); start(); b = pwk('Elspeth, Storm Slayer'); cur(b).x.counters.loyalty = 2; P(0).bot = true; const i0 = G.log.length; await cast(C['Oath of Teferi'], 0, 'WWUUU'); await settle(); P(0).bot = false;
      const said = G.log.slice(i0).map(q => q.msg);
      ok('a bot casting Oath of Teferi blinks its own planeswalker that is below its starting loyalty (Elspeth at 2)', where(b) === 'exile' && !said.some(m => /no target was chosen/.test(m)), where(b) + ' ' + said.slice(-3).join(' | '));
      await turn(); e = bf(0, 'Elspeth, Storm Slayer')[0];
      ok('…and she is back with 5 loyalty at the next end step', !!e && loyOf(e) === 5, e ? loyOf(e) + '' : 'not back');
      reset(); start(); a = put(bear, 0, { token: true }); c = put(land, 0); P(0).bot = true; await cast(C['Oath of Teferi'], 0, 'WWUUU'); await settle(); P(0).bot = false;
      ok('with only a token and a land, a bot blinks the land (a token would be gone for good)', where(a) === 'battlefield' && where(c) === 'exile', where(a) + ' ' + where(c));
    });

    await sec('oaths-nissa-jace', async () => {
      // Oath of Nissa: look at the top three, may reveal a creature, land or planeswalker card from among them (to the hand), the rest on the bottom; mana of any colour for planeswalker spells
      reset(); start(); const lib = P(0).z.library; const top3 = [give(RC('Lightning Bolt'), 0, 'library'), give(bear, 0, 'library'), give(C['Elspeth, Sun\'s Champion'], 0, 'library')]; const n0 = lib.length, h0 = hand(0);
      await cast(C['Oath of Nissa'], 0, 'G'); await settle();
      const got = P(0).z.hand.filter(q => top3.includes(q));
      ok('Oath of Nissa: of the top three (Elspeth, Bear, Lightning Bolt) exactly one creature/planeswalker card is revealed and put into my hand (Bolt is not allowed)', got.length === 1 && got[0].card.name !== 'Lightning Bolt' && hand(0) === h0 + 0 + 1 - 0, got.map(q => q.card.name).join() + ' hand ' + hand(0) + ' ' + tell(4));
      ok('…the other two went to the bottom of the library, nothing is left on top', P(0).z.library.length === n0 - 1 && !P(0).z.library.slice(0, 5).some(q => top3.includes(q)) && P(0).z.library.slice(-2).every(q => top3.includes(q)), P(0).z.library.slice(-3).map(q => q.card.name).join());
      reset(); start(); put(C['Oath of Nissa'], 0); a = await cast(C['Elspeth, Sun\'s Champion'], 0, 'CCCCGG');
      ok('Oath of Nissa: a planeswalker spell ({4}{W}{W}) is paid with {G}{G} for the white (any colour)', where(a) === 'battlefield', where(a) + ' ' + tell(3));
      reset(); start(); a = await cast(C['Elspeth, Sun\'s Champion'], 0, 'CCCCGG');
      ok('…without Oath of Nissa it is not', where(a) === 'hand', where(a));
      reset(); start(); put(C['Oath of Nissa'], 0); a = await cast(mk('Test Knight', 'Creature — Knight', '{2}{W}', '', '2/2', 3), 0, 'CCG');
      ok('…and a creature spell is not helped by it', where(a) === 'hand', where(a));
      reset(); start(); put(C['Oath of Nissa'], 0); put(C[DS], 0); a = await cast(C['Elspeth, Sun\'s Champion'], 0, 'CCCCGG'); e = a;
      ok('Oath of Nissa + Doubling Season: the planeswalker bought with the wrong colour still enters with twice its loyalty (4 -> 8)', where(a) === 'battlefield' && loyOf(e) === 8, where(a) + ' ' + loyOf(e));
      // Oath of Jace: draw three cards, then discard two
      reset(); start(); const h1 = hand(0), g1 = P(0).z.graveyard.length; await cast(C['Oath of Jace'], 0, 'CCU'); await settle();
      ok('Oath of Jace: draw three, discard two: one more card in hand, two in the graveyard', hand(0) === h1 + 1 && P(0).z.graveyard.length === g1 + 2, 'hand ' + (hand(0) - h1) + ' gy ' + (P(0).z.graveyard.length - g1) + ' ' + tell(3));
    });

    await sec('plain-proliferators', async () => {
      // the proliferate / double cards of the list on their own (no replacement effect): the exact numbers
      reset(); start(); a = put(bear, 0); a.counters['+1/+1'] = 2; e = pwk('Elspeth, Storm Slayer'); b = put(elf, 0); want = [{ uid: a.uid }, { uid: e.uid }, { uid: b.uid }]; many = [0, 1]; await cast(C['Deepglow Skate'], 0, 'UUUUU'); await settle();
      ok('Deepglow Skate: "double the number of each kind of counter on any number of target permanents": Bear 2 -> 4, Elspeth 5 -> 10, an Elf with none stays at none', c1(a) === 4 && loyOf(e) === 10 && c1(b) === 0, ctrs(a) + ' ' + loyOf(e) + ' ' + ctrs(b) + ' ' + tell(4));
      reset(); start(); a = put(bear, 0); a.counters['+1/+1'] = 2; e = pwk('Elspeth, Storm Slayer'); put(C['Flux Channeler'], 0); await cast(C['Steady Progress'], 0, 'UUU'); await settle(); const l1 = loyOf(e), b1 = c1(a);
      ok('Flux Channeler: a noncreature spell (Steady Progress, which itself proliferates) makes TWO proliferates: Elspeth 5 -> 7, Bear 2 -> 4', l1 === 7 && b1 === 4, l1 + ' ' + b1 + ' ' + tell(5));
      reset(); start(); a = put(bear, 0); a.counters['+1/+1'] = 2; e = pwk('Elspeth, Storm Slayer'); put(C['Flux Channeler'], 0); await cast(RC('Grizzly Bears'), 0, 'GG'); await settle();
      ok('…a creature spell does not (Elspeth stays at 5, Bear at 2)', loyOf(e) === 5 && c1(a) === 2, loyOf(e) + ' ' + c1(a));
      reset(); start(); a = put(bear, 0); a.counters['+1/+1'] = 2; e = pwk('Elspeth, Storm Slayer'); put(C['Atraxa, Praetors\' Voice'], 0); await turn();
      ok('Atraxa: at my end step I proliferate once: Elspeth 5 -> 6, Bear 2 -> 3', loyOf(e) === 6 && c1(a) === 3, loyOf(e) + ' ' + c1(a) + ' ' + tell(4));
    });

    // ---------- Lae'zel, Vlaakith's Champion: "that many plus one" for creatures/planeswalkers I control and for myself ----------
    await sec('laezel', async () => {
      reset(); start(); l = put(C[LZ], 0); a = put(bear, 0); b = put(bear, 1); await cast(C['Oath of Ajani'], 0, 'GW'); await settle();
      ok('Lae\'zel + Oath of Ajani: my Bear gets 1+1 = 2 counters, and so does Lae\'zel herself', c1(a) === 2 && c1(l) === 2, ctrs(a) + ' ' + ctrs(l) + ' ' + tell(4));
      ok('…an opponent\'s Bear is not mine (Oath puts nothing on it)', c1(b) === 0, ctrs(b));
      reset(); start(3); l = put(C[LZ], 0); a = put(elf, 1); want = [{ p: 1 }]; await cast(C['Contagion Engine'], 0, 'CCCCCC'); await settle();
      ok('Lae\'zel does not help an OPPONENT\'s creature: Contagion Engine puts one -1/-1 counter on it (the 1/1 Elf dies; a second counter would change nothing, so check the log)', where(a) === 'graveyard' && !/instead of 1/.test(tell(4)), where(a) + ' ' + tell(3));
      reset(); start(); l = put(C[LZ], 0); e = pwk('Elspeth, Storm Slayer'); await use(e, /Create a 1\/1/i, ''); await settle();
      ok('Lae\'zel: Elspeth\'s +1 puts 1+1 = 2 loyalty counters on her (5 -> 7) — a loyalty cost is put on by me', loyOf(e) === 7, loyOf(e) + ' ' + tell(5));
      reset(); start(); l = put(C[LZ], 0); a = await cast(C['Elspeth, Sun\'s Champion'], 0, 'WWWWWW'); await settle(); e = bf(0, 'Elspeth, Sun\'s Champion')[0];
      ok('Lae\'zel: a planeswalker I cast enters with one loyalty counter more (4 -> 5)', !!e && loyOf(e) === 5, e ? loyOf(e) + '' : 'not there');
      reset(); start(); l = put(C[LZ], 0); a = put(bear, 0); a.counters['+1/+1'] = 2; e = pwk('Elspeth, Storm Slayer'); await cast(C['Steady Progress'], 0, 'UUU'); await settle();
      ok('Lae\'zel + proliferate: my Bear 2 -> 4 and Elspeth 5 -> 7 (one more of each kind, plus one)', c1(a) === 4 && loyOf(e) === 7, ctrs(a) + ' ' + loyOf(e) + ' ' + tell(4));
      reset(); start(3); l = put(C[LZ], 0); a = put(bear, 1); a.counters['+1/+1'] = 2; await cast(C['Steady Progress'], 0, 'UUU'); await settle();
      ok('…an opponent\'s Bear gets just one (2 -> 3)', c1(a) === 3, ctrs(a));
      reset(); start(); l = put(C[LZ], 0); await cast(energyC, 0, 'G'); await settle();
      ok('Lae\'zel: "you get {E}{E}" puts counters on myself: 2+1 = 3 energy', (P(0).energy || 0) === 3, String(P(0).energy));
      reset(); start(); l = put(C[LZ], 0); await cast(expC, 0, 'G'); await settle();
      ok('Lae\'zel: an experience counter becomes two', (P(0).exp || 0) === 2, String(P(0).exp));
      reset(); start(); await cast(energyC, 0, 'G'); await settle();
      ok('(without Lae\'zel: 2 energy)', (P(0).energy || 0) === 2, String(P(0).energy));
      reset(); start(3); l = put(C[LZ], 1); a = put(bear, 0); await cast(C['Oath of Ajani'], 0, 'GW'); await settle();
      ok('An opponent\'s Lae\'zel does nothing for my counters (1)', c1(a) === 1, ctrs(a));
      reset(); start(); l = put(C[LZ], 0); a = put(bear, 0); b = put(C['Tam, the Possibility'], 0); b.counters['+1/+1'] = 1; await cast(C['Oath of Ajani'], 0, 'GW'); await settle();
      ok('Lae\'zel: a creature that already has a counter still gets 1+1 (Tam 1 -> 3)', c1(b) === 3, ctrs(b));
    });

    // ---------- Pir, Imaginative Rascal: "that many plus one" on any permanent my team controls, whoever puts them there ----------
    await sec('pir', async () => {
      reset(); start(); l = put(C[PIR], 0); a = put(bear, 0); b = put(bear, 1); await cast(C['Oath of Ajani'], 0, 'GW'); await settle();
      ok('Pir + Oath of Ajani: my Bear gets 2 counters, Pir himself 2', c1(a) === 2 && c1(l) === 2, ctrs(a) + ' ' + ctrs(l) + ' ' + tell(4));
      reset(); start(); l = put(C[PIR], 0); e = pwk('Elspeth, Storm Slayer'); await use(e, /Create a 1\/1/i, ''); await settle();
      ok('Pir: a loyalty +1 puts two counters (5 -> 7)', loyOf(e) === 7, loyOf(e) + ' ' + tell(4));
      reset(); start(); l = put(C[PIR], 0); await cast(C['Elspeth, Sun\'s Champion'], 0, 'WWWWWW'); await settle(); e = bf(0, 'Elspeth, Sun\'s Champion')[0];
      ok('Pir: a planeswalker enters with 5 instead of 4', !!e && loyOf(e) === 5, e ? loyOf(e) + '' : 'not there');
      // an OPPONENT\'s effect puts counters on MY permanent: Pir gives it one more of the kind
      reset(); start(3); l = put(C[PIR], 0); a = put(beast, 0); want = [{ p: 0 }]; G.active = 1; await cast(C['Contagion Engine'], 1, 'CCCCCC'); await settle(); G.active = 0;
      ok('Pir: an OPPONENT\'s Contagion Engine puts a -1/-1 counter on my Beast: Pir makes it two (2/2)', (cur(a).x.counters['-1/-1'] || 0) === 2, ctrs(a) + ' ' + tell(3));
      reset(); start(3); l = put(C[PIR], 0); a = put(beast, 1); want = [{ p: 1 }]; await cast(C['Contagion Engine'], 0, 'CCCCCC'); await settle();
      ok('Pir does not touch an opponent\'s permanent: their Beast gets one -1/-1 counter', (cur(a).x.counters['-1/-1'] || 0) === 1, ctrs(a));
      reset(); start(); l = put(C[PIR], 0); a = put(bear, 0); a.counters['+1/+1'] = 2; e = pwk('Elspeth, Storm Slayer'); await cast(C['Steady Progress'], 0, 'UUU'); await settle();
      ok('Pir + proliferate: Bear 2 -> 4, Elspeth 5 -> 7', c1(a) === 4 && loyOf(e) === 7, ctrs(a) + ' ' + loyOf(e));
      reset(); start(); l = put(C[PIR], 0); await cast(energyC, 0, 'G'); await settle();
      ok('Pir is about permanents, not players: still 2 energy', (P(0).energy || 0) === 2, String(P(0).energy));
      ok('Pir\'s "Partner with Toothy, Imaginary Friend" is read: nothing to do by hand', unread(C[PIR]) === '', unread(C[PIR]));
      reset(); start(); P(0).z.library.unshift(inst(RC('Llanowar Elves'), 0)); const toothy = mk('Toothy, Imaginary Friend', 'Legendary Creature — Illusion', '{3}{U}', 'Partner with Pir, Imaginative Rascal', '1/1', 4); Cards.add([toothy]); P(0).z.library.splice(5, 0, inst(toothy, 0)); n0 = hand(0);
      await cast(C[PIR], 0, 'CCG'); await settle();
      ok('Pir enters: "partner with Toothy" fetches Toothy from the library into my hand', P(0).z.hand.some(q => q.card.name === 'Toothy, Imaginary Friend') && hand(0) === n0 + 1, names(0, 'hand') + ' ' + tell(4));
    });

    // ---------- all three at once ----------
    await sec('three', async () => {
      reset(); start(); put(C[DS], 0); put(C[LZ], 0); put(C[PIR], 0); a = put(bear, 0); b = put(bear, 1); await cast(C['Oath of Ajani'], 0, 'GW'); await settle();
      ok('Doubling Season + Lae\'zel + Pir + Oath of Ajani: the player picks the order, best first: (1 + 1 + 1) x 2 = 6 counters on my Bear', c1(a) === 6, ctrs(a) + ' ' + tell(3));
      reset(); start(); put(C[DS], 0); put(C[LZ], 0); put(C[PIR], 0); await cast(C['Elspeth, Sun\'s Champion'], 0, 'WWWWWW'); await settle(); e = bf(0, 'Elspeth, Sun\'s Champion')[0];
      ok('…a planeswalker enters with (4 + 1 + 1) x 2 = 12 loyalty', !!e && loyOf(e) === 12, e ? loyOf(e) + '' : 'no');
      await use(e, /Create three 1\/1/i, ''); await settle();
      ok('…and its +1 (a cost: Doubling Season does not see it) adds 1+1+1 = 3 (12 -> 15); three Soldiers become six', loyOf(e) === 15 && toks(0, /Soldier/) === 6, loyOf(e) + ' ' + toks(0, /Soldier/) + ' ' + tell(5));
      reset(); start(); put(C[DS], 0); put(C[LZ], 0); put(C[PIR], 0); a = put(bear, 0); a.counters['+1/+1'] = 1; await cast(C['Steady Progress'], 0, 'UUU'); await settle();
      ok('…proliferate: (1 + 1 + 1) x 2 = 6 more (1 -> 7)', c1(a) === 7, ctrs(a) + ' ' + tell(3));
      reset(); start(3); put(C[DS], 0); put(C[LZ], 0); put(C[PIR], 0); a = put(beast, 0); b = put(beast, 1); want = [{ p: 1 }]; await cast(C['Contagion Engine'], 0, 'CCCCCC'); await settle();
      ok('…an opponent\'s creature gets just one -1/-1 counter from my Contagion Engine (none of the three is about THEIR permanents)', (cur(b).x.counters['-1/-1'] || 0) === 1 && !(cur(a).x.counters['-1/-1'] > 0), ctrs(a) + ' ' + ctrs(b));
      reset(); start(3); put(C[DS], 0); put(C[LZ], 0); put(C[PIR], 0); a = put(beast, 0); want = [{ p: 0 }]; await cast(C['Contagion Engine'], 0, 'CCCCCC'); await settle();
      ok('…my own Beast hit by my own -1/-1 counter: Doubling Season, Lae\'zel and Pir; I pick the order best for me: the counters I do NOT want are doubled first, then +2 (1 x 2 + 2 = 4)', (cur(a).x.counters['-1/-1'] || 0) === 4 || where(a) === 'graveyard', ctrs(a) + ' ' + where(a) + ' ' + tell(3));
    });

    // ---------- Tekuthal ----------
    await sec('tekuthal', async () => {
      reset(); start(); put(C[TEK], 0); e = pwk('Elspeth, Storm Slayer'); await cast(C['Steady Progress'], 0, 'UUU'); await settle();
      ok('Tekuthal: "proliferate" happens twice: Elspeth 5 -> 7', loyOf(e) === 7, loyOf(e) + ' ' + tell(4));
      reset(); start(); put(C[TEK], 0); e = pwk('Elspeth, Storm Slayer'); await cast(C['Contagion Engine'], 0, 'CCCCCC'); await settle(); y = bf(0, 'Contagion Engine')[0]; l = await use(y, /Proliferate twice/i, 'CCCC'); await settle();
      ok('Tekuthal + Contagion Engine ("proliferate twice" is twice, twice): Elspeth 5 -> 9', loyOf(e) === 9, loyOf(e) + ' ' + tell(4));
      reset(); start(); put(C[TEK], 0); h = put(C['Tam, the Possibility'], 0); e = pwk('Elspeth, Storm Slayer'); pwk('Chandra, Torch of Defiance'); await use(h, /Proliferate X times/i, 'WUBRG'); await settle();
      ok('Tekuthal + Tam (two planeswalker types = proliferate twice, twice): Elspeth 5 -> 9', loyOf(e) === 9, loyOf(e) + ' ' + tell(4));
      reset(); start(); put(C[TEK], 0); put(C['Atraxa, Praetors\' Voice'], 0); e = pwk('Elspeth, Storm Slayer'); await turn();
      ok('Tekuthal + Atraxa at my end step: 5 -> 7', loyOf(e) === 7, loyOf(e) + ' ' + tell(6));
      reset(); start(3); G.active = 1; put(C[TEK], 0); e = pwk('Elspeth, Storm Slayer'); b = put(C['Karn\'s Bastion'], 1); l = await use(b, /Proliferate/i, 'CCCC'); await settle();
      ok('An opponent\'s Tekuthal does not double MY proliferate (their Karn\'s Bastion: Elspeth stays at 5 or goes to 6 at most)', loyOf(e) <= 6, loyOf(e) + ' ' + tell(3));
      reset(); start(); put(C[TEK], 0); put(C[TEK].constructor === Object ? { ...C[TEK], id: 'tst-tek2', name: 'Tekuthal, Inquiry Dominus' } : C[TEK], 0); e = pwk('Elspeth, Storm Slayer'); await cast(C['Steady Progress'], 0, 'UUU'); await settle();
      note('two Tekuthals (same name: legend rule keeps one): Elspeth ' + loyOf(e) + ' bf ' + bf(0, TEK).length);
    });
    await sec('tekuthal-ability', async () => {
      // {1}{U/P}{U/P}, Remove three counters from among other artifacts, creatures, and planeswalkers you control: Put an indestructible counter on Tekuthal.
      reset(); start(); t = put(C[TEK], 0); e = pwk('Elspeth, Storm Slayer'); a = put(bear, 0); a.counters['+1/+1'] = 2; l2 = life(0);
      l = await use(t, /Remove three counters/i, 'CUU'); await settle();
      ok('Tekuthal: paying {1}{U}{U} and removing three counters from among my other permanents puts an indestructible counter on him', (cur(t).x.counters.indestructible || 0) === 1 && l === 0 && life(0) === l2, JSON.stringify(cur(t).x.counters) + ' left ' + l + ' life ' + life(0) + ' ' + tell(5));
      ok('…three counters were removed in all (+1/+1 on the Bear and loyalty on Elspeth: 2 + 5 = 7 -> 4 left)', c1(a) + loyOf(e) === 4, ctrs(a) + ' ' + loyOf(e));
      ok('…and now he survives Wrath of God (indestructible counter = keyword indestructible)', (await cast(C['Wrath of God'], 0, 'WWCC'), await settle(), where(t) === 'battlefield' && where(a) === 'graveyard'), where(t) + ' ' + where(a));
      reset(); start(); t = put(C[TEK], 0); a = put(bear, 0); a.counters['+1/+1'] = 3; l2 = life(0);
      l = await use(t, /Remove three counters/i, 'C'); await settle();
      ok('Tekuthal: with one mana, each {U/P} is paid with 2 life (40 -> 36), the Bear loses all three counters', (cur(t).x.counters.indestructible || 0) === 1 && life(0) === l2 - 4 && c1(a) === 0, JSON.stringify(cur(t).x.counters) + ' life ' + life(0) + ' ' + ctrs(a) + ' ' + tell(5));
      reset(); start(); t = put(C[TEK], 0); a = put(bear, 0); a.counters['+1/+1'] = 2;
      l = await use(t, /Remove three counters/i, 'CUU'); await settle();
      ok('Tekuthal: only two counters among my other permanents: the ability cannot be used', (cur(t).x.counters.indestructible || 0) === 0 && c1(a) === 2, l + ' ' + ctrs(t) + ' ' + ctrs(a));
      reset(); start(); t = put(C[TEK], 0); t.counters['+1/+1'] = 3;
      l = await use(t, /Remove three counters/i, 'CUU'); await settle();
      ok('…Tekuthal\'s own counters do not count ("other" permanents)', (cur(t).x.counters.indestructible || 0) === 0 && c1(t) === 3, l + ' ' + ctrs(t));
      reset(); start(); t = put(C[TEK], 0); a = put(bear, 0); a.counters['+1/+1'] = 2; b = put(C['Sol Ring'], 0); b.counters.charge = 1; optPick = 0; l = await use(t, /Remove three counters/i, 'CUU'); await settle();
      ok('Tekuthal: counters on an artifact count too (Bear +1/+1 x2, Sol Ring charge x1)', (cur(t).x.counters.indestructible || 0) === 1 && c1(a) + (cur(b).x.counters.charge || 0) === 0, ctrs(t) + ' ' + ctrs(a) + ' ' + ctrs(b) + ' ' + tell(4));
    });

    // ---------- the Ways and Oaths with the counter effects ----------
    await sec('ways', async () => {
      reset(); start(); put(C[PIR], 0); await cast(C['Way of the Necromancer'], 0, 'CB'); await settle();
      ok('Pir + Way of the Necromancer: "empower Jace 2" puts 2+1 = 3 loyalty counters on the new Jace token', !!jace(0) && loyOf(jace(0)) === 3, (jace(0) ? loyOf(jace(0)) : 'no Jace') + ' ' + tell(4));
      reset(); start(); put(C[LZ], 0); await cast(C['Way of the Mentor'], 0, 'CCW'); await settle();
      ok('Lae\'zel + Way of the Mentor: empower Jace 5 = 6 loyalty counters', !!jace(0) && loyOf(jace(0)) === 6, (jace(0) ? loyOf(jace(0)) : 'no Jace') + ' ' + tell(4));
      reset(); start(); put(C[DS], 0); put(C[LZ], 0); put(C[PIR], 0); await cast(C['Way of the Cryomancer'], 0, 'CCU'); await settle();
      ok('Doubling Season + Lae\'zel + Pir + Way of the Cryomancer (empower 5): ONE Jace with (5 + 2) x 2 = 14 loyalty', P(0).z.battlefield.filter(q => q.token && q.card.name === 'Jace').length === 1 && loyOf(jace(0)) === 14, P(0).z.battlefield.filter(q => q.token && q.card.name === 'Jace').map(loyOf).join() + ' ' + tell(3));
      reset(); start(); put(C[PIR], 0); put(C['Way of the Mentor'], 0); b = pwk('Elspeth, Storm Slayer'); n0 = life(0);
      P(0).life = 20; await cast(mk('Test Heal', 'Instant', '{W}', 'You gain 3 life.', '', 1), 0, 'W'); await settle();
      ok('Pir + Way of the Mentor: gaining life puts a loyalty counter on each planeswalker I control: 1+1 = 2 (Elspeth 5 -> 7)', loyOf(b) === 7, loyOf(b) + ' ' + tell(4));
      reset(); start(); put(C[PIR], 0); b = pwk('Elspeth, Storm Slayer'); want = [{ uid: b.uid }]; await cast(C['Oath of Teferi'], 0, 'WWUUU'); await settle(); await turn();
      e = bf(0, 'Elspeth, Storm Slayer')[0];
      ok('Pir + Oath of Teferi blink: she comes back with 5 + 1 = 6', !!e && loyOf(e) === 6, e ? loyOf(e) + '' : 'not back');
      reset(); start(); put(C['Oath of Jace'], 0); pwk('Ajani Steadfast'); pwk('Gideon, Ally of Zendikar'); pwk('The Wanderer'); await cast(C['Way of the Mentor'], 0, 'CCW'); await settle(); const sc0 = G.log.length; await turn(); await turn(); await wait(80); await settle();
      const sc = G.log.slice(sc0).map(q => q.msg).filter(m => /scr(y|ies)/i.test(m));
      ok('Oath of Jace: at my upkeep I scry X, X = planeswalkers I control: Ajani, Gideon, The Wanderer and the Jace token = 4', sc.some(m => /scries 4/i.test(m)), sc.join(' | ') + ' ' + tell(5));
      reset(); start(); put(C['Oath of Ajani'], 0); put(C['Tam, the Possibility'], 0);
      let costs = 0, castable = 0, tooCheap = 0; const bad = [];
      const pools = (cardNm, less) => { const pc = parseCost(C[cardNm].mana); let g = Math.max(0, pc.generic - less), s = 'C'.repeat(g); for (const cols of pc.colored) s += cols[0]; return s; };
      for (const n of DECK_WALK) {
        for (const [setup, less] of [['tam', 1], ['ajani', 1], ['both', 2]]) {
          reset(); start(); if (setup !== 'ajani') put(C['Tam, the Possibility'], 0); if (setup !== 'tam') put(C['Oath of Ajani'], 0);
          const pc = parseCost(C[n].mana), g0 = pc.generic, lessN = Math.min(less, g0);
          const need = (lessN) => { let s = 'C'.repeat(Math.max(0, g0 - lessN)); for (const cols of pc.colored) s += cols[0]; return s; };
          a = give(C[n], 0); await play(a, need(lessN)); costs++;
          if (where(a) !== 'battlefield') bad.push(n + ' [' + setup + '] with ' + need(lessN) + ' stays ' + where(a));
          reset(); start(); if (setup !== 'ajani') put(C['Tam, the Possibility'], 0); if (setup !== 'tam') put(C['Oath of Ajani'], 0);
          a = give(C[n], 0); const tooLittle = need(lessN); if (tooLittle.length) { await play(a, tooLittle.slice(1)); if (where(a) === 'battlefield') bad.push(n + ' [' + setup + '] castable for one mana too few'); }
        }
      }
      ok('Tam and Oath of Ajani: every planeswalker of the list costs exactly {1} / {1} / {2} less (and not one mana less than that)', bad.length === 0 && costs >= 60, costs + ' tried; ' + bad.slice(0, 6).join(' | '));
    });

  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
