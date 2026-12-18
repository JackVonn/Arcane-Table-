// Protection for Myrel (white) and Shirei (black), real cards (window.__real, handed in by with-cards.sh): hexproof and protection
// equipment, Darksteel Plate and Gods Willing do what they say. (Undying Evil, Supernatural Stamina and the like are not used for a commander: the game puts a
// dead commander into the command zone at once, before an "returns" trigger could use it.)
//   bash with-cards.sh deck-protect.js 900000
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const mk = (name, type, mana, text, pt, cmc, more) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: cmc || 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '', ...(more || {}) });
    const land = mk('Wastes', 'Basic Land', '', '{T}: Add {C}.');
    const real = window.__real || [];
    const RC = n => { const c = real.find(x => x.name === n); if (!c) throw new Error('no such real card: ' + n); return { ...c, img: '', sm: '', back: '' }; };
    const hawk = RC('Hawkeye, Young Avenger'), bear = RC('Grizzly Bears'), elf = RC('Llanowar Elves');
    const NAMES = ["Champion's Helm", 'Mask of Avacyn', "Commander's Plate", 'Darksteel Plate', 'Gods Willing'];
    const NEW = NAMES;
    const C = {}; for (const n of NAMES) C[n] = RC(n);
    const beast = mk('Test Beast', 'Creature — Beast', '{3}{G}', '', '4/4', 4);
    const walker = mk('Test Walker', 'Legendary Planeswalker — Test', '{2}{U}', '', '', 3, { loy: '3' });
    Cards.add([land, hawk, bear, elf, beast, walker, ...Object.values(C)]);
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
    let a, b, c, l;
    const life = i => P(i).life;

    const myrel = RC('Myrel, Shield of Argive'), shirei = RC("Shirei, Shizo's Caretaker");
    const ZX = ['Doom Blade', 'Lightning Bolt', 'Swords to Plowshares', 'Giant Growth', 'Wrath of God', 'Thraben Inspector'];
    for (const n of ZX) C[n] = RC(n);
    Cards.add([myrel, shirei, ...ZX.map(n => C[n])]);
    const tell = (n = 6) => G.log.slice(-n).map(e => e.msg).join(' | ');
    const pw = y => pt(findInst(y.uid).x, findInst(y.uid).p);
    const kwOf = y => kws(findInst(y.uid).x, findInst(y.uid).p);
    const pf = (y, srcCard) => protectedFrom(findInst(y.uid).x, findInst(y.uid).p, inst(srcCard, 1));
    const col = w0 => (t0, opts) => opts.findIndex(o => new RegExp(w0, 'i').test(String(o)));
    let d, h, l2, g, w, t;
    const turn = async () => { endTurn(); await settle(); await wait(40); };

    // ---------- the cards are read in full ----------
    for (const n of NEW) ok(n + ' is read in full', unread(C[n]) === '' && cardGrants(C[n]).status !== 'part', unread(C[n]));

    // ---------- Myrel (white commander) ----------
    start(); h = put(myrel, 0, { cmdr: true }); g = put(C["Champion's Helm"], 0); want = [{ uid: h.uid }]; l = await use(g, /equip/i, 'C');
    ok("Myrel with Champion's Helm: +2/+2 and hexproof for {1}", findInst(g.uid).x.att === h.uid && kwOf(h).has('hexproof') && l === 0, pw(h).join('/') + ' ' + [...kwOf(h)].join() + ' left ' + l);
    start(); h = put(myrel, 0, { cmdr: true }); g = put(C['Mask of Avacyn'], 0); want = [{ uid: h.uid }]; await use(g, /equip/i, 'CCC');
    ok('Myrel with Mask of Avacyn: +1/+2 and hexproof', kwOf(h).has('hexproof') && pw(h)[1] === findInst(h.uid).x.card.pt.split('/')[1] * 1 + 2, pw(h).join('/') + ' ' + [...kwOf(h)].join());
    start(); h = put(myrel, 0, { cmdr: true }); g = put(C["Commander's Plate"], 0); want = [{ uid: h.uid }]; l = await use(g, /equip commander/i, 'CCC');
    ok("Myrel with Commander's Plate: equip commander {3}, protection from blue, black, red and green but not white", findInst(g.uid).x.att === h.uid && l === 0 && !!pf(h, C['Doom Blade']) && !!pf(h, C['Lightning Bolt']) && !!pf(h, C['Giant Growth']) && !pf(h, C['Swords to Plowshares']), l + ' [' + pf(h, C['Doom Blade']) + '] [' + pf(h, C['Lightning Bolt']) + '] [' + pf(h, C['Giant Growth']) + '] [' + pf(h, C['Swords to Plowshares']) + ']');
    start(); h = put(myrel, 0, { cmdr: true }); g = put(C['Darksteel Plate'], 0); want = [{ uid: h.uid }]; await use(g, /equip/i, 'CC'); await cast(C['Wrath of God'], 0, 'WWCC');
    ok('Myrel with Darksteel Plate survives Wrath of God', where(h) === 'battlefield', where(h));
    start(); h = put(myrel, 0, { cmdr: true }); yes = false; await cast(C['Wrath of God'], 0, 'WWCC'); yes = true;
    ok('…and without it she is destroyed', where(h) !== 'battlefield', where(h));
    start(); h = put(myrel, 0, { cmdr: true }); optPick = col('black'); want = [{ uid: h.uid }]; await cast(C['Gods Willing'], 0, 'W'); optPick = 0;
    ok('Gods Willing: protection from the colour I choose (black): Doom Blade cannot touch her, Lightning Bolt can', !!pf(h, C['Doom Blade']) && !pf(h, C['Lightning Bolt']), '[' + pf(h, C['Doom Blade']) + '] [' + pf(h, C['Lightning Bolt']) + '] ' + tell(5));
    await turn(); await turn();
    ok('…and it ends with the turn', !pf(h, C['Doom Blade']), '[' + pf(h, C['Doom Blade']) + ']');

    // ---------- Shirei (black commander) ----------
    start(); h = put(shirei, 0, { cmdr: true }); g = put(C["Champion's Helm"], 0); want = [{ uid: h.uid }]; l = await use(g, /equip/i, 'C');
    ok("Shirei with Champion's Helm: +2/+2 and hexproof for {1}", findInst(g.uid).x.att === h.uid && kwOf(h).has('hexproof') && l === 0, pw(h).join('/') + ' ' + [...kwOf(h)].join() + ' left ' + l);
    start(); h = put(shirei, 0, { cmdr: true }); g = put(C['Mask of Avacyn'], 0); want = [{ uid: h.uid }]; await use(g, /equip/i, 'CCC');
    ok('Shirei with Mask of Avacyn: hexproof', kwOf(h).has('hexproof'), [...kwOf(h)].join());
    start(); h = put(shirei, 0, { cmdr: true }); g = put(C["Commander's Plate"], 0); want = [{ uid: h.uid }]; l = await use(g, /equip commander/i, 'CCC');
    ok("Shirei with Commander's Plate: protection from white, blue, red and green but not black", findInst(g.uid).x.att === h.uid && l === 0 && !!pf(h, C['Swords to Plowshares']) && !!pf(h, C['Lightning Bolt']) && !!pf(h, C['Giant Growth']) && !pf(h, C['Doom Blade']), l + ' [' + pf(h, C['Swords to Plowshares']) + '] [' + pf(h, C['Lightning Bolt']) + '] [' + pf(h, C['Giant Growth']) + '] [' + pf(h, C['Doom Blade']) + ']');
    start(); h = put(shirei, 0, { cmdr: true }); g = put(C['Darksteel Plate'], 0); want = [{ uid: h.uid }]; await use(g, /equip/i, 'CC'); await cast(C['Wrath of God'], 0, 'WWCC');
    ok('Shirei with Darksteel Plate survives Wrath of God', where(h) === 'battlefield', where(h));

  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
