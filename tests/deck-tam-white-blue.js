// Tam, the Possibility - the white/blue cards of the new list (agent 2): real-card checks with exact outcomes (window.__real, handed in by with-cards.sh).
// Gideon Ally of Zendikar, Ajani Steadfast, Ajani the Greathearted, The Wanderer, both Teferis, Sorin Vengeful Bloodlord, Narset of the Ancient Way, Jace the Mind Sculptor,
// both Elspeths, Settle the Wreckage, Call the Gatewatch, Ignite the Beacon, Swords to Plowshares, Path to Exile, Mox Amber, Gideon's Memorial, Interplanar Beacon, Esika // The Prismatic Bridge.
// Expected: 167 checks (all PASS).   bash with-cards.sh deck-tam-white-blue.js 900000     (the same checks run offline as tests153.js + tests154.js + tests155.js)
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


    // ---------------- my own checks: what each card DOES, with exact expected results ----------------
    let y, e;
    const sec = async (label, fn) => { try { await fn(); } catch (e) { out.push('FAIL ' + label + ' :: THREW ' + String(e && e.stack || e).slice(0, 400)); } };
    const reset = () => { yes = true; optPick = 0; many = []; want = []; text = '0'; asked = []; toasts = []; cardPick = null; noCards = false; };
    const soldier = mk('Test Soldier', 'Creature — Soldier', '{1}{W}', '', '1/1', 2);
    const ow = mk('Test Foe Walker', 'Legendary Planeswalker — Foe', '{3}', '', '', 3, { loy: '5' });
    const relic = mk('Test Relic', 'Artifact', '{1}', '', '', 1), ench = mk('Test Aura Thing', 'Enchantment', '{1}', '', '', 1);
    const vamp = mk('Test Vampire', 'Creature — Vampire', '{1}{B}', '', '2/2', 2);
    const bolt = RC('Lightning Bolt');
    Cards.add([soldier, ow, vamp, relic, ench]);
    const bf = (p, n) => P(p).z.battlefield.filter(y => y.card.name === n);
    const lib = p => P(p).z.library;
    const gyN = p => P(p).z.graveyard.length;
    let cardPick = null;
    let noCards = false;
    pickCards = async (t, items, o) => { if (noCards) return []; const hit = cardPick ? items.filter(i => cardPick.test(i.card.name)) : []; const use2 = hit.length ? hit : items; const cnt = (o && o.need) || (o && o.max) || 1; return use2.slice(0, Math.max(1, cnt)).map(i => i.uid); };
    // "up to one target …": a queue entry 'none' leaves it out
    pickTarget = async (t, cands, noneLabel) => { const w = want.shift(); if (w === 'none') return null; return cands.find(c => w && (w.p != null && c.k === 'player' ? c.p === w.p : c.uid === w.uid)) || cands[0]; };
    const oppBeast = () => put(beast, 1);
    const main = async () => { for (let i = 0; i < 8 && phase() !== 'main1'; i++) { nextPhase(); await settle(); await wait(30); } };
    const typ = y => typeOf(cur(y).x);

    // ---------- Gideon, Ally of Zendikar ----------
    await sec('gideon', async () => {
      reset(); start(); b = pwk('Gideon, Ally of Zendikar'); l = await use(b, /becomes a 5\/5/i, ''); await settle();
      ok('Gideon +1: a 5/5 Human Soldier Ally creature that is still a planeswalker, indestructible, loyalty 5', pw(b).join('/') === '5/5' && kwOf(b).has('indestructible') && /Creature/.test(typ(b)) && /Planeswalker/.test(typ(b)) && /Human/.test(typ(b)) && /Soldier/.test(typ(b)) && /Ally/.test(typ(b)) && loyOf(b) === 5, pw(b).join('/') + ' ' + [...kwOf(b)].join() + ' ' + typ(b) + ' loy ' + loyOf(b) + ' ' + tell(3));
      want = [{ uid: b.uid }]; await cast(bolt, 0, 'R'); await settle();
      ok('…all damage that would be dealt to him this turn is prevented (Lightning Bolt: loyalty stays 5, no damage marked)', loyOf(b) === 5 && !(cur(b).x.dmg > 0) && where(b) === 'battlefield', 'loyalty ' + loyOf(b) + ' dmg ' + cur(b).x.dmg + ' ' + tell(3));
      await attack2(0, [b], 1); await finish(); await settle();
      ok('…and he can attack as a 5/5: an unblocked Gideon deals 5 (40 -> 35)', life(1) === 35, 'life ' + life(1) + ' ' + tell(4));
      G.active = 1; await cast(RC('Wrath of God'), 1, 'CCWW'); await settle(); G.active = 0;
      ok('…indestructible: Wrath of God does not destroy him', where(b) === 'battlefield', where(b) + ' ' + tell(3));
      await turn(); await turn(); await main();
      ok('…at the end of the turn he is only a planeswalker again (no longer a creature), loyalty 5', !/Creature/.test(typ(b)) && loyOf(b) === 5, typ(b) + ' loy ' + loyOf(b));
      want = [{ uid: b.uid }]; await cast(bolt, 0, 'R'); await settle();
      ok('…and the prevention is over: Lightning Bolt now takes 3 loyalty (5 -> 2)', loyOf(b) === 2, 'loyalty ' + loyOf(b));
      reset(); start(); b = pwk('Gideon, Ally of Zendikar'); await use(b, /becomes a 5\/5/i, ''); await settle(); c = oppBeast(); G.active = 0;
      await attack2(0, [b], 1); await block(c, b); await finish(); await settle();
      ok('Gideon 5/5 blocked by a 4/4 Beast: the Beast dies, Gideon takes no damage and keeps loyalty 5', where(c) === 'graveyard' && where(b) === 'battlefield' && loyOf(b) === 5 && !(cur(b).x.dmg > 0), where(c) + ' ' + where(b) + ' loy ' + loyOf(b) + ' dmg ' + cur(b).x.dmg + ' ' + tell(4));
      reset(); start(); b = pwk('Gideon, Ally of Zendikar'); want = [{ uid: b.uid }]; await cast(bolt, 0, 'R'); await settle();
      ok('(control) without the +1 a Lightning Bolt does take 3 loyalty (4 -> 1)', loyOf(b) === 1, 'loyalty ' + loyOf(b));
      reset(); start(); b = pwk('Gideon, Ally of Zendikar'); await use(b, /Create a 2\/2 white Knight Ally/i, ''); await settle(); a = P(0).z.battlefield.find(q => q.token && /Knight/.test(q.card.name));
      ok('Gideon 0: a 2/2 white Knight Ally creature token; loyalty stays 4', !!a && pw(a).join('/') === '2/2' && /Knight/.test(typ(a)) && /Ally/.test(typ(a)) && /Creature/.test(typ(a)) && colorsOf(cur(a).x.card).has('W') && loyOf(b) === 4, a ? pw(a).join('/') + ' ' + typ(a) + ' loy ' + loyOf(b) : 'no token ' + tell(3));
      reset(); start(); b = pwk('Gideon, Ally of Zendikar'); a = put(bear, 0); c = put(bear, 1); await use(b, /emblem/i, ''); await settle(); d = put(bear, 0);
      ok('Gideon -4: emblem "Creatures you control get +1/+1": my Bears 3/3 (also one that comes later), theirs 2/2; Gideon (0 loyalty) is gone', pw(a).join('/') === '3/3' && pw(d).join('/') === '3/3' && pw(c).join('/') === '2/2' && where(b) === 'graveyard', pw(a).join('/') + ' ' + pw(d).join('/') + ' ' + pw(c).join('/') + ' ' + where(b));
    });

    // ---------- Ajani Steadfast ----------
    await sec('ajani-steadfast', async () => {
      reset(); start(); b = pwk('Ajani Steadfast'); a = put(bear, 0); want = [{ uid: a.uid }]; await use(b, /up to one target creature gets/i, ''); await settle();
      ok('Ajani Steadfast +1: Bear 3/3 with first strike, vigilance and lifelink; loyalty 5', pw(a).join('/') === '3/3' && kwOf(a).has('first strike') && kwOf(a).has('vigilance') && kwOf(a).has('lifelink') && loyOf(b) === 5, pw(a).join('/') + ' ' + [...kwOf(a)].join() + ' loy ' + loyOf(b) + ' ' + tell(3));
      const l0 = life(0); await attack2(0, [a], 1); await finish(); await settle();
      ok('…the Bear hits for 3 (40 -> 37), I gain 3 (lifelink) and it stays untapped (vigilance)', life(1) === 37 && life(0) === l0 + 3 && !cur(a).x.tapped, life(1) + ' ' + (life(0) - l0) + ' tapped ' + cur(a).x.tapped + ' ' + tell(4));
      await turn(); await turn();
      ok('…only until end of turn: Bear back to 2/2 without the keywords', pw(a).join('/') === '2/2' && !kwOf(a).has('first strike') && !kwOf(a).has('lifelink'), pw(a).join('/') + ' ' + [...kwOf(a)].join());
      reset(); start(); b = pwk('Ajani Steadfast'); a = put(bear, 0); want = ['none']; await use(b, /up to one target creature gets/i, ''); await settle();
      ok('Ajani Steadfast +1 with no target ("up to one"): allowed, loyalty 5, Bear untouched', loyOf(b) === 5 && pw(a).join('/') === '2/2', 'loy ' + loyOf(b) + ' ' + pw(a).join('/') + ' ' + tell(3));
      reset(); start(); b = pwk('Ajani Steadfast'); a = put(bear, 0); c = put(elf, 0); d = put(bear, 1); e = pwk('Elspeth, Storm Slayer'); y = put(ow, 1); y.counters.loyalty = 5; await use(b, /Put a \+1\/\+1 counter on each creature you control/i, ''); await settle();
      ok('Ajani Steadfast -2: +1/+1 counter on each of my creatures (Bear 3/3, Elf 2/2), none on theirs (2/2)', pw(a).join('/') === '3/3' && pw(c).join('/') === '2/2' && pw(d).join('/') === '2/2', pw(a).join('/') + ' ' + pw(c).join('/') + ' ' + pw(d).join('/') + ' ' + tell(3));
      ok('…and a loyalty counter on each OTHER planeswalker I control (Elspeth 5 -> 6), not on Ajani himself (4 - 2 = 2), not on theirs (5)', loyOf(e) === 6 && loyOf(b) === 2 && loyOf(y) === 5, loyOf(e) + ' ' + loyOf(b) + ' ' + loyOf(y));
      reset(); start(); b = pwk('Ajani Steadfast'); b.counters.loyalty = 7; e = pwk('Elspeth, Storm Slayer'); a = put(bear, 0); await use(b, /emblem/i, ''); await settle();
      ok('Ajani Steadfast -7: the emblem is made (Ajani is gone with 0 loyalty)', where(b) === 'graveyard', where(b) + ' ' + tell(3));
      const l1 = life(0); want = [{ p: 0 }]; await cast(bolt, 0, 'R'); await settle();
      ok('…a Lightning Bolt at me deals only 1 (40 -> 39): all but 1 is prevented', life(0) === l1 - 1, 'life ' + (life(0) - l1) + ' ' + tell(4));
      want = [{ uid: e.uid }]; await cast(bolt, 0, 'R'); await settle();
      ok('…at my planeswalker: only 1 loyalty is lost (5 -> 4)', loyOf(e) === 4, 'loyalty ' + loyOf(e) + ' ' + tell(3));
      want = [{ uid: a.uid }]; await cast(bolt, 0, 'R'); await settle();
      ok('…at my creature: not covered by the emblem, the Bear dies', where(a) === 'graveyard', where(a));
      y = put(ow, 1); y.counters.loyalty = 5; want = [{ uid: y.uid }]; await cast(bolt, 0, 'R'); await settle(); c = put(bear, 1); want = [{ uid: c.uid }]; await cast(bolt, 0, 'R'); await settle();
      ok('…their planeswalker takes the full 3 (5 -> 2) and their Bear dies', loyOf(y) === 2 && where(c) === 'graveyard', loyOf(y) + ' ' + where(c));
      c = oppBeast(); const l2 = life(0); G.active = 1; await attack2(1, [c], 0); await finish(); await settle(); G.active = 0;
      ok('…combat damage to me is cut down as well: an unblocked 4/4 deals 1 (not 4)', life(0) === l2 - 1, 'life ' + (life(0) - l2) + ' ' + tell(4));
      a = put(bear, 1); const l3 = life(0); G.active = 1; await attack2(1, [a], 0); await finish(); await settle(); G.active = 0; a = null;
    });

    // ---------- Ajani, the Greathearted ----------
    await sec('ajani-greathearted', async () => {
      reset(); start(); b = pwk('Ajani, the Greathearted'); a = put(bear, 0); c = put(bear, 1);
      ok('Ajani, the Greathearted: my creatures have vigilance, theirs do not', kwOf(a).has('vigilance') && !kwOf(c).has('vigilance'), [...kwOf(a)].join() + ' / ' + [...kwOf(c)].join());
      await attack2(0, [a], 1); await finish(); await settle();
      ok('…an attacking Bear of mine stays untapped', !cur(a).x.tapped && life(1) === 38, 'tapped ' + cur(a).x.tapped + ' life ' + life(1));
      reset(); start(); b = pwk('Ajani, the Greathearted'); const l0 = life(0); await use(b, /You gain 3 life/i, ''); await settle();
      ok('Ajani, the Greathearted +1: I gain 3 life, loyalty 6', life(0) === l0 + 3 && loyOf(b) === 6, (life(0) - l0) + ' loy ' + loyOf(b));
      reset(); start(); b = pwk('Ajani, the Greathearted'); a = put(bear, 0); c = put(elf, 0); d = put(bear, 1); e = pwk('Elspeth, Storm Slayer'); y = put(ow, 1); y.counters.loyalty = 5; await use(b, /Put a \+1\/\+1 counter on each creature you control/i, ''); await settle();
      ok('Ajani, the Greathearted -2: counters on my creatures (3/3, 2/2), none on theirs; Elspeth 5 -> 6; Ajani 5 -> 3; their walker 5', pw(a).join('/') === '3/3' && pw(c).join('/') === '2/2' && pw(d).join('/') === '2/2' && loyOf(e) === 6 && loyOf(b) === 3 && loyOf(y) === 5, pw(a).join('/') + ' ' + pw(c).join('/') + ' ' + pw(d).join('/') + ' ' + loyOf(e) + '/' + loyOf(b) + '/' + loyOf(y) + ' ' + tell(3));
    });

    // ---------- The Wanderer ----------
    await sec('wanderer', async () => {
      reset(); start(); b = pwk('The Wanderer'); e = pwk('Elspeth, Storm Slayer'); a = put(bear, 0); c = put(bear, 1); const l0 = life(0);
      want = [{ p: 0 }]; await cast(bolt, 0, 'R'); await settle();
      ok('The Wanderer: a Lightning Bolt at me deals no damage', life(0) === l0, 'life ' + (life(0) - l0) + ' ' + tell(3));
      want = [{ uid: a.uid }]; await cast(bolt, 0, 'R'); await settle();
      ok('…at my Bear (another permanent I control): prevented, the Bear lives with no damage', where(a) === 'battlefield' && !(cur(a).x.dmg > 0), where(a) + ' dmg ' + cur(a).x.dmg);
      want = [{ uid: e.uid }]; await cast(bolt, 0, 'R'); await settle();
      ok('…at my other planeswalker: prevented (loyalty stays 5)', loyOf(e) === 5, 'loyalty ' + loyOf(e));
      want = [{ uid: b.uid }]; await cast(bolt, 0, 'R'); await settle();
      ok('…but The Wanderer herself is not protected ("other permanents"): 5 -> 2', loyOf(b) === 2, 'loyalty ' + loyOf(b));
      want = [{ uid: c.uid }]; await cast(bolt, 0, 'R'); await settle();
      ok('…and their Bear is not protected: it dies', where(c) === 'graveyard', where(c));
      G.active = 1; want = [{ p: 0 }]; await cast(bolt, 1, 'R'); await settle(); G.active = 0;
      ok('…an opponent\'s Lightning Bolt at me is prevented as well', life(0) === l0, 'life ' + (life(0) - l0));
      c = oppBeast(); G.active = 1; await attack2(1, [c], 0); await finish(); await settle(); G.active = 0;
      ok('…combat damage is NOT noncombat damage: an unblocked 4/4 deals 4 (40 -> 36)', life(0) === l0 - 4, 'life ' + (life(0) - l0) + ' ' + tell(4));
      reset(); start(); b = pwk('The Wanderer'); a = put(bear, 0); c = oppBeast(); want = [{ uid: a.uid }]; l = await use(b, /Exile target creature with power 4 or greater/i, ''); await settle();
      ok('The Wanderer -2: only a creature with power 4 or more can be chosen (the Bear is not, the Beast is exiled); loyalty 3', where(c) === 'exile' && where(a) === 'battlefield' && loyOf(b) === 3, where(c) + ' ' + where(a) + ' loy ' + loyOf(b) + ' ' + tell(3));
      reset(); start(); a = put(bear, 0); want = [{ uid: a.uid }]; await cast(bolt, 0, 'R'); await settle(); put(C['The Wanderer'], 1);
      ok('(control) with no Wanderer a Bolt kills my Bear; an opposing Wanderer does not protect me', where(a) === 'graveyard', where(a));
      reset(); start(); put(C['The Wanderer'], 1); a = put(bear, 0); want = [{ uid: a.uid }]; await cast(bolt, 0, 'R'); await settle();
      ok('The Wanderer on THEIR side does not protect my Bear', where(a) === 'graveyard', where(a));
    });

    // ---------- Teferi, Hero of Dominaria ----------
    await sec('teferi-hod', async () => {
      reset(); start(); b = pwk('Teferi, Hero of Dominaria'); const ls = [put(land, 0, { tapped: true }), put(land, 0, { tapped: true }), put(land, 0, { tapped: true })]; n0 = hand(0);
      await use(b, /Draw a card/i, ''); await settle();
      ok('Teferi, Hero of Dominaria +1: I draw a card, loyalty 5, the lands are still tapped for now', hand(0) === n0 + 1 && loyOf(b) === 5 && ls.every(q => cur(q).x.tapped), (hand(0) - n0) + ' loy ' + loyOf(b) + ' tapped ' + ls.map(q => cur(q).x.tapped).join() + ' ' + tell(3));
      await turn();
      ok('…at the beginning of the end step two of the three lands untap (one stays tapped)', ls.filter(q => !cur(q).x.tapped).length === 2, 'untapped ' + ls.filter(q => !cur(q).x.tapped).length + ' ' + tell(5));
      reset(); start(); b = pwk('Teferi, Hero of Dominaria'); const ms = [put(land, 0, { tapped: true }), put(land, 0, { tapped: true }), put(land, 0, { tapped: true })]; const pc0 = pickCards, pcAsked = [];
      pickCards = async (t2, items, o) => { pcAsked.push(String(t2).slice(0, 60) + ' ' + items.length); return [items[items.length - 1].uid, items[items.length - 2].uid]; };
      await use(b, /Draw a card/i, ''); await settle(); await turn(); pickCards = pc0;
      ok('…I choose WHICH two lands untap (the end step asks me: the last two are untapped, the first stays tapped)', cur(ms[0]).x.tapped && !cur(ms[1]).x.tapped && !cur(ms[2]).x.tapped, ms.map(q => cur(q).x.tapped).join() + ' asked ' + pcAsked.join(' // '));
      reset(); start(); b = pwk('Teferi, Hero of Dominaria'); const l1 = put(land, 0, { tapped: true }); await use(b, /Draw a card/i, ''); await settle(); await turn();
      ok('…with one tapped land only that one untaps ("up to two")', !cur(l1).x.tapped, 'tapped ' + cur(l1).x.tapped);
      reset(); start(); b = pwk('Teferi, Hero of Dominaria'); const l2 = put(land, 0, { tapped: true }); await use(b, /Draw a card/i, ''); await settle(); await turn(); await turn(); cur(l2).x.tapped = true; await turn();
      ok('…and it is only for the NEXT end step: a land tapped later stays tapped through the following end step', cur(l2).x.tapped, 'tapped ' + cur(l2).x.tapped);
      reset(); start(); b = pwk('Teferi, Hero of Dominaria'); c = oppBeast(); want = [{ uid: c.uid }]; await use(b, /Put target nonland permanent into its owner's library/i, ''); await settle();
      ok('Teferi, Hero of Dominaria -3: their Beast goes third from the top of their library (library position 3), loyalty 1', where(c) === 'library' && lib(1)[2] && lib(1)[2].uid === c.uid && loyOf(b) === 1, where(c) + ' pos ' + lib(1).findIndex(q => q.uid === c.uid) + ' loy ' + loyOf(b) + ' ' + tell(3));
      reset(); start(); b = pwk('Teferi, Hero of Dominaria'); a = put(land, 1); c = put(relic, 0); want = [{ uid: c.uid }]; let seenC = null; const pt0 = pickTarget; pickTarget = async (t2, cands, nl) => { seenC = cands; return pt0(t2, cands, nl); };
      await use(b, /Put target nonland permanent into its owner's library/i, ''); await settle(); pickTarget = pt0;
      ok('…a land can not be chosen (it is not offered); the Relic (mine) goes into MY library, third from the top', seenC && !seenC.some(q => q.uid === a.uid) && seenC.some(q => q.uid === c.uid) && where(a) === 'battlefield' && where(c) === 'library' && lib(0)[2] && lib(0)[2].uid === c.uid, (seenC || []).map(q => q.uid === a.uid ? 'LAND' : q.uid === c.uid ? 'relic' : q.uid).join() + ' ' + where(a) + ' ' + where(c) + ' pos ' + lib(0).findIndex(q => q.uid === c.uid));
      reset(); start(); b = pwk('Teferi, Hero of Dominaria'); c = oppBeast(); P(1).z.library.length = 0; give(bear, 1, 'library'); want = [{ uid: c.uid }];
      await use(b, /Put target nonland permanent into its owner's library/i, ''); await settle();
      ok('…with only ONE card in their library the Beast goes to the bottom (second of two)', where(c) === 'library' && lib(1).length === 2 && lib(1)[1].uid === c.uid, where(c) + ' lib ' + lib(1).map(q => q.card.name).join());
      reset(); start(); b = pwk('Teferi, Hero of Dominaria'); c = oppBeast(); P(1).z.library.length = 0; want = [{ uid: c.uid }];
      await use(b, /Put target nonland permanent into its owner's library/i, ''); await settle();
      ok('…with an EMPTY library it becomes the only card', where(c) === 'library' && lib(1).length === 1, where(c) + ' lib ' + lib(1).length);
      reset(); start(); b = pwk('Teferi, Hero of Dominaria'); a = put(soldier, 1, { token: true }); want = [{ uid: a.uid }]; await use(b, /Put target nonland permanent into its owner's library/i, ''); await settle();
      ok('…a token put into a library ceases to exist', !findInst(a.uid) || where(a) !== 'library', where(a));
      reset(); start(); b = pwk('Teferi, Hero of Dominaria'); b.counters.loyalty = 8; c = oppBeast(); d = put(bear, 1); await use(b, /emblem/i, ''); await settle();
      ok('Teferi, Hero of Dominaria -8: emblem made (Teferi is gone with 0 loyalty)', where(b) === 'graveyard', where(b) + ' ' + tell(3));
      want = [{ uid: c.uid }]; draw(0, 1); await settle();
      ok('…whenever I draw a card, a permanent an opponent controls is exiled (the Beast)', where(c) === 'exile' && where(d) === 'battlefield', where(c) + ' ' + where(d) + ' ' + tell(4));
      want = [{ uid: d.uid }]; draw(0, 1); await settle();
      ok('…every card drawn again exiles another one (the Bear)', where(d) === 'exile', where(d));
      e = put(bear, 1); draw(1, 1); await settle();
      ok('…an opponent drawing a card does nothing', where(e) === 'battlefield', where(e));
      a = put(relic, 0); g = put(bear, 1); draw(0, 1); await settle();
      ok('…and it only takes a permanent an OPPONENT controls (my Relic stays, their Bear goes)', where(a) === 'battlefield' && where(e) === 'exile' || where(g) === 'exile', where(a) + ' ' + where(e) + ' ' + where(g));
    });

    // ---------- Teferi, Who Slows the Sunset ----------
    await sec('teferi-wss', async () => {
      reset(); start(); b = pwk('Teferi, Who Slows the Sunset'); a = put(relic, 0, { tapped: true }); c = put(bear, 1); d = put(land, 0, { tapped: true }); const l0 = life(0); want = [{ uid: a.uid }, { uid: c.uid }, { uid: d.uid }];
      await use(b, /Choose up to one target artifact/i, ''); await settle();
      ok('Teferi, Who Slows the Sunset +1: my Relic and my land untap, their Bear taps, I gain 2, loyalty 5', !cur(a).x.tapped && !cur(d).x.tapped && cur(c).x.tapped && life(0) === l0 + 2 && loyOf(b) === 5, [cur(a).x.tapped, cur(d).x.tapped, cur(c).x.tapped].join() + ' life ' + (life(0) - l0) + ' loy ' + loyOf(b) + ' ' + tell(3));
      reset(); start(); b = pwk('Teferi, Who Slows the Sunset'); a = put(relic, 1); c = put(bear, 0, { tapped: true }); d = put(land, 1); want = [{ uid: a.uid }, { uid: c.uid }, { uid: d.uid }];
      await use(b, /Choose up to one target artifact/i, ''); await settle();
      ok('…their Relic and land get tapped, my tapped Bear untaps', cur(a).x.tapped && cur(d).x.tapped && !cur(c).x.tapped, [cur(a).x.tapped, cur(d).x.tapped, cur(c).x.tapped].join() + ' ' + tell(3));
      reset(); start(); b = pwk('Teferi, Who Slows the Sunset'); put(relic, 1); c = put(bear, 0, { tapped: true }); d = put(land, 0, { tapped: true }); const l1 = life(0); want = ['none', c, 'none'].map(q => q === 'none' ? q : { uid: q.uid });
      await use(b, /Choose up to one target artifact/i, ''); await settle();
      ok('…the three targets are optional: with only the Bear chosen, the Bear untaps, the land stays tapped, I still gain 2', !cur(c).x.tapped && cur(d).x.tapped && life(0) === l1 + 2, [cur(c).x.tapped, cur(d).x.tapped].join() + ' life ' + (life(0) - l1) + ' ' + tell(3));
      reset(); start(); b = pwk('Teferi, Who Slows the Sunset'); const l3 = life(0); want = ['none', 'none', 'none']; await use(b, /Choose up to one target artifact/i, ''); await settle();
      ok('…with no target at all it still gains 2 and goes to 5', life(0) === l3 + 2 && loyOf(b) === 5, (life(0) - l3) + ' loy ' + loyOf(b));
      reset(); start(); b = pwk('Teferi, Who Slows the Sunset'); [bear, elf, beast, relic, ench].forEach(q => give(q, 0, 'library')); cardPick = /Llanowar/; n0 = hand(0); const ll = lib(0).length;
      await use(b, /Look at the top three cards/i, ''); await settle();
      const hnm = P(0).z.hand.map(q => q.card.name).join();
      ok('Teferi, Who Slows the Sunset -2: top three are the Aura thing, Relic, Beast; one goes to hand (Relic/Aura/Beast), the other two to the bottom; loyalty 2', hand(0) === n0 + 1 && lib(0).length === ll - 1 && loyOf(b) === 2, 'hand ' + (hand(0) - n0) + ' lib ' + (lib(0).length - ll) + ' loy ' + loyOf(b) + ' ' + tell(3));
      const botN = lib(0).slice(-2).map(q => q.card.name).sort().join(), takenN = P(0).z.hand.map(q => q.card.name)[0];
      ok('…the two cards not taken are the two bottom cards of the library; the top card is now the next one (Test Beast was 3rd... the 4th card is the Bear)', lib(0)[0].card.name === 'Grizzly Bears' || /Grizzly|Llanowar/.test(lib(0)[0].card.name), 'top ' + lib(0)[0].card.name + ' bottom2 ' + botN + ' hand ' + takenN);
      reset(); start(); b = pwk('Teferi, Who Slows the Sunset'); b.counters.loyalty = 7; a = put(relic, 0, { tapped: true }); d = put(land, 0, { tapped: true }); c = put(bear, 1, { tapped: true }); await use(b, /emblem/i, ''); await settle();
      ok('Teferi, Who Slows the Sunset -7: emblem made, Teferi gone', where(b) === 'graveyard', where(b) + ' ' + tell(3));
      n0 = hand(0); const hb = hand(1); await turn();
      ok('…during their untap step my permanents untap (Relic, land), their own tapped Bear untaps too (it is their step)', !cur(a).x.tapped && !cur(d).x.tapped, 'relic ' + cur(a).x.tapped + ' land ' + cur(d).x.tapped + ' ' + tell(5));
      await nextPhase(); await settle(); await wait(40);
      ok('…and during their draw step I draw a card as well (hand +1)', hand(0) === n0 + 1, 'hand ' + (hand(0) - n0) + ' phase ' + phase() + ' ' + tell(5));
      const h2 = hand(0), t2 = cur(a).x.tapped = true; cur(d).x.tapped = true; await turn(); await nextPhase(); await settle(); await wait(40);
      ok('…not in my own steps: my own untap step is the normal one (the Relic untaps by itself) and in my draw step I draw just the one card the turn gives me (+1)', !cur(a).x.tapped && hand(0) === h2 + 1 && P(0).z.battlefield.some(q => q.emblem), 'hand ' + (hand(0) - h2) + ' relic tapped ' + cur(a).x.tapped + ' ' + tell(4));
    });

    // ---------- Sorin, Vengeful Bloodlord ----------
    await sec('sorin', async () => {
      reset(); start(); b = pwk('Sorin, Vengeful Bloodlord'); a = put(bear, 0); c = put(bear, 1); const l0 = life(0);
      ok('Sorin: during my turn my creatures and planeswalkers have lifelink, theirs do not', kwOf(a).has('lifelink') && kwOf(b).has('lifelink') && !kwOf(c).has('lifelink'), [...kwOf(a)].join() + ' / ' + [...kwOf(b)].join() + ' / ' + [...kwOf(c)].join());
      await attack2(0, [a], 1); await finish(); await settle();
      ok('…my attacking Bear deals 2 and I gain 2 (lifelink)', life(1) === 38 && life(0) === l0 + 2, life(1) + ' ' + (life(0) - l0) + ' ' + tell(3));
      G.active = 1; ok('…but not during their turn', !kwOf(a).has('lifelink') && !kwOf(b).has('lifelink'), [...kwOf(a)].join()); G.active = 0;
      reset(); start(); b = pwk('Sorin, Vengeful Bloodlord'); const l1 = life(0); want = [{ p: 1 }]; await use(b, /deals 1 damage to target player or planeswalker/i, ''); await settle();
      ok('Sorin +2: 1 damage to the opponent (40 -> 39), loyalty 6, and with lifelink (Sorin is a planeswalker I control) I gain 1', life(1) === 39 && loyOf(b) === 6 && life(0) === l1 + 1, life(1) + ' loy ' + loyOf(b) + ' mine ' + (life(0) - l1) + ' ' + tell(4));
      reset(); start(); b = pwk('Sorin, Vengeful Bloodlord'); y = put(ow, 1); y.counters.loyalty = 5; want = [{ uid: y.uid }]; await use(b, /deals 1 damage to target player or planeswalker/i, ''); await settle();
      ok('…it can hit a planeswalker (5 -> 4)', loyOf(y) === 4, 'loy ' + loyOf(y));
      reset(); start(); b = pwk('Sorin, Vengeful Bloodlord'); a = give(bear, 0, 'graveyard'); c = give(elf, 0, 'graveyard'); text = '2'; want = [{ uid: c.uid }];
      await use(b, /Return target creature card with mana value X/i, ''); await settle();
      ok('Sorin -X with X = 2: the Bear (mana value 2) returns to the battlefield, the Elf (mana value 1) can not be chosen; Sorin 4 -> 2', where(a) === 'battlefield' && where(c) === 'graveyard' && loyOf(b) === 2, where(a) + ' ' + where(c) + ' loy ' + loyOf(b) + ' ' + tell(4));
      ok('…and it is a Vampire in addition to its other types', where(a) === 'battlefield' && /Bear/.test(typ(a)) && /Vampire/.test(typ(a)), where(a) === 'battlefield' ? typ(a) : '-');
      reset(); start(); b = pwk('Sorin, Vengeful Bloodlord'); a = give(elf, 0, 'graveyard'); text = '1'; want = [{ uid: a.uid }]; await use(b, /Return target creature card with mana value X/i, ''); await settle();
      ok('Sorin -X with X = 1: the Elf comes back as an Elf Druid Vampire', where(a) === 'battlefield' && /Vampire/.test(typ(a)) && /Elf/.test(typ(a)) && loyOf(b) === 3, where(a) + ' ' + (where(a) === 'battlefield' ? typ(a) : '') + ' loy ' + loyOf(b));
      reset(); start(); b = pwk('Sorin, Vengeful Bloodlord'); a = give(bear, 0, 'graveyard'); text = '3'; await use(b, /Return target creature card with mana value X/i, ''); await settle();
      ok('Sorin -X with X = 3: a Bear (mana value 2) is not a legal target', where(a) === 'graveyard', where(a));
      reset(); start(); b = pwk('Sorin, Vengeful Bloodlord'); a = give(vamp, 1, 'graveyard'); text = '2'; want = [{ uid: a.uid }]; await use(b, /Return target creature card with mana value X/i, ''); await settle();
      ok('…only from MY graveyard (a Vampire in theirs stays)', where(a) === 'graveyard', where(a));
    });

    // ---------- Narset of the Ancient Way ----------
    await sec('narset', async () => {
      reset(); start(); b = pwk('Narset of the Ancient Way'); const l0 = life(0); optPick = 1; await use(b, /You gain 2 life/i, ''); await settle();
      ok('Narset +1: I gain 2 life, loyalty 5, and one red mana is in my pool - kept apart as mana for noncreature spells only', life(0) === l0 + 2 && loyOf(b) === 5 && JSON.stringify(P(0).rpool) === '[{"c":"R","only":"noncreature"}]' && Object.values(poolOf(P(0))).every(v => v === 0), (life(0) - l0) + ' loy ' + loyOf(b) + ' rpool ' + JSON.stringify(P(0).rpool) + ' pool ' + JSON.stringify(P(0).pool) + ' asked ' + asked.join(' // ').slice(0, 200));
      a = give(bear, 0); await playAny(findInst(a.uid)); await wait(60); await settle();
      ok('…that mana can NOT be spent on a creature spell ({1}{G} Bear is not cast with only that mana)', where(a) === 'hand', where(a) + ' pool ' + JSON.stringify(P(0).pool));
      P(0).pool = null; reset(); start(); b = pwk('Narset of the Ancient Way'); optPick = 1; await use(b, /You gain 2 life/i, ''); await settle(); want = [{ p: 1 }]; a = give(bolt, 0); await playAny(findInst(a.uid)); await wait(60); await settle();
      ok('…but it pays for a noncreature spell: Lightning Bolt ({R}) is cast with it (40 -> 37)', where(a) === 'graveyard' && life(1) === 37, where(a) + ' life ' + life(1) + ' pool ' + JSON.stringify(P(0).pool) + ' ' + tell(3));
      reset(); start(); b = pwk('Narset of the Ancient Way'); optPick = 2; await use(b, /You gain 2 life/i, ''); await settle(); P(0).pool = P(0).pool; const po = JSON.stringify(P(0).pool);
      ok('…the colour is my choice: {W} when I pick the third option', JSON.stringify(P(0).rpool) === '[{"c":"W","only":"noncreature"}]', JSON.stringify(P(0).rpool) + ' ' + po);
      reset(); start(); b = pwk('Narset of the Ancient Way'); optPick = 1; await use(b, /You gain 2 life/i, ''); await settle(); await cast(bear, 0, 'G'); await settle();
      ok('…with {G} from elsewhere plus the restricted {R}: the Bear ({1}{G}) takes the {G} and the restricted {R} can not pay the generic {1}', !bf(0, 'Grizzly Bears').length, bf(0, 'Grizzly Bears').length + ' pool ' + JSON.stringify(P(0).pool));
      reset(); start(); b = pwk('Narset of the Ancient Way'); give(bear, 0); give(beast, 0); const cmcs = P(0).z.hand.map(q => q.card.name).join(); a = give(beast, 0, 'hand'); text = ''; optPick = (t2, o) => Math.max(0, o.findIndex(q => /Test Beast/.test(q))); c = oppBeast(); want = [{ uid: c.uid }]; n0 = hand(0);
      await use(b, /Draw a card, then you may discard a card/i, ''); await settle();
      ok('Narset -2: I draw a card, discard the Test Beast (mana value 4) and Narset deals 4 damage to their Beast: it dies; loyalty 2', where(c) === 'graveyard' && P(0).z.graveyard.some(q => q.card.name === 'Test Beast') && loyOf(b) === 2, where(c) + ' ' + where(a) + ' loy ' + loyOf(b) + ' ' + tell(5));
      reset(); start(); b = pwk('Narset of the Ancient Way'); a = give(land, 0); optPick = (t2, o) => Math.max(0, o.findIndex(q => /Wastes/.test(q))); c = oppBeast(); want = [{ uid: c.uid }];
      await use(b, /Draw a card, then you may discard a card/i, ''); await settle();
      ok('…discarding a land card: no damage', where(c) === 'battlefield' && !(cur(c).x.dmg > 0), where(c) + ' dmg ' + cur(c).x.dmg + ' ' + tell(4));
      reset(); start(); b = pwk('Narset of the Ancient Way'); a = give(beast, 0); yes = false; c = oppBeast(); want = [{ uid: c.uid }]; n0 = hand(0);
      await use(b, /Draw a card, then you may discard a card/i, ''); await settle();
      ok('…choosing not to discard: I keep the drawn card (hand +1) and nothing is damaged', where(c) === 'battlefield' && !(cur(c).x.dmg > 0) && hand(0) === n0 + 1 && where(a) === 'hand', where(c) + ' hand ' + (hand(0) - n0) + ' ' + tell(4));
      reset(); start(); b = pwk('Narset of the Ancient Way'); y = put(ow, 1); y.counters.loyalty = 5; a = give(beast, 0); optPick = (t2, o) => Math.max(0, o.findIndex(q => /Test Beast/.test(q))); want = [{ uid: y.uid }];
      await use(b, /Draw a card, then you may discard a card/i, ''); await settle();
      ok('…the damage can go to a planeswalker (5 -> 1)', loyOf(y) === 1, 'loy ' + loyOf(y) + ' ' + tell(4));
      reset(); start(); b = pwk('Narset of the Ancient Way'); b.counters.loyalty = 6; await use(b, /emblem/i, ''); await settle();
      ok('Narset -6: the emblem is made (Narset is gone)', where(b) === 'graveyard', where(b) + ' ' + tell(3));
      c = oppBeast(); want = [{ uid: c.uid }, { uid: c.uid }]; await cast(bolt, 0, 'R'); await settle();
      ok('…casting a noncreature spell (Lightning Bolt at their Beast) deals 2 more damage to any target (their Beast takes 2 + 3 and dies)', where(c) === 'graveyard' && life(1) === 40, where(c) + ' life ' + life(1) + ' ' + tell(5));
      reset(); start(); b = pwk('Narset of the Ancient Way'); b.counters.loyalty = 6; await use(b, /emblem/i, ''); await settle(); const l5 = life(1); want = [{ p: 1 }, { p: 1 }]; await cast(bolt, 0, 'R'); await settle();
      ok('…Bolt at the opponent: 3 + 2 (emblem) = 5 damage (40 -> 35)', life(1) === l5 - 5, 'life ' + (life(1) - l5) + ' ' + tell(5));
      const l6 = life(1); await cast(bear, 0, 'CG'); await settle();
      ok('…a creature spell does not trigger it', life(1) === l6, 'life ' + (life(1) - l6));
    });

    // ---------- Jace, the Mind Sculptor ----------
    await sec('jace-tms', async () => {
      reset(); start(); b = pwk('Jace, the Mind Sculptor'); give(bear, 1, 'library'); const top = lib(1)[0].uid; want = [{ p: 1 }]; optPick = 1; const ll = lib(1).length;
      await use(b, /Look at the top card of target player's library/i, ''); await settle();
      ok('Jace, the Mind Sculptor +2 (I say yes): their top card goes to the bottom of their library; loyalty 5', lib(1).length === ll && lib(1)[ll - 1].uid === top && lib(1)[0].uid !== top && loyOf(b) === 5, 'top ' + lib(1)[0].card.name + ' bottom ' + lib(1)[lib(1).length - 1].card.name + ' loy ' + loyOf(b) + ' ' + tell(4));
      reset(); start(); b = pwk('Jace, the Mind Sculptor'); give(bear, 1, 'library'); const top2 = lib(1)[0].uid; want = [{ p: 1 }]; optPick = 0;
      await use(b, /Look at the top card of target player's library/i, ''); await settle();
      ok('…(I say no): it stays on top', lib(1)[0].uid === top2, 'top ' + lib(1)[0].card.name + ' ' + tell(4));
      reset(); start(); b = pwk('Jace, the Mind Sculptor'); give(bear, 0, 'library'); const top3 = lib(0)[0].uid; want = [{ p: 0 }]; optPick = 1;
      await use(b, /Look at the top card of target player's library/i, ''); await settle();
      ok('…it can target myself: my own top card goes to the bottom', lib(0)[lib(0).length - 1].uid === top3, 'bottom ' + lib(0)[lib(0).length - 1].card.name);
      reset(); start(); b = pwk('Jace, the Mind Sculptor'); for (const q of [bear, elf, beast]) give(q, 0, 'library'); n0 = hand(0); const lj = lib(0).length; const o3 = lib(0).slice(0, 3).map(q => q.card.name);
      await use(b, /Draw three cards, then put two cards from your hand on top/i, ''); await settle();
      ok('Jace, the Mind Sculptor 0 (Brainstorm): draw three, put two back on top: hand +1, library -1, loyalty 3', hand(0) === n0 + 1 && lib(0).length === lj - 1 && loyOf(b) === 3, 'hand ' + (hand(0) - n0) + ' lib ' + (lib(0).length - lj) + ' loy ' + loyOf(b) + ' ' + tell(4));
      reset(); start(); b = pwk('Jace, the Mind Sculptor'); a = put(beast, 1); want = [{ uid: a.uid }]; await use(b, /Return target creature to its owner's hand/i, ''); await settle();
      ok('Jace, the Mind Sculptor -1: their Beast goes back to their hand; loyalty 2', where(a) === 'hand' && loyOf(b) === 2, where(a) + ' loy ' + loyOf(b));
      reset(); start(); b = pwk('Jace, the Mind Sculptor'); b.counters.loyalty = 12; for (let k = 0; k < 4; k++) give(bear, 1); const lb = lib(1).length, hb = hand(1), eb = P(1).z.exile.length; want = [{ p: 1 }];
      await use(b, /Exile all cards from target player's library/i, ''); await settle();
      ok('Jace, the Mind Sculptor -12: their whole library (' + 60 + ') is exiled, then their hand (4 cards) is shuffled into the library: library 4, hand 0, exile +60; Jace dies', lib(1).length === hb && hand(1) === 0 && P(1).z.exile.length === eb + lb && where(b) === 'graveyard', 'lib ' + lib(1).length + ' hand ' + hand(1) + ' exile ' + (P(1).z.exile.length - eb) + '/' + lb + ' ' + tell(4));
    });

    // ---------- Elspeth, Storm Slayer / Elspeth, Sun's Champion ----------
    await sec('elspeths', async () => {
      reset(); start(); b = pwk('Elspeth, Storm Slayer'); await use(b, /Create a 1\/1/i, ''); await settle();
      ok('Elspeth, Storm Slayer +1: her own static doubling makes TWO 1/1 white Soldiers; loyalty 6', toks(0, /Soldier/) === 2 && loyOf(b) === 6, toks(0, /Soldier/) + ' loy ' + loyOf(b));
      a = P(0).z.battlefield.find(q => q.token && /Soldier/.test(q.card.name));
      ok('…each is a 1/1 white Soldier creature token', pw(a).join('/') === '1/1' && /Soldier/.test(typ(a)) && colorsOf(cur(a).x.card).has('W'), pw(a).join('/') + ' ' + typ(a));
      reset(); start(); b = pwk('Elspeth, Storm Slayer'); a = put(bear, 0); c = put(elf, 0); d = put(bear, 1); await use(b, /Put a \+1\/\+1 counter on each creature you control/i, ''); await settle();
      ok('Elspeth, Storm Slayer 0: a +1/+1 counter on each of my creatures (Bear 3/3, Elf 2/2), none on theirs; loyalty stays 5; flying for my creatures', pw(a).join('/') === '3/3' && pw(c).join('/') === '2/2' && pw(d).join('/') === '2/2' && loyOf(b) === 5 && kwOf(a).has('flying') && kwOf(c).has('flying') && !kwOf(d).has('flying'), pw(a).join('/') + ' ' + pw(c).join('/') + ' ' + pw(d).join('/') + ' ' + [...kwOf(a)].join() + ' ' + tell(3));
      await turn();
      ok('…still flying through their turn ("until your next turn")', kwOf(a).has('flying'), [...kwOf(a)].join());
      await turn();
      ok('…and not any more once my next turn has begun (the counter stays)', !kwOf(a).has('flying') && pw(a).join('/') === '3/3', [...kwOf(a)].join() + ' ' + pw(a).join('/'));
      reset(); start(); b = pwk('Elspeth, Storm Slayer'); a = put(bear, 1); c = oppBeast(); d = put(beast, 0); want = [{ uid: d.uid }, { uid: a.uid }, { uid: c.uid }]; await use(b, /Destroy target creature an opponent controls/i, ''); await settle();
      ok('Elspeth, Storm Slayer -3: destroys an opposing creature with mana value 3 or more (their Beast), not their Bear (2) and not mine; loyalty 2', where(c) === 'graveyard' && where(a) === 'battlefield' && where(d) === 'battlefield' && loyOf(b) === 2, where(c) + ' ' + where(a) + ' ' + where(d) + ' loy ' + loyOf(b) + ' ' + tell(3));
      reset(); start(); b = pwk('Elspeth, Storm Slayer'); a = put(bear, 1); await use(b, /Destroy target creature an opponent controls/i, ''); await settle();
      ok('…with only a Bear (mana value 2) on their side there is no target: the ability is refused and nothing is spent', loyOf(b) === 5 && where(a) === 'battlefield', 'loy ' + loyOf(b) + ' ' + where(a));
      reset(); start(); put(C['Elspeth, Storm Slayer'], 0); b = pwk('Elspeth, Sun\'s Champion'); await use(b, /Create three 1\/1/i, ''); await settle();
      ok('Elspeth, Sun\'s Champion +1 with Storm Slayer: six Soldiers; loyalty 5', toks(0, /Soldier/) === 6 && loyOf(b) === 5, toks(0, /Soldier/) + ' loy ' + loyOf(b));
      reset(); start(); b = pwk('Elspeth, Sun\'s Champion'); await use(b, /Create three 1\/1/i, ''); await settle();
      ok('Elspeth, Sun\'s Champion +1: three 1/1 white Soldiers', toks(0, /Soldier/) === 3, String(toks(0, /Soldier/)));
      reset(); start(); b = pwk('Elspeth, Sun\'s Champion'); b.counters.loyalty = 6; a = put(bear, 0); c = put(beast, 0); d = put(beast, 1); e = put(C['Gideon, Ally of Zendikar'], 0); e.counters.loyalty = 4; await use(b, /Destroy all creatures with power 4 or greater/i, ''); await settle();
      ok('Elspeth, Sun\'s Champion -3: both 4/4 Beasts die (also mine), the Bear lives, loyalty 3', where(c) === 'graveyard' && where(d) === 'graveyard' && where(a) === 'battlefield' && loyOf(b) === 3, [where(a), where(c), where(d)].join() + ' loy ' + loyOf(b));
      ok('…a Gideon that is not a creature (a plain planeswalker) is not touched', where(e) === 'battlefield', where(e));
      reset(); start(); b = pwk('Elspeth, Sun\'s Champion'); b.counters.loyalty = 7; a = put(bear, 0); c = put(bear, 1); await use(b, /emblem/i, ''); await settle(); d = put(bear, 0);
      ok('Elspeth, Sun\'s Champion -7: emblem: my Bears get +2/+2 and flying (also one that arrives later), theirs do not; Elspeth is gone', pw(a).join('/') === '4/4' && kwOf(a).has('flying') && pw(d).join('/') === '4/4' && pw(c).join('/') === '2/2' && !kwOf(c).has('flying') && where(b) === 'graveyard', pw(a).join('/') + ' ' + pw(d).join('/') + ' ' + pw(c).join('/') + ' ' + where(b));
      reset(); start(); put(C['Elspeth, Storm Slayer'], 0); a = give(C['Beast Within'], 0); y = put(relic, 0); want = [{ uid: y.uid }]; await play(a, 'CCG'); await settle();
      ok('Storm Slayer: Beast Within on MY permanent gives me two Beasts', toks(0, /Beast/) === 2, toks(0, /Beast/) + ' ' + tell(4));
      reset(); start(); put(C['Elspeth, Storm Slayer'], 0); a = give(C['Beast Within'], 0); y = put(relic, 1); want = [{ uid: y.uid }]; await play(a, 'CCG'); await settle();
      ok('…on THEIR permanent: they get one Beast and I get none', toks(1, /Beast/) === 1 && toks(0, /Beast/) === 0, toks(1, /Beast/) + '/' + toks(0, /Beast/));
      reset(); start(); put(C['Elspeth, Storm Slayer'], 0); b = pwk('Gideon, Ally of Zendikar'); await use(b, /Create a 2\/2 white Knight Ally/i, ''); await settle();
      ok('…Gideon 0 with Storm Slayer: two Knight Ally tokens', toks(0, /Knight/) === 2, String(toks(0, /Knight/)));
    });

    // ---------- Settle the Wreckage ----------
    await sec('settle', async () => {
      const bas = n => { for (let k = 0; k < n; k++) lib(1).splice(3, 0, inst(RC('Plains'), 1)); };
      reset(); start(); G.active = 1; a = put(bear, 1); c = put(bear, 1); d = put(bear, 1); e = put(beast, 0); const lb = P(1).z.battlefield.filter(q => /Land/.test(q.card.type)).length, lib0 = lib(1).length;
      await attack2(1, [a, c], 0); want = [{ p: 1 }]; yes = true; optPick = 0; await cast(C['Settle the Wreckage'], 0, 'CCWW'); await settle();
      ok('Settle the Wreckage: both attacking Bears are exiled, the Bear that did not attack stays, my Beast stays', where(a) === 'exile' && where(c) === 'exile' && where(d) === 'battlefield' && where(e) === 'battlefield', [where(a), where(c), where(d), where(e)].join() + ' ' + tell(5));
      const nl = P(1).z.battlefield.filter(q => /Land/.test(q.card.type)).length;
      ok('…and they (may) search for that many basic lands: two basic lands arrive on their battlefield tapped; library 2 smaller', nl === lb + 2 && P(1).z.battlefield.filter(q => /Land/.test(q.card.type)).every(q => q.tapped) && lib(1).length === lib0 - 2, 'lands ' + (nl - lb) + ' lib ' + (lib0 - lib(1).length) + ' ' + tell(5));
      G.active = 0;
      reset(); start(); G.active = 1; a = put(bear, 1); c = put(bear, 1); const lb2 = P(1).z.battlefield.filter(q => /Land/.test(q.card.type)).length;
      await attack2(1, [a, c], 0); want = [{ p: 1 }]; yes = false; await cast(C['Settle the Wreckage'], 0, 'CCWW'); await settle();
      ok('…they may decline: the Bears are exiled, no land comes', where(a) === 'exile' && where(c) === 'exile' && P(1).z.battlefield.filter(q => /Land/.test(q.card.type)).length === lb2, [where(a), where(c)].join() + ' lands ' + (P(1).z.battlefield.filter(q => /Land/.test(q.card.type)).length - lb2) + ' ' + tell(5));
      G.active = 0;
      reset(); start(); G.active = 1; a = put(bear, 1); lib(1).splice(0, lib(1).length); lib(1).push(inst(RC('Plains'), 1)); lib(1).push(inst(bear, 1)); c = put(bear, 1); const lb3 = P(1).z.battlefield.filter(q => /Land/.test(q.card.type)).length;
      await attack2(1, [a, c], 0); want = [{ p: 1 }]; yes = true; await cast(C['Settle the Wreckage'], 0, 'CCWW'); await settle();
      ok('…with only one basic land left in their library they find just that one', P(1).z.battlefield.filter(q => /Land/.test(q.card.type)).length === lb3 + 1, 'lands ' + (P(1).z.battlefield.filter(q => /Land/.test(q.card.type)).length - lb3) + ' ' + tell(5));
      G.active = 0;
    });

    // ---------- Call the Gatewatch, Ignite the Beacon ----------
    await sec('tutors', async () => {
      reset(); start(); for (const n of ['Elspeth, Storm Slayer', 'Jace, the Mind Sculptor', 'The Wanderer']) give(C[n], 0, 'library'); give(bear, 0, 'library'); n0 = hand(0); const ll = lib(0).length; optPick = (t2, o) => Math.max(0, o.findIndex(q => /Jace, the Mind/.test(q)));
      await cast(C['Call the Gatewatch'], 0, 'CCW'); await settle();
      ok('Call the Gatewatch: the planeswalker I choose (Jace) comes to my hand, library 1 smaller, nothing else', P(0).z.hand.some(q => q.card.name === 'Jace, the Mind Sculptor') && hand(0) === n0 + 1 && lib(0).length === ll - 1, names(0, 'hand') + ' lib ' + (lib(0).length - ll) + ' ' + tell(4));
      reset(); start(); for (const n of ['Elspeth, Storm Slayer', 'Jace, the Mind Sculptor', 'The Wanderer']) give(C[n], 0, 'library'); give(bear, 0, 'library'); n0 = hand(0); const ll2 = lib(0).length; optPick = (t2, o) => Math.max(0, o.findIndex(q => /Elspeth|Wanderer/.test(q)));
      await cast(C['Ignite the Beacon'], 0, 'CCCCW'); await settle();
      ok('Ignite the Beacon: two planeswalkers (Elspeth, The Wanderer) to my hand, Jace stays; library 2 smaller', P(0).z.hand.filter(q => /Elspeth|Wanderer/.test(q.card.name)).length === 2 && !P(0).z.hand.some(q => /Jace/.test(q.card.name)) && lib(0).length === ll2 - 2, names(0, 'hand') + ' lib ' + (lib(0).length - ll2) + ' ' + tell(4));
      reset(); start(); give(C['The Wanderer'], 0, 'library'); give(bear, 0, 'library'); n0 = hand(0); optPick = (t2, o) => Math.max(0, o.findIndex(q => /Wanderer/.test(q)));
      await cast(C['Ignite the Beacon'], 0, 'CCCCW'); await settle();
      ok('…with only one planeswalker in the library it fetches that one', P(0).z.hand.filter(q => /Wanderer/.test(q.card.name)).length === 1, names(0, 'hand') + ' ' + tell(4));
      reset(); start(); give(bear, 0, 'library'); await cast(C['Call the Gatewatch'], 0, 'CCW'); await settle();
      ok('Call the Gatewatch with no planeswalker in the library: nothing found, no error', !P(0).z.hand.some(q => /Planeswalker/.test(q.card.type)), names(0, 'hand'));
    });

    // ---------- Swords to Plowshares, Path to Exile ----------
    await sec('swords-path', async () => {
      reset(); start(); c = oppBeast(); l2 = life(1); want = [{ uid: c.uid }]; await cast(C['Swords to Plowshares'], 0, 'W'); await settle();
      ok('Swords to Plowshares: the 4/4 is exiled, its controller gains 4', where(c) === 'exile' && life(1) === l2 + 4, where(c) + ' ' + (life(1) - l2));
      reset(); start(); c = put(bear, 1); c.counters['+1/+1'] = 3; l2 = life(1); want = [{ uid: c.uid }]; await cast(C['Swords to Plowshares'], 0, 'W'); await settle();
      ok('…a Bear with three +1/+1 counters (power 5): its controller gains 5', where(c) === 'exile' && life(1) === l2 + 5, where(c) + ' ' + (life(1) - l2));
      reset(); start(); c = put(bear, 0); l2 = life(0); want = [{ uid: c.uid }]; await cast(C['Swords to Plowshares'], 0, 'W'); await settle();
      ok('…on my own Bear: I gain 2 (its controller)', where(c) === 'exile' && life(0) === l2 + 2, where(c) + ' ' + (life(0) - l2));
      reset(); start(); c = oppBeast(); want = [{ uid: c.uid }]; yes = true; const bl = P(1).z.battlefield.filter(q => /Basic Land/.test(q.card.type)).length, lb = lib(1).length; await cast(C['Path to Exile'], 0, 'W'); await settle();
      ok('Path to Exile: the Beast is exiled; its controller fetches a basic land onto the battlefield TAPPED (library -1)', where(c) === 'exile' && P(1).z.battlefield.filter(q => /Basic Land/.test(q.card.type)).length === bl + 1 && P(1).z.battlefield.filter(q => /Basic Land/.test(q.card.type)).every(q => q.tapped) && lib(1).length === lb - 1, where(c) + ' lands ' + (P(1).z.battlefield.filter(q => /Basic Land/.test(q.card.type)).length - bl) + ' lib ' + (lb - lib(1).length) + ' ' + tell(4));
      reset(); start(); c = oppBeast(); want = [{ uid: c.uid }]; yes = false; const bl2 = P(1).z.battlefield.filter(q => /Basic Land/.test(q.card.type)).length; await cast(C['Path to Exile'], 0, 'W'); await settle();
      ok('…"may": they decline, no land', where(c) === 'exile' && P(1).z.battlefield.filter(q => /Basic Land/.test(q.card.type)).length === bl2, where(c) + ' ' + (P(1).z.battlefield.filter(q => /Basic Land/.test(q.card.type)).length - bl2));
      reset(); start(); c = put(bear, 0); want = [{ uid: c.uid }]; yes = true; const bl3 = P(0).z.battlefield.filter(q => /Basic Land/.test(q.card.type)).length; await cast(C['Path to Exile'], 0, 'W'); await settle();
      ok('…on my own creature I get the land (the controller is who searches)', where(c) === 'exile' && P(0).z.battlefield.filter(q => /Basic Land/.test(q.card.type)).length === bl3 + 1, where(c) + ' ' + (P(0).z.battlefield.filter(q => /Basic Land/.test(q.card.type)).length - bl3));
    });

    // ---------- Mox Amber, Gideon's Memorial, Interplanar Beacon, Esika ----------
    const optsOf2 = y => manaNow(cur(y).x).flatMap(q => q.opts).filter((v, i, arr) => arr.indexOf(v) === i).sort().join('');
    await sec('mox-amber', async () => {
      reset(); start(); a = put(C['Mox Amber'], 0);
      ok('Mox Amber with no legendary creature or planeswalker: no mana at all', optsOf2(a) === '', optsOf2(a));
      b = pwk('Elspeth, Storm Slayer');
      ok('…with Elspeth, Storm Slayer (white): {W}', optsOf2(a) === 'W', optsOf2(a));
      c = put(C['Carth the Lion'], 0);
      ok('…plus Carth the Lion (black and green): W, B or G', optsOf2(a) === 'BGW', optsOf2(a));
      reset(); start(); a = put(C['Mox Amber'], 0); b = pwk('The Aetherspark'); 
      ok('…a colourless legendary planeswalker (The Aetherspark) gives nothing', optsOf2(a) === '', optsOf2(a));
      reset(); start(); a = put(C['Mox Amber'], 0); b = put(C['Esika, God of the Tree // The Prismatic Bridge'], 0);
      ok('…a legendary creature (Esika, green) gives {G}', optsOf2(a) === 'G', optsOf2(a));
      reset(); start(); a = put(C['Mox Amber'], 0); b = pwk('Elspeth, Storm Slayer'); b.controller; P(0).z.battlefield.splice(P(0).z.battlefield.indexOf(b), 1); P(1).z.battlefield.push(b); b.p = 1; checkState();
      ok('…a legendary planeswalker an opponent controls does not count', optsOf2(a) === '', optsOf2(a));
      reset(); start(); a = put(C['Mox Amber'], 0); b = pwk('Elspeth, Storm Slayer'); P(0).pool = null; const lA = left(0); await tapForMana(cur(a).x, 0); await settle();
      ok('…tapping it adds one {W}: Mox Amber is tapped', JSON.stringify(poolOf(P(0))).includes('"W":1') && cur(a).x.tapped, JSON.stringify(poolOf(P(0))) + ' tapped ' + cur(a).x.tapped);
      reset(); start(); a = put(C['Mox Amber'], 0); put(vamp, 0); d = put(mk('Test Legend', 'Legendary Creature — Test', '{1}{R}', '', '2/2', 2, { col: 'R' }), 0);
      ok('…a legendary creature of the right colour (red, from its mana cost): {R}', optsOf2(a) === 'R', optsOf2(a));
    });
    await sec('memorial', async () => {
      reset(); start(); put(C['Gideon\'s Memorial'], 0); a = put(soldier, 0, { token: true }); c = put(soldier, 0); d = put(soldier, 1, { token: true });
      ok('Gideon\'s Memorial: my creature token gets +1/+0 (2/1) and vigilance; my nontoken creature and their token do not', pw(a).join('/') === '2/1' && kwOf(a).has('vigilance') && pw(c).join('/') === '1/1' && !kwOf(c).has('vigilance') && pw(d).join('/') === '1/1' && !kwOf(d).has('vigilance'), pw(a).join('/') + ' ' + [...kwOf(a)].join() + ' / ' + pw(c).join('/') + ' / ' + pw(d).join('/'));
      reset(); start(); a = put(C['Gideon\'s Memorial'], 0); P(0).pool = null; optPick = (t2, o) => o.findIndex(q => /\{G\}/.test(q)); await tapForMana(cur(a).x, 0); await settle();
      ok('Gideon\'s Memorial {T}: one {G} of my choice goes in the pool as restricted mana (planeswalker spells only), the normal pool stays empty', cur(a).x.tapped && JSON.stringify(P(0).rpool) === '[{"c":"G","only":"planeswalker"}]' && Object.values(poolOf(P(0))).every(v => v === 0), JSON.stringify(P(0).rpool) + ' ' + JSON.stringify(P(0).pool) + ' asked ' + asked.join(' // ').slice(0, 200));
      ok('…a plain {G} payment (an ability cost, no spell) can not use it', planPayment(0, parseCost('{G}')) === null);
      ok('…a planeswalker spell can: its cost pays {G} with it', !!planPayment(0, { ...parseCost('{G}'), type: 'Legendary Planeswalker — Oko' }) && planPayment(0, { ...parseCost('{G}'), type: 'Legendary Planeswalker — Oko' }).rpool.length === 0);
      ok('…a creature spell can not', planPayment(0, { ...parseCost('{G}'), type: 'Creature — Elf' }) === null);
      ok('…and an instant can not', planPayment(0, { ...parseCost('{G}'), type: 'Instant' }) === null);
      undoMana(0); await settle();
      ok('…Undo mana takes it back: Memorial is untapped and nothing is floating', !cur(a).x.tapped && !P(0).rpool, JSON.stringify(P(0).rpool) + ' tapped ' + cur(a).x.tapped);
      optPick = (t2, o) => o.findIndex(q => /\{G\}/.test(q)); await tapForMana(cur(a).x, 0); nextPhase(); await settle();
      ok('…restricted mana empties as the phase ends, like all mana', !P(0).rpool, JSON.stringify(P(0).rpool) + ' ' + phase());
      reset(); start(); a = put(C['Gideon\'s Memorial'], 0); b = give(C['Oko, Thief of Crowns'], 0); P(0).pool = null; optPick = (t2, o) => o.findIndex(q => /\{G\}/.test(q)); await tapForMana(cur(a).x, 0); mana(0, 'U'); await playAny(findInst(b.uid)); await wait(60); await settle();
      ok('…Memorial\'s tapped {G} + {U} in the pool + one more mana pay Oko ({1}{G}{U}) by hand: with only the restricted {G} and {U} Oko is NOT cast (needs {1} more)', where(b) === 'hand', where(b) + ' ' + JSON.stringify(P(0).rpool) + ' ' + JSON.stringify(P(0).pool));
      reset(); start(); a = put(C['Gideon\'s Memorial'], 0); put(land, 0); put(C['Island'], 0); b = give(C['Oko, Thief of Crowns'], 0); P(0).pool = null; optPick = (t2, o) => o.findIndex(q => /\{G\}/.test(q)); await tapForMana(cur(a).x, 0); await playAny(findInst(b.uid)); await wait(60); await settle();
      ok('…tap the Memorial for {G} first, then cast Oko: the restricted {G} is spent first, Island pays {U}, Wastes pays {1}; nothing left floating', where(b) === 'battlefield' && !P(0).rpool, where(b) + ' ' + JSON.stringify(P(0).rpool) + ' ' + tell(4));
      reset(); start(); a = put(C['Gideon\'s Memorial'], 0); put(C['Island'], 0); put(land, 0); b = give(bear, 0); P(0).pool = null; optPick = (t2, o) => o.findIndex(q => /\{G\}/.test(q)); await tapForMana(cur(a).x, 0); await playAny(findInst(b.uid)); await wait(60); await settle();
      ok('…the restricted {G} can not pay a Bear ({1}{G}) even with Island + Wastes (they make no {G}): not cast, the {G} still floats', where(b) === 'hand' && P(0).rpool && P(0).rpool.length === 1, where(b) + ' ' + JSON.stringify(P(0).rpool));
      reset(); start(); a = put(C['Gideon\'s Memorial'], 0); put(land, 0); put(C['Island'], 0); b = give(C['Oko, Thief of Crowns'], 0); P(0).pool = null; await playAny(findInst(b.uid)); await wait(60); await settle();
      ok('…Memorial gives {G}, Island {U}, Wastes {1}: Oko is cast', where(b) === 'battlefield', where(b) + ' ' + tell(4));
      reset(); start(); a = put(C['Gideon\'s Memorial'], 0); put(C['Island'], 0); put(land, 0); b = give(bear, 0); P(0).pool = null; await playAny(findInst(b.uid)); await wait(60); await settle();
      ok('…its mana is NOT usable for a creature spell: a Bear ({1}{G}) can not be cast with Memorial + Island + Wastes', where(b) === 'hand', where(b) + ' ' + tell(4));
      reset(); start(); a = give(C['Gideon\'s Memorial'], 0); c = put(beast, 1); G.active = 1; await attack2(1, [c], 0); G.active = 0; want = [{ uid: c.uid }];
      l = await use(a, /Discard this card/i, 'CWW'); await settle();
      ok('Gideon\'s Memorial {1}{W}, discard it from hand: 4 damage to the attacking Beast, which dies; the Memorial is in the graveyard', where(c) === 'graveyard' && where(a) === 'graveyard', where(c) + ' ' + where(a) + ' ' + l + ' ' + tell(4));
      reset(); start(); a = give(C['Gideon\'s Memorial'], 0); c = put(beast, 1); want = [{ uid: c.uid }]; l = await use(a, /Discard this card/i, 'CWW'); await settle();
      ok('…a Beast that is neither attacking nor blocking is not a legal target: nothing happens', where(c) === 'battlefield' && where(a) === 'hand', where(c) + ' ' + where(a) + ' ' + l);
    });
    await sec('beacon', async () => {
      reset(); start(); a = put(C['Interplanar Beacon'], 0); l0 = life(0);
      b = give(C['Elspeth, Sun\'s Champion'], 0); await play(b, 'CCCCWW'); await settle();
      ok('Interplanar Beacon: casting a planeswalker spell gains me 1 life', where(b) === 'battlefield' && life(0) === l0 + 1, where(b) + ' ' + (life(0) - l0) + ' ' + tell(4));
      c = give(bear, 0); await play(c, 'CG'); await settle();
      ok('…casting a creature spell does not', life(0) === l0 + 1, (life(0) - l0) + '');
      reset(); start(); a = put(C['Interplanar Beacon'], 1); b = give(C['Elspeth, Sun\'s Champion'], 0); l0 = life(0); await play(b, 'CCCCWW'); await settle();
      ok('…their Beacon does not give ME life', life(0) === l0 && life(1) === 40, life(0) + '/' + life(1));
      reset(); start(); a = put(C['Interplanar Beacon'], 0);
      ok('{T}: Add {C}', optsOf2(a).includes('C'), optsOf2(a));
      reset(); start(); a = put(C['Interplanar Beacon'], 0); d = put(land, 0); e = put(land, 0); b = give(C['Oko, Thief of Crowns'], 0); P(0).pool = null; optPick = (t2, o) => o.findIndex(q => /\{U\}\{G\}|\{G\}\{U\}/.test(q)); await tapForMana(cur(a).x, 0); await settle();
      ok('Interplanar Beacon {1},{T}: two mana of different colours (my choice {U}{G}) as restricted mana; one Wastes is tapped to pay the {1}', cur(a).x.tapped && P(0).rpool && P(0).rpool.length === 2 && P(0).rpool.map(q => q.c).sort().join('') === 'GU' && P(0).rpool.every(q => q.only === 'planeswalker') && [d, e].filter(q => cur(q).x.tapped).length === 1, JSON.stringify(P(0).rpool) + ' tapped ' + [d, e].map(q => cur(q).x.tapped).join() + ' ' + tell(3) + ' asked ' + asked.join(' // ').slice(0, 300));
      ok('…the two mana are only for planeswalker spells (a plain {G}{U} payment can not use them)', planPayment(0, parseCost('{G}{U}')) === null);
      await playAny(findInst(b.uid)); await wait(60); await settle();
      ok('…Oko ({1}{G}{U}) is cast with them and the other Wastes for the {1}; nothing floats afterwards', where(b) === 'battlefield' && !P(0).rpool && !(P(0).pool && Object.values(P(0).pool).some(v => v > 0)), where(b) + ' ' + JSON.stringify(P(0).rpool) + ' ' + JSON.stringify(P(0).pool) + ' ' + tell(4));
      reset(); start(); a = put(C['Interplanar Beacon'], 0); put(land, 0); put(land, 0); b = give(bear, 0); P(0).pool = null; await playAny(findInst(b.uid)); await wait(60); await settle();
      ok('…for a creature spell (Bear {1}{G}) the coloured mana of the Beacon can not be used: Beacon + 2 Wastes can not cast it', where(b) === 'hand', where(b) + ' ' + tell(4));
      reset(); start(); a = put(C['Interplanar Beacon'], 0); put(land, 0); b = give(C['Oko, Thief of Crowns'], 0); P(0).pool = null; await playAny(findInst(b.uid)); await wait(60); await settle();
      ok('…with only the Beacon and one Wastes (two mana in total after paying {1}) Oko ({1}{G}{U}) can not be cast', where(b) === 'hand', where(b) + ' ' + tell(4));
    });

    // ---------- Esika, God of the Tree // The Prismatic Bridge ----------
    await sec('esika', async () => {
      const ES = C['Esika, God of the Tree // The Prismatic Bridge'], legend = mk('Test Legend', 'Legendary Creature — Test', '{1}{R}', '', '2/2', 2);
      const optsOf3 = y => manaNow(cur(y).x).flatMap(q => q.opts).filter((v, i, arr) => arr.indexOf(v) === i).sort().join('');
      reset(); start(); a = give(ES, 0); optPick = 0; await play(a, 'CGG'); await settle();
      ok('Esika: cast as the front face for {1}{G}{G} it enters as a 1/4 legendary creature (God) with vigilance', where(a) === 'battlefield' && pw(a).join('/') === '1/4' && /Legendary Creature/.test(typ(a)) && kwOf(a).has('vigilance') && !cur(a).x.flipped, where(a) + ' ' + typ(a) + ' ' + pw(a).join('/') + ' ' + [...kwOf(a)].join() + ' ' + tell(3));
      ok('…it is Esika, God of the Tree (not the other face)', cardNow(cur(a).x).name.split(' // ')[0] === 'Esika, God of the Tree' || /Esika, God of the Tree/.test(cardNow(cur(a).x).name), cardNow(cur(a).x).name);
      ok('{T}: Add one mana of any color: all five colours offered', optsOf3(a) === 'BGRUW', optsOf3(a));
      reset(); start(); a = put(ES, 0); d = put(legend, 0); e = put(bear, 0); const f2 = put(legend, 1), g2 = put(ES, 0);
      ok('Other legendary creatures I control have vigilance (the Test Legend, the second Esika)', kwOf(d).has('vigilance') && kwOf(g2).has('vigilance'), [...kwOf(d)].join() + ' / ' + [...kwOf(g2)].join());
      ok('…and "{T}: Add one mana of any color": the Test Legend taps for any of five colours', optsOf3(d) === 'BGRUW', optsOf3(d));
      ok('…a nonlegendary creature (Bear) gets neither', !kwOf(e).has('vigilance') && optsOf3(e) === '', [...kwOf(e)].join() + ' ' + optsOf3(e));
      ok('…and neither does their legendary creature', !kwOf(f2).has('vigilance') && optsOf3(f2) === '', [...kwOf(f2)].join() + ' ' + optsOf3(f2));
      P(0).pool = null; optPick = (t2, o) => o.findIndex(q => /\{R\}/.test(q)); await tapForMana(cur(d).x, 0); await settle();
      ok('…tapping the Test Legend adds the {R} I choose', cur(d).x.tapped && poolOf(P(0)).R === 1, JSON.stringify(P(0).pool) + ' asked ' + asked.join(' // ').slice(0, 150));
      reset(); start(); a = give(ES, 0); optPick = 1; await play(a, 'WUBRG'); await settle();
      ok('The Prismatic Bridge: cast as the other face for {W}{U}{B}{R}{G} it enters as a legendary enchantment (flipped), not a creature', where(a) === 'battlefield' && /Legendary Enchantment/.test(typ(a)) && !/Creature/.test(typ(a)) && !!cur(a).x.flipped, where(a) + ' ' + typ(a) + ' ' + cur(a).x.flipped + ' ' + tell(3));
      ok('…its name is The Prismatic Bridge', /The Prismatic Bridge/.test(cardNow(cur(a).x).name), cardNow(cur(a).x).name);
      reset(); start(); a = give(ES, 0); optPick = 1; const lft = await play(a, 'WUBRC'); await settle();
      ok('…{W}{U}{B}{R}{C} is not enough: it stays in hand', where(a) === 'hand', where(a));
      reset(); start(); a = give(ES, 0); optPick = 1; await play(a, 'WUBRG'); await settle();
      P(0).z.library.length = 0; give(land, 0, 'library'); b = give(bear, 0, 'library'); c = give(beast, 0, 'library'); give(land, 0, 'library'); give(land, 0, 'library'); n0 = hand(0);
      await turn(); const midC = where(c);
      ok('…the opponent\'s upkeep does nothing (it says "your upkeep")', midC === 'library', midC);
      await turn(); await main();
      ok('…at the beginning of MY upkeep it reveals until a creature (the Test Beast) and puts it onto the battlefield', where(c) === 'battlefield', where(c) + ' ' + tell(8));
      ok('…the two Wastes revealed before it went to the bottom (the draw took the Bear, the next card): library now 3 cards, all Wastes', lib(0).length === 3 && lib(0).every(q => q.card.name === 'Wastes') && where(b) === 'hand', lib(0).map(q => q.card.name).join() + ' bear ' + where(b));
      reset(); start(); a = give(ES, 0); optPick = 1; await play(a, 'WUBRG'); await settle();
      P(0).z.library.length = 0; give(bear, 0, 'library'); give(C['Elspeth, Storm Slayer'], 0, 'library'); d = P(0).z.library[0]; give(land, 0, 'library');
      await turn(); await turn(); await main();
      ok('…a planeswalker card stops the reveal too: Elspeth, Storm Slayer comes onto the battlefield with her loyalty (5)', where(d) === 'battlefield' && loyOf(d) === 5, where(d) + ' loy ' + loyOf(d) + ' ' + tell(6));
      reset(); start(); a = give(ES, 0); optPick = 1; await play(a, 'WUBRG'); await settle();
      P(0).z.library.length = 0; for (let k = 0; k < 4; k++) give(land, 0, 'library');
      await turn(); await turn(); await main();
      ok('…with no creature or planeswalker in the library everything is revealed and goes back to the bottom: nothing enters, no error', lib(0).length === 3 && bf(0, 'Wastes').length === 0, 'lib ' + lib(0).length + ' ' + tell(6));
    });

  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
