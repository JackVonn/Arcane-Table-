// Before your main phase the game stops for you only when something triggered from drawing a card (or the box 'Stop at upkeep + draw' is ticked);
// holding an instant or having a mana ability no longer stops it. The other player can still answer a trigger.
//   bash run.sh tests135.js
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
    const tre = mk('Treasure', 'Token Artifact — Treasure', '', '{T}, Sacrifice this artifact: Add one mana of any color.');
    const forest = mk('Forest', 'Basic Land — Forest', '', '({T}: Add {G}.)');
    const all = [tre, forest, bear, beast];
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
    const nb = () => $('#nextBtn');
    const seatAs = me => { if (me == null) { G.online = false; NET = null; return; } G.online = true; NET = { me, room: 'TEST', cid: 'tst', v: 0, data: null, busy: true, dirty: false }; };
    const press = async () => { nb().click(); await wait(80); await settle(); render(); await wait(30); };


    const until = async (fn, ms = 4000) => { for (let t = 0; t < ms && !fn(); t += 100) await wait(100); return !!fn(); };
    const mtn = mk('Mountain', 'Basic Land — Mountain', '', '({T}: Add {R}.)');
    const arena = mk('Test Arena', 'Enchantment', '{1}', 'At the beginning of your upkeep, you gain 1 life.');
    const scholar = mk('Test Scholar', 'Creature — Human Wizard', '{1}{U}', 'Whenever you draw a card, you gain 1 life.', '1/1', 2);
    const seer = mk('Test Seer', 'Creature — Human Wizard', '{1}{U}', 'Whenever an opponent draws a card, you gain 1 life.', '1/1', 2);
    // Ann ends her turn, so it becomes Bob's turn and he is at his upkeep
    const bobsTurn = async () => { $('#stopUD').checked = false; endTurn(); await wait(40); };
    const arm = p => { put(mtn, p); give(shock, p); };      // an untapped Mountain and a Shock in hand: something that could be cast at any time

    // ---------- 1. you hold an instant and have the mana: your upkeep and draw are still walked through ----------
    start(); arm(1); await bobsTurn();
    ok('Bob could cast something (so the game used to stop for him)', couldAct(1));
    ok('…his upkeep and draw go by, and it is his main phase', await until(() => phase() === 'main1' && G.active === 1), phase());
    ok('…he drew his card for the turn', hand(1) === 2, String(hand(1)));
    ok('…nothing is left on the stack', stackItems().length === 0);

    // ---------- 2. it is not only a stop for the one with an instant: a mana ability, an activated ability the same ----------
    start(); put(mtn, 1); put(tre, 1); await bobsTurn();
    ok('a Treasure and a land: still walks to the main phase', await until(() => phase() === 'main1' && G.active === 1), phase());

    // ---------- 3. something that triggers at the beginning of the upkeep does not stop you either ----------
    start(); arm(1); put(arena, 1); const lifeB = P(1).life; await bobsTurn();
    ok('an upkeep trigger resolves by itself even though Bob could answer it', await until(() => phase() === 'main1' && G.active === 1 && !stackItems().length), phase() + ' stack ' + stackItems().length);
    ok('…and it did its work', P(1).life === lifeB + 1, String(P(1).life - lifeB));

    // ---------- 4. something that triggers from drawing a card does stop you, when you could answer it ----------
    start(); arm(1); const sc = put(scholar, 1); const life4 = P(1).life; await bobsTurn();
    ok('the draw trigger is on the stack in the draw step', await until(() => phase() === 'draw' && stackItems().length === 1), phase() + ' stack ' + stackItems().length);
    ok('…it is marked as coming from a draw', !!(stackItems()[0] && stackItems()[0].x.abil && stackItems()[0].x.abil.fromDraw));
    await wait(1800);
    ok('…and the game waits there for Bob (nothing passes by itself)', phase() === 'draw' && stackItems().length === 1 && prioSeat() === 1, phase() + ' stack ' + stackItems().length + ' seat ' + prioSeat());
    passPriority(1); await wait(100);
    ok('…once Bob passes, it resolves and the turn goes on to the main phase', await until(() => phase() === 'main1' && !stackItems().length), phase() + ' stack ' + stackItems().length);
    ok('…and the trigger did its work', P(1).life === life4 + 1, String(P(1).life - life4));

    // ---------- 5. and when you could not answer it, nothing stops ----------
    start(); put(scholar, 1); const life5 = P(1).life; await bobsTurn();
    ok('nothing to answer with: the draw trigger resolves and it is the main phase', await until(() => phase() === 'main1' && !stackItems().length), phase() + ' stack ' + stackItems().length);
    ok('…the trigger did its work', P(1).life === life5 + 1, String(P(1).life - life5));

    // ---------- 6. the opponent's trigger from your draw: still a draw trigger ----------
    start(); arm(1); put(seer, 0); const life6 = P(0).life; await bobsTurn();
    ok('a trigger of the other player that comes from your draw stops you too', await until(() => phase() === 'draw' && stackItems().length === 1), phase() + ' stack ' + stackItems().length);
    passPriority(prioSeat()); await wait(100);
    ok('…and it goes on from there', await until(() => phase() === 'main1' && !stackItems().length && P(0).life === life6 + 1), phase() + ' life ' + (P(0).life - life6));

    // ---------- 7. the one tick box "Stop at upkeep + draw": it starts unticked, and ticking it (with the mouse) stops you in both steps ----------
    ok('at the start the box is not ticked', $('#stopUD').checked === false);
    ok('…and the browser is told not to bring a ticked box back after a reload', $('#stopUD').getAttribute('autocomplete') === 'off');
    const labels = [...document.querySelectorAll('#tside label')].map(l => l.textContent.trim());
    ok('the menu has one box for this (no "Auto untap + draw")', labels.filter(t => /upkeep|untap/i.test(t)).join('|') === 'Stop at upkeep + draw', labels.filter(t => /upkeep|untap/i.test(t)).join('|'));
    start(); arm(1); $('#stopUD').click(); ok('clicking the box ticks it', $('#stopUD').checked === true); endTurn(); await wait(40);
    await wait(2500);
    ok('with the box ticked the game waits in the upkeep', phase() === 'upkeep' && G.active === 1 && !stackItems().length, phase());
    await press();
    ok('…the next step button goes to the draw step (the card is drawn)', phase() === 'draw' && hand(1) === 2, phase() + ' hand ' + hand(1));
    await wait(2500);
    ok('…which it also waits in', phase() === 'draw' && G.active === 1, phase());
    await press();
    ok('…and one more press is the main phase', phase() === 'main1', phase());
    $('#stopUD').click(); ok('clicking again unticks it', $('#stopUD').checked === false);
    start(); arm(1); endTurn(); await wait(40);
    ok('unticked: the next turn goes straight to the main phase again', await until(() => phase() === 'main1' && G.active === 1), phase());
    // an untick in the middle of a wait lets the game go on
    start(); arm(1); $('#stopUD').click(); endTurn(); await wait(40); await wait(1200);
    ok('ticked again: it waits', phase() === 'upkeep');
    $('#stopUD').click();
    ok('…and unticking it while it waits lets it go on', await until(() => phase() === 'main1'), phase());

    // ---------- 8. the other player (not the one whose turn it is) can still answer a trigger ----------
    start(); arm(0); put(arena, 1); await bobsTurn();
    ok('Ann holds an instant: she gets to answer Bob\'s upkeep trigger', await until(() => phase() === 'upkeep' && stackItems().length === 1 && prioSeat() === 0), phase() + ' stack ' + stackItems().length + ' seat ' + prioSeat());
    await wait(1500);
    ok('…and the game waits for her', phase() === 'upkeep' && stackItems().length === 1 && prioSeat() === 0, phase() + ' seat ' + prioSeat());
    passPriority(0); await wait(100);
    ok('…once she passes, it goes on', await until(() => phase() === 'main1' && !stackItems().length), phase());

    // ---------- 9. a trigger of the other player in your upkeep: you are not stopped for it either (you could answer, but it is not from a draw) ----------
    const eachUpk = mk('Test Hourglass', 'Artifact', '{1}', 'At the beginning of each upkeep, you gain 1 life.');
    start(); arm(1); put(eachUpk, 0); const life9 = P(0).life; await bobsTurn();
    ok('Ann\'s upkeep trigger goes by with Bob holding an instant', await until(() => phase() === 'main1' && G.active === 1 && !stackItems().length), phase() + ' stack ' + stackItems().length);
    ok('…and it did its work', P(0).life === life9 + 1, String(P(0).life - life9));

    // ---------- 10. with "pass by yourself" unticked the game asks the people at the table, as it always did ----------
    start(); arm(1); put(arena, 1); $('#autoPass').checked = false; await bobsTurn();
    ok('with auto-pass off an upkeep trigger waits to be answered', await until(() => phase() === 'upkeep' && stackItems().length === 1 && prioSeat() >= 0), phase() + ' seat ' + prioSeat());
    await wait(1200);
    ok('…it is still waiting', phase() === 'upkeep' && stackItems().length === 1, phase());
    $('#autoPass').checked = true;
    ok('…and goes on after the box is ticked again', await until(() => phase() === 'main1' && !stackItems().length), phase());

  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
