// How permanents enter (tapped or not, with how many counters) and what they hand out for as long as they stay:
// bonuses to themselves, to what they are attached to and to groups, with conditions, counts, lost abilities and
// abilities given in quotes. Real card texts throughout.
//   bash run.sh tests48.js
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const mk = (name, type, mana, text, pt, cmc) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: cmc || 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '' });
    const land = mk('Wastes', 'Basic Land', '', '{T}: Add {C}.');
    const plains = mk('Plains', 'Basic Land — Plains', '', '({T}: Add {W}.)');
    const island = mk('Island', 'Basic Land — Island', '', '({T}: Add {U}.)');
    const bear = mk('Grizzly Bears', 'Creature — Bear', '{1}{G}', '', '2/2', 2);
    const giant = mk('Hill Giant', 'Creature — Giant', '{3}{R}', '', '3/3', 4);
    const zombie = mk('Walking Corpse', 'Creature — Zombie', '{1}{B}', '', '2/2', 2);
    const elf = mk('Llanowar Elves', 'Creature — Elf Druid', '{G}', '{T}: Add {G}.', '1/1', 1);
    const golem = mk('Test Golem', 'Artifact Creature — Golem', '{3}', '', '3/3', 3);
    const relic = mk('Test Relic', 'Artifact', '{1}', '', '', 1);
    const drake = mk('Wind Drake', 'Creature — Drake', '{2}{U}', 'Flying', '2/2', 3);
    const traxos = mk('Traxos, Scourge of Kroog', 'Legendary Artifact Creature — Construct', '{4}', 'Trample', '7/7', 4);
    const fortress = mk('Glacial Fortress', 'Land', '', 'This land enters tapped unless you control a Plains or an Island.\n{T}: Add {W} or {U}.');
    const rivendell = mk('Rivendell', 'Legendary Land', '', 'Rivendell enters tapped unless you control a legendary creature.\n{T}: Add {U}.');
    const amulet = mk('Amulet of Vigor', 'Artifact', '{1}', 'Whenever a permanent you control enters tapped, untap it.', '', 1);
    const hall = mk('Hall of Storm Giants', 'Land', '', 'If you control two or more other lands, this land enters tapped.\n{T}: Add {U}.');
    const guild = mk('Azorius Guildgate', 'Land — Gate', '', 'This land enters tapped.\n{T}: Add {W} or {U}.');
    const ballista = mk('Walking Ballista', 'Artifact Creature — Construct', '{X}{X}', 'This creature enters with X +1/+1 counters on it.\n{4}: Put a +1/+1 counter on this creature.', '0/0', 0);
    const primarch = mk('Kavu Primarch', 'Creature — Kavu', '{3}{G}', 'Convoke\nKicker {4}\nIf this creature was kicked, it enters with four +1/+1 counters on it.', '3/3', 4);
    const myojin = mk("Myojin of Night's Reach", 'Legendary Creature — Spirit', '{5}{B}{B}{B}', "Myojin of Night's Reach enters with a divinity counter on it if you cast it from your hand.\nMyojin of Night's Reach has indestructible as long as it has a divinity counter on it.", '5/2', 8);
    const troll = mk('Golgari Grave-Troll', 'Creature — Troll Skeleton', '{4}{G}', 'This creature enters with a +1/+1 counter on it for each creature card in your graveyard.', '0/4', 5);
    const sphere = mk('Sphere of the Suns', 'Artifact', '{2}', 'This artifact enters tapped and with three charge counters on it.\n{T}, Remove a charge counter from this artifact: Add one mana of any color.', '', 2);
    const battlemage = mk('Test Battlemage', 'Creature — Human Wizard', '{2}{U}', 'Kicker {1}\nWhen this creature enters, if it was kicked, draw two cards.', '2/2', 3);
    const master = mk('Master of Etherium', 'Artifact Creature — Vedalken Wizard', '{2}{U}', "Master of Etherium's power and toughness are each equal to the number of artifacts you control.\nOther artifact creatures you control get +1/+1.", '*/*', 3);
    const liege = mk('Creakwood Liege', 'Creature — Horror', '{1}{B/G}{B/G}{B/G}', 'Other black creatures you control get +1/+1.\nOther green creatures you control get +1/+1.\nAt the beginning of your upkeep, you may create a 1/1 black and green Worm creature token.', '2/2', 4);
    const norn = mk('Elesh Norn, Grand Cenobite', 'Legendary Creature — Phyrexian Praetor', '{5}{W}{W}', 'Vigilance\nOther creatures you control get +2/+2.\nCreatures your opponents control get -2/-2.', '4/7', 7);
    const lasher = mk('Nim Lasher', 'Creature — Zombie', '{2}{B}', 'This creature gets +1/+0 for each artifact you control.', '1/1', 3);
    const dancer = mk('Kor Spiritdancer', 'Creature — Kor Wizard', '{1}{W}', 'This creature gets +2/+2 for each Aura attached to it.\nWhenever you cast an Aura spell, you may draw a card.', '0/2', 2);
    const coat = mk('Coat of Arms', 'Artifact', '{5}', 'Each creature gets +1/+1 for each other creature on the battlefield that shares at least one creature type with it.', '', 5);
    const frogify = mk('Frogify', 'Enchantment — Aura', '{1}{U}', 'Enchant creature\nEnchanted creature loses all abilities and is a blue Frog creature with base power and toughness 1/1.', '', 2);
    const research = mk('Combat Research', 'Enchantment — Aura', '{U}', 'Enchant creature\nEnchanted creature has "Whenever this creature deals combat damage to a player, draw a card."\nAs long as enchanted creature is legendary, it gets +1/+1 and has ward {1}.', '', 1);
    const caduceus = mk('Caduceus, Staff of Hermes', 'Legendary Artifact — Equipment', '{2}{W}', 'Equipped creature has lifelink.\nAs long as you have 30 or more life, equipped creature gets +5/+5 and has indestructible and "Prevent all damage that would be dealt to this creature."\nEquip {W}{W}', '', 3);
    const padeem = mk('Padeem, Consul of Innovation', 'Legendary Creature — Vedalken Artificer', '{3}{U}', 'Artifacts you control have hexproof.\nAt the beginning of your upkeep, if you control the artifact with the greatest mana value or tied for the greatest mana value, draw a card.', '1/4', 4);
    const avacyn = mk('Avacyn, Angel of Hope', 'Legendary Creature — Angel', '{5}{W}{W}{W}', 'Flying, vigilance, indestructible\nOther permanents you control have indestructible.', '8/8', 8);
    const spider = mk('Sun-Spider Test', 'Creature — Spider', '{2}{G}', 'During your turn, this creature has flying.', '2/3', 3);
    const guardian = mk('Bronze Guardian', 'Artifact Creature — Golem', '{4}{W}', "Double strike\nWard {2}\nOther artifacts you control have ward {2}.\nBronze Guardian's power is equal to the number of artifacts you control.", '*/5', 5);
    const jodah = mk('Jodah, the Unifier', 'Legendary Creature — Human Wizard', '{W}{U}{B}{R}{G}', 'Legendary creatures you control get +X/+X, where X is the number of legendary creatures you control.', '5/5', 5);
    const etrata = mk('Etrata, the Silencer', 'Legendary Creature — Vampire Assassin', '{2}{U}{B}', "Etrata can't be blocked.", '3/5', 4);
    const anthem = mk('Glorious Anthem', 'Enchantment', '{1}{W}{W}', 'Creatures you control get +1/+1.', '', 3);
    const lord = mk('Lord of the Undead', 'Creature — Zombie', '{1}{B}{B}', 'Other Zombies you control get +1/+1.', '2/2', 3);
    const axe = mk('Loxodon Warhammer', 'Artifact — Equipment', '{3}', 'Equipped creature gets +3/+0 and has trample and lifelink.\nEquip {3}', '', 3);
    const rancor = mk('Rancor', 'Enchantment — Aura', '{G}', 'Enchant creature\nEnchanted creature gets +2/+0 and has trample.', '', 1);
    const elvish = mk('Elvish Archdruid', 'Creature — Elf Druid', '{1}{G}{G}', 'Other Elf creatures you control get +1/+1.\n{T}: Add {G} for each Elf you control.', '2/2', 3);
    const crusade = mk('Honor of the Pure', 'Enchantment', '{1}{W}', 'White creatures you control get +1/+1.', '', 2);
    const knight = mk('White Knight', 'Creature — Human Knight', '{W}{W}', 'First strike, protection from black', '2/2', 2);
    const paci = mk('Pacifism', 'Enchantment — Aura', '{1}{W}', "Enchant creature\nEnchanted creature can't attack or block.", '', 2);
    Cards.add([land, plains, island, bear, giant, zombie, elf, golem, relic, drake, traxos, fortress, rivendell, amulet, hall, guild, ballista, primarch, myojin, troll, sphere, battlemage, master, liege, norn, lasher, dancer, coat, frogify, research, caduceus, padeem, avacyn, spider, guardian, jodah, etrata, anthem, lord, axe, rancor, elvish, crusade, knight, paci]);
    showTab('play'); await wait(200);
    const P = i => G.players[i];
    const said = re => G.log.some(e => re.test(e.msg));
    const start = () => {
      ACT = null;
      const seat = (name) => ({ name, bot: false, entries: [{ card: land, n: 60, cmdr: false }] });
      G = buildGame([seat('Ann'), seat('Bob')], 40, false);
      G.mull = {}; mullBusy = false; gateFor = 0; G.revealed = true; G.rules = true; G.active = 0; G.phase = 'main1';
      G.players.forEach(pl => { pl.z.hand.length = 0; });
      render();
    };
    const put = (c, p = 0) => { const y = inst(c, p); y.sick = false; P(p).z.battlefield.push(y); log('test: ' + c.name + ' is put down'); render(); return y; };
    const give = (c, p = 0, zone = 'hand') => { const y = inst(c, p); P(p).z[zone].push(y); render(); return y; };
    const enter = (c, p = 0) => { const y = give(c, p); moveInst(y.uid, p, 'battlefield'); return y; };       // the real way in, without casting
    const attach = (a, x) => { a.att = x.uid; log('test: attached'); };
    const where = x => (findInst(x.uid) || {}).zone;
    const settle = async () => { for (let k = 0; k < 40 && (stackItems().length || resolving); k++) { if (!resolving) await resolveTop(); await wait(60); } };
    const mana = (p, s) => { const po = poolOf(P(p)); for (const ch of s) po[ch]++; };
    const PT = (x, p = 0) => pt(x, p).join('/');
    let want = null, yes = true, texts = [];
    pickTarget = async (t, cands) => cands.find(c => want && (want.p != null && c.k === 'player' ? c.p === want.p : c.uid === want.uid)) || cands[0];
    confirmBox = async (msg) => typeof yes === 'function' ? yes(String(msg)) : yes;
    pickOption = async () => 0;
    askText = async (q, d) => texts.length ? texts.shift() : d;
    const cast = async (c, p = 0, pool = 'WWWWUUUUBBBBRRRRGGGGCCCCCCCC') => { const x = give(c, p); mana(p, pool); await playCard(findInst(x.uid)); await wait(100); await settle(); P(p).pool = null; return x; };

    // ---------- entering tapped ----------
    start(); let x = enter(fortress);
    ok('Glacial Fortress with no Plains or Island enters tapped', x.tapped === true);
    start(); put(plains); x = enter(fortress);
    ok('Glacial Fortress with a Plains enters untapped', x.tapped === false, G.log.slice(-2).map(e => e.msg).join(' ## '));
    start(); put(island); x = enter(fortress);
    ok('Glacial Fortress with an Island enters untapped', x.tapped === false);
    start(); put(traxos); x = enter(rivendell);
    ok('Rivendell: a legendary artifact creature is a legendary creature', x.tapped === false, G.log.slice(-2).map(e => e.msg).join(' ## '));
    start(); put(bear); x = enter(rivendell);
    ok('Rivendell: an ordinary creature is not', x.tapped === true);
    start(); x = enter(amulet);
    ok('Amulet of Vigor does not enter tapped (its text is about other permanents)', x.tapped === false, G.log.slice(-2).map(e => e.msg).join(' ## '));
    start(); x = enter(hall);
    ok('Hall of Storm Giants with no other lands enters untapped', x.tapped === false, G.log.slice(-2).map(e => e.msg).join(' ## '));
    start(); put(plains); put(island); x = enter(hall);
    ok('Hall of Storm Giants with two other lands enters tapped', x.tapped === true);
    start(); x = enter(guild);
    ok('a Guildgate still enters tapped', x.tapped === true);
    start(); x = enter(sphere);
    ok('Sphere of the Suns enters tapped and with three charge counters', x.tapped === true && x.counters.charge === 3, JSON.stringify(x.counters));

    // ---------- entering with counters ----------
    start(); texts = ['3']; x = await cast(ballista);
    ok('Walking Ballista cast with X=3 enters with three +1/+1 counters', where(x) === 'battlefield' && x.counters['+1/+1'] === 3, where(x) + ' ' + JSON.stringify(x.counters));
    start(); yes = m => !/kicker/i.test(m); x = await cast(primarch);
    ok('Kavu Primarch not kicked enters with no counters', where(x) === 'battlefield' && !x.counters['+1/+1'], JSON.stringify(x.counters));
    start(); yes = true; x = await cast(primarch);
    ok('Kavu Primarch kicked enters with four +1/+1 counters', x.counters['+1/+1'] === 4, JSON.stringify(x.counters));
    start(); x = enter(myojin);
    ok('Myojin put onto the battlefield without being cast gets no divinity counter', !x.counters.divinity, JSON.stringify(x.counters));
    start(); x = await cast(myojin);
    ok('Myojin cast from hand enters with a divinity counter', x.counters.divinity === 1, JSON.stringify(x.counters));
    start(); give(bear, 0, 'graveyard'); give(giant, 0, 'graveyard'); give(relic, 0, 'graveyard'); x = enter(troll);
    ok('Golgari Grave-Troll enters with a counter for each creature card in your graveyard (2)', x.counters['+1/+1'] === 2, JSON.stringify(x.counters));
    start(); yes = m => !/kicker/i.test(m); let h0 = P(0).z.hand.length; x = await cast(battlemage);
    ok('"When this enters, if it was kicked, draw two cards": nothing when it was not kicked', P(0).z.hand.length === h0, P(0).z.hand.length - h0);
    start(); yes = true; h0 = P(0).z.hand.length; x = await cast(battlemage);
    ok('…and two cards when it was kicked', P(0).z.hand.length === h0 + 2, P(0).z.hand.length - h0);

    // ---------- groups ----------
    start(); put(anthem); let b = put(bear), bo = put(bear, 1);
    ok('Glorious Anthem: your creatures get +1/+1, the opponent\'s do not', PT(b) === '3/3' && PT(bo, 1) === '2/2', PT(b) + ' ' + PT(bo, 1));
    start(); let l1 = put(lord), z = put(zombie); b = put(bear);
    ok('Lord of the Undead: other Zombies get +1/+1, the lord and a Bear do not', PT(z) === '3/3' && PT(l1) === '2/2' && PT(b) === '2/2', [PT(z), PT(l1), PT(b)].join(' '));
    start(); let me = put(master); let g1 = put(golem); b = put(bear); let r1 = put(relic);
    ok('Master of Etherium is as big as the number of artifacts you control (3) and stays alive', where(me) === 'battlefield' && PT(me) === '3/3', where(me) + ' ' + PT(me));
    ok('Master of Etherium: other artifact creatures get +1/+1 (a Bear and a plain artifact do not)', PT(g1) === '4/4' && PT(b) === '2/2', PT(g1) + ' ' + PT(b));
    start(); put(liege); b = put(bear); z = put(zombie); let gi = put(giant);
    ok('Creakwood Liege: green and black creatures get +1/+1, a red one does not', PT(b) === '3/3' && PT(z) === '3/3' && PT(gi) === '3/3', [PT(b), PT(z), PT(gi)].join(' '));
    start(); put(crusade); let k1 = put(knight); b = put(bear);
    ok('Honor of the Pure: white creatures only', PT(k1) === '3/3' && PT(b) === '2/2', PT(k1) + ' ' + PT(b));
    start(); let en = put(norn); b = put(bear); bo = put(giant, 1);
    ok('Elesh Norn: yours +2/+2, the opponents\' -2/-2, herself unchanged', PT(b) === '4/4' && PT(bo, 1) === '1/1' && PT(en) === '4/7', [PT(b), PT(bo, 1), PT(en)].join(' '));
    start(); put(elvish); let e1 = put(elf); b = put(bear);
    ok('Elvish Archdruid: other Elf creatures get +1/+1', PT(e1) === '2/2' && PT(b) === '2/2', PT(e1) + ' ' + PT(b));
    start(); put(padeem); r1 = put(relic); b = put(bear);
    ok('Padeem: artifacts you control have hexproof, creatures do not', kws(r1, 0).has('hexproof') && !kws(b, 0).has('hexproof'));
    start(); let av = put(avacyn); r1 = put(relic); let ld = put(plains); bo = put(bear, 1);
    ok('Avacyn: other permanents you control are indestructible (artifact and land too)', kws(r1, 0).has('indestructible') && kws(ld, 0).has('indestructible') && !kws(bo, 1).has('indestructible'));
    start(); let jd = put(jodah); let tx = put(traxos); b = put(bear);
    ok('Jodah: legendary creatures get +X/+X where X is how many you control (2)', PT(jd) === '7/7' && PT(tx) === '9/9' && PT(b) === '2/2', [PT(jd), PT(tx), PT(b)].join(' '));
    start(); let bg = put(guardian); r1 = put(relic); want = null;
    ok('Bronze Guardian: other artifacts have ward {2} and it costs 2 more to target them', kws(r1, 0).has('ward') && wardTax([{ k: 'perm', uid: r1.uid, p: 0 }], 1) === 2, wardTax([{ k: 'perm', uid: r1.uid, p: 0 }], 1));
    ok('Bronze Guardian\'s power is the number of artifacts you control (2), its toughness the printed 5', PT(bg) === '2/5', PT(bg));
    ok('Bronze Guardian\'s own printed ward {2} still counts', wardTax([{ k: 'perm', uid: bg.uid, p: 0 }], 1) === 2, wardTax([{ k: 'perm', uid: bg.uid, p: 0 }], 1));

    // ---------- itself ----------
    start(); let nl = put(lasher); put(relic); put(golem);
    ok('Nim Lasher gets +1/+0 for each artifact you control (2)', PT(nl) === '3/1', PT(nl));
    start(); let sp = put(spider);
    ok('"During your turn, this creature has flying": yes on your turn', kws(sp, 0).has('flying'));
    G.active = 1; log('test: turn');
    ok('…and not on the opponent\'s', !kws(sp, 0).has('flying'));
    start(); let et = put(etrata);
    ok('"Etrata can\'t be blocked" is read under her short name', kws(et, 0).has('unblockable'));
    start(); let my = put(myojin); ok('Myojin without a divinity counter is not indestructible', !kws(my, 0).has('indestructible'));
    my.counters.divinity = 1; log('test: counter');
    ok('Myojin with a divinity counter is indestructible', kws(my, 0).has('indestructible'));

    // ---------- what is attached ----------
    start(); b = put(bear); let wh = put(axe); attach(wh, b);
    ok('Loxodon Warhammer: +3/+0, trample and lifelink', PT(b) === '5/2' && kws(b, 0).has('trample') && kws(b, 0).has('lifelink'), PT(b));
    start(); let kd = put(dancer); let rc = put(rancor); attach(rc, kd);
    ok('Kor Spiritdancer with Rancor: +2/+2 for the Aura and +2/+0 from it', PT(kd) === '4/4' && kws(kd, 0).has('trample'), PT(kd));
    start(); let dr = put(drake, 1); let fr = put(frogify); attach(fr, dr);
    ok('Frogify: the creature is 1/1 and has lost flying', PT(dr, 1) === '1/1' && !kws(dr, 1).has('flying'), PT(dr, 1) + ' ' + [...kws(dr, 1)].join(','));
    start(); let fe = put(elf, 1); fr = put(frogify); attach(fr, fe);
    ok('Frogify: its mana ability is gone too', manaAbilities(cardNow(fe)).length === 0 && manaAbilities(fe.card).length === 1);
    start(); let fl = put(lord, 1); z = put(zombie, 1); fr = put(frogify); attach(fr, fl);
    ok('Frogify on a lord: its Zombies lose the bonus', PT(z, 1) === '2/2', PT(z, 1));
    start(); b = put(bear); let cr = put(research); attach(cr, b); h0 = P(0).z.hand.length;
    ok('Combat Research: the creature has the quoted ability', linesOf(b).some(l => /deals combat damage to a player, draw a card/i.test(l)), linesOf(b).join(' | '));
    fire(b, 0, 'hit', { hitP: 1 }); await settle();
    ok('Combat Research: dealing combat damage to a player draws a card', P(0).z.hand.length === h0 + 1, P(0).z.hand.length - h0);
    ok('Combat Research: a nonlegendary creature gets no +1/+1 or ward', PT(b) === '2/2' && !kws(b, 0).has('ward'), PT(b));
    start(); tx = put(traxos); cr = put(research); attach(cr, tx);
    ok('Combat Research: a legendary creature gets +1/+1 and ward', PT(tx) === '8/8' && kws(tx, 0).has('ward'), PT(tx) + ' ' + [...kws(tx, 0)].join(','));
    start(); b = put(bear); let cd = put(caduceus); attach(cd, b);
    ok('Caduceus at 40 life: lifelink, +5/+5 and indestructible', PT(b) === '7/7' && kws(b, 0).has('lifelink') && kws(b, 0).has('indestructible'), PT(b) + ' ' + [...kws(b, 0)].join(','));
    P(0).life = 20; log('test: life');
    ok('Caduceus at 20 life: lifelink only', PT(b) === '2/2' && kws(b, 0).has('lifelink') && !kws(b, 0).has('indestructible'), PT(b) + ' ' + [...kws(b, 0)].join(','));

    // ---------- saying what is not done ----------
    const un = c => unreadLines(c, trigLines(c)).map(u => (u.part ? 'PART ' : '') + u.text);
    ok('Coat of Arms is reported: the game can\'t count what it counts', un(coat).length === 1, un(coat).join(' | '));
    ok('Glorious Anthem, Elesh Norn, Nim Lasher, Padeem\'s grant, Avacyn are not reported', !un(anthem).length && !un(norn).length && !un(lasher).length && !un(avacyn).length && !un(padeem).some(t => /hexproof/.test(t)), [un(anthem), un(norn), un(lasher), un(avacyn), un(padeem)].map(a => a.join('|')).join(' ## '));
    ok('Caduceus is reported as partly done (the quoted prevention is not applied)', un(caduceus).some(t => /^PART /.test(t) && /Prevent all damage/.test(t)), un(caduceus).join(' | '));
    ok('Frogify is reported as partly done (colour and type are not changed)', un(frogify).some(t => /^PART /.test(t)), un(frogify).join(' | '));
    ok('Pacifism is not reported', !un(paci).length, un(paci).join(' | '));
  } catch (e) { ok('threw', false, (e && (e.stack || e.message)) || String(e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 400));
