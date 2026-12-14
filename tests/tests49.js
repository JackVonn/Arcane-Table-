// When abilities trigger: the end step when "End turn" is pressed early, each opponent's upkeep, a commander dying,
// creatures dying together, life gained and lost in separate lots, becoming tapped however it is tapped, discarding as
// a cost, "one or more", lists of kinds in "whenever you cast…", two-word kinds, plurals, devoid.
//   bash run.sh tests49.js
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const mk = (name, type, mana, text, pt, cmc) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: cmc || 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '' });
    const land = mk('Wastes', 'Basic Land', '', '{T}: Add {C}.');
    const forest = mk('Forest', 'Basic Land — Forest', '', '({T}: Add {G}.)');
    const bear = mk('Grizzly Bears', 'Creature — Bear', '{1}{G}', '', '2/2', 2);
    const giant = mk('Hill Giant', 'Creature — Giant', '{3}{R}', '', '3/3', 4);
    const elf = mk('Llanowar Elves', 'Creature — Elf Druid', '{G}', '{T}: Add {G}.', '1/1', 1);
    const angel = mk('Serra Angel', 'Creature — Angel', '{3}{W}{W}', 'Flying, vigilance', '4/4', 5);
    const golem = mk('Test Golem', 'Artifact Creature — Golem', '{3}', '', '3/3', 3);
    const relic = mk('Test Relic', 'Artifact', '{1}', '', '', 1);
    const wizard = mk('Test Wizard', 'Creature — Human Wizard', '{1}{U}', '', '1/1', 2);
    const shrine = mk('End Shrine', 'Enchantment', '{1}{W}', 'At the beginning of your end step, you gain 1 life.', '', 2);
    const oppUp = mk('Watchful Idol', 'Artifact', '{2}', "At the beginning of each opponent's upkeep, you gain 1 life.", '', 2);
    const upk = mk('Morning Bell', 'Artifact', '{2}', 'At the beginning of your upkeep, you gain 1 life.', '', 2);
    const cmdr = mk('Dying Legend', 'Legendary Creature — Human Knight', '{2}{W}', 'When Dying Legend dies, draw a card.', '3/3', 3);
    const artist = mk('Blood Artist', 'Creature — Vampire', '{1}{B}', 'Whenever Blood Artist or another creature dies, target player loses 1 life and you gain 1 life.', '0/1', 2);
    const reaper = mk('Midnight Reaper', 'Creature — Zombie Knight', '{2}{B}', 'Whenever a nontoken creature you control dies, this creature deals 1 damage to you and you draw a card.', '3/2', 3);
    const wrath = mk('Wrath of God', 'Sorcery', '{2}{W}{W}', "Destroy all creatures. They can't be regenerated.", '', 4);
    const murder = mk('Murder', 'Instant', '{1}{B}{B}', 'Destroy target creature.', '', 3);
    const warden = mk("Ajani's Pridemate", 'Creature — Cat Soldier', '{1}{W}', 'Whenever you gain life, put a +1/+1 counter on this creature.', '2/2', 2);
    const blood = mk('Test Bloodletter', 'Enchantment', '{2}{B}', 'Whenever you lose life, draw a card.', '', 3);
    const twoGains = mk('Twin Blessing', 'Sorcery', '{W}', 'You gain 2 life. Target player gains 1 life.', '', 1);
    const tapper = mk('Seedship Test', 'Creature — Plant', '{1}{G}', 'Whenever this creature becomes tapped, you gain 1 life.\n{T}: Add {G}.', '1/1', 2);
    const circle = mk('Verity Circle', 'Enchantment', '{2}{U}', 'Whenever a creature an opponent controls becomes tapped, if it isn\'t being declared as an attacker, you may draw a card.\n{4}{U}: Tap target creature without flying.', '', 3);
    const circle2 = mk('Tap Watcher', 'Enchantment', '{2}{U}', 'Whenever a creature an opponent controls becomes tapped, you gain 1 life.', '', 3);
    const growth = mk('Wild Growth', 'Enchantment — Aura', '{G}', 'Enchant land\nWhenever enchanted land is tapped for mana, its controller adds an additional {G}.', '', 1);
    const barbs = mk('Manabarbs', 'Enchantment', '{3}{R}', 'Whenever a player taps a land for mana, Manabarbs deals 1 damage to that player.', '', 4);
    const three = mk('Three Drop', 'Creature — Beast', '{1}{G}{G}', '', '3/3', 3);
    const drake = mk('Faithless Test', 'Creature — Drake', '{2}{U}', 'Discard a card: This creature gets +1/+1 until end of turn.', '2/2', 3);
    const archfiend = mk('Discard Watcher', 'Enchantment', '{2}{B}', 'Whenever you discard a card, you gain 1 life.', '', 3);
    const sram = mk('Sram, Senior Edificer', 'Legendary Creature — Dwarf Advisor', '{1}{W}', 'Whenever you cast an Aura, Equipment, or Vehicle spell, draw a card.', '2/2', 2);
    const magecraft = mk('Archmage Emeritus', 'Creature — Human Wizard', '{2}{U}{U}', 'Magecraft — Whenever you cast or copy an instant or sorcery spell, draw a card.', '2/2', 4);
    const kami = mk('Test Kami', 'Creature — Spirit', '{2}{G}', 'Whenever you cast a Spirit or Arcane spell, you gain 1 life.', '2/2', 3);
    const spirit = mk('Lantern Spirit', 'Creature — Spirit', '{2}{U}', 'Flying', '2/1', 3);
    const sword = mk('Test Sword', 'Artifact — Equipment', '{1}', 'Equipped creature gets +1/+1.\nEquip {1}', '', 1);
    const shock = mk('Test Shock', 'Instant', '{R}', 'Test Shock deals 2 damage to any target.', '', 1);
    const welder = mk('Golem Greeter', 'Enchantment', '{1}{W}', 'Whenever an artifact creature you control enters, you gain 1 life.', '', 2);
    const cleric = mk('Test Cleric', 'Creature — Human Cleric', '{W}', '', '1/1', 1);
    const choir = mk('Angel Choir', 'Enchantment', '{2}{W}', 'Whenever an Angel or Cleric you control enters, you gain 1 life.', '', 3);
    const elfwatch = mk('Elf Watch', 'Enchantment', '{2}{G}', 'Whenever another non-Human creature you control enters, you gain 1 life.', '', 3);
    const devoid = mk('Test Eldrazi', 'Creature — Eldrazi Drone', '{2}{R}', 'Devoid\nHaste', '2/2', 3);
    const tokens = mk('Raise the Alarm', 'Instant', '{1}{W}', 'Create two 1/1 white Soldier creature tokens.', '', 2);
    const muster = mk('Token Counter', 'Enchantment', '{2}{W}', 'Whenever one or more creatures you control enter, you gain 1 life.', '', 3);
    const each = mk('Each Counter', 'Enchantment', '{2}{W}', 'Whenever a creature you control enters, you gain 1 life.', '', 3);
    const eminence = mk('Wizard Master', 'Legendary Creature — Human Wizard', '{2}{U}', 'Eminence — Whenever another Wizard you control enters, if Wizard Master is in the command zone or on the battlefield, you gain 1 life.', '2/2', 3);
    const walker = mk('Test Walker', 'Legendary Planeswalker — Test', '{2}{G}', '+1: You gain 1 life.', '', 3); walker.loy = '3';
    const mourner = mk('Walker Mourner', 'Enchantment', '{1}{B}', 'Whenever a creature or planeswalker you control dies, you gain 1 life.', '', 2);
    const upLand = mk('Test Fastland', 'Land', '', 'When this land enters untapped, you gain 1 life.\n{T}: Add {G}.');
    const gyMine = mk('Grave Tally', 'Enchantment', '{1}{B}', 'Whenever a creature is put into your graveyard from the battlefield, you gain 1 life.', '', 2);
    Cards.add([land, forest, bear, giant, elf, angel, golem, relic, wizard, shrine, oppUp, upk, cmdr, artist, reaper, wrath, murder, warden, blood, twoGains, tapper, circle, circle2, growth, barbs, three, drake, archfiend, sram, magecraft, kami, spirit, sword, shock, welder, cleric, choir, elfwatch, devoid, tokens, muster, each, eminence, walker, mourner, upLand, gyMine]);
    showTab('play'); await wait(200);
    const P = i => G.players[i];
    const start = (cmd) => {
      ACT = null;
      const seat = (name, c) => ({ name, bot: false, entries: [{ card: land, n: 60, cmdr: false }, ...(c ? [{ card: c, n: 1, cmdr: true }] : [])] });
      G = buildGame([seat('Ann', cmd), seat('Bob')], 40, false);
      G.mull = {}; mullBusy = false; gateFor = 0; G.revealed = true; G.rules = true; G.active = 0; G.phase = 'main1';
      G.players.forEach(pl => { pl.z.hand.length = 0; });
      $('#autoUD').checked = true;
      render();
    };
    const put = (c, p = 0) => { const y = inst(c, p); y.sick = false; P(p).z.battlefield.push(y); log('test: ' + c.name + ' is put down'); render(); return y; };
    const give = (c, p = 0, zone = 'hand') => { const y = inst(c, p); P(p).z[zone].push(y); render(); return y; };
    const enter = (c, p = 0) => { const y = give(c, p); moveInst(y.uid, p, 'battlefield'); return y; };
    const where = x => (findInst(x.uid) || {}).zone;
    const settle = async () => { for (let k = 0; k < 60 && (stackItems().length || resolving); k++) { if (!resolving) await resolveTop(); await wait(50); } };
    const mana = (p, s) => { const po = poolOf(P(p)); for (const ch of s) po[ch]++; };
    let want = null, yes = true;
    pickTarget = async (t, cands) => cands.find(c => want && (want.p != null && c.k === 'player' ? c.p === want.p : c.uid === want.uid)) || cands[0];
    confirmBox = async (msg) => typeof yes === 'function' ? yes(String(msg)) : yes;
    pickOption = async () => 0;
    pickMany = async (t, items, o) => items.slice(0, (o && o.need) || 1).map(i => i.uid);
    pickCards = async (t, items, o) => items.slice(0, (o && o.need) || 1).map(i => i.uid);
    const cast = async (c, p = 0, pool = 'WWWWUUUUBBBBRRRRGGGGCCCCCCCC') => { const x = give(c, p); mana(p, pool); await playCard(findInst(x.uid)); await wait(80); await settle(); P(p).pool = null; return x; };
    const said = re => G.log.some(e => re.test(e.msg));

    // ---------- the end step is not skipped ----------
    start(); put(shrine);
    endTurn(); await wait(50);
    ok('"End turn" from the main phase: the end-step ability goes on the stack and the turn waits', G.active === 0 && phase() === 'end' && stackItems().length === 1, `${G.active} ${phase()} ${stackItems().length}`);
    await settle(); await wait(50);
    ok('…it resolves, and then the turn ends by itself', P(0).life === 41 && G.active === 1, `${P(0).life} active ${G.active}`);
    start(); endTurn(); await wait(30);
    ok('"End turn" with nothing waiting for the end step passes the turn at once', G.active === 1, G.active);
    start(); put(shrine); G.phase = 'main2'; nextPhase(); await settle(); nextPhase(); await wait(30);
    ok('stepping through the phases, the end-step ability happens once', P(0).life === 41 && G.active === 1, `${P(0).life} ${G.active}`);

    // ---------- whose upkeep ----------
    start(); put(oppUp); put(upk); G.active = 1; endTurn(); await settle();
    ok('"each opponent\'s upkeep" does not happen on your own upkeep (your own upkeep ability does)', G.active === 0 && P(0).life === 41, `${G.active} ${P(0).life}`);
    endTurn(); await settle();
    ok('…and does on the opponent\'s', G.active === 1 && P(0).life === 42, `${G.active} ${P(0).life}`);
    start(); put(upk); $('#autoUD').checked = false; G.active = 1; endTurn(); await settle();
    ok('with untap and draw done by hand, "at the beginning of your upkeep" still happens', G.active === 0 && P(0).life === 41, `${G.active} ${P(0).life}`);
    $('#autoUD').checked = true;

    // ---------- a commander dies ----------
    start(cmdr);
    let c0 = P(0).z.command[0]; moveInst(c0.uid, 0, 'battlefield'); c0.sick = false;
    let ba = put(artist, 1); want = { p: 0 };
    let h0 = P(0).z.hand.length; c0.dmg = 5; render(); await settle();
    ok('a commander with lethal damage dies: its own "dies" ability draws a card', P(0).z.hand.length === h0 + 1, P(0).z.hand.length - h0);
    ok('…an opponent\'s Blood Artist sees it die', P(1).life === 41, P(1).life);
    ok('…and it ends up in the command zone', where(c0) === 'command', where(c0));

    // ---------- dying together ----------
    start(); let r = put(reaper), b1 = put(bear), b2 = put(bear); put(giant, 1);
    h0 = P(0).z.hand.length; await cast(wrath);
    ok('Wrath of God with Midnight Reaper and two Bears: three cards (it sees the others and itself)', P(0).z.hand.length === h0 + 3 && P(0).life === 37, `${P(0).z.hand.length - h0} life ${P(0).life}`);
    start(); let a1 = put(artist), a2 = put(artist, 1); put(bear); want = { p: 1 };
    await cast(wrath);
    // three creatures die; each Artist sees all three
    ok('Wrath with a Blood Artist on each side and a Bear: each Artist triggers three times', said(/Blood Artist/) && G.log.filter(e => /Blood Artist \(Ann\): trigger goes on the stack/.test(e.msg)).length === 3 && G.log.filter(e => /Blood Artist \(Bob\): trigger goes on the stack/.test(e.msg)).length === 3, G.log.filter(e => /Blood Artist \((Ann|Bob)\): trigger goes/.test(e.msg)).length);
    start(); put(muster); h0 = P(0).life; await cast(tokens);
    ok('"one or more creatures you control enter": two tokens made together count once', P(0).life === h0 + 1, P(0).life - h0);
    start(); put(each); h0 = P(0).life; await cast(tokens);
    ok('"a creature you control enters": two tokens made together count twice', P(0).life === h0 + 2, P(0).life - h0);
    start(); put(muster); h0 = P(0).life; enter(bear); await settle(); enter(bear); await settle();
    ok('"one or more … enter": two creatures arriving one after the other count twice', P(0).life === h0 + 2, P(0).life - h0);

    // ---------- life ----------
    start(); let pm = put(warden); want = { p: 0 }; await cast(twoGains);
    ok('gaining life twice in one spell is two gains (two counters on Ajani\'s Pridemate)', pm.counters['+1/+1'] === 2 && P(0).life === 43, JSON.stringify(pm.counters) + ' ' + P(0).life);
    start(); pm = put(warden); put(blood); h0 = P(0).z.hand.length; P(0).life += 2; P(0).life -= 2; render(); await settle();
    ok('gaining 2 and losing 2 is a gain and a loss, not nothing', pm.counters['+1/+1'] === 1 && P(0).z.hand.length === h0 + 1, JSON.stringify(pm.counters) + ' ' + (P(0).z.hand.length - h0));

    // ---------- becoming tapped ----------
    start(); let tp = put(tapper); h0 = P(0).life; await tapForMana(tp, 0); await settle();
    ok('"whenever this becomes tapped": tapping it for mana counts', P(0).life === h0 + 1, P(0).life - h0);
    start(); tp = put(tapper); h0 = P(0).life; tp.tapped = true; render(); await settle();
    ok('…and so does anything else that taps it', P(0).life === h0 + 1, P(0).life - h0);
    start(); h0 = P(0).life; const t2 = give(tapper); putOnto(t2, 0, true); await settle();
    ok('…but entering tapped is not becoming tapped', t2.tapped === true && P(0).life === h0, `${t2.tapped} ${P(0).life - h0}`);
    start(); put(circle2); let ob = put(bear, 1); h0 = P(0).life; ob.tapped = true; render(); await settle();
    ok('"whenever a creature an opponent controls becomes tapped"', P(0).life === h0 + 1, P(0).life - h0);
    let mine = put(bear); mine.tapped = true; render(); await settle();
    ok('…not for your own creature', P(0).life === h0 + 1, P(0).life - h0);
    start(); const ul = give(upLand); h0 = P(0).life; putOnto(ul, 0, true); await settle();
    ok('"when this land enters untapped": nothing when an effect puts it onto the battlefield tapped', P(0).life === h0 && ul.tapped === true, `${P(0).life - h0} ${ul.tapped}`);
    start(); const ul2 = give(upLand); h0 = P(0).life; putOnto(ul2, 0, false); await settle();
    ok('…and it happens when it enters untapped', P(0).life === h0 + 1, P(0).life - h0);

    // ---------- mana from Wild Growth when the game taps the lands ----------
    start(); let f1 = put(forest), wg = put(growth); wg.att = f1.uid; log('test: attached');
    let t3 = give(three); await playCard(findInst(t3.uid)); await wait(80); await settle();
    ok('one Forest with Wild Growth does not pay {1}{G}{G} (it makes two mana)', where(t3) === 'hand', where(t3));
    start(); f1 = put(forest); wg = put(growth); wg.att = f1.uid; log('test: attached'); put(forest);
    t3 = give(three); await playCard(findInst(t3.uid)); await wait(80); await settle();
    ok('two Forests, one with Wild Growth, pay {1}{G}{G} by themselves', where(t3) === 'battlefield', where(t3) + ' ' + G.log.slice(-4).map(e => e.msg).join(' ## '));
    start(); put(barbs, 1); put(forest); put(forest); const b3 = give(bear); await playCard(findInst(b3.uid)); await wait(80); await settle();
    ok('Manabarbs: two lands tapped by the game to pay deal 2 damage', where(b3) === 'battlefield' && P(0).life === 38, `${where(b3)} ${P(0).life}`);

    // ---------- discarding as a cost ----------
    start(); const dk = put(drake); put(archfiend); give(bear); h0 = P(0).life;
    const ab = abilitiesOf(dk.card)[0]; await activate(findInst(dk.uid), ab); await wait(80); await settle();
    ok('discarding a card as a cost sets "whenever you discard a card" off once', P(0).life === h0 + 1, P(0).life - h0);

    // ---------- "whenever you cast a … spell" ----------
    start(); put(sram); h0 = P(0).z.hand.length; await cast(sword);
    ok('Sram: casting an Equipment draws a card', P(0).z.hand.length === h0 + 1, P(0).z.hand.length - h0);
    h0 = P(0).z.hand.length; await cast(bear);
    ok('Sram: casting a creature does not', P(0).z.hand.length === h0, P(0).z.hand.length - h0);
    start(); put(magecraft); want = { p: 1 }; h0 = P(0).z.hand.length; await cast(shock);
    ok('Magecraft: casting an instant draws a card', P(0).z.hand.length === h0 + 1, P(0).z.hand.length - h0);
    h0 = P(0).z.hand.length; await cast(bear);
    ok('Magecraft: casting a creature does not', P(0).z.hand.length === h0, P(0).z.hand.length - h0);
    start(); put(kami); h0 = P(0).life; await cast(spirit);
    ok('"a Spirit or Arcane spell": a Spirit counts', P(0).life === h0 + 1, P(0).life - h0);
    await cast(bear);
    ok('…a Bear does not', P(0).life === h0 + 1, P(0).life - h0);
    ok('unit: lists and unknown words', spellMatches('artifact, instant, or sorcery', 'Instant|R') === true && spellMatches('artifact, instant, or sorcery', 'Creature — Bear|G') === false && spellMatches('red instant or sorcery', 'Sorcery|U') === false && spellMatches('red instant or sorcery', 'Sorcery|R') === true && spellMatches('kicked', 'Sorcery|R') === null && spellMatches('nonred', 'Sorcery|R') === false && spellMatches('noncreature', 'Sorcery|R') === true && spellMatches('legendary creature', 'Legendary Creature — Elf|G') === true,
      [spellMatches('artifact, instant, or sorcery', 'Instant|R'), spellMatches('artifact, instant, or sorcery', 'Creature — Bear|G'), spellMatches('red instant or sorcery', 'Sorcery|U'), spellMatches('red instant or sorcery', 'Sorcery|R'), spellMatches('kicked', 'Sorcery|R'), spellMatches('nonred', 'Sorcery|R'), spellMatches('noncreature', 'Sorcery|R'), spellMatches('legendary creature', 'Legendary Creature — Elf|G')].join(','));

    // ---------- kinds ----------
    start(); put(welder); h0 = P(0).life; enter(relic); await settle(); enter(bear); await settle();
    ok('"an artifact creature you control enters": not for an artifact, not for a creature', P(0).life === h0, P(0).life - h0);
    enter(golem); await settle();
    ok('…but for an artifact creature', P(0).life === h0 + 1, P(0).life - h0);
    start(); put(choir); h0 = P(0).life; enter(angel); await settle(); enter(cleric); await settle(); enter(bear); await settle();
    ok('"an Angel or Cleric you control enters": an Angel and a Cleric, not a Bear', P(0).life === h0 + 2, P(0).life - h0);
    start(); put(elfwatch); h0 = P(0).life; enter(bear); await settle(); enter(wizard); await settle();
    ok('"another non-Human creature you control enters": a Bear, not a Human Wizard', P(0).life === h0 + 1, P(0).life - h0);
    ok('devoid: the card has no colour', colorsOf(devoid).size === 0 && colorsOf(bear).has('G'));

    // ---------- from the command zone ----------
    start(eminence); h0 = P(0).life; enter(wizard); await settle();
    ok('an eminence ability sees a Wizard enter while the commander is in the command zone', P(0).life === h0 + 1, P(0).life - h0);
    enter(bear); await settle();
    ok('…and not a Bear', P(0).life === h0 + 1, P(0).life - h0);

    // ---------- planeswalkers and graveyards ----------
    start(); put(mourner); const pw = enter(walker); h0 = P(0).life; pw.counters.loyalty = 0; render(); await settle();
    ok('"a creature or planeswalker you control dies": a planeswalker with no loyalty', where(pw) === 'graveyard' && P(0).life === h0 + 1, `${where(pw)} ${P(0).life - h0}`);
    start(); put(gyMine); const mb = put(bear), tb = put(bear, 1); h0 = P(0).life;
    moveInst(tb.uid, 1, 'graveyard'); await settle();
    ok('"put into your graveyard from the battlefield": not for an opponent\'s creature', P(0).life === h0, P(0).life - h0);
    moveInst(mb.uid, 0, 'graveyard'); await settle();
    ok('…and for your own', P(0).life === h0 + 1, P(0).life - h0);
  } catch (e) { ok('threw', false, (e && (e.stack || e.message)) || String(e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 400));
