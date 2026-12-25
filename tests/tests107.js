// An ability you could use stops auto-pass (a Treasure's mana too, when it would pay for something; mana alone does not, as in
// Arena); after the blocks the attacking player passes to damage, then each defending player who could cast or use something; Leave room by Start game for the host and at the bottom for the others; the internet link shows once it works, and a dropped link is said
//   bash run.sh tests107.js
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
    const all = [tre, forest, bear, beast, shock];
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

    // ---------- mana alone is no reason to stop; a Treasure whose mana would pay for something is ----------
    const armed = p => { give(shock, p); P(p).pool = { W: 0, U: 0, B: 0, R: 1, G: 0, C: 0 }; render(); };      // an instant and the mana for it
    start(); put(forest, 0);
    ok('lands alone: nothing to do', !couldAct(0));
    let t = put(tre, 0);
    ok('an untapped Treasure and nothing to spend its mana on: still nothing to do', !couldAct(0) && !canDoSomething(0));
    give(shock, 0);
    ok('…with an instant only the Treasure could pay for, there is something you could do', couldAct(0) && canDoSomething(0));
    t.tapped = true;
    ok('…not once it is tapped', !couldAct(0) && !canDoSomething(0));
    t.tapped = false;
    $('#autoStep').checked = true;
    G.phase = 'end'; render(); await wait(900);
    ok('auto-pass stops in the end step for an untapped Treasure that could pay for an instant', phase() === 'end' && G.active === 0, `${phase()} ${G.active}`);
    G.phase = 'main1'; render(); await wait(900);
    ok('…and in the main phase', phase() === 'main1', phase());
    moveInst(t.uid, 0, 'graveyard'); G.phase = 'end'; render(); await wait(900);
    ok('without it, auto-pass goes on', !(phase() === 'end' && G.active === 0), `${phase()} ${G.active}`);
    $('#autoStep').checked = false;
    start(); t = put(tre, 0); $('#autoPass').checked = true;
    ok('with something on the stack, a Treasure alone is no way to respond', !canRespond(0));
    give(shock, 0);
    ok('…with an instant it could pay for, it is', canRespond(0));
    t.tapped = true;
    ok('…a tapped one is not', !canRespond(0));

    // ---------- after the blocks, the attacking player passes to damage, then the defender ----------
    start(); let a = put(bear, 0), d = put(beast, 1);
    G.phase = 'attack'; toggleAttack(a, 0, 1); nextPhase(); await settle(); render();
    armed(1);                                                   // the defender could cast something: they pass before damage
    await press();
    ok('the defender is done blocking: the attacker\'s button deals damage', /Deal combat damage/.test(nb().textContent) && phase() === 'block', nb().textContent);
    seatAs(1); render();
    ok('…the defender waits for the attacker meanwhile', nb().disabled, nb().textContent);
    seatAs(0); render(); await press(); render();
    ok('the attacker passes: the attacker now waits for the defender', G.atkPass && nb().disabled && /Waiting for Bob to pass/.test(nb().textContent) && phase() === 'block' && P(1).life === 40, nb().textContent);
    ok('…online, the timer waits on the defender', (waitingOn() || {}).seat === 1 && waitingOn().kind === 'dmg', JSON.stringify(waitingOn()));
    seatAs(1); render();
    ok('…the defender\'s button says "Pass to damage"', !nb().disabled && /Pass to damage/.test(nb().textContent), nb().textContent);
    await press();
    ok('…pressing it on the defender\'s screen passes, and the attacker\'s screen deals the damage', (G.dmgOk || []).includes(1) && phase() === 'block');
    seatAs(null); await wait(700); await settle();
    ok('…combat damage', P(1).life === 38 && phase() !== 'block', `${P(1).life} ${phase()}`);
    ok('…and the log says who passed', G.log.some(e => /Ann passes to combat damage/.test(e.msg)) && G.log.some(e => /Bob passes to combat damage/.test(e.msg)));

    // a bot attacks: it passes by itself; the person defending passes when they could cast something, and is not asked otherwise
    start(); a = put(bear, 0); d = put(beast, 1); P(0).bot = true; G.viewHand = 1;
    G.phase = 'attack'; toggleAttack(a, 0, 1); nextPhase(); await settle(); render();
    blockDone(1); await wait(1500); await settle();
    ok('a bot attacks, the defender is done blocking and has nothing to cast: the damage comes by itself (the "Skip steps" box is unticked here)', P(1).life === 38 && phase() !== 'block' && !G.log.some(e => /passes to combat damage/.test(e.msg)), `${P(1).life} ${phase()}`);
    start(); a = put(bear, 0); d = put(beast, 1); P(0).bot = true; G.viewHand = 1;
    G.phase = 'attack'; toggleAttack(a, 0, 1); nextPhase(); await settle(); render();
    armed(1);
    blockDone(1); await wait(1500); render();
    ok('a bot attacking passes to damage by itself, then the defender has to pass', G.atkPass && phase() === 'block' && /Pass to damage/.test(nb().textContent) && !nb().disabled, `${phase()} ${nb().textContent}`);
    await press(); await wait(1200); await settle();
    ok('…then damage', P(1).life === 38, P(1).life);
    P(0).bot = false;

    // with no person defending (a bot does), nothing changes
    start(); a = put(bear, 0); d = put(beast, 1); P(1).bot = true;
    G.phase = 'attack'; toggleAttack(a, 0, 1); nextPhase(); await settle(); render();
    ok('against a bot, one press deals damage', /Deal combat damage/.test(nb().textContent), nb().textContent);
    delete d.blk; await press();
    ok('…straight away', phase() !== 'block', phase());
    P(1).bot = false;

    // ---------- Leave room: by Start game for the host, at the bottom for the others ----------
    G = null;
    const lob = { host: 'c1', life: 40, seats: [{ cid: 'c1', name: 'Ann', av: '', deckName: 'D1', count: 60, entries: [] }, { cid: 'c2', name: 'Bob', av: '', deckName: 'D2', count: 60, entries: [] }] };
    let sent = null;
    const realModify = netModify;
    netModify = async fn => { const dd = JSON.parse(JSON.stringify(NET.data)); fn(dd); sent = dd; return true; };
    NET = { room: 'TEST', base: '', cid: 'c1', v: 1, data: { lobby: JSON.parse(JSON.stringify(lob)), game: null }, me: -1, busy: true, dirty: false, timer: 0 };
    await renderLobby();
    ok('the host has Leave room right by Start game', !!$('#jLeave') && !!$('#jStart') && $('#jLeave').parentElement === $('#jStart').parentElement, $('#setup').innerHTML.slice(0, 100));
    yes = true; await $('#jLeave').onclick(); await wait(50);
    ok('…leaving hands the room to the next player', !!sent && sent.lobby.host === 'c2' && sent.lobby.seats.length === 1 && sent.lobby.seats[0].name === 'Bob' && !NET, JSON.stringify(sent && sent.lobby));
    NET = { room: 'TEST', base: '', cid: 'c2', v: 1, data: { lobby: JSON.parse(JSON.stringify(lob)), game: null }, me: -1, busy: true, dirty: false, timer: 0 };
    await renderLobby();
    const rows = [...$$('#setup .row')];
    ok('a guest has Leave room at the bottom', !!$('#jLeave') && rows[rows.length - 1].contains($('#jLeave')) && !$('#jStart'));
    await $('#jLeave').onclick(); await wait(50);
    ok('…and leaving takes their seat away', !!sent && sent.lobby.seats.length === 1 && sent.lobby.host === 'c1' && !NET);
    NET = { room: 'TEST', base: '', cid: 'c3', v: 1, data: { lobby: JSON.parse(JSON.stringify(lob)), game: null }, me: -1, busy: true, dirty: false, timer: 0 };
    await renderLobby();
    const rows2 = [...$$('#setup .row')];
    ok('someone who has not taken a seat yet has Leave room at the bottom too', !!$('#jBack') && /Leave room/.test($('#jBack').textContent) && rows2[rows2.length - 1].contains($('#jBack')));
    netLeave(); netModify = realModify;

    // ---------- the internet link shows only once Cloudflare has switched it on ----------
    G = null; toasts.length = 0;
    let INFO = { lan: [], public: 'https://some-new-words.trycloudflare.com', publicReady: false, isHost: true, hasTunnelProgram: true, build: 'b1' };
    const realInfo = getInfo; getInfo = async () => (serverInfo = INFO);
    NET = { room: 'WAIT01', base: '', cid: 'c1', v: 1, data: { lobby: JSON.parse(JSON.stringify(lob)), game: null }, me: -1, busy: true, dirty: false, timer: 0 };
    await renderLobby();
    ok('a link Cloudflare has not switched on yet is not shown', ![...$$('#setup input[readonly]')].some(i => /some-new-words/.test(i.value)) && !!$('#jLinkWait') && /still switching the link on/.test($('#jLinkWait').textContent), $('#setup').textContent.slice(0, 200));
    ok('…and the button to make one is not offered again meanwhile', !$('#jTunnel'));
    INFO = { ...INFO, publicReady: true }; await wait(4600);
    ok('once it works, it shows up by itself', [...$$('#setup input[readonly]')].some(i => i.value === 'https://some-new-words.trycloudflare.com/' + (location.pathname.replace(/^\//, '') || 'arcane-table.html') + '#room=WAIT01') && !$('#jLinkWait'), [...$$('#setup input[readonly]')].map(i => i.value).join(' | '));
    ok('…with a note that it works now', toasts.some(t => /internet link works now/.test(t)), toasts.join(' | '));
    INFO = { lan: [], public: 'https://older-server.trycloudflare.com', isHost: true };
    clearTimeout(linkWaitTimer); await renderLobby();
    ok('a game server that does not say whether the link works shows it as before', [...$$('#setup input[readonly]')].some(i => /older-server/.test(i.value)));
    clearTimeout(linkWaitTimer); getInfo = realInfo; serverInfo = null; netLeave();

    // ---------- when Cloudflare drops the link, the host is told ----------
    toasts.length = 0; serverInfo = null; linkSeen = null;
    const realInfo2 = getInfo; let INFO2 = { lan: [], public: 'https://live-link.trycloudflare.com', publicReady: true, linkDied: false, isHost: true };
    getInfo = async () => (serverInfo = INFO2);
    NET = { room: 'DROP01', base: '', cid: 'c1', v: 1, data: { lobby: JSON.parse(JSON.stringify(lob)), game: null }, me: -1, busy: true, dirty: false, timer: 0 };
    await linkTick(INFO2); await wait(100);
    INFO2 = { lan: [], public: null, publicReady: false, linkDied: true, isHost: true, hasTunnelProgram: true };
    await linkTick(INFO2); await wait(300);
    ok('in the room: a dropped link is said at once', toasts.some(t => /internet link stopped working/.test(t)) && !!$('#jLinkDied') && /Cloudflare dropped it/.test($('#jLinkDied').textContent) && !!$('#jTunnel'), toasts.join(' | '));
    ok('…and the dead link is no longer shown', ![...$$('#setup input[readonly]')].some(i => /live-link/.test(i.value)));
    // during a game
    start(); toasts.length = 0; G.online = true;
    NET = { me: 0, room: 'DROP01', base: '', cid: 'c1', v: 1, data: { lobby: JSON.parse(JSON.stringify(lob)) }, busy: true, dirty: false, timer: 0 };
    linkSeen = null; INFO2 = { lan: [], public: 'https://live-link.trycloudflare.com', publicReady: true, isHost: true };
    await linkTick(INFO2);
    INFO2 = { lan: [], public: null, publicReady: false, linkDied: true, isHost: true };
    await linkTick(INFO2);
    ok('during a game: a banner says the link stopped working, with a button for a new one', !!$('#linkBanner') && /stopped working/.test($('#linkBanner').textContent) && !!$('#lbNew'), ($('#linkBanner') || {}).textContent);
    ok('…and the log says so', G.log.some(e => /internet link stopped working/.test(e.msg)));
    INFO2 = { lan: [], public: 'https://new-link.trycloudflare.com', publicReady: false, isHost: true };
    await linkTick(INFO2);
    ok('…a new link Cloudflare has not switched on yet: it says it is coming', /Getting a new internet link/.test($('#linkBanner').textContent) && !$('#linkBanner input'));
    INFO2 = { ...INFO2, publicReady: true };
    await linkTick(INFO2);
    ok('…once it works, the banner shows it, ready to copy', !!$('#linkBanner input') && /new-link\.trycloudflare\.com\/.*#room=DROP01/.test($('#linkBanner input').value) && !!$('#lbCopy'), ($('#linkBanner input') || {}).value);
    $('#lbClose').click();
    ok('…and it can be closed', !$('#linkBanner'));
    getInfo = realInfo2; serverInfo = null; G.online = false; NET = null;
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
