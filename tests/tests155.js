// @memory-storage
// Tam deck, white/blue part 3 (offline): the two Elspeths, Settle the Wreckage, Call the Gatewatch, Ignite the Beacon, Swords to Plowshares, Path to Exile, Mox Amber, Gideon's Memorial, Interplanar Beacon, Esika // The Prismatic Bridge.
// Real Oracle text of the cards (embedded below, nothing is downloaded); every check names the exact outcome it expects.
// Expected: 77 checks.   bash run.sh tests155.js 300000
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const mk = (name, type, mana, text, pt, cmc, more) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: cmc || 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '', ...(more || {}) });
    const land = mk('Wastes', 'Basic Land', '', '{T}: Add {C}.');
    const real = [{"id": "1929cf4b-0d18-4f7d-a631-621a378ff015", "name": "Beast Within", "type": "Instant", "mana": "{2}{G}", "cmc": 3, "text": "Destroy target permanent. Its controller creates a 3/3 green Beast creature token.", "pt": "", "loy": "", "ci": "G"}, {"id": "4719ac60-2cff-4abb-b9cc-b677d3ac945c", "name": "Call the Gatewatch", "type": "Sorcery", "mana": "{2}{W}", "cmc": 3, "text": "Search your library for a planeswalker card, reveal it, put it into your hand, then shuffle.", "pt": "", "loy": "", "ci": "W"}, {"id": "e09e9b65-ff0e-4efe-b96a-ede69c96e2ea", "name": "Carth the Lion", "type": "Legendary Creature — Human Warrior", "mana": "{2}{B}{G}", "cmc": 4, "text": "Whenever Carth enters or a planeswalker you control dies, look at the top seven cards of your library. You may reveal a planeswalker card from among them and put it into your hand. Put the rest on the bottom of your library in a random order.\nPlaneswalkers' loyalty abilities you activate cost an additional [+1] to activate.", "pt": "3/5", "loy": "", "ci": "BG"}, {"id": "73a065e3-b530-4e62-ab3c-4f6f908184ec", "name": "Elspeth, Storm Slayer", "type": "Legendary Planeswalker — Elspeth", "mana": "{3}{W}{W}", "cmc": 5, "text": "If one or more tokens would be created under your control, twice that many of those tokens are created instead.\n+1: Create a 1/1 white Soldier creature token.\n0: Put a +1/+1 counter on each creature you control. Those creatures gain flying until your next turn.\n−3: Destroy target creature an opponent controls with mana value 3 or greater.", "pt": "", "loy": "5", "ci": "W"}, {"id": "a91d9163-c1f2-4eae-acab-5dabbc71d7d4", "name": "Elspeth, Sun's Champion", "type": "Legendary Planeswalker — Elspeth", "mana": "{4}{W}{W}", "cmc": 6, "text": "+1: Create three 1/1 white Soldier creature tokens.\n−3: Destroy all creatures with power 4 or greater.\n−7: You get an emblem with \"Creatures you control get +2/+2 and have flying.\"", "pt": "", "loy": "4", "ci": "W"}, {"id": "f6cd7465-9dd0-473c-ac5e-dd9e2f22f5f6", "name": "Esika, God of the Tree // The Prismatic Bridge", "type": "Legendary Creature — God // Legendary Enchantment", "mana": "{1}{G}{G}", "cmc": 3, "text": "Esika, God of the Tree: Vigilance\n{T}: Add one mana of any color.\nOther legendary creatures you control have vigilance and \"{T}: Add one mana of any color.\"\n\nThe Prismatic Bridge: At the beginning of your upkeep, reveal cards from the top of your library until you reveal a creature or planeswalker card. Put that card onto the battlefield and the rest on the bottom of your library in a random order.", "pt": "1/4", "loy": "", "ci": "BGRUW", "layout": "modal_dfc", "bmana": "{W}{U}{B}{R}{G}", "bpt": "", "bloy": "", "bcol": "BGRUW"}, {"id": "768c0e64-9907-417a-a763-c836fdf36883", "name": "Gideon's Memorial", "type": "Legendary Artifact", "mana": "{1}{W}", "cmc": 2, "text": "Creature tokens you control get +1/+0 and have vigilance.\n{T}: Add one mana of any color. Spend this mana only to cast a planeswalker spell.\n{1}{W}, Discard this card: It deals 4 damage to target attacking or blocking creature.", "pt": "", "loy": "", "ci": "W"}, {"id": "187e887c-c39d-4d25-a506-cdc95fc70316", "name": "Gideon, Ally of Zendikar", "type": "Legendary Planeswalker — Gideon", "mana": "{2}{W}{W}", "cmc": 4, "text": "+1: Until end of turn, Gideon becomes a 5/5 Human Soldier Ally creature with indestructible that's still a planeswalker. Prevent all damage that would be dealt to him this turn.\n0: Create a 2/2 white Knight Ally creature token.\n−4: You get an emblem with \"Creatures you control get +1/+1.\"", "pt": "", "loy": "4", "ci": "W"}, {"id": "409f9b88-f03e-40b6-9883-68c14c37c0de", "name": "Grizzly Bears", "type": "Creature — Bear", "mana": "{1}{G}", "cmc": 2, "text": "", "pt": "2/2", "loy": "", "ci": "G"}, {"id": "4e11d6f9-0b80-4b19-ab96-23f80b66b409", "name": "Ignite the Beacon", "type": "Instant", "mana": "{4}{W}", "cmc": 5, "text": "Search your library for up to two planeswalker cards, reveal them, put them into your hand, then shuffle.", "pt": "", "loy": "", "ci": "W"}, {"id": "bc1bed72-2440-4364-a69f-a9d7c4fe3fea", "name": "Interplanar Beacon", "type": "Land", "mana": "", "cmc": 0, "text": "Whenever you cast a planeswalker spell, you gain 1 life.\n{T}: Add {C}.\n{1}, {T}: Add two mana of different colors. Spend this mana only to cast planeswalker spells.", "pt": "", "loy": "", "ci": ""}, {"id": "1335d293-3dd2-4f13-bd2c-22181f4528ee", "name": "Island", "type": "Basic Land — Island", "mana": "", "cmc": 0, "text": "({T}: Add {U}.)", "pt": "", "loy": "", "ci": "U"}, {"id": "c8817585-0d32-4d56-9142-0d29512e86a9", "name": "Jace, the Mind Sculptor", "type": "Legendary Planeswalker — Jace", "mana": "{2}{U}{U}", "cmc": 4, "text": "+2: Look at the top card of target player's library. You may put that card on the bottom of that player's library.\n0: Draw three cards, then put two cards from your hand on top of your library in any order.\n−1: Return target creature to its owner's hand.\n−12: Exile all cards from target player's library, then that player shuffles their hand into their library.", "pt": "", "loy": "3", "ci": "U"}, {"id": "7673784e-db4b-43a1-8d55-1bb9fc1e284f", "name": "Lightning Bolt", "type": "Instant", "mana": "{R}", "cmc": 1, "text": "Lightning Bolt deals 3 damage to any target.", "pt": "", "loy": "", "ci": "R"}, {"id": "6a0b230b-d391-4998-a3f7-7b158a0ec2cd", "name": "Llanowar Elves", "type": "Creature — Elf Druid", "mana": "{G}", "cmc": 1, "text": "{T}: Add {G}.", "pt": "1/1", "loy": "", "ci": "G"}, {"id": "66024e69-ad60-4c9a-a0ca-da138d33ad80", "name": "Mox Amber", "type": "Legendary Artifact", "mana": "{0}", "cmc": 0, "text": "{T}: Add one mana of any color among legendary creatures and planeswalkers you control.", "pt": "", "loy": "", "ci": ""}, {"id": "3462a3d0-5552-49fa-9eb7-100960c55891", "name": "Oko, Thief of Crowns", "type": "Legendary Planeswalker — Oko", "mana": "{1}{G}{U}", "cmc": 3, "text": "+2: Create a Food token. (It's an artifact with \"{2}, {T}, Sacrifice this token: You gain 3 life.\")\n+1: Target artifact or creature loses all abilities and becomes a green Elk creature with base power and toughness 3/3.\n−5: Exchange control of target artifact or creature you control and target creature an opponent controls with power 3 or less.", "pt": "", "loy": "4", "ci": "GU"}, {"id": "cba7cf86-a9e7-4022-bb46-d9b0f136f3ca", "name": "Path to Exile", "type": "Instant", "mana": "{W}", "cmc": 1, "text": "Exile target creature. Its controller may search their library for a basic land card, put that card onto the battlefield tapped, then shuffle.", "pt": "", "loy": "", "ci": "W"}, {"id": "09ac862f-0a51-44dd-b86f-9412b8218b13", "name": "Plains", "type": "Basic Land — Plains", "mana": "", "cmc": 0, "text": "({T}: Add {W}.)", "pt": "", "loy": "", "ci": "W"}, {"id": "31a7a5e2-4cb8-48fc-8351-18344b4a7560", "name": "Settle the Wreckage", "type": "Instant", "mana": "{2}{W}{W}", "cmc": 4, "text": "Exile all attacking creatures target player controls. That player may search their library for that many basic land cards, put those cards onto the battlefield tapped, then shuffle.", "pt": "", "loy": "", "ci": "W"}, {"id": "4645eebf-c9fc-4ee7-b646-61dc1205b4b0", "name": "Swords to Plowshares", "type": "Instant", "mana": "{W}", "cmc": 1, "text": "Exile target creature. Its controller gains life equal to its power.", "pt": "", "loy": "", "ci": "W"}, {"id": "05690d52-06c4-40b1-8360-380418a83250", "name": "The Aetherspark", "type": "Legendary Artifact Planeswalker — Equipment", "mana": "{4}", "cmc": 4, "text": "As long as The Aetherspark is attached to a creature, The Aetherspark can't be attacked and has \"Whenever equipped creature deals combat damage during your turn, put that many loyalty counters on The Aetherspark.\"\n+1: Attach The Aetherspark to up to one target creature you control. Put a +1/+1 counter on that creature.\n−5: Draw two cards.\n−10: Add ten mana of any one color.", "pt": "", "loy": "4", "ci": ""}, {"id": "c6ec3686-cecd-4dee-8a68-c3e4baec25ca", "name": "The Wanderer", "type": "Legendary Planeswalker", "mana": "{3}{W}", "cmc": 4, "text": "Prevent all noncombat damage that would be dealt to you and other permanents you control.\n−2: Exile target creature with power 4 or greater.", "pt": "", "loy": "5", "ci": "W"}, {"id": "baf8f4f2-9f25-4cd2-8d78-1041e134aeac", "name": "Wastes", "type": "Basic Land", "mana": "", "cmc": 0, "text": "{T}: Add {C}.", "pt": "", "loy": "", "ci": ""}];
    const RC = n => { const c = real.find(x => x.name === n); if (!c) throw new Error('no such real card: ' + n); return { ...c, img: '', sm: '', back: '' }; };
    const bear = RC('Grizzly Bears'), elf = RC('Llanowar Elves');
    const NAMES = ["Beast Within", "Call the Gatewatch", "Carth the Lion", "Elspeth, Storm Slayer", "Elspeth, Sun's Champion", "Esika, God of the Tree // The Prismatic Bridge", "Gideon's Memorial", "Gideon, Ally of Zendikar", "Ignite the Beacon", "Interplanar Beacon", "Jace, the Mind Sculptor", "Mox Amber", "Oko, Thief of Crowns", "Path to Exile", "Settle the Wreckage", "Swords to Plowshares", "The Aetherspark", "The Wanderer", "Wastes"];
    const C = {}; for (const n of NAMES.concat(['Island'])) C[n] = RC(n);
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
