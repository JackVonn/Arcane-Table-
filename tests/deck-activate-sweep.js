// Both decks (Soverpain, Tam the Possibility): every activated ability, every mana ability and every triggered ability of every card, played on a real table (window.__real, handed in by
// with-cards.sh). Each card is taken alone onto a board with a few other creatures, its abilities are used once in the zone they work in, and each permanent with a trigger goes
// through a whole turn (a creature spell, a bolt that kills a creature, an attack, the end of my turn, their turn with an attack on me). A PASS means: not refused, no thrown error,
// no "by hand" / "Not done by the game" line. The NOTE lines at the end list abilities that changed nothing visible, to be looked at one by one.
//   bash with-cards.sh deck-activate-sweep.js 6000000            (everyone at this computer)
//   bash with-cards.sh deck-activate-sweep.js 6000000 online     (the opponent is a person at another computer: whatever they must choose is asked of them, never left to "by hand")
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
    const NAMES = ["Sovereign Okinec Ahau", "Kaheera, the Orphanguard", "Path to Exile", "Adorned Pouncer", "Cubwarden", "Blossoming Sands", "Back to Nature", "Condemn", "Feline Sovereign", "King Harald's Revenge", "Curse of Bounty", "Loam Lion", "Enlarge", "Wild Nacatl", "Pridemalkin", "Qasali Pridemage", "Duelist's Heritage", "Behemoth Sledge", "Metallic Mimic", "Sacred Cat", "King of the Pride", "Banner of Kinship", "Mirri, Weatherlight Duelist", "Steppe Lynx", "You Cannot Pass!", "Glittering Lynx", "Kodama's Reach", "Authority of the Consuls", "Raksha Golden Cub", "Prideful Parent", "Cultivate", "Jazal Goldmane", "Shelter", "Gods Willing", "Leonin Warleader", "Taj-Nar Swordsmith", "Kemba, Kha Enduring", "Hydra's Growth", "Trained Caracal", "Gold Pan", "Coordinated Clobbering", "Ajani, Valiant Protector", "White Sun's Zenith", "Commander's Sphere", "Brace for Impact", "Baseball Bat", "Ajani, Caller of the Pride", "Kemba, Kha Regent", "Garruk's Uprising", "Phantom Nishoba", "Seized from Slumber", "Skyknight Squire", "Kutzil, Malamet Exemplar", "Bronzehide Lion", "Hungry Lynx", "Pride Sovereign", "Arahbo, the First Fang", "Setessan Training", "Requisition Raid", "Arahbo, Roar of the World", "Alpha Status", "Cobbled Wings", "Key to the City", "Short Sword", "Gaelicat", "Fractal Harness", "Oran-Rief, the Vastwood", "Regal Caracal", "Solidarity of Heroes", "Oreskos Explorer", "Traverse the Outlands", "Primal Might", "Selesnya Sanctuary", "Forest", "Plains", "Jace Beleren", "Elspeth, Knight-Errant", "Vivien Reid", "Tezzeret the Seeker", "Kiora, Behemoth Beckoner", "Nissa, Voice of Zendikar", "Liliana Vess", "Sorin, Imperious Bloodlord", "Evolution Sage", "Thrummingbird", "Contagion Engine", "Tezzeret's Gambit", "Steady Progress", "Inexorable Tide", "Fellwar Stone", "Mind Stone", "Chromatic Lantern", "Farseek", "Birds of Paradise", "Beast Within", "Anguished Unmaking", "Vindicate", "Generous Gift", "Blasphemous Act", "Wrath of God", "Counterspell", "Cyclonic Rift", "Rhystic Study", "Fact or Fiction", "Brainstorm", "Smothering Tithe", "Ghostly Prison", "Heroic Intervention", "City of Brass", "Reflecting Pool", "Prismatic Vista", "Fabled Passage", "Evolving Wilds", "Terramorphic Expanse", "Cascading Cataracts", "Lightning Bolt", "Grizzly Bears", "Llanowar Elves", "Island", "Swamp", "Mountain", "Tam, the Possibility", "Way of the Necromancer", "Way of the Pyromancer", "Way of the Mentor", "Way of the Cryomancer", "Way of the Mind Sculptor", "Way of the Paradox", "Way of the Warlord", "Oath of Jace", "Oath of Ajani", "Oath of Teferi", "Oath of Nissa", "Elspeth, Storm Slayer", "The Aetherspark", "Elspeth, Sun's Champion", "The Wandering Emperor", "Gideon, Ally of Zendikar", "Ajani Steadfast", "Ajani, the Greathearted", "The Wanderer", "Teferi, Hero of Dominaria", "Teferi, Who Slows the Sunset", "Sorin, Vengeful Bloodlord", "Narset of the Ancient Way", "Oko, Thief of Crowns", "Kasmina, Enigma Sage", "Vraska, Golgari Queen", "Professor Dellian Fel", "Liliana, Dreadhorde General", "Garruk Wildspeaker", "Vivien, Monsters' Advocate", "Chandra, Torch of Defiance", "Chandra, Acolyte of Flame", "Sarkhan the Masterless", "Ral, Crackling Wit", "Sarkhan Unbroken", "Saheeli, Sublime Artificer", "Jace, the Mind Sculptor", "Sol Ring", "Arcane Signet", "Mox Amber", "Gideon's Memorial", "Esika, God of the Tree // The Prismatic Bridge", "Ichormoon Gauntlet", "Doubling Season", "Brokers Ascendancy", "Sanctum Lurker", "Carth the Lion", "The Chain Veil", "Lae'zel, Vlaakith's Champion", "Pir, Imaginative Rascal", "Deepglow Skate", "Spark Double", "Atraxa, Praetors' Voice", "Tekuthal, Inquiry Dominus", "Flux Channeler", "Sphere of Safety", "Shalai, Voice of Plenty", "Tomik, Orzhov Lawmage", "Mutational Advantage", "Settle the Wreckage", "Swords to Plowshares", "Call the Gatewatch", "Ignite the Beacon", "Liliana the Faultless", "Tundra", "Underground Sea", "Badlands", "Taiga", "Savannah", "Scrubland", "Volcanic Island", "Bayou", "Plateau", "Tropical Island", "Hallowed Fountain", "Watery Grave", "Blood Crypt", "Stomping Ground", "Temple Garden", "Godless Shrine", "Steam Vents", "Overgrown Tomb", "Sacred Foundry", "Breeding Pool", "Indatha Triome", "Ketria Triome", "Raugrin Triome", "Savai Triome", "Zagoth Triome", "Interplanar Beacon", "Karn's Bastion", "Command Tower", "Exotic Orchard", "Mana Confluence", "Misty Rainforest", "Windswept Heath", "Flooded Strand", "Bloodstained Mire"];
    const C = {}; for (const n of NAMES) C[n] = RC(n);
let CMDC = null;
    const beast = mk('Test Beast', 'Creature — Beast', '{3}{G}', '', '4/4', 4);
    const walker = mk('Test Walker', 'Legendary Planeswalker — Test', '{2}{U}', '', '', 3, { loy: '3' });
    Cards.add([land, bear, elf, beast, walker, ...Object.values(C)]);
    showTab('play'); await wait(200);
    const P = i => G.players[i];
    const start = (n = 2) => {
      ACT = null;
      const seat = (name) => ({ name, bot: false, entries: [...(CMDC ? [{ card: CMDC, n: 1, cmdr: true }] : []), { card: land, n: 60, cmdr: false }] });
      G = buildGame(['Ann', 'Bob', 'Cid'].slice(0, n).map(seat), 40, false);
      G.mull = {}; mullBusy = false; gateFor = 0; G.revealed = true; G.rules = true; G.active = 0; G.phase = 'main1'; G.draws = null;
      G.players.forEach(pl => { pl.z.hand.length = 0; });
      $('#autoUD').checked = true;
      if (/online/.test(location.search)) { G.online = true; G.players.forEach((q, i) => { q.cid = 'c' + i; }); NET = { room: 'TEST', cid: 'c0', me: 0, v: 1, data: { lobby: { host: 'c0', seats: [] }, gv: 0 }, busy: false, dirty: false, fails: 0 }; }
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
    // ============ the Soverpain list as a whole: import, legality, every card read, cast sweep, land sweep, walker sweep, bots ============
    const sec = async (label, fn) => { try { await fn(); } catch (er) { out.push('FAIL ' + label + ' :: THREW ' + String(er && er.stack || er).slice(0, 400)); } };
    const reset = () => { yes = true; optPick = 0; many = []; want = []; text = '0'; asked = []; toasts = []; };
    const note = (s) => out.push('NOTE ' + s);
    const relic = mk('Test Relic', 'Artifact', '{2}', '{T}: Add {C}.', '', 2);
    const ench = mk('Test Oath', 'Enchantment', '{2}', '', '', 2);
    const oppWalker = mk('Test Foe Walker', 'Legendary Planeswalker — Foe', '{3}', '+1: You gain 1 life.', '', 3, { loy: '4' });
    const vamp = mk('Test Vampire', 'Creature — Vampire', '{1}{B}', '', '2/2', 2), drag = mk('Test Dragon', 'Creature — Dragon', '{4}{R}{R}', 'Flying', '4/4', 6);
    Cards.add([relic, ench, oppWalker, vamp, drag]);
    const BAD = /by hand|Not done by the game|Watch this one yourself|apply it yourselves|do this part|Only partly done|see to the rest yourselves|set it yourselves|Check — /i;
    const SKIP = new Set(['Tam, the Possibility', 'Counterspell']);
    const isLand = n => /\bLand\b/.test(C[n].type);
    const board = () => {
      start(2); put(bear, 0); put(elf, 0); put(vamp, 0); put(beast, 1); put(bear, 1); put(relic, 1); put(ench, 1); put(oppWalker, 1); put(relic, 0, { tapped: true });
      put(land, 0, { tapped: true }); put(land, 0, { tapped: true }); put(land, 0, { tapped: true }); cur(P(0).z.battlefield.find(q => q.card.name === 'Grizzly Bears')).x.tapped = true;
      give(vamp, 0, 'hand'); give(bear, 1, 'hand'); give(bear, 0, 'graveyard'); give(beast, 1, 'graveyard'); give(C['Lightning Bolt'], 0, 'graveyard'); give(relic, 0, 'library'); give(drag, 0, 'library');
    };

    const SOVL = ["Sovereign Okinec Ahau", "Kaheera, the Orphanguard", "Path to Exile", "Adorned Pouncer", "Cubwarden", "Blossoming Sands", "Back to Nature", "Condemn", "Feline Sovereign", "King Harald's Revenge", "Curse of Bounty", "Loam Lion", "Enlarge", "Wild Nacatl", "Pridemalkin", "Qasali Pridemage", "Duelist's Heritage", "Behemoth Sledge", "Metallic Mimic", "Sacred Cat", "King of the Pride", "Banner of Kinship", "Mirri, Weatherlight Duelist", "Steppe Lynx", "You Cannot Pass!", "Glittering Lynx", "Kodama's Reach", "Authority of the Consuls", "Raksha Golden Cub", "Prideful Parent", "Cultivate", "Jazal Goldmane", "Shelter", "Gods Willing", "Leonin Warleader", "Taj-Nar Swordsmith", "Kemba, Kha Enduring", "Hydra's Growth", "Trained Caracal", "Gold Pan", "Coordinated Clobbering", "Ajani, Valiant Protector", "White Sun's Zenith", "Commander's Sphere", "Brace for Impact", "Baseball Bat", "Ajani, Caller of the Pride", "Kemba, Kha Regent", "Garruk's Uprising", "Phantom Nishoba", "Seized from Slumber", "Skyknight Squire", "Kutzil, Malamet Exemplar", "Bronzehide Lion", "Hungry Lynx", "Pride Sovereign", "Arahbo, the First Fang", "Setessan Training", "Requisition Raid", "Arahbo, Roar of the World", "Alpha Status", "Cobbled Wings", "Key to the City", "Short Sword", "Gaelicat", "Fractal Harness", "Oran-Rief, the Vastwood", "Regal Caracal", "Solidarity of Heroes", "Oreskos Explorer", "Traverse the Outlands", "Primal Might", "Selesnya Sanctuary", "Forest", "Plains"], TAML = ["Tam, the Possibility", "Way of the Necromancer", "Way of the Pyromancer", "Way of the Mentor", "Way of the Cryomancer", "Way of the Mind Sculptor", "Way of the Paradox", "Way of the Warlord", "Oath of Jace", "Oath of Ajani", "Oath of Teferi", "Oath of Nissa", "Elspeth, Storm Slayer", "The Aetherspark", "Elspeth, Sun's Champion", "The Wandering Emperor", "Gideon, Ally of Zendikar", "Ajani Steadfast", "Ajani, the Greathearted", "The Wanderer", "Teferi, Hero of Dominaria", "Teferi, Who Slows the Sunset", "Sorin, Vengeful Bloodlord", "Narset of the Ancient Way", "Oko, Thief of Crowns", "Kasmina, Enigma Sage", "Vraska, Golgari Queen", "Professor Dellian Fel", "Liliana, Dreadhorde General", "Garruk Wildspeaker", "Vivien, Monsters' Advocate", "Chandra, Torch of Defiance", "Chandra, Acolyte of Flame", "Sarkhan the Masterless", "Ral, Crackling Wit", "Sarkhan Unbroken", "Saheeli, Sublime Artificer", "Jace, the Mind Sculptor", "Sol Ring", "Arcane Signet", "Mox Amber", "Gideon's Memorial", "Esika, God of the Tree // The Prismatic Bridge", "Ichormoon Gauntlet", "Doubling Season", "Brokers Ascendancy", "Sanctum Lurker", "Carth the Lion", "The Chain Veil", "Lae'zel, Vlaakith's Champion", "Pir, Imaginative Rascal", "Deepglow Skate", "Spark Double", "Atraxa, Praetors' Voice", "Tekuthal, Inquiry Dominus", "Flux Channeler", "Sphere of Safety", "Shalai, Voice of Plenty", "Tomik, Orzhov Lawmage", "Mutational Advantage", "Settle the Wreckage", "Swords to Plowshares", "Path to Exile", "Call the Gatewatch", "Ignite the Beacon", "Liliana the Faultless", "Tundra", "Underground Sea", "Badlands", "Taiga", "Savannah", "Scrubland", "Volcanic Island", "Bayou", "Plateau", "Tropical Island", "Hallowed Fountain", "Watery Grave", "Blood Crypt", "Stomping Ground", "Temple Garden", "Godless Shrine", "Steam Vents", "Overgrown Tomb", "Sacred Foundry", "Breeding Pool", "Indatha Triome", "Ketria Triome", "Raugrin Triome", "Savai Triome", "Zagoth Triome", "Interplanar Beacon", "Karn's Bastion", "Command Tower", "Exotic Orchard", "Mana Confluence", "Misty Rainforest", "Windswept Heath", "Flooded Strand", "Bloodstained Mire"];
    const ONLINE = /online/.test(location.search);
    if (ONLINE) roomPut = async (id, base) => ({ ok: true, v: (base || 0) + 1 });      // a room that always answers
    const UNION = [...new Set([...SOVL, ...TAML])];
    const inDeck = n => (SOVL.includes(n) ? 'Sov' : '') + (SOVL.includes(n) && TAML.includes(n) ? '+' : '') + (TAML.includes(n) ? 'Tam' : '');
        const digestNo = ex => JSON.stringify(G.players.map(pq => [pq.life, pq.poison || 0, pq.z.hand.length, pq.z.library.length, pq.z.graveyard.map(q => q.card.name), pq.z.exile.length, (pq.emblems || []).length, pq.exp || 0, 
      pq.z.library.slice(0, 2).map(q => q.card.name), pq.z.battlefield.map(q => [q.uid, q.card.name, q.tapped, pt(q, pq === G.players[0] ? 0 : 1).join('/'), q.dmg || 0, q.att || 0, Object.entries(q.counters || {}).filter(([k]) => !(q === ex && k === 'loyalty')).join(), q.atkP, [...(q.kwP || []), ...(q.kwT || [])].join(), (q.abT || []).length, q.noAbil || '', q.becameT || ''])]).concat([G.stack ? stackItems().length : 0]));
    const isPerm = n => !/\b(Instant|Sorcery)\b/.test(C[n].type.split(' // ')[0]);
    const errCount = () => (window.__errs || []).length;
    const botErrs = []; const warn0 = console.warn; console.warn = (...q) => { if (/Bot error/.test(String(q[0]))) botErrs.push(String((q[1] && (q[1].stack || q[1].message)) || q[1]).slice(0, 300)); warn0.apply(console, q); };
    const bolt = C['Lightning Bolt'] || RC('Lightning Bolt');
    const cmdOf = n => C[SOVL.includes(n) ? 'Sovereign Okinec Ahau' : 'Tam, the Possibility'];
    const forest = RC('Forest');
    const place = (card, zone) => zone === 'battlefield' ? put(card, 0) : give(card, 0, zone);
    // counters an ability may take off itself: "Remove a charge counter from this artifact: …"
    const stock = (x, ab) => { const m = String(ab.label || '').match(/[Rr]emove (?:an?|one|two|three|\d+|X|any number of) ([a-z+\/0-9-]+) counters?/); if (m) x.counters[m[1]] = 6; };

    // ---------- 0. every nonland card of both lists is cast once (the opponent is a person at another computer when the page is opened with ?q=online) ----------
    let nCast = 0;
    await sec('cast sweep', async () => {
      for (const n of UNION) {
        if (SKIP.has(n) || isLand(n)) continue;
        CMDC = cmdOf(n); board(); reset(); text = '2'; many = [0];
        const i0 = G.log.length, e0 = errCount(), be0 = botErrs.length;
        if (n === 'Condemn') await attack2(1, [P(1).z.battlefield.find(q => /Beast/.test(q.card.name))], 0);
        if (n === 'Brace for Impact') put(mk('Test Gold Elf', 'Creature — Elf', '{G}{W}', '', '2/2', 2), 0);
        let thrown = null; try { await cast(C[n], 0, POOL); await settle(); await wait(40); } catch (er) { thrown = String(er && er.stack || er).slice(0, 300); }
        const said = G.log.slice(i0).map(en => en.msg), bad = said.filter(m => BAD.test(m)), errs = errCount() - e0 + botErrs.length - be0;
        ok(inDeck(n) + ': ' + n + ' — cast, nothing left by hand' + (ONLINE ? ' (online)' : ''), !thrown && !bad.length && errs === 0, (thrown || '') + ' ' + [...new Set(bad)].slice(0, 2).join(' | ') + (errs ? ' ERRORS ' + errs : ''));
        nCast++;
      }
    });
    note('cards cast: ' + nCast);

    // ---------- 1. every activated ability (not loyalty, not mana) of every card of both lists is used once, in the zone it works in ----------
    let nUsed = 0; const noEffect = [];
    await sec('abilities', async () => {
      for (const n of UNION) {
        const card = C[n];
        const abs = abilitiesOf(card).filter(q => q.kind !== 'loyalty' && !q.mana);
        for (const ab of abs) {
          CMDC = n === 'Sovereign Okinec Ahau' || n === 'Tam, the Possibility' ? null : cmdOf(n); board(); reset(); text = '2'; want = [{ p: 1 }, { p: 1 }, { p: 1 }]; many = [0];
          for (const q of P(0).z.battlefield.filter(isCreature)) q.counters['+1/+1'] = 2;      // something to move, count, remove or aim at
          const zone = ab.zone || 'battlefield', x = place(card, zone); stock(x, ab); checkState();
          if (/attacking|blocking/i.test(ab.effect || '')) { const sv = G.active; await attack2(1, [P(1).z.battlefield.find(q => q.card.name === 'Test Beast')], 0); G.phase = 'block'; }
          const i0 = G.log.length, e0 = errCount(), be0 = botErrs.length, dg0 = digestNo(findInst(x.uid).x);
          P(0).pool = null; mana(0, POOL);
          let r; try { r = await activate(findInst(x.uid), ab); } catch (er) { r = 'THREW ' + String(er && er.stack || er).slice(0, 300); }
          await wait(60); await settle(); await wait(40);
          const said = G.log.slice(i0).map(en => en.msg), bad = said.filter(m => BAD.test(m)), errs = errCount() - e0 + botErrs.length - be0;
          const f2 = findInst(x.uid), dg1 = digestNo(f2 ? f2.x : null);
          ok(inDeck(n) + ': ' + n + ' — ' + String(ab.label).slice(0, 60), r !== false && !/^THREW/.test(String(r)) && !bad.length && errs === 0, 'r=' + r + ' ' + bad.slice(0, 2).join(' | ') + (errs ? ' ERRORS ' + errs : '') + ' :: ' + said.slice(-3).join(' | '));
          if (dg0 === dg1 && !said.some(m => /scr(y|ies)|looks? at|reveals?|mana|searches/i.test(m))) noEffect.push(n + ': ' + String(ab.label).slice(0, 50) + ' => ' + said.slice(-2).join(' | ').slice(0, 160));
          nUsed++;
        }
      }
    });
    note('activated abilities used: ' + nUsed);
    for (const m of noEffect) note('no visible change: ' + m);

    // ---------- 1b. every loyalty ability of every planeswalker of both lists is used once ----------
    let nLoy = 0;
    await sec('loyalty', async () => {
      for (const n of UNION) {
        const card = C[n];
        for (const ab of abilitiesOf(card).filter(q => q.kind === 'loyalty')) {
          CMDC = cmdOf(n); board(); reset(); text = '2'; want = [{ p: 1 }, { p: 1 }, { p: 1 }]; many = [0];
          const x = put(card, 0); x.counters.loyalty = 14; checkState();
          const i0 = G.log.length, e0 = errCount(), be0 = botErrs.length; P(0).pool = null; mana(0, POOL);
          let r; try { r = await activate(findInst(x.uid), ab); } catch (er) { r = 'THREW ' + String(er && er.stack || er).slice(0, 300); }
          await wait(60); await settle(); await wait(40);
          const said = G.log.slice(i0).map(en => en.msg), bad = said.filter(m => BAD.test(m)), errs = errCount() - e0 + botErrs.length - be0;
          ok(inDeck(n) + ': ' + n + ' — ' + String(ab.label).slice(0, 60) + (ONLINE ? ' (online)' : ''), r !== false && !/^THREW/.test(String(r)) && !bad.length && errs === 0, 'r=' + r + ' ' + bad.slice(0, 2).join(' | ') + (errs ? ' ERRORS ' + errs : ''));
          nLoy++;
        }
      }
    });
    note('loyalty abilities used: ' + nLoy);

    // ---------- 2. every mana ability of every permanent card of both lists is tapped once ----------
    let nMana = 0;
    await sec('mana', async () => {
      for (const n of UNION) {
        const card = C[n]; if (!isPerm(n) || !manaAbilities(card).length) continue;
        CMDC = cmdOf(n); board(); reset(); text = '2'; want = [{ p: 1 }]; put(walker, 0); put(forest, 1);
        const x = put(card, 0); checkState();
        const i0 = G.log.length, e0 = errCount(); P(0).pool = null;
        const cnt = () => Object.values(poolOf(P(0))).reduce((t, v) => t + v, 0) + ((P(0).rpool || []).length);
        const m0 = cnt();
        let r; try { r = await tapForMana(findInst(x.uid).x, 0); } catch (er) { r = 'THREW ' + String(er && er.stack || er).slice(0, 300); }
        await wait(40); await settle();
        const m1 = cnt();
        const said = G.log.slice(i0).map(en => en.msg), bad = said.filter(m => BAD.test(m)), errs = errCount() - e0;
        ok(inDeck(n) + ': ' + n + ' — taps for mana', m1 > m0 && !/^THREW/.test(String(r)) && !bad.length && errs === 0, 'pool ' + m0 + '→' + m1 + ' r=' + r + ' ' + bad.slice(0, 2).join(' | ') + (errs ? ' ERRORS ' + errs : '') + ' :: ' + said.slice(-2).join(' | '));
        nMana++;
      }
    });
    note('mana abilities tapped: ' + nMana);

    // ---------- 3. every permanent with a trigger meets the usual events: a creature spell, a bolt that kills a creature, an attack, the rest of the turn and their turn with an attack on me ----------
    let nTrig = 0;
    await sec('triggers', async () => {
      for (const n of UNION) {
        const card = C[n]; if (!isPerm(n) || !trigLines(card).some(isTrigLine)) continue;
        CMDC = n === 'Sovereign Okinec Ahau' || n === 'Tam, the Possibility' ? null : cmdOf(n); board(); reset(); text = '2'; many = [0]; want = [];
        const x = put(card, 0); if (/Planeswalker/.test(card.type)) { x.counters.loyalty = 6; } checkState();
        const i0 = G.log.length, e0 = errCount(), be0 = botErrs.length; let stage = 'start', thrown = null;
        try {
          G.active = 0; G.phase = 'main1'; P(0).landsT = null;
          stage = 'creature spell'; { const cr = give(bear, 0, 'hand'); await play(cr, POOL); }
          stage = 'bolt at their creature'; { const tg = P(1).z.battlefield.find(q => q.card.name === 'Grizzly Bears'); want = tg ? [{ uid: tg.uid }] : []; const bs = give(bolt, 0, 'hand'); await play(bs, POOL); want = []; }
          stage = 'attack'; { G.active = 0; const atk = P(0).z.battlefield.filter(q => isCreature(q) && !q.tapped); await attack2(0, atk, 1); await finish(); await settle(); }
          stage = 'rest of my turn and their turn'; { for (let k = 0; k < 40 && !(G.active === 1 && G.phase === 'main1'); k++) { nextPhase(); await settle(); await wait(30); } }
          stage = 'they attack me'; { const bt = P(1).z.battlefield.filter(q => isCreature(q) && !q.tapped); if (bt.length) { await attack2(1, bt, 0); await finish(); await settle(); } }
          stage = 'the turn comes round'; { for (let k = 0; k < 40 && !(G.active === 0 && G.phase === 'main1'); k++) { nextPhase(); await settle(); await wait(30); } }
        } catch (er) { thrown = stage + ': ' + String(er && er.stack || er).slice(0, 300); }
        await settle();
        const said = G.log.slice(i0).map(en => en.msg), bad = said.filter(m => BAD.test(m)), errs = errCount() - e0 + botErrs.length - be0;
        ok(inDeck(n) + ': ' + n + ' — triggers through a whole turn, nothing left by hand', !thrown && !bad.length && errs === 0, (thrown || '') + ' ' + [...new Set(bad)].slice(0, 2).join(' | ') + (errs ? ' ERRORS ' + errs + ' ' + (window.__errs || []).slice(e0).slice(0, 2).join(' | ') : ''));
        nTrig++;
      }
    });
    note('cards with triggers taken through a turn: ' + nTrig);


  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
