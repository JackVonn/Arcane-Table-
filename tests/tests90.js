// Rules that hold all the time: Narset's one card a turn, Bloodletter of Aclazotz, Nyxbloom Ancient, Drannith Magistrate, Shalai,
// cost reducers, Gravecrawler, and the conditions of Padeem, Mechanized Production, Karlach
//   bash run.sh tests90.js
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
    const ring = mk('Test Ring', 'Artifact', '{1}', '{T}: Add {C}{C}.', '', 1);
    const narset = mk('Test Veils', 'Enchantment', '{1}{U}{U}', 'Each opponent can\'t draw more than one card each turn.', '', 3);
    const spirit = mk('Test Labyrinth', 'Enchantment Creature — Spirit', '{1}{W}', 'Players can\'t draw more than one card each turn.', '3/1', 2);
    const divination = mk('Test Divination', 'Instant', '{2}{U}', 'Draw two cards.', '', 3);
    const letter = mk('Test Bloodletter', 'Creature — Vampire Demon', '{1}{B}{B}{B}', 'Flying\nIf an opponent would lose life during your turn, they lose twice that much life instead.', '2/4', 4);
    const nyx = mk('Test Nyxbloom', 'Enchantment Creature — Elemental', '{4}{G}{G}{G}', 'Trample\nIf you tap a permanent for mana, it produces three times as much of that mana instead.', '5/5', 7);
    const reflection = mk('Test Reflection', 'Enchantment', '{4}{G}{G}', 'If you tap a permanent for mana, it produces twice as much of that mana instead.', '', 6);
    const drannith = mk('Test Magistrate', 'Creature — Human Wizard', '{1}{W}', 'Your opponents can\'t cast spells from anywhere other than their hands.', '1/3', 2);
    const flash = mk('Test Flash', 'Instant', '{R}', 'Test Flash deals 2 damage to any target.\nFlashback {R}', '', 1);
    const shalai = mk('Test Shalai', 'Legendary Creature — Angel', '{3}{W}', 'Flying\nYou, planeswalkers you control, and other creatures you control have hexproof.', '3/4', 4);
    const anarch = mk('Test Anarchomancer', 'Creature — Goblin Shaman', '{R}{G}', 'Each spell you cast that\'s red or green costs {1} less to cast.', '2/2', 2);
    const second = mk('Test Seconder', 'Artifact', '{2}', 'The second spell you cast each turn costs {2} less to cast.', '', 2);
    const crawler = mk('Test Crawler', 'Creature — Zombie', '{B}', 'This creature can\'t block.\nYou may cast this card from your graveyard as long as you control a Zombie.', '2/1', 1);
    const zombie = mk('Test Zombie', 'Creature — Zombie', '{1}{B}', '', '2/2', 2);
    const padeem = mk('Test Padeem', 'Legendary Creature — Vedalken Artificer', '{3}{U}', 'Artifacts you control have hexproof.\nAt the beginning of your upkeep, if you control the artifact with the greatest mana value or tied for the greatest mana value, draw a card.', '1/4', 4);
    const bigrelic = mk('Test Colossus', 'Artifact', '{7}', '', '', 7);
    const production = mk('Test Production', 'Enchantment', '{2}{U}{U}', 'At the beginning of your upkeep, if you control eight or more artifacts with the same name as one another, you win the game.', '', 4);
    const karlach = mk('Test Karlach', 'Legendary Creature — Tiefling Barbarian', '{4}{R}', 'Whenever you attack, if it\'s the first combat phase of the turn, untap all attacking creatures. They gain first strike until end of turn. After this phase, there is an additional combat phase.', '5/4', 5);
    const ascension = mk('Test Ascension', 'Enchantment', '{2}{G}', 'Whenever a creature you control attacks, you may put a quest counter on this enchantment.\nAs long as this enchantment has seven or more quest counters on it, creatures you control get +5/+5.', '', 3);
    const ghast = mk('Test Ghast', 'Creature — Vampire Spirit', '{B}{B}', 'This creature can\'t block.\nThis creature has haste as long as an opponent has 10 or less life.', '2/1', 2);
    const anger = mk('Test Anger', 'Creature — Incarnation', '{3}{R}', 'Haste\nAs long as this card is in your graveyard and you control a Mountain, creatures you control have haste.', '2/2', 4);
    const all = [land, bear, beast, relic, shock, mountain, forest, ring, narset, spirit, divination, letter, nyx, reflection, drannith, flash, shalai, anarch, second, crawler, zombie, padeem, bigrelic, production, karlach, ascension, ghast, anger];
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
    const drain = async () => { for (let i = 0; i < 8 && (stackItems().length || resolving); i++) { await settle(); await wait(40); } };
    const attack = async (as, p, d) => { G.phase = 'attack'; for (const a of [].concat(as)) await toggleAttack(a, p, d); await combat(); await drain(); };
    const pool = p => { const o = P(p).pool || {}; return Object.keys(o).filter(k => o[k] > 0).map(k => k + o[k]).sort().join(' '); };
    const pickTarget0 = pickTarget;
    const strict = () => { pickTarget = async (t2, cands) => { const w = want.shift(); return w ? cands.find(q => (w.p != null && q.k === 'player' ? q.p === w.p : q.uid === w.uid)) || null : null; }; };
    const loose = () => { pickTarget = pickTarget0; };
    let a, t, n0, g, g2, z, k, c1, c2, c3;

    for (const c of [narset, spirit, letter, nyx, reflection, drannith, shalai, anarch, second, crawler, padeem, production, karlach, ascension, ghast, anger])
      ok(`${c.name}: no line is left unread`, !unread(c), unread(c));

    // ---------- "can't draw more than one card each turn" ----------
    start(); put(narset, 0); h = hand(1); await cast(divination, 1, 'UCC'); await drain();
    ok('Narset: an opponent who would draw two cards draws one', hand(1) === h + 1 && said(/can't draw more than one card each turn/i), `${hand(1) - h} ${tail()}`);
    h = hand(1); await cast(divination, 1, 'UCC'); await drain();
    ok('…and none after that in the same turn', hand(1) === h, `${hand(1) - h} ${tail()}`);
    h = hand(0); await cast(divination, 0, 'UCC'); await drain();
    ok('…its controller draws as usual', hand(0) === h + 2, `${hand(0) - h} ${tail()}`);
    await turn(); await toMain();
    ok('…the draw for the turn is still a first card: nobody loses for it', hand(1) >= 1 && !P(1).lost, `${hand(1)} ${P(1).lost}`);
    start(); put(spirit, 1); h = hand(0); await cast(divination, 0, 'UCC'); await drain();
    ok('Spirit of the Labyrinth: every player is held to one card', hand(0) === h + 1, `${hand(0) - h} ${tail()}`);

    // ---------- Bloodletter of Aclazotz ----------
    start(); put(letter, 0); want = [{ p: 1 }]; await cast(shock, 0, 'R'); await drain();
    ok('Bloodletter: an opponent loses twice the life during your turn', P(1).life === 36, `${P(1).life} ${tail()}`);
    want = [{ p: 0 }]; await cast(shock, 0, 'R'); await drain();
    ok('…you lose only what you lose', P(0).life === 38, `${P(0).life} ${tail()}`);
    start(); put(letter, 0); await turn(); await toMain(); want = [{ p: 1 }]; await cast(shock, 0, 'R'); await drain();
    ok('…and not during another player\'s turn', P(1).life === 38, `${P(1).life} ${tail()}`);

    // ---------- Nyxbloom Ancient, Mana Reflection ----------
    start(); put(nyx, 0); a = put(forest, 0); await tapForMana(a, 0);
    ok('Nyxbloom Ancient: a Forest taps for three green', pool(0) === 'G3', pool(0));
    start(); put(reflection, 0); a = put(ring, 0); await tapForMana(a, 0);
    ok('Mana Reflection: an artifact that makes {C}{C} makes four', pool(0) === 'C4', pool(0));
    start(); put(reflection, 0); put(nyx, 0); a = put(forest, 0); await tapForMana(a, 0);
    ok('…the two together: six', pool(0) === 'G6', pool(0));
    start(); put(nyx, 1); a = put(forest, 0); await tapForMana(a, 0);
    ok('…an opponent\'s Nyxbloom does nothing for you', pool(0) === 'G1', pool(0));

    // ---------- Drannith Magistrate ----------
    start(); put(drannith, 0); g = give(flash, 1, 'graveyard'); want = [{ p: 0 }]; await menu(g, 'x:fb', 'R'); await drain(); P(1).pool = null;
    ok('Drannith Magistrate: an opponent can\'t cast a spell from their graveyard', where(g) === 'graveyard' && P(0).life === 40, `${where(g)} ${P(0).life} ${tail()}`);
    g = give(flash, 0, 'graveyard'); want = [{ p: 1 }]; await menu(g, 'x:fb', 'R'); await drain();
    ok('…its controller can', where(g) === 'exile' && P(1).life === 38, `${where(g)} ${P(1).life} ${tail()}`);
    g = give(shock, 1); want = [{ p: 0 }]; await play(g, 'R'); await drain();
    ok('…and an opponent still casts from hand', P(0).life === 38, `${P(0).life} ${tail()}`);

    // ---------- Shalai ----------
    strict();
    start(); a = put(shalai, 0); c1 = put(bear, 0); g = give(shock, 1); want = [c1]; P(1).pool = null; mana(1, 'R'); await playAny(findInst(g.uid)); await wait(60); await drain(); P(1).pool = null;
    ok('Shalai: an opponent can\'t target your other creatures', where(c1) === 'battlefield' && where(g) === 'hand', `${where(c1)} ${where(g)} ${tail()}`);
    want = [{ p: 0 }]; mana(1, 'R'); await playAny(findInst(g.uid)); await wait(60); await drain(); P(1).pool = null;
    ok('…or you', P(0).life === 40 && where(g) === 'hand', `${P(0).life} ${where(g)} ${tail()}`);
    want = [a]; mana(1, 'R'); await playAny(findInst(g.uid)); await wait(60); await drain(); P(1).pool = null;
    ok('…but Shalai herself can be', where(g) === 'graveyard' && (a.dmg || 0) === 2, `${where(g)} ${a.dmg} ${tail()}`);
    loose();

    // ---------- cost reducers ----------
    start(); put(anarch, 0); g = give(bear, 0); await play(g, 'G'); await drain();
    ok('Goblin Anarchomancer: a green spell costs {1} less', where(g) === 'battlefield', `${where(g)} ${tail()}`);
    g = give(relic, 0); P(0).pool = null; await playAny(findInst(g.uid)); await wait(60); await drain();
    ok('…a colourless one does not', where(g) === 'hand', `${where(g)} ${tail()}`);
    start(); put(second, 0); await cast(relic, 0, 'C'); await drain(); g = give(beast, 0); await play(g, 'GC'); await drain();
    ok('"The second spell you cast each turn costs {2} less"', where(g) === 'battlefield', `${where(g)} ${tail()}`);
    g = give(beast, 0); P(0).pool = null; mana(0, 'GC'); await playAny(findInst(g.uid)); await wait(60); await drain(); P(0).pool = null;
    ok('…the third costs the full price', where(g) === 'hand', `${where(g)} ${tail()}`);

    // ---------- Gravecrawler ----------
    start(); put(zombie, 0); g = give(crawler, 0, 'graveyard');
    ok('Gravecrawler with a Zombie on your side: offered from the graveyard', /x:gyc/.test(items(g)), items(g));
    await menu(g, 'x:gyc', 'B'); await drain();
    ok('…and cast from there', where(g) === 'battlefield', `${where(g)} ${tail()}`);
    start(); put(bear, 0); g = give(crawler, 0, 'graveyard');
    ok('…without a Zombie: not offered', !/x:gyc/.test(items(g)), items(g));

    // ---------- conditions ----------
    start(); put(padeem, 0); put(bigrelic, 0); put(relic, 1); h = hand(0); await round();
    ok('Padeem: you control the artifact with the greatest mana value — a card (plus the one for the turn)', hand(0) === h + 2, `${hand(0) - h} ${tail()}`);
    start(); put(padeem, 0); put(relic, 0); put(bigrelic, 1); h = hand(0); await round();
    ok('…an opponent controls it — only the card for the turn', hand(0) === h + 1, `${hand(0) - h} ${tail()}`);
    start(); put(production, 0); for (let i = 0; i < 7; i++) put(relic, 0); put(ring, 0); await round();
    ok('Mechanized Production with seven of one name: no win', !P(1).lost && !G.over, `${P(1).lost}`);
    put(relic, 0); await round();
    ok('…with eight: you win the game', P(1).lost === true || said(/wins the game/i), `${P(1).lost} ${tail()}`);
    start(); a = put(karlach, 0); c1 = put(beast, 0); for (let i = 0; i < 6 && phase() !== 'attack'; i++) { nextPhase(); await settle(); }      // there by the game's own steps: it counts the combats
    await toggleAttack(c1, 0, 1); for (let i = 0; i < 8 && /^(attack|block|damage)$/.test(phase()) && G.cbtX !== turnKey(); i++) { nextPhase(); await settle(); await wait(30); }      // up to the additional combat, which comes right after this one
    ok('Karlach: the attackers untap and there is another combat phase', !c1.tapped && P(1).life === 36 && (G.extraCombat === 1 || said(/additional combat phase/i)), `${c1.tapped} ${P(1).life} ${G.extraCombat} ${tail(8)}`);
    for (let i = 0; i < 6 && phase() !== 'attack'; i++) { nextPhase(); await settle(); await wait(30); }
    z = phase(); await toggleAttack(c1, 0, 1); await combat(); await drain();
    ok('…in the second combat it does not trigger again', z === 'attack' && P(1).life === 32 && c1.tapped && !G.extraCombat, `${z} ${P(1).life} ${c1.tapped} ${G.extraCombat} ${tail(8)}`);
    start(); a = put(ascension, 0); a.counters = { quest: 6 }; c1 = put(bear, 0); checkState();
    ok('Beastmaster Ascension with six counters: no bonus', pt(c1, 0).join('/') === '2/2', pt(c1, 0).join('/'));
    a.counters.quest = 7; G.seq++; checkState();
    ok('…with seven: +5/+5', pt(c1, 0).join('/') === '7/7', pt(c1, 0).join('/'));
    start(); a = put(ghast, 0);
    ok('Bloodghast: no haste while every opponent has more than 10 life', !kws(a, 0).has('haste'), [...kws(a, 0)].join(','));
    P(1).life = 10; G.seq++; checkState();
    ok('…haste once one is at 10', kws(a, 0).has('haste'), [...kws(a, 0)].join(','));
    start(); give(anger, 0, 'graveyard'); c1 = put(bear, 0);
    ok('Anger in the graveyard without a Mountain: no haste', !kws(c1, 0).has('haste'), [...kws(c1, 0)].join(','));
    put(mountain, 0); G.seq++; checkState();
    ok('…with a Mountain: creatures you control have haste', kws(c1, 0).has('haste'), [...kws(c1, 0)].join(','));
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
