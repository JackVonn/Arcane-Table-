// Effect sentences: changing the target of a spell, Pacts paid for at the next upkeep, Dark Confidant and Ad Nauseam,
// searches for a card with mana value X or less, and a dozen small sentences that used to be left to the players.
//   bash run.sh tests78.js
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
    const elf = mk('Test Elf', 'Creature — Elf Druid', '{G}', '', '1/1', 1);
    const wurm = mk('Test Wurm', 'Creature — Wurm', '{4}{G}{G}', 'Trample', '6/6', 6);
    const ogre = mk('Test Ogre', 'Creature — Ogre', '{2}{R}', '', '3/3', 3);
    const bolt = mk('Test Bolt', 'Instant', '{R}', 'Test Bolt deals 3 damage to any target.', '', 1);
    const twin = mk('Test Twin Bolt', 'Instant', '{1}{R}', 'Test Twin Bolt deals 2 damage to target creature.\nTest Twin Bolt deals 1 damage to target player.', '', 2);
    const swat = mk('Test Swat', 'Instant', '{2}{R}', 'If you control a commander, you may cast this spell without paying its mana cost.\nYou may choose new targets for target spell or ability.', '', 3);
    const bend = mk('Test Bend', 'Instant', '{R}', 'Change the target of target spell with a single target.', '', 1);
    const mischief = mk('Test Mischief', 'Instant', '{1}{B}', "Change the target of target spell with a single target. You lose life equal to that spell's mana value.", '', 2);
    const pact = mk('Test Pact', 'Instant', '{0}', "Counter target spell.\nAt the beginning of your next upkeep, pay {3}{U}{U}. If you don't, you lose the game.", '', 0);
    const bob = mk('Test Confidant', 'Creature — Human Wizard', '{1}{B}', 'At the beginning of your upkeep, reveal the top card of your library and put that card into your hand. You lose life equal to its mana value.', '2/1', 2);
    const nauseam = mk('Test Nauseam', 'Instant', '{3}{B}{B}', 'Reveal the top card of your library and put that card into your hand. You lose life equal to its mana value. You may repeat this process any number of times.', '', 5);
    const zenith = mk('Test Zenith', 'Sorcery', '{X}{G}', 'Search your library for a green creature card with mana value X or less, put it onto the battlefield, then shuffle.', '', 1);
    const rhythm = mk('Test Rhythm', 'Sorcery', '{X}{G}{G}', 'Search your library for a creature card with mana value X or less, put it onto the battlefield, then shuffle.', '', 2);
    const spike = mk('Test Spike', 'Sorcery', '{3}{B}', 'Target player loses half their life, rounded up.', '', 4);
    const erasure = mk('Test Erasure', 'Sorcery', '{U}', 'You may have target player mill a card.', '', 1);
    const ruins = mk('Test Ruins', 'Land — Desert', '', '{T}: Add {C}.\n{1}, {T}: This land deals 2 damage to each opponent.', '', 0);
    const seer = mk('Test Seer', 'Creature — Human Wizard', '{1}{U}', 'When this creature enters, you scry 2.', '1/1', 2);
    const rise = mk('Test Rise', 'Sorcery', '{7}{B}{B}', 'Put all creature cards from all graveyards onto the battlefield under your control.', '', 9);
    const crypt = mk('Test Crypt', 'Sorcery', '{B}', "Exile each opponent's graveyard.", '', 1);
    const bog = mk('Test Bog', 'Sorcery', '{B}', "Exile all cards from target player's graveyard.", '', 1);
    const lure = mk('Test Provoke', 'Instant', '{G}', 'Target creature blocks this turn if able.', '', 1);
    const blaze = mk('Test Blaze', 'Sorcery', '{X}{R}', "X can't be 0.\nTest Blaze deals X damage to any target.", '', 1);
    const all = [land, bear, beast, relic, shock, island, elf, wurm, ogre, bolt, twin, swat, bend, mischief, pact, bob, nauseam, zenith, rhythm, spike, erasure, ruins, seer, rise, crypt, bog, lure, blaze];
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
    const manC = c => /Instant|Sorcery/.test(c.type) ? man(c.text.split(c.name).join('~')) : [...abilitiesOf(c).map(z => man(z.effect || '')), ...trigLines(c).map(l => { const m = l.match(/^(?:when(?:ever)?|at) [^,]+, (.+)$/i); return m ? man(m[1]) : ''; })].filter(Boolean).join(' | ');
    const said = re => G.log.some(e => re.test(e.msg));
    const tail = (n = 6) => G.log.slice(-n).map(e => e.msg).join(' | ');
    // a spell cast by player p and left on the stack
    const onStack = async (c, p, pool, tgs) => { const z = give(c, p); P(p).pool = null; mana(p, pool); want = tgs || []; await playCard(findInst(z.uid)); await wait(40); return z; };
    const clear = () => { P(0).pool = null; P(1).pool = null; };
    let a, t, n0, g1, g2, z;

    for (const c of [swat, bend, mischief, pact, bob, nauseam, zenith, rhythm, spike, erasure, ruins, seer, rise, crypt, bog, lure, blaze]) ok(`${c.name}: nothing is left to the players`, !manC(c) && !unread(c), manC(c) + ' / ' + unread(c));

    // ---------- new targets for a spell ----------
    start(); a = put(bear, 0); b = put(elf, 1); z = await onStack(bolt, 1, 'R', [{ uid: a.uid }]);
    ok('a Bolt aimed at the Bears waits on the stack', where(z) === 'stack' && z.tg && z.tg[0] && z.tg[0].uid === a.uid, `${where(z)} ${JSON.stringify(z.tg)}`);
    y = give(swat, 0); P(0).pool = null; mana(0, 'RCC'); want = [{ uid: z.uid }, { uid: b.uid }]; yes = true; await playCard(findInst(y.uid)); await settle();
    ok('Deflecting Swat: the Bolt is turned on its caster\'s own creature', where(b) === 'graveyard' && where(a) === 'battlefield', `${where(a)} ${where(b)} ${tail()}`);
    ok('…and nothing about it is left to do by hand', !said(/by hand/i), G.log.filter(e => /by hand/i.test(e.msg)).map(e => e.msg).join(' | '));
    clear();
    start(); a = put(bear, 0); z = await onStack(bolt, 1, 'R', [{ uid: a.uid }]);
    y = give(bend, 0); P(0).pool = null; mana(0, 'R'); want = [{ uid: z.uid }, { p: 1 }]; l = P(1).life; await playCard(findInst(y.uid)); await settle();
    ok('"Change the target of target spell with a single target": a creature\'s Bolt goes to a player', P(1).life === l - 3 && where(a) === 'battlefield', `${P(1).life - l} ${where(a)} ${tail()}`);
    clear();
    start(); a = put(bear, 0); g1 = put(ogre, 1); z = await onStack(twin, 1, 'RC', [{ uid: a.uid }, { p: 0 }]);
    y = give(bend, 0); P(0).pool = null; mana(0, 'R'); want = [{ uid: z.uid }, { uid: g1.uid }]; l = P(0).life; await playCard(findInst(y.uid)); await settle();
    ok('…a spell with two targets is not changed by it', where(a) === 'graveyard' && P(0).life === l - 1 && !g1.dmg, `${where(a)} ${P(0).life - l} ogre dmg ${g1.dmg} ${tail()}`);
    clear();
    start(); a = put(bear, 0); g1 = put(ogre, 1); z = await onStack(twin, 1, 'RC', [{ uid: a.uid }, { p: 0 }]);
    y = give(swat, 0); P(0).pool = null; mana(0, 'RCC'); want = [{ uid: z.uid }, { uid: g1.uid }, { p: 0 }]; l = P(0).life; await playCard(findInst(y.uid)); await settle();
    ok('Deflecting Swat on a spell with two targets: one changed, one kept', where(a) === 'battlefield' && g1.dmg === 2 && P(0).life === l - 1, `${where(a)} ogre dmg ${g1.dmg} life ${P(0).life - l} ${tail()}`);
    clear();
    start(); a = put(bear, 0); z = await onStack(bolt, 1, 'R', [{ uid: a.uid }]);
    y = give(mischief, 0); P(0).pool = null; mana(0, 'BC'); want = [{ uid: z.uid }, { p: 1 }]; l = P(0).life; await playCard(findInst(y.uid)); await settle();
    ok('Imp\'s Mischief: "You lose life equal to that spell\'s mana value"', P(0).life === l - 1 && where(a) === 'battlefield', `${P(0).life - l} ${where(a)} ${tail()}`);
    clear();

    // ---------- the Pacts ----------
    start(3); lib(0); lib(1); lib(2); G.active = 1; z = await onStack(bear, 1, 'GC');
    y = give(pact, 0); P(0).pool = null; want = [{ uid: z.uid }]; await playCard(findInst(y.uid)); await settle();
    ok('Pact: the spell is countered for nothing', where(z) === 'graveyard' && (G.delayed || []).some(d => d.k === 'pact' && d.p === 0), `${where(z)} ${JSON.stringify(G.delayed)}`);
    clear(); yes = true;
    await turn();
    ok('…it is not asked for on another player\'s turn', G.active === 2 && !P(0).lost && (G.delayed || []).some(d => d.k === 'pact'), `active ${G.active} lost ${P(0).lost}`);
    for (let i = 0; i < 5; i++) put(island, 0);
    { let k = 0; while (G.active !== 0 && k++ < 4) await turn(); }
    for (let i = 0; i < 6 && stackItems().length; i++) { await settle(); await wait(40); }
    ok('…at that player\'s next upkeep it is paid from their lands', !P(0).lost && P(0).z.battlefield.filter(q => q.tapped).length === 5 && !(G.delayed || []).some(d => d.k === 'pact'), `lost ${P(0).lost} tapped ${P(0).z.battlefield.filter(q => q.tapped).length} ${tail(8)}`);
    start(); lib(0); lib(1); G.active = 1; z = await onStack(bear, 1, 'GC');
    y = give(pact, 0); P(0).pool = null; want = [{ uid: z.uid }]; await playCard(findInst(y.uid)); await settle(); clear();
    await turn();
    for (let i = 0; i < 6 && stackItems().length; i++) { await settle(); await wait(40); }
    ok('…a player who can\'t pay loses the game', P(0).lost === true, `lost ${P(0).lost} active ${G.active} ${tail(8)}`);

    // ---------- Dark Confidant, Ad Nauseam ----------
    start(); lib(0); lib(1); a = put(bob, 0); g1 = give(wurm, 0, 'library'); G.active = 1; l = P(0).life; await turn();
    for (let i = 0; i < 6 && stackItems().length; i++) { await settle(); await wait(40); }
    ok('Dark Confidant: the top card goes to hand and its mana value is lost', where(g1) === 'hand' && P(0).life === l - 6, `${where(g1)} ${P(0).life - l} ${tail(6)}`);
    start(); lib(0); g2 = give(bear, 0, 'library'); g1 = give(wurm, 0, 'library'); l = P(0).life;
    { let k = 0; yes = () => ++k <= 1; await cast(nauseam, 0, 'BBCCC'); yes = true; }
    ok('Ad Nauseam: repeated once more, then stopped', where(g1) === 'hand' && where(g2) === 'hand' && P(0).life === l - 8 && hand(0) === 2, `${where(g1)} ${where(g2)} ${P(0).life - l} hand ${hand(0)}`);

    // ---------- searching up to X ----------
    start(); lib(0); g1 = give(wurm, 0, 'library'); g2 = give(bear, 0, 'library'); give(ogre, 0, 'library'); x = give(zenith, 0); text = '3';
    { const seen = []; const pc0 = pickCards, po0 = pickOption; pickOption = async (t2, opts) => { seen.push(opts.join(' | ')); return 0; }; pickCards = async (t2, items, o) => { seen.push(items.map(i => i.card.name).join(' | ')); return items.slice(0, 1).map(i => i.uid); };
      await play(x, 'GCCC'); pickOption = po0; pickCards = pc0;
      ok('Green Sun\'s Zenith with X = 3: the Bears can be found, the Wurm and the red Ogre can not', where(g2) === 'battlefield' && where(g1) === 'library' && seen.some(q => /Grizzly Bears/.test(q)) && !seen.some(q => /Test Wurm|Test Ogre/.test(q)), `${where(g2)} ${where(g1)} seen ${seen.join(' ## ')}`); }
    start(); lib(0); g1 = give(wurm, 0, 'library'); x = give(rhythm, 0); text = '6'; await play(x, 'GGCCCCCC');
    ok('"creature card with mana value X or less" with X = 6: the Wurm', where(g1) === 'battlefield', where(g1));
    text = '0';

    // ---------- small sentences ----------
    start(); x = give(spike, 0); want = [{ p: 1 }]; P(1).life = 25; await play(x, 'BCCC');
    ok('"loses half their life, rounded up": 13 of 25', P(1).life === 12, P(1).life);
    start(); lib(1); x = give(erasure, 0); want = [{ p: 1 }]; yes = true; n0 = P(1).z.library.length; await play(x, 'U');
    ok('"You may have target player mill a card"', P(1).z.library.length === n0 - 1 && P(1).z.graveyard.length === 1, `${P(1).z.library.length - n0}`);
    start(); lib(1); x = give(erasure, 0); want = [{ p: 1 }]; yes = false; n0 = P(1).z.library.length; await play(x, 'U'); yes = true;
    ok('…or not', P(1).z.library.length === n0, `${P(1).z.library.length - n0}`);
    start(3); y = put(ruins, 0); l = P(1).life; lf = P(2).life; h = P(0).life; await use(y, /deals 2 damage/, 'C');
    ok('"This land deals 2 damage to each opponent"', P(1).life === l - 2 && P(2).life === lf - 2 && P(0).life === h, `${P(1).life - l} ${P(2).life - lf} ${P(0).life - h}`);
    start(); lib(0); asked = []; x = give(seer, 0); await play(x, 'UC'); await settle();
    ok('"you scry 2" is a scry', asked.some(q => /scry 2/i.test(q)), asked.join(' ## '));
    start(); g1 = give(bear, 0, 'graveyard'); g2 = give(wurm, 1, 'graveyard'); z = give(bolt, 1, 'graveyard'); await cast(rise, 0, 'BBCCCCCCC');
    ok('Rise of the Dark Realms: every creature card from every graveyard, under your control', where(g1) === 'battlefield' && where(g2) === 'battlefield' && findInst(g2.uid).p === 0 && where(z) === 'graveyard', `${where(g1)} ${where(g2)} ${where(z)}`);
    start(3); g1 = give(bear, 0, 'graveyard'); g2 = give(wurm, 1, 'graveyard'); z = give(bolt, 2, 'graveyard'); await cast(crypt, 0, 'B');
    ok('"Exile each opponent\'s graveyard"', where(g1) === 'graveyard' && where(g2) === 'exile' && where(z) === 'exile', `${where(g1)} ${where(g2)} ${where(z)}`);
    start(); g1 = give(bear, 0, 'graveyard'); g2 = give(wurm, 1, 'graveyard'); x = give(bog, 0); want = [{ p: 1 }]; await play(x, 'B');
    ok('"Exile all cards from target player\'s graveyard"', where(g1) === 'graveyard' && where(g2) === 'exile', `${where(g1)} ${where(g2)}`);
    start(); a = put(bear, 1); x = give(lure, 0); want = [{ uid: a.uid }]; await play(x, 'G');
    ok('"Target creature blocks this turn if able"', a.mustBlkT === turnKey(), String(a.mustBlkT));
    start(); x = give(blaze, 0); text = '0'; toasts = []; want = [{ p: 1 }]; await play(x, 'RCC');
    ok('"X can\'t be 0": the spell is not cast with X = 0', where(x) === 'hand' && toasts.some(q => /X can't be 0/.test(q)), `${where(x)} ${toasts.join(' | ')}`);
    P(0).pool = null; text = '2'; want = [{ p: 1 }]; l = P(1).life; await play(x, 'RCC');
    ok('…with X = 2 it is', P(1).life === l - 2, P(1).life - l);
    text = '0';
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
