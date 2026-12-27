// A person with nothing they could do is not asked: the game goes on by itself, as Arena does. And with something they
// could do it still stops. Each line builds one situation and lets the game's own clocks run:
//   - something of another player's is on the stack (mana alone is no reason to stop, neither is a spell with no target),
//   - a person is attacked (asked to block only with a creature that could, to pass before damage only with something to cast),
//   - their own turn (a cycling or flashback card they cannot pay for is nothing to wait for).
// Run with:  bash run.sh tests315.js 150000
window.__autoStep = true; window.__oppStop = true;
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const until = async (fn, ms = 4000) => { for (let t = 0; t < ms; t += 50) { if (fn()) return true; await wait(50); } return !!fn(); };
  try {
    const mk = (name, type, mana, text, pt, loy) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: 0, type, text: text || '', pt: pt || '', loy: loy || '', img: '', sm: '', back: '' });
    const forest = mk('Forest', 'Basic Land — Forest', '', '({T}: Add {G}.)');
    const island = mk('Island', 'Basic Land — Island', '', '({T}: Add {U}.)');
    const bear = mk('Test Bear', 'Creature — Bear', '{1}{G}', '', '2/2');
    const sip = mk('Test Sip', 'Instant', '{G}', 'You gain 2 life.');
    const gulp = mk('Test Gulp', 'Instant', '{2}{G}', 'You gain 4 life.');
    const rock = mk('Test Rock', 'Artifact', '{1}', '{T}: Add {C}{C}.');
    const treasure = mk('Treasure', 'Token Artifact — Treasure', '', '{T}, Sacrifice this artifact: Add one mana of any color.');
    const signet = mk('Test Signet', 'Artifact', '{2}', '{1}, {T}: Add {G}{U}.');
    const talisman = mk('Test Talisman', 'Artifact', '{2}', '{T}: Add {C}.\n{T}: Add {G} or {U}. Test Talisman deals 1 damage to you.');
    const fellwar = mk('Test Fellwar', 'Artifact', '{2}', '{T}: Add one mana of any color that a land an opponent controls could produce.');
    const elf = mk('Test Elf', 'Creature — Elf Druid', '{G}', '{T}: Add {G}.', '1/1');
    const negate = mk('Test Negate', 'Instant', '{1}{U}', 'Counter target noncreature spell.');
    const murder = mk('Test Murder', 'Instant', '{G}', 'Destroy target creature.');
    const walker = mk('Test Walker', 'Legendary Planeswalker — Test', '{2}{G}', '+1: You gain 1 life.\n−2: Draw a card.', '', '4');
    const sword = mk('Test Sword', 'Artifact — Equipment', '{1}', 'Equipped creature gets +1/+1.\nEquip {1}');
    const pinger = mk('Test Pinger', 'Creature — Wizard', '{1}{R}', '{T}: Test Pinger deals 1 damage to any target.', '1/1');
    const flashb = mk('Test Flashback', 'Sorcery', '{G}', 'You gain 3 life.\nFlashback {G}');
    const flashKill = mk('Test Second Murder', 'Sorcery', '{G}', 'Destroy target creature.\nFlashback {G}');
    const cycler = mk('Test Cycler', 'Creature — Beast', '{4}{G}', 'Cycling {2}', '4/4');
    const flyer = mk('Test Flyer', 'Creature — Bird', '{1}{U}', 'Flying', '2/2');
    const tapper = mk('Test Tapper', 'Creature — Wizard', '{W}', '{T}: Tap target creature.', '1/1');
    const smasher = mk('Test Smasher', 'Enchantment', '{R}', '{G}: Destroy target artifact.');
    const sorc = mk('Test Growth', 'Sorcery', '{G}', 'You gain 5 life.');
    const wall = mk('Test Wall', 'Creature — Wall', '{G}', "Defender\nThis creature can't block.", '0/4');
    const aura = mk('Test Aura', 'Enchantment — Aura', '{G}', 'Enchant creature\nEnchanted creature gets +1/+1.');
    const charm = mk('Test Charm', 'Instant', '{G}', 'Choose one —\n• Destroy target artifact.\n• You gain 3 life.');
    const charm2 = mk('Test Hard Charm', 'Instant', '{G}', 'Choose one —\n• Destroy target artifact.\n• Destroy target creature.');
    Cards.add([forest, island, bear, sip, gulp, rock, treasure, signet, talisman, fellwar, elf, negate, murder, walker, sword, pinger, flashb, flashKill, cycler, flyer, tapper, smasher, sorc, wall, aura, charm, charm2]);
    showTab('play'); await wait(200);
    const P = i => G.players[i];
    const start = (n = 2, bots = [1]) => {
      ACT = null;
      G = buildGame(['P0', 'P1', 'P2', 'P3'].slice(0, n).map((name, i) => ({ name, bot: bots.includes(i), entries: [{ card: forest, n: 60, cmdr: false }] })), 20, false);
      G.mull = {}; mullBusy = false; gateFor = 0; G.revealed = true; G.rules = true; G.active = 0; G.phase = 'main1'; G.draws = null; G.online = false; NET = null; G.viewHand = 0; G.turn = 3;
      G.players.forEach(pl => { pl.z.hand.length = 0; });
      $('#autoStep').checked = true; $('#autoPass').checked = true; $('#byHand').checked = false; $('#oppStop').checked = true; $('#stopUD').checked = false;
      STOPS = { m: [], t: [] };
    };
    const put = (c, p = 0, o = {}) => { const y = inst(c, p); y.sick = false; Object.assign(y, o); P(p).z.battlefield.push(y); return y; };
    const give = (c, p = 0, zone = 'hand') => { const y = inst(c, p); P(p).z[zone].push(y); return y; };
    const onStack = (c, p) => { const s = inst(c, p); P(p).z.stack.push(s); (G.stk = G.stk || []).push(s.uid); return s; };
    const lands = (n, p = 0, c = forest, o = {}) => { for (let i = 0; i < n; i++) put(c, p, o); };
    const row = (group, name, want, got, more) => out.push((want === got ? 'PASS ' : 'FAIL ') + group + ': ' + name + (want === got ? '' : ' :: want ' + want + ', got ' + got + (more ? ' (' + more + ')' : '')));
    try { localStorage.removeItem('at-stops'); } catch (e) { }

    // ---------- something of the bot's is on the stack: is the person asked? ----------
    const stackCase = async (name, want, setup, card = sip) => {
      start(); G.active = 1; G.phase = 'main1';
      setup();
      onStack(card, 1); onStackPush(1); render();
      if (want === 'pass') await until(() => !stackItems().length, 3000); else await wait(1500);
      row('stack', name, want, !stackItems().length ? 'pass' : prioSeat() === 0 ? 'stop' : 'other ' + prioSeat());
    };
    await stackCase('only untapped lands, empty hand', 'pass', () => lands(3));
    await stackCase('lands and a creature card in hand (sorcery speed)', 'pass', () => { lands(3); give(bear); });
    await stackCase('a sorcery in hand, with mana', 'pass', () => { lands(3); give(sorc); });
    await stackCase('an instant in hand, lands all tapped', 'pass', () => { lands(3, 0, forest, { tapped: true }); give(sip); });
    await stackCase('a mana rock ({T}: Add {C}{C}), empty hand', 'pass', () => { lands(2); put(rock); });
    await stackCase('a mana creature ({T}: Add {G}), empty hand', 'pass', () => { lands(2); put(elf); });
    await stackCase('a Talisman (colour choice, 1 damage), empty hand', 'pass', () => { lands(2); put(talisman); });
    await stackCase('a Signet ({1},{T}: Add two), empty hand', 'pass', () => { lands(2); put(signet); });
    await stackCase('a Fellwar Stone kind of rock, empty hand', 'pass', () => { lands(2); put(fellwar); });
    await stackCase('a Treasure token, empty hand', 'pass', () => { lands(2); put(treasure); });
    await stackCase('a Treasure and only a creature card in hand', 'pass', () => { put(treasure); give(bear); });
    await stackCase('a planeswalker (loyalty is sorcery speed)', 'pass', () => { lands(3); put(walker, 0, { counters: { loyalty: 4 } }); });
    await stackCase('an Equipment with equip, mana and a creature', 'pass', () => { lands(3); put(sword); put(bear); });
    await stackCase('a creature with a tap ability that came in this turn', 'pass', () => { lands(2); put(pinger, 0, { sick: true }); });
    await stackCase('a creature with a tap ability that is tapped', 'pass', () => { lands(2); put(pinger, 0, { tapped: true }); });
    await stackCase('a sorcery with flashback in the graveyard, with mana', 'pass', () => { lands(3); give(flashb, 0, 'graveyard'); });
    await stackCase('a cycling card in hand, no mana', 'pass', () => { lands(2, 0, forest, { tapped: true }); give(cycler); });
    await stackCase('a counterspell for noncreature spells, mana open, only a creature spell on the stack', 'pass', () => { lands(3, 0, island); give(negate); }, bear);
    await stackCase('"destroy target creature" with mana, no creature anywhere', 'pass', () => { lands(3); give(murder); });
    await stackCase('"{T}: Tap target creature" with no creature but itself', 'stop', () => { put(tapper); });
    await stackCase('CONTROL an instant in hand and mana for it', 'stop', () => { lands(3); give(sip); });
    await stackCase('CONTROL a creature whose tap ability is ready', 'stop', () => { lands(1); put(pinger); });
    await stackCase('CONTROL a cycling card and mana for it', 'stop', () => { lands(2); give(cycler); });
    await stackCase('CONTROL an instant only a Treasure could pay for', 'stop', () => { put(treasure); give(sip); });
    await stackCase('CONTROL the counterspell with a noncreature spell on the stack', 'stop', () => { lands(3, 0, island); give(negate); });
    await stackCase('CONTROL "destroy target creature" with a creature to aim at', 'stop', () => { lands(3); give(murder); put(bear, 1); });
    await stackCase('a Treasure and an instant that costs three: one mana does not pay for it', 'pass', () => { put(treasure); give(gulp); });
    await stackCase('CONTROL a land, two Treasures and that instant: now it is paid for', 'stop', () => { lands(1); put(treasure); put(treasure); give(gulp); });
    await stackCase('"{G}: Destroy target artifact" with mana and no artifact anywhere', 'pass', () => { lands(2); put(smasher); });
    await stackCase('CONTROL the same with an artifact to aim at', 'stop', () => { lands(2); put(smasher); put(rock, 1); });
    await stackCase('a modal instant whose two modes both lack a target', 'pass', () => { lands(2); give(charm2); });
    await stackCase('CONTROL a modal instant with one mode that needs no target', 'stop', () => { lands(2); give(charm); });
    await stackCase('CONTROL "Auto-pass" unticked: always asked', 'stop', () => { lands(2); $('#autoPass').checked = false; });

    // a target that turns up counts at once: the answer is not kept from before
    {
      start(); G.active = 1; G.phase = 'main1'; lands(2); const m = give(murder); onStack(sip, 1); onStackPush(1);
      const before = canRespond(0), glow0 = playableNow(m, 0, 'hand');
      put(bear, 1);
      ok('"destroy target creature": nothing to do without a creature, something to do the moment one is there', before === false && canRespond(0) === true, before + '/' + canRespond(0));
      ok('…and the card glows only then', glow0 === false && playableNow(m, 0, 'hand') === true, glow0 + '/' + playableNow(m, 0, 'hand'));
      const t = put(smasher), u0 = usableNow(t, 0); put(rock, 1);
      ok('an ability with no target is not offered either, until there is one', u0 === false && usableNow(t, 0) === true, u0 + '/' + usableNow(t, 0));
    }

    // ---------- a bot attacks the person: are they asked to block, and to pass before damage? ----------
    const atkCase = async (name, want, setup, atkCard = bear) => {
      start(); G.active = 1; G.phase = 'attack';
      setup();
      const a = put(atkCard, 1);
      await toggleAttack(a, 1, 0); nextPhase(); render();
      const t0 = Date.now(), inBlock = () => G.active === 1 && phase() === 'block';
      if (want === 'pass') await until(() => !inBlock(), 4000); else await wait(1800);
      row('attacked', name, want, inBlock() ? 'stop at ' + (blockWaiters().includes(0) ? 'blocks' : dmgWaiters().includes(0) ? 'damage' : '?') : 'pass', 'life ' + P(0).life + ', phase ' + phase());
      return { ms: Date.now() - t0, life: P(0).life };
    };
    {
      const r = await atkCase('no creatures, empty hand', 'pass', () => lands(3));
      ok('…the damage is dealt', r.life === 18, String(r.life));
      ok('…after a beat, so the attack is seen before it lands (nobody pressed anything)', r.ms >= 600 && r.ms < 2500, r.ms + ' ms');
    }
    {      // the bot has a clock of its own (every 900 ms). It must keep the same beat, whenever it happens to tick: it used to
      // move the combat on the moment it ticked, so the damage came early or late by chance
      let least = 1e9;
      for (const off of [0, 150, 300, 450, 600, 750]) { await wait(off); const r = await atkCase('no creatures, empty hand, bot clock ' + off + ' ms later', 'pass', () => lands(3)); least = Math.min(least, r.ms); }
      ok('…and the beat holds whenever the bot\'s own clock ticks', least >= 600, 'shortest ' + least + ' ms');
    }
    await atkCase('only a tapped creature', 'pass', () => { lands(3); put(bear, 0, { tapped: true }); });
    await atkCase('a flyer attacks, only a ground creature', 'pass', () => { lands(3); put(bear); }, flyer);
    await atkCase('only a creature that cannot block', 'pass', () => { lands(3); put(wall); });
    await atkCase('no creatures, a mana rock, a creature card in hand', 'pass', () => { lands(3); put(rock); give(bear); });
    await atkCase('CONTROL a creature that could block', 'stop at blocks', () => { lands(3); put(bear); });
    await atkCase('CONTROL no creatures but an instant and mana', 'stop at blocks', () => { lands(3); give(sip); });
    await atkCase('CONTROL a stop on the block step: asked every time', 'stop at blocks', () => { lands(3); STOPS.t = ['block']; });
    // a creature that already blocks still counts: the block can be changed until "Done blocking"
    {
      start(); G.active = 1; G.phase = 'attack'; lands(3); const b = put(bear);
      const a = put(bear, 1); await toggleAttack(a, 1, 0); nextPhase(); render(); await wait(300);
      b.blk = a.uid; render(); await wait(1500);
      ok('a person whose only creature is already blocking is still asked to confirm', G.active === 1 && phase() === 'block' && blockWaiters().join() === '0', phase() + ' ' + blockWaiters().join());
      blockDone(0); render();
      ok('after "Done blocking" with nothing to cast, there is no second press before damage', await until(() => !(G.active === 1 && phase() === 'block'), 3000), phase() + ' dmg ' + dmgWaiters().join());
      ok('…the block held: no damage to the player', P(0).life === 20, String(P(0).life));
    }
    {
      start(); G.active = 1; G.phase = 'attack'; lands(3); put(bear); give(sip);
      const a = put(bear, 1); await toggleAttack(a, 1, 0); nextPhase(); render(); await wait(600);
      blockDone(0); render(); await wait(2200);
      ok('CONTROL after "Done blocking" with an instant and mana, the person passes before damage', G.active === 1 && phase() === 'block' && dmgWaiters().join() === '0', phase() + ' ' + dmgWaiters().join());
      dmgDone(0); render();
      ok('…and then the damage comes', await until(() => !(G.active === 1 && phase() === 'block'), 3000) && P(0).life === 18, phase() + ' life ' + P(0).life);
    }

    // ---------- two people: the attacking player is not kept waiting either ----------
    {
      start(2, []); G.active = 0; G.phase = 'attack'; P(0).landsPlayed = 1; lands(2, 0, forest, { tapped: true });
      const a = put(bear, 0); put(bear, 1);
      await toggleAttack(a, 0, 1); nextPhase(); render(); await wait(1500);
      ok('a person with a creature that could block is asked, and the game waits for them', phase() === 'block' && blockWaiters().join() === '1', phase() + ' ' + blockWaiters().join());
      blockDone(1); render(); const t0 = Date.now();
      ok('once they are done (no block), with nothing to cast on either side, the damage comes by itself: the attacker presses nothing', await until(() => phase() !== 'block' || G.active !== 0, 4000) && P(1).life === 18, phase() + ' life ' + P(1).life);
      ok('…after a beat, so the attacking player sees the blocks first', Date.now() - t0 >= 600, (Date.now() - t0) + ' ms');
    }
    {
      start(2, []); G.active = 0; G.phase = 'attack'; P(0).landsPlayed = 1; lands(2, 0, forest, { tapped: true });
      const a = put(bear, 0);
      await toggleAttack(a, 0, 1); nextPhase(); render();
      ok('a person attacked by a person, with no creature and nothing to cast, is not asked at all', await until(() => phase() !== 'block' || G.active !== 0, 4000) && P(1).life === 18, phase() + ' life ' + P(1).life + ' waiters ' + blockWaiters().join());
      ok('…the log never says they were done blocking or passed', !G.log.some(e => /is done blocking|passes to combat damage/.test(e.msg)), G.log.slice(-6).map(e => e.msg).join(' | '));
    }
    {
      start(2, []); G.active = 0; G.phase = 'attack'; P(0).landsPlayed = 1; lands(2, 0, forest); give(sip);
      const a = put(bear, 0);
      await toggleAttack(a, 0, 1); nextPhase(); render(); await wait(1800);
      ok('CONTROL an attacking person with an instant and mana keeps their say before damage', phase() === 'block' && G.active === 0 && !G.atkPass, phase() + ' ' + G.active);
    }
    // three people: only the one who has something to decide is asked
    {
      start(3, []); G.active = 0; G.phase = 'attack'; P(0).landsPlayed = 1; lands(2, 0, forest, { tapped: true });
      const a1 = put(bear, 0), a2 = put(bear, 0); put(bear, 2);
      await toggleAttack(a1, 0, 1); await toggleAttack(a2, 0, 2); nextPhase(); render(); await wait(1500);
      ok('three people, two attacked: only the one with a creature that could block is asked', phase() === 'block' && blockWaiters().join() === '2', phase() + ' ' + blockWaiters().join());
      blockDone(2); render();
      ok('…and after them the damage comes to both', await until(() => phase() !== 'block' || G.active !== 0, 4000) && P(1).life === 18 && P(2).life === 18, P(1).life + '/' + P(2).life);
    }

    // ---------- the person's own turn: the game walks on when there is nothing to do ----------
    const ownCase = async (name, want, setup, ph = 'main1') => {
      start(); G.active = 0; G.phase = ph; P(0).landsPlayed = 1;
      setup(); render();
      const moved = () => G.active !== 0 || phase() !== ph;
      if (want === 'walks on') await until(moved, 3000); else await wait(1200);
      row('own turn', name, want, moved() ? 'walks on' : 'waits in ' + ph, 'now ' + G.active + '/' + phase());
    };
    await ownCase('nothing at all', 'walks on', () => lands(3, 0, forest, { tapped: true }));
    await ownCase('a land in hand, land already played', 'walks on', () => { lands(3, 0, forest, { tapped: true }); give(forest); });
    await ownCase('a creature card, not enough mana', 'walks on', () => { lands(1); give(bear); });
    await ownCase('a flashback card in the graveyard, no mana', 'walks on', () => { lands(2, 0, forest, { tapped: true }); give(flashb, 0, 'graveyard'); });
    await ownCase('a cycling card in hand, no mana', 'walks on', () => { lands(2, 0, forest, { tapped: true }); give(cycler); });
    await ownCase('only a mana rock', 'walks on', () => { lands(2); put(rock); });
    await ownCase('only a Treasure', 'walks on', () => { put(treasure); });
    await ownCase('only a Signet and a land', 'walks on', () => { lands(1); put(signet); });
    await ownCase('an Equipment and mana, but no creature', 'walks on', () => { lands(2); put(sword); });
    await ownCase('a planeswalker that has used its loyalty this turn', 'walks on', () => { lands(2, 0, forest, { tapped: true }); const w = put(walker, 0, { counters: { loyalty: 4 } }); w.loyT = turnKey(); w.loyC = 1; });
    await ownCase('a creature that came in this turn, nothing else', 'walks on', () => { lands(2, 0, forest, { tapped: true }); put(bear, 0, { sick: true }); });
    await ownCase('CONTROL a creature card and mana for it', 'waits in main1', () => { lands(2); give(bear); });
    await ownCase('CONTROL a land to play', 'waits in main1', () => { lands(2); give(forest); P(0).landsPlayed = 0; });
    await ownCase('CONTROL a flashback card and mana for it', 'waits in main1', () => { lands(2); give(flashb, 0, 'graveyard'); });
    await ownCase('CONTROL a planeswalker ready to use', 'waits in main1', () => { lands(2, 0, forest, { tapped: true }); put(walker, 0, { counters: { loyalty: 4 } }); });
    await ownCase('an Aura and mana, but nothing it could enchant', 'walks on', () => { lands(2); give(aura); });
    await ownCase('CONTROL the Aura with a creature to put it on', 'waits in main1', () => { lands(2); give(aura); put(bear, 1); });
    await ownCase('a flashback spell that needs a target, mana, and no target', 'walks on', () => { lands(2); give(flashKill, 0, 'graveyard'); });
    await ownCase('CONTROL that flashback spell with a creature to aim at', 'waits in main1', () => { lands(2); give(flashKill, 0, 'graveyard'); put(bear, 1); });
    await ownCase('CONTROL a creature card only a Treasure could pay for', 'waits in main1', () => { put(treasure); put(treasure); give(bear); });
    await ownCase('CONTROL a cycling card and mana for it', 'waits in main1', () => { lands(2); give(cycler); });
    // what the card library reads: "you may cast … from your graveyard this turn" (also from another player's graveyard)
    await ownCase('a sorcery in the graveyard that nothing lets you cast from there', 'walks on', () => { lands(2); give(sorc, 0, 'graveyard'); });
    await ownCase('CONTROL that sorcery when a card lets you cast it from there this turn', 'waits in main1', () => { lands(2); const x = give(sorc, 0, 'graveyard'); P(0).e4GyP = [{ k: turnKey(), n: 1, u: [x.uid], o: 0, by: 'Test' }]; });
    await ownCase("CONTROL the same for a card in another player's graveyard", 'waits in main1', () => { lands(2); const x = give(sorc, 1, 'graveyard'); P(0).e4GyP = [{ k: turnKey(), n: 1, u: [x.uid], o: 1, by: 'Test' }]; });
    {
      start(); G.active = 0; G.phase = 'main1'; P(0).landsPlayed = 1; lands(2, 0, forest, { tapped: true }); put(bear); render();
      await wait(1500);
      ok('own turn: CONTROL a creature that can attack: the game walks to the attack step and stops there', G.active === 0 && phase() === 'attack', G.active + '/' + phase());
    }

    // ---------- drawing the screen is not a move ----------
    {
      start(); lands(2); G.phase = 'main1'; P(0).landsPlayed = 0; give(forest); render(); render();      // (a first drawing settles what it marks as seen)
      P(0).pool = null; P(1).pool = null;
      const before = JSON.stringify(packGame(G)); render(); render();
      ok('drawing the screen gives nobody an empty mana pool (in a room that was sent as a move, and undid what the other player did at that moment)', P(0).pool == null && JSON.stringify(packGame(G)) === before, JSON.stringify(P(0).pool));
      P(0).pool = { W: 0, U: 0, B: 0, R: 0, G: 0, C: 0 };
      ok('an empty mana pool is sent as no pool at all', JSON.stringify(packGame(G)) === before);
      P(0).pool.G = 2;
      ok('…and mana in it is sent', JSON.stringify(packGame(G)) !== before && packGame(G).g.players[0].pool.G === 2);
      P(0).pool = null;
    }

  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
