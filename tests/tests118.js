// Pestilence, Narcolepsy, Volition Reins, Sleep, Cone of Cold (die table), Shackle Slinger, a Deathbringer Liege, Hylda of the Icy Crown, Verity Circle, Hylda's Crown of Winter, Star Pupil, Apprentice Necromancer, Library of Leng, Moonsnare Prototype.
//   bash run.sh tests118.js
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
    const pest = mk('Pestilence', 'Enchantment', '{2}{B}{B}', 'At the beginning of the end step, if no creatures are on the battlefield, sacrifice this enchantment.\n{B}: This enchantment deals 1 damage to each creature and each player.', '', 4);
    const narc = mk('Narcolepsy', 'Enchantment — Aura', '{1}{U}', 'Enchant creature\nAt the beginning of each upkeep, if enchanted creature is untapped, tap it.', '', 2);
    const reins = mk('Volition Reins', 'Enchantment — Aura', '{3}{U}', 'Enchant permanent\nWhen this Aura enters, if enchanted permanent is tapped, untap it.\nYou control enchanted permanent.', '', 4);
    const sleep = mk('Sleep', 'Sorcery', '{2}{U}{U}', "Tap all creatures target player controls. Those creatures don't untap during that player's next untap step.", '', 4);
    const cone = mk('Cone of Cold', 'Sorcery', '{3}{U}', "Roll a d20.\n1–9 | Tap all creatures your opponents control.\n10–19 | Tap all creatures your opponents control. Those creatures don't untap during their controllers' next untap steps.\n20 | Tap all creatures your opponents control. Those creatures don't untap during their controllers' next untap steps. Until your next turn, creatures your opponents control enter tapped.", '', 4);
    const slinger = mk('Shackle Slinger', 'Creature — Human Soldier', '{2}{U}', "Whenever you cast your second spell each turn, choose target creature an opponent controls. If it's tapped, put a stun counter on it. Otherwise, tap it. (If a permanent with a stun counter would become untapped, remove one from it instead.)", '3/2', 3);
    const liege = mk('Test Liege', 'Creature — Horror', '{2}{B}', "Whenever you cast a black spell, you may destroy target creature if it's tapped.", '3/3', 3);
    const hylda = mk('Hylda of the Icy Crown', 'Legendary Creature — Human Warlock', '{2}{W}{U}', 'Whenever you tap an untapped creature an opponent controls, you may pay {1}. When you do, choose one —\n• Create a 4/4 white and blue Elemental creature token.\n• Put a +1/+1 counter on each creature you control.\n• Scry 2, then draw a card.', '3/4', 4);
    const circle = mk('Verity Circle', 'Enchantment', '{2}{U}', "Whenever a creature an opponent controls becomes tapped, if it isn't being declared as an attacker, you may draw a card.\n{4}{U}: Tap target creature without flying.", '', 3);
    const crown = mk("Hylda's Crown of Winter", 'Legendary Artifact', '{3}', "{1}, {T}: Tap target creature. This ability costs {1} less to activate during your turn.\n{3}, Sacrifice Hylda's Crown of Winter: Draw a card for each tapped creature your opponents control.", '', 3);
    const pupil = mk('Star Pupil', 'Creature — Human Wizard', '{W}', 'This creature enters with a +1/+1 counter on it.\nWhen this creature dies, put its counters on target creature you control.', '0/0', 1);
    const necro = mk('Apprentice Necromancer', 'Creature — Zombie Wizard', '{1}{B}', '{B}, {T}, Sacrifice this creature: Return target creature card from your graveyard to the battlefield. That creature gains haste. At the beginning of the next end step, sacrifice it.', '1/1', 2);
    const leng = mk('Library of Leng', 'Artifact', '{1}', 'You have no maximum hand size.\nIf an effect causes you to discard a card, discard it, but you may put it on top of your library instead of into your graveyard.', '', 1);
    const moon = mk('Moonsnare Prototype', 'Artifact', '{U}', '{T}, Tap an untapped artifact or creature you control: Add {C}.\nChannel — {4}{U}, Discard this card: The owner of target nonland permanent puts it on their choice of the top or bottom of their library.', '', 1);
    const freeze = mk('Test Freeze', 'Instant', '{U}', 'Tap target creature.', '', 1);
    const blackSp = mk('Test Black Spell', 'Instant', '{B}', '', '', 1);
    const rummage = mk('Test Rummage', 'Sorcery', '{1}{U}', 'Draw a card, then discard a card.', '', 2);
    const dump = mk('Test Dump', 'Sorcery', '{B}', 'Discard your hand.', '', 1);
    const cardsink = mk('Test Sink', 'Creature — Zombie', '{1}{B}', 'Discard a card: This creature gets +1/+1 until end of turn.', '2/2', 2);
    const redA = mk('Test Red A', 'Creature — Goblin', '{1}{R}', '', '2/1', 2), redB = mk('Test Red B', 'Creature — Goblin', '{R}', '', '1/1', 1);
    const greenD = mk('Test Green D', 'Creature — Elf', '{G}', '', '1/1', 1);
    const all = [pest, narc, reins, sleep, cone, slinger, liege, hylda, circle, crown, pupil, necro, leng, moon, freeze, blackSp, rummage, dump, cardsink, redA, redB, greenD];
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
    const fill = (p, c, n, zone) => { for (let i = 0; i < n; i++) give(c, p, zone); };
    const gyN = p => P(p).z.graveyard.length;
    const libN = p => P(p).z.library.length;
    const logHas = (re, from) => G.log.slice(from || 0).some(l => re.test(l.msg));
    const attack = async (ap, xs, def) => { G.active = ap; G.viewHand = 0; G.phase = 'attack'; delete G.batk; for (const x of xs) toggleAttack(x, ap, def); render(); nextPhase(); render(); await wait(60); };
    const rnd0 = Math.random;
    const roll = async (v, c = cone) => { Math.random = () => v; try { await cast(c, 0, 'UCCC'); } finally { Math.random = rnd0; } };
    let g, w, h0, l0, t0;
    for (const c of [pest, narc, reins, sleep, cone, slinger, liege, hylda, circle, crown, pupil, necro, leng, moon]) ok(`${c.name}: nothing is left to the players`, !unread(c), unread(c));

    // ---------- Pestilence ----------
    start(); lib(0, 8); lib(1, 8); x = put(pest, 0); y = put(bear, 1); g = G.log.length;
    await turn();
    ok('Pestilence stays while a creature is on the battlefield', where(x) === 'battlefield', where(x));
    ok('…and its end-step ability did not even go on the stack (the "if" is looked at first)', !logHas(/Pestilence \(Ann\): trigger goes on the stack/, g));
    start(); lib(0, 8); lib(1, 8); x = put(pest, 0); g = G.log.length;
    await turn();
    ok('with no creature on the battlefield it is sacrificed at the end step', where(x) === 'graveyard', where(x));
    ok('…and nothing was left to do by hand', !logHas(/by hand/i, g), G.log.slice(g).filter(l => /by hand/i.test(l.msg)).map(l => l.msg).join(' / '));
    start(); lib(0, 8); x = put(pest, 0); y = put(redB, 1); w = put(bear, 0); r = await use(x, /deals 1 damage/, 'B');
    ok('{B}: 1 damage to each creature and each player (the 2/2 lives with 1 damage, the 1/1 dies, both players lose 1)', where(y) === 'graveyard' && findInst(w.uid).x.dmg === 1 && P(0).life === 39 && P(1).life === 39, `${where(y)} dmg=${findInst(w.uid).x.dmg} ${P(0).life}/${P(1).life} ${r}`);
    start(); lib(0, 8); lib(1, 8); x = put(pest, 0); y = put(redB, 1); await use(x, /deals 1 damage/, 'B'); await turn();
    ok('the last creature dies to it, so Pestilence is sacrificed at the end step', where(y) === 'graveyard' && where(x) === 'graveyard', `${where(y)} ${where(x)}`);

    // ---------- Narcolepsy ----------
    start(); lib(0, 8); lib(1, 8); y = put(bear, 1); x = put(narc, 0, { att: y.uid }); g = G.log.length;
    await round();
    ok('Narcolepsy taps the enchanted creature at the next upkeep', findInst(y.uid).x.tapped === true, `${findInst(y.uid).x.tapped}`);
    ok('…not the Aura itself', findInst(x.uid).x.tapped === false);
    ok('…and it triggered once: at the next upkeep the creature was already tapped, so nothing went on the stack', G.log.slice(g).filter(l => /Narcolepsy \(Ann\): trigger goes on the stack/.test(l.msg)).length === 1, `${G.log.slice(g).filter(l => /Narcolepsy \(Ann\): trigger goes on the stack/.test(l.msg)).length}`);

    // ---------- Volition Reins ----------
    start(); lib(0, 8); y = put(bear, 1, { tapped: true }); want = [{ uid: y.uid }]; g = G.log.length;
    x = await cast(reins, 0, 'UCCC');
    ok('Volition Reins: the tapped permanent is untapped and you control it', findInst(y.uid).p === 0 && findInst(y.uid).x.tapped === false, `p=${findInst(y.uid).p} tapped=${findInst(y.uid).x.tapped} ${toasts.slice(-1)}`);
    ok('…and nothing was left to do by hand', !logHas(/by hand/i, g), G.log.slice(g).filter(l => /by hand/i.test(l.msg)).map(l => l.msg).join(' / '));

    // ---------- Sleep ----------
    start(); lib(0, 8); lib(1, 8); y = put(bear, 1); b = put(redA, 1, { tapped: true }); w = put(beast, 0); want = [{ p: 1 }]; g = G.log.length;
    await cast(sleep, 0, 'UUCC');
    ok('Sleep taps every creature that player controls (and not yours)', findInst(y.uid).x.tapped && findInst(b.uid).x.tapped && !findInst(w.uid).x.tapped, `${findInst(y.uid).x.tapped} ${findInst(b.uid).x.tapped} ${findInst(w.uid).x.tapped}`);
    ok('…they are marked not to untap', findInst(y.uid).x.frozen === true && findInst(b.uid).x.frozen === true, `${findInst(y.uid).x.frozen} ${findInst(b.uid).x.frozen}`);
    ok('…and nothing was left to do by hand', !logHas(/by hand/i, g), G.log.slice(g).filter(l => /by hand/i.test(l.msg)).map(l => l.msg).join(' / '));
    await turn(); await toMain();
    ok('in that player\'s next untap step they stay tapped', findInst(y.uid).x.tapped && findInst(b.uid).x.tapped, `${findInst(y.uid).x.tapped} ${findInst(b.uid).x.tapped}`);
    await turn(); await toMain(); await turn(); await toMain();
    ok('…and untap in the untap step after that', !findInst(y.uid).x.tapped && !findInst(b.uid).x.tapped, `${findInst(y.uid).x.tapped} ${findInst(b.uid).x.tapped}`);

    // ---------- Cone of Cold ----------
    start(); lib(0, 8); lib(1, 8); y = put(bear, 1); b = put(redA, 1); w = put(beast, 0); g = G.log.length;
    await roll(0.2);
    ok('a roll of 5: every creature the opponents control is tapped, none of yours', findInst(y.uid).x.tapped && findInst(b.uid).x.tapped && !findInst(w.uid).x.tapped, `${findInst(y.uid).x.tapped} ${findInst(b.uid).x.tapped} ${findInst(w.uid).x.tapped} ${G.log.slice(g).filter(l => /rolls/.test(l.msg)).map(l => l.msg)}`);
    ok('…and that is all: nothing is frozen, nothing enters tapped', !findInst(y.uid).x.frozen && !findInst(b.uid).x.frozen && !(G.entTap && G.entTap.length), `${findInst(y.uid).x.frozen} ${JSON.stringify(G.entTap)}`);
    ok('…and nothing was left to do by hand', !logHas(/by hand/i, g), G.log.slice(g).filter(l => /by hand/i.test(l.msg)).map(l => l.msg).join(' / '));
    start(); lib(0, 8); lib(1, 8); y = put(bear, 1); b = put(redA, 1); w = put(beast, 0); g = G.log.length;
    await roll(0.7);
    ok('a roll of 15: tapped, and they do not untap in their controller\'s next untap step', findInst(y.uid).x.tapped && findInst(b.uid).x.tapped && findInst(y.uid).x.frozen === true && findInst(b.uid).x.frozen === true && !findInst(w.uid).x.frozen, `${G.log.slice(g).filter(l => /rolls/.test(l.msg)).map(l => l.msg)}`);
    ok('…but creatures still enter untapped', !(G.entTap && G.entTap.length));
    start(); lib(0, 8); lib(1, 8); y = put(bear, 1); b = put(redA, 1); w = put(beast, 0); g = G.log.length;
    await roll(0.99);
    ok('a roll of 20: tapped and frozen', findInst(y.uid).x.tapped && findInst(y.uid).x.frozen === true && findInst(b.uid).x.frozen === true, `${G.log.slice(g).filter(l => /rolls/.test(l.msg)).map(l => l.msg)}`);
    let ent1 = give(greenD, 1), ent0 = give(greenD, 0);
    moveInst(ent1.uid, 1, 'battlefield'); moveInst(ent0.uid, 0, 'battlefield'); await settle();
    ok('…and a creature that enters under an opponent\'s control comes in tapped; one under yours does not', findInst(ent1.uid).x.tapped === true && findInst(ent0.uid).x.tapped === false, `${findInst(ent1.uid).x.tapped} ${findInst(ent0.uid).x.tapped}`);
    await turn(); await toMain(); await turn(); await toMain();
    ok('…until the caster\'s next turn: then it is over', !(G.entTap && G.entTap.length), JSON.stringify(G.entTap));
    ent1 = give(greenD, 1); moveInst(ent1.uid, 1, 'battlefield'); await settle();
    ok('…and creatures enter untapped again', findInst(ent1.uid).x.tapped === false, `${findInst(ent1.uid).x.tapped}`);

    // ---------- Shackle Slinger ----------
    start(); lib(0, 8); lib(1, 8); x = put(slinger, 0); y = put(bear, 1); want = [{ uid: y.uid }]; g = G.log.length;
    await cast(relic, 0, 'C');
    ok('the first spell of the turn does nothing', findInst(y.uid).x.tapped === false);
    await cast(relic, 0, 'C');
    ok('the second spell taps the untapped creature', findInst(y.uid).x.tapped === true && !(findInst(y.uid).x.counters.stun), `${findInst(y.uid).x.tapped} ${JSON.stringify(findInst(y.uid).x.counters)}`);
    ok('…and nothing was left to do by hand', !logHas(/by hand/i, g), G.log.slice(g).filter(l => /by hand/i.test(l.msg)).map(l => l.msg).join(' / '));
    start(); lib(0, 8); lib(1, 8); x = put(slinger, 0); y = put(bear, 1, { tapped: true }); want = [{ uid: y.uid }]; g = G.log.length;
    await cast(relic, 0, 'C'); await cast(relic, 0, 'C');
    ok('an already tapped creature gets a stun counter instead (and stays tapped)', findInst(y.uid).x.tapped === true && findInst(y.uid).x.counters.stun === 1, `${findInst(y.uid).x.tapped} ${JSON.stringify(findInst(y.uid).x.counters)}`);
    start(); lib(0, 8); lib(1, 8); x = put(slinger, 0); y = put(bear, 1); want = [{ uid: y.uid }];
    await cast(relic, 0, 'C'); await cast(relic, 0, 'C'); await cast(relic, 0, 'C');
    ok('the third spell does nothing more (still just tapped, no counter)', findInst(y.uid).x.tapped === true && !(findInst(y.uid).x.counters.stun), JSON.stringify(findInst(y.uid).x.counters));

    // ---------- "…destroy target creature if it's tapped" (a Deathbringer Liege) ----------
    start(); lib(0, 8); x = put(liege, 0); y = put(bear, 1, { tapped: true }); want = [{ uid: y.uid }]; yes = true;
    await cast(blackSp, 0, 'B');
    ok('a tapped target is destroyed', where(y) === 'graveyard', where(y));
    start(); lib(0, 8); x = put(liege, 0); y = put(bear, 1); want = [{ uid: y.uid }]; yes = true;
    await cast(blackSp, 0, 'B');
    ok('an untapped target is not', where(y) === 'battlefield', where(y));

    // ---------- Hylda of the Icy Crown ----------
    start(); lib(0, 8); lib(1, 8); x = put(hylda, 0); y = put(bear, 1); want = [{ uid: y.uid }]; yes = true; many = [0]; g = G.log.length; t0 = P(0).z.battlefield.filter(o => o.token).length;
    l = await play(give(freeze, 0), 'UC');
    ok('tapping an untapped creature of an opponent: pay {1}, choose the 4/4 Elemental', findInst(y.uid).x.tapped && P(0).z.battlefield.filter(o => o.token).length === t0 + 1 && l === 0, `tokens ${P(0).z.battlefield.filter(o => o.token).length} left ${l} ${toasts.slice(-2)}`);
    ok('…and nothing was left to do by hand', !logHas(/by hand/i, g), G.log.slice(g).filter(l => /by hand/i.test(l.msg)).map(l => l.msg).join(' / '));
    y = put(bear, 1); want = [{ uid: y.uid }]; many = [1]; l = await play(give(freeze, 0), 'UC');
    ok('the second mode puts a +1/+1 counter on each creature you control', findInst(x.uid).x.counters['+1/+1'] === 1 && l === 0, `${JSON.stringify(findInst(x.uid).x.counters)} left ${l}`);
    y = put(bear, 1); want = [{ uid: y.uid }]; many = [2]; h0 = hand(0); l = await play(give(freeze, 0), 'UC');
    ok('the third mode: scry 2, then draw a card', hand(0) === h0 + 1 && l === 0, `${hand(0) - h0} left ${l}`);
    y = put(bear, 1); want = [{ uid: y.uid }]; many = [1]; yes = false; const cnt0 = findInst(x.uid).x.counters['+1/+1']; l = await play(give(freeze, 0), 'UC');
    ok('if you don\'t pay, nothing happens (the {1} stays in the pool)', findInst(x.uid).x.counters['+1/+1'] === cnt0 && l === 1, `${findInst(x.uid).x.counters['+1/+1']} vs ${cnt0}, left ${l}`);
    yes = true; y = put(bear, 1, { tapped: true }); want = [{ uid: y.uid }]; many = [1]; g = G.log.length; l = await play(give(freeze, 0), 'UC');
    ok('tapping a creature that is already tapped does not trigger it', !logHas(/Hylda of the Icy Crown \(Ann\): trigger goes on the stack/, g) && l === 1, `${l}`);
    start(); lib(0, 8); x = put(hylda, 0); y = put(bear, 0); want = [{ uid: y.uid }]; many = [1]; g = G.log.length; l = await play(give(freeze, 0), 'UC');
    ok('tapping your own creature does not trigger it', !logHas(/Hylda of the Icy Crown \(Ann\): trigger goes on the stack/, g) && l === 1, `${l}`);
    start(); lib(0, 8); x = put(hylda, 0); y = put(bear, 1); b = put(redA, 1); many = [1]; yes = true; want = [{ p: 1 }]; g = G.log.length; l = await play(give(sleep, 0), 'UUCCCC');
    ok('it triggers once for each creature that is tapped: two creatures, two payments, two +1/+1 counters on Hylda', findInst(x.uid).x.counters['+1/+1'] === 2 && l === 0, `${JSON.stringify(findInst(x.uid).x.counters)} left ${l} triggers ${G.log.slice(g).filter(e => /Hylda of the Icy Crown \(Ann\): trigger goes on the stack/.test(e.msg)).length}`);

    // ---------- Verity Circle ----------
    start(); lib(0, 8); lib(1, 8); x = put(circle, 0); y = put(bear, 1); yes = true; want = [{ uid: y.uid }]; h0 = hand(0); g = G.log.length;
    await cast(freeze, 0, 'U');
    ok('a creature an opponent controls is tapped by a spell: you may draw a card', hand(0) === h0 + 1, `${hand(0) - h0}`);
    ok('…and nothing was left to do by hand', !logHas(/by hand/i, g), G.log.slice(g).filter(l => /by hand/i.test(l.msg)).map(l => l.msg).join(' / '));
    start(); lib(0, 8); lib(1, 8); x = put(circle, 0); y = put(bear, 1); h0 = hand(0);
    await attack(1, [y], 0); await settle(); await wait(100);
    ok('…but not when it is tapped to attack ("declared as an attacker")', findInst(y.uid).x.tapped === true && hand(0) === h0, `tapped=${findInst(y.uid).x.tapped} ${hand(0) - h0}`);
    start(); lib(0, 8); lib(1, 8); x = put(circle, 0); y = put(bear, 1); yes = true; h0 = hand(0); y.tapped = true; render(); await settle();
    ok('a creature tapped some other way (for mana, say) does draw', hand(0) === h0 + 1, `${hand(0) - h0}`);
    start(); lib(0, 8); lib(1, 8); x = put(circle, 0); y = put(bear, 1); yes = true; want = [{ uid: y.uid }]; h0 = hand(0); r = await use(x, /Tap target creature/, 'UCCCC');
    ok('its own {4}{U} ability taps a creature, and that draws a card', findInst(y.uid).x.tapped && hand(0) === h0 + 1, `${findInst(y.uid).x.tapped} ${hand(0) - h0} ${r}`);

    // ---------- Hylda's Crown of Winter ----------
    start(); lib(0, 8); lib(1, 8); x = put(crown, 0); y = put(bear, 1); want = [{ uid: y.uid }]; r = await use(x, /Tap target creature/, '');
    ok('on your turn the ability costs {1} less: it needs no mana at all', r !== 'refused' && findInst(y.uid).x.tapped === true, `${r} ${findInst(y.uid).x.tapped}`);
    start(); lib(0, 8); lib(1, 8); x = put(crown, 0); y = put(bear, 1); G.active = 1; want = [{ uid: y.uid }]; r = await use(x, /Tap target creature/, '');
    ok('on an opponent\'s turn it costs {1}: with no mana it is refused', r === 'refused' && !findInst(y.uid).x.tapped, `${r} ${findInst(y.uid).x.tapped}`);
    want = [{ uid: y.uid }]; r = await use(x, /Tap target creature/, 'C');
    ok('…and with {1} it works', r !== 'refused' && findInst(y.uid).x.tapped === true && r === 0, `${r} ${findInst(y.uid).x.tapped}`);
    start(); lib(0, 8); lib(1, 8); x = put(crown, 0); put(bear, 1, { tapped: true }); put(bear, 1, { tapped: true }); put(bear, 1); h0 = hand(0); r = await use(x, /Draw a card for each tapped/, 'CCC');
    ok('{3}, sacrifice it: draw a card for each tapped creature your opponents control (2 of 3)', hand(0) === h0 + 2 && where(x) === 'graveyard', `${hand(0) - h0} ${where(x)} ${r}`);

    // ---------- Star Pupil ----------
    start(); lib(0, 8); want = []; x = await cast(pupil, 0, 'W');
    ok('Star Pupil enters with a +1/+1 counter (a 1/1)', findInst(x.uid).x.counters['+1/+1'] === 1 && pt(findInst(x.uid).x, 0).join('/') === '1/1', `${JSON.stringify(findInst(x.uid).x.counters)}`);
    start(); lib(0, 8); x = put(pupil, 0, { counters: { '+1/+1': 3, charge: 2 } }); y = put(bear, 0); g = G.log.length; want = [{ uid: y.uid }];
    moveInst(x.uid, 0, 'graveyard'); await settle();
    ok('when it dies its counters go on the creature you choose', findInst(y.uid).x.counters['+1/+1'] === 3 && findInst(y.uid).x.counters.charge === 2, JSON.stringify(findInst(y.uid).x.counters));
    ok('…and nothing was left to do by hand', !logHas(/by hand/i, g), G.log.slice(g).filter(l => /by hand/i.test(l.msg)).map(l => l.msg).join(' / '));

    // ---------- Apprentice Necromancer ----------
    start(); lib(0, 8); lib(1, 8); x = put(necro, 0); y = give(bear, 0, 'graveyard'); want = [{ uid: y.uid }]; g = G.log.length;
    r = await use(x, /Return target creature card/, 'B');
    ok('the Necromancer is sacrificed and the creature comes back with haste', where(x) === 'graveyard' && where(y) === 'battlefield' && kws(findInst(y.uid).x, 0).has('haste'), `${where(x)} ${where(y)} ${r}`);
    ok('…and nothing was left to do by hand', !logHas(/by hand/i, g), G.log.slice(g).filter(l => /by hand/i.test(l.msg)).map(l => l.msg).join(' / '));
    await turn();
    ok('…and it is sacrificed at the beginning of the next end step', where(y) === 'graveyard', where(y));

    // ---------- Library of Leng ----------
    let seen = [];
    start(); lib(0, 8); put(leng, 0); give(redA, 0); seen = []; yes = m => { seen.push(m); return /Library of Leng/.test(m); }; l0 = libN(0);
    await cast(rummage, 0, 'UC');
    const topCard = P(0).z.library[0];
    ok('…it is asked, and the card goes on top of the library instead of into the graveyard', seen.some(m => /Library of Leng/.test(m)) && gyN(0) === 1 && libN(0) === l0 && !!topCard, `gy ${gyN(0)} lib ${libN(0)} vs ${l0} ${seen.join(' | ')}`);
    start(); lib(0, 8); put(leng, 0); give(redA, 0); seen = []; yes = m => { seen.push(m); return !/Library of Leng/.test(m); };
    await cast(rummage, 0, 'UC');
    ok('…and if you say no it goes to the graveyard as usual', gyN(0) === 2, `gy ${gyN(0)}`);
    start(); lib(0, 8); put(leng, 0); x = put(cardsink, 0); give(redA, 0); seen = []; yes = m => { seen.push(m); return true; };
    await use(x, /gets \+1\/\+1/, '');
    ok('a discard that pays a cost is not an effect: no question, the card goes to the graveyard', !seen.some(m => /Library of Leng/.test(m)) && gyN(0) === 1, `gy ${gyN(0)} ${seen.join(' | ')}`);
    start(); lib(0, 8); put(leng, 0); const hh = [give(redA, 0), give(redB, 0), give(greenD, 0)]; many = [0, 2]; yes = true; l0 = libN(0);
    await cast(dump, 0, 'B');
    ok('"Discard your hand": you pick which cards go on top of the library (2 of 3)', libN(0) === l0 + 2 && gyN(0) === 2 && where(hh[0]) === 'library' && where(hh[1]) === 'graveyard' && where(hh[2]) === 'library', `lib ${libN(0) - l0} gy ${gyN(0)} ${where(hh[0])} ${where(hh[1])} ${where(hh[2])}`);
    start(); lib(0, 8); give(redA, 0); many = [0]; yes = true; l0 = libN(0);
    await cast(dump, 0, 'B');
    ok('without Library of Leng nothing is asked and the hand is discarded', libN(0) === l0 && gyN(0) === 2, `lib ${libN(0) - l0} gy ${gyN(0)}`);

    // ---------- Moonsnare Prototype ----------
    start(); lib(0, 8); lib(1, 8); y = put(bear, 1); x = give(moon, 0); want = [{ uid: y.uid }]; yes = true; l0 = libN(1); r = await use(x, /nonland permanent/, 'UCCCC');
    ok('channel: its owner puts the permanent on top of their library', where(y) === 'library' && P(1).z.library[0] === y && where(x) === 'graveyard', `${where(y)} ${where(x)} ${r}`);
    start(); lib(0, 8); lib(1, 8); y = put(bear, 1); x = give(moon, 0); want = [{ uid: y.uid }]; yes = false; l0 = libN(1); r = await use(x, /nonland permanent/, 'UCCCC');
    ok('…or on the bottom if they say so', where(y) === 'library' && P(1).z.library[P(1).z.library.length - 1] === y, `${where(y)} ${r}`);
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
