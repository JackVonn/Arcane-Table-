// Cards from the saved games, batch four: Kid Loki, Cait Sith, Intet, source-of-your-choice shields, Feather
//   bash run.sh tests128.js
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
    const kid = mk('Test Kid Loki', 'Legendary Creature — God Hero Villain', '{U}', "Each creature you control that you've put one or more +1/+1 counters on this turn has hexproof.", '1/1', 1);
    const cait = mk('Test Cait Sith, Fortune Teller', 'Legendary Artifact Creature — Cat Moogle', '{3}{R}', "At the beginning of combat on your turn, scry 1, then exile the top card of your library. You may play that card this turn. When you exile a card this way, target creature you control gets +X/+0 until end of turn, where X is that card's mana value.", '3/3', 4);
    const three = mk('Test Three Drop', 'Sorcery', '{2}{R}', 'You gain 1 life.', '', 3);
    const intet = mk('Test Intet, the Dreamer', 'Legendary Creature — Dragon', '{3}{G}{U}{R}', "Flying\nWhenever Test Intet, the Dreamer deals combat damage to a player, you may pay {2}{U}. If you do, exile the top card of your library face down. You may look at that card for as long as it remains exiled. You may play that card without paying its mana cost for as long as Test Intet, the Dreamer remains on the battlefield.", '6/6', 6);
    const island = mk('Test Island', 'Basic Land — Island', '', '{T}: Add {U}.');
    const palm = mk('Test Deflecting Palm', 'Instant', '{R}{W}', "The next time a source of your choice would deal damage to you this turn, prevent that damage. If damage is prevented this way, Test Deflecting Palm deals that much damage to that source's controller.", '', 2);
    const cop = mk('Test Circle of Protection: Red', 'Enchantment', '{1}{W}', "{1}: The next time a red source of your choice would deal damage to you this turn, prevent that damage.", '', 2);
    const cho = mk('Test Cho-Arrim Alchemist', 'Instant', '{1}{W}', "The next time a source of your choice would deal damage to you this turn, prevent that damage. You gain life equal to the damage prevented this way.", '', 2);
    const redbear = mk('Test Red Bear', 'Creature — Bear', '{1}{R}', '', '2/2', 2);
    const feather = mk('Test Feather, the Redeemed', 'Legendary Creature — Angel', '{R}{W}{W}', "Flying\nWhenever you cast an instant or sorcery spell that targets a creature you control, exile that card instead of putting it into your graveyard as it resolves. If you do, return it to your hand at the beginning of the next end step.", '3/4', 3);
    const pump = mk('Test Pump', 'Instant', '{R}', 'Target creature gets +1/+1 until end of turn.', '', 1);
    const all = [land, bear, beast, relic, shock, kid, cait, three, intet, island, palm, cop, cho, redbear, feather, pump];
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
    for (const c of [kid, cait, intet, palm, cop, cho, feather]) ok(`${c.name}: nothing is left to the players`, !unread(c), unread(c));
    const swing = async (a, ap, d) => { G.active = ap; G.phase = 'attack'; toggleAttack(a, ap, d); await settle(); nextPhase(); await settle(); await wait(60); await settle(); await combat(); await settle(); };

    // ---------- Kid Loki ----------
    start(); lib(0, 8); put(kid, 0); x = put(bear, 0); y = put(beast, 0);
    ok('Kid Loki: no counters yet, so no hexproof', !kws(x, 0).has('hexproof'), [...kws(x, 0)].join(','));
    putCounters(findInst(x.uid).x, 0, '+1/+1', 1, 0);
    ok('…after you put a +1/+1 counter on it: hexproof', kws(x, 0).has('hexproof'), [...kws(x, 0)].join(','));
    ok('…a creature you put no counter on has none', !kws(y, 0).has('hexproof'), [...kws(y, 0)].join(','));
    putCounters(findInst(y.uid).x, 0, '+1/+1', 1, 1);
    ok('…counters another player put on it do not count', !kws(y, 0).has('hexproof'), [...kws(y, 0)].join(','));
    await round();
    ok('…and it lasts only for this turn', !kws(x, 0).has('hexproof'), [...kws(x, 0)].join(','));

    // ---------- Cait Sith, Fortune Teller ----------
    start(); lib(0, 8); lib(1, 8); x = put(cait, 0); b = put(bear, 0); y = give(three, 0, 'library'); optPick = 0; want = [{ uid: b.uid }]; g = G.log.length;
    await toMain(); nextPhase(); await settle(); await wait(60); await settle(); await wait(60); await settle();
    ok('Cait Sith: the top card (mana value 3) is exiled and may be played', where(y) === 'exile' && !!findInst(y.uid).x.mp, `zone ${where(y)} mp ${JSON.stringify(findInst(y.uid).x.mp)}`);
    ok('…and a creature gets +3/+0 (the 2/2 is a 5/2)', pt(b, 0)[0] === 5 && pt(b, 0)[1] === 2, `${pt(b, 0)}`);
    ok('…nothing is left by hand', !byHand(g), byHand(g));

    // ---------- Intet, the Dreamer ----------
    start(); lib(0, 8); lib(1, 20); x = put(intet, 0); for (let i = 0; i < 3; i++) put(island, 0); y = give(three, 0, 'library'); yes = true; g = G.log.length;
    await swing(x, 0, 1);
    ok('Intet: it hit, {2}{U} was paid, and the top card was exiled', where(y) === 'exile', `zone ${where(y)} ${byHand(g)}`);
    ok('…it may be played for free, as long as Intet stays', !!findInst(y.uid).x.mp && !!findInst(y.uid).x.mp.free && mayPlay(findInst(y.uid).x, 0), JSON.stringify(findInst(y.uid).x.mp));
    ok('…nothing is left by hand', !byHand(g), byHand(g));
    moveInst(x.uid, 0, 'graveyard');
    ok('…and when Intet has left, it may not', !mayPlay(findInst(y.uid).x, 0), JSON.stringify(findInst(y.uid).x.mp));

    // ---------- the next time a source of your choice would deal damage to you ----------
    start(); lib(0, 8); lib(1, 20); b = put(beast, 1); optPick = 0; g = G.log.length; l = P(0).life; const l1 = P(1).life; G.active = 1; G.phase = 'attack';
    await cast(palm, 0, 'RW');
    ok('Deflecting Palm: the shield is up', Array.isArray(G.shields) && G.shields.length === 1, JSON.stringify(G.shields && G.shields.map(e => e.kind)));
    await swing(b, 1, 0);
    ok('…the 4/4 hit nothing: its controller\'s life drops by 4 and ours does not', P(0).life === l && P(1).life === l1 - 4, `ours ${l} → ${P(0).life}, theirs ${l1} → ${P(1).life}`);
    ok('…nothing is left by hand', !byHand(g), byHand(g));
    start(); lib(0, 8); lib(1, 20); b = put(beast, 1); optPick = 0; l = P(0).life; G.active = 1; G.phase = 'attack';
    await cast(cho, 0, 'WC');
    await swing(b, 1, 0);
    ok('the gain-life version: the damage is prevented and we gain 4', P(0).life === l + 4, `life ${l} → ${P(0).life}`);
    start(); lib(0, 8); lib(1, 20); x = put(cop, 0); y = put(redbear, 1); b = put(bear, 1); optPick = 0; l = P(0).life; G.active = 1; G.phase = 'attack'; g = G.log.length;
    r = await use(x, /next time a red source/, 'C');
    ok('Circle of Protection: Red lists only red sources, and the red bear is the one chosen', Array.isArray(G.shields) && G.shields.length === 1 && G.shields[0].src === y.uid, JSON.stringify(G.shields && G.shields.map(e => e.src)) + ' red ' + y.uid + ' ' + r);
    G.active = 1; G.phase = 'attack'; toggleAttack(y, 1, 0); toggleAttack(b, 1, 0); await settle(); nextPhase(); await settle(); await wait(60); await settle(); await combat(); await settle();
    ok('…the red bear\'s 2 damage is prevented, the other bear\'s 2 is not', P(0).life === l - 2, `life ${l} → ${P(0).life}`);

    // ---------- Feather, the Redeemed ----------
    start(); lib(0, 8); lib(1, 8); put(feather, 0); b = put(bear, 0); want = [{ uid: b.uid }]; g = G.log.length;
    y = await cast(pump, 0, 'R');
    ok('Feather: a spell that targets our creature is exiled as it resolves, not put in the graveyard', where(y) === 'exile', `zone ${where(y)}`);
    for (let i = 0; i < 9 && where(y) !== 'hand'; i++) { nextPhase(); await settle(); await wait(30); }
    ok('…and it is back in the hand at the beginning of the next end step', where(y) === 'hand', `zone ${where(y)} phase ${phase()}`);
    ok('…nothing is left by hand', !byHand(g), byHand(g));
    start(); lib(0, 8); lib(1, 8); put(feather, 0); b = put(beast, 1); want = [{ uid: b.uid }]; y = await cast(pump, 0, 'R');
    ok('a spell that targets the other player\'s creature goes to the graveyard as usual', where(y) === 'graveyard', `zone ${where(y)}`);
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
