// Keyword actions and sentence shapes: groups without "all", discard your hand, explore, connive, suspect, detain,
// tap or untap, damage prevention, library shuffles, tokens with quoted abilities, earthbend, firebending, support,
// incubate, Mutagen and Role tokens, endure, discover, learn, "when you do", losing the game.
//   bash run.sh tests64.js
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
    const elf = mk('Test Elf', 'Creature — Elf Druid', '{G}', '', '1/1', 1);
    const wiz = mk('Test Wizard', 'Creature — Human Wizard', '{U}', '', '1/1', 1);
    const pinger = mk('Test Pinger', 'Creature — Human Wizard', '{U}', '{T}: You gain 1 life.', '1/1', 1);
    const rally = mk('Test Rally', 'Instant', '{W}', 'Elves you control get +2/+2 until end of turn.', '', 1);
    const captain = mk('Test Captain', 'Creature — Human Soldier', '{2}{W}', 'When this creature enters, other creatures you control get +1/+1 until end of turn.', '2/2', 3);
    const charge = mk('Test Charge', 'Instant', '{R}', 'Attacking creatures get +1/+0 until end of turn.', '', 1);
    const flame = mk('Test Flame', 'Sorcery', '{1}{R}', 'Discard your hand, then draw two cards.', '', 2);
    const scout = mk('Test Scout', 'Creature — Merfolk Scout', '{1}{G}', 'When this creature enters, it explores. (Reveal the top card of your library. Put that card into your hand if it\'s a land. Otherwise, put a +1/+1 counter on this creature, then put the card back or put it into your graveyard.)', '1/1', 2);
    const walker = mk('Test Walker', 'Creature — Elemental', '{1}{G}', 'Whenever a creature you control explores, you gain 3 life.', '1/3', 2);
    const toluz = mk('Test Conductor', 'Creature — Human Rogue', '{1}{U}', 'When this creature enters, it connives. (Draw a card, then discard a card. If you discarded a nonland card, put a +1/+1 counter on this creature.)', '1/1', 2);
    const doubt = mk('Test Doubt', 'Instant', '{U}', 'Suspect target creature. (A suspected creature has menace and can\'t block.)', '', 1);
    const lyev = mk('Test Skyknight', 'Creature — Human Knight', '{1}{W}{U}', 'Flying\nWhen this creature enters, detain target nonland permanent an opponent controls.', '3/1', 3);
    const twiddle = mk('Test Twiddle', 'Instant', '{U}', 'You may tap or untap target permanent.', '', 1);
    const mend = mk('Test Mend', 'Instant', '{W}', 'Prevent the next 3 damage that would be dealt to any target this turn.', '', 1);
    const sanct = mk('Test Sanctuary', 'Instant', '{1}{W}', 'Prevent all damage that would be dealt to target creature this turn.', '', 2);
    const calm = mk('Test Calm', 'Instant', '{2}{W}', 'Prevent all damage that would be dealt this turn.', '', 3);
    const crack = mk('Test Skullcrack', 'Instant', '{R}', "Damage can't be prevented this turn.", '', 1);
    const muzzle = mk('Test Muzzle', 'Instant', '{W}', 'Prevent all damage target creature would deal this turn.', '', 1);
    const reshuffle = mk('Test Reshuffle', 'Sorcery', '{G}', 'Shuffle your graveyard into your library.', '', 1);
    const tuck = mk('Test Tuck', 'Instant', '{1}{U}', "Put target creature on the bottom of its owner's library.", '', 2);
    const hatcher = mk('Test Hatcher', 'Sorcery', '{2}{R}', 'Create two 0/1 colorless Eldrazi Spawn creature tokens with "Sacrifice this token: Add {C}."', '', 3);
    const drone = mk('Test Drone', 'Sorcery', '{1}{B}', 'Create a 1/1 colorless Eldrazi Scion creature token. It has "Sacrifice this token: Add {C}."', '', 2);
    const ruff = mk('Test Ruffians', 'Sorcery', '{1}{G}', 'Earthbend 2. (Target land you control becomes a 0/0 creature with haste that\'s still a land. Put two +1/+1 counters on it. When it dies or is exiled, return it to the battlefield tapped.)', '', 2);
    const sage = mk('Test Fire Sage', 'Creature — Human Shaman', '{1}{R}', 'Firebending 2 (Whenever this creature attacks, add {R}{R}. This mana lasts until end of combat.)', '2/2', 2);
    const raptor = mk('Test Raptor', 'Creature — Dinosaur', '{3}{G}', 'When this creature enters, support 2. (Put a +1/+1 counter on each of up to two other target creatures.)', '2/2', 4);
    const awake = mk('Test Awakening', 'Sorcery', '{2}', 'Incubate 3. (Create an Incubator token with three +1/+1 counters on it and "{2}: Transform this token." It transforms into a 0/0 Phyrexian artifact creature.)', '', 2);
    const zoo = mk('Test Escapees', 'Sorcery', '{1}', 'Create a Mutagen token.', '', 1);
    const wicked = mk('Test Mark', 'Sorcery', '{B}', 'Create a Wicked Role token attached to target creature you control.', '', 1);
    const monster = mk('Test Roar', 'Sorcery', '{R}', 'Create a Monster Role token attached to target creature you control.', '', 1);
    const carver = mk('Test Earthcarver', 'Creature — Dog', '{2}{W}', 'When this creature enters, it endures 2. (Put two +1/+1 counters on it or create a 2/2 white Spirit creature token.)', '2/2', 3);
    const hurl = mk('Test Discovery', 'Sorcery', '{2}{R}', 'Discover 3. (Exile cards from the top of your library until you exile a nonland card with that mana value or less. Cast it without paying its mana cost or put it into your hand. Put the rest on the bottom in a random order.)', '', 3);
    const prof = mk('Test Professor', 'Creature — Bird Wizard', '{W}', 'When this creature enters, learn. (You may reveal a Lesson card you own from outside the game and put it into your hand, or discard a card to draw a card.)', '1/1', 1);
    const entangler = mk('Test Entangler', 'Creature — Naga Warrior', '{1}{G}', 'You may exert this creature as it attacks. When you do, it gets +1/+2 until end of turn. (An exerted creature won\'t untap during your next untap step.)', '2/1', 2);
    const adversary = mk('Test Adversary', 'Creature — Wolf', '{1}{G}', 'When this creature enters, you may pay {1}{G}. When you do, put a +1/+1 counter on target creature.', '2/2', 2);
    const torch = mk('Test Torchmaster', 'Creature — Goblin', '{R}', 'When this creature enters, you may blight 1. When you do, target creature gains haste until end of turn. (To blight 1, put a -1/-1 counter on a creature you control.)', '1/1', 1);
    const vis = mk('Test Vis', 'Sorcery', '{6}{B}', 'Target player loses 4 life and you gain 4 life.\nBasic landcycling {1}{B} ({1}{B}, Discard this card: Search your library for a basic land card, reveal it, put it into your hand, then shuffle.)', '', 7);
    const doom = mk('Test Pact', 'Sorcery', '{B}', 'Target player loses the game.', '', 1);
    const resolve = mk('Test Resolve', 'Instant', '{W}', 'Untap target creature. Prevent all damage that would be dealt to it this turn.', '', 1);
    const prong = mk('Test Pronghorn', 'Creature — Antelope', '{1}{W}', 'Discard a card: Prevent all damage that would be dealt to this creature this turn.', '2/1', 2);
    const bubble = mk('Test Bubble', 'Instant', '{W}', 'Prevent the next 1 damage that would be dealt to each creature you control this turn.', '', 1);
    const all = [resolve, prong, bubble, land, bear, beast, relic, shock, elf, wiz, pinger, rally, captain, charge, flame, scout, walker, toluz, doubt, lyev, twiddle, mend, sanct, calm, crack, muzzle, reshuffle, tuck, hatcher, drone, ruff, sage, raptor, awake, zoo, wicked, monster, carver, hurl, prof, entangler, adversary, torch, vis, doom];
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
    const toMain = async () => { for (let i = 0; i < 4 && phase() !== 'main1'; i++) { nextPhase(); await settle(); await wait(30); } await settle(); await wait(30); };
    const manual = t => effectProgram(t).steps.filter(s => s.op === 'manual').map(s => s.text).join(' | ');
    const spellMan = c => { const st = spellText(c); return manual([...st.pre, ...(st.modes || [])].join('\n')); };
    const trigMan = c => trigLines(c).filter(isTrigLine).map(l => manual(trigEffectOf(l))).filter(Boolean).join(' | ');
    const toks = p => P(p).z.battlefield.filter(y => y.token);
    let t, e1, w1, a, n0;

    for (const c of [rally, charge, flame, doubt, twiddle, mend, sanct, calm, crack, muzzle, reshuffle, tuck, hatcher, drone, ruff, awake, zoo, wicked, monster, hurl, vis, doom]) ok(`${c.name}: the game does all of it`, !spellMan(c), spellMan(c));
    for (const c of [captain, scout, walker, toluz, lyev, sage, raptor, carver, prof, entangler, adversary, torch]) ok(`${c.name}: nothing is left to the players`, !unread(c) && !trigMan(c), unread(c) + ' / ' + trigMan(c));
    for (const s of ['Target creature explores.', 'It connives.', 'Suspect it.', 'Tap or untap target permanent.', 'Target player shuffles their graveyard into their library.', 'Each player shuffles their hand and graveyard into their library, then draws seven cards.',
      'Roll a six-sided die.', 'You lose the game.', "Creatures can't block this turn.", 'Investigate twice.', 'Dinosaurs you control gain double strike and trample until end of turn.', 'Wizards you control get +1/+0 until end of turn.',
      'You may discard your hand. If you do, draw two cards.', 'Exert ~.', 'Blight 2.', "Shuffle target creature into its owner's library.", 'Destroy up to one other target artifact or enchantment.', "Until end of turn, you don't lose this mana as steps and phases end.",
      'Prevent the next 2 damage that would be dealt to target creature this turn.', 'Prevent all damage that would be dealt to you this turn.', 'Create a 2/2 red Goblin Shaman creature token with "Whenever this token attacks, create a Treasure token."'])
      ok(`read: ${s}`, !manual(s), manual(s));
    ok('A spell\'s landcycling is an ability of the card, not part of what the spell does', spellText(vis).pre.join(' | ') === 'Target player loses 4 life and you gain 4 life.', spellText(vis).pre.join(' | '));

    // ---------- groups without "all" ----------
    start(); e1 = put(elf, 0); w1 = put(wiz, 0); t = put(elf, 1); await cast(rally, 0, 'W');
    ok('"Elves you control get +2/+2 until end of turn"', pt(e1, 0).join('/') === '3/3' && pt(w1, 0).join('/') === '1/1' && pt(t, 1).join('/') === '1/1', `${pt(e1, 0).join('/')} ${pt(w1, 0).join('/')} ${pt(t, 1).join('/')}`);
    start(); e1 = put(elf, 0); x = await cast(captain, 0, 'WCC');
    ok('"other creatures you control get +1/+1 until end of turn": not itself', pt(e1, 0).join('/') === '2/2' && pt(x, 0).join('/') === '2/2', `${pt(e1, 0).join('/')} ${pt(x, 0).join('/')}`);
    start(); e1 = put(elf, 0); w1 = put(wiz, 0); G.phase = 'attack'; await toggleAttack(e1, 0, 1); y = give(charge, 0); await play(y, 'R');
    ok('"Attacking creatures get +1/+0 until end of turn"', pt(e1, 0).join('/') === '2/1' && pt(w1, 0).join('/') === '1/1', `${pt(e1, 0).join('/')} ${pt(w1, 0).join('/')}`);

    // ---------- discard your hand ----------
    start(); lib(0); give(bear, 0); give(bear, 0); await cast(flame, 0, 'RC');
    ok('"Discard your hand, then draw two cards"', hand(0) === 2 && P(0).z.graveyard.length === 3, `${hand(0)} ${P(0).z.graveyard.length}`);

    // ---------- explore, connive ----------
    start(); give(land, 0, 'library'); put(walker, 0); l = P(0).life; h = hand(0); x = await cast(scout, 0, 'GC');
    ok('Explore: a land on top goes to the hand, no counter', hand(0) === h + 1 && !x.counters['+1/+1'], `${hand(0) - h} ${JSON.stringify(x.counters)}`);
    ok('…"whenever a creature you control explores"', P(0).life === l + 3, P(0).life - l);
    start(); give(bear, 0, 'library'); yes = true; x = await cast(scout, 0, 'GC');
    ok('…a card that isn\'t a land: a +1/+1 counter, and the card may go to the graveyard', x.counters['+1/+1'] === 1 && P(0).z.graveyard.some(g => g.card.name === 'Grizzly Bears'), `${JSON.stringify(x.counters)} ${P(0).z.graveyard.length}`);
    start(); give(bear, 0, 'library'); yes = false; x = await cast(scout, 0, 'GC'); yes = true;
    ok('…or stay on top', x.counters['+1/+1'] === 1 && P(0).z.library[0].card.name === 'Grizzly Bears' && !P(0).z.graveyard.length, `${JSON.stringify(x.counters)} ${P(0).z.library[0].card.name}`);
    start(); give(bear, 0, 'library'); x = await cast(toluz, 0, 'UC');
    ok('Connive: draw, then discard; a nonland card discarded gives a +1/+1 counter', x.counters['+1/+1'] === 1 && hand(0) === 0 && P(0).z.graveyard.length === 1, `${JSON.stringify(x.counters)} ${hand(0)} ${P(0).z.graveyard.length}`);
    start(); give(land, 0, 'library'); x = await cast(toluz, 0, 'UC');
    ok('…a land discarded gives none', !x.counters['+1/+1'] && P(0).z.graveyard.length === 1, JSON.stringify(x.counters));

    // ---------- suspect, detain ----------
    start(); b = put(bear, 1); want = [{ uid: b.uid }]; await cast(doubt, 0, 'U');
    ok('Suspect: menace and can\'t block', b.suspected === true && kws(b, 1).has('menace') && combatOn(b, 1).some(r => r.k === 'noBlock'), `${b.suspected} ${[...kws(b, 1)]}`);
    start(); lib(0); lib(1); b = put(pinger, 1); want = [{ uid: b.uid }]; x = await cast(lyev, 0, 'WUC');
    ok('Detain: can\'t attack or block', !!b.detain && b.detain.by === 0 && combatOn(b, 1).some(r => r.k === 'noAttack') && combatOn(b, 1).some(r => r.k === 'noBlock'), JSON.stringify(b.detain));
    l = P(1).life; r = await use(b, /gain 1 life/, '');
    ok('…and its abilities can\'t be activated', r === 'refused' && P(1).life === l && !b.tapped, `${r} ${P(1).life - l}`);
    await turn();
    ok('…through the other player\'s turn', !!b.detain && G.active === 1);
    await turn();
    ok('…until the detaining player\'s next turn', !b.detain && G.active === 0, JSON.stringify(b.detain));

    // ---------- tap or untap ----------
    start(); b = put(bear, 1); want = [{ uid: b.uid }]; yes = true; await cast(twiddle, 0, 'U');
    ok('"You may tap or untap target permanent": tap', b.tapped === true);
    want = [{ uid: b.uid }]; yes = m => !/No = untap/.test(m); await cast(twiddle, 0, 'U'); yes = true;
    ok('…or untap', b.tapped === false);

    // ---------- damage prevention ----------
    start(); b = put(bear, 0); want = [{ uid: b.uid }]; await cast(mend, 0, 'W'); want = [{ uid: b.uid }]; await cast(shock, 1, 'R');
    ok('"Prevent the next 3 damage that would be dealt to any target": 2 damage → none', !b.dmg && where(b) === 'battlefield' && b.prevN && b.prevN.n === 1, `${b.dmg} ${JSON.stringify(b.prevN)}`);
    want = [{ uid: b.uid }]; await cast(shock, 1, 'R');
    ok('…then only 1 is left of the shield: 2 damage → 1', b.dmg === 1 && where(b) === 'battlefield', `${b.dmg}`);
    start(); want = [{ p: 0 }]; await cast(mend, 0, 'W'); l = P(0).life; want = [{ p: 0 }]; await cast(shock, 1, 'R');
    ok('…a player can be the target', P(0).life === l, P(0).life - l);
    start(); b = put(bear, 0); want = [{ uid: b.uid }]; await cast(sanct, 0, 'WC'); want = [{ uid: b.uid }]; await cast(shock, 1, 'R');
    ok('"Prevent all damage that would be dealt to target creature this turn"', !b.dmg && where(b) === 'battlefield', `${b.dmg} ${where(b)}`);
    await cast(crack, 1, 'R'); want = [{ uid: b.uid }]; await cast(shock, 1, 'R');
    ok('"Damage can\'t be prevented this turn"', where(b) === 'graveyard', where(b));
    start(); a = put(beast, 0); await cast(calm, 1, 'WCC'); l = P(1).life; G.phase = 'attack'; await toggleAttack(a, 0, 1); await combat();
    ok('"Prevent all damage that would be dealt this turn": combat damage too', P(1).life === l, P(1).life - l);
    start(); a = put(beast, 0); want = [{ uid: a.uid }]; await cast(muzzle, 1, 'W'); l = P(1).life; G.phase = 'attack'; await toggleAttack(a, 0, 1); await combat();
    ok('"Prevent all damage target creature would deal this turn"', P(1).life === l, P(1).life - l);
    start(); a = put(beast, 0); l = P(1).life; G.phase = 'attack'; await toggleAttack(a, 0, 1); await combat();
    ok('…and without any of that the damage is dealt', P(1).life === l - 4, P(1).life - l);

    start(); b = put(bear, 0, { tapped: true }); want = [{ uid: b.uid }]; await cast(resolve, 0, 'W'); want = [{ uid: b.uid }]; await cast(shock, 1, 'R');
    ok('"Untap target creature. Prevent all damage that would be dealt to it this turn"', !b.tapped && !b.dmg && where(b) === 'battlefield', `${b.tapped} ${b.dmg} ${where(b)}`);
    start(); x = put(prong, 0); give(land, 0); r = await use(x, /Prevent all damage/, ''); want = [{ uid: x.uid }]; await cast(shock, 1, 'R');
    ok('"Discard a card: Prevent all damage that would be dealt to this creature this turn"', where(x) === 'battlefield' && !x.dmg && hand(0) === 0, `${r} ${where(x)} ${x.dmg} ${hand(0)}`);
    start(); b = put(bear, 0); a = put(beast, 0); await cast(bubble, 0, 'W'); want = [{ uid: b.uid }]; await cast(shock, 1, 'R'); want = [{ uid: a.uid }]; await cast(shock, 1, 'R');
    ok('"Prevent the next 1 damage that would be dealt to each creature you control": a shield of 1 on each, not all damage', b.dmg === 1 && a.dmg === 1, `${b.dmg} ${a.dmg}`);

    // ---------- libraries ----------
    start(); give(bear, 0, 'graveyard'); give(bear, 0, 'graveyard'); n0 = P(0).z.library.length; await cast(reshuffle, 0, 'G');
    ok('"Shuffle your graveyard into your library"', P(0).z.library.length === n0 + 2 && P(0).z.graveyard.length === 1, `${P(0).z.library.length - n0} ${P(0).z.graveyard.length}`);
    start(); b = put(bear, 1); want = [{ uid: b.uid }]; await cast(tuck, 0, 'UC');
    ok('"Put target creature on the bottom of its owner\'s library"', where(b) === 'library' && P(1).z.library[P(1).z.library.length - 1] === b, where(b));

    // ---------- tokens with an ability in quotes ----------
    start(); await cast(hatcher, 0, 'RCC'); t = toks(0);
    ok('Tokens made with an ability in quotes have it', t.length === 2 && /Sacrifice ~: Add \{C\}\./.test(t[0].card.text) && pt(t[0], 0).join('/') === '0/1', `${t.length} ${t[0] && t[0].card.text}`);
    ok('…and it is one the game can use', manaAbilities(t[0].card).length + abilitiesOf(t[0].card).length > 0, JSON.stringify(abilitiesOf(t[0].card).map(q => q.label)));
    start(); await cast(drone, 0, 'BC'); t = toks(0);
    ok('"It has "Sacrifice this token: Add {C}."" about the token just made', t.length === 1 && t[0].abP && t[0].abP.length === 1 && /Sacrifice ~: Add \{C\}\./.test(cardNow(t[0]).text), `${t.length} ${t[0] && JSON.stringify(t[0].abP)}`);

    // ---------- earthbend, firebending ----------
    start(); x = put(land, 0); want = [{ uid: x.uid }]; await cast(ruff, 0, 'GC');
    ok('Earthbend 2: the land is a 0/0 creature with haste and two +1/+1 counters, and still a land', isCreature(x) && pt(x, 0).join('/') === '2/2' && kws(x, 0).has('haste') && /\bLand\b/.test(x.card.type) && manaAbilities(x.card).length > 0, `${isCreature(x)} ${pt(x, 0).join('/')} ${x.card.type}`);
    moveInst(x.uid, 0, 'graveyard'); await settle(); checkState();
    ok('…when it dies it returns to the battlefield tapped, as the land it was', where(x) === 'battlefield' && x.tapped && !isCreature(x) && !x.counters['+1/+1'] && x.card.id === land.id, `${where(x)} ${x.tapped} ${isCreature(x)} ${x.card.id}`);
    start(); x = put(sage, 0); G.phase = 'attack'; await toggleAttack(x, 0, 1); nextPhase(); await settle(); await wait(40);
    ok('Firebending 2: {R}{R} as it attacks', poolOf(P(0)).R === 2 && phase() === 'block', `${JSON.stringify(P(0).pool)} ${phase()}`);
    nextPhase(); await settle(); await wait(40);
    ok('…the mana lasts through combat', poolOf(P(0)).R === 2, `${JSON.stringify(P(0).pool)} ${phase()}`);
    for (let i = 0; i < 4 && phase() !== 'main2'; i++) { nextPhase(); await settle(); await wait(30); }
    ok('…and is gone after it', left(0) === 0 && phase() === 'main2', `${JSON.stringify(P(0).pool)} ${phase()}`);
    start(); P(0).keepMana = turnKey(); mana(0, 'RR'); emptyPools();
    ok('"Until end of turn, you don\'t lose this mana as steps and phases end"', left(0) === 2); P(0).pool = null;

    // ---------- support, incubate, Mutagen, Roles, endure ----------
    start(); e1 = put(elf, 0); w1 = put(wiz, 0); want = [{ uid: e1.uid }, { uid: w1.uid }]; x = await cast(raptor, 0, 'GCCC');
    ok('Support 2: a +1/+1 counter on each of up to two other target creatures', e1.counters['+1/+1'] === 1 && w1.counters['+1/+1'] === 1 && !x.counters['+1/+1'], `${JSON.stringify(e1.counters)} ${JSON.stringify(w1.counters)} ${JSON.stringify(x.counters)}`);
    start(); await cast(awake, 0, 'CC'); t = toks(0)[0];
    ok('Incubate 3: an Incubator token with three +1/+1 counters', !!t && t.counters['+1/+1'] === 3 && !isCreature(t) && /Incubator/.test(t.card.type), t ? `${JSON.stringify(t.counters)} ${t.card.type}` : 'no token');
    r = await use(t, /Transform/, 'CC');
    ok('…{2}: it transforms into a 0/0 Phyrexian artifact creature', t.flipped && isCreature(t) && pt(t, 0).join('/') === '3/3' && /Phyrexian/.test(t.card.type), `${r} ${t.flipped} ${isCreature(t)} ${pt(t, 0).join('/')}`);
    start(); b = put(bear, 0); await cast(zoo, 0, 'C'); t = toks(0)[0]; want = [{ uid: b.uid }]; r = await use(t, /counter/, 'C');
    ok('A Mutagen token: {1}, {T}, sacrifice it: a +1/+1 counter on target creature', b.counters['+1/+1'] === 1 && !toks(0).length, `${r} ${JSON.stringify(b.counters)} ${toks(0).length}`);
    start(); b = put(bear, 0); want = [{ uid: b.uid }]; await cast(wicked, 0, 'B'); t = toks(0)[0];
    ok('A Wicked Role token is made attached to the creature', !!t && t.att === b.uid && t.card.name === 'Wicked Role' && pt(b, 0).join('/') === '3/3', t ? `${t.att === b.uid} ${t.card.name} ${pt(b, 0).join('/')}` : 'no token');
    l = P(1).life; want = [{ uid: b.uid }]; await cast(monster, 0, 'R'); await settle(); t = toks(0);
    ok('…a newer Role from the same player replaces it', t.length === 1 && t[0].card.name === 'Monster Role' && pt(b, 0).join('/') === '3/3' && kws(b, 0).has('trample'), `${t.map(q => q.card.name)} ${pt(b, 0).join('/')} ${[...kws(b, 0)]}`);
    ok('…and the Wicked Role put into the graveyard costs each opponent 1 life', P(1).life === l - 1, P(1).life - l);
    start(); yes = true; x = await cast(carver, 0, 'WCC');
    ok('Endure 2: two +1/+1 counters', x.counters['+1/+1'] === 2 && !toks(0).length, JSON.stringify(x.counters));
    start(); yes = false; x = await cast(carver, 0, 'WCC'); yes = true; t = toks(0);
    ok('…or a 2/2 white Spirit token', !x.counters['+1/+1'] && t.length === 1 && t[0].card.name === 'Spirit' && pt(t[0], 0).join('/') === '2/2', `${JSON.stringify(x.counters)} ${t.length}`);

    // ---------- discover, learn ----------
    start(); give(bear, 0, 'library'); give(land, 0, 'library'); n0 = P(0).z.library.length; yes = true; await cast(hurl, 0, 'RCC');
    ok('Discover 3: the first nonland card that costs 3 or less is cast for nothing', P(0).z.battlefield.some(q => q.card.name === 'Grizzly Bears') && !P(0).z.exile.length && P(0).z.library.length === n0 - 1, `${P(0).z.battlefield.map(q => q.card.name)} exile ${P(0).z.exile.length} lib ${P(0).z.library.length - n0}`);
    start(); give(bear, 0, 'library'); give(land, 0, 'library'); yes = false; await cast(hurl, 0, 'RCC'); yes = true;
    ok('…or goes to the hand', hand(0) === 1 && P(0).z.hand[0].card.name === 'Grizzly Bears' && !P(0).z.exile.length, `${hand(0)} exile ${P(0).z.exile.length}`);
    start(); lib(0); give(bear, 0); yes = true; h = hand(0); x = await cast(prof, 0, 'W');
    ok('Learn: discard a card to draw a card', hand(0) === h && P(0).z.graveyard.length === 1, `${hand(0) - h} ${P(0).z.graveyard.length}`);

    // ---------- "When you do" ----------
    start(); lib(0); lib(1); x = put(entangler, 0); yes = true; G.phase = 'attack'; await toggleAttack(x, 0, 1); nextPhase(); await settle(); await wait(40);
    ok('"You may exert this creature as it attacks. When you do, it gets +1/+2"', pt(x, 0).join('/') === '3/3' && x.frozen === true, `${pt(x, 0).join('/')} ${x.frozen}`);
    await combat(); await turn(); await turn();
    ok('…an exerted creature doesn\'t untap during its controller\'s next untap step', x.tapped === true && G.active === 0, `${x.tapped} ${G.active}`);
    await turn(); await turn();
    ok('…and untaps the time after', x.tapped === false, `${x.tapped}`);
    start(); x = put(entangler, 0); yes = false; G.phase = 'attack'; await toggleAttack(x, 0, 1); nextPhase(); await settle(); await wait(40); yes = true;
    ok('…exerting is a choice', pt(x, 0).join('/') === '2/1' && !x.frozen, `${pt(x, 0).join('/')} ${x.frozen}`);
    start(); b = put(bear, 0); yes = true; want = [{ uid: b.uid }]; x = give(adversary, 0); lf = await play(x, 'GCGC');
    ok('"You may pay {1}{G}. When you do, put a +1/+1 counter on target creature"', b.counters['+1/+1'] === 1 && lf === 0, `${JSON.stringify(b.counters)} left ${lf}`);
    start(); b = put(bear, 0); yes = false; want = [{ uid: b.uid }]; x = give(adversary, 0); lf = await play(x, 'GCGC'); yes = true;
    ok('…not paying: nothing happens', !b.counters['+1/+1'] && lf === 2, `${JSON.stringify(b.counters)} left ${lf}`);
    start(); a = put(beast, 0); b = put(bear, 1); yes = true; optPick = 0; want = [{ uid: b.uid }]; x = await cast(torch, 0, 'R');
    ok('"You may blight 1. When you do, target creature gains haste"', a.counters['-1/-1'] === 1 && kws(b, 1).has('haste'), `${JSON.stringify(a.counters)} ${[...kws(b, 1)]}`);

    // ---------- losing ----------
    start(3); want = [{ p: 1 }]; await cast(doom, 0, 'B');
    ok('"Target player loses the game"', P(1).lost === true && !P(0).lost && !P(2).lost && !G.over, `${P(1).lost} ${G.over}`);
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
