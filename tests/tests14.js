// Lifelink and Auras ("Enchant creature"), with the wording of real cards.   Run with:  bash run.sh tests14.js
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const settle = async () => { for (let i = 0; i < 60 && (stackItems().length || resolving || tickBusy); i++) await wait(250); await wait(100); };
  let picks = [];
  pickOption = async (title, labels) => { const want = picks.shift(); if (want == null) return 0; const i = labels.findIndex(l => l.includes(want)); return i < 0 ? null : i; };
  confirmBox = async () => true; askText = async (t, d) => d;
  try {
    const mk = (name, type, mana, text, pt) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '' });
    const plains = mk('Plains', 'Basic Land — Plains', '', '({T}: Add {W}.)');
    const fresh = () => { G = buildGame([0, 1, 2].map(i => ({ name: 'P' + i, bot: false, entries: [{ card: plains, n: 30, cmdr: false }] })), 40, false); for (let i = 0; i < 8; i++) put(plains, 0); render(); };
    const put = (card, p, extra) => { const x = inst(card, p); delete x.sick; Object.assign(x, extra || {}); G.players[p].z.battlefield.push(x); return x; };
    const give = (card, p = 0) => { const x = inst(card, p); G.players[p].z.hand.push(x); return x; };
    const cast = async (x, ...p) => { picks = p; await playCard(findInst(x.uid)); await wait(700); await settle(); };
    const zone = x => (findInst(x.uid) || {}).zone;
    const untap = () => G.players[0].z.battlefield.forEach(x => { x.tapped = false; });
    const attack = async (x, def, blockers = []) => { G.active = 0; G.phase = 'attack'; x.tapped = false; await toggleAttack(x, 0, def); nextPhase(); blockers.forEach(b => { b.blk = x.uid; }); nextPhase(); render(); await settle(); nextPhase(); render(); };

    // ---------------- lifelink
    fresh();
    const link = put(mk('Healer', 'Creature — Cleric', '{1}{W}', 'Lifelink', '2/2'), 0);
    ok('printed lifelink is read', kws(link, 0).has('lifelink'));
    await attack(link, 1);
    ok('lifelink: unblocked damage to a player gains that much life', G.players[1].life === 38 && G.players[0].life === 42, `${G.players[1].life}/${G.players[0].life}`);
    const wall = put(mk('Wall', 'Creature — Wall', '{W}', 'Defender', '0/5'), 1);
    await attack(link, 1, [wall]);
    ok('lifelink: damage to a blocker gains life too', G.players[0].life === 44 && wall.dmg === undefined || G.players[0].life === 44, G.players[0].life);
    const vamp = put(mk('Vampire', 'Creature — Vampire', '{2}{B}', 'Flying, lifelink (Damage dealt by this creature also causes you to gain that much life.)', '3/3'), 0);
    ok('lifelink with reminder text on a keyword line', kws(vamp, 0).has('lifelink') && kws(vamp, 0).has('flying'));
    const blockerLL = put(mk('Guard', 'Creature — Soldier', '{W}', 'Lifelink', '1/4'), 0);
    const ogre = put(mk('Ogre', 'Creature — Ogre', '{2}{R}', '', '3/3'), 1);
    G.active = 1; G.phase = 'attack'; await toggleAttack(ogre, 1, 0); nextPhase(); blockerLL.blk = ogre.uid; const l0 = G.players[0].life; nextPhase(); render(); await settle(); nextPhase();
    ok('lifelink on a blocker gains life', G.players[0].life === l0 + 1, G.players[0].life - l0);
    // lifelink on non-combat damage from a permanent's ability
    fresh();
    const pinger = put(mk('Pinger', 'Creature — Wizard', '{1}{W}', 'Lifelink\n{T}: Pinger deals 1 damage to any target.', '1/1'), 0);
    picks = ['P1']; await activate(findInst(pinger.uid), abilitiesOf(pinger.card)[0]); await settle();
    ok('lifelink applies to damage from its ability', G.players[1].life === 39 && G.players[0].life === 41, `${G.players[1].life}/${G.players[0].life}`);
    // granted lifelink: equipment, anthem, until end of turn
    const bear = put(mk('Bear', 'Creature — Bear', '{1}{G}', '', '2/2'), 0);
    put(mk('True Conviction', 'Enchantment', '{3}{W}{W}{W}', 'Creatures you control have double strike and lifelink.'), 0);
    ok('"Creatures you control have … lifelink"', kws(bear, 0).has('lifelink') && kws(bear, 0).has('double strike'));
    const l1 = G.players[0].life; await attack(bear, 2);
    ok('double strike + lifelink: 2 damage twice, 4 life', G.players[2].life === 36 && G.players[0].life === l1 + 4, `${G.players[2].life}/${G.players[0].life - l1}`);

    // ---------------- auras
    fresh();
    const host = put(mk('Squire', 'Creature — Human', '{W}', '', '1/1'), 0), enemy = put(mk('Brute', 'Creature — Ogre', '{2}{R}', '', '3/3'), 1);
    const lifeAura = give(mk('Spirit Link', 'Enchantment — Aura', '{W}', "Enchant creature\nWhenever enchanted creature deals damage, you gain that much life."));
    const llAura = give(mk('Lifelink', 'Enchantment — Aura', '{W}', 'Enchant creature (Target a creature as you cast this. This card enters attached to that creature.)\nEnchanted creature has lifelink. (Damage dealt by the creature also causes its controller to gain that much life.)'));
    await cast(llAura, 'Squire');
    ok('an Aura asks for a creature, resolves and is attached', zone(llAura) === 'battlefield' && llAura.att === host.uid, `${zone(llAura)} att=${llAura.att}`);
    ok('"Enchanted creature has lifelink" works', kws(host, 0).has('lifelink'), [...kws(host, 0)].join());
    const l2 = G.players[0].life; await attack(host, 1);
    ok('the enchanted creature gains its controller life', G.players[0].life === l2 + 1, G.players[0].life - l2);
    untap();
    const armor = give(mk('Holy Strength', 'Enchantment — Aura', '{W}', 'Enchant creature\nEnchanted creature gets +1/+2.'));
    await cast(armor, 'Squire');
    ok('"Enchanted creature gets +1/+2"', pt(host, 0).join('/') === '2/3', pt(host, 0).join('/'));
    untap();
    const rancor = give(mk('Rancor', 'Enchantment — Aura', '{G}', "Enchant creature\nEnchanted creature gets +2/+0 and has trample.\nWhen Rancor is put into a graveyard from the battlefield, return Rancor to its owner's hand."));
    G.players[0].pool = { W: 0, U: 0, B: 0, R: 0, G: 1, C: 0 };
    await cast(rancor, 'Squire');
    ok('"gets +2/+0 and has trample"', pt(host, 0).join('/') === '4/3' && kws(host, 0).has('trample'), pt(host, 0).join('/') + ' ' + [...kws(host, 0)].join());
    untap();
    // an Aura on an opponent's creature
    const pac = give(mk('Pacifism', 'Enchantment — Aura', '{1}{W}', "Enchant creature\nEnchanted creature can't attack or block."));
    await cast(pac, 'Brute');
    ok('an Aura can go on an opponent\'s creature and stays under my control', pac.att === enemy.uid && findInst(pac.uid).p === 0);
    G.active = 1; G.phase = 'attack'; await toggleAttack(enemy, 1, 0);
    ok('Pacifism: the enchanted creature can\'t attack', enemy.atkP == null, $('#toast').textContent.slice(0, 80));
    ok('Pacifism: the enchanted creature can\'t block', !!cantBlock(enemy, 1, host, 0), cantBlock(enemy, 1, host, 0));
    G.active = 0; G.phase = 'main1';
    // the creature dies: its Auras go to the graveyard
    host.dmg = 9; render(); await wait(100); render(); await settle();
    ok('when the creature dies its Auras go to the graveyard', zone(llAura) === 'graveyard' && zone(armor) === 'graveyard', `${zone(llAura)}/${zone(armor)}`);
    // an Aura with no creature to go on can't be cast
    fresh();
    const lonely = give(mk('Holy Strength', 'Enchantment — Aura', '{W}', 'Enchant creature\nEnchanted creature gets +1/+2.'));
    await cast(lonely);
    ok('no creature anywhere: the Aura can\'t be cast', zone(lonely) === 'hand' && /no legal target/.test($('#toast').textContent), $('#toast').textContent.slice(0, 80));
    // the target leaves in response: the Aura goes to the graveyard instead
    const sq = put(mk('Squire', 'Creature — Human', '{W}', '', '1/1'), 0);
    G.players[1].z.hand.push(inst(mk('Trick', 'Instant', '{W}', 'Draw a card.'), 1)); put(plains, 1);              // keeps P1 from passing at once
    picks = ['Squire']; await playCard(findInst(lonely.uid));
    moveInst(sq.uid, 0, 'exile'); passPriority(1); await settle();
    ok('target gone on resolution: the Aura goes to the graveyard', zone(lonely) === 'graveyard', zone(lonely));
    // an Aura dragged or put onto the battlefield by hand can be attached with the right-click menu
    const loose = put(mk('Holy Strength', 'Enchantment — Aura', '{W}', 'Enchant creature\nEnchanted creature gets +1/+2.'), 0);
    render(); await wait(100);
    ok('an Aura put into play by hand is not swept away before you attach it', zone(loose) === 'battlefield');
    // bestow-free check: "Enchant creature you control"
    const pick2 = effectProgram(''); ok('(parser sanity)', !pick2.steps.length);
    const sp = parseSpec('creature you control');
    const mine = put(mk('Mine', 'Creature — Cat', '{W}', '', '1/1'), 0), theirs = put(mk('Theirs', 'Creature — Cat', '{W}', '', '1/1'), 1);
    ok('"Enchant creature you control" only offers my creatures', candidates(sp, 0, null).some(t => t.uid === mine.uid) && !candidates(sp, 0, null).some(t => t.uid === theirs.uid));
    // ---------------- bonuses that count things, keyword counters, "doesn't untap"
    fresh();
    const knight = put(mk('Knight', 'Creature — Knight', '{W}', '', '2/2'), 0);
    const ether = put(mk('Ethereal Armor', 'Enchantment — Aura', '{W}', 'Enchant creature\nEnchanted creature gets +1/+1 for each enchantment you control and has first strike.'), 0, { att: knight.uid });
    ok('"+1/+1 for each enchantment you control and has first strike" (one enchantment)', pt(knight, 0).join('/') === '3/3' && kws(knight, 0).has('first strike'), pt(knight, 0).join('/'));
    put(mk('Glorious Anthem-ish', 'Enchantment', '{1}{W}{W}', 'Whenever you gain life, draw a card.'), 0);
    ok('…and it grows with a second enchantment', pt(knight, 0).join('/') === '4/4', pt(knight, 0).join('/'));
    const rage = put(mk('Auramancer Blade', 'Artifact — Equipment', '{2}', 'Equipped creature gets +2/+0 for each Aura and Equipment attached to it.\nEquip {2}'), 0, { att: knight.uid });
    ok('"+2/+0 for each Aura and Equipment attached to it" (two things attached)', pt(knight, 0).join('/') === '8/4', pt(knight, 0).join('/'));
    put(mk('Mystery', 'Enchantment — Aura', '{W}', 'Enchant creature\nEnchanted creature gets +1/+1 for each song the bards sing of it.'), 0, { att: knight.uid });
    ok('a count the game can\'t do adds nothing rather than something wrong', pt(knight, 0)[1] === 5, pt(knight, 0).join('/'));
    put(mk('Handful', 'Enchantment — Aura', '{W}', 'Enchant creature\nEnchanted creature gets +1/+1 for each card in your hand.'), 0, { att: knight.uid });
    ok('"+1/+1 for each card in your hand" is counted', pt(knight, 0)[1] === 6 + G.players[0].z.hand.length, pt(knight, 0).join('/') + ' hand ' + G.players[0].z.hand.length);
    const cub = put(mk('Cub', 'Creature — Cat', '{W}', '', '1/1'), 0, { counters: { lifelink: 1, flying: 1 } });
    ok('a lifelink counter gives lifelink (and a flying counter flying)', kws(cub, 0).has('lifelink') && kws(cub, 0).has('flying'));
    const lc = G.players[0].life; await attack(cub, 1);
    ok('…and it gains life in combat', G.players[0].life === lc + 1, G.players[0].life - lc);
    ok('"put a lifelink counter on target creature" is understood', (() => { const s = effectProgram('Put a lifelink counter on target creature.').steps[0]; return s && s.op === 'ctr' && s.kind === 'lifelink'; })());
    const frozen = put(mk('Sleeper', 'Creature — Bear', '{G}', '', '2/2'), 1, { tapped: true });
    put(mk('Claustrophobia', 'Enchantment — Aura', '{1}{U}{U}', "Enchant creature\nWhen Claustrophobia enters, tap enchanted creature.\nEnchanted creature doesn't untap during its controller's untap step."), 0, { att: frozen.uid });
    G.active = 0; G.phase = 'end'; G.players[0].z.hand.splice(7); endTurn(); await wait(1500);
    ok('"Enchanted creature doesn\'t untap during its controller\'s untap step"', G.active === 1 && frozen.tapped);
  } catch (e) { out.push('EXCEPTION ' + e.message + '\n' + (e.stack || '')); }
  document.body.insertAdjacentHTML('beforeend', '<pre id="testout">' + esc(out.concat(window.__errs.map(e => 'ERROR ' + e)).join('\n')) + '\nEND</pre>');
}, 1500));
