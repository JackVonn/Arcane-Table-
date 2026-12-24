// @memory-storage
// Sovereign Okinec Ahau (Soverpain deck): "Whenever Sovereign Okinec Ahau attacks, for each creature you control with power greater than that creature's
// base power, put a number of +1/+1 counters on that creature equal to the difference." was left to the players by hand. Base power is the power before
// counters and +N/+N effects (rule 613.4: layers 7a/7b set it, 7c changes it), so anthems, pumps, equipment and counters all count; a */* creature's own number is its base.
//   bash run.sh tests168.js 300000   (expects 12 checks; fails on the page without the "ctrOver" step)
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
    const oki = mk('Sovereign Okinec Ahau', 'Legendary Creature — Cat Noble', '{2}{G}{W}', "Ward {2}\nWhenever Sovereign Okinec Ahau attacks, for each creature you control with power greater than that creature's base power, put a number of +1/+1 counters on that creature equal to the difference.", '3/4', 4);
    const king = mk('King of the Pride', 'Creature — Cat', '{2}{W}', 'Other Cats you control get +2/+1.', '2/1', 3);
    const sword = mk('Short Sword', 'Artifact — Equipment', '{1}', 'Equipped creature gets +1/+1.\nEquip {1} ({1}: Attach to target creature you control. Equip only as a sorcery.)', '', 1);
    const cat1 = mk('Trained Caracal', 'Creature — Cat', '{W}', 'Lifelink (Damage dealt by this creature also causes you to gain that much life.)', '1/1', 1);
    const maro = mk('Test Maro', 'Creature — Elemental', '{2}{G}{G}', "Test Maro's power and toughness are each equal to the number of cards in your hand.", '*/*', 4);
    Cards.add([wastes, bear, elf, wall, bolt, oki, king, sword, cat1, maro]);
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

    // 1. nothing is above its base power
    start(); a = put(oki, 0); b = put(bear, 0); await fight(0, [a], 1);
    ok('Okinec attacks with nothing pumped: no counters, 3/4 and 2/2, nothing left by hand', ctrs(a) === '{}' && ctrs(b) === '{}' && P2(a) === '3/4' && P2(b) === '2/2' && !hand0(), ctrs(a) + ' ' + ctrs(b) + ' ' + hand0());
    // 2. an anthem: King of the Pride makes Okinec 5/5 (base 3) and the other Cat 3/2 (base 1)
    start(); a = put(oki, 0); d = put(king, 0); b = put(bear, 0); c = put(cat1, 0); await attack2(0, [a], 1); await settle();
    ok('King of the Pride: Okinec (5/5, base power 3) gets two counters: 7/7', ctrs(a) === '{"+1/+1":2}' && P2(a) === '7/7', ctrs(a) + ' ' + P2(a) + ' ' + hand0() + ' ' + tell(2));
    ok('…the other Cat (3/2 from the King, base power 1) two counters: 5/4; the King itself and the bear (at their base) none', ctrs(c) === '{"+1/+1":2}' && P2(c) === '5/4' && ctrs(d) === '{}' && ctrs(b) === '{}', ctrs(c) + ' ' + P2(c) + ' king ' + ctrs(d) + ' bear ' + ctrs(b));
    // 3. a +7/+7 style pump on a creature that does not even attack, and the opponent's creature is left alone
    start(); a = put(oki, 0); b = put(bear, 0, { bonT: [7, 7] }); e = put(bear, 1, { bonT: [5, 5] }); await attack2(0, [a], 1); await settle();
    ok('A bear pumped +7/+7 until end of turn (9/9, base 2), not attacking, gets 7 counters; the opponent\'s pumped bear nothing', ctrs(b) === '{"+1/+1":7}' && ctrs(e) === '{}' && ctrs(a) === '{}', ctrs(b) + ' ' + ctrs(e));
    // 4. counters are above base power too: their number comes again; -1/-1 counters are below it
    start(); a = put(oki, 0); b = put(bear, 0, { counters: { '+1/+1': 2 } }); c = put(bear, 0, { counters: { '-1/-1': 1 } }); e = put(bear, 1, { counters: { '+1/+1': 3 } }); await attack2(0, [a], 1); await settle();
    ok('A bear with two +1/+1 counters (4/4) gets two more (6/6); one with a -1/-1 counter nothing; the opponent\'s bear with counters nothing', ctrs(b) === '{"+1/+1":4}' && P2(b) === '6/6' && ctrs(c) === '{"-1/-1":1}' && ctrs(e) === '{"+1/+1":3}', ctrs(b) + ' ' + ctrs(c) + ' ' + ctrs(e));
    // 5. equipment: one trigger, one counter each
    start(); a = put(oki, 0); b = put(elf, 0); d = put(sword, 0); want = [{ uid: b.uid }]; await use(d, /equip/i, 'C'); await attack2(0, [a, b], 1); await settle();
    ok('Okinec and a Short Sword Elf attack together (one trigger): the Elf (2/2, base 1) one counter: 3/3; Okinec none', ctrs(b) === '{"+1/+1":1}' && P2(b) === '3/3' && ctrs(a) === '{}', ctrs(b) + ' ' + ctrs(a) + ' ' + tell(3));
    start(); a = put(oki, 0); d = put(sword, 0); want = [{ uid: a.uid }]; await use(d, /equip/i, 'C'); await attack2(0, [a], 1); await settle();
    ok('Okinec itself with a Short Sword (4/5): one counter on itself, 5/6', ctrs(a) === '{"+1/+1":1}' && P2(a) === '5/6', ctrs(a) + ' ' + P2(a));
    await turn(); await turn(); await attack2(0, [a], 1); await settle();
    ok('…next turn (power 5 = 3 + Sword + counter, 2 over its base): two more counters, 3 in all: 7/8', ctrs(a) === '{"+1/+1":3}' && P2(a) === '7/8', ctrs(a) + ' ' + P2(a));
    // 6. */*: a creature whose power is defined by a characteristic-defining ability has that number as its base power
    start(); a = put(oki, 0); for (let i = 0; i < 3; i++) give(bear, 0); b = put(maro, 0); await attack2(0, [a], 1); await settle();
    ok('A */* creature (3 cards in hand = 3/3) is at its base power: no counters', P2(b) === '3/3' && ctrs(b) === '{}' && !hand0(), P2(b) + ' ' + ctrs(b) + ' ' + hand0());
    start(); a = put(oki, 0); for (let i = 0; i < 2; i++) give(bear, 0); b = put(maro, 0, { bonT: [4, 4] }); await attack2(0, [a], 1); await settle();
    ok('…pumped +4/+4 (6/6) it gets 4 counters (not 6)', ctrs(b) === '{"+1/+1":4}', P2(b) + ' ' + ctrs(b));
    // 7. it does not trigger when Okinec stays home
    start(); a = put(oki, 0); b = put(bear, 0, { counters: { '+1/+1': 2 } }); await attack2(0, [b], 1); await settle();
    ok('Okinec stays home while another creature attacks: no trigger, no new counters', ctrs(b) === '{"+1/+1":2}' && ctrs(a) === '{}', ctrs(b));
    // 8. the damage uses the new counters
    start(); a = put(oki, 0); d = put(king, 0); await fight(0, [a], 1);
    ok('King of the Pride + Okinec attack: 7 damage (5 + the two new counters), not 5', life(1) === 33, 'life ' + life(1));
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
