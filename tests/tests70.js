// Keywords: teamwork, living metal, increment, storied, beam me up, paradigm, assist, conspire, demonstrate.
//   bash run.sh tests70.js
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
    const tactics = mk('Test Tactics', 'Instant', '{1}{R}', 'Teamwork 2\nYou gain 2 life. You gain 6 life instead if this spell was cast using teamwork.', '', 2);
    const heroes = mk('Test Heroes', 'Sorcery', '{G}', 'Teamwork 3\nYou gain 1 life. If this spell was cast using teamwork, draw a card.', '', 1);
    const hulk = mk('Test Hulk', 'Instant', '{1}{R}', 'Teamwork 4\nChoose one. If this spell was cast using teamwork, choose both instead.\n• You gain 2 life.\n• Draw a card.', '', 2);
    const racer = mk('Test Racer', 'Legendary Artifact — Vehicle', '{2}', 'Living metal\nHaste', '4/4', 2);
    const prof = mk('Test Professor', 'Creature — Human Wizard', '{1}{U}{U}', 'Increment', '0/2', 3);
    const kili = mk('Test Kili', 'Legendary Creature — Dwarf Scout', '{1}{W}', 'Storied\nAs long as you have an enduring story, creatures you control get +1/+1.', '1/2', 2);
    const comms = mk('Test Comms', 'Sorcery', '{U}', 'Draw a card.\nBeam me up {2}{U}', '', 1);
    const practicum = mk('Test Practicum', 'Sorcery — Lesson', '{3}{G}{G}', 'You gain 3 life.\nParadigm', '', 5);
    const gameplan = mk('Test Plan', 'Sorcery', '{5}{U}', 'Assist\nDraw two cards.', '', 6);
    const roar = mk('Test Roar', 'Sorcery', '{1}{R}', 'Target player loses 2 life.\nConspire', '', 2);
    const schemes = mk('Test Schemes', 'Enchantment', '{3}{R}{G}', 'Each noncreature spell you cast has conspire.', '', 5);
    const technique = mk('Test Technique', 'Sorcery', '{4}{B}', 'Demonstrate\nEach opponent loses 1 life.', '', 5);
    const all = [land, bear, beast, relic, shock, goblin, tactics, heroes, hulk, racer, prof, kili, comms, practicum, gameplan, roar, schemes, technique];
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
    const spellMan = c => { const st = spellText(c); return manual([...st.pre, ...(st.modes || [])].join('\n').replace(new RegExp(c.name, 'g'), '~')); };
    const toks = p => P(p).z.battlefield.filter(y => y.token);
    const ctr = (y, k = '+1/+1') => (y.counters || {})[k] || 0;
    let t, a, n0, k, msgs = [];
    const sayYes = v => { msgs = []; yes = m => { msgs.push(m); return typeof v === 'function' ? v(m) : v; }; };

    for (const c of [tactics, heroes, hulk, racer, prof, kili, comms, practicum, gameplan, roar, schemes, technique]) ok(`${c.name}: nothing is left to the players`, !unread(c) && (!/Instant|Sorcery/.test(c.type) || !spellMan(c)) && !trigMan(c), unread(c) + ' / ' + (/Instant|Sorcery/.test(c.type) ? spellMan(c) : '') + ' / ' + trigMan(c));
    for (const kw of ['Teamwork 4', 'Living metal', 'Increment', 'Storied', 'Beam me up {2}{U}', 'Paradigm', 'Assist', 'Conspire', 'Demonstrate']) ok(`a keyword with rules: ${kw}`, kwKnown(kw) === true, String(kwKnown(kw)));

    // ---------- teamwork ----------
    start(); a = put(bear, 0); b = put(bear, 0); l = P(0).life; sayYes(true); many = [0]; await cast(tactics, 0, 'RC');
    ok('Teamwork 2: asked, a creature with power 2 is tapped', msgs.some(q => /teamwork 2/i.test(q)) && a.tapped === true && !b.tapped, `${msgs.join(' ## ')} ${a.tapped} ${b.tapped}`);
    ok('"…instead if this spell was cast using teamwork": 6, not 8', P(0).life === l + 6, P(0).life - l);
    start(); a = put(bear, 0); l = P(0).life; sayYes(false); await cast(tactics, 0, 'RC');
    ok('…declined: 2, and nothing is tapped', P(0).life === l + 2 && !a.tapped, `${P(0).life - l} ${a.tapped}`);
    start(); a = put(goblin, 0); l = P(0).life; sayYes(true); many = [0]; await cast(tactics, 0, 'RC');
    ok('…too little power: not asked', P(0).life === l + 2 && !a.tapped && !msgs.some(q => /teamwork/i.test(q)), `${P(0).life - l} ${a.tapped} ${msgs.join(' ## ')}`);
    start(); a = put(bear, 0, { tapped: true }); l = P(0).life; sayYes(true); many = [0]; await cast(tactics, 0, 'RC');
    ok('…a tapped creature can\'t help', P(0).life === l + 2 && !msgs.some(q => /teamwork/i.test(q)), `${P(0).life - l}`);
    start(); a = put(bear, 0); b = put(goblin, 0); l = P(0).life; sayYes(true); many = [1]; await cast(tactics, 0, 'RC');
    ok('…ticking too little power: no teamwork', P(0).life === l + 2 && !a.tapped && !b.tapped, `${P(0).life - l} ${a.tapped} ${b.tapped}`);
    start(); lib(0); a = put(bear, 0); b = put(goblin, 0); l = P(0).life; h = hand(0); sayYes(true); many = [0, 1]; await cast(heroes, 0, 'G');
    ok('Teamwork 3 with two creatures: "If this spell was cast using teamwork, draw a card"', a.tapped && b.tapped && P(0).life === l + 1 && hand(0) === h + 1, `${a.tapped} ${b.tapped} ${P(0).life - l} ${hand(0) - h}`);
    start(); lib(0); a = put(beast, 0); l = P(0).life; h = hand(0); sayYes(true); many = [0]; optPick = 0; await cast(hulk, 0, 'RC');
    ok('"Choose one. If this spell was cast using teamwork, choose both instead": both', a.tapped && P(0).life === l + 2 && hand(0) === h + 1, `${a.tapped} ${P(0).life - l} ${hand(0) - h}`);
    start(); lib(0); a = put(beast, 0); l = P(0).life; h = hand(0); sayYes(false); optPick = 0; await cast(hulk, 0, 'RC');
    ok('…without teamwork: one', !a.tapped && P(0).life === l + 2 && hand(0) === h, `${a.tapped} ${P(0).life - l} ${hand(0) - h}`);
    yes = true;

    // ---------- living metal ----------
    start(); lib(0); lib(1); a = put(racer, 0); b = put(racer, 1); checkState();
    ok('Living metal: a creature during your turn', isCreature(a) && !isCreature(b), `${isCreature(a)} ${isCreature(b)}`);
    G.phase = 'attack'; await toggleAttack(a, 0, 1); await combat();
    ok('…it can attack', P(1).life === 36, P(1).life);
    await turn(); checkState();
    ok('…and not during another player\'s', !isCreature(a) && isCreature(b), `${isCreature(a)} ${isCreature(b)}`);

    // ---------- increment ----------
    start(); a = put(prof, 0); await cast(bear, 0, 'GC');
    ok('Increment: 2 mana spent, more than its power 0', ctr(a) === 1, ctr(a));
    await cast(relic, 0, 'C');
    ok('…1 mana, not more than power 1 or toughness 3', ctr(a) === 1, ctr(a));
    await cast(beast, 0, 'GCCC');
    ok('…4 mana: again', ctr(a) === 2, ctr(a));
    start(); a = put(prof, 1); await cast(beast, 0, 'GCCC');
    ok('…an opponent\'s spell does nothing', ctr(a) === 0, ctr(a));

    // ---------- storied ----------
    start(); a = put(kili, 0); b = put(bear, 0); checkState();
    ok('Storied: one legendary is not three', !P(0).story && pt(b, 0).join('/') === '2/2', `${P(0).story} ${pt(b, 0)}`);
    x = put(relic, 0); y = put(relic, 0); checkState();
    ok('…with two artifacts as well: an enduring story', P(0).story === true && pt(b, 0).join('/') === '3/3' && pt(a, 0).join('/') === '2/3', `${P(0).story} ${pt(b, 0)} ${pt(a, 0)}`);
    moveInst(x.uid, 0, 'graveyard'); moveInst(y.uid, 0, 'graveyard'); checkState();
    ok('…for the rest of the game', P(0).story === true && pt(b, 0).join('/') === '3/3', `${P(0).story} ${pt(b, 0)}`);
    start(); put(relic, 0); put(relic, 0); put(relic, 0); checkState();
    ok('…without a storied card there is no story', !P(0).story, String(P(0).story));

    // ---------- beam me up ----------
    start(); lib(0); a = put(bear, 0); x = give(comms, 0, 'graveyard'); h = hand(0);
    ok('Beam me up: offered from the graveyard', /Beam me up \{2\}\{U\}/.test(items(x)), items(x));
    lf = await menu(x, 'x:bmu', 'UCC');
    ok('…cast for its cost: a creature returns to hand, the spell is exiled', where(a) === 'hand' && where(x) === 'exile' && hand(0) === h + 2 && lf === 0, `${where(a)} ${where(x)} ${hand(0) - h} left ${lf}`);
    start(); lib(0); x = give(comms, 0, 'graveyard'); h = hand(0); lf = await menu(x, 'x:bmu', 'UCC');
    ok('…with no creature it can\'t be cast that way', where(x) === 'graveyard' && hand(0) === h, `${where(x)} ${hand(0) - h}`);

    // ---------- paradigm ----------
    start(); lib(0, 10); lib(1, 10); l = P(0).life; sayYes(true); x = await cast(practicum, 0, 'GGCCC');
    ok('Paradigm: the spell resolves and is exiled', P(0).life === l + 3 && where(x) === 'exile' && x.paradigm === 0, `${P(0).life - l} ${where(x)} ${x.paradigm}`);
    await round(); await settle();
    ok('…at your next first main phase a copy is cast for nothing', P(0).life === l + 6 && where(x) === 'exile', `${P(0).life - l} ${where(x)}`);
    ok('…the copy is gone afterwards', !P(0).z.graveyard.some(q => q.card.name === 'Test Practicum') && P(0).z.exile.filter(q => q.card.name === 'Test Practicum').length === 1 && !P(0).z.hand.some(q => q.card.name === 'Test Practicum'), `${P(0).z.graveyard.length} ${P(0).z.exile.length}`);
    await round(); await settle();
    ok('…and again each turn', P(0).life === l + 9, P(0).life - l);
    sayYes(m => !/Paradigm/.test(m)); await round(); await settle();
    ok('…"you may": declined', P(0).life === l + 9, P(0).life - l);
    sayYes(true); y = await cast(practicum, 0, 'GGCCC');
    ok('…a second one is exiled without a second paradigm', where(y) === 'exile' && y.paradigm == null, `${where(y)} ${y.paradigm}`);
    yes = true;

    // ---------- assist ----------
    start(); lib(0); h = hand(0); mana(1, 'CCCC'); sayYes(true); text = '4'; x = give(gameplan, 0); lf = await play(x, 'UC');
    ok('Assist: another player pays 4 of the generic mana', where(x) === 'graveyard' && hand(0) === h + 2 && lf === 0 && left(1) === 0, `${where(x)} ${hand(0) - h} left ${lf} other ${left(1)}`);
    start(); lib(0); h = hand(0); mana(1, 'CCCC'); sayYes(false); x = give(gameplan, 0); lf = await play(x, 'UC');
    ok('…without help it can\'t be paid', where(x) === 'hand' && left(1) === 4, `${where(x)} other ${left(1)}`);
    start(); lib(0); h = hand(0); sayYes(true); text = '4'; x = give(gameplan, 0); lf = await play(x, 'UC');
    ok('…a player who can\'t pay doesn\'t help', where(x) === 'hand', where(x));
    P(1).pool = null; text = '0'; yes = true;

    // ---------- conspire ----------
    start(); a = put(goblin, 0); b = put(goblin, 0); l = P(1).life; sayYes(m => /conspire/.test(m)); want = [{ p: 1 }]; await cast(roar, 0, 'RC');
    ok('Conspire: two creatures that share a color with the spell are tapped, and it is copied', a.tapped && b.tapped && P(1).life === l - 4, `${a.tapped} ${b.tapped} ${P(1).life - l}`);
    start(); a = put(goblin, 0); b = put(bear, 0); l = P(1).life; sayYes(m => /conspire/.test(m)); want = [{ p: 1 }]; await cast(roar, 0, 'RC');
    ok('…a green creature shares no color with a red spell', !a.tapped && !b.tapped && P(1).life === l - 2 && !msgs.some(q => /conspire/.test(q)), `${a.tapped} ${b.tapped} ${P(1).life - l}`);
    start(); a = put(goblin, 0); b = put(goblin, 0); l = P(1).life; sayYes(false); want = [{ p: 1 }]; await cast(roar, 0, 'RC');
    ok('…declined', !a.tapped && P(1).life === l - 2, `${a.tapped} ${P(1).life - l}`);
    start(); put(schemes, 0); a = put(goblin, 0); b = put(goblin, 0); l = P(1).life; sayYes(m => /conspire/.test(m)); want = [{ p: 1 }]; await cast(shock, 0, 'R');
    ok('"Each noncreature spell you cast has conspire"', a.tapped && b.tapped && P(1).life === l - 4, `${a.tapped} ${b.tapped} ${P(1).life - l}`);
    start(); put(schemes, 1); a = put(goblin, 0); b = put(goblin, 0); l = P(1).life; sayYes(m => /conspire/.test(m)); want = [{ p: 1 }]; await cast(shock, 0, 'R');
    ok('…an opponent\'s doesn\'t give it to you', !a.tapped && P(1).life === l - 2, `${a.tapped} ${P(1).life - l}`);
    yes = true;

    // ---------- demonstrate ----------
    start(); l = P(1).life; n0 = P(0).life; sayYes(true); await cast(technique, 0, 'BCCCC');
    ok('Demonstrate: you copy it, and an opponent copies it too', P(1).life === l - 2 && P(0).life === n0 - 1, `${P(1).life - l} ${P(0).life - n0}`);
    start(); l = P(1).life; n0 = P(0).life; sayYes(false); await cast(technique, 0, 'BCCCC');
    ok('…declined: just the spell', P(1).life === l - 1 && P(0).life === n0, `${P(1).life - l} ${P(0).life - n0}`);
    yes = true;
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
