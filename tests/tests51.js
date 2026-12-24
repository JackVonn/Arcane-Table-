// Effect sentences the game used to leave to the players: regenerate, "reveals their hand… you choose… discards",
// "return this card from your graveyard", "sacrifice it at the beginning of the next end step", exile the top card,
// extra turns, populate, shuffle itself in, "sacrifice unless you pay", untap lands, bite, double counters,
// slow draw, monstrosity, amass, "defending player", "you may … if you do".
//   bash run.sh tests51.js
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
    const relic = mk('Test Relic', 'Artifact', '{1}', '', '', 1);
    const boa = mk('River Boa', 'Creature — Snake', '{1}{G}', 'Islandwalk\n{G}: Regenerate this creature.', '2/1', 2);
    const murder = mk('Murder', 'Instant', '{1}{B}{B}', 'Destroy target creature.', '', 3);
    const wrath = mk('Wrath of God', 'Sorcery', '{2}{W}{W}', "Destroy all creatures. They can't be regenerated.", '', 4);
    const shock = mk('Test Shock', 'Instant', '{R}', 'Test Shock deals 2 damage to any target.', '', 1);
    const duress = mk('Duress', 'Sorcery', '{B}', 'Target opponent reveals their hand. You choose a noncreature, nonland card from it. That player discards that card.', '', 1);
    const seize = mk('Thoughtseize', 'Sorcery', '{B}', 'Target player reveals their hand. You choose a nonland card from it. That player discards that card. You lose 2 life.', '', 1);
    const skeleton = mk('Reassembling Skeleton', 'Creature — Skeleton Warrior', '{1}{B}', '{1}{B}: Return this card from your graveyard to the battlefield tapped.', '1/1', 2);
    const reveler = mk('Silvan Test', 'Creature — Elf', '{1}{G}', '{2}{G}: Return this card from your graveyard to your hand.', '2/2', 2);
    const rush = mk('Goblin Rush', 'Sorcery', '{1}{R}', 'Create two 1/1 red Goblin creature tokens. They gain haste until end of turn. Sacrifice them at the beginning of the next end step.', '', 2);
    const ingester = mk('Test Ingester', 'Creature — Eldrazi Drone', '{1}{U}', 'Whenever this creature deals combat damage to a player, that player exiles the top card of their library.', '2/1', 2);
    const walk = mk('Time Walk', 'Sorcery', '{1}{U}', 'Take an extra turn after this one.', '', 2);
    const warp = mk('Time Warp', 'Sorcery', '{3}{U}{U}', 'Target player takes an extra turn after this one.', '', 5);
    const soldiers = mk('Raise the Alarm', 'Instant', '{1}{W}', 'Create two 1/1 white Soldier creature tokens.', '', 2);
    const pop = mk('Test Populate', 'Instant', '{1}{G}', 'Populate.', '', 2);
    const beacon = mk('Test Beacon', 'Instant', '{1}{W}', "You gain 3 life. Shuffle Test Beacon into its owner's library.", '', 2);
    const echo = mk('Echo Tester', 'Creature — Beast', '{1}{G}', 'At the beginning of your upkeep, sacrifice this creature unless you pay {2}.', '4/4', 2);
    const frantic = mk('Test Search', 'Instant', '{2}{U}', 'Untap up to two lands.', '', 3);
    const bite = mk('Rabid Bite', 'Sorcery', '{1}{G}', "Target creature you control deals damage equal to its power to target creature you don't control.", '', 2);
    const dbl = mk('Test Doubler', 'Instant', '{1}{G}', 'Double the number of +1/+1 counters on target creature.', '', 2);
    const slow = mk('Test Slowtrip', 'Instant', '{W}', "You gain 1 life. Draw a card at the beginning of the next turn's upkeep.", '', 1);
    const cyclops = mk('Ill-Tempered Cyclops', 'Creature — Cyclops', '{3}{R}', 'Trample\n{5}{R}: Monstrosity 3.', '3/3', 4);
    const amasser = mk('Test Amass', 'Sorcery', '{1}{B}', 'Amass Zombies 2.', '', 2);
    const annih = mk('Test Annihilator', 'Creature — Eldrazi', '{6}', 'Whenever this creature attacks, defending player sacrifices two permanents.', '7/7', 6);
    const afflict = mk('Test Afflictor', 'Creature — Zombie', '{2}{B}', 'Whenever this creature attacks, defending player loses 2 life.', '2/2', 3);
    const ramp = mk('Test Rampager', 'Creature — Orc', '{2}{B}', 'When this creature enters, you may sacrifice another creature. If you do, draw a card.', '3/3', 3);
    const looter = mk('Test Looter', 'Creature — Merfolk', '{1}{U}', 'When this creature enters, you may draw a card. If you do, discard a card.', '1/1', 2);
    Cards.add([land, forest, bear, giant, relic, boa, murder, wrath, shock, duress, seize, skeleton, reveler, rush, ingester, walk, warp, soldiers, pop, beacon, echo, frantic, bite, dbl, slow, cyclops, amasser, annih, afflict, ramp, looter]);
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
    const put = (c, p = 0) => { const y = inst(c, p); y.sick = false; P(p).z.battlefield.push(y); log('test: ' + c.name + ' is put down'); render(); return y; };
    const give = (c, p = 0, zone = 'hand') => { const y = inst(c, p); P(p).z[zone].push(y); log('test: card'); render(); return y; };
    const enter = (c, p = 0) => { const y = give(c, p); moveInst(y.uid, p, 'battlefield'); return y; };
    const where = x => (findInst(x.uid) || {}).zone;
    const settle = async () => { for (let k = 0; k < 60 && (stackItems().length || resolving); k++) { if (!resolving) await resolveTop(); await wait(50); } };
    const mana = (p, s) => { const po = poolOf(P(p)); for (const ch of s) po[ch]++; };
    let want = [], yes = true, optPick = 0;
    pickTarget = async (t, cands) => { const w = want.shift(); return cands.find(c => w && (w.p != null && c.k === 'player' ? c.p === w.p : c.uid === w.uid)) || cands[0]; };
    confirmBox = async (msg) => typeof yes === 'function' ? yes(String(msg)) : yes;
    pickOption = async (t, opts) => typeof optPick === 'function' ? optPick(t, opts) : optPick;
    pickMany = async (t, items, o) => items.slice(0, (o && o.need) || 1).map(i => i.uid);
    pickCards = async (t, items, o) => items.slice(0, (o && (o.need || o.max)) || 1).map(i => i.uid);
    pickPlayer = async (t, opts, d) => d != null ? d : opts[0];
    const cast = async (c, p = 0, pool = 'WWWWUUUUBBBBRRRRGGGGCCCCCCCC') => { const x = give(c, p); mana(p, pool); await playCard(findInst(x.uid)); await wait(80); await settle(); P(p).pool = null; return x; };
    const act = async (x, i = 0, zone = 'battlefield') => { const f = findInst(x.uid); mana(f.p, 'WWUUBBRRRRRRGGGGCCCC'); await activate(f, abilitiesOf(x.card).filter(a => a.zone === zone)[i]); await wait(80); await settle(); P(f.p).pool = null; };
    const said = re => G.log.some(e => re.test(e.msg));
    const names = xs => xs.map(x => x.card.name).join(',');

    // ---------- regenerate ----------
    start(); let rb = put(boa); await act(rb);
    ok('River Boa: the ability gives it a regeneration shield', rb.regen === 1, rb.regen);
    want = [{ uid: rb.uid }]; await cast(shock, 1);
    ok('…lethal damage: it regenerates (tapped, no damage) instead of dying', where(rb) === 'battlefield' && rb.tapped === true && !rb.dmg && !rb.regen, `${where(rb)} tapped ${rb.tapped} dmg ${rb.dmg}`);
    start(); rb = put(boa); await act(rb); want = [{ uid: rb.uid }]; await cast(murder, 1);
    ok('"Destroy target creature": it regenerates', where(rb) === 'battlefield' && rb.tapped === true, where(rb));
    start(); rb = put(boa); await act(rb); await cast(wrath);
    ok('Wrath of God ("They can\'t be regenerated"): it dies', where(rb) === 'graveyard', where(rb));
    start(); rb = put(boa); await act(rb); endTurn(); await settle();
    ok('the shield is gone at the end of the turn', !rb.regen, rb.regen);

    // ---------- reveal, choose, discard ----------
    start(); give(bear, 1); give(land, 1); const rl = give(relic, 1); want = [{ p: 1 }]; await cast(duress);
    ok('Duress: the hand is revealed and the only noncreature, nonland card is discarded', where(rl) === 'graveyard' && P(1).z.hand.length === 2 && said(/Bob reveals their hand: Grizzly Bears, Wastes, Test Relic/), `${where(rl)} ${names(P(1).z.hand)}`);
    start(); give(bear, 1); give(land, 1); want = [{ p: 1 }]; await cast(duress);
    ok('Duress with nothing to take: nothing is discarded', P(1).z.hand.length === 2 && said(/no noncreature, nonland card/), names(P(1).z.hand));
    start(); const hb = give(bear, 1); give(land, 1); want = [{ p: 1 }]; await cast(seize);
    ok('Thoughtseize: takes the nonland card and costs 2 life', where(hb) === 'graveyard' && P(0).life === 38, `${where(hb)} ${P(0).life}`);

    // ---------- back from the graveyard ----------
    start(); let sk = give(skeleton, 0, 'graveyard'); await act(sk, 0, 'graveyard');
    ok('Reassembling Skeleton returns from the graveyard to the battlefield tapped', where(sk) === 'battlefield' && sk.tapped === true, `${where(sk)} ${sk.tapped}`);
    start(); let rv = give(reveler, 0, 'graveyard'); await act(rv, 0, 'graveyard');
    ok('"Return this card from your graveyard to your hand"', where(rv) === 'hand', where(rv));

    // ---------- at the beginning of the next end step ----------
    start(); await cast(rush);
    let toks = P(0).z.battlefield.filter(x => x.token);
    ok('two Goblin tokens with haste', toks.length === 2 && toks.every(t => kws(t, 0).has('haste')), toks.length + ' ' + toks.map(t => [...kws(t, 0)].join('+')).join(','));
    endTurn(); await settle(); await wait(60);
    ok('…sacrificed at the beginning of the end step', P(0).z.battlefield.filter(x => x.token).length === 0 && G.active === 1, P(0).z.battlefield.filter(x => x.token).length + ' active ' + G.active);

    // ---------- the top of a library ----------
    start(); const ig = put(ingester); const top = P(1).z.library[0];
    fire(ig, 0, 'hit', { hitP: 1 }); await settle();
    ok('"that player exiles the top card of their library"', P(1).z.exile.includes(top) && P(1).z.exile.length === 1, P(1).z.exile.length);

    // ---------- extra turns ----------
    start(3); await cast(walk); endTurn(); await settle();
    ok('Time Walk: the same player takes the next turn', G.active === 0 && said(/Ann takes an extra turn/), G.active);
    const k1 = turnKey(); endTurn(); await settle();
    ok('…and then the turn order goes on with the next player', G.active === 1, G.active);
    start(3); G.active = 0; want = [{ p: 2 }]; await cast(warp); endTurn(); await settle();
    ok('Time Warp on another player: that player takes the extra turn', G.active === 2, G.active);
    endTurn(); await settle();
    ok('…and afterwards it is the turn of the player after the one who cast it', G.active === 1, G.active);

    // ---------- populate ----------
    start(); await cast(soldiers); await cast(pop);
    ok('Populate makes another Soldier token', P(0).z.battlefield.filter(x => x.token && x.card.name === 'Soldier').length === 3, P(0).z.battlefield.filter(x => x.token).length);

    // ---------- shuffles itself in ----------
    start(); const bc = await cast(beacon);
    ok('a spell that shuffles itself into its owner\'s library ends up there, not in the graveyard', where(bc) === 'library' && P(0).life === 43, `${where(bc)} ${P(0).life}`);

    // ---------- sacrifice unless ----------
    start(); let ec = put(echo, 1); put(forest, 1); put(forest, 1); yes = true; endTurn(); await settle();
    ok('"sacrifice this creature unless you pay {2}": paid, it stays', G.active === 1 && where(ec) === 'battlefield' && P(1).z.battlefield.filter(x => x.tapped).length === 2, `${where(ec)} tapped ${P(1).z.battlefield.filter(x => x.tapped).length}`);
    start(); ec = put(echo, 1); put(forest, 1); put(forest, 1); yes = m => !/pay \{2\}/.test(m); endTurn(); await settle();
    ok('…not paid, it is sacrificed', where(ec) === 'graveyard', where(ec));
    start(); ec = put(echo, 1); yes = true; endTurn(); await settle();
    ok('…can\'t pay, it is sacrificed', where(ec) === 'graveyard', where(ec));
    yes = true;

    // ---------- small ones ----------
    start(); const l1 = put(forest), l2 = put(forest), l3 = put(forest); l1.tapped = l2.tapped = l3.tapped = true; log('t'); await cast(frantic);
    ok('"Untap up to two lands"', [l1, l2, l3].filter(l => l.tapped).length === 1, [l1, l2, l3].filter(l => l.tapped).length);
    start(); let g1 = put(giant), ob = put(bear, 1); want = [{ uid: g1.uid }, { uid: ob.uid }]; await cast(bite);
    ok('Rabid Bite: the Giant deals 3 to the Bear and takes nothing back', where(ob) === 'graveyard' && where(g1) === 'battlefield' && !g1.dmg, `${where(ob)} ${g1.dmg}`);
    start(); let cb = put(bear); cb.counters['+1/+1'] = 2; log('t'); want = [{ uid: cb.uid }]; await cast(dbl);
    ok('"Double the number of +1/+1 counters"', cb.counters['+1/+1'] === 4, cb.counters['+1/+1']);
    start(); let h0 = P(0).z.hand.length; await cast(slow);
    ok('slow draw: no card yet', P(0).z.hand.length === h0 && P(0).life === 41, P(0).z.hand.length - h0);
    endTurn(); await settle();
    ok('…the card comes at the beginning of the next turn\'s upkeep', P(0).z.hand.length === h0 + 1, P(0).z.hand.length - h0);
    start(); let cy = put(cyclops); await act(cy);
    ok('Monstrosity 3: three counters, monstrous', cy.counters['+1/+1'] === 3 && cy.monstrous === true, JSON.stringify(cy.counters));
    await act(cy);
    ok('…a second time does nothing', cy.counters['+1/+1'] === 3, JSON.stringify(cy.counters));
    start(); await cast(amasser); await cast(amasser);
    let army = P(0).z.battlefield.filter(x => /Army/.test(x.card.type));
    ok('Amass Zombies 2, twice: one Zombie Army with four counters', army.length === 1 && army[0].counters['+1/+1'] === 4 && pt(army[0], 0).join('/') === '4/4', army.length + ' ' + (army[0] ? JSON.stringify(army[0].counters) : ''));

    // ---------- the defending player ----------
    start(3); let an = put(annih); put(forest, 2); put(forest, 2); put(bear, 2); put(forest, 1); G.phase = 'attack';
    await toggleAttack(an, 0, 2); nextPhase(); await settle();
    ok('"defending player sacrifices two permanents": the attacked player, not the other one', P(2).z.battlefield.length === 1 && P(1).z.battlefield.length === 1, `${P(2).z.battlefield.length} ${P(1).z.battlefield.length}`);
    start(3); let af = put(afflict); G.phase = 'attack'; await toggleAttack(af, 0, 1); nextPhase(); await settle();
    ok('"defending player loses 2 life"', P(1).life === 38 && P(2).life === 40, `${P(1).life} ${P(2).life}`);

    // ---------- you may … if you do ----------
    start(); let fb = put(bear); h0 = P(0).z.hand.length; yes = true; let rp = await cast(ramp);
    ok('"You may sacrifice another creature. If you do, draw a card.": yes', where(fb) === 'graveyard' && where(rp) === 'battlefield' && P(0).z.hand.length === h0 + 1, `${where(fb)} ${where(rp)} ${P(0).z.hand.length - h0}`);
    start(); fb = put(bear); h0 = P(0).z.hand.length; yes = m => !/sacrifice/i.test(m); rp = await cast(ramp);
    ok('…no: nothing is sacrificed and no card is drawn', where(fb) === 'battlefield' && P(0).z.hand.length === h0, `${where(fb)} ${P(0).z.hand.length - h0}`);
    start(); h0 = P(0).z.hand.length; yes = true; give(land); await cast(looter);
    ok('"You may draw a card. If you do, discard a card.": yes', P(0).z.hand.length === h0 + 1 && P(0).z.graveyard.length === 1, `${P(0).z.hand.length - h0} gy ${P(0).z.graveyard.length}`);
    start(); h0 = P(0).z.hand.length; yes = m => !/draw a card/i.test(m); give(land); await cast(looter);
    ok('…no: no card drawn, none discarded', P(0).z.hand.length === h0 + 1 && P(0).z.graveyard.length === 0, `${P(0).z.hand.length - h0} gy ${P(0).z.graveyard.length}`);
  } catch (e) { ok('threw', false, (e && (e.stack || e.message)) || String(e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 400));
