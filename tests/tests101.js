// The declare blockers step: every defending player passes before the attacking player can go on to combat damage,
// and nobody sees another player's blocks until they all have; after the attacker passes to damage, the defenders who could
// cast or use something pass too. A defender with no creature that could block and nothing to cast is not asked at all
//   bash run.sh tests101.js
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
    const all = [land, bear, beast, relic, shock];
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
    const said = re => G.log.some(e => re.test(e.msg));
    const nb = () => $('#nextBtn');
    const el0 = x => document.querySelector(`#boards [data-uid="${x.uid}"]`) || document.createElement('div');
    const toBlock = async att => { G.phase = 'attack'; for (const a of att) toggleAttack(a, 0, 1); nextPhase(); await settle(); render(); await wait(30); };
    const press = async () => { nb().click(); await wait(80); await settle(); render(); await wait(30); };
    let a, d1;
    const seatAs = me => { if (me == null) { G.online = false; NET = null; return; } G.online = true; NET = { me, room: 'TEST', cid: 'tst', v: 0, data: null, busy: true, dirty: false }; };      // as if on that player's screen in an online room (busy: nothing is sent)
    $('#autoStep').checked = false;

    const armed = p => { give(shock, p); mana(p, 'R'); render(); };      // an instant and the mana for it: somebody who could do something before damage
    start(); a = put(bear, 0); d1 = put(beast, 1);
    await toBlock([a]); armed(1);
    ok('combat: the attack is declared and it is the declare blockers step', phase() === 'block' && a.atkP === 1, `${phase()} ${a.atkP}`);
    ok('the defender has not passed yet: the game waits for them', blockWaiters().join() === '1', blockWaiters().join());
    ok('…the button is the defender\'s: "Done blocking"', /Done blocking/.test(nb().textContent) && !nb().disabled, nb().textContent);
    await press();
    ok('pressing it does not deal combat damage: the defender is done blocking', phase() === 'block' && P(1).life === 40 && (G.blkOk || []).includes(1) && said(/Bob is done blocking/), `${phase()} ${P(1).life}`);
    ok('…now the attacking player can go on to combat damage', /Deal combat damage/.test(nb().textContent) && !nb().disabled && !blockWaiters().length, nb().textContent);
    await press();
    ok('…the attacking player passes to damage: now the defender passes too', phase() === 'block' && P(1).life === 40 && G.atkPass && /Bob: Pass to damage/.test(nb().textContent) && !nb().disabled, `${phase()} ${nb().textContent}`);
    await press();
    ok('…and combat damage is dealt', P(1).life === 38 && phase() !== 'block', `${P(1).life} ${phase()}`);
    // the same with nothing the defender could cast: they say they are done blocking, and are not asked a second time
    start(); a = put(bear, 0); d1 = put(beast, 1);
    await toBlock([a]); await press();
    ok('a defender with nothing to cast is done after "Done blocking": nobody is left to pass before damage', (G.blkOk || []).includes(1) && !dmgPeople().length && /Deal combat damage/.test(nb().textContent), nb().textContent);
    await press();
    ok('…the attacking player\'s press deals the damage at once', P(1).life === 38 && phase() !== 'block' && !said(/passes to combat damage/), `${P(1).life} ${phase()}`);

    // on another screen: the attacker waits for the defender
    start(); a = put(bear, 0); d1 = put(beast, 1);
    seatAs(0);
    await toBlock([a]); render();
    ok('online, the attacker\'s button waits: "Waiting for Bob to block"', nb().disabled && /Waiting for Bob to block/.test(nb().textContent), nb().textContent);
    seatAs(1); render();
    ok('…while on the defender\'s screen it says "Done blocking"', !nb().disabled && /Done blocking/.test(nb().textContent), nb().textContent);
    await press(); seatAs(0); render();
    ok('…once the defender has passed, the attacker can go on', !nb().disabled && /Deal combat damage/.test(nb().textContent) && phase() === 'block', nb().textContent);
    seatAs(null);
    blockDone(1); await press(); await press();
    ok('…and damage is dealt', P(1).life === 38, P(1).life);

    // a person who can't block and has nothing to cast is not asked (as in Arena); with something to cast they are; bots block at once
    start(); a = put(bear, 0); d1 = put(beast, 1, { tapped: true });
    await toBlock([a]);
    ok('a defender who can\'t block and has nothing to cast is not asked', !blockWaiters().length && /Deal combat damage/.test(nb().textContent), `${blockWaiters()} ${nb().textContent}`);
    await press();
    ok('…the attacking player goes straight on to damage', P(1).life === 38 && !said(/is done blocking|passes to combat damage/), P(1).life);
    start(); a = put(bear, 0); d1 = put(beast, 1, { tapped: true });
    await toBlock([a]); armed(1);
    ok('a defender who can\'t block but could cast something is asked', blockWaiters().join() === '1' && /Done blocking/.test(nb().textContent), `${blockWaiters()} ${nb().textContent}`);
    await press(); await press(); await press();
    ok('…then damage', P(1).life === 38, P(1).life);
    start(); a = put(bear, 0); d1 = put(beast, 1); P(1).bot = true;
    await toBlock([a]);
    ok('a bot is not waited for (it blocks at once)', !blockWaiters().length, blockWaiters().join());
    P(1).bot = false;

    // three players: both defenders pass, and nobody sees the other's blocks until then
    start(3); a = put(bear, 0); const a2 = put(bear, 0); d1 = put(beast, 1); const d2 = put(beast, 2);
    G.phase = 'attack'; toggleAttack(a, 0, 1); toggleAttack(a2, 0, 2); nextPhase(); await settle(); render();
    armed(1); armed(2);                                         // both could cast something: both pass before damage
    ok('two defenders: the game waits for both', blockWaiters().join() === '1,2', blockWaiters().join());
    seatAs(1); d1.blk = a.uid; G.seq++; render();
    ok('Bob sees his own block', el0(d1).classList.contains('blking') && /🛡/.test(el0(d1).textContent));
    await press();
    ok('…he passes: still waiting for Cid', blockWaiters().join() === '2' && phase() === 'block', blockWaiters().join());
    seatAs(2); render();
    ok('Cid does not see Bob\'s block while she is choosing', !el0(d1).classList.contains('blking') && !/🛡/.test(el0(d1).textContent));
    seatAs(0); render();
    ok('nor does the attacking player', !el0(d1).classList.contains('blking') && !/🛡/.test(el0(d1).textContent) && /Waiting for Cid to block/.test(nb().textContent), nb().textContent);
    ok('…and the log does not tell', !G.log.some(e => /Test Beast blocks/.test(e.msg)));
    seatAs(2); d2.blk = a2.uid; G.seq++; render(); await press(); seatAs(0); render();
    ok('once both have passed, everyone sees every block', el0(d1).classList.contains('blking') && el0(d2).classList.contains('blking') && /Deal combat damage/.test(nb().textContent), nb().textContent);
    await press(); render();
    ok('the attacking player passes to damage, then waits for both defenders to pass', G.atkPass && phase() === 'block' && nb().disabled && /Waiting for Bob and Cid to pass/.test(nb().textContent), nb().textContent);
    seatAs(1); render();
    ok('…Bob\'s button says "Pass to damage"', !nb().disabled && /Pass to damage/.test(nb().textContent), nb().textContent);
    await press(); seatAs(2); render(); await press(); seatAs(null); await wait(700); await settle();
    ok('…and the log lists them as the step ends', G.log.some(e => /Test Beast blocks Grizzly Bears · Test Beast blocks Grizzly Bears/.test(e.msg)) && where(a) === 'graveyard' && where(a2) === 'graveyard', G.log.slice(-8).map(e => e.msg).join(' | '));

    // a defender who has blocked still says they are done
    start(); a = put(bear, 0); d1 = put(beast, 1);
    await toBlock([a]); d1.blk = a.uid; G.seq++; render();
    ok('a defender who has declared a block still passes before damage', blockWaiters().join() === '1' && /Done blocking/.test(nb().textContent), nb().textContent);
    await press(); await press(); await press();
    ok('…then damage: the blocker kills the attacker', where(a) === 'graveyard' && P(1).life === 40, `${where(a)} ${P(1).life}`);
    $('#autoStep').checked = true;

    // ---------- passing priority is the next-step button ----------
    start(); $('#autoPass').checked = false; optPick = (t, o) => o.findIndex(l => /Bob/.test(l));
    want = [{ p: 1 }]; let t1 = give(shock, 0); mana(0, 'R'); await playAny(findInst(t1.uid)); await wait(60); render();
    ok('with a spell on the stack, the next-step button says "Pass priority"', stackItems().length === 1 && nb().dataset.act === 'pass' && !nb().disabled && /Pass priority/.test(nb().textContent), nb().textContent);
    ok('…and the stack panel has no buttons of its own', !document.querySelector('#stackBox button'), $('#stackBox').innerHTML.slice(-200));
    for (let k = 0; k < 8 && stackItems().length; k++) { if (nb().dataset.act === 'pass' && !nb().disabled) nb().click(); await wait(250); render(); }
    ok('…pressing it until everyone has passed resolves the spell', !stackItems().length && P(1).life === 38, `${stackItems().length} ${P(1).life}`);
    ok('…then it is the next-step button again', nb().dataset.act === 'nextphase' && /Go to combat/.test(nb().textContent), nb().dataset.act + ' ' + nb().textContent);
    $('#autoPass').checked = true; optPick = 0;
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
