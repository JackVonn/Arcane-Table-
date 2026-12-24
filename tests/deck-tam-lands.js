// The lands and mana of the new Tam, the Possibility list (real cards, handed in by with-cards.sh): the four fetch lands (any land with the TYPE,
// not Interplanar Beacon, 1 life, shock lands ask for 2 life, triomes arrive tapped), the ten shock lands, the ten original duals, the five triomes
// (tapped, cycling {3}), Command Tower / Arcane Signet (WUBRG for Tam), Sol Ring, Mana Confluence, Exotic Orchard, Karn's Bastion, Fabled Passage etc.
//   bash with-cards.sh deck-tam-lands.js 900000      (expects 37 checks, all PASS; on the page without agent 4's patch only the shock-land check fails: a leftover "Trigger check" line)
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
    // ============ lands and mana of the new Tam list (real deck through the game's own import) ============
    const sec = async (label, fn) => { try { await fn(); } catch (er) { out.push('FAIL ' + label + ' :: THREW ' + String(er && er.stack || er).slice(0, 400)); } };
    const reset = () => { yes = true; optPick = 0; many = []; want = []; text = '0'; asked = []; toasts = []; };
    const note = (s) => out.push('NOTE ' + s);
    const bf = (p, n) => P(p).z.battlefield.filter(q => q.card.name === n);
    const LIST = NAMES.slice(0, 100);
    const DECKNAMES = LIST.slice(1);
    const LIST2 = 'Commander\n1 ' + LIST[0] + '\n\nDeck\n' + DECKNAMES.map(n => '1 ' + n).join('\n');
    cacheCards(real.map(c => ({ ...c, img: '', sm: '', back: '' })));
    decks = [];
    const dk = newDeck('Tam lands', 'commander'); const imp = await importInto(dk, true, LIST2);
    ok('(setup) the new list imports: 100 cards, none missing', imp && imp.added === 100 && !imp.missing.length, imp ? imp.added + ' ' + imp.missing.join() : 'no result');
    const startReal = (basics = false) => {
      reset(); ACT = null;
      G = buildGame([{ name: 'Ann', bot: false, entries: deckEntries(dk) }, { name: 'Bob', bot: false, entries: [{ card: land, n: 60, cmdr: false }] }], 40, false);
      G.mull = {}; mullBusy = false; gateFor = 0; G.revealed = true; G.rules = true; G.active = 0; G.phase = 'main1'; G.draws = null;
      G.players.forEach(pl => { pl.z.library.push(...pl.z.hand.splice(0)); });
      if (basics) for (let r = 0; r < 2; r++) for (const n of ['Plains', 'Island', 'Swamp', 'Mountain', 'Forest']) P(0).z.library.push(inst(RC(n), 0));
      $('#autoUD').checked = true; render();
    };
    const pull = (n, p = 0) => { const i = P(p).z.library.findIndex(q => q.card.name === n); if (i < 0) throw new Error('not in library: ' + n); return P(p).z.library.splice(i, 1)[0]; };
    const land0 = (n, o = {}) => { const x = pull(n); x.sick = false; Object.assign(x, o); P(0).z.battlefield.push(x); checkState(); render(); return x; };
    const optsOf = x => manaNow(findInst(x.uid).x).flatMap(q => q.opts).filter((v, i, arr) => arr.indexOf(v) === i).sort().join('');
    const TYPES5 = ['Plains', 'Island', 'Swamp', 'Mountain', 'Forest'];
    const COL = { Plains: 'W', Island: 'U', Swamp: 'B', Mountain: 'R', Forest: 'G' };
    const typesOf = n => TYPES5.filter(t => new RegExp('\\b' + t + '\\b').test((C[n] || RC(n)).type.split(' // ')[0].split('—')[1] || ''));
    const LANDS = LIST.filter(n => /\bLand\b/.test(C[n].type));
    ok('(setup) the list has 34 lands (10 duals, 10 shock lands, 5 triomes, 4 fetch lands, Beacon, Bastion, Command Tower, Exotic Orchard, Mana Confluence)', LANDS.length === 34, String(LANDS.length));

    // ---------- the fetch lands: any card with the land TYPE, not only basics ----------
    const FETCH = { 'Misty Rainforest': ['Forest', 'Island'], 'Windswept Heath': ['Forest', 'Plains'], 'Flooded Strand': ['Plains', 'Island'], 'Bloodstained Mire': ['Swamp', 'Mountain'] };
    for (const [fn, types] of Object.entries(FETCH)) await sec('fetch-' + fn, async () => {
      startReal(true); a = land0(fn); const lf = life(0); yes = false;
      const expected = P(0).z.library.filter(q => /\bLand\b/.test(q.card.type) && types.some(t => typesOf(q.card.name).includes(t))).map(q => q.card.name);
      const expSet = [...new Set(expected)].sort();
      optPick = (t, o) => { asked.push('OPTS ' + o.map(q => q.replace(/<[^>]+>/g, '')).join('|')); return 0; };
      l = await use(a, /Search your library for a/i, ''); await settle();
      const offered = (asked.find(q => /^OPTS/.test(q)) || '').replace(/^OPTS /, '').split('|').filter(Boolean).sort();
      ok(fn + ': pays 1 life, is sacrificed, and may fetch any ' + types.join(' or ') + ' card (' + expSet.length + ' different ones in this library, duals, shock lands, triomes and basics)', where(a) === 'graveyard' && life(0) === lf - 1 && offered.join() === expSet.join(), where(a) + ' life ' + (life(0) - lf) + ' offered ' + offered.join(',') + ' expected ' + expSet.join(','));
      ok('…and not Interplanar Beacon, Command Tower or a land of the other types', !offered.some(q => /Interplanar Beacon|Command Tower|Karn/.test(q)) && offered.every(q => types.some(t => typesOf(q).includes(t))), offered.join());
      const got = P(0).z.battlefield.filter(q => q.uid !== a.uid && q.card.name !== 'Wastes');
      ok(fn + ': the card chosen arrives on the battlefield and the library was shuffled', got.length === 1 && got[0].card.name === offered[0] || got.length === 1 && expSet.includes(got[0].card.name), got.map(q => q.card.name).join() + ' ' + tell(3));
    });
    // a dual land or a Triome qualifies for the search by its types; choose each kind in turn
    await sec('fetch-targets', async () => {
      for (const [fn, want1, tapped, lifeCost] of [['Misty Rainforest', 'Tropical Island', false, 1], ['Windswept Heath', 'Temple Garden', true, 1], ['Flooded Strand', 'Raugrin Triome', true, 1], ['Bloodstained Mire', 'Badlands', false, 1], ['Misty Rainforest', 'Forest', false, 1], ['Flooded Strand', 'Hallowed Fountain', false, 3]]) {
        startReal(true); a = land0(fn); const lf = life(0); yes = /Fountain|Garden|Triome/.test(want1) && lifeCost === 3 ? true : false;
        optPick = (t, o) => Math.max(0, o.findIndex(q => q.replace(/<[^>]+>/g, '') === want1));
        l = await use(a, /Search your library for a/i, ''); await settle();
        const g = P(0).z.battlefield.find(q => q.card.name === want1);
        const expTapped = tapped || /^(Temple Garden)$/.test(want1) && !yes;
        ok(fn + ' fetches ' + want1 + (lifeCost === 3 ? ' and I pay 2 life for the shock land: untapped, 3 life in all' : ''), !!g && (/Triome|Garden/.test(want1) ? g.tapped === true : g.tapped === !!tapped) && life(0) === lf - (lifeCost === 3 ? 3 : 1), g ? 'tapped ' + g.tapped + ' life ' + (life(0) - lf) + ' ' + tell(4) : 'not found ' + tell(4));
      }
      // a shock land fetched and the 2 life declined: it enters tapped
      startReal(true); a = land0('Windswept Heath'); const lf2 = life(0); yes = false; optPick = (t, o) => Math.max(0, o.findIndex(q => q.replace(/<[^>]+>/g, '') === 'Temple Garden'));
      await use(a, /Search your library for a/i, ''); await settle(); const tg = P(0).z.battlefield.find(q => q.card.name === 'Temple Garden');
      ok('Windswept Heath fetches Temple Garden, I decline the 2 life: it enters tapped, 1 life paid', !!tg && tg.tapped && life(0) === lf2 - 1, tg ? 'tapped ' + tg.tapped + ' life ' + (life(0) - lf2) : 'none');
      // no card of the type left: the search finds nothing, the land is still sacrificed and the life paid
      startReal(false); a = land0('Misty Rainforest'); P(0).z.library = P(0).z.library.filter(q => !/\bLand\b/.test(q.card.type)); const lf3 = life(0);
      await use(a, /Search your library for a/i, ''); await settle();
      ok('Misty Rainforest with no Forest or Island card in the library: nothing found, still sacrificed, 1 life paid, no error', where(a) === 'graveyard' && life(0) === lf3 - 1 && !P(0).z.battlefield.some(q => q.card.name !== 'Wastes' && q.uid !== a.uid), where(a) + ' ' + life(0) + ' ' + tell(3));
    });

    // ---------- shock lands ----------
    const SHOCK = ['Hallowed Fountain', 'Watery Grave', 'Blood Crypt', 'Stomping Ground', 'Temple Garden', 'Godless Shrine', 'Steam Vents', 'Overgrown Tomb', 'Sacred Foundry', 'Breeding Pool'];
    await sec('shocks', async () => {
      let bad = 0; const badn = [];
      for (const n of SHOCK) {
        startReal(); a = pull(n); P(0).z.hand.push(a); yes = true; const lf = life(0), li0 = G.log.length; await play(a, ''); await settle();
        const o1 = where(a) === 'battlefield' && !cur(a).x.tapped && life(0) === lf - 2 && !G.log.slice(li0).some(q => /Trigger check|by hand|Not done by the game/i.test(q.msg));
        startReal(); a = pull(n); P(0).z.hand.push(a); yes = false; const lf2 = life(0); await play(a, ''); await settle();
        const o2 = where(a) === 'battlefield' && cur(a).x.tapped && life(0) === lf2;
        const o3 = optsOf(a) === typesOf(n).map(t => COL[t]).sort().join('');
        if (!(o1 && o2 && o3)) { bad++; badn.push(n + ' ' + o1 + o2 + o3); }
      }
      ok('all ten shock lands: pay 2 life = untapped (and no "Trigger check" line is left over), decline = tapped with no life lost, and each taps for its two colours', bad === 0, badn.join(' | '));
    });

    // ---------- the ABU duals: no drawback ----------
    await sec('duals', async () => {
      const ABU = ['Tundra', 'Underground Sea', 'Badlands', 'Taiga', 'Savannah', 'Scrubland', 'Volcanic Island', 'Bayou', 'Plateau', 'Tropical Island']; let bad = [];
      for (const n of ABU) { startReal(); a = pull(n); P(0).z.hand.push(a); const lf = life(0); await play(a, ''); await settle(); const sw = optsOf(a) === typesOf(n).map(t => COL[t]).sort().join('');
        if (!(where(a) === 'battlefield' && !cur(a).x.tapped && life(0) === lf && sw && typesOf(n).length === 2)) bad.push(n + ' ' + where(a) + ' tapped ' + cur(a).x.tapped + ' ' + optsOf(a)); }
      ok('all ten original duals: enter untapped, no life, tap for exactly their two colours', bad.length === 0, bad.join(' | '));
      startReal(); a = land0('Underground Sea'); P(0).pool = null; const lf4 = life(0); await tapForMana(cur(a).x, 0); await settle();
      ok('tapping a dual for mana costs nothing and gives one mana', Object.values(poolOf(P(0))).reduce((s2, v) => s2 + v, 0) === 1 && life(0) === lf4 && cur(a).x.tapped, JSON.stringify(poolOf(P(0))));
    });

    // ---------- the triomes ----------
    await sec('triomes', async () => {
      const TRI = ['Indatha Triome', 'Ketria Triome', 'Raugrin Triome', 'Savai Triome', 'Zagoth Triome']; let bad = [];
      for (const n of TRI) {
        startReal(); a = pull(n); P(0).z.hand.push(a); await play(a, ''); await settle(); const tapped = where(a) === 'battlefield' && cur(a).x.tapped;
        const cols = optsOf(a) === typesOf(n).map(t => COL[t]).sort().join('');
        startReal(); a = pull(n); P(0).z.hand.push(a); render(); const n1 = hand(0), cy = abilitiesOf(a.card).find(q => /Cycling/i.test(q.label || q.effect || '')); let cycled = false;
        if (cy) { P(0).pool = null; mana(0, 'CCC'); await activate(findInst(a.uid), cy); await settle(); await wait(40); cycled = where(a) === 'graveyard' && hand(0) === n1 && left(0) === 0; P(0).pool = null; }
        if (!(tapped && cols && typesOf(n).length === 3 && cycled)) bad.push(n + ' tapped ' + tapped + ' colours ' + cols + ' cycled ' + cycled);
      }
      ok('all five triomes: enter tapped, tap for their three colours, cycling {3} discards and draws a card', bad.length === 0, bad.join(' | '));
      startReal(); a = pull('Zagoth Triome'); P(0).z.hand.push(a); P(0).pool = null; mana(0, 'CC'); const cy2 = abilitiesOf(a.card).find(q => /Cycling/i.test(q.label || q.effect || '')); const r2 = await activate(findInst(a.uid), cy2); await settle();
      ok('cycling with only {C}{C} is refused: the Triome stays in the hand', where(a) === 'hand', where(a) + ' ' + r2);
    });

    // ---------- the mana lands and rocks, for a Tam game ----------
    await sec('mana', async () => {
      startReal(); a = land0('Command Tower'); ok('Command Tower: all five colours (Tam is WUBRG)', optsOf(a) === 'BGRUW', optsOf(a));
      startReal(); a = land0('Arcane Signet'); ok('Arcane Signet: all five colours', optsOf(a) === 'BGRUW', optsOf(a));
      startReal(); a = land0('Command Tower'); const tamX = P(0).z.command.find(q => q.card.name === 'Tam, the Possibility'); moveInst(tamX.uid, 0, 'graveyard'); render();
      ok('Command Tower still makes all five colours when Tam is in the graveyard (identity belongs to the commander card, not its zone)', optsOf(a) === 'BGRUW', optsOf(a) + ' ' + where(tamX));
      startReal(); a = land0('Sol Ring'); P(0).pool = null; await tapForMana(cur(a).x, 0); await settle();
      ok('Sol Ring: {T}: Add {C}{C} (two mana)', Object.values(poolOf(P(0))).reduce((s2, v) => s2 + v, 0) === 2 && poolOf(P(0)).C === 2, JSON.stringify(poolOf(P(0))));
      startReal(); a = land0('Mana Confluence'); const lf = life(0); P(0).pool = null; await tapForMana(cur(a).x, 0); await settle();
      ok('Mana Confluence: one mana of any colour for 1 life', life(0) === lf - 1 && Object.values(poolOf(P(0))).reduce((s2, v) => s2 + v, 0) === 1, life(0) - lf + ' ' + JSON.stringify(poolOf(P(0))));
      startReal(); put(C['Plains'], 1); put(C['Island'], 1); a = land0('Exotic Orchard'); ok('Exotic Orchard: only colours a land an opponent controls could produce (W, U)', optsOf(a) === 'UW', optsOf(a));
      startReal(); a = land0('Exotic Orchard'); ok('Exotic Orchard with no coloured opposing land: no colour', !/[WUBRG]/.test(optsOf(a)), optsOf(a));
      startReal(); a = land0('Karn\'s Bastion'); ok('Karn\'s Bastion: {C}', optsOf(a) === 'C', optsOf(a));
      startReal(); a = land0('Karn\'s Bastion'); e = pwk('Elspeth, Storm Slayer'); l = await use(a, /Proliferate/i, 'CCCC'); await settle();
      ok('Karn\'s Bastion: {4},{T}: proliferate (Elspeth 5 -> 6) and the mana is used up', loyOf(e) === 6 && l === 0 && cur(a).x.tapped, loyOf(e) + ' left ' + l + ' ' + tell(3));
      startReal(); a = land0('Karn\'s Bastion'); e = pwk('Elspeth, Storm Slayer'); l = await use(a, /Proliferate/i, 'CCC'); await settle();
      ok('…with only three mana it is refused', loyOf(e) === 5, loyOf(e) + ' ' + l);
    });

  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
