// Rooms and their doors, prepared creatures, craft, battles.
//   bash run.sh tests62.js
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
    const ROOM = '(You may cast either half. That door unlocks on the battlefield. As a sorcery, you may pay the mana cost of a locked door to unlock it.)';
    const vents = mk('Test Vents // Test Maze', 'Enchantment — Room // Enchantment — Room', '{1}{B} // {3}{B}',
      `Test Vents: When you unlock this door, you gain 2 life.\n${ROOM}\n\nTest Maze: Creatures you control get +1/+1.\n${ROOM}`, '', 7, two('split', { bmana: '{3}{B}' }));
    const apparition = mk('Test Apparition', 'Creature — Spirit', '{2}{U}', 'Eerie — Whenever an enchantment you control enters and whenever you fully unlock a Room, you draw a card.', '1/3', 3);
    const eater = mk('Test Eater // Test Bite', 'Creature — Human Warlock // Sorcery', '{2}{B} // {B}',
      'Test Eater: This creature enters prepared. (While it\'s prepared, you may cast a copy of its spell. Doing so unprepares it.)\n\nTest Bite: You gain 3 life.', '3/2', 3, two('prepare', { bmana: '{B}' }));
    const shaper = mk('Test Shaper // Test Omit', 'Creature — Human Wizard // Instant', '{1}{U} // {U}',
      'Test Shaper: At the beginning of your upkeep, if this creature isn\'t prepared, it becomes prepared.\n\nTest Omit: Draw a card.', '1/1', 2, two('prepare', { bmana: '{U}' }));
    const waypoint = mk('Test Waypoint', 'Artifact', '{2}', '{1}: Target creature becomes prepared.\n{2}: Target creature becomes unprepared.', '', 2);
    const tome = mk('Test Tome // Test Chronicle', 'Artifact // Artifact Creature — Golem', '{2}',
      'Test Tome: Craft with artifact {3} ({3}, Exile this artifact, Exile an artifact you control or an artifact card from your graveyard: Return this card transformed under its owner\'s control. Craft only as a sorcery.)\n\nTest Chronicle: Flying', '', 2, two('transform', { bpt: '4/4' }));
    const mass = mk('Test Altar // Test Bonemass', 'Artifact // Artifact Creature — Horror', '{1}{B}',
      'Test Altar: Craft with one or more creatures {2}{B}\n\nTest Bonemass: Trample', '', 2, two('transform', { bpt: '5/5', bcol: 'B' }));
    const invasion = mk('Test Invasion // Test Skyclave', 'Battle — Siege // Creature — Elemental', '{3}{G}',
      'Test Invasion: (As a Siege enters, choose an opponent to protect it. You and others can attack it. When it\'s defeated, exile it, then cast it transformed.)\nWhen Test Invasion enters, you gain 2 life.\n\nTest Skyclave: Vigilance, haste', '', 4, two('transform', { bpt: '4/4', bcol: 'G', def: '3' }));
    const all = [land, bear, beast, relic, shock, vents, apparition, eater, shaper, waypoint, tome, mass, invasion];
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

    for (const c of [vents, apparition, eater, shaper, waypoint, tome, mass, invasion]) {
      ok(`${c.name}: nothing is left to the players`, !unread(c), unread(c));
      if (layoutOf(c)) ok(`…nor on its other part (${faceCard(c, 1).name})`, !unread(faceCard(c, 1)), unread(faceCard(c, 1)));
    }

    // ---------- Rooms ----------
    start(); lib(0); b = put(bear, 0); y = put(apparition, 0); x = give(vents, 0); optPick = 0; l = P(0).life; h = hand(0); lf = await play(x, 'BC');
    ok('A Room cast as its first door: that door is unlocked, the other is locked', where(x) === 'battlefield' && x.doors && x.doors[0] && !x.doors[1] && x.card.name === 'Test Vents' && lf === 0, `${where(x)} ${JSON.stringify(x.doors)} ${x.card.name} left ${lf}`);
    ok('…"When you unlock this door" happens as it enters', P(0).life === l + 2, P(0).life - l);
    ok('…it has only the unlocked door\'s abilities and mana value', pt(b, 0).join('/') === '2/2' && cmcOf(x) === 2, `${pt(b, 0).join('/')} ${cmcOf(x)}`);
    ok('…an enchantment entered: eerie', hand(0) === h - 1 + 1, hand(0) - h);
    ok('…nothing on the Room is left to the players', !unread(x.card), unread(x.card));
    h = hand(0); r = await use(x, /Unlock the second door/, 'BCCC');
    ok('Unlocking the other door costs its mana cost', r === 0 && x.doors[1] && x.card.name === 'Test Vents // Test Maze' && cmcOf(x) === 6, `${r} ${JSON.stringify(x.doors)} ${x.card.name} ${cmcOf(x)}`);
    ok('…and now what that door says holds', pt(b, 0).join('/') === '3/3', pt(b, 0).join('/'));
    ok('…"whenever you fully unlock a Room"', hand(0) === h + 1, hand(0) - h);
    ok('…no door is left to unlock', !abilitiesOf(cardNow(x)).some(a => a.kind === 'unlock'));
    start(); b = put(bear, 0); x = give(vents, 0); optPick = 1; l = P(0).life; lf = await play(x, 'BCCC');
    ok('A Room cast as its second door', x.doors && !x.doors[0] && x.doors[1] && x.card.name === 'Test Maze' && pt(b, 0).join('/') === '3/3' && P(0).life === l && lf === 0, `${JSON.stringify(x.doors)} ${x.card.name} ${pt(b, 0).join('/')}`);
    G.active = 1; r = await use(x, /Unlock the first door/, 'BC'); G.active = 0;
    ok('…a door is unlocked only as a sorcery', r === 'refused' && !x.doors[0], r);
    start(); b = put(bear, 0); x = give(vents, 0); moveInst(x.uid, 0, 'battlefield'); checkState();
    ok('A Room put onto the battlefield without being cast has both doors locked', x.doors && !x.doors[0] && !x.doors[1] && pt(b, 0).join('/') === '2/2' && abilitiesOf(cardNow(x)).filter(a => a.kind === 'unlock').length === 2 && cmcOf(x) === 0, `${JSON.stringify(x.doors)} ${abilitiesOf(cardNow(x)).length}`);
    { const pk = packGame(G); G = unpackGame(JSON.parse(JSON.stringify(pk))); checkState(); render(); x = findInst(x.uid).x; }
    ok('…a saved game keeps its doors', x.doors && !x.doors[0] && !x.doors[1] && x.base && x.base.id === vents.id);
    moveInst(x.uid, 0, 'hand');
    ok('…and in the hand it is the whole card again', x.card.id === vents.id && !x.doors && !x.base);

    // ---------- prepared ----------
    start(); x = await cast(eater, 0, 'BCC');
    ok('"This creature enters prepared"', where(x) === 'battlefield' && x.prep === true && /x:prep/.test(items(x)), `${where(x)} ${x.prep} ${items(x)}`);
    l = P(0).life; h = hand(0); lf = await menu(x, 'x:prep', 'BC');
    ok('A prepared creature casts a copy of its spell for the spell\'s cost', P(0).life === l + 3 && lf === 1 && !x.prep, `${P(0).life - l} left ${lf} ${x.prep}`);
    ok('…the copy is gone afterwards, and the creature stays', hand(0) === h && P(0).z.graveyard.length === 0 && where(x) === 'battlefield' && !stackItems().length, `${hand(0) - h} ${P(0).z.graveyard.length}`);
    ok('…unprepared, it offers nothing', !/x:prep/.test(items(x)));
    y = put(waypoint, 0); want = [{ uid: x.uid }]; await use(y, /becomes prepared/, 'C');
    ok('"Target creature becomes prepared"', x.prep === true);
    l = P(0).life; G.active = 1; toasts = []; lf = await menu(x, 'x:prep', 'BC'); G.active = 0;
    ok('…a sorcery copy can\'t be cast in another player\'s turn, and it stays prepared', P(0).life === l && x.prep === true && hand(0) === h, `${P(0).life - l} ${x.prep} ${toasts.join('|')}`);
    want = [{ uid: x.uid }]; await use(y, /becomes unprepared/, 'CC');
    ok('"Target creature becomes unprepared"', !x.prep);
    start(); lib(0); x = put(shaper, 0);
    ok('A creature put down without "enters prepared" is not prepared', !x.prep);
    await turn(); await turn();
    ok('"At the beginning of your upkeep, if this creature isn\'t prepared, it becomes prepared"', x.prep === true && G.active === 0, `${x.prep} ${G.active}`);
    G.phase = 'main1'; h = hand(0); G.active = 1; lf = await menu(x, 'x:prep', 'U'); G.active = 0;
    ok('…an instant copy can be cast at any time', hand(0) === h + 1 && !x.prep, `${hand(0) - h} ${x.prep}`);

    // ---------- craft ----------
    start(); x = put(tome, 0); toasts = []; r = await use(x, /^Craft/, 'CCC');
    ok('Craft needs something to craft with', r === 'refused' && where(x) === 'battlefield' && !x.flipped, `${r} ${toasts.join('|')}`);
    y = put(relic, 0); r = await use(x, /^Craft/, 'CCC');
    ok('Craft with artifact: both are exiled and it returns transformed', where(x) === 'battlefield' && x.flipped && x.card.name === 'Test Chronicle' && pt(x, 0).join('/') === '4/4' && kws(x, 0).has('flying') && where(y) === 'exile' && r === 0, `${where(x)} ${x.flipped} ${where(y)} ${r}`);
    start(); x = put(mass, 0); y = give(bear, 0, 'graveyard'); b = put(bear, 0); pickCards = async (t, its, o) => its.map(i => i.uid); r = await use(x, /^Craft/, 'BCC');
    ok('Craft with one or more creatures: from the battlefield and the graveyard', where(x) === 'battlefield' && x.flipped && where(y) === 'exile' && where(b) === 'exile' && (x.crafted || []).length === 2, `${where(x)} ${where(y)} ${where(b)} ${JSON.stringify(x.crafted)}`);
    pickCards = async (t, its, o) => its.slice(0, (o && o.need) || 1).map(i => i.uid);

    // ---------- battles ----------
    start(3); l = P(0).life; x = await cast(invasion, 0, 'GCCC');
    ok('A battle enters with its defense counters and a protector', where(x) === 'battlefield' && x.counters.defense === 3 && x.prot === 1 && !isCreature(x) && P(0).life === l + 2, `${where(x)} ${JSON.stringify(x.counters)} prot ${x.prot} ${P(0).life - l}`);
    ok('…its controller and the others may attack it, its protector may not', attackable(findInst(x.uid), 0) && attackable(findInst(x.uid), 2) && !attackable(findInst(x.uid), 1) && attackChoices(0).includes('pw:' + x.uid));
    b = put(bear, 0); G.phase = 'attack'; await toggleAttack(b, 0, 'pw:' + x.uid);
    ok('…a creature attacks the battle: its protector is the defending player', b.atkP === 1 && b.atkPW === x.uid, `${b.atkP} ${b.atkPW}`);
    await combat();
    ok('…combat damage removes defense counters', x.counters.defense === 1 && where(x) === 'battlefield', JSON.stringify(x.counters));
    G.phase = 'main1'; want = [{ uid: x.uid }]; yes = true; y = give(shock, 0); await play(y, 'R');
    ok('…so does other damage; with none left it is defeated, exiled and cast transformed for nothing', where(x) === 'battlefield' && x.flipped && x.card.name === 'Test Skyclave' && isCreature(x) && pt(x, 0).join('/') === '4/4' && !x.counters.defense && kws(x, 0).has('haste'), `${where(x)} ${x.flipped} ${x.card.name} ${JSON.stringify(x.counters)}`);
    start(); x = await cast(invasion, 0, 'GCCC'); yes = m => !/is defeated/.test(m); x.counters.defense = 0; checkState(); await settle(); yes = true;
    ok('…or it stays in exile if its controller doesn\'t cast it', where(x) === 'exile' && x.card.id === invasion.id, where(x));
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
