// Second round from the all-cards trigger audit: no trigger gets lost ("Trigger now" in the right-click menu, and a note
// for the ones the game cannot see), crimes, "becomes the target", searching, noncombat damage, the monarch, Class levels,
// the Ring, energy, bounce lands, "look at the top five, take a creature", and two-moment triggers read as two abilities.
// bash run.sh tests37.js 400000
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const settle = async () => { for (let i = 0; i < 80 && (stackItems().length || resolving || tickBusy); i++) await wait(250); await wait(100); };
  let picks = [];
  pickOption = async (t, labels) => { const w = picks.shift(); if (w == null) return 0; const i = labels.findIndex(l => l.includes(w)); return i < 0 ? 0 : i; };
  confirmBox = async () => true; askText = async (t, d) => d;
  try {
    let seq = 0;
    const mk = (name, type, mana, text, pt, cmc) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-') + '-' + (++seq), name, mana: mana || '', cmc: cmc || 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '' });
    const forest = mk('Forest', 'Basic Land — Forest', '', '({T}: Add {G}.)');
    const put = (card, p, extra) => { const x = inst(card, p); delete x.sick; Object.assign(x, extra || {}); G.players[p].z.battlefield.push(x); return x; };
    const give = (card, p = 0, zone = 'hand') => { const x = inst(card, p); if (zone === 'library') G.players[p].z.library.unshift(x); else G.players[p].z[zone].push(x); return x; };
    const game = (n = 2) => { G = buildGame(Array.from({ length: n }, (_, i) => ({ name: 'P' + i, bot: false, entries: [{ card: forest, n: 30, cmdr: false }] })), 40, false); G.active = 0; G.phase = 'main1'; picks = []; for (let i = 0; i < 6; i++) put(forest, 0); render(); };
    const cast = async (x, ...p) => { picks = p; await playCard(findInst(x.uid)); await wait(700); await settle(); };
    const hand = p => G.players[p].z.hand.length, life = p => G.players[p].life, zoneOf = x => (findInst(x.uid) || {}).zone;
    const bear = () => mk('Bear', 'Creature — Bear', '{1}{G}', '', '2/2', 2);
    const ench = (name, text) => mk(name, 'Enchantment', '{1}', text);
    const logHas = re => G.log.some(l => re.test(l.msg));
    showTab('play'); $('#tableView').checked = false; await wait(300);

    // --- no trigger gets lost ---
    ok('the game knows it watches "whenever you attack"', trigWatched('Whenever you attack, draw a card.'));
    ok('…and knows it cannot see "whenever a creature you control attacking causes a triggered ability of that creature to trigger"', !trigWatched('Whenever a creature you control attacking causes a triggered ability of that creature to trigger, draw a card.'));
    game();
    const odd = give(ench('Oddity', 'Whenever a creature you control attacking causes a triggered ability of that creature to trigger, you gain 4 life.'));
    moveInst(odd.uid, 0, 'battlefield'); await settle();
    ok('a permanent with a trigger the game cannot see says so as it arrives', logHas(/Watch this one yourself — Oddity/));
    const items = []; ctxExtra(items, findInst(odd.uid));
    const tr = items.find(i => /Trigger now/.test(i[0] || ''));
    ok('its right-click menu offers "Trigger now"', !!tr && /can't see/.test(tr[0]), JSON.stringify(items).slice(0, 200));
    let l0 = life(0);
    await ctxExtraAct(tr[1], findInst(odd.uid)); await settle();
    ok('"Trigger now" puts the ability on the stack and its effect happens', life(0) === l0 + 4, life(0));
    const seen = put(ench('Seen', 'Whenever you attack, you gain 1 life.'), 0);
    const items2 = []; ctxExtra(items2, findInst(seen.uid));
    ok('a trigger the game does see can still be set off by hand, without the warning', items2.some(i => /Trigger now:/.test(i[0] || '') && !/can't see/.test(i[0])));

    // --- crimes and targets ---
    game();
    put(ench('Outlaw Watch', 'Whenever you commit a crime, you gain 1 life.'), 0);
    const shy = put(mk('Shy', 'Creature — Elf', '{G}', 'Whenever this creature becomes the target of a spell or ability, draw a card.', '1/1', 1), 0);
    const foe = put(bear(), 1);
    const bolt = give(mk('Zap', 'Instant', '{G}', 'Zap deals 1 damage to target creature.', '', 1)); l0 = life(0);
    await cast(bolt, 'Bear');
    ok('targeting an opponent\'s creature is a crime', life(0) === l0 + 1 && zoneOf(foe) === 'battlefield', `${life(0)} ${zoneOf(foe)}`);
    const grow = give(mk('Grow', 'Instant', '{G}', 'Target creature gets +1/+1 until end of turn.', '', 1)); l0 = life(0); let h0 = hand(0);
    await cast(grow, 'Shy');
    ok('targeting your own creature is not a crime', life(0) === l0, life(0));
    ok('"whenever this creature becomes the target of a spell or ability" triggers', hand(0) === h0 - 1 + 1, `${hand(0)} ${h0}`);

    // --- searching, noncombat damage ---
    game();
    put(ench('Archivist', 'Whenever an opponent searches their library, you gain 1 life.'), 1);
    l0 = life(1);
    await runTrigger(G.players[0].z.battlefield[0], 0, 'Search your library for a basic land card, put it onto the battlefield tapped, then shuffle.'); await settle();
    ok('"whenever an opponent searches their library" triggers', life(1) === l0 + 1, life(1));
    game();
    const talon = put(mk('Talon', 'Artifact', '{4}', 'Whenever a source you control other than this artifact deals damage to an opponent, put a charge counter on this artifact.'), 0);
    put(ench('Burn Watch', 'Whenever a source you control deals noncombat damage to an opponent, you gain 1 life.'), 0);
    l0 = life(0);
    await runTrigger(G.players[0].z.battlefield[0], 0, '~ deals 2 damage to each opponent.'); await settle();
    ok('"a source you control deals noncombat damage to an opponent" triggers', life(0) === l0 + 1 && life(1) === 38, `${life(0)} ${life(1)}`);
    ok('"a source you control other than this deals damage to an opponent" puts its counter on', talon.counters.charge === 1, JSON.stringify(talon.counters));

    // --- the monarch ---
    game();
    const src = G.players[0].z.battlefield[0];
    await runTrigger(src, 0, 'You become the monarch.'); await settle();
    ok('"you become the monarch" makes you the monarch', G.monarch === 0 && !logHas(/by hand/));
    ok('the monarch is marked next to the life total', /👑/.test(myLifeHTML(0)) && !/👑/.test(oppTopHTML(1)));
    h0 = hand(0); G.phase = 'main2'; nextPhase(); await wait(300); await settle();
    ok('the monarch draws a card at the beginning of their end step', hand(0) === h0 + 1, hand(0));
    const thief = put(bear(), 1);
    hitPlayer(thief, 1, 0, 2, new Set()); await settle();
    ok('a creature that deals combat damage to the monarch makes its controller the monarch', G.monarch === 1 && /👑/.test(oppTopHTML(1)));

    // --- Class levels, the Ring, energy, experience ---
    game();
    const cls = put(mk('Talent', 'Enchantment — Class', '{U}', 'When this Class enters, draw a card.\n{G}: Level 2\nWhen this Class becomes level 2, you gain 5 life.\n{G}: Level 3\nWhen this Class becomes level 3, you gain 7 life.'), 0);
    const abs = abilitiesOf(cls.card); l0 = life(0);
    await activate(findInst(cls.uid), abs.find(a => /Level 3/i.test(a.effect))); await wait(300); await settle();
    ok('a Class cannot skip a level', (cls.level || 1) === 1 && life(0) === l0, `${cls.level} ${life(0)}`);
    await activate(findInst(cls.uid), abs.find(a => /Level 2/i.test(a.effect))); await wait(300); for (let i = 0; i < 5 && stackItems().length; i++) await resolveTop();      // (the player could answer with the Class itself, so nothing passes by itself)
    ok('a Class becomes level 2 and "when this Class becomes level 2" triggers', cls.level === 2 && life(0) === l0 + 5, `${cls.level} ${life(0)} ` + G.log.slice(-6).map(l => l.msg).join(" // ") + " LINES " + linesOf(cls).join(" // "));
    game();
    put(ench('Ring Watch', 'Whenever the Ring tempts you, you gain 2 life.'), 0);
    const rb = put(bear(), 0); l0 = life(0);
    await runTrigger(G.players[0].z.battlefield[0], 0, 'The Ring tempts you.'); await settle();
    ok('"the Ring tempts you" counts it, names a Ring-bearer and sets off "whenever the Ring tempts you"', G.players[0].ring === 1 && rb.ringBearer && life(0) === l0 + 2, `${G.players[0].ring} ${rb.ringBearer} ${life(0)}`);
    await runTrigger(G.players[0].z.battlefield[0], 0, 'You get {E}{E}{E}.'); await settle();
    await runTrigger(G.players[0].z.battlefield[0], 0, 'You get an experience counter.'); await settle();
    ok('energy and experience counters are kept and shown', G.players[0].energy === 3 && G.players[0].exp === 1 && /⚡ 3/.test(myLifeHTML(0)) && /✦ 1/.test(myLifeHTML(0)));

    // --- effects ---
    game();
    const karoo = give(mk('Sanctuary', 'Land', '', 'This land enters tapped.\nWhen this land enters, return a land you control to its owner\'s hand.\n{T}: Add {G}{W}.'));
    const lands0 = G.players[0].z.battlefield.length; h0 = hand(0);
    await cast(karoo, 'Forest');
    ok('a bounce land returns a land you control to your hand', G.players[0].z.battlefield.length === lands0 && hand(0) === h0 && !logHas(/by hand/), `${G.players[0].z.battlefield.length} ${lands0} ${hand(0)} ${h0}`);
    game();
    put(ench('Mine', 'At the beginning of each player\'s draw step, that player draws an additional card.'), 0);
    G.phase = 'upkeep'; h0 = hand(0); nextPhase(); await wait(300); await settle();
    ok('"that player draws an additional card" draws it', hand(0) === h0 + 2, hand(0));
    game();
    const lib = G.players[0].z.library; const top = give(bear(), 0, 'library'); const n0 = lib.length; h0 = hand(0);
    await runTrigger(G.players[0].z.battlefield[0], 0, 'Look at the top five cards of your library. You may reveal a creature card from among them and put it into your hand. Put the rest on the bottom of your library in a random order.'); await settle();
    ok('"look at the top five, you may take a creature card, the rest on the bottom" is played in full', zoneOf(top) === 'hand' && hand(0) === h0 + 1 && lib.length === n0 - 1 && !logHas(/by hand/), `${zoneOf(top)} ${hand(0)} ${lib.length}`);
    ok('…and is understood for "an Elf card" and "a land card onto the battlefield tapped" too', !effectProgram('Look at the top six cards of your library. You may reveal an Elf card from among them and put it into your hand. Put the rest on the bottom of your library in a random order.').manual.length && !effectProgram('Look at the top four cards of your library. You may put a land card from among them onto the battlefield tapped. Put the rest on the bottom of your library in any order.').manual.length);
    game();
    await runTrigger(G.players[0].z.battlefield[0], 0, 'Create a 3/1 red Elemental creature token. It gains haste.'); await settle();
    const el = G.players[0].z.battlefield.find(x => x.token);
    ok('"It gains haste" after making a token gives the token haste', !!el && kws(el, 0).has('haste') && !logHas(/by hand/));
    give(bear(), 1, 'graveyard');
    await runTrigger(G.players[0].z.battlefield[0], 0, "Exile target player's graveyard."); await settle();
    ok('"exile target player\'s graveyard" is played', !logHas(/by hand/));

    // --- how the text is read ---
    const gold = mk('Goldspan', 'Creature — Dragon', '{3}{R}{R}', 'Flying, haste\nWhenever this creature attacks or becomes the target of a spell, create a Treasure token.', '4/4', 5);
    ok('"attacks or becomes the target of a spell" is read as two abilities', trigLines(gold).filter(isTrigLine).length === 2 && trigLines(gold).some(l => TRIG.attack.test(l)) && trigLines(gold).some(l => TRIG.targeted.test(l)), trigLines(gold).join(' / '));
    const dag = ench('Dagger', 'Whenever your commander enters or attacks, you gain 1 life.');
    ok('"whenever your commander enters or attacks" is read as two abilities about a commander you control', trigLines(dag).length === 2 && /a commander you control enters,/.test(trigLines(dag)[0]) && /a commander you control attacks,/.test(trigLines(dag)[1]), trigLines(dag).join(' / '));
    ok('"this creature or another creature dies" is left as one ability', trigLines(mk('Artist', 'Creature — Vampire', '', 'Whenever this creature or another creature dies, you gain 1 life.', '0/1')).length === 1);
    game();
    put(dag, 0);
    const cmd = give(mk('Chief', 'Legendary Creature — Human', '{1}{G}', '', '2/2', 2)); cmd.cmdr = true; l0 = life(0);
    moveInst(cmd.uid, 0, 'battlefield'); await settle();
    ok('…and it triggers when your commander enters', life(0) === l0 + 1, life(0));
  } catch (e) { out.push('EXCEPTION ' + e.message + '\n' + (e.stack || '')); }
  document.body.insertAdjacentHTML('beforeend', '<pre id="testout">' + esc(out.concat(window.__errs.map(e => 'ERROR ' + e)).join('\n')) + '\nEND</pre>');
}, 1500));
