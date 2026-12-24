// The 14 loyalty / counter / attack-rule cards of the new Tam, the Possibility deck, with the real Oracle text (window.__real from with-cards.sh):
//   The Wandering Emperor, Kasmina Enigma Sage, Sanctum Lurker, Carth the Lion, The Chain Veil, Ichormoon Gauntlet, Tomik Orzhov Lawmage,
//   Sphere of Safety, Saheeli Sublime Artificer, Spark Double, Shalai Voice of Plenty, Liliana the Faultless, Brokers Ascendancy, Mutational Advantage.
// Every check is an exact outcome and no part may be left "by hand". Expected checks: 161 (all PASS; tests150/151/152.js are the same checks offline)
//   bash with-cards.sh deck-tam-loyalty.js 900000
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
    const sec = async (label, fn) => { try { await fn(); } catch (e) { out.push('FAIL ' + label + ' :: THREW ' + String(e && e.stack || e).slice(0, 400)); } };
    const reset = () => { yes = true; optPick = 0; many = []; want = []; text = '0'; asked = []; toasts = []; };
    const soldier = mk('Test Soldier', 'Creature — Soldier', '{1}{W}', '', '1/1', 2);
    const ow = mk('Test Foe Walker', 'Legendary Planeswalker — Foe', '{3}', '', '', 3, { loy: '5' });
    const relic = mk('Test Relic', 'Artifact', '{1}', '', '', 1), ench = mk('Test Aura Thing', 'Enchantment', '{1}', '', '', 1);
    const heal = mk('Test Heal', 'Instant', '{W}', 'You gain 3 life.', '', 1);
    const wi = mk('Test White Instant', 'Instant', '{W}', 'You gain 3 life.', '', 1), ri = mk('Test Red Sorcery', 'Sorcery', '{R}', 'You gain 5 life.', '', 1), ui = mk('Test Blue Sorcery', 'Sorcery', '{U}', 'You gain 2 life.', '', 1);
    const tapper = mk('Test Foe Walker Two', 'Legendary Planeswalker — Foe', '{3}', '', '', 3, { loy: '4' });
    const taxer = mk('Test Taxer', 'Creature — Human', '{2}', "Planeswalkers' loyalty abilities you activate cost an additional [+1] to activate.", '1/1', 2);
    Cards.add([soldier, ow, relic, ench, heal, wi, ri, ui, tapper, taxer]);
    const bolt = RC('Lightning Bolt');
    const bf = (p, n) => P(p).z.battlefield.filter(y => y.card.name === n);
    const lib = p => P(p).z.library;
    const sayLog = (n = 8) => G.log.slice(-n).map(e => e.msg).filter(m => !/^test:/.test(m)).join(' | ');
    const BAD = /by hand|Not done by the game|Watch this one yourself|apply it yourselves|do this part|Only partly done/i;
    const mark = () => G.log.length;
    const bad = i0 => G.log.slice(i0).map(e => e.msg).filter(m => BAD.test(m)).join(' || ');
    const useNow = async (x, re, pool = POOL) => { const f = findInst(x.uid), ab = abilitiesOf(f.zone === 'battlefield' ? cardNow(f.x) : f.x.card).find(a => a.zone === f.zone && re.test(a.label || a.effect || '')); if (!ab) return 'no such ability'; P(f.p).pool = null; mana(f.p, pool); const r = await activate(f, ab); P(f.p).pool = null; return r === false ? 'refused' : 'ok'; };
    const main = async () => { for (let i = 0; i < 8 && phase() !== 'main1'; i++) { nextPhase(); await settle(); await wait(30); } };
    const seenC = []; const pickT0 = pickTarget; pickTarget = async (t, cands) => { seenC.push(cands); return pickT0(t, cands); };
    const oppBolt = async (target, who = 1) => { const was = G.active; G.active = who; const s = give(bolt, who); mana(who, 'R'); want = [target]; await playAny(findInst(s.uid)); await wait(60); await settle(); G.active = was; };
    const setLib = (p, cards) => { lib(p).splice(0, 7, ...cards.map(c0 => inst(c0, p))); };
    const MY = ["The Wandering Emperor", "Kasmina, Enigma Sage", "Sanctum Lurker", "Carth the Lion", "The Chain Veil", "Ichormoon Gauntlet", "Tomik, Orzhov Lawmage", "Sphere of Safety", "Saheeli, Sublime Artificer", "Spark Double", "Shalai, Voice of Plenty", "Liliana the Faultless", "Brokers Ascendancy", "Mutational Advantage"];
    // =================== The Wandering Emperor ===================
    await sec('emperor', async () => {
      let i0;
      reset(); start(); a = pwk('The Wandering Emperor'); b = put(bear, 0); const l0 = loyOf(a); want = [{ uid: b.uid }]; await use(a, /^\+1:/, ''); await settle();
      ok('Emperor +1: +1/+1 counter and first strike on my Bear, loyalty +1', loyOf(a) === l0 + 1 && cur(b).x.counters['+1/+1'] === 1 && kwOf(b).has('first strike'), ctrs(b) + ' ' + loyOf(a) + ' ' + [...kwOf(b)]);
      await turn(); await turn();
      ok('...first strike lasts only until end of turn, the counter stays', !kwOf(b).has('first strike') && cur(b).x.counters['+1/+1'] === 1, [...kwOf(b)].join());
      reset(); start(); a = pwk('The Wandering Emperor'); l = await use(a, /^\+1:/, ''); await settle();
      ok('Emperor +1 is "up to one": with no creature at all it still works (loyalty +1)', l !== 'refused' && loyOf(a) === 4, l + ' ' + loyOf(a));
      reset(); start(); a = pwk('The Wandering Emperor'); const l1 = loyOf(a); await use(a, /^−1:/, ''); await settle();
      const sam = P(0).z.battlefield.find(q => q.token && /Samurai/.test(q.card.name));
      ok('Emperor -1: a 2/2 white Samurai creature token with vigilance', !!sam && P2(sam) === '2/2' && kwOf(sam).has('vigilance') && loyOf(a) === l1 - 1 && colorsOf(sam.card).has('W') && toks(0, /Samurai/) === 1, sam ? P2(sam) + ' ' + [...kwOf(sam)] + ' ' + loyOf(a) : 'no token ' + tell(3));
      reset(); start(); a = pwk('The Wandering Emperor'); b = put(beast, 1, { tapped: true }); c = put(bear, 1); l2 = life(0); want = [{ uid: b.uid }]; await use(a, /^−2:/, ''); await settle();
      ok('Emperor -2: exiles the TAPPED creature (not the untapped one) and I gain 2', where(b) === 'exile' && life(0) === l2 + 2 && where(c) === 'battlefield' && loyOf(a) === 1, where(b) + ' ' + where(c) + ' ' + life(0));
      reset(); start(); a = pwk('The Wandering Emperor'); c = put(bear, 1); l2 = life(0); l = await use(a, /^−2:/, ''); await settle();
      ok('Emperor -2 with only an UNTAPPED creature: no legal target, so nothing happens (no exile, no life, no loyalty paid)', where(c) === 'battlefield' && life(0) === l2 && loyOf(a) === 3, where(c) + ' ' + life(0) + ' ' + l + ' ' + loyOf(a));
      // flash and instant-speed activation
      reset(); start(); G.active = 1; G.phase = 'attack'; b = put(beast, 1, { tapped: true }); a = give(C['The Wandering Emperor'], 0); i0 = mark(); l = await play(a, 'CCWW'); await settle();
      ok('Emperor has flash: she can be cast on the opponent\'s turn, and the game has nothing left to do by hand', where(a) === 'battlefield' && !bad(i0), where(a) + ' ' + bad(i0));
      if (where(a) === 'battlefield') {
        l2 = life(0); want = [{ uid: b.uid }]; l = await use(a, /^−2:/, ''); await settle();
        ok('...the turn she entered I can use her at instant speed (on the opponent\'s turn): -2 exiles the tapped attacker, +2 life', where(b) === 'exile' && life(0) === l2 + 2, where(b) + ' ' + l + ' ' + tell(3));
        l = await use(a, /^−1:/, ''); await settle();
        ok('...but still only one loyalty ability that turn (rule 606.3)', l === 'refused' && toks(0, /Samurai/) === 0, l);
      }
      reset(); start(); G.active = 1; G.phase = 'attack'; b = put(beast, 1, { tapped: true }); a = pwk('The Wandering Emperor'); cur(a).x.inT = 'some-earlier-turn'; l = await use(a, /^−2:/, ''); await settle();
      ok('A Wandering Emperor that did NOT enter this turn can not be used on the opponent\'s turn', l === 'refused' && where(b) === 'battlefield', l + ' ' + where(b));
      reset(); start(); a = give(C['The Wandering Emperor'], 0); await play(a, 'CCWW'); await settle(); b = put(beast, 1, { tapped: true });
      const sp = give(heal, 1); mana(1, 'W'); await playAny(findInst(sp.uid)); await wait(60);
      ok('(setup) a spell of the opponent\'s is on the stack in my own turn', stackItems().length === 1, String(stackItems().length));
      want = [{ uid: b.uid }]; l = await useNow(a, /^−2:/, '');
      ok('Emperor entered this turn: her ability goes on the stack above that spell (any time I could cast an instant)', stackItems().length === 2 && l === 'ok', stackItems().length + ' ' + l);
      await settle();
      ok('...and resolves: the tapped creature is exiled', where(b) === 'exile', where(b));
      reset(); start(); a = pwk('The Wandering Emperor'); i0 = mark(); const sp2 = give(heal, 1); mana(1, 'W'); await playAny(findInst(sp2.uid)); await wait(60);
      cur(a).x.inT = 'earlier'; l = await useNow(a, /^−1:/, '');
      ok('An Emperor that entered on an earlier turn: no use while a spell is on the stack (sorcery timing)', l === 'refused' && stackItems().length === 1, l + ' ' + stackItems().length);
      await settle();
      reset(); start(); a = pwk('The Wandering Emperor'); G.active = 1; await turn(); await settle(); G.phase = 'main1'; cur(a).x.inT = 'earlier'; i0 = mark(); await use(a, /^−1:/, ''); await settle();
      ok('On my own next turn she is used normally in my main phase', loyOf(a) === 2 && toks(0, /Samurai/) === 1, loyOf(a) + ' ' + toks(0, /Samurai/));
    });

    // =================== Sanctum Lurker ===================
    await sec('lurker', async () => {
      let i0;
      reset(); start(); i0 = mark(); a = await cast(C['Sanctum Lurker'], 0, 'CCB'); await settle();
      ok('Sanctum Lurker: enters, empower Jace 1 -> a Jace token with 1 loyalty; nothing left to do by hand', where(a) === 'battlefield' && !!jace(0) && loyOf(jace(0)) === 1 && !bad(i0), where(a) + ' ' + (jace(0) ? loyOf(jace(0)) : 'no Jace') + ' ' + bad(i0));
      if (jace(0)) { await use(jace(0), /Surveil/i, ''); await settle();
        ok('...the Jace token pays -1 and has 0 loyalty: it stays on the battlefield (Lurker)', !!jace(0) && loyOf(jace(0)) === 0, jace(0) ? loyOf(jace(0)) : 'gone ' + sayLog(3));
        l = await use(jace(0), /Surveil/i, '');
        ok('...at 0 loyalty its minus abilities can not be paid', l === 'refused' && loyOf(jace(0)) === 0, l);
      }
      reset(); start(); await cast(C['Way of the Mentor'], 0, 'CCW'); await settle(); a = await cast(C['Sanctum Lurker'], 0, 'CCB'); await settle();
      ok('Lurker\'s empower Jace 1 with a Jace token already there: +1 counter on that token (5 -> 6), no second token', P(0).z.battlefield.filter(q => q.token && q.card.name === 'Jace').length === 1 && loyOf(jace(0)) === 6, jace(0) ? loyOf(jace(0)) : 'none');
      reset(); start(); put(C['Sanctum Lurker'], 0); b = walkR('Elspeth, Storm Slayer', 0, 0);
      ok('A planeswalker with 0 loyalty stays on the battlefield with Lurker', where(b) === 'battlefield', where(b));
      y = put(ow, 1); y.counters.loyalty = 0; checkState();
      ok('...but an opponent\'s planeswalker with 0 loyalty still dies', where(y) === 'graveyard', where(y));
      reset(); start(); b = walkR('Elspeth, Storm Slayer', 0, 0);
      ok('Without Lurker a 0-loyalty planeswalker goes to the graveyard', where(b) === 'graveyard', where(b));
      reset(); start(); e = put(C['Sanctum Lurker'], 0); b = walkR('Elspeth, Storm Slayer', 0, 0); moveInst(e.uid, 0, 'graveyard'); checkState();
      ok('...and when Lurker leaves, a 0-loyalty planeswalker dies at once', where(e) === 'graveyard' && where(b) === 'graveyard', where(e) + ' ' + where(b));
      reset(); start(); put(C['Sanctum Lurker'], 0); b = walkR('Elspeth, Storm Slayer', 0, 0); l = await use(b, /^\+2:/, ''); await settle();
      ok('A 0-loyalty planeswalker can still use a plus ability: the granted +2 (0 -> 2)', loyOf(b) === 2 && where(b) === 'battlefield', loyOf(b) + ' ' + l);
      reset(); start(); put(C['Sanctum Lurker'], 0); b = pwk('Elspeth, Storm Slayer'); c = put(beast, 1); b.counters.loyalty = 3; want = [{ uid: c.uid }]; await use(b, /Destroy target creature an opponent controls/i, ''); await settle();
      ok('Elspeth uses -3 at 3 loyalty: she stays at 0 loyalty and the Beast is destroyed', loyOf(b) === 0 && where(b) === 'battlefield' && where(c) === 'graveyard', loyOf(b) + ' ' + where(b) + ' ' + where(c));
      reset(); start(3); put(C['Sanctum Lurker'], 0); b = pwk('Elspeth, Storm Slayer'); l2 = life(0); i0 = mark(); await use(b, /^\+2:/, ''); await settle();
      ok('Lurker gives planeswalkers "+2: 1 damage to each opponent and you gain 1" (3 players: 39, 39, me 41; Elspeth 5 -> 7)', life(0) === l2 + 1 && life(1) === 39 && life(2) === 39 && loyOf(b) === 7 && !bad(i0), life(0) + '/' + life(1) + '/' + life(2) + ' ' + loyOf(b) + ' ' + sayLog(3));
      reset(); start(); put(C['Sanctum Lurker'], 1); b = pwk('Elspeth, Storm Slayer'); l = await use(b, /^\+2:/, '');
      ok('...not to my planeswalker when the Lurker is the opponent\'s', l === 'no such ability', String(l));
      reset(); start(); e = put(C['Sanctum Lurker'], 0); b = pwk('Elspeth, Storm Slayer'); moveInst(e.uid, 0, 'graveyard'); checkState(); l = await use(b, /^\+2:/, '');
      ok('...and only while the Lurker is on the battlefield', l === 'no such ability', String(l));
      ok('The audit has nothing left unread on Sanctum Lurker', unread(C['Sanctum Lurker']) === '', unread(C['Sanctum Lurker']));
    });

    // =================== Carth the Lion ===================
    await sec('carth', async () => {
      let i0;
      reset(); start(); setLib(0, [land, land, bear, C['Oko, Thief of Crowns'], elf, land, land]); n0 = lib(0).length; h = hand(0); i0 = mark();
      a = await cast(C['Carth the Lion'], 0, 'CCBG'); await settle();
      ok('Carth enters: looks at the top seven, the planeswalker (Oko) goes to my hand, nothing left by hand', P(0).z.hand.some(q => q.card.name === 'Oko, Thief of Crowns') && hand(0) === h + 1 && lib(0).length === n0 - 1 && !bad(i0), names(0, 'hand') + ' lib ' + lib(0).length + '/' + n0 + ' ' + bad(i0));
      ok('...the other six cards go to the BOTTOM of the library (the last six are exactly those six)', (() => { const tail = lib(0).slice(-6).map(q => q.card.name).sort().join(); return tail === ['Wastes', 'Wastes', 'Grizzly Bears', 'Llanowar Elves', 'Wastes', 'Wastes'].sort().join(); })(), lib(0).slice(-6).map(q => q.card.name).join());
      ok('...and the top of the library is now the card that was 8th', lib(0)[0].card.name === 'Wastes', lib(0)[0].card.name);
      reset(); start(); setLib(0, [land, land, bear, elf, land, land, land]); n0 = lib(0).length; h = hand(0);
      a = await cast(C['Carth the Lion'], 0, 'CCBG'); await settle();
      ok('Carth with no planeswalker among the seven: nothing to my hand, all seven go to the bottom', hand(0) === h && lib(0).length === n0 && lib(0).slice(-7).filter(q => q.card.name === 'Grizzly Bears').length === 1 && lib(0)[0].card.name === 'Wastes', hand(0) + ' ' + lib(0).slice(-7).map(q => q.card.name).join());
      reset(); start(); setLib(0, [land, land, bear, C['Garruk Wildspeaker'], elf, land, land]); lib(0).splice(7, 0, inst(C['Oko, Thief of Crowns'], 0)); h = hand(0);
      a = await cast(C['Carth the Lion'], 0, 'CCBG'); await settle();
      ok('Carth only looks at SEVEN: a planeswalker that is eighth stays in the library', hand(0) === h + 1 && P(0).z.hand.some(q => q.card.name === 'Garruk Wildspeaker') && lib(0).some(q => q.card.name === 'Oko, Thief of Crowns'), names(0, 'hand'));
      reset(); start(); setLib(0, [land, land, land, land, land, land, land]); lib(0).splice(8, 0, inst(C['Oko, Thief of Crowns'], 0)); h = hand(0);
      a = await cast(C['Carth the Lion'], 0, 'CCBG'); await settle();
      ok('Carth with a planeswalker eighth: it is not found', hand(0) === h, names(0, 'hand'));
      reset(); start(); put(C['Carth the Lion'], 0); setLib(0, [land, land, bear, C['Garruk Wildspeaker'], elf, land, land]); b = walkR('Elspeth, Storm Slayer', 0, 1); h = hand(0); i0 = mark();
      b.counters.loyalty = 0; checkState(); await settle();
      ok('A planeswalker I control dies: Carth triggers (Garruk is among the top seven -> hand)', where(b) === 'graveyard' && P(0).z.hand.some(q => q.card.name === 'Garruk Wildspeaker') && !bad(i0), where(b) + ' ' + names(0, 'hand') + ' ' + bad(i0));
      reset(); start(); put(C['Carth the Lion'], 0); setLib(0, [land, land, bear, C['Garruk Wildspeaker'], elf, land, land]); y = put(ow, 1); y.counters.loyalty = 0; checkState(); await settle(); h = hand(0);
      ok('...an opponent\'s planeswalker dying does not trigger it', hand(0) === h && !P(0).z.hand.some(q => q.card.name === 'Garruk Wildspeaker'), names(0, 'hand'));
      reset(); start(); put(C['Carth the Lion'], 0); setLib(0, [land, land, land, land, land, land, land]); lib(0).splice(2, 0, inst(C['Oko, Thief of Crowns'], 0)); lib(0).splice(9, 0, inst(C['Garruk Wildspeaker'], 0)); b = walkR('Elspeth, Storm Slayer', 0, 1); c = walkR('Chandra, Torch of Defiance', 0, 1); h = hand(0);
      b.counters.loyalty = 0; c.counters.loyalty = 0; checkState(); await settle();
      ok('Two planeswalkers die at once: the ability triggers twice (two planeswalkers found, one each time)', hand(0) === h + 2, names(0, 'hand') + ' ' + sayLog(6));
      // the extra [+1]
      reset(); start(); put(C['Carth the Lion'], 0); b = pwk('Elspeth, Storm Slayer'); i0 = mark(); await use(b, /Create a 1\/1/i, ''); await settle();
      ok('Carth: Elspeth +1 costs an additional [+1]: loyalty 5 -> 7 (and still makes her Soldiers)', loyOf(b) === 7 && toks(0, /Soldier/) === 2 && !bad(i0), loyOf(b) + ' ' + toks(0, /Soldier/));
      reset(); start(); put(C['Carth the Lion'], 0); b = pwk('Elspeth, Storm Slayer'); c = put(beast, 1); want = [{ uid: c.uid }]; await use(b, /Destroy target creature an opponent controls/i, ''); await settle();
      ok('Carth: Elspeth -3 becomes -2 (the whole cost is worked out first): 5 -> 3, the Beast is destroyed', loyOf(b) === 3 && where(c) === 'graveyard', loyOf(b) + ' ' + where(c));
      reset(); start(); put(C['Carth the Lion'], 0); b = pwk('Elspeth, Storm Slayer'); b.counters.loyalty = 3; c = put(beast, 1); want = [{ uid: c.uid }]; l = await use(b, /Destroy target creature an opponent controls/i, ''); await settle();
      ok('Carth: -3 with only 3 loyalty works and leaves 1 (3 - 3 + 1)', loyOf(b) === 1 && where(c) === 'graveyard', loyOf(b) + ' ' + where(c));
      reset(); start(); put(C['Carth the Lion'], 0); b = pwk('Elspeth, Storm Slayer'); b.counters.loyalty = 2; c = put(beast, 1); want = [{ uid: c.uid }]; l = await use(b, /Destroy target creature an opponent controls/i, ''); await settle();
      ok('Carth: -3 with only 2 loyalty works too (the net cost is -2) and Elspeth ends at 0 (and dies)', where(c) === 'graveyard' && where(b) === 'graveyard', loyOf(b) + ' ' + where(c) + ' ' + where(b) + ' ' + l);
      reset(); start(); b = pwk('Elspeth, Storm Slayer'); b.counters.loyalty = 2; c = put(beast, 1); want = [{ uid: c.uid }]; l = await use(b, /Destroy target creature an opponent controls/i, ''); await settle();
      ok('(without Carth: -3 with only 2 loyalty is refused)', l === 'refused' && where(c) === 'battlefield' && loyOf(b) === 2, l + ' ' + loyOf(b));
      reset(); start(); put(C['Carth the Lion'], 0); put(C['Ichormoon Gauntlet'], 0); b = pwk('Elspeth, Storm Slayer'); await use(b, /^0: Proliferate/i, ''); await settle();
      ok('Carth: a [0] ability costs [+1]: Gauntlet\'s "[0]: Proliferate" (5, +1 for Carth, +1 proliferate = 7)', loyOf(b) === 7, loyOf(b));
      reset(); start(); put(C['Carth the Lion'], 0); put(C['Way of the Pyromancer'], 0); b = pwk('Elspeth, Storm Slayer'); l = await use(b, /^\+1: Add \{R\}/i, '');
      ok('Carth: a loyalty MANA ability (Way of the Pyromancer\'s +1: Add {R}) also costs the extra [+1]: 5 -> 7 and one R', l === 1 && loyOf(b) === 7, l + ' ' + loyOf(b));
      reset(); start(); put(C['Carth the Lion'], 0); put(taxer, 0); b = pwk('Elspeth, Storm Slayer'); await use(b, /Create a 1\/1/i, ''); await settle();
      ok('Two Carths: the cost is cumulative ([+2]): Elspeth +1 -> 5 + 1 + 2 = 8', loyOf(b) === 8, loyOf(b));
      reset(); start(); b = pwk('Elspeth, Storm Slayer'); put(C['Carth the Lion'], 1); await use(b, /Create a 1\/1/i, ''); await settle();
      ok('An opponent\'s Carth: "loyalty abilities YOU activate" - my Elspeth +1 is a plain 5 -> 6', loyOf(b) === 6, loyOf(b));
      reset(); start(); put(C['Carth the Lion'], 0); a = pwk('Kasmina, Enigma Sage'); a.counters.loyalty = 5; text = '3'; await use(a, /^−X:/, ''); await settle();
      ok('Carth with a -X ability (Kasmina, X = 3): net 5 - 3 + 1 = 3 loyalty, a 3/3 Fractal', loyOf(a) === 3 && !!P(0).z.battlefield.find(q => q.token && /Fractal/.test(q.card.name) && P2(q) === '3/3'), loyOf(a) + ' ' + sayLog(3));
      ok('The audit has nothing left unread on Carth the Lion, and both triggers are watched', unread(C['Carth the Lion']) === '' && trigLines(C['Carth the Lion']).filter(isTrigLine).every(trigWatched), unread(C['Carth the Lion']) + ' | ' + trigLines(C['Carth the Lion']).join(' || '));
    });

    // =================== The Chain Veil ===================
    await sec('veil', async () => {
      let i0;
      reset(); start(); put(C['The Chain Veil'], 0); l2 = life(0); i0 = mark(); await turn();
      ok('Chain Veil: end step without a loyalty ability this turn: I lose 2 life; nothing left by hand', life(0) === l2 - 2 && !bad(i0), life(0) + ' ' + bad(i0));
      reset(); start(); put(C['The Chain Veil'], 0); b = pwk('Elspeth, Storm Slayer'); await use(b, /Create a 1\/1/i, ''); await settle(); l2 = life(0); await turn();
      ok('...no loss when I activated a loyalty ability this turn', life(0) === l2, life(0) + ' ' + sayLog(6));
      reset(); start(); put(C['The Chain Veil'], 0); b = pwk('Elspeth, Storm Slayer'); b.counters.loyalty = 1; c = put(beast, 1); want = [{ uid: c.uid }]; b.counters.loyalty = 3; await use(b, /Destroy target creature an opponent controls/i, ''); await settle(); l2 = life(0); await turn();
      ok('...also when the planeswalker I activated died doing it (Elspeth -3 at 3 loyalty)', life(0) === l2 && where(b) === 'graveyard', life(0) + ' ' + where(b));
      reset(); start(); put(C['The Chain Veil'], 0); b = pwk('Elspeth, Storm Slayer'); await use(b, /Create a 1\/1/i, ''); await settle(); await turn(); await turn(); l2 = life(0); await turn();
      ok('...and the next turn (nothing activated) the 2 life are lost again', life(0) === l2 - 2, life(0) + ' ' + l2);
      reset(); start(); put(C['The Chain Veil'], 1); l2 = life(0); await turn();
      ok('An opponent\'s Chain Veil does not hurt me at MY end step', life(0) === l2, life(0));
      reset(); start(); a = put(C['The Chain Veil'], 0); b = pwk('Elspeth, Storm Slayer'); i0 = mark(); await use(b, /Create a 1\/1/i, ''); await settle(); l = await use(b, /Create a 1\/1/i, '');
      ok('(setup) a second activation is refused', l === 'refused' && loyOf(b) === 6, l + ' ' + loyOf(b));
      l = await use(a, /^\{4\}/, 'CCC');
      ok('Chain Veil {4},{T} needs all four mana: with three it can not be used and the Veil stays untapped', l === 'refused' && !cur(a).x.tapped, l);
      l = await use(a, /^\{4\}/, 'CCCC'); await settle(); l = await use(b, /Create a 1\/1/i, ''); await settle();
      ok('Chain Veil {4},{T}: Elspeth can activate another loyalty ability this turn (6 -> 7, 2 more Soldiers), nothing by hand', loyOf(b) === 7 && toks(0, /Soldier/) === 4 && cur(a).x.tapped && !bad(i0), loyOf(b) + ' ' + toks(0, /Soldier/) + ' ' + bad(i0));
      l = await use(b, /Create a 1\/1/i, '');
      ok('...but only ONE more', l === 'refused' && loyOf(b) === 7, l + ' ' + loyOf(b));
      reset(); start(); a = put(C['The Chain Veil'], 0); b = pwk('Elspeth, Storm Slayer'); c = pwk('Garruk Wildspeaker'); await use(b, /Create a 1\/1/i, ''); await settle(); await use(c, /Create a 3\/3/i, ''); await settle();
      await use(a, /^\{4\}/, 'CCCC'); await settle(); await use(b, /Create a 1\/1/i, ''); await settle(); await use(c, /Create a 3\/3/i, ''); await settle();
      ok('Chain Veil lets EACH planeswalker I control activate once more (Elspeth +1 twice, Garruk -1 twice: two Beasts)', loyOf(b) === 7 && toks(0, /Beast/) === 4 && loyOf(c) === 1, loyOf(b) + ' ' + toks(0, /Beast/) + ' ' + loyOf(c));
      reset(); start(); a = put(C['The Chain Veil'], 0); c = pwk('Garruk Wildspeaker'); await use(a, /^\{4\}/, 'CCCC'); await settle(); b = pwk('Elspeth, Storm Slayer');
      l = await use(b, /Create a 1\/1/i, ''); await settle(); await use(b, /Create a 1\/1/i, ''); await settle();
      ok('A planeswalker that arrives after the Veil resolved is covered too (two activations, Elspeth 5 -> 7)', loyOf(b) === 7, loyOf(b));
      reset(); start(); a = put(C['The Chain Veil'], 0); await use(a, /^\{4\}/, 'CCCC'); await settle(); b = pwk('Elspeth, Storm Slayer'); await use(b, /Create a 1\/1/i, ''); await settle(); l = await use(b, /Create a 1\/1/i, '');
      ok('...even when no planeswalker was there when it resolved (it changes the rule for the whole turn): the later one has two activations (5 -> 7)', l !== 'refused' && loyOf(b) === 7, l + ' ' + loyOf(b));
      reset(); start(); put(C['Oath of Teferi'], 0); a = put(C['The Chain Veil'], 0); b = pwk('Elspeth, Storm Slayer'); await use(b, /Create a 1\/1/i, ''); await settle(); await use(b, /Create a 1\/1/i, ''); await settle(); l = await use(b, /Create a 1\/1/i, '');
      ok('(setup) with Oath of Teferi twice is the limit', l === 'refused' && loyOf(b) === 7, l + ' ' + loyOf(b));
      await use(a, /^\{4\}/, 'CCCC'); await settle(); await use(b, /Create a 1\/1/i, ''); await settle();
      ok('...and the Veil adds one more on top (a third activation, 7 -> 8)', loyOf(b) === 8, loyOf(b));
      ok('The audit has nothing left unread on The Chain Veil', unread(C['The Chain Veil']) === '' && trigLines(C['The Chain Veil']).filter(isTrigLine).every(trigWatched), unread(C['The Chain Veil']));
    });
    // =================== Kasmina, Enigma Sage ===================
    await sec('kasmina', async () => {
      let i0;
      reset(); start(); a = pwk('Kasmina, Enigma Sage'); i0 = mark(); lib(0).unshift(inst(bear, 0)); optPick = 1; l = await use(a, /^\+2:/, ''); await settle();
      ok('Kasmina +2: loyalty 2 -> 4; scry 1 (the top card, a Bear, is put on the bottom)', loyOf(a) === 4 && lib(0)[lib(0).length - 1].card.name === 'Grizzly Bears' && lib(0)[0].card.name !== 'Grizzly Bears' && !bad(i0), loyOf(a) + ' ' + lib(0)[0].card.name + ' ' + lib(0)[lib(0).length - 1].card.name + ' ' + asked.join('|'));
      reset(); start(); a = pwk('Kasmina, Enigma Sage'); lib(0).unshift(inst(bear, 0)); optPick = 0; await use(a, /^\+2:/, ''); await settle();
      ok('...or kept on top', lib(0)[0].card.name === 'Grizzly Bears', lib(0)[0].card.name);
      reset(); start(); a = pwk('Kasmina, Enigma Sage'); a.counters.loyalty = 5; text = '3'; await use(a, /^−X:/, ''); await settle();
      const fr = P(0).z.battlefield.find(q => q.token && /Fractal/.test(q.card.name));
      ok('Kasmina -X (X=3): a green and blue Fractal token with three +1/+1 counters (3/3), loyalty 5 -> 2', !!fr && P2(fr) === '3/3' && loyOf(a) === 2 && colorsOf(fr.card).has('G') && colorsOf(fr.card).has('U') && fr.counters['+1/+1'] === 3, fr ? P2(fr) + ' ' + [...colorsOf(fr.card)] + ' ' + loyOf(a) : 'no token ' + sayLog(3));
      reset(); start(); a = pwk('Kasmina, Enigma Sage'); a.counters.loyalty = 5; text = '0'; await use(a, /^−X:/, ''); await settle();
      ok('Kasmina -X (X=0): the 0/0 Fractal dies at once', !P(0).z.battlefield.some(q => /Fractal/.test(q.card.name)) && loyOf(a) === 5, loyOf(a));
      reset(); start(); a = pwk('Kasmina, Enigma Sage'); a.counters.loyalty = 2; text = '3'; l = await use(a, /^−X:/, '');
      ok('Kasmina -X with X more than her loyalty (3 > 2): refused', l === 'refused' && loyOf(a) === 2, l + ' ' + loyOf(a));
      // shared with the others
      reset(); start(); a = pwk('Kasmina, Enigma Sage'); b = pwk('Elspeth, Storm Slayer'); l = await use(b, /^\+2:.*Scry/i, ''); await settle();
      ok('Kasmina gives my other planeswalker (Elspeth) "+2: Scry 1" (5 -> 7); Kasmina herself unchanged (2)', l !== 'no such ability' && loyOf(b) === 7 && loyOf(a) === 2, l + ' ' + loyOf(b));
      reset(); start(); a = pwk('Kasmina, Enigma Sage'); b = pwk('Elspeth, Storm Slayer'); text = '4'; await use(b, /^−X:/i, ''); await settle();
      const fr2 = P(0).z.battlefield.find(q => q.token && /Fractal/.test(q.card.name));
      ok('...and "-X: Fractal" (X=4: a 4/4, Elspeth 5 -> 1)', !!fr2 && P2(fr2) === '4/4' && loyOf(b) === 1, fr2 ? P2(fr2) + ' ' + loyOf(b) : 'none ' + sayLog(3));
      reset(); start(); a = pwk('Kasmina, Enigma Sage'); b = pwk('Elspeth, Storm Slayer'); await use(b, /^\+2:.*Scry/i, ''); await settle(); l = await use(b, /Create a 1\/1/i, '');
      ok('...Elspeth still may use only ONE loyalty ability a turn, whichever (Gatherer ruling)', l === 'refused' && loyOf(b) === 7, l + ' ' + loyOf(b));
      reset(); start(); a = pwk('Kasmina, Enigma Sage'); await cast(C['Way of the Necromancer'], 0, 'CB'); await settle(); l = await use(jace(0), /^\+2:.*Scry/i, ''); await settle();
      ok('...a Jace token (a planeswalker too) gets it as well (2 -> 4)', l !== 'no such ability' && loyOf(jace(0)) === 4, l + ' ' + (jace(0) ? loyOf(jace(0)) : ''));
      reset(); start(); b = pwk('Elspeth, Storm Slayer'); l = await use(b, /^\+2:.*Scry/i, '');
      ok('Without Kasmina Elspeth has no such ability', l === 'no such ability', String(l));
      reset(); start(); a = pwk('Kasmina, Enigma Sage'); moveInst(a.uid, 0, 'graveyard'); b = pwk('Elspeth, Storm Slayer'); l = await use(b, /^\+2:.*Scry/i, '');
      ok('...nor after Kasmina has left', l === 'no such ability', String(l));
      reset(); start(); a = pwk('Kasmina, Enigma Sage'); y = put(ow, 1); y.counters.loyalty = 5; l = await use(y, /^\+2:.*Scry/i, '');
      ok('...and an opponent\'s planeswalker does not get it from MY Kasmina', l === 'no such ability', String(l));
      reset(); start(); put(C['Kasmina, Enigma Sage'], 1); b = pwk('Elspeth, Storm Slayer'); l = await use(b, /^\+2:.*Scry/i, '');
      ok('...and my planeswalker does not get it from an opponent\'s Kasmina', l === 'no such ability', String(l));
      // -8
      reset(); start(); a = pwk('Kasmina, Enigma Sage'); b = pwk('Elspeth, Storm Slayer'); b.counters.loyalty = 9; lib(0).splice(5, 0, inst(ri, 0)); lib(0).splice(9, 0, inst(wi, 0)); n0 = lib(0).length; l2 = life(0); i0 = mark();
      await use(b, /^−8:/, ''); await settle();
      ok('Elspeth with Kasmina -8: finds the WHITE instant (shares a colour with ELSPETH), exiles it, casts it free (+3 life, then it is in the graveyard)', life(0) === l2 + 3 && P(0).z.graveyard.some(q => q.card.name === 'Test White Instant') && loyOf(b) === 1 && !bad(i0), life(0) + ' ' + names(0, 'graveyard') + ' ' + loyOf(b) + ' ' + sayLog(6));
      ok('...the red sorcery stays in the library, the library lost exactly one card', lib(0).some(q => q.card.name === 'Test Red Sorcery') && lib(0).length === n0 - 1 && !P(0).z.exile.some(q => q.card.name === 'Test White Instant'), lib(0).length + '/' + n0 + ' exile ' + names(0, 'exile'));
      reset(); start(); a = pwk('Kasmina, Enigma Sage'); a.counters.loyalty = 9; lib(0).splice(5, 0, inst(ri, 0)); lib(0).splice(9, 0, inst(wi, 0)); lib(0).splice(3, 0, inst(ui, 0)); l2 = life(0); i0 = mark();
      await use(a, /^−8:/, ''); await settle();
      ok('Kasmina herself -8: shares a colour with Kasmina (green/blue): the blue sorcery, +2 life', life(0) === l2 + 2 && P(0).z.graveyard.some(q => q.card.name === 'Test Blue Sorcery') && !bad(i0), life(0) + ' ' + names(0, 'graveyard') + ' ' + sayLog(6));
      reset(); start(); a = pwk('Kasmina, Enigma Sage'); a.counters.loyalty = 9; lib(0).splice(3, 0, inst(ui, 0)); l2 = life(0); yes = false;
      await use(a, /^−8:/, ''); await settle(); yes = true;
      ok('...if I decline to cast it, the card stays in exile ("you MAY cast")', life(0) === l2 && P(0).z.exile.some(q => q.card.name === 'Test Blue Sorcery'), life(0) + ' ' + names(0, 'exile'));
      reset(); start(); b = pwk('Elspeth, Storm Slayer'); a = pwk('Kasmina, Enigma Sage'); b.counters.loyalty = 9; lib(0).splice(5, 0, inst(ri, 0)); lib(0).splice(9, 0, inst(ui, 0)); n0 = lib(0).length; l2 = life(0);
      await use(b, /^−8:/, ''); await settle();
      ok('Elspeth (white) with only a red and a blue card around: finds nothing, still pays -8, nothing cast', life(0) === l2 && lib(0).length === n0 && loyOf(b) === 1, life(0) + ' ' + lib(0).length + '/' + n0 + ' ' + loyOf(b));
      ok('The audit has nothing left unread on Kasmina', unread(C['Kasmina, Enigma Sage']) === '', unread(C['Kasmina, Enigma Sage']));
    });

    // =================== Ichormoon Gauntlet ===================
    await sec('gauntlet', async () => {
      let i0;
      reset(); start(); put(C['Ichormoon Gauntlet'], 0); a = pwk('Elspeth, Storm Slayer'); b = put(bear, 0); cur(b).x.counters['+1/+1'] = 1; i0 = mark(); l = await use(a, /^0: Proliferate/i, ''); await settle();
      ok('Gauntlet: my planeswalker has "[0]: Proliferate": Bear\'s counter 1 -> 2, Elspeth 5 -> 6 (her own loyalty counted too)', l !== 'no such ability' && cur(b).x.counters['+1/+1'] === 2 && loyOf(a) === 6 && !bad(i0), l + ' ' + ctrs(b) + ' ' + loyOf(a) + ' ' + sayLog(3));
      reset(); start(); put(C['Ichormoon Gauntlet'], 0); a = pwk('Elspeth, Storm Slayer'); a.counters.loyalty = 14; n0 = G.turn; i0 = mark(); await use(a, /^−12:/, ''); await settle();
      ok('Gauntlet -12: "Take an extra turn after this one" (Elspeth 14 -> 2), nothing by hand', loyOf(a) === 2 && /extra turn/i.test(sayLog(6)) && !bad(i0), loyOf(a) + ' ' + sayLog(5));
      await turn(); const act1 = G.active, t1 = G.turn; await turn(); const act2 = G.active;
      ok('...the turn after this one is MINE again (the extra turn); the one after that is the opponent\'s', act1 === 0 && act2 === 1, 'active ' + act1 + ' (turn ' + t1 + ') then ' + act2);
      reset(); start(); put(C['Ichormoon Gauntlet'], 0); a = pwk('Elspeth, Storm Slayer'); a.counters.loyalty = 11; l = await use(a, /^−12:/, '');
      ok('...-12 needs 12 loyalty (11: refused)', l === 'refused' && loyOf(a) === 11, l);
      reset(); start(); a = pwk('Elspeth, Storm Slayer'); l = await use(a, /^0: Proliferate/i, '');
      ok('Without Gauntlet no such ability', l === 'no such ability', String(l));
      reset(); start(); put(C['Ichormoon Gauntlet'], 1); a = pwk('Elspeth, Storm Slayer'); l = await use(a, /^0: Proliferate/i, '');
      ok('...nor from an opponent\'s Gauntlet', l === 'no such ability', String(l));
      // the spell trigger
      reset(); start(); put(C['Ichormoon Gauntlet'], 0); b = put(bear, 0); cur(b).x.counters['+1/+1'] = 1; want = [{ uid: b.uid }]; i0 = mark(); await cast(heal, 0, 'W'); await settle();
      ok('Gauntlet: a noncreature spell: a +1/+1 counter on the Bear gets one more (1 -> 2); the spell still resolves (+3 life); nothing by hand', cur(b).x.counters['+1/+1'] === 2 && life(0) === 43 && !bad(i0), ctrs(b) + ' ' + life(0) + ' ' + bad(i0));
      reset(); start(); put(C['Ichormoon Gauntlet'], 0); a = pwk('Elspeth, Storm Slayer'); want = [{ uid: a.uid }]; await cast(heal, 0, 'W'); await settle();
      ok('...on a planeswalker: a loyalty counter (5 -> 6)', loyOf(a) === 6, loyOf(a));
      reset(); start(); put(C['Ichormoon Gauntlet'], 0); b = put(bear, 0); cur(b).x.counters['+1/+1'] = 1; cur(b).x.counters.charge = 2; want = [{ uid: b.uid }]; optPick = 0; await cast(heal, 0, 'W'); await settle(); const first = ctrs(b);
      const kindsAsked = asked.find(q => /choose a kind of counter/.test(q)) || '';
      reset(); start(); put(C['Ichormoon Gauntlet'], 0); b = put(bear, 0); cur(b).x.counters['+1/+1'] = 1; cur(b).x.counters.charge = 2; want = [{ uid: b.uid }]; optPick = 1; await cast(heal, 0, 'W'); await settle();
      ok('...with two kinds of counter on it I choose the kind: option 1 and option 2 grow different kinds, one each, the other stays', /choose a kind/.test(kindsAsked) && first !== ctrs(b) && [first, ctrs(b)].every(s => s === '{"+1/+1":2,"charge":2}' || s === '{"+1/+1":1,"charge":3}'), first + ' vs ' + ctrs(b) + ' ' + kindsAsked);
      reset(); start(); put(C['Ichormoon Gauntlet'], 0); b = put(bear, 0); cur(b).x.counters['+1/+1'] = 1; want = [{ uid: b.uid }]; a = await cast(bear, 0, 'GC'); await settle();
      ok('...a creature spell does not trigger it', cur(b).x.counters['+1/+1'] === 1, ctrs(b));
      reset(); start(); put(C['Ichormoon Gauntlet'], 0); y = put(beast, 1); y.counters.charge = 1; want = [{ uid: y.uid }]; await cast(heal, 0, 'W'); await settle();
      ok('...it can target an opponent\'s permanent too (a charge counter 1 -> 2)', cur(y).x.counters.charge === 2, ctrs(y));
      reset(); start(); put(C['Ichormoon Gauntlet'], 0); y = put(beast, 1); want = [{ uid: y.uid }]; i0 = mark(); await cast(heal, 0, 'W'); await settle();
      ok('...a target without any counter: nothing is added and nothing is left by hand', !Object.values(cur(y).x.counters || {}).some(v => v > 0) && !bad(i0) && life(0) === 43, ctrs(y) + ' ' + bad(i0));
      reset(); start(); put(C['Ichormoon Gauntlet'], 1); b = put(bear, 0); cur(b).x.counters['+1/+1'] = 1; want = [{ uid: b.uid }]; await cast(heal, 0, 'W'); await settle();
      ok('...an opponent\'s Gauntlet does not react to MY spells', cur(b).x.counters['+1/+1'] === 1, ctrs(b));
      reset(); start(); put(C['Ichormoon Gauntlet'], 0); put(C['Doubling Season'], 0); b = put(bear, 0); cur(b).x.counters['+1/+1'] = 1; want = [{ uid: b.uid }]; await cast(heal, 0, 'W'); await settle();
      ok('With Doubling Season the additional counter doubles (1 -> 3)', cur(b).x.counters['+1/+1'] === 3, ctrs(b));
      ok('The audit has nothing left unread on Ichormoon Gauntlet and its trigger is watched', unread(C['Ichormoon Gauntlet']) === '' && trigLines(C['Ichormoon Gauntlet']).filter(isTrigLine).every(trigWatched), unread(C['Ichormoon Gauntlet']));
    });

    // =================== Saheeli, Sublime Artificer ===================
    await sec('saheeli', async () => {
      let i0;
      reset(); start(); put(C['Saheeli, Sublime Artificer'], 0); i0 = mark(); await cast(heal, 0, 'W'); await settle();
      const sv = P(0).z.battlefield.filter(q => q.token && /Servo/.test(q.card.name));
      ok('Saheeli: a noncreature spell makes a 1/1 colorless Servo artifact creature token', sv.length === 1 && P2(sv[0]) === '1/1' && /Artifact/.test(sv[0].card.type) && /Creature/.test(sv[0].card.type) && colorsOf(sv[0].card).size === 0 && !bad(i0), sv.length + ' ' + (sv[0] ? P2(sv[0]) + ' ' + sv[0].card.type : '') + ' ' + sayLog(4));
      await cast(bear, 0, 'GC'); await settle();
      ok('...a creature spell does not', P(0).z.battlefield.filter(q => q.token && /Servo/.test(q.card.name)).length === 1, '');
      reset(); start(); put(C['Saheeli, Sublime Artificer'], 1); await cast(heal, 0, 'W'); await settle();
      ok('...an opponent\'s Saheeli does not react to MY spells', toks(0, /Servo/) === 0 && toks(1, /Servo/) === 0, toks(0, /Servo/) + '/' + toks(1, /Servo/));
      reset(); start(); put(C['Saheeli, Sublime Artificer'], 0); await cast(C['Elspeth, Knight-Errant'], 0, 'CCCWW'); await settle();
      ok('...a planeswalker spell is a noncreature spell: a Servo', toks(0, /Servo/) === 1, String(toks(0, /Servo/)));
      reset(); start(); a = pwk('Saheeli, Sublime Artificer'); b = put(C['Sol Ring'], 0); c = put(elf, 0); want = [{ uid: b.uid }, { uid: c.uid }]; i0 = mark(); await use(a, /^−2:/, ''); await settle();
      ok('Saheeli -2: Sol Ring becomes a copy of Llanowar Elves until end of turn: a 1/1 Llanowar Elves, an artifact creature; loyalty 5 -> 3', cur(b).x.card.name === 'Llanowar Elves' && /Artifact/.test(typeOf(cur(b).x)) && /Creature/.test(typeOf(cur(b).x)) && P2(b) === '1/1' && loyOf(a) === 3 && !bad(i0), cur(b).x.card.name + ' ' + typeOf(cur(b).x) + ' ' + loyOf(a) + ' ' + bad(i0));
      ok('...the Elves itself is not changed', cur(c).x.card.name === 'Llanowar Elves' && !/Artifact/.test(typeOf(cur(c).x)), typeOf(cur(c).x));
      await turn(); await turn();
      ok('...and is Sol Ring again afterwards (an artifact, not a creature)', cur(b).x.card.name === 'Sol Ring' && !/Creature/.test(typeOf(cur(b).x)), cur(b).x.card.name + ' ' + typeOf(cur(b).x));
      reset(); start(); a = pwk('Saheeli, Sublime Artificer'); b = put(C['Sol Ring'], 0); y = put(C['Arcane Signet'], 0); want = [{ uid: b.uid }, { uid: y.uid }]; await use(a, /^−2:/, ''); await settle();
      ok('Saheeli -2 can copy another ARTIFACT too: Sol Ring becomes Arcane Signet', cur(b).x.card.name === 'Arcane Signet', cur(b).x.card.name);
      reset(); start(); a = pwk('Saheeli, Sublime Artificer'); c = put(elf, 0); l = await use(a, /^−2:/, '');
      ok('Saheeli -2 without an artifact of mine: no target, nothing paid', loyOf(a) === 5 && cur(c).x.card.name === 'Llanowar Elves', l + ' ' + loyOf(a));
      ok('The audit has nothing left unread on Saheeli', unread(C['Saheeli, Sublime Artificer']) === '', unread(C['Saheeli, Sublime Artificer']));
    });

    // =================== Spark Double ===================
    await sec('sparkdouble', async () => {
      let i0;
      reset(); start(); b = pwk('Elspeth, Storm Slayer'); optPick = 0; i0 = mark(); a = await cast(C['Spark Double'], 0, 'CCCU'); await settle();
      const sd = P(0).z.battlefield.filter(q => q.uid !== b.uid && q.card.name === 'Elspeth, Storm Slayer');
      ok('Spark Double copying my Elspeth: a second Elspeth with 6 loyalty (5 + 1 additional); the original stays at 5; not legendary, so both stay', sd.length === 1 && loyOf(sd[0]) === 6 && where(b) === 'battlefield' && loyOf(b) === 5 && !/Legendary/.test(typeOf(sd[0])) && !bad(i0), sd.length + ' ' + (sd[0] ? loyOf(sd[0]) + ' ' + typeOf(sd[0]) : '') + ' ' + where(b) + ' ' + bad(i0));
      if (sd[0]) { l = await use(sd[0], /Create a 1\/1/i, ''); await settle(); ok('...and the copy works as a planeswalker (+1: Soldiers, 6 -> 7)', loyOf(sd[0]) === 7 && toks(0, /Soldier/) >= 1, loyOf(sd[0]) + ' ' + toks(0, /Soldier/)); }
      reset(); start(); b = put(bear, 0); cur(b).x.counters['+1/+1'] = 2; optPick = 0; a = await cast(C['Spark Double'], 0, 'CCCU'); await settle();
      const sd2 = P(0).z.battlefield.filter(q => q.uid !== b.uid && q.card.name === 'Grizzly Bears');
      ok('Spark Double copying a Bear that has two counters: a 3/3 Bear (2/2 + one additional +1/+1 counter; the counters are not copied)', sd2.length === 1 && P2(sd2[0]) === '3/3' && (sd2[0].counters['+1/+1'] || 0) === 1, sd2.length + ' ' + (sd2[0] ? P2(sd2[0]) : ''));
      reset(); start(); b = put(C['Carth the Lion'], 0); optPick = 0; a = await cast(C['Spark Double'], 0, 'CCCU'); await settle();
      ok('Spark Double copying a legendary creature: both Carths stay (the copy is not legendary), the copy is a 4/6', bf(0, 'Carth the Lion').length === 2 && bf(0, 'Carth the Lion').some(q => P2(q) === '4/6'), bf(0, 'Carth the Lion').length + ' ' + bf(0, 'Carth the Lion').map(P2).join());
      reset(); start(); b = put(bear, 0); optPick = 1; yes = false; a = await cast(C['Spark Double'], 0, 'CCCU'); await settle(); yes = true;
      ok('Declining the copy: a 0/0 Spark Double dies', where(a) === 'graveyard', where(a) + ' ' + asked.join('|'));
      reset(); start(); put(bear, 1); a = await cast(C['Spark Double'], 0, 'CCCU'); await settle();
      ok('Only MY creatures and planeswalkers can be copied (an opponent\'s Bear is not a choice): it dies as a 0/0', where(a) === 'graveyard' && bf(0, 'Grizzly Bears').length === 0, where(a) + ' ' + sayLog(3));
      ok('The audit has nothing left unread on Spark Double', unread(C['Spark Double']) === '', unread(C['Spark Double']));
    });
    // =================== Tomik ===================
    await sec('tomik', async () => {
      reset(); start(); put(C['Tomik, Orzhov Lawmage'], 0); b = pwk('Elspeth, Storm Slayer'); G.active = 1; G.phase = 'attack';
      const t1 = put(bear, 1), t2 = put(bear, 1), t3 = put(bear, 1);
      await toggleAttack(cur(t1).x, 1, 'pw:' + b.uid); await toggleAttack(cur(t2).x, 1, 'pw:' + b.uid);
      ok('Tomik: only ONE creature can attack my Elspeth each combat (the second is refused)', cur(t1).x.atkP === 0 && cur(t2).x.atkP == null, cur(t1).x.atkP + ' ' + cur(t2).x.atkP);
      await toggleAttack(cur(t3).x, 1, 0);
      ok('...another creature can still attack me (the player)', cur(t3).x.atkP === 0, String(cur(t3).x.atkP));
      await toggleAttack(cur(t1).x, 1, 0); await toggleAttack(cur(t2).x, 1, 'pw:' + b.uid);
      ok('...once the first attacker no longer attacks the planeswalker, another may', cur(t1).x.atkP == null && cur(t2).x.atkP === 0 && cur(t2).x.atkPW === b.uid, cur(t1).x.atkP + ' ' + cur(t2).x.atkP);
      reset(); start(); put(C['Tomik, Orzhov Lawmage'], 0); b = pwk('Elspeth, Storm Slayer'); c = pwk('Garruk Wildspeaker'); G.active = 1; G.phase = 'attack'; const w1 = put(bear, 1), w2 = put(bear, 1);
      await toggleAttack(cur(w1).x, 1, 'pw:' + b.uid); await toggleAttack(cur(w2).x, 1, 'pw:' + c.uid);
      ok('...one creature at each of two planeswalkers is fine', cur(w1).x.atkPW === b.uid && cur(w2).x.atkPW === c.uid, cur(w1).x.atkPW + ' ' + cur(w2).x.atkPW);
      reset(); start(); b = pwk('Elspeth, Storm Slayer'); G.active = 1; G.phase = 'attack'; const u1 = put(bear, 1), u2 = put(bear, 1);
      await toggleAttack(cur(u1).x, 1, 'pw:' + b.uid); await toggleAttack(cur(u2).x, 1, 'pw:' + b.uid);
      ok('Without Tomik two creatures can attack the same planeswalker', cur(u1).x.atkP === 0 && cur(u2).x.atkP === 0, cur(u1).x.atkP + ' ' + cur(u2).x.atkP);
      reset(); start(); put(C['Tomik, Orzhov Lawmage'], 1); b = pwk('Elspeth, Storm Slayer'); G.active = 1; G.phase = 'attack'; const v1 = put(bear, 1), v2 = put(bear, 1);
      await toggleAttack(cur(v1).x, 1, 'pw:' + b.uid); await toggleAttack(cur(v2).x, 1, 'pw:' + b.uid);
      ok('An opponent\'s Tomik does not protect MY planeswalker', cur(v1).x.atkP === 0 && cur(v2).x.atkP === 0, cur(v1).x.atkP + ' ' + cur(v2).x.atkP);
      reset(); start(); put(C['Tomik, Orzhov Lawmage'], 0); y = put(ow, 1); y.counters.loyalty = 5; G.active = 0; G.phase = 'attack'; const x1 = put(bear, 0), x2 = put(bear, 0);
      await toggleAttack(cur(x1).x, 0, 'pw:' + y.uid); await toggleAttack(cur(x2).x, 0, 'pw:' + y.uid);
      ok('...and MY Tomik does not limit my attacks on an opponent\'s planeswalker', cur(x1).x.atkP === 1 && cur(x2).x.atkP === 1, cur(x1).x.atkP + ' ' + cur(x2).x.atkP);
      reset(); start(); a = put(C['Tomik, Orzhov Lawmage'], 0); b = put(bear, 0); cur(b).x.counters['+1/+1'] = 1; c = put(elf, 0); want = [{ uid: b.uid }]; await use(a, /^\{T\}:/, ''); await settle();
      ok('Tomik {T}: the creature with a +1/+1 counter gains flying until end of turn; Tomik is tapped', kwOf(b).has('flying') && cur(a).x.tapped, [...kwOf(b)].join() + ' ' + cur(a).x.tapped);
      await turn(); await turn();
      ok('...only until end of turn', !kwOf(b).has('flying'), [...kwOf(b)].join());
      reset(); start(); a = put(C['Tomik, Orzhov Lawmage'], 0); c = put(elf, 0); want = [{ uid: c.uid }]; await use(a, /^\{T\}:/, ''); await settle();
      ok('...a creature without a +1/+1 counter is not a legal target (no flying, Tomik untapped)', !kwOf(c).has('flying') && !cur(a).x.tapped, [...kwOf(c)].join());
      ok('The audit has nothing left unread on Tomik', unread(C['Tomik, Orzhov Lawmage']) === '', unread(C['Tomik, Orzhov Lawmage']));
    });

    // =================== Sphere of Safety ===================
    await sec('sphere', async () => {
      reset(); start(); put(C['Sphere of Safety'], 0); put(ench, 0); G.active = 1; G.phase = 'attack'; const s1 = put(bear, 1), s2 = put(bear, 1);
      P(1).pool = null; await toggleAttack(cur(s1).x, 1, 0);
      ok('Sphere of Safety (it and 1 more enchantment: X = 2): an attacker without mana can not attack me', cur(s1).x.atkP == null, String(cur(s1).x.atkP));
      mana(1, 'CCCC'); await toggleAttack(cur(s1).x, 1, 0); await toggleAttack(cur(s2).x, 1, 0);
      ok('...with {4} two creatures can attack ({2} each); the mana is used up', cur(s1).x.atkP === 0 && cur(s2).x.atkP === 0 && left(1) === 0, cur(s1).x.atkP + ' ' + cur(s2).x.atkP + ' left ' + left(1) + ' ' + sayLog(3));
      reset(); start(); put(C['Sphere of Safety'], 0); put(ench, 0); put(ench, 0); b = pwk('Elspeth, Storm Slayer'); G.active = 1; G.phase = 'attack'; const s3 = put(bear, 1); P(1).pool = null; mana(1, 'CC');
      await toggleAttack(cur(s3).x, 1, 'pw:' + b.uid);
      ok('3 enchantments, X = 3: {3} is needed to attack my planeswalker; {2} is not enough', cur(s3).x.atkP == null && left(1) === 2, cur(s3).x.atkP + ' left ' + left(1));
      mana(1, 'C'); await toggleAttack(cur(s3).x, 1, 'pw:' + b.uid);
      ok('...with {3} it attacks the planeswalker', cur(s3).x.atkP === 0 && left(1) === 0, cur(s3).x.atkP + ' left ' + left(1));
      reset(); start(); put(C['Sphere of Safety'], 1); G.active = 1; G.phase = 'attack'; const s4 = put(bear, 1); P(1).pool = null; await toggleAttack(cur(s4).x, 1, 0);
      ok('An opponent\'s Sphere does not tax its own controller\'s attacks on me', cur(s4).x.atkP === 0, String(cur(s4).x.atkP));
      reset(); start(3); put(C['Sphere of Safety'], 0); G.active = 1; G.phase = 'attack'; const s5 = put(bear, 1); P(1).pool = null; await toggleAttack(cur(s5).x, 1, 2);
      ok('...and attacking the THIRD player (who has no Sphere) costs nothing', cur(s5).x.atkP === 2, String(cur(s5).x.atkP));
      ok('The audit has nothing left unread on Sphere of Safety', unread(C['Sphere of Safety']) === '', unread(C['Sphere of Safety']));
    });

    // =================== Shalai ===================
    await sec('shalai', async () => {
      reset(); start(); put(C['Shalai, Voice of Plenty'], 0); a = put(bear, 0); b = pwk('Elspeth, Storm Slayer'); seenC.length = 0;
      ok('Shalai: another creature and a planeswalker have hexproof, Shalai herself does not', kwOf(a).has('hexproof') && kwOf(b).has('hexproof') && !kwOf(bf(0, 'Shalai, Voice of Plenty')[0]).has('hexproof'), [...kwOf(a)].join() + '|' + [...kwOf(b)].join() + '|' + [...kwOf(bf(0, 'Shalai, Voice of Plenty')[0])].join());
      seenC.length = 0; await oppBolt({ p: 0 });
      ok('Shalai: I (the player) have hexproof: an opponent\'s Bolt can not target me (life stays 40)', life(0) === 40 && !seenC.some(cs => cs.some(q => q.k === 'player' && q.p === 0)), life(0));
      seenC.length = 0; await oppBolt({ uid: b.uid });
      ok('...nor my planeswalker', loyOf(b) === 5 && !seenC.some(cs => cs.some(q => q.uid === b.uid)), loyOf(b));
      seenC.length = 0; await oppBolt({ uid: a.uid });
      ok('...nor my other creatures', where(a) === 'battlefield' && !seenC.some(cs => cs.some(q => q.uid === a.uid)), where(a));
      seenC.length = 0; const sh = bf(0, 'Shalai, Voice of Plenty')[0]; await oppBolt({ uid: sh.uid });
      ok('...but Shalai herself can be targeted (3 damage on a 3/4)', seenC.some(cs => cs.some(q => q.uid === sh.uid)) && (cur(sh).x.dmg || 0) === 3, 'dmg ' + cur(sh).x.dmg);
      reset(); start(); put(C['Shalai, Voice of Plenty'], 1); seenC.length = 0; await oppBolt({ p: 0 }, 1);
      ok('An opponent\'s Shalai gives ME nothing (I can be targeted, 40 -> 37)', life(0) === 37, String(life(0)));
      reset(); start(); a = put(C['Shalai, Voice of Plenty'], 0); b = put(bear, 0); c = put(elf, 1); await use(a, /^\{4\}\{G\}\{G\}:/, 'CCCCGG'); await settle();
      ok('Shalai {4}{G}{G}: a +1/+1 counter on each creature I control (Shalai, Bear), none on the opponent\'s Elf', cur(a).x.counters['+1/+1'] === 1 && cur(b).x.counters['+1/+1'] === 1 && !(cur(c).x.counters['+1/+1']), ctrs(a) + ctrs(b) + ctrs(c));
      ok('The audit has nothing left unread on Shalai', unread(C['Shalai, Voice of Plenty']) === '', unread(C['Shalai, Voice of Plenty']));
    });

    // =================== Liliana the Faultless ===================
    await sec('liliana', async () => {
      reset(); start(); a = put(C['Liliana the Faultless'], 0); l2 = life(0); await cast(bear, 0, 'GC'); await settle();
      ok('Liliana the Faultless: another creature enters under my control: gain 1', life(0) === l2 + 1, life(0) + ' ' + sayLog(3));
      l2 = life(0); await cast(C['Elspeth, Knight-Errant'], 0, 'CCCWW'); await settle();
      ok('...a planeswalker too (+1)', life(0) === l2 + 1, life(0) + ' ' + sayLog(3));
      l2 = life(0); G.active = 1; await cast(bear, 1, 'GC'); await settle(); G.active = 0;
      ok('...not an opponent\'s creature (the opponent casts a Bear: it enters under THEIR control, I gain nothing)', bf(1, 'Grizzly Bears').length === 1 && life(0) === l2, bf(1, 'Grizzly Bears').length + ' ' + life(0));
      reset(); start(); put(C['Liliana the Faultless'], 0); l2 = life(0); b = pwk('Elspeth, Storm Slayer'); l2 = life(0); await use(b, /Create a 1\/1/i, ''); await settle();
      ok('...each token that enters counts: Elspeth +1 (two Soldiers with her own doubling) is +2 life', life(0) === l2 + 2, life(0) - l2 + ' ' + sayLog(4));
      reset(); start(); l2 = life(0); a = await cast(C['Liliana the Faultless'], 0, 'CW'); await settle();
      ok('Liliana herself entering gives nothing ("another")', life(0) === l2, String(life(0)));
      reset(); start(); a = put(C['Liliana the Faultless'], 0); b = put(bear, 0); give(land, 0); n0 = hand(0); want = [{ uid: b.uid }]; await use(a, /^\{1\}, \{T\}, Discard/, 'C'); await settle();
      ok('Liliana {1},{T}, discard a card: the Bear gains hexproof until end of turn; a card was discarded; she is tapped', kwOf(b).has('hexproof') && hand(0) === n0 - 1 && cur(a).x.tapped, [...kwOf(b)].join() + ' hand ' + hand(0) + ' ' + sayLog(4));
      reset(); start(); a = put(C['Liliana the Faultless'], 0); give(land, 0); n0 = hand(0); want = [{ uid: a.uid }]; l = await use(a, /^\{1\}, \{T\}, Discard/, 'C'); await settle();
      ok('...she can not target herself ("another"): with no other creature or planeswalker it is not used (no hexproof, still untapped, card kept)', !kwOf(a).has('hexproof') && !cur(a).x.tapped && hand(0) === n0, [...kwOf(a)].join() + ' ' + l + ' ' + hand(0));
      reset(); start(); a = put(C['Liliana the Faultless'], 0); b = pwk('Elspeth, Storm Slayer'); give(land, 0); want = [{ uid: b.uid }]; await use(a, /^\{1\}, \{T\}, Discard/, 'C'); await settle();
      ok('...it can be a planeswalker (Elspeth gains hexproof)', kwOf(b).has('hexproof'), [...kwOf(b)].join());
      reset(); start(); a = put(C['Liliana the Faultless'], 0); b = put(bear, 0); l = await use(a, /^\{1\}, \{T\}, Discard/, 'C');
      ok('...with no card in hand to discard, it can not be used', l === 'refused' && !kwOf(b).has('hexproof'), String(l));
      ok('The audit has nothing left unread on Liliana the Faultless', unread(C['Liliana the Faultless']) === '', unread(C['Liliana the Faultless']));
    });

    // =================== Brokers Ascendancy ===================
    await sec('brokers', async () => {
      let i0;
      reset(); start(); put(C['Brokers Ascendancy'], 0); a = put(bear, 0); c = put(elf, 1); b = pwk('Elspeth, Storm Slayer'); y = put(ow, 1); y.counters.loyalty = 5; i0 = mark(); await turn();
      ok('Brokers Ascendancy: at my end step a +1/+1 counter on each creature I control and a loyalty counter on each planeswalker I control (Bear 1, Elspeth 6); the opponent\'s untouched; nothing by hand', cur(a).x.counters['+1/+1'] === 1 && loyOf(b) === 6 && !(cur(c).x.counters['+1/+1']) && loy(y) === 5 && !bad(i0), ctrs(a) + ' ' + loyOf(b) + ' ' + loy(y) + ' ' + bad(i0));
      reset(); start(); put(C['Brokers Ascendancy'], 1); a = put(bear, 0); b = pwk('Elspeth, Storm Slayer'); await turn();
      ok('...an opponent\'s Brokers Ascendancy does nothing at MY end step', !(cur(a).x.counters['+1/+1']) && loyOf(b) === 5, ctrs(a) + ' ' + loyOf(b));
      reset(); start(); put(C['Brokers Ascendancy'], 0); a = put(bear, 0); await turn();
      ok('...with no planeswalker only the creatures get a counter', cur(a).x.counters['+1/+1'] === 1, ctrs(a));
      ok('The audit has nothing left unread on Brokers Ascendancy and its trigger is watched', unread(C['Brokers Ascendancy']) === '' && trigLines(C['Brokers Ascendancy']).filter(isTrigLine).every(trigWatched), unread(C['Brokers Ascendancy']));
    });

    // =================== Mutational Advantage ===================
    await sec('mutational', async () => {
      reset(); start(); a = put(bear, 0); cur(a).x.counters['+1/+1'] = 1; c = put(elf, 0); b = pwk('Elspeth, Storm Slayer'); await cast(C['Mutational Advantage'], 0, 'CGU'); await settle();
      ok('Mutational Advantage: permanents with counters (Bear, Elspeth) gain hexproof and indestructible; the Elf (no counters) does not', kwOf(a).has('hexproof') && kwOf(a).has('indestructible') && kwOf(b).has('hexproof') && kwOf(b).has('indestructible') && !kwOf(c).has('hexproof') && !kwOf(c).has('indestructible'), [...kwOf(a)].join() + '|' + [...kwOf(b)].join() + '|' + [...kwOf(c)].join());
      ok('...and it proliferates (Bear 1 -> 2, Elspeth 5 -> 6)', cur(a).x.counters['+1/+1'] === 2 && loyOf(b) === 6, ctrs(a) + ' ' + loyOf(b));
      await cast(C['Blasphemous Act'], 0, 'RRRRRRRRRRRRR'); await settle();
      ok('...damage to those permanents is prevented: a Blasphemous Act (13 to each creature) leaves the Bear without damage and kills the Elf', where(a) === 'battlefield' && (cur(a).x.dmg || 0) === 0 && where(c) === 'graveyard', where(a) + ' dmg ' + (cur(a) && cur(a).x ? cur(a).x.dmg : '') + ' ' + where(c));
      await turn(); await turn();
      ok('...until end of turn only', !kwOf(a).has('hexproof') && !kwOf(a).has('indestructible'), [...kwOf(a)].join());
      reset(); start(); a = put(bear, 0); cur(a).x.counters['+1/+1'] = 1; seenC.length = 0; await cast(C['Mutational Advantage'], 0, 'CGU'); await settle(); await oppBolt({ uid: a.uid });
      ok('...they can not be targeted by the opponent this turn', where(a) === 'battlefield' && !seenC.some(cs => cs.some(q => q.uid === a.uid)), where(a));
      ok('The audit has nothing left unread on Mutational Advantage', unread(C['Mutational Advantage']) === '', unread(C['Mutational Advantage']));
    });

  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
