// Abilities that trigger an additional time, damage that is doubled or raised, life that can't be gained,
// ward with a price that is not mana, skipped draw steps, players with hexproof, Leylines, untapping in other
// players' untap steps, Gods, toughness as damage, defender, abilities that can't be activated, kept mana.
//   bash run.sh tests66.js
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
    const pan = mk('Test Harmonicon', 'Artifact', '{4}', 'If an artifact or creature entering causes a triggered ability of a permanent you control to trigger, that ability triggers an additional time.', '', 4);
    const healer = mk('Test Healer', 'Creature — Human Cleric', '{1}{W}', 'When this creature enters, you gain 5 life.', '1/1', 2);
    const warden = mk('Test Warden', 'Creature — Human Cleric', '{W}', 'Whenever another creature enters, you gain 1 life.', '1/1', 1);
    const teysa = mk('Test Teysa', 'Legendary Creature — Human Advisor', '{2}{W}{B}', 'If a creature dying causes a triggered ability of a permanent you control to trigger, that ability triggers an additional time.', '2/4', 4);
    const doomed = mk('Test Doomed', 'Creature — Human', '{B}', 'When this creature dies, draw a card.', '1/1', 1);
    const mourner = mk('Test Mourner', 'Creature — Human', '{1}{B}', 'Whenever another creature you control dies, you gain 1 life.', '1/3', 2);
    const isshin = mk('Test Isshin', 'Legendary Creature — Human Samurai', '{R}{W}{B}', 'If a creature attacking causes a triggered ability of a permanent you control to trigger, that ability triggers an additional time.', '3/4', 3);
    const raider = mk('Test Raider', 'Creature — Human Warrior', '{1}{R}', 'Whenever this creature attacks, you gain 2 life.', '2/2', 2);
    const prodigy = mk('Test Prodigy', 'Creature — Human Wizard', '{1}{R}', 'If a triggered ability of a Shaman or another Wizard you control triggers, that ability triggers an additional time.', '1/3', 2);
    const wiz = mk('Test Wizard', 'Creature — Human Wizard', '{1}{U}', 'When this creature enters, draw a card.', '1/1', 2);
    const staff = mk('Test Staff', 'Artifact — Equipment', '{2}', 'If a triggered ability of equipped creature triggers, that ability triggers an additional time.\nEquip {1}', '', 2);
    const delney = mk('Test Delney', 'Legendary Creature — Human Scout', '{2}{W}', 'If a triggered ability of a creature you control with power 2 or less triggers, that ability triggers an additional time.', '2/2', 3);
    const emanc = mk('Test Emancipation', 'Enchantment', '{3}{R}{R}{R}', 'If a source you control would deal damage to a permanent or player, it deals triple that damage to that permanent or player instead.', '', 6);
    const torbran = mk('Test Torbran', 'Legendary Creature — Dwarf Noble', '{1}{R}{R}{R}', 'If a red source you control would deal damage to an opponent or a permanent an opponent controls, it deals that much damage plus 2 instead.', '2/4', 4);
    const violence = mk('Test Violence', 'Enchantment', '{2}{R}{R}{R}', 'If a creature you control would deal damage to a permanent or player, it deals double that damage instead.', '', 5);
    const solphim = mk('Test Solphim', 'Legendary Creature — Phyrexian Horror', '{2}{R}{R}', 'If a source you control would deal noncombat damage to an opponent or a permanent an opponent controls, it deals double that damage to that player or permanent instead.', '5/4', 4);
    const barrier = mk('Test Barrier', 'Enchantment', '{2}{W}', 'If a source would deal damage to a creature you control, it deals that much damage minus 1 to that creature instead.', '', 3);
    const castig = mk('Test Castigator', 'Creature — Angel', '{2}{R}{R}', 'Flying, haste\nIf a source would deal damage to you, it deals double that damage to you instead.\nIf a source would deal damage to this creature, it deals double that damage to this creature instead.', '4/9', 4);
    const goblin = mk('Test Goblin', 'Creature — Goblin', '{1}{R}', '', '2/2', 2);
    const erebos = mk('Test Erebos', 'Legendary Enchantment', '{3}{B}', "Your opponents can't gain life.", '', 4);
    const remedy = mk('Test Remedy', 'Enchantment', '{1}{B}', "Players can't gain life.", '', 2);
    const vital = mk('Test Vitality', 'Creature — Angel', '{2}{W}', 'Flying\nIf you would gain life, you gain that much life plus 1 instead.', '2/2', 3);
    const crack = mk('Test Skullcrack', 'Instant', '{1}{R}', "Players can't gain life this turn. Damage can't be prevented this turn. Test Skullcrack deals 3 damage to target player or planeswalker.", '', 2);
    const heal = mk('Test Heal', 'Instant', '{W}', 'You gain 4 life.', '', 1);
    const mate = mk('Test Pridemate', 'Creature — Cat Soldier', '{1}{W}', 'Whenever you gain life, put a +1/+1 counter on this creature.', '2/2', 2);
    const cathar = mk('Test Cathar', 'Creature — Human Soldier', '{2}{W}', 'Ward—Pay 3 life.', '2/2', 3);
    const servant = mk('Test Servant', 'Artifact Creature — Construct', '{3}', 'Ward—Discard a card.', '2/2', 3);
    const evin = mk('Test Evin', 'Creature — Human Rogue', '{2}{B}', 'Ward—Sacrifice a creature.', '2/2', 3);
    const howler = mk('Test Howler', 'Creature — Merfolk', '{2}{U}', 'Ward—{2}, Pay 2 life.', '2/2', 3);
    const ping = mk('Test Slinger', 'Creature — Goblin', '{1}{R}', '{T}: This creature deals 1 damage to any target.', '1/1', 2);
    const necro = mk('Test Necro', 'Enchantment', '{B}{B}{B}', 'Skip your draw step.', '', 3);
    const orb = mk('Test Orb', 'Artifact', '{4}', 'You have hexproof.', '', 4);
    const mask = mk('Test Mask', 'Enchantment', '{2}{W}{W}', 'You have shroud.', '', 4);
    const leyline = mk('Test Leyline', 'Enchantment', '{2}{W}{W}', 'If this card is in your opening hand, you may begin the game with it on the battlefield.\nYou have hexproof.', '', 4);
    const muse = mk('Test Muse', 'Creature — Spirit', '{3}{G}{G}', "Untap all permanents you control during each other player's untap step.", '2/4', 5);
    const clock = mk('Test Clock', 'Artifact', '{4}', "Untap all artifacts you control during each other player's untap step.", '', 4);
    const skin = mk('Test Waterskin', 'Artifact', '{0}', "Untap this artifact during each other player's untap step.\n{T}: Add {C}.", '', 0);
    const heliod = mk('Test Heliod', 'Legendary Enchantment Creature — God', '{3}{W}', "Indestructible\nAs long as your devotion to white is less than five, Test Heliod isn't a creature.", '5/6', 4);
    const devotee = mk('Test Devotee', 'Enchantment', '{W}{W}{W}{W}', '', '', 4);
    const doran = mk('Test Doran', 'Legendary Creature — Treefolk Shaman', '{W}{B}{G}', 'Each creature assigns combat damage equal to its toughness rather than its power.', '0/5', 3);
    const wall = mk('Test Wall', 'Creature — Wall', '{1}{W}', 'Defender', '0/4', 2);
    const alert = mk('Test Alert', 'Enchantment', '{1}{W}{U}', "Each creature you control assigns combat damage equal to its toughness rather than its power.\nCreatures you control can attack as though they didn't have defender.", '', 3);
    const sentry = mk('Test Sentry', 'Creature — Wall', '{1}{G}', "Defender\nAs long as you control a creature with power 4 or greater, this creature can attack as though it didn't have defender.", '3/3', 2);
    const maze = mk('Test Maze', 'Creature — Wall', '{1}{U}', "Defender\n{U}: This creature can attack this turn as though it didn't have defender.", '4/5', 2);
    const ouphe = mk('Test Ouphe', 'Creature — Ouphe', '{1}{G}', "Activated abilities of artifacts can't be activated.", '2/2', 2);
    const rock = mk('Test Rock', 'Artifact', '{2}', '{T}: Add {C}.\n{2}, {T}: Draw a card.', '', 2);
    const matrix = mk('Test Matrix', 'Artifact', '{3}', "Activated abilities of artifacts and creatures can't be activated unless they're mana abilities.", '', 3);
    const linvala = mk('Test Linvala', 'Legendary Creature — Angel', '{2}{W}{W}', "Flying\nActivated abilities of creatures your opponents control can't be activated.", '3/4', 4);
    const omnath = mk('Test Omnath', 'Legendary Creature — Elemental', '{2}{G}', "You don't lose unspent green mana as steps and phases end.", '1/1', 3);
    const upwell = mk('Test Upwelling', 'Enchantment', '{3}{G}', "Players don't lose unspent mana as steps and phases end.", '', 4);
    const kruphix = mk('Test Kruphix', 'Legendary Enchantment', '{G}{U}', 'If you would lose unspent mana, that mana becomes colorless instead.', '', 2);
    const mimic = mk('Test Mimic', 'Artifact Creature — Shapeshifter', '{2}', 'As this creature enters, choose a creature type.\nThis creature is the chosen type in addition to its other types.\nEach other creature you control of the chosen type enters with an additional +1/+1 counter on it.', '2/1', 2);
    const renata = mk('Test Renata', 'Legendary Enchantment Creature — Demigod', '{2}{G}', 'Each other creature you control enters with an additional +1/+1 counter on it.', '0/2', 3);
    const elf = mk('Test Elf', 'Creature — Elf Druid', '{G}', '', '1/1', 1);
    const all = [land, bear, beast, relic, shock, pan, healer, warden, teysa, doomed, mourner, isshin, raider, prodigy, wiz, staff, delney, emanc, torbran, violence, solphim, barrier, castig, goblin, erebos, remedy, vital, crack, heal, mate, cathar, servant, evin, howler, ping, necro, orb, mask, leyline, muse, clock, skin, heliod, devotee, doran, wall, alert, sentry, maze, ouphe, rock, matrix, linvala, omnath, upwell, kruphix, mimic, renata, elf];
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
    const manual = t => effectProgram(t).steps.filter(s => s.op === 'manual').map(s => s.text).join(' | ');
    const trigMan = c => trigLines(c).filter(isTrigLine).map(l => manual(trigEffectOf(l))).filter(Boolean).join(' | ');
    const toks = p => P(p).z.battlefield.filter(y => y.token);
    const ctr = y => (y.counters || {})['+1/+1'] || 0;
    let t, a, n0, sp;

    for (const c of [pan, teysa, isshin, prodigy, staff, delney, emanc, torbran, violence, solphim, barrier, castig, erebos, remedy, vital, cathar, servant, evin, howler, necro, orb, mask, leyline, muse, clock, skin, doran, alert, sentry, maze, ouphe, matrix, linvala, omnath, upwell, kruphix, renata])
      ok(`${c.name}: nothing is left to the players`, !unread(c) && !trigMan(c), unread(c) + ' / ' + trigMan(c));
    ok('read: Skullcrack', !manual(crack.text.replace(/Test Skullcrack/g, '~')), manual(crack.text.replace(/Test Skullcrack/g, '~')));

    // ---------- abilities that trigger an additional time ----------
    start(); put(pan, 0); l = P(0).life; await cast(healer, 0, 'WC');
    ok('Panharmonicon: "When this creature enters, you gain 5 life" happens twice', P(0).life === l + 10, P(0).life - l);
    start(); l = P(0).life; await cast(healer, 0, 'WC');
    ok('…and once without it', P(0).life === l + 5, P(0).life - l);
    start(); put(pan, 0); put(warden, 0); l = P(0).life; await cast(bear, 0, 'GC');
    ok('…another permanent\'s "whenever another creature enters" twice as well', P(0).life === l + 2, P(0).life - l);
    start(); put(pan, 1); l = P(0).life; await cast(healer, 0, 'WC');
    ok('…an opponent\'s Panharmonicon does nothing for you', P(0).life === l + 5, P(0).life - l);
    start(); put(pan, 0); a = put(raider, 0); l = P(0).life; G.phase = 'attack'; await toggleAttack(a, 0, 1); await combat();
    ok('…an attack trigger is not an entering trigger', P(0).life === l + 2, P(0).life - l);
    start(); lib(0); put(teysa, 0); a = put(doomed, 0); b = put(mourner, 0); h = hand(0); l = P(0).life; want = [{ uid: a.uid }]; await cast(shock, 1, 'R');
    ok('Teysa: "When this creature dies, draw a card" twice', hand(0) === h + 2, hand(0) - h);
    ok('…and "whenever another creature you control dies" twice', P(0).life === l + 2, P(0).life - l);
    start(); lib(0); put(teysa, 0); h = hand(0); await cast(wiz, 0, 'UC');
    ok('…an entering trigger is not a dying trigger', hand(0) === h + 1, hand(0) - h);
    start(); put(isshin, 0); a = put(raider, 0); l = P(0).life; G.phase = 'attack'; await toggleAttack(a, 0, 1); await combat();
    ok('Isshin: "Whenever this creature attacks" twice', P(0).life === l + 4, P(0).life - l);
    start(); lib(0); put(prodigy, 0); h = hand(0); await cast(wiz, 0, 'UC');
    ok('Harmonic Prodigy: another Wizard\'s trigger twice', hand(0) === h + 2, hand(0) - h);
    start(); put(prodigy, 0); l = P(0).life; await cast(healer, 0, 'WC');
    ok('…a Cleric\'s trigger once', P(0).life === l + 5, P(0).life - l);
    start(); a = put(raider, 0); put(staff, 0, { att: a.uid }); l = P(0).life; G.phase = 'attack'; await toggleAttack(a, 0, 1); await combat();
    ok('Wizard\'s Staff: the equipped creature\'s trigger twice', P(0).life === l + 4, P(0).life - l);
    start(); a = put(raider, 0); b = put(goblin, 0); put(staff, 0, { att: b.uid }); l = P(0).life; G.phase = 'attack'; await toggleAttack(a, 0, 1); await combat();
    ok('…another creature\'s trigger once', P(0).life === l + 2, P(0).life - l);
    start(); put(delney, 0); l = P(0).life; await cast(healer, 0, 'WC');
    ok('Delney: a creature with power 2 or less triggers twice', P(0).life === l + 10, P(0).life - l);
    start(); put(delney, 0); a = put(raider, 0, { counters: { '+1/+1': 2 } }); l = P(0).life; G.phase = 'attack'; await toggleAttack(a, 0, 1); await combat();
    ok('…one with power 4 once', P(0).life === l + 2, P(0).life - l);

    // ---------- damage that is tripled, doubled, raised, lowered ----------
    start(); put(emanc, 0); l = P(1).life; want = [{ p: 1 }]; await cast(shock, 0, 'R');
    ok('Fiery Emancipation: 2 damage to a player is 6', P(1).life === l - 6, P(1).life - l);
    start(); put(emanc, 0); a = put(beast, 1); want = [{ uid: a.uid }]; await cast(shock, 0, 'R');
    ok('…2 damage to a 4/4 is 6: it dies', where(a) === 'graveyard', where(a));
    start(); put(emanc, 1); l = P(1).life; want = [{ p: 1 }]; await cast(shock, 0, 'R');
    ok('…an opponent\'s Emancipation does not triple your damage', P(1).life === l - 2, P(1).life - l);
    start(); put(emanc, 0); a = put(bear, 0); l = P(1).life; G.phase = 'attack'; await toggleAttack(a, 0, 1); await combat();
    ok('…combat damage is tripled too', P(1).life === l - 6, P(1).life - l);
    start(); put(torbran, 0); l = P(1).life; want = [{ p: 1 }]; await cast(shock, 0, 'R');
    ok('Torbran: a red spell deals 2 more to an opponent', P(1).life === l - 4, P(1).life - l);
    start(); put(torbran, 0); l = P(0).life; want = [{ p: 0 }]; await cast(shock, 0, 'R');
    ok('…not to yourself', P(0).life === l - 2, P(0).life - l);
    start(); put(torbran, 0); a = put(goblin, 0); b = put(bear, 0); l = P(1).life; G.phase = 'attack'; await toggleAttack(a, 0, 1); await toggleAttack(b, 0, 1); await combat();
    ok('…a red creature deals 2 more in combat, a green one does not', P(1).life === l - 6, P(1).life - l);
    start(); put(torbran, 0); put(emanc, 0); l = P(1).life; want = [{ p: 1 }]; await cast(shock, 0, 'R');
    ok('…tripled first, then 2 more: 8', P(1).life === l - 8, P(1).life - l);
    start(); put(violence, 0); a = put(bear, 0); l = P(1).life; G.phase = 'attack'; await toggleAttack(a, 0, 1); await combat();
    ok('Gratuitous Violence: a creature\'s damage is doubled', P(1).life === l - 4, P(1).life - l);
    start(); put(violence, 0); l = P(1).life; want = [{ p: 1 }]; await cast(shock, 0, 'R');
    ok('…a spell\'s is not', P(1).life === l - 2, P(1).life - l);
    start(); put(violence, 0); a = put(ping, 0); l = P(1).life; want = [{ p: 1 }]; await use(a, /damage/i);
    ok('…a creature\'s ability counts', P(1).life === l - 2, P(1).life - l);
    start(); put(solphim, 0); l = P(1).life; want = [{ p: 1 }]; await cast(shock, 0, 'R');
    ok('Solphim: noncombat damage is doubled', P(1).life === l - 4, P(1).life - l);
    start(); put(solphim, 0); a = put(bear, 0); l = P(1).life; G.phase = 'attack'; await toggleAttack(a, 0, 1); await combat();
    ok('…combat damage is not', P(1).life === l - 2, P(1).life - l);
    start(); put(barrier, 1); a = put(bear, 1); want = [{ uid: a.uid }]; await cast(shock, 0, 'R');
    ok('Lashknife Barrier: 2 damage to their creature is 1', where(a) === 'battlefield' && a.dmg === 1, `${where(a)} ${a.dmg}`);
    start(); put(castig, 1); l = P(1).life; want = [{ p: 1 }]; await cast(shock, 0, 'R');
    ok('Goldnight Castigator: damage to its controller is doubled', P(1).life === l - 4, P(1).life - l);
    start(); a = put(castig, 1); want = [{ uid: a.uid }]; await cast(shock, 0, 'R');
    ok('…and damage to itself', a.dmg === 4, a.dmg);
    start(); put(castig, 1); a = put(bear, 1); l = P(0).life; want = [{ uid: a.uid }]; await cast(shock, 0, 'R');
    ok('…not damage to something else', a.dmg === 2 || where(a) === 'graveyard', `${a.dmg} ${where(a)}`);

    // ---------- life that can't be gained; life gained with more ----------
    start(); put(erebos, 0); l = P(1).life; await cast(heal, 1, 'W');
    ok('"Your opponents can\'t gain life": the opponent gains nothing', P(1).life === l, P(1).life - l);
    l = P(0).life; await cast(heal, 0, 'W');
    ok('…you still do', P(0).life === l + 4, P(0).life - l);
    start(); put(erebos, 0); a = put(mate, 1); await cast(heal, 1, 'W');
    ok('…and "whenever you gain life" does not trigger', ctr(a) === 0, ctr(a));
    start(); put(remedy, 0); l = P(0).life; await cast(heal, 0, 'W');
    ok('"Players can\'t gain life": nobody does', P(0).life === l, P(0).life - l);
    start(); put(vital, 0); l = P(0).life; await cast(heal, 0, 'W');
    ok('"you gain that much life plus 1 instead": 4 becomes 5', P(0).life === l + 5, P(0).life - l);
    start(); put(vital, 0); a = put(mate, 0); await cast(heal, 0, 'W');
    ok('…and it is one gain, not two', ctr(a) === 1, ctr(a));
    start(); lib(0); lib(1); want = [{ p: 1 }]; l = P(1).life; await cast(crack, 0, 'RC'); n0 = P(1).life; await cast(heal, 1, 'W');
    ok('Skullcrack: 3 damage, and no life gained this turn', n0 === l - 3 && P(1).life === n0, `${n0 - l} ${P(1).life - n0}`);
    await turn(); await toMain(); n0 = P(1).life; await cast(heal, 1, 'W');
    ok('…next turn life can be gained again', P(1).life === n0 + 4, P(1).life - n0);

    // ---------- ward with a price that is not mana ----------
    start(); a = put(cathar, 1); yes = true; l = P(0).life; want = [{ uid: a.uid }]; await cast(shock, 0, 'R');
    ok('Ward—Pay 3 life: paid as the spell is cast', P(0).life === l - 3 && where(a) === 'graveyard', `${P(0).life - l} ${where(a)}`);
    start(); a = put(cathar, 1); yes = false; l = P(0).life; want = [{ uid: a.uid }]; x = await cast(shock, 0, 'R'); yes = true;
    ok('…not paying: the spell is not cast', P(0).life === l && where(a) === 'battlefield' && where(x) === 'hand', `${P(0).life - l} ${where(a)} ${where(x)}`);
    start(); a = put(cathar, 1); P(0).life = 2; want = [{ uid: a.uid }]; x = await cast(shock, 0, 'R');
    ok('…with 2 life it can\'t be paid', P(0).life === 2 && where(x) === 'hand', `${P(0).life} ${where(x)}`);
    start(); a = put(cathar, 0); l = P(0).life; want = [{ uid: a.uid }]; await cast(shock, 0, 'R');
    ok('…your own creature\'s ward asks nothing of you', P(0).life === l && where(a) === 'graveyard', `${P(0).life - l} ${where(a)}`);
    start(); a = put(servant, 1); b = give(bear, 0); want = [{ uid: a.uid }]; await cast(shock, 0, 'R');
    ok('Ward—Discard a card: a card is discarded', where(b) === 'graveyard' && where(a) === 'graveyard', `${where(b)} ${where(a)}`);
    start(); a = put(servant, 1); want = [{ uid: a.uid }]; x = await cast(shock, 0, 'R');
    ok('…with no other card in hand the spell is not cast', where(x) === 'hand' && where(a) === 'battlefield', `${where(x)} ${where(a)}`);
    start(); a = put(evin, 1); b = put(bear, 0); want = [{ uid: a.uid }]; await cast(shock, 0, 'R');
    ok('Ward—Sacrifice a creature: one is sacrificed', where(b) === 'graveyard' && where(a) === 'graveyard', `${where(b)} ${where(a)}`);
    start(); a = put(evin, 1); want = [{ uid: a.uid }]; x = await cast(shock, 0, 'R');
    ok('…with no creature the spell is not cast', where(x) === 'hand', where(x));
    start(); a = put(howler, 1); l = P(0).life; want = [{ uid: a.uid }]; x = give(shock, 0); lf = await play(x, 'RCC');
    ok('Ward—{2}, Pay 2 life: both', P(0).life === l - 2 && lf === 0 && where(a) === 'graveyard', `${P(0).life - l} left ${lf} ${where(a)}`);
    start(); a = put(howler, 1); l = P(0).life; want = [{ uid: a.uid }]; x = give(shock, 0); lf = await play(x, 'RC');
    ok('…without the {2} it is not cast', P(0).life === l && where(x) === 'hand', `${P(0).life - l} ${where(x)}`);
    start(); a = put(cathar, 1); b = put(ping, 0); l = P(0).life; want = [{ uid: a.uid }]; await use(b, /damage/i);
    ok('…an ability that targets it pays too', P(0).life === l - 3 && a.dmg === 1, `${P(0).life - l} ${a.dmg}`);

    // ---------- the draw step skipped; a player with hexproof or shroud; Leylines ----------
    start(); lib(0); lib(1); put(necro, 0); h = hand(0); await round();
    ok('"Skip your draw step": no card for the turn', hand(0) === h, hand(0) - h);
    start(); lib(0); lib(1); h = hand(0); await round();
    ok('…without it one card is drawn', hand(0) === h + 1, hand(0) - h);
    start(); put(orb, 1); sp = effectProgram('~ deals 2 damage to any target.').T[0];
    ok('"You have hexproof": an opponent can\'t target you', !candidates(sp, 0, null).some(c => c.k === 'player' && c.p === 1) && candidates(sp, 0, null).some(c => c.k === 'player' && c.p === 0));
    ok('…you can target yourself', candidates(sp, 1, null).some(c => c.k === 'player' && c.p === 1));
    start(); put(mask, 1);
    ok('"You have shroud": nobody can target you', !candidates(sp, 0, null).some(c => c.k === 'player' && c.p === 1) && !candidates(sp, 1, null).some(c => c.k === 'player' && c.p === 1));
    start(); x = give(leyline, 0); b = give(bear, 0); yes = true; await openingHandPlays(0);
    ok('Leyline: begins the game on the battlefield', where(x) === 'battlefield' && where(b) === 'hand', `${where(x)} ${where(b)}`);
    start(); x = give(leyline, 0); yes = false; await openingHandPlays(0); yes = true;
    ok('…or stays in hand if you say no', where(x) === 'hand', where(x));
    start(); P(1).bot = true; x = give(leyline, 1); G.mull = {}; delete G.mullBots; await mullCheck(); await wait(40);
    ok('…a bot begins with its Leyline too', where(x) === 'battlefield', where(x));

    // ---------- untapping in other players' untap steps ----------
    start(); lib(0); lib(1); put(muse, 0); a = put(bear, 0, { tapped: true }); b = put(relic, 0, { tapped: true }); await turn();
    ok('Seedborn Muse: your permanents untap in the other player\'s untap step', G.active === 1 && !a.tapped && !b.tapped, `${G.active} ${a.tapped} ${b.tapped}`);
    start(); lib(0); lib(1); a = put(bear, 0, { tapped: true }); await turn();
    ok('…without it they stay tapped', a.tapped === true, a.tapped);
    start(); lib(0); lib(1); put(clock, 0); a = put(bear, 0, { tapped: true }); b = put(relic, 0, { tapped: true }); await turn();
    ok('Unwinding Clock: artifacts only', a.tapped === true && !b.tapped, `${a.tapped} ${b.tapped}`);
    start(); lib(0); lib(1); a = put(skin, 0, { tapped: true }); b = put(relic, 0, { tapped: true }); await turn();
    ok('"Untap this artifact during each other player\'s untap step": itself only', !a.tapped && b.tapped === true, `${a.tapped} ${b.tapped}`);

    // ---------- a God with too little devotion is not a creature ----------
    start(); x = put(heliod, 0);
    ok('Heliod with devotion 1 is not a creature', !isCreature(x) && /Enchantment/.test(typeOf(x)) && !/God/.test(typeOf(x)), typeOf(x));
    a = put(devotee, 0);
    ok('…with devotion 5 it is', isCreature(x) && /God/.test(typeOf(x)), typeOf(x));
    moveInst(a.uid, 0, 'graveyard'); checkState();
    ok('…and stops being one when the devotion goes', !isCreature(x), typeOf(x));

    // ---------- combat damage equal to toughness; defender that may attack ----------
    start(); a = put(doran, 0); l = P(1).life; G.phase = 'attack'; await toggleAttack(a, 0, 1); await combat();
    ok('Doran: a 0/5 deals 5', P(1).life === l - 5, P(1).life - l);
    start(); a = put(wall, 0);
    ok('a creature with defender can\'t attack', !canAttackNow(a, 0));
    put(alert, 0); l = P(1).life;
    ok('High Alert: it can', canAttackNow(a, 0));
    G.phase = 'attack'; await toggleAttack(a, 0, 1); await combat();
    ok('…and a 0/4 deals 4', P(1).life === l - 4, P(1).life - l);
    start(); a = put(wall, 1); put(alert, 0);
    ok('…the opponent\'s Wall still can\'t', !canAttackNow(a, 1));
    start(); a = put(sentry, 0);
    ok('"As long as you control a creature with power 4 or greater, … can attack": not yet', !canAttackNow(a, 0));
    put(beast, 0);
    ok('…with a 4/4 it can', canAttackNow(a, 0));
    start(); a = put(maze, 0); r = await use(a, /attack/i, 'U');
    ok('"{U}: This creature can attack this turn as though it didn\'t have defender"', canAttackNow(a, 0), String(r));
    await round();
    ok('…only that turn', !canAttackNow(a, 0));

    // ---------- activated abilities that can't be activated ----------
    start(); lib(0); put(ouphe, 1); a = put(rock, 0); h = hand(0); r = await use(a, /draw/i);
    ok('Collector Ouphe: an artifact\'s ability is refused', r === 'refused' && hand(0) === h, String(r));
    P(0).pool = null;
    ok('…and it makes no mana', !planPayment(0, parseCost('{1}')));
    start(); a = put(rock, 0);
    ok('…without the Ouphe it does', !!planPayment(0, parseCost('{1}')));
    start(); lib(0); put(matrix, 1); a = put(rock, 0); h = hand(0); r = await use(a, /draw/i, 'CC');
    ok('Damping Matrix: the ability is refused', r === 'refused' && hand(0) === h, String(r));
    P(0).pool = null;
    ok('…but mana abilities work', !!planPayment(0, parseCost('{1}')));
    start(); put(linvala, 0); a = put(ping, 1); l = P(0).life; want = [{ p: 0 }]; r = await use(a, /damage/i);
    ok('Linvala: an opponent\'s creature can\'t use its ability', r === 'refused' && P(0).life === l, String(r));
    b = put(ping, 0); l = P(1).life; want = [{ p: 1 }]; r = await use(b, /damage/i);
    ok('…your own can', P(1).life === l - 1, String(r));

    // ---------- mana that is not lost ----------
    start(); put(omnath, 0); P(0).pool = { W: 0, U: 0, B: 0, R: 1, G: 2, C: 0 }; emptyPools();
    ok('Omnath: green mana stays, red goes', !!P(0).pool && P(0).pool.G === 2 && !P(0).pool.R, JSON.stringify(P(0).pool));
    start(); put(upwell, 0); P(1).pool = { W: 0, U: 0, B: 0, R: 1, G: 2, C: 0 }; emptyPools();
    ok('Upwelling: nobody loses mana', !!P(1).pool && P(1).pool.G === 2 && P(1).pool.R === 1, JSON.stringify(P(1).pool));
    start(); put(kruphix, 0); P(0).pool = { W: 0, U: 0, B: 0, R: 1, G: 2, C: 0 }; emptyPools();
    ok('Kruphix: unspent mana becomes colorless', !!P(0).pool && P(0).pool.C === 3 && !P(0).pool.G, JSON.stringify(P(0).pool));
    start(); P(0).pool = { W: 0, U: 0, B: 0, R: 1, G: 2, C: 0 }; emptyPools();
    ok('…otherwise it is lost', !P(0).pool, JSON.stringify(P(0).pool));

    // ---------- the chosen type the card itself is; others entering with one more counter ----------
    start(); x = put(mimic, 0, { chosen: 'Elf' });
    ok('Metallic Mimic is the chosen type', isSub(x, 'Elf') && !isSub(x, 'Goblin'));
    a = await cast(elf, 0, 'G'); b = await cast(bear, 0, 'GC');
    ok('…another Elf enters with a +1/+1 counter, a Bear does not', ctr(a) === 1 && ctr(b) === 0, `${ctr(a)} ${ctr(b)}`);
    ok('…and none of its lines is called left to the players', !unreadLines(mimic, linesOf(x)).length, JSON.stringify(unreadLines(mimic, linesOf(x))));
    start(); x = put(renata, 0); a = await cast(bear, 0, 'GC'); G.active = 1; b = await cast(bear, 1, 'GC'); G.active = 0;
    ok('Renata: your other creatures enter with one more counter, the opponent\'s do not', ctr(a) === 1 && ctr(b) === 0 && ctr(x) === 0, `${ctr(a)} ${ctr(b)} ${ctr(x)}`);
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
