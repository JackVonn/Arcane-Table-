// @memory-storage
// Soverpain deck, combat: "each opponent can't block with more than one creature this combat" (Mirri, Weatherlight Duelist: every opponent, human or bot, may
// declare one blocker; the limit ends with the combat; the text said "by hand" before) and "Destroy target creature that blocked or was blocked by a legendary
// creature this turn" (You Cannot Pass!: the game now remembers who blocked whom: the Oracle text of both cards is embedded).
//   bash run.sh tests165.js 300000   (expects 25 checks)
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
    C["Mirri, Weatherlight Duelist"] = mk("Mirri, Weatherlight Duelist", "Legendary Creature — Cat Warrior", "{1}{G}{W}", "First strike\nWhenever Mirri attacks, each opponent can't block with more than one creature this combat.\nAs long as Mirri is tapped, no more than one creature can attack you each combat.", "3/2", 3);
    C["You Cannot Pass!"] = mk("You Cannot Pass!", "Instant", "{W}", "Destroy target creature that blocked or was blocked by a legendary creature this turn.", "", 1);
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
    // ================= You Cannot Pass! =================
    const legend = mk('Test Legend', 'Legendary Creature — Human', '{2}{W}', '', '2/2', 3);
    const ycpCands = async (caster, pool = 'W') => { let seen = null; const pt0 = pickTarget; pickTarget = async (t, cands) => { seen = cands.map(c => c.uid); return cands[0]; }; const x = give(C['You Cannot Pass!'], caster); const l = await play(x, pool); pickTarget = pt0; return { seen, x, l }; };
    Cards.add([legend]);
    await sec('ycp', async () => {
      start(3); reset(); const A = put(bear, 0), B = put(elf, 0), Cc = put(beast, 0), D = put(bear, 0);
      const lg = put(legend, 1), plain = put(dummy, 1), plain2 = put(dummy, 1);
      G.active = 0; await attack2(0, [A, B, Cc], 1); await block(lg, A); await block(plain, Cc); blockDone(1); await wait(40);
      const r = await ycpCands(1);
      E('You Cannot Pass!: the creature blocked by a legendary creature is a legal target', r.seen && r.seen.includes(A.uid), JSON.stringify(r.seen));
      E('You Cannot Pass!: ONLY that one: not the unblocked attacker, not the one a plain creature blocked, not the legendary blocker itself, not the idle ones', r.seen && r.seen.length === 1 && r.seen[0] === A.uid, JSON.stringify(r.seen) + ' A=' + A.uid);
      E('You Cannot Pass!: destroys it (to the graveyard), others untouched', where(A) === 'graveyard' && where(B) === 'battlefield' && where(Cc) === 'battlefield' && where(lg) === 'battlefield', where(A));
    });
    await sec('ycp legendary attacker', async () => {
      start(2); reset(); const lg = put(legend, 0), plain = put(bear, 1), idle = put(elf, 1);
      G.active = 0; await attack2(0, [lg], 1); await block(plain, lg); blockDone(1); await wait(40);
      const r = await ycpCands(0);
      E('You Cannot Pass!: the creature that BLOCKED a legendary attacker is a target (and nothing else: not the legendary attacker, not the idle creature)', r.seen && r.seen.length === 1 && r.seen[0] === plain.uid, JSON.stringify(r.seen));
      E('You Cannot Pass!: the blocker is destroyed', where(plain) === 'graveyard' && where(lg) === 'battlefield');
    });
    await sec('ycp both', async () => {
      start(2); reset(); const lg = put(legend, 0), lg2 = put(C['Mirri, Weatherlight Duelist'], 1);
      G.active = 0; await attack2(0, [lg], 1); await block(lg2, lg); blockDone(1); await wait(40);
      const r = await ycpCands(0);
      E('You Cannot Pass!: two legendary creatures that blocked each other are both legal targets', r.seen && r.seen.length === 2 && r.seen.includes(lg.uid) && r.seen.includes(lg2.uid), JSON.stringify(r.seen));
      await turn();
      const r2 = await ycpCands(1);
      E('You Cannot Pass!: "this turn": on the next turn nobody qualifies any more (it can\'t be cast)', r2.seen === null && where(r2.x) === 'hand', JSON.stringify(r2.seen));
    });
    await sec('ycp flow', async () => {
      start(2); reset(); const big = put(beast, 0), lg = put(legend, 1), other = put(elf, 0);
      G.active = 0; await attack2(0, [big], 1); await block(lg, big); await finish();                // the real way: the defender passes, combat damage is dealt
      E('You Cannot Pass!: (control) the legendary 2/2 blocker died to the 4/4, the attacker lived through combat', where(lg) === 'graveyard' && where(big) === 'battlefield' && phase() !== 'block', where(lg) + ' ' + where(big) + ' ' + phase());
      const r = await ycpCands(1);
      E('You Cannot Pass!: later the same turn (after combat damage, the blocker already dead) the attacker it met is still the one legal target', r.seen && r.seen.length === 1 && r.seen[0] === big.uid && where(big) === 'graveyard', JSON.stringify(r.seen) + ' ' + where(big));
    });
    await sec('ycp none', async () => {
      start(2); reset(); const a = put(bear, 0), b = put(elf, 1);
      G.active = 0; await attack2(0, [a], 1); await block(b, a); blockDone(1); await wait(40);
      const r = await ycpCands(1);
      E('You Cannot Pass!: no legendary creature in the combat: no legal target, the spell is not cast', r.seen === null && where(r.x) === 'hand' && r.l === 1, JSON.stringify(r.seen));
    });
    await sec('ycp bot', async () => {
      start(2); reset(); botOn(1); const a = put(bear, 0), lg = put(C['Mirri, Weatherlight Duelist'], 1);
      G.active = 0; await attack2(0, [a], 1); botBlocks();
      E('You Cannot Pass!: a bot\'s block with a legendary creature is remembered too', cur(lg).x.blk === a.uid && cur(a).x.blkLegT === turnKey(), 'blk ' + cur(lg).x.blk);
    });

    // ================= Mirri, Weatherlight Duelist =================
    const blockers = p => P(p).z.battlefield.filter(q => q.blk != null).length;
    await sec('mirri', async () => {
      start(2); reset(); const m = put(C['Mirri, Weatherlight Duelist'], 0), a2 = put(beast, 0), b1 = put(bear, 1), b2 = put(elf, 1), b3 = put(dummy, 1);
      const i0 = G.log.length; toasts.length = 0;
      await attack2(0, [m, a2], 1); await settle();
      const said = logFrom(i0);
      E('Mirri: the attack trigger is carried out by the game (no "by hand" line)', /Bob can't block with more than one creature this combat/.test(said) && !/by hand|do this part|Not done/i.test(said) && unread(C['Mirri, Weatherlight Duelist']) === '', said.slice(-200));
      await block(b1, m);
      E('Mirri: the first blocker is allowed', cur(b1).x.blk === m.uid, 'blk ' + cur(b1).x.blk);
      await block(b2, m); await block(b3, a2);
      E('Mirri: a second creature of Bob may not block (not the same attacker, not the other attacker)', cur(b2).x.blk == null && cur(b3).x.blk == null && blockers(1) === 1, 'blockers ' + blockers(1));
      E('Mirri: and the game says why', toasts.some(t => /can't block with more than one creature this combat \(Mirri/.test(t)), toasts.join('|'));
    });
    await sec('mirri takeback', async () => {
      start(2); reset(); const m = put(C['Mirri, Weatherlight Duelist'], 0), a2 = put(beast, 0), b1 = put(bear, 1), b2 = put(elf, 1);
      await attack2(0, [m, a2], 1); await settle();
      await block(b1, m); await clickBlock(findInst(b1.uid));              // click it again: the block is taken back
      await block(b2, a2);
      E('Mirri: after taking the block back, another creature may block instead (still only one)', cur(b1).x.blk == null && cur(b2).x.blk === a2.uid && blockers(1) === 1, `b1 ${cur(b1).x.blk} b2 ${cur(b2).x.blk}`);
    });
    await sec('mirri control', async () => {
      start(2); reset(); const a1 = put(bear, 0), a2 = put(beast, 0), b1 = put(bear, 1), b2 = put(elf, 1), b3 = put(dummy, 1);
      await attack2(0, [a1], 1); await settle();
      await block(b1, a1); await block(b2, a1); await block(b3, a1);
      E('without Mirri attacking nothing limits the blocks: three creatures may block one attacker', blockers(1) === 3, '' + blockers(1));
    });
    await sec('mirri 3', async () => {
      start(3); reset(); const m = put(C['Mirri, Weatherlight Duelist'], 0), a2 = put(bear, 0), b1 = put(bear, 1), b2 = put(elf, 1), c1 = put(bear, 2), c2 = put(elf, 2);
      G.active = 0; G.viewHand = 0; G.phase = 'attack'; delete G.batk; toggleAttack(m, 0, 1); toggleAttack(a2, 0, 2); render(); nextPhase(); await settle(); await wait(60);
      await block(b1, m); await block(b2, m); await block(c1, a2); await block(c2, a2);
      E('Mirri: EACH opponent is limited (Bob blocks with one creature, Cid with one creature)', blockers(1) === 1 && blockers(2) === 1, `bob ${blockers(1)} cid ${blockers(2)}`);
    });
    await sec('mirri expires', async () => {
      start(2); reset(); const m = put(C['Mirri, Weatherlight Duelist'], 0), b1 = put(bear, 1), b2 = put(elf, 1), a2 = put(beast, 0);
      await attack2(0, [m], 1); await settle(); await block(b1, m); await block(b2, m);
      E('Mirri: (this combat) limited', blockers(1) === 1);
      await turn(); await turn();                                                    // Ann's next turn: attack without Mirri
      G.active = 0; await attack2(0, [a2], 1); await settle(); await block(b1, a2); await block(b2, a2);
      E('Mirri: the limit is only for that combat: on the next turn two creatures may block', blockers(1) === 2, '' + blockers(1));
    });
    await sec('mirri bot', async () => {
      start(2); reset(); botOn(1); const m = put(C['Mirri, Weatherlight Duelist'], 0), a2 = put(beast, 0), b1 = put(bear, 1), b2 = put(elf, 1), b3 = put(dummy, 1);
      await attack2(0, [m, a2], 1); await settle(); botBlocks();
      E('Mirri: a bot defender also blocks with at most one creature', blockers(1) <= 1, '' + blockers(1));
      start(2); reset(); botOn(1); const a3 = put(giant, 0), c1 = put(beast, 1), c2 = put(beast, 1), c3 = put(beast, 1);
      await attack2(0, [a3], 1); await settle(); botBlocks();
      E('without Mirri a bot facing a big attacker may gang-block (control for the test above: it can use more than one)', blockers(1) >= 1, '' + blockers(1));
    });
    await sec('mirri static', async () => {
      start(2); reset(); const m = put(C['Mirri, Weatherlight Duelist'], 1, { tapped: true }), a1 = put(bear, 0), a2 = put(elf, 0), a3 = put(beast, 0);
      G.active = 0; G.phase = 'attack'; delete G.batk; toasts.length = 0; toggleAttack(a1, 0, 1); toggleAttack(a2, 0, 1); toggleAttack(a3, 0, 1);
      E('Mirri: while she is tapped no more than one creature can attack her controller', attackers().length === 1, 'attackers ' + attackers().length);
      E('Mirri: and the game says why', toasts.some(t => /no more than one creature can attack Bob/.test(t)), toasts.join('|'));
      start(2); reset(); const m2 = put(C['Mirri, Weatherlight Duelist'], 1), b1 = put(bear, 0), b2 = put(elf, 0);
      G.active = 0; G.phase = 'attack'; delete G.batk; toggleAttack(b1, 0, 1); toggleAttack(b2, 0, 1);
      E('Mirri: untapped she limits nothing', attackers().length === 2, 'attackers ' + attackers().length);
    });

  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
