// @memory-storage
// Loyalty-ability cards of the new Tam, the Possibility deck, with the REAL Oracle text of each card (embedded below): Tomik, Sphere of Safety, Shalai, Liliana the Faultless, Brokers Ascendancy, Mutational Advantage.
// Every check is an exact outcome (counters, life, zone, who controls what) and no part may be left "by hand".
// Expected checks: 46   (bash run.sh tests152.js 300000)
window.__real = [{"id": "7d4b1d44-126e-4987-9a9f-f0f9627a09cb", "name": "Blasphemous Act", "type": "Sorcery", "mana": "{8}{R}", "cmc": 9, "text": "This spell costs {1} less to cast for each creature on the battlefield.\nBlasphemous Act deals 13 damage to each creature.", "pt": "", "loy": "", "ci": "R"}, {"id": "799de0f1-6bf2-4158-8a4f-bedc3d2f6578", "name": "Brokers Ascendancy", "type": "Enchantment", "mana": "{G}{W}{U}", "cmc": 3, "text": "At the beginning of your end step, put a +1/+1 counter on each creature you control and a loyalty counter on each planeswalker you control.", "pt": "", "loy": "", "ci": "GUW"}, {"id": "746d56ef-7ac5-403b-bca3-1cd267de97df", "name": "Elspeth, Knight-Errant", "type": "Legendary Planeswalker — Elspeth", "mana": "{2}{W}{W}", "cmc": 4, "text": "+1: Create a 1/1 white Soldier creature token.\n+1: Target creature gets +3/+3 and gains flying until end of turn.\n−8: You get an emblem with \"Artifacts, creatures, enchantments, and lands you control have indestructible.\"", "pt": "", "loy": "4", "ci": "W"}, {"id": "73a065e3-b530-4e62-ab3c-4f6f908184ec", "name": "Elspeth, Storm Slayer", "type": "Legendary Planeswalker — Elspeth", "mana": "{3}{W}{W}", "cmc": 5, "text": "If one or more tokens would be created under your control, twice that many of those tokens are created instead.\n+1: Create a 1/1 white Soldier creature token.\n0: Put a +1/+1 counter on each creature you control. Those creatures gain flying until your next turn.\n−3: Destroy target creature an opponent controls with mana value 3 or greater.", "pt": "", "loy": "5", "ci": "W"}, {"id": "08cf7ee6-ba30-42cd-a5b3-fd2fe7252f11", "name": "Garruk Wildspeaker", "type": "Legendary Planeswalker — Garruk", "mana": "{2}{G}{G}", "cmc": 4, "text": "+1: Untap two target lands.\n−1: Create a 3/3 green Beast creature token.\n−4: Creatures you control get +3/+3 and gain trample until end of turn.", "pt": "", "loy": "3", "ci": "G"}, {"id": "409f9b88-f03e-40b6-9883-68c14c37c0de", "name": "Grizzly Bears", "type": "Creature — Bear", "mana": "{1}{G}", "cmc": 2, "text": "", "pt": "2/2", "loy": "", "ci": "G"}, {"id": "7673784e-db4b-43a1-8d55-1bb9fc1e284f", "name": "Lightning Bolt", "type": "Instant", "mana": "{R}", "cmc": 1, "text": "Lightning Bolt deals 3 damage to any target.", "pt": "", "loy": "", "ci": "R"}, {"id": "70d8c400-87dc-4f15-808f-e54a95d779fc", "name": "Liliana the Faultless", "type": "Legendary Creature — Human Cleric", "mana": "{W}", "cmc": 1, "text": "Whenever another creature or planeswalker you control enters, you gain 1 life.\n{1}, {T}, Discard a card: Another target creature or planeswalker you control gains hexproof until end of turn.", "pt": "1/1", "loy": "", "ci": "W"}, {"id": "6a0b230b-d391-4998-a3f7-7b158a0ec2cd", "name": "Llanowar Elves", "type": "Creature — Elf Druid", "mana": "{G}", "cmc": 1, "text": "{T}: Add {G}.", "pt": "1/1", "loy": "", "ci": "G"}, {"id": "4a778448-bcdd-4294-a947-fcadbffaac56", "name": "Mutational Advantage", "type": "Instant", "mana": "{1}{G}{U}", "cmc": 3, "text": "Permanents you control with counters on them gain hexproof and indestructible until end of turn. Prevent all damage that would be dealt to those permanents this turn. Proliferate. (Choose any number of permanents and/or players, then give each another counter of each kind already there.)", "pt": "", "loy": "", "ci": "GU"}, {"id": "53876046-cdb8-4157-96cd-7832d3ad2549", "name": "Shalai, Voice of Plenty", "type": "Legendary Creature — Angel", "mana": "{3}{W}", "cmc": 4, "text": "Flying\nYou, planeswalkers you control, and other creatures you control have hexproof.\n{4}{G}{G}: Put a +1/+1 counter on each creature you control.", "pt": "3/4", "loy": "", "ci": "GW"}, {"id": "5c4e3031-ffc2-4d4d-a9f9-e85820059315", "name": "Sphere of Safety", "type": "Enchantment", "mana": "{4}{W}", "cmc": 5, "text": "Creatures can't attack you or planeswalkers you control unless their controller pays {X} for each of those creatures, where X is the number of enchantments you control.", "pt": "", "loy": "", "ci": "W"}, {"id": "7ca95235-6e54-4ff8-bc2e-6a3d483ff007", "name": "Tomik, Orzhov Lawmage", "type": "Legendary Creature — Human Advisor", "mana": "{1}{W}", "cmc": 2, "text": "Flying\nPlaneswalkers you control have \"No more than one creature can attack this planeswalker each combat.\"\n{T}: Target creature with a +1/+1 counter on it gains flying until end of turn.", "pt": "2/1", "loy": "", "ci": "W"}];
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
    const NAMES = ["Blasphemous Act", "Brokers Ascendancy", "Elspeth, Knight-Errant", "Elspeth, Storm Slayer", "Garruk Wildspeaker", "Liliana the Faultless", "Mutational Advantage", "Shalai, Voice of Plenty", "Sphere of Safety", "Tomik, Orzhov Lawmage"];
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
