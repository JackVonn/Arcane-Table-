// Jace, Telepath Unbound and other 'until your next turn' power and toughness changes
//   bash run.sh tests122.js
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
    const jace = mk('Test Jace, Telepath Unbound', 'Legendary Planeswalker — Jace', '{1}{U}{U}', "+1: Up to one target creature gets -2/-0 until your next turn.\n−3: You may cast target instant or sorcery card from your graveyard this turn. If that spell would be put into your graveyard, exile it instead.\n−9: You get an emblem with \"Whenever you cast a spell, target opponent mills five cards.\"", '', 3, { loy: '5' });
    const glare = mk('Test Glare', 'Sorcery', '{1}{U}', 'Creatures your opponents control get -1/-0 until your next turn.', '', 2);
    const frost = mk('Test Frost Wave', 'Instant', '{2}{U}', 'Target creature gets -3/-3 until your next turn.', '', 3);
    const boost = mk('Test Boost', 'Instant', '{1}{G}', 'Target creature gets +2/+2 and gains flying until your next turn.', '', 2);
    const mtn = mk('Test Mountain', 'Basic Land — Mountain', '', '({T}: Add {R}.)', '', 0);
    const all = [jace, glare, frost, boost, mtn];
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
    const logHas = (re, from) => G.log.slice(from || 0).some(l => re.test(l.msg));
    for (const c of [jace, glare, frost, boost]) ok(`${c.name}: nothing is left to the players`, !unread(c), unread(c));

    // 1. the +1 puts -2/-0 on a creature, until its controller's next turn
    start(); lib(0, 8); lib(1, 8); x = put(jace, 0, { counters: { loyalty: 5 } }); y = put(beast, 1); want = [{ uid: y.uid }]; let g = G.log.length;
    r = await use(x, /Up to one target creature gets/, '');
    ok('Jace +1: the creature gets -2/-0 (a 4/4 is a 2/4), loyalty 6', pt(y, 1)[0] === 2 && pt(y, 1)[1] === 4 && findInst(x.uid).x.counters.loyalty === 6, `${pt(y, 1)} loyalty ${findInst(x.uid).x.counters.loyalty} ${r}`);
    ok('…and nothing is left to do by hand', !logHas(/by hand/i, g), G.log.slice(g).filter(l => /by hand/i.test(l.msg)).map(l => l.msg).join(' / '));
    await turn();
    ok('it lasts through the other player\'s turn (still 2/4 on their turn)', pt(y, 1)[0] === 2 && G.active === 1, `${pt(y, 1)} active ${G.active}`);
    await toMain(); await turn();
    ok('…and is gone when Jace\'s controller\'s next turn begins (4/4 again)', G.active === 0 && pt(y, 1)[0] === 4 && !y.bonN, `${pt(y, 1)} ${JSON.stringify(y.bonN)} active ${G.active}`);

    // 2. "up to one": choosing nothing is fine
    start(); lib(0, 8); x = put(jace, 0, { counters: { loyalty: 5 } }); y = put(beast, 1); const pk0 = pickTarget; pickTarget = async () => null;
    r = await use(x, /Up to one target creature gets/, ''); pickTarget = pk0;
    ok('"up to one" can be none: the creature is untouched, loyalty still goes to 6', pt(y, 1)[0] === 4 && findInst(x.uid).x.counters.loyalty === 6, `${pt(y, 1)} loyalty ${findInst(x.uid).x.counters.loyalty}`);

    // 3. a spell: every creature the opponents control
    start(); lib(0, 8); y = put(beast, 1); b = put(bear, 1); g = G.log.length;
    await cast(glare, 0, 'UU' + 'CC');
    ok('Creatures your opponents control get -1/-0 until your next turn', pt(y, 1)[0] === 3 && pt(b, 1)[0] === 1, `${pt(y, 1)} ${pt(b, 1)}`);
    ok('…by the game, not by hand', !logHas(/by hand/i, g), G.log.slice(g).filter(l => /by hand/i.test(l.msg)).map(l => l.msg).join(' / '));

    // 4. -X/-X: a creature with toughness 0 dies; two of them add up
    start(); lib(0, 8); y = put(bear, 1); want = [{ uid: y.uid }];
    await cast(frost, 0, 'UUU');
    ok('-3/-3 until your next turn kills a 2/2', where(y) === 'graveyard', where(y));
    start(); lib(0, 8); y = put(beast, 1); want = [{ uid: y.uid }, { uid: y.uid }];
    await cast(frost, 0, 'UUU'); await cast(glare, 0, 'UUUU');
    ok('two of them add up: -3/-3 and -1/-0 on a 4/4 is a 0/1', where(y) === 'battlefield' && pt(y, 1)[0] === 0 && pt(y, 1)[1] === 1, `${where(y)} ${pt(y, 1)}`);

    // 5. +2/+2 and flying until your next turn
    start(); lib(0, 8); y = put(bear, 0); want = [{ uid: y.uid }];
    await cast(boost, 0, 'GGGG');
    ok('+2/+2 and flying until your next turn: a 4/4 flier', pt(y, 0)[0] === 4 && pt(y, 0)[1] === 4 && kws(y, 0).has('flying'), `${pt(y, 0)} ${[...kws(y, 0)]}`);
    await turn(); await toMain(); await turn();
    ok('…and back to a 2/2 on the ground at the start of that player\'s next turn', pt(y, 0)[0] === 2 && !kws(y, 0).has('flying'), `${pt(y, 0)} ${[...kws(y, 0)]} active ${G.active}`);

    // 6. the bonus goes with a saved game and an online copy
    start(); y = put(beast, 1); y.bonN = [{ p: 0, a: -2, b: 0 }];
    const copy = unpackGame(packGame(G)), yy = copy.players[1].z.battlefield.find(q => q.uid === y.uid);
    ok('it survives being saved and loaded', yy && Array.isArray(yy.bonN) && yy.bonN[0].a === -2, JSON.stringify(yy && yy.bonN));
    ok('and a rubbish value from another browser is turned into numbers', (() => { const o = { ...yy, bonN: [{ p: 'x', a: '<b>', b: null }] }; const q = packGame(G); const tx = JSON.stringify(q).replace('"a":-2', '"a":"<i>"'); const g2 = unpackGame(JSON.parse(tx)); const z = g2.players[1].z.battlefield.find(q2 => q2.uid === y.uid); return z.bonN[0].a === 0 && typeof z.bonN[0].p === 'number'; })(), '');
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
