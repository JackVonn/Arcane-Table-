// Clones: permanents that enter as a copy of another, with what they have 'except'.
//   bash run.sh tests67.js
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
    const clone = mk('Test Clone', 'Creature — Shapeshifter', '{3}{U}', 'You may have this creature enter as a copy of any creature on the battlefield.', '0/0', 4);
    const image = mk('Test Image', 'Creature — Illusion', '{1}{U}', 'You may have this creature enter as a copy of any creature on the battlefield, except it\'s an Illusion in addition to its other types and it has "When this creature becomes the target of a spell or ability, sacrifice it."', '0/0', 2);
    const healer = mk('Test Healer', 'Creature — Human Cleric', '{1}{W}', 'When this creature enters, you gain 5 life.', '1/1', 2);
    const dbl = mk('Test Double', 'Creature — Illusion Rogue', '{3}{U}', "You may have this creature enter as a copy of a creature or planeswalker you control, except it enters with an additional +1/+1 counter on it if it's a creature, it enters with an additional loyalty counter on it if it's a planeswalker, and it isn't legendary if that permanent is legendary.", '0/0', 4);
    const king = mk('Test King', 'Legendary Creature — Human Noble', '{2}{W}', 'Vigilance', '3/3', 3);
    const steel = mk('Test Steel', 'Artifact', '{3}', 'You may have this artifact enter as a copy of any artifact on the battlefield.', '', 3);
    const body = mk('Test Body Double', 'Creature — Shapeshifter', '{4}{U}', 'You may have this creature enter as a copy of any creature card in a graveyard.', '0/0', 5);
    const dupl = mk('Test Duplicate', 'Creature — Shapeshifter', '{2}{U}{R}', 'You may have this creature enter as a copy of any creature on the battlefield, except it has haste and dethrone.', '0/0', 4);
    const garg = mk('Test Gargantuan', 'Creature — Shapeshifter', '{5}{U}{U}', "You may have this creature enter as a copy of any creature on the battlefield, except it's 7/7.", '7/7', 7);
    const metam = mk('Test Metamorph', 'Artifact Creature — Phyrexian Shapeshifter', '{3}{U}', "You may have this creature enter as a copy of any artifact or creature on the battlefield, except it's an artifact in addition to its other types.", '0/0', 4);
    const walker = mk('Test Walker', 'Legendary Planeswalker — Tester', '{2}{G}', '+1: You gain 1 life.', '', 3, { loy: '3' });
    const impostor = mk('Test Impostor', 'Legendary Creature — Human Rogue', '{2}{U}{U}', 'You may have Test Impostor enter as a copy of any creature on the battlefield, except its name is Test Impostor, it\'s legendary in addition to its other types, and it has "{2}{U}{U}: Return Test Impostor to its owner\'s hand at the beginning of the next end step."', '3/1', 4);
    const odd = mk('Test Odd Copy', 'Creature — Shapeshifter', '{3}{U}', "You may have this creature enter as a copy of any creature on the battlefield, except it has vanishing 3 if that creature doesn't have vanishing.", '0/0', 4);
    const vesuva = mk('Test Vesuva', 'Land', '', 'You may have this land enter tapped as a copy of any land on the battlefield.', '', 0);
    const forest = mk('Test Forest', 'Basic Land — Forest', '', '{T}: Add {G}.', '', 0);
    const raise = mk('Test Raise', 'Sorcery', '{B}', 'Return target creature card from your graveyard to the battlefield.', '', 1);
    const all = [land, bear, beast, relic, shock, clone, image, healer, dbl, king, steel, body, dupl, garg, metam, walker, impostor, odd, vesuva, forest, raise];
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
    const toks = p => P(p).z.battlefield.filter(y => y.token);
    const ctr = y => (y.counters || {})['+1/+1'] || 0;
    const pick = name => (t, opts) => { const i = opts.findIndex(o => o.includes(name)); return i < 0 ? opts.length - 1 : i; };
    const pts = y => { const f = findInst(y.uid); return f && f.zone === 'battlefield' ? pt(y, f.p).join('/') : '-'; };
    let t, a, n0, sp;

    for (const c of [clone, image, dbl, steel, body, dupl, garg, metam, impostor]) ok(`${c.name}: nothing is left to the players`, !unread(c), unread(c));
    ok('a clone with an exception the game can\'t read says so', /vanishing/.test(unread(odd)), unread(odd));

    // ---------- entering as a copy ----------
    start(); a = put(beast, 1); put(bear, 0); optPick = pick('Test Beast'); asked = []; x = await cast(clone, 0, 'UCCC');
    ok('Clone: you are asked what to copy', asked.length === 1 && /Test Beast/.test(asked[0]) && /Grizzly Bears/.test(asked[0]) && /Don't copy/.test(asked[0]), asked.join(' ; '));
    ok('…and it enters as a copy of that creature', where(x) === 'battlefield' && x.card.name === 'Test Beast' && pts(x) === '4/4' && isSub(x, 'Beast'), `${where(x)} ${x.card.name} ${pts(x)}`);
    ok('…the original is untouched', where(a) === 'battlefield' && a.card.name === 'Test Beast');
    want = [{ uid: x.uid }]; await cast(shock, 1, 'R'); want = [{ uid: x.uid }]; await cast(shock, 1, 'R');
    ok('…when it dies it is Test Clone again', where(x) === 'graveyard' && x.card.name === 'Test Clone' && !x.cl && !x.base, `${where(x)} ${x.card.name}`);
    start(); put(healer, 1); optPick = pick('Test Healer'); l = P(0).life; x = await cast(clone, 0, 'UCCC');
    ok('…the copy\'s "when this creature enters" happens', P(0).life === l + 5 && x.card.name === 'Test Healer', `${P(0).life - l} ${x.card.name}`);
    start(); put(beast, 1); optPick = (t, opts) => opts.length - 1; x = await cast(clone, 0, 'UCCC');
    ok('…"Don\'t copy anything": it is a 0/0 and dies', where(x) === 'graveyard' && x.card.name === 'Test Clone', `${where(x)} ${x.card.name}`);
    start(); asked = []; x = await cast(clone, 0, 'UCCC');
    ok('…with no creature to copy nobody is asked', !asked.length && where(x) === 'graveyard', `${asked.length} ${where(x)}`);
    start(); put(bear, 1); optPick = pick('Grizzly Bears'); x = await cast(image, 0, 'UC');
    ok('Phantasmal Image: a Bear and an Illusion', x.card.name === 'Grizzly Bears' && isSub(x, 'Bear') && isSub(x, 'Illusion') && pts(x) === '2/2', `${x.card.name} ${typeOf(x)} ${pts(x)}`);
    ok('…with the ability it is given', /becomes the target of a spell or ability, sacrifice it/.test(x.card.text), x.card.text);
    start(); a = put(king, 0); optPick = pick('Test King'); x = await cast(dbl, 0, 'UCCC');
    ok('Spark Double: a copy of your legend that isn\'t legendary, with a +1/+1 counter', where(x) === 'battlefield' && where(a) === 'battlefield' && x.card.name === 'Test King' && !/Legendary/.test(typeOf(x)) && ctr(x) === 1 && pts(x) === '4/4', `${where(x)} ${where(a)} ${typeOf(x)} ${ctr(x)} ${pts(x)}`);
    ok('…it has the copied keyword', kws(x, 0).has('vigilance'));
    start(); a = put(walker, 0, { counters: { loyalty: 3 } }); put(bear, 1); optPick = pick('Test Walker'); asked = []; x = await cast(dbl, 0, 'UCCC');
    ok('…a planeswalker: its loyalty plus one', x.card.name === 'Test Walker' && x.counters.loyalty === 4 && !ctr(x), `${x.card.name} ${JSON.stringify(x.counters)}`);
    ok('…an opponent\'s creature is not offered ("you control")', asked.length === 1 && !/Grizzly Bears/.test(asked[0]), asked.join(' ; '));
    start(); put(relic, 1); put(bear, 1); optPick = pick('Test Relic'); asked = []; x = await cast(steel, 0, 'CCC');
    ok('Sculpting Steel: copies an artifact; creatures are not offered', x.card.name === 'Test Relic' && where(x) === 'battlefield' && !/Grizzly Bears/.test(asked[0] || ''), `${x.card.name} ${asked.join(' ; ')}`);
    start(); a = give(bear, 1, 'graveyard'); optPick = pick('Grizzly Bears'); x = await cast(body, 0, 'UCCCC');
    ok('Body Double: copies a creature card in a graveyard, which stays there', x.card.name === 'Grizzly Bears' && where(x) === 'battlefield' && where(a) === 'graveyard' && pts(x) === '2/2', `${x.card.name} ${where(x)} ${where(a)}`);
    start(); put(bear, 1); asked = []; x = await cast(body, 0, 'UCCCC');
    ok('…a creature on the battlefield is not a card in a graveyard', !asked.length && where(x) === 'graveyard', `${asked.length} ${where(x)}`);
    start(); put(beast, 1); optPick = pick('Test Beast'); x = await cast(dupl, 0, 'URCC');
    ok('Dack\'s Duplicate: the copy has haste', x.card.name === 'Test Beast' && kws(x, 0).has('haste') && !x.sick || canAttackNow(x, 0), `${x.card.name} ${[...kws(x, 0)].join(',')}`);
    start(); put(bear, 1); optPick = pick('Grizzly Bears'); x = await cast(garg, 0, 'UUCCCCC');
    ok('Quicksilver Gargantuan: the copy is 7/7', x.card.name === 'Grizzly Bears' && pts(x) === '7/7', `${x.card.name} ${pts(x)}`);
    start(); put(bear, 1); optPick = pick('Grizzly Bears'); x = await cast(metam, 0, 'UCCC');
    ok('Phyrexian Metamorph: an artifact as well', /Artifact Creature/.test(typeOf(x)) && isSub(x, 'Bear'), typeOf(x));
    start(); put(relic, 1); optPick = pick('Test Relic'); x = await cast(metam, 0, 'UCCC');
    ok('…copying an artifact: not a creature', x.card.name === 'Test Relic' && !isCreature(x) && where(x) === 'battlefield', `${x.card.name} ${typeOf(x)} ${where(x)}`);
    start(); put(beast, 1); optPick = pick('Test Beast'); x = await cast(impostor, 0, 'UUCC');
    ok('Sakashima the Impostor: the copy keeps its own name and is legendary', x.card.name === 'Test Impostor' && /Legendary/.test(typeOf(x)) && pts(x) === '4/4' && isSub(x, 'Beast'), `${x.card.name} ${typeOf(x)} ${pts(x)}`);
    ok('…and has the ability it is given', abilitiesOf(cardNow(x)).some(ab => /Return/.test(ab.effect || ab.label || '')), JSON.stringify(abilitiesOf(cardNow(x)).map(ab => ab.label || ab.effect)));
    start(); put(beast, 1); optPick = pick('Test Beast'); x = await cast(odd, 0, 'UCCC');
    ok('a clone with an unread exception still copies', x.card.name === 'Test Beast' && where(x) === 'battlefield', `${x.card.name} ${where(x)}`);
    ok('…and the card itself has no ability made of the quoted one', !abilitiesOf(impostor).length, JSON.stringify(abilitiesOf(impostor).map(ab => ab.label || ab.effect)));
    start(); put(forest, 1); put(land, 1); optPick = pick('Test Forest'); asked = []; x = give(vesuva, 0); await playAny(findInst(x.uid)); await wait(60); await settle();
    ok('Vesuva: playing it asks which land to copy', asked.length === 1 && /Wastes/.test(asked[0]), asked.join(' ; '));
    ok('Vesuva: enters tapped as a copy of a land', where(x) === 'battlefield' && x.card.name === 'Test Forest' && x.tapped === true && isSub(x, 'Forest'), `${where(x)} ${x.card.name} ${x.tapped}`);
    ok('…nothing of it is left to the players', !unread(vesuva), unread(vesuva));

    // ---------- not cast: the game picks ----------
    start(); put(bear, 1); put(beast, 1); x = give(clone, 0, 'graveyard'); asked = []; moveInst(x.uid, 0, 'battlefield'); checkState(); await wait(40);
    ok('a clone put onto the battlefield copies the biggest creature', x.card.name === 'Test Beast' && where(x) === 'battlefield', `${x.card.name} ${where(x)}`);
    start(); put(bear, 1); put(beast, 1); x = give(clone, 0, 'graveyard'); optPick = pick('Grizzly Bears'); asked = []; want = [{ uid: x.uid }]; await cast(raise, 0, 'B');
    ok('a clone returned by a spell asks what to copy', asked.filter(q => /enter as a copy/.test(q)).length === 1 && x.card.name === 'Grizzly Bears' && where(x) === 'battlefield', `${asked.length} ${x.card.name} ${where(x)}`);
    start(); a = put(king, 0); x = give(clone, 0, 'graveyard'); moveInst(x.uid, 0, 'battlefield'); checkState(); await wait(40);
    ok('…but not your own legend', x.card.name === 'Test Clone' && where(a) === 'battlefield', `${x.card.name} ${where(a)}`);
    start(); P(1).bot = true; put(beast, 0); G.active = 1; x = give(clone, 1); P(1).pool = null; mana(1, 'UCCC'); await playAny(findInst(x.uid)); await wait(60); await settle();
    ok('a bot\'s clone copies too', x.card.name === 'Test Beast' && where(x) === 'battlefield', `${x.card.name} ${where(x)}`);

    // ---------- the copy survives a game being sent and loaded ----------
    start(); put(beast, 1); optPick = pick('Test Beast'); x = await cast(clone, 0, 'UCCC');
    G = unpackGame(JSON.parse(JSON.stringify(packGame(G)))); G.revealed = true; y = (findInst(x.uid) || {}).x;
    ok('a sent game still shows the copy', !!y && y.card.name === 'Test Beast' && !!y.cl && (y.base || {}).name === 'Test Clone', y ? `${y.card.name} ${!!y.cl} ${(y.base || {}).name}` : 'gone');
    ok('…and the copy is not added to the card library', ![...Cards.byId.values()].some(c => /~cl/.test(c.id)));
    checkState(); moveInst(y.uid, 0, 'hand');
    ok('…and it is Test Clone again in hand', y.card.name === 'Test Clone' && !y.cl, y.card.name);
    optPick = 0;
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
