// Energy with reminder text, names of two people, "you may [a price]. If you do", countering abilities,
// combat-only prevention, connive X, cards that put themselves into the library, chosen creature types.
//   bash run.sh tests65.js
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
    const slith = mk('Test Slith', 'Creature — Slith', '{1}{R}', 'When this creature enters, you get {E}{E} (two energy counters).', '2/2', 2);
    const pair = mk('Don and Raph, Test Pair', 'Legendary Creature — Turtle Ninja', '{1}{G}', 'When Don and Raph enter, you gain 3 life.\nWhenever Don and Raph attack, draw a card.', '2/2', 2);
    const spy = mk('Test Spy', 'Creature — Vampire', '{1}{B}', 'When this creature enters, you may pay 2 life. If you do, draw a card.', '2/1', 2);
    const banon = mk('Test Returner', 'Creature — Human', '{1}{W}', 'When this creature enters, you may pay {1} and discard a card. If you do, you gain 4 life.', '2/2', 2);
    const trawler = mk('Test Trawler', 'Creature — Human', '{2}{U}', 'When this creature enters, you may exile a creature card from your graveyard. When you do, create a 2/2 black Zombie creature token.', '2/2', 3);
    const tinker = mk('Test Tinkerer', 'Creature — Human Artificer', '{1}{U}', 'When this creature enters, you may pay {E}{E}. If you do, draw a card.', '1/1', 2);
    const guide = mk('Test Guiding Hydra', 'Creature — Hydra', '{G}', 'Whenever this creature attacks, you may remove a +1/+1 counter from this creature. If you do, you gain 2 life.', '1/1', 1);
    const stifle = mk('Test Stifle', 'Instant', '{U}', 'Counter target activated or triggered ability.', '', 1);
    const healer = mk('Test Healer', 'Creature — Human Cleric', '{1}{W}', 'When this creature enters, you gain 5 life.', '1/1', 2);
    const horn = mk('Test Horn', 'Instant', '{W}', 'Prevent all combat damage that would be dealt by target creature this turn.', '', 1);
    const ping = mk('Test Slinger', 'Creature — Goblin', '{1}{R}', '{T}: This creature deals 1 damage to any target.\nWhenever this creature deals combat damage to a player, draw a card.', '2/2', 2);
    const fog = mk('Test Fog', 'Instant', '{G}', 'Prevent all combat damage that would be dealt this turn.', '', 1);
    const crack = mk('Test Skullcrack', 'Instant', '{R}', "Damage can't be prevented this turn.", '', 1);
    const vault = mk('Test Vault', 'Instant', '{U}', 'Target creature you control connives X, where X is the number of creatures that died this turn.', '', 1);
    const rider = mk('Test Rider', 'Creature — Zombie Knight', '{1}{B}{B}', 'When this creature dies, put it on the bottom of its owner\'s library.', '2/3', 3);
    const recall = mk('Test Recall', 'Sorcery', '{U}', 'Draw a card. Put Test Recall on the bottom of its owner\'s library.', '', 1);
    const banner = mk('Test Banner', 'Artifact', '{2}', 'As this artifact enters, choose a creature type.\nCreatures you control of the chosen type get +1/+1.', '', 2);
    const elf = mk('Test Elf', 'Creature — Elf Druid', '{G}', '', '1/1', 1);
    const all = [land, bear, beast, relic, shock, slith, pair, spy, banon, trawler, tinker, guide, stifle, healer, horn, ping, fog, crack, vault, rider, recall, banner, elf];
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
    let t, a, n0;

    for (const c of [slith, pair, spy, banon, trawler, tinker, guide, healer, ping, rider]) ok(`${c.name}: nothing is left to the players`, !unread(c) && !trigMan(c), unread(c) + ' / ' + trigMan(c));
    for (const s of ['Counter target activated or triggered ability.', 'Counter target spell, activated ability, or triggered ability.', 'Counter target activated ability.', 'You may pay 3 life. If you do, draw a card.',
      'You may sacrifice two Foods. If you do, draw a card.', 'You may tap two untapped creatures you control. If you do, draw a card.', 'You may discard a nonland card. If you do, draw a card.', 'You may pay {1} and 2 life. If you do, draw a card.',
      'You may exile two cards from your graveyard. When you do, ~ deals 2 damage to any target.', 'Prevent all combat damage target creature would deal this turn.'])
      ok(`read: ${s}`, !manual(s), manual(s));

    // ---------- reminder text in the middle of a line; a name that is two people ----------
    start(); x = await cast(slith, 0, 'RC');
    ok('"you get {E}{E} (two energy counters)." gives two energy', P(0).energy === 2, P(0).energy);
    start(); lib(0); l = P(0).life; x = await cast(pair, 0, 'GC');
    ok('"When Don and Raph enter, …" is the card entering', P(0).life === l + 3, P(0).life - l);
    x.sick = false; h = hand(0); G.phase = 'attack'; await toggleAttack(x, 0, 1); nextPhase(); await settle(); await wait(40);
    ok('"Whenever Don and Raph attack, …" is the card attacking', hand(0) === h + 1, hand(0) - h);

    // ---------- "You may [a price]. If you do, …" ----------
    start(); lib(0); yes = true; l = P(0).life; h = hand(0); await cast(spy, 0, 'BC');
    ok('"You may pay 2 life. If you do, draw a card": paying', P(0).life === l - 2 && hand(0) === h + 1, `${P(0).life - l} ${hand(0) - h}`);
    start(); lib(0); yes = false; l = P(0).life; h = hand(0); await cast(spy, 0, 'BC'); yes = true;
    ok('…not paying', P(0).life === l && hand(0) === h, `${P(0).life - l} ${hand(0) - h}`);
    start(); lib(0); P(0).life = 1; l = P(0).life; h = hand(0); await cast(spy, 0, 'BC');
    ok('…life that isn\'t there can\'t be paid', P(0).life === 1 && hand(0) === h, `${P(0).life} ${hand(0) - h}`);
    start(); give(bear, 0); yes = true; l = P(0).life; x = give(banon, 0); lf = await play(x, 'WCC');
    ok('"You may pay {1} and discard a card. If you do, …": both are paid', P(0).life === l + 4 && lf === 0 && hand(0) === 0 && P(0).z.graveyard.length === 1, `${P(0).life - l} left ${lf} hand ${hand(0)}`);
    start(); yes = true; l = P(0).life; x = give(banon, 0); lf = await play(x, 'WCC');
    ok('…with no card to discard it can\'t be paid, and the mana stays', P(0).life === l && lf === 1, `${P(0).life - l} left ${lf}`);
    start(); give(bear, 0, 'graveyard'); yes = true; await cast(trawler, 0, 'UCC');
    ok('"You may exile a creature card from your graveyard. When you do, create a Zombie"', toks(0).length === 1 && P(0).z.exile.length === 1 && !P(0).z.graveyard.length, `${toks(0).length} ${P(0).z.exile.length} ${P(0).z.graveyard.length}`);
    start(); give(land, 0, 'graveyard'); yes = true; await cast(trawler, 0, 'UCC');
    ok('…a land card is not a creature card', !toks(0).length && P(0).z.graveyard.length === 1, `${toks(0).length}`);
    start(); lib(0); P(0).energy = 3; yes = true; h = hand(0); x = give(tinker, 0); lf = await play(x, 'UCCC');
    ok('"You may pay {E}{E}. If you do, …" is paid in energy, not mana', P(0).energy === 1 && hand(0) === h + 1 && lf === 2, `energy ${P(0).energy} hand ${hand(0) - h} left ${lf}`);
    start(); lib(0); P(0).energy = 1; yes = true; h = hand(0); x = give(tinker, 0); lf = await play(x, 'UCCC');
    ok('…and not at all without enough energy', P(0).energy === 1 && hand(0) === h && lf === 2, `energy ${P(0).energy} hand ${hand(0) - h} left ${lf}`);
    start(); x = put(guide, 0); x.counters['+1/+1'] = 2; yes = true; l = P(0).life; G.phase = 'attack'; await toggleAttack(x, 0, 1); nextPhase(); await settle(); await wait(40);
    ok('"You may remove a +1/+1 counter from this creature. If you do, …"', x.counters['+1/+1'] === 1 && P(0).life === l + 2, `${JSON.stringify(x.counters)} ${P(0).life - l}`);

    // ---------- countering an ability ----------
    start(); l = P(0).life; y = give(healer, 0); mana(0, 'WC'); await playAny(findInst(y.uid)); await wait(60); await resolveTop(); await wait(60);
    t = stackItems().find(f => f.x.abil);
    ok('(the creature is in and its trigger is on the stack)', !!t && where(y) === 'battlefield', `${!!t} ${where(y)}`);
    want = [{ uid: t ? t.x.uid : -1 }]; x = give(stifle, 1); mana(1, 'U'); await playAny(findInst(x.uid)); await wait(60); await settle();
    ok('"Counter target activated or triggered ability": the trigger never happens', P(0).life === l && !stackItems().length && where(x) === 'graveyard', `${P(0).life - l} ${stackItems().length} ${where(x)}`);
    start(); y = give(shock, 1); want = [{ p: 0 }]; mana(1, 'R'); await playAny(findInst(y.uid)); await wait(60);
    ok('…a spell is not an ability: it can\'t be the target', candidates(effectProgram('Counter target activated or triggered ability.').T[0], 0, null).length === 0 && candidates(effectProgram('Counter target spell, activated ability, or triggered ability.').T[0], 0, null).length === 1);
    await settle();

    // ---------- prevention ----------
    start(); lib(0); a = put(ping, 0); want = [{ uid: a.uid }]; await cast(horn, 1, 'W'); l = P(1).life; h = hand(0); G.phase = 'attack'; await toggleAttack(a, 0, 1); await combat();
    ok('"Prevent all combat damage that would be dealt by target creature": none is dealt, and nothing sees it dealt', P(1).life === l && hand(0) === h, `${P(1).life - l} ${hand(0) - h}`);
    a.tapped = false; G.phase = 'main2'; want = [{ p: 1 }]; r = await use(a, /deals 1 damage/, '');
    ok('…its other damage is still dealt', P(1).life === l - 1, `${r} ${P(1).life - l}`);
    start(); a = put(beast, 0); await cast(fog, 1, 'G'); await cast(crack, 0, 'R'); l = P(1).life; G.phase = 'attack'; await toggleAttack(a, 0, 1); await combat();
    ok('"Damage can\'t be prevented this turn" beats "prevent all combat damage"', P(1).life === l - 4, P(1).life - l);
    start(); a = put(beast, 0); await cast(fog, 1, 'G'); l = P(1).life; G.phase = 'attack'; await toggleAttack(a, 0, 1); await combat();
    ok('…which otherwise still works', P(1).life === l, P(1).life - l);

    // ---------- connive X ----------
    start(); lib(0); b = put(bear, 0); h = hand(0); want = [{ uid: b.uid }]; await cast(vault, 0, 'U');
    ok('Connive X with X = 0: nothing is drawn or discarded', hand(0) === h && !b.counters['+1/+1'] && P(0).z.graveyard.length === 1, `${hand(0) - h} ${P(0).z.graveyard.length}`);

    // ---------- a card that puts itself into its library ----------
    start(); x = put(rider, 0); n0 = P(0).z.library.length; moveInst(x.uid, 0, 'graveyard'); await settle(); await wait(40);
    ok('"When this creature dies, put it on the bottom of its owner\'s library"', where(x) === 'library' && P(0).z.library[P(0).z.library.length - 1] === x, where(x));
    start(); lib(0); x = await cast(recall, 0, 'U');
    ok('A spell that says to put itself on the bottom of its owner\'s library goes there, not to the graveyard', where(x) === 'library' && P(0).z.library[P(0).z.library.length - 1] === x && hand(0) === 1, `${where(x)} ${hand(0)}`);

    // ---------- a chosen creature type ----------
    start(); a = put(elf, 0); b = put(bear, 0); x = put(banner, 0, { chosen: 'Elf' });
    ok('"Creatures you control of the chosen type get +1/+1"', pt(a, 0).join('/') === '2/2' && pt(b, 0).join('/') === '2/2', `${pt(a, 0).join('/')} ${pt(b, 0).join('/')}`);
    ok('…and the game does not call that line left to the players', !unreadLines(banner, linesOf(x)).length, JSON.stringify(unreadLines(banner, linesOf(x))));
    for (const [t0, tx] of [['Enchantment', 'You may play an additional land on each of your turns.'], ['Enchantment — Aura', 'Enchant creature\nEnchanted creature doesn\'t untap during its controller\'s untap step.'], ['Enchantment — Aura', 'Enchant creature\nYou control enchanted creature.'], ['Artifact', 'You may play lands from your graveyard.'], ['Enchantment', 'Creature spells you control can\'t be countered.']]) {
      const c = mk('Test Static ' + strHash(tx), t0, '{1}', tx, '', 1);
      ok(`not called left to the players: ${tx.split('\n').pop()}`, !unread(c), unread(c));
    }
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
