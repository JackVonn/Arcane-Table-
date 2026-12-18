// Cards from the saved games, batch three: Jeska, O-Kagachi, Territorial Hellkite
//   bash run.sh tests127.js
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
    const jeska = mk('Test Jeska, Thrice Reborn', 'Legendary Planeswalker — Jeska', '{2}{R}', "0: Choose target creature. Until your next turn, if that creature would deal combat damage to one of your opponents, it deals triple that damage to that player instead.\n−X: Test Jeska, Thrice Reborn deals X damage to each of up to three targets.", '', 3);
    const okag = mk('Test O-Kagachi, Vengeful Kami', 'Legendary Creature — Dragon Spirit', '{1}{W}{U}{B}{R}{G}', "Flying\nWhenever Test O-Kagachi, Vengeful Kami deals combat damage to a player, if that player attacked you during their last turn, exile target nonland permanent that player controls.", '6/6', 6);
    const hkite = mk('Test Territorial Hellkite', 'Creature — Dragon', '{2}{R}{R}', "Flying, haste\nAt the beginning of combat on your turn, choose an opponent at random that Test Territorial Hellkite didn't attack during your last combat. Test Territorial Hellkite attacks that player this combat if able. If you can't choose an opponent this way, tap Test Territorial Hellkite.", '6/5', 4);
    const all = [land, bear, beast, relic, shock, jeska, okag, hkite];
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
    for (const c of [jeska, okag, hkite]) ok(`${c.name}: nothing is left to the players`, !unread(c), unread(c));
    const swing = async (a, ap, d) => { G.active = ap; G.phase = 'attack'; toggleAttack(a, ap, d); await settle(); nextPhase(); await settle(); await wait(60); await settle(); await combat(); await settle(); };

    // ---------- Jeska, Thrice Reborn ----------
    start(); lib(0, 8); lib(1, 20); x = put(jeska, 0, { counters: { loyalty: 3 } }); y = put(bear, 0); want = [{ uid: y.uid }]; g = G.log.length;
    r = await use(x, /Choose target creature/, '');
    ok('Jeska 0: the chosen creature is marked until her controller\'s next turn', !!findInst(y.uid).x.dmgN, `${r}`);
    l = P(1).life; await swing(y, 0, 1);
    ok('…its combat damage to the opponent is tripled (2 becomes 6)', P(1).life === l - 6, `life ${l} → ${P(1).life}`);
    ok('…nothing is left by hand', !byHand(g), byHand(g));
    await round();
    ok('…and the mark is gone when her controller\'s next turn begins', G.active === 0 && !findInst(y.uid).x.dmgN, `active ${G.active} mark ${JSON.stringify(findInst(y.uid).x.dmgN)}`);
    l = P(1).life; await swing(y, 0, 1);
    ok('…so the next attack is an ordinary 2', P(1).life === l - 2, `life ${l} → ${P(1).life}`);
    start(); lib(0, 8); lib(1, 20); x = put(jeska, 0, { counters: { loyalty: 5 } }); b = put(beast, 1); text = '2'; want = [{ p: 1 }, { uid: b.uid }]; g = G.log.length; l = P(1).life;
    r = await use(x, /deals X damage to each of up to three targets/, '');
    ok('Jeska −X with X = 2: the player takes 2 and the 4/4 has 2 damage', P(1).life === l - 2 && (findInst(b.uid).x.dmg || 0) === 2, `life ${l} → ${P(1).life}, damage ${findInst(b.uid).x.dmg} ${r}`);
    ok('…loyalty is 3, and nothing is left by hand', findInst(x.uid).x.counters.loyalty === 3 && !byHand(g), `${findInst(x.uid).x.counters.loyalty} ${byHand(g)}`);

    // ---------- O-Kagachi, Vengeful Kami ----------
    start(); lib(0, 12); lib(1, 12); x = put(okag, 0); y = put(bear, 1); const vic = put(relic, 1);
    await turn(); await toMain(); await swing(y, 1, 0); await turn(); await toMain();
    ok('O-Kagachi: it is the first player\'s turn again', G.active === 0, `active ${G.active}`);
    want = [{ uid: vic.uid }]; g = G.log.length; await swing(x, 0, 1);
    ok('the other player attacked last turn: their artifact is exiled when O-Kagachi hits', where(vic) === 'exile', `zone ${where(vic)}`);
    ok('…nothing is left by hand', !byHand(g), byHand(g));
    start(); lib(0, 12); lib(1, 12); x = put(okag, 0); y = put(bear, 1); const vic2 = put(relic, 1);
    await round(); want = [{ uid: vic2.uid }]; await swing(x, 0, 1);
    ok('the other player did not attack last turn: nothing is exiled', where(vic2) === 'battlefield', `zone ${where(vic2)}`);

    // ---------- Territorial Hellkite ----------
    start(); lib(0, 14); lib(1, 14); x = put(hkite, 0); await toMain(); g = G.log.length; nextPhase(); await settle();
    ok('Territorial Hellkite: with one opponent it has to attack them', findInst(x.uid).x.mustAtk && findInst(x.uid).x.mustAtk.p === 1, JSON.stringify(findInst(x.uid).x.mustAtk));
    ok('…and nothing is left by hand', !byHand(g), byHand(g));
    toggleAttack(x, 0, 1); await settle(); nextPhase(); await settle(); await combat(); await settle();
    ok('…it attacked: that is remembered', JSON.stringify(findInst(x.uid).x.hkCur) === '[1]', JSON.stringify(findInst(x.uid).x.hkCur));
    await round(); nextPhase(); await settle();
    ok('next turn there is no opponent it has not attacked: it is tapped and has no one to attack', findInst(x.uid).x.tapped && !findInst(x.uid).x.mustAtk, `tapped ${findInst(x.uid).x.tapped} ${JSON.stringify(findInst(x.uid).x.mustAtk)}`);
    await combat(); await round(); nextPhase(); await settle();
    ok('the turn after it did not attack, so it may be sent at the opponent again', !findInst(x.uid).x.tapped && findInst(x.uid).x.mustAtk && findInst(x.uid).x.mustAtk.p === 1, `tapped ${findInst(x.uid).x.tapped} ${JSON.stringify(findInst(x.uid).x.mustAtk)}`);
    start(3); lib(0, 14); lib(1, 14); lib(2, 14); x = put(hkite, 0); await toMain(); nextPhase(); await settle();
    const first = (findInst(x.uid).x.mustAtk || {}).p, other = first === 1 ? 2 : 1;
    ok('with two opponents it picks one of them at random', first === 1 || first === 2, `${first}`);
    ok('…and it may not attack the other one', first != null && !attackWhyNot(findInst(x.uid).x, 0, first) === true && !!attackWhyNot(findInst(x.uid).x, 0, other), `${attackWhyNot(findInst(x.uid).x, 0, first)} / ${attackWhyNot(findInst(x.uid).x, 0, other)}`);
    toggleAttack(x, 0, first); await settle(); nextPhase(); await settle(); await combat(); await settle();
    await turn(); await turn(); await turn(); await toMain(); nextPhase(); await settle();
    ok('the next time round it has to attack the opponent it did not attack before', (findInst(x.uid).x.mustAtk || {}).p === other, `first ${first}, now ${JSON.stringify(findInst(x.uid).x.mustAtk)}`);
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
