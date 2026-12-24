// Tam, the Possibility deck, what each card really DOES (exact outcomes, not just "it resolved"): cost cutters, the Ways, Oath of Teferi, every
// planeswalker ability, the spells, mana rocks and lands (limited "any colour" mana, Fabled Passage), Ghostly Prison, Rhystic Study, Cyclonic Rift …
//   bash with-cards.sh deck-tam-effects.js 900000      (card list: run trig-audit.sh once first; deck-tam.js is the other half: read-in-full, sweeps, bot game)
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


    // ---------------- my own checks: what each card DOES, with exact expected results ----------------
    let y, e;
    const sec = async (label, fn) => { try { await fn(); } catch (e) { out.push('FAIL ' + label + ' :: THREW ' + String(e && e.stack || e).slice(0, 400)); } };
    const reset = () => { yes = true; optPick = 0; many = []; want = []; text = '0'; asked = []; toasts = []; };
    const soldier = mk('Test Soldier', 'Creature — Soldier', '{1}{W}', '', '1/1', 2);
    const ow = mk('Test Foe Walker', 'Legendary Planeswalker — Foe', '{3}', '', '', 3, { loy: '5' });
    const relic = mk('Test Relic', 'Artifact', '{1}', '', '', 1), ench = mk('Test Aura Thing', 'Enchantment', '{1}', '', '', 1);
    const vamp = mk('Test Vampire', 'Creature — Vampire', '{1}{B}', '', '2/2', 2);
    const bolt = RC('Lightning Bolt');
    Cards.add([soldier, ow, vamp, relic, ench]);
    const bf = (p, n) => P(p).z.battlefield.filter(y => y.card.name === n);
    const lib = p => P(p).z.library;

    // ---------- Tam and the cost cutters ----------
    await sec('tam-cost', async () => {
      reset(); start(); put(C['Tam, the Possibility'], 0); a = give(C['Oko, Thief of Crowns'], 0); l = await play(a, 'GU');
      ok('Tam: Oko {1}{G}{U} costs {G}{U}', where(a) === 'battlefield' && l === 0, where(a) + ' left ' + l);
      reset(); start(); put(C['Tam, the Possibility'], 0); put(C['Oath of Ajani'], 0); a = give(C['Oko, Thief of Crowns'], 0); l = await play(a, 'GUUU');
      ok('Tam + Oath of Ajani: colour can not be reduced, Oko still costs {G}{U} (2 of 4 mana left over)', where(a) === 'battlefield' && l === 2, where(a) + ' left ' + l);
      reset(); start(); put(C['Tam, the Possibility'], 0); a = give(C['Oko, Thief of Crowns'], 0); l = await play(a, 'G');
      ok('…one mana is not enough', where(a) === 'hand', where(a));
      reset(); start(); put(C['Tam, the Possibility'], 0); a = give(C['Kiora, Behemoth Beckoner'], 0); l = await play(a, 'CG');
      ok('Tam: Kiora {2}{G/U} costs {1}{G/U}', where(a) === 'battlefield' && l === 0, where(a) + ' left ' + l);
      reset(); start(); put(C['Tam, the Possibility'], 0); a = give(C['The Aetherspark'], 0); l = await play(a, 'CCC');
      ok('Tam: The Aetherspark {4} costs {3}', where(a) === 'battlefield' && l === 0, where(a) + ' left ' + l);
      reset(); start(); put(C['Tam, the Possibility'], 1); a = give(C['Elspeth, Sun\'s Champion'], 0); l = await play(a, 'CCCWW');
      ok('an opponent\'s Tam does not cheapen MY planeswalkers', where(a) === 'hand', where(a));
      reset(); start(); put(C['Tam, the Possibility'], 0); a = give(C['Way of the Paradox'], 0); l = await play(a, 'CG');
      ok('Tam does not cheapen an enchantment ({2}{G} needs three)', where(a) === 'hand', where(a));
      reset(); start(); put(C['Tam, the Possibility'], 0); put(C['Oath of Ajani'], 0); a = give(C['Elspeth, Storm Slayer'], 0); l = await play(a, 'CWW');
      ok('Tam + Oath of Ajani: Elspeth {3}{W}{W} costs {1}{W}{W}', where(a) === 'battlefield' && l === 0, where(a) + ' left ' + l);
    });

    // ---------- Oath of Nissa: colourless mana pays for a coloured planeswalker cost? ----------
    await sec('nissa-colourless', async () => {
      reset(); start(); put(C['Oath of Nissa'], 0); a = give(C['Elspeth, Sun\'s Champion'], 0); l = await play(a, 'CCCCCC');
      out.push('NOTE Oath of Nissa with six colourless mana for {4}{W}{W}: ' + where(a));
      reset(); start(); put(C['Oath of Nissa'], 0); a = give(C['Elspeth, Sun\'s Champion'], 0); l = await play(a, 'UUUBBB');
      ok('Oath of Nissa: blue and black mana pay for {4}{W}{W}', where(a) === 'battlefield', where(a));
      reset(); start(); put(C['Oath of Nissa'], 0); a = give(C['Elspeth, Sun\'s Champion'], 0); l = await play(a, 'UUUBB');
      ok('…five is still not enough for six', where(a) === 'hand', where(a));
      reset(); start(); put(C['Oath of Nissa'], 0); a = give(bear, 0); l = await play(a, 'CCWW');
      ok('Oath of Nissa is for planeswalker spells only: a Bear {1}{G} still needs green', where(a) === 'hand', where(a));
    });

    // ---------- Oath of Teferi: blink ----------
    await sec('teferi-blink', async () => {
      reset(); start(); b = pwk('Elspeth, Storm Slayer'); await use(b, /Create a 1\/1/i, ''); await settle();
      ok('(setup) Elspeth used +1: 6 loyalty, 2 Soldiers', loyOf(b) === 6 && toks(0, /Soldier/) === 2, loyOf(b) + ' ' + toks(0, /Soldier/));
      want = [{ uid: b.uid }]; await cast(C['Oath of Teferi'], 0); await settle();
      ok('Oath of Teferi blinks Elspeth: she is exiled', where(b) === 'exile', where(b) + ' ' + tell(4));
      await turn();
      const back = bf(0, 'Elspeth, Storm Slayer')[0];
      ok('…and comes back at the end step as a new object with her printed loyalty 5', !!back && (back.counters.loyalty === 5), back ? 'loyalty ' + back.counters.loyalty : 'not back; ' + names(0, 'exile') + ' | ' + tell(5));
      reset(); start(); put(C['Oath of Teferi'], 1); b = pwk('Elspeth, Storm Slayer'); await use(b, /Create a 1\/1/i, ''); await settle();
      a = P(0).z.battlefield.find(y => y.token && /Soldier/.test(y.card.name));
      reset(); start(); b = pwk('Elspeth, Storm Slayer'); await use(b, /Create a 1\/1/i, ''); await settle();
      a = P(0).z.battlefield.find(y => y.token && /Soldier/.test(y.card.name)); want = [{ uid: a.uid }]; await cast(C['Oath of Teferi'], 0); await settle(); await turn();
      ok('Oath of Teferi on a token: it ceases to exist, the other Soldier stays (1 left)', toks(0, /Soldier/) === 1, toks(0, /Soldier/) + ' ' + names(0, 'exile'));
    });

    // ---------- the Ways ----------
    await sec('way-jace', async () => {
      reset(); start(); put(C['Jace Beleren'], 0).counters.loyalty = 3; a = await cast(C['Way of the Necromancer'], 0, 'CB'); await settle();
      ok('Way of the Necromancer: a real Jace Beleren is not a Jace TOKEN: a token is made (2 loyalty), Beleren stays 3', !!jace(0) && loyOf(jace(0)) === 2 && loy(bf(0, 'Jace Beleren')[0]) === 3, (jace(0) ? loyOf(jace(0)) : 'no token') + ' / ' + loy(bf(0, 'Jace Beleren')[0]) + ' ' + tell(3));
      reset(); start(); await cast(C['Way of the Mentor'], 0, 'CCW'); await settle(); const j1 = jace(0);
      ok('Way of the Mentor: a Jace token with 5 loyalty', !!j1 && loyOf(j1) === 5, j1 ? loyOf(j1) : 'none');
      await cast(C['Way of the Necromancer'], 0, 'CB'); await settle();
      ok('…a second Way adds to the SAME token (7), no second Jace', P(0).z.battlefield.filter(y => y.token && y.card.name === 'Jace').length === 1 && loyOf(jace(0)) === 7, P(0).z.battlefield.filter(y => y.token && y.card.name === 'Jace').map(loyOf).join());
      ok('The Jace token can use "-1: Surveil 1"', await use(jace(0), /Surveil 1/i, '') !== 'no such ability');
    });
    await sec('way-pyro', async () => {
      reset(); start(); put(C['Way of the Pyromancer'], 0); b = pwk('The Aetherspark'); l = await use(b, /Add \{R\}/i, '');
      ok('Way of the Pyromancer gives The Aetherspark (an artifact planeswalker) "+1: Add {R}"', l !== 'no such ability' && l !== 'refused' && loyOf(b) === 5, l + ' ' + loyOf(b));
      reset(); start(); put(C['Way of the Pyromancer'], 0); y = put(ow, 1); y.counters.loyalty = 5; l = await use(y, /Add \{R\}/i, '');
      ok('…and does not give it to an opponent\'s planeswalker', l === 'no such ability' || l === 'refused', String(l));
    });
    await sec('way-paradox', async () => {
      reset(); start(); put(C['Way of the Paradox'], 0); b = pwk('Elspeth, Storm Slayer'); const n0 = landLimit(0); await use(b, /Create a 1\/1/i, ''); await settle();
      ok('Way of the Paradox: a loyalty ability lets me play an additional land this turn (1 -> 2)', n0 === 1 && landLimit(0) === 2 && life(0) === 41, n0 + ' -> ' + landLimit(0) + ' life ' + life(0));
      await turn(); await turn();
      ok('…only for that turn', landLimit(0) === 1, String(landLimit(0)));
    });
    await sec('way-cryo', async () => {
      reset(); start(); put(C['Way of the Cryomancer'], 0); b = pwk('Elspeth, Storm Slayer'); b.counters.loyalty = 5; await use(b, /When you next cast an instant or sorcery/i, ''); await settle();
      want = [{ p: 1 }, { p: 1 }, { p: 1 }, { p: 1 }]; await cast(bolt, 0, 'R'); await settle(); await cast(bolt, 0, 'R'); await settle();
      ok('Way of the Cryomancer: only the NEXT spell is copied (Bolt 3+3, then a plain Bolt 3 = 9 damage)', life(1) === 31, 'life ' + life(1) + ' ' + tell(6));
      reset(); start(); put(C['Way of the Cryomancer'], 0); b = pwk('Elspeth, Storm Slayer'); b.counters.loyalty = 5; await use(b, /When you next cast an instant or sorcery/i, ''); await settle();
      await turn(); await turn(); want = [{ p: 1 }, { p: 1 }]; await cast(bolt, 0, 'R'); await settle();
      ok('…and it only lasts "this turn": a Bolt next turn is not copied (3 damage)', life(1) === 37, 'life ' + life(1));
    });
    await sec('way-mind', async () => {
      reset(); start(); put(C['Way of the Mind Sculptor'], 0); b = pwk('Tezzeret the Seeker'); P(0).z.library.splice(10, 0, inst(RC('Sol Ring'), 0)); text = '2'; n0 = hand(0); await use(b, /Search your library for an artifact/i, ''); await settle();
      ok('Way of the Mind Sculptor: Tezzeret -X with X=2 removes two counters: draw a card (and fetch Sol Ring)', hand(0) === n0 + 1 && bf(0, 'Sol Ring').length === 1, hand(0) - n0 + ' ' + bf(0, 'Sol Ring').length + ' ' + tell(4));
      reset(); start(); put(C['Way of the Mind Sculptor'], 0); b = pwk('Tezzeret the Seeker'); P(0).z.library.splice(10, 0, inst(RC('Sol Ring'), 0)); text = '1'; n0 = hand(0); await use(b, /Search your library for an artifact/i, ''); await settle();
      ok('…X=1 removes one: no card', hand(0) === n0, hand(0) - n0 + ' ' + tell(4));
    });
    await sec('way-warlord', async () => {
      reset(); start(); put(C['Way of the Warlord'], 0); b = pwk('Elspeth, Storm Slayer'); y = put(ow, 1); y.counters.loyalty = 5; want = [{ uid: y.uid }, { p: 1 }];
      await use(b, /This planeswalker deals 2 damage/i, ''); await settle();
      ok('Way of the Warlord: -4 hits an opposing planeswalker for 2 (5 -> 3) and the player for 2 (40 -> 38); Elspeth 5 -> 1', loy(y) === 3 && life(1) === 38 && loyOf(b) === 1, loy(y) + ' ' + life(1) + ' ' + loyOf(b) + ' ' + tell(4));
    });

    // ---------- Elspeth, Storm Slayer doubles every token source ----------
    await sec('doubling', async () => {
      reset(); start(); put(C['Elspeth, Storm Slayer'], 0); a = give(C['Beast Within'], 0); y = put(relic, 0); want = [{ uid: y.uid }]; await play(a, 'CCG'); await settle();
      ok('Beast Within on MY permanent: I get two Beasts (Elspeth doubles tokens under my control)', toks(0, /Beast/) === 2, toks(0, /Beast/) + ' ' + tell(4));
      reset(); start(); put(C['Elspeth, Storm Slayer'], 0); a = give(C['Beast Within'], 0); y = put(relic, 1); want = [{ uid: y.uid }]; await play(a, 'CCG'); await settle();
      ok('Beast Within on THEIR permanent: they get one Beast, I get none (not under my control)', toks(1, /Beast/) === 1 && toks(0, /Beast/) === 0, toks(1, /Beast/) + '/' + toks(0, /Beast/));
      reset(); start(); put(C['Elspeth, Storm Slayer'], 0); put(C['Smothering Tithe'], 0); yes = false; draw(1, 1); await settle(); yes = true;
      ok('Smothering Tithe with Elspeth: one Treasure becomes two', toks(0, /Treasure/) === 2, toks(0, /Treasure/) + ' ' + tell(4));
      reset(); start(); put(C['Elspeth, Storm Slayer'], 0); b = pwk('Garruk Wildspeaker'); await use(b, /Create a 3\/3 green Beast/i, ''); await settle();
      ok('Garruk -1 with Elspeth: two Beasts', toks(0, /Beast/) === 2, String(toks(0, /Beast/)));
      reset(); start(); put(C['Elspeth, Storm Slayer'], 0); b = pwk('Elspeth, Sun\'s Champion'); await use(b, /Create three 1\/1/i, ''); await settle();
      ok('Elspeth, Sun\'s Champion +1 with Storm Slayer: six Soldiers', toks(0, /Soldier/) === 6, String(toks(0, /Soldier/)));
      reset(); start(); put(C['Elspeth, Storm Slayer'], 0); b = pwk('Oko, Thief of Crowns'); await use(b, /Create a Food token/i, ''); await settle();
      ok('Oko +2 with Storm Slayer: two Food', toks(0, /Food/) === 2, String(toks(0, /Food/)));
      reset(); start(); put(C['Elspeth, Storm Slayer'], 0); b = pwk('Sarkhan Unbroken'); await use(b, /Create a 4\/4 red Dragon/i, ''); await settle();
      ok('Sarkhan -2 with Storm Slayer: two Dragons', toks(0, /Dragon/) === 2, String(toks(0, /Dragon/)));
      reset(); start(); put(C['Elspeth, Storm Slayer'], 0); b = pwk('Nissa, Voice of Zendikar'); await use(b, /Create a 0\/1 green Plant/i, ''); await settle();
      ok('Nissa +1 with Storm Slayer: two Plants', toks(0, /Plant/) === 2, String(toks(0, /Plant/)));
      reset(); start(); put(C['Elspeth, Storm Slayer'], 0); b = pwk('Ral, Crackling Wit'); await use(b, /Create a 1\/1 blue and red Otter/i, ''); await settle();
      ok('Ral +1 with Storm Slayer: two Otters', toks(0, /Otter/) === 2, String(toks(0, /Otter/)));
      reset(); start(); put(C['Elspeth, Storm Slayer'], 0); P(0).life = 5; b = pwk('Ajani, Caller of the Pride'); b.counters.loyalty = 8; await use(b, /Create X 2\/2 white Cat/i, ''); await settle();
      ok('Ajani -8 with life 5 and Storm Slayer: ten Cats', toks(0, /Cat/) === 10, toks(0, /Cat/) + ' life ' + life(0));
    });

    // ---------- the planeswalkers: what each ability really does ----------
    let cardPick = null;
    pickCards = async (t, items, o) => { const hit = cardPick ? items.filter(i => cardPick.test(i.card.name)) : []; const use2 = hit.length ? hit : items; return use2.slice(0, Math.max(1, (o && o.need) || 1)).map(i => i.uid); };
    const oppBeast = () => put(beast, 1);
    const main = async () => { for (let i = 0; i < 8 && phase() !== 'main1'; i++) { nextPhase(); await settle(); await wait(30); } };
    await sec('chandra', async () => {
      reset(); start(3); b = pwk('Chandra, Torch of Defiance'); give(beast, 0, 'library'); optPick = 1; await use(b, /Exile the top card/i, 'CCCCG'); await settle();
      ok('Chandra +1, I decline to cast it: 2 damage to EACH opponent (38 and 38), the card stays exiled', life(1) === 38 && life(2) === 38 && /Test Beast/.test(names(0, 'exile')), life(1) + '/' + life(2) + ' exile ' + names(0, 'exile') + ' ' + tell(3));
      reset(); start(3); b = pwk('Chandra, Torch of Defiance'); a = give(beast, 0, 'library'); optPick = 0; await use(b, /Exile the top card/i, 'CCCG'); await settle();
      ok('Chandra +1, I cast it: the Beast is on the battlefield and nobody takes damage', where(a) === 'battlefield' && life(1) === 40 && life(2) === 40, where(a) + ' ' + life(1) + '/' + life(2) + ' ' + tell(3));
      reset(); start(); b = pwk('Chandra, Torch of Defiance'); c = oppBeast(); want = [{ uid: c.uid }]; await use(b, /deals 4 damage to target creature/i, ''); await settle();
      ok('Chandra -3: 4 damage kills a 4/4', where(c) === 'graveyard', where(c) + ' ' + tell(3));
      reset(); start(); b = pwk('Chandra, Torch of Defiance'); b.counters.loyalty = 7; await use(b, /emblem/i, ''); await settle(); want = [{ p: 1 }, { p: 1 }, { p: 1 }]; await cast(bolt, 0, 'R'); await settle();
      ok('Chandra -7 emblem: casting Lightning Bolt also deals 5 (40 - 3 - 5 = 32)', life(1) === 32, 'life ' + life(1) + ' ' + tell(5));
    });
    await sec('garruk', async () => {
      reset(); start(); b = pwk('Garruk Wildspeaker'); const l1 = put(land, 0, { tapped: true }), l2 = put(land, 0, { tapped: true }), l3 = put(land, 0, { tapped: true }); want = [{ uid: l1.uid }, { uid: l2.uid }];
      await use(b, /Untap two target lands/i, ''); await settle();
      ok('Garruk +1: untaps exactly the two chosen lands, not the third', !cur(l1).x.tapped && !cur(l2).x.tapped && cur(l3).x.tapped, [l1, l2, l3].map(q => cur(q).x.tapped).join());
      reset(); start(); b = pwk('Garruk Wildspeaker'); b.counters.loyalty = 4; a = put(bear, 0); await use(b, /Creatures you control get \+3\/\+3/i, ''); await settle();
      ok('Garruk -4: Bear 2/2 becomes 5/5 with trample', pw(a).join('/') === '5/5' && kwOf(a).has('trample'), pw(a).join('/') + ' ' + [...kwOf(a)].join());
      await turn(); await turn(); ok('…until end of turn only', pw(a).join('/') === '2/2', pw(a).join('/'));
    });
    await sec('elspeths', async () => {
      reset(); start(); b = pwk('Elspeth, Knight-Errant'); a = put(bear, 0); want = [{ uid: a.uid }]; await use(b, /Target creature gets \+3\/\+3/i, ''); await settle();
      ok('Elspeth, Knight-Errant +1: Bear 5/5 flying', pw(a).join('/') === '5/5' && kwOf(a).has('flying'), pw(a).join('/') + ' ' + [...kwOf(a)].join());
      reset(); start(); b = pwk('Elspeth, Knight-Errant'); b.counters.loyalty = 8; a = put(bear, 0); await use(b, /emblem/i, ''); await settle(); G.active = 1; c = await cast(RC('Wrath of God'), 1, 'CCWW'); await settle(); G.active = 0;
      ok('Elspeth, Knight-Errant -8 emblem: my Bear survives Wrath of God (indestructible)', where(a) === 'battlefield', where(a) + ' ' + tell(4));
      reset(); start(); b = pwk('Elspeth, Sun\'s Champion'); b.counters.loyalty = 6; a = put(bear, 0); c = put(beast, 0); d = put(beast, 1); await use(b, /Destroy all creatures with power 4 or greater/i, ''); await settle();
      ok('Elspeth, Sun\'s Champion -3: both 4/4 Beasts die, the Bear lives', where(c) === 'graveyard' && where(d) === 'graveyard' && where(a) === 'battlefield', [where(a), where(c), where(d)].join());
      reset(); start(); b = pwk('Elspeth, Sun\'s Champion'); b.counters.loyalty = 7; a = put(bear, 0); await use(b, /emblem/i, ''); await settle(); c = put(bear, 0);
      ok('Elspeth, Sun\'s Champion -7 emblem: Bears get +2/+2 and flying, also one that comes later', pw(a).join('/') === '4/4' && kwOf(a).has('flying') && pw(c).join('/') === '4/4', pw(a).join('/') + ' ' + pw(c).join('/'));
    });
    await sec('oko', async () => {
      reset(); start(); b = pwk('Oko, Thief of Crowns'); a = put(C['Birds of Paradise'], 1); want = [{ uid: a.uid }]; await use(b, /loses all abilities/i, ''); await settle();
      ok('Oko +1 on Birds of Paradise: a 3/3 Elk with no flying and no mana ability', pw(a).join('/') === '3/3' && !kwOf(a).has('flying') && /Elk/.test(typeOf(cur(a).x)) && manaNow(cur(a).x).length === 0, pw(a).join('/') + ' ' + [...kwOf(a)].join() + ' ' + typeOf(cur(a).x) + ' mana ' + manaNow(cur(a).x).length);
      await turn(); await turn(); ok('…and it stays an Elk next turn (not "until end of turn")', pw(a).join('/') === '3/3', pw(a).join('/'));
      reset(); start(); b = pwk('Oko, Thief of Crowns'); await use(b, /Create a Food token/i, ''); await settle(); const food = P(0).z.battlefield.find(q => q.token && /Food/.test(q.card.name)); await turn(); await turn(); await main();
      want = [{ uid: food.uid }]; await use(b, /loses all abilities/i, ''); await settle();
      ok('Oko +1 on my own Food: it becomes a 3/3 Elk creature', pw(food).join('/') === '3/3' && isCreature(cur(food).x), pw(food).join('/') + ' ' + typeOf(cur(food).x));
      reset(); start(); b = pwk('Oko, Thief of Crowns'); b.counters.loyalty = 6; a = put(bear, 0); c = put(RC('Birds of Paradise'), 1); want = [{ uid: a.uid }, { uid: c.uid }]; await use(b, /Exchange control/i, ''); await settle();
      ok('Oko -5: my Bear and their Birds change controllers', cur(a).p === 1 && cur(c).p === 0, cur(a).p + '/' + cur(c).p + ' ' + tell(3));
      reset(); start(); b = pwk('Oko, Thief of Crowns'); b.counters.loyalty = 6; a = put(bear, 0); c = oppBeast(); want = [{ uid: a.uid }, { uid: c.uid }]; await use(b, /Exchange control/i, ''); await settle();
      ok('Oko -5 can NOT take a creature with power 4 (Beast stays theirs, Bear stays mine)', cur(a).p === 0 && cur(c).p === 1, cur(a).p + '/' + cur(c).p + ' ' + tell(3));
    });
    await sec('vivien', async () => {
      reset(); start(); b = pwk('Vivien Reid'); a = give(bear, 0, 'library'); give(RC('Sol Ring'), 0, 'library'); n0 = hand(0); const lib0 = lib(0).length; await use(b, /Look at the top four/i, ''); await settle();
      ok('Vivien Reid +1: takes the Bear from the top four into hand; the other three go to the bottom', where(a) === 'hand' && hand(0) === n0 + 1 && lib(0).length === lib0 - 1, where(a) + ' ' + (hand(0) - n0) + ' lib ' + lib(0).length + '/' + lib0 + ' ' + tell(3));
      reset(); start(); b = pwk('Vivien Reid'); b.counters.loyalty = 5; a = put(bear, 1); c = put(C['Birds of Paradise'], 1); want = [{ uid: a.uid }]; await use(b, /Destroy target artifact, enchantment, or creature with flying/i, ''); await settle();
      ok('Vivien Reid -3: can not choose a Bear (no flying); only the Birds of Paradise can be destroyed', where(a) === 'battlefield' && where(c) === 'graveyard', where(a) + ' ' + where(c) + ' ' + tell(3));
      reset(); start(); b = pwk('Vivien Reid'); b.counters.loyalty = 8; a = put(bear, 0); await use(b, /emblem/i, ''); await settle();
      ok('Vivien Reid -8 emblem: Bear 4/4 with vigilance, trample, indestructible', pw(a).join('/') === '4/4' && kwOf(a).has('vigilance') && kwOf(a).has('trample') && kwOf(a).has('indestructible'), pw(a).join('/') + ' ' + [...kwOf(a)].join());
    });
    await sec('ajani', async () => {
      reset(); start(); b = pwk('Ajani, Caller of the Pride'); a = put(bear, 0); want = [{ uid: a.uid }]; await use(b, /Put a \+1\/\+1 counter on up to one target creature/i, ''); await settle();
      ok('Ajani +1: Bear gets a +1/+1 counter (3/3)', pw(a).join('/') === '3/3', pw(a).join('/'));
      reset(); start(); b = pwk('Ajani, Caller of the Pride'); a = put(bear, 0); want = [{ uid: a.uid }]; await use(b, /Target creature gains flying and double strike/i, ''); await settle();
      ok('Ajani -3: Bear has flying and double strike', kwOf(a).has('flying') && kwOf(a).has('double strike'), [...kwOf(a)].join());
      await attack2(0, [a], 1); await finish(); await settle();
      ok('…and unblocked it hits twice (2 + 2 = 4: 40 -> 36)', life(1) === 36, 'life ' + life(1));
      reset(); start(); P(0).life = 7; b = pwk('Ajani, Caller of the Pride'); b.counters.loyalty = 8; await use(b, /Create X 2\/2 white Cat/i, ''); await settle();
      ok('Ajani -8 at 7 life: seven 2/2 Cats', toks(0, /Cat/) === 7, String(toks(0, /Cat/)));
    });
    await sec('tezzeret', async () => {
      reset(); start(); b = pwk('Tezzeret the Seeker'); a = put(RC('Sol Ring'), 0, { tapped: true }); c = put(RC('Arcane Signet'), 0, { tapped: true }); d = put(RC('Mind Stone'), 0, { tapped: true }); want = [{ uid: a.uid }, { uid: c.uid }];
      await use(b, /Untap up to two target artifacts/i, ''); await settle();
      ok('Tezzeret +1: untaps the two chosen artifacts but not the third', !cur(a).x.tapped && !cur(c).x.tapped && cur(d).x.tapped, [a, c, d].map(q => cur(q).x.tapped).join());
      reset(); start(); b = pwk('Tezzeret the Seeker'); b.counters.loyalty = 5; a = put(RC('Sol Ring'), 0); c = put(RC('Mind Stone'), 0); await use(b, /Artifacts you control become artifact creatures/i, ''); await settle();
      ok('Tezzeret -5: Sol Ring and Mind Stone are 5/5 artifact creatures', pw(a).join('/') === '5/5' && pw(c).join('/') === '5/5' && isCreature(cur(a).x), pw(a).join('/') + ' ' + pw(c).join('/') + ' ' + typeOf(cur(a).x));
      await turn(); await turn(); ok('…until end of turn', !isCreature(cur(a).x), typeOf(cur(a).x));
      reset(); start(); b = pwk('Tezzeret the Seeker'); P(0).z.library.splice(5, 0, inst(RC('Sol Ring'), 0), inst(RC('Chromatic Lantern'), 0)); text = '1'; await use(b, /Search your library for an artifact/i, ''); await settle();
      ok('Tezzeret -1: finds Sol Ring (mana value 1) but not Chromatic Lantern (3); loyalty 3', bf(0, 'Sol Ring').length === 1 && bf(0, 'Chromatic Lantern').length === 0 && loyOf(b) === 3, bf(0, 'Sol Ring').length + '/' + bf(0, 'Chromatic Lantern').length + ' loy ' + loyOf(b) + ' ' + tell(3));
    });
    await sec('ral', async () => {
      reset(); start(); b = pwk('Ral, Crackling Wit'); want = [{ p: 1 }]; await cast(bolt, 0, 'R'); await settle(); const l0 = loyOf(b); await cast(bear, 0, 'CG'); await settle();
      ok('Ral: a noncreature spell adds a loyalty counter (4 -> 5); a creature spell does not', l0 === 5 && loyOf(b) === 5, l0 + ' ' + loyOf(b));
      reset(); start(); b = pwk('Ral, Crackling Wit'); await use(b, /Create a 1\/1 blue and red Otter/i, ''); await settle(); a = P(0).z.battlefield.find(q => q.token && /Otter/.test(q.card.name));
      ok('Ral +1: an Otter token with prowess', !!a && kwOf(a).has('prowess') && pw(a).join('/') === '1/1', a ? [...kwOf(a)].join() : 'no token');
      reset(); start(); b = pwk('Ral, Crackling Wit'); b.counters.loyalty = 10; await use(b, /emblem/i, ''); await settle(); want = [{ p: 1 }, { p: 1 }, { p: 1 }, { p: 1 }]; await cast(bolt, 0, 'R'); await settle(); await cast(bolt, 0, 'R'); await settle();
      ok('Ral -10 emblem (storm): first Bolt 3, second Bolt copied once (3+3): 40 - 9 = 31', life(1) === 31, 'life ' + life(1) + ' ' + tell(6));
    });
    await sec('kiora', async () => {
      reset(); start(); b = pwk('Kiora, Behemoth Beckoner'); a = give(beast, 0); n0 = hand(0); await play(a, 'CCCG'); await settle();
      ok('Kiora (7 loyalty): a creature with power 4 entering draws a card (hand: -1 cast, +1 drawn)', loyOf(b) === 7 && where(a) === 'battlefield' && hand(0) === n0, 'hand ' + (hand(0) - n0));
      reset(); start(); b = pwk('Kiora, Behemoth Beckoner'); a = give(bear, 0); n0 = hand(0); await play(a, 'CG'); await settle();
      ok('…a 2-power creature does not draw (hand -1)', where(a) === 'battlefield' && hand(0) === n0 - 1, 'hand ' + (hand(0) - n0));
      reset(); start(); b = pwk('Kiora, Behemoth Beckoner'); c = put(C['Birds of Paradise'], 0, { tapped: true }); want = [{ uid: c.uid }]; await use(b, /Untap target permanent/i, ''); await settle();
      ok('Kiora -1: untaps the tapped Birds', !cur(c).x.tapped && loyOf(b) === 6, cur(c).x.tapped + ' ' + loyOf(b));
    });
    await sec('nissa', async () => {
      reset(); start(); b = pwk('Nissa, Voice of Zendikar'); a = put(bear, 0); c = put(elf, 0); await use(b, /Put a \+1\/\+1 counter on each creature you control/i, ''); await settle();
      ok('Nissa -2: every creature of mine gets a counter (Bear 3/3, Elf 2/2)', pw(a).join('/') === '3/3' && pw(c).join('/') === '2/2', pw(a).join('/') + ' ' + pw(c).join('/'));
      reset(); start(); b = pwk('Nissa, Voice of Zendikar'); b.counters.loyalty = 7; put(land, 0); put(land, 0); put(land, 0); n0 = hand(0); const lf0 = life(0); await use(b, /You gain X life and draw X cards/i, ''); await settle();
      ok('Nissa -7 with 3 lands: gain 3 life and draw 3 cards', life(0) === lf0 + 3 && hand(0) === n0 + 3, (life(0) - lf0) + ' ' + (hand(0) - n0));
    });
    await sec('liliana', async () => {
      reset(); start(); b = pwk('Liliana Vess'); give(bear, 1); give(elf, 1); want = [{ p: 1 }]; await use(b, /Target player discards a card/i, ''); await settle();
      ok('Liliana Vess +1: the opponent discards one of two cards', hand(1) === 1, 'hand ' + hand(1) + ' ' + tell(3));
      reset(); start(); b = pwk('Liliana Vess'); b.counters.loyalty = 5; P(0).z.library.splice(15, 0, inst(RC('Sol Ring'), 0)); optPick = (t, opts) => opts.findIndex(o => /Sol Ring/.test(o)); const ln = lib(0).length; await use(b, /Search your library for a card/i, ''); await settle(); optPick = 0;
      ok('Liliana Vess -2: Sol Ring is found and put on top of the library', lib(0).length === ln && lib(0)[0].card.name === 'Sol Ring', lib(0).length + '/' + ln + ' top ' + (lib(0)[0] && lib(0)[0].card.name) + ' ' + tell(3));
      reset(); start(); b = pwk('Liliana Vess'); b.counters.loyalty = 8; a = give(bear, 0, 'graveyard'); c = give(beast, 1, 'graveyard'); await use(b, /Put all creature cards from all graveyards/i, ''); await settle();
      ok('Liliana Vess -8: both graveyard creatures come back under MY control', where(a) === 'battlefield' && where(c) === 'battlefield' && cur(c).p === 0, where(a) + ' ' + where(c) + ' ' + (cur(c) && cur(c).p));
    });
    await sec('sorin', async () => {
      reset(); start(); b = pwk('Sorin, Imperious Bloodlord'); a = put(bear, 0); want = [{ uid: a.uid }]; await use(b, /Target creature you control gains deathtouch and lifelink/i, ''); await settle();
      ok('Sorin +1: Bear gains deathtouch and lifelink; not a Vampire so no counter (2/2)', kwOf(a).has('deathtouch') && kwOf(a).has('lifelink') && pw(a).join('/') === '2/2', [...kwOf(a)].join() + ' ' + pw(a).join('/'));
      reset(); start(); b = pwk('Sorin, Imperious Bloodlord'); a = put(vamp, 0); want = [{ uid: a.uid }]; await use(b, /Target creature you control gains deathtouch and lifelink/i, ''); await settle();
      ok('…a Vampire also gets a +1/+1 counter (3/3)', pw(a).join('/') === '3/3', pw(a).join('/'));
      reset(); start(); b = pwk('Sorin, Imperious Bloodlord'); a = put(vamp, 0); want = [{ p: 1 }, { p: 1 }]; const lf0 = life(0); await use(b, /You may sacrifice a Vampire/i, ''); await settle();
      ok('Sorin +1 (sacrifice a Vampire): 3 damage to the opponent and I gain 3', where(a) === 'graveyard' && life(1) === 37 && life(0) === lf0 + 3, where(a) + ' ' + life(1) + ' ' + (life(0) - lf0) + ' ' + tell(4));
      reset(); start(); b = pwk('Sorin, Imperious Bloodlord'); a = give(vamp, 0); await use(b, /You may put a Vampire creature card from your hand/i, ''); await settle();
      ok('Sorin -3: a Vampire from hand goes onto the battlefield', where(a) === 'battlefield', where(a));
    });
    await sec('vraska', async () => {
      reset(); start(); b = pwk('Vraska, Golgari Queen'); a = put(relic, 0); n0 = hand(0); const lf0 = life(0); want = [{ uid: a.uid }]; await use(b, /You may sacrifice another permanent/i, ''); await settle();
      ok('Vraska +2: sacrifice my Relic, gain 1 life and draw a card', where(a) === 'graveyard' && life(0) === lf0 + 1 && hand(0) === n0 + 1 && loyOf(b) === 6, where(a) + ' ' + (life(0) - lf0) + ' ' + (hand(0) - n0) + ' ' + tell(4));
      reset(); start(); b = pwk('Vraska, Golgari Queen'); a = put(bear, 1); c = put(C['Elspeth, Knight-Errant'], 1); want = [{ uid: c.uid }]; await use(b, /Destroy target nonland permanent with mana value 3 or less/i, ''); await settle();
      ok('Vraska -3: can not pick Elspeth, Knight-Errant (mana value 4); the Bear (2) dies instead', where(c) === 'battlefield' && where(a) === 'graveyard', where(a) + ' ' + where(c) + ' ' + tell(3));
      reset(); start(); b = pwk('Vraska, Golgari Queen'); b.counters.loyalty = 9; a = put(bear, 0); await use(b, /emblem/i, ''); await settle(); await attack2(0, [a], 1); await finish(); await settle();
      ok('Vraska -9 emblem: a Bear hitting the opponent makes them lose the game', !!P(1).lost, 'lost ' + P(1).lost + ' life ' + life(1) + ' ' + tell(4));
    });
    await sec('sarkhan', async () => {
      reset(); start(); b = pwk('Sarkhan Unbroken'); n0 = hand(0); await use(b, /Draw a card, then add one mana of any color/i, ''); await settle();
      ok('Sarkhan +1: draws a card (and the mana is added)', hand(0) === n0 + 1, 'hand ' + (hand(0) - n0));
      reset(); start(); b = pwk('Sarkhan Unbroken'); b.counters.loyalty = 6; await use(b, /Create a 4\/4 red Dragon/i, ''); await settle(); a = P(0).z.battlefield.find(q => q.token && /Dragon/.test(q.card.name));
      ok('Sarkhan -2: a 4/4 Dragon with flying', !!a && pw(a).join('/') === '4/4' && kwOf(a).has('flying'), a ? pw(a).join('/') + ' ' + [...kwOf(a)].join() : 'none');
      reset(); start(); b = pwk('Kiora, Behemoth Beckoner'); c = pwk('Sarkhan Unbroken'); n0 = hand(0); await use(c, /Create a 4\/4 red Dragon/i, ''); await settle();
      ok('A 4/4 Dragon TOKEN entering also draws a card with Kiora', hand(0) === n0 + 1, 'hand ' + (hand(0) - n0));
    });
    await sec('jace', async () => {
      reset(); start(3); b = pwk('Jace Beleren'); const h0 = [hand(0), hand(1), hand(2)]; await use(b, /Each player draws a card/i, ''); await settle();
      ok('Jace Beleren +2: all three players draw one card', hand(0) === h0[0] + 1 && hand(1) === h0[1] + 1 && hand(2) === h0[2] + 1 && loyOf(b) === 5, [hand(0) - h0[0], hand(1) - h0[1], hand(2) - h0[2]].join() + ' loy ' + loyOf(b));
      reset(); start(); b = pwk('Jace Beleren'); b.counters.loyalty = 10; const ll = lib(1).length; want = [{ p: 1 }]; await use(b, /Target player mills twenty cards/i, ''); await settle();
      ok('Jace Beleren -10: the opponent mills twenty', lib(1).length === ll - 20 && P(1).z.graveyard.length >= 20, lib(1).length + '/' + ll);
    });
    await sec('aetherspark', async () => {
      reset(); start(); b = pwk('The Aetherspark'); a = put(bear, 0); want = [{ uid: a.uid }]; await use(b, /Attach .* to up to one target creature you control/i, ''); await settle();
      const e1 = put(elf, 0); want = [{ uid: e1.uid }]; await turn(); await turn(); await main(); await use(b, /Attach .* to up to one target creature you control/i, ''); await settle();
      ok('The Aetherspark moves from the Bear to the Elf on the next +1; both keep their +1/+1 counter', cur(b).x.att === e1.uid && pw(a).join('/') === '3/3' && pw(e1).join('/') === '2/2', 'att ' + (cur(b).x.att === e1.uid) + ' ' + pw(a).join('/') + ' ' + pw(e1).join('/'));
      reset(); start(); b = pwk('The Aetherspark'); a = put(bear, 0); want = [{ uid: a.uid }]; await use(b, /Attach .* to up to one target creature you control/i, ''); await settle();
      const lo = loyOf(b); c = put(bear, 1); await attack2(1, [c], 0); await block(a, c); await finish(); await settle();
      ok('The Aetherspark: my equipped Bear dealing combat damage on THEIR turn (as a blocker) adds no loyalty', loyOf(b) === lo && where(c) === 'graveyard', 'loyalty ' + lo + ' -> ' + loyOf(b) + ' attacker ' + where(c) + ' ' + tell(4));
      G.active = 0; G.phase = 'main1';
      reset(); start(); b = pwk('The Aetherspark'); a = put(bear, 0); want = [{ uid: a.uid }]; await use(b, /Attach .* to up to one target creature you control/i, ''); await settle();
      cur(a).x.dmg = 3; checkState(); await settle();
      ok('When the equipped creature dies, The Aetherspark stays (unattached) and can be attacked again', where(a) === 'graveyard' && where(b) === 'battlefield' && !cur(b).x.att && attackable(cur(b), 1), where(a) + ' ' + where(b) + ' att ' + cur(b).x.att);
    });

    let o;

    // ---------- the spells, with their real effects ----------
    const gyN = p => P(p).z.graveyard.length;
    await sec('tam-x', async () => {
      reset(); start(); put(C['Tam, the Possibility'], 0); b = pwk('Elspeth, Storm Slayer'); put(C['The Aetherspark'], 0).counters.loyalty = 4; a = put(bear, 0); a.counters['+1/+1'] = 1;
      await cast(C['Way of the Mentor'], 0, 'CCW'); await settle(); const t0 = P(0).z.battlefield.find(q => q.card.name === 'Tam, the Possibility');
      l = await use(t0, /Proliferate X times/i, 'WUBRG'); await settle();
      ok('Tam X = 2 (Elspeth and the Jace token; The Aetherspark is an Equipment, not a planeswalker type): Bear counter 1 -> 3', (cur(a).x.counters['+1/+1'] || 0) === 3, ctrs(a) + ' ' + l + ' ' + tell(4));
    });
    await sec('rhystic', async () => {
      reset(); start(); put(C['Rhystic Study'], 0); G.active = 1; a = give(bear, 1); n0 = hand(0); yes = true; await play(a, 'CGC'); await settle(); G.active = 0;
      ok('Rhystic Study: the opponent pays {1}, I do not draw', hand(0) === n0, 'hand ' + (hand(0) - n0) + ' ' + tell(4));
      reset(); start(); put(C['Rhystic Study'], 0); G.active = 1; a = give(bear, 1); n0 = hand(0); yes = m => !/pay/i.test(m); await play(a, 'CG'); await settle(); G.active = 0;
      ok('Rhystic Study: the opponent can not or will not pay: I draw a card', hand(0) === n0 + 1, 'hand ' + (hand(0) - n0) + ' ' + tell(4));
    });
    await sec('rift', async () => {
      const setup = () => { start(); put(C['Elspeth, Storm Slayer'], 0); const o = { bear: put(bear, 1), relic: put(relic, 1), land: put(land, 1), mine: put(bear, 0), tok: null }; o.tok = put(soldier, 1, { token: true }); return o; };
      reset(); o = setup(); a = give(C['Cyclonic Rift'], 0); optPick = (t, opts) => opts.findIndex(q => /overload/i.test(q)); l = await play(a, 'CCCCCCU'); await settle();
      ok('Cyclonic Rift overloaded ({6}{U}): their nonland permanents go home, their land and my permanents stay; the token is gone', where(o.bear) === 'hand' && where(o.relic) === 'hand' && where(o.land) === 'battlefield' && where(o.mine) === 'battlefield' && !findInst(o.tok.uid), [where(o.bear), where(o.relic), where(o.land), where(o.mine), !!findInst(o.tok.uid)].join() + ' asked ' + asked.join(' // ') + ' ' + tell(3));
      reset(); o = setup(); a = give(C['Cyclonic Rift'], 0); optPick = (t, opts) => opts.findIndex(q => !/overload/i.test(q)); want = [{ uid: o.bear.uid }]; l = await play(a, 'CU'); await settle();
      ok('Cyclonic Rift normally ({1}{U}): only the chosen permanent goes home', where(o.bear) === 'hand' && where(o.relic) === 'battlefield', where(o.bear) + ' ' + where(o.relic) + ' ' + tell(3));
    });
    await sec('fof-brainstorm', async () => {
      reset(); start(); for (const c2 of [bear, elf, beast, relic, ench]) give(c2, 0, 'library'); n0 = hand(0); const ll = lib(0).length; const g0 = gyN(0); await cast(C['Fact or Fiction'], 0, 'CCCU'); await settle();
      ok('Fact or Fiction: all five revealed cards end up in hand or graveyard (library -5)', lib(0).length === ll - 5 && (hand(0) - n0) + (gyN(0) - g0 - 1) === 5, 'lib ' + (ll - lib(0).length) + ' hand ' + (hand(0) - n0) + ' gy ' + (gyN(0) - g0 - 1) + ' ' + tell(4));
      reset(); start(); n0 = hand(0); const l1 = lib(0).length; await cast(C['Brainstorm'], 0, 'U'); await settle();
      ok('Brainstorm: draw 3, put 2 back: hand +1, library -1', hand(0) === n0 + 1 && lib(0).length === l1 - 1, 'hand ' + (hand(0) - n0) + ' lib ' + (lib(0).length - l1));
    });
    await sec('removal', async () => {
      reset(); start(); c = oppBeast(); l2 = life(1); want = [{ uid: c.uid }]; await cast(C['Swords to Plowshares'], 0, 'W'); await settle();
      ok('Swords to Plowshares: the 4/4 is exiled and its controller gains 4', where(c) === 'exile' && life(1) === l2 + 4, where(c) + ' ' + (life(1) - l2));
      reset(); start(); c = oppBeast(); want = [{ uid: c.uid }]; yes = true; const bl = P(1).z.battlefield.filter(q => /Basic Land/.test(q.card.type)).length; await cast(C['Path to Exile'], 0, 'W'); await settle();
      ok('Path to Exile: exiled, and its controller fetches a basic land (tapped)', where(c) === 'exile' && P(1).z.battlefield.filter(q => /Basic Land/.test(q.card.type)).length === bl + 1 && P(1).z.battlefield.filter(q => /Basic Land/.test(q.card.type)).every(q => q.tapped), where(c) + ' ' + P(1).z.battlefield.filter(q => /Basic Land/.test(q.card.type)).length + ' ' + tell(4));
      reset(); start(); a = put(relic, 1); l2 = life(0); want = [{ uid: a.uid }]; await cast(C['Anguished Unmaking'], 0, 'CWB'); await settle();
      ok('Anguished Unmaking: exiles the Relic and I lose 3 life', where(a) === 'exile' && life(0) === l2 - 3, where(a) + ' ' + (life(0) - l2));
      reset(); start(); a = put(land, 1); want = [{ uid: a.uid }]; await cast(C['Vindicate'], 0, 'CWB'); await settle();
      ok('Vindicate can destroy a land', where(a) === 'graveyard', where(a) + ' ' + tell(3));
      reset(); start(); a = put(bear, 0); await cast(C['Heroic Intervention'], 0, 'CG'); await settle(); c = await cast(C['Wrath of God'], 0, 'CCWW'); await settle();
      ok('Heroic Intervention: my Bear survives my own Wrath of God this turn', where(a) === 'battlefield', where(a) + ' ' + tell(4));
      reset(); start(); put(C['Smothering Tithe'], 0); put(bear, 1); mana(1, 'CC'); yes = true; draw(1, 1); await settle();
      ok('Smothering Tithe: when the opponent pays {2} (from the pool) there is no Treasure', toks(0, /Treasure/) === 0 && left(1) === 0, toks(0, /Treasure/) + ' left ' + left(1) + ' ' + tell(4));
    });
    await sec('ramp', async () => {
      const basics = () => { for (const n of ['Plains', 'Island', 'Swamp', 'Mountain', 'Forest']) P(0).z.library.splice(3, 0, inst(RC(n), 0)); };
      reset(); start(); basics(); n0 = hand(0); optPick = (t, o) => Math.max(0, o.findIndex(q => !/Wastes/.test(q))); await cast(C['Cultivate'], 0, 'CCG'); await settle();
      const bs = P(0).z.battlefield.filter(q => /Basic Land/.test(q.card.type) && q.card.name !== 'Wastes');
      ok('Cultivate: one basic onto the battlefield tapped, one into my hand', bs.length === 1 && bs[0].tapped && hand(0) === n0 + 1, bs.length + ' tapped ' + (bs[0] && bs[0].tapped) + ' hand ' + (hand(0) - n0) + ' ' + tell(4));
      reset(); start(); P(0).z.library.splice(3, 0, inst(RC('Forest'), 0), inst(RC('Mountain'), 0)); optPick = (t, opts) => { const i = opts.findIndex(q => /Mountain/.test(q)); return i < 0 ? 0 : i; }; await cast(C['Farseek'], 0, 'CG'); await settle();
      ok('Farseek: fetches the Mountain; a Forest is not allowed (Plains, Island, Swamp or Mountain only)', bf(0, 'Mountain').length === 1 && bf(0, 'Forest').length === 0, bf(0, 'Mountain').length + '/' + bf(0, 'Forest').length + ' asked ' + asked.join(' // ').slice(0, 300));
      reset(); start(); P(0).z.library.splice(3, 0, inst(RC('Forest'), 0)); optPick = 0; await cast(C['Farseek'], 0, 'CG'); await settle();
      ok('Farseek with only a Forest in the library: finds nothing', bf(0, 'Forest').length === 0, bf(0, 'Forest').length + ' ' + tell(3));
      reset(); start(); P(0).z.library.splice(3, 0, inst(C['Raugrin Triome'], 0)); optPick = (t, opts) => { const i = opts.findIndex(q => /Triome/.test(q)); return i < 0 ? 0 : i; }; await cast(C['Farseek'], 0, 'CG'); await settle();
      ok('Farseek can fetch Raugrin Triome (it is an Island Mountain Plains), tapped', bf(0, 'Raugrin Triome').length === 1 && bf(0, 'Raugrin Triome')[0].tapped, bf(0, 'Raugrin Triome').length + ' ' + tell(3));
      reset(); start(); P(0).z.library.splice(3, 0, inst(C['Raugrin Triome'], 0)); n0 = hand(0); await cast(C['Cultivate'], 0, 'CCG'); await settle();
      ok('Cultivate does not take a Triome (not a basic land)', bf(0, 'Raugrin Triome').length === 0, bf(0, 'Raugrin Triome').length + ' ' + tell(3));
    });
    await sec('stones', async () => {
      reset(); start(); a = put(C['Chromatic Lantern'], 0); c = put(land, 0); const ms = manaNow(cur(c).x).flatMap(q => q.opts).sort().join('');
      ok('Chromatic Lantern: a Wastes taps for any colour', /B/.test(ms) && /G/.test(ms) && /R/.test(ms) && /U/.test(ms) && /W/.test(ms), ms);
      reset(); start(); put(C['Forest'], 1); a = put(C['Fellwar Stone'], 0); const fs = manaNow(cur(a).x).flatMap(q => q.opts).sort().join('');
      ok('Fellwar Stone with an opposing Forest: only {G}', fs === 'G', fs);
      reset(); start(); a = put(C['Fellwar Stone'], 0); const fs2 = manaNow(cur(a).x).flatMap(q => q.opts).sort().join('');
      ok('Fellwar Stone with no opposing land that makes coloured mana: no coloured mana', !/[WUBRG]/.test(fs2), fs2);
      reset(); start(); a = put(C['Mind Stone'], 0); n0 = hand(0); await use(a, /Draw a card/i, 'C'); await settle();
      ok('Mind Stone: {1},{T}, sacrifice: draw a card', hand(0) === n0 + 1 && where(a) === 'graveyard', (hand(0) - n0) + ' ' + where(a));
    });
    await sec('act-cost', async () => {
      reset(); start(); for (let k = 0; k < 6; k++) put(bear, 1); a = give(C['Blasphemous Act'], 0); l = await play(a, 'CCR');
      ok('Blasphemous Act with six creatures on the battlefield costs {2}{R} and kills them all', where(a) === 'graveyard' && P(1).z.battlefield.filter(q => q.card.name === 'Grizzly Bears').length === 0, where(a) + ' left ' + l + ' ' + tell(3));
      reset(); start(); for (let k = 0; k < 9; k++) put(bear, 1); a = give(C['Blasphemous Act'], 0); l = await play(a, 'R');
      ok('…with nine or more, only {R} is left to pay (the red can not be reduced)', where(a) === 'graveyard', where(a) + ' left ' + l);
      reset(); start(); for (let k = 0; k < 3; k++) put(bear, 1); a = give(C['Blasphemous Act'], 0); l = await play(a, 'CCCCR');
      ok('…with three creatures it costs {5}{R}: five mana is not enough', where(a) === 'hand', where(a));
    });
    await sec('granted-click', async () => {
      reset(); start(); put(C['Way of the Pyromancer'], 0); b = pwk('Elspeth, Storm Slayer'); const ls = usableAbilities(cur(b).x, 0).map(q => q.label);
      ok('With Way of the Pyromancer, a click on Elspeth offers "+1: Add {R}" next to her own abilities', ls.some(q => /\+1: Add \{R\}/.test(q)) && ls.some(q => /Create a 1\/1/.test(q)), ls.join(' | '));
    });
    await sec('prison', async () => {
      reset(); start(); put(C['Ghostly Prison'], 0); G.active = 1; const b1 = put(bear, 1), b2 = put(bear, 1); for (let i = 0; i < 4; i++) put(land, 1); yes = true; await attack2(1, [b1, b2], 0); await finish(); await settle(); G.active = 0;
      ok('Ghostly Prison: two Bears attack me by paying {2} each with 4 lands (40 -> 36), all four lands tapped', life(0) === 36 && P(1).z.battlefield.filter(q => q.card.name === 'Wastes' && q.tapped).length === 4, 'life ' + life(0) + ' tapped ' + P(1).z.battlefield.filter(q => q.card.name === 'Wastes' && q.tapped).length + ' ' + tell(5));
      reset(); start(); put(C['Ghostly Prison'], 0); G.active = 1; const c1 = put(bear, 1), c2 = put(bear, 1); yes = true; await attack2(1, [c1, c2], 0); await finish(); await settle(); G.active = 0;
      ok('Ghostly Prison: with no mana at all, nothing can attack me', life(0) === 40, 'life ' + life(0) + ' ' + tell(4));
    });
    await sec('oath-jace', async () => {
      reset(); start(); put(C['Oath of Jace'], 0); pwk('Jace Beleren'); pwk('Chandra, Torch of Defiance'); await turn(); await turn(); await wait(80); await settle();
      const sc = G.log.slice(-40).map(q => q.msg).filter(m => /scr(y|ies)/i.test(m));
      ok('Oath of Jace: at my upkeep I scry 2 (two planeswalkers)', sc.some(m => /scries 2/i.test(m)), sc.join(' | ') + ' ' + tell(6));
    });
    await sec('skate', async () => {
      reset(); start(3); a = put(bear, 1); a.counters['+1/+1'] = 2; b = pwk('Elspeth, Storm Slayer'); want = [{ uid: a.uid }, { uid: b.uid }]; many = [0, 1]; await cast(C['Deepglow Skate'], 0, 'CCCCU'); await settle();
      out.push('NOTE Deepglow Skate on opposing Bear (+1/+1 x2) and my Elspeth: Bear ' + ctrs(a) + ' Elspeth loyalty ' + loyOf(b) + ' | ' + tell(4));
    });
    await sec('contagion', async () => {
      reset(); start(); a = put(bear, 1); c = put(elf, 1); want = [{ p: 1 }]; await cast(C['Contagion Engine'], 0, 'CCCCCC'); await settle();
      ok('Contagion Engine: a -1/-1 counter on each of their creatures (Bear 1/1, Elf dies)', pw(a).join('/') === '1/1' && where(c) === 'graveyard', pw(a).join('/') + ' ' + where(c) + ' ' + tell(3));
    });

    // ---------- the lands, in a game built from the real deck list (Tam as commander: all five colours) ----------
    const DECKNAMES = NAMES.slice(1, 100);
    const LIST2 = 'Commander\n1 ' + NAMES[0] + '\n\nDeck\n' + DECKNAMES.map(n => '1 ' + n).join('\n');
    cacheCards(real.map(c => ({ ...c, img: '', sm: '', back: '' })));
    decks = [];
    const dk = newDeck('Tam test 2', 'commander'); const imp = await importInto(dk, true, LIST2);
    ok('(setup) the deck list imports with 100 cards', imp && imp.added === 100, imp ? imp.added + ' ' + imp.missing.join() : 'no result');
    const startReal = () => {
      reset(); ACT = null;
      G = buildGame([{ name: 'Ann', bot: false, entries: deckEntries(dk) }, { name: 'Bob', bot: false, entries: [{ card: land, n: 60, cmdr: false }] }], 40, false);
      G.mull = {}; mullBusy = false; gateFor = 0; G.revealed = true; G.rules = true; G.active = 0; G.phase = 'main1'; G.draws = null;
      G.players.forEach(pl => { pl.z.library.push(...pl.z.hand.splice(0)); }); for (let r = 0; r < 4; r++) for (const n of ['Plains', 'Island', 'Swamp', 'Mountain', 'Forest']) P(0).z.library.push(inst(RC(n), 0)); $('#autoUD').checked = true; render();
    };
    const pull = (n, p = 0) => { const i = P(p).z.library.findIndex(q => q.card.name === n); if (i < 0) throw new Error('not in library: ' + n); const x = P(p).z.library.splice(i, 1)[0]; return x; };
    const land0 = (n, o = {}) => { const x = pull(n); x.sick = false; Object.assign(x, o); P(0).z.battlefield.push(x); checkState(); render(); return x; };
    const optsOf = x => manaNow(findInst(x.uid).x).flatMap(q => q.opts).filter((v, i, arr) => arr.indexOf(v) === i).sort().join('');
    await sec('lands', async () => {
      startReal();
      ok('Tam is in the command zone', P(0).z.command && P(0).z.command.some(q => q.card.name === 'Tam, the Possibility'), JSON.stringify(Object.keys(P(0).z)));
      a = land0('Command Tower'); ok('Command Tower taps for all five colours (Tam\'s identity is WUBRG)', optsOf(a) === 'BGRUW', optsOf(a));
      a = land0('Arcane Signet'); ok('Arcane Signet taps for all five colours', optsOf(a) === 'BGRUW', optsOf(a));
      a = land0('Mana Confluence'); ok('Mana Confluence: any colour', optsOf(a) === 'BGRUW', optsOf(a));
      a = land0('City of Brass'); ok('City of Brass: any colour', optsOf(a) === 'BGRUW', optsOf(a));
      a = land0('Tundra'); ok('Tundra: W or U', optsOf(a) === 'UW', optsOf(a));
      a = land0('Raugrin Triome', { sick: false }); ok('Raugrin Triome: U, R or W', optsOf(a) === 'RUW', optsOf(a));
      a = land0('Karn\'s Bastion'); ok('Karn\'s Bastion: {C}', optsOf(a) === 'C', optsOf(a));
      startReal(); put(C['Plains'], 1); put(C['Forest'], 1); a = land0('Exotic Orchard'); ok('Exotic Orchard with an opposing Plains and Forest: W or G', optsOf(a) === 'GW', optsOf(a));
      startReal(); a = land0('Exotic Orchard'); ok('Exotic Orchard with no opposing land that makes coloured mana: nothing coloured', !/[WUBRG]/.test(optsOf(a)), optsOf(a));
      startReal(); a = land0('Reflecting Pool'); ok('Reflecting Pool alone: nothing', optsOf(a) === '', optsOf(a));
      land0('Plains'); land0('Island'); ok('Reflecting Pool with Plains and Island: W or U', optsOf(a) === 'UW', optsOf(a));
      startReal(); land0('Tundra'); a = land0('Reflecting Pool'); ok('Reflecting Pool with a Tundra: W or U', optsOf(a) === 'UW', optsOf(a));
      startReal(); a = land0('Mana Confluence'); const lf = life(0); await tapForMana(cur(a).x, 0); ok('Mana Confluence costs 1 life', life(0) === lf - 1, life(0) - lf + ' ' + tell(2));
      startReal(); a = land0('City of Brass'); const lf2 = life(0); await tapForMana(cur(a).x, 0); await settle(); ok('City of Brass deals 1 damage to me when tapped', life(0) === lf2 - 1, life(0) - lf2 + ' ' + tell(2));
    });
    await sec('commander-identity', async () => {
      reset(); ACT = null;
      G = buildGame([{ name: 'Ann', bot: false, entries: [{ card: C['Llanowar Elves'], n: 1, cmdr: true }, { card: C['Command Tower'], n: 1, cmdr: false }, { card: C['Arcane Signet'], n: 1, cmdr: false }, { card: land, n: 60, cmdr: false }] }, { name: 'Bob', bot: false, entries: [{ card: land, n: 60, cmdr: false }] }], 40, false);
      G.mull = {}; mullBusy = false; gateFor = 0; G.revealed = true; G.rules = true; G.active = 0; G.phase = 'main1'; G.draws = null; G.players.forEach(pl => { pl.z.library.push(...pl.z.hand.splice(0)); }); render();
      a = land0('Command Tower'); c = land0('Arcane Signet');
      ok('Command Tower with a green commander (Llanowar Elves): only {G}', optsOf(a) === 'G', optsOf(a));
      ok('Arcane Signet with a green commander: only {G}', optsOf(c) === 'G', optsOf(c));
      startReal(); ok('(Tam) Command Tower still makes all five colours', optsOf(land0('Command Tower')) === 'BGRUW');
    });
    await sec('fetches', async () => {
      startReal(); a = land0('Prismatic Vista'); const lf = life(0), b0 = P(0).z.battlefield.length; optPick = (t, o) => Math.max(0, o.findIndex(q => /Forest|Plains|Island|Swamp|Mountain/.test(q))); l = await use(a, /Search your library for a basic land/i, ''); await settle();
      const fetched = P(0).z.battlefield.filter(q => /Basic Land/.test(q.card.type));
      ok('Prismatic Vista: pay 1 life, sacrifice, fetch a basic land UNTAPPED', where(a) === 'graveyard' && life(0) === lf - 1 && fetched.length === 1 && !fetched[0].tapped, where(a) + ' life ' + (life(0) - lf) + ' fetched ' + fetched.map(q => q.card.name + (q.tapped ? ' tapped' : '')).join() + ' ' + tell(4));
      startReal(); a = land0('Evolving Wilds'); await use(a, /Search your library for a basic land/i, ''); await settle(); const f2 = P(0).z.battlefield.filter(q => /Basic Land/.test(q.card.type));
      ok('Evolving Wilds: a basic land arrives tapped', f2.length === 1 && f2[0].tapped, f2.map(q => q.card.name + (q.tapped ? ' tapped' : '')).join() + ' ' + tell(3));
      startReal(); a = land0('Terramorphic Expanse'); await use(a, /Search your library for a basic land/i, ''); await settle(); const f3 = P(0).z.battlefield.filter(q => /Basic Land/.test(q.card.type));
      ok('Terramorphic Expanse: a basic land arrives tapped', f3.length === 1 && f3[0].tapped, f3.map(q => q.card.name + (q.tapped ? ' tapped' : '')).join());
      startReal(); a = land0('Fabled Passage'); land0('Command Tower'); land0('Mana Confluence'); await use(a, /Search your library for a basic land/i, ''); await settle(); const f4 = P(0).z.battlefield.filter(q => /Basic Land/.test(q.card.type));
      ok('Fabled Passage with only 2 other lands (3 after the fetch): the land stays tapped', f4.length === 1 && f4[0].tapped, f4.map(q => q.card.name + (q.tapped ? ' tapped' : '')).join() + ' ' + tell(3));
      startReal(); a = land0('Fabled Passage'); land0('Command Tower'); land0('Mana Confluence'); land0('City of Brass'); await use(a, /Search your library for a basic land/i, ''); await settle(); const f5 = P(0).z.battlefield.filter(q => /Basic Land/.test(q.card.type));
      ok('Fabled Passage with 3 other lands (4 after the fetch): the land is untapped', f5.length === 1 && !f5[0].tapped, f5.map(q => q.card.name + (q.tapped ? ' tapped' : '')).join() + ' ' + tell(3));
    });
    await sec('entering', async () => {
      startReal(); a = pull('Raugrin Triome'); P(0).z.hand.push(a); await play(a, ''); await settle();
      ok('Raugrin Triome enters tapped', where(a) === 'battlefield' && cur(a).x.tapped, where(a) + ' ' + cur(a).x.tapped);
      startReal(); a = pull('Raugrin Triome'); P(0).z.hand.push(a); render(); const pr = items(a); n0 = hand(0); const cyc = ab2 => /Cycling/i.test(ab2.label || ab2.effect || '');
      const cy = abilitiesOf(a.card).find(cyc);
      ok('Raugrin Triome in hand has a cycling ability {3}', !!cy, 'menu: ' + pr);
      if (cy) { P(0).pool = null; mana(0, 'CCC'); const fz = findInst(a.uid); await activate(fz, cy); await settle(); await wait(40);
        ok('Cycling {3}: the Triome is discarded and I draw a card (hand count stays, Triome in the graveyard)', where(a) === 'graveyard' && hand(0) === n0, where(a) + ' hand ' + (hand(0) - n0) + ' left ' + left(0) + ' ' + tell(3)); }
      startReal(); a = pull('Hallowed Fountain'); P(0).z.hand.push(a); yes = true; const lf = life(0); await play(a, ''); await settle();
      ok('Hallowed Fountain, I pay 2 life: enters untapped', where(a) === 'battlefield' && !cur(a).x.tapped && life(0) === lf - 2, where(a) + ' tapped ' + cur(a).x.tapped + ' ' + (life(0) - lf));
      startReal(); a = pull('Hallowed Fountain'); P(0).z.hand.push(a); yes = false; const lf2 = life(0); await play(a, ''); await settle();
      ok('Hallowed Fountain, I do not pay: enters tapped, no life lost', where(a) === 'battlefield' && cur(a).x.tapped && life(0) === lf2, where(a) + ' tapped ' + cur(a).x.tapped + ' ' + (life(0) - lf2));
    });
    await sec('cataracts', async () => {
      startReal(); a = land0('Cascading Cataracts'); for (let k = 0; k < 5; k++) land0(k % 2 ? 'Plains' : 'Island'); optPick = (t, o) => { const i = o.findIndex(q => /pay|\{5\}|also/i.test(q)); return i < 0 ? o.length - 1 : i; };
      const before = P(0).z.battlefield.filter(q => q.tapped).length;
      await tapForMana(cur(a).x, 0); await settle(); out.push('NOTE Cataracts asked: ' + asked.join(' // ').slice(0, 400));
      const pool = poolOf(P(0)); const tot = Object.values(pool).reduce((s2, v) => s2 + v, 0), tp = P(0).z.battlefield.filter(q => q.tapped).length - before;
      ok('Cascading Cataracts {5},{T}: pays {5} by tapping five other lands and adds five mana (all one colour until changed with the diamond button)', tot === 5 && tp === 6 && !pool.C, JSON.stringify(pool) + ' tapped ' + tp + ' ' + tell(3));
      startReal(); a = land0('Cascading Cataracts'); land0('Plains'); optPick = (t, o) => { const i = o.findIndex(q => /pay|\{5\}|also/i.test(q)); return i < 0 ? o.length - 1 : i; }; await tapForMana(cur(a).x, 0); await settle();
      ok('…with only one other land it can not pay {5}: no mana, not tapped', Object.values(poolOf(P(0))).reduce((s2, v) => s2 + v, 0) === 0 && !cur(a).x.tapped, JSON.stringify(poolOf(P(0))) + ' ' + cur(a).x.tapped);
    });
    await sec('commander', async () => {
      startReal(); const t0 = P(0).z.command.find(q => q.card.name === 'Tam, the Possibility'); await play(t0, 'CGU'); await settle();
      ok('Tam is cast from the command zone for {1}{G}{U}', where(t0) === 'battlefield', where(t0) + ' ' + tell(3));
      cur(t0).x.dmg = 9; checkState(); await settle(); await wait(60);
      out.push('NOTE Tam dies: zone ' + where(t0) + ' (asks ' + asked.join(' // ').slice(0, 200) + ') ' + tell(3));
    });

  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
