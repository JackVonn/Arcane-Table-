// @memory-storage
// Soverpain deck, "search your library for up to X … cards, where X is …": Oreskos Explorer (X = the number of players who control more lands than you; Plains
// cards into the hand) and Traverse the Outlands (X = the greatest power among creatures you control; basic lands onto the battlefield tapped). Both were "by hand".
// The Oracle text of both is embedded, and one more card of the same pattern ("where X is the number of creatures you control", into the hand) shows it is general.
//   bash run.sh tests167.js 300000   (expects 10 checks)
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
    C["Oreskos Explorer"] = mk("Oreskos Explorer", "Creature — Cat Scout", "{1}{W}", "When this creature enters, search your library for up to X Plains cards, where X is the number of players who control more lands than you. Reveal those cards, put them into your hand, then shuffle.", "2/2", 2);
    C["Traverse the Outlands"] = mk("Traverse the Outlands", "Sorcery", "{4}{G}", "Search your library for up to X basic land cards, where X is the greatest power among creatures you control. Put those cards onto the battlefield tapped, then shuffle.", "", 5);
    C["Forest"] = mk("Forest", "Basic Land — Forest", "", "({T}: Add {G}.)");
    C["Plains"] = mk("Plains", "Basic Land — Plains", "", "({T}: Add {W}.)");
    C["Selesnya Sanctuary"] = mk("Selesnya Sanctuary", "Land", "", "This land enters tapped.\n{T}: Add {G}{W}.");
    C['Test Growth'] = mk('Test Growth', 'Sorcery', '{2}{G}', "Search your library for up to X basic land cards, where X is the number of creatures you control. Reveal those cards, put them into your hand, then shuffle.", '', 3);
    Cards.add([C['Test Growth']]);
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
    // ================= Oreskos Explorer, Traverse the Outlands =================
    await sec('oreskos', async () => {
      start(3); reset(); emptyLib(0); lib(0, C['Plains'], 4); lib(0, C['Forest'], 2);
      for (let i = 0; i < 3; i++) put(land, 1); for (let i = 0; i < 2; i++) put(land, 2); put(land, 0);
      const L0 = lb(0), h0 = hand(0); const x = give(C['Oreskos Explorer'], 0); await play(x, 'CW');
      E('Oreskos Explorer: two players control more lands than me (3 and 2 against 1): two Plains cards go to my hand, revealed', hand(0) === h0 + 0 + 2 && hn(0) === 'Plains,Plains' && lb(0) === L0 - 2, hn(0) + ' lib ' + (lb(0) - L0));
      E('Oreskos Explorer: the Explorer itself is on the battlefield', where(x) === 'battlefield');
    });
    await sec('oreskos eq', async () => {
      start(3); reset(); emptyLib(0); lib(0, C['Plains'], 4);
      for (let i = 0; i < 3; i++) put(land, 1); for (let i = 0; i < 1; i++) put(land, 2); for (let i = 0; i < 2; i++) put(land, 0);
      const x = give(C['Oreskos Explorer'], 0); await play(x, 'CW');
      E('Oreskos Explorer: only ONE player controls more lands than me (3 > 2, but 1 < 2): one Plains', hn(0) === 'Plains', hn(0));
      start(3); reset(); emptyLib(0); lib(0, C['Plains'], 4); for (let i = 0; i < 3; i++) put(land, 1); for (let i = 0; i < 3; i++) put(land, 0); put(land, 2);
      const y = give(C['Oreskos Explorer'], 0); await play(y, 'CW');
      E('Oreskos Explorer: equal land counts do not count: nobody has more than me, nothing is found (it still shuffles)', hand(0) === 0 && lb(0) === 4, hn(0) + ' lib ' + lb(0));
    });
    await sec('oreskos few', async () => {
      start(2); reset(); emptyLib(0); lib(0, C['Plains'], 1); lib(0, C['Forest'], 2); for (let i = 0; i < 4; i++) put(land, 1);
      const x = give(C['Oreskos Explorer'], 0); await play(x, 'CW');
      E('Oreskos Explorer: up to 4 wanted, only one Plains in the library: that one only (Forests are not Plains)', hn(0) === 'Plains' && lb(0) === 2, hn(0) + ' lib ' + lb(0));
    });
    await sec('traverse', async () => {
      start(2); reset(); emptyLib(0); lib(0, C['Forest'], 5); lib(0, C['Selesnya Sanctuary'], 2); put(beast, 0); put(bear, 0);
      const L0 = lb(0); const x = give(C['Traverse the Outlands'], 0); const lft = await play(x, 'CCCCG');
      const fs = P(0).z.battlefield.filter(q => /Forest/.test(q.card.name));
      E('Traverse the Outlands: the greatest power among my creatures is 4: four basic lands onto the battlefield tapped', fs.length === 4 && fs.every(q => q.tapped) && lb(0) === L0 - 4 && lft === 0, fs.length + ' lib ' + lb(0));
      E('Traverse the Outlands: only basics (the Sanctuaries stay in the library)', P(0).z.library.filter(q => /Sanctuary/.test(q.card.name)).length === 2);
    });
    await sec('traverse 0', async () => {
      start(2); reset(); emptyLib(0); lib(0, C['Forest'], 3);
      const x = give(C['Traverse the Outlands'], 0); await play(x, 'CCCCG');
      E('Traverse the Outlands: no creature (power 0): nothing found, library untouched', P(0).z.battlefield.length === 0 && lb(0) === 3 && where(x) === 'graveyard');
      start(2); reset(); emptyLib(0); lib(0, C['Forest'], 2); put(giant, 0);
      const y = give(C['Traverse the Outlands'], 0); await play(y, 'CCCCG');
      E('Traverse the Outlands: power 7 but only 2 basics in the library: both come', P(0).z.battlefield.filter(q => /Forest/.test(q.card.name)).length === 2 && lb(0) === 0);
    });
    await sec('generic', async () => {
      start(2); reset(); emptyLib(0); lib(0, C['Forest'], 3); lib(0, C['Plains'], 3); put(bear, 0); put(elf, 0); put(beast, 0);
      const x = give(C['Test Growth'], 0); await play(x, 'CCG');
      E('another card of the pattern ("up to X basic land cards, where X is the number of creatures you control", into the hand): three of them', hand(0) === 3 && lb(0) === 3 && where(x) === 'graveyard', hn(0) + ' lib ' + lb(0));
    });

  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
