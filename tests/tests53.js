// Keywords beyond the evergreen ones: those that are short for an ability are read as that ability (afterlife, annihilator,
// battle cry, bushido, extort, afflict, ingest, mentor, melee, dethrone, training, renown, fabricate, exploit, soulshift,
// mobilize, evolve, echo, cumulative upkeep, vanishing, fading, unearth, typecycling, outlast, decayed), and those with
// rules of their own are played by them (persist, undying, flanking, split second, umbra armor).
//   bash run.sh tests53.js
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const mk = (name, type, mana, text, pt, cmc) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: cmc || 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '' });
    const land = mk('Wastes', 'Basic Land', '', '{T}: Add {C}.');
    const forest = mk('Forest', 'Basic Land — Forest', '', '({T}: Add {G}.)');
    const swamp = mk('Swamp', 'Basic Land — Swamp', '', '({T}: Add {B}.)');
    const bear = mk('Grizzly Bears', 'Creature — Bear', '{1}{G}', '', '2/2', 2);
    const giant = mk('Hill Giant', 'Creature — Giant', '{3}{R}', '', '3/3', 4);
    const squire = mk('Squire', 'Creature — Human Soldier', '{1}{W}', '', '1/2', 2);
    const relic = mk('Test Relic', 'Artifact', '{1}', '', '', 1);
    const murder = mk('Murder', 'Instant', '{1}{B}{B}', 'Destroy target creature.', '', 3);
    const bolt = mk('Test Bolt', 'Instant', '{R}', 'Test Bolt deals 3 damage to any target.', '', 1);
    const imperious = mk('Imperious Oligarch', 'Creature — Human Cleric', '{W}{B}', 'Vigilance\nAfterlife 1 (When this creature dies, create a 1/1 white and black Spirit creature token with flying.)', '2/1', 2);
    const ministrant = mk('Test Ministrant', 'Creature — Human', '{W}{B}', 'Afterlife 2', '2/2', 2);
    const drone = mk('Test Annihilator', 'Creature — Eldrazi', '{8}', 'Annihilator 2 (Whenever this creature attacks, defending player sacrifices two permanents.)', '7/7', 8);
    const pest = mk('Signal Pest', 'Artifact Creature — Pest', '{1}', "Battle cry (Whenever this creature attacks, each other attacking creature gets +1/+0 until end of turn.)\nThis creature can't be blocked except by creatures with flying or reach.", '0/1', 1);
    const samurai = mk('Test Samurai', 'Creature — Human Samurai', '{1}{W}', 'Bushido 2 (Whenever this creature blocks or becomes blocked, it gets +2/+2 until end of turn.)', '2/2', 2);
    const extorter = mk('Tithe Drinker', 'Creature — Vampire', '{W}{B}', 'Lifelink\nExtort (Whenever you cast a spell, you may pay {W/B}. If you do, each opponent loses 1 life and you gain that much life.)', '2/1', 2);
    const afflicter = mk('Test Afflict', 'Creature — Jackal', '{2}{R}', 'Afflict 3', '3/2', 3);
    const ingester = mk('Test Ingest', 'Creature — Eldrazi Drone', '{1}{U}', 'Devoid, ingest', '2/1', 2);
    const mentor = mk('Test Mentor', 'Creature — Human Soldier', '{1}{W}', 'Mentor', '3/1', 2);
    const meleer = mk('Test Melee', 'Creature — Human Knight', '{2}{W}', 'Melee', '2/2', 3);
    const dethroner = mk('Test Dethrone', 'Creature — Vampire', '{2}{B}', 'Dethrone', '2/2', 3);
    const trainee = mk('Test Trainee', 'Creature — Human', '{W}', 'Training', '1/1', 1);
    const renowned = mk('Test Renown', 'Creature — Human Knight', '{1}{W}', 'Renown 2', '2/1', 2);
    const fabricator = mk('Test Fabricate', 'Creature — Dwarf Artificer', '{2}{W}', 'Fabricate 2', '1/1', 3);
    const exploiter = mk('Sidisi Test', 'Creature — Zombie', '{2}{B}', 'Exploit (When this creature enters, you may sacrifice a creature.)\nWhen this creature exploits a creature, draw two cards.', '3/3', 3);
    const shifter = mk('Test Soulshift', 'Creature — Spirit', '{3}{G}', 'Soulshift 3', '3/3', 4);
    const smallSpirit = mk('Test Kami', 'Creature — Spirit', '{1}{G}', '', '2/1', 2);
    const mobilizer = mk('Test Mobilize', 'Creature — Human Warrior', '{2}{R}', 'Mobilize 2', '2/2', 3);
    const evolver = mk('Test Evolve', 'Creature — Mutant', '{G}', 'Evolve', '1/1', 1);
    const echoer = mk('Test Echo', 'Creature — Beast', '{1}{R}', 'Echo {2} (At the beginning of your upkeep, if this came under your control since the beginning of your last upkeep, sacrifice it unless you pay its echo cost.)', '3/3', 2);
    const glacier = mk('Test Glacier', 'Enchantment', '{2}{U}', 'Cumulative upkeep {1} (At the beginning of your upkeep, put an age counter on this permanent, then sacrifice it unless you pay its upkeep cost for each age counter on it.)', '', 3);
    const vanisher = mk('Test Vanishing', 'Creature — Illusion', '{2}{U}', 'Flying\nVanishing 2', '4/4', 3);
    const fader = mk('Test Fading', 'Creature — Beast', '{1}{G}', 'Fading 1', '4/4', 2);
    const unearther = mk('Test Unearth', 'Creature — Zombie', '{1}{B}', 'Unearth {B}', '2/1', 2);
    const cycler = mk('Test Swampcycler', 'Creature — Zombie', '{5}{B}', 'Swampcycling {2}', '5/5', 6);
    const landcycler = mk('Test Landcycler', 'Creature — Wurm', '{6}{G}', 'Trample\nBasic landcycling {1}{G}', '7/7', 7);
    const outlaster = mk('Test Outlast', 'Creature — Human Warrior', '{1}{W}', 'Outlast {W}', '1/1', 2);
    const zombieTok = mk('Test Decayed', 'Creature — Zombie', '{B}', 'Decayed', '2/2', 1);
    const finks = mk('Kitchen Finks', 'Creature — Ouphe', '{1}{G/W}{G/W}', 'When this creature enters, you gain 2 life.\nPersist (When this creature dies, if it had no -1/-1 counters on it, return it to the battlefield under its owner\'s control with a -1/-1 counter on it.)', '3/2', 3);
    const strangle = mk('Strangleroot Geist', 'Creature — Spirit', '{G}{G}', 'Haste\nUndying', '2/1', 2);
    const cavalry = mk('Test Flanker', 'Creature — Human Knight', '{1}{W}', 'Flanking (Whenever a creature without flanking blocks this creature, the blocking creature gets -1/-1 until end of turn.)', '2/2', 2);
    const sudden = mk('Sudden Test', 'Instant', '{1}{R}', 'Split second (As long as this spell is on the stack, players can\'t cast spells or activate abilities that aren\'t mana abilities.)\nSudden Test deals 2 damage to any target.', '', 2);
    const umbra = mk('Hyena Umbra', 'Enchantment — Aura', '{W}', 'Enchant creature\nEnchanted creature gets +1/+1 and has first strike.\nUmbra armor (If enchanted creature would be destroyed, instead remove all damage from it and destroy this Aura.)', '', 1);
    const basilisk = mk('Sylvan Basilisk', 'Creature — Basilisk', '{3}{G}{G}', 'Whenever this creature becomes blocked by a creature, destroy that creature.', '2/4', 5);
    const deathgazer = mk('Deathgazer', 'Creature — Lizard', '{3}{B}', 'Whenever this creature blocks or becomes blocked by a nonblack creature, destroy that creature at end of combat.', '2/2', 4);
    const blackGuy = mk('Black Knight Test', 'Creature — Human Knight', '{B}{B}', '', '3/3', 2);
    const feign = mk('Test Undying Evil', 'Instant', '{B}', 'Target creature gains undying until end of turn.', '', 1);
    const all = [land, forest, swamp, bear, giant, squire, relic, murder, bolt, imperious, ministrant, drone, pest, samurai, extorter, afflicter, ingester, mentor, meleer, dethroner, trainee, renowned, fabricator, exploiter, shifter, smallSpirit, mobilizer, evolver, echoer, glacier, vanisher, fader, unearther, cycler, landcycler, outlaster, zombieTok, finks, strangle, cavalry, sudden, umbra, basilisk, deathgazer, blackGuy, feign];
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
    const blocked = async () => { nextPhase(); await settle(); };       // blockers are declared: block triggers happen
    const block = async (b, a) => { clickBlock(findInst(b.uid)); clickBlock(findInst(a.uid)); await wait(10); };
    const unread = c => unreadLines(c, trigLines(c)).map(u => u.line || u).join(' | ');

    // ---------- the game says nothing is left unread on these ----------
    for (const c of [imperious, drone, pest, samurai, extorter, afflicter, ingester, mentor, meleer, dethroner, trainee, renowned, fabricator, exploiter, shifter, mobilizer, evolver, echoer, glacier, vanisher, fader, unearther, cycler, landcycler, outlaster, zombieTok, finks, strangle, cavalry, umbra])
      ok(`${c.name}: nothing is left to the players`, !unread(c), unread(c));

    // ---------- dies ----------
    start(); let x = put(imperious); want = [{ uid: x.uid }]; await cast(murder, 0);
    ok('Afterlife 1: a 1/1 Spirit with flying', toks(0, /Spirit/).length === 1 && kws(toks(0)[0], 0).has('flying'), toks(0).length);
    start(); x = put(ministrant); want = [{ uid: x.uid }]; await cast(murder, 0);
    ok('Afterlife 2: two', toks(0, /Spirit/).length === 2, toks(0).length);
    start(); x = put(finks); want = [{ uid: x.uid }]; await cast(murder, 1);
    ok('Persist: Kitchen Finks returns with a -1/-1 counter (and its enter ability happens again)', where(x) === 'battlefield' && x.counters['-1/-1'] === 1 && pt(x, 0).join('/') === '2/1' && P(0).life === 42, `${where(x)} ${JSON.stringify(x.counters)} ${P(0).life}`);
    want = [{ uid: x.uid }]; await cast(murder, 1);
    ok('…the second time it stays dead', where(x) === 'graveyard', where(x));
    start(); x = put(strangle); want = [{ uid: x.uid }]; await cast(murder, 1);
    ok('Undying: returns with a +1/+1 counter', where(x) === 'battlefield' && x.counters['+1/+1'] === 1, `${where(x)} ${JSON.stringify(x.counters)}`);
    start(); x = put(bear); want = [{ uid: x.uid }]; await cast(feign); want = [{ uid: x.uid }]; await cast(murder, 1);
    ok('undying given until end of turn works too', where(x) === 'battlefield' && x.counters['+1/+1'] === 1, `${where(x)} ${JSON.stringify(x.counters)}`);
    start(); give(smallSpirit, 0, 'graveyard'); const big = give(shifter, 0, 'graveyard'); x = put(shifter); want = [{ uid: x.uid }]; await cast(murder, 1);
    ok('Soulshift 3: the Spirit card with mana value 2 comes back to hand', P(0).z.hand.some(h => h.card.name === 'Test Kami') && where(big) === 'graveyard', P(0).z.hand.map(h => h.card.name).join(','));

    // ---------- attacking ----------
    start(3); x = put(drone); put(forest, 2); put(forest, 2); put(bear, 2); put(forest, 1); await attack(x, 2); await declared();
    ok('Annihilator 2: the defending player sacrifices two permanents', P(2).z.battlefield.length === 1 && P(1).z.battlefield.length === 1, `${P(2).z.battlefield.length} ${P(1).z.battlefield.length}`);
    start(); x = put(pest); let b1 = put(bear), b2 = put(giant); await attack(x); await attack(b1); await attack(b2); await declared();
    ok('Battle cry: each other attacker gets +1/+0', pt(b1, 0).join('/') === '3/2' && pt(b2, 0).join('/') === '4/3' && pt(x, 0).join('/') === '0/1', `${pt(b1, 0)} ${pt(b2, 0)} ${pt(x, 0)}`);
    start(); x = put(mentor); b1 = put(bear); await attack(x); await attack(b1); want = [{ uid: b1.uid }]; await declared();
    ok('Mentor: a +1/+1 counter on the attacking creature with lesser power', b1.counters['+1/+1'] === 1, JSON.stringify(b1.counters));
    start(); x = put(mentor); b1 = put(giant); await attack(x); await attack(b1); await declared();
    ok('…none when no attacker has lesser power', !b1.counters['+1/+1'] && !x.counters['+1/+1'], JSON.stringify(b1.counters));
    start(3); x = put(meleer); b1 = put(bear); await attack(x, 1); await attack(b1, 2); await declared();
    ok('Melee: +1/+1 for each opponent attacked (two)', pt(x, 0).join('/') === '4/4', pt(x, 0).join('/'));
    start(3); P(1).life = 30; x = put(dethroner); await attack(x, 2); await declared();
    ok('Dethrone: attacking the player with the most life', x.counters['+1/+1'] === 1, JSON.stringify(x.counters));
    start(3); P(1).life = 30; x = put(dethroner); await attack(x, 1); await declared();
    ok('…not when attacking someone with less', !x.counters['+1/+1'], JSON.stringify(x.counters));
    start(); x = put(trainee); b1 = put(giant); await attack(x); await attack(b1); await declared();
    ok('Training: attacking with a creature of greater power', x.counters['+1/+1'] === 1, JSON.stringify(x.counters));
    start(); x = put(trainee); await attack(x); await declared();
    ok('…not alone', !x.counters['+1/+1'], JSON.stringify(x.counters));
    start(); x = put(mobilizer); await attack(x); await declared();
    ok('Mobilize 2: two Warrior tokens, tapped and attacking', toks(0, /Warrior/).length === 2 && toks(0).every(t => t.tapped && t.atkP === 1), toks(0).map(t => `${t.tapped}/${t.atkP}`).join(' '));
    G.phase = 'main2'; await turn();
    ok('…sacrificed at the end step', toks(0, /Warrior/).length === 0, toks(0).length);
    start(); x = put(zombieTok); await attack(x); await declared(); nextPhase(); await settle(); nextPhase(); await settle(); if (G.phase !== 'main2') { nextPhase(); await settle(); }
    ok('Decayed: sacrificed at end of combat', where(x) === 'graveyard' && P(1).life === 38, `${where(x)} ${P(1).life} ${G.phase}`);
    start(); x = put(zombieTok, 1); const atk0 = put(bear); await attack(atk0); await declared(); toasts = []; await block(x, atk0);
    ok('…and it can\'t block', x.blk == null, String(x.blk));

    // ---------- blocking ----------
    start(); x = put(samurai); b1 = put(bear, 1); await attack(x); await declared(); await block(b1, x); await blocked();
    ok('Bushido 2: +2/+2 when it becomes blocked', pt(x, 0).join('/') === '4/4', pt(x, 0).join('/'));
    start(); x = put(samurai, 1); b1 = put(bear); await attack(b1); await declared(); await block(x, b1); await blocked();
    ok('…and when it blocks', pt(x, 1).join('/') === '4/4', pt(x, 1).join('/'));
    start(); x = put(afflicter); b1 = put(bear, 1); await attack(x); await declared(); await block(b1, x); await blocked();
    ok('Afflict 3: the defending player loses 3 life when it becomes blocked', P(1).life === 37, P(1).life);
    start(); x = put(cavalry); b1 = put(bear, 1); await attack(x); await declared(); await block(b1, x); await blocked();
    ok('Flanking: the blocker without flanking gets -1/-1 (it dies, the flanker survives)', said(/Flanking.*Grizzly Bears gets -1\/-1/) && where(b1) === 'graveyard' && where(x) === 'battlefield', `${where(b1)} ${where(x)}`);
    start(); x = put(cavalry); b1 = put(cavalry, 1); await attack(x); await declared(); await block(b1, x); await blocked();
    ok('…a blocker with flanking does not', !said(/gets -1\/-1/) && where(b1) === 'graveyard' && where(x) === 'graveyard', `${where(b1)} ${where(x)}`);
    start(); x = put(basilisk); b1 = put(bear, 1); b2 = put(giant, 1); await attack(x); await declared(); await block(b1, x); await block(b2, x); await blocked();
    ok('Sylvan Basilisk blocked by two creatures: both are destroyed', where(b1) === 'graveyard' && where(b2) === 'graveyard', `${where(b1)} ${where(b2)}`);
    start(); x = put(deathgazer, 1); b1 = put(giant); await attack(b1); await declared(); await block(x, b1); await blocked();
    ok('Deathgazer blocks a nonblack creature: it is still there during combat', where(b1) === 'battlefield', where(b1));
    nextPhase(); await settle(); if (G.phase !== 'main2') { nextPhase(); await settle(); }
    ok('…and destroyed at end of combat', where(b1) === 'graveyard', `${where(b1)} ${G.phase}`);
    start(); x = put(deathgazer, 1); b1 = put(blackGuy); await attack(b1); await declared(); await block(x, b1); await blocked(); nextPhase(); await settle(); if (G.phase !== 'main2') { nextPhase(); await settle(); }
    ok('…a black creature is not', where(b1) === 'battlefield', where(b1));

    // ---------- combat damage ----------
    start(); x = put(ingester); const top = P(1).z.library[0]; fire(x, 0, 'hit', { hitP: 1 }); await settle();
    ok('Ingest: the player exiles the top card of their library', P(1).z.exile.includes(top), P(1).z.exile.length);
    ok('Devoid: it is colorless', colorsOf(ingester).size === 0, [...colorsOf(ingester)].join(''));
    start(); x = put(renowned); fire(x, 0, 'hit', { hitP: 1 }); await settle();
    ok('Renown 2: two counters and renowned', x.counters['+1/+1'] === 2 && x.renowned === true, JSON.stringify(x.counters));
    fire(x, 0, 'hit', { hitP: 1 }); await settle();
    ok('…only once', x.counters['+1/+1'] === 2, JSON.stringify(x.counters));

    // ---------- entering ----------
    start(); yes = true; x = await cast(fabricator);
    ok('Fabricate 2, counters chosen', x.counters['+1/+1'] === 2 && toks(0).length === 0, `${JSON.stringify(x.counters)} ${toks(0).length}`);
    start(); yes = m => !/counter/i.test(m); x = await cast(fabricator); yes = true;
    ok('…or two Servos', !x.counters['+1/+1'] && toks(0, /Servo/).length === 2, `${JSON.stringify(x.counters)} ${toks(0).length}`);
    start(); b1 = put(bear); let h0 = P(0).z.hand.length; yes = true; optPick = (t, opts) => Math.max(0, opts.findIndex(o => /Grizzly/.test(o))); x = await cast(exploiter); optPick = 0;
    ok('Exploit: sacrifice a creature, then draw two cards', where(b1) === 'graveyard' && P(0).z.hand.length === h0 + 2, `${where(b1)} ${P(0).z.hand.length - h0}`);
    start(); b1 = put(bear); h0 = P(0).z.hand.length; yes = m => !/sacrifice/i.test(m); x = await cast(exploiter); yes = true;
    ok('…declined: nothing', where(b1) === 'battlefield' && P(0).z.hand.length === h0, `${where(b1)} ${P(0).z.hand.length - h0}`);
    start(); x = put(evolver); await cast(bear);
    ok('Evolve: a bigger creature enters', x.counters['+1/+1'] === 1, JSON.stringify(x.counters));
    await cast(squire);
    ok('…a 1/2 does nothing for a 2/2', x.counters['+1/+1'] === 1, JSON.stringify(x.counters));

    // ---------- upkeep ----------
    start(); x = put(echoer, 1); put(forest, 1); put(forest, 1); yes = true; await turn();
    ok('Echo: paid in the first upkeep, it stays', where(x) === 'battlefield' && P(1).z.battlefield.filter(l => l.tapped).length === 2, `${where(x)} ${P(1).z.battlefield.filter(l => l.tapped).length}`);
    await turn(); await turn();
    ok('…and nothing is asked in the next one', where(x) === 'battlefield' && P(1).z.battlefield.filter(l => l.tapped).length === 0, `${where(x)} ${P(1).z.battlefield.filter(l => l.tapped).length}`);
    start(); x = put(echoer, 1); yes = true; await turn();
    ok('…not paid: sacrificed', where(x) === 'graveyard', where(x));
    start(); x = put(glacier, 1); for (let k = 0; k < 3; k++) put(forest, 1); yes = true; await turn();
    ok('Cumulative upkeep {1}: one age counter, {1} paid', where(x) === 'battlefield' && x.counters.age === 1 && P(1).z.battlefield.filter(l => l.tapped).length === 1, `${where(x)} ${JSON.stringify(x.counters)}`);
    await turn(); await turn();
    ok('…then two counters and {2}', where(x) === 'battlefield' && x.counters.age === 2 && P(1).z.battlefield.filter(l => l.tapped).length === 2, `${where(x)} ${JSON.stringify(x.counters)} ${P(1).z.battlefield.filter(l => l.tapped).length}`);
    yes = m => !/pay/i.test(m); await turn(); await turn(); yes = true;
    ok('…and it goes when it is not paid', where(x) === 'graveyard', where(x));
    start(); G.active = 1; x = await cast(vanisher, 1);
    ok('Vanishing 2: enters with two time counters', x.counters.time === 2, JSON.stringify(x.counters));
    await turn(); await turn();
    ok('…one comes off each upkeep', where(x) === 'battlefield' && x.counters.time === 1, `${where(x)} ${JSON.stringify(x.counters)}`);
    await turn(); await turn();
    ok('…and it is sacrificed when the last is removed', where(x) === 'graveyard', where(x));
    start(); G.active = 1; x = await cast(fader, 1); await turn(); await turn();
    ok('Fading 1: the counter comes off', where(x) === 'battlefield' && !x.counters.fade, `${where(x)} ${JSON.stringify(x.counters)}`);
    await turn(); await turn();
    ok('…and with none left to remove it is sacrificed', where(x) === 'graveyard', where(x));

    // ---------- from other zones ----------
    start(); x = give(unearther, 0, 'graveyard'); await act(x, 0, 'graveyard');
    ok('Unearth: back on the battlefield with haste', where(x) === 'battlefield' && kws(x, 0).has('haste'), where(x));
    await turn();
    ok('…and exiled at the end step', where(x) === 'exile', where(x));
    start(); x = give(cycler); P(0).z.library.unshift(inst(swamp, 0)); log('t'); await act(x, 0, 'hand');
    ok('Swampcycling: discard it and fetch a Swamp', where(x) === 'graveyard' && P(0).z.hand.some(h => h.card.name === 'Swamp'), `${where(x)} ${P(0).z.hand.map(h => h.card.name)}`);
    start(); x = give(landcycler); P(0).z.library.unshift(inst(forest, 0)); log('t'); await act(x, 0, 'hand');
    ok('Basic landcycling: fetch a basic land', where(x) === 'graveyard' && P(0).z.hand.length === 1 && /Basic/.test(P(0).z.hand[0].card.type), `${where(x)} ${P(0).z.hand.map(h => h.card.name)}`);
    start(); x = put(outlaster); await act(x);
    ok('Outlast: tap and a +1/+1 counter', x.counters['+1/+1'] === 1 && x.tapped === true, `${JSON.stringify(x.counters)} ${x.tapped}`);

    // ---------- extort ----------
    start(); put(extorter); yes = true; want = [{ p: 1 }]; await cast(bolt, 0, 'RW');
    ok('Extort: pay {W/B}, the opponent loses 1 and you gain 1', P(1).life === 36 && P(0).life === 41, `${P(1).life} ${P(0).life}`);
    start(3); put(extorter); yes = true; want = [{ p: 1 }]; await cast(bolt, 0, 'RW');
    ok('…with two opponents: each loses 1, you gain 2', P(1).life === 36 && P(2).life === 39 && P(0).life === 42, `${P(1).life} ${P(2).life} ${P(0).life}`);

    // ---------- split second, umbra armor ----------
    start(); want = [{ p: 1 }]; const ss = await hold(sudden); toasts = []; const resp = await hold(bolt, 1);
    ok('Split second: nothing can be cast in response', where(resp) === 'hand' && toasts.some(t => /split second/i.test(t)), `${where(resp)} ${toasts.join('|')}`);
    await settle(); ok('…and it resolves', P(1).life === 38, P(1).life);
    start(); x = put(bear); const um = put(umbra); um.att = x.uid; log('t'); want = [{ uid: x.uid }]; await cast(murder, 1);
    ok('Umbra armor: the Aura is destroyed instead of the creature', where(x) === 'battlefield' && where(um) === 'graveyard', `${where(x)} ${where(um)}`);
    want = [{ uid: x.uid }]; await cast(murder, 1);
    ok('…once', where(x) === 'graveyard', where(x));
  } catch (e) { ok('threw', false, (e && (e.stack || e.message)) || String(e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 400));
