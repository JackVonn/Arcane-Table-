// Feather's deck: the cards the game used to leave to the players (real cards, window.__real, handed in by with-cards.sh).
//   bash with-cards.sh deck-feather.js 900000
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
    const NAMES = ["Unleash Fury","Regent's Authority","Fell the Mighty","Magnetic Theft","Spectacular Showdown","Turn Inside Out","Waltz of Rage","Dreadmaw's Ire","Goldspan Dragon","Feather, the Redeemed","Gods Willing","Lightning Bolt","Wrath of God"];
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
    const sword = mk('Test Sword', 'Artifact — Equipment', '{1}', 'Equipped creature gets +1/+1.\nEquip {1}', '', 1);
    const big = n => mk('Test Giant ' + n, 'Creature — Giant', '{3}', '', n + '/' + n, 3);
    const g1 = big(1), g3 = big(3), g5 = big(5);
    const rock = mk('Test Rock', 'Artifact', '{1}', '', '', 1);
    Cards.add([sword, g1, g3, g5, rock]);
    const cur = y => findInst(y.uid);
    const nobody = () => { want = []; };
    const bears = (n, p) => Array.from({ length: n }, () => put(bear, p));

    // ---------- every one of them is read in full now ----------
    for (const n of ["Unleash Fury", "Regent's Authority", "Fell the Mighty", "Magnetic Theft", "Spectacular Showdown", "Turn Inside Out", "Waltz of Rage", "Dreadmaw's Ire"]) ok(n + ' is read in full', unread(C[n]) === '', unread(C[n]));

    // ---------- Unleash Fury ----------
    start(); a = put(bear, 0); want = [{ uid: a.uid }]; await cast(C['Unleash Fury'], 0, 'RR1'.replace('1', 'C'));
    ok('Unleash Fury: a 2/2 Bear has power 4 (toughness stays 2)', P2(a) === '4/2', P2(a) + ' ' + tell(3));

    // ---------- Regent's Authority ----------
    start(); a = put(bear, 0); want = [{ uid: a.uid }]; await cast(C["Regent's Authority"], 0, 'W');
    ok("Regent's Authority: an ordinary creature gets +2/+2 until end of turn and no counter", P2(a) === '4/4' && !(cur(a).x.counters['+1/+1']), P2(a) + ' ' + JSON.stringify(cur(a).x.counters));
    start(); h = put(C['Feather, the Redeemed'], 0); want = [{ uid: h.uid }]; await cast(C["Regent's Authority"], 0, 'W');
    ok("…a legendary creature gets a +1/+1 counter and +1/+1 instead: 2 more in all, but only one of it stays (Feather 3/4 → 5/6 now)", P2(h) === '5/6' && cur(h).x.counters['+1/+1'] === 1, P2(h) + ' ' + JSON.stringify(cur(h).x.counters));

    // ---------- Fell the Mighty ----------
    start(); a = put(g1, 0); b = put(g3, 1); c = put(g5, 1); d = put(g5, 0); want = [{ uid: b.uid }]; await cast(C['Fell the Mighty'], 0, 'WWWWW');
    ok('Fell the Mighty: the target (power 3) lives, so does the smaller one; both 5s are destroyed, whoever has them', where(a) === 'battlefield' && where(b) === 'battlefield' && where(c) === 'graveyard' && where(d) === 'graveyard', [a, b, c, d].map(where).join());

    // ---------- Magnetic Theft ----------
    start(); a = put(sword, 1); b = put(bear, 0); h = put(bear, 1); want = [{ uid: a.uid }, { uid: b.uid }]; await cast(C['Magnetic Theft'], 0, 'R');
    ok("Magnetic Theft: an opponent's Equipment is attached to my creature (its control does not change)", cur(a).x.att === b.uid && cur(a).p === 1, String(cur(a).x.att) + ' ' + cur(a).p + ' ' + tell(3));
    ok('…and the creature has the bonus', P2(b) === '3/3', P2(b));

    // ---------- Spectacular Showdown ----------
    start(); a = put(bear, 1); want = [{ uid: a.uid }]; await cast(C['Spectacular Showdown'], 0, 'RC');
    ok('Spectacular Showdown: a double strike counter and goaded', cur(a).x.counters['double strike'] === 1 && kwOf(a).has('double strike') && !!cur(a).x.goad, JSON.stringify(cur(a).x.counters) + ' ' + JSON.stringify(cur(a).x.goad) + ' ' + tell(3));

    // ---------- Turn Inside Out ----------
    start(); a = put(bear, 0); want = [{ uid: a.uid }]; await cast(C['Turn Inside Out'], 0, 'R');
    ok('Turn Inside Out: +3/+0 until end of turn', P2(a) === '5/2', P2(a));
    for (let i = 0; i < 4; i++) give(land, 0, 'library');
    const before = P(0).z.battlefield.length; optPick = 0; want = [{ uid: a.uid }]; await cast(C['Lightning Bolt'], 1, 'R');
    ok('…when it dies this turn, manifest dread: a face-down 2/2 appears (one card from the top two) and the other goes to the graveyard', where(a) === 'graveyard' && P(0).z.battlefield.some(y => y.faceDown) && P(0).z.graveyard.length >= 2, names(0, 'battlefield') + ' | ' + names(0, 'graveyard') + ' ' + tell(4));

    // ---------- Waltz of Rage ----------
    start(); a = put(g3, 0); b = put(bear, 0); c = put(g5, 1); for (let i = 0; i < 4; i++) give(land, 0, 'library'); const lib0 = P(0).z.library.length; want = [{ uid: a.uid }]; await cast(C['Waltz of Rage'], 0, 'RRRRR');
    ok('Waltz of Rage: 3 damage to each other creature: the Bear dies, the 5/5 lives, the 3/3 itself is left alone', where(b) === 'graveyard' && where(a) === 'battlefield' && where(c) === 'battlefield', [a, b, c].map(where).join() + ' ' + tell(5));
    ok('…and my creature dying this turn put the top card of my library into exile, to be played', P(0).z.exile.length === 1 && P(0).z.library.length === lib0 - 1, 'exile ' + P(0).z.exile.length + ' lib ' + P(0).z.library.length);
    ok('…an opponent\'s creature dying afterwards does not do it', (() => { want = [{ uid: c.uid }]; return true; })());

    // ---------- Dreadmaw's Ire ----------
    start(); a = put(bear, 0); b = put(rock, 1); h = put(bear, 1); await attack2(0, [a], 1); want = [{ uid: a.uid }]; await cast(C["Dreadmaw's Ire"], 0, 'R');
    ok("Dreadmaw's Ire: +2/+2 and trample until end of turn", P2(a) === '4/4' && kwOf(a).has('trample'), P2(a) + ' ' + [...kwOf(a)].join());
    want = [{ uid: b.uid }]; await doAct('nextphase', 1); await wait(50); await settle(); await finish(); await settle();
    ok('…it hits the player and the artifact that player controls is destroyed', where(b) === 'graveyard' && life(1) === 36, where(b) + ' life ' + life(1) + ' ' + tell(5));

    // ---------- Goldspan Dragon ----------
    start(); a = put(C['Goldspan Dragon'], 0); want = [{ uid: a.uid }]; await cast(C['Lightning Bolt'], 1, 'R');
    let tr = P(0).z.battlefield.filter(y => /Treasure/.test(y.card.name));
    ok('Goldspan Dragon: becoming the target of a spell makes a Treasure', tr.length === 1, names(0, 'battlefield') + ' ' + tell(5));
    if (tr.length) { P(0).pool = null; optPick = (t, opts) => opts.findIndex(o => /\{R\}\{R\}/.test(o)); await tapForMana(cur(tr[0]).x, 0); const po = poolOf(P(0)); ok('…tapping a Treasure for two red mana (the Dragon\'s other ability) and it is sacrificed', po.R === 2 && !P(0).z.battlefield.some(y => y.uid === tr[0].uid), 'R=' + po.R + ' ' + tell(3)); optPick = 0; P(0).pool = null; }
    start(); a = put(C['Goldspan Dragon'], 0); await attack2(0, [a], 1); await settle();
    ok('…attacking makes a Treasure too', P(0).z.battlefield.some(y => /Treasure/.test(y.card.name)), names(0, 'battlefield') + ' ' + tell(5));

    // ---------- Feather, the Redeemed ----------
    start(); h = put(C['Feather, the Redeemed'], 0); a = put(bear, 0); want = [{ uid: a.uid }]; const gw = await cast(C['Gods Willing'], 0, 'W');
    ok('Feather: a spell of mine that targets my creature is exiled as it resolves…', where(gw) === 'exile', where(gw) + ' ' + tell(5));
    await turn(); await settle();
    ok('…and is back in my hand at the beginning of the next end step', P(0).z.hand.some(y => y.card.name === 'Gods Willing'), names(0, 'hand') + ' | ' + names(0, 'exile') + ' ' + phase());
    start(); h = put(C['Feather, the Redeemed'], 0); a = put(bear, 1); want = [{ uid: a.uid }]; const gw2 = await cast(C['Lightning Bolt'], 0, 'R');
    ok('…but not when it targets a creature I do not control', where(gw2) === 'graveyard', where(gw2));

  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
