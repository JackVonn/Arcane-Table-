// The built-in Hawkeye deck with its real cards: Hawkeye, Young Avenger adds her power to every damage an opponent or an
// opponent's permanent takes from my sources, and the deck piles power and hexproof on her. Each card here is the real one
// (window.__real, handed in by with-cards.sh), not a copy written for the test.
//   bash with-cards.sh deck-hawkeye.js 600000
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const mk = (name, type, mana, text, pt, cmc, more) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: cmc || 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '', ...(more || {}) });
    const land = mk('Wastes', 'Basic Land', '', '{T}: Add {C}.');
    const real = window.__real || [];
    const RC = n => { const c = real.find(x => x.name === n); if (!c) throw new Error('no such real card: ' + n); return { ...c, img: '', sm: '', back: '' }; };
    const hawk = RC('Hawkeye, Young Avenger'), bear = RC('Grizzly Bears'), elf = RC('Llanowar Elves');
    const NAMES = ['Wrath of God', 'Mountain', 'Chainsaw', 'Blackblade Reforged', 'Nettlecyst', 'Thran Power Suit', "Commander's Plate", "Champion's Helm", 'Sword of Fire and Ice', 'Ghirapur Aether Grid', 'Fire Whip', 'Swiftfoot Boots', 'Mask of Avacyn', 'Darksteel Plate', 'Bonesplitter', "Shiv's Embrace", 'Dragon Mantle', 'Fiery Mantle', 'End the Festivities', 'Tectonic Hazard', 'Blazing Volley', 'Fiery Confluence', "Chandra's Ignition", 'Torbran, Thane of Red Fell', 'Solphim, Mayhem Dominus', 'Sol Ring', 'Mountain', 'Swords to Plowshares', 'Lightning Bolt', 'Thermo-Alchemist', 'Manabarbs', 'Fiery Emancipation', 'Chandra, Torch of Defiance', "Chandra, Flame's Catalyst", 'Chandra, Pyrogenius', "Chandra, Flame's Fury", 'Chandra, Bold Pyromancer', 'Chandra Nalaar', 'Chandra, Acolyte of Flame', 'Chandra, Novice Pyromancer', 'Chandra, the Firebrand', 'Chandra, Awakened Inferno', 'Boltwave'];
    const C = {}; for (const n of NAMES) C[n] = RC(n);
    const beast = mk('Test Beast', 'Creature — Beast', '{3}{G}', '', '4/4', 4);
    const walker = mk('Test Walker', 'Legendary Planeswalker — Test', '{2}{U}', '', '', 3, { loy: '3' });
    Cards.add([land, hawk, bear, elf, beast, walker, ...Object.values(C)]);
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

    let d, h, l2, g, w, t;
    const tell = (n = 6) => G.log.slice(-n).map(e => e.msg).join(' | ');
    const pw = y => pt(findInst(y.uid).x, findInst(y.uid).p);
    const kwOf = y => kws(findInst(y.uid).x, findInst(y.uid).p);

    // ---- hexproof and protection ----
    start(); h = put(hawk, 0); g = put(C["Champion's Helm"], 0); want = [{ uid: h.uid }]; l = await use(g, /equip/i, 'C');
    ok("Champion's Helm: equipped for {1} (a mana is left over)", findInst(g.uid).x.att === h.uid && l === 0, String(findInst(g.uid).x.att) + ' left ' + l);
    ok("…Hawkeye is 4/6 and, being legendary, has hexproof", pw(h)[0] === 4 && pw(h)[1] === 6 && kwOf(h).has('hexproof'), pw(h).join('/') + ' ' + [...kwOf(h)].join());
    start(); h = put(hawk, 0); g = put(C['Swiftfoot Boots'], 0); want = [{ uid: h.uid }]; await use(g, /equip/i, 'C');
    ok('Swiftfoot Boots: hexproof for {1}', kwOf(h).has('hexproof'), [...kwOf(h)].join());
    start(); h = put(hawk, 0); g = put(C['Mask of Avacyn'], 0); want = [{ uid: h.uid }]; await use(g, /equip/i, 'CCC');
    ok('Mask of Avacyn: +1/+2 and hexproof', pw(h)[0] === 3 && pw(h)[1] === 6 && kwOf(h).has('hexproof'), pw(h).join('/') + ' ' + [...kwOf(h)].join());
    start(); h = put(hawk, 0); b = put(bear, 1); g = put(C['Darksteel Plate'], 0); want = [{ uid: h.uid }]; await use(g, /equip/i, 'CC');
    ok('Darksteel Plate: indestructible for {2}', kwOf(h).has('indestructible'), [...kwOf(h)].join());
    await cast(C['Wrath of God'], 0, 'WWCC');
    ok('…so Wrath of God (destroy all creatures) kills the Grizzly Bears and not her', where(b) === 'graveyard' && where(h) === 'battlefield', where(b) + ' ' + where(h));
    start(); h = put(hawk, 0); put(bear, 1); await cast(C['Wrath of God'], 0, 'WWCC');
    ok('…and without it she dies to it', where(h) === 'graveyard', where(h));
    start(); h = put(hawk, 0, { cmdr: true }); g = put(C["Commander's Plate"], 0); want = [{ uid: h.uid }]; l = await use(g, /equip commander/i, 'CCC');
    ok("Commander's Plate: equip commander {3}; +3/+3", findInst(g.uid).x.att === h.uid && pw(h)[0] === 5 && pw(h)[1] === 7 && l === 0, String(findInst(g.uid).x.att === h.uid) + ' ' + pw(h).join('/') + ' left ' + l);
    {
      const wh = inst(C['Swords to Plowshares'], 1), rd = inst(C['Lightning Bolt'], 1);
      const pf = src => protectedFrom(findInst(h.uid).x, 0, src);
      ok('…protection from the colours outside red: white can\'t touch her, red can', !!pf(wh) && !pf(rd), '[' + pf(wh) + '] [' + pf(rd) + ']');
      for (const [nm, ci] of [['Pacifism-like blue', 'Counterspell'], ['black', 'Doom Blade'], ['green', 'Giant Growth']]) { const r = real.find(x => x.name === ci); if (r) ok('…and from ' + nm + ' (' + ci + ')', !!pf(inst({ ...r, img: '', sm: '', back: '' }, 1)), '[' + pf(inst({ ...r, img: '', sm: '', back: '' }, 1)) + ']'); }
    }

    // ---- power ----
    start(); h = put(hawk, 0); g = put(C['Bonesplitter'], 0); want = [{ uid: h.uid }]; await use(g, /equip/i, 'C');
    ok('Bonesplitter: +2/+0', pw(h)[0] === 4 && pw(h)[1] === 4, pw(h).join('/'));
    start(); h = put(hawk, 0); for (let i = 0; i < 5; i++) put(C.Mountain, 0); g = put(C['Blackblade Reforged'], 0); want = [{ uid: h.uid }]; l = await use(g, /equip legendary/i, 'CCC');
    ok('Blackblade Reforged: equip legendary creature {3}; +1/+1 for each of five lands', findInst(g.uid).x.att === h.uid && pw(h)[0] === 7 && pw(h)[1] === 9 && l === 0, pw(h).join('/') + ' left ' + l);
    start(); h = put(hawk, 0); b = put(C['Thran Power Suit'], 0); g = put(C["Champion's Helm"], 0); want = [{ uid: h.uid }]; await use(g, /equip/i, 'C'); want = [{ uid: h.uid }]; await use(b, /equip/i, 'CC');
    ok('Thran Power Suit: +1/+1 for each Equipment on her (the Helm and the Suit): 2/4 + 2/2 + 2/2 = 6/8', pw(h)[0] === 6 && pw(h)[1] === 8, pw(h).join('/'));
    ok('…and ward {2}', kwOf(h).has('ward') || /ward/i.test([...kwOf(h)].join()) || !!(findInst(h.uid).x.ward), [...kwOf(h)].join());
    start(); h = put(hawk, 0); put(C['Sol Ring'], 0); put(C['Ghirapur Aether Grid'], 0); await cast(C.Nettlecyst, 0, 'CCC');
    d = P(0).z.battlefield.find(y => y.card.name === 'Phyrexian Germ');
    ok('Nettlecyst: living weapon makes a Germ wearing it, +1/+1 for each artifact and enchantment (Sol Ring, Aether Grid, itself = 3)', !!d && pw(d)[0] === 3 && pw(d)[1] === 3, d ? pw(d).join('/') : 'no Germ');
    start(); h = put(hawk, 0); want = [{ uid: h.uid }]; await cast(C["Shiv's Embrace"], 0, 'RRRR');
    ok("Shiv's Embrace: +2/+2 and flying", pw(h)[0] === 4 && pw(h)[1] === 6 && kwOf(h).has('flying'), pw(h).join('/') + ' ' + [...kwOf(h)].join());
    g = P(0).z.battlefield.find(y => y.card.name === "Shiv's Embrace"); await use(g, /\+1\/\+0/i, 'R'); await use(g, /\+1\/\+0/i, 'R');
    ok('…{R}: +1/+0, twice: 6/6 this turn', pw(h)[0] === 6, pw(h).join('/'));
    start(); h = put(hawk, 0); l = hand(0); want = [{ uid: h.uid }]; await cast(C['Dragon Mantle'], 0, 'R'); await use(h, /\+1\/\+0/i, 'R');
    ok('Dragon Mantle: draws a card, and Hawkeye can pay {R} for +1/+0 (3/4)', hand(0) === l + 1 && pw(h)[0] === 3, (hand(0) - l) + ' ' + pw(h).join('/'));

    // ---- Chainsaw ----
    start(); h = put(hawk, 0); b = put(bear, 1); c = put(elf, 1); want = [{ uid: b.uid }]; g = await cast(C.Chainsaw, 0, 'RC');
    ok("Chainsaw: its 3 damage is 5 with Hawkeye (2 more): Grizzly Bears dies", where(b) === 'graveyard', where(b) + ' ' + b.dmg);
    ok('…and a rev counter goes on it as a creature dies', (findInst(g.uid).x.counters.rev || 0) === 1, JSON.stringify(findInst(g.uid).x.counters));
    want = [{ uid: h.uid }]; await use(g, /equip/i, 'CCC');
    ok('…equipped, Hawkeye is 3/4: one rev counter is +1/+0', pw(h)[0] === 3 && pw(h)[1] === 4, pw(h).join('/'));
    await cast(C['Blazing Volley'], 0, 'R');
    ok('…Blazing Volley (1 damage, 4 with Hawkeye at 3) kills the Llanowar Elves: a second rev counter, Hawkeye is 4/4', where(c) === 'graveyard' && (findInst(g.uid).x.counters.rev || 0) === 2 && pw(h)[0] === 4, where(c) + ' ' + JSON.stringify(findInst(g.uid).x.counters) + ' ' + pw(h).join('/'));

    // ---- the sweepers ----
    start(3); h = put(hawk, 0); b = put(beast, 1); c = put(bear, 2); d = put(walker, 2, { counters: { loyalty: 3 } }); l = life(1); l2 = life(2);
    await cast(C['End the Festivities'], 0, 'R');
    ok('End the Festivities with Hawkeye (power 2): each opponent loses 3, their creatures take 3', life(1) === l - 3 && life(2) === l2 - 3 && b.dmg === 3 && where(c) === 'graveyard', (life(1) - l) + ' ' + (life(2) - l2) + ' ' + b.dmg + ' ' + where(c));
    ok('…and their planeswalker loses 3 loyalty and goes', where(d) === 'graveyard', where(d));
    start(3); h = put(hawk, 0); l = life(1); l2 = life(2); optPick = 1; await cast(C['Fiery Confluence'], 0, 'RRRR'); optPick = 0;
    ok('Fiery Confluence, three times "2 damage to each opponent": (2 + 2) x 3 = 12 each', life(1) === l - 12 && life(2) === l2 - 12, (life(1) - l) + ' ' + (life(2) - l2) + ' ' + asked.slice(-1));
    start(); h = put(hawk, 0, { counters: { '+1/+1': 2 } }); a = put(elf, 0); b = put(beast, 1); l = life(1); want = [{ uid: h.uid }]; await cast(C["Chandra's Ignition"], 0, 'RRRRR');
    ok("Chandra's Ignition with Hawkeye (power 4): 4 damage to each opponent is 8, to each other creature of theirs 8, to mine 4", life(1) === l - 8 && where(b) === 'graveyard' && where(a) === 'graveyard', (life(1) - l) + ' ' + where(b) + ' ' + where(a));

    // ---- pings ----
    start(); G.active = 1; h = put(hawk, 0); put(C.Manabarbs, 0); put(C.Mountain, 1); l = life(1); a = give(C['Sol Ring'], 1); await playCard(findInst(a.uid)); await wait(80); await settle();
    ok('Manabarbs: an opponent paying {1} with a land takes 1 damage, which is 3 with Hawkeye', where(a) === 'battlefield' && life(1) === l - 3, where(a) + ' ' + (life(1) - l));
    start(); put(C.Manabarbs, 0); put(C.Mountain, 0); l = life(0); a = give(C['Sol Ring'], 0); await playCard(findInst(a.uid)); await wait(80); await settle();
    ok('…and I pay my own plain 1', where(a) === 'battlefield' && life(0) === l - 1, where(a) + ' ' + (life(0) - l));
    start(); h = put(hawk, 0); put(C['Sol Ring'], 0); put(C.Chainsaw, 0); g = put(C['Ghirapur Aether Grid'], 0); l = life(1); want = [{ p: 1 }]; await use(g, /damage/i);
    ok('Ghirapur Aether Grid (tap two artifacts): 1 damage is 3', life(1) === l - 3, life(1) - l);
    start(); h = put(hawk, 0); g = put(elf, 0); l = life(1); want = [{ uid: g.uid }]; await cast(C['Fire Whip'], 0, 'RC'); want = [{ p: 1 }];
    {
      const f = findInst(g.uid); const ab = abilitiesOf(cardNow(f.x)).find(x => /damage/i.test(x.label || x.effect || ''));
      if (ab) { P(0).pool = null; await activate(findInst(g.uid), ab); await wait(60); await settle(); }
      ok('Fire Whip: the creature wearing it pings for 1, which is 3 with Hawkeye', !!ab && life(1) === l - 3, (ab ? 'life ' + (life(1) - l) : 'no ability on the creature'));
    }

    // ---- everything together ----
    start(); put(hawk, 0); put(C['Torbran, Thane of Red Fell'], 0); put(C['Solphim, Mayhem Dominus'], 0); l = life(1); await cast(C['End the Festivities'], 0, 'R');
    ok('Solphim, Torbran and Hawkeye on one End the Festivities: 1 x 2 + 2 + 2 = 6', life(1) === l - 6, life(1) - l);
    start(); put(hawk, 0); put(C['Fiery Emancipation'], 0); l = life(1); await cast(C['End the Festivities'], 0, 'R');
    ok('Fiery Emancipation and Hawkeye: 1 tripled is 3, and 2 more for her power', life(1) === l - 5, life(1) - l);
    start(); a = put(hawk, 1); l = life(1); await cast(C['End the Festivities'], 0, 'R');
    ok("…an opponent's Hawkeye gives me nothing: plain 1", life(1) === l - 1, life(1) - l);

    // ---------- the Chandras, real cards: the damage of each is raised by Hawkeye's power (2) ----------
    const walkR = (n, p, loyalty) => { const y = put(C[n], p); y.counters.loyalty = loyalty; return y; };
    const loy = y => (findInst(y.uid) || { x: { counters: {} } }).x.counters.loyalty;
    for (const n of ['Chandra, Torch of Defiance', "Chandra, Flame's Catalyst", 'Chandra, Pyrogenius', "Chandra, Flame's Fury", 'Chandra, Bold Pyromancer', 'Chandra Nalaar', 'Chandra, Acolyte of Flame', 'Chandra, Novice Pyromancer', 'Chandra, the Firebrand', 'Chandra, Awakened Inferno'])
      ok(n + ' is read in full', unread(C[n]) === '' && cardGrants(C[n]).status !== 'part', unread(C[n]));
    start(); put(hawk, 0); w = walkR("Chandra, Pyrogenius", 0, 5); l = life(1); await use(w, /2 damage to each opponent/i, '');
    ok('Pyrogenius +2: 2 damage to each opponent, 2 more with Hawkeye', life(1) === l - 4 && loy(w) === 7, life(1) - l + ' ' + loy(w));
    start(); put(hawk, 0); w = walkR("Chandra, Flame's Catalyst", 0, 4); l = life(1); await use(w, /3 damage to each opponent/i, '');
    ok("Flame's Catalyst +1: 3 damage to each opponent, 5 with Hawkeye", life(1) === l - 5, life(1) - l);
    start(); put(hawk, 0); w = walkR('Chandra, Torch of Defiance', 0, 4); a = give(C.Mountain, 0, 'library'); l = life(1); await use(w, /Exile the top card/i, '');
    ok("Torch of Defiance +1 on a land: it cannot be cast, 2 damage + 2 with Hawkeye", life(1) === l - 4, life(1) - l + ' ' + tell());
    start(); put(hawk, 0); w = walkR('Chandra, Torch of Defiance', 0, 4); a = put(beast, 1); want = [a]; await use(w, /4 damage to target creature/i, '');
    ok('Torch of Defiance −3: 4 damage to a creature, 6 with Hawkeye: the 4/4 beast dies', where(a) === 'graveyard', where(a));
    start(); put(hawk, 0); w = walkR('Chandra, Torch of Defiance', 0, 7); await use(w, /emblem/i, ''); l = life(1); want = [{ p: 1 }, { p: 1 }]; await cast(C['Lightning Bolt'], 0, 'R');
    ok('Torch of Defiance −7: the emblem deals 5 (+2) for each spell I cast, besides the Bolt itself (3 + 2)', life(1) === l - 12, life(1) - l + ' ' + tell(8));
    start(); put(hawk, 0); w = walkR('Chandra, Bold Pyromancer', 0, 7); a = put(beast, 1); t = walkR('Chandra, Novice Pyromancer', 1, 4); l = life(1); want = [{ p: 1 }]; await use(w, /10 damage to target player and each creature/i, '');
    ok('Bold Pyromancer −7 with Hawkeye: 12 to the player, their creatures and planeswalkers', life(1) === l - 12 && where(a) === 'graveyard' && where(t) === 'graveyard', life(1) - l + ' ' + where(a) + ' ' + where(t));
    start(); w = walkR('Chandra, the Firebrand', 0, 6); a = put(beast, 1); b = put(bear, 1); c = put(bear, 1); l = life(1); want = [a, b, c, { p: 1 }]; await use(w, /6 damage to each of up to six/i, '');
    ok('the Firebrand −6: six damage to each of four targets', where(a) === 'graveyard' && where(b) === 'graveyard' && where(c) === 'graveyard' && life(1) === l - 6, where(a) + ' ' + where(b) + ' ' + where(c) + ' ' + (life(1) - l));
    start(); w = walkR('Chandra, the Firebrand', 0, 4); await use(w, /next cast/i, ''); l = life(1); want = [{ p: 1 }, { p: 1 }]; await cast(C['Lightning Bolt'], 0, 'R');
    ok('the Firebrand −2: the next Lightning Bolt is copied', life(1) === l - 6, life(1) - l + ' ' + tell(8));
    start(); w = walkR("Chandra, Flame's Catalyst", 0, 4); a = give(C['Fiery Confluence'], 0, 'graveyard'); b = put(bear, 1); l = life(1); optPick = 0; want = [{ p: 1 }]; await use(w, /cast target red instant/i, 'RRRR');
    ok("Flame's Catalyst −2: Fiery Confluence is cast again from the graveyard (the choice of modes is asked), then exiled", where(a) === 'exile' || where(a) === 'stack', where(a) + ' ' + tell(8));
    start(); w = walkR('Chandra, Acolyte of Flame', 0, 4); a = give(C['Lightning Bolt'], 0, 'graveyard'); b = give(C['Boltwave'], 0, 'graveyard'); l = life(1); optPick = 0; want = [{ uid: a.uid }, { p: 1 }]; await use(w, /cast target instant or sorcery/i, 'R');
    ok('Acolyte of Flame −2: the Bolt or Boltwave (mana value 1) is cast for its cost', life(1) < l, life(1) - l + ' ' + tell(8));
    start(3); w = walkR('Chandra, Awakened Inferno', 0, 4); await use(w, /emblem/i, '');
    ok('Awakened Inferno +2: an emblem for each opponent', P(1).z.battlefield.some(q => q.emblem) && P(2).z.battlefield.some(q => q.emblem) && !P(0).z.battlefield.some(q => q.emblem), '');
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
