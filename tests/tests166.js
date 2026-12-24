// @memory-storage
// Soverpain deck, three spells that had a line left "by hand" (or dropped): Brace for Impact ("For each 1 damage prevented this way, put a +1/+1 counter on that
// creature"), Coordinated Clobbering ("Tap one or two target untapped creatures you control. They each deal damage equal to their power to target creature an
// opponent controls": one target at least), Solidarity of Heroes ("Choose any number of target creatures. Double the number of +1/+1 counters on each of them", strive).
// The Oracle text of each card is embedded; stand-in creatures are named Test ….
//   bash run.sh tests166.js 300000   (expects 20 checks)
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const mk = (name, type, mana, text, pt, cmc, more) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: cmc || 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '', ...(more || {}) });
    const land = mk('Wastes', 'Basic Land', '', '{T}: Add {C}.');
    const bear = mk("Grizzly Bears", "Creature — Bear", "{1}{G}", "", "2/2", 2), elf = mk("Llanowar Elves", "Creature — Elf Druid", "{G}", "{T}: Add {G}.", "1/1", 1);
    const beast = mk("Test Beast", "Creature — Beast", "{3}{G}", "", "4/4", 4);
    const walker = mk("Test Walker", "Legendary Planeswalker — Test", "{2}{U}", "", "", 3, { loy: "3" });
    const C = {};
    C["Brace for Impact"] = mk("Brace for Impact", "Instant", "{4}{W}", "Prevent all damage that would be dealt to target multicolored creature this turn. For each 1 damage prevented this way, put a +1/+1 counter on that creature.", "", 5);
    C["Coordinated Clobbering"] = mk("Coordinated Clobbering", "Sorcery", "{G}", "Tap one or two target untapped creatures you control. They each deal damage equal to their power to target creature an opponent controls.", "", 1);
    C["Solidarity of Heroes"] = mk("Solidarity of Heroes", "Instant", "{1}{G}", "Strive — This spell costs {1}{G} more to cast for each target beyond the first.\nChoose any number of target creatures. Double the number of +1/+1 counters on each of them.", "", 2);
    C["Lightning Bolt"] = mk("Lightning Bolt", "Instant", "{R}", "Lightning Bolt deals 3 damage to any target.", "", 1);
    C["Kutzil, Malamet Exemplar"] = mk("Test Gold Cat", "Creature — Cat", "{G}{W}", "", "3/3", 2);
    C["Qasali Pridemage"] = mk("Test Gold Wizard", "Creature — Cat", "{G}{W}", "", "2/2", 2);
    C["Hungry Lynx"] = mk("Test Lynx", "Creature — Cat", "{1}{G}", "", "2/2", 2);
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
    const logFrom = (i0) => G.log.slice(i0).map(en => en.msg).join(' | ');
    const lib = (p, c, n = 1) => { for (let i = 0; i < n; i++) give(c, p, 'library'); };
    const gy = p => P(p).z.graveyard.map(q => q.card.name).join(',');
    const bf = p => P(p).z.battlefield.map(q => q.card.name + (q.tapped ? '(T)' : '')).join(',');
    const ex = p => P(p).z.exile.map(q => q.card.name).join(',');
    const lb = p => P(p).z.library.length;
    const hn = p => P(p).z.hand.map(q => q.card.name).join(',');
    const libN = p => P(p).z.library.map(q => q.card.name).join(',');
    pickTarget = async (t, cands) => { const w = want.shift(); if (w === null) return null; return cands.find(c => w && (w.p != null && c.k === 'player' ? c.p === w.p : c.uid === w.uid)) || cands[0]; };
    const E = ok;
    const cnt = (p, z, re) => P(p).z[z].filter(q => re.test(q.card.name)).length;
    const pickCol = col => (t, o) => /color/i.test(t) ? Math.max(0, o.findIndex(x => new RegExp(col, 'i').test(x))) : 0;
    const botOn = (i) => { G.players[i].bot = true; };
    const emptyLib = p => { P(p).z.library.length = 0; };

    const giant = mk('Test Giant', 'Creature — Giant', '{6}{G}', '', '7/7', 7); Cards.add([giant]);
    // ================= Brace for Impact =================
    await sec('brace', async () => {
      start(2); reset(); const mc = put(C['Kutzil, Malamet Exemplar'], 0), mono = put(bear, 0), att = put(beast, 1), att2 = put(bear, 1);
      await attack2(1, [att], 0);
      let seen = null; const pt0 = pickTarget; pickTarget = async (t, cands) => { seen = cands.map(c => c.uid); return cands.find(c => c.uid === mc.uid) || cands[0]; };
      const x = give(C['Brace for Impact'], 0); await play(x, 'CCCCW'); pickTarget = pt0;
      E('Brace for Impact: only a MULTICOLORED creature can be chosen', seen && seen.length === 1 && seen[0] === mc.uid, JSON.stringify(seen));
      await block(mc, att); await finish();
      E('Brace for Impact: the 4 damage is prevented and Kutzil gets exactly 4 +1/+1 counters', (cur(mc).x.dmg || 0) === 0 && cur(mc).x.counters['+1/+1'] === 4 && pw(mc).join('/') === '7/7', ctrs(mc) + ' dmg ' + cur(mc).x.dmg);
      E('Brace for Impact: Kutzil kept fighting: the attacker took its (new, not first-strike) damage back', (cur(att).x.dmg || 0) === 3 || where(att) === 'graveyard', 'att dmg ' + cur(att).x.dmg);
    });
    await sec('brace bolt', async () => {
      start(2); reset(); const mc = put(C['Qasali Pridemage'], 0); want = [{ uid: mc.uid }];
      await cast(C['Brace for Impact'], 0, 'CCCCW');
      want = [{ uid: mc.uid }]; await cast(C['Lightning Bolt'], 1, 'R');
      E('Brace for Impact: a Lightning Bolt (3) on it: prevented, three counters, it lives', (cur(mc).x.dmg || 0) === 0 && cur(mc).x.counters['+1/+1'] === 3 && where(mc) === 'battlefield', ctrs(mc));
      want = [{ uid: mc.uid }]; await cast(C['Lightning Bolt'], 1, 'R');
      E('Brace for Impact: a second source later the same turn: 3 more (6)', cur(mc).x.counters['+1/+1'] === 6, ctrs(mc));
      await turn();
      const c0 = cur(mc).x.counters['+1/+1']; want = [{ uid: mc.uid }]; await cast(C['Lightning Bolt'], 1, 'R');
      E('Brace for Impact: it only lasts this turn: next turn a Bolt hits (counters stay 6, 3 damage)', cur(mc).x.counters['+1/+1'] === c0 && cur(mc).x.dmg === 3, ctrs(mc) + ' dmg ' + cur(mc).x.dmg);
    });
    // ================= Coordinated Clobbering =================
    await sec('clob', async () => {
      start(2); reset(); const a1 = put(bear, 0), a2 = put(beast, 0), a3 = put(elf, 0, { tapped: true }), vic = put(dummy, 1), v2 = put(C['Hungry Lynx'], 1); const dm = u => cur(u).x.dmg || 0;
      let seen = []; const pt0 = pickTarget; let k = 0;
      pickTarget = async (t, cands) => { seen.push(cands.map(c => c.uid)); const w = want.shift(); if (w === null) return null; return cands.find(c => w && c.uid === w.uid) || cands[0]; };
      want = [{ uid: a1.uid }, { uid: a2.uid }, { uid: vic.uid }];
      const x = await cast(C['Coordinated Clobbering'], 0, 'G');
      pickTarget = pt0;
      E('Clobbering: only UNTAPPED creatures you control can be tapped (the tapped Elf is not offered)', seen[0] && !seen[0].includes(a3.uid) && seen[0].includes(a1.uid) && seen[0].includes(a2.uid), JSON.stringify(seen[0]));
      E('Clobbering: both chosen creatures are tapped', cur(a1).x.tapped && cur(a2).x.tapped);
      E('Clobbering: they EACH deal damage equal to their power (2 + 4) to the creature an opponent controls: 0/4 wall destroyed', where(vic) === 'graveyard', 'wall ' + where(vic) + ' dmg ' + dm(vic));
      E('Clobbering: the second target offered is a creature an OPPONENT controls', seen[2] && seen[2].includes(vic.uid) && seen[2].includes(v2.uid) && !seen[2].includes(a1.uid), JSON.stringify(seen[2]));
      E('Clobbering: nothing else was hit', dm(v2) === 0 && dm(a1) === 0 && dm(a2) === 0);
    });
    await sec('clob one', async () => {
      start(2); reset(); const a1 = put(bear, 0), a2 = put(beast, 0), vic = put(giant, 1);
      const v2 = put(C['Hungry Lynx'], 1);
      want = [{ uid: a2.uid }, null, { uid: v2.uid }];
      await cast(C['Coordinated Clobbering'], 0, 'G');
      E('Clobbering: with just ONE creature chosen: only it is tapped and only its power (4) is dealt: Lynx destroyed', cur(a2).x.tapped && !cur(a1).x.tapped && where(v2) === 'graveyard', 'lynx ' + where(v2));
      start(2); reset(); const b1 = put(bear, 0), v3 = put(C['Hungry Lynx'], 1), v4 = put(dummy, 1);
      want = [{ uid: b1.uid }, { uid: v4.uid }];
      await cast(C['Coordinated Clobbering'], 0, 'G');
      E('Clobbering: a 2-power creature deals 2: the 0/4 wall survives with 2 damage', where(v4) === 'battlefield' && cur(v4).x.dmg === 2 && where(v3) === 'battlefield', 'dmg ' + cur(v4).x.dmg);
    });
    await sec('clob none', async () => {
      start(2); reset(); const a3 = put(elf, 0, { tapped: true }), v = put(dummy, 1);
      const x = give(C['Coordinated Clobbering'], 0); const l = await play(x, 'G');
      E('Clobbering: with no untapped creature of yours it can\'t be cast (one or two targets are needed)', where(x) === 'hand' && l === 1, where(x) + ' left ' + l);
      start(2); reset(); const a4 = put(elf, 0); const x2 = give(C['Coordinated Clobbering'], 0); const l2 = await play(x2, 'G');
      E('Clobbering: with no creature of an opponent to hit it can\'t be cast either', where(x2) === 'hand' && l2 === 1, where(x2) + ' left ' + l2);
    });
    // ================= Solidarity of Heroes =================
    const solid = async (pool, picks) => {
      start(2); reset(); const a1 = put(bear, 0), a2 = put(elf, 0), a3 = put(beast, 0), o1 = put(C['Hungry Lynx'], 1);
      cur(a1).x.counters['+1/+1'] = 2; cur(a2).x.counters['+1/+1'] = 3; cur(o1).x.counters['+1/+1'] = 1; cur(a3).x.counters['+1/+1'] = 0;
      want = picks(a1, a2, a3, o1); const x = give(C['Solidarity of Heroes'], 0); const lft = await play(x, pool);
      return { a1, a2, a3, o1, lft, x };
    };
    await sec('solid 1', async () => {
      const r = await solid('CG', (a1) => [{ uid: a1.uid }, null]);
      E('Solidarity of Heroes: one target costs just {1}{G}; its +1/+1 counters double (2 -> 4)', cur(r.a1).x.counters['+1/+1'] === 4 && r.lft === 0 && where(r.x) === 'graveyard', ctrs(r.a1) + ' left ' + r.lft);
    });
    await sec('solid 3', async () => {
      const r = await solid('CCCGGG', (a1, a2, a3, o1) => [{ uid: a1.uid }, { uid: a2.uid }, { uid: o1.uid }, null]);
      E('Solidarity of Heroes: three targets (any creatures, an opponent\'s too) cost {1}{G} + 2 x {1}{G} = six mana', r.lft === 0 && where(r.x) === 'graveyard', 'left ' + r.lft);
      E('Solidarity of Heroes: each target doubles: 2 -> 4, 3 -> 6, the opponent\'s 1 -> 2; the creature not chosen keeps its', cur(r.a1).x.counters['+1/+1'] === 4 && cur(r.a2).x.counters['+1/+1'] === 6 && cur(r.o1).x.counters['+1/+1'] === 2 && !cur(r.a3).x.counters['+1/+1'], ctrs(r.a1) + ctrs(r.a2) + ctrs(r.o1) + ctrs(r.a3));
    });
    await sec('solid short', async () => {
      const r = await solid('CCGG', (a1, a2, a3, o1) => [{ uid: a1.uid }, { uid: a2.uid }, { uid: a3.uid }, null]);
      E('Solidarity of Heroes: not enough mana for three targets ({3}{G}{G}{G}): not cast, nothing doubled', where(r.x) === 'hand' && ctrs(r.a1).includes('"+1/+1":2'), where(r.x) + ' ' + ctrs(r.a1));
    });
    await sec('solid 0', async () => {
      const r = await solid('CG', (a1, a2, a3) => [{ uid: a3.uid }, null]);
      E('Solidarity of Heroes: a creature without +1/+1 counters stays without (0 doubled is 0)', !cur(r.a3).x.counters['+1/+1'] && where(r.x) === 'graveyard');
    });


  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
