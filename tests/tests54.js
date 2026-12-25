// More moments and effects: attacks alone / isn't blocked / with two others, deals damage of any kind, "when this blocks",
// end of combat, scry, cycling by anyone, spells that target a creature (heroic); copies of spells and storm; coin flips;
// "return it at the beginning of the next end step"; "if it would die this turn, exile it instead"; flashback for a turn;
// exile from graveyards; several targets of one kind; Blood, Gold and Powerstone tokens.
//   bash run.sh tests54.js
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const mk = (name, type, mana, text, pt, cmc) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: cmc || 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '' });
    const land = mk('Wastes', 'Basic Land', '', '{T}: Add {C}.');
    const bear = mk('Grizzly Bears', 'Creature — Bear', '{1}{G}', '', '2/2', 2);
    const giant = mk('Hill Giant', 'Creature — Giant', '{3}{R}', '', '3/3', 4);
    const squire = mk('Squire', 'Creature — Human Soldier', '{1}{W}', '', '1/2', 2);
    const murder = mk('Murder', 'Instant', '{1}{B}{B}', 'Destroy target creature.', '', 3);
    const bolt = mk('Test Bolt', 'Instant', '{R}', 'Test Bolt deals 3 damage to any target.', '', 1);
    const growth = mk('Test Growth', 'Instant', '{G}', 'Target creature gets +2/+2 until end of turn.', '', 1);
    const murk = mk('Murk Dwellers', 'Creature — Zombie', '{3}{B}', "Whenever this creature attacks and isn't blocked, it gets +2/+0 until end of turn.", '2/2', 4);
    const loner = mk('Test Loner', 'Creature — Human Monk', '{1}{W}', 'Whenever this creature attacks alone, it gets +2/+0 until end of turn.', '1/1', 2);
    const finest = mk('Test Hour', 'Enchantment', '{2}{W}', 'Whenever a creature you control attacks alone, that creature gets +1/+1 until end of turn.', '', 3);
    const battalion = mk('Test Battalion', 'Creature — Human Soldier', '{2}{W}', 'Battalion — Whenever this creature and at least two other creatures attack, creatures you control get +1/+1 until end of turn.', '2/2', 3);
    const lifer = mk('Test Lifer', 'Creature — Cleric', '{2}{W}', 'Whenever this creature deals damage, you gain that much life.\n{T}: This creature deals 1 damage to any target.', '2/2', 3);
    const cinder = mk('Cinder Wall', 'Creature — Wall', '{R}', 'Defender\nWhen this creature blocks, destroy it at end of combat.', '3/3', 1);
    const fleeting = mk('Test Fleeting', 'Creature — Elemental', '{R}', 'Haste\nAt end of combat, sacrifice this creature.', '4/1', 1);
    const scryer = mk('Test Scryer', 'Creature — Merfolk', '{1}{U}', 'Whenever you scry, put a +1/+1 counter on this creature.', '1/1', 2);
    const omen = mk('Test Omen', 'Sorcery', '{U}', 'Scry 2.', '', 1);
    const drake = mk('Test Drake Haven', 'Enchantment', '{2}{U}', 'Whenever a player cycles a card, you gain 2 life.', '', 3);
    const cycler = mk('Test Cycler', 'Creature — Beast', '{4}{G}', 'Cycling {2}', '4/4', 5);
    const hero = mk('Test Hero', 'Creature — Human Soldier', '{1}{W}', 'Heroic — Whenever you cast a spell that targets this creature, put a +1/+1 counter on this creature.', '1/1', 2);
    const mascot = mk('Test Mascot', 'Creature — Inkling', '{W}{B}', 'Whenever you cast an instant or sorcery spell that targets a creature you control, draw a card.', '2/2', 2);
    const twincast = mk('Test Twincast', 'Instant', '{U}{U}', 'Copy target instant or sorcery spell. You may choose new targets for the copy.', '', 2);
    const grapeshot = mk('Test Grapeshot', 'Sorcery', '{1}{R}', 'Test Grapeshot deals 1 damage to any target.\nStorm (When you cast this spell, copy it for each spell cast before it this turn. You may choose new targets for the copies.)', '', 2);
    const copier = mk('Test Copier', 'Creature — Wizard', '{2}{U}{R}', 'Whenever you cast an instant or sorcery spell, copy it. You may choose new targets for the copy.', '2/2', 4);
    const coin = mk('Test Coin', 'Sorcery', '{R}', 'Flip a coin. If you win the flip, draw two cards. If you lose the flip, you lose 3 life.', '', 1);
    const flicker = mk('Test Flicker', 'Instant', '{W}', "Exile target creature you control. Return it to the battlefield under its owner's control at the beginning of the next end step.", '', 1);
    const visitor = mk('Test Visitor', 'Creature — Spirit', '{2}{W}', 'When this creature enters, you gain 3 life.', '2/2', 3);
    const pillar = mk('Test Pillar', 'Instant', '{R}', 'Test Pillar deals 2 damage to target creature. If that creature would die this turn, exile it instead.', '', 1);
    const snap = mk('Test Snapcaster', 'Creature — Human Wizard', '{1}{U}', 'Flash\nWhen this creature enters, target instant or sorcery card in your graveyard gains flashback until end of turn. The flashback cost is equal to its mana cost.', '2/1', 2);
    const purge = mk('Test Purge', 'Instant', '{B}', 'Exile target creature card from a graveyard.', '', 1);
    const relicX = mk('Test Trespasser', 'Creature — Human', '{2}{B}', 'When this creature enters, exile up to one target card from a graveyard.', '3/3', 3);
    const twotap = mk('Test Twotap', 'Instant', '{1}{U}', 'Tap up to two target creatures.', '', 2);
    const twopump = mk('Test Twopump', 'Instant', '{1}{G}', 'Up to two target creatures each get +2/+2 until end of turn.', '', 2);
    const twokill = mk('Test Twokill', 'Sorcery', '{3}{B}{B}', 'Destroy two target creatures.', '', 5);
    const blood = mk('Test Bloodmaker', 'Sorcery', '{R}', 'Create a Blood token.', '', 1);
    const stone = mk('Test Stonemaker', 'Sorcery', '{2}', 'Create a tapped Powerstone token.', '', 2);
    const drain = mk('Test Drain', 'Sorcery', '{2}{B}', 'Each opponent loses 2 life. You gain life equal to the life lost this way.', '', 3);
    const cloak = mk('Armadillo Test', 'Enchantment — Aura', '{1}{G}{W}', 'Enchant creature\nEnchanted creature gets +2/+2 and has trample.\nWhenever enchanted creature deals damage, you gain that much life.', '', 3);
    const all = [land, bear, giant, squire, murder, bolt, growth, murk, loner, finest, battalion, lifer, cinder, fleeting, scryer, omen, drake, cycler, hero, mascot, twincast, grapeshot, copier, coin, flicker, visitor, pillar, snap, purge, relicX, twotap, twopump, twokill, blood, stone, drain, cloak];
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
    const put = (c, p = 0, o = {}) => { const y = inst(c, p); y.sick = false; Object.assign(y, o); P(p).z.battlefield.push(y); log('test: ' + c.name + ' is put down'); render(); return y; };
    const give = (c, p = 0, zone = 'hand') => { const y = inst(c, p); P(p).z[zone].push(y); log('test: card'); render(); return y; };
    const where = x => (findInst(x.uid) || {}).zone;
    const settle = async () => { for (let k = 0; k < 60 && (stackItems().length || resolving); k++) { if (!resolving) await resolveTop(); await wait(50); } };
    const mana = (p, s) => { const po = poolOf(P(p)); for (const ch of s) po[ch]++; };
    let want = [], yes = true, optPick = 0, toasts = [];
    const toast0 = toast; toast = (m, t) => { toasts.push(String(m)); return toast0(m, t); };
    pickTarget = async (t, cands) => { const w = want.shift(); return cands.find(c => w && (w.p != null && c.k === 'player' ? c.p === w.p : c.uid === w.uid)) || cands[0]; };
    confirmBox = async (msg) => typeof yes === 'function' ? yes(String(msg)) : yes;
    pickOption = async (t, opts) => typeof optPick === 'function' ? optPick(t, opts) : optPick;
    pickMany = async (t, items, o) => items.slice(0, (o && o.need) || 1).map(i => i.uid);
    pickCards = async (t, items, o) => items.slice(0, (o && o.need) || 1).map(i => i.uid);
    pickPlayer = async (t, opts, d) => d != null ? d : opts[0];
    const POOL = 'WWWWUUUUBBBBRRRRGGGGCCCCCCCC';
    const hold = async (c, p = 0, pool = POOL) => { const x = give(c, p); P(p).pool = null; mana(p, pool); await playCard(findInst(x.uid)); await wait(60); return x; };
    const cast = async (c, p = 0, pool = POOL) => { const x = await hold(c, p, pool); await settle(); P(p).pool = null; return x; };
    const act = async (x, i = 0, zone = 'battlefield', pool = 'WWUUBBRRRRRRGGGGCCCC') => { const f = findInst(x.uid); P(f.p).pool = null; mana(f.p, pool); await activate(f, abilitiesOf(x.card).filter(a => a.zone === zone)[i]); await wait(60); await settle(); P(f.p).pool = null; };
    const said = re => G.log.some(e => re.test(e.msg));
    const turn = async () => { endTurn(); await settle(); await wait(40); };
    const toks = (p, re) => P(p).z.battlefield.filter(x => x.token && (!re || re.test(x.card.name)));
    const attack = async (x, def = 1) => { G.phase = 'attack'; await toggleAttack(x, findInst(x.uid).p, def); };
    const declared = async () => { nextPhase(); await settle(); };      // attackers are declared: attack triggers happen
    const blocked = async () => { nextPhase(); await settle(); };       // blockers are declared: block triggers happen, then damage
    const block = async (b, a) => { clickBlock(findInst(b.uid)); clickBlock(findInst(a.uid)); await wait(10); };
    const unread = c => unreadLines(c, trigLines(c)).map(u => u.line || u).join(' | ');
    const hand = p => P(p).z.hand.length;
    const ctxMenuHas = (y, re) => { const items = []; ctxExtra(items, findInst(y.uid)); return items.some(i => re.test(String(i[0]))); };

    for (const c of [murk, loner, finest, battalion, lifer, cinder, fleeting, scryer, drake, hero, mascot, twincast, grapeshot, copier, coin, flicker, pillar, snap, purge, relicX, twotap, twopump, twokill, blood, stone, drain, cloak])
      ok(`${c.name}: nothing is left to the players`, !unread(c), unread(c));

    // ---------- attacking ----------
    start(); let x = put(murk); await attack(x); await declared(); await blocked();
    ok("Attacks and isn't blocked: +2/+0, so 4 damage", P(1).life === 36, P(1).life);
    start(); x = put(murk); let b1 = put(bear, 1); await attack(x); await declared(); await block(b1, x); await blocked();
    ok('…blocked: no bonus (the Bear survives 2 damage? no, it dies to 2 — but Murk Dwellers dealt 2, not 4)', P(1).life === 40 && !said(/Murk Dwellers.*\+2\/\+0/), P(1).life);
    start(); x = put(loner); await attack(x); await declared();
    ok('Attacks alone: +2/+0', pt(x, 0).join('/') === '3/1', pt(x, 0).join('/'));
    start(); x = put(loner); b1 = put(bear); await attack(x); await attack(b1); await declared();
    ok('…with another attacker: nothing', pt(x, 0).join('/') === '1/1', pt(x, 0).join('/'));
    start(); put(finest); x = put(bear); await attack(x); await declared();
    ok('"Whenever a creature you control attacks alone, that creature gets +1/+1"', pt(x, 0).join('/') === '3/3', pt(x, 0).join('/'));
    start(); put(finest, 1); x = put(bear); await attack(x); await declared();
    ok("…an opponent's creature attacking alone: nothing", pt(x, 0).join('/') === '2/2', pt(x, 0).join('/'));
    start(); x = put(battalion); b1 = put(bear); let b2 = put(squire); await attack(x); await attack(b1); await attack(b2); await declared();
    ok('Battalion with two others: creatures you control get +1/+1', pt(x, 0).join('/') === '3/3' && pt(b2, 0).join('/') === '2/3', pt(x, 0).join('/'));
    start(); x = put(battalion); b1 = put(bear); await attack(x); await attack(b1); await declared();
    ok('…with only one other: nothing', pt(x, 0).join('/') === '2/2', pt(x, 0).join('/'));

    // ---------- damage of any kind ----------
    start(); x = put(lifer); await attack(x); await declared(); await blocked(); await settle();
    ok('"Whenever this creature deals damage, you gain that much life": combat', P(0).life === 42 && P(1).life === 38, `${P(0).life} ${P(1).life}`);
    start(); x = put(lifer); want = [{ p: 1 }]; await act(x, 0);
    ok('…and its own ability', P(0).life === 41 && P(1).life === 39, `${P(0).life} ${P(1).life}`);
    start(); x = put(bear); let au = put(cloak); au.att = x.uid; await attack(x); await declared(); await blocked(); await settle();
    ok('"Whenever enchanted creature deals damage, you gain that much life"', P(0).life === 44 && P(1).life === 36, `${P(0).life} ${P(1).life}`);

    // ---------- blocking, end of combat ----------
    start(); x = put(cinder, 1); b1 = put(bear); await attack(b1); await declared(); await block(x, b1); await blocked();
    nextPhase(); await settle(); if (G.phase !== 'main2') { nextPhase(); await settle(); }
    ok('"When this creature blocks, destroy it at end of combat"', where(x) === 'graveyard', where(x));
    start(); x = put(cinder, 1); b1 = put(bear); await attack(b1); await declared(); await blocked();
    nextPhase(); await settle(); if (G.phase !== 'main2') { nextPhase(); await settle(); }
    ok("…it didn't block: it stays", where(x) === 'battlefield', where(x));
    start(); x = put(fleeting); await attack(x); await declared(); await blocked();
    nextPhase(); await settle(); if (G.phase !== 'main2') { nextPhase(); await settle(); }
    ok('"At end of combat, sacrifice this creature"', where(x) === 'graveyard' && P(1).life === 36, `${where(x)} ${P(1).life}`);
    start(); x = put(fleeting); await turn();
    ok('…a turn without combat: it stays', where(x) === 'battlefield', where(x));

    // ---------- scry, cycling ----------
    start(); x = put(scryer); await cast(omen, 0);
    ok('"Whenever you scry"', x.counters['+1/+1'] === 1, JSON.stringify(x.counters));
    start(); x = put(scryer, 1); await cast(omen, 0);
    ok("…an opponent's scry: nothing", !x.counters['+1/+1'], JSON.stringify(x.counters));
    start(); put(drake); let cy = give(cycler, 1);
    P(1).pool = null; mana(1, 'CC'); await activate(findInst(cy.uid), abilitiesOf(cy.card).find(a => a.kind === 'cycling')); await wait(300); await settle();
    ok('"Whenever a player cycles a card": an opponent cycling counts', P(0).life === 42 && where(cy) === 'graveyard', `${P(0).life} ${where(cy)}`);

    // ---------- heroic ----------
    start(); x = put(hero); b1 = put(bear); want = [{ uid: x.uid }]; await cast(growth, 0);
    ok('Heroic: a spell you cast that targets it', x.counters['+1/+1'] === 1 && pt(x, 0).join('/') === '4/4', `${JSON.stringify(x.counters)} ${pt(x, 0).join('/')}`);
    want = [{ uid: b1.uid }]; await cast(growth, 0);
    ok('…a spell that targets something else: nothing', x.counters['+1/+1'] === 1, JSON.stringify(x.counters));
    want = [{ uid: x.uid }]; await cast(bolt, 1);
    ok("…an opponent's spell: nothing", x.counters['+1/+1'] === 1 || where(x) !== 'battlefield', JSON.stringify(x.counters));
    start(); put(mascot); x = put(bear); b1 = put(giant, 1); let h0 = hand(0); want = [{ uid: x.uid }]; await cast(growth, 0);
    ok('"…an instant or sorcery spell that targets a creature you control": draw', hand(0) === h0 + 1, hand(0) - h0);
    h0 = hand(0); want = [{ uid: b1.uid }]; await cast(growth, 0);
    ok("…that targets an opponent's creature: nothing", hand(0) === h0, hand(0) - h0);

    // ---------- copies ----------
    start(); want = [{ p: 1 }]; yes = false; x = await hold(bolt, 0); let tw = await hold(twincast, 0); await settle();
    ok('Copy target instant or sorcery spell: the copy does the same (3 + 3)', P(1).life === 34, P(1).life);
    ok('…the copy is gone afterwards, the cards are in the graveyard', where(x) === 'graveyard' && where(tw) === 'graveyard' && !P(0).z.graveyard.some(y => y.copy) && !stackItems().length, `${where(x)} ${where(tw)}`);
    start(3); want = [{ p: 1 }]; x = await hold(bolt, 0); yes = true; want = [{ uid: x.uid }, { p: 2 }]; await hold(twincast, 0); await settle(); yes = true;
    ok('…with new targets chosen for the copy', P(1).life === 37 && P(2).life === 37, `${P(1).life} ${P(2).life}`);
    start(); yes = false; want = [{ p: 1 }]; await cast(bolt, 0); want = [{ p: 1 }]; await cast(bolt, 0);
    want = [{ p: 1 }]; await cast(grapeshot, 0); yes = true;
    ok('Storm: two spells cast before it → two copies (3 + 3 + 1 + 1 + 1)', P(1).life === 31, P(1).life);
    start(); yes = false; want = [{ p: 1 }]; await cast(grapeshot, 0); yes = true;
    ok('…the first spell of the turn: no copies', P(1).life === 39, P(1).life);
    start(); put(copier); yes = false; want = [{ p: 1 }]; await cast(bolt, 0); yes = true;
    ok('"Whenever you cast an instant or sorcery spell, copy it"', P(1).life === 34, P(1).life);
    start(); put(copier); h0 = hand(0); await cast(bear, 0);
    ok('…a creature spell is not copied', toks(0).length === 0 && P(0).z.battlefield.filter(y => y.card.name === 'Grizzly Bears').length === 1, toks(0).length);
    start(); put(copier, 1); yes = false; want = [{ p: 1 }]; await cast(bolt, 0); yes = true;
    ok("…an opponent's spell is not copied", P(1).life === 37, P(1).life);

    // "Copy it" inside a spell is not that spell copying itself (it used to go on for ever)
    const reenact = mk('Test Reenact', 'Instant', '{U}', 'Exile target card from a graveyard. Copy it. You may cast the copy without paying its mana cost.', '', 1);
    const ricochet = mk('Test Ricochet', 'Instant', '{R}', 'You may choose new targets for target instant or sorcery spell. Then copy that spell. You may choose new targets for the copy.', '', 1);
    Cards.add([reenact, ricochet]);
    start(); give(bear, 1, 'graveyard'); x = await cast(reenact, 0);
    ok('"Exile target card… Copy it": the spell does not copy itself; a copy of that card is cast', !stackItems().length && where(x) === 'graveyard' && !said(/by hand/i) && P(1).z.exile.some(q => q.card.name === bear.name) && P(0).z.battlefield.some(q => q.card.name === bear.name), `${stackItems().length} ${where(x)} ${G.log.slice(-6).map(e => e.msg).join(' // ')} :: ${JSON.stringify(effectProgram(reenact.text).manual)}`);
    // Wild Ricochet: the targets are left as they are here, and the spell is copied; both hit the same player
    start(); want = [{ p: 1 }]; x = await hold(bolt, 0); yes = false; await hold(ricochet, 0); await settle(); yes = true;
    ok('"Then copy that spell" after "choose new targets for target spell": that spell is copied', !stackItems().length && P(1).life === 34 && !said(/do this part by hand/i) && effectProgram(ricochet.text).manual.length === 0, `${stackItems().length} ${P(1).life} ${G.log.slice(-6).map(e => e.msg).join(' // ')}`);

    // ---------- coins ----------
    const rnd = Math.random;
    start(); for (let i = 0; i < 5; i++) give(land, 0, 'library'); Math.random = () => 0.1; h0 = hand(0); await cast(coin, 0);
    ok('Flip a coin — won: draw two, no life lost', hand(0) === h0 + 2 && P(0).life === 40, `${hand(0) - h0} ${P(0).life}`);
    Math.random = () => 0.9; h0 = hand(0); await cast(coin, 0); Math.random = rnd;
    ok('…lost: lose 3 life, no cards', hand(0) === h0 && P(0).life === 37, `${hand(0) - h0} ${P(0).life}`);

    // ---------- later this turn ----------
    start(); x = put(visitor); want = [{ uid: x.uid }]; await cast(flicker, 0);
    ok('Exile it…', where(x) === 'exile', where(x));
    await turn();
    ok('…it returns at the beginning of the next end step (and its enter ability happens)', where(x) === 'battlefield' && P(0).life === 43, `${where(x)} ${P(0).life}`);
    start(); x = put(bear, 1); want = [{ uid: x.uid }]; await cast(pillar, 0);
    ok('"If that creature would die this turn, exile it instead"', where(x) === 'exile', where(x));
    start(); x = put(giant, 1); want = [{ uid: x.uid }]; await cast(pillar, 0); want = [{ uid: x.uid }]; await cast(murder, 0);
    ok('…also when something else kills it later in the turn', where(x) === 'exile', where(x));
    start(); x = put(giant, 1); want = [{ uid: x.uid }]; await cast(pillar, 0); await turn(); want = [{ uid: x.uid }]; await cast(murder, G.active);
    ok('…but not on a later turn', where(x) === 'graveyard', where(x));

    // ---------- flashback for a turn ----------
    start(); let gb = give(bolt, 0, 'graveyard'); await cast(snap, 0);
    ok('Snapcaster: the card gains flashback', gb.fbT === turnKey() && ctxMenuHas(gb, /flashback/i), String(gb.fbT));
    P(0).pool = null; mana(0, 'R'); want = [{ p: 1 }]; await ctxExtraAct('x:fbt', findInst(gb.uid)); await settle(); P(0).pool = null;
    ok('…cast from the graveyard for its mana cost, then exiled', P(1).life === 37 && where(gb) === 'exile', `${P(1).life} ${where(gb)}`);
    start(); gb = give(bolt, 0, 'graveyard'); await cast(snap, 0); await turn(); await turn();
    ok('…next turn it no longer has flashback', !ctxMenuHas(gb, /flashback/i));

    // ---------- graveyards ----------
    start(); let g1 = give(bear, 1, 'graveyard'), g2 = give(bolt, 1, 'graveyard'); optPick = 0; await cast(purge, 0);
    ok('Exile target creature card from a graveyard: only the creature card can be taken', where(g1) === 'exile' && where(g2) === 'graveyard', `${where(g1)} ${where(g2)}`);
    start(); g2 = give(bolt, 1, 'graveyard'); await cast(purge, 0);
    ok('…no creature card: nothing is exiled', where(g2) === 'graveyard', where(g2));
    start(); g2 = give(bolt, 1, 'graveyard'); await cast(relicX, 0);
    ok('Exile up to one target card from a graveyard', where(g2) === 'exile', where(g2));

    // ---------- several targets ----------
    start(); x = put(bear, 1); b1 = put(giant, 1); b2 = put(squire, 1); want = [{ uid: x.uid }, { uid: b1.uid }]; await cast(twotap, 0);
    ok('Tap up to two target creatures', x.tapped && b1.tapped && !b2.tapped, `${x.tapped} ${b1.tapped} ${b2.tapped}`);
    start(); x = put(bear); want = [{ uid: x.uid }]; await cast(twotap, 0);
    ok('…with only one creature there: it is cast, and taps the one', x.tapped === true, String(x.tapped));
    start(); x = put(bear); b1 = put(giant); want = [{ uid: x.uid }, { uid: b1.uid }]; await cast(twopump, 0);
    ok('Up to two target creatures each get +2/+2', pt(x, 0).join('/') === '4/4' && pt(b1, 0).join('/') === '5/5', `${pt(x, 0).join('/')} ${pt(b1, 0).join('/')}`);
    start(); x = put(bear, 1); b1 = put(giant, 1); want = [{ uid: x.uid }, { uid: b1.uid }]; await cast(twokill, 0);
    ok('Destroy two target creatures', where(x) === 'graveyard' && where(b1) === 'graveyard', `${where(x)} ${where(b1)}`);
    start(); x = put(bear, 1); toasts = []; const tk = await cast(twokill, 0);
    ok('…with only one creature to target it cannot be cast', where(tk) === 'hand' && where(x) === 'battlefield', `${where(tk)} ${toasts.join('|')}`);

    // ---------- tokens ----------
    start(); await cast(blood, 0);
    ok('Create a Blood token', toks(0, /^Blood$/).length === 1 && /Discard a card, Sacrifice/.test(toks(0)[0].card.text), toks(0).map(t => t.card.name).join());
    for (let i = 0; i < 3; i++) give(land, 0, 'library'); give(bear, 0); h0 = hand(0); await act(toks(0)[0], 0);
    ok('…{1}, {T}, discard a card, sacrifice it: draw a card', toks(0).length === 0 && hand(0) === h0 && P(0).z.graveyard.some(y => y.card.name === 'Grizzly Bears'), `${toks(0).length} ${hand(0) - h0}`);
    start(); await cast(stone, 0);
    ok('Create a tapped Powerstone token', toks(0, /^Powerstone$/).length === 1 && toks(0)[0].tapped === true, toks(0).length);

    // ---------- life lost this way ----------
    start(3); await cast(drain, 0);
    ok('Each opponent loses 2 life; you gain the life lost this way (4)', P(0).life === 44 && P(1).life === 38 && P(2).life === 38, `${P(0).life} ${P(1).life} ${P(2).life}`);
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
