// Keywords: cipher, awaken, recover, gravestorm, ripple, epic.
//   bash run.sh tests71.js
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
    const goblin = mk('Test Goblin', 'Creature — Goblin', '{R}', '', '1/1', 1);
    const strings = mk('Test Strings', 'Sorcery', '{1}{U}', 'You gain 2 life.\nCipher', '', 2);
    const veil = mk('Test Waterveil', 'Sorcery', '{1}{U}', 'Draw a card.\nAwaken 3—{4}{U}', '', 2);
    const harvest = mk('Test Grim Harvest', 'Instant', '{1}{B}', 'You gain 1 life.\nRecover {2}{B}', '', 2);
    const assassin = mk('Test Assassin', 'Creature — Human Assassin', '{B}{B}{B}', 'Recover—Pay half your life, rounded up.', '2/2', 3);
    const ominous = mk('Test Ominous', 'Sorcery', '{2}{B}', 'Gravestorm\nTarget player loses 1 life.', '', 3);
    const surge = mk('Test Surge', 'Sorcery', '{1}{B}', 'Ripple 4\nYou gain 2 life.', '', 2);
    const stone = mk('Test Stone', 'Legendary Artifact', '{5}', 'Spells you cast have ripple 4.', '', 5);
    const ideal = mk('Test Ideal', 'Sorcery', '{5}{W}{W}', 'You gain 3 life.\nEpic', '', 7);
    const all = [land, bear, beast, relic, shock, goblin, strings, veil, harvest, assassin, ominous, surge, stone, ideal];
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
    const manual = t => effectProgram(t).steps.filter(s => s.op === 'manual').map(s => s.text).join(' | ');
    const trigMan = c => trigLines(c).filter(isTrigLine).map(l => manual(trigEffectOf(l))).filter(Boolean).join(' | ');
    const spellMan = c => { const st = spellText(c); return manual([...st.pre, ...(st.modes || [])].join('\n').replace(new RegExp(c.name, 'g'), '~')); };
    const toks = p => P(p).z.battlefield.filter(y => y.token);
    const ctr = (y, k = '+1/+1') => (y.counters || {})[k] || 0;
    const named = (p, zone, nm) => P(p).z[zone].filter(q => q.card.name === nm).length;
    let t, a, n0, k, msgs = [];
    const sayYes = v => { msgs = []; yes = m => { msgs.push(m); return typeof v === 'function' ? v(m) : v; }; };

    for (const c of [strings, veil, harvest, assassin, ominous, surge, stone, ideal]) ok(`${c.name}: nothing is left to the players`, !unread(c) && (!/Instant|Sorcery/.test(c.type) || !spellMan(c)) && !trigMan(c), unread(c) + ' / ' + (/Instant|Sorcery/.test(c.type) ? spellMan(c) : '') + ' / ' + trigMan(c));
    for (const kw of ['Cipher', 'Awaken 3—{4}{U}', 'Recover {2}{B}', 'Recover—Pay half your life, rounded up.', 'Gravestorm', 'Ripple 4', 'Epic']) ok(`a keyword with rules: ${kw}`, kwKnown(kw) === true, String(kwKnown(kw)));

    // ---------- cipher ----------
    start(); lib(0); lib(1); a = put(bear, 0); l = P(0).life; sayYes(true); x = await cast(strings, 0, 'UC');
    ok('Cipher: the spell resolves, then is exiled encoded on a creature', P(0).life === l + 2 && where(x) === 'exile' && x.encOn === a.uid && (a.enc || []).includes(x.uid), `${P(0).life - l} ${where(x)} ${x.encOn} ${JSON.stringify(a.enc)}`);
    G.phase = 'attack'; await toggleAttack(a, 0, 1); await combat(); await settle();
    ok('…when that creature deals combat damage to a player, a copy is cast for nothing', P(1).life === 38 && P(0).life === l + 4 && where(x) === 'exile', `${P(1).life} ${P(0).life - l} ${where(x)}`);
    ok('…the copy is not encoded again and is gone', named(0, 'exile', 'Test Strings') === 1 && named(0, 'graveyard', 'Test Strings') === 0 && named(0, 'hand', 'Test Strings') === 0 && (a.enc || []).length === 1, `${named(0, 'exile', 'Test Strings')} ${named(0, 'graveyard', 'Test Strings')} ${JSON.stringify(a.enc)}`);
    start(); a = put(bear, 0); l = P(0).life; sayYes(false); x = await cast(strings, 0, 'UC');
    ok('…"you may": declined, it goes to the graveyard', where(x) === 'graveyard' && !a.enc, `${where(x)} ${JSON.stringify(a.enc)}`);
    start(); l = P(0).life; sayYes(true); x = await cast(strings, 0, 'UC');
    ok('…with no creature it goes to the graveyard', where(x) === 'graveyard' && P(0).life === l + 2, `${where(x)}`);
    start(); lib(0); lib(1); a = put(bear, 0); sayYes(true); x = await cast(strings, 0, 'UC'); moveInst(a.uid, 0, 'hand'); b = P(0).z.hand.find(q => q.uid === a.uid);
    ok('…when the creature leaves, nothing is encoded on it any more', !a.enc && where(x) === 'exile', `${JSON.stringify(a.enc)} ${where(x)}`);
    yes = true;

    // ---------- awaken ----------
    start(); lib(0); a = put(land, 0); h = hand(0); x = give(veil, 0);
    ok('Awaken: offered as another cost', altCosts(veil, 0, 'hand').some(o => o.kind === 'awaken' && o.mana === '{4}{U}' && o.n === 3), JSON.stringify(altCosts(veil, 0, 'hand')));
    optPick = (title, opts) => { const i = opts.findIndex(o => /Awaken/.test(o)); return i < 0 ? 0 : i; }; want = [{ uid: a.uid }]; lf = await play(x, 'UCCCC'); optPick = 0;
    ok('…cast for its awaken cost: the spell\'s effect, and the land is a 0/0 creature with three +1/+1 counters and haste', hand(0) === h + 1 && lf === 0 && isCreature(a) && ctr(a) === 3 && pt(a, 0).join('/') === '3/3' && kws(a, 0).has('haste') && /Land/.test(typeOf(a)), `${hand(0) - h} left ${lf} ${isCreature(a)} ${ctr(a)} ${pt(a, 0)} ${typeOf(a)}`);
    ok('…it does not come back when it dies', !a.earth, String(a.earth));
    start(); lib(0); a = put(land, 0); h = hand(0); x = give(veil, 0); optPick = (title, opts) => { const i = opts.findIndex(o => !/Awaken/.test(o)); return i < 0 ? 0 : i; }; lf = await play(x, 'UCCCC'); optPick = 0;
    ok('…cast normally: just the spell', hand(0) === h + 1 && lf === 3 && !isCreature(a), `${hand(0) - h} left ${lf} ${isCreature(a)}`);

    // ---------- recover ----------
    start(); x = give(harvest, 0, 'graveyard'); a = put(bear, 0); mana(0, 'BCC'); sayYes(true); moveInst(a.uid, 0, 'graveyard'); await settle();
    ok('Recover {2}{B}: a creature of yours dies, you pay, it returns to your hand', where(x) === 'hand' && left(0) === 0, `${where(x)} left ${left(0)}`);
    P(0).pool = null;
    start(); x = give(harvest, 0, 'graveyard'); a = put(bear, 0); mana(0, 'BCC'); sayYes(false); moveInst(a.uid, 0, 'graveyard'); await settle();
    ok('…not paid: it is exiled', where(x) === 'exile' && left(0) === 3, `${where(x)} left ${left(0)}`);
    P(0).pool = null;
    start(); x = give(harvest, 0, 'graveyard'); a = put(bear, 0); sayYes(true); moveInst(a.uid, 0, 'graveyard'); await settle();
    ok('…can\'t pay: it is exiled', where(x) === 'exile', where(x));
    start(); x = give(harvest, 0, 'graveyard'); a = put(bear, 1); mana(0, 'BCC'); sayYes(true); moveInst(a.uid, 1, 'graveyard'); await settle();
    ok('…another player\'s creature does nothing', where(x) === 'graveyard', where(x));
    P(0).pool = null;
    start(); x = give(assassin, 0, 'graveyard'); a = put(bear, 0); l = P(0).life; sayYes(true); moveInst(a.uid, 0, 'graveyard'); await settle();
    ok('"Recover—Pay half your life, rounded up"', where(x) === 'hand' && P(0).life === l - Math.ceil(l / 2), `${where(x)} ${P(0).life}`);
    start(); x = put(assassin, 0); sayYes(true); moveInst(x.uid, 0, 'graveyard'); await settle();
    ok('…its own death is not "another creature"', where(x) === 'graveyard', where(x));
    yes = true;

    // ---------- gravestorm ----------
    start(); a = put(bear, 0); b = put(relic, 1); moveInst(a.uid, 0, 'graveyard'); moveInst(b.uid, 1, 'graveyard'); await settle(); l = P(1).life; sayYes(false); want = [{ p: 1 }]; await cast(ominous, 0, 'BCC');
    ok('Gravestorm: a copy for each permanent put into a graveyard from the battlefield this turn', P(1).life === l - 3, P(1).life - l);
    start(); l = P(1).life; sayYes(false); want = [{ p: 1 }]; await cast(ominous, 0, 'BCC');
    ok('…none this turn: just the spell', P(1).life === l - 1, P(1).life - l);
    yes = true;

    // ---------- ripple ----------
    start(); lib(0); give(surge, 0, 'library'); give(land, 0, 'library'); give(surge, 0, 'library'); l = P(0).life; n0 = P(0).z.library.length; sayYes(true); x = await cast(surge, 0, 'BC');
    ok('Ripple 4: the two cards with the same name among the top four are cast for nothing', P(0).life === l + 6 && named(0, 'graveyard', 'Test Surge') === 3, `${P(0).life - l} ${named(0, 'graveyard', 'Test Surge')}`);
    ok('…the rest go to the bottom of the library', P(0).z.library.length === n0 - 2 && named(0, 'exile', 'Wastes') === 0 && P(0).z.library[P(0).z.library.length - 1].card.name === 'Wastes', `${P(0).z.library.length} ${named(0, 'exile', 'Wastes')}`);
    start(); lib(0); give(surge, 0, 'library'); l = P(0).life; sayYes(m => !/ripple/i.test(m)); x = await cast(surge, 0, 'BC');
    ok('…"you may": declined', P(0).life === l + 2 && named(0, 'library', 'Test Surge') === 1, `${P(0).life - l} ${named(0, 'library', 'Test Surge')}`);
    start(); lib(0); put(stone, 0); give(shock, 0, 'library'); l = P(1).life; sayYes(true); want = [{ p: 1 }, { p: 1 }]; x = await cast(shock, 0, 'R');
    ok('"Spells you cast have ripple 4"', P(1).life === l - 4, P(1).life - l);
    yes = true;

    // ---------- epic ----------
    start(); lib(0, 10); lib(1, 10); l = P(0).life; x = await cast(ideal, 0, 'WWCCCCC');
    ok('Epic: the spell resolves', P(0).life === l + 3 && (P(0).epic || []).length === 1 && where(x) === 'graveyard', `${P(0).life - l} ${(P(0).epic || []).length} ${where(x)}`);
    y = give(shock, 0); want = [{ p: 1 }]; n0 = P(1).life; await play(y, 'R');
    ok('…for the rest of the game you can\'t cast spells', where(y) === 'hand' && P(1).life === n0 && toasts.some(q => /can't cast spells/.test(q)), `${where(y)} ${P(1).life - n0}`);
    y = give(land, 0); await playAny(findInst(y.uid)); await wait(40);
    ok('…lands can still be played', where(y) === 'battlefield', where(y));
    await round(); await settle();
    ok('…at the beginning of your upkeep it is copied', P(0).life === l + 6, P(0).life - l);
    await round(); await settle();
    ok('…each upkeep', P(0).life === l + 9, P(0).life - l);
    ok('…the copies do not add more', (P(0).epic || []).length === 1, (P(0).epic || []).length);
    { const snap = packGame(G); const back = unpackGame(JSON.parse(JSON.stringify(snap))); ok('…and it survives saving and loading', ((back.players || [])[0].epic || []).length === 1 && !!back.players[0].epic[0].of && back.players[0].epic[0].of.name === 'Test Ideal', JSON.stringify(((back.players || [])[0].epic || []).map(e => e.of && e.of.name))); }
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
