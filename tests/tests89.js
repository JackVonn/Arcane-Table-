// Trigger moments that were not watched: Coveted Jewel, Trouble in Pairs, Forsaken Monument, Kinnan, Midnight Clock, Dark Depths,
// Amulet of Vigor, City of Traitors, Kaya's Ghostform, Soulherder, mill and proliferate triggers, valiant
//   bash run.sh tests89.js
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const mk = (name, type, mana, text, pt, cmc, more) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: cmc || 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '', ...(more || {}) });
    const two = (lay, b) => ({ layout: lay, bmana: '', bpt: '', bloy: '', bcol: '', ...(b || {}) });
    const land = mk('Wastes', 'Basic Land', '', '{T}: Add {C}.');
    const bear = mk('Grizzly Bears', 'Creature — Bear', '{1}{G}', '', '2/2', 2);
    const beast = mk('Test Beast', 'Creature — Beast', '{3}{G}', '', '4/4', 4);
    const relic = mk('Test Relic', 'Artifact', '{1}', '', '', 1);
    const shock = mk('Test Shock', 'Instant', '{R}', 'Test Shock deals 2 damage to any target.', '', 1);
    const mountain = mk('Mountain', 'Basic Land — Mountain', '', '{T}: Add {R}.', '', 0);
    const forest = mk('Forest', 'Basic Land — Forest', '', '{T}: Add {G}.', '', 0);
    const tapland = mk('Test Tapland', 'Land', '', 'This land enters tapped.\n{T}: Add {G}.', '', 0);
    const ring = mk('Test Ring', 'Artifact', '{1}', '{T}: Add {C}{C}.', '', 1);
    const elf = mk('Test Elf', 'Creature — Elf Druid', '{G}', '{T}: Add {G}.', '1/1', 1);
    const pairs = mk('Test Pairs', 'Enchantment', '{2}{W}{W}', 'If a player would begin an extra turn, that player skips that turn instead.\nWhenever an opponent attacks you with two or more creatures, draws their second card each turn, or casts their second spell each turn, you draw a card.', '', 4);
    const jewel = mk('Test Jewel', 'Artifact', '{6}', 'When this artifact enters, draw three cards.\n{T}: Add three mana of any one color.\nWhenever one or more creatures an opponent controls attack you and aren\'t blocked, that player draws three cards and gains control of this artifact. Untap it.', '', 6);
    const monument = mk('Test Monument', 'Legendary Artifact', '{5}', 'Colorless creatures you control get +2/+2.\nWhenever you tap a permanent for {C}, add an additional {C}.\nWhenever you cast a colorless spell, you gain 2 life.', '', 5);
    const kinnan = mk('Test Kinnan', 'Legendary Creature — Human Druid', '{G}{U}', 'Whenever you tap a nonland permanent for mana, add one mana of any type that permanent produced.', '2/2', 2);
    const orchard = mk('Test Orchard', 'Land', '', '{T}: Add one mana of any color.\nWhenever you tap this land for mana, target opponent creates a 1/1 colorless Spirit creature token.', '', 0);
    const exemplar = mk('Test Exemplar', 'Creature — Angel', '{2}{W}{W}', 'Flying\nWhenever you gain life, put a +1/+1 counter on this creature.\nWhenever you put one or more +1/+1 counters on this creature, draw a card. This ability triggers only once each turn.', '3/3', 4);
    const clock = mk('Test Clock', 'Artifact', '{2}{U}', '{T}: Add {U}.\n{2}{U}: Put an hour counter on this artifact.\nAt the beginning of each upkeep, put an hour counter on this artifact.\nWhen the twelfth hour counter is put on this artifact, shuffle your hand and graveyard into your library, then draw seven cards. Exile this artifact.', '', 3);
    const depths = mk('Test Depths', 'Legendary Snow Land', '', 'Test Depths enters with ten ice counters on it.\n{3}: Remove an ice counter from Test Depths.\nWhen Test Depths has no ice counters on it, sacrifice it. If you do, create Marit Lage, a legendary 20/20 black Avatar creature token with flying and indestructible.', '', 0);
    const amulet = mk('Test Amulet', 'Artifact', '{1}', 'Whenever a permanent you control enters tapped, untap it.', '', 1);
    const traitors = mk('Test Traitors', 'Land', '', 'When you play another land, sacrifice this land.\n{T}: Add {C}{C}.', '', 0);
    const ghostform = mk('Test Ghostform', 'Enchantment — Aura', '{B}', 'Enchant creature or planeswalker you control\nWhen enchanted permanent dies or is put into exile, return that card to the battlefield under your control.', '', 1);
    const zendikon = mk('Test Zendikon', 'Enchantment — Aura', '{G}', 'Enchant land you control\nEnchanted land is a 6/4 green Elemental creature. It\'s still a land.\nWhen enchanted land dies, return that card to its owner\'s hand.', '', 1);
    const herder = mk('Test Herder', 'Creature — Spirit', '{W}{U}', 'Whenever a creature is exiled from the battlefield, put a +1/+1 counter on this creature.', '1/1', 2);
    const portmage = mk('Test Port-Mage', 'Creature — Frog Wizard', '{1}{U}', 'Whenever one or more other creatures you control leave the battlefield without dying, draw a card.', '1/3', 2);
    const ordeal = mk('Test Ordeal', 'Enchantment — Aura', '{1}{U}', 'Enchant creature\nWhenever enchanted creature attacks, put a +1/+1 counter on it. Then if it has three or more +1/+1 counters on it, sacrifice this Aura.\nWhen you sacrifice this Aura, draw two cards.', '', 2);
    const kefka = mk('Test Mage', 'Creature — Human Wizard', '{2}{B}', 'Whenever an opponent loses life during your turn, you draw that many cards.', '2/2', 3);
    const zellix = mk('Test Zellix', 'Legendary Creature — Horror', '{2}{U}', 'Whenever a player mills one or more creature cards, you create a 1/1 black Horror creature token.', '2/3', 3);
    const millrock = mk('Test Millstone', 'Artifact', '{2}', '{2}, {T}: Target player mills two cards.', '', 2);
    const venser = mk('Test Puppet', 'Creature — Zombie', '{U}{B}', 'Whenever you proliferate, draw a card.', '1/3', 2);
    const prolif = mk('Test Spread', 'Sorcery', '{1}{U}', 'Proliferate.', '', 2);
    const mouse = mk('Test Mouse', 'Creature — Mouse Soldier', '{W}', 'Whenever this creature becomes the target of a spell or ability you control for the first time each turn, put a +1/+1 counter on it.', '1/1', 1);
    const growth = mk('Test Growth', 'Instant', '{G}', 'Target creature gets +3/+3 until end of turn.', '', 1);
    const ruby = mk('Test Ruby', 'Legendary Creature — Human Scout', '{R}{G}', 'Haste\nWhenever Test Ruby attacks while you control a creature with power 4 or greater, Test Ruby gets +2/+2 until end of turn.\n{T}: Add {R} or {G}.', '1/2', 2);
    const cake = mk('Test Cake', 'Artifact — Food', '{1}{W}', 'When this artifact enters and when you sacrifice it, create a 1/1 white Rabbit creature token and scry 1.\n{2}, {T}, Sacrifice this artifact: You gain 3 life.', '', 2);
    const swords = mk('Test Swords', 'Instant', '{W}', 'Exile target creature.', '', 1);
    const all = [land, bear, beast, relic, shock, mountain, forest, tapland, ring, elf, pairs, jewel, monument, kinnan, orchard, exemplar, clock, depths, amulet, traitors, ghostform, zendikon, herder, portmage, ordeal, kefka, zellix, millrock, venser, prolif, mouse, growth, ruby, cake, swords];
    Cards.add(all);
    showTab('play'); await wait(200);
    const P = i => G.players[i];
    const start = (n = 2) => {
      ACT = null;
      const seat = (name) => ({ name, bot: false, entries: [{ card: land, n: 60, cmdr: false }] });
      G = buildGame(['Ann', 'Bob', 'Cid'].slice(0, n).map(seat), 40, false);
      G.mull = {}; mullBusy = false; gateFor = 0; G.revealed = true; G.rules = true; G.active = 0; G.phase = 'main1'; G.draws = null;
      G.players.forEach(pl => { pl.z.hand.length = 0; });
      $('#autoUD').checked = true;
      render();
    };
    const put = (c, p = 0, o = {}) => { const y = inst(c, p); y.sick = false; Object.assign(y, o); P(p).z.battlefield.push(y); log('test: ' + c.name + ' is put down'); checkState(); render(); return y; };
    const give = (c, p = 0, zone = 'hand') => { const y = inst(c, p); if (zone === 'library') P(p).z.library.unshift(y); else P(p).z[zone].push(y); log('test: card'); render(); return y; };
    const where = x => (findInst(x.uid) || {}).zone;
    const settle = async () => { for (let k = 0; k < 60 && (stackItems().length || resolving); k++) { if (!resolving) await resolveTop(); await wait(50); } };
    const mana = (p, s) => { const po = poolOf(P(p)); for (const ch of s) po[ch]++; };
    let want = [], yes = true, optPick = 0, toasts = [], text = '0', many = [], asked = [];
    const toast0 = toast; toast = (m, t) => { toasts.push(String(m)); return toast0(m, t); };
    pickTarget = async (t, cands) => { const w = want.shift(); return cands.find(c => w && (w.p != null && c.k === 'player' ? c.p === w.p : c.uid === w.uid)) || cands[0]; };
    confirmBox = async (msg) => typeof yes === 'function' ? yes(String(msg)) : yes;
    pickOption = async (t, opts) => { asked.push(String(t) + ' :: ' + opts.join(' | ')); return typeof optPick === 'function' ? optPick(String(t), opts) : optPick; };
    pickMany = async () => many;
    pickPlayer = async (t, opts, d) => d != null ? d : opts[0];
    pickCards = async (t, items, o) => items.slice(0, (o && o.need) || 1).map(i => i.uid);
    askText = async () => text;
    const POOL = 'WWWWUUUUBBBBRRRRGGGGCCCCCCCC';
    const left = p => Object.values(P(p).pool || {}).reduce((s, v) => s + v, 0);
    const play = async (x, pool = POOL) => { const f = findInst(x.uid); P(f.p).pool = null; mana(f.p, pool); await playAny(f); await wait(60); await settle(); const l = left(f.p); P(f.p).pool = null; return l; };
    const cast = async (c, p = 0, pool = POOL) => { const x = give(c, p); await play(x, pool); return x; };
    const unread = c => unreadLines(c, trigLines(c)).map(u => u.text || u.line || u).join(' | ');
    const hand = p => P(p).z.hand.length;
    const menu = async (y, a, pool = POOL) => { const f = findInst(y.uid); P(f.p).pool = null; mana(f.p, pool); await ctxExtraAct(a, f); await wait(60); await settle(); const l = left(f.p); P(f.p).pool = null; return l; };
    const items = y => { const it = []; ctxExtra(it, findInst(y.uid)); return it.map(i => i[0] + '→' + i[1]).join(' | '); };
    const use = async (x, re, pool = POOL) => { const f = findInst(x.uid), ab = abilitiesOf(f.zone === 'battlefield' ? cardNow(f.x) : f.x.card).find(a => a.zone === f.zone && re.test(a.label || a.effect || '')); if (!ab) return 'no such ability'; P(f.p).pool = null; mana(f.p, pool); const r = await activate(f, ab); await wait(60); await settle(); const l = left(f.p); P(f.p).pool = null; return r === false ? 'refused' : l; };
    const combat = async () => { for (let i = 0; i < 8 && /^(attack|block|damage)$/.test(phase()); i++) { nextPhase(); await settle(); await wait(30); } };
    const turn = async () => { endTurn(); await wait(60); await settle(); await wait(60); };
    const lib = (p, n = 6) => { for (let i = 0; i < n; i++) give(land, p, 'library'); };
    let x, y, b, h, l, lf, r;
    const toMain = async () => { for (let i = 0; i < 4 && phase() !== 'main1'; i++) { nextPhase(); await settle(); await wait(30); } await settle(); await wait(30); };      // the game may have walked through upkeep and draw by itself
    const round = async () => { await turn(); await toMain(); await turn(); await toMain(); };      // the other player's turn, then back to this one's main phase
    const said = re => G.log.some(e => re.test(e.msg));
    const tail = (n = 6) => G.log.slice(-n).map(e => e.msg).join(' | ');
    const toks = (p, re) => P(p).z.battlefield.filter(q => q.token && re.test(q.card.name + ' ' + q.card.type));
    const drain = async () => { for (let i = 0; i < 8 && (stackItems().length || resolving); i++) { await settle(); await wait(40); } };
    const attack = async (as, p, d) => { G.phase = 'attack'; for (const a of [].concat(as)) await toggleAttack(a, p, d); await combat(); await drain(); };
    const pool = p => { const o = P(p).pool || {}; return Object.keys(o).filter(k => o[k] > 0).map(k => k + o[k]).sort().join(' '); };
    const enter = async (c, p = 0) => { const g0 = give(c, p); moveInst(g0.uid, p, 'battlefield'); await wait(40); await drain(); return g0; };
    let a, t, n0, g, g2, z, k, c1, c2, c3;

    for (const c of [pairs, jewel, monument, kinnan, orchard, exemplar, clock, depths, amulet, traitors, ghostform, zendikon, herder, portmage, ordeal, kefka, zellix, venser, mouse, ruby, cake])
      ok(`${c.name}: every trigger is one the game watches for`, !trigLines(c).some(l => isTrigLine(l) && !trigWatched(l)), trigLines(c).filter(l => isTrigLine(l) && !trigWatched(l)).join(' ## '));
    ok('a trigger nobody watches is still reported as one to watch yourself', !trigWatched('Whenever a creature you control attacking causes a triggered ability of that creature to trigger, put a quest counter on this enchantment.') && !trigWatched('Whenever enchanted player is attacked, create a Gold token.'), '');

    // ---------- Trouble in Pairs ----------
    start(); put(pairs, 0); c1 = put(bear, 1); c2 = put(bear, 1); await turn(); await toMain(); h = hand(0); await attack([c1, c2], 1, 0);
    ok('Trouble in Pairs: an opponent attacks you with two creatures — you draw a card', hand(0) === h + 1, `${hand(0) - h} ${tail(8)}`);
    start(); put(pairs, 0); c1 = put(bear, 1); await turn(); await toMain(); h = hand(0); await attack([c1], 1, 0);
    ok('…with one creature: nothing', hand(0) === h, `${hand(0) - h} ${tail(8)}`);
    start(); put(pairs, 0); await turn(); await toMain(); h = hand(0); await cast(relic, 1, 'C'); await drain(); z = hand(0); await cast(relic, 1, 'C'); await drain();
    ok('…an opponent casts their second spell this turn — you draw a card', z === h && hand(0) === h + 1, `${z - h} ${hand(0) - h} ${tail(8)}`);

    // ---------- Coveted Jewel ----------
    start(); a = put(jewel, 0); b = put(bear, 1); await turn(); await toMain(); h = hand(1); a.tapped = true; await attack([b], 1, 0);
    ok('Coveted Jewel: an unblocked attacker\'s controller draws three cards and takes it, untapped', findInst(a.uid).p === 1 && hand(1) === h + 3 && !a.tapped && P(0).life === 38, `${findInst(a.uid).p} ${hand(1) - h} ${a.tapped} ${P(0).life} ${tail(8)}`);
    start(); a = put(jewel, 0); b = put(bear, 1); c1 = put(beast, 0); await turn(); await toMain(); h = hand(1); G.phase = 'attack'; await toggleAttack(b, 1, 0); nextPhase(); await settle(); c1.blk = b.uid; await combat(); await drain();
    ok('…a blocked attacker takes nothing', findInst(a.uid).p === 0 && hand(1) === h, `${findInst(a.uid).p} ${hand(1) - h} ${tail(8)}`);

    // ---------- mana ----------
    start(); put(monument, 0); a = put(ring, 0); await tapForMana(a, 0);
    ok('Forsaken Monument: a permanent tapped for {C} adds one more', pool(0) === 'C3', pool(0));
    start(); put(monument, 0); a = put(forest, 0); await tapForMana(a, 0);
    ok('…a Forest tapped for {G} adds nothing', pool(0) === 'G1', pool(0));
    start(); put(kinnan, 0); a = put(elf, 0); a.sick = false; await tapForMana(a, 0);
    ok('Kinnan: a creature tapped for mana adds one more of that type', pool(0) === 'G2', pool(0));
    start(); put(kinnan, 0); a = put(forest, 0); await tapForMana(a, 0);
    ok('…a land does not', pool(0) === 'G1', pool(0));
    start(); a = put(orchard, 0); want = [{ p: 1 }]; optPick = 0; await tapForMana(a, 0); await drain();
    ok('Forbidden Orchard: tapping it for mana gives an opponent a Spirit', toks(1, /Spirit/).length === 1, `${toks(1, /Spirit/).length} ${pool(0)} ${tail()}`);

    // ---------- counters ----------
    start(); a = put(exemplar, 0); h = hand(0); P(0).life += 0; await runProgram(effectProgram('You gain 2 life.'), { p: 0, src: null, name: 'Test', x: 0, tg: [] }); await drain();
    ok('Exemplar of Light: life gained → a counter → a card', (a.counters['+1/+1'] || 0) === 1 && hand(0) === h + 1, `${JSON.stringify(a.counters)} ${hand(0) - h} ${tail()}`);
    await runProgram(effectProgram('You gain 2 life.'), { p: 0, src: null, name: 'Test', x: 0, tg: [] }); await drain();
    ok('…but only one card a turn', (a.counters['+1/+1'] || 0) === 2 && hand(0) === h + 1, `${JSON.stringify(a.counters)} ${hand(0) - h} ${tail()}`);
    start(); a = put(clock, 0); a.counters = { hour: 10 }; give(bear, 0, 'graveyard'); give(relic, 0); await use(a, /Put an hour counter/i, 'UCC'); await drain();
    ok('Midnight Clock at eleven: nothing yet', where(a) === 'battlefield' && a.counters.hour === 11, `${where(a)} ${JSON.stringify(a.counters)} ${tail()}`);
    await use(a, /Put an hour counter/i, 'UCC'); await drain();
    ok('…the twelfth counter: hand and graveyard shuffled in, seven cards drawn, the Clock exiled', where(a) === 'exile' && hand(0) === 7 && P(0).z.graveyard.length === 0, `${where(a)} ${hand(0)} ${P(0).z.graveyard.length} ${tail()}`);
    start(); a = await enter(depths, 0);
    ok('Dark Depths enters with ten ice counters and stays', where(a) === 'battlefield' && a.counters.ice === 10 && !toks(0, /Avatar/).length, `${where(a)} ${JSON.stringify(a.counters)} ${tail()}`);
    a.counters.ice = 1; await use(a, /Remove an ice counter/i, 'CCC'); await drain(); checkState(); await drain(); t = toks(0, /Avatar/);
    ok('…the last counter gone: it is sacrificed for Marit Lage, a legendary 20/20 with flying and indestructible', where(a) === 'graveyard' && t.length === 1 && t[0].card.name === 'Marit Lage' && /Legendary/.test(t[0].card.type) && pt(t[0], 0).join('/') === '20/20' && kws(t[0], 0).has('flying') && kws(t[0], 0).has('indestructible'), `${where(a)} ${t.length} ${t[0] && t[0].card.name} ${t[0] && t[0].card.type} ${tail()}`);

    // ---------- Amulet of Vigor, City of Traitors ----------
    start(); put(amulet, 0); g = give(tapland, 0); await play(g, ''); await drain();
    ok('Amulet of Vigor: a land that enters tapped is untapped', where(g) === 'battlefield' && !g.tapped, `${where(g)} ${g.tapped} ${tail()}`);
    start(); put(amulet, 0); g = give(forest, 0); n0 = G.log.length; await play(g, ''); await drain();
    ok('…a land that enters untapped sets nothing off', !G.log.slice(n0).some(e => /Test Amulet/.test(e.msg)), tail());
    start(); a = put(traitors, 0); g = give(forest, 0); await play(g, ''); await drain();
    ok('City of Traitors: sacrificed when you play another land', where(a) === 'graveyard' && where(g) === 'battlefield', `${where(a)} ${where(g)} ${tail()}`);
    start(); g = give(traitors, 0); await play(g, ''); await drain();
    ok('…but not when it is the land played', where(g) === 'battlefield', `${where(g)} ${tail()}`);

    // ---------- Auras whose host goes away ----------
    start(); c1 = put(bear, 0); a = put(ghostform, 0, { att: c1.uid }); toGrave(c1); checkState(); await drain();
    ok('Kaya\'s Ghostform: the creature dies and comes back', where(c1) === 'battlefield' && where(a) === 'graveyard', `${where(c1)} ${where(a)} ${tail()}`);
    start(); c1 = put(bear, 0); a = put(ghostform, 0, { att: c1.uid }); want = [c1]; await cast(swords, 1, 'W'); await drain();
    ok('…or is exiled and comes back', where(c1) === 'battlefield' && where(a) === 'graveyard', `${where(c1)} ${where(a)} ${tail()}`);
    start(); c1 = put(forest, 0); a = put(zendikon, 0, { att: c1.uid }); checkState();
    ok('a Zendikon makes its land a 6/4 creature', isCreature(c1) && pt(c1, 0).join('/') === '6/4', `${isCreature(c1)} ${pt(c1, 0).join('/')}`);
    toGrave(c1); checkState(); await drain();
    ok('…and when that land dies it returns to its owner\'s hand', where(c1) === 'hand', `${where(c1)} ${tail()}`);
    start(); a = put(herder, 0); c1 = put(bear, 1); want = [c1]; await cast(swords, 0, 'W'); await drain();
    ok('Soulherder: a creature exiled from the battlefield gives it a counter', (a.counters['+1/+1'] || 0) === 1, `${JSON.stringify(a.counters)} ${tail()}`);
    start(); a = put(herder, 0); c1 = put(bear, 1); toGrave(c1); checkState(); await drain();
    ok('…a creature that dies does not', !(a.counters['+1/+1'] > 0), `${JSON.stringify(a.counters)} ${tail()}`);
    start(); put(portmage, 0); c1 = put(bear, 0); h = hand(0); moveInst(c1.uid, 0, 'hand'); await drain();
    ok('Dour Port-Mage: a creature of yours returned to hand — draw a card', hand(0) === h + 2, `${hand(0) - h} ${tail()}`);
    start(); put(portmage, 0); c1 = put(bear, 0); h = hand(0); toGrave(c1); checkState(); await drain();
    ok('…one that dies — nothing', hand(0) === h, `${hand(0) - h} ${tail()}`);

    // ---------- "When you sacrifice this Aura", "…enters and when you sacrifice it" ----------
    start(); c1 = put(bear, 0); c1.counters = { '+1/+1': 2 }; a = put(ordeal, 0, { att: c1.uid }); h = hand(0); await attack([c1], 0, 1);
    ok('Ordeal: the third counter, the Aura is sacrificed and two cards are drawn', (c1.counters['+1/+1'] || 0) === 3 && where(a) === 'graveyard' && hand(0) === h + 2, `${JSON.stringify(c1.counters)} ${where(a)} ${hand(0) - h} ${tail(8)}`);
    start(); a = await enter(cake, 0); z = toks(0, /Rabbit/).length; await use(a, /You gain 3 life/i, 'CC'); await drain();
    ok('Carrot Cake: a Rabbit as it enters and another when it is sacrificed', z === 1 && toks(0, /Rabbit/).length === 2 && P(0).life === 43, `${z} ${toks(0, /Rabbit/).length} ${P(0).life} ${tail()}`);

    // ---------- life lost, milling, proliferating ----------
    start(); put(kefka, 0); h = hand(0); want = [{ p: 1 }]; await cast(shock, 0, 'R'); await drain();
    ok('"Whenever an opponent loses life during your turn, you draw that many cards"', hand(0) === h + 2, `${hand(0) - h} ${tail()}`);
    start(); put(kefka, 0); await turn(); await toMain(); h = hand(0); want = [{ p: 1 }]; await cast(shock, 0, 'R'); await drain();
    ok('…not during another player\'s turn', hand(0) === h, `${hand(0) - h} ${tail()}`);
    start(); put(zellix, 0); a = put(millrock, 0); give(land, 1, 'library'); give(bear, 1, 'library'); want = [{ p: 1 }]; await use(a, /mills two cards/i, 'CC'); await drain();
    ok('Zellix: a player mills a creature card — a Horror', toks(0, /Horror/).length === 1, `${toks(0, /Horror/).length} ${tail()}`);
    a.tapped = false; want = [{ p: 1 }]; await use(a, /mills two cards/i, 'CC'); await drain();
    ok('…two lands milled — nothing more', toks(0, /Horror/).length === 1, `${toks(0, /Horror/).length} ${tail()}`);
    start(); put(venser, 0); h = hand(0); await cast(prolif, 0, 'UC'); await drain();
    ok('"Whenever you proliferate, draw a card"', hand(0) === h + 1, `${hand(0) - h} ${tail()}`);

    // ---------- valiant, "attacks while" ----------
    start(); a = put(mouse, 0); want = [a]; await cast(growth, 0, 'G'); await drain(); want = [a]; await cast(growth, 0, 'G'); await drain();
    ok('valiant: a counter the first time it becomes the target of your spell each turn, not the second', (a.counters['+1/+1'] || 0) === 1, `${JSON.stringify(a.counters)} ${tail()}`);
    start(); a = put(mouse, 0); want = [a]; await cast(growth, 1, 'G'); await drain();
    ok('…an opponent\'s spell does not count', !(a.counters['+1/+1'] > 0), `${JSON.stringify(a.counters)} ${tail()}`);
    start(); a = put(ruby, 0); put(beast, 0); await attack([a], 0, 1);
    ok('"Whenever ~ attacks while you control a creature with power 4 or greater": +2/+2', P(1).life === 37, `${P(1).life} ${tail(8)}`);
    start(); a = put(ruby, 0); put(bear, 0); await attack([a], 0, 1);
    ok('…without one: no bonus', P(1).life === 39, `${P(1).life} ${tail(8)}`);
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
