// Cost changes, keywords handed to spells, entering untapped, ability haste, lasting prevention, extra tokens.
//   bash run.sh tests74.js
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
    const goblin = mk('Test Goblin', 'Creature — Goblin', '{R}', '', '1/1', 1);
    const ogre = mk('Test Ogre', 'Creature — Ogre', '{3}{R}', '', '3/3', 4);
    const geist = mk('Test Geist', 'Creature — Spirit', '{1}{U}', 'Spells you cast from your graveyard cost {1} less to cast.', '1/1', 2);
    const talent = mk('Test Talent', 'Enchantment', '{1}{U}', 'Spells you cast from anywhere other than your hand cost {2} less to cast.', '', 2);
    const fback = mk('Test Flashback', 'Sorcery', '{2}{R}', 'Test Flashback deals 2 damage to any target.\nFlashback {3}{R}', '', 3);
    const warp = mk('Test Warp Shadow', 'Enchantment', '{1}{R}{G}', 'The first creature spell you cast each turn costs {2} less to cast.', '', 3);
    const regent = mk('Test Regent', 'Creature — Dragon', '{3}{U}{U}', 'Flying\nSpells your opponents cast that target this creature cost {2} more to cast.', '4/3', 5);
    const grid = mk('Test Grid', 'Artifact', '{2}', "Each spell costs {3} more to cast except during its controller's turn.", '', 2);
    const eowyn = mk('Test Eowyn', 'Legendary Creature — Human Noble', '{2}{W}', 'Equip abilities you activate cost {1} less to activate.', '2/4', 3);
    const sword = mk('Test Sword', 'Artifact — Equipment', '{2}', 'Equipped creature gets +2/+0.\nEquip {3}', '', 2);
    const grounds = mk('Test Grounds', 'Enchantment', '{U}', "Activated abilities of creatures you control cost {2} less to activate. This effect can't reduce the mana in that cost to less than one mana.", '', 1);
    const pinger = mk('Test Pinger', 'Creature — Wizard', '{2}{R}', '{3}: Test Pinger deals 1 damage to any target.\n{2}: You gain 1 life.', '1/1', 3);
    const field = mk('Test Field', 'Enchantment', '{1}{W}', "Activated abilities cost {2} more to activate unless they're mana abilities.", '', 2);
    const heart = mk('Test Heartstone', 'Artifact', '{3}', 'Activated abilities of creatures cost {1} less to activate. This effect can\'t reduce the mana in that cost to less than one mana.', '', 3);
    const eirdu = mk('Test Eirdu', 'Legendary Creature — Elemental', '{3}{W}{W}', 'Flying, lifelink\nCreature spells you cast have convoke.', '5/5', 5);
    const statuary = mk('Test Statuary', 'Artifact', '{3}', 'Nonartifact spells you cast have improvise.', '', 3);
    const sliver = mk('Test First Sliver', 'Legendary Creature — Sliver', '{W}{U}{B}{R}{G}', 'Cascade\nSliver spells you cast have cascade.', '7/7', 5);
    const sliv2 = mk('Test Sliver', 'Creature — Sliver', '{2}{G}', '', '2/2', 3);
    const prism = mk('Test Prismari', 'Legendary Creature — Elder Dragon', '{5}{U}{R}', 'Flying\nInstant and sorcery spells you cast have storm.', '7/7', 7);
    const ctt = mk('Test Through Time', 'Enchantment', '{4}{U}{U}{U}', 'Instant and sorcery spells you control have rebound.', '', 7);
    const herald = mk('Test Herald', 'Creature — Elemental', '{1}{R}', 'Commander spells you cast have cascade.', '2/2', 2);
    const spel = mk('Test Spelunking', 'Enchantment', '{2}{G}', 'Lands you control enter untapped.', '', 3);
    const tapland = mk('Test Tapland', 'Land', '', 'This land enters tapped.\n{T}: Add {G} or {W}.', '', 0);
    const shockl = mk('Test Shockland', 'Land — Island Swamp', '', 'As this land enters, you may pay 2 life. If you don\'t, it enters tapped.\n({T}: Add {U} or {B}.)', '', 0);
    const elixir = mk('Test Elixir', 'Artifact', '{3}', 'You may activate abilities of creatures you control as though those creatures had haste.\n{1}, {T}: Untap target creature.', '', 3);
    const tapper = mk('Test Tapper', 'Creature — Human', '{1}{W}', '{T}: You gain 1 life.', '1/1', 2);
    const chasm = mk('Test Chasm', 'Land', '', 'Prevent all damage that would be dealt to you.', '', 0);
    const dawn = mk('Test Dawn', 'Creature — Elemental', '{W}{W}{W}{W}', 'Flying\nPrevent all damage that would be dealt to this creature.', '3/3', 4);
    const sandskin = mk('Test Sandskin', 'Enchantment — Aura', '{2}{W}', 'Enchant creature\nPrevent all combat damage that would be dealt to and dealt by enchanted creature.', '', 3);
    const defang = mk('Test Defang', 'Enchantment — Aura', '{1}{W}', 'Enchant creature\nPrevent all damage that would be dealt by enchanted creature.', '', 2);
    const gomazoa = mk('Test Gomazoa', 'Creature — Jellyfish', '{2}{U}', 'Defender, flying\nPrevent all combat damage that would be dealt to this creature.', '1/3', 3);
    const lancer = mk('Test Lancer', 'Creature — Human Knight', '{4}{W}', 'Prevent all damage that would be dealt to this creature by creatures.', '3/3', 5);
    const sanctum = mk('Test Sanctum', 'Enchantment', '{1}{W}{W}', 'Cumulative upkeep—Pay 2 life.\nPrevent all damage that would be dealt to creatures you control.', '', 3);
    const magebane = mk('Test Magebane', 'Artifact — Equipment', '{3}', 'Equipped creature gets +2/+4 and loses flying.\nPrevent all noncombat damage that would be dealt to equipped creature.\nEquip {2}', '', 3);
    const phantom = mk('Test Phantom', 'Creature — Insect Spirit', '{2}{G}', 'Trample\nThis creature enters with two +1/+1 counters on it.\nIf damage would be dealt to this creature, prevent that damage. Remove a +1/+1 counter from this creature.', '0/0', 3);
    const xorn = mk('Test Xorn', 'Creature — Elemental', '{2}{R}', 'If you would create one or more Treasure tokens, instead create those tokens plus an additional Treasure token.', '3/2', 3);
    const treas = mk('Test Treasure Maker', 'Sorcery', '{R}', 'Create a Treasure token.', '', 1);
    const squirrels = mk('Test Squirrel Maker', 'Sorcery', '{G}', 'Create two 1/1 green Squirrel creature tokens.', '', 1);
    const chatter = mk('Test Chatterfang', 'Legendary Creature — Squirrel Warrior', '{2}{G}', 'Forestwalk\nIf one or more tokens would be created under your control, those tokens plus that many 1/1 green Squirrel creature tokens are created instead.', '3/3', 3);
    const took = mk('Test Took', 'Legendary Creature — Halfling Citizen', '{2}{G}', 'If one or more tokens would be created under your control, those tokens plus an additional Food token are created instead.', '2/3', 3);
    const ojer = mk('Test Ojer', 'Legendary Creature — God', '{4}{W}{W}', 'Vigilance\nIf one or more creature tokens would be created under your control, three times that many of those tokens are created instead.', '6/6', 6);
    const sanct2 = mk('Test Personal Sanctuary', 'Enchantment', '{2}{W}', 'During your turn, prevent all damage that would be dealt to you.', '', 3);
    const abol = mk('Test Abolisher', 'Creature — Human Cleric', '{W}{W}', "During your turn, your opponents can't cast spells or activate abilities of artifacts, creatures, or enchantments.", '2/2', 2);
    const naga = mk('Test Naga', 'Creature — Snake', '{5}{W}{W}', 'Vigilance\nDuring your turn, prevent all damage that would be dealt to this creature.', '5/6', 7);
    const all = [sanct2, abol, naga, land, bear, beast, relic, shock, goblin, ogre, geist, talent, fback, warp, regent, grid, eowyn, sword, grounds, pinger, field, heart, eirdu, statuary, sliver, sliv2, prism, ctt, herald, spel, tapland, shockl, elixir, tapper, chasm, dawn, sandskin, defang, gomazoa, lancer, sanctum, magebane, phantom, xorn, treas, squirrels, chatter, took, ojer];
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
    const toks = p => P(p).z.battlefield.filter(y => y.token);
    const named = (p, zone, nm) => P(p).z[zone].filter(q => q.card.name === nm).length;
    const abMan = c => abilitiesOf(c).map(a => effectProgram(a.effect || '').steps.filter(s => s.op === 'manual').map(s => s.text).join(' | ')).filter(Boolean).join(' | ');
    let t, a, a2, n0, k, l0, l1, msgs = [];

    for (const c of [geist, talent, warp, regent, grid, eowyn, grounds, field, heart, eirdu, statuary, sliver, prism, ctt, spel, elixir, chasm, dawn, sandskin, defang, gomazoa, lancer, sanctum, magebane, phantom, xorn, chatter, took, ojer]) ok(`${c.name}: nothing is left to the players`, !unread(c), unread(c));
    ok('"Commander spells you cast have cascade" is said to be the players\' to apply', /Commander spells/.test(unread(herald)), unread(herald));

    // ---------- what spells cost ----------
    start(); put(geist, 0); x = give(fback, 0, 'graveyard'); want = [{ p: 1 }]; l1 = P(1).life; lf = await menu(x, 'x:fb', 'RCCC');
    ok('"Spells you cast from your graveyard cost {1} less": flashback {3}{R} for {2}{R}', P(1).life === l1 - 2 && lf === 1, `${P(1).life - l1} left ${lf} ${items(x)}`);
    P(0).pool = null;
    start(); put(geist, 0); x = give(fback, 0); want = [{ p: 1 }]; lf = await play(x, 'RCC');
    ok('…from the hand it costs what it says', lf === 0, lf);
    start(); put(talent, 0); x = give(fback, 0, 'graveyard'); want = [{ p: 1 }]; lf = await menu(x, 'x:fb', 'RCCC');
    ok('"Spells you cast from anywhere other than your hand cost {2} less"', lf === 2, lf);
    P(0).pool = null;
    start(); put(warp, 0); x = give(ogre, 0); lf = await play(x, 'RCCC');
    ok('"The first creature spell you cast each turn costs {2} less"', lf === 2 && where(x) === 'battlefield', `${lf} ${where(x)}`);
    x = give(ogre, 0); lf = await play(x, 'RCCC');
    ok('…the second creature spell costs the full price', lf === 0 && where(x) === 'battlefield', `${lf} ${where(x)}`);
    start(); put(warp, 0); x = give(shock, 0); want = [{ p: 1 }]; lf = await play(x, 'RC');
    ok('…a spell that is not a creature gets nothing off', lf === 1, lf);
    x = give(ogre, 0); lf = await play(x, 'RCCC');
    ok('…and the first creature spell after it still does', lf === 2, lf);
    start(); a = put(regent, 1); x = give(shock, 0); want = [{ uid: a.uid }]; lf = await play(x, 'RCCC');
    ok('"Spells your opponents cast that target this creature cost {2} more"', lf === 1 && a.dmg === 2, `${lf} ${a.dmg}`);
    x = give(shock, 0); want = [{ p: 1 }]; lf = await play(x, 'RCCC');
    ok('…aimed elsewhere it costs what it says', lf === 3, lf);
    start(); put(grid, 0); x = give(shock, 1); want = [{ p: 0 }]; mana(1, 'RCCCC'); await playCard(findInst(x.uid)); await settle(); lf = left(1);
    ok('Defense Grid: {3} more outside your own turn', lf === 1 && where(x) === 'graveyard', `${lf} ${where(x)}`);
    P(1).pool = null;
    x = give(shock, 0); want = [{ p: 1 }]; lf = await play(x, 'RCCC');
    ok('…and nothing more on your own turn', lf === 3, lf);

    // ---------- what abilities cost ----------
    start(); put(eowyn, 0); a = put(bear, 0); x = put(sword, 0); want = [{ uid: a.uid }]; lf = await use(x, /Equip/, 'CCC');
    ok('"Equip abilities you activate cost {1} less"', x.att === a.uid && lf === 1, `${x.att} left ${lf}`);
    start(); put(grounds, 0); x = put(pinger, 0); want = [{ p: 1 }]; l1 = P(1).life; lf = await use(x, /deals 1 damage/, 'CCC');
    ok('Training Grounds: {3} becomes {1}', P(1).life === l1 - 1 && lf === 2, `${P(1).life - l1} left ${lf}`);
    l0 = P(0).life; lf = await use(x, /gain 1 life/, 'CC');
    ok('…but never less than one mana: {2} becomes {1}', P(0).life === l0 + 1 && lf === 1, `${P(0).life - l0} left ${lf}`);
    start(); put(grounds, 1); x = put(pinger, 0); want = [{ p: 1 }]; lf = await use(x, /deals 1 damage/, 'CCC');
    ok('…only your own creatures', lf === 0, lf);
    start(); put(heart, 1); x = put(pinger, 0); want = [{ p: 1 }]; lf = await use(x, /deals 1 damage/, 'CCC');
    ok('Heartstone: everyone\'s creatures, {1} less', lf === 1, lf);
    start(); put(field, 1); x = put(pinger, 0); l0 = P(0).life; lf = await use(x, /gain 1 life/, 'CCCC');
    ok('Suppression Field: {2} more', P(0).life === l0 + 1 && lf === 0, `${P(0).life - l0} left ${lf}`);
    start(); put(field, 1); x = put(pinger, 0); l0 = P(0).life; lf = await use(x, /gain 1 life/, 'CC');
    ok('…and without the extra mana the ability can\'t be paid for', P(0).life === l0, P(0).life - l0);

    // ---------- keywords handed to spells ----------
    start(); put(eirdu, 0); a = put(bear, 0); a2 = put(goblin, 0); x = give(ogre, 0); text = '2'; lf = await play(x, 'RC');
    ok('"Creature spells you cast have convoke": two creatures tapped pay for {2}', where(x) === 'battlefield' && lf === 0 && a.tapped && a2.tapped, `${where(x)} ${lf} ${a.tapped} ${a2.tapped}`);
    start(); put(eirdu, 0); a = put(bear, 0); x = give(shock, 0); want = [{ p: 1 }]; msgs = []; { const at0 = askText; askText = async (m, d) => { msgs.push(m); return '0'; }; lf = await play(x, 'R'); askText = at0; }
    ok('…not for a spell that is not a creature', !msgs.some(m => /convoke/.test(m)), msgs.join('|'));
    start(); y = put(statuary, 0); x = give(ogre, 0); text = '1'; lf = await play(x, 'RCC');
    ok('"Nonartifact spells you cast have improvise": an artifact is tapped for {1}', where(x) === 'battlefield' && y.tapped === true && lf === 0, `${where(x)} ${y.tapped} ${lf}`);
    start(); y = put(statuary, 0); x = give(sword, 0); msgs = []; { const at0 = askText; askText = async (m, d) => { msgs.push(m); return '0'; }; lf = await play(x, 'CC'); askText = at0; }
    ok('…an artifact spell does not get it', !msgs.some(m => /improvise/.test(m)) && !y.tapped, msgs.join('|'));
    start(); lib(0); put(sliver, 0); give(bear, 0, 'library'); yes = true; x = give(sliv2, 0); await play(x, 'GCC'); await settle();
    ok('"Sliver spells you cast have cascade"', where(x) === 'battlefield' && named(0, 'battlefield', 'Grizzly Bears') === 1, `${where(x)} ${named(0, 'battlefield', 'Grizzly Bears')}`);
    start(); lib(0); put(sliver, 0); give(goblin, 0, 'library'); yes = true; x = give(bear, 0); await play(x, 'GC'); await settle();
    ok('…a spell that is not a Sliver does not cascade', named(0, 'battlefield', 'Test Goblin') === 0, named(0, 'battlefield', 'Test Goblin'));
    start(); put(prism, 0); x = give(shock, 0); want = [{ p: 1 }]; await play(x, 'R'); l1 = P(1).life; yes = false; x = give(shock, 0); want = [{ p: 1 }]; await play(x, 'R'); await settle();
    ok('"Instant and sorcery spells you cast have storm": the second is copied once', P(1).life === l1 - 4, P(1).life - l1);
    start(); put(ctt, 0); x = give(shock, 0); want = [{ p: 1 }]; await play(x, 'R'); await settle();
    ok('"Instant and sorcery spells you control have rebound": exiled as it resolves', where(x) === 'exile' && x.rebound != null, `${where(x)} ${x.rebound}`);

    // ---------- entering untapped ----------
    start(); put(spel, 0); x = give(tapland, 0); await playAny(findInst(x.uid)); await wait(40);
    ok('"Lands you control enter untapped": a tapland comes in untapped', where(x) === 'battlefield' && !x.tapped, `${where(x)} ${x.tapped}`);
    msgs = []; yes = m => { msgs.push(m); return false; }; G.landsPlayed = 0; P(0).lands = 0; x = give(shockl, 0); putOnto(x, 0); await wait(40);
    ok('…a shock land asks for nothing', where(x) === 'battlefield' && !x.tapped && !msgs.length, `${x.tapped} ${msgs.join('|')}`);
    x = give(tapland, 0); putOnto(x, 0, true); await wait(40);
    ok('…a land put onto the battlefield tapped by an effect too', !x.tapped, String(x.tapped));
    x = give(bear, 0); putOnto(x, 0, true); await wait(40);
    ok('…but not something that is not a land', x.tapped === true, String(x.tapped));
    start(); put(spel, 1); x = give(tapland, 0); putOnto(x, 0); await wait(40);
    ok('…an opponent\'s copy does nothing for you', x.tapped === true, String(x.tapped));
    yes = true;

    // ---------- abilities as though with haste ----------
    start(); x = put(tapper, 0); x.sick = true; l0 = P(0).life; await use(x, /gain 1 life/, '');
    ok('a summoning-sick creature can\'t use {T}', P(0).life === l0 && !x.tapped, `${P(0).life - l0}`);
    put(elixir, 0); await use(x, /gain 1 life/, '');
    ok('Thousand-Year Elixir: it can', P(0).life === l0 + 1 && x.tapped, `${P(0).life - l0} ${x.tapped}`);
    start(); x = put(tapper, 0); x.sick = true; put(elixir, 0); G.phase = 'attack'; toasts.length = 0; await toggleAttack(x, 0, 1);
    ok('…it still can\'t attack', x.atkP == null, x.atkP);
    G.phase = 'main1';

    // ---------- lasting prevention ----------
    start(); put(chasm, 1); x = give(shock, 0); want = [{ p: 1 }]; l1 = P(1).life; await play(x, 'R');
    ok('Glacial Chasm: damage from a spell is prevented', P(1).life === l1, P(1).life - l1);
    a = put(bear, 0); a.sick = false; G.phase = 'attack'; await toggleAttack(a, 0, 1); await combat();
    ok('…and combat damage', P(1).life === l1, P(1).life - l1);
    start(); a = put(dawn, 1); x = give(shock, 0); want = [{ uid: a.uid }]; await play(x, 'R');
    ok('"Prevent all damage that would be dealt to this creature"', !a.dmg, a.dmg);
    start(); a = put(bear, 0); put(sandskin, 1, { att: a.uid }); b = put(goblin, 1); a.sick = false; G.phase = 'attack'; await toggleAttack(a, 0, 1); nextPhase(); await settle(); b.blk = a.uid; await combat();
    ok('Sandskin: no combat damage to or from the enchanted creature', where(b) === 'battlefield' && !a.dmg && !b.dmg, `${where(b)} ${a.dmg} ${b.dmg}`);
    x = give(shock, 1); want = [{ uid: a.uid }]; mana(1, 'R'); await playCard(findInst(x.uid)); await settle();
    ok('…but a spell still hurts it', where(a) === 'graveyard', where(a));
    P(1).pool = null;
    start(); a = put(bear, 0); put(defang, 1, { att: a.uid }); a.sick = false; l1 = P(1).life; G.phase = 'attack'; await toggleAttack(a, 0, 1); await combat();
    ok('"Prevent all damage that would be dealt by enchanted creature"', P(1).life === l1, P(1).life - l1);
    start(); a = put(beast, 0); b = put(gomazoa, 1); a.sick = false; G.phase = 'attack'; await toggleAttack(a, 0, 1); nextPhase(); await settle(); b.blk = a.uid; await combat();
    ok('"Prevent all combat damage that would be dealt to this creature"', where(b) === 'battlefield' && !b.dmg, `${where(b)} ${b.dmg}`);
    x = give(shock, 0); want = [{ uid: b.uid }]; await play(x, 'R');
    ok('…noncombat damage is dealt', b.dmg === 2, b.dmg);
    start(); b = put(lancer, 1); a = put(beast, 0); a.sick = false; G.phase = 'attack'; await toggleAttack(a, 0, 1); nextPhase(); await settle(); b.blk = a.uid; await combat();
    ok('"…by creatures": a creature\'s damage is prevented', where(b) === 'battlefield' && !b.dmg, `${where(b)} ${b.dmg}`);
    G.phase = 'main1'; x = give(shock, 0); want = [{ uid: b.uid }]; await play(x, 'R');
    ok('…a spell\'s is not', b.dmg === 2, b.dmg);
    start(); put(sanctum, 1); b = put(bear, 1); a = put(bear, 0); x = give(shock, 0); want = [{ uid: b.uid }]; await play(x, 'R'); x = give(shock, 0); want = [{ uid: a.uid }]; await play(x, 'R');
    ok('"Prevent all damage that would be dealt to creatures you control"', !b.dmg && where(a) === 'graveyard', `${b.dmg} ${where(a)}`);
    start(); b = put(bear, 1); put(magebane, 1, { att: b.uid }); x = give(shock, 0); want = [{ uid: b.uid }]; await play(x, 'R');
    ok('"Prevent all noncombat damage that would be dealt to equipped creature"', !b.dmg, b.dmg);
    a = put(beast, 0); a.sick = false; G.phase = 'attack'; await toggleAttack(a, 0, 1); nextPhase(); await settle(); b.blk = a.uid; await combat();
    ok('…combat damage is dealt', b.dmg === 5 || where(b) === 'graveyard' || (b.dmg || 0) > 0, `${b.dmg} ${where(b)}`);
    start(); b = put(phantom, 1, { counters: { '+1/+1': 2 } }); x = give(shock, 0); want = [{ uid: b.uid }]; await play(x, 'R');
    ok('Phantom: the damage is prevented and a +1/+1 counter comes off', !b.dmg && b.counters['+1/+1'] === 1 && where(b) === 'battlefield', `${b.dmg} ${JSON.stringify(b.counters)} ${where(b)}`);

    // ---------- tokens plus more ----------
    start(); put(xorn, 0); await cast(treas, 0, 'R');
    ok('Xorn: a Treasure and one more', toks(0).filter(q => q.card.name === 'Treasure').length === 2, toks(0).map(q => q.card.name).join(','));
    await cast(squirrels, 0, 'G');
    ok('…other tokens get nothing extra', toks(0).filter(q => q.card.name === 'Squirrel').length === 2 && toks(0).length === 4, toks(0).map(q => q.card.name).join(','));
    start(); put(chatter, 0); await cast(treas, 0, 'R');
    ok('Chatterfang: that many Squirrels as well', toks(0).filter(q => q.card.name === 'Treasure').length === 1 && toks(0).filter(q => /Squirrel/.test(q.card.type) && pt(q, 0).join('/') === '1/1').length === 1, toks(0).map(q => q.card.name).join(','));
    await cast(squirrels, 0, 'G');
    ok('…two Squirrels made: two more', toks(0).filter(q => /Squirrel/.test(q.card.type)).length === 5, toks(0).map(q => q.card.name).join(','));
    start(); put(took, 0); await cast(squirrels, 0, 'G');
    ok('Peregrin Took: one Food on top, however many tokens', toks(0).filter(q => q.card.name === 'Food').length === 1 && toks(0).length === 3, toks(0).map(q => q.card.name).join(','));
    start(); put(ojer, 0); await cast(squirrels, 0, 'G'); await cast(treas, 0, 'R');
    ok('Ojer Taq: three times as many creature tokens, other tokens as they are', toks(0).filter(q => /Squirrel/.test(q.card.type)).length === 6 && toks(0).filter(q => q.card.name === 'Treasure').length === 1, toks(0).map(q => q.card.name).join(','));
    start(); put(took, 1); await cast(squirrels, 0, 'G');
    ok('…an opponent\'s Took does nothing for you', toks(0).length === 2 && toks(1).length === 0, `${toks(0).length} ${toks(1).length}`);

    // ---------- "During your turn, …" ----------
    ok('Personal Sanctuary: nothing is left to the players', !unread(sanct2), unread(sanct2));
    ok('Guardian Naga: nothing is left to the players', !unread(naga), unread(naga));
    start(); put(sanct2, 0); x = give(shock, 0); want = [{ p: 0 }]; l0 = P(0).life; await play(x, 'R');
    ok('"During your turn, prevent all damage that would be dealt to you": on your turn', P(0).life === l0, P(0).life - l0);
    start(); put(sanct2, 1); x = give(shock, 0); want = [{ p: 1 }]; l1 = P(1).life; await play(x, 'R');
    ok('…not on somebody else\'s turn', P(1).life === l1 - 2, P(1).life - l1);
    start(); put(abol, 0); x = give(shock, 1); want = [{ p: 0 }]; l0 = P(0).life; mana(1, 'R'); toasts.length = 0; await playCard(findInst(x.uid)); await settle();
    ok('Grand Abolisher still stops opponents on your turn', where(x) === 'hand' && P(0).life === l0, `${where(x)} ${P(0).life - l0} ${toasts.join('|')}`);
    P(1).pool = null;
    start(); put(abol, 1); x = give(shock, 0); want = [{ p: 1 }]; l1 = P(1).life; await play(x, 'R');
    ok('…and nobody on another turn', P(1).life === l1 - 2, P(1).life - l1);
    start(); a = put(naga, 0); x = give(shock, 0); want = [{ uid: a.uid }]; await play(x, 'R');
    ok('Guardian Naga: no damage to it on your turn', !a.dmg, a.dmg);
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
