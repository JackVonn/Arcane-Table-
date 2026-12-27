// More keywords: abilities had until end of turn, backup, bestow, prototype, cleave, emerge, tribute, amplify,
// reconfigure, fortify, reinforce, kicker written in words, two kickers, escalate, affinity for anything, provoke.
//   bash run.sh tests60.js
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const mk = (name, type, mana, text, pt, cmc) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: cmc || 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '' });
    const land = mk('Wastes', 'Basic Land', '', '{T}: Add {C}.');
    const bear = mk('Grizzly Bears', 'Creature — Bear', '{1}{G}', '', '2/2', 2);
    const beast = mk('Test Beast', 'Creature — Beast', '{3}{G}', '', '4/4', 4);
    const helix = mk('Test Helix', 'Instant', '{U}', 'Until end of turn, target creature gains "{T}: Draw a card."', '', 1);
    const rally = mk('Test Rally', 'Instant', '{1}{R}', 'Target creature gets +2/+0 and gains "Whenever this creature attacks, you gain 3 life." until end of turn.', '', 2);
    const backer = mk('Test Backer', 'Creature — Dragon', '{4}{W}', 'Backup 1 (When this creature enters, put a +1/+1 counter on target creature. If that\'s another creature, it gains the following abilities until end of turn.)\nFlying\nWhenever this creature attacks, you gain 2 life.', '3/4', 5);
    const dryad = mk('Test Bestower', 'Enchantment Creature — Nymph', '{1}{W}', 'Bestow {3}{W} (If you cast this card for its bestow cost, it\'s an Aura spell with enchant creature. It becomes a creature again if it\'s not attached to a creature.)\nFlying\nEnchanted creature gets +2/+2 and has flying.', '2/2', 2);
    const plow = mk('Test Prototype', 'Artifact Creature — Construct', '{7}', 'Prototype {2}{R} — 3/2 (You may cast this spell with different mana cost, color, and size. It keeps its abilities and types.)\nTrample', '6/6', 7);
    const flare = mk('Test Cleaver', 'Instant', '{B}', 'Cleave {3}{B} (You may cast this spell for its cleave cost. If you do, remove the words in square brackets in its rules text.)\nDestroy target [tapped] creature.', '', 1);
    const crab = mk('Test Emerger', 'Creature — Eldrazi Crab', '{7}', 'Emerge {5}{U} (You may cast this spell by paying {5}{U} and sacrificing a creature. The total cost is reduced by the sacrificed creature\'s mana value.)', '5/6', 7);
    const oracle = mk('Test Tributer', 'Creature — Minotaur', '{2}{R}', 'Tribute 2 (As this creature enters, an opponent of your choice may put two +1/+1 counters on it.)\nWhen this creature enters, if tribute wasn\'t paid, draw a card.', '3/1', 3);
    const remains = mk('Test Amplifier', 'Creature — Beast', '{2}{G}', 'Amplify 1 (As this creature enters, put a +1/+1 counter on it for each Beast card you reveal in your hand.)', '1/1', 3);
    const boar = mk('Test Reconfigurer', 'Artifact Creature — Equipment Boar', '{2}{G}', 'Equipped creature gets +3/+2.\nReconfigure {2} ({2}: Attach to target creature you control; or unattach from a creature. Reconfigure only as a sorcery. While attached, this isn\'t a creature.)', '3/2', 3);
    const garrison = mk('Test Garrison', 'Artifact — Fortification', '{2}', 'Fortify {3} ({3}: Attach to target land you control. Fortify only as a sorcery.)', '', 2);
    const swell = mk('Test Reinforcer', 'Creature — Kithkin', '{2}{W}', 'Reinforce 2—{1}{W} ({1}{W}, Discard this card: Put two +1/+1 counters on target creature.)', '2/2', 3);
    const timber = mk('Test Timber', 'Sorcery', '{G}', 'Kicker—Sacrifice a land. (You may sacrifice a land in addition to any other costs as you cast this spell.)\nYou gain 2 life. If this spell was kicked, draw a card.', '', 1);
    const volver = mk('Test Volver', 'Creature — Volver', '{2}{G}', 'Kicker {1}{U} and/or {B} (You may pay an additional {1}{U} and/or {B} as you cast this spell.)\nIf this creature was kicked with its {1}{U} kicker, it enters with two +1/+1 counters on it and with flying.\nWhen this creature enters, if it was kicked with its {B} kicker, each opponent loses 2 life.', '3/3', 3);
    const collective = mk('Test Collective', 'Sorcery', '{1}{R}', 'Escalate {1} (Pay this cost for each mode chosen beyond the first.)\nChoose one or more —\n• You gain 2 life.\n• Draw a card.\n• Each opponent loses 1 life.', '', 2);
    const phalanx = mk('Test Phalanx', 'Creature — Human Soldier', '{5}{W}', 'Affinity for creatures (This spell costs {1} less to cast for each creature you control.)', '4/4', 6);
    const keeper = mk('Test Tomekeeper', 'Creature — Construct', '{4}', 'When this creature enters, choose up to one —\n• You gain 3 life.\n• Draw a card.', '3/3', 4);
    const grappler = mk('Test Provoker', 'Creature — Goblin', '{R}', 'Provoke (Whenever this creature attacks, you may have target creature defending player controls untap and block it if able.)', '1/1', 1);
    const vraska = mk('Test Compleated', 'Legendary Planeswalker — Vraska', '{4}{B}{B/P}', 'Compleated ({B/P} can be paid with {B} or 2 life. If life was paid, this planeswalker enters with two fewer loyalty counters.)\n0: You draw a card and lose 1 life.', '', 6);
    vraska.loy = '6';
    const all = [land, bear, beast, helix, rally, backer, dryad, plow, flare, crab, oracle, remains, boar, garrison, swell, timber, volver, collective, phalanx, keeper, grappler, vraska];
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
    let want = [], yes = true, optPick = 0, toasts = [], text = '0', many = [];
    const toast0 = toast; toast = (m, t) => { toasts.push(String(m)); return toast0(m, t); };
    pickTarget = async (t, cands) => { const w = want.shift(); return cands.find(c => w && (w.p != null && c.k === 'player' ? c.p === w.p : c.uid === w.uid)) || cands[0]; };
    confirmBox = async (msg) => typeof yes === 'function' ? yes(String(msg)) : yes;
    pickOption = async (t, opts) => typeof optPick === 'function' ? optPick(String(t), opts) : optPick;
    pickMany = async () => many;
    pickCards = async (t, items, o) => items.slice(0, (o && o.max) || 1).map(i => i.uid);
    pickPlayer = async (t, opts, d) => d != null ? d : opts[0];
    askText = async () => text;
    const POOL = 'WWWWUUUUBBBBRRRRGGGGCCCCCCCC';
    const hold = async (c, p = 0, pool = POOL) => { const x = give(c, p); P(p).pool = null; mana(p, pool); await playCard(findInst(x.uid)); await wait(60); return x; };
    const cast = async (c, p = 0, pool = POOL) => { const x = await hold(c, p, pool); await settle(); P(p).pool = null; return x; };
    const unread = c => unreadLines(c, trigLines(c)).map(u => u.text || u.line || u).join(' | ');
    const hand = p => P(p).z.hand.length;
    const menu = async (y, a, pool = POOL) => { const f = findInst(y.uid); P(f.p).pool = null; mana(f.p, pool); await ctxExtraAct(a, f); await wait(60); await settle(); const left = Object.values(P(f.p).pool || {}).reduce((s, v) => s + v, 0); P(f.p).pool = null; return left; };
    const items = y => { const it = []; ctxExtra(it, findInst(y.uid)); return it.map(i => i[0] + '→' + i[1]).join(' | '); };
    const use = async (x, re, pool = POOL) => { const f = findInst(x.uid), ab = abilitiesOf(f.zone === 'battlefield' ? cardNow(f.x) : f.x.card).find(a => a.zone === f.zone && re.test(a.label || a.effect || '')); if (!ab) return 'no such ability'; P(f.p).pool = null; mana(f.p, pool); const r = await activate(f, ab); await wait(60); await settle(); P(f.p).pool = null; return r; };
    const attack = async (y, def = 1) => { G.phase = 'attack'; await toggleAttack(y, findInst(y.uid).p, def); };
    const declare = async () => { nextPhase(); await settle(); await wait(40); };
    const lib = (p, n = 6) => { for (let i = 0; i < n; i++) give(land, p, 'library'); };
    let x, y, b, h, l, left;

    for (const c of [helix, rally, backer, dryad, plow, flare, crab, oracle, remains, boar, garrison, swell, timber, volver, collective, phalanx, keeper, grappler, vraska]) ok(`${c.name}: nothing is left to the players`, !unread(c), unread(c));

    // ---------- abilities had until end of turn ----------
    start(); lib(0); b = put(bear, 0); want = [{ uid: b.uid }]; await cast(helix, 0); h = hand(0);
    ok('A creature given an ability in quotes has it', abilitiesOf(cardNow(b)).some(a => /Draw a card/.test(a.effect)), abilitiesOf(cardNow(b)).map(a => a.label).join('|'));
    await use(b, /Draw a card/);
    ok('…and can use it', hand(0) === h + 1 && b.tapped, `${hand(0) - h} ${b.tapped}`);
    endTurn(); await settle(); await wait(60);
    ok('…until end of turn', !abilitiesOf(cardNow(b)).length && !b.abT, JSON.stringify(b.abT));
    start(); b = put(bear, 0); want = [{ uid: b.uid }]; await cast(rally, 0); l = P(0).life;
    await attack(b); await declare();
    ok('"gets +2/+0 and gains "Whenever this creature attacks, …" until end of turn"', pt(b, 0).join('/') === '4/2' && P(0).life === l + 3, `${pt(b, 0).join('/')} ${P(0).life - l}`);

    // ---------- backup ----------
    start(); b = put(bear, 0); want = [{ uid: b.uid }]; x = await cast(backer, 0); l = P(0).life;
    ok('Backup 1 on another creature: a +1/+1 counter, and the abilities below it for the turn', b.counters['+1/+1'] === 1 && kws(b, 0).has('flying') && (b.abT || []).length === 1 && !x.counters['+1/+1'], `${JSON.stringify(b.counters)} ${[...kws(b, 0)]} ${JSON.stringify(b.abT)}`);
    await attack(b); await declare();
    ok('…the creature uses the ability it was handed', P(0).life === l + 2, P(0).life - l);
    start(); x = give(backer, 0); P(0).pool = null; mana(0, POOL); pickTarget = async (t, cands) => cands.find(c => c.uid === x.uid) || cands[0]; await playCard(findInst(x.uid)); await settle(); P(0).pool = null;
    pickTarget = async (t, cands) => { const w = want.shift(); return cands.find(c => w && (w.p != null && c.k === 'player' ? c.p === w.p : c.uid === w.uid)) || cands[0]; };
    ok('Backup on itself: only the counter', x.counters['+1/+1'] === 1 && !(x.abT || []).length && pt(x, 0).join('/') === '4/5', `${JSON.stringify(x.counters)} ${JSON.stringify(x.abT)}`);

    // ---------- bestow ----------
    start(); x = await cast(dryad, 0);
    ok('A bestow card cast the usual way is a creature', where(x) === 'battlefield' && isCreature(x) && x.att == null && pt(x, 0).join('/') === '2/2');
    start(); b = put(bear, 0); x = give(dryad, 0); want = [{ uid: b.uid }];
    ok('…the hand menu offers bestow', /x:bestow/.test(items(x)), items(x));
    left = await menu(x, 'x:bestow', 'WWWWW');
    ok('Bestow: it costs the bestow cost and is an Aura on the creature', where(x) === 'battlefield' && x.att === b.uid && !isCreature(x) && left === 1 && /Aura/.test(x.card.type), `${where(x)} ${x.att === b.uid} ${isCreature(x)} left ${left}`);
    ok('…the creature gets what it gives', pt(b, 0).join('/') === '4/4' && kws(b, 0).has('flying'), pt(b, 0).join('/'));
    G.active = 1; want = [{ uid: b.uid }]; moveInst(b.uid, 0, 'graveyard'); checkState(); await settle(); G.active = 0;
    ok('…when that creature is gone it is a creature again, not lost', where(x) === 'battlefield' && isCreature(x) && x.card === dryad && !x.view && pt(x, 0).join('/') === '2/2', `${where(x)} ${isCreature(x)} ${x.card.name}`);

    // ---------- prototype ----------
    start(); x = await cast(plow, 0, 'CCCCCCC');
    ok('A prototype card cast the usual way has its full size', where(x) === 'battlefield' && pt(x, 0).join('/') === '6/6' && !colorsOf(x.card).size, `${where(x)} ${pt(x, 0).join('/')}`);
    start(); x = give(plow, 0); left = await menu(x, 'x:proto', 'RCCC');
    ok('Cast as a prototype: the other cost, size and colour, the same abilities', where(x) === 'battlefield' && left === 1 && pt(x, 0).join('/') === '3/2' && colorsOf(x.card).has('R') && kws(x, 0).has('trample') && x.base === plow, `${where(x)} left ${left} ${pt(x, 0).join('/')}`);
    moveInst(x.uid, 0, 'hand');
    ok('…in the hand it is the printed card again', x.card === plow && !x.view && !x.base);

    // ---------- cleave ----------
    start(); b = put(bear, 1); x = give(flare, 0); toasts = []; P(0).pool = null; mana(0, 'B'); await playCard(findInst(x.uid)); await settle(); P(0).pool = null;
    ok('A cleave spell cast the usual way keeps the words in brackets: an untapped creature is no target', where(x) === 'hand' && where(b) === 'battlefield', `${where(x)} ${toasts.join('|')}`);
    b.tapped = true; want = [{ uid: b.uid }]; P(0).pool = null; mana(0, 'B'); await playCard(findInst(x.uid)); await settle(); P(0).pool = null;
    ok('…a tapped one is', where(b) === 'graveyard' && where(x) === 'graveyard', `${where(b)} ${where(x)}`);
    start(); b = put(bear, 1); x = give(flare, 0); want = [{ uid: b.uid }]; left = await menu(x, 'x:cleave', 'BBCCC');
    ok('Cast with cleave: the bracketed words are gone', where(b) === 'graveyard' && where(x) === 'graveyard' && left === 1 && x.card === flare && !x.view, `${where(b)} ${where(x)} left ${left}`);

    // ---------- emerge ----------
    start(); b = put(bear, 0); x = give(crab, 0); left = await menu(x, 'x:emerge', 'UCCCC');
    ok('Emerge: a creature is sacrificed and its mana value comes off the cost', where(x) === 'battlefield' && where(b) === 'graveyard' && left === 1, `${where(x)} ${where(b)} left ${left}`);
    start(); x = give(crab, 0); toasts = []; await menu(x, 'x:emerge', 'UCCCCC');
    ok('…not without a creature to sacrifice', where(x) === 'hand', toasts.join('|'));

    // ---------- tribute, amplify ----------
    start(); lib(0); yes = m => !/tribute/i.test(m); h = hand(0); x = await cast(oracle, 0);
    ok('Tribute not paid: no counters, and "if tribute wasn\'t paid" happens', !x.counters['+1/+1'] && x.tribute === false && hand(0) === h + 1, `${JSON.stringify(x.counters)} ${hand(0) - h}`);
    start(); lib(0); yes = true; h = hand(0); x = await cast(oracle, 0);
    ok('Tribute paid: two +1/+1 counters and nothing else', x.counters['+1/+1'] === 2 && hand(0) === h, `${JSON.stringify(x.counters)} ${hand(0) - h}`);
    start(); give(beast, 0); give(beast, 0); give(bear, 0); x = await cast(remains, 0);
    ok('Amplify 1: a counter for each card in hand of its creature type', x.counters['+1/+1'] === 2, JSON.stringify(x.counters));

    // ---------- reconfigure, fortify, reinforce ----------
    start(); x = put(boar, 0); b = put(bear, 0); want = [{ uid: b.uid }]; await use(x, /attach it to/);
    ok('Reconfigure: attached, it is not a creature and the creature gets its bonus', x.att === b.uid && !isCreature(x) && pt(b, 0).join('/') === '5/4', `${x.att === b.uid} ${isCreature(x)} ${pt(b, 0).join('/')}`);
    await use(x, /unattach it/);
    ok('…unattached, it is a creature again', x.att == null && isCreature(x) && pt(b, 0).join('/') === '2/2' && pt(x, 0).join('/') === '3/2', `${x.att} ${isCreature(x)}`);
    want = [{ uid: b.uid }]; await use(x, /attach it to/); moveInst(b.uid, 0, 'graveyard'); checkState();
    ok('…and when the creature it was on is gone', x.att == null && isCreature(x) && where(x) === 'battlefield', `${x.att} ${isCreature(x)} ${where(x)}`);
    start(); x = put(garrison, 0); y = put(land, 0); want = [{ uid: y.uid }]; await use(x, /^Fortify/);
    ok('Fortify attaches to a land', x.att === y.uid, x.att);
    start(); b = put(bear, 0); x = give(swell, 0); want = [{ uid: b.uid }]; await use(x, /counters? on target creature/i, 'WW');
    ok('Reinforce: discarded from the hand for +1/+1 counters on a creature', where(x) === 'graveyard' && b.counters['+1/+1'] === 2, `${where(x)} ${JSON.stringify(b.counters)}`);

    // ---------- kicker ----------
    start(); lib(0); y = put(land, 0); yes = true; h = hand(0); l = P(0).life; x = await cast(timber, 0, 'G');
    ok('"Kicker—Sacrifice a land": the land is sacrificed and the spell is kicked', where(y) === 'graveyard' && P(0).life === l + 2 && hand(0) === h + 1, `${where(y)} ${P(0).life - l} ${hand(0) - h}`);
    start(); lib(0); y = put(land, 0); yes = false; h = hand(0); l = P(0).life; x = await cast(timber, 0, 'G'); yes = true;
    ok('…or not', where(y) === 'battlefield' && P(0).life === l + 2 && hand(0) === h, `${where(y)} ${hand(0) - h}`);
    start(); l = P(1).life; yes = m => /\{1\}\{U\}/.test(m) && !/other kicker/.test(m); x = give(volver, 0); P(0).pool = null; mana(0, 'GCCUC'); await playCard(findInst(x.uid)); await settle(); left = Object.values(P(0).pool || {}).reduce((s, v) => s + v, 0); P(0).pool = null;
    ok('Two kickers, the first paid: its counters and flying, not the other\'s ability', x.counters['+1/+1'] === 2 && kws(x, 0).has('flying') && P(1).life === l && left === 0, `${JSON.stringify(x.counters)} ${P(1).life - l} left ${left}`);
    start(); l = P(1).life; yes = m => /other kicker/.test(m); x = await cast(volver, 0, 'GCCB');
    ok('…the second paid: its ability, not the first\'s counters', !x.counters['+1/+1'] && !kws(x, 0).has('flying') && P(1).life === l - 2, `${JSON.stringify(x.counters)} ${P(1).life - l}`);
    start(); l = P(1).life; yes = true; x = await cast(volver, 0, 'GCCUCB');
    ok('…both paid: both', x.counters['+1/+1'] === 2 && P(1).life === l - 2 && countPhrase('times it was kicked', 0, x, false) === 2, `${JSON.stringify(x.counters)} ${P(1).life - l}`);

    // ---------- escalate, affinity, up to one, provoke ----------
    start(); lib(0); let picks = [0, 0, null]; optPick = () => picks.shift(); h = hand(0); l = P(0).life; x = give(collective, 0); P(0).pool = null; mana(0, 'RCC'); await playCard(findInst(x.uid)); await settle();
    left = Object.values(P(0).pool || {}).reduce((s, v) => s + v, 0); P(0).pool = null; optPick = 0;
    ok('Escalate: a second mode costs {1} more', P(0).life === l + 2 && hand(0) === h + 1 && left === 0 && where(x) === 'graveyard', `${P(0).life - l} ${hand(0) - h} left ${left} ${where(x)}`);
    start(); lib(0); picks = [0, 0, null]; optPick = () => picks.shift(); x = give(collective, 0); P(0).pool = null; mana(0, 'RC'); toasts = []; await playCard(findInst(x.uid)); await settle(); P(0).pool = null; optPick = 0;
    ok('…and can\'t be had for nothing', where(x) === 'hand', where(x));
    start(); put(bear, 0); put(bear, 0); put(bear, 0); x = give(phalanx, 0); P(0).pool = null; mana(0, 'WCC'); await playCard(findInst(x.uid)); await settle(); P(0).pool = null;
    ok('Affinity for creatures: {1} less for each creature you control', where(x) === 'battlefield', where(x));
    start(); lib(0); many = [0]; l = P(0).life; h = hand(0); x = await cast(keeper, 0);
    ok('"Choose up to one —": one mode chosen', P(0).life === l + 3 && hand(0) === h, `${P(0).life - l} ${hand(0) - h}`);
    start(); lib(0); many = []; l = P(0).life; h = hand(0); x = await cast(keeper, 0);
    ok('…or none', P(0).life === l && hand(0) === h, `${P(0).life - l} ${hand(0) - h}`);
    start(); x = put(grappler, 0); b = put(bear, 1, { tapped: true }); yes = true; want = [{ uid: b.uid }]; await attack(x); await declare();
    ok('Provoke: the chosen creature untaps', b.tapped === false && G.log.some(e => /blocks this creature this combat if able/.test(e.msg || '')), b.tapped);
    start(); x = await cast(vraska, 0, 'BBCCCC');
    ok('A compleated planeswalker paid for with mana has its full loyalty', where(x) === 'battlefield' && x.counters.loyalty === 6, `${where(x)} ${JSON.stringify(x.counters)}`);
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
