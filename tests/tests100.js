// Nothing on the stack is resolved early or countered by hand: it resolves when every player has passed;
// Cancel while choosing targets means the spell or ability is not cast or used; and Leave game in the profile menu
//   bash run.sh tests100.js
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
    const upto = mk('Test Up To', 'Sorcery', '{B}', 'Destroy up to one target creature. You gain 3 life.', '', 1);
    const pinger = mk('Test Pinger', 'Creature — Wizard', '{R}', '{T}: Test Pinger deals 1 damage to any target.', '1/1', 1);
    const all = [land, bear, beast, relic, shock, upto, pinger];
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
    { const src = [...document.scripts].map(s => s.textContent).find(t => t.includes('function pickTarget(title, cands, noneLabel)'));      // the game's own target picker (the test header stands in for it)
      const i = src.indexOf('function pickTarget(title, cands, noneLabel)'), j = src.indexOf('\n}\n', i); (0, eval)(src.slice(i, j + 2)); }
    let a, c1, t1, lastAsk = '';
    const stackBtns = () => [...document.querySelectorAll('#stackBox [data-act]')].map(b => b.dataset.act);

    // ---------- the stack: no "Resolve now" or "Counter" with the rules engine on ----------
    start(); showTab('play'); $('#autoPass').checked = false; optPick = (t, o) => o.findIndex(l => /Bob/.test(l));
    t1 = give(shock, 0); mana(0, 'R'); await playAny(findInst(t1.uid)); await wait(60); render();
    ok('a spell you cast waits on the stack', stackItems().length === 1, stackItems().length);
    ok('with the rules engine on there is no "Resolve now" and no "Counter" for your own spell', !stackBtns().includes('resolve') && !stackBtns().includes('counter') && !/Resolve now|>Counter</.test($('#stackBox').innerHTML), stackBtns().join());
    ok('…passing priority is how it resolves: the next-step button passes it', $('#nextBtn').dataset.act === 'pass' && /Pass priority/.test($('#nextBtn').textContent) && !stackBtns().length, $('#nextBtn').textContent + ' :: ' + stackBtns().join());
    ok('…and there is no "Pass until end of turn"', !document.querySelector('[data-act="yield"]'));
    await settle(); await wait(60);
    ok('…and it resolved normally', P(1).life === 38 && stackItems().length === 0, `${P(1).life} ${stackItems().length}`);
    $('#autoPass').checked = true;

    // ---------- Cancel while choosing targets: the spell is not cast ----------
    start(); c1 = put(bear, 1); optPick = (t, o) => { lastAsk = t; return null; };
    t1 = give(shock, 0); await play(t1, 'R');
    ok('Cancel at a target: the spell stays in hand, nothing happens', where(t1) === 'hand' && stackItems().length === 0 && P(1).life === 40 && where(c1) === 'battlefield', `${where(t1)} ${P(1).life}`);
    ok('…the question says that Cancel means not casting it', /Cancel = don't cast it/.test(lastAsk), lastAsk);
    ok('…and it says it was not cast', toasts.some(t => /Test Shock was not cast/.test(t)), toasts.slice(-2).join(' | '));

    start(); c1 = put(bear, 1); optPick = (t, o) => { lastAsk = o.join(' | '); return o.length - 1; };
    t1 = give(upto, 0); await play(t1, 'B');
    ok('"up to one target": the choice offers "No target"', /No target/.test(lastAsk), lastAsk);
    ok('…"No target": it is cast with none, and the rest happens', where(t1) === 'graveyard' && where(c1) === 'battlefield' && P(0).life === 43, `${where(t1)} ${where(c1)} ${P(0).life}`);
    start(); c1 = put(bear, 1); optPick = () => null;
    t1 = give(upto, 0); await play(t1, 'B');
    ok('…Cancel: it is not cast at all', where(t1) === 'hand' && where(c1) === 'battlefield' && P(0).life === 40, `${where(t1)} ${where(c1)} ${P(0).life}`);
    start(); c1 = put(bear, 1); optPick = (t, o) => o.findIndex(l => /Grizzly Bears/.test(l));
    t1 = give(upto, 0); await play(t1, 'B');
    ok('…or a target is chosen as before', where(c1) === 'graveyard' && P(0).life === 43, `${where(c1)} ${P(0).life}`);

    // ---------- an ability: Cancel at its target, and it is not activated ----------
    start(); a = put(pinger, 0); optPick = () => null;
    await use(a, /deals 1 damage/, '');
    ok('Cancel at an ability\'s target: it is not used and the creature stays untapped', !a.tapped && stackItems().length === 0 && P(1).life === 40, `${a.tapped} ${P(1).life}`);
    optPick = (t, o) => { lastAsk = t + ' :: ' + o.join(' | '); return o.findIndex(l => /Bob/.test(l)); }; const ur = await use(a, /deals 1 damage/, '');
    ok('…and it still works when a target is chosen', a.tapped && P(1).life === 39, `${a.tapped} ${P(1).life} ${ur} ${lastAsk} ${G.log.slice(-3).map(e => e.msg).join(' | ')}`);
    optPick = 0;

    // ---------- the profile menu offers to leave the game ----------
    const prof0 = { list: PROF.list.slice(), cur: PROF.cur };
    PROF.list.push({ id: 'tst-prof', name: 'Ann', av: '🙂', stats: {} }); PROF.cur = 'tst-prof';
    start(); render(); profMenu();
    ok('during a game the profile menu has "Leave game"', !!$('#pmLeave') && /Leave game/.test($('#pmLeave').textContent), $('#ovBox') ? $('#ovBox').textContent.slice(0, 120) : 'no menu');
    yes = false; $('#pmLeave').click(); await wait(80);
    ok('…it asks first: No keeps the game going', !!G && !$('#pmLeave'), `${!!G}`);
    profMenu(); yes = true; $('#pmLeave').click(); await wait(120);
    ok('…Yes ends the game and goes back to the setup screen', !G && $('#setup').style.display !== 'none', `${!!G} ${$('#setup').style.display}`);
    profMenu();
    ok('outside a game there is no "Leave game"', !$('#pmLeave') && !!$('#pmEdit'), $('#ovBox') ? $('#ovBox').textContent.slice(0, 120) : '');
    closeOverlay(); PROF.list = prof0.list; PROF.cur = prof0.cur;
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
