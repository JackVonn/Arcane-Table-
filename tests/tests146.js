// The pieces the Feather, Inniaz and Morcant decks needed (mock cards that carry the real wording; the real cards are tried in deck-feather.js, deck-inniaz.js and deck-morcant.js):
// destroy all with power greater than a target's, attach an Equipment, double the power, counter then goad, "when it dies this turn", a quoted ability with a keyword,
// "instead" that looks at its own target, blight, choose an opponent, "each opponent who doesn't control an Elf", preventing damage by non-Elves, a -1/-1 counter as a cost,
// -1/-1 counter triggers, counters equal to a toughness, flyer cost cuts and alternative costs, and the control-swapping attack trigger.
//   bash run.sh tests146.js
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const mk = (name, type, mana, text, pt, cmc, more) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: cmc || 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '', ...(more || {}) });
    const land = mk('Wastes', 'Basic Land', '', '{T}: Add {C}.');
    const bear = mk('Grizzly Bears', 'Creature — Bear', '{1}{G}', '', '2/2', 2);
    const bolt = mk('Test Bolt', 'Instant', '{R}', 'Test Bolt deals 3 damage to any target.', '', 1);
    const cmc1 = mk('Test Squire', 'Creature — Human', '{W}', '', '1/1', 1);
    const cmc3 = mk('Test Knight', 'Creature — Human Knight', '{2}{W}', '', '3/3', 3);
    const rock = mk('Test Rock', 'Artifact', '{2}', '{T}: Test Rock deals 1 damage to any target.', '', 2);
    Cards.add([land, bear, bolt, cmc1, cmc3, rock]);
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
    const turn = async () => { endTurn(); await settle(); await wait(40); };
    const lib = (p, n = 8) => { for (let i = 0; i < n; i++) give(land, p, 'library'); };
    let d, w, h, t, l1, l2;
    const walk = (c0, p, n) => { const y = put(c0, p); y.counters.loyalty = n; return y; };
    const loy = y => (findInst(y.uid) || { x: { counters: {} } }).x.counters.loyalty;
    const pw = y => pt(findInst(y.uid).x, findInst(y.uid).p), P2 = y => pw(y).join('/');
    const kwOf = y => kws(findInst(y.uid).x, findInst(y.uid).p);
    const cur = y => findInst(y.uid);
    const ctrs = y => JSON.stringify(cur(y).x.counters);
    const toks = (p, re) => P(p).z.battlefield.filter(y => y.token && re.test(y.card.name + ' ' + y.card.type)).length;
    const tell = (n = 6) => G.log.slice(-n).map(e => e.msg).join(' | ');
    const names = (p, z) => P(p).z[z].map(y => y.card.name).join(', ');
    const attack2 = async (ap, xs, def) => { G.active = ap; G.viewHand = 0; G.phase = 'attack'; delete G.batk; for (const x of xs) toggleAttack(x, ap, def); render(); nextPhase(); render(); await wait(60); await settle(); };
    const finish = async () => { for (let k = 0; k < 8 && phase() === 'block'; k++) { await doAct('nextphase', G.active); await wait(80); await settle(); } };
    const dmgStep = async () => { await doAct('nextphase', G.active); await wait(50); await settle(); await finish(); await settle(); };
    const tapMana = async y => { P(0).pool = null; await tapForMana(cur(y).x, 0); const po = poolOf(P(0)), o = {}; for (const k in po) if (po[k]) o[k] = po[k]; P(0).pool = null; return JSON.stringify(o); };

    const fell = mk('Test Fell', 'Sorcery', '{4}{W}', "Destroy all creatures with power greater than target creature's power.", '', 5);
    const dbl = mk('Test Unleash', 'Instant', '{1}{R}', 'Double the power of target creature until end of turn.', '', 2);
    const magnet = mk('Test Magnet', 'Instant', '{R}', "Attach target Equipment to target creature. (Control of the Equipment doesn't change.)", '', 1);
    const sword = mk('Test Sword', 'Artifact — Equipment', '{1}', 'Equipped creature gets +1/+1.\nEquip {2}', '', 1);
    const showdown = mk('Test Showdown', 'Sorcery', '{1}{R}', 'Put a double strike counter on target creature, then goad each creature that had a double strike counter put on it this way.', '', 2);
    const inside = mk('Test Inside', 'Instant', '{R}', 'Target creature gets +3/+0 until end of turn. When it dies this turn, you draw a card.', '', 1);
    const waltz = mk('Test Waltz', 'Sorcery', '{R}', 'Until end of turn, whenever a creature you control dies, you draw a card.', '', 1);
    const ire = mk('Test Ire', 'Instant', '{R}', 'Until end of turn, target attacking creature gets +2/+2 and gains trample and "Whenever this creature deals combat damage to a player, destroy target artifact that player controls."', '', 1);
    const regent = mk('Test Regent', 'Instant', '{W}', "Target creature gets +2/+2 until end of turn. If it's an enchantment creature or legendary creature, instead put a +1/+1 counter on it and it gets +1/+1 until end of turn.", '', 1);
    const hero = mk('Test Hero', 'Legendary Creature — Human', '{2}', '', '2/2', 2);
    const elfL = mk('Test Elf Lord', 'Legendary Creature — Elf Noble', '{2}{G}', 'Whenever this creature or another Elf you control enters, each opponent blights 1.\nTap three untapped Elves you control: Proliferate. Activate only as a sorcery.', '4/4', 3);
    const elf = mk('Test Elf', 'Creature — Elf Warrior', '{G}', '', '1/1', 1);
    const offering = mk('Test Offering', 'Instant', '{3}{W}', 'Choose an opponent. You and that player each create three 1/1 white Spirit creature tokens with flying.', '', 4);
    const archer = mk('Test Archer', 'Creature — Elf Archer', '{B}', "Whenever this creature attacks, each opponent who doesn't control an Elf loses 1 life.", '1/2', 1);
    const ambush = mk('Test Ambush', 'Instant', '{3}{G}', 'Create X 1/1 green Elf Warrior creature tokens, where X is the number of attacking creatures.\nPrevent all combat damage that would be dealt this turn by non-Elf creatures.', '', 4);
    const druid = mk('Test Druid', 'Creature — Elf Druid', '{1}{G}', '{T}: Add {G}.\nPut a -1/-1 counter on this creature: Untap this creature.', '0/2', 2);
    const defenses = mk('Test Defenses', 'Enchantment', '{4}{G}', 'Whenever a -1/-1 counter is put on a creature, you may create a 1/1 green Elf Warrior creature token.', '', 5);
    const arwen = mk('Test Arwen', 'Legendary Creature — Elf Noble', '{1}{G}{G}', "Each other creature you control enters with a number of additional +1/+1 counters on it equal to Test Arwen's toughness.", '2/3', 3);
    const abom = mk('Test Abomination', 'Legendary Creature — Elf Horror', '{1}{B}{G}', "Test Abomination's power and toughness are each equal to the number of Elves you control plus the number of Elf cards in your graveyard.", '*/*', 3);
    const blighter = mk('Test Blighter', 'Creature — Human', '{1}{B}', 'When this creature enters, each opponent blights 1.', '1/1', 2);
    const bird = mk('Test Bird', 'Creature — Bird', '{W}', 'Flying', '1/1', 1);
    const wbird = mk('Test White Bird', 'Creature — Bird', '{1}{W}', 'Flying', '2/2', 2);
    const warden = mk('Test Warden', 'Creature — Bird Wizard', '{2}{U}', 'Flying\nCreature spells with flying you cast cost {1} less to cast.', '2/2', 3);
    const lordE = mk('Test Lord of Eagles', 'Legendary Creature — Bird Noble', '{7}{U}{U}', 'Flash\nThis spell costs {X} less to cast, where X is the total power of creatures you control with flying.\nFlying', '8/8', 9);
    const seph = mk('Test Sephara', 'Legendary Creature — Angel', '{4}{W}{W}{W}', "You may pay {W} and tap four untapped creatures you control with flying rather than pay this spell's mana cost.\nFlying, lifelink", '7/7', 7);
    const inniaz = mk('Test Gale', 'Legendary Creature — Djinn', '{3}{U}{U}', 'Flying\nWhenever three or more creatures you control with flying attack, each player gains control of a nonland permanent of your choice controlled by the player to their right.', '4/4', 5);
    const lock = mk('Test Lockdown', 'Creature — Wall', '{2}', 'Defender', '0/4', 2);
    Cards.add([blighter, fell, dbl, magnet, sword, showdown, inside, waltz, ire, regent, hero, elfL, elf, offering, archer, ambush, druid, defenses, arwen, abom, bird, wbird, warden, lordE, seph, inniaz, lock]);

    // Fell the Mighty: Destroy all creatures with power greater than target creature's power
    start(); a = put(bear, 0); b = put(cmc3, 1); c = put(cmc1, 0); want = [{ uid: a.uid }]; await cast(fell, 0, 'CCCCW'); await settle();
    ok('Fell the Mighty: the 3/3 dies, the 2/2 target and the 1/1 stay', where(b) === 'graveyard' && where(a) === 'battlefield' && where(c) === 'battlefield', where(a) + where(b) + where(c) + ' ' + tell(3));
    // Double the power
    start(); a = put(bear, 0); want = [{ uid: a.uid }]; await cast(dbl, 0, 'CR'); ok('Unleash Fury: doubles the power of a 2/2 (4/2)', P2(a) === '4/2', P2(a));
    // Attach target Equipment to target creature
    start(); a = put(sword, 0); b = put(bear, 0); want = [{ uid: a.uid }, { uid: b.uid }]; await cast(magnet, 0, 'R'); await settle(); ok('Magnetic Theft: the Equipment is attached to the creature (3/3)', P2(b) === '3/3', P2(b) + ' ' + tell(3));
    // counter then goad
    start(); a = put(bear, 1); want = [{ uid: a.uid }]; await cast(showdown, 0, 'CR'); await settle(); ok('Spectacular Showdown: a double strike counter, and the creature is goaded', (cur(a).x.counters['double strike'] || 0) === 1 && /goad/i.test(JSON.stringify(cur(a).x.goaded || cur(a).x.goad || '') + tell(4)), ctrs(a) + ' ' + tell(4));
    // when it dies this turn / until end of turn whenever a creature you control dies
    start(); a = put(bear, 0); give(land, 0, 'library'); give(land, 0, 'library'); want = [{ uid: a.uid }]; await cast(inside, 0, 'R'); moveInst(a.uid, 0, 'graveyard'); await settle(); ok('Turn Inside Out: "When it dies this turn, …" fires for the creature that was targeted', P2({ uid: a.uid }) === undefined || hand(0) === 1, hand(0) + ' ' + tell(4));
    start(); a = put(bear, 0); b = put(cmc1, 0); give(land, 0, 'library'); give(land, 0, 'library'); await cast(waltz, 0, 'R'); moveInst(a.uid, 0, 'graveyard'); await settle(); ok('Waltz of Rage: until end of turn, whenever a creature I control dies, draw', hand(0) === 1, hand(0) + ' ' + tell(4));
    // quoted ability and keyword
    start(); a = put(bear, 0); put(rock, 1); await attack2(0, [a], 1); await cast(ire, 0, 'R'); await settle(); ok('Dreadmaw\'s Ire: +2/+2, trample and the quoted ability (an artifact the player controls is destroyed on combat damage)', P2(a) === '4/4' && kwOf(a).has('trample'), P2(a) + ' ' + [...kwOf(a)].join());
    await dmgStep(); ok('…the artifact is gone after combat damage', P(1).z.battlefield.every(y => y.card.name !== 'Test Rock'), names(1, 'battlefield') + ' ' + tell(4));
    // "instead" looks at its own target
    start(); a = put(bear, 0); want = [{ uid: a.uid }]; await cast(regent, 0, 'W'); ok('Regent\'s Authority on a plain creature: +2/+2 only', P2(a) === '4/4' && !ctrs(a).includes('+1/+1'), P2(a) + ' ' + ctrs(a));
    start(); a = put(hero, 0); put(bear, 0); want = [{ uid: a.uid }]; await cast(regent, 0, 'W'); ok('…on a legendary creature: a +1/+1 counter and +1/+1 (4/4, not 4/4 from +2/+2 alone)', ctrs(a).includes('"+1/+1":1') && P2(a) === '4/4', P2(a) + ' ' + ctrs(a));
    // blight and a quiet check that it is each opponent
    start(3); a = put(bear, 1); b = put(bear, 2); await cast(elfL, 0, 'CCG'); await settle(); ok('Each opponent blights 1: a -1/-1 counter on a creature of each opponent', P2(a) === '1/1' && P2(b) === '1/1', P2(a) + ' ' + P2(b) + ' ' + tell(4));
    // Tap three Elves: proliferate (cost + sorcery speed)
    start(); h = put(elfL, 0); put(elf, 0); put(elf, 0); a = put(bear, 0); cur(a).x.counters['+1/+1'] = 1; many = [0]; await use(h, /proliferate/i, ''); many = []; ok('Tap three untapped Elves: Proliferate adds a counter', cur(a).x.counters['+1/+1'] === 2, ctrs(a) + ' ' + tell(3));
    // choose an opponent / that player
    start(3); await cast(offering, 0, 'CCCW'); await settle(); ok('Choose an opponent: I and that one opponent each get three flying Spirits', toks(0, /Spirit/) === 3 && toks(1, /Spirit/) + toks(2, /Spirit/) === 3, toks(0, /Spirit/) + ' ' + toks(1, /Spirit/) + ' ' + toks(2, /Spirit/));
    // each opponent who doesn't control an Elf
    start(3); a = put(archer, 0); put(elf, 2); await attack2(0, [a], 1); await settle(); ok("Each opponent who doesn't control an Elf loses 1 life (Bob does, Cid does not)", life(1) === 39 && life(2) === 40, life(1) + ' ' + life(2));
    // prevent all combat damage by non-Elves
    start(); a = put(bear, 1); await attack2(1, [a], 0); await cast(ambush, 0, 'CCCG'); await settle(); await dmgStep(); ok('Prevent all combat damage by non-Elf creatures: the Bear deals none, and an Elf token was made', life(0) === 40 && toks(0, /Elf/) === 1, life(0) + ' ' + toks(0, /Elf/) + ' ' + tell(3));
    // cost: put a -1/-1 counter on this creature
    start(); a = put(druid, 0); cur(a).x.tapped = true; await use(a, /untap/i, ''); ok('Cost "Put a -1/-1 counter on this creature": untaps it and leaves a counter', !cur(a).x.tapped && cur(a).x.counters['-1/-1'] === 1, cur(a).x.tapped + ' ' + ctrs(a) + ' ' + tell(3));
    // whenever a -1/-1 counter is put on a creature
    start(); put(defenses, 0); a = put(bear, 1); await cast(blighter, 0, 'CB'); await settle(); ok('Whenever a -1/-1 counter is put on a creature: an Elf Warrior token', toks(0, /Elf Warrior/) === 1 && P2(a) === '1/1', toks(0, /Elf Warrior/) + ' ' + tell(4));
    // additional counters equal to a toughness
    start(); put(arwen, 0); b = await cast(bear, 0, 'CG'); await settle(); ok('Each other creature enters with additional counters equal to this creature\'s toughness (3)', (cur(b).x.counters['+1/+1'] || 0) === 3, ctrs(b) + ' ' + tell(3));
    // plus
    start(); a = put(abom, 0); put(elf, 0); give(elf, 0, 'graveyard'); give(elf, 0, 'graveyard'); checkState(); ok('Elves I control plus Elf cards in my graveyard (2 + 2 = 4/4)', P2(a) === '4/4', P2(a));
    // cost cuts with "with flying"
    start(); put(warden, 0); a = await cast(wbird, 0, 'W'); ok('Creature spells with flying cost {1} less', where(a) === 'battlefield', where(a) + ' ' + tell(3));
    start(); put(bird, 0); put(bird, 0); put(wbird, 0); a = await cast(lordE, 0, 'CCCU'); ok('This spell costs {X} less, X = total power of creatures with flying (4): {3}{U}{U} needed', where(a) === 'hand', where(a)); a = await cast(lordE, 0, 'CCCUU'); ok('…five mana is enough', where(a) === 'battlefield', where(a) + ' ' + tell(3));
    // alt cost: tap four untapped creatures with flying
    start(); for (let i = 0; i < 4; i++) put(bird, 0); optPick = (t, opts) => Math.max(0, opts.findIndex(o => /tap four|different/i.test(o))); a = await cast(seph, 0, 'W'); optPick = 0; ok('Pay {W} and tap four untapped flyers rather than pay the mana cost', where(a) === 'battlefield', where(a) + ' ' + asked.slice(-1) + ' ' + tell(3));
    // three or more flyers attack: each player gains control of a nonland permanent controlled by the player to their right
    start(); h = put(inniaz, 0); a = put(bird, 0); b = put(bird, 0); c = put(bear, 1); await attack2(0, [h, a, b], 1); await settle(); ok('Three flyers attack: the permanents change hands (I get the Bear, Bob gets one of mine)', P(0).z.battlefield.some(y => y.uid === c.uid) && P(1).z.battlefield.some(y => y.owner === 0), names(0, 'battlefield') + ' | ' + names(1, 'battlefield') + ' ' + tell(5));
    start(); h = put(inniaz, 0); a = put(bird, 0); put(bear, 1); await attack2(0, [h, a], 1); await settle(); ok('…two flyers is not enough', names(1, 'battlefield') === 'Grizzly Bears', names(1, 'battlefield'));
    start(3); h = put(inniaz, 0); a = put(bird, 0); b = put(bird, 0); put(bear, 1); put(cmc1, 2); await attack2(0, [h, a, b], 1); await settle(); ok('In a three-player game each player takes one from the player on their right', [0, 1, 2].every(i => P(i).z.battlefield.some(y => y.owner !== i)), [0, 1, 2].map(i => names(i, 'battlefield')).join(' | '));
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
