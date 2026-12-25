// The commanders of the built-in decks (and the cards asked for with them), each used in a game with its real text:
// Bruvac, The Mindskinner, Imodane, Fynn, Shirei, both Massacre Girls and Myrel.
//   bash run.sh tests44.js
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const mk = (name, type, mana, text, pt) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || (/Land/.test(type) ? '' : '{0}'), cmc: 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '' });
    const land = mk('Wastes', 'Basic Land', '', '{T}: Add {C}.');
    const bruvac = mk('Bruvac the Grandiloquent', 'Legendary Creature — Human Advisor', '{2}{U}', 'If an opponent would mill one or more cards, they mill twice that many cards instead. (To mill a card, a player puts the top card of their library into their graveyard.)', '1/4');
    const skinner = mk('The Mindskinner', 'Legendary Enchantment Creature — Nightmare', '{U}{U}{U}', "The Mindskinner can't be blocked.\nIf a source you control would deal damage to an opponent, prevent that damage and each opponent mills that many cards.", '10/1');
    const imodane = mk('Imodane, the Pyrohammer', 'Legendary Creature — Human Knight', '{2}{R}{R}', 'Whenever an instant or sorcery spell you control that targets only a single creature deals damage to that creature, Imodane deals that much damage to each opponent.', '4/4');
    const fynn = mk('Fynn, the Fangbearer', 'Legendary Creature — Human Warrior', '{1}{G}', 'Deathtouch (Any amount of damage this deals to a creature is enough to destroy it.)\nWhenever a creature you control with deathtouch deals combat damage to a player, that player gets two poison counters. (A player with ten or more poison counters loses the game.)', '1/3');
    const shirei = mk("Shirei, Shizo's Caretaker", 'Legendary Creature — Spirit', '{4}{B}', 'Whenever a creature with power 1 or less is put into your graveyard from the battlefield, you may return that card to the battlefield at the beginning of the next end step if Shirei is still on the battlefield.', '2/2');
    const girl = mk('Massacre Girl', 'Legendary Creature — Human Assassin', '', 'Menace\nWhen Massacre Girl enters, each other creature gets -1/-1 until end of turn. Whenever a creature dies this turn, each creature other than Massacre Girl gets -1/-1 until end of turn.', '4/4');
    const killer = mk('Massacre Girl, Known Killer', 'Legendary Creature — Human Assassin', '{2}{B}{B}', 'Menace\nCreatures you control have wither. (They deal damage to creatures in the form of -1/-1 counters.)\nWhenever a creature an opponent controls dies, if its toughness was less than 1, draw a card.', '4/4');
    const myrel = mk('Myrel, Shield of Argive', 'Legendary Creature — Human Soldier', '{3}{W}', "During your turn, your opponents can't cast spells or activate abilities of artifacts, creatures, or enchantments.\nWhenever Myrel attacks, create X 1/1 colorless Soldier artifact creature tokens, where X is the number of Soldiers you control.", '3/4');
    const wurm = mk('Massacre Wurm', 'Creature — Phyrexian Wurm', '', 'When Massacre Wurm enters, creatures your opponents control get -2/-2 until end of turn.\nWhenever a creature an opponent controls dies, that player loses 2 life.', '6/5');
    const viper = mk('Test Viper', 'Creature — Snake', '{G}', 'Deathtouch', '1/1');
    const bear = mk('Grizzly Bears', 'Creature — Bear', '{1}{G}', '', '2/2');
    const rat = mk('Test Rat', 'Creature — Rat', '{B}', '', '1/1');
    const elf = mk('Test Elf', 'Creature — Elf', '{G}', '', '1/1');
    const ogre = mk('Test Ogre', 'Creature — Ogre', '{2}{R}', '', '3/3');
    const soldier = mk('Test Soldier', 'Creature — Human Soldier', '{W}', '', '1/1');
    const shock = mk('Test Shock', 'Instant', '', 'Test Shock deals 2 damage to any target.');
    const grind = mk('Test Grind', 'Sorcery', '', 'Each opponent mills three cards.');
    const selfmill = mk('Test Dredge', 'Sorcery', '', 'You mill two cards.');
    const sweep = mk('Test Sweep', 'Sorcery', '', 'Test Sweep deals 1 damage to each creature.');
    const flash = mk('Test Flash', 'Instant', '', 'Draw a card.');
    const pinger = mk('Test Pinger', 'Creature — Wizard', '{1}{R}', '{T}: Test Pinger deals 1 damage to any target.', '1/1');
    Cards.add([land, bruvac, skinner, imodane, fynn, shirei, girl, killer, myrel, wurm, viper, bear, rat, elf, ogre, soldier, shock, grind, selfmill, sweep, flash, pinger]);
    showTab('play'); await wait(200);
    const P = i => G.players[i];
    const said = re => G.log.some(e => re.test(e.msg));
    // two people at one screen (seat 0 acts first), or a third seat when `three`
    const start = (three) => {
      ACT = null;
      const seat = (name) => ({ name, bot: false, entries: [{ card: land, n: 40, cmdr: false }] });
      G = buildGame(three ? [seat('Ann'), seat('Bob'), seat('Cy')] : [seat('Ann'), seat('Bob')], 40, false);
      G.mull = {}; mullBusy = false; gateFor = 0; G.revealed = true; G.rules = true; G.active = 0; G.phase = 'main1';
      G.players.forEach(pl => { pl.z.hand.length = 0; });
      render();
    };
    const put = (c, p = 0) => { const y = inst(c, p); y.sick = false; P(p).z.battlefield.push(y); render(); return y; };
    const where = x => (findInst(x.uid) || {}).zone;
    const settle = async () => { for (let k = 0; k < 40 && (stackItems().length || resolving); k++) { if (!resolving) await resolveTop(); await wait(60); } };
    let want = null;                                            // which target the next spell takes
    pickTarget = async (t, cands) => cands.find(c => want && (want.p != null && c.k === 'player' ? c.p === want.p : c.uid === want.uid)) || cands[0];
    confirmBox = async () => true;
    const cast = async (c, p = 0, tg = null) => { want = tg; const x = inst(c, p); P(p).z.hand.push(x); await playCard(findInst(x.uid)); await wait(100); await settle(); return x; };
    const lib = p => P(p).z.library.length, gy = p => P(p).z.graveyard.length;

    // ---- Fynn, the Fangbearer ----
    start();
    let f = put(fynn), v = put(viper), b = put(bear);
    hitPlayer(v, 0, 1, 1, kws(v, 0)); await settle();
    ok('Fynn: a deathtouch creature that hits a player gives THAT player two poison counters', P(1).poison === 2 && P(0).poison === 0, P(1).poison + '/' + P(0).poison);
    hitPlayer(f, 0, 1, 1, kws(f, 0)); await settle();
    ok('Fynn himself has deathtouch and counts', P(1).poison === 4 && P(0).poison === 0, P(1).poison + '/' + P(0).poison);
    hitPlayer(b, 0, 1, 2, kws(b, 0)); await settle();
    ok('a creature without deathtouch gives no poison', P(1).poison === 4 && P(1).life === 36, P(1).poison + '/' + P(1).life);

    // ---- Imodane, the Pyrohammer ----
    start(true);
    put(imodane); let o = put(ogre, 1);
    await cast(shock, 0, o);
    ok('Imodane: a burn spell aimed at one creature deals that much to each opponent', P(1).life === 38 && P(2).life === 38 && P(0).life === 40, [0, 1, 2].map(i => P(i).life).join());
    ok('and the creature took the damage', (findInst(o.uid).x.dmg || 0) === 2, String(findInst(o.uid).x.dmg));
    await cast(shock, 0, { p: 1 });
    ok('a spell aimed at a player does not set Imodane off', P(1).life === 36 && P(2).life === 38, P(1).life + '/' + P(2).life);
    await cast(sweep, 0);
    ok('nor does a spell with no target', P(2).life === 38, String(P(2).life));
    start(true);
    put(imodane); o = put(ogre, 1); const ping = put(pinger);
    want = o; await activate(findInst(ping.uid), abilitiesOf(pinger)[0]); await wait(100); await settle();
    ok('nor does an ability (it is not a spell)', P(1).life === 40 && (findInst(o.uid).x.dmg || 0) === 1, P(1).life + '/' + findInst(o.uid).x.dmg);

    // ---- Bruvac the Grandiloquent ----
    start(true);
    put(bruvac);
    let l1 = lib(1), l2 = lib(2), l0 = lib(0);
    await cast(grind);
    ok('Bruvac: opponents mill twice as many', l1 - lib(1) === 6 && l2 - lib(2) === 6 && gy(1) === 6, (l1 - lib(1)) + '/' + (l2 - lib(2)));
    await cast(selfmill);
    ok('your own milling is not doubled', l0 - lib(0) === 2, String(l0 - lib(0)));
    put(bruvac, 1); l0 = lib(0);
    await cast(selfmill);
    ok("an opponent's Bruvac doubles yours", l0 - lib(0) === 4, String(l0 - lib(0)));

    // ---- The Mindskinner ----
    start(true);
    let sk = put(skinner);
    ok("The Mindskinner can't be blocked", kws(sk, 0).has('unblockable'));
    l1 = lib(1); l2 = lib(2);
    hitPlayer(sk, 0, 1, 10, kws(sk, 0)); await settle();
    ok('The Mindskinner: combat damage is prevented and each opponent mills that many', P(1).life === 40 && l1 - lib(1) === 10 && l2 - lib(2) === 10, P(1).life + ' ' + (l1 - lib(1)) + '/' + (l2 - lib(2)));
    ok('no commander damage is counted for prevented damage', !P(1).cmdDmg || !Object.keys(P(1).cmdDmg).length);
    l1 = lib(1); l2 = lib(2);
    await cast(shock, 0, { p: 2 });
    ok('a burn spell aimed at an opponent is turned into milling too', P(2).life === 40 && l1 - lib(1) === 2 && l2 - lib(2) === 2, P(2).life + ' ' + (l1 - lib(1)) + '/' + (l2 - lib(2)));
    await cast(shock, 0, { p: 0 });
    ok('damage to yourself is not prevented', P(0).life === 38, String(P(0).life));
    put(bruvac); l1 = lib(1);
    hitPlayer(sk, 0, 1, 10, kws(sk, 0)); await settle();
    ok('with Bruvac beside it, ten damage is twenty cards', l1 - lib(1) === 20, String(l1 - lib(1)));

    // ---- Shirei, Shizo's Caretaker ----
    start();
    let sh = put(shirei), r = put(rat), bb = put(bear), theirs = put(rat, 1);
    moveInst(r.uid, 0, 'graveyard'); moveInst(bb.uid, 0, 'graveyard'); moveInst(theirs.uid, 1, 'graveyard'); await settle();
    ok('Shirei: nothing comes back before the end step', where(r) === 'graveyard');
    G.phase = 'main2'; nextPhase(); await wait(50);
    ok('at the beginning of the end step a trigger waits', stackItems().length === 1, String(stackItems().length));
    await settle();
    ok('the creature with power 1 comes back', where(r) === 'battlefield' && findInst(r.uid).p === 0, String(where(r)));
    ok('one with power 2 does not', where(bb) === 'graveyard');
    ok("nor does an opponent's creature", where(theirs) === 'graveyard');
    r = findInst(r.uid).x; moveInst(r.uid, 0, 'graveyard'); await settle();
    moveInst(sh.uid, 0, 'exile'); await settle();
    G.phase = 'main2'; nextPhase(); await wait(50); await settle();
    ok('if Shirei has left by then, nothing comes back', where(r) === 'graveyard', String(where(r)));
    start();
    sh = put(shirei); r = put(rat);
    moveInst(r.uid, 0, 'graveyard'); await settle();
    confirmBox = async () => false;
    G.phase = 'main2'; nextPhase(); await wait(50); await settle();
    ok('"you may": saying no leaves it in the graveyard', where(r) === 'graveyard');
    confirmBox = async () => true;
    endTurn(); await wait(50);
    G.phase = 'main2'; nextPhase(); await wait(50); await settle();
    ok('and it is only the NEXT end step: no second chance later', where(r) === 'graveyard' && !(G.delayed || []).length);

    // ---- Massacre Girl ----
    start();
    const e1 = put(elf), e2 = put(rat, 1), b1 = put(bear, 1), o1 = put(ogre, 1), o2 = put(ogre);
    const g = await cast(girl);
    ok('Massacre Girl: the 1/1s die, which shrinks everything again, and again', where(e1) === 'graveyard' && where(e2) === 'graveyard' && where(b1) === 'graveyard', [e1, e2, b1].map(where).join());
    ok('the 3/3s die as well (−1, then −1 for each death)', where(o1) === 'graveyard' && where(o2) === 'graveyard', where(o1) + '/' + where(o2));
    ok('Massacre Girl herself is untouched', where(g) === 'battlefield' && pt(findInst(g.uid).x, 0).join('/') === '4/4', where(g));
    endTurn(); await wait(50);
    const late = put(rat, 1), late2 = put(bear, 1);
    moveInst(late.uid, 1, 'graveyard'); await settle();
    ok('"this turn" ends with the turn', pt(findInst(late2.uid).x, 1).join('/') === '2/2' && !(G.delayed || []).length, pt(findInst(late2.uid).x, 1).join('/'));

    // ---- Massacre Girl, Known Killer ----
    start();
    const kk = put(killer), mine = put(bear);
    ok('Known Killer: creatures you control have wither', kws(mine, 0).has('wither') && kws(kk, 0).has('wither') && kws(kk, 0).has('menace'), [...kws(mine, 0)].join());
    let h0 = P(0).z.hand.length;
    let t1 = put(rat, 1); t1.counters['-1/-1'] = 1;
    checkState(); await wait(50); await settle();
    ok('a creature of theirs that dies with toughness under 1 draws you a card', where(t1) === 'graveyard' && P(0).z.hand.length === h0 + 1, where(t1) + ' ' + (P(0).z.hand.length - h0));
    h0 = P(0).z.hand.length;
    const t2 = put(bear, 1); moveInst(t2.uid, 1, 'graveyard'); await settle();
    ok('one that dies with its toughness intact does not', P(0).z.hand.length === h0, String(P(0).z.hand.length - h0));
    const own = put(rat); own.counters['-1/-1'] = 1; checkState(); await wait(50); await settle();
    ok('nor does your own creature', P(0).z.hand.length === h0, String(P(0).z.hand.length - h0));

    // ---- Massacre Wurm (in the Shirei deck) ----
    start();
    const w1 = put(rat, 1), w2 = put(ogre, 1), w3 = put(rat);
    await cast(wurm);
    ok("Massacre Wurm: opponents' creatures get -2/-2", where(w1) === 'graveyard' && pt(findInst(w2.uid).x, 1).join('/') === '1/1' && where(w3) === 'battlefield', where(w1) + ' ' + pt(findInst(w2.uid).x, 1).join('/'));
    ok('and the player whose creature died loses 2', P(1).life === 38, String(P(1).life));

    // ---- Myrel, Shield of Argive ----
    start();
    const my = put(myrel); put(soldier); put(soldier);
    const oppPing = put(pinger, 1);
    ok("Myrel: on your turn opponents can't cast spells", /Myrel/.test(castLock(1)) && castLock(0) === '', castLock(1));
    let fl = inst(flash, 1); P(1).z.hand.push(fl); await playCard(findInst(fl.uid)); await wait(100);
    ok('their instant stays in hand', where(fl) === 'hand' && !stackItems().length, String(where(fl)));
    want = { p: 0 }; await activate(findInst(oppPing.uid), abilitiesOf(pinger)[0]); await wait(100);
    ok("nor can they use a creature's ability", !stackItems().length && !findInst(oppPing.uid).x.tapped && P(0).life === 40, stackItems().length + '/' + P(0).life);
    const minePing = put(pinger);
    want = { p: 1 }; await activate(findInst(minePing.uid), abilitiesOf(pinger)[0]); await wait(100); await settle();
    ok('you still can', P(1).life === 39, String(P(1).life));
    G.phase = 'attack'; await toggleAttack(findInst(my.uid).x, 0, 1); nextPhase(); await wait(100); await settle();
    const toks = P(0).z.battlefield.filter(y => y.token);
    ok('Myrel attacking makes a Soldier for each Soldier you control (Myrel and two more = 3)', toks.length === 3 && toks.every(y => /Soldier/.test(y.card.type) && /Artifact/.test(y.card.type)), toks.length + ' ' + (toks[0] ? toks[0].card.type : ''));
    G.active = 1; G.phase = 'main1'; delete G.blkDone; G.players.forEach(pl => pl.z.battlefield.forEach(y => { delete y.atk; delete y.atkP; y.tapped = false; }));
    ok('on their own turn the lock is off', castLock(1) === '' && castLock(0) === '');
    want = { p: 0 }; await activate(findInst(oppPing.uid), abilitiesOf(pinger)[0]); await wait(100); await settle();
    ok('and they can use abilities again', P(0).life === 39, String(P(0).life));

    // ---- a saved game keeps what is waiting ----
    start();
    put(shirei); r = put(rat); moveInst(r.uid, 0, 'graveyard'); await settle();
    G = unpackGame(JSON.parse(JSON.stringify(packGame(G)))); render();
    G.phase = 'main2'; nextPhase(); await wait(50); await settle();
    ok('Shirei still brings the card back after the game was saved and loaded', where(r) === 'battlefield', String(where(r)));
  } catch (e) { ok('threw', false, (e && (e.stack || e.message)) || String(e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 400));
