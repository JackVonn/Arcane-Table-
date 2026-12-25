// Costs paid in place of the mana cost that are not mana: Force of Will, Daze, Snuff Out, the Flares, Gush, Foil,
// the free spells with a condition, evoke by exiling a card, and the Borderposts.
//   bash run.sh tests80.js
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
    const swamp = mk('Swamp', 'Basic Land — Swamp', '', '({T}: Add {B}.)');
    const plains = mk('Plains', 'Basic Land — Plains', '', '({T}: Add {W}.)');
    const tower = mk('Test Tower', 'Land', '', '{T}: Add {C}.');
    const ogre = mk('Test Ogre', 'Creature — Ogre', '{2}{R}', '', '3/3', 3);
    const knight = mk('Test Knight', 'Creature — Human Knight', '{W}{W}', '', '2/2', 2);
    const zombie = mk('Test Zombie', 'Creature — Zombie', '{1}{B}', '', '2/2', 2);
    const ponder = mk('Test Ponder', 'Sorcery', '{U}', 'Draw a card.', '', 1);
    const drake = mk('Test Drake', 'Creature — Drake', '{2}{U}', 'Flying', '2/2', 3);
    const bolt = mk('Test Bolt', 'Instant', '{R}', 'Test Bolt deals 3 damage to any target.', '', 1);
    const fow = mk('Test Will', 'Instant', '{3}{U}{U}', "You may pay 1 life and exile a blue card from your hand rather than pay this spell's mana cost.\nCounter target spell.", '', 5);
    const fon = mk('Test Negation', 'Instant', '{1}{U}{U}', "If it's not your turn, you may exile a blue card from your hand rather than pay this spell's mana cost.\nCounter target noncreature spell.", '', 3);
    const daze = mk('Test Daze', 'Instant', '{1}{U}', "You may return an Island you control to its owner's hand rather than pay this spell's mana cost.\nCounter target spell unless its controller pays {1}.", '', 2);
    const snuff = mk('Test Snuff', 'Instant', '{3}{B}', "If you control a Swamp, you may pay 4 life rather than pay this spell's mana cost.\nDestroy target nonblack creature. It can't be regenerated.", '', 4);
    const flare = mk('Test Flare', 'Instant', '{1}{W}{W}', "You may sacrifice a nontoken white creature rather than pay this spell's mana cost.\nYou gain 5 life.", '', 3);
    const gush = mk('Test Gush', 'Instant', '{4}{U}', "You may return two Islands you control to their owner's hand rather than pay this spell's mana cost.\nDraw two cards.", '', 5);
    const foil = mk('Test Foil', 'Instant', '{2}{U}{U}', "You may discard an Island card and another card rather than pay this spell's mana cost.\nCounter target spell.", '', 4);
    const massacre = mk('Test Massacre', 'Sorcery', '{2}{B}{B}', 'If an opponent controls a Plains and you control a Swamp, you may cast this spell without paying its mana cost.\nAll creatures get -2/-2 until end of turn.', '', 4);
    const solitude = mk('Test Solitude', 'Creature — Elemental Incarnation', '{3}{W}{W}', "Flash\nLifelink\nWhen this creature enters, exile up to one other target creature. That creature's controller gains life equal to its power.\nEvoke—Exile a white card from your hand.", '3/2', 5);
    const post = mk('Test Borderpost', 'Artifact', '{1}{W}{U}', "You may pay {1} and return a basic land you control to its owner's hand rather than pay this spell's mana cost.\nThis artifact enters tapped.\n{T}: Add {W} or {U}.", '', 3);
    const commandeer = mk('Test Commandeer', 'Instant', '{5}{U}{U}', "You may exile two blue cards from your hand rather than pay this spell's mana cost.\nDraw three cards.", '', 7);
    const shoal = mk('Test Shoal', 'Instant', '{X}{U}{U}', "You may exile a blue card with mana value X from your hand rather than pay this spell's mana cost.\nCounter target spell if its mana value is X.", '', 2);
    const pitcher = mk('Test Pitcher', 'Artifact', '{2}', 'Exile a blue card from your hand: You gain 3 life.', '', 2);
    const all = [land, bear, beast, relic, shock, island, swamp, plains, tower, ogre, knight, zombie, ponder, drake, bolt, fow, fon, daze, snuff, flare, gush, foil, massacre, solitude, post, commandeer, shoal, pitcher];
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
    const manC = c => /Instant|Sorcery/.test(c.type) ? man(c.text.replace(/\([^)]*\)/g, '').split(c.name).join('~')) : [...abilitiesOf(c).map(z => man(z.effect || '')), ...trigLines(c).map(l => { const m = l.match(/^(?:when(?:ever)?|at) [^,]+, (.+)$/i); return m ? man(m[1]) : ''; })].filter(Boolean).join(' | ');
    const said = re => G.log.some(e => re.test(e.msg));
    const tail = (n = 6) => G.log.slice(-n).map(e => e.msg).join(' | ');
    const onStack = async (c, p, pool, tgs) => { const z = give(c, p); P(p).pool = null; mana(p, pool); want = tgs || []; await playCard(findInst(z.uid)); await wait(40); return z; };
    const clear = () => { P(0).pool = null; P(1).pool = null; };
    const choose = re => { optPick = (t2, opts) => { const i = opts.findIndex(o => re.test(o)); return i < 0 ? 0 : i; }; };
    const offered = re => asked.filter(q => re.test(q)).join(' ## ');
    // player p casts card instance y with no mana at all, taking the cost whose label matches re
    const pitch = async (y, p, re, tgs) => { P(p).pool = null; want = tgs || []; asked = []; toasts = []; choose(re); await playCard(findInst(y.uid)); await wait(40); await settle(); optPick = 0; };
    let a, t, n0, g1, g2, g3, z;

    for (const c of [fow, fon, daze, snuff, flare, gush, foil, massacre, solitude, post, commandeer, pitcher]) ok(`${c.name}: nothing is left to the players`, !manC(c) && !unread(c), manC(c) + ' / ' + unread(c));
    ok('a cost the game can\'t charge ("…with mana value X") is still said to be left to the players', !!(manC(shoal) || unread(shoal)), manC(shoal) + ' / ' + unread(shoal));

    // ---------- Force of Will ----------
    start(); G.active = 1; z = await onStack(ogre, 1, 'RCC'); y = give(fow, 0); g1 = give(ponder, 0); l = P(0).life; await pitch(y, 0, /instead/, [{ uid: z.uid }]);
    ok('Force of Will with no mana: 1 life and a blue card exiled, and the spell is countered', where(z) === 'graveyard' && where(g1) === 'exile' && P(0).life === l - 1 && where(y) === 'graveyard', `${where(z)} ${where(g1)} ${P(0).life - l} ${where(y)} ${offered(/which cost/)} ${tail()}`);
    ok('…the choice of costs was offered, and the log says how it was paid', /which cost/.test(offered(/which cost/)) && /Pay 1 life and exile a blue card from your hand instead/.test(offered(/which cost/)) && said(/pays for Test Will another way: 1 life, exiled Test Ponder from hand/), `${offered(/which cost/)} ${tail(8)}`);
    clear();
    start(); G.active = 1; z = await onStack(ogre, 1, 'RCC'); y = give(fow, 0); g1 = give(bolt, 0); l = P(0).life; await pitch(y, 0, /instead/, [{ uid: z.uid }]);
    ok('…without another blue card it can\'t be paid that way', where(y) === 'hand' && where(g1) === 'hand' && P(0).life === l && /cannot pay this now/.test(offered(/which cost/)), `${where(y)} ${where(g1)} ${P(0).life - l} ${where(z)} ${offered(/which cost/)} ${toasts.join(' | ')}`);
    await settle(); clear();
    start(); G.active = 1; z = await onStack(ogre, 1, 'RCC'); y = give(fow, 0); g1 = give(ponder, 0); l = P(0).life; P(0).pool = null; mana(0, 'UUCCC'); want = [{ uid: z.uid }]; optPick = 0; await playCard(findInst(y.uid)); await settle();
    ok('…paid with mana as usual when that is chosen', where(z) === 'graveyard' && where(g1) === 'hand' && P(0).life === l, `${where(z)} ${where(g1)} ${P(0).life - l}`);
    clear();
    start(); G.active = 1; z = await onStack(ogre, 1, 'RCC'); y = give(fow, 0); g1 = give(ponder, 0); g2 = give(drake, 0); await pitch(y, 0, /instead|Test Drake/, [{ uid: z.uid }]);
    ok('…with two blue cards the player picks which one', where(g2) === 'exile' && where(g1) === 'hand' && /which one/.test(offered(/exile a blue card/)), `${where(g1)} ${where(g2)} ${asked.join(' ## ')}`);
    clear();
    start(); G.active = 1; z = await onStack(ogre, 1, 'RCC'); y = give(fow, 0); g2 = give(bolt, 0);      // a spell to counter is on the stack: with nothing to counter it could not be cast at all
    ok('…with no mana and no blue card the card does not glow as castable', playableNow(y, 0, 'hand') === false, String(playableNow(y, 0, 'hand')));
    g1 = give(ponder, 0);
    ok('…with a blue card in hand it does', playableNow(y, 0, 'hand') === true, String(playableNow(y, 0, 'hand')));
    moveInst(g1.uid, 0, 'graveyard');
    ok('…and not once the blue card is gone', playableNow(y, 0, 'hand') === false, String(playableNow(y, 0, 'hand')));
    g1 = give(ponder, 0); P(0).life = 0.5;
    ok('…nor without the life to pay', playableNow(y, 0, 'hand') === false, String(playableNow(y, 0, 'hand')));
    P(0).life = 40; await settle();
    ok('…nor, with the cost payable again, once there is no spell left to counter', !stackItems().length && playableNow(y, 0, 'hand') === false, `${stackItems().length} ${playableNow(y, 0, 'hand')}`);
    clear();

    // ---------- Force of Negation ----------
    start(); G.active = 1; z = await onStack(bolt, 1, 'R', [{ p: 0 }]); y = give(fon, 0); g1 = give(ponder, 0); l = P(0).life; await pitch(y, 0, /instead/, [{ uid: z.uid }]);
    ok('Force of Negation on another player\'s turn: a blue card is exiled', where(z) === 'graveyard' && where(g1) === 'exile' && P(0).life === l, `${where(z)} ${where(g1)} ${P(0).life - l} ${tail()}`);
    clear();
    start(); G.active = 0; z = await onStack(bolt, 1, 'R', [{ p: 0 }]); y = give(fon, 0); g1 = give(ponder, 0); await pitch(y, 0, /instead/, [{ uid: z.uid }]);
    ok('…on your own turn that cost is not offered', where(y) === 'hand' && where(g1) === 'hand' && !/which cost/.test(asked.join(' ')), `${where(y)} ${where(g1)} ${asked.join(' ## ')}`);
    await settle(); clear();

    // ---------- Daze, Gush, Foil ----------
    start(); G.active = 1; z = await onStack(ogre, 1, 'RCC'); P(1).pool = null; y = give(daze, 0); g1 = put(island, 0); yes = true; await pitch(y, 0, /instead/, [{ uid: z.uid }]);
    ok('Daze: an Island goes back to hand, and the spell is countered when {1} can\'t be paid', where(g1) === 'hand' && where(z) === 'graveyard', `${where(g1)} ${where(z)} ${tail()}`);
    clear();
    start(); G.active = 1; z = await onStack(ogre, 1, 'RCC'); y = give(daze, 0); g1 = put(swamp, 0); await pitch(y, 0, /instead/, [{ uid: z.uid }]);
    ok('…a Swamp won\'t do', where(y) === 'hand' && where(g1) === 'battlefield', `${where(y)} ${where(g1)}`);
    await settle(); clear();
    start(); lib(0); g1 = put(island, 0); g2 = put(island, 0); g3 = put(island, 0); y = give(gush, 0); n0 = hand(0); many = [0, 1]; await pitch(y, 0, /instead/); many = [];
    ok('Gush: two Islands to hand, two cards drawn', P(0).z.battlefield.filter(q => q.card.name === 'Island').length === 1 && hand(0) === n0 - 1 + 2 + 2, `islands ${P(0).z.battlefield.filter(q => q.card.name === 'Island').length} hand ${hand(0) - n0} ${tail()}`);
    start(); G.active = 1; z = await onStack(ogre, 1, 'RCC'); y = give(foil, 0); g1 = give(island, 0); g2 = give(bolt, 0); await pitch(y, 0, /instead/, [{ uid: z.uid }]);
    ok('Foil: an Island card and another card are discarded', where(g1) === 'graveyard' && where(g2) === 'graveyard' && where(z) === 'graveyard', `${where(g1)} ${where(g2)} ${where(z)} ${tail()}`);
    clear();
    start(); G.active = 1; z = await onStack(ogre, 1, 'RCC'); y = give(foil, 0); g1 = give(island, 0); await pitch(y, 0, /instead/, [{ uid: z.uid }]);
    ok('…an Island card alone is not enough', where(y) === 'hand' && where(g1) === 'hand', `${where(y)} ${where(g1)}`);
    await settle(); clear();

    // ---------- life, and a sacrifice ----------
    start(); a = put(ogre, 1); put(swamp, 0); y = give(snuff, 0); l = P(0).life; await pitch(y, 0, /instead/, [{ uid: a.uid }]);
    ok('Snuff Out with a Swamp: 4 life, and the creature is destroyed', P(0).life === l - 4 && where(a) === 'graveyard', `${P(0).life - l} ${where(a)} ${tail()}`);
    start(); a = put(ogre, 1); put(island, 0); y = give(snuff, 0); l = P(0).life; await pitch(y, 0, /instead/, [{ uid: a.uid }]);
    ok('…without a Swamp it is not offered', where(y) === 'hand' && P(0).life === l && !/which cost/.test(asked.join(' ')), `${where(y)} ${P(0).life - l} ${asked.join(' ## ')}`);
    start(); a = put(ogre, 1); put(swamp, 0); y = give(snuff, 0); P(0).life = 3; await pitch(y, 0, /instead/, [{ uid: a.uid }]);
    ok('…with 3 life the 4 can\'t be paid', where(y) === 'hand' && P(0).life === 3 && where(a) === 'battlefield', `${where(y)} ${P(0).life} ${where(a)}`);
    start(); a = put(knight, 0); y = give(flare, 0); l = P(0).life; await pitch(y, 0, /instead/);
    ok('a Flare: a nontoken white creature is sacrificed', where(a) === 'graveyard' && P(0).life === l + 5, `${where(a)} ${P(0).life - l} ${tail()}`);
    start(); a = put(knight, 0, { token: true }); b = put(ogre, 0); y = give(flare, 0); l = P(0).life; await pitch(y, 0, /instead/);
    ok('…a token, or a creature of another color, won\'t do', where(y) === 'hand' && where(a) === 'battlefield' && where(b) === 'battlefield' && P(0).life === l, `${where(y)} ${where(a)} ${where(b)} ${P(0).life - l}`);

    // ---------- free while a condition holds ----------
    start(); a = put(bear, 1); put(plains, 1); put(swamp, 0); y = give(massacre, 0); await pitch(y, 0, /Nothing/);
    ok('Massacre: free while an opponent controls a Plains and you control a Swamp', where(a) === 'graveyard' && where(y) === 'graveyard', `${where(a)} ${where(y)} ${offered(/which cost/)} ${tail()}`);
    start(); a = put(bear, 1); put(plains, 1); put(island, 0); y = give(massacre, 0); await pitch(y, 0, /Nothing/);
    ok('…not without the Swamp', where(a) === 'battlefield' && where(y) === 'hand', `${where(a)} ${where(y)}`);

    // ---------- evoke by exiling a card ----------
    start(); a = put(ogre, 1); y = give(solitude, 0); g1 = give(knight, 0); lf = P(1).life; await pitch(y, 0, /Evoke/, [{ uid: a.uid }]); await settle();
    ok('Solitude evoked: a white card is exiled, the creature is exiled, and Solitude is sacrificed', where(g1) === 'exile' && where(a) === 'exile' && where(y) === 'graveyard' && P(1).life === lf + 3, `${where(g1)} ${where(a)} ${where(y)} ${P(1).life - lf} ${tail(8)}`);
    start(); a = put(ogre, 1); y = give(solitude, 0); g1 = give(ponder, 0); await pitch(y, 0, /Evoke/, [{ uid: a.uid }]);
    ok('…a blue card can\'t pay for it', where(y) === 'hand' && where(g1) === 'hand', `${where(y)} ${where(g1)}`);
    start(); a = put(ogre, 1); y = give(solitude, 0); want = [{ uid: a.uid }]; optPick = 0; P(0).pool = null; mana(0, 'WWCCC'); await playCard(findInst(y.uid)); await settle(); await settle();
    ok('…cast for its mana cost it stays', where(y) === 'battlefield' && where(a) === 'exile', `${where(y)} ${where(a)}`);
    clear();

    // ---------- mana and something else ----------
    start(); g1 = put(island, 0); g2 = put(tower, 0); y = give(post, 0); P(0).pool = null; mana(0, 'C'); want = []; asked = []; choose(/instead/); await playCard(findInst(y.uid)); await settle(); optPick = 0;
    ok('a Borderpost: {1} and a basic land returned to hand', where(y) === 'battlefield' && where(g1) === 'hand' && where(g2) === 'battlefield' && left(0) === 0, `${where(y)} ${where(g1)} ${where(g2)} left ${left(0)} ${offered(/which cost/)} ${tail()}`);
    clear();
    start(); lib(0); y = give(commandeer, 0); g1 = give(ponder, 0); g2 = give(drake, 0); g3 = give(bolt, 0); many = [0, 1]; await pitch(y, 0, /instead/);
    ok('"exile two blue cards from your hand"', where(g1) === 'exile' && where(g2) === 'exile' && where(g3) === 'hand' && hand(0) === 4, `${where(g1)} ${where(g2)} ${where(g3)} hand ${hand(0)} ${tail()}`);
    many = [];

    // ---------- the same cost on an ability ----------
    start(); a = put(pitcher, 0); g1 = give(ponder, 0); g2 = give(bolt, 0); l = P(0).life; await use(a, /gain 3 life/, '');
    ok('"Exile a blue card from your hand: …" as the cost of an ability', where(g1) === 'exile' && where(g2) === 'hand' && P(0).life === l + 3, `${where(g1)} ${where(g2)} ${P(0).life - l} ${tail()}`);
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
