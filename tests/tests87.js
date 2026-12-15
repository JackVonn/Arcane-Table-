// Prices that buy an effect off ("unless you sacrifice a land"), counts of what an effect did ("for each creature destroyed this way"),
// what a player is told to do, X/X tokens, Maze of Ith, Torment of Hailfire, All Is Dust
//   bash run.sh tests87.js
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
    const plains = mk('Plains', 'Basic Land — Plains', '', '{T}: Add {W}.', '', 0);
    const spirit = mk('Test Spirit', 'Creature — Spirit', '{1}{W}', 'Flying', '1/1', 2);
    const gitrog = mk('Test Gitrog', 'Legendary Creature — Frog Horror', '{3}{B}{G}', 'Deathtouch\nAt the beginning of your upkeep, sacrifice Test Gitrog unless you sacrifice a land.\nYou may play an additional land on each of your turns.\nWhenever one or more land cards are put into your graveyard from anywhere, draw a card.', '6/6', 5);
    const hail = mk('Test Hailfire', 'Sorcery', '{X}{B}{B}', 'Repeat the following process X times. Each opponent loses 3 life unless that player sacrifices a nonland permanent of their choice or discards a card.', '', 2);
    const quand = mk('Test Quandary', 'Enchantment', '{3}{B}{B}', 'Whenever an opponent casts a spell, that player loses 5 life unless they discard a card.', '', 5);
    const thirst = mk('Test Thirst', 'Instant', '{2}{U}', 'Draw three cards. Then discard two cards unless you discard an artifact card.', '', 3);
    const court = mk('Test Court', 'Enchantment', '{2}{B}{B}', 'When this enchantment enters, you become the monarch.\nAt the beginning of your upkeep, each opponent loses 3 life unless they discard a card. If you\'re the monarch, instead each opponent loses 6 life unless they discard two cards.', '', 4);
    const mogis = mk('Test Mogis', 'Legendary Enchantment — God', '{2}{B}{R}', 'Indestructible\nAt the beginning of each opponent\'s upkeep, Test Mogis deals 2 damage to that player unless they sacrifice a creature of their choice.', '', 4);
    const karoo = mk('Test Karoo', 'Land', '', 'This land enters tapped.\nWhen this land enters, sacrifice it unless you return an untapped Plains you control to its owner\'s hand.\n{T}: Add {C}{W}.', '', 0);
    const quick = mk('Test Quickling', 'Creature — Faerie Rogue', '{1}{U}', 'Flash\nFlying\nWhen this creature enters, sacrifice it unless you return another creature you control to its owner\'s hand.', '2/2', 2);
    const chart = mk('Test Course', 'Sorcery', '{1}{U}', 'Draw two cards. Then discard a card unless you attacked this turn.', '', 2);
    const lantern = mk('Test Lantern', 'Legendary Artifact', '{3}{B}', '{T}: Target player loses 3 life unless they sacrifice a nonland permanent of their choice or discard a card.\n{3}{B}: Untap Test Lantern.', '', 4);
    const fumi = mk('Test Fumigate', 'Sorcery', '{3}{W}{W}', 'Destroy all creatures. You gain 1 life for each creature destroyed this way.', '', 5);
    const march = mk('Test March', 'Sorcery', '{4}{W}', 'Destroy all creatures. They can\'t be regenerated. For each creature destroyed this way, its controller creates a 1/1 white Spirit creature token with flying.', '', 5);
    const swine = mk('Test Swine', 'Sorcery', '{4}{U}{U}', 'Exile all creatures. For each creature exiled this way, its controller creates a 2/2 green Boar creature token.', '', 6);
    const bane = mk('Test Bane', 'Creature — Elemental', '{4}{G}{G}', 'When this creature enters, destroy all artifacts and enchantments. Put a +1/+1 counter on this creature for each permanent destroyed this way.', '2/2', 6);
    const rebirth = mk('Test Rebirth', 'Sorcery', '{4}{W}{W}', 'Destroy all creatures, then create an X/X colorless Phyrexian Horror artifact creature token, where X is the number of creatures destroyed this way.', '', 6);
    const culling = mk('Test Culling', 'Sorcery', '{2}{B}{G}', 'Destroy each nonland permanent with mana value 2 or less. Add {B} or {G} for each permanent destroyed this way.', '', 4);
    const syphon = mk('Test Syphon', 'Sorcery', '{4}{B}', 'Each other player sacrifices a creature of their choice. You create a 2/2 black Zombie creature token for each creature sacrificed this way.', '', 5);
    const krenko = mk('Test Kingpin', 'Legendary Creature — Goblin', '{2}{R}', 'Whenever Test Kingpin attacks, put a +1/+1 counter on it, then create a number of 1/1 red Goblin creature tokens equal to Test Kingpin\'s power.', '1/2', 3);
    const gnaw = mk('Test Gnawbone', 'Legendary Creature — Dragon', '{5}{G}{G}', 'Flying\nWhenever a Dragon you control deals combat damage to a player, create that many Treasure tokens.', '7/7', 7);
    const sick = mk('Test Sickness', 'Legendary Creature — Elder Dinosaur', '{4}{R}{G}', 'Trample\nWhenever Test Sickness deals combat damage to a player, they get that many poison counters.', '3/3', 6);
    const ruin = mk('Test Ruin', 'Land', '', '{T}: Add {C}.\n{2}, {T}, Sacrifice this land: Destroy target nonbasic land an opponent controls. Each player searches their library for a basic land card, puts it onto the battlefield, then shuffles.', '', 0);
    const archon = mk('Test Archon', 'Creature — Archon', '{6}{B}{B}', 'Flying\nWhenever this creature enters or attacks, target opponent sacrifices a creature or planeswalker of their choice, discards a card, and loses 3 life. You draw a card and gain 3 life.', '6/6', 8);
    const peek = mk('Test Kindness', 'Instant', '{U}', 'You draw a card and target opponent may draw a card.', '', 1);
    const gift = mk('Test Gift', 'Sorcery', '{U}', 'Each player may draw a card.', '', 1);
    const urza = mk('Test Artificer', 'Legendary Creature — Human Artificer', '{2}{U}{U}', '{5}: Shuffle your library, then exile the top card. Until end of turn, you may play that card without paying its mana cost.', '1/4', 4);
    const maze = mk('Test Maze', 'Land', '', '{T}: Untap target attacking creature. Prevent all combat damage that would be dealt to and dealt by that creature this turn.', '', 0);
    const recon = mk('Test Recon', 'Enchantment', '{W}', '{0}: Remove target attacking creature you control from combat and untap it.', '', 1);
    const dust = mk('Test Dust', 'Kindred Sorcery — Eldrazi', '{7}', 'Each player sacrifices all permanents they control that are one or more colors.', '', 7);
    const ents = mk('Test Ents', 'Sorcery', '{6}{G}{G}', 'This spell can\'t be countered.\nDraw cards equal to the greatest toughness among creatures you control, then put any number of creature cards from your hand onto the battlefield.', '', 8);
    const bearcall = mk('Test Bearcall', 'Sorcery', '{3}{G}', 'Search your library for any number of Bear cards, put them onto the battlefield, then shuffle.', '', 4);
    const taru = mk('Test Taru', 'Legendary Creature — Dwarf Advisor', '{1}{W}', 'Whenever an opponent draws a card, if it isn\'t that player\'s turn, create a tapped Treasure token. This ability triggers only once each turn.', '0/3', 2);
    const flux = mk('Test Flux', 'Instant', '{U}', 'Exile target creature you control, then return that card to the battlefield under its owner\'s control. If it\'s a Spirit, put a +1/+1 counter on it.', '', 1);
    const mirror = mk('Test Mirrorwing', 'Sorcery', '{2}{U}', 'Create a token that\'s a copy of target creature you control, except the token has flying and it isn\'t legendary.', '', 3);
    const shark = mk('Test Typhoon', 'Enchantment', '{5}{U}', 'Whenever you cast a noncreature spell, you gain 1 life.\nCycling {X}{1}{U} ({X}{1}{U}, Discard this card: Draw a card.)\nWhen you cycle this card, create an X/X blue Shark creature token with flying.', '', 6);
    const all = [land, bear, beast, relic, shock, plains, spirit, gitrog, hail, quand, thirst, court, mogis, karoo, quick, chart, lantern, fumi, march, swine, bane, rebirth, culling, syphon, krenko, gnaw, sick, ruin, archon, peek, gift, urza, maze, recon, dust, ents, bearcall, taru, flux, mirror, shark];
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
    const choose = re => { optPick = (t2, opts) => { const i = opts.findIndex(o => re.test(o)); return i < 0 ? 0 : i; }; };
    const attack = async (a, p, d) => { G.phase = 'attack'; await toggleAttack(a, p, d); await combat(); await drain(); };
    const bf = p => P(p).z.battlefield;
    const lands = p => bf(p).filter(q => /\bLand\b/.test(q.card.type)).length;
    const enter = async (c, p = 0) => { const g0 = give(c, p); moveInst(g0.uid, p, 'battlefield'); await wait(40); await drain(); return g0; };
    const pickCards0 = pickCards;
    let a, t, n0, g, g2, z, k, l2;

    for (const c of [gitrog, hail, quand, thirst, court, mogis, karoo, quick, chart, lantern, fumi, march, swine, bane, rebirth, culling, syphon, krenko, gnaw, sick, ruin, archon, peek, gift, urza, maze, recon, dust, ents, bearcall, taru, flux, mirror, shark])
      ok(`${c.name}: no line is left unread`, !unread(c), unread(c));

    // ---------- The Gitrog Monster: "sacrifice ~ unless you sacrifice a land" ----------
    start(); a = put(gitrog, 0); put(land, 0); put(land, 0); choose(/sacrifice a land/i); h = hand(0); await round();
    ok('The Gitrog Monster: a land is sacrificed at upkeep and it stays; the land going to the graveyard draws a card', where(a) === 'battlefield' && lands(0) === 1 && P(0).z.graveyard.length === 1 && hand(0) === h + 2 && !said(/by hand/i), `${where(a)} lands ${lands(0)} gy ${P(0).z.graveyard.length} hand ${hand(0) - h} ${tail(8)}`);
    choose(/: no$/i); await round();
    ok('…the price refused: it is sacrificed', where(a) === 'graveyard' && lands(0) === 1, `${where(a)} lands ${lands(0)} ${tail()}`);
    start(); a = put(gitrog, 0); optPick = 0; asked = []; await round();
    ok('…with no land to give it is sacrificed, and nothing is asked', where(a) === 'graveyard' && !asked.some(q => /Gitrog/.test(q)), `${where(a)} ${asked.join(' ## ')}`);

    // ---------- Torment of Hailfire ----------
    start(3); b = put(bear, 1); g = give(land, 1); text = '3';
    optPick = (t2, opts) => { let i = opts.findIndex(o => /sacrifice a nonland/.test(o)); if (i < 0) i = opts.findIndex(o => /discard a card/.test(o)); return i < 0 ? 0 : i; };
    await cast(hail, 0, 'BBCCC'); await drain();
    ok('Torment of Hailfire (X=3): a player gives up a permanent, then a card, then 3 life; one with nothing loses 9', where(b) === 'graveyard' && where(g) === 'graveyard' && P(1).life === 37 && P(2).life === 31 && P(0).life === 40 && !said(/by hand/i), `${where(b)} ${where(g)} ${P(1).life} ${P(2).life} ${tail(10)}`);
    start(3); b = put(bear, 1); g = give(land, 1); text = '2'; choose(/: no$/i); await cast(hail, 0, 'BBCC'); await drain();
    ok('…everyone refuses: 6 life each, nothing given up', where(b) === 'battlefield' && where(g) === 'hand' && P(1).life === 34 && P(2).life === 34, `${P(1).life} ${P(2).life} ${tail()}`);
    text = '0';

    // ---------- Painful Quandary ----------
    start(); put(quand, 0); want = [{ p: 0 }]; optPick = 0; await cast(shock, 1, 'R'); await drain();
    ok('Painful Quandary: no card to discard — 5 life', P(1).life === 35 && P(0).life === 38, `${P(1).life} ${P(0).life} ${tail()}`);
    g = give(land, 1); want = [{ p: 0 }]; choose(/discard a card/i); await cast(shock, 1, 'R'); await drain();
    ok('…a card discarded instead: no life lost', P(1).life === 35 && where(g) === 'graveyard', `${P(1).life} ${where(g)} ${tail()}`);
    g = give(land, 1); want = [{ p: 0 }]; choose(/: no$/i); await cast(shock, 1, 'R'); await drain();
    ok('…or the card kept and 5 life lost', P(1).life === 30 && where(g) === 'hand', `${P(1).life} ${where(g)} ${tail()}`);

    // ---------- Thirst for Knowledge ----------
    start(); g = give(relic, 0); choose(/discard an artifact card/i); await cast(thirst, 0, 'UCC'); await drain();
    ok('Thirst for Knowledge: an artifact card discarded in place of two cards', hand(0) === 3 && where(g) === 'graveyard', `${hand(0)} ${where(g)} ${tail()}`);
    start(); optPick = 0; await cast(thirst, 0, 'UCC'); await drain();
    ok('…with no artifact card, two cards are discarded', hand(0) === 1 && P(0).z.graveyard.length === 3, `${hand(0)} ${P(0).z.graveyard.length} ${tail()}`);

    // ---------- Court of Ambition ----------
    start(); a = put(court, 0); g = give(land, 1); choose(/discard a card/i); await round();
    ok('Court of Ambition, not the monarch: each opponent loses 3 life unless they discard a card', P(1).life === 40 && where(g) === 'graveyard', `${P(1).life} ${where(g)} ${tail(8)}`);
    G.monarch = 0; P(1).z.hand.length = 0; choose(/discard/i); l = P(1).life; await round();      // Bob draws one card on his turn
    ok('…the monarch: 6 life unless they discard two cards — with one card that can\'t be paid', P(1).life === l - 6 && hand(1) === 1, `${P(1).life - l} ${hand(1)} ${tail(8)}`);
    choose(/discard two cards/i); many = [0, 1]; l = P(1).life; await round(); many = [];
    ok('…two cards discarded: no life lost', P(1).life === l && hand(1) === 0, `${P(1).life - l} ${hand(1)} ${tail(8)}`);

    // ---------- Mogis, God of Slaughter ----------
    start(); put(mogis, 0); b = put(bear, 1); choose(/sacrifice a creature/i); await turn(); await toMain();
    ok('Mogis: a creature sacrificed at the opponent\'s upkeep, no damage', where(b) === 'graveyard' && P(1).life === 40, `${where(b)} ${P(1).life} ${tail(8)}`);
    await round();
    ok('…with no creature: 2 damage', P(1).life === 38, `${P(1).life} ${tail(8)}`);

    // ---------- Karoo ----------
    start(); g = put(plains, 0); choose(/return an untapped Plains/i); a = give(karoo, 0); await play(a, ''); await drain();
    ok('Karoo: an untapped Plains returned to hand and it stays', where(a) === 'battlefield' && where(g) === 'hand', `${where(a)} ${where(g)} ${tail()}`);
    start(); optPick = 0; a = give(karoo, 0); await play(a, ''); await drain();
    ok('…with no Plains it is sacrificed', where(a) === 'graveyard', `${where(a)} ${tail()}`);
    start(); g = put(plains, 0, { tapped: true }); optPick = 0; a = give(karoo, 0); await play(a, ''); await drain();
    ok('…a tapped Plains does not count', where(a) === 'graveyard' && where(g) === 'battlefield', `${where(a)} ${where(g)} ${tail()}`);

    // ---------- Quickling ----------
    start(); b = put(bear, 0); choose(/return another creature/i); a = await cast(quick, 0, 'UC'); await drain();
    ok('Quickling: another creature returned to hand and it stays', where(a) === 'battlefield' && where(b) === 'hand', `${where(a)} ${where(b)} ${tail()}`);
    start(); optPick = 0; a = await cast(quick, 0, 'UC'); await drain();
    ok('…alone it is sacrificed (it can\'t return itself)', where(a) === 'graveyard', `${where(a)} ${tail()}`);

    // ---------- Chart a Course: "unless you attacked this turn" ----------
    start(); optPick = 0; await cast(chart, 0, 'UC'); await drain();
    ok('Chart a Course: without an attack a card is discarded', hand(0) === 1, `${hand(0)} ${tail()}`);
    start(); b = put(bear, 0); await attack(b, 0, 1); await cast(chart, 0, 'UC'); await drain();
    ok('…after attacking nothing is discarded', hand(0) === 2 && P(1).life === 38, `${hand(0)} ${P(1).life} ${phase()} ${tail()}`);

    // ---------- Tergrid's Lantern ----------
    start(); a = put(lantern, 0); b = put(bear, 1); g = give(land, 1); want = [{ p: 1 }]; choose(/discard a card/i); await use(a, /loses 3 life/i, ''); await drain();
    ok('Tergrid\'s Lantern: the target discards a card, keeps the creature and the life', where(g) === 'graveyard' && where(b) === 'battlefield' && P(1).life === 40, `${where(g)} ${where(b)} ${P(1).life} ${tail()}`);

    // ---------- "…for each creature destroyed this way" ----------
    start(); put(bear, 0); put(bear, 0); put(beast, 1); put(relic, 1); await cast(fumi, 0, 'WWCCC'); await drain();
    ok('Fumigate: 1 life for each creature destroyed', P(0).life === 43 && !bf(0).length && bf(1).length === 1, `${P(0).life} ${bf(0).length} ${bf(1).length} ${tail()}`);
    start(); put(bear, 0); put(bear, 0); put(beast, 1); await cast(march, 0, 'WCCCC'); await drain();
    ok('March of Souls: a Spirit for each creature destroyed, to its controller', toks(0, /Spirit/).length === 2 && toks(1, /Spirit/).length === 1 && bf(0).length === 2 && bf(1).length === 1 && kws(toks(1, /Spirit/)[0], 1).has('flying'), `${toks(0, /Spirit/).length} ${toks(1, /Spirit/).length} ${tail()}`);
    start(); put(bear, 0); put(beast, 1); put(beast, 1); await cast(swine, 0, 'UUCCCC'); await drain();
    ok('Curse of the Swine-style: a Boar for each creature exiled, to its controller', toks(0, /Boar/).length === 1 && toks(1, /Boar/).length === 2 && P(1).z.exile.length === 2 && pt(toks(1, /Boar/)[0], 1).join('/') === '2/2', `${toks(0, /Boar/).length} ${toks(1, /Boar/).length} ${P(1).z.exile.length} ${tail()}`);
    start(); put(relic, 0); put(relic, 1); put(quand, 1); put(bear, 1); a = await cast(bane, 0, 'GGCCCC'); await drain();
    ok('Bane of Progress: a +1/+1 counter for each permanent destroyed', where(a) === 'battlefield' && (a.counters['+1/+1'] || 0) === 3 && bf(1).length === 1, `${JSON.stringify(a.counters)} ${bf(1).length} ${tail()}`);
    start(); put(bear, 0); put(beast, 1); put(beast, 1); await cast(rebirth, 0, 'WWCCCC'); await drain(); t = toks(0, /Horror/)[0];
    ok('Phyrexian Rebirth: an X/X token, X the creatures destroyed', !!t && pt(t, 0).join('/') === '3/3' && /Artifact/.test(t.card.type) && bf(1).length === 0, `${t && pt(t, 0).join('/')} ${t && t.card.type} ${tail()}`);
    start(); await cast(rebirth, 0, 'WWCCCC'); await drain();
    ok('…nothing destroyed: the 0/0 token dies at once', !toks(0, /Horror/).length, `${toks(0, /Horror/).length} ${tail()}`);
    start(); put(relic, 0); put(bear, 0); put(beast, 1); put(relic, 1); optPick = 0; g = give(culling, 0); l = await play(g, 'BGCC'); await drain();
    ok('Culling Ritual: mana for each permanent destroyed', l === 3 && bf(0).length === 0 && bf(1).length === 1, `${l} ${bf(0).length} ${bf(1).length} ${tail()}`);
    start(3); b = put(bear, 0); put(bear, 1); put(beast, 2); optPick = 0; await cast(syphon, 0, 'BCCCC'); await drain();
    ok('Syphon Flesh: a Zombie for each creature sacrificed by the others', toks(0, /Zombie/).length === 2 && where(b) === 'battlefield' && !bf(1).length && !bf(2).length, `${toks(0, /Zombie/).length} ${where(b)} ${bf(1).length} ${bf(2).length} ${tail()}`);

    // ---------- "a number of … equal to", "that many" ----------
    start(); a = put(krenko, 0); await attack(a, 0, 1);
    ok('Krenko, Tin Street Kingpin: a counter, then Goblins equal to its power', (a.counters['+1/+1'] || 0) === 1 && toks(0, /Goblin/).length === 2 && P(1).life === 38, `${JSON.stringify(a.counters)} ${toks(0, /Goblin/).length} ${P(1).life} ${tail()}`);
    start(); a = put(gnaw, 0); await attack(a, 0, 1);
    ok('Old Gnawbone: that many Treasure tokens', toks(0, /Treasure/).length === 7 && P(1).life === 33, `${toks(0, /Treasure/).length} ${P(1).life} ${tail()}`);
    start(); a = put(sick, 0); await attack(a, 0, 1);
    ok('Etali, Primal Sickness: that many poison counters', (P(1).poison || 0) === 3 && P(1).life === 37 && !(P(0).poison > 0), `${P(1).poison} ${P(1).life} ${tail()}`);

    // ---------- what a player is told to do ----------
    start(); a = put(ruin, 0); g = put(maze, 1); want = [g]; optPick = 0; n0 = P(0).z.library.length; await use(a, /Destroy target nonbasic/i, 'CC'); await drain();
    ok('Field of Ruin: the land is destroyed and each player fetches a basic land', where(g) === 'graveyard' && where(a) === 'graveyard' && lands(0) === 1 && lands(1) === 1 && P(0).z.library.length === n0 - 1 && !said(/by hand/i), `${where(g)} ${where(a)} ${lands(0)} ${lands(1)} ${tail(8)}`);
    start(); b = put(bear, 1); g = give(land, 1); want = [{ p: 1 }]; optPick = 0; h = hand(0); a = await enter(archon, 0);
    ok('Archon of Cruelty: the opponent sacrifices, discards and loses 3 life; you draw and gain 3', where(b) === 'graveyard' && where(g) === 'graveyard' && P(1).life === 37 && P(0).life === 43 && hand(0) === h + 1 && !said(/by hand/i), `${where(b)} ${where(g)} ${P(1).life} ${P(0).life} ${hand(0) - h} ${tail(8)}`);
    start(); want = [{ p: 1 }]; yes = true; h = hand(1); await cast(peek, 0, 'U'); await drain();
    ok('"Target opponent may draw a card": they do', hand(0) === 1 && hand(1) === h + 1, `${hand(0)} ${hand(1) - h} ${tail()}`);
    start(); want = [{ p: 1 }]; yes = false; h = hand(1); await cast(peek, 0, 'U'); await drain(); yes = true;
    ok('…or they don\'t', hand(0) === 1 && hand(1) === h, `${hand(0)} ${hand(1) - h} ${tail()}`);
    start(3); yes = m0 => !/Bob/.test(m0); await cast(gift, 0, 'U'); await drain(); yes = true;
    ok('"Each player may draw a card": each chooses', hand(0) === 1 && hand(1) === 0 && hand(2) === 1, `${hand(0)} ${hand(1)} ${hand(2)} ${tail()}`);

    // ---------- Urza, Lord High Artificer ----------
    start(); a = put(urza, 0); P(0).z.library.length = 0; give(beast, 0, 'library'); give(beast, 0, 'library'); give(beast, 0, 'library'); await use(a, /Shuffle your library/i, 'CCCCC'); await drain();
    g = P(0).z.exile[0];
    ok('Urza: the top card is exiled and may be played for nothing', !!g && mayPlay(g, 0) && g.mp.free === 1 && P(0).z.library.length === 2 && !said(/by hand/i), `${g && JSON.stringify(g.mp)} ${P(0).z.library.length} ${tail()}`);
    if (g) { await play(g, ''); await drain(); }
    ok('…and it is cast without mana', !!g && where(g) === 'battlefield', `${g && where(g)} ${tail()}`);

    // ---------- Maze of Ith, Reconnaissance ----------
    start(); a = put(beast, 0); g = put(maze, 1); G.phase = 'attack'; await toggleAttack(a, 0, 1); await wait(40); k = a.tapped; want = [a]; await use(g, /Untap target attacking/i, ''); await drain(); t = !a.tapped; await combat(); await drain();
    ok('Maze of Ith: the attacker is untapped and deals no combat damage', t && P(1).life === 40, `tappedBefore ${k} untapped ${t} ${P(1).life} ${tail(8)}`);
    start(); a = put(beast, 0); b = put(beast, 1); g = put(maze, 0); G.phase = 'attack'; await toggleAttack(a, 0, 1); await wait(40); want = [a]; await use(g, /Untap target attacking/i, ''); await drain();
    nextPhase(); await settle(); if (phase() === 'block') b.blk = a.uid; z = `${phase()} ${b.blk === a.uid}`; await combat(); await drain();
    ok('…and takes none from a blocker', where(a) === 'battlefield' && where(b) === 'battlefield' && !(a.dmg > 0) && !(b.dmg > 0), `blk ${z} ${a.dmg} ${b.dmg} ${phase()} ${tail(8)}`);
    start(); a = put(beast, 0); g = put(recon, 0); G.phase = 'attack'; await toggleAttack(a, 0, 1); await wait(40); want = [a]; await use(g, /Remove target attacking/i, ''); await drain(); t = a.atkP == null && !a.tapped; await combat(); await drain();
    ok('Reconnaissance: the attacker leaves combat untapped and deals no damage', t && P(1).life === 40, `${a.atkP} ${a.tapped} ${P(1).life} ${tail()}`);

    // ---------- All Is Dust ----------
    start(); b = put(bear, 0); g = put(relic, 0); put(land, 0); g2 = put(beast, 1); z = put(quand, 1); k = put(relic, 1); await cast(dust, 0, 'CCCCCCC'); await drain();
    ok('All Is Dust: coloured permanents are sacrificed, colourless ones stay', where(b) === 'graveyard' && where(g2) === 'graveyard' && where(z) === 'graveyard' && where(g) === 'battlefield' && where(k) === 'battlefield' && lands(0) === 1, `${where(b)} ${where(g2)} ${where(z)} ${where(g)} ${where(k)} ${tail()}`);

    // ---------- Last March of the Ents, "search for any number" ----------
    start(); put(beast, 0); g = give(bear, 0); g2 = give(bear, 0); z = give(relic, 0); pickCards = async (t2, items) => items.map(i => i.uid); await cast(ents, 0, 'GGCCCCCC'); await drain(); pickCards = pickCards0;
    ok('Last March of the Ents: cards drawn equal to the greatest toughness, then any number of creature cards put onto the battlefield', where(g) === 'battlefield' && where(g2) === 'battlefield' && where(z) === 'hand' && hand(0) === 5, `${where(g)} ${where(g2)} ${where(z)} ${hand(0)} ${tail()}`);
    start(); g = give(bear, 0, 'library'); g2 = give(bear, 0, 'library'); z = give(beast, 0, 'library'); pickCards = async (t2, items) => items.map(i => i.uid); many = [0, 1, 2]; optPick = 0; await cast(bearcall, 0, 'GCCC'); await drain(); pickCards = pickCards0;
    ok('"Search your library for any number of Bear cards": all of them, and only those', where(g) === 'battlefield' && where(g2) === 'battlefield' && where(z) === 'library', `${where(g)} ${where(g2)} ${where(z)} ${asked.slice(-2).join(' ## ').slice(0, 200)} ${tail()}`);

    // ---------- Tataru Taru: "if it isn't that player's turn" ----------
    start(); a = put(taru, 0); want = [{ p: 1 }]; yes = true; await cast(peek, 0, 'U'); await drain();
    ok('Tataru Taru: an opponent draws on your turn — a tapped Treasure', toks(0, /Treasure/).length === 1 && toks(0, /Treasure/)[0].tapped, `${toks(0, /Treasure/).length} ${tail()}`);
    await turn(); await toMain();
    ok('…an opponent draws on their own turn — nothing', toks(0, /Treasure/).length === 1, `${toks(0, /Treasure/).length} ${G.active} ${tail()}`);

    // ---------- Essence Flux: "If it's a Spirit, …" ----------
    start(); a = put(spirit, 0); want = [a]; await cast(flux, 0, 'U'); await drain(); t = bf(0).find(q => q.card.name === 'Test Spirit');
    ok('Essence Flux: a Spirit comes back with a +1/+1 counter', !!t && (t.counters['+1/+1'] || 0) === 1, `${t && JSON.stringify(t.counters)} ${tail()}`);
    start(); a = put(bear, 0); want = [a]; await cast(flux, 0, 'U'); await drain(); t = bf(0).find(q => q.card.name === 'Grizzly Bears');
    ok('…a Bear comes back without one', !!t && !(t.counters['+1/+1'] > 0), `${t && JSON.stringify(t.counters)} ${tail()}`);

    // ---------- "except the token has flying and it isn't legendary" ----------
    start(); a = put(krenko, 0); want = [a]; await cast(mirror, 0, 'UCC'); await drain(); t = toks(0, /Kingpin/)[0];
    ok('A copy "except the token has flying and it isn\'t legendary"', !!t && where(a) === 'battlefield' && kws(t, 0).has('flying') && !/Legendary/.test(typeOf(t)) && !kws(a, 0).has('flying'), `${t && typeOf(t)} ${where(a)} ${tail()}`);

    // ---------- Shark Typhoon: the X it was cycled for ----------
    start(); g = give(shark, 0); text = '3'; r = await use(g, /cycl/i, 'UCCCC'); await drain(); t = toks(0, /Shark/)[0]; text = '0';
    ok('Shark Typhoon cycled for X=3: a 3/3 Shark with flying, and a card', !!t && pt(t, 0).join('/') === '3/3' && kws(t, 0).has('flying') && where(g) === 'graveyard' && hand(0) === 1, `${r} ${t && pt(t, 0).join('/')} ${where(g)} ${hand(0)} ${tail()}`);
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
