// @memory-storage
// Feline Sovereign (Soverpain deck): "Other Cats you control get +1/+1 and have protection from Dogs." Protection from a creature type was not understood: a
// Dog could still block, damage and target the Cats. Protection from "Dogs" / "Elves" / "Rats" ... now means sources that are of that creature type (rule 702.16).
//   bash run.sh tests170.js 300000   (expects 8 checks; fails on the page without the creature-type quality in protectedFrom)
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
    const fel = mk('Feline Sovereign', 'Creature — Cat', '{2}{G}', 'Other Cats you control get +1/+1 and have protection from Dogs.\nWhenever one or more Cats you control deal combat damage to a player, destroy up to one target artifact or enchantment that player controls.', '2/3', 3);
    const cat = mk('Wild Nacatl', 'Creature — Cat Warrior', '{G}', '', '1/1', 1);
    const dog = mk('Test Dog', 'Creature — Dog', '{2}{R}', '', '3/2', 3);
    const wolf = mk('Test Wolf', 'Creature — Wolf', '{2}{G}', '', '2/2', 3);
    const elfy = mk('Test Elf Warrior', 'Creature — Elf Warrior', '{1}{G}', '', '2/2', 2);
    const guard = mk('Test Warden', 'Creature — Human Soldier', '{2}{W}', 'Protection from Elves and from Wolves', '2/2', 3);
    const dogzap = mk('Test Dog Zapper', 'Creature — Dog Wizard', '{1}{R}', '{T}: Test Dog Zapper deals 1 damage to any target.', '1/1', 2);
    Cards.add([wastes, bear, wall, fel, cat, dog, wolf, elfy, guard, dogzap]);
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

    let cands = []; { const pt1 = pickTarget; pickTarget = async (t, cs) => { cands.push(cs.map(q => q.k === 'player' ? 'p' + q.p : q.uid)); return pt1(t, cs); }; }
    const pro = y => protections(cur(y).x, cur(y).p).map(s => String(s).toLowerCase());
    start(); a = put(fel, 0); b = put(cat, 0); c = put(bear, 0); e = put(dog, 1);
    ok('Feline Sovereign: the other Cat has protection from Dogs (and is 2/2); the Sovereign itself and a Bear do not', pro(b).join() === 'dogs' && P2(b) === '2/2' && !pro(a).length && !pro(c).length, pro(a) + ' | ' + pro(b) + ' | ' + pro(c) + ' ' + P2(b));
    ok('…a Dog is a source the Cat is protected from; the Bear is not', !!protectedFrom(cur(b).x, 0, cur(e).x) && !protectedFrom(cur(c).x, 0, cur(e).x), protectedFrom(cur(b).x, 0, cur(e).x));
    ok('…a Wolf is not (protection from Dogs only)', !protectedFrom(cur(b).x, 0, cur(put(wolf, 1)).x), '');
    await attack2(0, [b], 1); await settle();
    ok('The Cat attacks: the Dog cannot block it, a Bear could', !!cantBlock(cur(e).x, 1, cur(b).x, 0) && !cantBlock(cur(put(bear, 1)).x, 1, cur(b).x, 0), cantBlock(cur(e).x, 1, cur(b).x, 0));
    start(); a = put(fel, 0); b = put(cat, 0); e = put(dog, 1); await fight(1, [e], 0, [[b, e]]);
    ok('A Dog attacks and the Cat blocks it: the 3 damage to the Cat is prevented (no damage, it lives) and the Dog (3/2) dies to its 2', where(b) === 'battlefield' && (cur(b).x.dmg || 0) === 0 && where(e) === 'graveyard', where(b) + ' ' + (cur(b) && cur(b).x.dmg) + ' ' + where(e) + ' ' + tell(3));
    start(); a = put(fel, 0); b = put(cat, 0); c = put(bear, 0); e = put(dogzap, 1); cands = []; G.active = 1; await use(e, /deals 1 damage/i, '');
    ok('A Dog\'s ability cannot target the protected Cat: the Sovereign, the Bear and the players are candidates, the Cat is not', cands.length === 1 && !cands[0].includes(b.uid) && cands[0].includes(a.uid) && cands[0].includes(c.uid) && cands[0].includes('p0'), JSON.stringify(cands) + ' cat ' + b.uid + ' ' + tell(2));
    start(); a = put(guard, 0); ok('"Protection from Elves and from Wolves" (printed): protected from an Elf Warrior and a Wolf, not from a Bear or a Dog', !!protectedFrom(cur(a).x, 0, cur(put(elfy, 1)).x) && !!protectedFrom(cur(a).x, 0, cur(put(wolf, 1)).x) && !protectedFrom(cur(a).x, 0, cur(put(bear, 1)).x) && !protectedFrom(cur(a).x, 0, cur(put(dog, 1)).x), pro(a).join());
    start(); a = put(fel, 0); b = put(cat, 0); moveInst(a.uid, 0, 'graveyard'); ok('The Sovereign leaves: the Cat is not protected any more', !pro(b).length && !protectedFrom(cur(b).x, 0, cur(put(dog, 1)).x), pro(b).join());
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
