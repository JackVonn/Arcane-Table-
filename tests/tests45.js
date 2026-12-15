// What the game says about text it does not apply by itself, and the costs an ability can have beyond mana and {T}:
// sacrificing, discarding, exiling, tapping or returning other things, energy, the card itself (channel, "exile this
// card from your graveyard"), −X loyalty, "activate only once each turn". Every card here has its real text.
//   bash run.sh tests45.js
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const mk = (name, type, mana, text, pt, cmc) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: cmc || 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '' });
    const land = mk('Wastes', 'Basic Land', '', '{T}: Add {C}.');
    const island = mk('Island', 'Basic Land — Island', '', '({T}: Add {U}.)');
    const bear = mk('Grizzly Bears', 'Creature — Bear', '{1}{G}', '', '2/2', 2);
    const rat = mk('Test Rat', 'Creature — Rat', '{B}', '', '1/1', 1);
    const goblin = mk('Test Goblin', 'Creature — Goblin', '{R}', '', '1/1', 1);
    const merfolk = mk('Test Merfolk', 'Creature — Merfolk', '{U}', '', '1/1', 1);
    const king = mk('Old King', 'Legendary Creature — Human Noble', '{2}{W}', '', '2/2', 3);
    const relic = mk('Test Relic', 'Artifact', '{1}', '', '', 1);
    const treasure = mk('Treasure', 'Token Artifact — Treasure', '', '{T}, Sacrifice this token: Add one mana of any color.');
    // --- what the game does not do by itself ---
    const bander = mk('Benalish Hero', 'Creature — Human Soldier', '{W}', 'Banding (Any creatures with banding, and up to one without, can attack in a band. Bands are blocked as a group.)', '1/1', 1);
    const flyer = mk('Serra Angel', 'Creature — Angel', '{3}{W}{W}', 'Flying, vigilance', '4/4', 5);
    const anthem = mk('Glorious Anthem', 'Enchantment', '{1}{W}{W}', 'Creatures you control get +1/+1.', '', 3);
    const arbiter = mk('Baloth Winnower', 'Artifact Creature — Construct', '{4}', "Combat damage can't be prevented.\nYour opponents can't block with creatures with even mana values.", '1/5', 4);      // Silent Arbiter, then Blood Moon, stood here until their rules were written
    const partner = mk('Test Partner', 'Legendary Creature — Human', '{1}', 'Partner (You can have two commanders if both have partner.)', '1/1', 1);
    const trick = mk('Sudden Shock', 'Instant', '', "Splice onto Arcane {1}{R} (As you cast an Arcane spell, you may reveal this card from your hand and pay its splice cost. If you do, add this card's effects to that spell.)\nSudden Shock deals 2 damage to any target.");
    // --- costs ---
    const altar = mk("Ashnod's Altar", 'Artifact', '{3}', 'Sacrifice a creature: Add {C}{C}.', '', 3);
    const seer = mk('Viscera Seer', 'Creature — Vampire Wizard', '{B}', 'Sacrifice a creature: Scry 1. (Look at the top card of your library. You may put that card on the bottom.)', '1/1', 1);
    const vamp = mk('Bloodthrone Vampire', 'Creature — Vampire', '{1}{B}', 'Sacrifice another creature: This creature gets +2/+2 until end of turn.', '1/1', 2);
    const prospector = mk('Skirk Prospector', 'Creature — Goblin', '{R}', 'Sacrifice a Goblin: Add {R}.', '1/1', 1);
    const sai = mk('Sai, Master Thopterist', 'Legendary Creature — Human Artificer', '{2}{U}', 'Whenever you cast an artifact spell, create a 1/1 colorless Thopter artifact creature token with flying.\n{1}{U}, Sacrifice two artifacts: Draw a card.', '1/4', 3);
    const soultrader = mk('Warren Soultrader', 'Creature — Zombie Goblin Wizard', '{2}{B}', 'Pay 1 life, Sacrifice another creature: Create a Treasure token. (It\'s an artifact with "{T}, Sacrifice this token: Add one mana of any color.")', '3/3', 3);
    const otawara = mk('Otawara, Soaring City', 'Legendary Land', '', "{T}: Add {U}.\nChannel — {3}{U}, Discard this card: Return target artifact, creature, enchantment, or planeswalker to its owner's hand. This ability costs {1} less to activate for each legendary creature you control.");
    const soul = mk('Soul of New Phyrexia', 'Artifact Creature — Phyrexian Avatar', '{6}', 'Trample\n{5}: Permanents you control gain indestructible until end of turn.\n{5}, Exile this card from your graveyard: Permanents you control gain indestructible until end of turn.', '6/6', 6);
    const bearscape = mk('Bearscape', 'Enchantment', '{1}{G}{G}', '{1}{G}, Exile two cards from your graveyard: Create a 2/2 green Bear creature token.', '', 3);
    const infest = mk('Zombie Infestation', 'Enchantment', '{1}{B}', 'Discard two cards: Create a 2/2 black Zombie creature token.', '', 2);
    const drowner = mk('Drowner of Secrets', 'Creature — Merfolk Wizard', '{2}{U}', 'Tap an untapped Merfolk you control: Target player mills a card.', '1/3', 3);
    const urza = mk('Urza, Lord High Artificer', 'Legendary Creature — Human Artificer', '{2}{U}{U}', 'Tap an untapped artifact you control: Add {U}.', '1/4', 4);
    const breeze = mk('Oboro Breezecaller', 'Creature — Moonfolk Wizard', '{1}{U}', "Flying\n{2}, Return a land you control to its owner's hand: Untap target land.", '1/1', 2);
    const whirler = mk('Whirler Virtuoso', 'Creature — Vedalken Artificer', '{1}{U}{R}', 'When this creature enters, you get {E}{E}{E} (three energy counters).\nPay {E}{E}{E}: Create a 1/1 colorless Thopter artifact creature token with flying.', '2/3', 3);
    const chandra = mk('Chandra, Flamecaller', 'Legendary Planeswalker — Chandra', '{4}{R}{R}', '+1: Create two 3/1 red Elemental creature tokens with haste. Exile them at the beginning of the next end step.\n0: Discard all the cards in your hand, then draw that many cards plus one.\n−X: Chandra, Flamecaller deals X damage to each creature.', '', 6);
    const beledros = mk('Beledros Witherbloom', 'Legendary Creature — Elder Dragon', '{5}{B}{G}', 'Flying\nPay 10 life: Untap all lands you control. Activate only once each turn.', '4/4', 7);
    const blackblade = mk('Blackblade Reforged', 'Legendary Artifact — Equipment', '{2}', 'Equipped creature gets +1/+1 for each land you control.\nEquip legendary creature {3}\nEquip {7}', '', 2);
    Cards.add([land, island, bear, rat, goblin, merfolk, king, relic, treasure, bander, flyer, anthem, arbiter, partner, trick, altar, seer, vamp, prospector, sai, soultrader, otawara, soul, bearscape, infest, drowner, urza, breeze, whirler, chandra, beledros, blackblade]);
    showTab('play'); await wait(200);
    const P = i => G.players[i];
    const said = re => G.log.some(e => re.test(e.msg));
    const start = () => {
      ACT = null;
      const seat = (name) => ({ name, bot: false, entries: [{ card: land, n: 40, cmdr: false }] });
      G = buildGame([seat('Ann'), seat('Bob')], 40, false);
      G.mull = {}; mullBusy = false; gateFor = 0; G.revealed = true; G.rules = true; G.active = 0; G.phase = 'main1';
      G.players.forEach(pl => { pl.z.hand.length = 0; });
      render();
    };
    const put = (c, p = 0) => { const y = inst(c, p); y.sick = false; P(p).z.battlefield.push(y); render(); return y; };
    const give = (c, p = 0, zone = 'hand') => { const y = inst(c, p); P(p).z[zone].push(y); render(); return y; };
    const where = x => (findInst(x.uid) || {}).zone;
    const settle = async () => { for (let k = 0; k < 40 && (stackItems().length || resolving); k++) { if (!resolving) await resolveTop(); await wait(60); } };
    const mana = (p, s) => { const po = poolOf(P(p)); for (const ch of s) po[ch]++; };
    const pool = p => Object.entries(poolOf(P(p))).filter(([, n]) => n).map(([k, n]) => k.repeat(n)).join('').split('').sort().join('');
    let want = null, pickName = null, lastToast = '';
    const realToast = toast; toast = (m, ms) => { lastToast = String(m); return realToast(m, ms); };
    pickTarget = async (t, cands) => cands.find(c => want && (want.p != null && c.k === 'player' ? c.p === want.p : c.uid === want.uid)) || cands[0];
    confirmBox = async () => true;
    pickOption = async (title, labels) => { const i = pickName ? labels.findIndex(l => l.includes(pickName)) : 0; return i < 0 ? 0 : i; };
    let manyPick = null;                                        // names to tick in the next "tick N" question
    pickMany = async (title, labels, checked) => manyPick ? labels.map((l, i) => i).filter(i => manyPick.some(n => labels[i].includes(n))) : labels.map((l, i) => i).filter(i => checked && checked[i]);
    const cast = async (c, p = 0, tg = null) => { want = tg; const x = give(c, p); P(p).pool = { W: 9, U: 9, B: 9, R: 9, G: 9, C: 9 }; await playCard(findInst(x.uid)); await wait(100); await settle(); P(p).pool = { W: 0, U: 0, B: 0, R: 0, G: 0, C: 0 }; return x; };
    const use = async (x, i = 0, tg = null) => { want = tg; const f = findInst(x.uid); const r = await activate(f, abilitiesOf(x.card)[i]); await wait(60); return r; };

    // ---- the game says what it leaves to the players ----
    start();
    await cast(bander);
    ok('a keyword the game has no rules for is named when the card is played (banding)', said(/Not done by the game — Benalish Hero.*banding/i), G.log.slice(-3).map(e => e.msg).join(' | '));
    await cast(flyer);
    ok('keywords the game applies are not announced (flying, vigilance)', !said(/Not done by the game — Serra Angel/));
    await cast(anthem);
    ok('a lasting ability the game applies is not announced (Glorious Anthem)', !said(/Not done by the game — Glorious Anthem/) && unreadLines(anthem).length === 0, JSON.stringify(unreadLines(anthem)));
    await cast(arbiter);
    ok('a lasting ability no code looks at is announced, once per line', G.log.filter(e => /Not done by the game — Baloth Winnower/.test(e.msg)).length === 2 && said(/Combat damage can't be prevented\. · apply it yourselves/), G.log.filter(e => /Baloth Winnower/.test(e.msg)).map(e => e.msg).join(' | '));
    await cast(partner);
    ok('deck-building words are not announced (partner)', !said(/Not done by the game — Test Partner/));
    await cast(trick, 0, { p: 1 });
    ok('a spell says so as it is cast (splice: ripple, which stood here before, has rules now)', said(/Not done by the game — Sudden Shock.*splice/i) && P(1).life === 38, P(1).life);
    ok('the note is not repeated for the lines the game does read', !said(/Not done by the game — Sudden Shock.*deals 2 damage/i));

    // ---- Sacrifice a creature: Add {C}{C} (a mana ability: no stack) ----
    start();
    let a = put(altar), b1 = put(bear), r1 = put(rat);
    ok("Ashnod's Altar's ability is found, and it is a mana ability", abilitiesOf(altar).length === 1 && abilitiesOf(altar)[0].mana === true && !abilitiesOf(altar)[0].cost.other.length, JSON.stringify(abilitiesOf(altar)[0] && abilitiesOf(altar)[0].cost));
    pickName = 'Test Rat';
    ok("Ashnod's Altar: activating works", await use(a) === true);
    ok('the chosen creature was sacrificed, not the other', where(r1) === 'graveyard' && where(b1) === 'battlefield');
    ok('two colourless mana is in the pool at once, nothing on the stack', pool(0) === 'CC' && !stackItems().length, pool(0));
    pickName = null;
    await use(a);
    ok('with one creature left there is no question: it is sacrificed', where(b1) === 'graveyard' && pool(0) === 'CCCC', pool(0));
    lastToast = '';
    ok('with no creature the ability cannot be used, and says why', await use(a) === false && /can't sacrifice/i.test(lastToast), lastToast);
    ok('…and clicking the Altar does not offer it', !usableNow(a, 0));

    // ---- Sacrifice a creature: Scry 1 (uses the stack; the source can pay with itself) ----
    start();
    let s = put(seer); b1 = put(bear);
    pickName = 'Grizzly Bears';
    ok('Viscera Seer: activating works', await use(s) === true && stackItems().length === 1, stackItems().length);
    ok('the Bears were sacrificed', where(b1) === 'graveyard' && where(s) === 'battlefield');
    await settle();
    pickName = null;
    ok('Viscera Seer can sacrifice itself', await use(s) === true && where(s) === 'graveyard');
    await settle();

    // ---- Sacrifice another creature ----
    start();
    let v = put(vamp);
    lastToast = '';
    ok('Bloodthrone Vampire alone: "another creature" cannot be itself', await use(v) === false && where(v) === 'battlefield' && /can't sacrifice/i.test(lastToast), lastToast);
    b1 = put(bear);
    ok('with another creature it works', await use(v) === true && where(b1) === 'graveyard');
    await settle();
    ok('…and it gets +2/+2 until end of turn', pt(v, 0).join('/') === '3/3', pt(v, 0).join('/'));

    // ---- Sacrifice a Goblin: Add {R} ----
    start();
    let pr = put(prospector); b1 = put(bear); let g1 = put(goblin);
    pickName = 'Grizzly Bears';       // not a Goblin: it must not even be offered
    await use(pr);
    ok('Skirk Prospector: only Goblins can pay (the Bears stay)', where(b1) === 'battlefield' && pool(0) === 'R' && (where(g1) === 'graveyard') !== (where(pr) === 'graveyard'), pool(0) + ' ' + where(g1) + ' ' + where(pr));
    pickName = null;

    // ---- {1}{U}, Sacrifice two artifacts: Draw a card ----
    start();
    let sa = put(sai), t1 = put(treasure), t2 = put(relic), t3 = put(relic);
    mana(0, 'CU');
    manyPick = ['Treasure', 'Test Relic'];
    const h0 = P(0).z.hand.length;
    lastToast = '';
    ok('Sai: ticking three when two are asked for is refused', await use(sa, 0) === false && where(t1) === 'battlefield' && pool(0) === 'CU', lastToast);
    manyPick = null;                  // the two ticked by default
    ok('Sai: sacrificing two artifacts works', await use(sa, 0) === true, lastToast);
    ok('two artifacts are gone and one stays', [t1, t2, t3].filter(x => where(x) === 'battlefield').length === 1);
    await settle();
    ok('…the mana was paid and a card drawn', pool(0) === '' && P(0).z.hand.length === h0 + 1, pool(0) + ' ' + P(0).z.hand.length);

    // ---- Pay 1 life, Sacrifice another creature: Create a Treasure token ----
    start();
    let ws = put(soultrader); r1 = put(rat);
    ok('Warren Soultrader works', await use(ws) === true && P(0).life === 39 && where(r1) === 'graveyard', P(0).life);
    await settle();
    ok('…and makes a Treasure', P(0).z.battlefield.some(y => /Treasure/.test(y.card.name)));

    // ---- Channel: {3}{U}, Discard this card, {1} less for each legendary creature ----
    start();
    let ot = give(otawara), k1 = put(king), theirs = put(bear, 1);
    const chan = abilitiesOf(otawara).find(q => q.zone === 'hand');
    ok('Otawara: the channel ability is found, as an ability of the card in hand', !!chan && !chan.cost.other.length && chan.lessEach && chan.lessEach.n === 1, JSON.stringify(chan && chan.cost));
    ok('…its text no longer carries the cost reduction', chan && !/costs \{1\} less/i.test(chan.effect), chan && chan.effect);
    mana(0, 'UCC');                   // {3}{U} less {1} for the Old King
    want = { uid: theirs.uid };
    ok('Otawara: channel can be paid with one less for the legendary creature', await activate(findInst(ot.uid), chan) === true, lastToast);
    ok('the card was discarded and the ability is on the stack', where(ot) === 'graveyard' && stackItems().length === 1 && pool(0) === '', pool(0));
    await settle();
    ok("…and the target went back to its owner's hand", where(theirs) === 'hand');
    { const items = []; const o2 = give(otawara); ctxExtra(items, findInst(o2.uid)); ok('the right-click menu of the card in hand offers channel', items.some(it => /Discard this card/.test(it[0] || '')), JSON.stringify(items.map(it => it[0]))); }

    // ---- {5}, Exile this card from your graveyard ----
    start();
    let so = give(soul, 0, 'graveyard'); b1 = put(bear);
    const gyAb = abilitiesOf(soul).find(q => q.zone === 'graveyard');
    ok('Soul of New Phyrexia: the graveyard ability is found', !!gyAb && abilitiesOf(soul).filter(q => q.zone === 'battlefield').length === 1);
    mana(0, 'CCCCC');
    ok('it can be used from the graveyard', await activate(findInst(so.uid), gyAb) === true, lastToast);
    ok('the card is exiled as the cost', where(so) === 'exile' && stackItems().length === 1);
    await settle();
    ok('…and permanents gain indestructible', kws(b1, 0).has('indestructible'));

    // ---- {1}{G}, Exile two cards from your graveyard ----
    start();
    let bs = put(bearscape);
    mana(0, 'GG');
    lastToast = '';
    ok('Bearscape with an empty graveyard cannot be used', await use(bs) === false && pool(0) === 'GG', lastToast);
    const gA = give(rat, 0, 'graveyard'), gB = give(bear, 0, 'graveyard'), gC = give(goblin, 0, 'graveyard');
    manyPick = ['Test Rat', 'Test Goblin'];
    ok('Bearscape works with cards in the graveyard', await use(bs) === true, lastToast);
    ok('the two ticked cards were exiled, the third stays', where(gA) === 'exile' && where(gC) === 'exile' && where(gB) === 'graveyard');
    await settle();
    ok('…and a Bear token arrives', P(0).z.battlefield.some(y => y.token && /Bear/.test(y.card.type)));
    manyPick = null;

    // ---- Discard two cards ----
    start();
    let zi = put(infest); give(rat);
    lastToast = '';
    ok('Zombie Infestation with one card in hand cannot be used', await use(zi) === false && P(0).z.hand.length === 1, lastToast);
    give(bear); give(goblin);
    manyPick = ['Test Rat', 'Grizzly Bears'];
    ok('Zombie Infestation works with two cards', await use(zi) === true && P(0).z.hand.length === 1 && P(0).z.hand[0].card.name === 'Test Goblin', P(0).z.hand.map(y => y.card.name).join());
    await settle();
    ok('…and a Zombie token arrives', P(0).z.battlefield.some(y => y.token && /Zombie/.test(y.card.type)));
    manyPick = null;

    // ---- Tap an untapped Merfolk you control ----
    start();
    let dr = put(drowner), m1 = put(merfolk); b1 = put(bear);
    pickName = 'Test Merfolk';
    const lib1 = P(1).z.library.length;
    ok('Drowner of Secrets works', await use(dr, 0, { p: 1 }) === true && m1.tapped === true && !b1.tapped && !dr.tapped);
    await settle();
    ok('…the target player mills a card', P(1).z.library.length === lib1 - 1, P(1).z.library.length - lib1);
    pickName = null;
    await use(dr, 0, { p: 1 }); await settle();
    ok('the Drowner can tap itself for it (it is a Merfolk)', dr.tapped === true && P(1).z.library.length === lib1 - 2);
    lastToast = '';
    ok('with every Merfolk tapped it cannot be used', await use(dr, 0, { p: 1 }) === false && /can't tap/i.test(lastToast), lastToast);

    // ---- Tap an untapped artifact you control: Add {U} ----
    start();
    let ur = put(urza), rl = put(relic);
    ok('Urza: tapping an artifact gives blue mana, with nothing on the stack', await use(ur) === true && rl.tapped === true && pool(0) === 'U' && !stackItems().length, pool(0));

    // ---- Return a land you control to its owner's hand ----
    start();
    let br = put(breeze), l1 = put(island), l2 = put(land); l2.tapped = true;
    mana(0, 'CC'); pickName = 'Island';
    ok('Oboro Breezecaller works', await use(br, 0, { uid: l2.uid }) === true && where(l1) === 'hand', lastToast);
    await settle();
    ok('…and the target land untaps', l2.tapped === false);
    pickName = null;

    // ---- Pay {E}{E}{E} ----
    start();
    let wh = put(whirler);
    lastToast = '';
    ok('Whirler Virtuoso without energy cannot be used', await use(wh) === false, lastToast);
    P(0).energy = 4;
    ok('with energy it works, and the energy is spent', await use(wh) === true && P(0).energy === 1, P(0).energy);
    await settle();
    ok('…and a Thopter arrives', P(0).z.battlefield.some(y => y.token && /Thopter/.test(y.card.type)));

    // ---- −X loyalty ----
    start();
    let ch = put(chandra); ch.counters = { loyalty: 4 }; b1 = put(bear); const ob = put(bear, 1);
    const xAb = abilitiesOf(chandra).findIndex(q => q.cost.loyX);
    ok('Chandra: the −X ability is found', xAb === 2, abilitiesOf(chandra).map(q => q.label).join(' | '));
    const realAsk = askText; askText = async () => '9';
    lastToast = '';
    ok('X cannot be more than her loyalty', await use(ch, xAb) === false && ch.counters.loyalty === 4, lastToast);
    askText = async () => '2';
    ok('−X with X = 2 works', await use(ch, xAb) === true && ch.counters.loyalty === 2, ch.counters.loyalty);
    await settle();
    ok('…and deals 2 damage to each creature', where(b1) === 'graveyard' && where(ob) === 'graveyard');
    askText = realAsk;

    // ---- Activate only once each turn ----
    start();
    let be = put(beledros); const tl = put(land); tl.tapped = true;
    ok('Beledros Witherbloom: pay 10 life, untap all lands', await use(be) === true && P(0).life === 30, P(0).life);
    await settle();
    ok('…the land untapped', tl.tapped === false);
    lastToast = '';
    ok('a second time in the same turn is refused', await use(be) === false && P(0).life === 30 && /once each turn/i.test(lastToast), lastToast);
    G.turn++;
    ok('next turn it works again', await use(be) === true && P(0).life === 20, P(0).life);
    await settle();

    // ---- Equip legendary creature {3} ----
    start();
    let bb = put(blackblade); k1 = put(king); b1 = put(bear);
    const eq = abilitiesOf(blackblade);
    ok('Blackblade Reforged has both equip abilities', eq.length === 2 && /legendary/i.test(eq[0].label) && eq[0].cost.mana === '{3}' && eq[1].cost.mana === '{7}', eq.map(q => q.label).join(' | '));
    mana(0, 'CCC');
    await use(bb, 0); await settle();
    ok('the cheap equip attaches to the legendary creature, never the Bears', bb.att === k1.uid, String(bb.att));
    ok('nothing about Blackblade is left unsaid', unreadLines(blackblade).every(u => !/equip/i.test(u.text)), JSON.stringify(unreadLines(blackblade)));

    // ---- a cost the game still can't pay is asked for, as before ----
    const odd = mk('Test Oddity', 'Artifact', '{1}', 'Reveal your hand: Draw a card.');
    ok('a cost that is not understood is not an ability the game offers by itself', abilitiesOf(odd).length === 0 || abilitiesOf(odd)[0].cost.other.length === 1);
  } catch (e) { ok('threw', false, (e && (e.stack || e.message)) || String(e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 400));
