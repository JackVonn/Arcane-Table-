// Emblems: kept with their player's permanents so that everything reads them, but not permanents themselves
//   bash run.sh tests93.js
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
    const elspeth = mk('Test Elspeth', 'Legendary Planeswalker — Elspeth', '{4}{W}{W}', '+1: Create three 1/1 white Soldier creature tokens.\n−7: You get an emblem with "Creatures you control get +2/+2 and have flying."', '', 6, { loy: '4' });
    const chandra = mk('Test Chandra', 'Legendary Planeswalker — Chandra', '{2}{R}{R}', '+1: Add {R}{R}.\n−7: You get an emblem with "Whenever you cast a spell, this emblem deals 5 damage to any target."', '', 4, { loy: '4' });
    const nissa = mk('Test Nissa', 'Legendary Planeswalker — Nissa', '{3}{G}{G}', '−8: You get an emblem with "Lands you control have indestructible." Draw a card.', '', 5, { loy: '5' });
    const tezz = mk('Test Tezzeret', 'Legendary Planeswalker — Tezzeret', '{2}{U}{B}', '−7: You get an emblem with "Artifact creatures you control get +1/+1" and "Artifact spells you cast cost {1} less to cast."', '', 4, { loy: '5' });
    const odd = mk('Test Oddwalker', 'Legendary Planeswalker — Odd', '{2}{U}', '−1: You get an emblem with "Whenever you frobnicate, wibble the wobble."', '', 3, { loy: '3' });
    const wrath = mk('Test Cleansing', 'Sorcery', '{3}{W}{W}{W}', 'Destroy all nonland permanents.', '', 6);
    const vindicate = mk('Test Vindicate', 'Sorcery', '{1}{W}{B}', 'Destroy target permanent.', '', 3);
    const tprot = mk('Test Protection', 'Instant', '{2}{W}', 'All permanents you control phase out.', '', 3);
    const golem = mk('Test Golem', 'Artifact Creature — Golem', '{3}', '', '3/3', 3);
    const all = [land, bear, beast, relic, shock, elspeth, chandra, nissa, tezz, odd, wrath, vindicate, tprot, golem];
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
    const emblems = p => P(p).z.battlefield.filter(q => q.emblem);
    const walker = (c, p, n) => { const w = put(c, p); w.counters.loyalty = n; return w; };
    let a, t, g, w, e, n0;

    // ---------- an emblem with a lasting effect ----------
    start(); w = walker(elspeth, 0, 8); a = put(bear, 0); b = put(bear, 1); await use(w, /emblem/i, ''); await drain(); G.seq++; checkState();
    e = emblems(0)[0];
    ok('Elspeth: the emblem is there, and creatures you control get +2/+2 and flying', !!e && pt(a, 0).join('/') === '4/4' && kws(a, 0).has('flying') && pt(b, 1).join('/') === '2/2' && w.counters.loyalty === 1, `${emblems(0).length} ${pt(a, 0)} ${[...kws(a, 0)]} ${pt(b, 1)} ${w.counters.loyalty} ${tail()}`);
    ok('…it is not a permanent: nothing counts it', countPhrase('permanents you control', 0, null) === 2 && countPhrase('tokens you control', 0, null) === 0 && !specMatch(parseSpec('permanent'), e, 0, 0, -1), `${countPhrase('permanents you control', 0, null)} ${countPhrase('tokens you control', 0, null)}`);
    pickTarget = (pt0 => async (t2, cands) => { asked.push('CANDS ' + cands.map(q => q.uid).join(',')); return pt0(t2, cands); })(pickTarget);
    await turn(); await toMain(); want = [w]; asked = []; await cast(vindicate, 1, 'WBC'); await drain();
    ok('…nothing can target it', !asked.some(q => /^CANDS /.test(q) && q.split(' ')[1].split(',').includes(String(e.uid))) && where(w) === 'graveyard' && emblems(0).length === 1, `${asked.filter(q => /^CANDS/.test(q)).join(' ; ')} ${where(w)} ${tail()}`);
    await cast(wrath, 1, 'WWWCCC'); await drain(); a = put(bear, 0); G.seq++; checkState();
    ok('…a sweeper does not remove it, and it goes on working', emblems(0).length === 1 && pt(a, 0).join('/') === '4/4', `${emblems(0).length} ${pt(a, 0)} ${tail()}`);
    await cast(tprot, 0, 'WCC'); await drain(); G.seq++; checkState();
    ok('…it does not phase out with the permanents', emblems(0).length === 1 && !emblems(0)[0].phased, `${emblems(0).length} ${JSON.stringify(emblems(0).map(q => q.phased))} ${tail()}`);

    // ---------- an emblem with a trigger ----------
    start(); w = walker(chandra, 0, 7); await use(w, /emblem/i, ''); await drain();
    want = [{ p: 1 }, { p: 1 }]; await cast(relic, 0, 'C'); await drain();
    ok('Chandra: whenever you cast a spell, the emblem deals 5 damage', emblems(0).length === 1 && P(1).life === 35, `${emblems(0).length} ${P(1).life} ${tail(8)}`);
    await turn(); await toMain(); want = [{ p: 0 }]; await cast(relic, 1, 'C'); await drain();
    ok('…not for another player\'s spell', P(1).life === 35 && P(0).life === 40, `${P(0).life} ${P(1).life} ${tail()}`);

    // ---------- the sentence after the emblem still happens ----------
    start(); lib(0, 3); w = walker(nissa, 0, 8); t = put(land, 0); h = hand(0); await use(w, /emblem/i, ''); await drain(); G.seq++; checkState();
    ok('Nissa: the emblem, then the rest of the ability', emblems(0).length === 1 && hand(0) === h + 1 && kws(t, 0).has('indestructible'), `${emblems(0).length} ${hand(0) - h} ${[...kws(t, 0)]} ${tail()}`);

    // ---------- two abilities on one emblem ----------
    start(); w = walker(tezz, 0, 7); a = put(golem, 0); await use(w, /emblem/i, ''); await drain(); G.seq++; checkState();
    g = give(golem, 0); n0 = await play(g, 'CC'); await drain();
    ok('Tezzeret: both abilities — artifact creatures get +1/+1 and artifact spells cost {1} less', emblems(0).length === 1 && pt(a, 0).join('/') === '4/4' && where(g) === 'battlefield', `${emblems(0).length} ${pt(a, 0)} ${where(g)} ${tail()}`);

    // ---------- an emblem the game cannot carry is left to the players, in words ----------
    start(); w = walker(odd, 0, 3); await use(w, /emblem/i, ''); await drain();
    ok('an emblem whose text the game does not read: said in the log, no emblem made up', emblems(0).length === 0 && said(/by hand: You get an emblem with "Whenever you frobnicate/i), `${emblems(0).length} ${tail()}`);

    // ---------- the table is still drawn ----------
    start(); w = walker(elspeth, 0, 8); await use(w, /emblem/i, ''); await drain(); render();
    ok('the emblem is drawn with the permanents', !!document.querySelector(`[data-uid="${emblems(0)[0].uid}"]`) || document.body.innerHTML.includes('Emblem (Test Elspeth)'), '');
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
