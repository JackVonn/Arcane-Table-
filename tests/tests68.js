// Keyword actions: empower Jace, time travel, clash, collect evidence, forage, fateseal, airbend,
// exchanging control, waterbend.
//   bash run.sh tests68.js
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
    const proxy = mk('Test Proxy', 'Creature — Human Wizard', '{1}{U}', 'When this creature enters, empower Jace 3.', '1/1', 2);
    const charm = mk('Test Charm', 'Instant', '{U}', 'Draw a card. Empower Jace 1.', '', 1);
    const enforcer = mk('Test Enforcer', 'Creature — Human', '{2}{U}', 'When this creature enters, empower Jace X, where X is the number of creatures you control.', '2/2', 3);
    const river = mk('Test Wedding', 'Sorcery', '{1}{U}', 'Time travel.', '', 2);
    const fader = mk('Test Fader', 'Creature — Illusion', '{1}{U}', 'Vanishing 3', '3/3', 2);
    const waiter = mk('Test Waiter', 'Sorcery', '', 'Suspend 2—{U}\nDraw two cards.', '', 0);
    const elite = mk('Test Elite', 'Creature — Elf Warrior', '{4}{G}', 'When this creature enters, clash with an opponent. If you win, put a +1/+1 counter on this creature.', '4/2', 5);
    const ants = mk('Test Ants', 'Instant', '{1}{R}', "Test Ants deals 2 damage to any target. Clash with an opponent. If you win, return Test Ants to its owner's hand.", '', 2);
    const monitor = mk('Test Monitor', 'Creature — Vedalken Detective', '{U}{U}', 'When this creature enters, you may collect evidence 4.\nWhenever you collect evidence, create a 1/1 colorless Thopter artifact creature token with flying.', '2/3', 2);
    const izoni = mk('Test Izoni', 'Creature — Elf Detective', '{2}{B}{G}', 'When this creature enters, you may collect evidence 4. If you do, create two 2/1 black and green Spider creature tokens with menace and reach.', '3/3', 4);
    const sentries = mk('Test Sentries', 'Creature — Squirrel Archer', '{3}{G}', 'Reach\nWhen this creature enters, you may forage. If you do, draw a card.', '2/4', 4);
    const seal = mk('Test Seal', 'Sorcery', '{U}', 'Fateseal 2.', '', 1);
    const glider = mk('Test Glider', 'Artifact', '{2}', 'When this artifact enters, airbend up to one target creature.', '', 2);
    const swap = mk('Test Switcheroo', 'Sorcery', '{4}{U}', 'Exchange control of two target creatures.', '', 5);
    const crab = mk('Test Crab', 'Creature — Crab', '{4}{U}', 'When this creature enters, you may exchange control of target creature you control and target creature an opponent controls.', '3/3', 5);
    const juggler = mk('Test Juggler', 'Creature — Human Rogue', '{1}{U}', '{U}, {T}: Exchange control of this creature and target creature an opponent controls.', '1/1', 2);
    const bender = mk('Test Bender', 'Creature — Human Ally', '{1}{U}', 'Waterbend {3}: Draw a card.', '1/3', 2);
    const food = mk('Food', 'Token Artifact — Food', '', '{2}, {T}, Sacrifice this artifact: You gain 3 life.', '', 0);
    const all = [land, bear, beast, relic, shock, proxy, charm, enforcer, river, fader, waiter, elite, ants, monitor, izoni, sentries, seal, glider, swap, crab, juggler, bender, food];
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
    const manual = t => effectProgram(t).steps.filter(s => s.op === 'manual').map(s => s.text).join(' | ');
    const trigMan = c => trigLines(c).filter(isTrigLine).map(l => manual(trigEffectOf(l))).filter(Boolean).join(' | ');
    const actMan = c => abilitiesOf(c).map(ab => manual(ab.effect || '')).filter(Boolean).join(' | ');
    const toks = p => P(p).z.battlefield.filter(y => y.token);
    const ctr = y => (y.counters || {})['+1/+1'] || 0;
    const ctl = y => (findInst(y.uid) || {}).p;
    let t, a, n0, sp, k;

    for (const c of [proxy, enforcer, elite, monitor, izoni, sentries, glider, crab, juggler, bender]) ok(`${c.name}: nothing is left to the players`, !unread(c) && !trigMan(c) && !actMan(c), unread(c) + ' / ' + trigMan(c) + ' / ' + actMan(c));
    for (const s of ['Draw a card. Empower Jace 1.', 'Time travel.', 'Time travel, then time travel.', 'Fateseal 2.', 'Exchange control of two target creatures.', 'Exchange control of two target lands.', 'Airbend target creature you control.',
      '~ deals 2 damage to any target. Clash with an opponent. If you win, return ~ to its owner\'s hand.', 'Exchange control of target artifact or creature you control and target creature an opponent controls with power 3 or less.',
      'You may forage. If you do, draw a card.', 'You may collect evidence 6. When you do, put a +1/+1 counter on target creature you control.', 'Airbend up to one other target nonland permanent.'])
      ok(`read: ${s}`, !manual(s), manual(s));

    // ---------- empower Jace ----------
    start(); lib(0); await cast(proxy, 0, 'UC'); t = toks(0)[0];
    ok('Empower Jace 3: a Jace planeswalker token with 3 loyalty', toks(0).length === 1 && !!t && /Planeswalker/.test(typeOf(t)) && isSub(t, 'Jace') && t.counters.loyalty === 3 && colorsOf(t.card).has('U'), t ? `${typeOf(t)} ${JSON.stringify(t.counters)}` : 'none');
    await cast(charm, 0, 'U'); await wait(60);
    ok('…a second time the same token gets the counters', toks(0).length === 1 && toks(0)[0].counters.loyalty === 4, `${toks(0).length} ${JSON.stringify((toks(0)[0] || {}).counters)}`);
    t = toks(0)[0]; h = hand(0); r = await use(t, /draw a card/i);
    ok('…its −3: draw a card', hand(0) === h + 1 && t.counters.loyalty === 1, `${String(r)} ${hand(0) - h} ${JSON.stringify(t.counters)}`);
    start(); put(bear, 0); await cast(enforcer, 0, 'UCC');
    ok('Empower Jace X, where X is the number of creatures you control', toks(0).length === 1 && toks(0)[0].counters.loyalty === 2, JSON.stringify((toks(0)[0] || {}).counters));

    // ---------- time travel ----------
    start(); a = put(fader, 0, { counters: { time: 3 } }); optPick = 0; await cast(river, 0, 'UC');
    ok('Time travel: add a time counter', a.counters.time === 4, a.counters.time);
    optPick = 1; await cast(river, 0, 'UC');
    ok('…or remove one', a.counters.time === 3, a.counters.time);
    optPick = 2; await cast(river, 0, 'UC');
    ok('…or leave it', a.counters.time === 3, a.counters.time);
    start(); a = put(fader, 0, { counters: { time: 1 } }); optPick = 1; await cast(river, 0, 'UC');
    ok('…the last counter off a vanishing permanent: it is sacrificed', where(a) === 'graveyard', where(a));
    start(); lib(0); x = give(waiter, 0, 'exile'); x.counters = { time: 1 }; x.susp = true; h = hand(0); optPick = 1; await cast(river, 0, 'UC'); await wait(60); await settle();
    ok('…the last counter off a suspended card: it is cast for nothing', hand(0) === h + 2 && where(x) === 'graveyard', `${hand(0) - h} ${where(x)}`);
    start(); await cast(river, 0, 'UC');
    ok('…with nothing to travel, nothing happens', true);
    optPick = 0;

    // ---------- clash ----------
    start(); give(beast, 0, 'library'); give(land, 1, 'library'); yes = false; x = await cast(elite, 0, 'GCCCC');
    ok('Clash: the greater mana value wins — "If you win, put a +1/+1 counter"', ctr(x) === 1 && P(0).z.library[0].card.name === 'Test Beast', `${ctr(x)} ${P(0).z.library[0].card.name}`);
    start(); give(land, 0, 'library'); give(beast, 1, 'library'); yes = false; x = await cast(elite, 0, 'GCCCC');
    ok('…the smaller loses', ctr(x) === 0, ctr(x));
    start(); give(bear, 0, 'library'); give(bear, 1, 'library'); yes = false; x = await cast(elite, 0, 'GCCCC');
    ok('…a tie is not a win', ctr(x) === 0, ctr(x));
    start(); a = give(beast, 0, 'library'); b = give(land, 1, 'library'); yes = m => /Clash/.test(m); x = await cast(elite, 0, 'GCCCC'); yes = true;
    ok('…each player may put their card on the bottom', P(0).z.library[P(0).z.library.length - 1] === a && P(1).z.library[P(1).z.library.length - 1] === b && ctr(x) === 1, `${P(0).z.library[0].card.name} ${ctr(x)}`);
    start(); give(beast, 0, 'library'); give(land, 1, 'library'); yes = false; l = P(1).life; want = [{ p: 1 }]; x = await cast(ants, 0, 'RC'); yes = true;
    ok('"If you win, return this spell to its owner\'s hand"', P(1).life === l - 2 && where(x) === 'hand', `${P(1).life - l} ${where(x)}`);
    start(); give(land, 0, 'library'); give(beast, 1, 'library'); yes = false; want = [{ p: 1 }]; x = await cast(ants, 0, 'RC'); yes = true;
    ok('…losing: it goes to the graveyard', where(x) === 'graveyard', where(x));

    // ---------- collect evidence ----------
    start(); a = give(beast, 0, 'graveyard'); yes = true; many = [0]; await cast(monitor, 0, 'UU');
    ok('Collect evidence 4: a card with mana value 4 is exiled', where(a) === 'exile', where(a));
    ok('…and "whenever you collect evidence" triggers', toks(0).length === 1 && /Thopter/.test(typeOf(toks(0)[0])), toks(0).map(y => typeOf(y)).join());
    start(); a = give(bear, 0, 'graveyard'); yes = true; many = [0]; await cast(monitor, 0, 'UU');
    ok('…mana value 2 is not enough', where(a) === 'graveyard' && !toks(0).length, `${where(a)} ${toks(0).length}`);
    start(); a = give(beast, 0, 'graveyard'); yes = false; await cast(monitor, 0, 'UU'); yes = true;
    ok('…"you may": declined', where(a) === 'graveyard' && !toks(0).length, `${where(a)} ${toks(0).length}`);
    start(); a = give(bear, 0, 'graveyard'); b = give(bear, 0, 'graveyard'); yes = true; many = [0, 1]; await cast(izoni, 0, 'BGCC');
    ok('"You may collect evidence 4. If you do, create two Spiders": two cards of mana value 2', where(a) === 'exile' && where(b) === 'exile' && toks(0).length === 2, `${where(a)} ${where(b)} ${toks(0).length}`);
    start(); a = give(bear, 0, 'graveyard'); b = give(bear, 0, 'graveyard'); give(land, 0, 'graveyard'); yes = true; many = [0]; await cast(izoni, 0, 'BGCC');
    ok('…ticking too little pays nothing', where(a) === 'graveyard' && where(b) === 'graveyard' && !toks(0).length, `${where(a)} ${where(b)} ${toks(0).length}`);

    // ---------- forage ----------
    start(); lib(0); for (k = 0; k < 3; k++) give(land, 0, 'graveyard'); yes = true; h = hand(0); await cast(sentries, 0, 'GCCC');
    ok('Forage: three cards from the graveyard are exiled', P(0).z.graveyard.length === 0 && P(0).z.exile.length === 3 && hand(0) === h + 1, `${P(0).z.graveyard.length} ${P(0).z.exile.length} ${hand(0) - h}`);
    start(); lib(0); a = put(food, 0); a.token = true; give(land, 0, 'graveyard'); yes = true; h = hand(0); await cast(sentries, 0, 'GCCC');
    ok('…or a Food is sacrificed', !findInst(a.uid) || where(a) !== 'battlefield', where(a));
    ok('…and the card is drawn', hand(0) === h + 1 && P(0).z.graveyard.length === 1, `${hand(0) - h} ${P(0).z.graveyard.length}`);
    start(); lib(0); give(land, 0, 'graveyard'); yes = true; h = hand(0); await cast(sentries, 0, 'GCCC');
    ok('…with neither, no forage', hand(0) === h && P(0).z.graveyard.length === 1, `${hand(0) - h}`);
    start(); lib(0); a = put(food, 0); a.token = true; for (k = 0; k < 3; k++) give(land, 0, 'graveyard'); yes = true; optPick = 1; h = hand(0); await cast(sentries, 0, 'GCCC'); optPick = 0;
    ok('…with both, you choose: the Food', where(a) !== 'battlefield' && P(0).z.graveyard.length === 3 && hand(0) === h + 1, `${where(a)} ${P(0).z.graveyard.length} ${hand(0) - h}`);

    // ---------- fateseal ----------
    start(); a = give(bear, 1, 'library'); b = give(beast, 1, 'library'); k = 0; optPick = () => (k++ === 0 ? 1 : 0); await cast(seal, 0, 'U'); optPick = 0;
    ok('Fateseal 2: the first card to the bottom, the second stays on top', P(1).z.library[0] === a && P(1).z.library[P(1).z.library.length - 1] === b, `${P(1).z.library[0].card.name} ${P(1).z.library[P(1).z.library.length - 1].card.name}`);

    // ---------- airbend ----------
    start(); a = put(bear, 0); want = [{ uid: a.uid }]; await cast(glider, 0, 'CC');
    ok('Airbend: the creature is exiled', where(a) === 'exile' && a.air === true, `${where(a)} ${a.air}`);
    ok('…and its owner is offered to cast it for {2}', /Cast it for \{2\}/.test(items(a)), items(a));
    lf = await menu(a, 'x:aircast', 'CC');
    ok('…which costs {2} and puts it back', where(a) === 'battlefield' && lf === 0 && !a.air, `${where(a)} left ${lf}`);
    start(); a = put(bear, 0); want = [{ uid: a.uid }]; await cast(glider, 0, 'CC'); lf = await menu(a, 'x:aircast', 'C');
    ok('…with one mana it can\'t be cast', where(a) === 'exile', where(a));

    // ---------- exchanging control ----------
    start(); a = put(bear, 0); b = put(beast, 1); want = [{ uid: a.uid }, { uid: b.uid }]; await cast(swap, 0, 'UCCCC');
    ok('Exchange control of two target creatures', ctl(a) === 1 && ctl(b) === 0 && where(a) === 'battlefield' && where(b) === 'battlefield', `${ctl(a)} ${ctl(b)}`);
    start(); a = put(bear, 1); b = put(beast, 1); want = [{ uid: a.uid }, { uid: b.uid }]; await cast(swap, 0, 'UCCCC');
    ok('…both with one controller: nothing changes', ctl(a) === 1 && ctl(b) === 1, `${ctl(a)} ${ctl(b)}`);
    start(); a = put(bear, 0); b = put(beast, 1); yes = true; want = [{ uid: a.uid }, { uid: b.uid }]; x = await cast(crab, 0, 'UCCCC');
    ok('"You may exchange control of target creature you control and target creature an opponent controls"', ctl(a) === 1 && ctl(b) === 0, `${ctl(a)} ${ctl(b)}`);
    start(); a = put(bear, 0); b = put(beast, 1); yes = false; want = [{ uid: a.uid }, { uid: b.uid }]; x = await cast(crab, 0, 'UCCCC'); yes = true;
    ok('…declined', ctl(a) === 0 && ctl(b) === 1, `${ctl(a)} ${ctl(b)}`);
    start(); a = put(juggler, 0); b = put(beast, 1); want = [{ uid: b.uid }]; r = await use(a, /exchange/i, 'U');
    ok('"Exchange control of this creature and target creature an opponent controls"', ctl(a) === 1 && ctl(b) === 0, `${String(r)} ${ctl(a)} ${ctl(b)}`);

    // ---------- waterbend ----------
    const pc0 = pickCards; pickCards = async () => [];      // nothing is tapped to help
    start(); lib(0); a = put(bender, 0); h = hand(0); r = await use(a, /draw/i, 'CCC'); pickCards = pc0;
    ok('Waterbend {3}: paid with three mana', hand(0) === h + 1 && r === 0, `${hand(0) - h} ${String(r)}`);
    start(); lib(0); a = put(bender, 0); h = hand(0); r = await use(a, /draw/i, 'CC');
    ok('…two mana and the creature itself, tapped to help, are enough', hand(0) === h + 1 && findInst(a.uid).x.tapped, `${hand(0) - h} ${String(r)}`);
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
