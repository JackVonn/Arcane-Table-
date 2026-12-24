// Soverpain deck, the creatures (agent 3): Sovereign Okinec Ahau, Adorned Pouncer, Feline Sovereign, Loam Lion, Wild Nacatl, Pridemalkin, Qasali Pridemage, Sacred Cat,
// King of the Pride, Steppe Lynx, Glittering Lynx, Raksha Golden Cub, Prideful Parent, Jazal Goldmane, Leonin Warleader, Taj-Nar Swordsmith, Kemba Kha Enduring,
// Trained Caracal, Regal Caracal: exact outcomes of every line of their real Oracle text (real cards, handed in by with-cards.sh; zones, counters, power/toughness,
// life, mana, who controls what; combat is really fought), plus "read in full" and a cast sweep with nothing left by hand.
//   bash with-cards.sh deck-sov-creatures.js 900000      (expects 193 checks, all PASS; on the page without p_sov3.py 20 of them FAIL)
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
    const NAMES = ["Sovereign Okinec Ahau", "Adorned Pouncer", "Feline Sovereign", "Loam Lion", "Wild Nacatl", "Pridemalkin", "Qasali Pridemage", "Sacred Cat", "King of the Pride", "Steppe Lynx", "Glittering Lynx", "Raksha Golden Cub", "Prideful Parent", "Jazal Goldmane", "Leonin Warleader", "Taj-Nar Swordsmith", "Kemba, Kha Enduring", "Trained Caracal", "Regal Caracal", "Grizzly Bears", "Llanowar Elves", "Forest", "Plains", "Mountain", "Island", "Lightning Bolt", "Enlarge", "Short Sword", "Gold Pan", "Behemoth Sledge", "Cobbled Wings", "Path to Exile", "Stomping Ground", "Cultivate", "Kodama's Reach", "Condemn", "Selesnya Sanctuary", "Kaheera, the Orphanguard", "Hydra's Growth", "Shelter", "Gods Willing", "Baseball Bat", "Sphere of Safety"];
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

    const sec = async (label, fn) => { try { await fn(); } catch (er) { out.push('FAIL ' + label + ' :: THREW ' + String(er && er.stack || er).slice(0, 500)); } };
    const reset = () => { yes = true; optPick = 0; many = []; want = []; text = '0'; asked = []; toasts = []; };
    const dog = mk('Test Dog', 'Creature — Dog', '{2}{R}', '', '3/2', 3);
    const wall1 = mk('Test Wall One', 'Creature — Wall', '{1}', '', '0/1', 1);
    const relic = mk('Test Relic', 'Artifact', '{2}', '', '', 2), relic2 = mk('Test Relic Two', 'Artifact', '{3}', '', '', 3), ench = mk('Test Oath', 'Enchantment', '{2}', '', '', 2);
    Cards.add([dog, wall1, relic, relic2, ench]);
    const pro = y => protections(findInst(y.uid).x, findInst(y.uid).p).map(s => String(s).toLowerCase());
    const KW = y => [...kwOf(y)].sort().join();
    let x0;
    const cat1 = C['Trained Caracal'];                         // a plain 1/1 Cat with lifelink

    // ============ Loam Lion ============
    await sec('Loam Lion', async () => {
      reset(); start(); a = put(C['Loam Lion'], 0);
      ok('Loam Lion with no Forest is 1/1', P2(a) === '1/1', P2(a));
      put(C['Forest'], 1); put(C['Plains'], 0); put(C['Mountain'], 0);
      ok("Loam Lion: an opponent's Forest and my other lands do not count: still 1/1", P2(a) === '1/1', P2(a));
      b = put(C['Forest'], 0); ok('Loam Lion: I control a Forest: +1/+2 = 2/3', P2(a) === '2/3', P2(a));
      moveInst(b.uid, 0, 'graveyard'); ok('Loam Lion: the Forest leaves: 1/1 again', P2(a) === '1/1', P2(a));
      c = put(C['Stomping Ground'], 0); ok('Loam Lion: a Mountain Forest (Stomping Ground) counts as a Forest: 2/3', P2(a) === '2/3', P2(a));
    });
    // ============ Wild Nacatl ============
    await sec('Wild Nacatl', async () => {
      reset(); start(); a = put(C['Wild Nacatl'], 0);
      ok('Wild Nacatl with no Mountain or Plains is 1/1', P2(a) === '1/1', P2(a));
      put(C['Mountain'], 1); put(C['Plains'], 1); put(C['Forest'], 0); ok("Wild Nacatl: an opponent's Mountain and Plains and my Forest do not count: 1/1", P2(a) === '1/1', P2(a));
      b = put(C['Mountain'], 0); ok('Wild Nacatl: my Mountain: +1/+1 = 2/2', P2(a) === '2/2', P2(a));
      c = put(C['Plains'], 0); ok('Wild Nacatl: my Mountain and my Plains: both lines: 3/3', P2(a) === '3/3', P2(a));
      moveInst(b.uid, 0, 'graveyard'); ok('Wild Nacatl: the Mountain leaves: 2/2 (the Plains line alone)', P2(a) === '2/2', P2(a));
      put(C['Mountain'], 0); moveInst(c.uid, 0, 'graveyard'); ok('Wild Nacatl: a Mountain and no Plains: 2/2', P2(a) === '2/2', P2(a));
      put(C['Stomping Ground'], 0); ok('Wild Nacatl: Stomping Ground is a Mountain (Mountain line twice is still one line): 2/2', P2(a) === '2/2', P2(a));
    });
    // ============ Feline Sovereign (the static lines) ============
    await sec('Feline Sovereign static', async () => {
      reset(); start(); a = put(C['Feline Sovereign'], 0); b = put(C['Wild Nacatl'], 0); c = put(bear, 0); d = put(C['Wild Nacatl'], 1);
      ok("Feline Sovereign 2/3 itself; my other Cat +1/+1 (2/2); a non-Cat and an opponent's Cat do not", P2(a) === '2/3' && P2(b) === '2/2' && P2(c) === '2/2' && P2(d) === '1/1', P2(a) + ' ' + P2(b) + ' ' + P2(c) + ' ' + P2(d));
      ok('…protection from Dogs: the other Cat has it, Feline Sovereign itself and the bear do not', pro(b).includes('dogs') && !pro(a).includes('dogs') && !pro(c).includes('dogs'), pro(a) + ' | ' + pro(b) + ' | ' + pro(c));
      e = put(dog, 1); ok("…a Dog cannot damage/block/target: protectedFrom says 'dogs' for the Dog against the Cat", !!protectedFrom(cur(b).x, 0, cur(e).x) && !protectedFrom(cur(c).x, 0, cur(e).x), protectedFrom(cur(b).x, 0, cur(e).x) + ' | ' + protectedFrom(cur(c).x, 0, cur(e).x));
      const f2 = put(C['Feline Sovereign'], 0); ok('a second Feline Sovereign: each gives the other +1/+1 (3/4) and Nacatl +2/+2 (3/3)', P2(a) === '3/4' && P2(f2) === '3/4' && P2(b) === '3/3', P2(a) + ' ' + P2(f2) + ' ' + P2(b));
    });
    // ============ King of the Pride ============
    await sec('King of the Pride', async () => {
      reset(); start(); a = put(C['King of the Pride'], 0); b = put(C['Wild Nacatl'], 0); c = put(bear, 0); d = put(C['Wild Nacatl'], 1);
      ok("King of the Pride 2/1; my other Cat +2/+1 (3/2); a non-Cat and an opponent's Cat do not", P2(a) === '2/1' && P2(b) === '3/2' && P2(c) === '2/2' && P2(d) === '1/1', P2(a) + ' ' + P2(b) + ' ' + P2(c) + ' ' + P2(d));
      const k2 = put(C['King of the Pride'], 0); ok('a second King: each other King +2/+1: 4/2, Nacatl 5/3', P2(a) === '4/2' && P2(k2) === '4/2' && P2(b) === '5/3', P2(a) + ' ' + P2(k2) + ' ' + P2(b));
      moveInst(k2.uid, 0, 'graveyard'); moveInst(a.uid, 0, 'graveyard'); ok('both Kings gone: Nacatl 1/1', P2(b) === '1/1', P2(b));
    });
    // ============ Regal Caracal ============
    await sec('Regal Caracal', async () => {
      reset(); start(); put(C['Wild Nacatl'], 1); b = put(bear, 0); l = await cast(C['Regal Caracal'], 0, 'CCCWW'); a = l;
      ok('Regal Caracal: costs {3}{W}{W}: on the battlefield, 3/3, itself no lifelink', where(a) === 'battlefield' && P2(a) === '3/3' && !kwOf(a).has('lifelink'), where(a) + ' ' + P2(a) + ' ' + KW(a));
      const tk = P(0).z.battlefield.filter(y => y.token && /Cat/.test(y.card.type));
      ok('…two 1/1 white Cat creature tokens with lifelink come along, each 2/2 with the anthem', tk.length === 2 && tk.every(y => P2(y) === '2/2' && kwOf(y).has('lifelink') && colorsOf(y.card).has('W') && colorsOf(y.card).size === 1), tk.map(y => P2(y) + ' ' + KW(y) + ' ' + y.card.type + ' ' + [...colorsOf(y.card)].join('')).join(' | '));
      ok('…the bear (not a Cat) gets nothing; an opponent\'s Cat gets nothing', P2(b) === '2/2' && !kwOf(b).has('lifelink') && P2(P(1).z.battlefield[0]) === '1/1' && !kwOf(P(1).z.battlefield[0]).has('lifelink'), P2(b) + ' ' + KW(b));
      c = put(C['Wild Nacatl'], 0); ok('…another Cat I put down gets +1/+1 and lifelink', P2(c) === '2/2' && kwOf(c).has('lifelink'), P2(c) + ' ' + KW(c));
      moveInst(a.uid, 0, 'graveyard'); ok('…Regal Caracal leaves: the Cats are 1/1 again with no lifelink (tokens keep their own lifelink)', P2(c) === '1/1' && !kwOf(c).has('lifelink') && P(0).z.battlefield.filter(y => y.token).every(y => P2(y) === '1/1' && kwOf(y).has('lifelink')), P2(c) + ' ' + KW(c));
    });
    // ============ Raksha Golden Cub ============
    await sec('Raksha Golden Cub', async () => {
      reset(); start(); a = put(C['Raksha Golden Cub'], 0); b = put(cat1, 0); c = put(bear, 0); d = put(cat1, 1);
      ok('Raksha Golden Cub unequipped: 3/4 vigilance, the Cat is 1/1 with no double strike', P2(a) === '3/4' && kwOf(a).has('vigilance') && P2(b) === '1/1' && !kwOf(b).has('double strike'), P2(a) + ' ' + KW(a) + ' | ' + P2(b) + ' ' + KW(b));
      const sw = put(C['Short Sword'], 0); want = [{ uid: b.uid }]; l = await use(sw, /equip/i, 'C'); 
      ok('…the Short Sword equipped to the other Cat: still nothing for the Cats (Raksha is not equipped): the Cat is 2/2, no double strike', cur(sw).x.att === b.uid && P2(b) === '2/2' && !kwOf(b).has('double strike') && P2(a) === '3/4', P2(b) + ' ' + KW(b) + ' ' + P2(a));
      want = [{ uid: a.uid }]; l = await use(sw, /equip/i, 'C');
      ok('…equipped to Raksha herself: Raksha 3/4 +1/+1 +2/+2 = 6/7 with double strike; the other Cat 1/1+2/+2 = 3/3 with double strike', cur(sw).x.att === a.uid && P2(a) === '6/7' && kwOf(a).has('double strike') && P2(b) === '3/3' && kwOf(b).has('double strike'), P2(a) + ' ' + KW(a) + ' | ' + P2(b) + ' ' + KW(b));
      ok("…the bear (not a Cat) and the opponent's Cat get nothing", P2(c) === '2/2' && !kwOf(c).has('double strike') && P2(d) === '1/1' && !kwOf(d).has('double strike'), P2(c) + ' ' + P2(d));
      moveInst(sw.uid, 0, 'graveyard'); ok('…the equipment leaves: back to 3/4 and 1/1, no double strike', P2(a) === '3/4' && P2(b) === '1/1' && !kwOf(b).has('double strike'), P2(a) + ' ' + P2(b));
    });
    // ============ Pridemalkin ============
    await sec('Pridemalkin', async () => {
      reset(); start(); b = put(bear, 0); c = put(bear, 1, { counters: { '+1/+1': 1 } }); want = [{ uid: b.uid }]; x0 = give(C['Pridemalkin'], 0); l = await play(x0, 'CCG'); a = P(0).z.battlefield.find(y => y.card.name === 'Pridemalkin');
      ok('Pridemalkin ({2}{G}): enters, the +1/+1 counter goes on the target bear (3/3), Pridemalkin stays 2/1; no mana left', !!a && ctrs(b) === '{"+1/+1":1}' && P2(b) === '3/3' && P2(a) === '2/1' && l === 0, (a ? P2(a) : 'not here') + ' ' + ctrs(b) + ' ' + l + ' ' + tell(3));
      ok('…the creature with the counter has trample; Pridemalkin (no counter) does not; an opponent\'s creature with a counter does not', kwOf(b).has('trample') && !kwOf(a).has('trample') && !kwOf(c).has('trample'), KW(b) + ' | ' + KW(a) + ' | ' + KW(c));
      moveInst(a.uid, 0, 'graveyard'); ok('…Pridemalkin leaves: no more trample', !kwOf(b).has('trample'), KW(b));
      reset(); start(); x0 = give(C['Pridemalkin'], 0); l = await play(x0, 'CCG'); a = P(0).z.battlefield.find(y => y.card.name === 'Pridemalkin');
      ok('Pridemalkin alone: it puts the counter on itself (3/2) and then has trample', !!a && ctrs(a) === '{"+1/+1":1}' && P2(a) === '3/2' && kwOf(a).has('trample'), (a ? ctrs(a) + P2(a) + KW(a) : 'not here') + ' ' + tell(3));
      reset(); start(); b = put(bear, 1); c = put(wall1, 0); want = [{ uid: b.uid }, { uid: c.uid }]; x0 = give(C['Pridemalkin'], 0); l = await play(x0, 'CCG'); a = P(0).z.battlefield.find(y => y.card.name === 'Pridemalkin');
      ok("Pridemalkin cannot put the counter on an opponent's creature: only my creatures are offered", ctrs(b) === '{}' && (ctrs(c) === '{"+1/+1":1}' || ctrs(a) === '{"+1/+1":1}'), ctrs(b) + ' ' + ctrs(c) + ' ' + ctrs(a));
    });
    // ============ Steppe Lynx ============
    await sec('Steppe Lynx', async () => {
      reset(); start(); a = put(C['Steppe Lynx'], 0); give(C['Plains'], 0, 'hand'); give(C['Forest'], 0, 'hand'); give(C['Plains'], 1, 'hand');
      ok('Steppe Lynx is 0/1', P2(a) === '0/1', P2(a));
      await play(P(0).z.hand[0], ''); await settle(); ok('Steppe Lynx: I play a land: +2/+2 until end of turn = 2/3', P2(a) === '2/3', P2(a) + ' ' + tell(3));
      P(0).landsPlayed = 0; await play(P(0).z.hand[0], ''); await settle(); ok('…a second land: another +2/+2 = 4/5 (landfall triggers every time)', P2(a) === '4/5', P2(a) + ' ' + tell(3));
      G.active = 1; P(1).landsPlayed = 0; await play(P(1).z.hand[0], ''); await settle(); ok("…an opponent's land does not trigger it", P2(a) === '4/5', P2(a));
      G.active = 0; endTurn(); await settle(); ok('…it wears off at the end of the turn: 0/1', P2(a) === '0/1', P2(a));
      reset(); start(); a = put(C['Steppe Lynx'], 0); give(C['Forest'], 0, 'library'); give(C['Plains'], 0, 'library'); await cast(C['Cultivate'], 0, 'CCG'); await settle();
      ok('Steppe Lynx: Cultivate puts one land onto the battlefield and one in my hand: one landfall (+2/+2 = 2/3)', P2(a) === '2/3', P2(a) + ' ' + tell(4));
    });
    // ---------- helpers for combat ----------
    let cands = [];
    { const pt1 = pickTarget; pickTarget = async (t, cs) => { cands.push(cs.map(q => q.k === 'player' ? 'p' + q.p : q.uid)); return pt1(t, cs); }; }
    const fight = async (ap, xs, def, blocks = []) => { await attack2(ap, xs, def); await settle(); for (const [bb, aa] of blocks) await block(bb, aa); await doAct('nextphase', def); await wait(50); await settle(); await finish(); await settle(); };
    const marked = y => { const f = findInst(y.uid); return f ? (f.x.dmg || 0) : -1; };
    const says = re => G.log.some(e => re.test(e.msg));
    const BADL = /by hand|Not done by the game|Watch this one yourself|apply it yourselves|do this part|Only partly done/i;
    const hand0 = () => G.log.filter(e => BADL.test(e.msg)).map(e => e.msg).join(' | ').slice(0, 300);

    // ============ Sovereign Okinec Ahau ============
    await sec('Okinec ward', async () => {
      reset(); start(); a = put(C['Sovereign Okinec Ahau'], 0);
      ok('Okinec is a 3/4 Cat Noble with ward {2}', P2(a) === '3/4' && /Cat Noble/.test(a.card.type) && cur(a).x.card.text.includes('Ward {2}'), P2(a));
      ok('Okinec has ward 2 (bonuses)', bonuses(cur(a).x, 0).ward === 2 || kwOf(a).has('ward'), 'ward ' + bonuses(cur(a).x, 0).ward + ' ' + KW(a));
      G.active = 1; b = give(C['Lightning Bolt'], 1); want = [{ uid: a.uid }]; P(1).pool = null; mana(1, 'R'); await playAny(findInst(b.uid)); await wait(60); await settle();
      ok('Okinec ward {2}: Lightning Bolt with only {R}: not paid, so Okinec takes nothing and the Bolt did not hit', marked(a) === 0 && (where(b) === 'hand' || where(b) === 'graveyard'), marked(a) + ' ' + where(b) + ' ' + tell(3));
      P(1).pool = null; if (where(b) === 'hand') { want = [{ uid: a.uid }]; yes = true; mana(1, 'RCC'); await playAny(findInst(b.uid)); await wait(60); await settle(); }
      ok('…with {R}{C}{C}: ward paid, Bolt resolves: 3 damage on Okinec (3/4 survives), no mana left', marked(a) === 3 && where(a) === 'battlefield' && left(1) === 0, marked(a) + ' left ' + left(1) + ' ' + where(b) + ' ' + tell(3));
    });
    await sec('Okinec attack trigger', async () => {
      let s, k;
      // 1. nothing is above its base power
      reset(); start(); a = put(C['Sovereign Okinec Ahau'], 0); b = put(bear, 0); await fight(0, [a], 1);
      ok('Okinec attacks with nothing pumped: no counters anywhere; 3/4 and 2/2', ctrs(a) === '{}' && ctrs(b) === '{}' && P2(a) === '3/4' && P2(b) === '2/2', ctrs(a) + ' ' + ctrs(b) + ' ' + hand0() + ' ' + tell(3));
      ok('…and Okinec dealt 3 to the player', life(1) === 37, life(1));
      // 2. King of the Pride: Okinec is 5/5 (base 3): two counters; the others are not above their base
      reset(); start(); a = put(C['Sovereign Okinec Ahau'], 0); k = put(C['King of the Pride'], 0); b = put(bear, 0); c = put(cat1, 0);
      ok('King of the Pride makes Okinec 5/5 and the other Cat 3/2', P2(a) === '5/5' && P2(c) === '3/2', P2(a) + ' ' + P2(c));
      await attack2(0, [a], 1); await settle();
      ok('Okinec attacks (5/5, base power 3): two +1/+1 counters on it (7/7); the King (2/1, at its base) and the bear get none', (ctrs(a) === '{"+1/+1":2}') && P2(a) === '7/7' && ctrs(k) === '{}' && ctrs(b) === '{}', ctrs(a) + ' ' + P2(a) + ' k ' + ctrs(k) + ' b ' + ctrs(b) + ' c ' + ctrs(c) + ' ' + hand0() + ' ' + tell(4));
      ok('…the other Cat (Trained Caracal, 1/1, now 3/2 from the King) has power 2 above its base: two counters too = 5/4', ctrs(c) === '{"+1/+1":2}' && P2(c) === '5/4', ctrs(c) + ' ' + P2(c));
      // 3. Enlarge on a creature that is not attacking: +7 over its base: seven counters; the opponent's pumped creature gets nothing
      reset(); start(); a = put(C['Sovereign Okinec Ahau'], 0); b = put(beast, 0); e = put(beast, 1); want = [{ uid: b.uid }]; await cast(C['Enlarge'], 0, 'CCCGG'); await settle();
      ok('Enlarge: the Beast is 11/11 until end of turn', P2(b) === '11/11', P2(b));
      await attack2(0, [a], 1); await settle();
      ok('Okinec attacks: the pumped Beast (not attacking) gets 7 counters (power 11, base 4); Okinec none', ctrs(b) === '{"+1/+1":7}' && ctrs(a) === '{}', ctrs(b) + ' ' + ctrs(a) + ' ' + hand0() + ' ' + tell(3));
      // 4. creatures with counters: counters are above the base power: the number of counters comes again
      reset(); start(); a = put(C['Sovereign Okinec Ahau'], 0); b = put(bear, 0, { counters: { '+1/+1': 2 } }); c = put(bear, 0, { counters: { '-1/-1': 1 } }); e = put(bear, 1, { counters: { '+1/+1': 3 } });
      await attack2(0, [a], 1); await settle();
      ok('Okinec attacks: a creature with two +1/+1 counters (4/4, base 2) gets two more (6/6); one with a -1/-1 counter nothing; the opponent\'s nothing', ctrs(b) === '{"+1/+1":4}' && P2(b) === '6/6' && ctrs(c) === '{"-1/-1":1}' && ctrs(e) === '{"+1/+1":3}', ctrs(b) + ' ' + ctrs(c) + ' ' + ctrs(e) + ' ' + hand0());
      // 5. equipment: +1/+1 from Short Sword = one counter; Okinec itself too
      reset(); start(); a = put(C['Sovereign Okinec Ahau'], 0); b = put(elf, 0); s = put(C['Short Sword'], 0); want = [{ uid: b.uid }]; await use(s, /equip/i, 'C'); await attack2(0, [a, b], 1); await settle();
      ok('Okinec and an equipped Llanowar Elves (Short Sword: 2/2 vs base 1) attack: the Elf gets one counter (3/3), Okinec none; one trigger (not two)', ctrs(b) === '{"+1/+1":1}' && P2(b) === '3/3' && ctrs(a) === '{}', ctrs(b) + ' ' + ctrs(a) + ' ' + tell(4));
      reset(); start(); a = put(C['Sovereign Okinec Ahau'], 0); s = put(C['Short Sword'], 0); want = [{ uid: a.uid }]; await use(s, /equip/i, 'C'); await attack2(0, [a], 1); await settle();
      ok('Okinec itself with a Short Sword (4/5, base 3): one counter on itself: 5/6', ctrs(a) === '{"+1/+1":1}' && P2(a) === '5/6', ctrs(a) + ' ' + P2(a));
      // 6. a second attack (next turn): the counters count again (counters above base power), doubling it
      await turn(); await turn(); await attack2(0, [a], 1); await settle();
      ok('…next turn it attacks again: power 5 (3 + Short Sword + the counter) is 2 over its base 3: two more counters (3 in all): 7/8', ctrs(a) === '{"+1/+1":3}' && P2(a) === '7/8', ctrs(a) + ' ' + P2(a));
      // 7. a base power that is set (not counters): "has base power" effects are the base
      reset(); start(); a = put(C['Sovereign Okinec Ahau'], 0); b = put(bear, 0, { bonT: [3, 3] }); await attack2(0, [a], 1); await settle();
      ok('a creature pumped until end of turn by +3/+3 (bear 5/5, base 2) gets 3 counters', ctrs(b) === '{"+1/+1":3}', ctrs(b) + ' ' + P2(b) + ' ' + hand0());
    });
    // ============ Adorned Pouncer / Sacred Cat ============
    await sec('Adorned Pouncer', async () => {
      reset(); start(); a = put(C['Adorned Pouncer'], 0); await fight(0, [a], 1);
      ok('Adorned Pouncer (1/1 double strike) unblocked: 1 first-strike damage + 1 regular damage = 2', life(1) === 38 && kwOf(a).has('double strike'), life(1) + ' ' + KW(a) + ' ' + tell(4));
      reset(); start(); a = put(C['Adorned Pouncer'], 0); b = put(bear, 1); await fight(0, [a], 1, [[b, a]]);
      ok('…blocked by a 2/2: 1 + 1 damage kills the bear, which dealt its 2 in the regular step: both die', where(b) === 'graveyard' && where(a) === 'graveyard', where(a) + ' ' + where(b) + ' ' + tell(5));
      reset(); start(); a = give(C['Adorned Pouncer'], 0, 'graveyard');
      l = await use(a, /eternalize/i, 'CCCWW'); const tk = P(0).z.battlefield.find(y => y.token && y.card.name === 'Adorned Pouncer');
      ok('Eternalize {3}{W}{W}: the card is exiled from the graveyard, no mana left, a token copy of Adorned Pouncer is on the battlefield', l === 0 && where(a) === 'exile' && !!tk && toks(0, /Pouncer/) === 1, l + ' ' + where(a) + ' ' + tell(3));
      ok('…the token is a 4/4 black Zombie Cat with no mana cost and double strike', !!tk && P2(tk) === '4/4' && [...colorsOf(tk.card)].join() === 'B' && /Zombie/.test(typeOf(tk)) && /\bCat\b/.test(typeOf(tk)) && (tk.card.cmc || 0) === 0 && !tk.card.mana && kwOf(tk).has('double strike'), tk ? P2(tk) + ' ' + [...colorsOf(tk.card)].join() + ' ' + typeOf(tk) + ' cmc ' + tk.card.cmc + ' mana ' + tk.card.mana + ' ' + KW(tk) : 'no token');
      reset(); start(); a = give(C['Adorned Pouncer'], 0, 'graveyard'); G.phase = 'attack'; l = await use(a, /eternalize/i, 'CCCWW');
      ok('Eternalize is a sorcery-speed ability: not in combat (the card stays in the graveyard, no mana spent)', where(a) === 'graveyard' && toks(0, /Pouncer/) === 0, String(l) + ' ' + where(a));
      reset(); start(); a = give(C['Adorned Pouncer'], 0, 'graveyard'); G.active = 1; l = await use(a, /eternalize/i, 'CCCWW');
      ok("…nor on an opponent's turn", where(a) === 'graveyard' && toks(0, /Pouncer/) === 0, String(l) + ' ' + where(a));
      reset(); start(); a = give(C['Adorned Pouncer'], 0, 'graveyard'); l = await use(a, /eternalize/i, 'CCCW');
      ok('…and not for less than {3}{W}{W}', where(a) === 'graveyard' && toks(0, /Pouncer/) === 0, String(l) + ' ' + where(a));
      reset(); start(); a = give(C['Adorned Pouncer'], 0, 'hand'); l = await use(a, /eternalize/i, 'CCCWW');
      ok('…and only from the graveyard (not from the hand)', where(a) === 'hand' && toks(0, /Pouncer/) === 0, String(l) + ' ' + where(a));
    });
    await sec('Sacred Cat', async () => {
      reset(); start(); a = put(C['Sacred Cat'], 0); await fight(0, [a], 1);
      ok('Sacred Cat (1/1 lifelink) unblocked: 1 damage, 1 life', life(1) === 39 && life(0) === 41, life(0) + ' ' + life(1));
      reset(); start(); a = give(C['Sacred Cat'], 0, 'graveyard'); l = await use(a, /embalm/i, 'W'); const tk = P(0).z.battlefield.find(y => y.token && y.card.name === 'Sacred Cat');
      ok('Embalm {W}: the card is exiled from the graveyard, no mana left, a token copy is on the battlefield', l === 0 && where(a) === 'exile' && !!tk, l + ' ' + where(a) + ' ' + tell(3));
      ok('…a white Zombie Cat with no mana cost, 1/1 with lifelink (not black, not 4/4)', !!tk && P2(tk) === '1/1' && [...colorsOf(tk.card)].join() === 'W' && /Zombie/.test(typeOf(tk)) && /\bCat\b/.test(typeOf(tk)) && !tk.card.mana && (tk.card.cmc || 0) === 0 && kwOf(tk).has('lifelink'), tk ? P2(tk) + ' ' + [...colorsOf(tk.card)].join() + ' ' + typeOf(tk) + ' ' + KW(tk) : 'no token');
      reset(); start(); a = give(C['Sacred Cat'], 0, 'graveyard'); G.phase = 'attack'; l = await use(a, /embalm/i, 'W');
      ok('Embalm only as a sorcery: not in combat', where(a) === 'graveyard', String(l) + ' ' + where(a));
      // the token has no embalm of its own and, when it dies, nothing returns
      reset(); start(); a = give(C['Sacred Cat'], 0, 'graveyard'); await use(a, /embalm/i, 'W'); const t2 = P(0).z.battlefield.find(y => y.token); moveInst(t2.uid, 0, 'graveyard'); await settle();
      ok('…when the token dies it is gone (a token ceases to exist); the exiled card is not back', toks(0, /Sacred/) === 0 && names(0, 'graveyard') === '' && where(a) === 'exile', names(0, 'graveyard') + ' ' + where(a));
    });
    // ============ Feline Sovereign: combat damage to a player ============
    await sec('Feline Sovereign combat', async () => {
      reset(); start(); a = put(C['Feline Sovereign'], 0); b = put(C['Wild Nacatl'], 0); const r1 = put(relic, 1), r2 = put(relic2, 1); want = [{ uid: r2.uid }]; cands = [];
      await fight(0, [a, b], 1);
      ok('Feline Sovereign + a Cat connect together (2 + 2 = 4 damage): the trigger fires once: only the chosen artifact is destroyed', life(1) === 36 && where(r2) === 'graveyard' && where(r1) === 'battlefield' && cands.length === 1, life(1) + ' ' + where(r1) + ' ' + where(r2) + ' prompts ' + cands.length + ' ' + tell(4));
      ok('…only artifacts and enchantments of the damaged player were offered', cands.length === 1 && cands[0].length === 2 && cands[0].includes(r1.uid) && cands[0].includes(r2.uid), JSON.stringify(cands));
      // a double striker: first-strike damage and regular damage are two combat damage events
      reset(); start(); a = put(C['Feline Sovereign'], 0); b = put(C['Adorned Pouncer'], 0); const q1 = put(relic, 1), q2 = put(relic2, 1), q3 = put(ench, 1); want = [{ uid: q1.uid }, { uid: q2.uid }]; cands = [];
      await fight(0, [b], 1);
      ok('A Cat with double strike hits twice (first-strike and regular damage): two triggers, two permanents destroyed, the third stays', where(q1) === 'graveyard' && where(q2) === 'graveyard' && where(q3) === 'battlefield' && cands.length === 2, where(q1) + ' ' + where(q2) + ' ' + where(q3) + ' prompts ' + cands.length + ' ' + tell(6));
      // Jazal Goldmane (first strike) and a Cat without it: two combat damage steps, two triggers
      reset(); start(); a = put(C['Feline Sovereign'], 0); b = put(C['Jazal Goldmane'], 0); const z1 = put(relic, 1), z2 = put(relic2, 1), z3 = put(ench, 1); want = [{ uid: z1.uid }, { uid: z2.uid }]; cands = [];
      await fight(0, [a, b], 1);
      ok('First strike and regular damage by different Cats (Jazal 5 first strike, the Sovereign 2): one trigger per damage step (two): two of the three are destroyed, 7 damage', where(z1) === 'graveyard' && where(z2) === 'graveyard' && where(z3) === 'battlefield' && cands.length === 2 && life(1) === 33, where(z1) + ' ' + where(z2) + ' ' + where(z3) + ' prompts ' + cands.length + ' life ' + life(1) + ' ' + tell(6));
      // a planeswalker is not a player
      reset(); start(); a = put(C['Feline Sovereign'], 0); const w0 = put(walker, 1); w0.counters.loyalty = 5; const z4 = put(relic, 1); want = [{ uid: z4.uid }]; cands = [];
      G.active = 0; G.viewHand = 0; G.phase = 'attack'; delete G.batk; await toggleAttack(a, 0, 'pw:' + w0.uid); nextPhase(); await wait(60); await settle(); await doAct('nextphase', 1); await wait(50); await settle(); await finish(); await settle();
      ok('A Cat that attacks a planeswalker deals damage to it (loyalty 5 → 3), not to a player: no trigger, the artifact stays', where(z4) === 'battlefield' && cands.length === 0 && w0.counters.loyalty === 3 && life(1) === 40, where(z4) + ' ' + cands.length + ' loyalty ' + w0.counters.loyalty + ' life ' + life(1) + ' ' + tell(4));
      // blocked: no damage to a player
      reset(); start(); a = put(C['Feline Sovereign'], 0); const w1 = put(wall1, 1), q4 = put(relic, 1); want = [{ uid: q4.uid }]; cands = [];
      await fight(0, [a], 1, [[w1, a]]);
      ok('The Cat is blocked (damage only to the wall): no trigger, the artifact stays', where(q4) === 'battlefield' && cands.length === 0 && life(1) === 40, where(q4) + ' ' + cands.length + ' ' + life(1));
      // an opponent's Cat, a non-Cat
      reset(); start(); a = put(C['Feline Sovereign'], 0); const o1 = put(C['Wild Nacatl'], 1), q5 = put(relic, 0); G.active = 1; want = [{ uid: q5.uid }]; cands = [];
      await fight(1, [o1], 0);
      ok("An opponent's Cat hitting me does not trigger my Feline Sovereign (and my artifact stays)", where(q5) === 'battlefield' && cands.length === 0, where(q5) + ' ' + cands.length);
      reset(); start(); a = put(C['Feline Sovereign'], 0); b = put(bear, 0); const q6 = put(relic, 1); want = [{ uid: q6.uid }]; cands = [];
      await fight(0, [b], 1);
      ok('A creature that is not a Cat deals the damage (the Feline Sovereign stays home): no trigger', where(q6) === 'battlefield' && cands.length === 0, where(q6) + ' ' + cands.length);
      // three players: only the damaged player's permanents
      reset(); start(3); a = put(C['Feline Sovereign'], 0); const x1 = put(relic, 1), x2 = put(relic2, 2); want = [{ uid: x2.uid }]; cands = [];
      await fight(0, [a], 1);
      ok("Three players: the Cat hits Bob: only Bob's artifact is a candidate and is destroyed; Cid's stays", where(x1) === 'graveyard' && where(x2) === 'battlefield', where(x1) + ' ' + where(x2) + ' ' + JSON.stringify(cands));
      reset(); start(); a = put(C['Feline Sovereign'], 0); await fight(0, [a], 1);
      ok('Nothing of theirs to destroy ("up to one"): damage is dealt, nothing hangs', life(1) === 38 && !stackItems().length, life(1) + ' ' + tell(3));
    });
    // ============ Protection from Dogs, in combat ============
    await sec('Feline Sovereign protection from Dogs', async () => {
      reset(); start(); a = put(C['Feline Sovereign'], 0); b = put(C['Wild Nacatl'], 0); e = put(dog, 1);
      await attack2(0, [b], 1); await settle(); const why = cantBlock(cur(e).x, 1, cur(b).x, 0);
      ok('The Cat (with protection from Dogs) cannot be blocked by a Dog', !!why, 'why: ' + why);
      reset(); start(); a = put(C['Feline Sovereign'], 0); b = put(C['Wild Nacatl'], 0); e = put(dog, 1); await fight(1, [e], 0, [[b, e]]);
      ok('A Dog attacks, the Cat blocks it: the Cat takes no damage (protection); the Dog (3/2) takes the Cat\'s 2 and dies', marked(b) === 0 && where(b) === 'battlefield' && where(e) === 'graveyard', marked(b) + ' ' + marked(e) + ' ' + where(e) + ' ' + tell(4));
      reset(); start(); a = put(C['Feline Sovereign'], 0); b = put(C['Wild Nacatl'], 0); e = put(C['Wild Nacatl'], 1); await fight(1, [e], 0, [[b, e]]);
      ok('A non-Dog (an opponent\'s Cat) blocked by my Cat deals damage: no protection against it (my 2/2 Cat takes 1, theirs 1/1 dies)', marked(b) === 1 && where(e) === 'graveyard', marked(b) + ' ' + where(e));
    });
    // ============ Qasali Pridemage ============
    await sec('Qasali Pridemage', async () => {
      reset(); start(); a = put(C['Qasali Pridemage'], 0); b = put(bear, 0); c = put(elf, 0);
      ok('Qasali Pridemage is a 2/2 Cat Wizard', P2(a) === '2/2' && /Cat Wizard/.test(typeOf(cur(a).x)), P2(a) + ' ' + typeOf(cur(a).x));
      await attack2(0, [b], 1); await settle();
      ok('Exalted: the bear attacks alone: +1/+1 until end of turn (3/3)', P2(b) === '3/3', P2(b) + ' ' + tell(3));
      await doAct('nextphase', 1); await wait(50); await settle(); await finish(); await settle();
      ok('…and it deals 3 damage', life(1) === 37, life(1));
      reset(); start(); a = put(C['Qasali Pridemage'], 0); b = put(bear, 0); c = put(elf, 0); await attack2(0, [b, c], 1); await settle();
      ok('Two creatures attack: no exalted bonus (bear 2/2, Elves 1/1)', P2(b) === '2/2' && P2(c) === '1/1', P2(b) + ' ' + P2(c));
      reset(); start(); a = put(C['Qasali Pridemage'], 0); await attack2(0, [a], 1); await settle();
      ok('Qasali Pridemage attacks alone: it gets its own exalted +1/+1 (3/3)', P2(a) === '3/3', P2(a));
      reset(); start(); a = put(C['Qasali Pridemage'], 0); d = put(C['Qasali Pridemage'], 0); b = put(bear, 0); await attack2(0, [b], 1); await settle();
      ok('Two exalted creatures: the bear attacking alone gets +1/+1 twice (4/4)', P2(b) === '4/4', P2(b) + ' ' + tell(4));
      reset(); start(); put(C['Qasali Pridemage'], 1); b = put(bear, 0); await attack2(0, [b], 1); await settle();
      ok("An opponent's exalted creature does not help my lone attacker (bear 2/2)", P2(b) === '2/2', P2(b));
      // {1}, Sacrifice: destroy target artifact or enchantment
      reset(); start(); a = put(C['Qasali Pridemage'], 0); const r1 = put(relic, 1), e1 = put(ench, 1), r0 = put(relic2, 0); b = put(bear, 1); want = [{ uid: e1.uid }]; cands = [];
      l = await use(a, /sacrifice/i, 'C');
      ok('{1}, Sacrifice: Qasali Pridemage goes to the graveyard, the targeted enchantment is destroyed, the artifact stays, no mana left', where(a) === 'graveyard' && where(e1) === 'graveyard' && where(r1) === 'battlefield' && l === 0, where(a) + ' ' + where(e1) + ' ' + where(r1) + ' left ' + l + ' ' + tell(4));
      ok('…any artifact or enchantment can be the target (mine too), no creature', cands[0] && [r1.uid, e1.uid, r0.uid].every(u => cands[0].includes(u)) && !cands[0].includes(b.uid) && !cands[0].includes(a.uid), JSON.stringify(cands));
      reset(); start(); a = put(C['Qasali Pridemage'], 0); r1.dmg = 0; const r2 = put(relic, 1); want = [{ uid: r2.uid }]; l = await use(a, /sacrifice/i, '');
      ok('With no {1} to pay: nothing happens, Pridemage stays', where(a) === 'battlefield' && where(r2) === 'battlefield', where(a) + ' ' + where(r2) + ' ' + l);
      reset(); start(); a = put(C['Qasali Pridemage'], 0); b = put(bear, 1); l = await use(a, /sacrifice/i, 'C');
      ok('With no artifact or enchantment anywhere there is no target: it is not sacrificed', where(a) === 'battlefield', where(a) + ' ' + l);
    });
    // ============ Prideful Parent ============
    await sec('Prideful Parent', async () => {
      reset(); start(); x0 = give(C['Prideful Parent'], 0); l = await play(x0, 'CCW'); a = x0; const tk = P(0).z.battlefield.filter(y => y.token);
      ok('Prideful Parent ({2}{W}): 2/2 vigilance; its ETB makes exactly one 1/1 white Cat token (no lifelink)', where(a) === 'battlefield' && l === 0 && P2(a) === '2/2' && kwOf(a).has('vigilance') && tk.length === 1 && P2(tk[0]) === '1/1' && /\bCat\b/.test(typeOf(tk[0])) && [...colorsOf(tk[0].card)].join() === 'W' && !kwOf(tk[0]).has('lifelink'), tk.map(y => P2(y) + typeOf(y) + KW(y)).join('|') + ' ' + l + ' ' + tell(3));
      cur(a).x.sick = false; await fight(0, [a], 1);
      ok('…it attacks and stays untapped (vigilance)', !cur(a).x.tapped && life(1) === 38, cur(a).x.tapped + ' ' + life(1));
    });
    // ============ Trained Caracal ============
    await sec('Trained Caracal', async () => {
      reset(); start(); a = put(C['Trained Caracal'], 0); await fight(0, [a], 1);
      ok('Trained Caracal (1/1 lifelink) hits a player: they lose 1, I gain 1', life(1) === 39 && life(0) === 41, life(0) + ' ' + life(1));
      reset(); start(); a = put(C['Trained Caracal'], 0); b = put(wall1, 1); await fight(0, [a], 1, [[b, a]]);
      ok('…blocked by a 0/1: it deals 1 damage to the creature and I gain 1 (lifelink works on creatures too)', life(0) === 41 && where(b) === 'graveyard', life(0) + ' ' + where(b));
    });
    // ============ Glittering Lynx ============
    await sec('Glittering Lynx', async () => {
      reset(); start(); a = put(C['Glittering Lynx'], 0); G.active = 1; b = give(C['Lightning Bolt'], 1); want = [{ uid: a.uid }]; P(1).pool = null; mana(1, 'R'); await playAny(findInst(b.uid)); await wait(60); await settle();
      ok('Glittering Lynx (1/1): Lightning Bolt: all damage to it is prevented: it lives with 0 damage', where(a) === 'battlefield' && marked(a) === 0 && where(b) === 'graveyard', where(a) + ' ' + marked(a) + ' ' + where(b) + ' ' + tell(3));
      reset(); start(); a = put(C['Glittering Lynx'], 0); b = put(beast, 1); await fight(1, [b], 0, [[a, b]]);
      ok('The Lynx blocks a 4/4 Beast: no damage to the Lynx; the Lynx deals its 1 to the Beast', where(a) === 'battlefield' && marked(a) === 0 && marked(b) === 1, where(a) + ' ' + marked(a) + ' ' + marked(b));
      // {2}: loses the prevention until end of turn; any player may activate
      reset(); start(); a = put(C['Glittering Lynx'], 0); l = await use(a, /loses/i, 'CC'); b = give(C['Lightning Bolt'], 1); want = [{ uid: a.uid }]; P(1).pool = null; mana(1, 'R'); await playAny(findInst(b.uid)); await wait(60); await settle();
      ok('{2} (its controller): the Lynx loses the prevention until end of turn: then a Bolt kills it', l === 0 && where(a) === 'graveyard', l + ' ' + where(a) + ' ' + tell(3));
      // any player may activate it: the opponent pays {2} from their own mana and the Lynx is hurt by their Bolt
      reset(); start(); a = put(C['Glittering Lynx'], 0); G.active = 1; const abs = abilitiesOf(cardNow(cur(a).x)), ia = abs.findIndex(q => q.anyone); P(1).pool = null; mana(1, 'CCR');
      ok('The ability says any player may activate it (read as anyone)', ia >= 0, JSON.stringify(abs.map(q => q.anyone)));
      await ctxExtraAct('x:aab:' + ia, findInst(a.uid)); await wait(60); await settle();
      ok('The opponent activates it with their own {2}: it resolves, they keep their {R}, I paid nothing', Object.values(P(1).pool || {}).reduce((q, v) => q + v, 0) === 1 && left(0) === 0, 'opp pool ' + JSON.stringify(P(1).pool) + ' ' + tell(3));
      b = give(C['Lightning Bolt'], 1); want = [{ uid: a.uid }]; await playAny(findInst(b.uid)); await wait(60); await settle();
      ok('…and now their Lightning Bolt kills the Lynx (it lost the prevention until end of turn)', where(a) === 'graveyard', where(a) + ' ' + tell(3));
      reset(); start(); a = put(C['Glittering Lynx'], 0); await use(a, /loses/i, 'CC'); await turn(); await turn(); b = give(C['Lightning Bolt'], 1); G.active = 1; want = [{ uid: a.uid }]; P(1).pool = null; mana(1, 'R'); await playAny(findInst(b.uid)); await wait(60); await settle();
      ok('…the next turn the prevention is back: a Bolt does nothing to it', where(a) === 'battlefield' && marked(a) === 0, where(a) + ' ' + marked(a) + ' ' + tell(3));
    });
    // ============ Jazal Goldmane ============
    await sec('Jazal Goldmane', async () => {
      reset(); start(); a = put(C['Jazal Goldmane'], 0); b = put(C['Wild Nacatl'], 0); c = put(bear, 0); d = put(elf, 0);
      ok('Jazal Goldmane is a 4/4 first striker', P2(a) === '4/4' && kwOf(a).has('first strike'), P2(a) + ' ' + KW(a));
      await attack2(0, [a, b, c], 1); await settle();
      l = await use(a, /attacking creatures/i, 'WWCCC');
      ok('{3}{W}{W}: three attackers: each attacking creature gets +3/+3 (Jazal 7/7, Nacatl 4/4, bear 5/5); the creature at home (Elves) nothing; no mana left', l === 0 && P2(a) === '7/7' && P2(b) === '4/4' && P2(c) === '5/5' && P2(d) === '1/1', l + ' ' + P2(a) + ' ' + P2(b) + ' ' + P2(c) + ' ' + P2(d) + ' ' + tell(3));
      l = await use(a, /attacking creatures/i, 'WWCCC');
      ok('…a second activation: +3/+3 again (10/10, 7/7, 8/8)', P2(a) === '10/10' && P2(b) === '7/7' && P2(c) === '8/8', P2(a) + ' ' + P2(b) + ' ' + P2(c));
      await doAct('nextphase', 1); await wait(50); await settle(); await finish(); await settle();
      ok('…all three connect: 10 + 7 + 8 = 25 damage', life(1) === 15, life(1) + ' ' + tell(4));
      reset(); start(); a = put(C['Jazal Goldmane'], 0); b = put(bear, 0); l = await use(a, /attacking creatures/i, 'WWCCC');
      ok('Outside combat X is 0: the mana is spent, nobody changes', l === 0 && P2(a) === '4/4' && P2(b) === '2/2', l + ' ' + P2(a) + ' ' + P2(b));
      reset(); start(); a = put(C['Jazal Goldmane'], 0); b = put(beast, 0); e = put(beast, 1); await attack2(0, [a], 1); await settle(); await block(e, a); await use(a, /attacking creatures/i, 'WWCCC');
      ok('Jazal attacks alone: X = 1 so +1/+1 (5/5); the blocking Beast of the opponent gets nothing', P2(a) === '5/5' && P2(e) === '4/4' && P2(b) === '4/4', P2(a) + ' ' + P2(e) + ' ' + P2(b));
      await doAct('nextphase', 1); await wait(50); await settle(); await finish(); await settle();
      ok('…first strike: Jazal (5 power) kills the 4/4 Beast before it strikes back: Jazal has no damage', where(e) === 'graveyard' && where(a) === 'battlefield' && marked(a) === 0, where(e) + ' ' + marked(a) + ' ' + tell(4));
    });
    // ============ Leonin Warleader ============
    await sec('Leonin Warleader', async () => {
      reset(); start(); a = put(C['Leonin Warleader'], 0); await attack2(0, [a], 1); await settle();
      const tks = P(0).z.battlefield.filter(y => y.token);
      ok('Leonin Warleader (4/4) attacks: two 1/1 white Cat tokens with lifelink, tapped and attacking the same player', tks.length === 2 && tks.every(y => P2(y) === '1/1' && y.tapped && y.atkP === a.atkP && a.atkP === 1 && kwOf(y).has('lifelink') && /\bCat\b/.test(typeOf(y)) && [...colorsOf(y.card)].join() === 'W'), tks.map(y => P2(y) + ' tapped ' + y.tapped + ' atk ' + y.atkP + ' ' + KW(y) + ' ' + typeOf(y)).join(' | ') + ' ' + hand0() + ' ' + tell(3));
      await doAct('nextphase', 1); await wait(50); await settle(); await finish(); await settle();
      ok('…they deal damage: 4 + 1 + 1 = 6 (40 → 34), the two lifelink Cats gain me 2 (42)', life(1) === 34 && life(0) === 42, life(0) + ' ' + life(1) + ' ' + tell(4));
      reset(); start(3); a = put(C['Leonin Warleader'], 0); await attack2(0, [a], 2); await settle();
      const t3 = P(0).z.battlefield.filter(y => y.token);
      ok('Three players, Warleader attacks Cid: the tokens attack Cid too (not Bob)', t3.length === 2 && t3.every(y => y.atkP === 2), t3.map(y => y.atkP).join());
      reset(); start(); a = put(C['Leonin Warleader'], 0); const w0 = put(walker, 1); w0.counters.loyalty = 9; G.active = 0; G.viewHand = 0; G.phase = 'attack'; delete G.batk; await toggleAttack(a, 0, 'pw:' + w0.uid); nextPhase(); await wait(60); await settle();
      const t4 = P(0).z.battlefield.filter(y => y.token);
      ok('Warleader attacks a planeswalker: the tokens attack that same planeswalker; after damage it is at 9 - 6 = 3 loyalty', t4.length === 2 && t4.every(y => y.atkPW === w0.uid), t4.map(y => y.atkPW + '/' + y.atkP).join() + ' ' + tell(3));
      await doAct('nextphase', 1); await wait(50); await settle(); await finish(); await settle();
      ok('…loyalty 3 and the player untouched (40)', w0.counters.loyalty === 3 && life(1) === 40, w0.counters.loyalty + ' ' + life(1));
      reset(); start(); a = put(C['Leonin Warleader'], 0); d = put(C['Qasali Pridemage'], 0); await attack2(0, [a], 1); await settle();
      ok('Exalted: Warleader attacks alone (the tokens come in later and do not count): 5/5', P2(a) === '5/5' && P(0).z.battlefield.filter(y => y.token).length === 2, P2(a) + ' ' + tell(5));
      reset(); start(); a = put(C['Leonin Warleader'], 0); d = put(C['Qasali Pridemage'], 0); b = put(bear, 0); await attack2(0, [a, b], 1); await settle();
      ok('Two attackers declared: no exalted', P2(a) === '4/4', P2(a));
    });
    // ============ Kemba, Kha Enduring ============
    await sec('Kemba, Kha Enduring', async () => {
      reset(); start(); b = put(bear, 0); const sw = put(C['Short Sword'], 0); want = [{ uid: b.uid }]; await use(sw, /equip/i, 'C');
      ok('(setup) the Short Sword is on the bear: 3/3', cur(sw).x.att === b.uid && P2(b) === '3/3', cur(sw).x.att + ' ' + P2(b));
      x0 = give(C['Kemba, Kha Enduring'], 0); want = [{ uid: sw.uid }]; l = await play(x0, 'CW'); a = x0;
      ok('Kemba ({1}{W}) enters: attach up to one target Equipment I control to it: the Sword moves from the bear to Kemba', where(a) === 'battlefield' && cur(sw).x.att === a.uid && l === 0, cur(sw).x.att + ' ' + where(a) + ' ' + l + ' ' + tell(4));
      ok('…Kemba is 2/2 +1/+1 (Sword) +1/+1 (equipped creatures I control get +1/+1) = 4/4; the unequipped bear is 2/2', P2(a) === '4/4' && P2(b) === '2/2', P2(a) + ' ' + P2(b));
      // another Cat enters
      c = give(cat1, 0); want = [{ uid: sw.uid }]; l = await play(c, 'W');
      ok('Another Cat (Trained Caracal) enters: the Sword is attached to it (Caracal 1/1+1+1 = 3/3, Kemba 2/2)', cur(sw).x.att === c.uid && P2(c) === '3/3' && P2(a) === '2/2', cur(sw).x.att + ' ' + P2(c) + ' ' + P2(a) + ' ' + tell(4));
      e = give(bear, 0); want = [{ uid: sw.uid }]; l = await play(e, 'CC');
      ok('A creature that is not a Cat enters: nothing moves', cur(sw).x.att === c.uid, cur(sw).x.att + ' ' + tell(3));
      // the activated ability: a 2/2 white Cat token, which is a Cat entering
      want = [{ uid: sw.uid }]; l = await use(a, /create a 2\/2/i, 'WWCCC'); const tk = P(0).z.battlefield.filter(y => y.token && /Cat/.test(y.card.type));
      ok('{3}{W}{W}: a 2/2 white Cat creature token; as a Cat entering it takes the Sword (2/2 +1 Sword +1 Kemba = 4/4)', l === 0 && tk.length === 1 && [...colorsOf(tk[0].card)].join() === 'W' && cur(sw).x.att === tk[0].uid && P2(tk[0]) === '4/4', l + ' ' + tk.map(y => P2(y) + ' ' + y.card.type).join() + ' sword on ' + cur(sw).x.att + ' ' + tell(4));
      // not an opponent's equipment
      reset(); start(); const osw = put(C['Short Sword'], 1); x0 = give(C['Kemba, Kha Enduring'], 0); want = [{ uid: osw.uid }]; cands = []; l = await play(x0, 'CW');
      ok("Only Equipment I control: an opponent's Short Sword is not a candidate and is not attached", cur(osw).x.att == null && (!cands.length || !cands[0].includes(osw.uid)), cur(osw).x.att + ' ' + JSON.stringify(cands));
      reset(); start(); x0 = give(C['Kemba, Kha Enduring'], 0); l = await play(x0, 'CW');
      ok('No Equipment at all: Kemba just enters, nothing hangs', where(x0) === 'battlefield' && !stackItems().length && !hand0(), where(x0) + ' ' + hand0() + ' ' + tell(3));
      // the static +1/+1
      reset(); start(); a = put(C['Kemba, Kha Enduring'], 0); b = put(bear, 0); const sw2 = put(C['Short Sword'], 0), esw = put(C['Short Sword'], 1); c = put(bear, 1); want = [{ uid: b.uid }]; await use(sw2, /equip/i, 'C'); cur(esw).x.att = c.uid;
      ok("Equipped creatures I control get +1/+1: my equipped bear 4/4; the opponent's equipped bear only 3/3; Kemba herself (not equipped) 2/2", P2(b) === '4/4' && P2(c) === '3/3' && P2(a) === '2/2', P2(b) + ' ' + P2(c) + ' ' + P2(a));
    });
    // ============ Taj-Nar Swordsmith ============
    await sec('Taj-Nar Swordsmith', async () => {
      const lib = () => P(0).z.library.map(y => y.card.name).join();
      reset(); start(); give(C['Short Sword'], 0, 'library'); give(C['Gold Pan'], 0, 'library'); give(C['Behemoth Sledge'], 0, 'library'); give(relic, 0, 'library'); text = '2'; yes = true; optPick = 0;
      x0 = give(C['Taj-Nar Swordsmith'], 0); l = await play(x0, 'CCCWCC'); a = x0;
      const bf = names(0, 'battlefield');
      const gotSS = /Short Sword/.test(bf), gotGP = /Gold Pan/.test(bf);
      ok('Taj-Nar Swordsmith ({3}{W}) enters; I pay {X} = {2}: exactly one Equipment with mana value 2 or less (Short Sword or Gold Pan) goes onto the battlefield; not the Behemoth Sledge (3), not the Test Relic (an artifact)', where(a) === 'battlefield' && l === 0 && (gotSS ? 1 : 0) + (gotGP ? 1 : 0) === 1 && !/Behemoth/.test(bf) && !/Test Relic/.test(bf), 'bf: ' + bf + ' left ' + l + ' asked ' + asked.join(' // ') + ' ' + tell(4));
      ok('…the others stay in the library (Behemoth Sledge, Test Relic, and the one that was not taken); the taken one is no longer there', /Behemoth Sledge/.test(lib()) && /Test Relic/.test(lib()) && gotSS === !/Short Sword/.test(lib()) && gotGP === !/Gold Pan/.test(lib()), lib().slice(0, 120));
      reset(); start(); give(C['Short Sword'], 0, 'library'); give(C['Gold Pan'], 0, 'library'); give(C['Behemoth Sledge'], 0, 'library'); text = '3'; yes = true; optPick = (t, o) => Math.max(0, o.findIndex(q => /Behemoth/.test(q)));
      x0 = give(C['Taj-Nar Swordsmith'], 0); l = await play(x0, 'CCCWCCC');
      ok('X = 3: the Behemoth Sledge can be found and chosen: it is on the battlefield; no mana left', /Behemoth Sledge/.test(names(0, 'battlefield')) && l === 0, names(0, 'battlefield') + ' left ' + l + ' asked ' + asked.join(' // ') + ' ' + tell(4));
      reset(); start(); give(C['Short Sword'], 0, 'library'); give(C['Gold Pan'], 0, 'library'); text = '0'; yes = true; optPick = 0;
      x0 = give(C['Taj-Nar Swordsmith'], 0); l = await play(x0, 'CCCW');
      ok('X = 0: nothing costs 0 mana value here, no Equipment comes (and the game does not hang)', where(x0) === 'battlefield' && !/Short Sword|Gold Pan/.test(names(0, 'battlefield')), names(0, 'battlefield') + ' ' + asked.join(' // ') + ' ' + tell(3));
      reset(); start(); give(C['Short Sword'], 0, 'library'); yes = false; text = '';
      x0 = give(C['Taj-Nar Swordsmith'], 0); l = await play(x0, 'CCCWC');
      ok('"You may pay {X}": I leave it blank (pay nothing): no Equipment, my extra {C} is still in the pool', where(x0) === 'battlefield' && l === 1 && !/Short Sword/.test(names(0, 'battlefield')), names(0, 'battlefield') + ' left ' + l + ' ' + tell(3));
      reset(); start(); give(C['Short Sword'], 0, 'library'); give(C['Gold Pan'], 0, 'library'); text = '2'; yes = true; optPick = (t, o) => Math.max(0, o.findIndex(q => /Gold Pan/.test(q)));
      x0 = give(C['Taj-Nar Swordsmith'], 0); l = await play(x0, 'CCCWCC');
      ok('Gold Pan (chosen) enters: its own enters-trigger makes a Treasure', /Gold Pan/.test(names(0, 'battlefield')) && toks(0, /Treasure/) === 1 && !/Short Sword/.test(names(0, 'battlefield')), names(0, 'battlefield') + ' ' + tell(5));
      reset(); start(); give(C['Baseball Bat'], 0, 'library'); give(C['Short Sword'], 0, 'library'); text = '2'; yes = true; b = put(bear, 0); want = [{ uid: b.uid }]; optPick = (t, o) => Math.max(0, o.findIndex(q => /Baseball Bat/.test(q)));
      x0 = give(C['Taj-Nar Swordsmith'], 0); l = await play(x0, 'CCCWCC'); const bat = P(0).z.battlefield.find(y => y.card.name === 'Baseball Bat');
      ok('Baseball Bat found with X = 2 enters the battlefield: its own "When this Equipment enters, attach it to target creature you control" happens (to the bear: 3/3)', !!bat && bat.att === b.uid && P2(b) === '3/3', (bat ? 'att ' + bat.att : 'no bat') + ' ' + P2(b) + ' ' + tell(4));
      reset(); start(); text = '2'; yes = true; x0 = give(C['Taj-Nar Swordsmith'], 0); l = await play(x0, 'CCCWCC');
      ok('No Equipment in the library: nothing found, nothing hangs', where(x0) === 'battlefield' && !hand0(), hand0() + ' ' + tell(3));
    });
    // ============ the rest of the combat outcomes ============
    await sec('combat outcomes', async () => {
      // Pridemalkin: trample from a +1/+1 counter, in combat
      reset(); start(); x0 = give(C['Pridemalkin'], 0); b = put(bear, 0); want = [{ uid: b.uid }]; await play(x0, 'CCG'); e = put(wall1, 1); await fight(0, [b], 1, [[e, b]]);
      ok('Pridemalkin: the bear with the counter (3/3, trample) is blocked by a 0/1: 1 damage to the wall, 2 trample through (life 38)', where(e) === 'graveyard' && life(1) === 38, where(e) + ' ' + life(1) + ' ' + tell(4));
      reset(); start(); c = put(bear, 0); x0 = give(C['Pridemalkin'], 0); want = [{ uid: P(0).z.battlefield[0].uid }]; await play(x0, 'CCG'); d = put(bear, 0); e = put(wall1, 1); await fight(0, [d], 1, [[e, d]]);
      ok('…a bear without a counter has no trample: blocked by the 0/1, nothing goes through (life 40)', life(1) === 40, life(1) + ' ' + kwOf(d).has('trample'));
      // Regal Caracal: lifelink given to the other Cats
      reset(); start(); put(C['Regal Caracal'], 0); b = put(C['Wild Nacatl'], 0); const b0 = life(0); G.active = 0; await fight(0, [b], 1);
      ok('Regal Caracal: another Cat (Wild Nacatl 2/2) hits a player: 2 damage and I gain 2 (lifelink given by the Caracal)', life(1) === 38 && life(0) === b0 + 2, life(0) + ' ' + life(1));
      // Raksha: vigilance, double strike when equipped
      reset(); start(); a = put(C['Raksha Golden Cub'], 0); const sw = put(C['Short Sword'], 0); want = [{ uid: a.uid }]; await use(sw, /equip/i, 'C'); await fight(0, [a], 1);
      ok('Raksha Golden Cub with a Short Sword (6/7 double strike) attacks: 12 damage, and she stays untapped (vigilance)', life(1) === 28 && !cur(a).x.tapped, life(1) + ' ' + cur(a).x.tapped);
      // Okinec and a creature whose power is a characteristic-defining ability: base power is that number
      const maro = mk('Test Maro', 'Creature — Elemental', '{2}{G}{G}', "Test Maro's power and toughness are each equal to the number of cards in your hand.", '*/*', 4);
      Cards.add([maro]);
      reset(); start(); a = put(C['Sovereign Okinec Ahau'], 0); give(bear, 0, 'hand'); give(bear, 0, 'hand'); give(bear, 0, 'hand'); b = put(maro, 0); await attack2(0, [a], 1); await settle();
      ok('A */* creature (3 cards in hand: 3/3): its power is its base power: no counters; Okinec none', P2(b) === '3/3' && ctrs(b) === '{}' && ctrs(a) === '{}', P2(b) + ' ' + ctrs(b) + ' ' + ctrs(a) + ' ' + hand0());
      reset(); start(); a = put(C['Sovereign Okinec Ahau'], 0); give(bear, 0, 'hand'); give(bear, 0, 'hand'); b = put(maro, 0); want = [{ uid: b.uid }]; await cast(C['Enlarge'], 0, 'CCCGG'); await attack2(0, [a], 1); await settle();
      ok('…and pumped by Enlarge (+7/+7: 9/9, base 2) it gets 7 counters', ctrs(b) === '{"+1/+1":7}', P2(b) + ' ' + ctrs(b) + ' ' + hand0());
      // Okinec does not trigger when it stays home
      reset(); start(); a = put(C['Sovereign Okinec Ahau'], 0); b = put(bear, 0, { counters: { '+1/+1': 2 } }); await attack2(0, [b], 1); await settle();
      ok('Okinec stays home while another creature attacks: no trigger, no new counters', ctrs(b) === '{"+1/+1":2}' && ctrs(a) === '{}', ctrs(b));
    });
    // ============ every line of every card of mine is read, and each is cast / used without anything left by hand ============
    await sec('read in full', async () => {
      const MINE = ['Sovereign Okinec Ahau', 'Adorned Pouncer', 'Feline Sovereign', 'Loam Lion', 'Wild Nacatl', 'Pridemalkin', 'Qasali Pridemage', 'Sacred Cat', 'King of the Pride', 'Steppe Lynx', 'Glittering Lynx', 'Raksha Golden Cub', 'Prideful Parent', 'Jazal Goldmane', 'Leonin Warleader', 'Taj-Nar Swordsmith', 'Kemba, Kha Enduring', 'Trained Caracal', 'Regal Caracal'];
      for (const n of MINE) { const u = unread(C[n]); ok(n + ' is read in full', u === '', u); }
      for (const n of MINE) {
        reset(); start(2); put(bear, 0); put(elf, 0); put(beast, 1); put(bear, 1); put(relic, 1); put(ench, 1); put(C['Short Sword'], 0); give(C['Gold Pan'], 0, 'library');
        const i0 = G.log.length, e0 = (window.__errs || []).length; text = '2'; const x = await cast(C[n], 0, POOL); await settle(); await wait(40);
        const said = G.log.slice(i0).map(en => en.msg), bad = said.filter(m => BADL.test(m)), errs = (window.__errs || []).length - e0;
        ok('cast sweep: ' + n + ' resolves, nothing left by hand', !bad.length && errs === 0 && where(x) === 'battlefield', where(x) + ' ' + bad.slice(0, 2).join(' | ') + (errs ? ' ERRORS ' + errs : ''));
      }
    });
    // ============ a crowded board: every layer at once, then Okinec ============
    await sec('crowded board', async () => {
      reset(); start(); put(C['Mountain'], 0); put(C['Plains'], 0); a = put(C['Wild Nacatl'], 0);
      ok('Wild Nacatl with a Mountain and a Plains: 3/3', P2(a) === '3/3', P2(a));
      const kp = put(C['King of the Pride'], 0); ok('+ King of the Pride (+2/+1 to other Cats): 5/4', P2(a) === '5/4' && P2(kp) === '2/1', P2(a) + ' ' + P2(kp));
      const fs = put(C['Feline Sovereign'], 0); ok('+ Feline Sovereign (+1/+1): Nacatl 6/5, King 3/2, Sovereign 4/4 (the King gives it +2/+1)', P2(a) === '6/5' && P2(kp) === '3/2' && P2(fs) === '4/4', P2(a) + ' ' + P2(kp) + ' ' + P2(fs));
      const rc = put(C['Regal Caracal'], 0); ok('+ Regal Caracal (+1/+1 and lifelink): Nacatl 7/6 with lifelink', P2(a) === '7/6' && kwOf(a).has('lifelink'), P2(a) + ' ' + KW(a));
      const sw = put(C['Short Sword'], 0); want = [{ uid: a.uid }]; await use(sw, /equip/i, 'C'); ok('+ Short Sword (+1/+1): 8/7', P2(a) === '8/7', P2(a));
      const km = put(C['Kemba, Kha Enduring'], 0); ok('+ Kemba (equipped creatures +1/+1): 9/8; Kemba herself 2/2 + King + Feline + Regal = 6/5', P2(a) === '9/8' && P2(km) === '6/5', P2(a) + ' ' + P2(km));
      cur(a).x.counters['+1/+1'] = 1; ok('+ a +1/+1 counter: 10/9', P2(a) === '10/9', P2(a));
      const ok0 = put(C['Sovereign Okinec Ahau'], 0); ok('Okinec herself: 3/4 + King (+2/+1) + Feline (+1/+1) + Regal (+1/+1) = 7/7', P2(ok0) === '7/7', P2(ok0));
      await attack2(0, [ok0], 1); await settle();
      const cc = y => (cur(y).x.counters['+1/+1'] || 0);
      ok('Okinec attacks: each creature gets counters equal to power minus base power: Nacatl 10 - 1 = 9 more (10 in all), Okinec 7 - 3 = 4, King 4 - 2 = 2, Sovereign 5 - 2 = 3, Regal Caracal 6 - 3 = 3, Kemba 6 - 2 = 4', cc(a) === 10 && cc(ok0) === 4 && cc(kp) === 2 && cc(fs) === 3 && cc(rc) === 3 && cc(km) === 4, [a, ok0, kp, fs, rc, km].map(y => y.card.name + ' ' + cc(y)).join(', ') + ' ' + hand0());
      ok('…and now Nacatl is 19/18, Okinec 11/11', P2(a) === '19/18' && P2(ok0) === '11/11', P2(a) + ' ' + P2(ok0));
    });
    await sec('Kemba once', async () => {
      reset(); start(); b = put(bear, 0); const s1 = put(C['Short Sword'], 0), s2 = put(C['Gold Pan'], 0); want = [{ uid: b.uid }]; await use(s1, /equip/i, 'C'); want = [{ uid: b.uid }]; await use(s2, /equip/i, 'C');
      ok('(setup) both Equipment on the bear: 2/2 +1 +1 = 4/4', cur(s1).x.att === b.uid && cur(s2).x.att === b.uid && P2(b) === '4/4', P2(b));
      x0 = give(C['Kemba, Kha Enduring'], 0); want = [{ uid: s2.uid }]; l = await play(x0, 'CW'); a = x0;
      ok('Kemba enters: ONE Equipment (the one I pick, Gold Pan) moves to her; the other stays on the bear', cur(s2).x.att === a.uid && cur(s1).x.att === b.uid, cur(s1).x.att + ' ' + cur(s2).x.att + ' ' + tell(4));
      ok('…exactly one trigger: bear 2/2 +1 Sword +1 (Kemba) = 4/4; Kemba 2/2 +1 Gold Pan +1 = 4/4', P2(b) === '4/4' && P2(a) === '4/4', P2(b) + ' ' + P2(a));
    });


  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
