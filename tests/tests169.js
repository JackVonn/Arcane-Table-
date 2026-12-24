// @memory-storage
// Glittering Lynx (Soverpain deck): "{2}: Until end of turn, this creature loses "Prevent all damage that would be dealt to this creature." Any player may
// activate this ability." The first sentence was left to the players by hand ("do this part by hand"). Now one quoted line of a card's text is taken away
// until end of turn (the card as it reads right now, cardNow), and an opponent's right-click menu offers "any player may" abilities, which that player pays for.
//   bash run.sh tests169.js 300000   (expects 11 checks; fails on the page without the "loseLine" step)
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const mk = (name, type, mana, text, pt, cmc, more) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: cmc || 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '', ...(more || {}) });
    const wastes = mk('Wastes', 'Basic Land', '', '{T}: Add {C}.');
    const bear = mk('Grizzly Bears', 'Creature — Bear', '{1}{G}', '', '2/2', 2), elf = mk('Llanowar Elves', 'Creature — Elf Druid', '{G}', '{T}: Add {G}.', '1/1', 1);
    const wall = mk('Test Wall One', 'Creature — Wall', '{1}', '', '0/1', 1);
    const bolt = mk('Lightning Bolt', 'Instant', '{R}', 'Lightning Bolt deals 3 damage to any target.', '', 1);
    const lynx = mk('Glittering Lynx', 'Creature — Cat', '{W}', 'Prevent all damage that would be dealt to this creature.\n{2}: Until end of turn, this creature loses "Prevent all damage that would be dealt to this creature." Any player may activate this ability.', '1/1', 1);
    const beast = mk('Test Beast', 'Creature — Beast', '{3}{G}', '', '4/4', 4);
    Cards.add([wastes, bear, wall, bolt, lynx, beast]);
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
    let want = [], yes = true;
    pickOption = async () => 0; confirmBox = async () => yes; pickTarget = async (t, cands) => { const w = want.shift(); return cands.find(c => w && c.uid === w.uid) || cands[0]; };
    pickPlayer = async (t, o, d) => d != null ? d : o[0]; askText = async () => '0'; pickMany = async (t, labels) => labels.map((_, i) => i);
    const cur = y => findInst(y.uid), tell = (n = 4) => G.log.slice(-n).map(e => e.msg).join(' | '), where = y => (findInst(y.uid) || {}).zone, life = i => P(i).life;
    const play = async (x, pool) => { const f = findInst(x.uid); P(f.p).pool = null; mana(f.p, pool); await playAny(f); await wait(60); await settle(); P(f.p).pool = null; };
    const cast = async (c, p, pool) => { const x = give(c, p); await play(x, pool); return x; };
    const use = async (x, re, pool = '') => { const f = findInst(x.uid), ab = abilitiesOf(f.zone === 'battlefield' ? cardNow(f.x) : f.x.card).find(a => re.test(a.label || a.effect || '')); if (!ab) return 'no such ability'; P(f.p).pool = null; mana(f.p, pool); const r = await activate(f, ab); await wait(60); await settle(); P(f.p).pool = null; return r === false ? 'refused' : 'ok'; };
    const ctrs = y => JSON.stringify(cur(y).x.counters), P2 = y => pt(cur(y).x, cur(y).p).join('/');
    const attack2 = async (ap, xs, def) => { G.active = ap; G.viewHand = 0; G.phase = 'attack'; delete G.batk; for (const x of xs) toggleAttack(x, ap, def); render(); nextPhase(); render(); await wait(60); };
    const block = async (bb, aa) => { await clickBlock(findInst(bb.uid)); await clickBlock(findInst(aa.uid)); };
    const finish = async () => { for (let k = 0; k < 8 && phase() === 'block'; k++) { await doAct('nextphase', G.active); await wait(80); await settle(); } };
    const fight = async (ap, xs, def, blocks = []) => { await attack2(ap, xs, def); await settle(); for (const [bb, aa] of blocks) await block(bb, aa); await doAct('nextphase', def); await wait(50); await settle(); await finish(); await settle(); };
    const turn = async () => { endTurn(); await settle(); await wait(40); };
    const BADL = /by hand|Not done by the game|Watch this one yourself|apply it yourselves|do this part|Only partly done/i;
    const hand0 = () => G.log.filter(e => BADL.test(e.msg)).map(e => e.msg).join(' | ').slice(0, 300);
    let a, b, c, d, e, l;

    const hasPrev = y => staticSents(cur(y).x, cur(y).p).some(s => /^prevent all damage that would be dealt to this creature$/i.test(s));
    const dmg = y => (cur(y) ? cur(y).x.dmg || 0 : -1);
    const shoot = async (target, pool = 'R') => { const b0 = give(bolt, 1); want = [{ uid: target.uid }]; if (pool !== null) { P(1).pool = null; mana(1, pool); } await playAny(findInst(b0.uid)); await wait(60); await settle(); return b0; };
    start(); a = put(lynx, 0); await shoot(a);
    ok('Glittering Lynx: a Lightning Bolt does nothing: no damage marked, it lives', where(a) === 'battlefield' && dmg(a) === 0, where(a) + ' ' + dmg(a) + ' ' + tell(3));
    start(); a = put(lynx, 0); b = put(beast, 1); await fight(1, [b], 0, [[a, b]]);
    ok('…blocking a 4/4: it takes nothing and deals its 1 damage', where(a) === 'battlefield' && dmg(a) === 0 && dmg(b) === 1, where(a) + ' ' + dmg(a) + ' ' + dmg(b));
    start(); a = put(lynx, 0); const ab = abilitiesOf(cardNow(cur(a).x)).find(q => /loses/i.test(q.label || q.effect || ''));
    ok('The {2} ability is read: an activated ability, usable by any player', !!ab && ab.anyone === true, JSON.stringify(ab && ab.anyone));
    c = await use(a, /loses/i, 'CC');
    ok('{2} paid by its controller: no "by hand" line, and the line is gone until end of turn', c === 'ok' && !hand0() && !hasPrev(a), c + ' ' + hand0() + ' ' + tell(3));
    await shoot(a);
    ok('…a Lightning Bolt now kills it (3 damage on a 1/1)', where(a) === 'graveyard', where(a) + ' ' + tell(3));
    start(); a = put(lynx, 0); await use(a, /loses/i, 'CC'); await turn(); await turn(); await shoot(a);
    ok('Two turns later the prevention is back: the Bolt does nothing', where(a) === 'battlefield' && dmg(a) === 0, where(a) + ' ' + dmg(a));
    start(); a = put(lynx, 0); await use(a, /loses/i, 'CC'); await use(a, /loses/i, 'CC');
    ok('Using it twice in one turn does no harm (still no prevention, nothing hangs)', !hasPrev(a) && !stackItems().length, tell(2));
    // any player may activate it: Bob, with his own mana
    start(); a = put(lynx, 0); G.active = 1; const abs = abilitiesOf(cardNow(cur(a).x)), ia = abs.findIndex(q => q.anyone); P(1).pool = null; mana(1, 'CCR');
    await ctxExtraAct('x:aab:' + ia, findInst(a.uid)); await wait(60); await settle();
    ok('Bob activates my Lynx with {C}{C} of his own: he keeps the {R}, I paid nothing, the prevention is gone', Object.values(P(1).pool || {}).reduce((q, v) => q + v, 0) === 1 && Object.values(P(0).pool || {}).reduce((q, v) => q + v, 0) === 0 && !hasPrev(a), JSON.stringify(P(1).pool) + ' ' + tell(3));
    await shoot(a, null);
    ok('…and then his Lightning Bolt (with the {R} he kept) kills it', where(a) === 'graveyard', where(a) + ' ' + tell(3));
    start(); a = put(lynx, 0); G.active = 1; P(1).pool = null; mana(1, 'C'); const ia2 = abilitiesOf(cardNow(cur(a).x)).findIndex(q => q.anyone); await ctxExtraAct('x:aab:' + ia2, findInst(a.uid)); await wait(60); await settle();
    ok('Bob with only one mana cannot pay {2}: nothing happens, the Lynx keeps its prevention, his mana is still there', hasPrev(a) && Object.values(P(1).pool || {}).reduce((q, v) => q + v, 0) === 1, JSON.stringify(P(1).pool) + ' ' + tell(2));
    start(); a = put(bear, 0); ok('An ordinary creature has no "any player" ability', !abilitiesOf(cardNow(cur(a).x)).some(q => q.anyone), '');
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
