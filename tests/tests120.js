// Busy flags belong to one game; a question from a game that is gone is dropped; a failed damage division does not freeze combat
//   bash run.sh tests120.js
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
    const all = [];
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
    // helpers for the combat part (the same as the combat tests use)
    const attack = async (ap, xs, def) => { G.active = ap; G.viewHand = 0; G.phase = 'attack'; for (const z of xs) toggleAttack(z, ap, def); render(); nextPhase(); render(); await wait(40); };
    const block = async (bb, aa) => { await clickBlock(findInst(bb.uid)); await clickBlock(findInst(aa.uid)); };
    const KEY = () => typeof gameKey === 'function' ? gameKey(G) : true;                                // (the old build had plain true/false flags)
    const HERE = f => typeof busyHere === 'function' ? busyHere(f) : !!f;
    const allOff = () => !HERE(resolving) && !HERE(tickBusy) && !HERE(assigning) && !HERE(discardBusy) && !HERE(mullBusy);
    const clear = () => { resolving = false; tickBusy = false; assigning = false; discardBusy = false; mullBusy = false; };
    const onStack = (c, p = 0) => { const z = give(c, p); moveInst(z.uid, p, 'stack'); G.passed = []; for (let i = 0; i < G.players.length; i++) G.passed.push(i); render(); return z; };

    // ---------- 1. something left waiting in an old game does not hold the next game still ----------
    start(); const oldKey = KEY();
    resolving = oldKey; tickBusy = oldKey; assigning = oldKey; discardBusy = oldKey; mullBusy = oldKey;
    ok('in the game where they were set, all five flags say busy', !allOff() && HERE(resolving) && HERE(tickBusy) && HERE(assigning) && HERE(discardBusy) && HERE(mullBusy));
    start();
    ok('a new game has an id of its own', typeof gameKey !== 'function' || (!!gameKey(G) && gameKey(G) !== oldKey), `${typeof gameKey === 'function' ? gameKey(G) : '-'} ${oldKey}`);
    ok('…and what was waiting in the old game says nothing about it', allOff(), `${resolving} ${tickBusy} ${assigning} ${discardBusy} ${mullBusy}`);
    x = onStack(relic);
    await priorityTick(); await settle(); await wait(60);
    ok('…so a spell on the new game\'s stack resolves by itself', where(x) === 'battlefield', where(x));
    clear();

    // ---------- 2. the same game stays busy, even when an online game is rebuilt from the room ----------
    start(); x = onStack(relic); tickBusy = KEY(); const k0 = KEY();
    await priorityTick(); await wait(60);
    ok('while a tick of this game is still busy, nothing is resolved a second time', where(x) === 'stack', where(x));
    G = unpackGame(JSON.parse(JSON.stringify(packGame(G)))); render();
    ok('an online game is a new object every time, but the same game: same id, still busy', KEY() === k0 && HERE(tickBusy), `${KEY()} ${k0} ${tickBusy}`);
    await priorityTick(); await wait(60);
    ok('…and it still waits', where(x) === 'stack', where(x));
    tickBusy = false; await priorityTick(); await settle(); await wait(60);
    ok('…until the tick has finished', where(x) === 'battlefield', where(x));
    clear();

    // ---------- 3. a question from a game that is gone goes with it ----------
    start(); let said = 'waiting';
    new Promise(res => { overlay('<b>Test question</b><button id="tq">OK</button>'); onDismiss(() => res('dismissed')); $('#tq').onclick = () => { closeOverlay(); res('answered'); }; }).then(v => { said = v; });
    ok('a question is stamped with the game that asked it', typeof gameKey !== 'function' || $('#overlay').dataset.game === gameKey(G), `${$('#overlay').dataset.game}`);
    G = unpackGame(JSON.parse(JSON.stringify(packGame(G)))); await priorityTick(); await wait(30);
    ok('…it stays open when the game is only rebuilt from the room', $('#overlay').style.display === 'flex' && said === 'waiting', `${$('#overlay').style.display} ${said}`);
    start(); await priorityTick(); await wait(30);
    ok('…but when another game takes the table it is taken away, unanswered', $('#overlay').style.display !== 'flex' && said === 'waiting', `${$('#overlay').style.display} ${said}`);
    start(); boardTarget('Test target', [{ k: 'player', p: 1 }]);
    ok('target mode is stamped with its game too', !!TGT && (typeof gameKey !== 'function' || TGT.game === gameKey(G)));
    start(); await priorityTick(); await wait(30);
    ok('…and ends with it', TGT === null, JSON.stringify(TGT && TGT.title));
    // a question with no game (the deck window, say) is left alone
    const stray = G; G = null; overlay('<b>Test deck question</b>'); const sg = $('#overlay').dataset.game;
    start(); await priorityTick(); await wait(30);
    ok('a question asked with no game on the table is not taken away when a game starts', $('#overlay').style.display === 'flex' && !sg, `${$('#overlay').style.display} "${sg}"`);
    closeOverlay();

    // ---------- 4. a failure while dividing combat damage does not leave the combat stuck ----------
    const askAssign0 = askAssign; askAssign = async () => { throw new Error('test: dividing the damage broke'); };
    start(); const a1 = put(beast, 0), b1 = put(bear, 1), b2 = put(bear, 1);
    await attack(0, [a1], 1); await block(b1, a1); await block(b2, a1);
    for (let k = 0; k < 8 && phase() !== 'damage'; k++) { await doAct('nextphase', G.active); await wait(80); }
    ok('the combat goes on to damage', phase() === 'damage', phase());
    ok('…the damage is dealt (automatic split)', (findInst(b1.uid) || { zone: 'graveyard' }).zone === 'graveyard', where(b1));
    ok('…and nothing is left "being divided"', !HERE(assigning), `${assigning}`);
    askAssign = askAssign0;
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
