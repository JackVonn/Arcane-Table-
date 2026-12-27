// Cards being looked at, one sentence at a time: "Look at the top X cards… put one into your hand and the rest on the bottom",
// "you may cast a spell from among them", "put them back in any order" — and nothing half done when a sentence is not understood.
//   bash run.sh tests84.js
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
    const forest = mk('Forest', 'Basic Land — Forest', '', '({T}: Add {G}.)');
    const bolt = mk('Test Bolt', 'Instant', '{R}', 'Test Bolt deals 3 damage to any target.', '', 1);
    const rummage = mk('Test Rummage', 'Sorcery', '{R}', 'Discard a card, then draw a card.', '', 1);
    const T1 = 'Look at the top X cards of your library, where X is the number of lands you control. Put one of those cards into your hand and the rest on the bottom of your library in a random order.';
    const T2 = 'Reveal the top five cards of your library. Put up to two instant and/or sorcery cards from among them into your hand and the rest into your graveyard.';
    const T3 = 'Look at the top six cards of your library. You may cast a spell from among them without paying its mana cost. Put the rest on the bottom of your library in a random order.';
    const T4 = 'Look at the top five cards of your library. Put any number of permanent cards from among them onto the battlefield and the rest into your hand. Exile Test Genesis.';
    const T5 = 'Look at the top X cards of your library, where X is the number of cards in your hand, then put them back in any order.';
    const T6 = 'Look at the top seven cards of your library. Put up to two land cards from among them onto the battlefield tapped. Put the rest on the bottom of your library in a random order.';
    const T7 = 'Look at the top two cards of your library. Put one of them into your graveyard.';
    const T8 = 'Reveal the top five cards of your library. An opponent arranges those cards by weight. Put one pile into your hand and the other into your graveyard.';      // a sentence no card has: Fact or Fiction itself is understood now (tests92)
    const T9 = 'Reveal the top two cards of your library. Put all creature and land cards revealed this way into your hand and the rest on the bottom of your library in any order.';
    const T10 = 'Reveal the top four cards of your library. You may put a creature card from among them onto the battlefield. Then put all cards revealed this way that weren\'t put onto the battlefield into your graveyard.';
    const s1 = mk('Test Survey', 'Sorcery', '{1}{G}', T1, '', 2), s2 = mk('Test Sift', 'Sorcery', '{2}{U}', T2, '', 3), s3 = mk('Test Bounty', 'Sorcery', '{3}{R}', T3, '', 4);
    const s4 = mk('Test Genesis', 'Sorcery', '{G}{G}{U}{U}{U}{R}{R}', T4, '', 7), s5 = mk('Test Index', 'Sorcery', '{U}', T5, '', 1), s6 = mk('Test Circuitous', 'Sorcery', '{3}{G}', T6, '', 4);
    const s7 = mk('Test Mulch', 'Sorcery', '{B}', T7, '', 1), s8 = mk('Test Fact', 'Instant', '{3}{U}', T8, '', 4), s9 = mk('Test Harvest', 'Sorcery', '{G}', T9, '', 1), s10 = mk('Test Summons', 'Sorcery', '{2}{G}', T10, '', 3);
    const all = [land, bear, beast, relic, shock, forest, bolt, rummage, s1, s2, s3, s4, s5, s6, s7, s8, s9, s10];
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
    const man = t => effectProgram(t).steps.filter(st => st.op === 'manual').map(st => st.text).join(' | ');
    const ops = t => effectProgram(t).steps.map(st => st.op).join(',');
    const said = re => G.log.some(e => re.test(e.msg));
    const tail = (n = 6) => G.log.slice(-n).map(e => e.msg).join(' | ');
    const choose = re => { optPick = (t2, opts) => { const i = opts.findIndex(o => re.test(o)); return i < 0 ? 0 : i; }; };
    const drain = async () => { for (let i = 0; i < 8 && (stackItems().length || resolving); i++) { await settle(); await wait(40); } };
    const top = (p, cs) => cs.slice().reverse().map(c => give(c, p, 'library')).reverse();      // the first card named ends up on top; returned in the order named
    const libN = p => P(p).z.library.length, bottom = (p, k) => P(p).z.library.slice(-k);
    let a, t, n0, g, z;

    for (const [c, tx] of [[s1, T1], [s2, T2], [s3, T3], [s4, T4], [s5, T5], [s6, T6], [s7, T7], [s9, T9], [s10, T10]]) ok(`${c.name}: every sentence is understood`, !man(tx) && /pileTop/.test(ops(tx)), `${man(tx)} :: ${ops(tx)}`);
    ok('an effect with a sentence the game does not know is left to the players as a whole — nothing is half done', /Reveal the top five cards/.test(man(T8)) && !/pile/.test(ops(T8)), `${man(T8)} :: ${ops(T8)}`);
    ok('"put the rest on the bottom" without cards being looked at does nothing', /^(?:manual|ox)$/.test(ops('Put the rest on the bottom of your library in a random order.')), ops('Put the rest on the bottom of your library in a random order.'));

    // ---------- look at X, take one, the rest to the bottom ----------
    start(); put(land, 0); put(land, 0); put(land, 0); g = top(0, [bear, beast, relic, bolt]); n0 = libN(0); choose(/Test Beast/); await cast(s1, 0, 'GG'); optPick = 0;
    ok('"Look at the top X cards, where X is the number of lands you control. Put one into your hand and the rest on the bottom."', where(g[1]) === 'hand' && libN(0) === n0 - 1 && P(0).z.library[0] === g[3] && bottom(0, 2).includes(g[0]) && bottom(0, 2).includes(g[2]), `${where(g[1])} ${libN(0) - n0} top ${P(0).z.library[0].card.name} bottom ${bottom(0, 2).map(q => q.card.name)} ${tail()}`);
    ok('…a card taken without being revealed is not named in the log', !said(/puts Test Beast/) && said(/puts a card into their hand/), tail());

    // ---------- reveal five, up to two of a kind, the rest to the graveyard ----------
    start(); g = top(0, [bolt, bear, shock, land, rummage]); many = [0, 1]; await cast(s2, 0, 'UUU'); many = [];
    ok('"Reveal the top five cards. Put up to two instant and/or sorcery cards from among them into your hand and the rest into your graveyard."', where(g[0]) === 'hand' && where(g[2]) === 'hand' && where(g[1]) === 'graveyard' && where(g[3]) === 'graveyard' && where(g[4]) === 'graveyard', `${g.map(where)} ${tail()}`);
    ok('…revealed cards are named', said(/reveals Test Bolt, Grizzly Bears, Test Shock, Wastes, Test Rummage/), tail());
    start(); g = top(0, [bolt, bear, shock, land, rummage]); many = []; await cast(s2, 0, 'UUU');
    ok('…"up to": none may be taken', g.every(q => where(q) === 'graveyard'), `${g.map(where)}`);

    // ---------- cast a spell from among them ----------
    start(); g = top(0, [land, bear, land, land, land, land]); n0 = libN(0); choose(/Grizzly/); await cast(s3, 0, 'RRRR'); await drain(); optPick = 0;
    ok('"Look at the top six cards. You may cast a spell from among them without paying its mana cost. Put the rest on the bottom."', where(g[1]) === 'battlefield' && libN(0) === n0 - 1 && !g.some(q => P(0).z.library.slice(0, 6).includes(q)), `${where(g[1])} ${libN(0) - n0} ${tail(8)}`);
    start(); g = top(0, [land, bear, land, land, land, land]); n0 = libN(0); choose(/None/); await cast(s3, 0, 'RRRR'); await drain(); optPick = 0;
    ok('…or none: all six go to the bottom', where(g[1]) === 'library' && libN(0) === n0 && g.every(q => bottom(0, 6).includes(q)), `${where(g[1])} ${libN(0) - n0}`);

    // ---------- any number onto the battlefield, the rest into hand ----------
    start(); g = top(0, [bear, relic, bolt, forest, beast]); many = [0, 1, 2, 3]; n0 = hand(0); t = await cast(s4, 0, 'GGUUURR'); await drain(); many = [];
    ok('"Put any number of permanent cards from among them onto the battlefield and the rest into your hand. Exile it."', where(g[0]) === 'battlefield' && where(g[1]) === 'battlefield' && where(g[3]) === 'battlefield' && where(g[4]) === 'battlefield' && where(g[2]) === 'hand' && where(t) === 'exile', `${g.map(where)} ${where(t)} ${tail(8)}`);

    // ---------- put them back in any order ----------
    start(); give(land, 0); give(land, 0); g = top(0, [beast, bear]); n0 = libN(0); choose(/Grizzly/); await cast(s5, 0, 'U'); optPick = 0;
    ok('"Look at the top X cards, where X is the number of cards in your hand, then put them back in any order."', libN(0) === n0 && P(0).z.library[0] === g[1] && P(0).z.library[1] === g[0], `${P(0).z.library.slice(0, 2).map(q => q.card.name)} ${tail()}`);

    // ---------- up to two lands onto the battlefield tapped ----------
    start(); g = top(0, [forest, bear, forest, bear, bear, bear, bear]); n0 = libN(0); many = [0, 1]; await cast(s6, 0, 'GGGG'); await drain(); many = [];
    ok('"Put up to two land cards from among them onto the battlefield tapped. Put the rest on the bottom."', where(g[0]) === 'battlefield' && g[0].tapped && where(g[2]) === 'battlefield' && g[2].tapped && libN(0) === n0 - 2 && [1, 3, 4, 5, 6].every(i => bottom(0, 5).includes(g[i])), `${where(g[0])} ${g[0].tapped} ${where(g[2])} ${libN(0) - n0} ${tail()}`);

    // ---------- one of two into the graveyard; the other stays on top ----------
    start(); g = top(0, [bear, beast]); n0 = libN(0); choose(/Test Beast/); await cast(s7, 0, 'B'); optPick = 0;
    ok('"Look at the top two cards. Put one of them into your graveyard."', where(g[1]) === 'graveyard' && P(0).z.library[0] === g[0] && libN(0) === n0 - 1, `${where(g[1])} ${P(0).z.library[0].card.name} ${libN(0) - n0}`);

    // ---------- all of a kind ----------
    start(); g = top(0, [bear, bolt]); n0 = libN(0); await cast(s9, 0, 'G');
    ok('"Reveal the top two cards. Put all creature and land cards revealed this way into your hand and the rest on the bottom."', where(g[0]) === 'hand' && where(g[1]) === 'library' && bottom(0, 1)[0] === g[1] && libN(0) === n0 - 1, `${g.map(where)} ${bottom(0, 1)[0].card.name}`);
    start(); g = top(0, [bolt, bear, beast, land]); choose(/Test Beast/); await cast(s10, 0, 'GGG'); await drain(); optPick = 0;
    ok('"You may put a creature card from among them onto the battlefield. Then put all cards revealed this way that weren\'t put onto the battlefield into your graveyard."', where(g[2]) === 'battlefield' && where(g[0]) === 'graveyard' && where(g[1]) === 'graveyard' && where(g[3]) === 'graveyard', `${g.map(where)} ${tail()}`);

    // ---------- a bot ----------
    start(); put(land, 0); put(land, 0); put(land, 0); P(0).bot = true; g = top(0, [bear, beast, relic]); n0 = libN(0);
    await runProgram(effectProgram(T1), { p: 0, src: null, name: 'Test Survey', x: 0, tg: [] });
    ok('a bot takes the dearest card', where(g[1]) === 'hand' && where(g[0]) === 'library' && libN(0) === n0 - 1, `${g.map(where)} ${tail()}`);
    start(); P(0).z.library.length = 0; put(land, 0);
    await runProgram(effectProgram(T1), { p: 0, src: null, name: 'Test Survey', x: 0, tg: [] });
    ok('an empty library: nothing happens, nothing breaks', said(/no cards to look at/) && !said(/by hand/), tail());
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
