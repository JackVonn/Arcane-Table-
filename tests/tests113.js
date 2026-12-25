// Blocking and combat damage as on Arena: drag to block, blocks confirmed once, blocked stays blocked, menace after confirm, dividing damage, dragging, online
//   bash run.sh tests113.js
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
    const menacer = mk('Test Menacer', 'Creature — Ogre', '{2}{R}', 'Menace', '3/3', 3);
    const knight = mk('Test Knight', 'Creature — Knight', '{1}{W}', 'First strike', '2/2', 2);
    const watcher = mk('Test Watcher', 'Creature — Soldier', '{1}{W}', 'Whenever this creature blocks, you gain 1 life.', '1/3', 2);
    const trampler = mk('Test Wurm', 'Creature — Wurm', '{4}{G}', 'Trample', '6/6', 5);
    const pinger = mk('Test Pinger', 'Creature — Goblin', '{1}{R}', '{1}: This creature gets +1/+0 until end of turn.', '2/2', 2);
    const twice = mk('Test Duelist', 'Creature — Soldier', '{1}{W}', 'Double strike', '2/2', 2);
    const toucher = mk('Test Asp', 'Creature — Snake', '{G}', 'Deathtouch', '1/1', 1);
    const wall = mk('Test Guard', 'Creature — Soldier', '{2}{W}', 'This creature can block an additional creature each combat.', '2/6', 3);
    const all = [menacer, knight, watcher, trampler, pinger, twice, toucher, wall];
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
    const el = y => document.querySelector(`#table .ci[data-uid="${y.uid}"]`);
    const drag = async (y, onto) => { const a = el(y), b = el(onto); if (!a || !b) return 'missing ' + !!a + !!b; const dt = new DataTransfer();
      a.dispatchEvent(new DragEvent('dragstart', { bubbles: true, cancelable: true, dataTransfer: dt }));
      b.dispatchEvent(new DragEvent('dragover', { bubbles: true, cancelable: true, dataTransfer: dt }));
      b.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: dt }));
      a.dispatchEvent(new DragEvent('dragend', { bubbles: true })); await wait(80); return 'ok'; };
    const attack = async (ap, xs, def) => { G.active = ap; G.viewHand = 0; G.phase = 'attack'; delete G.batk; for (const x of xs) toggleAttack(x, ap, def); render(); nextPhase(); render(); await wait(60); };
    const block = async (b, a) => { await clickBlock(findInst(b.uid)); await clickBlock(findInst(a.uid)); };
    const dmg = y => (findInst(y.uid) || { x: {} }).x.dmg || 0;
    const st = () => `phase=${phase()} atk=${attackers().length} toasts=${toasts.slice(-2).join(' / ')}`;
    const finish = async () => { for (let k = 0; k < 8 && phase() === 'block'; k++) { const before = phase(); await doAct('nextphase', G.active); await wait(80); await settle(); } };

    // 1. Arena-style drag of A blocker onto the attacker (A bot attacks me)
    start(); P(1).bot = true; let A = put(beast, 1), B = put(bear, 0);
    await attack(1, [A], 0);
    let dr = await drag(B, A);
    ok('drag my creature onto the attacker: it blocks', where(B) === 'battlefield' && P(0).z.battlefield.includes(B) && B.blk === A.uid, `${dr} mine=${P(0).z.battlefield.includes(B)} theirs=${P(1).z.battlefield.includes(B)} blk=${B.blk} ${st()}`);
    await finish();
    ok('…and deals its damage', dmg(A) === 2 && P(0).life === 40, `dmg=${dmg(A)} life=${P(0).life} ${st()}`);

    // 2. menace, two blockers, one of them removed before damage: the other stays and deals damage
    start(); A = put(menacer, 0); let B1 = put(bear, 1), B2 = put(bear, 1);
    await attack(0, [A], 1); await block(B1, A); await block(B2, A); await doAct('nextphase', 1); await wait(50);
    moveInst(B2.uid, 1, 'graveyard'); render(); await finish();
    ok('menace with one blocker gone: the other still deals damage', phase() !== 'block' && dmg(A) === 2 || where(A) !== 'battlefield', `dmg=${dmg(A)} B1.blk=${B1.blk} ${where(A)} ${st()}`);
    ok('…and the player takes none', P(1).life === 40, P(1).life);

    // 3. the only blocker removed before damage: the creature stays blocked
    start(); A = put(beast, 0); B = put(bear, 1);
    await attack(0, [A], 1); await block(B, A); await doAct('nextphase', 1); await wait(50);
    moveInst(B.uid, 1, 'graveyard'); render(); await finish();
    ok('A blocked creature whose blocker is gone deals no damage to the player (rule 509.1h)', P(1).life === 40, `life=${P(1).life} ${st()}`);

    // 4. block trigger goes on the stack first, then both sides deal damage
    start(); A = put(menacer, 0); B1 = put(watcher, 1); B2 = put(bear, 1);
    await attack(0, [A], 1); await block(B1, A); await block(B2, A); await finish(); await settle(); await wait(200);
    ok('with A block trigger, the blockers still deal damage', (where(A) !== 'battlefield' || dmg(A) === 3) && P(1).life === 41, `dmg=${dmg(A)} ${where(A)} life=${P(1).life} ${st()}`);

    // 5. a bot's blocker removed after it blocked: the bot takes no damage
    start(); P(1).bot = true; A = put(bear, 0); B = put(beast, 1);
    await attack(0, [A], 1); moveInst(B.uid, 1, 'graveyard'); render(); await finish();
    ok('a bot\'s blocker removed: my creature still deals the bot nothing', P(1).life === 40, `life=${P(1).life} ${st()}`);

    // 6. first strike kills the blocker before it can deal damage (correct), A bigger blocker still does
    start(); A = put(knight, 0); B = put(beast, 1);
    await attack(0, [A], 1); await block(B, A); await finish();
    ok('first strike: A blocker that survives it deals its damage', where(A) === 'graveyard', `${where(A)} ${dmg(B)} ${st()}`);

    // 7. trample over one blocker, blocker deals damage back
    start(); A = put(trampler, 0); B = put(bear, 1);
    await attack(0, [A], 1); await block(B, A); await finish();
    ok('trample: blocker deals damage, the rest goes through', dmg(A) === 2 && P(1).life === 36, `dmg=${dmg(A)} life=${P(1).life} ${st()}`);

    // 8. after blocks are confirmed, a click on my blocker must not take it out of the block (real clicks)
    start(); P(1).bot = true; let A8 = put(beast, 1), B8 = put(pinger, 0);
    await attack(1, [A8], 0);
    el(B8).click(); await wait(40); el(A8).click(); await wait(40);
    ok('click my creature, then the attacker: it blocks', B8.blk === A8.uid, `blk=${B8.blk} ${st()}`);
    await doAct('nextphase', 1); await wait(60);
    el(B8).click(); await wait(60);
    ok('after "Done blocking" a click leaves the block alone', B8.blk === A8.uid, `blk=${B8.blk} ${st()}`);
    await finish(); await wait(200); await finish();
    ok('…and it deals its damage', dmg(A8) >= 2, `dmg=${dmg(A8)} life=${P(0).life} ${st()}`);

    // 9. a bot blocks with a bigger creature: its damage is dealt
    start(); P(1).bot = true; let A9 = put(bear, 0), B9 = put(beast, 1);
    await attack(0, [A9], 1); await finish();
    ok('a bot blocker deals its damage to my attacker', where(A9) === 'graveyard' && P(1).life === 40, `${where(A9)} B9.blk=${B9.blk} ${st()}`);

    // 10. double strike blocker
    start(); let A10 = put(beast, 0), B10 = put(twice, 1);
    await attack(0, [A10], 1); await block(B10, A10); await finish();
    ok('a double strike blocker deals its first-strike damage', dmg(A10) === 2 || where(A10) !== 'battlefield', `dmg=${dmg(A10)} B10=${where(B10)}`);

    // 11. deathtouch blocker kills the attacker
    start(); let A11 = put(trampler, 0), B11 = put(toucher, 1);
    await attack(0, [A11], 1); await block(B11, A11); await finish();
    ok('a deathtouch blocker kills what it blocks', where(A11) === 'graveyard', `${where(A11)} ${st()}`);

    // 12. two attackers, two blockers
    start(); let A12 = put(beast, 0), A13 = put(beast, 0), B12 = put(bear, 1), B13 = put(bear, 1);
    await attack(0, [A12, A13], 1); await block(B12, A12); await block(B13, A13); await finish();
    ok('each blocker damages the creature it blocks', dmg(A12) === 2 && dmg(A13) === 2, `${dmg(A12)} ${dmg(A13)}`);

    // 13. one blocker on two attackers
    start(); let A14 = put(bear, 0), A15 = put(bear, 0), G1 = put(wall, 1);
    await attack(0, [A14, A15], 1); await block(G1, A14); await clickBlock(findInst(G1.uid)); await clickBlock(findInst(A15.uid)); await finish();
    ok('a creature blocking two attackers damages one of them (its full power) and takes both', (dmg(A14) + dmg(A15) === 2 || where(A14) !== 'battlefield' || where(A15) !== 'battlefield') && dmg(G1) === 4, `${dmg(A14)} ${dmg(A15)} G=${dmg(G1)} ${st()}`);

    // ---------- dividing damage among several blockers, as on Arena ----------
    window.__listTargets = false;
    const toDmg = async () => { for (let k = 0; k < 6 && $('#overlay').style.display !== 'flex'; k++) { await doAct('nextphase', G.active); await wait(100); } };
    const n = i => document.querySelector(`#ovBox [data-n="${i}"]`).textContent, plus = i => document.querySelector(`#ovBox button[data-i="${i}"][data-d="1"]`).click(), minus = i => document.querySelector(`#ovBox button[data-i="${i}"][data-d="-1"]`).click();
    {
    start(); const at = put(trampler, 0), d1 = put(bear, 1), d2 = put(bear, 1);
    await attack(0, [at], 1); await block(d1, at); await block(d2, at); await toDmg();
    ok('several blockers: each is shown with its damage, lethal first', !!document.querySelector('#ovBox .dmgRow') && n(0) === '2' && n(1) === '2' && $('#ovBox [data-over]').textContent === '2', $('#ovBox').textContent.replace(/\s+/g, ' '));
    minus(0); await wait(20);
    ok('…trample: nothing goes through until each has lethal', $('#dmgOk').disabled && /needs 2/.test($('#dmgHint').textContent), $('#dmgHint').textContent);
    plus(0); plus(0); await wait(20);
    ok('…more than lethal is allowed, the rest goes through', !$('#dmgOk').disabled && n(0) === '3' && $('#ovBox [data-over]').textContent === '1', `${n(0)} ${$('#ovBox [data-over]').textContent}`);
    $('#dmgOk').click(); await wait(200);
    ok('…and it is dealt that way, the blockers deal theirs', P(1).life === 39 && where(d1) === 'graveyard' && where(d2) === 'graveyard' && dmg(at) === 4, `life=${P(1).life} ${where(d1)} ${where(d2)} dmg=${dmg(at)}`);
    }
    {
    start(); const at = put(beast, 0), d1 = put(bear, 1), d2 = put(bear, 1);
    await attack(0, [at], 1); await block(d1, at); await block(d2, at); await toDmg();
    minus(1); await wait(20);
    ok('no trample: all of it has to be assigned', $('#dmgOk').disabled && /1 still to assign/.test($('#dmgHint').textContent), $('#dmgHint').textContent);
    plus(0); await wait(20); $('#dmgOk').click(); await wait(200);
    ok('…3 and 1: one blocker dies, the other survives with 1 damage', where(d1) === 'graveyard' && where(d2) === 'battlefield' && dmg(d2) === 1, `${where(d1)} ${where(d2)} ${dmg(d2)}`);
    }
    {
    // the scry window leaves nothing behind for the next window
    start(); const x1 = give(knight, 0, 'library'), x2 = give(watcher, 0, 'library'), y1 = give(twice, 0, 'library'), y2 = give(toucher, 0, 'library');
    const first = arrangeCards('two rows', [x1, x2], [{ label: 'Top' }, { label: 'Bottom' }]); await wait(80); $('#arrOk').click(); await first;
    const second = arrangeCards('one row', [y1, y2], [{ label: 'Top' }]); await wait(80);
    document.querySelector('#ovBox .arc').click(); await wait(60);
    ok('a second arranging window keeps its own cards', [...document.querySelectorAll('#ovBox .arc')].map(e => e.title).join(',') === 'Test Duelist,Test Asp', [...document.querySelectorAll('#ovBox .arc')].map(e => e.title).join(','));
    $('#arrOk').click(); await second;
    }
    window.__listTargets = true;

    // ---------- drag to attack, and a slip of the mouse moves nothing ----------
    {
    start(); G.phase = 'attack'; const m1 = put(bear, 0), m2 = put(bear, 0); render(); await wait(40);
    const life = document.querySelector('#table .oppLife[data-p="1"], #table [data-life="1"], #table [data-opp="1"]');
    const dropOn = async (y, target) => { const dt = new DataTransfer(), a = el(y); a.dispatchEvent(new DragEvent('dragstart', { bubbles: true, cancelable: true, dataTransfer: dt }));
      target.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: dt })); a.dispatchEvent(new DragEvent('dragend', { bubbles: true })); await wait(80); };
    await dropOn(m1, life);
    ok('drag my creature onto an opponent in the attack step: it attacks them', m1.atkP === 1 && P(0).z.battlefield.includes(m1), `${m1.atkP} ${P(0).z.battlefield.includes(m1)}`);
    const theirs = [...document.querySelectorAll('.drop[data-zone="battlefield"]')].find(d => d.closest('[data-p]').dataset.p === '1');
    G.phase = 'main1'; delete m1.atkP; render(); await wait(40);
    if (theirs) await dropOn(m2, theirs);
    ok('outside combat, dragging my creature to an opponent does not give it to them', !!theirs && P(0).z.battlefield.includes(m2) && !P(1).z.battlefield.includes(m2), `${P(0).z.battlefield.includes(m2)} ${toasts.slice(-1)}`);
    const gy = document.querySelector('[data-p="0"] .drop[data-zone="graveyard"], .drop[data-zone="graveyard"][data-p="0"]') || [...document.querySelectorAll('.drop[data-zone="graveyard"]')].find(d => d.closest('[data-p]').dataset.p === '0');
    if (gy) await dropOn(m2, gy);
    ok('…nor to the graveyard by hand, with changes by hand off', !!gy && where(m2) === 'battlefield', where(m2));
    }

    // ---------- online: the defender blocks on their own computer ----------
    let ROOM = null;
    roomPut = async (room, v, d) => { if (v !== ROOM.v) return { conflict: true, v: ROOM.v, data: JSON.parse(JSON.stringify(ROOM.data)) }; ROOM = { v: v + 1, data: JSON.parse(JSON.stringify(d)) }; return { ok: true, v: ROOM.v }; };
    roomGet = async (room, v) => (ROOM.v > v ? { v: ROOM.v, data: JSON.parse(JSON.stringify(ROOM.data)) } : { v: ROOM.v });
    getInfo = async () => (serverInfo = { lan: [], isHost: true, build: 'b1' });
    start(); const on1 = put(menacer, 0), on2 = put(bear, 1), on3 = put(beast, 1);
    put(pinger, 1); put(land, 1);      // an ability the defender could use and the mana for it: they pass before damage (with nothing they could do they are not asked)
    G.online = true; G.players[0].cid = 'c-ann'; G.players[1].cid = 'c-bob';
    ROOM = { v: 1, data: { lobby: { host: 'c-ann', life: 40, seats: [{ cid: 'c-ann', name: 'Ann' }, { cid: 'c-bob', name: 'Bob' }] }, game: packGame(G), gv: 1 } };
    netStart('ROOMBLK'); clearInterval(NET.timer);
    const seatIs = async cid => { await wait(250); NET.cid = cid; NET.v = ROOM.v; NET.data = JSON.parse(JSON.stringify(ROOM.data)); NET.gvSeen = -1; NET.dirty = false; selBlk = null; onRoomData(false); render(); await wait(60); };
    const F = y => findInst(y.uid).x;
    await seatIs('c-ann'); G.phase = 'attack'; G.active = 0; toggleAttack(F(on1), 0, 1); nextPhase(); await seatIs('c-bob');
    ok('online: the defender\'s screen is at the block step', phase() === 'block' && NET.me === 1, `${phase()} ${NET.me}`);
    el(F(on2)).click(); await wait(40); el(F(on1)).click(); await wait(40); el(F(on3)).click(); await wait(40); el(F(on1)).click(); await wait(40);
    await doAct('nextphase', 1); await seatIs('c-ann');
    ok('online: the blocks reach the attacker', F(on2).blk === on1.uid && F(on3).blk === on1.uid, `${F(on2).blk} ${F(on3).blk}`);
    await doAct('nextphase', 0); await seatIs('c-bob');
    el(F(on2)).click(); await wait(60);
    ok('online: after the attacker passed, a click leaves the block', F(on2).blk === on1.uid, `${F(on2).blk} ${toasts.slice(-1)}`);
    moveInst(on3.uid, 1, 'graveyard'); render();      // something removes one blocker before damage
    await doAct('nextphase', 1); await seatIs('c-ann'); dmgGoTick(); await wait(120);
    ok('online: damage is dealt on the attacker\'s screen', phase() === 'damage', `${phase()} ${toasts.slice(-2)}`);
    ok('…the remaining blocker deals its damage', (findInst(on1.uid) || {}).zone === 'battlefield' ? F(on1).dmg === 2 : true, `${(findInst(on1.uid) || {}).zone} ${F(on1).dmg}`);
    ok('…the menace attacker deals the player nothing', P(1).life === 40, P(1).life);
    NET.timer && clearInterval(NET.timer); NET = null;
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
