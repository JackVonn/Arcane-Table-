// Who may attack and who may block: the lasting rules cards lay down (Moat, Ensnaring Bridge, Arrest, "can't be
// blocked by…", "can't attack unless…", "can block only creatures with flying"), read from real card texts.
//   bash run.sh tests50.js
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const mk = (name, type, mana, text, pt, cmc) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: cmc || 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '' });
    const land = mk('Wastes', 'Basic Land', '', '{T}: Add {C}.');
    const island = mk('Island', 'Basic Land — Island', '', '({T}: Add {U}.)');
    const bear = mk('Grizzly Bears', 'Creature — Bear', '{1}{G}', '', '2/2', 2);
    const giant = mk('Hill Giant', 'Creature — Giant', '{3}{R}', '', '3/3', 4);
    const angel = mk('Serra Angel', 'Creature — Angel', '{3}{W}{W}', 'Flying, vigilance', '4/4', 5);
    const spider = mk('Giant Spider', 'Creature — Spider', '{3}{G}', 'Reach', '2/4', 4);
    const wall = mk('Wall of Stone', 'Creature — Wall', '{1}{R}{R}', 'Defender', '0/8', 3);
    const golem = mk('Test Golem', 'Artifact Creature — Golem', '{3}', '', '3/3', 3);
    const zombie = mk('Walking Corpse', 'Creature — Zombie', '{1}{B}', '', '2/2', 2);
    const moat = mk('Moat', 'Enchantment', '{2}{W}{W}', "Creatures without flying can't attack.", '', 4);
    const bridge = mk('Ensnaring Bridge', 'Artifact', '{3}', "Creatures with power greater than the number of cards in your hand can't attack.", '', 3);
    const leviathan = mk('Stormtide Leviathan', 'Creature — Leviathan', '{5}{U}{U}{U}', "Islandwalk\nAll lands are Islands in addition to their other types.\nCreatures without flying or islandwalk can't attack.", '8/8', 8);
    const fear = mk('Fear of Infinity', 'Enchantment Creature — Nightmare', '{1}{U}{B}', "Flying, lifelink\nThis creature can't block.", '2/2', 3);
    const horror = mk('Childhood Horror', 'Creature — Horror', '{3}{B}', "Flying\nThreshold — As long as there are seven or more cards in your graveyard, this creature gets +2/+2 and can't block.", '2/2', 4);
    const creeper = mk('Glinting Creeper', 'Creature — Plant', '{4}{G}', "Converge — This creature enters with two +1/+1 counters on it for each color of mana spent to cast it.\nThis creature can't be blocked by creatures with power 2 or less.", '0/0', 5);
    const creeper2 = mk('Test Creeper', 'Creature — Plant', '{4}{G}', "This creature can't be blocked by creatures with power 2 or less.", '3/3', 5);
    const pest = mk('Signal Pest', 'Artifact Creature — Pest', '{1}', "Battle cry\nThis creature can't be blocked except by creatures with flying or reach.", '0/1', 1);
    const soldier = mk('Foretold Soldier Test', 'Creature — Soldier', '{1}{W}', "This creature can't be blocked by more than one creature.", '3/3', 2);
    const troll = mk('Troll of Khazad-dûm', 'Creature — Troll', '{5}{B}', "This creature can't be blocked except by three or more creatures.\nSwampcycling {1}", '6/5', 6);
    const tern = mk('Welkin Tern', 'Creature — Bird', '{1}{U}', 'Flying\nThis creature can block only creatures with flying.', '2/1', 2);
    const armada = mk('Red Cliffs Armada', 'Creature — Human Soldier', '{4}{U}', "This creature can't attack unless defending player controls an Island.", '5/4', 5);
    const arrest = mk('Arrest', 'Enchantment — Aura', '{2}{W}', "Enchant creature\nEnchanted creature can't attack or block, and its activated abilities can't be activated.", '', 3);
    const form = mk('Aqueous Form', 'Enchantment — Aura', '{U}', "Enchant creature\nEnchanted creature can't be blocked.\nWhenever enchanted creature attacks, scry 1.", '', 1);
    const pinger = mk('Prodigal Test', 'Creature — Human Wizard', '{2}{R}', '{T}: This creature deals 1 damage to any target.', '1/1', 3);
    const blade = mk('Blade of Selves', 'Artifact — Equipment', '{2}', 'Equipped creature has myriad.\nEquip {4}', '', 2);
    const rats = mk('Bog Rats', 'Creature — Rat', '{B}', "This creature can't be blocked by Walls.", '1/1', 1);
    const sprite = mk('Argothian Sprite Test', 'Creature — Faerie', '{1}{G}', "This creature can't be blocked by artifact creatures.", '2/2', 2);
    const wolf = mk('Wandering Wolf', 'Creature — Wolf', '{1}{G}', "Creatures with power less than this creature's power can't block it.", '2/1', 2);
    const jugger = mk('Juggernaut', 'Artifact Creature — Juggernaut', '{4}', "This creature attacks each combat if able.\nThis creature can't be blocked by Walls.", '5/3', 4);
    const pegasus = mk('Loyal Pegasus', 'Creature — Pegasus', '{W}', "Flying\nThis creature can't attack or block alone.", '2/1', 1);
    const prison = mk('Test Decree', 'Enchantment', '{2}{W}', "Creatures your opponents control can't block.", '', 3);
    Cards.add([land, island, bear, giant, angel, spider, wall, golem, zombie, moat, bridge, leviathan, fear, horror, creeper, creeper2, pest, soldier, troll, tern, armada, arrest, form, pinger, blade, rats, sprite, wolf, jugger, pegasus, prison]);
    showTab('play'); await wait(200);
    const P = i => G.players[i];
    const start = () => {
      ACT = null;
      const seat = (name) => ({ name, bot: false, entries: [{ card: land, n: 60, cmdr: false }] });
      G = buildGame([seat('Ann'), seat('Bob')], 40, false);
      G.mull = {}; mullBusy = false; gateFor = 0; G.revealed = true; G.rules = true; G.active = 0; G.phase = 'attack';
      G.players.forEach(pl => { pl.z.hand.length = 0; });
      render();
    };
    const put = (c, p = 0) => { const y = inst(c, p); y.sick = false; P(p).z.battlefield.push(y); log('test: ' + c.name + ' is put down'); render(); return y; };
    const give = (c, p = 0, zone = 'hand') => { const y = inst(c, p); P(p).z[zone].push(y); log('test: card'); render(); return y; };
    const attach = (a, x) => { a.att = x.uid; log('test: attached'); };
    const canAtk = (x, p = 0, d = 1) => !attackWhyNot(x, p, d);
    const blk = (b, a, bp = 1, ap = 0) => cantBlock(b, bp, a, ap);
    pickPlayer = async (t, opts, d) => d != null ? d : opts[0];
    const un = c => unreadLines(c, trigLines(c)).map(u => (u.part ? 'PART ' : '') + u.text);

    // ---------- attacking ----------
    start(); put(moat, 1); let b = put(bear), a = put(angel);
    ok('Moat: a creature without flying can\'t attack, one with flying can', !canAtk(b) && canAtk(a), attackWhyNot(b, 0, 1) + ' | ' + attackWhyNot(a, 0, 1));
    await toggleAttack(b, 0, 1);
    ok('…and pressing attack with the Bear does nothing', b.atkP == null, b.atkP);
    await toggleAttack(a, 0, 1);
    ok('…while the Angel goes in', a.atkP === 1 || a.atkPend, a.atkP);
    start(); put(bridge, 1); b = put(bear); give(land, 1); give(land, 1); let g = put(giant);
    ok('Ensnaring Bridge with two cards in its controller\'s hand: power 2 attacks, power 3 does not', canAtk(b) && !canAtk(g), attackWhyNot(b, 0, 1) + ' | ' + attackWhyNot(g, 0, 1));
    start(); let lv = put(leviathan); b = put(bear); a = put(angel);
    ok('Stormtide Leviathan itself can attack (it has islandwalk); a Bear can\'t; a flyer can', canAtk(lv) && !canAtk(b) && canAtk(a), [attackWhyNot(lv, 0, 1), attackWhyNot(b, 0, 1), attackWhyNot(a, 0, 1)].join(' | '));
    start(); let ar = put(armada);
    ok('Red Cliffs Armada can\'t attack a player with no Island', !canAtk(ar), attackWhyNot(ar, 0, 1));
    put(island, 1);
    ok('…and can once they control one', canAtk(ar), attackWhyNot(ar, 0, 1));
    start(); b = put(bear); let au = put(arrest, 1); attach(au, b);
    ok('Arrest: the creature can\'t attack', !canAtk(b), attackWhyNot(b, 0, 1));
    ok('Arrest: nor block', !!blk(b, put(giant, 1), 0, 1), '');
    start(); let pg = put(pinger); ok('a creature with an ability can use it', usableAbilities(pg, 0).length === 1, usableAbilities(pg, 0).length);
    au = put(arrest, 1); attach(au, pg);
    ok('Arrest: its activated abilities can\'t be activated', usableAbilities(pg, 0).length === 0, usableAbilities(pg, 0).length);

    // ---------- blocking ----------
    start(); let f = put(fear, 1); a = put(angel);
    ok('"This creature can\'t block."', !!blk(f, a), blk(f, a));
    start(); let h = put(horror, 1); a = put(angel);
    ok('Childhood Horror with an empty graveyard blocks and is 2/2', !blk(h, a) && pt(h, 1).join('/') === '2/2', blk(h, a) + ' ' + pt(h, 1).join('/'));
    for (let i = 0; i < 7; i++) give(land, 1, 'graveyard');
    ok('…with seven cards in the graveyard it is 4/4 and can\'t block', !!blk(h, a) && pt(h, 1).join('/') === '4/4', blk(h, a) + ' ' + pt(h, 1).join('/'));
    start(); let cr = put(creeper2); b = put(bear, 1); g = put(giant, 1);
    ok('"can\'t be blocked by creatures with power 2 or less": a 2/2 can\'t, a 3/3 can', !!blk(b, cr) && !blk(g, cr), blk(b, cr) + ' | ' + blk(g, cr));
    start(); let sp = put(pest); b = put(bear, 1); let sd = put(spider, 1); a = put(angel, 1);
    ok('Signal Pest: only flying or reach creatures block it', !!blk(b, sp) && !blk(sd, sp) && !blk(a, sp), [blk(b, sp), blk(sd, sp), blk(a, sp)].join(' | '));
    start(); let so = put(soldier); so.atkP = 1; b = put(bear, 1); g = put(giant, 1); log('t');
    ok('"can\'t be blocked by more than one creature": the first blocker is fine', !blk(b, so), blk(b, so));
    b.blk = so.uid; log('t');
    ok('…the second is refused', !!blk(g, so), blk(g, so));
    start(); let rt = put(rats); let w = put(wall, 1); b = put(bear, 1);
    ok('"can\'t be blocked by Walls"', !!blk(w, rt) && !blk(b, rt), blk(w, rt) + ' | ' + blk(b, rt));
    start(); let spr = put(sprite); let gl = put(golem, 1); b = put(bear, 1);
    ok('"can\'t be blocked by artifact creatures"', !!blk(gl, spr) && !blk(b, spr), blk(gl, spr) + ' | ' + blk(b, spr));
    start(); let wf = put(wolf); let wl = put(wall, 1); b = put(bear, 1);
    ok('"creatures with power less than this creature\'s power can\'t block it"', !!blk(wl, wf) && !blk(b, wf), blk(wl, wf) + ' | ' + blk(b, wf));
    start(); let tn = put(tern, 1); b = put(bear); a = put(angel);
    ok('"can block only creatures with flying"', !!blk(tn, b) && !blk(tn, a), blk(tn, b) + ' | ' + blk(tn, a));
    start(); b = put(bear); let fo = put(form); attach(fo, b); g = put(giant, 1);
    ok('Aqueous Form: the enchanted creature can\'t be blocked', !!blk(g, b), blk(g, b));
    start(); put(prison); b = put(bear); g = put(giant, 1); let mineB = put(giant);
    ok('"Creatures your opponents control can\'t block": theirs can\'t, yours can', !!blk(g, b) && !blk(mineB, put(bear, 1), 0, 1), blk(g, b));
    start(); let tr = put(troll); tr.atkP = 1; G.phase = 'block'; let b1 = put(bear, 1), b2 = put(bear, 1); b1.blk = tr.uid; b2.blk = tr.uid; log('t');
    let toasted = ''; const toast0 = toast; toast = (m) => { toasted = String(m); };
    nextPhase();
    ok('"can\'t be blocked except by three or more creatures": two blockers are not enough', phase() === 'block' && /fewer than 3/.test(toasted), phase() + ' ' + toasted);
    toast = toast0;

    // ---------- myriad ----------
    start(); b = put(bear); g = put(giant); let bl = put(blade); attach(bl, b);
    ok('Blade of Selves: only the equipped creature has myriad', hasMyriad(b, 0) && !hasMyriad(g, 0));

    // ---------- alone, and "attacks each combat if able" ----------
    start(); let pe = put(pegasus); await toggleAttack(pe, 0, 1); toasted = ''; toast = (m) => { toasted = String(m); };
    nextPhase();
    ok('Loyal Pegasus can\'t attack alone', phase() === 'attack' && /alone/.test(toasted), phase() + ' ' + toasted);
    b = put(bear); await toggleAttack(b, 0, 1); nextPhase();
    ok('…with a second attacker it can', phase() === 'block', phase());
    start(); let jg = put(jugger); toasted = ''; nextPhase();
    ok('Juggernaut attacks each combat if able: the game asks for it once', phase() === 'attack' && /attacks each combat/.test(toasted), phase() + ' ' + toasted);
    toast = toast0;

    // ---------- what is said about these cards ----------
    ok('Moat, Ensnaring Bridge, Arrest, Signal Pest, Troll, Welkin Tern, Red Cliffs Armada are not reported as left to the players',
      [moat, bridge, arrest, tern, armada, fear, creeper2, soldier, rats, wolf].every(c => !un(c).length) && ![...un(troll), ...un(pest)].some(t => /blocked/.test(t)), [moat, bridge, arrest, pest, troll, tern, armada, fear, creeper2, soldier, rats, wolf].map(c => un(c).join('|')).filter(Boolean).join(' ## '));
    ok('Childhood Horror is not reported either', !un(horror).length, un(horror).join(' | '));
  } catch (e) { ok('threw', false, (e && (e.stack || e.message)) || String(e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 400));
