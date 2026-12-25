// Tam, the Possibility, new list: dark/red/green planeswalkers and creatures (agent 3): every ability checked with an exact outcome (zone, counters, life, mana, damage, controller).
//   Professor Dellian Fel, Liliana Dreadhorde General, Vivien Monsters' Advocate, Chandra Acolyte of Flame, Sarkhan the Masterless (+1 / -3 / static),
//   Sarkhan Unbroken, Garruk Wildspeaker, Chandra Torch of Defiance, Oko Thief of Crowns, Vraska Golgari Queen, Ral Crackling Wit (incl. next to Sarkhan the Masterless),
//   Atraxa Praetors' Voice, Flux Channeler, Deepglow Skate.   Real cards (window.__real, handed in by with-cards.sh).
//   bash with-cards.sh deck-tam-dark-red-green.js 900000      (expected: 156 checks, all PASS; on the unpatched page 33 of them FAIL)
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

    // ---------------- helpers of this file ----------------
    let y, e;
    const sec = async (label, fn) => { try { await fn(); } catch (er) { out.push('FAIL ' + label + ' :: THREW ' + String(er && er.stack || er).slice(0, 500)); } };
    let noMore = false;
    const reset = () => { yes = true; optPick = 0; many = []; want = []; text = '0'; asked = []; toasts = []; cardPick = null; noMore = false; };
    pickTarget = async (t, cands) => { const w = want.shift(); if (!w && noMore) return null; return cands.find(c => w && (w.p != null && c.k === 'player' ? c.p === w.p : c.uid === w.uid)) || cands[0]; };
    let cardPick = null;
    pickCards = async (t, items, o) => { const hit = cardPick ? items.filter(i => cardPick.test(i.card.name)) : []; const use2 = hit.length ? hit : items; return use2.slice(0, Math.max(1, (o && o.need) || 1)).map(i => i.uid); };
    const bolt = RC('Lightning Bolt');
    const heal = mk('Test Heal', 'Instant', '{W}', 'You gain 3 life.', '', 1);
    const relic = mk('Test Relic', 'Artifact', '{1}', '', '', 1), ench = mk('Test Aura Thing', 'Enchantment', '{1}', '', '', 1);
    const vamp = mk('Test Vampire', 'Creature — Vampire', '{1}{B}', '', '2/2', 2);
    const drag = mk('Test Dragon', 'Creature — Dragon', '{4}{R}{R}', 'Flying', '4/4', 6), drag2 = mk('Test Whelp', 'Creature — Dragon', '{2}{R}', 'Flying', '2/2', 3);
    const ow = mk('Test Foe Walker', 'Legendary Planeswalker — Foe', '{3}', '', '', 3, { loy: '5' });
    const soldier = mk('Test Soldier', 'Creature — Soldier', '{1}{W}', '', '1/1', 2);
    Cards.add([heal, relic, ench, vamp, drag, drag2, ow, soldier]);
    const bf = (p, n) => P(p).z.battlefield.filter(y => y.card.name === n);
    const lib = p => P(p).z.library;
    const main = async () => { for (let i = 0; i < 8 && phase() !== 'main1'; i++) { nextPhase(); await settle(); await wait(30); } };
    const oppBeast = () => put(beast, 1);
    const emb = p => P(p).z.battlefield.filter(q => q.emblem).length;
    const playTop = async (x, pool) => { const f = findInst(x.uid); if (!topPlay(f.x, f.p)) return 'not playable'; return play(x, pool); };
    const CAF = 'Chandra, Acolyte of Flame', SKM = 'Sarkhan the Masterless', VIV = "Vivien, Monsters' Advocate";
    // like use(), but hands back what is in the mana pool afterwards (use() empties it)
    const usePool = async (x, re, pool = '') => { const f = findInst(x.uid), ab = abilitiesOf(f.zone === 'battlefield' ? cardNow(f.x) : f.x.card).find(a => a.zone === f.zone && re.test(a.label || a.effect || '')); if (!ab) return 'no such ability'; P(f.p).pool = null; mana(f.p, pool); await activate(f, ab); await wait(60); await settle(); const po = JSON.stringify(Object.fromEntries(Object.entries(P(f.p).pool || {}).filter(([, v]) => v))); P(f.p).pool = null; return po; };
    // ---------- Professor Dellian Fel ----------
    await sec('dellian', async () => {
      reset(); start(); b = pwk('Professor Dellian Fel'); const lf0 = life(0); await use(b, /You gain 3 life/i, ''); await settle();
      ok('Dellian +2: I gain exactly 3 life (40 -> 43), loyalty 5 -> 7', life(0) === lf0 + 3 && loyOf(b) === 7, life(0) + ' loy ' + loyOf(b) + ' ' + tell(3));
      reset(); start(); b = pwk('Professor Dellian Fel'); n0 = hand(0); const lf1 = life(0), ll = lib(0).length; await use(b, /You draw a card and lose 1 life/i, ''); await settle();
      ok('Dellian 0: draw one card and lose 1 life (hand +1, library -1, life 39), loyalty stays 5', hand(0) === n0 + 1 && lib(0).length === ll - 1 && life(0) === lf1 - 1 && loyOf(b) === 5, (hand(0) - n0) + ' ' + (ll - lib(0).length) + ' life ' + life(0) + ' loy ' + loyOf(b));
      reset(); start(); b = pwk('Professor Dellian Fel'); a = put(bear, 1); c = put(beast, 1); want = [{ uid: a.uid }]; await use(b, /Destroy target creature/i, ''); await settle();
      ok('Dellian -3: destroys the chosen creature only (Bear dies, Beast lives), loyalty 5 -> 2', where(a) === 'graveyard' && where(c) === 'battlefield' && loyOf(b) === 2, where(a) + ' ' + where(c) + ' loy ' + loyOf(b) + ' ' + tell(3));
      reset(); start(); b = pwk('Professor Dellian Fel'); a = put(bear, 0); want = [{ uid: a.uid }]; await use(b, /Destroy target creature/i, ''); await settle();
      ok('Dellian -3 may also target my own creature (it says target creature)', where(a) === 'graveyard', where(a));
      reset(); start(); b = pwk('Professor Dellian Fel'); l = await use(b, /emblem/i, ''); await settle();
      ok('Dellian -6 with only 5 loyalty is refused: no emblem, still 5', l === 'refused' && emb(0) === 0 && loyOf(b) === 5, l + ' ' + loyOf(b));
      reset(); start(3); b = pwk('Professor Dellian Fel'); b.counters.loyalty = 6; await use(b, /emblem/i, ''); await settle();
      ok('Dellian -6: I get the emblem and Dellian (0 loyalty) is gone', emb(0) === 1 && where(b) === 'graveyard', emb(0) + ' ' + where(b));
      want = [{ p: 2 }]; await cast(heal, 0, 'W'); await settle();
      ok('…emblem: gaining 3 life makes the TARGETED opponent (Cid) lose 3 (40 -> 37), the other opponent (Bob) loses nothing; I gain 3', life(2) === 37 && life(1) === 40 && life(0) === 43, life(0) + '/' + life(1) + '/' + life(2) + ' ' + tell(4));
      G.active = 1; P(1).life = 40; await cast(heal, 1, 'W'); await settle(); G.active = 0;
      ok('…an opponent gaining life does not set the emblem off', life(0) === 43 && life(2) === 37 && life(1) === 43, life(0) + '/' + life(1) + '/' + life(2));
      const lifelinker = mk('Test Lifelinker', 'Creature — Bat', '{1}{B}', 'Lifelink', '2/2', 2); Cards.add([lifelinker]);
      reset(); start(); b = pwk('Professor Dellian Fel'); b.counters.loyalty = 6; await use(b, /emblem/i, ''); await settle(); a = put(lifelinker, 0); want = [{ p: 1 }, { p: 1 }]; await attack2(0, [a], 1); await finish(); await settle();
      ok('…lifelink combat damage (2) is life gained too: Bob loses 2 from combat and 2 from the emblem (40 -> 36), I gain 2', life(1) === 36 && life(0) === 42, life(0) + '/' + life(1) + ' ' + tell(5));
    });

    // ---------- Liliana, Dreadhorde General ----------
    await sec('liliana-dg', async () => {
      reset(); start(); b = pwk('Liliana, Dreadhorde General'); a = put(bear, 0); want = [{ uid: a.uid }]; n0 = hand(0); await cast(bolt, 0, 'R'); await settle();
      ok('Liliana DG: my creature dies (Bolt) -> I draw a card', where(a) === 'graveyard' && hand(0) === n0 + 1, where(a) + ' ' + (hand(0) - n0) + ' ' + tell(4));
      reset(); start(); b = pwk('Liliana, Dreadhorde General'); a = put(bear, 1); want = [{ uid: a.uid }]; n0 = hand(0); await cast(bolt, 0, 'R'); await settle();
      ok('…their creature dying does not draw', where(a) === 'graveyard' && hand(0) === n0, where(a) + ' ' + (hand(0) - n0));
      reset(); start(); b = pwk('Liliana, Dreadhorde General'); put(bear, 0); put(elf, 0); put(beast, 0); put(bear, 1); n0 = hand(0); await cast(RC('Wrath of God'), 0, 'WWCC'); await settle();
      ok('…Wrath of God: three of my creatures die together: I draw three (theirs does not count)', hand(0) === n0 + 3 && P(0).z.battlefield.filter(q => isCreature(q)).length === 0, (hand(0) - n0) + ' ' + tell(4));
      reset(); start(); b = pwk('Liliana, Dreadhorde General'); await use(b, /Create a 2\/2 black Zombie/i, ''); await settle(); a = P(0).z.battlefield.find(q => q.token && /Zombie/.test(q.card.name));
      ok('Liliana +1: one 2/2 black Zombie creature token, loyalty 6 -> 7', toks(0, /Zombie/) === 1 && pw(a).join('/') === '2/2' && colorsOf(cur(a).x.card).has('B') && loyOf(b) === 7, toks(0, /Zombie/) + ' ' + pw(a).join('/') + ' loy ' + loyOf(b));
      n0 = hand(0); want = [{ uid: a.uid }]; await cast(bolt, 0, 'R'); await settle();
      ok('…a Zombie TOKEN dying also draws a card', hand(0) === n0 + 1 && toks(0, /Zombie/) === 0, (hand(0) - n0) + ' ' + toks(0, /Zombie/));
      // -4: each player sacrifices two creatures of their choice
      reset(); start(); b = pwk('Liliana, Dreadhorde General'); const mb = put(bear, 0), me = put(elf, 0), mv = put(vamp, 0), tb = put(beast, 1), tbe = put(bear, 1), ts = put(soldier, 1); n0 = hand(0);
      optPick = (t, opts) => { const i = opts.findIndex(o => /Grizzly|Llanowar|Soldier/.test(o)); return i < 0 ? 0 : i; };
      await use(b, /Each player sacrifices two creatures/i, ''); await settle();
      ok('Liliana -4: I keep only the Vampire (sacrificed the Bear and the Elf I chose); loyalty 6 -> 2', where(mv) === 'battlefield' && where(mb) === 'graveyard' && where(me) === 'graveyard' && loyOf(b) === 2, [where(mb), where(me), where(mv)].join() + ' loy ' + loyOf(b));
      ok('…the opponent sacrifices two of THEIR choice (Bear and Soldier) and keeps the Beast', where(tb) === 'battlefield' && where(tbe) === 'graveyard' && where(ts) === 'graveyard', [where(tb), where(tbe), where(ts)].join());
      ok('…and my two sacrificed creatures drew me two cards', hand(0) === n0 + 2, String(hand(0) - n0));
      reset(); start(); b = pwk('Liliana, Dreadhorde General'); a = put(bear, 0); c = put(beast, 1); await use(b, /Each player sacrifices two creatures/i, ''); await settle();
      ok('…a player with only one creature sacrifices that one (no error)', where(a) === 'graveyard' && where(c) === 'graveyard' && (window.__errs || []).length === 0, where(a) + ' ' + where(c) + ' ' + tell(5));
      reset(); start(3); b = pwk('Liliana, Dreadhorde General'); put(bear, 0); put(elf, 0); put(bear, 1); put(elf, 1); put(beast, 1); put(bear, 2); await use(b, /Each player sacrifices two creatures/i, ''); await settle();
      ok('…three players: each sacrifices two (Ann 0 left, Bob 1 left, Cid 0 left)', [0, 1, 2].map(i => P(i).z.battlefield.filter(q => isCreature(q)).length).join() === '0,1,0', [0, 1, 2].map(i => P(i).z.battlefield.filter(q => isCreature(q)).length).join());
    });
    await sec('liliana-9', async () => {
      const golem = mk('Test Golem', 'Artifact Creature — Golem', '{3}', '', '3/3', 3);
      const lnd = mk('Test Forest', 'Basic Land — Forest', '', '({T}: Add {G}.)');
      Cards.add([golem, lnd]);
      const types = p => P(p).z.battlefield.map(q => q.card.name + (q.token ? '(t)' : '')).sort().join(', ');
      reset(); start(); b = pwk('Liliana, Dreadhorde General'); b.counters.loyalty = 9;
      const o = { bear1: put(bear, 1), beast: put(beast, 1), relic: put(relic, 1), ench: put(ench, 1), fw: put(ow, 1), l1: put(lnd, 1), l2: put(lnd, 1), l3: put(lnd, 1), r2: put(relic, 1), e2: put(ench, 1) };
      const mine = put(bear, 0), myrelic = put(relic, 0);
      optPick = (t, opts) => { const i = opts.findIndex(q => /Beast/.test(q)); return i < 0 ? 0 : i; };       // keeps the Beast as the creature; the first one offered in every other list
      await use(b, /Each opponent chooses a permanent they control of each permanent type/i, ''); await settle();
      const left1 = P(1).z.battlefield;
      ok('Liliana -9: the opponent keeps exactly one creature (the Beast), one artifact, one enchantment, one land and the planeswalker: 5 permanents', left1.length === 5 && where(o.beast) === 'battlefield' && where(o.bear1) === 'graveyard' && where(o.fw) === 'battlefield' && left1.filter(q => /Land/.test(q.card.type)).length === 1 && left1.filter(q => q.card.name === 'Test Relic').length === 1 && left1.filter(q => q.card.name === 'Test Aura Thing').length === 1, types(1) + ' | ' + tell(4));
      ok('…the others went to the graveyard (not exile, not lost)', P(1).z.graveyard.length === 5, P(1).z.graveyard.length + ' ' + names(1, 'graveyard'));
      ok('…my own permanents are untouched (Bear, Relic, Liliana at 0 -> she goes to the graveyard as a cost)', where(mine) === 'battlefield' && where(myrelic) === 'battlefield' && where(b) === 'graveyard', where(mine) + ' ' + where(myrelic) + ' ' + where(b));
      // an artifact creature counts as both: choosing it once for creature leaves the artifact slot to something else
      reset(); start(); b = pwk('Liliana, Dreadhorde General'); b.counters.loyalty = 9; const g1 = put(golem, 1), r1 = put(relic, 1), c1 = put(bear, 1);
      optPick = (t, opts) => { const i = opts.findIndex(q => /Golem/.test(q)); return i < 0 ? 0 : i; };
      await use(b, /Each opponent chooses a permanent they control of each permanent type/i, ''); await settle();
      ok('Liliana -9 with an artifact creature: the Golem chosen for both artifact and creature stays, the Relic and the Bear are sacrificed', where(g1) === 'battlefield' && where(r1) === 'graveyard' && where(c1) === 'graveyard', [where(g1), where(r1), where(c1)].join() + ' ' + tell(4));
      reset(); start(); b = pwk('Liliana, Dreadhorde General'); b.counters.loyalty = 9; const g2 = put(golem, 1), r2 = put(relic, 1), c2 = put(bear, 1);
      optPick = (t, opts) => { const i = opts.findIndex(q => /Test Relic|Grizzly/.test(q)); return i < 0 ? 0 : i; };
      await use(b, /Each opponent chooses a permanent they control of each permanent type/i, ''); await settle();
      ok('…the opponent may choose the Relic as the artifact and the Bear as the creature: then the Golem is the one sacrificed', where(g2) === 'graveyard' && where(r2) === 'battlefield' && where(c2) === 'battlefield', [where(g2), where(r2), where(c2)].join());
      reset(); start(3); b = pwk('Liliana, Dreadhorde General'); b.counters.loyalty = 9; const q1 = put(bear, 1), q2 = put(elf, 1), q3 = put(bear, 2), q4 = put(beast, 2), q5 = put(land, 2); optPick = 0;
      await use(b, /Each opponent chooses a permanent they control of each permanent type/i, ''); await settle();
      ok('Liliana -9 in a three-player game: EACH opponent keeps one creature (and Cid his land)', P(1).z.battlefield.length === 1 && P(2).z.battlefield.length === 2, types(1) + ' | ' + types(2));
      reset(); start(); b = pwk('Liliana, Dreadhorde General'); b.counters.loyalty = 9; a = P(1).z.battlefield; put(bear, 1); await use(b, /Each opponent chooses a permanent they control of each permanent type/i, ''); await settle();
      ok('…an opponent with a single permanent loses nothing and nothing is "left by hand"', P(1).z.battlefield.length === 1 && !/by hand/i.test(tell(5)), types(1) + ' ' + tell(3));
    });
    // ---------- Vivien, Monsters' Advocate ----------
    await sec('vivien-ma', async () => {
      reset(); start(); b = pwk(VIV); a = give(bear, 0, 'library');
      ok('Vivien: I may look at the top card of my library any time (shown in my hand bar)', !!topCard(0) && topCard(0).x === cur(a).x, topCard(0) ? topCard(0).x.card.name : 'none');
      ok('…and I may cast CREATURE spells from the top: it is a playable card', !!topCard(0) && topCard(0).play === true, '');
      n0 = hand(0); const ll0 = lib(0).length; l = await playTop(a, 'CG'); await settle();
      ok('Vivien: a Bear on top of my library is cast from there (battlefield, library -1, hand unchanged, mana paid)', where(a) === 'battlefield' && lib(0).length === ll0 - 1 && hand(0) === n0 && l === 0, where(a) + ' lib ' + (ll0 - lib(0).length) + ' left ' + l + ' ' + tell(3));
      reset(); start(); b = pwk(VIV); a = give(C['Sol Ring'], 0, 'library'); l = await playTop(a, 'CCC'); await settle();
      ok('…a Sol Ring on top can NOT be cast (not a creature spell): it stays in the library', where(a) === 'library', where(a) + ' ' + tell(2));
      reset(); start(); b = pwk(VIV); a = give(land, 0, 'library'); l = await playTop(a, ''); await settle();
      ok('…a land on top can not be played from there', where(a) === 'library', where(a));
      reset(); start(); a = give(bear, 0, 'library'); l = await playTop(a, 'CG'); await settle();
      ok('…without Vivien a creature on top can not be cast', where(a) === 'library' && !topCard(0), where(a));
      reset(); start(); b = pwk(VIV, 1); a = give(bear, 0, 'library');
      ok('…an OPPONENT\'s Vivien lets me neither look at nor cast my own top card', !topCard(0), String(!!topCard(0)));
      ok('…but it lets her controller see HER OWN top card', (give(bear, 1, 'library'), !!topCard(1)), '');
      // +1
      for (const [i, kind] of [[0, 'reach'], [1, 'vigilance'], [2, 'trample']]) {
        reset(); start(); b = pwk(VIV); optPick = i; await use(b, /Create a 3\/3 green Beast/i, ''); await settle(); a = P(0).z.battlefield.find(q => q.token && /Beast/.test(q.card.name));
        ok('Vivien +1, I choose ' + kind + ': a 3/3 green Beast token with exactly one ' + kind + ' counter and ' + kind + '; loyalty 3 -> 4', !!a && pw(a).join('/') === '3/3' && colorsOf(cur(a).x.card).has('G') && ctrs(a) === JSON.stringify({ [kind]: 1 }) && kwOf(a).has(kind) && loyOf(b) === 4, a ? pw(a).join('/') + ' ' + ctrs(a) + ' ' + [...kwOf(a)].join() + ' loy ' + loyOf(b) + ' | ' + tell(3) : 'no token ' + tell(3));
        if (i === 0) ok('…(the game asked me which counter: three choices)', asked.length === 1 && /reach/i.test(asked[0]) && /vigilance/i.test(asked[0]) && /trample/i.test(asked[0]), asked.join(' / '));
      }
      reset(); start(); put(C['Elspeth, Storm Slayer'], 0); b = pwk(VIV); optPick = 2; await use(b, /Create a 3\/3 green Beast/i, ''); await settle();
      ok('Vivien +1 with Elspeth, Storm Slayer: two Beasts, EACH with its own trample counter', toks(0, /Beast/) === 2 && P(0).z.battlefield.filter(q => q.token && /Beast/.test(q.card.name) && q.counters.trample === 1).length === 2, toks(0, /Beast/) + ' ' + P(0).z.battlefield.filter(q => q.token).map(q => JSON.stringify(q.counters)).join());
      // -2
      reset(); start(); b = pwk(VIV); let w1 = give(bear, 0, 'library'), w2 = give(elf, 0, 'library'), w3 = give(drag2, 0, 'library'), w4 = give(drag, 0, 'library'), w5 = give(beast, 0, 'library'), w6 = give(C['Sol Ring'], 0, 'library');
      await use(b, /When you next cast a creature spell this turn/i, ''); await settle();
      ok('Vivien -2: nothing happens yet (loyalty 3 -> 1, no creature moved)', loyOf(b) === 1 && [w1, w2, w3, w4, w5].every(q => where(q) === 'library'), loyOf(b) + ' ' + [w1, w2, w3, w4, w5].map(where).join());
      a = await cast(beast, 0, 'CCCG'); await settle();
      ok('…when I cast Test Beast (mana value 4): I search for a creature with LESSER mana value and it goes onto the battlefield', where(a) === 'battlefield' && ['battlefield'].includes(where(w1)) + ['battlefield'].includes(where(w2)) + ['battlefield'].includes(where(w3)) === 1 && where(w4) === 'library' && where(w5) === 'library', [w1, w2, w3, w4, w5].map(where).join() + ' ' + tell(5));
      ok('…the Dragon (6) and the other 4-drop stay in the library; the library was shuffled and still holds the rest', lib(0).length >= 3 && where(a) === 'battlefield' && !/by hand/i.test(tell(8)), lib(0).length + ' ' + tell(5));
      const was = P(0).z.battlefield.length; a = await cast(bear, 0, 'CG'); await settle();
      ok('…it was only the NEXT creature spell: casting the Bear finds nothing more (one new permanent: the Bear)', P(0).z.battlefield.length === was + 1, (P(0).z.battlefield.length - was) + ' ' + tell(3));
      reset(); start(); b = pwk(VIV); w3 = give(drag2, 0, 'library'); w1 = give(bear, 0, 'library'); await use(b, /When you next cast a creature spell this turn/i, ''); await settle(); n0 = hand(0);
      await cast(heal, 0, 'W'); await settle();
      ok('Vivien -2: a noncreature spell (Test Heal) does not use it up', where(w1) === 'library' && where(w3) === 'library', where(w1) + where(w3));
      optPick = (t, opts) => { const i = opts.findIndex(q => /Whelp/.test(q)); return i < 0 ? 0 : i; }; cardPick = /Whelp/;
      a = await cast(beast, 0, 'CCCG'); await settle();
      ok('…then the Beast: I get to choose, and the Whelp (3) comes onto the battlefield, the Bear stays on the library', where(w3) === 'battlefield' && where(a) === 'battlefield' && where(w1) === 'library', where(w3) + ' ' + where(w1) + ' ' + where(a) + ' ' + tell(5));
      reset(); start(); b = pwk(VIV); w1 = give(bear, 0, 'library'); await use(b, /When you next cast a creature spell this turn/i, ''); await settle();
      a = give(beast, 1); G.active = 1; await play(a, 'CCCG'); await settle(); G.active = 0;
      ok('…an opponent casting a creature spell does not set it off', where(w1) === 'library' && where(a) === 'battlefield', where(w1) + ' ' + where(a));
      reset(); start(); b = pwk(VIV); w1 = give(bear, 0, 'library'); await use(b, /When you next cast a creature spell this turn/i, ''); await settle();
      await turn(); await turn(); await main(); a = await cast(beast, 0, 'CCCG'); await settle();
      ok('…and it is only "this turn": next turn a creature spell finds nothing (the Bear never reaches the battlefield)', where(w1) !== 'battlefield' && where(a) === 'battlefield', where(w1) + ' ' + where(a));
      reset(); start(); b = pwk(VIV); w1 = give(elf, 0, 'library'); await use(b, /When you next cast a creature spell this turn/i, ''); await settle(); a = await cast(elf, 0, 'G'); await settle();
      ok('…casting a mana value 1 creature: nothing has lesser mana value (the Elf in the library stays), no error', where(w1) === 'library' && where(a) === 'battlefield' && (window.__errs || []).length === 0, where(w1) + ' ' + tell(3));
    });
    // ---------- Chandra, Acolyte of Flame ----------
    await sec('chandra-acolyte', async () => {
      reset(); start(); b = pwk(CAF); const ct = pwk('Chandra, Torch of Defiance'), ral = pwk('Ral, Crackling Wit'), sk = pwk('Sarkhan the Masterless'), el = pwk('Elspeth, Storm Slayer'), oko = pwk('Oko, Thief of Crowns'), foe = put(C['Chandra, Torch of Defiance'], 1); foe.counters.loyalty = 4;
      await use(b, /Put a loyalty counter on each red planeswalker you control/i, ''); await settle();
      ok('Chandra A 0: a loyalty counter on EACH red planeswalker I control — herself 4->5, Torch 4->5, Ral (blue-red) 4->5, Sarkhan 5->6', loyOf(b) === 5 && loyOf(ct) === 5 && loyOf(ral) === 5 && loyOf(sk) === 6, [b, ct, ral, sk].map(loyOf).join());
      ok('…not on non-red walkers (Elspeth stays 5, Oko stays 4) and not on an opponent\'s red walker (4)', loyOf(el) === 5 && loyOf(oko) === 4 && loyOf(foe) === 4, [el, oko, foe].map(loyOf).join());
      ok('…and it is a 0 ability: Chandra paid nothing, only gained her own counter (4 -> 5)', loyOf(b) === 5, loyOf(b));
      // two red walkers with Doubling-style effect are not needed here; Ichormoon/Lae'zel interplay belongs to the other agents
      reset(); start(); b = pwk(CAF); await use(b, /Create two 1\/1 red Elemental/i, ''); await settle();
      const els = P(0).z.battlefield.filter(q => q.token && /Elemental/.test(q.card.name));
      ok('Chandra A 0: two 1/1 red Elemental tokens with haste; Chandra stays at 4', els.length === 2 && els.every(q => pw(q).join('/') === '1/1' && colorsOf(cur(q).x.card).has('R') && kwOf(q).has('haste')) && loyOf(b) === 4, els.length + ' ' + els.map(q => pw(q).join('/') + ' ' + [...kwOf(q)].join()).join(' | ') + ' loy ' + loyOf(b));
      await attack2(0, els, 1); await finish(); await settle();
      ok('…the hasty Elementals can attack right away: 2 damage (40 -> 38)', life(1) === 38, 'life ' + life(1) + ' ' + tell(4));
      await turn();
      ok('…and at the beginning of the next end step they are sacrificed (no Elemental left)', toks(0, /Elemental/) === 0, toks(0, /Elemental/) + ' ' + tell(5));
      reset(); start(); put(C['Elspeth, Storm Slayer'], 0); b = pwk(CAF); await use(b, /Create two 1\/1 red Elemental/i, ''); await settle();
      ok('Chandra A 0 with Elspeth, Storm Slayer: FOUR Elementals with haste', toks(0, /Elemental/) === 4 && P(0).z.battlefield.filter(q => q.token && /Elemental/.test(q.card.name) && kwOf(q).has('haste')).length === 4, String(toks(0, /Elemental/)));
      await turn(); ok('…all four are sacrificed at the end step', toks(0, /Elemental/) === 0, String(toks(0, /Elemental/)));
      reset(); start(); b = pwk(CAF); a = give(bolt, 0, 'graveyard'); want = [{ uid: a.uid }, { p: 1 }]; l = await use(b, /You may cast target instant or sorcery/i, 'R'); await settle();
      ok('Chandra A -2: I cast Lightning Bolt from my graveyard (paying {R}): 3 damage to Bob (37), and the Bolt is EXILED, not in the graveyard; Chandra 4 -> 2', life(1) === 37 && where(a) === 'exile' && loyOf(b) === 2 && l === 0, life(1) + ' ' + where(a) + ' loy ' + loyOf(b) + ' left ' + l + ' ' + tell(4));
      reset(); start(); b = pwk(CAF); a = give(bolt, 0, 'graveyard'); want = [{ uid: a.uid }, { p: 1 }]; l = await use(b, /You may cast target instant or sorcery/i, ''); await settle();
      ok('…I can not pay {R}: the Bolt is not cast and stays in the graveyard (Bob still 40)', life(1) === 40 && where(a) === 'graveyard', life(1) + ' ' + where(a) + ' ' + tell(3));
      reset(); start(); b = pwk(CAF); a = give(C['Blasphemous Act'], 0, 'graveyard'); c = give(bear, 0, 'graveyard'); l = await use(b, /You may cast target instant or sorcery/i, 'RRRRRRRRRR'); await settle();
      ok('…a sorcery with mana value 4 (Blasphemous Act) and a creature card are not legal targets: the ability can not even be activated (refused, Chandra stays 4, cards stay)', l === 'refused' && loyOf(b) === 4 && where(a) === 'graveyard' && where(c) === 'graveyard', l + ' loy ' + loyOf(b) + ' ' + where(a) + ' ' + tell(3));
      reset(); start(); b = pwk(CAF); a = give(bolt, 0, 'graveyard'); P(0).pool = null; mana(0, 'R'); want = [{ uid: a.uid }, { p: 1 }]; { const f = findInst(b.uid); await activate(f, abilitiesOf(cardNow(f.x)).find(q => /You may cast target instant or sorcery/i.test(q.label))); await resolveTop(); await wait(60); }
      ok('Chandra A -2, countered: the Bolt is on the stack…', where(a) === 'stack', where(a));
      { const cs = give(C['Counterspell'], 1); mana(1, 'UU'); want = [{ uid: a.uid }]; await playAny(findInst(cs.uid)); await wait(60); await settle(); }
      ok('…the opponent counters it: it goes to the exile zone instead of the graveyard', where(a) === 'exile' && life(1) === 40, where(a) + ' ' + life(1) + ' ' + tell(4));
      P(0).pool = null;
    });

    // ---------- Sarkhan the Masterless ----------
    await sec('sarkhan-masterless', async () => {
      reset(); start(); b = pwk(SKM); await use(b, /Create a 4\/4 red Dragon creature token with flying/i, ''); await settle(); a = P(0).z.battlefield.find(q => q.token && /Dragon/.test(q.card.name));
      ok('Sarkhan M -3: a 4/4 red Dragon creature token with flying; loyalty 5 -> 2', !!a && pw(a).join('/') === '4/4' && kwOf(a).has('flying') && colorsOf(cur(a).x.card).has('R') && /Creature — Dragon/.test(cur(a).x.card.type) && loyOf(b) === 2, a ? pw(a).join('/') + ' ' + [...kwOf(a)].join() + ' ' + cur(a).x.card.type : 'none');
      // the static: each Dragon deals 1 damage to a creature that attacks me or a walker of mine
      reset(); start(); b = pwk(SKM); const d1 = put(drag, 0), d2 = put(drag2, 0); let at = put(beast, 1); const at2 = put(bear, 1); G.active = 1;
      await attack2(1, [at, at2], 0); await settle(); await finish(); await settle();
      ok('Sarkhan M static: two Dragons of mine, two creatures attack me: each Dragon deals 1 damage to each attacker: the Bear (2/2) dies before damage, the Beast (4/4) survives with 2 damage', where(at2) === 'graveyard' && where(at) === 'battlefield' && (cur(at).x.dmg || 0) === 2, where(at2) + ' ' + where(at) + ' dmg ' + (cur(at).x.dmg || 0) + ' ' + tell(6));
      ok('…so the Bear dealt no combat damage: I took only the Beast\'s 4 (40 -> 36)', life(0) === 36, 'life ' + life(0));
      reset(); start(3); b = pwk(SKM); put(drag, 0); at = put(bear, 1); G.active = 1;
      await attack2(1, [at], 2); await settle(); await finish(); await settle();
      ok('…a creature attacking ANOTHER player (Cid) is not touched', where(at) === 'battlefield' && (cur(at).x.dmg || 0) === 0 && G.log.some(e => /Grizzly Bears attacks Cid/.test(e.msg)) && !G.log.some(e => /Test Dragon: deals 1 damage/.test(e.msg)), where(at) + ' dmg ' + (cur(at).x.dmg || 0) + ' ' + tell(6));
      reset(); start(); b = pwk(SKM); put(drag, 0); const el1 = pwk('Elspeth, Storm Slayer'); at = put(bear, 1); G.active = 1;
      await attack2(1, [at], 'pw:' + el1.uid); await settle(); await finish(); await settle();
      ok('…a creature attacking my PLANESWALKER also takes 1 from each Dragon (one Dragon: Bear 2/2 takes 1 and lives); it really attacked Elspeth', where(at) === 'battlefield' && (cur(at).x.dmg || 0) === 1 && G.log.some(e => /Grizzly Bears attacks Elspeth, Storm Slayer/.test(e.msg)) && life(0) === 40, where(at) + ' dmg ' + (cur(at).x.dmg || 0) + ' ' + tell(5));
      ok('…and Elspeth takes the Bear\'s 2 combat damage as lost loyalty (5 -> 3): she is a planeswalker on their turn', loyOf(el1) === 3, 'loy ' + loyOf(el1));
      reset(); start(); b = pwk(SKM); at = put(bear, 1); G.active = 1; await attack2(1, [at], 0); await settle(); await finish(); await settle();
      ok('…with no Dragon the attacker takes nothing (Bear hits me for 2)', where(at) === 'battlefield' && (cur(at).x.dmg || 0) === 0 && life(0) === 38, where(at) + ' ' + life(0));
      reset(); start(); b = pwk(SKM); put(drag, 1); at = put(bear, 1); G.active = 1; await attack2(1, [at], 0); await settle(); await finish(); await settle();
      ok('…an OPPONENT\'s Dragon does not count ("each Dragon you control")', where(at) === 'battlefield' && (cur(at).x.dmg || 0) === 0, where(at) + ' dmg ' + (cur(at).x.dmg || 0));
    });

    // Sarkhan the Masterless +1: every planeswalker becomes a creature for the turn
    await sec('sarkhan-masterless-plus1', async () => {
      const wlk = (n, o) => { const q = pwk(n); Object.assign(q, o || {}); return q; };
      reset(); start(); b = pwk(SKM); const e1 = pwk('Elspeth, Storm Slayer'), g1 = pwk('Garruk Wildspeaker'); const foeW = put(ow, 1); foeW.counters.loyalty = 5;
      l = await use(b, /each planeswalker you control becomes a 4\/4/i, ''); await settle();
      ok('Sarkhan M +1: loyalty 5 -> 6; Sarkhan, Elspeth and Garruk are now 4/4 red Dragon creatures with flying', loyOf(b) === 6 && [b, e1, g1].every(q => isCreature(cur(q).x) && pw(q).join('/') === '4/4' && kwOf(q).has('flying') && colorsOf(cur(q).x.card).has('R') && /\bDragon\b/.test(typeOf(cur(q).x))), [b, e1, g1].map(q => typeOf(cur(q).x) + ' ' + pw(q).join('/') + ' ' + [...kwOf(q)].join()).join(' | ') + ' ' + tell(3));
      ok('…they stop being planeswalkers (official ruling 2019-05-03) but keep their loyalty counters', ![b, e1, g1].some(q => /\bPlaneswalker\b/.test(typeOf(cur(q).x))) && loyOf(e1) === 5 && loyOf(g1) === 3, [b, e1, g1].map(loyOf).join());
      ok('…an OPPONENT\'s planeswalker is not touched', !isCreature(cur(foeW).x) && /Planeswalker/.test(typeOf(cur(foeW).x)), typeOf(cur(foeW).x));
      ok('…the "no more than a loyalty each turn" rule still holds: Sarkhan can not use another ability this turn', (await use(b, /Create a 4\/4 red Dragon creature token/i, '')) === 'refused', '');
      await attack2(0, [e1], 1); await finish(); await settle();
      ok('Elspeth (a 4/4 flying Dragon now, controlled since the turn began) attacks and hits the opponent for 4 (40 -> 36)', life(1) === 36, 'life ' + life(1) + ' ' + tell(4));
      ok('…she is tapped from attacking (no vigilance) but keeps 5 loyalty', cur(e1).x.tapped && loyOf(e1) === 5, loyOf(e1));
      await turn();
      ok('…at end of turn they are planeswalkers again with the same loyalty (Sarkhan 6, Elspeth 5, Garruk 3)', [b, e1, g1].every(q => !isCreature(cur(q).x) && /\bPlaneswalker\b/.test(typeOf(cur(q).x))) && loyOf(b) === 6 && loyOf(e1) === 5 && loyOf(g1) === 3, [b, e1, g1].map(q => typeOf(cur(q).x) + ' ' + loyOf(q)).join(' | '));
      // summoning sickness: a planeswalker that came this turn can not attack
      reset(); start(); b = pwk(SKM); b.sick = true; const e2 = pwk('Elspeth, Storm Slayer'); e2.sick = true; const e3 = pwk('Garruk Wildspeaker');
      await use(b, /each planeswalker you control becomes a 4\/4/i, ''); await settle();
      await attack2(0, [e2, e3, b], 1); await finish(); await settle();
      ok('A planeswalker I only just got (summoning sick) can NOT attack as a Dragon; the older Garruk can (4 damage: 40 -> 36)', life(1) === 36 && cur(e2).x.atkP == null && cur(b).x.atkP == null && !cur(e3).x.sick, 'life ' + life(1) + ' ' + tell(5));
      // their loyalty abilities still work (if not used yet) even though they are not planeswalkers for the turn
      reset(); start(); b = pwk(SKM); const ch = pwk('Chandra, Torch of Defiance');
      await use(b, /each planeswalker you control becomes a 4\/4/i, ''); await settle();
      l = await use(ch, /Add \{R\}\{R\}/i, ''); await settle();
      ok('A Dragon-Chandra can still use her +1 (add {R}{R}): loyalty 4 -> 5, two mana in the pool', l === 2 && loyOf(ch) === 5, 'left ' + l + ' loy ' + loyOf(ch) + ' ' + tell(3));
      // damage to a planeswalker that is a creature: it is marked as damage, loyalty does not go down; lethal damage destroys it
      reset(); start(); b = pwk(SKM); const e4 = pwk('Elspeth, Storm Slayer'); await use(b, /each planeswalker you control becomes a 4\/4/i, ''); await settle();
      c = put(bolt, 0); want = [{ uid: e4.uid }]; G.active = 0; await cast(bolt, 0, 'R'); await settle();
      ok('Bolt (3 damage) on Elspeth the Dragon: 3 damage is marked on her, her loyalty stays 5 (official ruling)', loyOf(e4) === 5 && (cur(e4).x.dmg || 0) === 3 && where(e4) === 'battlefield', 'loy ' + loyOf(e4) + ' dmg ' + (cur(e4).x.dmg || 0) + ' ' + tell(3));
      want = [{ uid: e4.uid }]; await cast(bolt, 0, 'R'); await settle();
      ok('…a second Bolt (6 damage in all, toughness 4): she is destroyed by lethal damage and goes to the graveyard', where(e4) === 'graveyard', where(e4) + ' ' + tell(4));
      // 0 loyalty while a creature: stays; goes when the effect ends
      reset(); start(); b = pwk(SKM); const g2 = pwk('Garruk Wildspeaker'); g2.counters.loyalty = 1; await use(b, /each planeswalker you control becomes a 4\/4/i, ''); await settle();
      await use(g2, /Create a 3\/3 green Beast/i, ''); await settle();
      ok('Garruk (1 loyalty) uses -1 as a Dragon: at 0 loyalty he is NOT a planeswalker, so he stays on the battlefield for the turn', where(g2) === 'battlefield' && loyOf(g2) === 0 && toks(0, /Beast/) === 1, where(g2) + ' ' + loyOf(g2) + ' ' + tell(3));
      await turn();
      ok('…and when he is a planeswalker again at end of turn with 0 loyalty, he goes to the graveyard', where(g2) === 'graveyard', where(g2) + ' ' + tell(4));
    });
    // ---------- Sarkhan Unbroken ----------
    await sec('sarkhan-unbroken', async () => {
      reset(); start(); b = pwk('Sarkhan Unbroken'); n0 = hand(0); optPick = 3; l = await usePool(b, /Draw a card, then add one mana of any color/i, ''); await settle();
      ok('Sarkhan U +1: I draw a card, then add ONE mana of the colour I choose ({R}): exactly one red mana in the pool, loyalty 4 -> 5', hand(0) === n0 + 1 && l === '{"R":1}' && loyOf(b) === 5, (hand(0) - n0) + ' pool ' + l + ' loy ' + loyOf(b) + ' | ' + asked.join(' / '));
      reset(); start(); b = pwk('Sarkhan Unbroken'); optPick = 1; l = await usePool(b, /Draw a card, then add one mana of any color/i, ''); await settle();
      ok('…choosing blue gives {U} instead', l === '{"U":1}', l);
      reset(); start(); b = pwk('Sarkhan Unbroken'); b.counters.loyalty = 6; await use(b, /Create a 4\/4 red Dragon/i, ''); await settle(); a = P(0).z.battlefield.find(q => q.token && /Dragon/.test(q.card.name));
      ok('Sarkhan U -2: one 4/4 red Dragon creature token with flying; loyalty 6 -> 4', toks(0, /Dragon/) === 1 && pw(a).join('/') === '4/4' && kwOf(a).has('flying') && colorsOf(cur(a).x.card).has('R') && /Creature — Dragon/.test(cur(a).x.card.type) && loyOf(b) === 4, pw(a).join('/') + ' loy ' + loyOf(b));
      reset(); start(); b = pwk('Sarkhan Unbroken'); b.counters.loyalty = 8; const dl1 = give(drag, 0, 'library'), dl2 = give(drag2, 0, 'library'), bl = give(bear, 0, 'library'), dh = give(drag, 0, 'hand'); const ln = lib(0).length; optPick = 0;
      await use(b, /Search your library for any number of Dragon creature cards/i, ''); await settle();
      ok('Sarkhan U -8: BOTH Dragon cards of my library come onto the battlefield, the Bear (not a Dragon) and the Dragon in my hand stay; Sarkhan (0) is gone', where(dl1) === 'battlefield' && where(dl2) === 'battlefield' && where(bl) === 'library' && where(dh) === 'hand' && where(b) === 'graveyard' && lib(0).length === ln - 2, [where(dl1), where(dl2), where(bl), where(dh), where(b)].join() + ' ' + tell(4));
      reset(); start(); b = pwk('Sarkhan Unbroken'); b.counters.loyalty = 8; const dl3 = give(drag, 0, 'library'); optPick = () => null;
      await use(b, /Search your library for any number of Dragon creature cards/i, ''); await settle();
      ok('…"any number" includes none: I take no Dragon and the card stays in the library', where(dl3) === 'library', where(dl3));
    });

    // ---------- Garruk Wildspeaker ----------
    await sec('garruk-w', async () => {
      reset(); start(); b = pwk('Garruk Wildspeaker'); const gl1 = put(land, 0, { tapped: true }), gl2 = put(land, 0, { tapped: true }), gl3 = put(land, 1, { tapped: true }); want = [{ uid: gl1.uid }, { uid: gl3.uid }];
      await use(b, /Untap two target lands/i, ''); await settle();
      ok('Garruk +1: untaps exactly the two chosen lands (mine and an opponent\'s), not the third; loyalty 3 -> 4', !cur(gl1).x.tapped && !cur(gl3).x.tapped && cur(gl2).x.tapped && loyOf(b) === 4, [gl1, gl2, gl3].map(q => cur(q).x.tapped).join() + ' loy ' + loyOf(b));
      reset(); start(); b = pwk('Garruk Wildspeaker'); await use(b, /Create a 3\/3 green Beast/i, ''); await settle(); a = P(0).z.battlefield.find(q => q.token && /Beast/.test(q.card.name));
      ok('Garruk -1: one 3/3 green Beast creature token (type Beast); loyalty 3 -> 2', toks(0, /Beast/) === 1 && pw(a).join('/') === '3/3' && colorsOf(cur(a).x.card).has('G') && /Creature — Beast/.test(cur(a).x.card.type) && loyOf(b) === 2, pw(a).join('/') + ' ' + cur(a).x.card.type + ' loy ' + loyOf(b));
      reset(); start(); b = pwk('Garruk Wildspeaker'); b.counters.loyalty = 4; a = put(bear, 0); c = put(bear, 1); await use(b, /Creatures you control get \+3\/\+3/i, ''); await settle(); const late = put(bear, 0);
      ok('Garruk -4: my Bear 5/5 trample; the opponent\'s Bear untouched (2/2, no trample); a Bear that arrives later gets nothing', pw(a).join('/') === '5/5' && kwOf(a).has('trample') && pw(c).join('/') === '2/2' && !kwOf(c).has('trample') && pw(late).join('/') === '2/2' && !kwOf(late).has('trample'), pw(a).join('/') + ' ' + pw(c).join('/') + ' ' + pw(late).join('/'));
      ok('…and Garruk (4 -> 0) is gone', where(b) === 'graveyard', where(b));
    });

    // ---------- Chandra, Torch of Defiance ----------
    await sec('chandra-t', async () => {
      reset(); start(3); b = pwk('Chandra, Torch of Defiance'); give(land, 0, 'library'); optPick = 0; await use(b, /Exile the top card/i, ''); await settle();
      ok('Chandra T +1: the exiled card is a LAND (can not be cast): 2 damage to EACH opponent (38 and 38), the land stays exiled; loyalty 4 -> 5', life(1) === 38 && life(2) === 38 && /Wastes/.test(names(0, 'exile')) && loyOf(b) === 5, life(1) + '/' + life(2) + ' ' + names(0, 'exile') + ' ' + tell(3));
      reset(); start(3); b = pwk('Chandra, Torch of Defiance'); a = give(beast, 0, 'library'); optPick = 0; await use(b, /Exile the top card/i, ''); await settle();
      ok('…I choose to cast the Test Beast but have no mana: it is not cast, stays in exile, and the 2 damage is dealt (38/38)', where(a) === 'exile' && life(1) === 38 && life(2) === 38, where(a) + ' ' + life(1) + '/' + life(2) + ' ' + tell(4));
      reset(); start(3); b = pwk('Chandra, Torch of Defiance'); a = give(bear, 0, 'library'); optPick = 0; await use(b, /Exile the top card/i, 'CG'); await settle();
      ok('…with {1}{G} paid I cast the Bear: it is on the battlefield, no damage to anybody', where(a) === 'battlefield' && life(1) === 40 && life(2) === 40, where(a) + ' ' + life(1) + '/' + life(2));
      reset(); start(); b = pwk('Chandra, Torch of Defiance'); l = await usePool(b, /Add \{R\}\{R\}/i, ''); await settle();
      ok('Chandra T +1 (the other one): exactly {R}{R} in my pool; loyalty 4 -> 5', l === '{"R":2}' && loyOf(b) === 5, l + ' loy ' + loyOf(b));
      reset(); start(); b = pwk('Chandra, Torch of Defiance'); a = put(beast, 1); c = put(bear, 1); want = [{ uid: a.uid }]; await use(b, /deals 4 damage to target creature/i, ''); await settle();
      ok('Chandra T -3: 4 damage kills the 4/4 Beast, the Bear is untouched; loyalty 4 -> 1', where(a) === 'graveyard' && where(c) === 'battlefield' && (cur(c).x.dmg || 0) === 0 && loyOf(b) === 1, where(a) + ' ' + where(c) + ' loy ' + loyOf(b));
      reset(); start(); b = pwk('Chandra, Torch of Defiance'); b.counters.loyalty = 7; await use(b, /emblem/i, ''); await settle();
      want = [{ p: 1 }]; await cast(bear, 0, 'CG'); await settle(); want = [{ p: 1 }, { p: 1 }]; await cast(bolt, 0, 'R'); await settle();
      ok('Chandra T -7 emblem: EVERY spell I cast deals 5 to any target: a Bear spell (5) and then a Bolt (3 + 5): 40 - 5 - 8 = 27', life(1) === 27 && emb(0) === 1, 'life ' + life(1) + ' ' + tell(5));
      reset(); start(); b = pwk('Chandra, Torch of Defiance'); b.counters.loyalty = 7; await use(b, /emblem/i, ''); await settle(); c = put(beast, 1); want = [{ uid: c.uid }]; await cast(bear, 0, 'CG'); await settle();
      ok('…the 5 damage may go to a creature (kills the 4/4)', where(c) === 'graveyard', where(c) + ' ' + tell(3));
    });

    // ---------- Oko, Thief of Crowns ----------
    await sec('oko-t', async () => {
      reset(); start(); b = pwk('Oko, Thief of Crowns'); await use(b, /Create a Food token/i, ''); await settle(); const food = P(0).z.battlefield.find(q => q.token && /Food/.test(q.card.name));
      ok('Oko +2: one Food token (artifact — Food); loyalty 4 -> 6', toks(0, /Food/) === 1 && /Artifact — Food/.test(cur(food).x.card.type) && loyOf(b) === 6, cur(food).x.card.type + ' loy ' + loyOf(b));
      const lf0 = life(0); l = await use(food, /Sacrifice/i, 'CC'); await settle();
      ok('…the Food really works: {2},{T}, sacrifice it: I gain 3 life', life(0) === lf0 + 3 && where(food) !== 'battlefield', (life(0) - lf0) + ' ' + where(food) + ' ' + tell(3));
      reset(); start(); b = pwk('Oko, Thief of Crowns'); a = put(bear, 1); a.counters['+1/+1'] = 2; want = [{ uid: a.uid }]; await use(b, /loses all abilities/i, ''); await settle();
      ok('Oko +1 on a Bear with two +1/+1 counters: base 3/3 plus the counters = 5/5, a green Elk; loyalty 4 -> 5', pw(a).join('/') === '5/5' && /Elk/.test(typeOf(cur(a).x)) && colorsOf(cur(a).x.card).has('G') && loyOf(b) === 5, pw(a).join('/') + ' ' + typeOf(cur(a).x));
      reset(); start(); b = pwk('Oko, Thief of Crowns'); a = put(drag, 1); want = [{ uid: a.uid }]; await use(b, /loses all abilities/i, ''); await settle();
      ok('Oko +1 on their 4/4 flying Dragon: a 3/3 Elk with no flying', pw(a).join('/') === '3/3' && !kwOf(a).has('flying'), pw(a).join('/') + ' ' + [...kwOf(a)].join());
      reset(); start(); b = pwk('Oko, Thief of Crowns'); a = put(C['Sol Ring'], 0); want = [{ uid: a.uid }]; await use(b, /loses all abilities/i, ''); await settle();
      ok('Oko +1 on my Sol Ring: a 3/3 green Elk creature with NO mana ability; per the official ruling it keeps only supertypes, so it is no longer an artifact', isCreature(cur(a).x) && pw(a).join('/') === '3/3' && typeOf(cur(a).x) === 'Creature — Elk' && manaNow(cur(a).x).length === 0, typeOf(cur(a).x) + ' mana ' + manaNow(cur(a).x).length);
      reset(); start(); b = pwk('Oko, Thief of Crowns'); b.counters.loyalty = 6; a = put(relic, 0); c = put(bear, 1); want = [{ uid: a.uid }, { uid: c.uid }]; await use(b, /Exchange control/i, ''); await settle();
      ok('Oko -5: my Relic (artifact) and their Bear (power 2) swap sides; Oko 6 -> 1', cur(a).p === 1 && cur(c).p === 0 && loyOf(b) === 1, cur(a).p + '/' + cur(c).p + ' loy ' + loyOf(b) + ' ' + tell(3));
      ok('…the Bear I just got has summoning sickness (it can not attack this turn)', cur(c).x.sick === true || !!cur(c).x.sick, String(cur(c).x.sick));
      reset(); start(); b = pwk('Oko, Thief of Crowns'); b.counters.loyalty = 6; a = put(bear, 0); c = put(C['Elspeth, Knight-Errant'], 1); want = [{ uid: a.uid }, { uid: c.uid }]; await use(b, /Exchange control/i, ''); await settle();
      ok('…a planeswalker is neither an artifact nor a creature: it can not be taken or given (nothing moves)', cur(a).p === 0 && cur(c).p === 1, cur(a).p + '/' + cur(c).p);
    });

    // ---------- Vraska, Golgari Queen ----------
    await sec('vraska-gq', async () => {
      reset(); start(); b = pwk('Vraska, Golgari Queen'); a = put(relic, 0); n0 = hand(0); let lf = life(0); yes = false; want = [{ uid: a.uid }]; await use(b, /You may sacrifice another permanent/i, ''); await settle();
      ok('Vraska +2, I decline to sacrifice: nothing is sacrificed, no life, no card (loyalty still 4 -> 6)', where(a) === 'battlefield' && life(0) === lf && hand(0) === n0 && loyOf(b) === 6, where(a) + ' ' + (life(0) - lf) + ' ' + (hand(0) - n0));
      reset(); start(); b = pwk('Vraska, Golgari Queen'); n0 = hand(0); lf = life(0); await use(b, /You may sacrifice another permanent/i, ''); await settle();
      ok('…with nothing else to sacrifice (Vraska is not "another"): no life, no card, and she is not sacrificed', where(b) === 'battlefield' && life(0) === lf && hand(0) === n0, where(b) + ' ' + (life(0) - lf) + ' ' + (hand(0) - n0) + ' ' + tell(3));
      reset(); start(); b = pwk('Vraska, Golgari Queen'); a = put(land, 0); n0 = hand(0); lf = life(0); optPick = 0; await use(b, /You may sacrifice another permanent/i, ''); await settle();
      ok('…a LAND is a permanent too: sacrificed, gain 1, draw 1', where(a) === 'graveyard' && life(0) === lf + 1 && hand(0) === n0 + 1, where(a) + ' ' + (life(0) - lf) + ' ' + (hand(0) - n0));
      reset(); start(); b = pwk('Vraska, Golgari Queen'); a = put(C['Sol Ring'], 1); c = put(bear, 1); want = [{ uid: a.uid }]; await use(b, /Destroy target nonland permanent with mana value 3 or less/i, ''); await settle();
      ok('Vraska -3: destroys their Sol Ring (mana value 1) only; loyalty 4 -> 1', where(a) === 'graveyard' && where(c) === 'battlefield' && loyOf(b) === 1, where(a) + ' ' + where(c));
      reset(); start(); b = pwk('Vraska, Golgari Queen'); a = put(land, 1); l = await use(b, /Destroy target nonland permanent with mana value 3 or less/i, ''); await settle();
      ok('…a land is not a legal target: with only a land around the ability is refused (loyalty stays 4)', l === 'refused' && where(a) === 'battlefield' && loyOf(b) === 4, l + ' ' + where(a) + ' ' + loyOf(b));
      reset(); start(3); b = pwk('Vraska, Golgari Queen'); b.counters.loyalty = 9; a = put(bear, 0); await use(b, /emblem/i, ''); await settle(); await attack2(0, [a], 1); await finish(); await settle();
      ok('Vraska -9 emblem, three players: my Bear hits Bob: Bob loses the game, Cid is still in', !!P(1).lost && !P(2).lost, 'lost ' + P(1).lost + '/' + P(2).lost + ' ' + tell(4));
      reset(); start(); b = pwk('Vraska, Golgari Queen'); b.counters.loyalty = 9; a = put(bear, 0); const fw = put(ow, 1); fw.counters.loyalty = 5; await use(b, /emblem/i, ''); await settle(); await attack2(0, [a], 'pw:' + fw.uid); await finish(); await settle();
      ok('…damage to a PLANESWALKER does not make anybody lose; and combat damage to a creature neither', !P(1).lost && loyOf(fw) === 3, 'lost ' + P(1).lost + ' loy ' + loyOf(fw));
    });

    // ---------- Ral, Crackling Wit ----------
    await sec('ral-cw', async () => {
      reset(); start(); b = pwk('Ral, Crackling Wit'); G.active = 1; want = [{ p: 0 }]; await cast(bolt, 1, 'R'); await settle(); G.active = 0;
      ok('Ral static: an OPPONENT casting a noncreature spell does not add a counter (4)', loyOf(b) === 4, loyOf(b) + ' ' + tell(3));
      reset(); start(); b = pwk('Ral, Crackling Wit'); await cast(relic, 0, 'C'); await settle();
      ok('…my artifact spell (noncreature) does: 4 -> 5', loyOf(b) === 5, loyOf(b));
      reset(); start(); b = pwk('Ral, Crackling Wit'); await use(b, /Create a 1\/1 blue and red Otter/i, ''); await settle(); a = P(0).z.battlefield.find(q => q.token && /Otter/.test(q.card.name));
      ok('Ral +1: a 1/1 blue AND red Otter with prowess; loyalty 4 -> 5', !!a && pw(a).join('/') === '1/1' && colorsOf(cur(a).x.card).has('U') && colorsOf(cur(a).x.card).has('R') && kwOf(a).has('prowess') && loyOf(b) === 5, a ? pw(a).join('/') + ' ' + [...colorsOf(cur(a).x.card)].join('') + ' ' + [...kwOf(a)].join() : 'none');
      await cast(relic, 0, 'C'); await settle();
      ok('…prowess works: casting a noncreature spell makes the Otter 2/2 until end of turn', pw(a).join('/') === '2/2', pw(a).join('/'));
      await turn(); ok('…and only until end of turn', pw(a).join('/') === '1/1', pw(a).join('/'));
      reset(); start(); b = pwk('Ral, Crackling Wit'); b.counters.loyalty = 4; give(bear, 0, 'hand'); give(elf, 0, 'hand'); n0 = hand(0); const gy0 = P(0).z.graveyard.length; await use(b, /Draw three cards, then discard two cards/i, ''); await settle();
      ok('Ral -3: I draw three and discard two (hand 2 + 3 - 2 = 3, graveyard +2); Ral 4 -> 1', hand(0) === n0 + 1 && P(0).z.graveyard.length === gy0 + 2 && loyOf(b) === 1, (hand(0) - n0) + ' gy ' + (P(0).z.graveyard.length - gy0) + ' loy ' + loyOf(b));
      reset(); start(); b = pwk('Ral, Crackling Wit'); b.counters.loyalty = 10; n0 = hand(0); await use(b, /Draw three cards\. You get an emblem|emblem/i, ''); await settle();
      ok('Ral -10: I draw three cards AND get the storm emblem', hand(0) === n0 + 3 && emb(0) === 1, (hand(0) - n0) + ' emb ' + emb(0));
      reset(); start(); b = pwk(SKM); const ral2 = pwk('Ral, Crackling Wit'); await use(b, /each planeswalker you control becomes a 4\/4/i, ''); await settle(); want = [{ p: 1 }]; await cast(bolt, 0, 'R'); await settle();
      ok('Ral and Sarkhan the Masterless: Ral is a Dragon creature for the turn and STILL puts a loyalty counter on himself when I cast a noncreature spell (4 -> 5)', isCreature(cur(ral2).x) && loyOf(ral2) === 5, typeOf(cur(ral2).x) + ' ' + loyOf(ral2));
    });

    // ---------- Atraxa, Praetors' Voice ----------
    await sec('atraxa', async () => {
      reset(); start(); a = put(C["Atraxa, Praetors' Voice"], 0);
      ok('Atraxa: 4/4 with flying, vigilance, deathtouch and lifelink', pw(a).join('/') === '4/4' && ['flying', 'vigilance', 'deathtouch', 'lifelink'].every(k => kwOf(a).has(k)), pw(a).join('/') + ' ' + [...kwOf(a)].join());
      await attack2(0, [a], 1); await finish(); await settle();
      ok('…vigilance (not tapped by attacking), lifelink (I gain 4: 44) and 4 damage to the opponent (36)', !cur(a).x.tapped && life(0) === 44 && life(1) === 36, 'tapped ' + cur(a).x.tapped + ' ' + life(0) + '/' + life(1));
      reset(); start(); put(C["Atraxa, Praetors' Voice"], 0); e = pwk('Elspeth, Storm Slayer'); b = put(bear, 0); b.counters['+1/+1'] = 1; P(1).poison = 1; c = put(bear, 1); c.counters['+1/+1'] = 3; await turn();
      ok('Atraxa: at the beginning of MY end step I proliferate: Elspeth 5 -> 6, my Bear +1/+1 1 -> 2, the opponent\'s poison 1 -> 2, their Bear 3 -> 4 (chosen all)', loyOf(e) === 6 && cur(b).x.counters['+1/+1'] === 2 && P(1).poison === 2 && cur(c).x.counters['+1/+1'] === 4, loyOf(e) + ' ' + ctrs(b) + ' poison ' + P(1).poison + ' ' + ctrs(c) + ' ' + tell(5));
      const lE = loyOf(e); await turn();
      ok('…and not at the end step of the OTHER player\'s turn (Bob\'s turn passed: no change)', loyOf(e) === lE, loyOf(e) + ' vs ' + lE);
      reset(); start(); put(C["Atraxa, Praetors' Voice"], 0); e = pwk('Elspeth, Storm Slayer'); b = put(bear, 0); b.counters['+1/+1'] = 1; pickMany = async (t, labels) => labels.map((_, i) => i).filter(i => /Elspeth/.test(String(labels[i]))); await turn(); pickMany = async (t, labels) => labels.map((_, i) => i);
      ok('Atraxa: proliferate lets me CHOOSE: only Elspeth is picked (6), the Bear keeps its single counter', loyOf(e) === 6 && cur(b).x.counters['+1/+1'] === 1, loyOf(e) + ' ' + ctrs(b));
    });

    // ---------- Flux Channeler ----------
    await sec('flux-channeler', async () => {
      const base = () => { reset(); start(); put(C['Flux Channeler'], 0); const w = pwk('Elspeth, Storm Slayer'); return w; };
      e = base(); await cast(relic, 0, 'C'); await settle(); ok('Flux Channeler: an artifact spell (noncreature) proliferates (Elspeth 5 -> 6)', loyOf(e) === 6, loyOf(e));
      e = base(); await cast(heal, 0, 'W'); await settle(); ok('…an instant too (5 -> 6), exactly once', loyOf(e) === 6, loyOf(e));
      e = base(); await cast(bear, 0, 'CG'); await settle(); ok('…a creature spell does not (5)', loyOf(e) === 5, loyOf(e));
      e = base(); await play(give(land, 0), ''); await settle(); ok('…playing a land does not (5)', loyOf(e) === 5, loyOf(e));
      e = base(); G.active = 1; await cast(heal, 1, 'W'); await settle(); G.active = 0; ok('…an opponent\'s noncreature spell does not (5)', loyOf(e) === 5, loyOf(e));
      e = base(); a = put(C['Sol Ring'], 0); await use(a, /Add/i, ''); await settle(); ok('…activating an ability (Sol Ring) is not casting a spell (5)', loyOf(e) === 5, loyOf(e));
      e = base(); b = put(bear, 0); b.counters['+1/+1'] = 2; c = put(bear, 1); c.counters['+1/+1'] = 2; await cast(heal, 0, 'W'); await settle();
      ok('…proliferate (all chosen) adds one counter to every permanent that has any: my Bear 2 -> 3, theirs 2 -> 3', cur(b).x.counters['+1/+1'] === 3 && cur(c).x.counters['+1/+1'] === 3, ctrs(b) + ' ' + ctrs(c));
      e = base(); b = put(bear, 0); b.counters['+1/+1'] = 2; c = put(bear, 1); c.counters['+1/+1'] = 2; pickMany = async (t, labels) => labels.map((_, i) => i).filter(i => /Elspeth/.test(String(labels[i]))); await cast(heal, 0, 'W'); await settle(); pickMany = async (t, labels) => labels.map((_, i) => i);
      ok('…and the choice is mine: only Elspeth (6); both Bears stay at 2', loyOf(e) === 6 && cur(b).x.counters['+1/+1'] === 2 && cur(c).x.counters['+1/+1'] === 2, loyOf(e) + ' ' + ctrs(b) + ' ' + ctrs(c));
      e = base(); put(C['Flux Channeler'], 0); await cast(heal, 0, 'W'); await settle(); ok('Two Flux Channelers: two proliferates (Elspeth 5 -> 7)', loyOf(e) === 7, loyOf(e));
    });

    // ---------- Deepglow Skate ----------
    await sec('skate', async () => {
      reset(); start(3); a = put(bear, 1); a.counters['+1/+1'] = 2; b = pwk('Elspeth, Storm Slayer'); c = put(bear, 2); c.counters['+1/+1'] = 3; const nb = put(elf, 0); P(1).poison = 2;
      want = [{ uid: a.uid }, { uid: b.uid }]; noMore = true; many = [0, 1]; await cast(C['Deepglow Skate'], 0, 'CCCCU'); await settle();
      ok('Deepglow Skate: doubles every kind of counter on the permanents I target: the opposing Bear\'s +1/+1 2 -> 4 and my Elspeth\'s loyalty 5 -> 10', cur(a).x.counters['+1/+1'] === 4 && loyOf(b) === 10, ctrs(a) + ' loy ' + loyOf(b) + ' | ' + tell(5) + ' | asked ' + asked.join(' / '));
      ok('…a permanent I did not target keeps its counters (the other Bear 3), and a player\'s poison counters are not doubled (2)', cur(c).x.counters['+1/+1'] === 3 && P(1).poison === 2, ctrs(c) + ' poison ' + P(1).poison);
      reset(); start(); a = put(bear, 0); a.counters['+1/+1'] = 2; a.counters.charge = 3; b = put(beast, 0); want = [{ uid: a.uid }]; noMore = true; many = [0]; await cast(C['Deepglow Skate'], 0, 'CCCCU'); await settle();
      ok('…EACH kind on one permanent: +1/+1 2 -> 4 and charge 3 -> 6', cur(a).x.counters['+1/+1'] === 4 && cur(a).x.counters.charge === 6, ctrs(a) + ' ' + tell(4));
      reset(); start(); put(C['Doubling Season'], 0); a = put(bear, 0); a.counters['+1/+1'] = 2; want = [{ uid: a.uid }]; noMore = true; many = [0]; await cast(C['Deepglow Skate'], 0, 'CCCCU'); await settle();
      ok('…with Doubling Season doubling "that many more" counters: +1/+1 2 -> 6 (2 + twice 2)', cur(a).x.counters['+1/+1'] === 6, ctrs(a) + ' ' + tell(4));
    });
    // ---------- extra checks: Ral storm emblem, Oko edge cases, Garruk/Sarkhan, Vraska filter, Skate none ----------
    await sec('extra-1', async () => {
      reset(); start(); b = pwk('Ral, Crackling Wit'); b.counters.loyalty = 10; await use(b, /emblem/i, ''); await settle();
      await cast(relic, 0, 'C'); await settle(); want = [{ p: 1 }, { p: 1 }]; await cast(bolt, 0, 'R'); await settle();
      ok('Ral storm emblem: a Relic spell first (1 spell before), then Bolt gets storm: 1 copy: 2 Bolts = 6 damage (40 -> 34)', life(1) === 34, 'life ' + life(1) + ' ' + tell(5));
      want = [{ p: 1 }, { p: 1 }, { p: 1 }]; await cast(bolt, 0, 'R'); await settle();
      ok('…a second Bolt: now 2 spells were cast before it (Relic, Bolt): 2 copies, 3 Bolts = 9 more (34 -> 25)', life(1) === 25, 'life ' + life(1) + ' ' + tell(5));
      await cast(bear, 0, 'CG'); await settle();
      ok('…a creature spell has no storm (no extra Bear)', toks(0, /Bear/) === 0 && P(0).z.battlefield.filter(q => /Bear/.test(q.card.name)).length === 1, names(0, 'battlefield'));
      G.active = 1; want = [{ p: 0 }]; await cast(bolt, 1, 'R'); await settle(); G.active = 0;
      ok('…an OPPONENT\'s Bolt has no storm (I take only 3: 40 -> 37)', life(0) === 37, 'life ' + life(0));
    });
    await sec('extra-2', async () => {
      reset(); start(); b = pwk('Oko, Thief of Crowns'); await use(b, /Create a Food token/i, ''); await settle(); const food = P(0).z.battlefield.find(q => q.token && /Food/.test(q.card.name)); delete b.loyT; delete b.loyC;      // (as if it were my next turn)
      want = [{ uid: food.uid }]; await use(b, /loses all abilities/i, ''); await settle();
      ok('Oko +1 on my Food token: it becomes a 3/3 green Elk creature and loses the Food ability ({2},{T}, sacrifice is gone)', pw(food).join('/') === '3/3' && /^(Token )?Creature — Elk$/.test(typeOf(cur(food).x)) && (await use(food, /Sacrifice/i, 'CC')) === 'no such ability', pw(food).join('/') + ' ' + typeOf(cur(food).x));
      reset(); start(); b = pwk(SKM); const e5 = pwk('Elspeth, Storm Slayer'), ok5 = pwk('Oko, Thief of Crowns'); await use(b, /each planeswalker you control becomes a 4\/4/i, ''); await settle(); want = [{ uid: e5.uid }]; await use(ok5, /loses all abilities/i, ''); await settle();
      ok('Oko +1 on Elspeth (a Dragon creature by Sarkhan): she is a 3/3 green Elk now, with no loyalty abilities and no flying left (Oko\'s effect is the later one)', pw(e5).join('/') === '3/3' && /^Legendary Creature — Elk$/.test(typeOf(cur(e5).x)) && !colorsOf(cur(e5).x.card).has('R') && kwOf(e5).size === 0 && (await use(e5, /Create|Double|\+1|−/i, '')) === 'no such ability', typeOf(cur(e5).x) + ' ' + pw(e5).join('/') + ' ' + [...kwOf(e5)].join());
      ok('…and she is not a Dragon any more: Sarkhan\'s static does not count her (she has the Elk type)', !/Dragon/.test(typeOf(cur(e5).x)), typeOf(cur(e5).x));
    });
    await sec('extra-3', async () => {
      reset(); start(); b = pwk(SKM); const g3 = pwk('Garruk Wildspeaker'); g3.counters.loyalty = 4; await use(b, /each planeswalker you control becomes a 4\/4/i, ''); await settle(); await use(g3, /Creatures you control get \+3\/\+3/i, ''); await settle();
      ok('Garruk -4 after Sarkhan +1: Sarkhan (a Dragon creature) is a 7/7 flying trampler this turn; Garruk himself (loyalty 0, a creature) is a 7/7 too and lives until EOT', pw(b).join('/') === '7/7' && kwOf(b).has('trample') && kwOf(b).has('flying') && where(g3) === 'battlefield' && pw(g3).join('/') === '7/7', pw(b).join('/') + ' ' + where(g3) + ' ' + pw(g3).join('/'));
      reset(); start(); b = pwk('Vraska, Golgari Queen'); a = put(drag, 1); c = put(C['Sol Ring'], 1); const tk = put(beast, 1); tk.token = true; tk.card = { ...tk.card, name: 'Beast Token' }; want = [{ uid: a.uid }];
      await use(b, /Destroy target nonland permanent with mana value 3 or less/i, ''); await settle();
      ok('Vraska -3 can not choose the mana value 6 Dragon: the game gives her the only legal permanent (a token or Sol Ring) and the Dragon lives', where(a) === 'battlefield' && (where(c) === 'graveyard' || where(tk) !== 'battlefield'), where(a) + ' ' + where(c) + ' ' + where(tk) + ' ' + tell(3));
      reset(); start(); put(C['Deepglow Skate'], 1); a = put(bear, 0); a.counters['+1/+1'] = 2; noMore = true; want = []; await cast(C['Deepglow Skate'], 0, 'CCCCU'); await settle();
      ok('Deepglow Skate with NO targets (any number includes zero): nothing is doubled, the Skate is on the battlefield', where(a) === 'battlefield' && cur(a).x.counters['+1/+1'] === 2 && P(0).z.battlefield.some(q => /Deepglow/.test(q.card.name)), ctrs(a) + ' ' + tell(3));
    });
    // ---------- Oko: restrictions and permanence ----------
    await sec('oko-more', async () => {
      reset(); start(); b = pwk('Oko, Thief of Crowns'); b.counters.loyalty = 6; a = put(relic, 0); c = put(beast, 1); l = await use(b, /Exchange control/i, '');
      ok('Oko -5: the opponent\'s only creature has power 4 (Test Beast): no legal second target, so it can not be activated (refused, Oko stays 6, nothing moves)', l === 'refused' && loyOf(b) === 6 && cur(a).p === 0 && cur(c).p === 1, l + ' ' + loyOf(b) + ' ' + cur(a).p + '/' + cur(c).p);
      reset(); start(); b = pwk('Oko, Thief of Crowns'); b.counters.loyalty = 6; a = put(bear, 0); c = put(bear, 1); want = [{ uid: a.uid }, { uid: c.uid }]; await use(b, /Exchange control/i, ''); await settle();
      ok('…my Bear (a creature) can be the one I give: exchange with their Bear', cur(a).p === 1 && cur(c).p === 0 && loyOf(b) === 1, cur(a).p + '/' + cur(c).p + ' ' + loyOf(b));
      reset(); start(); b = pwk('Oko, Thief of Crowns'); a = put(bear, 1); want = [{ uid: a.uid }]; await use(b, /loses all abilities/i, ''); await settle(); await turn(); await turn();
      ok('Oko +1 lasts: the Elk is still a 3/3 Elk two turns later (it does not end with the turn, official ruling)', pw(a).join('/') === '3/3' && /Elk/.test(typeOf(cur(a).x)), pw(a).join('/') + ' ' + typeOf(cur(a).x));
    });

    // ---------- Vivien -2 and an X spell (official ruling 2020-04-17: X counts as chosen for the spell; X in the library is 0) ----------
    await sec('vivien-x', async () => {
      const hydra = mk('Test Hydra', 'Creature — Hydra', '{X}{G}{G}', '', '0/0', 2);
      Cards.add([hydra]);
      reset(); start(); b = pwk(VIV); b.counters.loyalty = 5; const dl = give(drag, 0, 'library'), bl = give(beast, 0, 'library'), wl = give(drag2, 0, 'library'); optPick = (t, opts) => { const i = opts.findIndex(q => /Test Beast/.test(q)); return i < 0 ? 0 : i; }; cardPick = /Test Beast/;
      await use(b, /When you next cast a creature spell/i, ''); await settle(); text = '3'; await cast(hydra, 0, 'GGCCC'); await settle();
      ok('Vivien -2, then I cast Test Hydra {X}{G}{G} with X = 3 (mana value 5 on the stack): I may take the 4-drop (Test Beast) from the library, the 6-drop stays', where(bl) === 'battlefield' && where(dl) === 'library', where(bl) + ' ' + where(dl) + ' ' + tell(5));
      reset(); start(); b = pwk(VIV); b.counters.loyalty = 5; const hl = give(hydra, 0, 'library'); give(drag, 0, 'library'); optPick = (t, opts) => { const i = opts.findIndex(q => /Hydra/.test(q)); return i < 0 ? 0 : i; }; cardPick = /Hydra/;
      await use(b, /When you next cast a creature spell/i, ''); await settle(); text = '0'; await cast(drag2, 0, 'CCR'); await settle();
      ok('…a Hydra in the library has X = 0 (mana value 2): casting the 3-drop Whelp finds it, and it enters as a 0/0 and dies (it is a real creature card put onto the battlefield)', where(hl) === 'graveyard' && G.log.some(e => /searches their library for Test Hydra/.test(e.msg)) && where(drag2) !== 'library', where(hl) + ' ' + tell(5));
    });

    // ---------- Chandra, Acolyte of Flame 0 next to Sarkhan the Masterless +1 ----------
    await sec('chandraA-sarkhan', async () => {
      reset(); start(); b = pwk(SKM); const ca = pwk(CAF), ct = pwk('Chandra, Torch of Defiance'), ral3 = pwk('Ral, Crackling Wit'), el3 = pwk('Elspeth, Storm Slayer');
      await use(b, /each planeswalker you control becomes a 4\/4/i, ''); await settle(); await use(ca, /Put a loyalty counter on each red planeswalker/i, ''); await settle();
      ok('Sarkhan +1 first, then Chandra A 0: my red walkers are Dragon CREATURES (not planeswalkers) for the turn, so none gets a loyalty counter (Chandra A 4, Torch 4, Ral 4, Sarkhan 6)', loyOf(ca) === 4 && loyOf(ct) === 4 && loyOf(ral3) === 4 && loyOf(b) === 6, [ca, ct, ral3, b].map(loyOf).join());
      reset(); start(); b = pwk(SKM); const ca2 = pwk(CAF), ct2 = pwk('Chandra, Torch of Defiance'), ral4 = pwk('Ral, Crackling Wit'), el4 = pwk('Elspeth, Storm Slayer');
      await use(ca2, /Put a loyalty counter on each red planeswalker/i, ''); await settle();
      ok('…the other way round (Chandra A 0 first) every RED walker gets one: Chandra A 4 -> 5, Torch 5, Ral 5, Sarkhan 6, but white Elspeth stays 5', loyOf(ca2) === 5 && loyOf(ct2) === 5 && loyOf(ral4) === 5 && loyOf(b) === 6 && loyOf(el4) === 5, [ca2, ct2, ral4, b, el4].map(loyOf).join());
    });

  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
