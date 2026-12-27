// Questions in a game are answered with their buttons (a click beside the box no longer cancels); a trigger's needed target can't be skipped;
// targets are chosen by clicking the glowing card or player on the table; Resolve all; the error log (watch.log) and Report a problem
//   bash run.sh tests110.js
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
    const zap = mk('Test Zapper', 'Instant', '{1}', 'Test Zapper deals 1 damage to any target.', '', 1);
    const all = [zap];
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
    // ---------- a click beside a question no longer answers it during a game
    start(); let gone = 0;
    overlay('<b>Test question</b><div class="row"><button id="tq">OK</button></div>'); onDismiss(() => gone++);
    $('#overlay').dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
    ok('in a game, a click beside a question leaves it open', $('#overlay').style.display === 'flex' && gone === 0);
    closeOverlay();
    ok('…its own buttons still close it', $('#overlay').style.display !== 'flex' && gone === 1);
    overlay('<b>Just looking</b>');
    $('#overlay').dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
    ok('…a box that only shows something still closes with a click beside it', $('#overlay').style.display !== 'flex');
    // ---------- a trigger's needed target can't be skipped; a spell's can be cancelled
    let seen = [];
    const pt0 = pickTarget; pickTarget = async (t, c, n, m) => { seen.push(!!m); return c[0]; };
    const src0 = put(bear, 0);
    await chooseTargets(effectProgram('~ deals 2 damage to any target.'), 0, src0, 'Test trigger', 0, {});
    await chooseTargets(effectProgram('~ deals 2 damage to any target.'), 0, src0, 'Test spell', 0, {}, true);
    ok('a trigger\'s target must be chosen (no Cancel); a spell being cast can still be cancelled', seen[0] === true && seen[1] === false, JSON.stringify(seen));
    pickTarget = pt0;
    let lastOpts = null; const po0 = pickOption; pickOption = async (t, o, op) => { lastOpts = op; return 0; };
    await listTarget('Test', [{ k: 'player', p: 1 }], undefined, true);
    ok('…in the list, the question has no Cancel either', lastOpts && lastOpts.must === true, JSON.stringify(lastOpts));
    pickOption = po0;
    // ---------- choosing a target on the table
    start(); const mine = put(bear, 0), theirs = put(beast, 1); render(); await wait(100);
    const cands = [{ k: 'perm', uid: theirs.uid, p: 1 }, { k: 'player', p: 1 }];
    let got = 'waiting'; boardTarget('Test Zapper: choose target for it', cands, undefined, true).then(v => got = v);
    await wait(50);
    ok('the target bar shows, with no Cancel for a target that must be chosen', !!$('#tgBar') && !$('#tgNo') && !!$('#tgList'), ($('#tgBar') || {}).textContent);
    ok('…what can be chosen lights up on the table', $(`#table .ci[data-uid="${theirs.uid}"]`).classList.contains('tgok') && !$(`#table .ci[data-uid="${mine.uid}"]`).classList.contains('tgok'));
    ok('…the game waits while it is being chosen', asking());
    $(`#table .ci[data-uid="${mine.uid}"]`).click(); await wait(30);
    ok('…a click on a card that can\'t be chosen does nothing but say so', got === 'waiting' && /can't be chosen/.test(toasts[toasts.length - 1] || ''), toasts.slice(-1));
    $(`#table .ci[data-uid="${theirs.uid}"]`).click(); await wait(30);
    ok('…a click on the glowing card chooses it', got && got.uid === theirs.uid && !$('#tgBar') && !asking(), JSON.stringify(got));
    got = 'waiting'; boardTarget('Test: choose a player', [{ k: 'player', p: 1 }], 'No target').then(v => got = v); await wait(50);
    const lifeEl = document.querySelector('#table .oppLife[data-p="1"] .lv') || document.querySelector('#table [data-life="1"]');
    ok('a player that can be chosen lights up (their life)', !!lifeEl && lifeEl.classList.contains('tgok'));
    lifeEl.click(); await wait(30);
    ok('…a click on their life chooses them', got && got.k === 'player' && got.p === 1, JSON.stringify(got));
    got = 'waiting'; boardTarget('Test: optional', cands, 'No target').then(v => got = v); await wait(50);
    ok('…"No target" is on the button beside the stack, not a second time in the bar', /No target/.test($('#nextBtn').textContent) && !$('#tgNone') && !!$('#tgNo'), $('#nextBtn').textContent);
    $('#nextBtn').click(); await wait(30);
    ok('"No target" chooses none', got === null);
    got = 'waiting'; boardTarget('Test: cancel', cands, 'No target').then(v => got = v); await wait(50);
    $('#tgNo').click(); await wait(30);
    ok('Cancel (while casting) backs out', got === TG_ABORT);
    got = 'waiting'; const po1 = pickOption; pickOption = async () => 1;
    boardTarget('Test: list', cands, undefined, true).then(v => got = v); await wait(50);
    $('#tgList').click(); await wait(50);
    ok('"Show as list" asks the old way', got && got.k === 'player' && got.p === 1, JSON.stringify(got));
    pickOption = po1;
    // ---------- Resolve all
    start(); tickBusy = gameKey(G); const zh = give(zap, 0); put(land, 0); const gain = put(bear, 0);
    pushAbility(gain, 0, 'You gain 1 life.', { kind: 'trig', ctx: {} }); pushAbility(gain, 0, 'You gain 1 life.', { kind: 'trig', ctx: {} }); G.passed = []; render(); await wait(100);
    ok('with things on the stack and priority, the Resolve all button shows', $('#resAllBtn').style.display !== 'none' && canRespond(0), `${$('#resAllBtn').style.display} ${canRespond(0)}`);
    tickBusy = false; await doAct2('resall');
    for (let k = 0; k < 40 && stackItems().length; k++) await wait(150);
    await wait(700);
    ok('…pressing it resolves the whole stack, though there was an instant to respond with', !stackItems().length && P(0).life === 42 && RESALL === null, `${stackItems().length} ${P(0).life} ${JSON.stringify(RESALL)}`);
    start(); tickBusy = gameKey(G); give(zap, 0); put(land, 0); const g2 = put(bear, 0), o2 = put(beast, 1);
    pushAbility(g2, 0, 'You gain 1 life.', { kind: 'trig', ctx: {} }); G.passed = []; render();
    const ra = await doAct2('resall'); pushAbility(o2, 1, 'You gain 1 life.', { kind: 'trig', ctx: {} });
    ok('…another player adding something stops it', ra && resAllFor(0) === false && RESALL === null && /Resolve all stopped/.test(toasts[toasts.length - 1] || ''), `${ra} prio ${prioSeat()} ${toasts.slice(-1)}`);
    tickBusy = false;
    // ---------- the error log
    ok('a game not served by a game server sends nothing (and does not break)', watchReport('log', 'test') === false);
    ok('the ☰ menu has Report a problem', !!document.querySelector('[data-act="report"]'));
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
