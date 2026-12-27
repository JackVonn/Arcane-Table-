window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const done = () => document.body.insertAdjacentHTML('beforeend', '<pre id="testout">' + esc(out.concat(window.__errs.map(e => 'ERROR ' + e)).join('\n')) + '\nEND</pre>');
  try {
    const mk = (name, type, mana, text, pt) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '' });
    const forest = mk('Forest', 'Basic Land — Forest', '', '({T}: Add {G}.)');
    const island = mk('Island', 'Basic Land — Island', '', '({T}: Add {U}.)');
    const seats = n => Array.from({ length: n }, (_, i) => ({ name: 'P' + i, bot: false, entries: [{ card: forest, n: 30, cmdr: false }] }));
    const put = (card, p, extra) => { const x = inst(card, p); delete x.sick; Object.assign(x, extra || {}); G.players[p].z.battlefield.push(x); return x; };
    const logHas = re => G.log.some(l => re.test(l.msg));
    const tick = (ms = 60) => new Promise(r => setTimeout(r, ms));

    // ---- start of game: first draw and mulligans
    G = buildGame(seats(2), 20, false);
    ok('2 players: first player has 7 cards (skips draw, 103.8a)', G.players[0].z.hand.length === 7, G.players[0].z.hand.length);
    G = buildGame(seats(3), 40, false);
    ok('3 players: everybody is dealt 7, the first draw is no part of the opening hand (103.8c, see tests319.js)', G.players[0].z.hand.length === 7 && G.players[1].z.hand.length === 7, G.players[0].z.hand.length);
    await doAct('mull', 1, {}, {});
    ok('free first mulligan in multiplayer (103.5c)', G.players[1].mulls === 1 && logHas(/free mulligan/) && G.players[1].z.hand.length === 7);
    await doAct('mull', 1, {}, {});
    ok('second mulligan bottoms 1', logHas(/P1 mulligans \(1 card to the bottom\)/));
    await doAct('mull', 0, {}, {});
    ok('first player: a mulligan before the first draw gives 7', G.players[0].z.hand.length === 7, G.players[0].z.hand.length);
    draw(0, 1); await doAct('mull', 0, {}, {});
    ok('first player keeps turn-1 draw after mulligan', G.players[0].z.hand.length === 8, G.players[0].z.hand.length);

    // ---- land drops
    render();
    let h = G.players[0].z.hand;
    await playCard(findInst(h[0].uid));
    ok('land 1 played', G.players[0].z.battlefield.length === 1);
    await playCard(findInst(h[0].uid));
    ok('land 2 refused (305.2)', G.players[0].z.battlefield.length === 1);
    put(mk('Exploration', 'Enchantment', '{G}', 'You may play an additional land on each of your turns.'), 0);
    ok('landLimit with Exploration = 2', landLimit(0) === 2, landLimit(0));
    await playCard(findInst(h[0].uid));
    ok('land 2 allowed with Exploration', G.players[0].z.battlefield.filter(x => x.card.name === 'Forest').length === 2);
    await doAct('mull', 2, {}, {});
    ok('mulligan refused once the game is under way', !G.players[2].mulls);

    // ---- evasion and protection
    G = buildGame(seats(3), 40, false);
    const bear = put(mk('Green Bear', 'Creature — Bear', '{1}{G}', '', '2/2'), 1);
    const blackGuy = put(mk('Black Knight', 'Creature — Knight', '{B}{B}', 'First strike', '2/2'), 1);
    const golem = put(mk('Golem', 'Artifact Creature — Golem', '{3}', '', '3/3'), 1);
    const fearGuy = put(mk('Fear Guy', 'Creature — Horror', '{2}{B}', 'Fear', '2/2'), 0);
    const intim = put(mk('Intim Guy', 'Creature — Ogre', '{2}{R}', 'Intimidate', '3/3'), 0);
    const walker = put(mk('Walker', 'Creature — Merfolk', '{U}', 'Islandwalk', '1/1'), 0);
    const proGreen = put(mk('Pro Green', 'Creature — Knight', '{W}{W}', 'First strike, protection from green', '2/2'), 0);
    const proBoth = put(mk('Pro Both', 'Creature — Cleric', '{W}', 'Protection from black and from red', '1/1'), 0);
    ok('kws reads fear / islandwalk', kws(fearGuy, 0).has('fear') && kws(walker, 0).has('islandwalk'));
    ok('fear: green creature cannot block', !!cantBlock(bear, 1, fearGuy, 0));
    ok('fear: black creature can block', !cantBlock(blackGuy, 1, fearGuy, 0), cantBlock(blackGuy, 1, fearGuy, 0));
    ok('fear: artifact creature can block', !cantBlock(golem, 1, fearGuy, 0));
    ok('intimidate: green creature cannot block red', !!cantBlock(bear, 1, intim, 0));
    ok('intimidate: artifact creature can block', !cantBlock(golem, 1, intim, 0));
    ok('islandwalk: blockable without an Island', !cantBlock(bear, 1, walker, 0), cantBlock(bear, 1, walker, 0));
    put(island, 1);
    ok('islandwalk: unblockable when defender has an Island', /islandwalk/.test(cantBlock(bear, 1, walker, 0)));
    ok('protection from green: green creature cannot block', /protection from green/.test(cantBlock(bear, 1, proGreen, 0)));
    ok('protection from green: black creature can block', !cantBlock(blackGuy, 1, proGreen, 0));
    ok('protections parses "black and from red"', protections(proBoth, 0).join('|') === 'black|red', protections(proBoth, 0).join('|'));
    ok('plain flying still works', !!cantBlock(bear, 1, put(mk('Bird', 'Creature — Bird', '{W}', 'Flying', '1/1'), 0), 0));

    // ---- combat: damage prevented by protection, normal damage otherwise
    G.active = 1; G.phase = 'attack';
    await toggleAttack(bear, 1, 0);
    ok('bear attacks P0', bear.atkP === 0);
    nextPhase();
    ok('phase is block', G.phase === 'block', G.phase);
    proBoth.blk = bear.uid;                // pro black/red blocks a green bear: takes damage normally
    nextPhase();
    render();
    ok('ordinary blocker dies to lethal damage', !findInst(proBoth.uid) || findInst(proBoth.uid).zone === 'graveyard');
    nextPhase();
    G.phase = 'attack';
    bear.tapped = false;
    await toggleAttack(bear, 1, 0);
    nextPhase();
    const proG2 = put(mk('Pro Green Two', 'Creature — Knight', '{W}{W}', 'Protection from green', '1/1'), 0);
    proG2.blk = bear.uid;                  // (illegal block, forced: tests the damage side)
    nextPhase(); render();
    ok('protection prevents combat damage (702.16e)', findInst(proG2.uid).zone === 'battlefield' && logHas(/is prevented/));
    nextPhase();
    G.phase = 'attack'; bear.tapped = false;
    await toggleAttack(golem, 1, 2);
    nextPhase(); nextPhase(); render();
    ok('unblocked 3/3 deals 3 to P2', G.players[2].life === 37, G.players[2].life);
    endCombat();

    // ---- state-based actions
    G = buildGame(seats(3), 40, false);
    G.players[2].bot = true;
    const legend = mk('Thalia', 'Legendary Creature — Human', '{1}{W}', 'First strike', '2/1');
    const t1 = put(legend, 2), t2 = put(legend, 2);
    render(); await tick();
    ok('legend rule: bot keeps one Thalia (704.5j)', G.players[2].z.battlefield.filter(x => x.card.name === 'Thalia').length === 1 && G.players[2].z.graveyard.length === 1);
    put(mk('Mirror Gallery', 'Artifact', '{5}', 'The "legend rule" doesn\'t apply.'), 0);
    put(legend, 2);
    render(); await tick();
    ok('Mirror Gallery switches the legend rule off', G.players[2].z.battlefield.filter(x => x.card.name === 'Thalia').length === 2);

    G = buildGame(seats(3), 40, false);
    const host = put(mk('Host', 'Creature — Bear', '{1}{G}', '', '2/2'), 0);
    const aura = put(mk('Rancor-ish', 'Enchantment — Aura', '{G}', 'Enchant creature\nEnchanted creature gets +2/+0 and has trample.'), 0, { att: host.uid });
    const equip = put(mk('Sword', 'Artifact — Equipment', '{2}', 'Equipped creature gets +1/+1.\nEquip {1}'), 0, { att: host.uid });
    render();
    ok('aura and equipment bonuses apply', pt(host, 0).join('/') === '5/3' && kws(host, 0).has('trample'), pt(host, 0).join('/'));
    host.dmg = 5; render();
    ok('host dies', findInst(host.uid).zone === 'graveyard');
    ok('aura goes to the graveyard (704.5m)', findInst(aura.uid).zone === 'graveyard', findInst(aura.uid).zone);
    ok('equipment stays, unattached (704.5n)', findInst(equip.uid).zone === 'battlefield' && equip.att == null);
    const cnt = put(mk('Counter Guy', 'Creature — Bear', '{G}', '', '2/2'), 0, { counters: { '+1/+1': 3, '-1/-1': 2 } });
    render();
    ok('+1/+1 and -1/-1 counters cancel (704.5q)', cnt.counters['+1/+1'] === 1 && cnt.counters['-1/-1'] === 0);

    // ---- stun counters and hand size
    const stunned = put(mk('Sleepy', 'Creature — Bear', '{G}', '', '2/2'), 1, { tapped: true, counters: { stun: 1 } });
    G.players[0].z.hand.push(...G.players[0].z.library.splice(0, 3));
    const before = G.active;
    endTurn();
    ok('turn cannot end with more than 7 cards (514.1)', G.active === before, G.players[0].z.hand.length);
    while (G.players[0].z.hand.length > 7) moveInst(G.players[0].z.hand[0].uid, 0, 'graveyard');
    endTurn();
    ok('turn passes after discarding', G.active === 1);
    ok('stun counter keeps it tapped once (122.1d)', stunned.tapped && stunned.counters.stun === 0);
    G.players[1].z.hand.splice(7);
    endTurn(); G.players[2].z.hand.splice(7); endTurn(); G.players[0].z.hand.splice(7); endTurn();
    ok('next untap step untaps it', G.active === 1 && !stunned.tapped, G.active);

    // ---- a player leaves the game (800.4a)
    G = buildGame(seats(3), 40, false);
    const mineOn2 = put(mk('Stolen', 'Creature — Bear', '{G}', '', '2/2'), 2); mineOn2.owner = 0;
    const theirs = put(mk('Theirs', 'Creature — Bear', '{G}', '', '2/2'), 2);
    const theirsOn0 = put(mk('Lent', 'Creature — Bear', '{G}', '', '2/2'), 0); theirsOn0.owner = 2;
    G.players[2].life = 0; render(); await tick();
    ok('player at 0 life loses', G.players[2].lost === true);
    ok('their permanents leave the game', G.players[2].z.battlefield.length === 0 && !G.players[0].z.battlefield.includes(theirsOn0));
    ok('stolen permanent returns to its owner', G.players[0].z.battlefield.includes(mineOn2));
    ok('game not over with two players left', !G.over);
    G.active = 0; G.phase = 'main1';
    G.players[0].z.hand.splice(7); endTurn(); G.players[1].z.hand.splice(7); endTurn();
    ok('turn order skips the lost player', G.active === 0, G.active);
    G.players[1].poison = 10; render(); await tick();
    ok('10 poison loses and last player wins', G.players[1].lost && G.over === true);

    // ---- rulebook links
    const kwc = mk('Kw Card', 'Creature — Dragon', '{4}{R}{R}', 'Flying, trample\nWhen this creature enters, scry 2.\nWard {2}', '6/6');
    ok('ruleWords finds keywords', ['Flying', 'Trample', 'Scry', 'Ward'].every(k => ruleWords(kwc).includes(k)), ruleWords(kwc).join(','));
    ok('ruleWords ignores partial words', !ruleWords(mk('X', 'Sorcery', '', 'Flashback {2}. Enchanted creature fights.')).includes('Flash') && !ruleWords(mk('Y', 'Sorcery', '', 'Enchanted creature')).includes('Enchant'));
    openRulebook('kw=Trample');
    ok('rulebook tab opens', document.querySelector('#rules').classList.contains('on') && /magic-rules\.html#kw=Trample$/.test($('#rulesFrame').getAttribute('src')));
    ok('RULE_KW loaded', RULE_KW.length > 200, RULE_KW.length);
  } catch (e) { out.push('EXCEPTION ' + e.message + '\n' + (e.stack || '')); }
  done();
}, 1500));
