// Blocking rules: extra blockers, lure, must be blocked, attack and block limits, damage as though unblocked.
//   bash run.sh tests73.js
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
    const ogre = mk('Test Ogre', 'Creature — Ogre', '{2}{R}', '', '3/3', 3);
    const wall = mk('Test Wall', 'Creature — Wall', '{1}{W}', 'Defender', '0/6', 2);
    const sagit = mk('Test Sagittars', 'Creature — Centaur Archer', '{3}{G}{W}', 'Reach\nThis creature can block an additional creature each combat.', '2/5', 5);
    const trio = mk('Test Trio', 'Creature — Kithkin Soldier', '{2}{W}{W}', 'First strike, vigilance\nThis creature can block any number of creatures.', '5/5', 4);
    const sands = mk('Test Sands', 'Enchantment', '{1}{W}', 'Creatures you control have vigilance.\nEach creature you control can block an additional creature each combat.', '', 2);
    const circlet = mk('Test Circlet', 'Artifact — Equipment', '{2}', 'Equipped creature can block an additional creature each combat.\nEquip {1}', '', 2);
    const bard = mk('Test Bard', 'Creature — Elf Shaman', '{3}{G}{G}', 'All creatures able to block this creature do so.', '2/4', 5);
    const lure = mk('Test Lure', 'Enchantment — Aura', '{1}{G}{G}', 'Enchant creature\nAll creatures able to block enchanted creature do so.', '', 3);
    const soldier = mk('Test Foretold', 'Creature — Soldier', '{1}{W}', 'This creature must be blocked if able.', '2/2', 2);
    const screen = mk('Test Screen', 'Artifact Creature — Wall', '{2}', 'Defender\nThis creature blocks each combat if able.', '2/1', 2);
    const golem = mk('Test Golem', 'Artifact Creature — Golem', '{4}', 'This creature attacks or blocks each combat if able.', '4/3', 4);
    const arbiter = mk('Test Arbiter', 'Artifact Creature — Construct', '{4}', 'No more than one creature can attack each combat.\nNo more than one creature can block each combat.', '1/5', 4);
    const caverns = mk('Test Caverns', 'Enchantment', '{2}{R}{R}', 'No more than two creatures can attack each combat.\nNo more than two creatures can block each combat.', '', 4);
    const crawl = mk('Test Crawlspace', 'Artifact', '{3}', 'No more than two creatures can attack you each combat.', '', 3);
    const thorn = mk('Test Thorn', 'Creature — Elemental', '{5}{G}{G}', "You may have this creature assign its combat damage as though it weren't blocked.", '7/7', 7);
    const might = mk('Test Might', 'Enchantment — Aura', '{4}{G}', "Enchant creature\nEnchanted creature gets +3/+3.\nEnchanted creature's controller may have it assign its combat damage as though it weren't blocked.", '', 5);
    const prey = mk('Test Prey', 'Sorcery', '{G}', 'Target creature must be blocked this turn if able.\nDraw a card.', '', 1);
    const taunt = mk('Test Taunt', 'Sorcery', '{1}{G}{G}', 'All creatures able to block target creature this turn do so.', '', 3);
    const duel = mk('Test Duel', 'Sorcery', '{X}{G}', 'Target creature gets +2/+2 until end of turn and must be blocked this turn if able.', '', 1);
    const valor = mk('Test Valor', 'Instant', '{W}', 'Target creature can block any number of creatures this turn.', '', 1);
    const heroism = mk('Test Heroism', 'Instant', '{1}{W}', 'Untap target creature. It gets +2/+2 until end of turn and can block an additional creature this turn.', '', 2);
    const guardian = mk('Test Guardian', 'Creature — Spirit', '{2}{W}', '{W}: Untap this creature.\n{2}: This creature can block an additional creature this turn.', '1/4', 3);
    const all = [land, bear, beast, relic, shock, goblin, ogre, wall, sagit, trio, sands, circlet, bard, lure, soldier, screen, golem, arbiter, caverns, crawl, thorn, might, prey, taunt, duel, valor, heroism, guardian];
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
    const spellMan = c => { const st = spellText(c); return manual([...st.pre, ...(st.modes || [])].join('\n').replace(new RegExp(c.name, 'g'), '~')); };
    const abMan = c => abilitiesOf(c).map(a => manual(a.effect || '')).filter(Boolean).join(' | ');
    const toastsNow = () => toasts.splice(0, toasts.length).join(' || ');
    const sel = (b, a) => { selBlk = null; clickBlock(findInst(b.uid)); clickBlock(findInst(a.uid)); };
    let t, a, a2, a3, n0, k, d, l0, l1, msgs = [];

    for (const c of [sagit, trio, sands, circlet, bard, lure, soldier, screen, golem, arbiter, caverns, crawl, thorn, might, guardian]) ok(`${c.name}: nothing is left to the players`, !unread(c) && !abMan(c), unread(c) + ' / ' + abMan(c));
    for (const c of [prey, taunt, duel, valor, heroism]) ok(`${c.name}: nothing is left to the players`, !spellMan(c), spellMan(c));

    // ---------- blocking more than one creature ----------
    start(); a = put(bear, 0); a2 = put(ogre, 0); b = put(sagit, 1); G.phase = 'attack'; await toggleAttack(a, 0, 1); await toggleAttack(a2, 0, 1); nextPhase(); await settle();
    ok('the block step', phase() === 'block', phase());
    ok('"can block an additional creature": two', blockCap(b, 1) === 2 && blockCap(a, 0) === 1, `${blockCap(b, 1)} ${blockCap(a, 0)}`);
    sel(b, a); toastsNow(); clickBlock(findInst(b.uid));
    ok('…clicking it again offers the second block', selBlk === b.uid && /can block another creature/.test(toastsNow()), String(selBlk));
    clickBlock(findInst(a2.uid));
    ok('…it blocks both', b.blk === a.uid && JSON.stringify(b.blkX) === JSON.stringify([a2.uid]) && blockersOf(a2.uid).length === 1 && blockersOf(a.uid).length === 1, `${b.blk} ${JSON.stringify(b.blkX)}`);
    clickBlock(findInst(b.uid)); t = toastsNow();
    ok('…a third click takes the blocks back (it is full)', b.blk == null && !b.blkX, `${b.blk} ${JSON.stringify(b.blkX)} ${t}`);
    sel(b, a); clickBlock(findInst(b.uid)); clickBlock(findInst(a2.uid)); l1 = P(1).life; text = '2'; await combat(); text = '0';      // the defending player says how its damage is divided
    ok('…both attackers are blocked: no damage to the player, 2 + 3 damage kills the 2/5, and it deals its 2 to the first', P(1).life === l1 && where(b) === 'graveyard' && where(a) === 'graveyard' && where(a2) === 'battlefield', `${P(1).life - l1} ${where(b)} ${where(a)} ${where(a2)}`);
    start(); a = put(bear, 0); a2 = put(ogre, 0); a3 = put(goblin, 0); b = put(trio, 1); G.phase = 'attack'; for (const q of [a, a2, a3]) await toggleAttack(q, 0, 1); nextPhase(); await settle();
    sel(b, a); clickBlock(findInst(b.uid)); clickBlock(findInst(a2.uid)); clickBlock(findInst(b.uid)); clickBlock(findInst(a3.uid)); l1 = P(1).life;
    ok('"can block any number of creatures": three', blocksOf(b).length === 3, JSON.stringify(blocksOf(b)));
    { const at0 = askText; askText = async (t, d) => d; await combat(); askText = at0; }      // what is offered: enough to kill each in turn
    ok('…no damage gets through', P(1).life === l1 && where(b) === 'battlefield', `${P(1).life - l1} ${where(b)}`);
    start(); put(sands, 1); a = put(bear, 0); a2 = put(ogre, 0); b = put(wall, 1); G.phase = 'attack'; await toggleAttack(a, 0, 1); await toggleAttack(a2, 0, 1); nextPhase(); await settle();
    ok('"Each creature you control can block an additional creature"', blockCap(b, 1) === 2 && blockCap(a, 0) === 1, `${blockCap(b, 1)} ${blockCap(a, 0)}`);
    start(); b = put(wall, 1); put(circlet, 1, { att: b.uid }); y = put(wall, 1);
    ok('"Equipped creature can block an additional creature"', blockCap(b, 1) === 2 && blockCap(y, 1) === 1, `${blockCap(b, 1)} ${blockCap(y, 1)}`);
    start(); a = put(bear, 0); a2 = put(ogre, 0); b = put(wall, 1); G.phase = 'attack'; await toggleAttack(a, 0, 1); await toggleAttack(a2, 0, 1); nextPhase(); await settle();
    sel(b, a); clickBlock(findInst(b.uid));
    ok('an ordinary creature blocks one: the second click takes the block back', b.blk == null && selBlk == null, `${b.blk} ${selBlk}`);
    start(); a = put(bear, 0); a2 = put(ogre, 0); b = put(sagit, 1); G.phase = 'attack'; await toggleAttack(a, 0, 1); await toggleAttack(a2, 0, 1); nextPhase(); await settle();
    sel(b, a); clickBlock(findInst(b.uid)); clickBlock(findInst(a2.uid)); moveInst(a.uid, 0, 'hand');
    ok('…the first attacker leaves: it still blocks the other', b.blk === a2.uid && !(b.blkX || []).length, `${b.blk} ${JSON.stringify(b.blkX)}`);
    start(); b = put(wall, 1); want = [{ uid: b.uid }]; await cast(valor, 1, 'W');
    ok('"can block any number of creatures this turn"', blockCap(b, 1) >= 99, blockCap(b, 1));
    start(); b = put(wall, 1, { tapped: true }); want = [{ uid: b.uid }]; await cast(heroism, 1, 'WC');
    ok('"…gets +2/+2 until end of turn and can block an additional creature this turn"', blockCap(b, 1) === 2 && pt(b, 1).join('/') === '2/8' && !b.tapped, `${blockCap(b, 1)} ${pt(b, 1)} ${b.tapped}`);
    start(); b = put(guardian, 1); await use(b, /can block an additional/, 'CC');
    ok('an ability: "This creature can block an additional creature this turn"', blockCap(b, 1) === 2, blockCap(b, 1));

    // ---------- lure, must be blocked ----------
    start(); a = put(bard, 0); b = put(bear, 1); y = put(wall, 1); z = put(goblin, 1, { tapped: true }); G.phase = 'attack'; await toggleAttack(a, 0, 1); nextPhase(); await settle(); toastsNow();
    ok('lure is seen', lureOn(a, 0) && !lureOn(b, 1), `${lureOn(a, 0)}`);
    nextPhase(); await wait(30); t = toastsNow();
    ok('"All creatures able to block this creature do so": going on without the blocks is questioned', phase() === 'block' && /has to block Test Bard/.test(t), `${phase()} ${t}`);
    sel(b, a); sel(y, a); nextPhase(); await settle(); await wait(30); t = toastsNow();
    ok('…with every able creature blocking (a tapped one can\'t), combat goes on', phase() !== 'block' && !/has to block/.test(t), `${phase()} ${t}`);
    start(); a = put(bard, 0); b = put(bear, 1); G.phase = 'attack'; await toggleAttack(a, 0, 1); nextPhase(); await settle(); toastsNow(); nextPhase(); await wait(30); nextPhase(); await settle(); await wait(30);
    ok('…it is said once; pressing again goes on', phase() !== 'block', phase());
    start(); a = put(bear, 0); put(lure, 0, { att: a.uid }); b = put(wall, 1); G.phase = 'attack'; await toggleAttack(a, 0, 1); nextPhase(); await settle(); toastsNow(); nextPhase(); await wait(30); t = toastsNow();
    ok('Lure (the Aura)', lureOn(a, 0) && /has to block Grizzly Bears/.test(t), `${lureOn(a, 0)} ${t}`);
    start(); a = put(soldier, 0); b = put(wall, 1); G.phase = 'attack'; await toggleAttack(a, 0, 1); nextPhase(); await settle(); toastsNow(); nextPhase(); await wait(30); t = toastsNow();
    ok('"must be blocked if able"', mustBeBlockedOn(a, 0) && phase() === 'block' && /must be blocked if able/.test(t), `${phase()} ${t}`);
    sel(b, a); nextPhase(); await settle(); await wait(30);
    ok('…blocked by one creature is enough', phase() !== 'block', phase());
    start(); a = put(soldier, 0); b = put(wall, 1, { tapped: true }); G.phase = 'attack'; await toggleAttack(a, 0, 1); nextPhase(); await settle(); toastsNow(); nextPhase(); await settle(); await wait(30); t = toastsNow();
    ok('…nobody able to block: nothing is asked', !/must be blocked/.test(t), t);
    start(); a = put(bear, 0); b = put(wall, 1); want = [{ uid: a.uid }]; lib(0); await cast(prey, 0, 'G'); G.phase = 'attack'; await toggleAttack(a, 0, 1); nextPhase(); await settle(); toastsNow(); nextPhase(); await wait(30); t = toastsNow();
    ok('"Target creature must be blocked this turn if able"', a.mbbT === turnKey() && /must be blocked if able/.test(t), `${a.mbbT} ${t}`);
    start(); a = put(bear, 0); want = [{ uid: a.uid }]; await cast(taunt, 0, 'GGC');
    ok('"All creatures able to block target creature this turn do so"', lureOn(a, 0), String(lureOn(a, 0)));
    start(); a = put(bear, 0); want = [{ uid: a.uid }]; text = '0'; await cast(duel, 0, 'G');
    ok('"…gets +2/+2 until end of turn and must be blocked this turn if able"', mustBeBlockedOn(a, 0) && pt(a, 0).join('/') === '4/4', `${mustBeBlockedOn(a, 0)} ${pt(a, 0)}`);
    start(); a = put(bear, 0); b = put(screen, 1); G.phase = 'attack'; await toggleAttack(a, 0, 1); nextPhase(); await settle(); toastsNow(); nextPhase(); await wait(30); t = toastsNow();
    ok('"This creature blocks each combat if able"', phase() === 'block' && /blocks each combat if able/.test(t), `${phase()} ${t}`);
    start(); b = put(golem, 0); b.sick = false; G.phase = 'attack'; toastsNow(); nextPhase(); await wait(30); t = toastsNow();
    ok('"attacks or blocks each combat if able": the attack half', /attacks each combat if able/.test(t), t);

    // ---------- the bots follow them ----------
    start(); P(1).bot = true; a = put(bard, 0); b = put(bear, 1); y = put(wall, 1); G.phase = 'attack'; await toggleAttack(a, 0, 1); nextPhase(); await settle(); await wait(60);
    ok('a bot blocks a lure creature with everything', b.blk === a.uid && y.blk === a.uid, `${b.blk} ${y.blk}`);
    start(); P(1).bot = true; a = put(soldier, 0); b = put(goblin, 1); G.phase = 'attack'; await toggleAttack(a, 0, 1); nextPhase(); await settle(); await wait(60);
    ok('a bot blocks what must be blocked, even at a loss', b.blk === a.uid, String(b.blk));
    start(); P(1).bot = true; a = put(beast, 0); b = put(screen, 1); G.phase = 'attack'; await toggleAttack(a, 0, 1); nextPhase(); await settle(); await wait(60);
    ok('a bot\'s "blocks each combat if able" creature blocks', b.blk === a.uid, String(b.blk));

    // ---------- limits ----------
    start(); put(arbiter, 1); a = put(bear, 0); a2 = put(ogre, 0); G.phase = 'attack'; toastsNow(); await toggleAttack(a, 0, 1); await toggleAttack(a2, 0, 1); t = toastsNow();
    ok('"No more than one creature can attack each combat"', a.atkP === 1 && a2.atkP == null && /no more than one creature can attack each combat/.test(t), `${a.atkP} ${a2.atkP} ${t}`);
    start(); put(arbiter, 0); a = put(bear, 0); b = put(wall, 1); y = put(goblin, 1); G.phase = 'attack'; await toggleAttack(a, 0, 1); nextPhase(); await settle(); toastsNow(); sel(b, a); sel(y, a); t = toastsNow();
    ok('"No more than one creature can block each combat"', b.blk === a.uid && y.blk == null && /no more than one creature can block each combat/.test(t), `${b.blk} ${y.blk} ${t}`);
    start(); put(caverns, 1); a = put(bear, 0); a2 = put(ogre, 0); a3 = put(goblin, 0); G.phase = 'attack'; for (const q of [a, a2, a3]) await toggleAttack(q, 0, 1);
    ok('"No more than two creatures can attack each combat"', attackers().length === 2 && a3.atkP == null, attackers().length);
    start(3); put(crawl, 1); a = put(bear, 0); a2 = put(ogre, 0); a3 = put(goblin, 0); G.phase = 'attack'; await toggleAttack(a, 0, 1); await toggleAttack(a2, 0, 1); await toggleAttack(a3, 0, 1);
    ok('"No more than two creatures can attack you each combat": the third can\'t attack that player', a3.atkP == null && attackers().length === 2, `${a3.atkP} ${attackers().length}`);
    await toggleAttack(a3, 0, 2);
    ok('…but it can attack another player', a3.atkP === 2, a3.atkP);

    // ---------- as though it weren't blocked ----------
    start(); a = put(thorn, 0); b = put(wall, 1); G.phase = 'attack'; await toggleAttack(a, 0, 1); nextPhase(); await settle(); sel(b, a); l1 = P(1).life; msgs = []; yes = m => { msgs.push(m); return true; }; await combat(); await wait(60);
    ok('"assign its combat damage as though it weren\'t blocked": asked, and the 7 goes to the player', P(1).life === l1 - 7 && msgs.some(m => /as though it weren't blocked/.test(m)) && !b.dmg && where(b) === 'battlefield', `${P(1).life - l1} ${b.dmg} ${msgs.join('|')}`);
    start(); a = put(thorn, 0); b = put(wall, 1); G.phase = 'attack'; await toggleAttack(a, 0, 1); nextPhase(); await settle(); sel(b, a); l1 = P(1).life; yes = false; await combat(); await wait(60);
    ok('…declined: it fights the blocker', P(1).life === l1 && where(b) === 'graveyard', `${P(1).life - l1} ${where(b)}`);
    start(); a = put(bear, 0); put(might, 0, { att: a.uid }); b = put(wall, 1); G.phase = 'attack'; await toggleAttack(a, 0, 1); nextPhase(); await settle(); sel(b, a); l1 = P(1).life; yes = true; await combat(); await wait(60);
    ok('Indomitable Might (the Aura says it of the enchanted creature)', P(1).life === l1 - 5, P(1).life - l1);
    start(); a = put(thorn, 0); G.phase = 'attack'; await toggleAttack(a, 0, 1); l1 = P(1).life; msgs = []; yes = m => { msgs.push(m); return true; }; await combat(); await wait(60);
    ok('…unblocked: nothing is asked', P(1).life === l1 - 7 && !msgs.length, `${P(1).life - l1} ${msgs.join('|')}`);
    yes = true;
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
