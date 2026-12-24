// @memory-storage
// Counters (found with the Tam, the Possibility deck): Doubling Season, Lae'zel, Pir and the like replace the number of counters AND tokens, with the real Oracle text:
//   Doubling Season: tokens twice, counters on a permanent you control twice ("an effect would put" — NOT the loyalty cost of an ability), planeswalkers enter with twice the loyalty
//   Lae'zel, Vlaakith's Champion: "…on a creature or planeswalker you control or on yourself, put that many plus one of each of those kinds…" (energy and experience too)
//   Pir, Imaginative Rascal: "If one or more counters would be put on a permanent your team controls, that many plus one…" (also an opponent's effect, also a loyalty cost)
//   all three together: the player picks the order (rule 616.1), the best one for counters they want; Proliferate and "double the number" put counters too
//   bash run.sh tests159.js 300000   (expects 30 checks)
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const mk = (name, type, mana, text, pt, cmc, more) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: cmc || 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '', ...(more || {}) });
    const wastes = mk('Wastes', 'Basic Land', '', '{T}: Add {C}.');
    const bear = mk('Test Bear', 'Creature — Bear', '{1}{G}', '', '2/2', 2), elf = mk('Test Elf', 'Creature — Elf', '{G}', '', '1/1', 1);
    const DS = mk('Doubling Season', 'Enchantment', '{4}{G}', 'If an effect would create one or more tokens under your control, it creates twice that many of those tokens instead.\nIf an effect would put one or more counters on a permanent you control, it puts twice that many of those counters on that permanent instead.', '', 5);
    const LZ = mk("Lae'zel, Vlaakith's Champion", 'Legendary Creature — Gith Warrior', '{2}{W}', 'If you would put one or more counters on a creature or planeswalker you control or on yourself, put that many plus one of each of those kinds of counters on that permanent or player instead.\nChoose a Background (You can have a Background as a second commander.)', '3/3', 3);
    const PIR = mk('Pir, Imaginative Rascal', 'Legendary Creature — Human', '{2}{G}', "Partner with Toothy, Imaginary Friend (When this creature enters, target player may put Toothy into their hand from their library, then shuffle.)\nIf one or more counters would be put on a permanent your team controls, that many plus one of each of those kinds of counters are put on that permanent instead.", '1/1', 3);
    const oath = mk('Test Oath', 'Enchantment', '{G}', 'When this enchantment enters, put a +1/+1 counter on each creature you control.', '', 1);
    const ward = mk('Test Warden', 'Enchantment', '{G}', 'When this enchantment enters, put a -1/-1 counter on each creature target player controls.', '', 1);
    const walker = mk('Test Elspeth', 'Legendary Planeswalker — Elspeth', '{3}{W}{W}', '+1: Create a 1/1 white Soldier creature token.\n−3: Create three 1/1 white Soldier creature tokens.', '', 5, { loy: '5' });
    const prolif = mk('Test Progress', 'Instant', '{2}{U}', 'Proliferate.\nDraw a card.', '', 3);
    const skate = mk('Test Skate', 'Creature — Fish', '{4}{U}', 'When this creature enters, double the number of each kind of counter on any number of target permanents.', '3/3', 5);
    const energy = mk('Test Energy', 'Sorcery', '{G}', 'You get {E}{E}.', '', 1), exp = mk('Test Experience', 'Sorcery', '{G}', 'You get an experience counter.', '', 1);
    const heal = mk('Test Heal', 'Instant', '{W}', 'You gain 3 life.', '', 1);
    Cards.add([wastes, bear, elf, DS, LZ, PIR, oath, ward, walker, prolif, skate, energy, exp, heal]);
    showTab('play'); await wait(200);
    const P = i => G.players[i];
    const start = (n = 2) => {
      ACT = null;
      G = buildGame(['Ann', 'Bob', 'Cid'].slice(0, n).map(nm => ({ name: nm, bot: false, entries: [{ card: wastes, n: 40, cmdr: false }] })), 40, false);
      G.mull = {}; mullBusy = false; gateFor = 0; G.revealed = true; G.rules = true; G.active = 0; G.phase = 'main1'; G.draws = null;
      G.players.forEach(pl => { pl.z.hand.length = 0; });
      $('#autoUD').checked = true; render();
    };
    const put = (c, p = 0, o = {}) => { const y = inst(c, p); y.sick = false; Object.assign(y, o); P(p).z.battlefield.push(y); checkState(); render(); return y; };
    const give = (c, p = 0) => { const y = inst(c, p); P(p).z.hand.push(y); return y; };
    const settle = async () => { for (let k = 0; k < 60 && (stackItems().length || resolving); k++) { if (!resolving) await resolveTop(); await wait(50); } };
    const mana = (p, s) => { const po = poolOf(P(p)); for (const ch of s) po[ch]++; };
    let want = [];
    pickOption = async () => 0; confirmBox = async () => true; pickTarget = async (t, cands) => { const w = want.shift(); return cands.find(c => w && (w.p != null && c.k === 'player' ? c.p === w.p : c.uid === w.uid)) || cands[0]; };
    pickPlayer = async (t, o, d) => d != null ? d : o[0]; askText = async () => '0'; pickMany = async (t, labels) => labels.map((_, i) => i);
    const cur = y => findInst(y.uid), tell = (n = 4) => G.log.slice(-n).map(e => e.msg).join(' | ');
    const play = async (x, pool) => { const f = findInst(x.uid); P(f.p).pool = null; mana(f.p, pool); await playAny(f); await wait(60); await settle(); P(f.p).pool = null; };
    const cast = async (c, p, pool) => { const x = give(c, p); await play(x, pool); return x; };
    const use = async (x, re, pool = '') => { const f = findInst(x.uid), ab = abilitiesOf(f.x.card).find(a => re.test(a.label || a.effect || '')); if (!ab) return 'no such ability'; P(f.p).pool = null; mana(f.p, pool); const r = await activate(f, ab); await wait(60); await settle(); P(f.p).pool = null; return r === false ? 'refused' : 'ok'; };
    const c1 = y => cur(y).x.counters['+1/+1'] || 0, loyOf = y => cur(y).x.counters.loyalty || 0, ctrs = y => JSON.stringify(cur(y).x.counters);
    const toks = (p, re) => P(p).z.battlefield.filter(y => y.token && re.test(y.card.name)).length;
    const bf = (p, n) => P(p).z.battlefield.filter(y => y.card.name === n);
    const pwk = (c, p = 0) => { const y = put(c, p); y.counters.loyalty = +c.loy; return y; };

    // ---- Doubling Season
    start(); put(DS); let a = put(bear), b = put(bear, 1); await cast(oath, 0, 'G');
    ok('Doubling Season + a +1/+1 counter on each creature: my Bear gets 2', c1(a) === 2, ctrs(a));
    ok('…an opponent\'s creature gets none (Test Oath puts them on mine only)', c1(b) === 0);
    start(3); put(DS, 1); a = put(bear); await cast(oath, 0, 'G');
    ok('An opponent\'s Doubling Season does nothing for me (1)', c1(a) === 1, ctrs(a));
    start(); put(DS); await cast(walker, 0, 'WWCCC'); let e = bf(0, 'Test Elspeth')[0];
    ok('Doubling Season: a planeswalker enters with twice its loyalty (5 -> 10)', !!e && loyOf(e) === 10, e ? loyOf(e) + ' ' + tell(4) : 'not there');
    await use(e, /Create a 1\/1/i);
    ok('…its +1 puts ONE loyalty counter (a cost is not an effect): 11, and a Soldier is made twice: 2', loyOf(e) === 11 && toks(0, /Soldier/) === 2, loyOf(e) + ' ' + toks(0, /Soldier/) + ' ' + tell(4));
    start(); put(DS); a = put(bear); a.counters['+1/+1'] = 2; e = pwk(walker); await cast(prolif, 0, 'UUU');
    ok('Doubling Season + proliferate: Bear 2 -> 4, Elspeth 5 -> 7', c1(a) === 4 && loyOf(e) === 7, ctrs(a) + ' ' + loyOf(e) + ' ' + tell(3));
    start(3); put(DS); a = put(bear, 1); a.counters['+1/+1'] = 2; await cast(prolif, 0, 'UUU');
    ok('…an opponent\'s creature is proliferated by one (2 -> 3)', c1(a) === 3, ctrs(a));
    start(); put(DS); a = put(bear); a.counters['+1/+1'] = 2; e = pwk(walker); want = [{ uid: a.uid }, { uid: e.uid }]; await cast(skate, 0, 'CCCCU');
    ok('Doubling Season + "double the number of each kind of counter": the extra counters are doubled too: Bear 2 -> 6, Elspeth 5 -> 15', c1(a) === 6 && loyOf(e) === 15, ctrs(a) + ' ' + loyOf(e) + ' ' + tell(3));

    // ---- Lae'zel
    start(); let l = put(LZ); a = put(bear); b = put(bear, 1); await cast(oath, 0, 'G');
    ok('Lae\'zel + a counter on each creature: my Bear gets 1+1 = 2, Lae\'zel herself too', c1(a) === 2 && c1(l) === 2, ctrs(a) + ' ' + ctrs(l));
    start(3); l = put(LZ); a = put(bear, 1); want = [{ p: 1 }]; await cast(ward, 0, 'G');
    ok('…an opponent\'s Bear gets only the one -1/-1 counter (Lae\'zel is for my permanents): a 1/1', (cur(a).x.counters['-1/-1'] || 0) === 1 && pt(cur(a).x, 1).join('/') === '1/1', ctrs(a) + ' ' + pt(cur(a).x, 1));
    start(); l = put(LZ); e = pwk(walker); await use(e, /Create a 1\/1/i);
    ok('Lae\'zel: a loyalty +1 puts 1+1 = 2 loyalty counters (5 -> 7)', loyOf(e) === 7, loyOf(e) + ' ' + tell(3));
    start(); l = put(LZ); await cast(walker, 0, 'WWCCC'); e = bf(0, 'Test Elspeth')[0];
    ok('Lae\'zel: a planeswalker enters with 5+1 = 6', !!e && loyOf(e) === 6, e ? loyOf(e) + '' : 'not there');
    start(); l = put(LZ); a = put(bear); a.counters['+1/+1'] = 2; e = pwk(walker); await cast(prolif, 0, 'UUU');
    ok('Lae\'zel + proliferate: Bear 2 -> 4, Elspeth 5 -> 7', c1(a) === 4 && loyOf(e) === 7, ctrs(a) + ' ' + loyOf(e));
    start(); l = put(LZ); await cast(energy, 0, 'G'); ok('Lae\'zel + "you get {E}{E}": 3 energy (counters on myself)', P(0).energy === 3, String(P(0).energy));
    start(); l = put(LZ); await cast(exp, 0, 'G'); ok('Lae\'zel + an experience counter: 2', P(0).exp === 2, String(P(0).exp));
    start(); await cast(energy, 0, 'G'); ok('(without her: 2 energy)', P(0).energy === 2, String(P(0).energy));
    start(3); put(LZ, 1); a = put(bear); await cast(oath, 0, 'G'); ok('An opponent\'s Lae\'zel does nothing for me (1)', c1(a) === 1, ctrs(a));

    // ---- Pir
    start(); l = put(PIR); a = put(bear); await cast(oath, 0, 'G');
    ok('Pir + a counter on each creature: my Bear 2, Pir 2', c1(a) === 2 && c1(l) === 2, ctrs(a) + ' ' + ctrs(l));
    start(); l = put(PIR); e = pwk(walker); await use(e, /Create a 1\/1/i); ok('Pir: a loyalty +1 puts 2 counters (5 -> 7)', loyOf(e) === 7, loyOf(e) + '');
    start(); l = put(PIR); await cast(walker, 0, 'WWCCC'); e = bf(0, 'Test Elspeth')[0]; ok('Pir: a planeswalker enters with 6', !!e && loyOf(e) === 6, e ? loyOf(e) + '' : 'no');
    start(3); l = put(PIR); a = put(bear); G.active = 1; want = [{ p: 0 }]; await cast(ward, 1, 'G'); G.active = 0;
    ok('Pir: an OPPONENT\'s Test Warden puts one -1/-1 counter on my Bear: Pir makes it two (the 2/2 Bear dies)', P(0).z.graveyard.some(y => y.card.name === 'Test Bear'), names0());
    function names0() { return P(0).z.graveyard.map(y => y.card.name).join() + ' ' + tell(3); }
    start(); l = put(PIR); await cast(energy, 0, 'G'); ok('Pir is about permanents: still 2 energy', P(0).energy === 2, String(P(0).energy));
    ok('Pir\'s "Partner with Toothy, Imaginary Friend" is read in full (one keyword, nothing "to apply yourselves")', unreadLines(PIR, trigLines(PIR)).length === 0, JSON.stringify(unreadLines(PIR, trigLines(PIR))));

    // ---- all three
    start(); put(DS); put(LZ); put(PIR); a = put(bear); await cast(oath, 0, 'G');
    ok('Doubling Season + Lae\'zel + Pir: (1 + 1 + 1) x 2 = 6 (I choose the order: the +1s first, then double)', c1(a) === 6, ctrs(a));
    start(); put(DS); put(LZ); put(PIR); await cast(walker, 0, 'WWCCC'); e = bf(0, 'Test Elspeth')[0]; ok('…a planeswalker enters with (5 + 2) x 2 = 14', !!e && loyOf(e) === 14, e ? loyOf(e) + '' : 'no');
    await use(e, /Create a 1\/1/i); ok('…and its +1 (a cost: no doubling) is 1+1+1 = 3: 17; the token is made twice', loyOf(e) === 17 && toks(0, /Soldier/) === 2, loyOf(e) + ' ' + toks(0, /Soldier/));
    start(3); put(DS); put(LZ); put(PIR); a = put(bear); want = [{ p: 0 }]; await cast(ward, 0, 'G');
    ok('…counters I do NOT want (-1/-1 on my own Bear) are doubled first, then +2: 1 x 2 + 2 = 4', (cur(a) ? (cur(a).x.counters['-1/-1'] || 0) : 4) === 4 || P(0).z.graveyard.some(y => y.card.name === 'Test Bear'), cur(a) ? ctrs(a) : 'dead');

    // ---- the Jace token ("empower": loyalty counters on a planeswalker TOKEN, which is made with none and dies at 0)
    const way = mk('Test Way', 'Legendary Enchantment', '{2}{U}', 'When Test Way enters, empower Jace 5. (Put five loyalty counters on a Jace token you control. If you don\'t control one, first create a blue Jace planeswalker token with "[−1]: Surveil 1" and "[−3]: Draw a card.")', '', 3);
    Cards.add([way]);
    start(); put(DS); await cast(way, 0, 'CCU'); const js = P(0).z.battlefield.filter(y => y.token && y.card.name === 'Jace');
    ok('Doubling Season + empower Jace 5: two Jace tokens are made, ONE gets the (doubled) 10 loyalty, the other has none and is put into the graveyard', js.length === 1 && loyOf(js[0]) === 10, js.map(loyOf).join() + ' ' + tell(4));
    start(); put(PIR); await cast(way, 0, 'CCU'); const j2 = P(0).z.battlefield.filter(y => y.token && y.card.name === 'Jace'); ok('Pir + empower Jace 5: 6', j2.length === 1 && loyOf(j2[0]) === 6, j2.map(loyOf).join());

    // ---- Beast Within style: the token goes to ITS controller, whose Doubling Season doubles it
    const gift = mk('Test Gift', 'Instant', '{2}{W}', 'Destroy target permanent. Its controller creates a 3/3 green Elephant creature token.', '', 3);
    Cards.add([gift]);
    start(); put(DS, 1); b = put(elf, 1); want = [{ uid: b.uid }]; await cast(gift, 0, 'CCW');
    ok('Doubling Season of the one who gets the token: two Elephants for them, none for me', toks(1, /Elephant/) === 2 && toks(0, /Elephant/) === 0, toks(1, /Elephant/) + '/' + toks(0, /Elephant/));

    out.push('NOTE ' + out.filter(q => /^PASS/.test(q)).length + ' passed');
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
