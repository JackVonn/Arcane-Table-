// Who may block, and that every kind of blocker deals its combat damage (matrix)
//   bash run.sh tests115.js
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const mk = (name, type, mana, text, pt, cmc, more) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: cmc || 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '', ...(more || {}) });
    const two = (lay, b) => ({ layout: lay, bmana: '', bpt: '', bloy: '', bcol: '', ...(b || {}) });
    const land = mk('Wastes', 'Basic Land', '', '{T}: Add {C}.');
    const bear = mk('Grizzly Bears', 'Creature — Bear', '{1}{G}', '', '2/2', 2);
    const beast = mk('Test Beast', 'Creature — Beast', '{3}{G}', '', '4/4', 4);
    const relic = mk('Test Relic', 'Artifact', '{1}', '', '', 1);
    const shock = mk('Test Shock', 'Instant', '{R}', 'Test Shock deals 2 damage to any target.', '', 1);
    const cr = (name, text, pt, mana, type) => mk('Test ' + name, type || 'Creature — Soldier', mana || '{2}{W}', text, pt, 3);
    const A = { flyer: cr('Flyer', 'Flying', '2/2', '{2}{U}'), shadow: cr('Shade', 'Shadow', '2/2'), horse: cr('Rider', 'Horsemanship', '2/2'),
      skulk: cr('Sneak', 'Skulk', '1/1'), fear: cr('Horror', 'Fear', '2/2', '{2}{B}'), intim: cr('Ogre', 'Intimidate', '2/2', '{2}{R}'),
      walk: cr('Diver', 'Islandwalk', '2/2', '{2}{U}'), protG: cr('Paladin', 'Protection from green', '2/2'), unbl: cr('Ghost', "This creature can't be blocked.", '2/2'),
      onlyFly: cr('Sprite', "This creature can't be blocked except by creatures with flying.", '2/2'), bigOnly: cr('Titan', "This creature can't be blocked by creatures with power 2 or less.", '5/5'),
      menace: cr('Brute', 'Menace', '3/3') };
    const B = { reach: cr('Spider', 'Reach', '2/4', '{1}{G}'), flyer: cr('Gull', 'Flying', '1/3'), shadow: cr('Wraith', 'Shadow', '2/2'), horse: cr('Cavalry', 'Horsemanship', '2/2'),
      black: cr('Imp', '', '2/2', '{1}{B}'), red: cr('Goblin', '', '2/2', '{R}'), art: cr('Golem', '', '3/3', '{3}', 'Artifact Creature — Golem'), big: cr('Giant', '', '4/4', '{3}{G}'),
      cant: cr('Coward', "This creature can't block.", '2/2'), onlyF: cr('Archer', 'Reach\nThis creature can block only creatures with flying.', '1/3'),
      dt: cr('Asp', 'Deathtouch', '1/1'), ll: cr('Cleric', 'Lifelink', '2/2'), inf: cr('Leech', 'Infect', '2/2'), wither: cr('Rot', 'Wither', '2/2'),
      fs: cr('Knight', 'First strike', '4/4'), ds: cr('Twin', 'Double strike', '2/2'), pro: cr('Warden', 'Protection from green', '2/2'), wall: cr('Wall', 'Defender', '0/4'), indy: cr('Stone', 'Indestructible', '4/4') };
    const all = [...Object.values(A), ...Object.values(B), cr('Isle', '', '', '', 'Basic Land — Island')];
    Cards.add(all);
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
    const turn = async () => { endTurn(); await wait(60); await settle(); await wait(60); };
    const lib = (p, n = 6) => { for (let i = 0; i < n; i++) give(land, p, 'library'); };
    let x, y, b, h, l, lf, r;
    const toMain = async () => { for (let i = 0; i < 4 && phase() !== 'main1'; i++) { nextPhase(); await settle(); await wait(30); } await settle(); await wait(30); };      // the game may have walked through upkeep and draw by itself
    const round = async () => { await turn(); await toMain(); await turn(); await toMain(); };      // the other player's turn, then back to this one's main phase
    const attack = async (ap, xs, def) => { G.active = ap; G.viewHand = 0; G.phase = 'attack'; for (const x of xs) toggleAttack(x, ap, def); render(); nextPhase(); render(); await wait(40); };
    const block = async (bb, aa) => { await clickBlock(findInst(bb.uid)); await clickBlock(findInst(aa.uid)); };
    const dmg = y => (findInst(y.uid) || { x: {} }).x.dmg || 0;
    const fight = async () => { for (let k = 0; k < 6 && phase() !== 'damage'; k++) { await doAct('nextphase', G.active); await wait(80); } };
    const can = async (atkCard, blkCard, extra) => { start(); const a1 = put(atkCard, 0), b1 = put(blkCard, 1); if (extra) put(extra, 1); await attack(0, [a1], 1); await block(b1, a1); return findInst(b1.uid).x.blk === a1.uid; };
    // ---------- who may block ----------
    const nay = async (label, a, b, extra) => ok(label + ' cannot be blocked by ' + b.name, !(await can(a, b, extra)), toasts.slice(-1));
    const aye = async (label, a, b, extra) => ok(label + ' can be blocked by ' + b.name, await can(a, b, extra), toasts.slice(-1));
    await nay('flying', A.flyer, bear); await aye('flying', A.flyer, B.reach); await aye('flying', A.flyer, B.flyer);
    await nay('shadow', A.shadow, bear); await aye('shadow', A.shadow, B.shadow); await nay('a plain creature', bear, B.shadow);
    await nay('horsemanship', A.horse, bear); await aye('horsemanship', A.horse, B.horse);
    await nay('skulk', A.skulk, bear); 
    await nay('fear', A.fear, bear); await aye('fear', A.fear, B.black); await aye('fear', A.fear, B.art);
    await nay('intimidate', A.intim, bear); await aye('intimidate', A.intim, B.red); await aye('intimidate', A.intim, B.art);
    await aye('islandwalk (no Island)', A.walk, bear); await nay('islandwalk (an Island)', A.walk, bear, all[all.length - 1]);
    await nay('protection from green', A.protG, bear); await aye('protection from green', A.protG, B.red);
    await nay('"can\'t be blocked"', A.unbl, bear);
    await nay('"except by flying"', A.onlyFly, bear); await aye('"except by flying"', A.onlyFly, B.flyer);
    await nay('"not by power 2 or less"', A.bigOnly, bear); await aye('"not by power 2 or less"', A.bigOnly, B.big);
    await nay('a plain creature', bear, B.cant);
    await nay('a plain creature', bear, B.onlyF); await aye('flying', A.flyer, B.onlyF);
    { start(); const a1 = put(bear, 0), b1 = put(bear, 1); b1.sick = true; await attack(0, [a1], 1); await block(b1, a1); ok('a creature that just arrived can block', findInst(b1.uid).x.blk === a1.uid, toasts.slice(-1)); }
    // ---------- the blocker deals its damage ----------
    const duel = async (atkCard, blkCard, tweak) => { start(); const a1 = put(atkCard, 0), b1 = put(blkCard, 1); await attack(0, [a1], 1); await block(b1, a1); if (tweak) tweak(a1, b1); await fight(); return { a1, b1 }; };
    let d = await duel(beast, B.dt);
    ok('deathtouch blocker destroys a bigger attacker', where(d.a1) === 'graveyard' && where(d.b1) === 'graveyard', `${where(d.a1)} ${where(d.b1)}`);
    d = await duel(beast, B.ll);
    ok('lifelink blocker: damage and life', dmg(d.a1) === 2 && P(1).life === 42, `dmg=${dmg(d.a1)} life=${P(1).life}`);
    d = await duel(beast, B.inf);
    ok('infect blocker leaves -1/-1 counters on the attacker', (d.a1.counters || {})['-1/-1'] === 2, JSON.stringify(d.a1.counters));
    d = await duel(beast, B.wither);
    ok('wither blocker leaves -1/-1 counters on the attacker', (d.a1.counters || {})['-1/-1'] === 2, JSON.stringify(d.a1.counters));
    d = await duel(bear, B.fs);
    ok('first-strike blocker kills before it is hit', where(d.a1) === 'graveyard' && dmg(d.b1) === 0, `${where(d.a1)} ${dmg(d.b1)}`);
    d = await duel(beast, B.ds);
    ok('double-strike blocker hits twice', where(d.a1) === 'graveyard', `${where(d.a1)} dmg=${dmg(d.a1)}`);
    d = await duel(bear, B.pro);
    ok('a blocker with protection is not hurt and still hits', dmg(d.b1) === 0 && where(d.a1) === 'graveyard', `${dmg(d.b1)} ${where(d.a1)}`);
    d = await duel(bear, B.wall);
    ok('a 0-power blocker deals nothing and takes the hit', dmg(d.a1) === 0 && dmg(d.b1) === 2 && P(1).life === 40, `${dmg(d.a1)} ${dmg(d.b1)}`);
    d = await duel(beast, B.indy);
    ok('an indestructible blocker takes the hit and hits back', where(d.b1) === 'battlefield' && where(d.a1) === 'graveyard', `${where(d.b1)} ${where(d.a1)}`);
    d = await duel(beast, bear, (a1, b1) => { b1.tapped = true; });
    ok('a blocker that got tapped after blocking still hits', dmg(d.a1) === 2, dmg(d.a1));
    d = await duel(beast, bear, (a1, b1) => { b1.counters = { '+1/+1': 3 }; });
    ok('a blocker hits with its counters counted', where(d.a1) === 'graveyard', `${where(d.a1)} ${dmg(d.a1)}`);
    {
    start(); const a1 = put(beast, 0), pw = put(mk('Test Walker', 'Legendary Planeswalker — Test', '{3}', '', '', 3), 1, { counters: { loyalty: 3 } }), b1 = put(bear, 1);
    G.active = 0; G.viewHand = 0; G.phase = 'attack'; await toggleAttack(a1, 0, 'pw:' + pw.uid); render(); nextPhase(); await wait(40); await block(b1, a1); await fight();
    ok('blocked on the way to a planeswalker: the blocker hits, the walker is safe', dmg(a1) === 2 && (findInst(pw.uid).x.counters.loyalty) === 3, `${dmg(a1)} ${JSON.stringify(findInst(pw.uid).x.counters)}`);
    }
    // ---------- the chosen division holds when something else in the fight has first strike ----------
    {
    start(); const a1 = put(beast, 0), a2 = put(cr('Lancer', 'First strike', '2/2'), 0), b1 = put(bear, 1), b2 = put(bear, 1), b3 = put(B.wall, 1);
    await attack(0, [a1, a2], 1); await block(b1, a1); await block(b2, a1); await block(b3, a2);
    window.__listTargets = false;
    for (let k = 0; k < 6 && phase() !== 'damage'; k++) { const pr = doAct('nextphase', G.active); await wait(80); if (document.querySelector('#ovBox .dmgRow') && $('#overlay').style.display === 'flex') break; }
    const asked2 = !!document.querySelector('#ovBox .dmgRow') && $('#overlay').style.display === 'flex';
    if (asked2) { document.querySelector('#ovBox button[data-i="0"][data-d="1"]').click(); document.querySelector('#ovBox button[data-i="1"][data-d="-1"]').click(); await wait(20); document.querySelector('#ovBox button[data-i="0"][data-d="1"]').click(); document.querySelector('#ovBox button[data-i="1"][data-d="-1"]').click(); await wait(20); $('#dmgOk').click(); await wait(200); }
    ok('a split is asked for', asked2);
    ok('…and it is used: 4 to one blocker, none to the other', where(b1) === 'graveyard' && where(b2) === 'battlefield' && dmg(b2) === 0, `${where(b1)} ${where(b2)} ${dmg(b2)}`);
    window.__listTargets = true;
    }
    {
    start(); const a1 = put(cr('Duelist', 'First strike', '4/4'), 0), b1 = put(bear, 1), b2 = put(bear, 1);
    await attack(0, [a1], 1); await block(b1, a1); await block(b2, a1);
    window.__listTargets = false;
    for (let k = 0; k < 6 && phase() !== 'damage'; k++) { const pr = doAct('nextphase', G.active); await wait(80); if (document.querySelector('#ovBox .dmgRow') && $('#overlay').style.display === 'flex') break; }
    const asked3 = !!document.querySelector('#ovBox .dmgRow') && $('#overlay').style.display === 'flex';
    if (asked3) { $('#dmgOk').click(); await wait(200); }
    ok('a first striker picks its split too', asked3 && where(b1) === 'graveyard' && where(b2) === 'graveyard' && where(a1) === 'battlefield' && dmg(a1) === 0, `${asked3} ${where(b1)} ${where(b2)} ${where(a1)} ${dmg(a1)}`);
    window.__listTargets = true;
    }
    // ---------- blocked stays blocked, for "isn't blocked" abilities too ----------
    {
    const raider = cr('Raider', "Whenever this creature attacks and isn't blocked, you gain 3 life.", '2/2');
    start(); const a1 = put(raider, 0), b1 = put(bear, 1);
    await attack(0, [a1], 1); await block(b1, a1); await doAct('nextphase', 1); await wait(60);
    moveInst(b1.uid, 1, 'graveyard'); render(); await fight(); await settle();
    ok('its blocker gone before damage: it still counts as blocked', P(0).life === 40 && P(1).life === 40, `${P(0).life} ${P(1).life}`);
    start(); const a2 = put(raider, 0); await attack(0, [a2], 1); await doAct('nextphase', 1); await fight(); await settle(); await fight();
    ok('…and it does trigger when nobody blocked', P(0).life === 43, `${P(0).life} ${P(1).life} ${phase()}`);
    }
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
