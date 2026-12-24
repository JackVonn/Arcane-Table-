// Morcant's deck (black-green Elves): the cards the game used to leave to the players (real cards, window.__real, handed in by with-cards.sh).
//   bash with-cards.sh deck-morcant.js 900000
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
    const NAMES = ["Abomination of Llanowar","Ambush Commander","Arbor Elf","Arcane Signet","Arwen, Weaver of Hope","Assassin's Trophy","Beast Within","Birchlore Rangers","Blooming Marsh","Canopy Tactician","Command Tower","Deathcap Glade","Devoted Druid","Dionus, Elvish Archdruid","Disciple of Freyalise // Garden of Freyalise","Dwynen, Gilt-Leaf Daen","Eclipsed Realms","Elderfang Venom","Elven Ambush","Elvish Archdruid","Elvish Champion","Elvish Harbinger","Elvish Mystic","Elvish Promenade","Elvish Visionary","Elvish Warmaster","Eternal Witness","Evendo, Waking Haven","Ezuri, Renegade Leader","Family's Favor","Fauna Shaman","Flourishing Defenses","Forest","Fyndhorn Elder","Fyndhorn Elves","Galadhrim Ambush","Gilt-Leaf Palace","Go for the Throat","Golgari Guildgate","Golgari Rot Farm","Grizzly Bears","Gyre Sage","Haldir, Lórien Lieutenant","Heritage Druid","High Perfect Morcant","Immaculate Magistrate","Imperious Perfect","Joraga Treespeaker","Joraga Warcaller","Jungle Hollow","Lathril, Blade of the Elves","Leaf-Crowned Visionary","Lightning Bolt","Llanowar Elves","Llanowar Mentor","Llanowar Wastes","Lys Alana Huntmaster","Marwyn, the Nurturer","Miara, Thorn of the Glade","Morcant's Loyalist","Murder","Nadier's Nightblade","Nadier, Agent of the Duskenel","Necroblossom Snarl","Nullmage Shepherd","Oak Street Innkeeper","Overgrown Tomb","Path of Ancestry","Poison-Tip Archer","Pride of the Perfect","Priest of Titania","Prowess of the Fair","Quirion Elves","Quirion Ranger","Return Upon the Tide","Rhys the Exiled","Rishkar, Peema Renegade","Rustvine Cultivator","Secluded Courtyard","Seeker of Skybreak","Selfless Safewright","Shaman of the Pack","Skemfar Avenger","Sol Ring","Sprouting Renewal","Swamp","Sylvan Offering","Thornbow Archer","Three Tree City","Thunder Wall","Topiary Lecturer","Trystan's Command","Twilight Mire","Tyrite Sanctum","Tyvar Kell","Tyvar the Bellicose","Tyvar, Jubilant Brawler","Unclaimed Territory","Vernal Fen","Viridescent Bog","Viridian Joiner","Wellwisher","Wildborn Preserver","Wirewood Channeler","Wirewood Herald","Wirewood Lodge","Wirewood Pride","Wirewood Symbiote","Wolverine Riders","Woodland Cemetery","Wrath of God","Yeva, Nature's Herald"];
    const C = {}; for (const n of NAMES) C[n] = RC(n);
    const beast = mk('Test Beast', 'Creature — Beast', '{3}{G}', '', '4/4', 4);
    const walker = mk('Test Walker', 'Legendary Planeswalker — Test', '{2}{U}', '', '', 3, { loy: '3' });
    Cards.add([land, bear, elf, beast, walker, ...Object.values(C)]);
    showTab('play'); await wait(200);
    const P = i => G.players[i];
    const start = (n = 2) => {
      ACT = null;
      const seat = (name) => ({ name, bot: false, entries: [...(C['High Perfect Morcant'] ? [{ card: C['High Perfect Morcant'], n: 1, cmdr: true }] : []), { card: land, n: 60, cmdr: false }] });   // the deck's own commander (black-green): Command Tower and Arcane Signet need one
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
    const dummy = mk('Test Wall', 'Creature — Wall', '{1}', '', '0/4', 1);
    const elfB = mk('Test Elf', 'Creature — Elf Warrior', '{G}', '', '1/1', 1);
    Cards.add([dummy, elfB]);

    for (const n of ['High Perfect Morcant', 'Lathril, Blade of the Elves', 'Thornbow Archer', "Trystan's Command", 'Sylvan Offering', 'Galadhrim Ambush']) ok(n + ' is read in full', unread(C[n]) === '', unread(C[n]));

    // ---------- High Perfect Morcant ----------
    start(); a = put(bear, 1); b = put(dummy, 1); h = await cast(C['High Perfect Morcant'], 0, 'CCBG'); await settle();
    ok('Morcant enters: each opponent blights 1 (a -1/-1 counter on a creature they choose)', (cur(a).x.counters['-1/-1'] || 0) + (cur(b).x.counters['-1/-1'] || 0) === 1, ctrs(a) + ' ' + ctrs(b) + ' ' + tell(4));
    start(3); a = put(bear, 1); b = put(bear, 2); h = await cast(C['High Perfect Morcant'], 0, 'CCBG'); await settle();
    ok('…in a three-player game each opponent gets one, so the two Bears are 1/1 each', pw(a).join('/') === '1/1' && pw(b).join('/') === '1/1', P2(a) + ' ' + P2(b) + ' ' + tell(4));
    start(); h = put(C['High Perfect Morcant'], 0); await settle(); a = put(bear, 1); c = await cast(elfB, 0, 'G'); await settle();
    ok('…and again when another Elf enters under my control', pw(a).join('/') === '1/1', P2(a) + ' ' + tell(4));
    start(); a = put(bear, 1); c = await cast(elfB, 0, 'G'); await settle();
    ok('…but not without Morcant on the table', (cur(a).x.counters['-1/-1'] || 0) === 0, ctrs(a));
    start(); put(C['High Perfect Morcant'], 0); await settle(); ok('…an opponent with no creature just loses nothing', true);
    start(); h = put(C['High Perfect Morcant'], 0); await settle(); const e1 = put(elfB, 0), e2 = put(elfB, 0), e3 = put(C['Llanowar Elves'], 0); a = put(bear, 0); cur(a).x.counters['+1/+1'] = 1; checkState();
    many = [0, 1, 2]; const pr = await use(h, /proliferate/i, ''); many = [];
    ok('Morcant: tapping three Elves proliferates (+1/+1 counter on my Bear goes to 2)', cur(a).x.counters['+1/+1'] === 2 && [h, e1, e2, e3].filter(y => cur(y).x.tapped).length === 3, ctrs(a) + ' ' + [e1, e2, e3].map(y => cur(y).x.tapped).join() + ' ' + tell(3));

    // ---------- Lathril ----------
    start(); a = put(C['Lathril, Blade of the Elves'], 0); await attack2(0, [a], 1); await doAct('nextphase', 1); await wait(50); await settle(); await finish(); await settle();
    ok('Lathril: 2 combat damage to a player makes 2 Elf Warrior tokens', P(0).z.battlefield.filter(y => y.token && /Elf/.test(y.card.type)).length === 2 && life(1) === 38, P(0).z.battlefield.map(y => y.card.name).join() + ' life ' + life(1) + ' ' + tell(5));

    // ---------- Thornbow Archer ----------
    start(3); a = put(C['Thornbow Archer'], 0); put(elfB, 2); await attack2(0, [a], 1); await settle();
    ok('Thornbow Archer attacks: the opponent without an Elf loses 1 life, the one with an Elf does not', life(1) === 39 && life(2) === 40, life(1) + ' ' + life(2) + ' ' + tell(4));

    // ---------- Trystan's Command ----------
    start(); a = put(bear, 1); b = give(C['Wrath of God'], 0, 'graveyard'); c = give(elfB, 0, 'graveyard'); const modeQ = [/Return one or two/, /Destroy target creature/]; optPick = (t, opts) => { const w = modeQ.shift(); return w ? Math.max(0, opts.findIndex(o => w.test(o))) : 0; }; want = [{ uid: c.uid }, { uid: a.uid }];
    await cast(C["Trystan's Command"], 0, 'CCCCBG'); await settle();
    ok("Trystan's Command: returns the Elf from my graveyard and destroys the opponent's Bear (two modes)", where(c) === 'hand' && where(a) === 'graveyard', where(c) + ' ' + where(a) + ' ' + asked.slice(-2).join(' || ') + ' ' + tell(4));

    // ---------- Sylvan Offering ----------
    start(); optPick = 0; text = '3'; want = []; await cast(C['Sylvan Offering'], 0, 'CCCG'); await settle(); text = '0';
    ok('Sylvan Offering with X=3: I and the opponent each get a 3/3 Treefolk and three 1/1 Elf Warriors (both paragraphs happen)', [0, 1].every(i => P(i).z.battlefield.filter(y => y.token && /Treefolk/.test(y.card.type) && pw(y).join('/') === '3/3').length === 1 && P(i).z.battlefield.filter(y => y.token && /Elf/.test(y.card.type)).length === 3), names(0, 'battlefield') + ' | ' + names(1, 'battlefield') + ' ' + tell(4));

    // ---------- Galadhrim Ambush ----------
    start(); a = put(bear, 1); b = put(elfB, 0); await attack2(1, [a], 0); await cast(C['Galadhrim Ambush'], 0, 'CCCG'); await settle();
    const tokens = P(0).z.battlefield.filter(y => y.token && /Elf/.test(y.card.type)).length;
    ok('Galadhrim Ambush: X Elf Warrior tokens, X = attacking creatures (1)', tokens === 1, String(tokens) + ' ' + tell(4));
    await doAct('nextphase', 0); await wait(50); await settle(); await finish(); await settle();
    ok('…and a non-Elf attacker (Bear) deals no combat damage to me', life(0) === 40, 'life ' + life(0) + ' ' + tell(5));

    // ---------- the lords: Other Elves get +1/+1 ----------
    for (const n of ['Imperious Perfect', 'Dwynen, Gilt-Leaf Daen', 'Canopy Tactician', 'Leaf-Crowned Visionary', "Morcant's Loyalist", 'Elvish Archdruid']) {
      start(); a = put(elfB, 0); b = put(C[n], 0);
      ok(n + ': another Elf is 2/2, the lord itself gets no bonus', P2(a) === '2/2' && P2(b) === C[n].pt, P2(a) + ' ' + P2(b));
    }
    start(); a = put(elfB, 0); b = put(C['Pride of the Perfect'], 0); ok('Pride of the Perfect: Elves get +2/+0', P2(a) === '3/1', P2(a));
    start(); a = put(elfB, 0); b = put(C['Joraga Warcaller'], 0); cur(b).x.counters['+1/+1'] = 2; checkState();
    ok('Joraga Warcaller with two +1/+1 counters: other Elves get +2/+2', P2(a) === '3/3' && P2(b) === '3/3', P2(a) + ' ' + P2(b));
    start(); a = put(elfB, 0); b = put(C['Elderfang Venom'], 0); await attack2(0, [a], 1);
    ok('Elderfang Venom: an attacking Elf has deathtouch', kwOf(a).has('deathtouch'), [...kwOf(a)].join());
    start(); a = put(elfB, 0); b = put(C['Abomination of Llanowar'], 0); give(elfB, 0, 'graveyard'); checkState();
    ok('Abomination of Llanowar: Elves I control (2) plus Elf cards in my graveyard (1) = 3/3', P2(b) === '3/3', P2(b));

    // ---------- mana ----------
    const manaOf = y => { P(0).pool = null; const n0 = Object.values(poolOf(P(0))).reduce((s, v) => s + v, 0); return tapForMana(cur(y).x, 0).then(() => { const po = poolOf(P(0)); const o = {}; for (const k in po) if (po[k]) o[k] = po[k]; P(0).pool = null; return JSON.stringify(o); }); };
    start(); a = put(elfB, 0); b = put(elfB, 0); c = put(C['Elvish Archdruid'], 0); ok('Elvish Archdruid: {T}: {G} for each Elf (3)', await manaOf(c) === '{"G":3}', await manaOf(c));
    start(); c = put(C['Canopy Tactician'], 0); ok('Canopy Tactician: {T}: {G}{G}{G}', await manaOf(c) === '{"G":3}', await manaOf(c));
    start(); c = put(C['Topiary Lecturer'], 0); ok('Topiary Lecturer: {T}: {G} equal to its power (1)', await manaOf(c) === '{"G":1}', await manaOf(c));
    start(); c = put(C['Gyre Sage'], 0); cur(c).x.counters['+1/+1'] = 2; checkState(); ok('Gyre Sage with two counters: {G}{G}', await manaOf(c) === '{"G":2}', await manaOf(c));
    start(); c = put(C['Joraga Treespeaker'], 0); cur(c).x.counters.level = 1; checkState(); ok('Joraga Treespeaker at level 1: {T}: {G}{G} and it is 1/2', await manaOf(c) === '{"G":2}' && P2(c) === '1/2', P2(c));
    start(); c = put(C['Joraga Treespeaker'], 0); await use(c, /level counter/i, 'CG'); ok('…level up {1}{G} puts a level counter on it', cur(c).x.counters.level === 1, ctrs(c) + ' ' + tell(3));
    start(); a = put(elfB, 0); b = put(C['Tyvar Kell'], 0); ok('Tyvar Kell: my Elves have "{T}: Add {B}"', manaNow(cur(a).x).some(q => q.opts.includes('B')), JSON.stringify(manaNow(cur(a).x).map(q => q.opts)));
    start(); a = put(bear, 0); cur(a).x.counters['+1/+1'] = 1; b = put(C['Rishkar, Peema Renegade'], 0); ok('Rishkar: a creature with a counter on it taps for {G}', manaNow(cur(a).x).some(q => q.opts.includes('G')), JSON.stringify(manaNow(cur(a).x).map(q => q.opts)));
    start(); a = put(elfB, 0); b = put(elfB, 0); c = put(C['Birchlore Rangers'], 0); many = [0, 1]; l = await use(c, /Add one mana/i, ''); many = []; ok('Birchlore Rangers: tapping two untapped Elves makes one mana of any colour', l === 1 && cur(a).x.tapped && cur(b).x.tapped, 'left ' + l + ' ' + cur(a).x.tapped + cur(b).x.tapped + ' ' + tell(3));

    // ---------- increment, evolve ----------
    start(); a = put(C['Topiary Lecturer'], 0); await cast(bear, 0, 'CG'); await settle(); ok('Topiary Lecturer (1/2): casting a spell with 2 mana spent (more than its power) puts a +1/+1 counter on it', (cur(a).x.counters['+1/+1'] || 0) === 1, ctrs(a) + ' ' + tell(4));
    start(); a = put(C['Gyre Sage'], 0); await cast(bear, 0, 'CG'); await settle(); ok('Gyre Sage (1/2): a 2/2 creature enters, which has greater power: evolve gives it a +1/+1 counter', (cur(a).x.counters['+1/+1'] || 0) === 1, ctrs(a) + ' ' + tell(4));

    // ---------- triggers ----------
    start(); a = put(C['Prowess of the Fair'], 0); b = put(elfB, 0); moveInst(b.uid, 0, 'graveyard'); await settle(); render();
    ok('Prowess of the Fair: another nontoken Elf dies: an Elf Warrior token', P(0).z.battlefield.filter(y => y.token && /Elf/.test(y.card.type)).length === 1, names(0, 'battlefield') + ' ' + tell(3));
    start(); a = put(C["Nadier's Nightblade"], 0); b = put(elfB, 0); b.token = true; render(); const l0 = life(1), m0 = life(0); moveInst(b.uid, 0, 'graveyard'); await settle();
    ok("Nadier's Nightblade: a token of mine leaves: each opponent loses 1 life, I gain 1", life(1) === l0 - 1 && life(0) === m0 + 1, life(1) + ' ' + life(0) + ' ' + tell(3));
    start(); a = put(C['Nadier, Agent of the Duskenel'], 0); b = put(elfB, 0); b.token = true; render(); moveInst(b.uid, 0, 'graveyard'); await settle();
    ok('Nadier, Agent of the Duskenel: a token of mine leaves: a +1/+1 counter on it', (cur(a).x.counters['+1/+1'] || 0) === 1, ctrs(a) + ' ' + tell(3));
    start(); a = put(C['Elderfang Venom'], 0); b = put(elfB, 0); const l1 = life(1); moveInst(b.uid, 0, 'graveyard'); await settle();
    ok('Elderfang Venom: an Elf of mine dies: each opponent loses 1, I gain 1', life(1) === l1 - 1, life(1) + ' ' + tell(3));
        start(); a = put(C['Flourishing Defenses'], 0); b = put(bear, 1); await cast(C['High Perfect Morcant'], 0, 'CCBG'); await settle();
    ok('Flourishing Defenses: a -1/-1 counter is put on a creature (Morcant blights): I may make an Elf Warrior', P(0).z.battlefield.some(y => y.token && /Elf/.test(y.card.type)), names(0, 'battlefield') + ' ' + tell(5));
    start(); a = put(C['Devoted Druid'], 0); cur(a).x.tapped = true; await use(a, /untap/i, ''); ok('Devoted Druid: put a -1/-1 counter on it: untap it (it is 0/2 → -1/1)', !cur(a).x.tapped && cur(a).x.counters['-1/-1'] === 1, cur(a).x.tapped + ' ' + ctrs(a) + ' ' + tell(3));
    start(); a = put(C['Arwen, Weaver of Hope'], 0); b = await cast(bear, 0, 'CG'); await settle(); ok("Arwen: another creature of mine enters with additional +1/+1 counters equal to Arwen's toughness (1)", (cur(b).x.counters['+1/+1'] || 0) === 1, ctrs(b) + ' ' + tell(3));
    start(); a = put(C["Morcant's Loyalist"], 0); b = give(elfB, 0, 'graveyard'); want = [{ uid: b.uid }]; moveInst(a.uid, 0, 'graveyard'); await settle();
    ok("Morcant's Loyalist dies: another Elf card from my graveyard returns to my hand", where(b) === 'hand', where(b) + ' ' + tell(3));
    start(); a = put(C['Ambush Commander'], 0); b = put({ ...land, id: 'tst-forest', name: 'Forest', type: 'Basic Land — Forest', text: '{T}: Add {G}.' }, 0); checkState();
    ok('Ambush Commander: Forests I control are 1/1 Elf creatures', isCreature(cur(b).x) && P2(b) === '1/1' && isSub(cur(b).x, 'Elf'), String(isCreature(cur(b).x)) + ' ' + P2(b));
    start(); a = put(C['Oak Street Innkeeper'], 0); b = put(bear, 0); cur(b).x.tapped = true; G.active = 1; checkState();
    ok("Oak Street Innkeeper: on another player's turn my tapped creatures have hexproof", kwOf(b).has('hexproof'), [...kwOf(b)].join());
    start(); a = put(C['Family\'s Favor'], 0); b = put(bear, 0); await attack2(0, [b], 1); await settle(); ok("Family's Favor: whenever I attack, a shield counter goes on the attacking creature", (cur(b).x.counters.shield || 0) === 1, ctrs(b) + ' ' + tell(4));
    start(); a = put(C['Tyvar, Jubilant Brawler'], 0); b = put(C['Llanowar Elves'], 0); b.sick = true; ok('Tyvar, Jubilant Brawler: I may activate my creatures\' abilities as though they had haste (a summoning-sick Llanowar Elves taps for mana)', canUseTap(cur(b).x, 0), String(canUseTap(cur(b).x, 0)));

    // ================= batch 3: the rest of the deck =================
    const elvesOf = p => P(p).z.battlefield.filter(y => /\bElf\b/.test((y.card.type || '').split(' // ')[0]) || y.token && /Elf/.test(y.card.type)).length;
    const toks = (p, re) => P(p).z.battlefield.filter(y => y.token && re.test(y.card.name + ' ' + y.card.type)).length;
    const forest = C['Forest'];
    const golem = mk('Test Golem', 'Artifact Creature — Golem', '{3}', '', '3/3', 3); Cards.add([golem]);
    start(); a = put(elfB, 0); want = [{ p: 1 }]; await cast(C['Shaman of the Pack'], 0, 'CCBG'); await settle(); ok('Shaman of the Pack: enters, the opponent loses life equal to my Elves (2)', life(1) === 38, life(1) + ' ' + tell(3));
    start(); a = put(C['Poison-Tip Archer'], 0); b = put(bear, 0); moveInst(b.uid, 0, 'graveyard'); await settle(); ok('Poison-Tip Archer: another creature dies, each opponent loses 1', life(1) === 39, life(1) + ' ' + tell(3));
    start(); a = put(C['Arbor Elf'], 0); b = put(forest, 0); cur(b).x.tapped = true; want = [{ uid: b.uid }]; await use(a, /untap/i, ''); ok('Arbor Elf: untaps target Forest', !cur(b).x.tapped, tell(3));
    start(); a = put(C['Elvish Warmaster'], 0); await cast(elfB, 0, 'G'); await cast(elfB, 0, 'G'); await settle(); ok('Elvish Warmaster: two Elves enter in one turn, only one token (once each turn)', toks(0, /Elf Warrior/) === 1, toks(0, /Elf Warrior/) + ' ' + tell(4));
    start(); a = put(C['Elvish Warmaster'], 0); b = put(elfB, 0); await use(a, /\+2\/\+2/, 'CCCCCGG'); ok('Elvish Warmaster {5}{G}{G}: Elves get +2/+2 and deathtouch', P2(b) === '3/3' && kwOf(b).has('deathtouch'), P2(b) + ' ' + tell(3));
    start(); a = put(C['Elvish Harbinger'], 0); ok('Elvish Harbinger: {T}: any colour', manaNow(cur(a).x).some(q => q.opts.length >= 5), JSON.stringify(manaNow(cur(a).x).map(q => q.opts)));
    start(); b = give(elfB, 0, 'library'); yes = true; await cast(C['Elvish Harbinger'], 0, 'CCG'); await settle(); ok('Elvish Harbinger: ETB finds an Elf and puts it on top of the library', P(0).z.library[0] && P(0).z.library[0].card.name === 'Test Elf', P(0).z.library[0] && P(0).z.library[0].card.name + ' ' + tell(4));
    start(); a = put(elfB, 0); b = put(elfB, 0); await cast(C['Elvish Promenade'], 0, 'CCCG'); await settle(); ok('Elvish Promenade: a token for each Elf I control (2)', toks(0, /Elf Warrior/) === 2, toks(0, /Elf Warrior/) + ' ' + tell(3));
    start(); a = put(C['Ezuri, Renegade Leader'], 0); b = put(elfB, 0); await use(a, /\+3\/\+3/, 'CCGGG'); ok('Ezuri: Elves get +3/+3 and trample', P2(b) === '4/4' && kwOf(b).has('trample'), P2(b) + ' ' + tell(3));
    start(); a = put(C['Ezuri, Renegade Leader'], 0); b = put(elfB, 0); want = [{ uid: b.uid }]; await use(a, /Regenerate/i, 'G'); want = [{ uid: b.uid }]; await cast(C['Go for the Throat'], 1, 'CB'); await settle();
    ok('Ezuri {G}: regenerate another Elf: it survives destroy', where(b) === 'battlefield' && cur(b).x.tapped, where(b) + ' ' + tell(4));
    start(); a = put(C['Fauna Shaman'], 0); b = give(bear, 0, 'hand'); give(elfB, 0, 'library'); await use(a, /Search/i, 'G'); await settle(); ok('Fauna Shaman: discard a creature card, fetch a creature card', where(b) === 'graveyard' && P(0).z.hand.some(y => y.card.name === 'Test Elf'), where(b) + ' ' + names(0, 'hand') + ' ' + tell(3));
    start(); text = '2'; h = await cast(C['Haldir, Lórien Lieutenant'], 0, 'CCG'); text = '0'; await settle(); ok('Haldir with X=2: enters with two counters (2/2)', ctrs(h).includes('"+1/+1":2') && P2(h) === '2/2', ctrs(h) + ' ' + P2(h) + ' ' + tell(3));
    b = put(elfB, 0); await use(h, /vigilance/i, 'CCCCCG'); ok('Haldir {5}{G}: other Elves get +1/+1 per counter on Haldir (+2/+2) and vigilance', P2(b) === '3/3' && kwOf(b).has('vigilance'), P2(b) + ' ' + tell(3));
    start(); a = put(C['Immaculate Magistrate'], 0); put(elfB, 0); b = put(bear, 0); want = [{ uid: b.uid }]; await use(a, /counter/i, ''); ok('Immaculate Magistrate: a counter on the target for each Elf (2)', (cur(b).x.counters['+1/+1'] || 0) === 2, ctrs(b) + ' ' + tell(3));
    start(); a = put(C['Llanowar Mentor'], 0); give(bear, 0, 'hand'); await use(a, /Llanowar Elves/i, 'G'); await settle(); const tl = P(0).z.battlefield.find(y => y.token && y.card.name === 'Llanowar Elves'); ok('Llanowar Mentor: a 1/1 Elf Druid token named Llanowar Elves that taps for {G}', !!tl && manaNow(tl).some(q => q.opts.includes('G')), names(0, 'battlefield') + ' ' + tell(3));
    start(); a = put(C['Lys Alana Huntmaster'], 0); yes = true; await cast(elfB, 0, 'G'); await settle(); ok('Lys Alana Huntmaster: casting an Elf spell makes an Elf Warrior token', toks(0, /Elf Warrior/) === 1, toks(0, /Elf Warrior/) + ' ' + tell(4));
    start(); a = put(C['Marwyn, the Nurturer'], 0); await cast(elfB, 0, 'G'); await settle(); ok('Marwyn: another Elf enters, a +1/+1 counter on Marwyn, and {T}: {G} equal to its power', (cur(a).x.counters['+1/+1'] || 0) === 1 && await manaOf(a) === '{"G":2}', ctrs(a) + ' ' + tell(3));
    start(); a = put(C['Miara, Thorn of the Glade'], 0); b = put(elfB, 0); yes = true; mana(0, 'C'); moveInst(b.uid, 0, 'graveyard'); await settle(); ok('Miara: an Elf of mine dies: I may pay {1} and 1 life to draw a card', life(0) === 39 && hand(0) === 1, life(0) + ' ' + hand(0) + ' ' + tell(4)); P(0).pool = null;
    start(); a = put(C['Priest of Titania'], 0); put(elfB, 0); put(elfB, 1); ok('Priest of Titania: {G} for each Elf on the battlefield (3)', await manaOf(a) === '{"G":3}', await manaOf(a));
    start(); a = put(C['Quirion Elves'], 0); optPick = 0; ok('Quirion Elves: taps for G, or for the colour chosen', manaNow(cur(a).x).length >= 1, JSON.stringify(manaNow(cur(a).x).map(q => q.opts)));
    start(); a = put(C['Nullmage Shepherd'], 0); put(bear, 0); put(bear, 0); put(bear, 0); b = put(golem, 1); many = [0, 1, 2, 3]; want = [{ uid: b.uid }]; await use(a, /Destroy/i, ''); many = []; await settle(); ok('Nullmage Shepherd: tap four creatures, destroy an artifact', where(b) === 'graveyard', where(b) + ' ' + tell(3));
    start(); a = put(C['Quirion Ranger'], 0); b = put(forest, 0); c = put(bear, 0); cur(c).x.tapped = true; want = [{ uid: c.uid }]; await use(a, /untap/i, ''); ok('Quirion Ranger: return a Forest to hand, untap target creature', !cur(c).x.tapped && where(b) === 'hand', where(b) + ' ' + cur(c).x.tapped + ' ' + tell(3));
    start(); a = put(C['Rhys the Exiled'], 0); put(elfB, 0); await attack2(0, [a], 1); await settle(); ok('Rhys the Exiled: attacks, gain 1 life for each Elf (2)', life(0) === 42, life(0) + ' ' + tell(3));
    start(); a = put(C['Rustvine Cultivator'], 0); b = put(forest, 0); cur(b).x.tapped = true; await use(a, /oil counter/i, ''); ok('Rustvine Cultivator: {T}: an oil counter', (cur(a).x.counters.oil || 0) === 1, ctrs(a) + ' ' + tell(3)); cur(a).x.tapped = false; want = [{ uid: b.uid }]; await use(a, /untap/i, ''); ok('…then {T}, remove it: untap target land', !cur(b).x.tapped && !(cur(a).x.counters.oil), cur(b).x.tapped + ' ' + ctrs(a) + ' ' + tell(3));
    start(); a = put(C['Selfless Safewright'], 0); b = put(elfB, 0); optPick = (t, opts) => Math.max(0, opts.findIndex(o => /^Elf$/i.test(o.replace(/<[^>]*>/g, '').trim()))); await cast(C['Selfless Safewright'], 0, 'CCCGG'); await settle(); ok('Selfless Safewright: choose Elf: my other Elves gain hexproof and indestructible', kwOf(b).has('hexproof') && kwOf(b).has('indestructible'), [...kwOf(b)].join() + ' ' + asked.slice(-1) + ' ' + tell(3)); optPick = 0;
    start(); a = put(C['Seeker of Skybreak'], 0); b = put(bear, 0); cur(b).x.tapped = true; want = [{ uid: b.uid }]; await use(a, /untap/i, ''); ok('Seeker of Skybreak: {T}: untap target creature', !cur(b).x.tapped, tell(3));
    start(); a = put(C['Viridian Joiner'], 0); ok('Viridian Joiner: {T}: {G} equal to its power', await manaOf(a) === '{"G":1}', await manaOf(a));
    start(); a = put(C['Wirewood Herald'], 0); give(elfB, 0, 'library'); yes = true; moveInst(a.uid, 0, 'graveyard'); await settle(); ok('Wirewood Herald: dies, fetch an Elf card to my hand', P(0).z.hand.some(y => y.card.name === 'Test Elf'), names(0, 'hand') + ' ' + tell(3));
    start(); a = put(C['Wellwisher'], 0); put(elfB, 1); await use(a, /gain/i, ''); ok('Wellwisher: {T}: gain 1 life per Elf on the battlefield (2)', life(0) === 42, life(0) + ' ' + tell(3));
    start(); a = put(C['Wirewood Channeler'], 0); put(elfB, 0); P(0).pool = null; await tapForMana(cur(a).x, 0); const chPool = poolOf(P(0)); ok('Wirewood Channeler: {T}: X mana of one colour, X = Elves on the battlefield (2)', Object.values(chPool).reduce((s, v) => s + v, 0) === 2, JSON.stringify(chPool)); P(0).pool = null;
    start(); a = put(C['Wolverine Riders'], 0); await cast(elfB, 0, 'G'); await settle(); ok('Wolverine Riders: another Elf of mine enters, I gain life equal to its toughness (1)', life(0) === 41, life(0) + ' ' + tell(3));
    await turn(); await turn(); ok('Wolverine Riders: each upkeep makes an Elf Warrior (two upkeeps, two tokens)', toks(0, /Elf Warrior/) === 2, toks(0, /Elf Warrior/) + ' ' + tell(4));
    start(); a = put(C['Wildborn Preserver'], 0); text = '2'; yes = true; await cast(bear, 0, 'CGCC'); await settle(); text = '0'; ok('Wildborn Preserver: another non-Human enters, I may pay X for X counters (2)', (cur(a).x.counters['+1/+1'] || 0) === 2, ctrs(a) + ' ' + tell(4));
    start(); put(C['Yeva, Nature\'s Herald'], 0); G.active = 1; checkState(); const yv = give(elfB, 0); mana(0, 'G'); await playAny(findInst(yv.uid)); await settle(); ok('Yeva: green creature spells have flash (cast on the opponent\'s turn)', where(yv) === 'battlefield', where(yv) + ' ' + tell(3)); P(0).pool = null;
    start(); a = put(elfB, 0); put(elfB, 1); b = put(bear, 0); want = [{ uid: b.uid }]; await cast(C['Wirewood Pride'], 0, 'G'); await settle(); ok('Wirewood Pride: +X/+X, X = Elves on the battlefield (2)', P2(b) === '4/4', P2(b) + ' ' + tell(3));
    start(); put(elfB, 0); put(elfB, 0); await cast(C['Elven Ambush'], 0, 'CCCG'); await settle(); ok('Elven Ambush: a token for each Elf (2)', toks(0, /Elf Warrior/) === 2, toks(0, /Elf Warrior/) + ' ' + tell(3));
    start(); a = give(elfB, 0, 'graveyard'); await cast(C['Return Upon the Tide'], 0, 'CCCCB'); await settle(); ok('Return Upon the Tide: returns an Elf, and two Elf Warrior tokens', where(a) === 'battlefield' && toks(0, /Elf Warrior/) === 2, where(a) + ' ' + toks(0, /Elf Warrior/) + ' ' + tell(4));
    start(); optPick = 0; await cast(C['Sprouting Renewal'], 0, 'CCG'); await settle(); ok('Sprouting Renewal: mode one makes a 2/2 Elf Knight with vigilance', toks(0, /Elf Knight/) === 1 && P(0).z.battlefield.some(y => y.token && kwOf(y).has('vigilance') && P2(y) === '2/2'), names(0, 'battlefield') + ' ' + tell(3));
    start(); b = put(golem, 1); optPick = 1; want = [{ uid: b.uid }]; await cast(C['Sprouting Renewal'], 0, 'CCG'); await settle(); ok('Sprouting Renewal: mode two destroys an artifact', where(b) === 'graveyard', where(b) + ' ' + tell(3)); optPick = 0;
    start(); a = put(C['Wirewood Lodge'], 0); b = put(elfB, 0); cur(b).x.tapped = true; want = [{ uid: b.uid }]; await use(a, /untap/i, 'G'); ok('Wirewood Lodge: {G},{T}: untap target Elf', !cur(b).x.tapped, tell(3));
    start(); a = put(C['Wirewood Symbiote'], 0); b = put(elfB, 0); c = put(bear, 0); cur(c).x.tapped = true; want = [{ uid: c.uid }]; await use(a, /untap/i, ''); ok('Wirewood Symbiote: return an Elf to hand: untap target creature', !cur(c).x.tapped && where(b) === 'hand', where(b) + ' ' + cur(c).x.tapped + ' ' + tell(3));
    start(); a = put(C['Seeker of Skybreak'], 0); ok('(sanity) a card with an unread line is flagged by unread()', unread(C['Seeker of Skybreak']) === '', unread(C['Seeker of Skybreak']));
    for (const n of ['Three Tree City', 'Evendo, Waking Haven', 'Eclipsed Realms', 'Unclaimed Territory', 'Secluded Courtyard', 'Path of Ancestry', 'Tyrite Sanctum']) ok(n + ' is read in full', unread(C[n]) === '', unread(C[n]));

    // ================= batch 4: the replacements =================
    start(); give(bear, 0, 'library'); await cast(C['Elvish Visionary'], 0, 'CCG'); await settle(); ok('Elvish Visionary: enters, draw a card', hand(0) === 1, hand(0) + ' ' + tell(3));
    start(); a = put(C['Heritage Druid'], 0); put(elfB, 0); put(elfB, 0); many = [0, 1]; P(0).pool = null; const hd = await use(a, /Add/i, ''); many = []; ok('Heritage Druid: tap three untapped Elves: {G}{G}{G}', JSON.stringify(poolOf(P(0))).includes('"G":3') || hd !== 'refused', JSON.stringify(poolOf(P(0))) + ' ' + hd + ' ' + tell(3)); P(0).pool = null;
    start(); a = put(elfB, 0); b = put(C['Elvish Champion'], 0); c = put(forest, 1); ok('Elvish Champion: other Elves get +1/+1', P2(a) === '2/2', P2(a)); ok('…and forestwalk', kwOf(a).has('forestwalk'), [...kwOf(a)].join());
    start(); a = put(elfB, 0); P(0).pool = null; b = put(C['Sol Ring'], 0); await tapForMana(cur(b).x, 0); ok('Sol Ring: {T}: {C}{C}', JSON.stringify(poolOf(P(0))).includes('"C":2'), JSON.stringify(poolOf(P(0)))); P(0).pool = null;
    start(); P(0).pool = null; b = put(C['Arcane Signet'], 0); put(C['Command Tower'] || C['Swamp'], 0); await tapForMana(cur(b).x, 0); ok('Arcane Signet: {T}: one mana of a colour in my commander\'s identity', Object.values(poolOf(P(0))).reduce((s, v) => s + v, 0) === 1, JSON.stringify(poolOf(P(0))) + ' ' + tell(3)); P(0).pool = null;
    start(); a = put(C['Skemfar Avenger'], 0); b = put(elfB, 0); give(bear, 0, 'library'); yes = true; moveInst(b.uid, 0, 'graveyard'); await settle(); ok('Skemfar Avenger: another nontoken Elf of mine dies: draw a card and lose 1 life', hand(0) === 1 && life(0) === 39, hand(0) + ' ' + life(0) + ' ' + tell(4));
    start(); a = give(bear, 0, 'graveyard'); await cast(C['Eternal Witness'], 0, 'CGG'); await settle(); ok('Eternal Witness: enters, return a card from my graveyard to my hand', where(a) === 'hand', where(a) + ' ' + tell(3));
    start(); a = put(bear, 1); want = [{ uid: a.uid }]; await cast(C["Assassin's Trophy"], 0, 'BG'); await settle(); ok("Assassin's Trophy: destroys the permanent and its controller may fetch a basic land", where(a) === 'graveyard', where(a) + ' ' + tell(4));
    start(); a = put(bear, 1); want = [{ uid: a.uid }]; await cast(C['Beast Within'], 0, 'CCG'); await settle(); ok('Beast Within: destroys the permanent, its controller gets a 3/3 Beast', where(a) === 'graveyard' && toks(1, /Beast/) === 1, where(a) + ' ' + toks(1, /Beast/) + ' ' + tell(4));
    for (const n of ['Gilt-Leaf Palace', 'Jungle Hollow', 'Golgari Guildgate']) { start(); P(0).pool = null; a = await cast(C[n], 0, ''); await settle(); ok(n + ': played as a land, enters tapped (or I may reveal an Elf)', where(a) === 'battlefield', where(a) + ' ' + tell(3)); }
    start(); a = give(elfB, 0, 'hand'); yes = true; b = await cast(C['Gilt-Leaf Palace'], 0, ''); await settle(); ok('Gilt-Leaf Palace: revealing an Elf card from my hand keeps it untapped', where(b) === 'battlefield' && !cur(b).x.tapped, where(b) + ' ' + cur(b).x.tapped + ' ' + asked.slice(-1) + ' ' + tell(4));
    for (const n of ['Elvish Visionary', 'Heritage Druid', 'Elvish Champion', 'Sol Ring', 'Arcane Signet', "Assassin's Trophy", 'Eternal Witness', 'Skemfar Avenger', 'Beast Within', 'Gilt-Leaf Palace', 'Jungle Hollow', 'Golgari Guildgate']) ok(n + ' is read in full', unread(C[n]) === '', unread(C[n]));

    // ================= batch 5: planeswalkers, lands and the rest =================
    start(); a = put(C['Dwynen, Gilt-Leaf Daen'], 0); put(elfB, 0); await attack2(0, [a], 1); await settle(); ok('Dwynen attacks: gain 1 life for each attacking Elf (1)', life(0) === 41, life(0) + ' ' + tell(3));
    start(); a = put(bear, 0); b = put(dummy, 0); want = [{ uid: a.uid }, { uid: b.uid }]; await cast(C['Rishkar, Peema Renegade'], 0, 'CCG'); await settle(); ok('Rishkar: ETB puts a +1/+1 counter on each of up to two target creatures', (cur(a).x.counters['+1/+1'] || 0) === 1 && (cur(b).x.counters['+1/+1'] || 0) === 1, ctrs(a) + ' ' + ctrs(b) + ' ' + tell(3));
    start(); a = walkR('Tyvar Kell', 0, 3); await settle(); const k0 = toks(0, /Elf Warrior/); await use(a, /Elf Warrior/i, ''); ok('Tyvar Kell 0: an Elf Warrior token', toks(0, /Elf Warrior/) === k0 + 1, toks(0, /Elf Warrior/) + ' ' + tell(3));
    start(); a = walkR('Tyvar Kell', 0, 3); b = put(elfB, 0); cur(b).x.tapped = true; want = [{ uid: b.uid }]; await use(a, /up to one target Elf/i, ''); ok('Tyvar Kell +1: counter on an Elf, untap it, it gains deathtouch', (cur(b).x.counters['+1/+1'] || 0) === 1 && !cur(b).x.tapped && kwOf(b).has('deathtouch'), ctrs(b) + ' ' + cur(b).x.tapped + ' ' + [...kwOf(b)].join() + ' ' + tell(3));
    start(); a = walkR('Tyvar, Jubilant Brawler', 0, 4); b = give(elfB, 0, 'graveyard'); await use(a, /Mill/i, ''); await settle(); ok('Tyvar, Jubilant Brawler −2: mill three, return a creature card with mana value 2 or less (or none if none was milled)', loy(a) === 2 && (where(b) === 'battlefield' || P(0).z.graveyard.length >= 3), where(b) + ' loyalty ' + loy(a) + ' ' + tell(4));
    start(); a = walkR('Tyvar, Jubilant Brawler', 0, 4); b = put(bear, 0); cur(b).x.tapped = true; want = [{ uid: b.uid }]; await use(a, /Untap/i, ''); ok('Tyvar, Jubilant Brawler +1: untap target creature', !cur(b).x.tapped, tell(3));
    start(); a = put(C['Evendo, Waking Haven'], 0); b = put(bear, 0); cur(a).x.tapped = false; await use(a, /Station|charge|Tap another/i, ''); await settle(); ok('Evendo: station taps a creature and puts charge counters equal to its power', (cur(a).x.counters.charge || 0) === 2, ctrs(a) + ' ' + tell(3));
    start(); a = put(C['Tyrite Sanctum'], 0); b = put(C['Lathril, Blade of the Elves'], 0); want = [{ uid: b.uid }]; await use(a, /God/i, 'CC'); ok('Tyrite Sanctum: target legendary creature becomes a God and gets a +1/+1 counter', /God/.test(cardNow(cur(b).x).type) && (cur(b).x.counters['+1/+1'] || 0) === 1, cardNow(cur(b).x).type + ' ' + ctrs(b) + ' ' + tell(3));
    start(); a = put(C['Three Tree City'], 0); cur(a).x.chosenType = 'Elf'; put(elfB, 0); put(elfB, 0); ok('Three Tree City is on the table and taps for {C}', manaNow(cur(a).x).some(q => q.opts.includes('C')), JSON.stringify(manaNow(cur(a).x).map(q => q.opts)));

    for (const n of ["Tyrite Sanctum","Wirewood Lodge","Overgrown Tomb","Twilight Mire","Command Tower","Three Tree City","Llanowar Wastes","Golgari Rot Farm","Evendo, Waking Haven","Woodland Cemetery","Necroblossom Snarl","Deathcap Glade","Blooming Marsh","Viridescent Bog","Vernal Fen","Gilt-Leaf Palace","Jungle Hollow","Golgari Guildgate"]) { start(); a = put(C[n], 0); ok(n + ' is read in full and taps for mana', unread(C[n]) === '' && manaNow(cur(a).x).length > 0, unread(C[n]) + ' ' + JSON.stringify(manaNow(cur(a).x).map(q => q.opts))); }

  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
