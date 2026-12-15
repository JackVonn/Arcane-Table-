// Hawkeye, Young Avenger (the red commander of the built-in decks): "If a source you control would deal noncombat damage to an
// opponent or a permanent an opponent controls, instead it deals that much damage plus X, where X is Hawkeye's power."
//   bash run.sh tests103.js
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const mk = (name, type, mana, text, pt, cmc, more) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: cmc || 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '', ...(more || {}) });
    const land = mk('Wastes', 'Basic Land', '', '{T}: Add {C}.');
    const hawk = mk('Hawkeye, Young Avenger', 'Legendary Creature — Human Archer Hero', '{3}{R}', "Reach\nIf a source you control would deal noncombat damage to an opponent or a permanent an opponent controls, instead it deals that much damage plus X, where X is Hawkeye's power.", '2/4', 4);
    const bear = mk('Grizzly Bears', 'Creature — Bear', '{1}{G}', '', '2/2', 2);
    const beast = mk('Test Beast', 'Creature — Beast', '{3}{G}', '', '4/4', 4);
    const shock = mk('Test Shock', 'Instant', '{R}', 'Test Shock deals 2 damage to any target.', '', 1);
    const ping = mk('Test Slinger', 'Creature — Goblin', '{1}{R}', '{T}: This creature deals 1 damage to any target.', '1/1', 2);
    const torbran = mk('Test Torbran', 'Legendary Creature — Dwarf Noble', '{1}{R}{R}{R}', 'If a red source you control would deal damage to an opponent or a permanent an opponent controls, it deals that much damage plus 2 instead.', '2/4', 4);
    const emanc = mk('Test Emancipation', 'Enchantment', '{3}{R}{R}{R}', 'If a source you control would deal damage to a permanent or player, it deals triple that damage to that permanent or player instead.', '', 6);
    const sweep = mk('Test Sweep', 'Sorcery', '{2}{R}', 'Test Sweep deals 1 damage to each opponent.', '', 3);
    const grow = mk('Test Growth', 'Instant', '{G}', 'Put a +1/+1 counter on target creature.', '', 1);
    Cards.add([land, hawk, bear, beast, shock, ping, torbran, emanc, sweep, grow]);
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

    // ---- the ability is read, not left to the players ----
    ok("Hawkeye's damage rule is read by the game", !unread(hawk), unread(hawk));

    // ---- noncombat damage to an opponent ----
    start(); put(hawk, 0); l = life(1); want = [{ p: 1 }]; await cast(shock, 0, 'R');
    ok('Hawkeye: 2 damage to an opponent is 4 (plus his power, 2)', life(1) === l - 4, life(1) - l);
    start(); put(hawk, 0); l = life(0); want = [{ p: 0 }]; await cast(shock, 0, 'R');
    ok('…damage to yourself is not raised', life(0) === l - 2, life(0) - l);
    start(); l = life(1); want = [{ p: 1 }]; await cast(shock, 0, 'R');
    ok('…without Hawkeye it is 2', life(1) === l - 2, life(1) - l);
    start(); put(hawk, 1); l = life(1); want = [{ p: 1 }]; await cast(shock, 0, 'R');
    ok("…an opponent's Hawkeye does not raise my damage", life(1) === l - 2, life(1) - l);
    start(); put(hawk, 0); l = life(1); want = [{ p: 1 }]; await cast(shock, 0, 'R'); want = [{ p: 1 }]; await cast(shock, 0, 'R');
    ok('…each spell is raised', life(1) === l - 8, life(1) - l);

    // ---- noncombat damage to a permanent an opponent controls ----
    start(); put(hawk, 0); a = put(beast, 1); want = [{ uid: a.uid }]; await cast(shock, 0, 'R');
    ok('…2 damage to their 4/4 is 4: it dies', where(a) === 'graveyard', where(a) + ' ' + a.dmg);
    start(); put(hawk, 0); a = put(beast, 0); want = [{ uid: a.uid }]; await cast(shock, 0, 'R');
    ok('…2 damage to my own 4/4 stays 2: it lives', where(a) === 'battlefield' && a.dmg === 2, where(a) + ' ' + a.dmg);

    // ---- combat damage is not raised ----
    start(); put(hawk, 0); a = put(bear, 0); l = life(1); G.phase = 'attack'; await toggleAttack(a, 0, 1); await combat();
    ok('…combat damage is not raised', life(1) === l - 2, life(1) - l);

    // ---- an ability counts, and other sources too ----
    start(); put(hawk, 0); a = put(ping, 0); l = life(1); want = [{ p: 1 }]; await use(a, /damage/i);
    ok('…a creature\'s ability: 1 damage is 3', life(1) === l - 3, life(1) - l);
    start(); put(hawk, 0); l = life(1); await cast(sweep, 0, 'RRR');
    ok('…damage to each opponent is raised: 1 damage is 3', life(1) === l - 3, life(1) - l);
    start(3); put(hawk, 0); l = life(1); const l2 = life(2); await cast(sweep, 0, 'RRR');
    ok('…each opponent separately', life(1) === l - 3 && life(2) === l2 - 3, `${life(1) - l} ${life(2) - l2}`);

    // ---- X is Hawkeye's power NOW ----
    start(); a = put(hawk, 0, { counters: { '+1/+1': 2 } }); l = life(1); want = [{ p: 1 }]; await cast(shock, 0, 'R');
    ok('…with two +1/+1 counters his power is 4: 2 damage is 6', life(1) === l - 6, life(1) - l);
    start(); a = put(hawk, 0); l = life(1); want = [{ p: 1 }]; await cast(shock, 0, 'R'); const d1 = l - life(1);
    a.counters = { '+1/+1': 1 }; l = life(1); want = [{ p: 1 }]; await cast(shock, 0, 'R');
    ok('…and it follows his power as it changes: 4 and then 5', d1 === 4 && l - life(1) === 5, `${d1} ${l - life(1)}`);

    // ---- with the other damage rules ----
    start(); put(hawk, 0); put(torbran, 0); l = life(1); want = [{ p: 1 }]; await cast(shock, 0, 'R');
    ok('…with Torbran: 2 + 2 + 2 = 6', life(1) === l - 6, life(1) - l);
    start(); put(hawk, 0); put(emanc, 0); l = life(1); want = [{ p: 1 }]; await cast(shock, 0, 'R');
    ok('…with a tripler: tripled first, then his power: 2 x 3 + 2 = 8', life(1) === l - 8, life(1) - l);

    // ---- he must be on the battlefield ----
    start(); a = put(hawk, 0); P(0).z.battlefield = P(0).z.battlefield.filter(y => y !== a); P(0).z.graveyard.push(a); l = life(1); want = [{ p: 1 }]; await cast(shock, 0, 'R');
    ok('…once he is gone the damage is the plain 2', life(1) === l - 2, life(1) - l);
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
