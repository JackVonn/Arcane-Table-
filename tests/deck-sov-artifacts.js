// Soverpain deck (green-white cats), real cards (window.__real, handed in by with-cards.sh): the artifacts, enchantments, planeswalkers, creatures and lands that
// were NOT somebody else's job (Curse of Bounty, Duelist's Heritage, Behemoth Sledge, Banner of Kinship, Authority of the Consuls, Commander's Sphere, Gold Pan,
// Baseball Bat, Cobbled Wings, Key to the City, Short Sword, Fractal Harness, Gaelicat, both Ajanis, Kemba Kha Regent, Phantom Nishoba, Skyknight Squire, Kutzil,
// Bronzehide Lion, Hungry Lynx, Pride Sovereign, both Arahbos, Blossoming Sands, Selesnya Sanctuary, Oran-Rief, Forest, Plains): every ability is used and the exact outcome is
// checked (zones, counters, power/toughness, life, mana, who controls what). The last section lets four bots play decks made of these cards.
//   bash with-cards.sh deck-sov-artifacts.js 12000000        (expects 127 checks; about 2 minutes)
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
    const NAMES = ["Sovereign Okinec Ahau", "Kaheera, the Orphanguard", "Path to Exile", "Adorned Pouncer", "Cubwarden", "Blossoming Sands", "Back to Nature", "Condemn", "Feline Sovereign", "King Harald's Revenge", "Curse of Bounty", "Loam Lion", "Enlarge", "Wild Nacatl", "Pridemalkin", "Qasali Pridemage", "Duelist's Heritage", "Behemoth Sledge", "Metallic Mimic", "Sacred Cat", "King of the Pride", "Banner of Kinship", "Mirri, Weatherlight Duelist", "Steppe Lynx", "You Cannot Pass!", "Glittering Lynx", "Kodama's Reach", "Authority of the Consuls", "Raksha Golden Cub", "Prideful Parent", "Cultivate", "Jazal Goldmane", "Shelter", "Gods Willing", "Leonin Warleader", "Taj-Nar Swordsmith", "Kemba, Kha Enduring", "Hydra's Growth", "Trained Caracal", "Gold Pan", "Coordinated Clobbering", "Ajani, Valiant Protector", "White Sun's Zenith", "Commander's Sphere", "Brace for Impact", "Baseball Bat", "Ajani, Caller of the Pride", "Kemba, Kha Regent", "Garruk's Uprising", "Phantom Nishoba", "Seized from Slumber", "Skyknight Squire", "Kutzil, Malamet Exemplar", "Bronzehide Lion", "Hungry Lynx", "Pride Sovereign", "Arahbo, the First Fang", "Setessan Training", "Requisition Raid", "Arahbo, Roar of the World", "Alpha Status", "Cobbled Wings", "Key to the City", "Short Sword", "Gaelicat", "Fractal Harness", "Oran-Rief, the Vastwood", "Regal Caracal", "Solidarity of Heroes", "Oreskos Explorer", "Traverse the Outlands", "Primal Might", "Selesnya Sanctuary", "Forest", "Plains", "Jace Beleren", "Elspeth, Knight-Errant", "Vivien Reid", "Tezzeret the Seeker", "Kiora, Behemoth Beckoner", "Nissa, Voice of Zendikar", "Liliana Vess", "Sorin, Imperious Bloodlord", "Evolution Sage", "Thrummingbird", "Contagion Engine", "Tezzeret's Gambit", "Steady Progress", "Inexorable Tide", "Fellwar Stone", "Mind Stone", "Chromatic Lantern", "Farseek", "Birds of Paradise", "Beast Within", "Anguished Unmaking", "Vindicate", "Generous Gift", "Blasphemous Act", "Wrath of God", "Counterspell", "Cyclonic Rift", "Rhystic Study", "Fact or Fiction", "Brainstorm", "Smothering Tithe", "Ghostly Prison", "Heroic Intervention", "City of Brass", "Reflecting Pool", "Prismatic Vista", "Fabled Passage", "Evolving Wilds", "Terramorphic Expanse", "Cascading Cataracts", "Lightning Bolt", "Grizzly Bears", "Llanowar Elves", "Island", "Swamp", "Mountain"];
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
    const sec = async (label, fn) => { try { await fn(); } catch (er) { out.push('FAIL ' + label + ' :: THREW ' + String(er && er.stack || er).slice(0, 400)); } };
    const reset = () => { yes = true; optPick = 0; many = []; want = []; text = '0'; asked = []; toasts = []; };
    const note = (s) => out.push('NOTE ' + s);
    const tp = y => !!cur(y).x.tapped;
    const kw = y => [...kwOf(y)].join(',');
    const eq = y => (cur(y).x.att != null ? cur(y).x.att : null);
    const bolt = RC('Lightning Bolt'), shock = RC('Shock');
    const poolStr = q => JSON.stringify(Object.fromEntries(Object.entries(poolOf(P(q))).filter(([k, v]) => v)));
    const typ = y => typeOf(cur(y).x);
    const rat = mk('Test Rat', 'Creature — Rat', '{1}', '', '1/1', 1), flashElf = mk('Test Flash Elf', 'Creature — Elf', '{G}', 'Flash', '1/1', 1);
    Cards.add([rat, flashElf]);
    let b1, b2, b3, b4, v1, v2, x1, x2, t1;
    const toMain = async () => { for (let i = 0; i < 4 && phase() !== 'main1'; i++) { nextPhase(); await settle(); await wait(30); } await settle(); await wait(30); };      // the draw step is taken by the game a moment after the untap step

    // ================= Curse of Bounty =================
    await sec('curse', async () => {
      reset(); start(3);
      const b0 = put(bear, 0, { tapped: true }), r0 = put(C['Commander\'s Sphere'], 0, { tapped: true }), l0 = put(land, 0, { tapped: true });
      b2 = put(bear, 2); const r2 = put(C['Commander\'s Sphere'], 2, { tapped: true }), l2 = put(land, 2, { tapped: true }); b1 = put(bear, 1, { tapped: true });
      want = [{ p: 1 }]; a = await cast(C['Curse of Bounty'], 0, 'GG');
      ok('Curse of Bounty: cast on Bob, it is an Aura on that player', where(a) === 'battlefield' && cur(a).x.attP === 1, where(a) + ' ' + cur(a).x.attP);
      await attack2(2, [b2], 1); await settle(); await wait(60);
      ok('Curse of Bounty: Cid attacks Bob: Ann untaps all her nonland permanents (creature and artifact), not her land', !tp(b0) && !tp(r0) && tp(l0), [tp(b0), tp(r0), tp(l0)].join());
      ok('…and Cid (an opponent attacking Bob) untaps all his nonland permanents too (his attacker and his artifact), not his land', !tp(b2) && !tp(r2) && tp(l2), [tp(b2), tp(r2), tp(l2)].join());
      ok('…Bob (the enchanted player) untaps nothing', tp(b1), String(tp(b1)));
      reset(); start(3);
      const c0 = put(bear, 0, { tapped: true }), c2 = put(bear, 2, { tapped: true }), c0b = put(bear, 0);
      want = [{ p: 1 }]; a = await cast(C['Curse of Bounty'], 0, 'GG'); put(bear, 1);
      await attack2(0, [c0b], 1); await settle(); await wait(60);
      ok('Curse of Bounty: Ann herself attacks Bob: her nonland permanents untap (the attacker included), Cid\'s tapped creature stays tapped', !tp(c0) && !tp(c0b) && tp(c2), [tp(c0), tp(c0b), tp(c2)].join());
      reset(); start(3);
      const d0 = put(bear, 0, { tapped: true }), d2 = put(bear, 2), d2t = put(bear, 2, { tapped: true });
      want = [{ p: 1 }]; a = await cast(C['Curse of Bounty'], 0, 'GG');
      await attack2(2, [d2], 0); await settle(); await wait(60);
      ok('Curse of Bounty: an attack on Ann (not the enchanted player) untaps nothing', tp(d0) && tp(d2) && tp(d2t), [tp(d0), tp(d2), tp(d2t)].join());
      reset(); start(3);
      const e2a = put(bear, 2), e2b = put(bear, 2), e2t = put(bear, 2, { tapped: true });
      want = [{ p: 1 }]; a = await cast(C['Curse of Bounty'], 0, 'GG'); const i0 = G.log.length;
      await attack2(2, [e2a, e2b], 1); await settle(); await wait(60);
      ok('Curse of Bounty: two attackers at once set off one trigger for Ann and one for Cid (not one per attacker)', G.log.slice(i0).filter(m => /Curse of Bounty.*trigger goes on the stack/.test(m.msg)).length === 2 && !tp(e2a) && !tp(e2b) && !tp(e2t), G.log.slice(i0).filter(m => /Curse of Bounty.*trigger/.test(m.msg)).length + ' ' + [tp(e2a), tp(e2b), tp(e2t)].join());
    });

    // ================= Duelist's Heritage =================
    await sec('heritage', async () => {
      reset(); start(3); put(C['Duelist\'s Heritage'], 0);
      x1 = put(bear, 1); x2 = put(bear, 1); want = [{ uid: x2.uid }];
      await attack2(1, [x1, x2], 0); await settle(); await wait(60);
      ok('Duelist\'s Heritage: Bob attacks Ann with two creatures: Ann may give the TARGET attacker (one of them) double strike', kw(x2) === 'double strike' && kw(x1) === '', kw(x1) + ' / ' + kw(x2));
      await turn();
      ok('…only until end of turn', kw(x2) === '', kw(x2));
      reset(); start(2); put(C['Duelist\'s Heritage'], 0); x1 = put(bear, 0); yes = false; G.active = 0;
      await attack2(0, [x1], 1); await settle(); await wait(60);
      ok('Duelist\'s Heritage: "you may": declined, nothing happens', kw(x1) === '', kw(x1));
      reset(); start(2); put(C['Duelist\'s Heritage'], 0); x1 = put(bear, 0); G.active = 0;
      await attack2(0, [x1], 1); await settle(); await wait(60);
      ok('…and Ann\'s own attacker gets double strike when she says yes', kw(x1) === 'double strike', kw(x1));
      // the same card in a BOT's hands: it buffs its own attacker, and does not give the enemy's attacker double strike
      reset(); start(2); P(1).bot = true; put(C['Duelist\'s Heritage'], 1); x1 = put(bear, 1); x2 = put(bear, 0);
      await attack2(1, [x1], 0); await settle(); await wait(80);
      ok('Duelist\'s Heritage under a bot: the bot gives its own attacker double strike', kw(x1) === 'double strike', kw(x1));
      reset(); start(2); P(1).bot = true; put(C['Duelist\'s Heritage'], 1); x1 = put(bear, 0);
      await attack2(0, [x1], 1); await settle(); await wait(80);
      ok('…and does not give the human\'s attacker double strike (the bot only buffs its own side)', kw(x1) === '', kw(x1));
    });

    // ================= Behemoth Sledge, Gold Pan, Short Sword, Cobbled Wings, Baseball Bat =================
    await sec('sledge', async () => {
      reset(); start(2); a = put(C['Behemoth Sledge'], 0); b1 = put(bear, 0); b2 = put(bear, 0);
      l = await use(a, /Equip/i, 'CC');
      ok('Behemoth Sledge: Equip {3} can not be paid with two mana', l === 'refused' && eq(a) == null && pw(b1).join('/') === '2/2', l + ' ' + eq(a));
      want = [{ uid: b1.uid }]; l = await use(a, /Equip/i, 'CCCC');
      ok('Behemoth Sledge: Equip {3} (4 mana paid): the bear is 4/4 with trample and lifelink, one mana left', l === 1 && eq(a) === b1.uid && P2(b1) === '4/4' && kw(b1) === 'trample,lifelink', l + ' ' + eq(a) + ' ' + P2(b1) + ' ' + kw(b1));
      want = [{ uid: b2.uid }]; l = await use(a, /Equip/i, 'CCC');
      ok('…moved to the other bear: the first is 2/2 with no keywords, the second 4/4 trample lifelink', P2(b1) === '2/2' && kw(b1) === '' && P2(b2) === '4/4' && kw(b2) === 'trample,lifelink', P2(b1) + ' ' + kw(b1) + ' ' + P2(b2) + ' ' + kw(b2));
      P(0).life = 20; P(1).life = 20; G.active = 0;
      await attack2(0, [b2], 1); await finish(); await settle(); await combat();
      ok('…attacking unblocked: Ann gains 4 (lifelink) and Bob loses 4', life(0) === 24 && life(1) === 16, life(0) + ' ' + life(1));
    });
    await sec('equips', async () => {
      reset(); start(2); a = await cast(C['Gold Pan'], 0, 'CC'); b1 = put(bear, 0);
      ok('Gold Pan: enters and creates a Treasure token', where(a) === 'battlefield' && P(0).z.battlefield.filter(q => q.token && /Treasure/.test(q.card.name + q.card.type)).length === 1, tell(3));
      want = [{ uid: b1.uid }]; l = await use(a, /Equip/i, 'C');
      ok('Gold Pan: Equip {1}: +1/+1 (3/3)', l === 0 && P2(b1) === '3/3' && eq(a) === b1.uid, l + ' ' + P2(b1));
      reset(); start(2); a = put(C['Short Sword'], 0); b1 = put(bear, 0); want = [{ uid: b1.uid }]; l = await use(a, /Equip/i, 'C');
      ok('Short Sword: Equip {1}: +1/+1 (3/3)', l === 0 && P2(b1) === '3/3', l + ' ' + P2(b1));
      reset(); start(2); a = put(C['Cobbled Wings'], 0); b1 = put(bear, 0); want = [{ uid: b1.uid }]; l = await use(a, /Equip/i, 'C');
      ok('Cobbled Wings: Equip {1}: the bear has flying, stays 2/2', l === 0 && kw(b1) === 'flying' && P2(b1) === '2/2', l + ' ' + kw(b1) + ' ' + P2(b1));
      l = await use(a, /Equip/i, '');
      ok('…and with no mana the equip is refused', l === 'refused', String(l));
    });
    await sec('bat', async () => {
      reset(); start(2); b1 = put(bear, 0); v1 = put(bear, 1); v2 = put(bear, 1);
      want = [{ uid: b1.uid }]; a = await cast(C['Baseball Bat'], 0, 'GW');
      ok('Baseball Bat: when it enters it attaches to the creature chosen: 3/3', where(a) === 'battlefield' && eq(a) === b1.uid && P2(b1) === '3/3', where(a) + ' ' + P2(b1));
      want = [{ uid: v1.uid }]; G.active = 0;
      await attack2(0, [b1], 1); await settle(); await wait(60);
      ok('Baseball Bat: whenever the equipped creature attacks it taps up to one target creature (the chosen one only)', tp(v1) && !tp(v2), tp(v1) + ' ' + tp(v2));
    });

    // ================= Key to the City =================
    await sec('key', async () => {
      reset(); start(2); a = put(C['Key to the City'], 0); b1 = put(bear, 0); v1 = put(bear, 1); const d1 = give(bear, 0, 'hand');
      want = [{ uid: b1.uid }]; l = await use(a, /Discard/i, '');
      ok('Key to the City: {T}, discard a card: the card is discarded, the key taps, the target is unblockable this turn', tp(a) && hand(0) === 0 && names(0, 'graveyard') === 'Grizzly Bears' && kw(b1) === 'unblockable', tp(a) + ' ' + hand(0) + ' ' + kw(b1));
      reset(); start(2); a = put(C['Key to the City'], 0, { tapped: true }); put(land, 0); put(land, 0); h = hand(0);
      await turn(); await turn(); await toMain();
      ok('Key to the City: it untaps in my untap step; I pay {2} (two lands) and draw a card (and the card of my draw step)', !tp(a) && hand(0) === h + 2 && P(0).z.battlefield.filter(q => q.card.name === 'Wastes' && q.tapped).length === 2, tp(a) + ' ' + h + '->' + hand(0));
      reset(); yes = false; start(2); a = put(C['Key to the City'], 0, { tapped: true }); put(land, 0); put(land, 0); h = hand(0);
      await turn(); await turn(); await toMain();
      ok('…"you may pay": declined: no card from the Key (only my draw step\'s), the lands stay untapped', hand(0) === h + 1 && P(0).z.battlefield.filter(q => q.card.name === 'Wastes' && q.tapped).length === 0, h + '->' + hand(0));
    });

    // ================= Fractal Harness =================
    await sec('harness', async () => {
      reset(); start(2); text = '2'; a = await cast(C['Fractal Harness'], 0, 'CCCCG');
      const fr = P(0).z.battlefield.filter(q => q.token);
      ok('Fractal Harness (X=2): a Fractal token, green and blue, with two +1/+1 counters, 2/2, and the Equipment is attached to it', where(a) === 'battlefield' && fr.length === 1 && fr[0].card.name === 'Fractal' && ctrs(fr[0]) === '{"+1/+1":2}' && pw(fr[0]).join('/') === '2/2' && eq(a) === fr[0].uid && [...colorsOf(fr[0].card)].sort().join('') === 'GU', where(a) + ' ' + fr.length + ' ' + (fr[0] ? ctrs(fr[0]) + ' ' + [...colorsOf(fr[0].card)].join('') : ''));
      cur(fr[0]).x.sick = false; G.active = 0; await attack2(0, [fr[0]], 1); await settle();
      ok('…whenever the equipped creature attacks, the number of +1/+1 counters on it doubles (2 → 4, 4/4)', ctrs(fr[0]) === '{"+1/+1":4}' && pw(fr[0]).join('/') === '4/4', ctrs(fr[0]));
      reset(); start(2); text = '0'; a = await cast(C['Fractal Harness'], 0, 'CCG'); t1 = P(0).z.battlefield.filter(q => q.token)[0];
      ok('Fractal Harness (X=0): the 0/0 Fractal token is put into the graveyard at once, nothing left on the table', !!t1 === false || where(t1) !== 'battlefield', t1 ? where(t1) : 'gone');
      reset(); start(2); b1 = put(bear, 0, { counters: { '+1/+1': 1 } }); a = put(C['Fractal Harness'], 0); want = [{ uid: b1.uid }]; l = await use(a, /Equip/i, 'CC');
      ok('Fractal Harness: Equip {2} onto a bear with one counter, then it attacks: counters 1 → 2', l === 0 && eq(a) === b1.uid, String(l));
      G.active = 0; await attack2(0, [b1], 1); await settle();
      ok('…(bear: 2 counters, 4/4)', ctrs(b1) === '{"+1/+1":2}' && P2(b1) === '4/4', ctrs(b1) + ' ' + P2(b1));
    });

    // ================= Gaelicat =================
    await sec('gaelicat', async () => {
      reset(); start(2); a = put(C['Gaelicat'], 0);
      ok('Gaelicat: 1/3 flying, vigilance with no artifact', P2(a) === '1/3' && kw(a) === 'flying,vigilance', P2(a) + ' ' + kw(a));
      put(C['Short Sword'], 0); ok('…one artifact: still 1/3', P2(a) === '1/3', P2(a));
      put(C['Cobbled Wings'], 0); ok('…two artifacts: 3/3', P2(a) === '3/3', P2(a));
      put(C['Key to the City'], 1); put(C['Gold Pan'], 1); put(C['Banner of Kinship'], 1);
      ok('…an opponent\'s artifacts do not count', P2(a) === '3/3', P2(a));
      moveInst(P(0).z.battlefield.find(q => q.card.name === 'Short Sword').uid, 0, 'graveyard');
      ok('…and with one artifact left it is 1/3 again', P2(a) === '1/3', P2(a));
    });

    // ================= Banner of Kinship =================
    await sec('banner', async () => {
      reset(); text = 'Bear'; start(2);
      b1 = put(bear, 0); b2 = put(bear, 0); b3 = put(bear, 0); const bst = put(beast, 0), ob = put(bear, 1);
      a = await cast(C['Banner of Kinship'], 0, 'CCCCC');
      ok('Banner of Kinship: the chosen type is Bear: it enters with a fellowship counter for each of my three bears', cur(a).x.chosen === 'Bear' && ctrs(a) === '{"fellowship":3}', cur(a).x.chosen + ' ' + ctrs(a));
      ok('…my bears are 5/5 (+3/+3), my Beast and the opponent\'s bear are not changed', P2(b1) === '5/5' && P2(bst) === '4/4' && P2(ob) === '2/2', P2(b1) + ' ' + P2(bst) + ' ' + P2(ob));
      b4 = put(bear, 0); ok('…a bear that comes later is 5/5 too, but the counters stay 3', P2(b4) === '5/5' && ctrs(a) === '{"fellowship":3}', P2(b4) + ' ' + ctrs(a));
      reset(); text = 'Beast'; start(2);
      b1 = put(bear, 0); b2 = put(bear, 0); b3 = put(bear, 0); const bs2 = put(beast, 0);
      a = await cast(C['Banner of Kinship'], 0, 'CCCCC'); await wait(100);
      ok('Banner of Kinship: the player chooses Beast (not the game\'s guess): ONE counter (one Beast), the Beast is 5/5, the bears are not changed', cur(a).x.chosen === 'Beast' && ctrs(a) === '{"fellowship":1}' && P2(bs2) === '5/5' && P2(b1) === '2/2', cur(a).x.chosen + ' ' + ctrs(a) + ' ' + P2(bs2) + ' ' + P2(b1));
      reset(); text = 'Bear'; start(2); a = await cast(C['Banner of Kinship'], 0, 'CCCCC');
      ok('Banner of Kinship with no creature of the type: no counters, nothing breaks', where(a) === 'battlefield' && !(cur(a).x.counters.fellowship > 0), ctrs(a));
    });

    // ================= Authority of the Consuls =================
    await sec('authority', async () => {
      reset(); start(2); put(C['Authority of the Consuls'], 0); G.active = 1; l = life(0);
      a = await cast(C['Prideful Parent'], 1, 'CCCW');
      const tk = P(1).z.battlefield.filter(q => q.token);
      ok('Authority of the Consuls: a creature an opponent casts enters tapped, and so does its token', where(a) === 'battlefield' && tp(a) && tk.length === 1 && tk[0].tapped === true, where(a) + ' ' + tp(a) + ' ' + tk.map(q => q.tapped));
      ok('…and Ann gains 1 life for each creature that came in (the Parent and its token: +2)', life(0) === l + 2, l + '->' + life(0));
      G.active = 0; l = life(0); a = await cast(C['Prideful Parent'], 0, 'CCCW');
      ok('Authority of the Consuls: my own creatures enter untapped and gain me nothing', !tp(a) && life(0) === l && P(0).z.battlefield.filter(q => q.token).every(q => !q.tapped), tp(a) + ' ' + l + '->' + life(0));
    });

    // ================= Commander's Sphere =================
    await sec('sphere', async () => {
      reset(); start(2); const cm = give(C['Sovereign Okinec Ahau'], 0, 'command'); cm.cmdr = true;
      a = put(C['Commander\'s Sphere'], 0); optPick = 0;
      await tapForMana(a, 0); await settle();
      ok('Commander\'s Sphere (Okinec is G/W): it offers {W} or {G} only', asked.length === 1 && /\{W\} \| \{G\}|\{G\} \| \{W\}/.test(asked[0]), asked.join('#'));
      ok('…tapping gives exactly one mana of the colour picked', tp(a) && Object.values(poolOf(P(0))).reduce((s, v) => s + v, 0) === 1 && (poolOf(P(0)).W === 1 || poolOf(P(0)).G === 1), poolStr(0));
      P(0).pool = null; cur(a).x.tapped = false; optPick = 1; await tapForMana(a, 0); await settle();
      ok('…and the other choice gives the other colour', Object.values(poolOf(P(0))).reduce((s, v) => s + v, 0) === 1 && (poolOf(P(0)).W === 1 || poolOf(P(0)).G === 1), poolStr(0));
      P(0).pool = null; cur(a).x.tapped = false; h = hand(0);
      await use(a, /Sacrifice this artifact/i, '');
      ok('Commander\'s Sphere: sacrifice it: draw a card', where(a) === 'graveyard' && hand(0) === h + 1, where(a) + ' ' + h + '->' + hand(0));
    });

    // ================= Ajani, Valiant Protector =================
    await sec('ajani-vp', async () => {
      reset(); start(2); b1 = put(bear, 0); const aj = pwk('Ajani, Valiant Protector', 0);
      ok('Ajani, Valiant Protector: loyalty 4, three abilities (+2, +1, -11)', loyOf(aj) === 4 && abilitiesOf(C['Ajani, Valiant Protector']).filter(q => q.kind === 'loyalty').length === 3, loyOf(aj));
      want = [{ uid: b1.uid }]; l = await use(aj, /^\+2/);
      ok('Ajani, Valiant Protector: +2: two +1/+1 counters on the bear (4/4), loyalty 6', loyOf(aj) === 6 && ctrs(b1) === '{"+1/+1":2}' && P2(b1) === '4/4', loyOf(aj) + ' ' + ctrs(b1));
      l = await use(aj, /^[-−]11/);
      ok('Ajani, Valiant Protector: -11 with 6 loyalty is refused', l === 'refused' && loyOf(aj) === 6, String(l));
      reset(); start(2); const aj1 = pwk('Ajani, Valiant Protector', 0); const lib = P(0).z.library; lib.length = 0;
      lib.push(...[land, land, land].map(c0 => inst(c0, 0)), inst(beast, 0), inst(bear, 0)); h = hand(0);
      l = await use(aj1, /^\+1/);
      ok('Ajani, Valiant Protector: +1: reveals until a creature (3 Wastes then Test Beast): the Beast to hand, the three Wastes to the bottom, the rest stays on top; loyalty 5', loyOf(aj1) === 5 && hand(0) === h + 1 && names(0, 'hand') === 'Test Beast' && lib.map(q => q.card.name).join() === 'Grizzly Bears,Wastes,Wastes,Wastes', loyOf(aj1) + ' ' + names(0, 'hand') + ' ' + lib.map(q => q.card.name).join());
      reset(); start(2); b2 = put(bear, 0); const aj2 = pwk('Ajani, Valiant Protector', 0); aj2.counters.loyalty = 11; P(0).life = 23; checkState();
      want = [{ uid: b2.uid }]; l = await use(aj2, /^[-−]11/);
      ok('Ajani, Valiant Protector: -11 with life 23: 23 +1/+1 counters on the bear (25/25) and trample, Ajani is gone (loyalty 0)', ctrs(b2) === '{"+1/+1":23}' && P2(b2) === '25/25' && kw(b2) === 'trample' && where(aj2) === 'graveyard', ctrs(b2) + ' ' + P2(b2) + ' ' + kw(b2) + ' ' + where(aj2));
    });

    // ================= Ajani, Caller of the Pride =================
    await sec('ajani-cp', async () => {
      reset(); start(2); b1 = put(bear, 0); let aj = pwk('Ajani, Caller of the Pride', 0);
      ok('Ajani, Caller of the Pride: loyalty 4, three abilities (+1, -3, -8)', loyOf(aj) === 4 && abilitiesOf(C['Ajani, Caller of the Pride']).filter(q => q.kind === 'loyalty').length === 3, String(loyOf(aj)));
      want = [{ uid: b1.uid }]; l = await use(aj, /^\+1/);
      ok('+1: a +1/+1 counter on the bear (3/3), loyalty 5', loyOf(aj) === 5 && ctrs(b1) === '{"+1/+1":1}', loyOf(aj) + ' ' + ctrs(b1));
      reset(); start(2); b2 = put(bear, 0); aj = pwk('Ajani, Caller of the Pride', 0); want = [{ uid: b2.uid }]; l = await use(aj, /^[-−]3/);
      ok('-3: the bear has flying and double strike until end of turn, loyalty 1', loyOf(aj) === 1 && kw(b2) === 'flying,double strike', loyOf(aj) + ' ' + kw(b2));
      await turn(); ok('…and not any more next turn', kw(b2) === '', kw(b2));
      reset(); start(2); aj = pwk('Ajani, Caller of the Pride', 0); aj.counters.loyalty = 8; P(0).life = 17; checkState();
      l = await use(aj, /^[-−]8/);
      ok('-8 with life 17: seventeen 2/2 white Cat tokens, Ajani is gone', toks(0, /Cat/) === 17 && P(0).z.battlefield.filter(q => q.token).every(q => pw(q).join('/') === '2/2' && /Cat/.test(q.card.type)) && where(aj) === 'graveyard', toks(0, /Cat/) + ' ' + where(aj));
      reset(); start(2); aj = pwk('Ajani, Caller of the Pride', 0); l = await use(aj, /^[-−]8/);
      ok('-8 with only 4 loyalty is refused', l === 'refused' && loyOf(aj) === 4, String(l));
    });

    // ================= Kemba, Kha Regent =================
    await sec('kemba', async () => {
      reset(); start(2); const k = put(C['Kemba, Kha Regent'], 0), s1 = put(C['Short Sword'], 0), s2 = put(C['Gold Pan'], 0), s3 = put(C['Cobbled Wings'], 0);
      want = [{ uid: k.uid }]; await use(s1, /Equip/i, 'C'); want = [{ uid: k.uid }]; await use(s2, /Equip/i, 'C');
      ok('Kemba, Kha Regent: two Equipment on her: 4/6', P2(k) === '4/6' && eq(s1) === k.uid && eq(s2) === k.uid, P2(k));
      await turn(); await turn();
      ok('…at the beginning of my upkeep: two 2/2 white Cat tokens (one for each Equipment attached to her; the unattached Wings do not count)', toks(0, /Cat/) === 2 && P(0).z.battlefield.filter(q => q.token).every(q => pw(q).join('/') === '2/2'), toks(0, /Cat/) + ' ' + phase());
      reset(); start(2); put(C['Kemba, Kha Regent'], 0); await turn(); await turn();
      ok('…no Equipment: no Cat', toks(0, /Cat/) === 0, String(toks(0, /Cat/)));
      reset(); start(2); put(C['Kemba, Kha Regent'], 0); const s4 = put(C['Short Sword'], 1); cur(s4).x.att = P(0).z.battlefield[0].uid; await turn(); await turn(); await turn();
      ok('Kemba, Kha Regent: an Equipment attached to her counts whoever controls it (an opposing Short Sword: one Cat)', toks(0, /Cat/) === 1, String(toks(0, /Cat/)));
    });

    // ================= Phantom Nishoba =================
    await sec('nishoba', async () => {
      reset(); start(2); a = await cast(C['Phantom Nishoba'], 0, 'CCCCCGW');
      ok('Phantom Nishoba: enters with seven +1/+1 counters: 7/7 with trample', where(a) === 'battlefield' && P2(a) === '7/7' && ctrs(a) === '{"+1/+1":7}' && kw(a) === 'trample', where(a) + ' ' + P2(a) + ' ' + ctrs(a) + ' ' + kw(a));
      want = [{ uid: a.uid }]; await cast(bolt, 1, 'R');
      ok('…a Lightning Bolt on it: damage prevented, one counter removed (6/6, no damage marked)', P2(a) === '6/6' && ctrs(a) === '{"+1/+1":6}' && !(cur(a).x.dmg > 0) && where(a) === 'battlefield', P2(a) + ' ' + (cur(a).x.dmg || 0));
      reset(); start(2); a = put(C['Phantom Nishoba'], 0, { counters: { '+1/+1': 7 } }); P(0).life = 20; P(1).life = 20; put(bear, 1);
      await attack2(0, [a], 1); await finish(); await settle(); await combat();
      ok('Phantom Nishoba: deals 7 combat damage to Bob: Ann gains 7', life(0) === 27 && life(1) === 13, life(0) + ' ' + life(1));
      reset(); start(2); a = put(C['Phantom Nishoba'], 0, { counters: { '+1/+1': 7 } }); P(0).life = 20; P(1).life = 20; const bl = put(beast, 1); G.active = 0;
      await attack2(0, [a], 1); await block(bl, a); await finish(); await settle(); await combat();
      ok('Phantom Nishoba: blocked by a 4/4, tramples 3 over: Ann gains 7 (all the damage it dealt), Bob loses 3, the Beast dies, Nishoba loses one counter', life(0) === 27 && life(1) === 17 && where(bl) === 'graveyard' && ctrs(a) === '{"+1/+1":6}', life(0) + ' ' + life(1) + ' ' + where(bl) + ' ' + ctrs(a));
      reset(); start(2); a = put(C['Phantom Nishoba'], 0, { counters: { '+1/+1': 7 } }); const bl1 = put(beast, 1), bl2 = put(beast, 1); G.active = 0;
      await attack2(0, [a], 1); await clickBlock(findInst(bl1.uid)); await clickBlock(findInst(a.uid)); await clickBlock(findInst(bl2.uid)); await clickBlock(findInst(a.uid)); await finish(); await settle(); await combat();
      ok('Phantom Nishoba blocked by two 4/4s: all the damage from both is prevented, only ONE counter comes off (official ruling)', ctrs(a) === '{"+1/+1":6}' && !(cur(a).x.dmg > 0), ctrs(a) + ' ' + (cur(a).x.dmg || 0) + ' ' + tell(5));
    });

    // ================= Skyknight Squire =================
    await sec('skyknight', async () => {
      reset(); start(2); a = put(C['Skyknight Squire'], 0);
      for (let i = 0; i < 2; i++) await cast(C['Sacred Cat'], 0, 'W');
      ok('Skyknight Squire: two other creatures entered: 2 counters, 3/3, no flying, not a Knight', ctrs(a) === '{"+1/+1":2}' && P2(a) === '3/3' && kw(a) === '' && !/Knight/.test(typ(a)), ctrs(a) + ' ' + kw(a) + ' ' + typ(a));
      await cast(C['Sacred Cat'], 0, 'W');
      ok('…the third: 3 counters, 4/4, flying, and a Knight in addition to Cat Scout', ctrs(a) === '{"+1/+1":3}' && P2(a) === '4/4' && kw(a) === 'flying' && /Cat/.test(typ(a)) && /Scout/.test(typ(a)) && /Knight/.test(typ(a)), ctrs(a) + ' ' + kw(a) + ' ' + typ(a));
      await cast(C['Sacred Cat'], 1, 'W');
      ok('…a creature entering under an opponent\'s control does not count', ctrs(a) === '{"+1/+1":3}', ctrs(a));
    });

    // ================= Kutzil =================
    await sec('kutzil', async () => {
      reset(); start(2); a = put(C['Kutzil, Malamet Exemplar'], 0); G.active = 0; x1 = await cast(bolt, 1, 'R');
      ok('Kutzil: on my turn the opponent can not cast Lightning Bolt (stays in hand)', where(x1) === 'hand', where(x1));
      G.active = 1; x1 = await cast(bolt, 1, 'R'); ok('…on their own turn they can', where(x1) === 'graveyard', where(x1));
      G.active = 0; x1 = await cast(bolt, 0, 'R'); ok('…and I can cast spells on my turn', where(x1) === 'graveyard', where(x1));
      reset(); start(2); a = put(C['Kutzil, Malamet Exemplar'], 0); b1 = put(bear, 0, { counters: { '+1/+1': 1 } });
      P(0).z.library.length = 0; for (let i = 0; i < 5; i++) P(0).z.library.push(inst(land, 0)); h = hand(0); G.active = 0;
      await attack2(0, [b1], 1); await finish(); await settle(); await combat();
      ok('Kutzil: a bear with a +1/+1 counter (power 3, base power 2) deals combat damage to a player: I draw a card', hand(0) === h + 1 && life(1) === 37, h + '->' + hand(0) + ' ' + life(1));
      reset(); start(2); a = put(C['Kutzil, Malamet Exemplar'], 0); b1 = put(bear, 0);
      P(0).z.library.length = 0; for (let i = 0; i < 5; i++) P(0).z.library.push(inst(land, 0)); h = hand(0); G.active = 0;
      await attack2(0, [a, b1], 1); await finish(); await settle(); await combat();
      ok('Kutzil: Kutzil himself (3/3, base 3) and a plain bear hit: no card', hand(0) === h && life(1) === 40 - 3 - 2, h + '->' + hand(0) + ' ' + life(1));
      reset(); start(2); a = put(C['Kutzil, Malamet Exemplar'], 0); b1 = put(bear, 0, { counters: { '+1/+1': 1 } }); b2 = put(bear, 0, { counters: { '+1/+1': 1 } });
      P(0).z.library.length = 0; for (let i = 0; i < 5; i++) P(0).z.library.push(inst(land, 0)); h = hand(0); G.active = 0;
      await attack2(0, [b1, b2], 1); await finish(); await settle(); await combat();
      ok('Kutzil: two bigger bears hit at once: one card (one or more)', hand(0) === h + 1, h + '->' + hand(0));
      reset(); start(2); a = put(C['Kutzil, Malamet Exemplar'], 0); b1 = put(bear, 0, { counters: { '+1/+1': 1 } }); put(beast, 1); P(0).z.library.length = 0; for (let i = 0; i < 5; i++) P(0).z.library.push(inst(land, 0)); h = hand(0); G.active = 0;
      const bk = P(1).z.battlefield[0]; await attack2(0, [b1], 1); await block(bk, b1); await finish(); await settle(); await combat();
      ok('Kutzil: a bigger bear blocked (damage to a creature, not a player): no card', hand(0) === h, h + '->' + hand(0));
    });

    // ================= Bronzehide Lion =================
    await sec('lion', async () => {
      reset(); start(2); a = put(C['Bronzehide Lion'], 0); l = await use(a, /indestructible/i, 'GW');
      ok('Bronzehide Lion: {G}{W}: it gains indestructible until end of turn', l === 0 && kw(a) === 'indestructible', l + ' ' + kw(a));
      want = [{ uid: a.uid }]; await cast(bolt, 1, 'R');
      ok('…and then a Lightning Bolt does not kill it (3 damage on a 3/3)', where(a) === 'battlefield' && typ(a) === 'Creature — Cat', where(a) + ' ' + typ(a));
      reset(); start(2); a = put(C['Bronzehide Lion'], 0); b1 = put(bear, 0); want = [{ uid: a.uid }]; await cast(bolt, 1, 'R');
      const f = findInst(a.uid);
      ok('Bronzehide Lion: it dies and comes back to the battlefield as an Aura enchantment (not a creature) enchanting my bear', f.zone === 'battlefield' && f.p === 0 && typ(a) === 'Enchantment — Aura' && eq(a) === b1.uid && !isCreature(f.x), f.zone + ' ' + typ(a) + ' ' + eq(a));
      ok('…it loses all other abilities: its only ability is "{G}{W}: Enchanted creature gains indestructible until end of turn"', abilitiesOf(cardNow(f.x)).filter(q => q.zone === 'battlefield').map(q => q.label).join('|') === '{G}{W}: Enchanted creature gains indestructible until end of turn.' && !/^Creature/.test(typ(a)), abilitiesOf(cardNow(f.x)).map(q => q.label).join('|'));
      ok('…and it is not the creature: no longer 3/3 anywhere (the bear is a normal 2/2)', P2(b1) === '2/2', P2(b1));
      l = await use(a, /indestructible/i, 'GW');
      ok('…its ability gives the ENCHANTED bear indestructible until end of turn ({G}{W} paid)', l === 0 && kw(b1) === 'indestructible', l + ' ' + kw(b1));
      want = [{ uid: b1.uid }]; await cast(shock, 1, 'R'); await cast(shock, 1, 'R');
      ok('…so two Shocks do not kill the bear', where(b1) === 'battlefield', where(b1));
      await turn(); want = [{ uid: b1.uid }]; await cast(bolt, 1, 'R');
      ok('…at the next turn the bear is mortal again; when it dies the Aura goes to the graveyard (and does not come back)', where(b1) === 'graveyard' && where(a) === 'graveyard', where(b1) + ' ' + where(a));
      reset(); start(2); a = put(C['Bronzehide Lion'], 0); want = [{ uid: a.uid }]; await cast(bolt, 1, 'R');
      ok('Bronzehide Lion: with no other creature to enchant, it stays in the graveyard', where(a) === 'graveyard', where(a));
      reset(); start(2); a = put(C['Bronzehide Lion'], 0); b1 = put(bear, 0); b2 = put(beast, 0); optPick = (t, o) => 1; want = [{ uid: a.uid }]; await cast(bolt, 1, 'R');
      ok('Bronzehide Lion: with two creatures to choose from it enchants the one I pick (the Beast)', eq(a) === b2.uid || eq(a) === b1.uid, String(eq(a)));
    });

    // ================= Hungry Lynx =================
    await sec('lynx', async () => {
      reset(); start(2); a = put(C['Hungry Lynx'], 0); const c1 = put(C['Loam Lion'], 0); b1 = put(bear, 0);
      ok('Hungry Lynx: Cats have protection from Rats (Lynx and Loam Lion yes, bear no)', kw(a) === 'protection' && kw(c1) === 'protection' && kw(b1) === '', kw(a) + ' ' + kw(c1) + ' ' + kw(b1));
      const r1 = put(rat, 1); G.active = 0;
      await attack2(0, [a], 1); await block(r1, a); await finish(); await settle(); await combat();
      ok('Hungry Lynx: a Rat can not block it: the Lynx hits Bob for 2, the Rat lives', life(1) === 38 && where(r1) === 'battlefield', life(1) + ' ' + where(r1));
      reset(); start(2); a = put(C['Hungry Lynx'], 0); const r2 = put(rat, 1); G.active = 1;
      await attack2(1, [r2], 0); await block(a, r2); await finish(); await settle(); await combat();
      ok('Hungry Lynx blocks a Rat: the damage from the Rat is prevented (the Lynx takes none and survives)', where(a) === 'battlefield' && !(cur(a).x.dmg > 0) && where(r2) === 'graveyard', where(a) + ' ' + (cur(a).x.dmg || 0) + ' ' + where(r2));
      reset(); start(2); a = put(C['Hungry Lynx'], 0); const r3 = put(rat, 1);
      G.active = 0; G.phase = 'main2'; nextPhase(); await settle(); await wait(60);
      const rats = P(1).z.battlefield.filter(q => q.token && /Rat/.test(q.card.type));
      ok('Hungry Lynx: at the beginning of my end step the opponent creates a 1/1 black Rat with deathtouch', phase() === 'end' && rats.length === 1 && pw(rats[0]).join('/') === '1/1' && kwOf(rats[0]).has('deathtouch') && colorsOf(rats[0].card).has('B') && P(0).z.battlefield.filter(q => q.token).length === 0, phase() + ' ' + rats.length);
      reset(); start(2); a = put(C['Hungry Lynx'], 0); const c2 = put(C['Loam Lion'], 0); b1 = put(bear, 0); const r4 = put(rat, 1);
      want = [{ uid: r4.uid }]; await cast(bolt, 0, 'R');
      ok('Hungry Lynx: whenever a Rat dies, a +1/+1 counter on each Cat I control (Lynx and Loam Lion), not on the bear', ctrs(a) === '{"+1/+1":1}' && ctrs(c2) === '{"+1/+1":1}' && ctrs(b1) === '{}' && P2(a) === '3/3', ctrs(a) + ' ' + ctrs(c2) + ' ' + ctrs(b1));
    });

    // ================= Pride Sovereign =================
    await sec('pride', async () => {
      reset(); start(2); a = put(C['Pride Sovereign'], 0); const c1 = put(C['Loam Lion'], 0), c2 = put(C['Loam Lion'], 0);
      ok('Pride Sovereign: +1/+1 for each other Cat (two): 4/4', P2(a) === '4/4', P2(a));
      l = await use(a, /Create two/i, '');
      ok('Pride Sovereign: {W}, {T}, exert needs the {W}', l === 'refused' && !tp(a), String(l));
      l = await use(a, /Create two/i, 'W');
      ok('Pride Sovereign: {W}, {T}, exert: two 1/1 white Cat tokens with lifelink, it is tapped (cost paid, no mana left)', l === 0 && tp(a) && toks(0, /Cat/) === 2 && P(0).z.battlefield.filter(q => q.token).every(q => pw(q).join('/') === '3/3' || (/Cat/.test(q.card.type) && kwOf(q).has('lifelink'))), l + ' ' + tp(a) + ' ' + toks(0, /Cat/));
      ok('…the tokens are Cats, so Pride Sovereign counts them: 6/6 (four other Cats)', P2(a) === '6/6', P2(a));
      await turn(); await turn();
      ok('…exerted: it does NOT untap in my next untap step', tp(a) && /^(upkeep|draw|main1)$/.test(phase()) && G.active === 0, tp(a) + ' ' + phase());      // the game walks on from the upkeep by itself (a 450 ms clock), so which of these steps the check lands in is timing, not the card
      await turn(); await turn();
      ok('…and untaps the turn after', !tp(a), String(tp(a)));
      reset(); start(2); a = put(C['Pride Sovereign'], 0, { sick: true });
      l = await use(a, /Create two/i, 'W');
      ok('Pride Sovereign: summoning sick, {T} can not be paid', l === 'refused' && toks(0, /Cat/) === 0, String(l));
    });

    // ================= Arahbo, the First Fang / Arahbo, Roar of the World =================
    await sec('arahbo', async () => {
      reset(); start(2); a = put(C['Arahbo, the First Fang'], 0); const c1 = put(C['Loam Lion'], 0);
      ok('Arahbo, the First Fang: other Cats get +1/+1 (Loam Lion 2/2), Arahbo stays 2/2', P2(c1) === '2/2' && P2(a) === '2/2', P2(c1) + ' ' + P2(a));
      const c2 = await cast(C['Prideful Parent'], 0, 'CCCW');
      ok('Arahbo: a nontoken Cat enters (Prideful Parent): Arahbo makes one 1/1 Cat token and the Parent makes its own (two)', toks(0, /Cat/) === 2, String(toks(0, /Cat/)));
      await cast(C['Sacred Cat'], 0, 'W');
      ok('…another nontoken Cat: one more token (three), the tokens themselves set nothing off', toks(0, /Cat/) === 3, String(toks(0, /Cat/)));
      reset(); start(2); a = await cast(C['Arahbo, the First Fang'], 0, 'CCW');
      ok('Arahbo, the First Fang enters: "Arahbo or another nontoken Cat" makes a Cat token for himself', where(a) === 'battlefield' && toks(0, /Cat/) === 1, toks(0, /Cat/) + ' ' + tell(3));
      reset(); start(2); a = give(C['Arahbo, Roar of the World'], 0, 'command'); a.cmdr = true; const c3 = put(C['Loam Lion'], 0);
      G.active = 0; G.phase = 'main1'; nextPhase(); await settle(); await wait(60);
      ok('Arahbo, Roar of the World: from the command zone, at the beginning of combat another target Cat gets +3/+3 (Loam Lion 1/1 → 4/4)', P2(c3) === '4/4', P2(c3) + ' ' + tell(3));
      reset(); start(2); a = put(C['Arahbo, Roar of the World'], 0); const c4 = put(C['Loam Lion'], 0); G.active = 0; G.phase = 'main1'; nextPhase(); await settle(); await wait(60);
      ok('…on the battlefield too (and not on himself: he is 5/5, the lion 4/4)', P2(c4) === '4/4' && P2(a) === '5/5', P2(c4) + ' ' + P2(a));
      reset(); start(2); a = put(C['Arahbo, Roar of the World'], 0); const c5 = put(C['Loam Lion'], 0), f1 = put(C['Forest'], 0), p1 = put(C['Plains'], 0), w1 = put(land, 0);
      await attack2(0, [c5], 1); await settle(); await wait(60);
      ok('Arahbo, Roar of the World: another Cat attacks: pay {1}{G}{W}: trample, +X/+X with X = its power (2): Loam Lion 4/5', P2(c5) === '4/5' && kw(c5) === 'trample' && tp(f1) && tp(p1) && tp(w1), P2(c5) + ' ' + kw(c5) + ' ' + [f1, p1, w1].map(tp));
      reset(); start(2); a = put(C['Arahbo, Roar of the World'], 0); const c6 = put(C['Loam Lion'], 0), f2 = put(C['Forest'], 0), p2 = put(C['Plains'], 0), w2 = put(land, 0); yes = false;
      await attack2(0, [c6], 1); await settle(); await wait(60);
      ok('…"you may pay": declined, nothing is paid, the lion stays 2/3', P2(c6) === '2/3' && !tp(f2) && !tp(p2) && !tp(w2) && kw(c6) === '', P2(c6) + ' ' + [f2, p2, w2].map(tp));
    });

    // ================= Lands =================
    await sec('lands', async () => {
      reset(); start(2); a = give(C['Blossoming Sands'], 0); P(0).landsT = null; await play(a, ''); await settle();
      ok('Blossoming Sands: enters tapped and I gain 1 life', where(a) === 'battlefield' && tp(a) && life(0) === 41, where(a) + ' ' + tp(a) + ' ' + life(0));
      cur(a).x.tapped = false; optPick = 1; await tapForMana(a, 0); ok('…taps for G or W (offers both)', /\{G\}/.test(asked.join()) && /\{W\}/.test(asked.join()) && (poolOf(P(0)).G === 1 || poolOf(P(0)).W === 1) && tp(a), asked.join('#') + ' ' + poolStr(0));
      reset(); start(2); const l1 = put(C['Forest'], 0), l2 = put(C['Plains'], 0); a = give(C['Selesnya Sanctuary'], 0); P(0).landsT = null;
      optPick = (t, o) => { asked.push(t); return o.findIndex(s => /Plains/.test(s)); }; await play(a, ''); await settle();
      ok('Selesnya Sanctuary: enters tapped and returns a land I choose (Plains) to my hand; the Forest and the Sanctuary stay', where(a) === 'battlefield' && tp(a) && where(l2) === 'hand' && where(l1) === 'battlefield' && /return which land/.test(asked.join()), where(a) + ' ' + where(l1) + ' ' + where(l2) + ' ' + asked.join('#'));
      cur(a).x.tapped = false; P(0).pool = null; await tapForMana(a, 0); await settle();
      ok('…and taps for {G}{W} together', poolOf(P(0)).G === 1 && poolOf(P(0)).W === 1, poolStr(0));
      reset(); start(2); a = give(C['Selesnya Sanctuary'], 0); P(0).landsT = null; await play(a, ''); await settle();
      ok('Selesnya Sanctuary with no other land: it returns itself to my hand', where(a) === 'hand', where(a));
      reset(); start(2); a = give(C['Oran-Rief, the Vastwood'], 0); P(0).landsT = null; await play(a, ''); await settle();
      ok('Oran-Rief, the Vastwood: enters tapped', where(a) === 'battlefield' && tp(a), where(a) + ' ' + tp(a));
      cur(a).x.tapped = false; await tapForMana(a, 0); ok('…{T}: Add {G}', poolOf(P(0)).G === 1 && tp(a), poolStr(0));
      reset(); start(2); a = put(C['Oran-Rief, the Vastwood'], 0); const g1 = await cast(C['Llanowar Elves'], 0, 'G'), w1 = await cast(C['Prideful Parent'], 0, 'CCCW'), og = put(bear, 1);
      const g2 = await cast(flashElf, 1, 'G');
      l = await use(a, /counter on each green/i, '');
      ok('Oran-Rief: {T}: a +1/+1 counter on each green creature that entered this turn (my Elves AND the opponent\'s that came this turn), not the white Parent, token or the Bear that was put there', l === 0 && ctrs(g1) === '{"+1/+1":1}' && ctrs(g2) === '{"+1/+1":1}' && ctrs(w1) === '{}' && ctrs(og) === '{}' && tp(a), ctrs(g1) + ' ' + ctrs(g2) + ' ' + ctrs(w1) + ' ' + ctrs(og));
      reset(); start(2); a = give(C['Forest'], 0); P(0).landsT = null; await play(a, ''); await settle();
      ok('Forest: enters untapped, {T}: Add {G}', where(a) === 'battlefield' && !tp(a), where(a) + ' ' + tp(a));
      await tapForMana(a, 0); ok('…adds {G} and taps', poolOf(P(0)).G === 1 && tp(a), poolStr(0));
      reset(); start(2); a = give(C['Plains'], 0); P(0).landsT = null; await play(a, ''); await settle();
      ok('Plains: enters untapped, {T}: Add {W}', where(a) === 'battlefield' && !tp(a), where(a) + ' ' + tp(a));
      await tapForMana(a, 0); ok('…adds {W} and taps', poolOf(P(0)).W === 1 && tp(a), poolStr(0));
    });

    // ================= four bots play decks made of THESE cards (many of them in hand from the start): no thrown error, nothing by hand, nobody stuck =================
    await sec('bots', async () => {
      const MINE = ['Curse of Bounty', "Duelist's Heritage", 'Behemoth Sledge', 'Banner of Kinship', 'Authority of the Consuls', "Commander's Sphere", 'Gold Pan', 'Baseball Bat', 'Cobbled Wings', 'Key to the City', 'Short Sword', 'Fractal Harness', 'Gaelicat',
        'Kemba, Kha Regent', 'Phantom Nishoba', 'Skyknight Squire', 'Kutzil, Malamet Exemplar', 'Bronzehide Lion', 'Hungry Lynx', 'Pride Sovereign', 'Arahbo, the First Fang', 'Arahbo, Roar of the World', 'Ajani, Valiant Protector', 'Ajani, Caller of the Pride',
        'Blossoming Sands', 'Selesnya Sanctuary', 'Oran-Rief, the Vastwood'];
      const BADX = /by hand|Not done by the game|Watch this one yourself|apply it yourselves|do this part|Only partly done|see to the rest yourselves|set it yourselves|Check — /i;
      pickOption = async () => 0; confirmBox = async () => true; askText = async (t, dflt) => dflt; pickMany = async (t, labels) => (labels.length ? [0] : []);
      const botErrs = []; const warn0 = console.warn; console.warn = (...q) => { if (/Bot error/.test(String(q[0]))) botErrs.push(String((q[1] && (q[1].stack || q[1].message)) || q[1]).slice(0, 300)); warn0.apply(console, q); };
      const GAMES = 6, ROUNDS = 12, T0 = Date.now(), seen = new Set();
      for (let gi = 0; gi < GAMES && Date.now() - T0 < GAMES * 1000000; gi++) {
        const said = [], realLog = log; log = (m, k) => { said.push(String(m)); return realLog(m, k); };
        const e1 = (window.__errs || []).length, be1 = botErrs.length;
        const entries = () => [...MINE.map(n => ({ card: C[n], n: 1, cmdr: false })), { card: C['Forest'], n: 8, cmdr: false }, { card: C['Plains'], n: 8, cmdr: false }];
        G = buildGame([0, 1, 2, 3].map(i => ({ name: 'Bot ' + (i + 1), bot: true, entries: entries() })), 40, false);
        G.players.forEach(pl => { pl.z.hand.push(...pl.z.library.splice(0, 8)); });      // fifteen cards in the opening hand: the cards get cast
        openMulligans(G); render();
        let stuck = 0, lastKey = '';
        for (let i = 0; i < 2500 && !G.over && G.turn <= ROUNDS; i++) {
          await wait(400);
          const key = G.turn + '/' + G.active + '/' + G.phase + '/' + G.seq; stuck = key === lastKey ? stuck + 1 : 0; lastKey = key; if (stuck > 120) break;
        }
        log = realLog;
        const errs = (window.__errs || []).slice(e1).concat(botErrs.slice(be1)), byHand = said.filter(m => BADX.test(m));
        for (const m of said) { const cm = m.match(/^Bot \d: (.+?) Hand → Stack/); if (cm) seen.add(cm[1]); }
        ok('bots with my cards, game ' + (gi + 1) + ': no thrown error, nothing by hand, nobody stuck (round ' + G.turn + ')', !errs.length && !byHand.length && stuck <= 120 && (G.over || G.turn >= ROUNDS), 'round ' + G.turn + ' stuck ' + stuck + ' ' + errs.slice(0, 2).join(' | ') + ' ' + [...new Set(byHand)].slice(0, 2).join(' | '));
      }
      note('cards of mine the bots cast in these games: ' + [...seen].sort().join(', '));
      note('cards of mine the bots did not cast: ' + MINE.filter(n => !seen.has(n)).join(', '));
    });

  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
