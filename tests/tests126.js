// Cards from the saved games, batch two
//   bash run.sh tests126.js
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
    const runner = mk('Test Lightning Runner', 'Creature — Human Warrior', '{3}{R}{R}', "Haste\nWhenever this creature attacks, you get {E}{E}, then you may pay eight {E}. If you pay, untap all creatures you control, and after this phase, there is an additional combat phase.", '2/2', 5);
    const sphere = mk('Test Expand the Sphere', 'Sorcery', '{3}{G}', 'Look at the top six cards of your library. Put up to two land cards from among them onto the battlefield tapped and the rest on the bottom of your library in a random order. If you put fewer than two lands onto the battlefield this way, proliferate a number of times equal to the difference.', '', 4);
    const grind = mk('Test Sanity Grinding', 'Sorcery', '{U}{U}{U}', 'Chroma — Reveal the top ten cards of your library. For each blue mana symbol in the mana costs of the revealed cards, target opponent mills a card. Then put the cards you revealed this way on the bottom of your library in any order.', '', 3);
    const taigam = mk('Test Taigam, Ojutai Master', 'Legendary Creature — Human Monk', '{2}{W}{U}', "Instant, sorcery, and Dragon spells you control can't be countered.\nWhenever you cast an instant or sorcery spell from your hand, if Test Taigam, Ojutai Master attacked this turn, that spell gains rebound.", '3/4', 4);
    const bl2 = mk('Test Blue Two', 'Sorcery', '{U}{U}', 'You gain 1 life.', '', 2);
    const bl1 = mk('Test Blue One', 'Instant', '{1}{U}', 'You gain 1 life.', '', 2);
    const blh = mk('Test Hybrid Blue', 'Creature — Test', '{U/B}{U/B}', '', '1/1', 2);
    const red1 = mk('Test Red One', 'Sorcery', '{R}', 'You gain 1 life.', '', 1);
    const all = [land, bear, beast, relic, shock, runner, sphere, grind, taigam, bl2, bl1, blh, red1];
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
    const byHand = from => G.log.slice(from || 0).filter(l => /by hand|do this part|apply it yourselves/i.test(l.msg)).map(l => l.msg).join(' / ');
    let g;
    for (const c of [runner, sphere, grind, taigam]) ok(`${c.name}: nothing is left to the players`, !unread(c), unread(c));

    // ---------- Lightning Runner ----------
    start(); lib(0, 8); lib(1, 8); x = put(runner, 0); b = put(bear, 0); P(0).energy = 6; yes = true; g = G.log.length;
    G.active = 0; G.phase = 'attack'; toggleAttack(x, 0, 1); toggleAttack(b, 0, 1); await settle(); nextPhase(); await settle(); await wait(80); await settle();
    ok('Lightning Runner: two energy make eight, and eight are paid', (P(0).energy || 0) === 0, `energy ${P(0).energy}`);
    ok('…every creature is untapped again', !findInst(x.uid).x.tapped && !findInst(b.uid).x.tapped, `runner tapped ${findInst(x.uid).x.tapped}, bear tapped ${findInst(b.uid).x.tapped}`);
    ok('…and there is one more combat phase coming', ((G.extraCombat || 0) + (G.e3Q ? G.e3Q.l.filter(q => q.ph === 'attack').length : 0)) === 1, `extraCombat ${G.extraCombat} ${JSON.stringify(G.e3Q || null)}`);
    ok('…nothing is left by hand', !byHand(g), byHand(g));
    start(); lib(0, 8); lib(1, 8); x = put(runner, 0); P(0).energy = 0; yes = true; g = G.log.length;
    G.active = 0; G.phase = 'attack'; toggleAttack(x, 0, 1); await settle(); nextPhase(); await settle(); await wait(80); await settle();
    ok('with no energy to start: it gets two, cannot pay eight, and nothing else happens', (P(0).energy || 0) === 2 && !((G.extraCombat || 0) + (G.e3Q ? G.e3Q.l.filter(q => q.ph === 'attack').length : 0)) && findInst(x.uid).x.tapped, `energy ${P(0).energy}, extra ${G.extraCombat}, tapped ${findInst(x.uid).x.tapped}`);
    ok('…and nothing is left by hand', !byHand(g), byHand(g));
    start(); lib(0, 8); lib(1, 8); x = put(runner, 0); P(0).energy = 6; yes = false; g = G.log.length;
    G.active = 0; G.phase = 'attack'; toggleAttack(x, 0, 1); await settle(); nextPhase(); await settle(); await wait(80); await settle(); yes = true;
    ok('the player may say no: the energy stays (8) and no extra combat', (P(0).energy || 0) === 8 && !G.extraCombat, `energy ${P(0).energy}, extra ${G.extraCombat}`);

    // ---------- Expand the Sphere ----------
    const topSix = lands => { for (let i = 0; i < 5 - (lands - 1) ; i++) give(bear, 0, 'library'); for (let i = 0; i < lands; i++) give(land, 0, 'library'); };
    const lands0 = () => P(0).z.battlefield.filter(y => y.card.name === 'Wastes' || y.card.id === land.id).length;
    start(); lib(0, 6); for (let i = 0; i < 5; i++) give(bear, 0, 'library'); give(land, 0, 'library'); b = put(bear, 0, { counters: { '+1/+1': 1 } }); many = [0]; optPick = 0; g = G.log.length; l = lands0();
    await cast(sphere, 0, 'GCCC');
    ok('Expand the Sphere: the one land found goes onto the battlefield', lands0() === l + 1, `lands ${l} → ${lands0()}`);
    ok('…one is fewer than two: proliferate once (counter 1 → 2)', findInst(b.uid).x.counters['+1/+1'] === 2, JSON.stringify(findInst(b.uid).x.counters));
    ok('…and nothing is left by hand', !byHand(g), byHand(g));
    start(); lib(0, 6); for (let i = 0; i < 4; i++) give(bear, 0, 'library'); give(land, 0, 'library'); give(land, 0, 'library'); b = put(bear, 0, { counters: { '+1/+1': 1 } }); many = [0, 1]; optPick = 0; l = lands0();
    await cast(sphere, 0, 'GCCC');
    ok('with two lands in the top six: both are put onto the battlefield and nothing is proliferated', lands0() === l + 2 && findInst(b.uid).x.counters['+1/+1'] === 1, `lands ${l} → ${lands0()}, counters ${JSON.stringify(findInst(b.uid).x.counters)}`);
    start(); lib(0, 6); for (let i = 0; i < 6; i++) give(bear, 0, 'library'); b = put(bear, 0, { counters: { '+1/+1': 1 } }); many = [0]; optPick = 0; l = lands0();
    await cast(sphere, 0, 'GCCC');
    ok('with no land at all: two proliferations (counter 1 → 3)', lands0() === l && findInst(b.uid).x.counters['+1/+1'] === 3, `lands ${l} → ${lands0()}, counters ${JSON.stringify(findInst(b.uid).x.counters)}`);
    many = [];

    // ---------- Sanity Grinding ----------
    start(); lib(0, 6); lib(1, 20);
    const top = [bl2, bl1, blh, red1].map(c => give(c, 0, 'library')); for (let i = 0; i < 6; i++) give(land, 0, 'library');
    want = [{ p: 1 }]; optPick = 0; g = G.log.length; l = P(1).z.library.length; const nLib = P(0).z.library.length;
    await cast(grind, 0, 'UUU');
    ok('Sanity Grinding: five blue symbols among the ten revealed cards (UU, 1U, U/B U/B): the opponent mills five', P(1).z.graveyard.length === 5 && P(1).z.library.length === l - 5, `milled ${P(1).z.graveyard.length}, library ${l} → ${P(1).z.library.length}`);
    const tail = P(0).z.library.slice(-10).map(y => y.uid);
    ok('…all ten revealed cards are on the bottom of the library, and none was lost', P(0).z.library.length === nLib && top.every(y => tail.includes(y.uid)), `library ${nLib} → ${P(0).z.library.length}`);
    ok('…nothing is left by hand', !byHand(g), byHand(g));

    // ---------- Taigam, Ojutai Master ----------
    start(); lib(0, 8); lib(1, 20); x = put(taigam, 0); b = put(bear, 0);
    G.active = 0; G.phase = 'attack'; toggleAttack(x, 0, 1); await settle(); nextPhase(); await settle(); await combat(); await settle();
    want = [{ p: 1 }]; g = G.log.length; y = await cast(shock, 0, 'R');
    ok('Taigam attacked: a Shock cast from the hand gains rebound and is exiled as it resolves', where(y) === 'exile' && findInst(y.uid).x.rebound != null, `zone ${where(y)} rebound ${findInst(y.uid).x.rebound}`);
    ok('…nothing is left by hand', !byHand(g), byHand(g));
    start(); lib(0, 8); lib(1, 20); x = put(taigam, 0); want = [{ p: 1 }]; y = await cast(shock, 0, 'R');
    ok('Taigam did not attack this turn: the Shock goes to the graveyard as usual', where(y) === 'graveyard', `zone ${where(y)}`);
    start(); lib(0, 8); lib(1, 20); want = [{ p: 1 }]; y = await cast(shock, 0, 'R');
    ok('without Taigam nothing changes', where(y) === 'graveyard', `zone ${where(y)}`);
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
