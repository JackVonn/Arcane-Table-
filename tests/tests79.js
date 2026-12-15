// Effect sentences on the most-played cards: Craterhoof, Sheoldred, searches into the graveyard, Pyroblast,
// protection from everything, life totals that can't change, Mana Drain, Chaos Warp and three dozen more.
//   bash run.sh tests79.js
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
    const island = mk('Island', 'Basic Land — Island', '', '({T}: Add {U}.)');
    const mountain = mk('Mountain', 'Basic Land — Mountain', '', '({T}: Add {R}.)');
    const forest = mk('Forest', 'Basic Land — Forest', '', '({T}: Add {G}.)');
    const tundra = mk('Test Tundra', 'Land — Plains Island', '', '({T}: Add {W} or {U}.)');
    const tower = mk('Test Tower', 'Land', '', '{T}: Add {C}.');
    const elf = mk('Test Elf', 'Creature — Elf Druid', '{G}', '', '1/1', 1);
    const wurm = mk('Test Wurm', 'Creature — Wurm', '{4}{G}{G}', 'Trample', '6/6', 6);
    const ogre = mk('Test Ogre', 'Creature — Ogre', '{2}{R}', '', '3/3', 3);
    const troll = mk('Test Troll', 'Creature — Troll', '{2}{G}', 'Hexproof, indestructible', '3/3', 3);
    const drake = mk('Test Drake', 'Creature — Drake', '{2}{U}', 'Flying', '2/2', 3);
    const bolt = mk('Test Bolt', 'Instant', '{R}', 'Test Bolt deals 3 damage to any target.', '', 1);
    const murder = mk('Test Murder', 'Instant', '{1}{B}{B}', 'Destroy target creature.', '', 3);
    const ponder = mk('Test Ponder', 'Sorcery', '{U}', 'Draw a card.', '', 1);
    const mox = mk('Test Mox', 'Artifact', '{0}', '{T}: Add {C}.', '', 0);
    const ball = mk('Test Ball', 'Artifact', '{1}', '{T}: Add {C}.', '', 1);
    const gem = mk('Test Gem', 'Artifact', '{3}', '{T}: Add {C}{C}.', '', 3);
    const hoof = mk('Test Hoof', 'Creature — Beast', '{5}{G}{G}{G}', 'Haste\nWhen this creature enters, creatures you control gain trample and get +X/+X until end of turn, where X is the number of creatures you control.', '5/5', 8);
    const stampede = mk('Test Stampede', 'Sorcery', '{3}{G}', 'Until end of turn, creatures you control gain trample and get +X/+X, where X is the greatest power among creatures you control.', '', 4);
    const sheo = mk('Test Sheoldred', 'Legendary Creature — Phyrexian Praetor', '{2}{B}{B}', 'Deathtouch\nWhenever you draw a card, you gain 2 life.\nWhenever an opponent draws a card, they lose 2 life.', '4/5', 4);
    const feast = mk('Test Feaster', 'Creature — Human Knight', '{2}{G}', 'Whenever this creature deals combat damage to a player, that player discards a card and you untap all lands you control.', '2/2', 3);
    const shifter = mk('Test Shifters', 'Sorcery', '{1}{U}', 'Create a 2/2 blue Shapeshifter creature token with changeling.', '', 2);
    const mites = mk('Test Mites', 'Sorcery', '{W}', 'Create a 1/1 colorless Phyrexian Mite artifact creature token with toxic 1.', '', 1);
    const provisioner = mk('Test Provisioner', 'Creature — Elf Citizen', '{2}{G}', 'Landfall — Whenever a land you control enters, create a Food token or a Treasure token.', '3/2', 3);
    const beacon = mk('Test Beacon', 'Land', '', '{T}: Add {C}.\n{T}, Sacrifice this land: Put your commander into your hand from the command zone.');
    const entomb = mk('Test Entomb', 'Instant', '{B}', 'Search your library for a card, put that card into your graveyard, then shuffle.', '', 1);
    const buried = mk('Test Buried', 'Sorcery', '{2}{B}', 'Search your library for up to three creature cards, put them into your graveyard, then shuffle.', '', 3);
    const gamble = mk('Test Gamble', 'Sorcery', '{R}', 'Search your library for a card, put that card into your hand, discard a card at random, then shuffle.', '', 1);
    const landscape = mk('Test Landscape', 'Land', '', 'This land enters tapped.\n{T}: Add {C}.\n{2}, {T}, Sacrifice this land: Search your library for up to two basic land cards that share a land type, put them onto the battlefield tapped, then shuffle.');
    const channel = mk('Test Channel', 'Instant', '{1}{G}', 'Destroy target artifact, enchantment, or nonbasic land an opponent controls. That player may search their library for a land card with a basic land type, put it onto the battlefield, then shuffle.', '', 2);
    const urza = mk('Test Urza', 'Sorcery', '{2}', 'Search your library for an artifact card with mana cost {0} or {1}, put it onto the battlefield, then shuffle.', '', 2);
    const charm = mk('Test Charm', 'Instant', '{B}{R}', 'Each creature deals 1 damage to its controller.', '', 2);
    const pyro = mk('Test Pyro', 'Instant', '{R}', "Counter target spell if it's blue.", '', 1);
    const hydro = mk('Test Hydro', 'Instant', '{U}', "Destroy target permanent if it's red.", '', 1);
    const misstep = mk('Test Misstep', 'Instant', '{U}', 'Counter target spell with mana value 1.', '', 1);
    const ritual = mk('Test Ritual', 'Instant', '{1}{B}', 'Add {B}{B}{B}.\nThreshold — Add {B}{B}{B}{B}{B} instead if there are seven or more cards in your graveyard.', '', 2);
    const ignition = mk('Test Ignition', 'Sorcery', '{3}{R}{R}', 'Target creature you control deals damage equal to its power to each other creature and each opponent.', '', 5);
    const tyrant = mk('Test Tyrant', 'Creature — Dragon', '{4}{R}{R}', 'Flying, trample\nWhenever this creature deals combat damage to a player, gain control of all artifacts that player controls.', '6/5', 6);
    const good = mk('Test Good', 'Enchantment', '{2}{G}{G}', "Sacrifice a creature: Draw cards equal to the sacrificed creature's power, then discard three cards.", '', 4);
    const restoration = mk('Test Restoration', 'Sorcery', '{4}{U}{U}{U}', 'Draw cards equal to the number of cards in your hand plus one. You have no maximum hand size for the rest of the game.', '', 7);
    const plague = mk('Test Plaguecrafter', 'Creature — Human Shaman', '{2}{B}', "When this creature enters, each player sacrifices a creature or planeswalker of their choice. Each player who can't discards a card.", '3/2', 3);
    const tribute = mk('Test Tribute', 'Enchantment', '{G}{G}{G}', 'Whenever a creature you control enters, draw a card if its power is 3 or greater. Otherwise, put two +1/+1 counters on it.', '', 3);
    const six = mk('Test Six', 'Creature — Treefolk', '{2}{G}', 'Reach\nWhenever this creature attacks, mill three cards. You may put a land card from among them into your hand.', '2/4', 3);
    const flicker = mk('Test Flicker', 'Instant', '{2}{U}', 'Exile two target artifacts, creatures, and/or lands you control, then return those cards to the battlefield under your control.', '', 3);
    const storm = mk('Test Stormslayer', 'Sorcery', '{3}{W}', 'Put a +1/+1 counter on each creature you control. Those creatures gain flying until your next turn.', '', 4);
    const copper = mk('Test Copper', 'Creature — Elder Dragon', '{4}{R}{R}', 'Flying\nWhenever this creature deals combat damage to a player, roll a d20. You create a number of Treasure tokens equal to the result.', '6/5', 6);
    const awaken = mk('Test Awakening', 'Instant', '{2}{R}', 'Put any number of cards from your hand on the bottom of your library, then draw that many cards plus one.', '', 3);
    const denial = mk('Test Denial', 'Instant', '{1}{U}', "Counter target spell. Its controller may draw up to two cards at the beginning of the next turn's upkeep.\nYou draw a card at the beginning of the next turn's upkeep.", '', 2);
    const drain = mk('Test Drain', 'Instant', '{U}{U}', "Counter target spell. At the beginning of your next main phase, add an amount of {C} equal to that spell's mana value.", '', 2);
    const warp = mk('Test Warp', 'Instant', '{2}{R}', "The owner of target permanent shuffles it into their library, then reveals the top card of their library. If it's a permanent card, they put it onto the battlefield.", '', 3);
    const spear = mk('Test Spear', 'Artifact', '{1}', '{1}: Permanents your opponents control lose hexproof and indestructible until end of turn.', '', 1);
    const rebirth = mk('Test Rebirth', 'Instant', '{B}', `Choose target creature. You lose 2 life. Until end of turn, that creature gains "When this creature dies, return it to the battlefield tapped under its owner's control."`, '', 1);
    const malice = mk('Test Malice', 'Instant', '{B}', `Until end of turn, target creature gains "When this creature dies, return it to the battlefield tapped under its owner's control with a +1/+1 counter on it."`, '', 1);
    const truce = mk('Test Truce', 'Instant', '{1}{W}', 'You and permanents you control gain hexproof until end of turn.', '', 2);
    const veil = mk('Test Veil', 'Instant', '{G}', "Draw a card if an opponent has cast a blue or black spell this turn. Spells you control can't be countered this turn. You and permanents you control gain hexproof from blue and from black until end of turn.", '', 1);
    const tprot = mk('Test Teferi', 'Instant', '{2}{W}', "Until your next turn, your life total can't change and you gain protection from everything. All permanents you control phase out. (While they're phased out, they're treated as though they don't exist. They phase in before you untap during your untap step.)\nExile Test Teferi.", '', 3);
    const flare = mk('Test Flare', 'Instant', '{W}{W}', "Until end of turn, your life total can't change, and permanents you control gain hexproof and indestructible.", '', 2);
    const evolution = mk('Test Evolution', 'Sorcery', '{1}{G}{G}', "As an additional cost to cast this spell, sacrifice a creature.\nSearch your library for a creature card with mana value X or less, where X is 2 plus the sacrificed creature's mana value. Put that card onto the battlefield, then shuffle. Exile Test Evolution.", '', 3);
    const finale = mk('Test Finale', 'Sorcery', '{X}{G}{G}', 'Search your library and/or graveyard for a creature card with mana value X or less and put it onto the battlefield. If you search your library this way, shuffle. If X is 10 or more, creatures you control get +X/+X and gain haste until end of turn.', '', 2);
    const druid = mk('Test Druid Charm', 'Instant', '{G}{G}{G}', "Search your library for a creature or land card and reveal it. Put it onto the battlefield tapped if it's a land card. Otherwise, put it into your hand. Then shuffle.", '', 3);
    const overlook = mk('Test Overlook', 'Land', '', 'When this land enters, sacrifice it. When you do, search your library for a basic Mountain or Forest card, put it onto the battlefield tapped, then shuffle and you gain 1 life.');
    const anger = mk('Test Anger', 'Creature — Incarnation', '{3}{R}', 'Haste\nAs long as this card is in your graveyard and you control a Mountain, creatures you control have haste.\nWhen this creature dies, you may shuffle it into its owner\'s library.', '2/2', 4);
    const bowmasters = mk('Test Bowmasters', 'Creature — Orc Archer', '{1}{B}', 'Flash\nWhen this creature enters and whenever an opponent draws a card except the first one they draw in each of their draw steps, this creature deals 1 damage to any target.', '1/1', 2);
    const ring = mk('Test Ring', 'Legendary Artifact', '{4}', 'Indestructible\nWhen Test Ring enters, if you cast it, you gain protection from everything until your next turn.\nAt the beginning of your upkeep, you lose 1 life for each burden counter on Test Ring.\n{T}: Put a burden counter on Test Ring, then draw a card for each burden counter on Test Ring.', '', 4);
    const field = mk('Test Field', 'Land', '', 'This land enters tapped.\n{T}: Add {C}.\nWhenever this land or another land you control enters, if you control seven or more lands with different names, create a 2/2 black Zombie creature token.');
    const project = mk('Test Project', 'Enchantment', '{3}{G}', "Whenever a nontoken creature you control enters, if it doesn't have the same name as another creature you control or a creature card in your graveyard, draw a card.", '', 4);
    const pod = mk('Test Pod', 'Artifact', '{3}{G}', "{1}{G}, {T}, Sacrifice a creature: Search your library for a creature card with mana value equal to 1 plus the sacrificed creature's mana value, put that card onto the battlefield, then shuffle. Activate only as a sorcery.", '', 4);
    const sentinel = mk('Test Sentinel', 'Artifact Creature — Human Soldier', '{W}', "Whenever an opponent casts their first noncreature spell each turn, draw a card unless that player pays {X}, where X is this creature's power.", '1/1', 1);
    const wrath = mk('Test Damnation', 'Sorcery', '{2}{B}{B}', "Destroy all creatures. Creatures destroyed this way can't be regenerated.", '', 4);
    const maze = mk('Test Pin', 'Instant', '{1}{W}', "One or two target creatures can't block this turn.", '', 2);
    const rite = mk('Test Rite', 'Sorcery', '{R}', 'Add {R}{R}, then add {R} for each card named Test Rite in each graveyard.', '', 1);
    const call = mk('Test Call', 'Instant', '{2}{G}', 'Draw a card for each creature you control with a +1/+1 counter on it. Those creatures gain indestructible until end of turn.', '', 3);
    const blockers = mk('Test Mite Maker', 'Sorcery', '{W}', 'Create a 1/1 colorless Phyrexian Mite artifact creature token with toxic 1 and "This token can\'t block."', '', 1);
    const mastery = mk('Test Mastery', 'Sorcery', '{2}{U}', 'Draw two cards. Exile Test Mastery.', '', 3);
    const cmdr = mk('Test General', 'Legendary Creature — Human Soldier', '{2}{W}', 'Vigilance', '3/3', 3);
    const all = [land, bear, beast, relic, shock, island, mountain, forest, tundra, tower, elf, wurm, ogre, troll, drake, bolt, murder, ponder, mox, ball, gem, hoof, stampede, sheo, feast, shifter, mites, provisioner, beacon, entomb, buried, gamble, landscape, channel, urza, charm, pyro, hydro, misstep, ritual, ignition, tyrant, good, restoration, plague, tribute, six, flicker, storm, copper, awaken, denial, drain, warp, spear, rebirth, malice, truce, veil, tprot, flare, evolution, finale, druid, overlook, anger, bowmasters, ring, field, project, pod, sentinel, wrath, maze, rite, call, blockers, mastery, cmdr];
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
    const names = (p, zone) => P(p).z[zone].map(q => q.card.name);
    const man = t => effectProgram(t).steps.filter(st => st.op === 'manual').map(st => st.text).join(' | ');
    const manC = c => /Instant|Sorcery/.test(c.type) ? man(c.text.replace(/\([^)]*\)/g, '').split(c.name).join('~')) : [...abilitiesOf(c).map(z => man(z.effect || '')), ...trigLines(c).map(l => { const m = l.match(/^(?:when(?:ever)?|at) [^,]+, (.+)$/i); return m ? man(m[1].replace(/ unless that player pays \{X\}.*$/i, '')) : ''; })].filter(Boolean).join(' | ');
    const choose = re => { optPick = (t2, opts) => { const i = opts.findIndex(o => re.test(o)); return i < 0 ? 0 : i; }; };
    const offered = re => asked.filter(q => re.test(q)).join(' ## ');
    const said = re => G.log.some(e => re.test(e.msg));
    const tail = (n = 6) => G.log.slice(-n).map(e => e.msg).join(' | ');
    const onStack = async (c, p, pool, tgs) => { const z = give(c, p); P(p).pool = null; mana(p, pool); want = tgs || []; await playCard(findInst(z.uid)); await wait(40); return z; };
    const clear = () => { P(0).pool = null; P(1).pool = null; };
    const pw = q => pt(q, findInst(q.uid).p).join('/');
    const K = q => [...kws(q, findInst(q.uid).p)];
    const toks = (p, re) => P(p).z.battlefield.filter(q => q.token && re.test(q.card.name + ' ' + q.card.type));
    const attack = async (a, p, d) => { G.phase = 'attack'; await toggleAttack(a, p, d); await combat(); await settle(); };
    let a, t, n0, g1, g2, g3, z;

    for (const c of [hoof, stampede, sheo, feast, shifter, mites, provisioner, beacon, entomb, buried, gamble, landscape, channel, urza, charm, pyro, hydro, misstep, ritual, ignition, tyrant, good, restoration, plague, tribute, six, flicker, storm, copper, awaken, denial, drain, warp, spear, rebirth, malice, truce, veil, tprot, flare, evolution, finale, druid, overlook, anger, bowmasters, ring, field, project, pod, sentinel, wrath, maze, rite, call, blockers, mastery])
      ok(`${c.name}: nothing is left to the players`, !manC(c) && !unread(c), manC(c) + ' / ' + unread(c));

    // ---------- Craterhoof Behemoth, Overwhelming Stampede ----------
    start(); a = put(bear, 0); b = put(elf, 0); x = await cast(hoof, 0, 'GGGCCCCC');
    ok('Craterhoof: three creatures, so each gets +3/+3 and trample', pw(a) === '5/5' && pw(b) === '4/4' && pw(x) === '8/8' && K(a).includes('trample') && K(b).includes('trample'), `${pw(a)} ${pw(b)} ${pw(x)} ${K(a)}`);
    start(); a = put(bear, 0); b = put(wurm, 0); await cast(stampede, 0, 'GCCC');
    ok('Overwhelming Stampede: +X/+X for the greatest power, and trample', pw(a) === '8/8' && pw(b) === '12/12' && K(a).includes('trample'), `${pw(a)} ${pw(b)} ${K(a)}`);

    // ---------- "they lose 2 life", "…and you untap all lands you control" ----------
    start(); lib(0); lib(1); a = put(sheo, 0); l = P(1).life; h = P(0).life; draw(1, 1); await settle();
    ok('Sheoldred: an opponent who draws a card loses 2 life', P(1).life === l - 2 && P(0).life === h, `${P(1).life - l} ${P(0).life - h} ${tail()}`);
    draw(0, 2); await settle();
    ok('…and her controller gains 2 for each card they draw', P(0).life === h + 4 && P(1).life === l - 2, `${P(0).life - h} ${P(1).life - l}`);
    start(); a = put(feast, 0); g1 = put(forest, 0, { tapped: true }); g2 = put(mountain, 0, { tapped: true }); z = give(bear, 1); await attack(a, 0, 1);
    ok('Sword of Feast and Famine\'s sentence: that player discards, and the attacker\'s lands untap', where(z) === 'graveyard' && !g1.tapped && !g2.tapped, `${where(z)} ${g1.tapped} ${g2.tapped} ${tail()}`);

    // ---------- tokens ----------
    start(); await cast(shifter, 0, 'UC'); t = toks(0, /Shapeshifter/)[0];
    ok('a token "with changeling" is made, and is every creature type', !!t && pw(t) === '2/2' && isSub(t, 'Goblin') && isSub(t, 'Elf'), t ? `${pw(t)} ${t.card.type} ${t.card.text}` : 'no token');
    start(); await cast(mites, 0, 'W'); t = toks(0, /Mite/)[0];
    ok('a token "with toxic 1"', !!t && /toxic 1/i.test(t.card.text), t ? t.card.text : 'no token');
    start(); await cast(blockers, 0, 'W'); t = toks(0, /Mite/)[0];
    ok('…and with an ability in quotes as well', !!t && /toxic 1/i.test(t.card.text) && /can't block/i.test(t.card.text), t ? t.card.text.replace(/\n/g, ' / ') : 'no token');
    start(); a = put(provisioner, 0); optPick = (q, opts) => opts.findIndex(o => /Food/.test(o)); asked = []; x = give(forest, 0); await playAny(findInst(x.uid)); await settle();
    ok('Tireless Provisioner: Food is chosen', toks(0, /Food/).length === 1 && toks(0, /Treasure/).length === 0 && asked.some(q => /which token/.test(q)), `${names(0, 'battlefield')} ${asked.join(' ## ')}`);
    G.landsPlayed = 0; P(0).landT = null; optPick = (q, opts) => opts.findIndex(o => /Treasure/.test(o)); put(forest, 0); g1 = inst(forest, 0); P(0).z.hand.push(g1); moveInst(g1.uid, 0, 'battlefield'); await settle();
    ok('…or Treasure', toks(0, /Treasure/).length === 1, `${names(0, 'battlefield')}`);
    optPick = 0;

    // ---------- Command Beacon ----------
    start(); a = put(beacon, 0); z = inst(cmdr, 0); z.cmdr = true; P(0).z.command.push(z); await use(a, /commander/, '');
    ok('Command Beacon: the commander goes from the command zone to hand', where(z) === 'hand' && where(a) === 'graveyard', `${where(z)} ${where(a)} ${tail()}`);

    // ---------- searches ----------
    start(); lib(0); g1 = give(wurm, 0, 'library'); choose(/Test Wurm/); await cast(entomb, 0, 'B');
    ok('Entomb: the card goes to the graveyard', where(g1) === 'graveyard', `${where(g1)} ${tail()}`);
    start(); lib(0); g1 = give(wurm, 0, 'library'); g2 = give(bear, 0, 'library'); g3 = give(elf, 0, 'library'); z = give(ogre, 0, 'library'); asked = []; optPick = 0; await cast(buried, 0, 'BCC');
    ok('Buried Alive: up to three creature cards, into the graveyard', P(0).z.graveyard.filter(q => /Creature/.test(q.card.type)).length === 3 && asked.length >= 3 && !/Plains/.test(offered(/pick/)), `${names(0, 'graveyard')} asked ${offered(/pick/)}`);
    start(); lib(0); g1 = give(wurm, 0, 'library'); choose(/Test Wurm/); await cast(gamble, 0, 'R');
    ok('Gamble: the card is found, then a card is discarded at random (the only one in hand)', where(g1) === 'graveyard' && hand(0) === 0, `${where(g1)} hand ${hand(0)} ${tail()}`);
    start(); lib(0); g1 = give(wurm, 0, 'library'); give(bear, 0); give(bear, 0); give(bear, 0); await cast(gamble, 0, 'R');
    ok('…with other cards in hand, one of the four goes', hand(0) === 3 && P(0).z.graveyard.length === 2, `hand ${hand(0)} gy ${names(0, 'graveyard')}`);
    start(); g1 = give(forest, 0, 'library'); g2 = give(forest, 0, 'library'); g3 = give(mountain, 0, 'library'); give(tundra, 0, 'library'); a = put(landscape, 0); asked = []; choose(/Forest/); await use(a, /Search/, 'CC');
    { const qs = asked.filter(q => /pick/.test(q));
      ok('Myriad Landscape: two basic lands that share a land type', where(g1) === 'battlefield' && where(g2) === 'battlefield' && where(g3) === 'library' && g1.tapped && qs.length === 2 && /Mountain/.test(qs[0]) && !/Mountain/.test(qs[1]) && !/Tundra/.test(qs[0]), `${where(g1)} ${where(g2)} ${where(g3)} asked ${qs.join(' ## ')}`); }
    start(); lib(0); a = put(gem, 1); g1 = give(tundra, 1, 'library'); g2 = give(tower, 1, 'library'); x = give(channel, 0); want = [{ uid: a.uid }]; asked = []; optPick = 0; yes = true; await play(x, 'GC');
    ok('Boseiju: the artifact is destroyed and its controller fetches a land with a basic land type', where(a) === 'graveyard' && where(g1) === 'battlefield' && findInst(g1.uid).p === 1 && where(g2) === 'library' && !/Test Tower/.test(offered(/pick/)), `${where(a)} ${where(g1)} ${where(g2)} asked ${offered(/pick/)} ${tail()}`);
    start(); a = put(gem, 1); g1 = give(tundra, 1, 'library'); x = give(channel, 0); want = [{ uid: a.uid }]; yes = false; await play(x, 'GC'); yes = true;
    ok('…or chooses not to search', where(a) === 'graveyard' && where(g1) === 'library', `${where(a)} ${where(g1)}`);
    start(); lib(0); g1 = give(mox, 0, 'library'); g2 = give(ball, 0, 'library'); g3 = give(gem, 0, 'library'); asked = []; optPick = 0; await cast(urza, 0, 'CC');
    { const q = offered(/pick/);
      ok('Urza\'s Saga: an artifact with mana cost {0} or {1}, not the one that costs {3}', [g1, g2].filter(w => where(w) === 'battlefield').length === 1 && where(g3) === 'library' && !/Test Gem/.test(q) && /Test Mox/.test(q) && /Test Ball/.test(q), `asked ${q}`); }
    start(); lib(0); a = put(bear, 0); g1 = give(wurm, 0, 'library'); g2 = give(ogre, 0, 'library'); g3 = give(elf, 0, 'library'); x = give(evolution, 0); asked = []; choose(/Test Ogre/); await play(x, 'GGC');
    { const q = offered(/pick/);
      ok('Eldritch Evolution: the Bears (mana value 2) are sacrificed, so anything up to 4 can be found', where(a) === 'graveyard' && where(g2) === 'battlefield' && /Test Elf/.test(q) && !/Test Wurm/.test(q), `${where(a)} ${where(g2)} asked ${q} ${tail()}`);
      ok('…and "Exile Eldritch Evolution": the card is exiled as it finishes', where(x) === 'exile', where(x)); }
    start(); lib(0); a = put(bear, 0); y = put(pod, 0); g1 = give(wurm, 0, 'library'); g2 = give(ogre, 0, 'library'); g3 = give(elf, 0, 'library'); asked = []; optPick = 0; await use(y, /Search/, 'GC');
    ok('Birthing Pod: exactly one more than the sacrificed creature\'s mana value', where(a) === 'graveyard' && where(g2) === 'battlefield' && where(g1) === 'library' && where(g3) === 'library' && !/Test Elf|Test Wurm/.test(offered(/pick/)), `${where(a)} ${where(g2)} asked ${offered(/pick/)} ${tail()}`);
    start(); lib(0); g1 = give(wurm, 0, 'graveyard'); g2 = give(elf, 0, 'library'); x = give(finale, 0); text = '6'; asked = []; choose(/Test Wurm/); await play(x, 'GGCCCCCC');
    ok('Finale of Devastation: a creature from the graveyard may be taken', where(g1) === 'battlefield' && /Test Elf/.test(offered(/pick/)) && /Test Wurm/.test(offered(/pick/)) && pw(g1) === '6/6', `${where(g1)} asked ${offered(/pick/)} ${tail()}`);
    start(); lib(0); a = put(bear, 0); g2 = give(elf, 0, 'library'); x = give(finale, 0); text = '10'; optPick = 0; await play(x, 'GGCCCCCCCCCC');
    ok('…with X = 10 the team gets +10/+10 and haste', where(g2) === 'battlefield' && pw(a) === '12/12' && K(a).includes('haste') && pw(g2) === '11/11', `${where(g2)} ${pw(a)} ${K(a)}`);
    text = '0';
    start(); lib(0); g1 = give(forest, 0, 'library'); choose(/Forest/); await cast(druid, 0, 'GGG');
    ok('Archdruid\'s Charm: a land card is put onto the battlefield tapped', where(g1) === 'battlefield' && g1.tapped === true, `${where(g1)} ${g1.tapped}`);
    start(); lib(0); g1 = give(wurm, 0, 'library'); choose(/Test Wurm/); await cast(druid, 0, 'GGG');
    ok('…a creature card goes to hand', where(g1) === 'hand', where(g1));
    start(); lib(0); g1 = give(forest, 0, 'library'); choose(/Forest/); x = give(overlook, 0); l = P(0).life; await playAny(findInst(x.uid)); await settle(); await settle();
    ok('the Overlook lands: sacrificed, a basic comes in tapped, and 1 life is gained', where(x) === 'graveyard' && where(g1) === 'battlefield' && g1.tapped && P(0).life === l + 1, `${where(x)} ${where(g1)} ${P(0).life - l} ${tail()}`);
    optPick = 0;
    start(); lib(0); x = await cast(mastery, 0, 'UCC');
    ok('"Exile ~." at the end of a sorcery: the card goes to exile, not the graveyard', where(x) === 'exile' && hand(0) === 2, `${where(x)} hand ${hand(0)}`);
    start(); give(rite, 0, 'graveyard'); give(rite, 1, 'graveyard'); x = give(rite, 0); P(0).pool = null; mana(0, 'R'); await playCard(findInst(x.uid)); await settle();
    ok('Rite of Flame: {R}{R}, and one more for each copy in a graveyard', poolOf(P(0)).R === 4, JSON.stringify(P(0).pool));
    clear();
    start(); lib(0); a = put(bear, 0); a.counters = { '+1/+1': 1 }; b = put(elf, 0); b.counters = { '+1/+1': 2 }; put(ogre, 0); n0 = hand(0); await cast(call, 0, 'GCC');
    ok('Inspiring Call: a card for each creature with a +1/+1 counter, and those are indestructible', hand(0) === n0 + 2 && K(a).includes('indestructible') && K(b).includes('indestructible'), `hand ${hand(0) - n0} ${K(a)} ${K(b)}`);

    // ---------- small sentences ----------
    start(3); a = put(bear, 0); b = put(ogre, 1); put(elf, 1); l = P(0).life; lf = P(1).life; h = P(2).life; await cast(charm, 0, 'BR');
    ok('"Each creature deals 1 damage to its controller"', P(0).life === l - 1 && P(1).life === lf - 2 && P(2).life === h, `${P(0).life - l} ${P(1).life - lf} ${P(2).life - h}`);
    start(); G.active = 1; z = await onStack(ponder, 1, 'U'); y = give(pyro, 0); P(0).pool = null; mana(0, 'R'); want = [{ uid: z.uid }]; n0 = hand(1); await playCard(findInst(y.uid)); await settle(); clear();
    ok('Pyroblast: a blue spell is countered', where(z) === 'graveyard' && hand(1) === n0, `${where(z)} ${hand(1) - n0}`);
    start(); G.active = 1; a = put(bear, 0); z = await onStack(bolt, 1, 'R', [{ uid: a.uid }]); y = give(pyro, 0); P(0).pool = null; mana(0, 'R'); want = [{ uid: z.uid }]; await playCard(findInst(y.uid)); await settle(); clear();
    ok('…a red spell may be its target, but is not countered', where(a) === 'graveyard' && where(y) === 'graveyard' && said(/isn't blue/), `${where(a)} ${where(y)} ${tail()}`);
    start(); a = put(ogre, 1); b = put(drake, 1); x = give(hydro, 0); want = [{ uid: a.uid }]; await play(x, 'U'); y = give(hydro, 0); want = [{ uid: b.uid }]; await play(y, 'U');
    ok('"Destroy target permanent if it\'s red": the red one dies, the blue one doesn\'t', where(a) === 'graveyard' && where(b) === 'battlefield', `${where(a)} ${where(b)}`);
    start(); G.active = 1; z = await onStack(ponder, 1, 'U'); y = give(misstep, 0); P(0).pool = null; mana(0, 'U'); want = [{ uid: z.uid }]; await playCard(findInst(y.uid)); await settle(); clear();
    ok('Mental Misstep: a spell with mana value 1 is countered', where(z) === 'graveyard' && where(y) === 'graveyard' && said(/counter/i), `${where(z)} ${where(y)} ${tail()}`);
    start(); G.active = 1; z = await onStack(bear, 1, 'GC'); y = give(misstep, 0); P(0).pool = null; mana(0, 'U'); toasts = []; want = [{ uid: z.uid }]; await playCard(findInst(y.uid)); await wait(40);
    ok('…a spell with mana value 2 is not a legal target', where(y) === 'hand', `${where(y)} ${toasts.join(' | ')}`);
    await settle(); clear();
    start(); x = give(ritual, 0); P(0).pool = null; mana(0, 'BC'); await playCard(findInst(x.uid)); await settle();
    ok('Cabal Ritual: three black mana', poolOf(P(0)).B === 3, JSON.stringify(P(0).pool));
    start(); for (let i = 0; i < 7; i++) give(bear, 0, 'graveyard'); x = give(ritual, 0); P(0).pool = null; mana(0, 'BC'); await playCard(findInst(x.uid)); await settle();
    ok('…five with threshold, not eight', poolOf(P(0)).B === 5, JSON.stringify(P(0).pool));
    clear();
    start(3); a = put(ogre, 0); b = put(bear, 0); g1 = put(elf, 1); g2 = put(wurm, 2); l = P(1).life; lf = P(2).life; h = P(0).life; x = give(ignition, 0); want = [{ uid: a.uid }]; await play(x, 'RRCCC');
    ok('Chandra\'s Ignition: 3 damage to each other creature and each opponent', where(b) === 'graveyard' && where(g1) === 'graveyard' && g2.dmg === 3 && !a.dmg && P(1).life === l - 3 && P(2).life === lf - 3 && P(0).life === h, `${where(b)} ${where(g1)} wurm ${g2.dmg} ogre ${a.dmg} ${P(1).life - l} ${P(2).life - lf} ${P(0).life - h}`);
    start(); a = put(tyrant, 0); g1 = put(mox, 1); g2 = put(gem, 1); g3 = put(bear, 1); await attack(a, 0, 1);
    ok('Hellkite Tyrant: every artifact of the player it hit changes sides', findInst(g1.uid).p === 0 && findInst(g2.uid).p === 0 && findInst(g3.uid).p === 1, `${findInst(g1.uid).p} ${findInst(g2.uid).p} ${findInst(g3.uid).p} ${tail()}`);
    start(); lib(0, 10); y = put(good, 0); a = put(wurm, 0); n0 = hand(0); pickCards = async (t2, items, o) => items.slice(0, (o && o.need) || 1).map(i => i.uid); await use(y, /Draw/, '');
    ok('Greater Good: six cards for the Wurm, then three are discarded', where(a) === 'graveyard' && hand(0) === n0 + 3 && P(0).z.graveyard.length === 4, `${where(a)} hand ${hand(0) - n0} gy ${P(0).z.graveyard.length} ${tail()}`);
    start(); lib(0, 10); give(bear, 0); give(bear, 0); x = give(restoration, 0); await play(x, 'UUUCCCC');
    ok('Sea Gate Restoration: cards in hand plus one (2 in hand, so 3)', hand(0) === 5 && P(0).noMaxHand === true, `hand ${hand(0)} ${P(0).noMaxHand}`);
    start(3); a = put(bear, 1); z = give(elf, 2); g1 = give(ogre, 1); await cast(plague, 0, 'BCC');
    ok('Plaguecrafter: the player with a creature sacrifices it; the player without one discards', where(a) === 'graveyard' && where(z) === 'graveyard' && where(g1) === 'hand', `${where(a)} ${where(z)} ${where(g1)} ${tail(8)}`);
    start(); lib(0); y = put(tribute, 0); n0 = hand(0); a = await cast(ogre, 0, 'RCC');
    ok('Tribute to the World Tree: power 3, so a card', hand(0) === n0 + 1 && !(a.counters || {})['+1/+1'], `hand ${hand(0) - n0} ${JSON.stringify(a.counters)}`);
    n0 = hand(0); b = await cast(bear, 0, 'GC');
    ok('…power 2, so two +1/+1 counters instead', hand(0) === n0 && (b.counters || {})['+1/+1'] === 2, `hand ${hand(0) - n0} ${JSON.stringify(b.counters)}`);
    start(); a = put(six, 0); g1 = give(bear, 0, 'library'); g2 = give(forest, 0, 'library'); g3 = give(elf, 0, 'library'); give(wurm, 0, 'library'); lib(1); yes = true;
    pickCards = async (t2, items, o) => items.slice(0, 1).map(i => i.uid); await attack(a, 0, 1);
    ok('Six: three cards milled, the land among them goes to hand', where(g2) === 'hand' && where(g1) === 'library' && where(g3) === 'graveyard' && P(0).z.graveyard.length === 2, `${where(g2)} ${where(g1)} ${where(g3)} gy ${names(0, 'graveyard')} ${tail()}`);
    start(); a = put(bear, 0, { tapped: true }); b = put(forest, 0, { tapped: true }); a.counters = { '+1/+1': 1 }; x = give(flicker, 0); want = [{ uid: a.uid }, { uid: b.uid }]; await play(x, 'UCC');
    ok('Ghostly Flicker: both come straight back, untapped and as new objects', where(a) === 'battlefield' && where(b) === 'battlefield' && !a.tapped && !b.tapped && !(a.counters || {})['+1/+1'], `${where(a)} ${where(b)} ${a.tapped} ${b.tapped} ${JSON.stringify(a.counters)} ${tail()}`);
    start(); lib(0); lib(1); a = put(bear, 0); await cast(storm, 0, 'WCCC');
    ok('"Those creatures gain flying until your next turn": a counter, and flying', pw(a) === '3/3' && K(a).includes('flying'), `${pw(a)} ${K(a)}`);
    await turn();
    ok('…still flying on the next player\'s turn', G.active === 1 && K(a).includes('flying'), `active ${G.active} ${K(a)}`);
    await turn(); await settle();
    ok('…and no longer on your own next turn', G.active === 0 && !K(a).includes('flying'), `active ${G.active} ${K(a)}`);
    start(); a = put(copper, 0); await attack(a, 0, 1);
    { const m = (G.log.map(e => e.msg).join('\n').match(/rolls a d20: (\d+)/) || [])[1];
      ok('Ancient Copper Dragon: as many Treasures as the d20 shows', !!m && toks(0, /Treasure/).length === +m, `rolled ${m} treasures ${toks(0, /Treasure/).length} ${tail()}`); }
    start(); lib(0, 8); g1 = give(bear, 0); g2 = give(elf, 0); x = give(awaken, 0); pickCards = async (t2, items) => items.filter(i => i.uid !== x.uid).map(i => i.uid); await play(x, 'RCC');
    ok('Valakut Awakening: two cards to the bottom, three drawn', where(g1) === 'library' && where(g2) === 'library' && hand(0) === 3 && P(0).z.library[P(0).z.library.length - 1].card.name !== 'Plains' , `${where(g1)} ${where(g2)} hand ${hand(0)} bottom ${P(0).z.library.slice(-2).map(q => q.card.name)}`);
    pickCards = async (t2, items, o) => items.slice(0, (o && o.need) || 1).map(i => i.uid);
    start(); a = put(bear, 1); b = put(ogre, 1); x = give(maze, 0); want = [{ uid: a.uid }, { uid: b.uid }]; await play(x, 'WC');
    ok('"One or two target creatures can\'t block this turn": two of them', effectProgram(maze.text).T.length === 2 && where(x) === 'graveyard', JSON.stringify(effectProgram(maze.text).T.map(q => q.opt)));
    start(); a = put(bear, 0, { regen: 1 }); b = put(ogre, 1, { regen: 1 }); await cast(wrath, 0, 'BBCC');
    ok('"Creatures destroyed this way can\'t be regenerated"', where(a) === 'graveyard' && where(b) === 'graveyard', `${where(a)} ${where(b)} ${tail()}`);

    // ---------- Arcane Denial, Mana Drain, Chaos Warp ----------
    start(); lib(0); lib(1); G.active = 1; z = await onStack(wurm, 1, 'GGCCCC'); y = give(drain, 0); P(0).pool = null; mana(0, 'UU'); want = [{ uid: z.uid }]; await playCard(findInst(y.uid)); await settle(); clear();
    ok('Mana Drain: the spell is countered and the mana is owed', where(z) === 'graveyard' && (G.delayed || []).some(d => d.k === 'mainMana' && d.p === 0 && d.n === 6), `${where(z)} ${JSON.stringify(G.delayed)}`);
    await turn(); await toMain();
    ok('…six colorless mana at the beginning of your next main phase', G.active === 0 && poolOf(P(0)).C === 6 && !(G.delayed || []).some(d => d.k === 'mainMana'), `active ${G.active} ${phase()} ${JSON.stringify(P(0).pool)} ${tail()}`);
    clear();
    start(); lib(0); lib(1); G.active = 1; z = await onStack(wurm, 1, 'GGCCCC'); y = give(denial, 0); P(0).pool = null; mana(0, 'UC'); want = [{ uid: z.uid }]; await playCard(findInst(y.uid)); await settle(); clear();
    ok('Arcane Denial: countered, and three draws are owed', where(z) === 'graveyard' && (G.delayed || []).filter(d => d.k === 'upDraw').length === 2, `${where(z)} ${JSON.stringify(G.delayed)}`);
    n0 = hand(0); h = hand(1); optPick = 0; await turn(); for (let i = 0; i < 6 && stackItems().length; i++) { await settle(); await wait(40); }
    ok('…at the next upkeep its caster draws one and the other player up to two', hand(0) >= n0 + 1 && hand(1) === h + 2 && !(G.delayed || []).some(d => d.k === 'upDraw'), `me ${hand(0) - n0} them ${hand(1) - h} active ${G.active} ${tail(8)}`);
    start(); a = put(ogre, 1); g1 = give(wurm, 1, 'library'); x = give(warp, 0); want = [{ uid: a.uid }]; const shuffle0 = shuffle; shuffle = q => { q.push(q.shift()); return q; }; await play(x, 'RCC');
    ok('Chaos Warp: shuffled away, and the permanent card on top comes in', where(a) === 'library' && where(g1) === 'battlefield' && findInst(g1.uid).p === 1, `${where(a)} ${where(g1)} ${tail()}`);
    start(); a = put(ogre, 1); g1 = give(bolt, 1, 'library'); x = give(warp, 0); want = [{ uid: a.uid }]; await play(x, 'RCC');
    ok('…an instant on top stays there', where(a) === 'library' && where(g1) === 'library' && said(/not a permanent card/), `${where(a)} ${where(g1)} ${tail()}`);
    shuffle = shuffle0;

    // ---------- keywords taken away or lent ----------
    start(); a = put(troll, 1); y = put(spear, 0); await use(y, /lose hexproof/, 'C');
    ok('Shadowspear: hexproof and indestructible are lost for the turn', !K(a).includes('hexproof') && !K(a).includes('indestructible'), `${K(a)}`);
    x = give(murder, 0); want = [{ uid: a.uid }]; await play(x, 'BBC');
    ok('…so it can be targeted and destroyed', where(a) === 'graveyard', `${where(a)} ${tail()}`);
    start(); lib(0); lib(1); a = put(troll, 1); y = put(spear, 0); await use(y, /lose hexproof/, 'C'); await turn();
    ok('…and they are back next turn', K(a).includes('hexproof') && K(a).includes('indestructible'), `${K(a)}`);
    start(); a = put(bear, 0, { sick: true }); z = give(anger, 0, 'graveyard');
    ok('Anger in the graveyard without a Mountain: no haste', !K(a).includes('haste'), `${K(a)}`);
    put(mountain, 0);
    ok('…with a Mountain: creatures you control have haste', K(a).includes('haste'), `${K(a)}`);
    b = put(bear, 1, { sick: true });
    ok('…the opponent\'s do not', !K(b).includes('haste'), `${K(b)}`);

    // ---------- "When this creature dies, return it…" for a turn ----------
    start(); a = put(bear, 0); x = give(rebirth, 0); want = [{ uid: a.uid }]; l = P(0).life; await play(x, 'B'); y = give(murder, 1); want = [{ uid: a.uid }]; await play(y, 'BBC'); await settle();
    ok('Malakir Rebirth: 2 life, and the creature that dies comes back tapped', P(0).life === l - 2 && where(a) === 'battlefield' && a.tapped === true, `${P(0).life - l} ${where(a)} ${a.tapped} ${tail(8)}`);
    y = give(murder, 1); want = [{ uid: a.uid }]; await play(y, 'BBC'); await settle();
    ok('…only once: the new object doesn\'t have the ability', where(a) === 'graveyard', `${where(a)}`);
    start(); a = put(bear, 0); x = give(malice, 0); want = [{ uid: a.uid }]; await play(x, 'B'); y = give(murder, 1); want = [{ uid: a.uid }]; await play(y, 'BBC'); await settle();
    ok('Undying Malice: back tapped with a +1/+1 counter', where(a) === 'battlefield' && a.tapped === true && (a.counters || {})['+1/+1'] === 1, `${where(a)} ${a.tapped} ${JSON.stringify(a.counters)} ${tail(8)}`);
    start(); lib(0); lib(1); a = put(bear, 0); x = give(malice, 0); want = [{ uid: a.uid }]; await play(x, 'B'); await turn(); y = give(murder, 1); want = [{ uid: a.uid }]; await play(y, 'BBC'); await settle();
    ok('…the ability is gone after the turn', where(a) === 'graveyard', `${where(a)}`);

    // ---------- what a player is given ----------
    start(); a = put(bear, 0); await cast(truce, 0, 'WC'); x = give(bolt, 1); toasts = []; want = [{ p: 0 }]; l = P(0).life; lf = P(1).life; await play(x, 'R');
    ok('Dawn\'s Truce: the player can\'t be targeted by an opponent', P(0).life === l, `${P(0).life - l} ${P(1).life - lf} ${where(x)} ${toasts.join(' | ')}`);
    y = give(murder, 1); want = [{ uid: a.uid }]; await play(y, 'BBC');
    ok('…nor their permanents', where(a) === 'battlefield', where(a));
    y = give(bolt, 0); want = [{ p: 0 }]; l = P(0).life; await play(y, 'R');
    ok('…they can still target themselves', P(0).life === l - 3, P(0).life - l);
    start(); lib(0); a = put(bear, 0); G.active = 1; await cast(ponder, 1, 'U'); n0 = hand(0); await cast(veil, 0, 'G');
    ok('Veil of Summer: an opponent cast a blue spell this turn, so a card is drawn', hand(0) === n0 + 1, `${hand(0) - n0} ${tail()}`);
    y = give(murder, 1); want = [{ uid: a.uid }]; await play(y, 'BBC');
    ok('…hexproof from black: a black spell can\'t target the Bears', where(a) === 'battlefield', `${where(a)}`);
    y = give(bolt, 1); want = [{ uid: a.uid }]; await play(y, 'R');
    ok('…a red one can', where(a) === 'graveyard', `${where(a)}`);
    start(); lib(0); n0 = hand(0); await cast(veil, 0, 'G');
    ok('…no blue or black spell from an opponent: no card', hand(0) === n0, `${hand(0) - n0}`);
    start(3); lib(0); lib(1); lib(2); a = put(bear, 0); b = put(ogre, 1); G.active = 1; l = P(0).life; x = await cast(tprot, 0, 'WCC');
    ok('Teferi\'s Protection: permanents phase out, the card is exiled', where(a) !== 'battlefield' && P(0).protE === true && !!P(0).lifeLock && where(x) === 'exile', `${where(a)} ${P(0).protE} ${JSON.stringify(P(0).lifeLock)} ${names(0, 'exile')}`);
    x = give(bolt, 1); want = [{ p: 0 }]; lf = P(2).life; await play(x, 'R');
    ok('…the player can\'t be targeted', P(0).life === l, `${P(0).life - l} ${P(2).life - lf}`);
    G.phase = 'attack'; await toggleAttack(b, 1, 0); await combat(); await settle();
    ok('…combat damage to them is prevented', P(0).life === l, `${P(0).life - l} ${tail()}`);
    P(0).life -= 5;
    ok('…and their life total can\'t change', P(0).life === l, `${P(0).life - l}`);
    await turn(); ok('…still on the third player\'s turn', G.active === 2 && P(0).protE === true, `active ${G.active} ${P(0).protE}`);
    await turn(); await settle();
    ok('…it all ends on their own next turn, and the permanents are back', G.active === 0 && !P(0).protE && !P(0).lifeLock && where(a) === 'battlefield', `active ${G.active} ${P(0).protE} ${JSON.stringify(P(0).lifeLock)} ${where(a)}`);
    P(0).life -= 5; ok('…life changes again', P(0).life === l - 5, `${P(0).life - l}`);
    start(); lib(0); lib(1); a = put(bear, 0); l = P(0).life; await cast(flare, 0, 'WW'); x = give(bolt, 1); want = [{ p: 0 }]; await play(x, 'R');
    ok('Flare of Fortitude: the Bolt resolves but the life total doesn\'t change', P(0).life === l && K(a).includes('hexproof') && K(a).includes('indestructible'), `${P(0).life - l} ${K(a)}`);
    await turn(); x = give(bolt, 1); want = [{ p: 0 }]; await play(x, 'R');
    ok('…next turn it does', P(0).life === l - 3, `${P(0).life - l}`);
    start(); lib(0); lib(1); l = P(0).life; x = await cast(ring, 0, 'CCCC'); y = give(bolt, 1); want = [{ p: 0 }]; lf = P(1).life; await play(y, 'R');
    ok('The One Ring, cast: protection from everything until your next turn', P(0).protE === true && P(0).life === l, `${P(0).protE} ${P(0).life - l} ${tail()}`);
    start(); x = put(ring, 0); G.stackSeen = 0; await settle();
    ok('…put onto the battlefield without being cast: no protection', !P(0).protE, `${P(0).protE}`);

    // ---------- triggers ----------
    start(); lib(0); lib(1); a = put(bowmasters, 0); l = P(1).life; want = [{ p: 1 }]; G.active = 1; G.phase = 'upkeep'; nextPhase(); await wait(40); await settle();
    ok('Orcish Bowmasters: the draw-step card doesn\'t set it off', P(1).life === l && phase() !== 'upkeep', `${P(1).life - l} ${phase()} ${tail()}`);
    want = [{ p: 1 }]; draw(1, 1); await settle();
    ok('…another card that turn does', P(1).life === l - 1, `${P(1).life - l} ${tail()}`);
    want = [{ p: 1 }, { p: 1 }]; draw(1, 2); await settle();
    ok('…once for each card', P(1).life === l - 3, `${P(1).life - l}`);
    l = P(1).life; draw(0, 1); await settle();
    ok('…its controller\'s own draws don\'t', P(1).life === l, `${P(1).life - l}`);
    start(); [land, island, mountain, forest, tundra, tower].forEach(c => put(c, 0)); a = put(field, 0); await settle(); x = give(beacon, 0); await playAny(findInst(x.uid)); await settle();
    ok('Field of the Dead: the eighth land, seven names: a Zombie', toks(0, /Zombie/).length === 1, `${names(0, 'battlefield')} ${tail()}`);
    start(); [land, land, island, mountain, forest, tundra].forEach(c => put(c, 0)); a = put(field, 0); await settle(); x = give(land, 0); await playAny(findInst(x.uid)); await settle();
    ok('…eight lands but only six names: nothing', toks(0, /Zombie/).length === 0, `${names(0, 'battlefield')}`);
    start(); lib(0); y = put(project, 0); n0 = hand(0); a = await cast(ogre, 0, 'RCC');
    ok('Guardian Project: a creature with a new name draws a card', hand(0) === n0 + 1, `${hand(0) - n0} ${tail()}`);
    n0 = hand(0); b = await cast(ogre, 0, 'RCC');
    ok('…a second one with the same name doesn\'t', hand(0) === n0, `${hand(0) - n0}`);
    start(); lib(0); lib(1); a = put(sentinel, 0); n0 = hand(0); G.active = 1; yes = false; await cast(ponder, 1, 'U');
    ok('Esper Sentinel: the opponent doesn\'t pay {1}, so a card is drawn', hand(0) === n0 + 1, `${hand(0) - n0} ${tail()}`);
    yes = true;
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
