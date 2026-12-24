// @memory-storage
// Rules the Tam, the Possibility list needed that the game did not have (found with the new list):
//   Phyrexian mana ({U/P}: pay {U} or 2 life, rule 107.4f) - Tekuthal, Inquiry Dominus's ability costs {1}{U/P}{U/P}
//   a cost that takes counters from several other permanents ("Remove three counters from among other artifacts, creatures, and planeswalkers you control")
//   "Partner with Toothy, Imaginary Friend": one keyword (the name has a comma), and its enters-trigger fetches the partner
//   shock lands: "As this enters, you may pay 2 life. If you don't, it enters tapped" is done by the game, with no "Trigger check" line left over
//   bash run.sh tests160.js 300000   (expects 21 checks)
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const mk = (name, type, mana, text, pt, cmc, more) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: cmc || 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '', ...(more || {}) });
    const wastes = mk('Wastes', 'Basic Land', '', '{T}: Add {C}.');
    const bear = mk('Test Bear', 'Creature — Bear', '{1}{G}', '', '2/2', 2), elf = mk('Test Elf', 'Creature — Elf', '{G}', '', '1/1', 1);
    const phy = mk('Test Phyrexian', 'Artifact', '{1}{U/P}{U/P}', '{T}: Add {C}.', '', 3);
    const phy1 = mk('Test Phyrexian Bolt', 'Instant', '{R/P}', 'Test Phyrexian Bolt deals 3 damage to target creature.', '', 1);
    const dom = mk('Test Dominus', 'Legendary Creature — Phyrexian Wizard', '{3}{U}', '{1}{U/P}{U/P}, Remove three counters from among other artifacts, creatures, and planeswalkers you control: Put an indestructible counter on Test Dominus.', '3/3', 4);
    const walker = mk('Test Walker', 'Legendary Planeswalker — Test', '{3}{W}', '+1: You gain 1 life.', '', 4, { loy: '4' });
    const rock = mk('Test Rock', 'Artifact', '{1}', '{T}: Add {C}.', '', 1);
    const toothy = mk('Toothy, Imaginary Friend', 'Legendary Creature — Illusion', '{3}{U}', 'Whenever you draw a card, put a +1/+1 counter on Toothy, Imaginary Friend.', '1/1', 4);
    const pir = mk('Test Rascal', 'Legendary Creature — Human Rascal', '{2}{G}', "Partner with Toothy, Imaginary Friend (When this creature enters, target player may put Toothy, Imaginary Friend into their hand from their library, then shuffle.)", '1/1', 3);
    const shock = mk('Test Shock', 'Land — Island Swamp', '', '({T}: Add {U} or {B}.)\nAs this land enters, you may pay 2 life. If you don\'t, it enters tapped.');
    const island = mk('Island', 'Basic Land — Island', '', '({T}: Add {U}.)');
    Cards.add([wastes, bear, elf, phy, phy1, dom, walker, rock, toothy, pir, shock, island]);
    showTab('play'); await wait(200);
    const P = i => G.players[i];
    const start = () => {
      ACT = null;
      G = buildGame(['Ann', 'Bob'].map(nm => ({ name: nm, bot: false, entries: [{ card: wastes, n: 40, cmdr: false }] })), 40, false);
      G.mull = {}; mullBusy = false; gateFor = 0; G.revealed = true; G.rules = true; G.active = 0; G.phase = 'main1'; G.draws = null;
      G.players.forEach(pl => { pl.z.hand.length = 0; });
      $('#autoUD').checked = true; render();
    };
    const put = (c, p = 0, o = {}) => { const y = inst(c, p); y.sick = false; Object.assign(y, o); P(p).z.battlefield.push(y); checkState(); render(); return y; };
    const give = (c, p = 0) => { const y = inst(c, p); P(p).z.hand.push(y); return y; };
    const settle = async () => { for (let k = 0; k < 60 && (stackItems().length || resolving); k++) { if (!resolving) await resolveTop(); await wait(50); } };
    const mana = (p, s) => { const po = poolOf(P(p)); for (const ch of s) po[ch]++; };
    let want = [], yes = true;
    pickOption = async () => 0; confirmBox = async () => yes; pickTarget = async (t, cands) => { const w = want.shift(); return cands.find(c => w && c.uid === w.uid) || cands[0]; };
    pickPlayer = async (t, o, d) => d != null ? d : o[0]; askText = async () => '0'; pickMany = async (t, labels) => labels.map((_, i) => i);
    const cur = y => findInst(y.uid), tell = (n = 4) => G.log.slice(-n).map(e => e.msg).join(' | '), where = y => (findInst(y.uid) || {}).zone, life = i => P(i).life;
    const play = async (x, pool) => { const f = findInst(x.uid); P(f.p).pool = null; mana(f.p, pool); await playAny(f); await wait(60); await settle(); P(f.p).pool = null; };
    const cast = async (c, p, pool) => { const x = give(c, p); await play(x, pool); return x; };
    const use = async (x, re, pool = '') => { const f = findInst(x.uid), ab = abilitiesOf(f.x.card).find(a => re.test(a.label || a.effect || '')); if (!ab) return 'no such ability'; P(f.p).pool = null; mana(f.p, pool); const r = await activate(f, ab); await wait(60); await settle(); P(f.p).pool = null; return r === false ? 'refused' : 'ok'; };
    const c1 = y => cur(y).x.counters['+1/+1'] || 0, loyOf = y => cur(y).x.counters.loyalty || 0, ctrs = y => JSON.stringify(cur(y).x.counters);
    let a, b, c, d, i0;

    // ---- Phyrexian mana
    start(); a = await cast(phy, 0, 'CUU');
    ok('{1}{U/P}{U/P} paid with {C}{U}{U}: no life lost', where(a) === 'battlefield' && life(0) === 40, where(a) + ' life ' + life(0));
    start(); a = await cast(phy, 0, 'CU');
    ok('…with {C}{U}: one {U/P} is paid with 2 life', where(a) === 'battlefield' && life(0) === 38, where(a) + ' life ' + life(0));
    start(); a = await cast(phy, 0, 'C');
    ok('…with {C} only: both are paid with life (4)', where(a) === 'battlefield' && life(0) === 36, where(a) + ' life ' + life(0));
    start(); P(0).life = 4; a = await cast(phy, 0, 'C');
    ok('…at 4 life the second payment is refused (the game does not let a player pay life down to 0 for mana)', where(a) === 'hand' && life(0) === 4, where(a) + ' life ' + life(0));
    start(); a = await cast(phy, 0, 'CUUU');
    ok('…with spare blue mana the life is kept: {C}{U}{U}{U} costs no life', where(a) === 'battlefield' && life(0) === 40, where(a) + ' life ' + life(0));
    start(); b = put(bear, 1); want = [{ uid: b.uid }]; a = await cast(phy1, 0, 'R');
    ok('{R/P}: a Lightning-Bolt-like spell paid with {R} (no life)', where(a) === 'graveyard' && where(b) === 'graveyard' && life(0) === 40, where(a) + ' ' + where(b) + ' life ' + life(0));
    start(); b = put(bear, 1); want = [{ uid: b.uid }]; a = await cast(phy1, 0, '');
    ok('{R/P}: with no mana at all, 2 life (40 -> 38) pays it', where(a) === 'graveyard' && where(b) === 'graveyard' && life(0) === 38, where(a) + ' ' + where(b) + ' life ' + life(0));

    // ---- Remove three counters from among other artifacts, creatures, and planeswalkers you control
    start(); d = put(dom, 0); a = put(bear, 0); a.counters['+1/+1'] = 2; b = put(walker, 0); b.counters.loyalty = 4; c = await use(d, /Remove three counters/i, 'CUU');
    ok('the ability is paid: three counters leave my OTHER permanents (Bear 2 + Walker 4 = 6 -> 3) and Dominus gets an indestructible counter', c === 'ok' && c1(a) + loyOf(b) === 3 && (cur(d).x.counters.indestructible || 0) === 1 && life(0) === 40, c + ' ' + ctrs(a) + ' ' + ctrs(b) + ' ' + ctrs(d) + ' ' + tell(3));
    start(); d = put(dom, 0); a = put(bear, 0); a.counters['+1/+1'] = 2; c = await use(d, /Remove three counters/i, 'CUU');
    ok('with only two counters on the others it cannot be paid: nothing changes', c === 'refused' && c1(a) === 2 && !(cur(d).x.counters.indestructible), c + ' ' + ctrs(a) + ' ' + ctrs(d));
    start(); d = put(dom, 0); d.counters['+1/+1'] = 5; c = await use(d, /Remove three counters/i, 'CUU');
    ok('…its own counters do not count ("other")', c === 'refused' && c1(d) === 5, c + ' ' + ctrs(d));
    start(); d = put(dom, 0); a = put(rock, 0); a.counters.charge = 3; c = await use(d, /Remove three counters/i, 'CUU');
    ok('counters on an artifact count', c === 'ok' && !(cur(a).x.counters.charge) && (cur(d).x.counters.indestructible || 0) === 1, c + ' ' + ctrs(a) + ' ' + ctrs(d));
    start(); d = put(dom, 0); a = put(bear, 1); a.counters['+1/+1'] = 3; c = await use(d, /Remove three counters/i, 'CUU');
    ok('…and an opponent\'s permanents do not ("you control")', c === 'refused' && c1(a) === 3, c + ' ' + ctrs(a));
    start(); d = put(dom, 0); a = put(bear, 0); a.counters['+1/+1'] = 3; c = await use(d, /Remove three counters/i, 'C');
    ok('{1}{U/P}{U/P} with only {C}: 4 life and the counters (the ability works on the stack: the Bear is a 2/2 again)', c === 'ok' && c1(a) === 0 && life(0) === 36, c + ' ' + ctrs(a) + ' life ' + life(0));

    // ---- Partner with Toothy, Imaginary Friend
    ok('"Partner with Toothy, Imaginary Friend" is one keyword: nothing is left unread', unreadLines(pir, trigLines(pir)).length === 0, JSON.stringify(unreadLines(pir, trigLines(pir))));
    start(); P(0).z.library.unshift(inst(toothy, 0)); a = await cast(pir, 0, 'GGG');
    ok('entering with Toothy in the library: Toothy goes to my hand', P(0).z.hand.some(q => q.card.name === 'Toothy, Imaginary Friend') && !P(0).z.library.some(q => q.card.name === 'Toothy, Imaginary Friend'), P(0).z.hand.map(q => q.card.name).join() + ' ' + tell(3));
    start(); a = await cast(pir, 0, 'GGG');
    ok('…with no Toothy in the library nothing is found (and nothing is left "by hand")', where(a) === 'battlefield' && !G.log.some(e => /by hand|Not done by the game/i.test(e.msg)), tell(3));

    // ---- shock lands
    start(); yes = true; a = give(shock, 0); i0 = G.log.length; await play(a, '');
    ok('shock land: paying 2 life lets it enter untapped (40 -> 38)', where(a) === 'battlefield' && !cur(a).x.tapped && life(0) === 38, where(a) + ' tapped ' + (cur(a) && cur(a).x.tapped) + ' life ' + life(0));
    ok('…and the game says nothing about a trigger to check by hand', !G.log.slice(i0).some(e => /Trigger check|by hand|Not done by the game/i.test(e.msg)), G.log.slice(i0).map(e => e.msg).join(' | '));
    start(); yes = false; a = give(shock, 0); i0 = G.log.length; await play(a, '');
    ok('shock land: declining makes it enter tapped, no life lost', where(a) === 'battlefield' && cur(a).x.tapped && life(0) === 40, where(a) + ' tapped ' + (cur(a) && cur(a).x.tapped) + ' life ' + life(0));
    ok('…and again nothing is left by hand', !G.log.slice(i0).some(e => /Trigger check|by hand|Not done by the game/i.test(e.msg)), G.log.slice(i0).map(e => e.msg).join(' | '));
    yes = true;
    const shockCard = mk('Test Shock Two', 'Land — Island Swamp', '', '({T}: Add {U} or {B}.)\nWhen this land enters, you gain 1 life.\nAs this land enters, you may pay 2 life. If you don\'t, it enters tapped.');
    Cards.add([shockCard]);
    start(); a = give(shockCard, 0); i0 = G.log.length; await play(a, '');
    ok('a land with a real enters-trigger as well as the shock clause: the trigger is carried out (+1 life, -2 paid)', where(a) === 'battlefield' && life(0) === 39, 'life ' + life(0) + ' ' + tell(3));

    out.push('NOTE ' + out.filter(q => /^PASS/.test(q)).length + ' passed');
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
