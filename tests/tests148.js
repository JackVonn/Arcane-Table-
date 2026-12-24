// @memory-storage
// Shield counters (rule 122.1c): "If a permanent with a shield counter on it would be dealt damage or destroyed, remove a shield counter
// from it instead." Family's Favor (Morcant's Elf deck) puts one on an attacker and gives it the draw-a-card trigger.
//   bash run.sh tests148.js 300000
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const mk = (name, type, mana, text, pt, cmc, more) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: cmc || 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '', ...(more || {}) });
    const land = mk('Wastes', 'Basic Land', '', '{T}: Add {C}.');
    const favor = mk("Family's Favor", 'Enchantment', '{2}{G}', 'Whenever you attack, put a shield counter on target attacking creature. Until end of turn, it gains "Whenever this creature deals combat damage to a player, remove a shield counter from it. If you do, draw a card." (If a creature with a shield counter on it would be dealt damage or destroyed, remove a shield counter from it instead.)', '', 3);
    const shock = mk('Shock', 'Instant', '{R}', 'Shock deals 2 damage to any target.', '', 1), murder = mk('Murder', 'Instant', '{1}{B}{B}', 'Destroy target creature.', '', 3);
    const bear = mk('Bear', 'Creature — Bear', '{1}{G}', '', '2/2', 2), ogre = mk('Ogre', 'Creature — Ogre', '{2}{R}', '', '3/3', 3), wall = mk('Wall', 'Creature — Wall', '{1}{W}', '', '0/4', 2),
      viper = mk('Viper', 'Creature — Snake', '{B}', 'Deathtouch', '1/1', 1), walker = mk('Test Walker', 'Legendary Planeswalker — Test', '{2}{U}', '', '', 3, { loy: '5' });
    Cards.add([land, favor, shock, murder, bear, ogre, wall, viper, walker]);
    showTab('play'); await wait(200);
    const P = i => G.players[i];
    const start = () => {
      ACT = null;
      G = buildGame(['Ann', 'Bob'].map(name => ({ name, bot: false, entries: [{ card: land, n: 60, cmdr: false }] })), 40, false);
      G.mull = {}; mullBusy = false; gateFor = 0; G.revealed = true; G.rules = true; G.active = 0; G.phase = 'main1'; G.draws = null;
      G.players.forEach(pl => { pl.z.hand.length = 0; });
      render();
    };
    const put = (c, p = 0, o = {}) => { const y = inst(c, p); y.sick = false; Object.assign(y, o); if (c.loy) y.counters = { loyalty: +c.loy, ...(o.counters || {}) }; P(p).z.battlefield.push(y); checkState(); render(); return y; };
    const give = (c, p = 0) => { const y = inst(c, p); P(p).z.hand.push(y); render(); return y; };
    const settle = async () => { for (let k = 0; k < 60 && (stackItems().length || resolving); k++) { if (!resolving) await resolveTop(); await wait(50); } };
    let want = [];
    pickTarget = async (t, cands) => { const w = want.shift(); return cands.find(c => w && (w.p != null && c.k === 'player' ? c.p === w.p : c.uid === w.uid)) || cands[0]; };
    confirmBox = async () => true; pickOption = async () => 0; pickPlayer = async (t, o, d) => d != null ? d : o[0]; askText = async () => '0';
    pickCards = async (t, items, o) => items.slice(0, (o && o.need) || 1).map(i => i.uid);
    const cast = async (c, tgt, p = 0, pool = 'WWWWUUUUBBBBRRRRGGGGCCCCCCCC') => { const x = give(c, p); want = [tgt]; P(p).pool = null; const po = poolOf(P(p)); for (const ch of pool) po[ch]++; await playAny(findInst(x.uid)); await wait(60); await settle(); P(p).pool = null; return x; };
    const cur = y => findInst(y.uid), sh = y => (cur(y).x.counters.shield || 0), alive = y => !!cur(y) && cur(y).zone === 'battlefield', dmg = y => cur(y).x.dmg || 0;
    const tell = (n = 6) => G.log.slice(-n).map(e => e.msg).join(' | ');
    const attack2 = async (ap, xs, def) => { G.active = ap; G.viewHand = 0; G.phase = 'attack'; delete G.batk; for (const x of xs) await toggleAttack(x, ap, def); render(); nextPhase(); render(); await wait(60); };
    const combat = async () => { for (let i = 0; i < 8 && /^(attack|block|damage)$/.test(phase()); i++) { nextPhase(); await settle(); await wait(30); } };
    let a, b, c, d, n0;

    // ---- Family's Favor puts it there
    start(); put(favor, 0); a = put(bear, 0); await attack2(0, [a], 1); await settle();
    ok("Family's Favor: whenever I attack, a shield counter goes on the attacking creature", sh(a) === 1, JSON.stringify(cur(a).x.counters) + ' ' + tell(4));

    // ---- damage from a spell
    start(); a = put(bear, 0, { counters: { shield: 1 } }); await cast(shock, { uid: a.uid }, 1);
    ok('a creature with a shield counter dealt damage by a spell: the damage is not dealt, a counter comes off instead', alive(a) && dmg(a) === 0 && sh(a) === 0, `${alive(a)} dmg=${dmg(a)} shield=${sh(a)} ${tell(4)}`);
    await cast(shock, { uid: a.uid }, 1);
    ok('…with no counter left the next one kills it', !alive(a) || dmg(a) >= 2, `${alive(a)} dmg=${dmg(a)}`);
    start(); a = put(bear, 0, { counters: { shield: 2 } }); await cast(shock, { uid: a.uid }, 1);
    ok('two shield counters: one comes off for each time it would be dealt damage', alive(a) && dmg(a) === 0 && sh(a) === 1, `shield=${sh(a)}`);
    start(); G.noPrev = turnKey(); a = put(bear, 0, { counters: { shield: 1 } }); await cast(shock, { uid: a.uid }, 1);
    ok('a shield counter is not a prevention effect: damage that can\'t be prevented is still replaced', alive(a) && dmg(a) === 0 && sh(a) === 0, `${alive(a)} dmg=${dmg(a)} shield=${sh(a)}`);

    // ---- destroy
    start(); a = put(bear, 0, { counters: { shield: 1 } }); await cast(murder, { uid: a.uid }, 1);
    ok('"Destroy target creature" on a creature with a shield counter: a counter comes off instead and it stays', alive(a) && sh(a) === 0, `${alive(a)} shield=${sh(a)} ${tell(4)}`);
    await cast(murder, { uid: a.uid }, 1);
    ok('…the second one destroys it', !alive(a));

    // ---- combat
    start(); a = put(bear, 0, { counters: { shield: 1 } }); b = put(ogre, 1);
    await attack2(0, [a], 1); b.blk = a.uid; await combat();
    ok('a shielded attacker blocked by a bigger creature takes no damage and survives; the shield counter is used', alive(a) && dmg(a) === 0 && sh(a) === 0, `${alive(a)} dmg=${dmg(a)} shield=${sh(a)} ${tell(5)}`);
    ok('…and it still deals its damage to the blocker', dmg(b) === 2, `blocker dmg=${dmg(b)}`);
    start(); a = put(bear, 0, { counters: { shield: 1 } }); b = put(ogre, 1); c = put(ogre, 1);
    await attack2(0, [a], 1); b.blk = a.uid; c.blk = a.uid; await combat();
    ok('two blockers hitting it at once: all that damage is replaced and only one shield counter is used', alive(a) && dmg(a) === 0 && sh(a) === 0, `${alive(a)} dmg=${dmg(a)} shield=${sh(a)}`);
    start(); a = put(bear, 0, { counters: { shield: 2 } }); b = put(ogre, 1); c = put(ogre, 1);
    await attack2(0, [a], 1); b.blk = a.uid; c.blk = a.uid; await combat();
    ok('…with two counters it still loses just one', alive(a) && dmg(a) === 0 && sh(a) === 1, `${alive(a)} dmg=${dmg(a)} shield=${sh(a)}`);
    start(); a = put(bear, 0, { counters: { shield: 1 } }); b = put(viper, 1);
    await attack2(0, [a], 1); b.blk = a.uid; await combat();
    ok('deathtouch damage is replaced too: the shielded creature lives', alive(a) && sh(a) === 0, `${alive(a)} shield=${sh(a)}`);
    start(); a = put(bear, 0); b = put(ogre, 1, { counters: { shield: 1 } });
    await attack2(0, [a], 1); b.blk = a.uid; await combat();
    ok('a shielded blocker takes no damage from the attacker it blocks', alive(b) && dmg(b) === 0 && sh(b) === 0 && !alive(a), `${alive(b)} dmg=${dmg(b)} shield=${sh(b)}`);

    // ---- planeswalker
    start(); a = put(walker, 0, { counters: { loyalty: 5, shield: 1 } }); await cast(shock, { uid: a.uid }, 1);
    ok('a planeswalker with a shield counter loses no loyalty to damage; the counter comes off', cur(a).x.counters.loyalty === 5 && sh(a) === 0, JSON.stringify(cur(a).x.counters));

    // ---- Family's Favor, the whole card: shield counter, then the draw
    start(); put(favor, 0); a = put(bear, 0); P(0).z.library.length = 5; n0 = P(0).z.hand.length;
    await attack2(0, [a], 1); await settle(); await combat();
    ok("Family's Favor: unblocked, the creature deals combat damage to the player: the shield counter comes off and I draw a card", sh(a) === 0 && P(0).z.hand.length === n0 + 1 && P(1).life === 38, `shield=${sh(a)} hand ${n0}->${P(0).z.hand.length} life=${P(1).life} ${tell(6)}`);
    start(); put(favor, 0); a = put(bear, 0); P(0).z.library.length = 5; n0 = P(0).z.hand.length; b = put(wall, 1);
    await attack2(0, [a], 1); await settle(); b.blk = a.uid; await combat();
    ok("…blocked by a 0/4 wall, it deals no damage to the player: nothing is drawn", P(0).z.hand.length === n0 && P(1).life === 40, `hand ${n0}->${P(0).z.hand.length} life=${P(1).life}`);
    start(); put(favor, 0); a = put(bear, 0); P(0).z.library.length = 5; n0 = P(0).z.hand.length;
    await attack2(0, [a], 1); await settle(); cur(a).x.counters.shield = 0; await combat();
    ok('…"if you do": without a shield counter to remove, no card is drawn', P(0).z.hand.length === n0, `hand ${n0}->${P(0).z.hand.length}`);
  } catch (e) { out.push('FAIL exception: ' + e.message + ' ' + (e.stack || '').split('\n').slice(0, 3).join(' | ')); }
  document.body.insertAdjacentHTML('beforeend', '<pre id="testout">' + esc(out.concat(window.__errs.map(e => 'ERROR ' + e)).join('\n')) + '\nEND</pre>');
}, 800));
