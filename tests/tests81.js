// Mana of the chosen color, two mana of different colors, Bloom Tender and Three Tree City;
// additional costs that are one of two things (Demand Answers, Bitter Triumph) or X life (Toxic Deluge).
//   bash run.sh tests81.js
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
    const island = mk('Island', 'Basic Land — Island', '', '({T}: Add {U}.)');
    const elf = mk('Test Elf', 'Creature — Elf Druid', '{G}', '', '1/1', 1);
    const wurm = mk('Test Wurm', 'Creature — Wurm', '{4}{G}{G}', 'Trample', '6/6', 6);
    const drake = mk('Test Drake', 'Creature — Drake', '{2}{U}', 'Flying', '2/2', 3);
    const mox = mk('Test Mox', 'Artifact', '{0}', '{T}: Add {C}.', '', 0);
    const bolt = mk('Test Bolt', 'Instant', '{R}', 'Test Bolt deals 3 damage to any target.', '', 1);
    const counterspell = mk('Test Counter', 'Instant', '{U}{U}', 'Counter target spell.', '', 2);
    const heart = mk('Test Heart', 'Snow Artifact', '{2}', 'This artifact enters tapped.\nAs this artifact enters, choose a color.\n{T}: Add one mana of the chosen color.', '', 2);
    const thriving = mk('Test Grove', 'Land', '', 'This land enters tapped. As it enters, choose a color other than green.\n{T}: Add {G} or one mana of the chosen color.');
    const vessel = mk('Test Vessel', 'Artifact', '{4}', 'This artifact enters tapped.\n{T}: Add two mana of different colors.', '', 4);
    const tender = mk('Test Tender', 'Creature — Elf Druid', '{1}{G}', '{T}: For each color among permanents you control, add one mana of that color.', '1/1', 2);
    const city = mk('Test City', 'Legendary Land', '', 'As this land enters, choose a creature type.\n{T}: Add {C}.\n{2}, {T}: Choose a color. Add an amount of mana of that color equal to the number of creatures you control of the chosen type.');
    const deluge = mk('Test Deluge', 'Sorcery', '{2}{B}', 'As an additional cost to cast this spell, pay X life.\nAll creatures get -X/-X until end of turn.', '', 3);
    const answers = mk('Test Answers', 'Instant', '{1}{R}', 'As an additional cost to cast this spell, sacrifice an artifact or discard a card.\nDraw two cards.', '', 2);
    const triumph = mk('Test Triumph', 'Instant', '{1}{B}', 'As an additional cost to cast this spell, discard a card or pay 3 life.\nDestroy target creature or planeswalker.', '', 2);
    const all = [land, bear, beast, relic, shock, island, elf, wurm, drake, mox, bolt, counterspell, heart, thriving, vessel, tender, city, deluge, answers, triumph];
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
    const names = (p, zone) => P(p).z[zone].map(q => q.card.name);
    const man = t => effectProgram(t).steps.filter(st => st.op === 'manual').map(st => st.text).join(' | ');
    const manC = c => /Instant|Sorcery/.test(c.type) ? man(c.text.replace(/\([^)]*\)/g, '').split(c.name).join('~')) : [...abilitiesOf(c).map(z => man(z.effect || '')), ...trigLines(c).map(l => { const m = l.match(/^(?:when(?:ever)?|at) [^,]+, (.+)$/i); return m ? man(m[1]) : ''; })].filter(Boolean).join(' | ');
    const said = re => G.log.some(e => re.test(e.msg));
    const tail = (n = 6) => G.log.slice(-n).map(e => e.msg).join(' | ');
    const choose = re => { optPick = (t2, opts) => { const i = opts.findIndex(o => re.test(o)); return i < 0 ? 0 : i; }; };
    const offered = re => asked.filter(q => re.test(q)).join(' ## ');
    const pool = p => { const po = poolOf(P(p)); return Object.keys(po).filter(k => po[k]).map(k => k + po[k]).join(''); };
    const can = (p, cost) => !!planPayment(p, parseCost(cost));
    let a, t, n0, g1, g2, g3, z;

    for (const c of [heart, thriving, vessel, tender, city, deluge, answers, triumph]) ok(`${c.name}: nothing is left to the players`, !manC(c) && !unread(c), manC(c) + ' / ' + unread(c));

    // ---------- mana of the chosen color ----------
    start(); a = put(heart, 0, { chosenCol: 'red' }); asked = []; P(0).pool = null;
    ok('Coldsteel Heart with red chosen: it can pay for {R}, not for {U}', can(0, '{R}') && !can(0, '{U}') && manaReady(0)[0] === 1, `${can(0, '{R}')} ${can(0, '{U}')} ${manaReady(0)}`);
    await tapForMana(a, 0);
    ok('…tapped, it adds red mana without asking', pool(0) === 'R1' && a.tapped === true && !asked.length, `${pool(0)} ${a.tapped} ${asked.join(' ## ')}`);
    start(); x = give(heart, 0); choose(/Blue/); asked = []; await play(x, 'CC'); await wait(60);
    ok('…played from hand: a color is asked for as it enters', where(x) === 'battlefield' && x.chosenCol === 'blue' && /choose a color/.test(offered(/color/)), `${where(x)} ${x.chosenCol} ${asked.join(' ## ')}`);
    x.tapped = false; P(0).pool = null; await tapForMana(x, 0);
    ok('…and that is the mana it makes', pool(0) === 'U1', pool(0));
    optPick = 0;
    start(); a = put(thriving, 0, { chosenCol: 'blue' }); P(0).pool = null; asked = [];
    ok('a Thriving land: green or the chosen color', can(0, '{G}') && can(0, '{U}') && !can(0, '{R}'), `${can(0, '{G}')} ${can(0, '{U}')} ${can(0, '{R}')}`);
    choose(/\{U\}/); await tapForMana(a, 0); optPick = 0;
    ok('…the player picks between the two', pool(0) === 'U1' && /tap for/.test(offered(/tap for/)) && asked.length === 1 && asked[0].split(' | ').length === 2, `${pool(0)} ${asked.join(' ## ')}`);
    start(); a = put(vessel, 0); P(0).pool = null; asked = []; choose(/\{U\}\{R\}/); await tapForMana(a, 0); optPick = 0;
    ok('"Add two mana of different colors": one of the ten pairs', pool(0) === 'U1R1' && asked[0].split(' | ').length === 10, `${pool(0)} ${asked.join(' ## ')}`);
    ok('…it can pay {W}{B} but not {W}{W}', (() => { a.tapped = false; P(0).pool = null; return can(0, '{W}{B}') && !can(0, '{W}{W}'); })(), `${can(0, '{W}{B}')} ${can(0, '{W}{W}')}`);

    // ---------- Bloom Tender, Three Tree City ----------
    start(); a = put(tender, 0); put(drake, 0); put(mox, 0); await use(a, /each color/, '');
    ok('Bloom Tender: one mana for each color among your permanents (green and blue here)', a.tapped === true && said(/adds \{U\}\{G\}/), `${a.tapped} ${tail()}`);
    start(); a = put(city, 0, { chosen: 'Elf' }); put(elf, 0); put(elf, 0); put(drake, 0); put(elf, 1); choose(/\{B\}|Black/i); await use(a, /Choose a color/, 'CC'); optPick = 0;
    ok('Three Tree City: mana of one color for each creature of the chosen type you control', said(/adds \{B\}\{B\}$/) || said(/adds \{B\}\{B\}(?!\{)/), `${tail()} ${asked.join(' ## ')}`);

    // ---------- "pay X life" ----------
    start(); a = put(bear, 1); b = put(wurm, 1); g1 = put(elf, 0); x = give(deluge, 0); text = '3'; l = P(0).life; await play(x, 'BCC'); text = '0';
    ok('Toxic Deluge with X = 3: 3 life, and every creature gets -3/-3', P(0).life === l - 3 && where(a) === 'graveyard' && where(g1) === 'graveyard' && where(b) === 'battlefield' && pt(b, 1).join('/') === '3/3', `${P(0).life - l} ${where(a)} ${where(g1)} ${where(b)} ${tail()}`);
    start(); a = put(bear, 1); x = give(deluge, 0); text = '50'; l = P(0).life; toasts = []; await play(x, 'BCC'); text = '0';
    ok('…more life than there is can\'t be paid', where(x) === 'hand' && P(0).life === l && toasts.some(q => /can't pay 50 life/.test(q)), `${where(x)} ${P(0).life - l} ${toasts.join(' | ')}`);
    start(); a = put(bear, 1); x = give(deluge, 0); text = '0'; l = P(0).life; await play(x, 'BCC');
    ok('…X = 0 is allowed and does nothing', where(x) === 'graveyard' && P(0).life === l && where(a) === 'battlefield', `${where(x)} ${P(0).life - l} ${where(a)}`);

    // ---------- one of two additional costs ----------
    start(); lib(0); a = put(mox, 0); g1 = give(bolt, 0); x = give(answers, 0); asked = []; choose(/Sacrifice an artifact/); n0 = hand(0); await play(x, 'RC'); optPick = 0;
    ok('Demand Answers: the artifact is sacrificed, the card in hand is kept', where(a) === 'graveyard' && where(g1) === 'hand' && hand(0) === n0 - 1 + 2 && /additional cost — which/.test(offered(/additional cost/)), `${where(a)} ${where(g1)} hand ${hand(0) - n0} ${asked.join(' ## ')} ${tail()}`);
    start(); lib(0); a = put(mox, 0); g1 = give(bolt, 0); x = give(answers, 0); choose(/Discard a card/); n0 = hand(0); await play(x, 'RC'); optPick = 0;
    ok('…or a card is discarded and the artifact stays', where(a) === 'battlefield' && where(g1) === 'graveyard' && hand(0) === n0 - 2 + 2, `${where(a)} ${where(g1)} hand ${hand(0) - n0} ${tail()}`);
    start(); lib(0); g1 = give(bolt, 0); x = give(answers, 0); asked = []; n0 = hand(0); await play(x, 'RC');
    ok('…with no artifact there is nothing to ask: the card is discarded', where(g1) === 'graveyard' && hand(0) === n0 && !/additional cost — which/.test(asked.join(' ')), `${where(g1)} hand ${hand(0) - n0} ${asked.join(' ## ')}`);
    start(); lib(0); x = give(answers, 0); toasts = []; await play(x, 'RC');
    ok('…with neither, it can\'t be cast', where(x) === 'hand' && toasts.some(q => /can neither/.test(q)), `${where(x)} ${toasts.join(' | ')}`);
    start(); a = put(bear, 1); g1 = give(bolt, 0); x = give(triumph, 0); want = [{ uid: a.uid }]; choose(/Pay 3 life/); l = P(0).life; await play(x, 'BC'); optPick = 0;
    ok('Bitter Triumph: 3 life is paid, the card is kept', P(0).life === l - 3 && where(g1) === 'hand' && where(a) === 'graveyard', `${P(0).life - l} ${where(g1)} ${where(a)} ${tail()}`);
    start(); a = put(bear, 1); g1 = give(bolt, 0); x = give(triumph, 0); want = [{ uid: a.uid }]; choose(/Discard a card/); l = P(0).life; await play(x, 'BC'); optPick = 0;
    ok('…or a card is discarded', P(0).life === l && where(g1) === 'graveyard' && where(a) === 'graveyard', `${P(0).life - l} ${where(g1)} ${where(a)}`);
    start(); a = put(bear, 1); x = give(triumph, 0); want = [{ uid: a.uid }]; P(0).life = 2; toasts = []; await play(x, 'BC');
    ok('…with no other card and 2 life, it can\'t be cast', where(x) === 'hand' && where(a) === 'battlefield', `${where(x)} ${where(a)} ${toasts.join(' | ')}`);
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
