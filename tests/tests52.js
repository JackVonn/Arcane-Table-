// Rules a card states are applied when the card says them, not when it merely mentions them: what can't be countered,
// what doesn't untap, extra land plays, hand size, who may cast and when, flash, doublers, and the price of attacking.
//   bash run.sh tests52.js
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const mk = (name, type, mana, text, pt, cmc, loy) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: cmc || 0, type, text: text || '', pt: pt || '', loy: loy || '', img: '', sm: '', back: '' });
    const land = mk('Wastes', 'Basic Land', '', '{T}: Add {C}.');
    const forest = mk('Forest', 'Basic Land — Forest', '', '({T}: Add {G}.)');
    const bear = mk('Grizzly Bears', 'Creature — Bear', '{1}{G}', '', '2/2', 2);
    const giant = mk('Hill Giant', 'Creature — Giant', '{3}{R}', '', '3/3', 4);
    const elf = mk('Llanowar Test', 'Creature — Elf', '{G}', '', '1/1', 1);
    const human = mk('Test Human', 'Creature — Human', '{W}', '', '1/1', 1);
    const cancel = mk('Cancel', 'Instant', '{1}{U}{U}', 'Counter target spell.', '', 3);
    const bolt = mk('Test Bolt', 'Instant', '{R}', 'Test Bolt deals 3 damage to any target.', '', 1);
    const herald = mk("Gaea's Herald", 'Creature — Elf', '{1}{G}', "Creature spells can't be countered.", '1/1', 2);
    const rhythm = mk('Rhythm of the Wild', 'Enchantment', '{1}{R}{G}', "Creature spells you control can't be countered.\nNontoken creatures you control have riot.", '', 3);
    const verdict = mk('Supreme Verdict', 'Sorcery', '{1}{W}{W}{U}', "This spell can't be countered.\nDestroy all creatures.", '', 4);
    const banefire = mk('Banefire', 'Sorcery', '{X}{R}', "Banefire deals X damage to any target.\nIf X is 5 or more, this spell can't be countered and the damage can't be prevented.", '', 1);
    const veil = mk('Test Veil', 'Instant', '{G}', "Spells you control can't be countered this turn.", '', 1);
    const shusher = mk('Vexing Shusher', 'Creature — Goblin Shaman', '{R/G}{R/G}', "This spell can't be countered.\n{R/G}: Target spell can't be countered.", '2/2', 2);
    const claus = mk('Claustrophobia', 'Enchantment — Aura', '{1}{U}{U}', "Enchant creature\nWhen this Aura enters, tap enchanted creature.\nEnchanted creature doesn't untap during its controller's untap step.", '', 3);
    const veldt = mk('Veldt', 'Land', '', "This land doesn't untap during your untap step if it has a depletion counter on it.\nAt the beginning of your upkeep, remove a depletion counter from this land.\n{T}: Add {G} or {W}. Put a depletion counter on this land.");
    const meek = mk('Meekstone', 'Artifact', '{1}', "Creatures with power 3 or greater don't untap during their controllers' untap steps.", '', 1);
    const frost = mk('Frost Breath Test', 'Instant', '{2}{U}', "Tap target creature. It doesn't untap during its controller's next untap step.", '', 3);
    const regent = mk('Icefall Regent', 'Creature — Dragon', '{3}{U}{U}', "Flying\nWhen this creature enters, tap target creature an opponent controls. That creature doesn't untap during its controller's untap step for as long as you control this creature.", '4/3', 5);
    const spores = mk('Test Spores', 'Enchantment — Aura', '{U}', 'Enchant creature\nEnchanted creature has "This creature doesn\'t untap during your untap step."', '', 1);
    const golem = mk('Battered Golem', 'Artifact Creature — Golem', '{3}', "This creature doesn't untap during your untap step.\nWhenever an artifact enters, you may untap this creature.", '3/2', 3);
    const coffin = mk('Test Coffin', 'Artifact', '{4}', "You may choose not to untap this artifact during your untap step.\n{3}, {T}: Draw a card.", '', 4);
    const explo = mk('Exploration', 'Enchantment', '{G}', 'You may play an additional land on each of your turns.', '', 1);
    const company = mk("Thranduil's Company", 'Creature — Elf', '{2}{G}', 'As long as you control another Elf, you may play an additional land on each of your turns.', '2/2', 3);
    const rites = mk('Rites of Flourishing', 'Enchantment', '{2}{G}', "At the beginning of each player's draw step, that player draws an additional card.\nEach player may play an additional land on each of their turns.", '', 3);
    const nog = mk('Test Nog', 'Creature — Ferengi', '{1}{G}', '{3}: Test Nog gains "You may play an additional land on each of your turns." until end of turn.', '1/1', 2);
    const explore = mk('Explore', 'Sorcery', '{1}{G}', 'You may play an additional land this turn.\nDraw a card.', '', 2);
    const tower = mk('Reliquary Tower', 'Land', '', 'You have no maximum hand size.\n{T}: Add {C}.');
    const price = mk('Price of Knowledge', 'Enchantment', '{6}', 'Players have no maximum hand size.', '', 6);
    const eater = mk('Thought Eater', 'Creature — Beast', '{1}{U}', 'Flying\nYour maximum hand size is reduced by three.', '2/2', 2);
    const profusion = mk('Null Test', 'Enchantment', '{4}{B}{B}', 'Your maximum hand size is two.', '', 6);
    const law = mk('Rule of Law', 'Enchantment', '{2}{W}', "Each player can't cast more than one spell each turn.", '', 3);
    const abolisher = mk('Grand Abolisher', 'Creature — Human Cleric', '{W}{W}', "During your turn, your opponents can't cast spells or activate abilities of artifacts, creatures, or enchantments.", '2/2', 2);
    const silence = mk('Silence', 'Instant', '{W}', "Your opponents can't cast spells this turn.", '', 1);
    const steel = mk('Steel Golem', 'Artifact Creature — Golem', '{3}', "You can't cast creature spells.", '3/4', 3);
    const teferi = mk('Teferi, Mage of Zhalfir', 'Legendary Creature — Human Wizard', '{2}{U}{U}{U}', 'Flash\nCreature cards you own that aren\'t on the battlefield have flash.\nEach opponent can cast spells only any time they could cast a sorcery.', '3/4', 5);
    const leyline = mk('Leyline of Anticipation', 'Enchantment', '{2}{U}{U}', 'You may cast spells as though they had flash.', '', 4);
    const equinox = mk('Vernal Equinox', 'Enchantment', '{3}{G}', 'Any player may cast creature and enchantment spells as though they had flash.', '', 4);
    const bard = mk("Bard's Test", 'Sorcery', '{G}', 'You may cast this spell as though it had flash if you control a Human.\nYou gain 2 life.', '', 1);
    const antics = mk('Test Antics', 'Sorcery', '{U}', 'You may cast this spell as though it had flash if you pay {2} more to cast it.\nYou gain 2 life.', '', 1);
    const vigor = mk('Primal Vigor', 'Enchantment', '{4}{G}', 'If one or more tokens would be created, twice that many of those tokens are created instead.\nIf one or more +1/+1 counters would be put on a creature, twice that many +1/+1 counters are put on that creature instead.', '', 5);
    const scales = mk('Hardened Scales', 'Enchantment', '{G}', 'If one or more +1/+1 counters would be put on a creature you control, that many plus one +1/+1 counters are put on it instead.', '', 1);
    const season = mk('Doubling Season', 'Enchantment', '{4}{G}', 'If an effect would create one or more tokens under your control, it creates twice that many of those tokens instead.\nIf an effect would put one or more counters on a permanent you control, it puts twice that many of those counters on that permanent instead.', '', 5);
    const vorin = mk('Vorinclex, Monstrous Raider', 'Legendary Creature — Phyrexian Praetor', '{4}{G}{G}', 'Trample, haste\nIf you would put one or more counters on a permanent or player, put twice that many of each of those kinds of counters on that permanent or player instead.\nIf an opponent would put one or more counters on a permanent or player, they put half that many of each of those kinds of counters on that permanent or player instead, rounded down.', '6/6', 6);
    const growth = mk('Test Growth', 'Instant', '{G}', 'Put two +1/+1 counters on target creature.', '', 1);
    const rally = mk('Test Rally', 'Sorcery', '{1}{W}', 'Put a +1/+1 counter on each creature you control.', '', 2);
    const soldiers = mk('Raise the Alarm', 'Instant', '{1}{W}', 'Create two 1/1 white Soldier creature tokens.', '', 2);
    const prison = mk('Ghostly Prison', 'Enchantment', '{2}{W}', "Creatures can't attack you unless their controller pays {2} for each creature they control that's attacking you.", '', 3);
    const sphere = mk('Sphere of Safety', 'Enchantment', '{4}{W}', "Creatures can't attack you or planeswalkers you control unless their controller pays {X} for each of those creatures, where X is the number of enchantments you control.", '', 5);
    const walker = mk('Test Walker', 'Legendary Planeswalker — Test', '{3}', '+1: You gain 1 life.', '', 3, '4');
    const sun = mk('The Immortal Sun', 'Legendary Artifact', '{6}', "Players can't activate planeswalkers' loyalty abilities.\nAt the beginning of your draw step, draw an additional card.", '', 6);
    const all = [land, forest, bear, giant, elf, human, cancel, bolt, herald, rhythm, verdict, banefire, veil, shusher, claus, veldt, meek, frost, regent, spores, golem, coffin, explo, company, rites, nog, explore, tower, price, eater, profusion, law, abolisher, silence, steel, teferi, leyline, equinox, bard, antics, vigor, scales, season, vorin, growth, rally, soldiers, prison, sphere, walker, sun];
    Cards.add(all);
    showTab('play'); await wait(200);
    const P = i => G.players[i];
    const start = (n = 2) => {
      ACT = null;
      const seat = (name) => ({ name, bot: false, entries: [{ card: land, n: 60, cmdr: false }] });
      G = buildGame(['Ann', 'Bob', 'Cid'].slice(0, n).map(seat), 40, false);
      G.mull = {}; mullBusy = false; gateFor = 0; G.revealed = true; G.rules = true; G.active = 0; G.phase = 'main1';
      G.players.forEach(pl => { pl.z.hand.length = 0; });
      $('#autoUD').checked = true;
      render();
    };
    const put = (c, p = 0, o = {}) => { const y = inst(c, p); y.sick = false; Object.assign(y, o); if (c.loy) y.counters = { loyalty: +c.loy }; P(p).z.battlefield.push(y); log('test: ' + c.name + ' is put down'); render(); return y; };
    const give = (c, p = 0, zone = 'hand') => { const y = inst(c, p); P(p).z[zone].push(y); log('test: card'); render(); return y; };
    const where = x => (findInst(x.uid) || {}).zone;
    const settle = async () => { for (let k = 0; k < 60 && (stackItems().length || resolving); k++) { if (!resolving) await resolveTop(); await wait(50); } };
    const mana = (p, s) => { const po = poolOf(P(p)); for (const ch of s) po[ch]++; };
    const left = p => Object.values(poolOf(P(p))).reduce((a, b) => a + b, 0);
    let want = [], yes = true, optPick = 0, toasts = [];
    const toast0 = toast; toast = (m, t) => { toasts.push(String(m)); return toast0(m, t); };
    pickTarget = async (t, cands) => { const w = want.shift(); return cands.find(c => w && (w.p != null && c.k === 'player' ? c.p === w.p : c.uid === w.uid)) || cands[0]; };
    confirmBox = async (msg) => typeof yes === 'function' ? yes(String(msg)) : yes;
    pickOption = async (t, opts) => typeof optPick === 'function' ? optPick(t, opts) : optPick;
    pickMany = async (t, items, o) => items.slice(0, (o && o.need) || 1).map(i => i.uid);
    pickCards = async (t, items, o) => items.slice(0, (o && o.need) || 1).map(i => i.uid);
    pickPlayer = async (t, opts, d) => d != null ? d : opts[0];
    let xText = '5'; askText = async () => xText; askNumber = async () => +xText;
    const POOL = 'WWWWUUUUBBBBRRRRGGGGCCCCCCCC';
    const hold = async (c, p = 0, pool = POOL) => { const x = give(c, p); P(p).pool = null; mana(p, pool); await playCard(findInst(x.uid)); await wait(60); return x; };      // cast, left on the stack
    const cast = async (c, p = 0, pool = POOL) => { const x = await hold(c, p, pool); await settle(); P(p).pool = null; return x; };
    const act = async (x, i = 0) => { const f = findInst(x.uid); mana(f.p, 'WWUUBBRRRRRRGGGGCCCC'); await activate(f, abilitiesOf(x.card).filter(a => a.zone === 'battlefield')[i]); await wait(60); };
    const said = re => G.log.some(e => re.test(e.msg));
    const turn = async () => { endTurn(); await settle(); await wait(40); };
    const tappedLands = p => P(p).z.battlefield.filter(x => x.tapped && /Land/.test(x.card.type)).length;

    // ---------- what can't be countered ----------
    start(); put(herald, 1); let sp = await hold(bear); want = [{ uid: sp.uid }]; await cast(cancel, 1);
    ok("Gaea's Herald (anyone's): a creature spell can't be countered", where(sp) === 'battlefield', where(sp));
    start(); sp = await hold(rhythm); want = [{ uid: sp.uid }]; await cast(cancel, 1);
    ok('Rhythm of the Wild on the stack is only an enchantment spell: it is countered', where(sp) === 'graveyard', where(sp));
    start(); put(rhythm); sp = await hold(bear); want = [{ uid: sp.uid }]; await cast(cancel, 1);
    ok('…on the battlefield it protects its controller\'s creature spells', where(sp) === 'battlefield', where(sp));
    start(); put(rhythm, 1); sp = await hold(bear); want = [{ uid: sp.uid }]; await cast(cancel, 1);
    ok('…but not an opponent\'s', where(sp) === 'graveyard', where(sp));
    start(); put(bear, 1); sp = await hold(verdict); want = [{ uid: sp.uid }]; await cast(cancel, 1);
    ok('"This spell can\'t be countered."', where(sp) === 'graveyard' && P(1).z.battlefield.length === 0 && said(/Supreme Verdict can't be countered/), where(sp) + ' ' + P(1).z.battlefield.length);
    start(); xText = '5'; want = [{ p: 1 }]; sp = await hold(banefire); let xv = sp.xv; want = [{ uid: sp.uid }]; await cast(cancel, 1);
    ok('Banefire with X = 5 can\'t be countered', xv === 5 && P(1).life === 35, `x ${xv} life ${P(1).life}`);
    start(); xText = '3'; want = [{ p: 1 }]; sp = await hold(banefire); xv = sp.xv; want = [{ uid: sp.uid }]; await cast(cancel, 1);
    ok('…with X = 3 it is countered', xv === 3 && P(1).life === 40, `x ${xv} life ${P(1).life}`);
    start(); await cast(veil); sp = await hold(bear); want = [{ uid: sp.uid }]; await cast(cancel, 1);
    ok('"Spells you control can\'t be countered this turn."', where(sp) === 'battlefield', where(sp));
    start(); const sh = put(shusher); sp = await hold(bear); want = [{ uid: sp.uid }]; await act(sh); await resolveTop(); await wait(60); want = [{ uid: sp.uid }]; await cast(cancel, 1);
    ok('Vexing Shusher: "Target spell can\'t be countered."', where(sp) === 'battlefield', where(sp));

    // ---------- what doesn't untap ----------
    start(); let b1 = put(bear, 1, { tapped: true }); let au = put(claus, 1); au.att = b1.uid; log('t'); await turn();
    ok('Claustrophobia: the enchanted creature stays tapped in its controller\'s untap step', G.active === 1 && b1.tapped === true, `${G.active} ${b1.tapped}`);
    start(); let v1 = put(veldt, 1, { tapped: true }); v1.counters = { depletion: 2 }; let v2 = put(veldt, 1, { tapped: true }); log('t'); await turn();
    ok('Veldt with a depletion counter stays tapped; one without untaps', v1.tapped === true && v2.tapped === false, `${v1.tapped} ${v2.tapped}`);
    start(); put(meek, 0); let g3 = put(giant, 1, { tapped: true }), b2 = put(bear, 1, { tapped: true }); log('t'); await turn();
    ok('Meekstone: the 3/3 stays tapped, the 2/2 untaps', g3.tapped === true && b2.tapped === false, `${g3.tapped} ${b2.tapped}`);
    start(); b1 = put(bear, 1); want = [{ uid: b1.uid }]; await cast(frost);
    ok('Frost Breath: tapped, and marked without a stun counter', b1.tapped === true && b1.frozen === true && !b1.counters.stun, `${b1.tapped} ${b1.frozen}`);
    await turn();
    ok('…it stays tapped in the next untap step', G.active === 1 && b1.tapped === true && !b1.frozen, `${b1.tapped} ${b1.frozen}`);
    await turn(); await turn();
    ok('…and untaps in the one after', G.active === 1 && b1.tapped === false, `${G.active} ${b1.tapped}`);
    start(); b1 = put(bear, 1); want = [{ uid: b1.uid }]; let rg = await cast(regent);
    ok('Icefall Regent taps the creature', b1.tapped === true && !!b1.pin, `${b1.tapped} ${JSON.stringify(b1.pin)}`);
    await turn(); await turn(); await turn();
    ok('…it stays tapped for as long as the Regent is controlled', G.active === 1 && b1.tapped === true, `${G.active} ${b1.tapped}`);
    moveInst(rg.uid, 0, 'graveyard'); await turn(); await turn();
    ok('…and untaps once the Regent is gone', G.active === 1 && b1.tapped === false, `${G.active} ${b1.tapped}`);
    start(); b1 = put(bear, 1, { tapped: true }); au = put(spores, 1); au.att = b1.uid; let b3 = put(bear, 1, { tapped: true }); log('t'); await turn();
    ok('an Aura that gives "This creature doesn\'t untap…": the host stays tapped, another creature untaps', b1.tapped === true && b3.tapped === false, `${b1.tapped} ${b3.tapped}`);
    start(); let gm = put(golem, 1, { tapped: true }); log('t'); await turn();
    ok('Battered Golem doesn\'t untap', gm.tapped === true, gm.tapped);
    start(); let cf = put(coffin, 1, { tapped: true }), cf2 = put(coffin, 1, { tapped: true }); cf.stay = true; log('t'); await turn();
    ok('"You may choose not to untap": the one kept stays tapped, the other untaps', cf.tapped === true && cf2.tapped === false, `${cf.tapped} ${cf2.tapped}`);

    // ---------- extra land plays ----------
    start(); ok('one land a turn', landLimit(0) === 1, landLimit(0));
    put(explo); ok('Exploration: two', landLimit(0) === 2 && landLimit(1) === 1, `${landLimit(0)} ${landLimit(1)}`);
    start(); put(company); ok("Thranduil's Company without another Elf: one", landLimit(0) === 1, landLimit(0));
    put(elf); ok('…with another Elf: two', landLimit(0) === 2, landLimit(0));
    start(); put(rites); ok('Rites of Flourishing: each player gets one more', landLimit(0) === 2 && landLimit(1) === 2, `${landLimit(0)} ${landLimit(1)}`);
    start(); put(nog); ok('an ability that would only grant the words does not count', landLimit(0) === 1, landLimit(0));
    start(); await cast(explore); ok('Explore: an additional land this turn', landLimit(0) === 2, landLimit(0));
    await turn(); await turn(); ok('…and only this turn', G.active === 0 && landLimit(0) === 1, landLimit(0));

    // ---------- hand size ----------
    start(); ok('seven', maxHand(0) === 7, maxHand(0));
    put(tower); ok('Reliquary Tower: no maximum', maxHand(0) === Infinity && maxHand(1) === 7, `${maxHand(0)} ${maxHand(1)}`);
    start(); put(price, 1); ok('Price of Knowledge: nobody has one', maxHand(0) === Infinity && maxHand(1) === Infinity, `${maxHand(0)} ${maxHand(1)}`);
    start(); put(eater); ok('Thought Eater: four', maxHand(0) === 4, maxHand(0));
    start(); put(profusion); ok('"Your maximum hand size is two."', maxHand(0) === 2, maxHand(0));
    for (let k = 0; k < 5; k++) give(land); P(0).bot = true; await turn(); P(0).bot = false;
    ok('…and the turn ends with two cards in hand', P(0).z.hand.length === 2, P(0).z.hand.length);

    // ---------- who may cast, and when ----------
    start(); put(law, 1); await cast(bolt); toasts = []; let h2 = await hold(bolt);
    ok('Rule of Law: the second spell of the turn is refused', where(h2) === 'hand' && toasts.some(t => /more than one spell each turn/.test(t)), where(h2) + ' ' + toasts.join('|'));
    start(); put(abolisher); toasts = []; h2 = await hold(bolt, 1);
    ok('Grand Abolisher: an opponent can\'t cast during your turn', where(h2) === 'hand' && toasts.some(t => /Grand Abolisher/.test(t)), where(h2));
    start(); put(abolisher, 1); h2 = await hold(bolt, 1);
    ok('…its controller can, on someone else\'s turn', where(h2) === 'stack', where(h2)); await settle();
    start(); await cast(silence); toasts = []; h2 = await hold(bolt, 1);
    ok('Silence: opponents can\'t cast spells this turn', where(h2) === 'hand' && toasts.some(t => /Silence/.test(t)), where(h2));
    h2 = await hold(bolt, 0); ok('…the caster still can', where(h2) === 'stack', where(h2)); await settle();
    start(); put(steel); h2 = await hold(bear); let h3 = await hold(bolt);
    ok('Steel Golem: no creature spells, other spells are fine', where(h2) === 'hand' && where(h3) === 'stack', `${where(h2)} ${where(h3)}`); await settle();
    start(); put(teferi); toasts = []; h2 = await hold(bolt, 1);
    ok('Teferi: an opponent can\'t cast an instant on your turn', where(h2) === 'hand', where(h2));
    await turn(); G.phase = 'main1'; h2 = await hold(bolt, 1);
    ok('…but can in their own main phase', G.active === 1 && where(h2) === 'stack', `${G.active} ${where(h2)}`); await settle();

    // ---------- flash ----------
    start(); h2 = await hold(bear, 1); ok('a creature can\'t be cast on another player\'s turn', where(h2) === 'hand', where(h2));
    start(); put(leyline, 1); h2 = await hold(bear, 1); ok('Leyline of Anticipation: it can', where(h2) === 'stack', where(h2)); await settle();
    start(); put(equinox, 0); h2 = await hold(bear, 1); await settle(); h3 = await hold(verdict, 1);
    ok('Vernal Equinox (any player): creatures yes, sorceries no', where(h2) === 'battlefield' && where(h3) === 'hand', `${where(h2)} ${where(h3)}`); await settle();
    start(); h2 = await hold(bard, 1); ok('"…as though it had flash if you control a Human": without one, no', where(h2) === 'hand', where(h2));
    put(human, 1); h2 = await hold(bard, 1); ok('…with a Human, yes', where(h2) === 'stack', where(h2)); await settle();
    start(); h2 = await hold(antics, 1, 'U'); ok('"…if you pay {2} more": not for {U} alone', where(h2) === 'hand', where(h2));
    start(); h2 = await hold(antics, 1, 'UCC'); ok('…for {U} and {2} more it is cast', where(h2) === 'stack' && left(1) === 0, where(h2) + ' ' + JSON.stringify(P(1).pool)); await settle();
    start(); G.active = 1; h2 = await hold(antics, 1, 'UCC'); ok('…in its owner\'s own main phase it costs only {U}', where(h2) === 'stack' && left(1) === 2, JSON.stringify(P(1).pool)); await settle();

    // ---------- doublers ----------
    start(); put(vigor, 1); await cast(soldiers);
    ok('Primal Vigor (an opponent\'s) doubles your tokens', P(0).z.battlefield.filter(x => x.token).length === 4, P(0).z.battlefield.filter(x => x.token).length);
    let cb = put(bear); want = [{ uid: cb.uid }]; await cast(growth);
    ok('…and your +1/+1 counters', cb.counters['+1/+1'] === 4, cb.counters['+1/+1']);
    start(); put(scales); put(season); cb = put(bear); want = [{ uid: cb.uid }]; await cast(growth);
    ok('Hardened Scales and Doubling Season: (2 + 1) × 2 = 6', cb.counters['+1/+1'] === 6, cb.counters['+1/+1']);
    start(); put(scales); cb = put(bear); let cb2 = put(giant); await cast(rally);
    ok('"a +1/+1 counter on each creature you control" with Hardened Scales: two each', cb.counters['+1/+1'] === 2 && cb2.counters['+1/+1'] === 2, `${cb.counters['+1/+1']} ${cb2.counters['+1/+1']}`);
    start(); put(scales, 1); cb = put(bear); want = [{ uid: cb.uid }]; await cast(growth);
    ok('an opponent\'s Hardened Scales does nothing for you', cb.counters['+1/+1'] === 2, cb.counters['+1/+1']);
    start(); put(vorin, 1); cb = put(bear); want = [{ uid: cb.uid }]; await cast(growth); let ob = put(bear, 1); want = [{ uid: ob.uid }]; await cast(growth, 1);
    ok('Vorinclex: opponents put half as many, its controller twice as many', cb.counters['+1/+1'] === 1 && ob.counters['+1/+1'] === 4, `${cb.counters['+1/+1']} ${ob.counters['+1/+1']}`);

    // ---------- the price of attacking ----------
    start(); put(prison, 1); let at = put(bear); put(forest); put(forest); G.phase = 'attack'; await toggleAttack(at, 0, 1);
    ok('Ghostly Prison: attacking the player costs {2}', at.atkP === 1 && tappedLands(0) === 2, `${at.atkP} ${tappedLands(0)}`);
    start(); put(prison, 1); let pwk = put(walker, 1); at = put(bear); put(forest); put(forest); G.phase = 'attack'; await toggleAttack(at, 0, 'pw:' + pwk.uid);
    ok('…attacking their planeswalker costs nothing', at.atkPW === pwk.uid && tappedLands(0) === 0, `${at.atkPW} ${tappedLands(0)}`);
    start(); put(sphere, 1); put(explo, 1); put(rites, 1); at = put(bear); for (let k = 0; k < 4; k++) put(forest); G.phase = 'attack'; await toggleAttack(at, 0, 1);
    ok('Sphere of Safety with three enchantments: {3}', at.atkP === 1 && tappedLands(0) === 3, `${at.atkP} ${tappedLands(0)}`);
    start(); put(sphere, 1); put(explo, 1); at = put(bear); put(forest); G.phase = 'attack'; toasts = []; await toggleAttack(at, 0, 1);
    ok('…and no attack when it can\'t be paid', at.atkP == null && toasts.some(t => /Sphere of Safety/.test(t)), `${at.atkP} ${toasts.join('|')}`);

    // ---------- planeswalkers under The Immortal Sun ----------
    start(); pwk = put(walker); await activate(findInst(pwk.uid), abilitiesOf(walker)[0]); await settle();
    ok('a loyalty ability works', pwk.counters.loyalty === 5 && P(0).life === 41, `${pwk.counters.loyalty} ${P(0).life}`);
    start(); put(sun, 1); pwk = put(walker); toasts = []; await activate(findInst(pwk.uid), abilitiesOf(walker)[0]); await settle();
    ok('The Immortal Sun: it can\'t be activated', pwk.counters.loyalty === 4 && P(0).life === 40 && toasts.some(t => /Immortal Sun/.test(t)), `${pwk.counters.loyalty} ${P(0).life}`);
  } catch (e) { ok('threw', false, (e && (e.stack || e.message)) || String(e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 400));
