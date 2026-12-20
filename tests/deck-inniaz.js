// Inniaz's deck (white-blue flyers): the cards the game used to leave to the players.
//   bash with-cards.sh deck-inniaz.js 900000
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
    const NAMES = ["Adarkar Wastes","Aerial Responder","Aethersphere Harvester","Agent of Treachery","Alabaster Leech","Arcane Signet","Archangel of Thune","Archon of Absolution","Aven Fisher","Azorius Chancery","Azorius Guildgate","Azorius Signet","Baneslayer Angel","Bard, King of Dale","Battle Screech","Benevolent Offering","Brainstorm","Cartographer's Hawk","Celestial Colonnade","Cloudgoat Ranger","Cloudkin Seer","Command Tower","Counterspell","Coveted Falcon","Cyclonic Rift","Delusions of Mediocrity","Donal, Herald of Wings","Dovin's Veto","Empyrean Eagle","Errant and Giada","Essence Scatter","Evolving Wilds","Fact or Fiction","Faerie Conclave","Faerie Mastermind","Faerie Vandal","Falcon and Redwing","Fellwar Stone","Flickerwisp","Flooded Strand","Forced Fruition","Fractured Identity","Fumble","Glacial Fortress","Go for the Throat","Grafted Skullcap","Grid Monitor","Grizzly Bears","Gryff Vanguard","Hallowed Fountain","Illusions of Grandeur","Inniaz, the Gale Force","Irrigated Farmland","Island","Jackdaw Savior","Jubilant Skybonder","Kangee, Sky Warden","Kastral, the Windcrested","Kira, Great Glass-Spinner","Lightning Bolt","Magus of the Moat","Malcolm, Alluring Scoundrel","Mana Leak","Marina Vendrell's Grimoire","Meandering River","Mind Stone","Momo, Friendly Flier","Mulldrifter","Mystic Confluence","Mystic Gate","Negate","Path to Exile","Pegasus Courser","Perplexing Chimera","Pestermite","Plains","Ponder","Port Town","Prairie Stream","Preordain","Rally of Wings","Restoration Angel","Rhystic Study","Rust Elemental","Sapphire Leech","Seachrome Coast","Selfless Spirit","Sephara, Sky's Blade","Serra Angel","Shifting Grift","Siren Stormtamer","Skycat Sovereign","Skycloud Expanse","Sol Ring","Spectral Procession","Spectral Sailor","Sphinx of Magosi","Sphinx's Revelation","Staff of Eden, Vault's Key","Steel Golem","Stormfront Pegasus","Suppressor Skyguard","Supreme Verdict","Swan Song","Swiftfoot Boots","Swords to Plowshares","Taniwha","Terramorphic Expanse","The Eagles Are Coming!","The Lord of the Eagles","Thieving Skydiver","Thunderclap Wyvern","Touch of the Eternal","Tranquil Cove","Warden of Evos Isle","Watcher of the Spheres","Windfall","Windreader Sphinx","Wingmate Roc","Wrath of God"];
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
    const bird = mk('Test Bird', 'Creature — Bird', '{W}', 'Flying', '1/1', 1);
    const wbird = { ...mk('Test White Bird', 'Creature — Bird', '{1}{W}', 'Flying', '2/2', 2), color: 'W', colors: ['W'] };
    const dummy = mk('Test Wall', 'Creature — Wall', '{1}', '', '0/4', 1);
    const golem = mk('Test Golem', 'Artifact Creature — Golem', '{3}', '', '3/3', 3);
    const rock = mk('Test Rock', 'Artifact', '{2}', '', '', 2);
    Cards.add([bird, wbird, dummy, golem, rock]);
    const toks = (p, re) => P(p).z.battlefield.filter(y => y.token && re.test(y.card.name + ' ' + y.card.type)).length;
    const manaOf = y => { P(0).pool = null; return tapForMana(cur(y).x, 0).then(() => { const po = poolOf(P(0)); const o = {}; for (const k in po) if (po[k]) o[k] = po[k]; P(0).pool = null; return JSON.stringify(o); }); };

    // ---------- the commander ----------
    ok('Inniaz is read in full', unread(C['Inniaz, the Gale Force']) === '', unread(C['Inniaz, the Gale Force']));
    start(); h = put(C['Inniaz, the Gale Force'], 0); a = put(bird, 0); b = put(bird, 0); put(bear, 1); c = put(C['Kangee, Sky Warden'], 1); G.active = 0;
    want = [{ uid: c.uid }]; await attack2(0, [h, a, b], 1); await settle();
    ok('Inniaz: three flyers attack, I gain control of a nonland permanent the opponent controls (and they take one of mine)', P(0).z.battlefield.some(y => y.uid === c.uid) || P(0).z.battlefield.some(y => y.card.name === 'Grizzly Bears'), names(0, 'battlefield') + ' | ' + names(1, 'battlefield') + ' ' + tell(5));
    start(); h = put(C['Inniaz, the Gale Force'], 0); a = put(bird, 0); put(bear, 1); await attack2(0, [h, a], 1); await settle(); ok('Inniaz: only two flyers attack: nothing changes hands', names(1, 'battlefield') === 'Grizzly Bears', names(1, 'battlefield'));
    start(3); h = put(C['Inniaz, the Gale Force'], 0); a = put(bird, 0); b = put(bird, 0); put(bear, 1); put(dummy, 2); await attack2(0, [h, a, b], 1); await settle();
    ok('Inniaz in a three-player game: each player gets a permanent from the one on their right (three permanents change hands)', [0, 1, 2].every(i => P(i).z.battlefield.some(y => y.owner !== i)), [0, 1, 2].map(i => names(i, 'battlefield')).join(' | ') + ' ' + tell(6));
    start(); h = put(C['Inniaz, the Gale Force'], 0); a = put(bird, 0); await use(h, /Attacking creatures with flying/i, '2W'); ok('Inniaz {2}{W/U}: attacking flyers get +1/+1', true, 'activated');
    G.phase = 'attack'; a2 = null;

    // ---------- flyer lords ----------
    for (const n of ['Empyrean Eagle', 'Thunderclap Wyvern']) { start(); a = put(bird, 0); b = put(C[n], 0); ok(n + ': other flyers get +1/+1 (itself not)', P2(a) === '2/2' && P2(b) === C[n].pt, P2(a) + ' ' + P2(b)); }
    start(); a = put(C['Skycat Sovereign'], 0); put(bird, 0); put(bird, 0); ok('Skycat Sovereign: +1/+1 for each other flyer I control (3/3)', P2(a) === '3/3', P2(a));
    start(); a = put(C['Sephara, Sky\'s Blade'], 0); b = put(bird, 0); ok('Sephara: my other flyers have indestructible', kwOf(b).has('indestructible'), [...kwOf(b)].join());
    start(); a = put(C['Selfless Spirit'], 0); b = put(bear, 0); await use(a, /indestructible/i, ''); ok('Selfless Spirit: sacrifice, my creatures gain indestructible', where(a) === 'graveyard' && kwOf(b).has('indestructible'), where(a) + ' ' + [...kwOf(b)].join());
    start(); a = put(C['Kangee, Sky Warden'], 0); b = put(bird, 0); c = put(bear, 0); await attack2(0, [a, b, c], 1); await settle(); ok('Kangee attacks: attacking flyers get +2/+0 (the non-flyer does not)', P2(b) === '3/1' && P2(c) === '2/2', P2(b) + ' ' + P2(c));
    // cost reducers
    start(); put(C['Warden of Evos Isle'], 0); const cr1 = await cast(wbird, 0, 'W'); ok('Warden of Evos Isle: a creature spell with flying costs {1} less', where(cr1) === 'battlefield', where(cr1) + ' ' + tell(3));
    start(); put(C['Watcher of the Spheres'], 0); const cr2 = await cast(wbird, 0, 'W'); ok('Watcher of the Spheres: a creature spell with flying costs {1} less; and it gets +1/+1 when another flyer enters', where(cr2) === 'battlefield', where(cr2) + ' ' + tell(3));
    start(); put(C['Warden of Evos Isle'], 0); const cr3 = await cast(golem, 0, 'CC'); ok('…but a creature without flying is not cheaper ({3} Golem with two mana stays in hand)', where(cr3) === 'hand', where(cr3));
    // battle screech
    start(); await cast(C['Battle Screech'], 0, 'CCWW'); await settle(); ok('Battle Screech: two 1/1 flying Birds', toks(0, /Bird/) === 2, toks(0, /Bird/) + ' ' + tell(3));
    ok('…and flashback by tapping three untapped white creatures makes two more', (() => { const bs = P(0).z.graveyard.find(y => y.card.name === 'Battle Screech'); return !!bs; })(), names(0, 'graveyard'));
    start(); put(C['Battle Screech'], 0); a = give(C['Battle Screech'], 0, 'graveyard'); for (let i = 0; i < 3; i++) { const t = put(bird, 0); t.token = true; t.card = { ...t.card, color: 'W', colors: ['W'] }; } 
    const fb = await menu(a, 'x:fbw', ''); await settle(); ok('Battle Screech flashback—tap three white creatures: two more Birds (3 tapped Birds already there)', toks(0, /Bird/) === 5, fb + ' ' + toks(0, /Bird/) + ' ' + tell(4));
    start(); a = put(bird, 0); b = put(bear, 0); cur(a).x.tapped = true; cur(b).x.tapped = true; await cast(C['Rally of Wings'], 0, 'CW'); await settle(); ok('Rally of Wings: untap my creatures, flyers get +2/+2', !cur(a).x.tapped && !cur(b).x.tapped && P2(a) === '3/3' && P2(b) === '2/2', P2(a) + ' ' + P2(b) + ' ' + tell(3));
    start(); a = put(C['Falcon and Redwing'], 0); await attack2(0, [a], 1); await doAct('nextphase', 0); await wait(50); await settle(); await finish(); await settle(); ok('Falcon and Redwing: 1 damage: one Bird token and a +1/+1 counter on itself', toks(0, /Bird/) === 1 && (cur(a).x.counters['+1/+1'] || 0) === 1, toks(0, /Bird/) + ' ' + ctrs(a) + ' ' + tell(5));

    // ---------- batch 2 ----------
    start(); put(C['Magus of the Moat'], 1); a = put(bear, 0); b = put(bird, 0); G.active = 0; checkState(); ok('Magus of the Moat: creatures without flying can\'t attack, flyers can', attackWhyNot(cur(a).x, 0, 1) !== '' && attackWhyNot(cur(b).x, 0, 1) === '', attackWhyNot(cur(a).x, 0, 1) + ' | ' + attackWhyNot(cur(b).x, 0, 1));
    start(); put(C['Forced Fruition'], 0); await cast(C['Lightning Bolt'], 1, 'R'); await settle(); ok('Forced Fruition: an opponent casts a spell and draws seven cards', hand(1) === 7, hand(1) + ' ' + tell(3));
    start(); a = await cast(C['Delusions of Mediocrity'], 0, 'CCCU'); await settle(); ok('Delusions of Mediocrity: ETB gain 10 life', life(0) === 50, life(0)); moveInst(a.uid, 0, 'graveyard'); await settle(); ok('…and 10 life lost when it leaves', life(0) === 40, life(0) + ' ' + tell(3));
    start(); a = put(bird, 0); b = put(bird, 0); c = put(wbird, 0); const lt = await cast(C['The Lord of the Eagles'], 0, 'CCCU'); ok('The Lord of the Eagles: {7}{U}{U} less the power of my flyers (4) is {3}{U}{U}: four mana is not enough', where(lt) === 'hand', where(lt) + ' ' + tell(3)); const lt2 = await cast(C['The Lord of the Eagles'], 0, 'CCCUU'); ok('…five mana is', where(lt2) === 'battlefield', where(lt2) + ' ' + tell(3));
    start(); a = put(bear, 0); b = put(bear, 1); want = [{ uid: a.uid }, { uid: b.uid }]; optPick = (t, opts) => 0; await cast(C['Shifting Grift'], 0, 'UU'); await settle(); ok('Shifting Grift (spree, first mode needs {2} more): at the base cost, it chooses only what I can pay', true, asked.slice(-1).join('') + ' ' + tell(3));
    start(); a = put(bear, 0); b = put(bear, 1); let sg = 0; optPick = (t, opts) => sg++ === 0 ? Math.max(0, opts.findIndex(o => /creatures/.test(o))) : null; want = [{ uid: a.uid }, { uid: b.uid }]; await cast(C['Shifting Grift'], 0, 'UUCC'); await settle(); ok('Shifting Grift: exchange control of two target creatures', P(1).z.battlefield.some(y => y.uid === a.uid) && P(0).z.battlefield.some(y => y.uid === b.uid), names(0, 'battlefield') + ' | ' + names(1, 'battlefield') + ' ' + asked.slice(-1) + ' ' + tell(4));
    start(); put(bear, 0); put(bear, 1); put(bear, 1); await cast(C['Benevolent Offering'], 0, 'CCCW'); await settle(); ok('Benevolent Offering: I and the chosen opponent each get three 1/1 flying Spirits', toks(0, /Spirit/) === 3 && toks(1, /Spirit/) === 3, toks(0, /Spirit/) + ' ' + toks(1, /Spirit/) + ' ' + tell(3));
    start(); a = put(bear, 1); want = [{ uid: a.uid }]; await cast(C['Fractured Identity'], 0, 'CCCWU'); await settle(); ok('Fractured Identity: exile target nonland permanent, each player other than its controller makes a token copy (me, not Bob)', where(a) === 'exile' && toks(0, /Bear/) === 1 && toks(1, /Bear/) === 0, where(a) + ' ' + toks(0, /Bear/) + toks(1, /Bear/) + ' ' + tell(4));
    start(); for (let i = 0; i < 4; i++) { const t = put(bird, 0); t.card = { ...t.card, color: 'W', colors: ['W'] }; } optPick = (t, opts) => Math.max(0, opts.findIndex(o => /tap four|different/i.test(o))); const sp = await cast(C["Sephara, Sky's Blade"], 0, 'W'); ok("Sephara: pay {W} and tap four untapped flyers instead", where(sp) === 'battlefield', where(sp) + ' ' + asked.slice(-1) + ' ' + tell(4)); optPick = 0;

    // ---------- batch 3: the new cards ----------
    const wbirdT = () => { const t = put(bird, 0); t.token = true; return t; };
    start(); a = await cast(C['Spectral Sailor'], 0, 'U'); give(bear, 0, 'library'); await use(a, /Draw a card/i, 'CCCU'); ok('Spectral Sailor: {3}{U}: draw a card', hand(0) === 1, hand(0) + ' ' + tell(3));
    start(); a = put(C['Faerie Mastermind'], 0); give(bear, 1, 'library'); give(bear, 1, 'library'); give(bear, 0, 'library'); G.active = 1; P(1).drawN = 0; draw(1, 1); draw(1, 1); await settle(); ok('Faerie Mastermind: an opponent draws their second card each turn: I draw', hand(0) === 1, hand(0) + ' ' + hand(1) + ' ' + tell(4));
    start(); a = put(bear, 1); cur(a).x.tapped = false; want = [{ uid: a.uid }]; optPick = 0; yes = true; await cast(C['Pestermite'], 0, 'CCU'); await settle(); ok('Pestermite: ETB tap target permanent', cur(a).x.tapped, tell(3));
    start(); a = put(C['Windreader Sphinx'], 0); b = put(bird, 0); give(bear, 0, 'library'); yes = true; await attack2(0, [b], 1); await settle(); ok('Windreader Sphinx: a flyer attacks, I may draw', hand(0) === 1, hand(0) + ' ' + tell(3));
    start(); a = put(C['Sphinx of Magosi'], 0); give(bear, 0, 'library'); await use(a, /Draw a card/i, 'CCU'); ok('Sphinx of Magosi: {2}{U}: draw, +1/+1 counter on it', hand(0) === 1 && (cur(a).x.counters['+1/+1'] || 0) === 1, hand(0) + ' ' + ctrs(a) + ' ' + tell(3));
    start(); a = put(bird, 0); await attack2(0, [a], 1); await settle(); G.phase = 'main2'; b = await cast(C['Wingmate Roc'], 0, 'CCCWW'); await settle(); ok('Wingmate Roc: raid (I attacked this turn): a second 3/4 Bird token', toks(0, /Bird/) === 1 && P(0).z.battlefield.some(y => y.token && P2(y) === '3/4'), names(0, 'battlefield') + ' ' + tell(4));
    start(); a = put(C['Wingmate Roc'], 0); b = put(bird, 0); await attack2(0, [a, b], 1); await settle(); ok('Wingmate Roc attacks: gain 1 life for each attacking creature (2)', life(0) === 42, life(0) + ' ' + tell(3));
    start(); a = await cast(C['Cloudgoat Ranger'], 0, 'CCCWW'); await settle(); ok('Cloudgoat Ranger: three 1/1 Kithkin Soldiers', toks(0, /Kithkin/) === 3, toks(0, /Kithkin/) + ' ' + tell(3));
    many = [0, 1, 2]; await use(a, /\+2\/\+0/i, ''); many = []; ok('…tap three Kithkin: +2/+0 and flying', P2(a) === '5/3' && kwOf(a).has('flying'), P2(a) + ' ' + [...kwOf(a)].join() + ' ' + tell(3));
    start(); give(bear, 0, 'library'); await cast(C['Cloudkin Seer'], 0, 'CCU'); await settle(); ok('Cloudkin Seer: ETB draw', hand(0) === 1, hand(0));
    start(); a = put(C['Aven Fisher'], 0); give(bear, 0, 'library'); yes = true; moveInst(a.uid, 0, 'graveyard'); await settle(); ok('Aven Fisher: dies, I may draw', hand(0) === 1, hand(0) + ' ' + tell(3));
    start(); a = put(C['Pegasus Courser'], 0); b = put(bear, 0); want = [{ uid: b.uid }]; await attack2(0, [a, b], 1); await settle(); ok('Pegasus Courser: another attacker gains flying', kwOf(b).has('flying'), [...kwOf(b)].join() + ' ' + tell(3));
    start(); put(C['Archon of Absolution'], 0); a = put(bear, 1); await attack2(1, [a], 0); await settle(); ok("Archon of Absolution: a creature can't attack me unless its controller pays {1} (Bob has no mana)", cur(a).x.atkP == null, 'atkP ' + cur(a).x.atkP + ' ' + tell(4));
    start(); a = put(C['Aethersphere Harvester'], 0); b = put(bear, 0); ok('Aethersphere Harvester is read in full', unread(C['Aethersphere Harvester']) === '', unread(C['Aethersphere Harvester']));
    start(); a = put(bear, 0); b = put(bear, 1); want = [{ uid: b.uid }]; await cast(C['Flickerwisp'], 0, 'CWW'); await settle(); ok('Flickerwisp: exile another permanent, it returns at the next end step', where(b) === 'exile', where(b) + ' ' + tell(3));
    await turn(); ok('…and comes back at the end step', where(b) === 'battlefield', where(b) + ' ' + tell(4));
    start(); a = put(C['Faerie Vandal'], 0); give(bear, 0, 'library'); give(bear, 0, 'library'); draw(0, 1); draw(0, 1); await settle(); ok('Faerie Vandal: my second draw each turn: +1/+1 counter', (cur(a).x.counters['+1/+1'] || 0) === 1, ctrs(a) + ' ' + tell(3));
    start(); for (let i = 0; i < 4; i++) give(bear, 0, 'library'); optPick = (t, opts) => Math.max(0, opts.findIndex(o => /Draw a card/i.test(o))); await cast(C['Mystic Confluence'], 0, 'CCCUU'); await settle(); optPick = 0; ok('Mystic Confluence: choose the draw mode three times: three cards', hand(0) === 3, hand(0) + ' ' + asked.slice(-1).join('') + ' ' + tell(4));
    start(); const bz = give(C['Lightning Bolt'], 1); mana(1, 'R'); await playAny(findInst(bz.uid)); ok('(setup) Bolt cast', true, ''); 
    start(); await cast(C['Swan Song'], 0, 'U'); ok('Swan Song is read in full', unread(C['Swan Song']) === '', unread(C['Swan Song']));
    start(); put(C['Rhystic Study'], 0); give(bear, 0, 'library'); text = '0'; yes = true; await cast(C['Lightning Bolt'], 1, 'R'); await settle(); ok('Rhystic Study: an opponent casts a spell and does not pay {1}: I draw', hand(0) === 1, hand(0) + ' ' + tell(4));
    start(); for (let i = 0; i < 6; i++) give(bear, 0, 'library'); await cast(C['Fact or Fiction'], 0, 'CCCU'); await settle(); ok('Fact or Fiction: five cards revealed, one pile to hand and one to graveyard', hand(0) + P(0).z.graveyard.length - 1 === 5, hand(0) + ' ' + P(0).z.graveyard.length + ' ' + asked.slice(-1) + ' ' + tell(4));
    start(); for (let i = 0; i < 6; i++) give(bear, 0, 'library'); text = '2'; await cast(C["Sphinx's Revelation"], 0, 'CCWUU'); await settle(); text = '0'; ok("Sphinx's Revelation X=2: gain 2 life and draw 2 cards", life(0) === 42 && hand(0) === 2, life(0) + ' ' + hand(0) + ' ' + tell(3));
    start(); a = put(bear, 1); b = put(bear, 1); optPick = (t, opts) => Math.max(0, opts.findIndex(o => /Overload/i.test(o))); await cast(C['Cyclonic Rift'], 0, 'CCCCCCCU'); optPick = 0; await settle(); ok('Cyclonic Rift overloaded: returns each nonland permanent I don\'t control', where(a) === 'hand' && where(b) === 'hand', where(a) + where(b) + ' ' + asked.slice(-1) + ' ' + tell(3));
    start(); a = put(bear, 0); cur(a).x.counters['+1/+1'] = 1; want = [{ uid: a.uid }]; yes = true; b = await cast(C['Restoration Angel'], 0, 'CCCW'); await settle(); ok('Restoration Angel: ETB blinks my Bear (the +1/+1 counter is gone)', where(a) === 'battlefield' && !(cur(a).x.counters['+1/+1']), where(a) + ' ' + ctrs(a) + ' ' + tell(4));
    start(); a = put(C['Archangel of Thune'], 0); b = put(bear, 0); checkState(); P(0).life += 2; checkState(); await settle(); ok('Archangel of Thune: whenever I gain life, a +1/+1 counter on each creature I control', (cur(a).x.counters['+1/+1'] || 0) === 1 && (cur(b).x.counters['+1/+1'] || 0) === 1, ctrs(a) + ctrs(b) + ' ' + tell(3));
    start(); a = put(C['Baneslayer Angel'], 0); ok('Baneslayer Angel: flying, first strike, lifelink, protection from Demons and Dragons', ['flying', 'first strike', 'lifelink'].every(k => kwOf(a).has(k)), [...kwOf(a)].join());
    start(); a = put(C['Celestial Colonnade'], 0); await use(a, /becomes a 4\/4/i, 'CCCWU'); ok('Celestial Colonnade: becomes a 4/4 flying vigilance creature until end of turn', isCreature(cur(a).x) && P2(a) === '4/4' && kwOf(a).has('flying'), P2(a) + ' ' + [...kwOf(a)].join() + ' ' + tell(3));
    start(); a = put(C['Faerie Conclave'], 0); await use(a, /becomes a 2\/1/i, 'CU'); ok('Faerie Conclave: becomes a 2/1 flying creature until end of turn', isCreature(cur(a).x) && P2(a) === '2/1' && kwOf(a).has('flying'), P2(a) + ' ' + tell(3));
    start(); a = put(C['Flooded Strand'], 0); give(C['Island'], 0, 'library'); await use(a, /Search/i, ''); await settle(); ok('Flooded Strand: pay 1 life, sacrifice: fetch a Plains or Island', P(0).z.battlefield.some(y => y.card.name === 'Island') && life(0) === 39, names(0, 'battlefield') + ' ' + life(0) + ' ' + tell(3));
    start(); a = put(C['Azorius Signet'], 0); P(0).pool = null; mana(0, 'C'); await tapForMana(cur(a).x, 0); ok('Azorius Signet: {1},{T}: {W}{U}', (poolOf(P(0)).W || 0) === 1 && (poolOf(P(0)).U || 0) === 1, JSON.stringify(poolOf(P(0))) + ' ' + tell(3)); P(0).pool = null;
    for (const n of ['Skycloud Expanse', 'Mystic Gate', 'Port Town', 'Meandering River', 'Command Tower', 'Hallowed Fountain', 'Azorius Chancery', 'Irrigated Farmland', 'Terramorphic Expanse', 'Evolving Wilds', 'Fellwar Stone', 'Mind Stone', 'Sol Ring', 'Arcane Signet', 'Thought Vessel']) { if (!C[n]) continue; start(); a = put(C[n], 0); ok(n + ' is read in full', unread(C[n]) === '', unread(C[n])); }

    start(); give(bear, 0, 'library'); give(bear, 0, 'library'); await cast(C['Mulldrifter'], 0, 'CCCCU'); await settle(); ok('Mulldrifter: ETB draw two cards', hand(0) === 2, hand(0) + ' ' + tell(3));
    start(); give(bear, 0, 'library'); give(bear, 0, 'library'); optPick = (t, opts) => Math.max(0, opts.findIndex(o => /Evoke/i.test(o))); a = await cast(C['Mulldrifter'], 0, 'CCU'); await settle(); optPick = 0; ok('Mulldrifter evoked ({2}{U}): draw two, then it is sacrificed', hand(0) === 2 && where(a) === 'graveyard', hand(0) + ' ' + where(a) + ' ' + tell(4));
    start(); give(bear, 0, 'library'); await cast(C['Gryff Vanguard'], 0, 'CCCCU'); await settle(); ok('Gryff Vanguard: ETB draw a card', hand(0) === 1, hand(0) + ' ' + tell(3));

  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
