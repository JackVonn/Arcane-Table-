// Looking at the top cards of a library: take some, put the rest away.
//   bash run.sh tests76.js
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
    const forest = mk('Forest', 'Basic Land — Forest', '', '({T}: Add {G}.)');
    const elf = mk('Test Elf', 'Creature — Elf Druid', '{G}', '{T}: Add {G}.', '1/1', 1);
    const wurm = mk('Test Wurm', 'Creature — Wurm', '{4}{G}{G}', 'Trample', '6/6', 6);
    const bolt = mk('Test Bolt', 'Instant', '{R}', 'Test Bolt deals 3 damage to any target.', '', 1);
    const planning = mk('Test Planning', 'Sorcery', '{1}{U}', 'Look at the top three cards of your library. Put one of them into your hand and the rest into your graveyard.', '', 2);
    const sleight = mk('Test Sleight', 'Sorcery', '{U}', 'Look at the top two cards of your library. Put one of them into your hand and the other on the bottom of your library.', '', 1);
    const stock = mk('Test Stock Up', 'Sorcery', '{2}{U}', 'Look at the top five cards of your library. Put two of them into your hand and the rest on the bottom of your library in any order.', '', 3);
    const mulch = mk('Test Mulch', 'Sorcery', '{1}{G}', 'Reveal the top four cards of your library. Put all land cards revealed this way into your hand and the rest into your graveyard.', '', 2);
    const kiora = mk('Test Kiora Dig', 'Sorcery', '{2}{G}', 'Look at the top four cards of your library. You may put a creature card and/or a land card from among them into your hand. Put the rest into your graveyard.', '', 3);
    const coco = mk('Test Company', 'Instant', '{3}{G}', 'Look at the top six cards of your library. Put up to two creature cards with mana value 3 or less from among them onto the battlefield. Put the rest on the bottom of your library in any order.', '', 4);
    const domri = mk('Test Domri Dig', 'Sorcery', '{2}{G}', 'Look at the top four cards of your library. You may reveal up to two creature cards from among them and put them into your hand. Put the rest on the bottom of your library in a random order.', '', 3);
    const scout = mk('Test Scout', 'Sorcery', '{1}{G}', 'Look at the top five cards of your library. You may put a creature or land card from among them into your hand. Put the rest into your graveyard.', '', 2);
    const tower = mk('Test Geist', 'Creature — Spirit', '{3}{U}', 'Flying\nWhen this creature enters, look at the top two cards of your library. Put one of them into your hand and the other into your graveyard.', '2/2', 4);
    const orb = mk('Test Orb', 'Sorcery', '{4}', 'Look at the top four cards of your library. Put two of them into your hand and the rest into your graveyard. You lose 2 life.', '', 4);
    const ignis = mk('Test Ignis', 'Sorcery', '{1}{G}', 'Look at the top six cards of your library. You may put a land card from among them onto the battlefield tapped. Put the rest on the bottom of your library in a random order.', '', 2);
    const odd = mk('Test Odd Dig', 'Sorcery', '{1}{U}', 'Look at the top three cards of your library. You may reveal a card that shares a name with a card in your graveyard from among them and put it into your hand. Put the rest on the bottom of your library in any order.', '', 2);
    const all = [land, bear, beast, relic, shock, forest, elf, wurm, bolt, planning, sleight, stock, mulch, kiora, coco, domri, scout, tower, orb, ignis, odd];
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
    const top = (p, cs) => { for (const c of cs.slice().reverse()) give(c, p, 'library'); };      // cs[0] ends up on top
    const man = c => effectProgram(c.text).steps.filter(st => st.op === 'manual').map(st => st.text).join(' | ');
    let picked = [], seenTitles = [];
    pickCards = async (t, items, o) => { seenTitles.push(String(t)); const want2 = picked.length ? picked : items.slice(0, (o && o.need) || 0).map(i => i.card.name); const out2 = []; for (const nm of want2) { const it = items.find(i => i.card.name === nm && !out2.includes(i.uid)); if (it) out2.push(it.uid); } return out2; };
    // the older wordings are asked with a list (one card) or tick boxes (several): answered by name too
    const hasName = lb => picked.some(nm => lb.includes('>' + nm + '<'));
    pickOption = async (t, opts) => { seenTitles.push(String(t)); const i = opts.findIndex(hasName), none = opts.findIndex(o => />None</.test(o)); return i >= 0 ? i : none >= 0 ? none : 0; };
    pickMany = async (t, labels, checked) => { seenTitles.push(String(t)); const ix = labels.map((lb, i) => hasName(lb) ? i : -1).filter(i => i >= 0); return ix.length || !picked.length && !(checked || []).some(Boolean) ? ix : picked.length ? ix : checked.map((c, i) => c ? i : -1).filter(i => i >= 0); };
    let t, n0;

    for (const c of [planning, sleight, stock, mulch, kiora, coco, domri, scout, orb, ignis]) ok(`${c.name}: nothing is left to the players`, !man(c), man(c));
    ok('a kind of card the game can\'t tell is still left to the players', /shares a name/.test(man(odd)), man(odd));
    ok('Tower Geist\'s trigger is understood', !effectProgram('Look at the top two cards of your library. Put one of them into your hand and the other into your graveyard.').steps.some(st => st.op === 'manual'));

    start(); lib(0); top(0, [bear, bolt, forest]); picked = ['Test Bolt']; await cast(planning, 0, 'UC');
    ok('Strategic Planning: one into the hand, the rest into the graveyard', names(0, 'hand').join() === 'Test Bolt' && names(0, 'graveyard').filter(nm => nm !== 'Test Planning').sort().join() === 'Forest,Grizzly Bears', `${names(0, 'hand')} / ${names(0, 'graveyard')}`);
    ok('…the log does not name the card that was only looked at', !G.log.some(e => /looks at the top 3/.test(e.msg) && /Test Bolt/.test(e.msg)), G.log.filter(e => /looks at/.test(e.msg)).map(e => e.msg).join('|'));
    start(); lib(0); top(0, [bear, bolt]); picked = ['Grizzly Bears']; n0 = P(0).z.library.length; await cast(sleight, 0, 'U');
    ok('Sleight of Hand: one into the hand, the other on the bottom', names(0, 'hand').join() === 'Grizzly Bears' && P(0).z.library[P(0).z.library.length - 1].card.name === 'Test Bolt' && P(0).z.library.length === n0 - 1, `${names(0, 'hand')} bottom ${P(0).z.library[P(0).z.library.length - 1].card.name}`);
    start(); lib(0); top(0, [bear, bolt, forest, wurm, elf]); picked = ['Test Wurm', 'Test Bolt']; await cast(stock, 0, 'UCC');
    ok('Stock Up: two of five into the hand, three on the bottom', names(0, 'hand').sort().join() === 'Test Bolt,Test Wurm' && P(0).z.library.slice(-3).map(q => q.card.name).sort().join() === 'Forest,Grizzly Bears,Test Elf', `${names(0, 'hand')} / ${P(0).z.library.slice(-3).map(q => q.card.name)}`);
    start(); lib(0); top(0, [bear, bolt]); picked = []; await cast(stock, 0, 'UCC');
    ok('…a player who picks nothing still takes two (it is not optional)', hand(0) === 2, hand(0));
    start(); lib(0); top(0, [forest, bear, land, bolt]); picked = []; await cast(mulch, 0, 'GC');
    ok('Mulch: every land revealed into the hand, the rest into the graveyard', names(0, 'hand').sort().join() === 'Forest,Wastes' && names(0, 'graveyard').filter(nm => nm !== 'Test Mulch').sort().join() === 'Grizzly Bears,Test Bolt', `${names(0, 'hand')} / ${names(0, 'graveyard')}`);
    ok('…and what was revealed is named in the log', G.log.some(e => /reveals Forest, Grizzly Bears, Wastes, Test Bolt/.test(e.msg)), G.log.slice(-6).map(e => e.msg).join('|'));
    start(); lib(0); top(0, [bolt, bear, forest, wurm]); picked = ['Test Wurm']; seenTitles = []; { let k = 0; const pc0 = pickCards; pickCards = async (t2, items, o) => { seenTitles.push(String(t2)); k++; const nm = k === 1 ? 'Test Wurm' : 'Forest'; const it = items.find(i => i.card.name === nm); return it ? [it.uid] : []; }; await cast(kiora, 0, 'GCC'); pickCards = pc0; }
    ok('"a creature card and/or a land card": one of each', names(0, 'hand').sort().join() === 'Forest,Test Wurm' && names(0, 'graveyard').filter(nm => nm !== 'Test Kiora Dig').sort().join() === 'Grizzly Bears,Test Bolt', `${names(0, 'hand')} / ${names(0, 'graveyard')} / ${seenTitles.join(' ## ')}`);
    start(); lib(0); top(0, [wurm, bear, elf, bolt, beast, forest]); picked = ['Grizzly Bears', 'Test Elf']; seenTitles = []; await cast(coco, 0, 'GCCC');
    ok('Collected Company: up to two creatures with mana value 3 or less onto the battlefield', names(0, 'battlefield').sort().join() === 'Grizzly Bears,Test Elf' && hand(0) === 0, `${names(0, 'battlefield')} hand ${hand(0)}`);
    ok('…a six-mana Wurm is not offered', seenTitles.length === 1 && !/Wurm.*to put/.test(seenTitles[0].split('. Choose')[1] || ''), seenTitles.join(' ## '));
    start(); lib(0); top(0, [wurm, beast, bolt, bolt, bolt, bolt]); picked = []; await cast(coco, 0, 'GCCC');
    ok('…and with nothing small enough nothing comes out', names(0, 'battlefield').length === 0, names(0, 'battlefield').join());
    start(); lib(0); top(0, [wurm, bear, bolt, elf]); picked = ['Test Wurm', 'Test Elf']; await cast(domri, 0, 'GCC');
    ok('"up to two creature cards … into your hand"', names(0, 'hand').sort().join() === 'Test Elf,Test Wurm', names(0, 'hand').join());
    start(); lib(0); top(0, [wurm, bear, bolt, elf]); picked = ['Test Bolt']; await cast(domri, 0, 'GCC');
    ok('…a card of another kind can\'t be taken', hand(0) === 0, names(0, 'hand').join());
    start(); lib(0); top(0, [bolt, bolt, forest, bear, relic]); picked = ['Forest']; await cast(scout, 0, 'GC');
    ok('"a creature or land card": one, the rest into the graveyard', names(0, 'hand').join() === 'Forest' && names(0, 'graveyard').length === 5, `${names(0, 'hand')} / ${names(0, 'graveyard')}`);
    start(); lib(0); top(0, [bolt, bear]); picked = ['Test Bolt']; x = give(tower, 0); await play(x, 'UCCC'); await settle();
    ok('Tower Geist: as an enters trigger', names(0, 'hand').join() === 'Test Bolt' && names(0, 'graveyard').join() === 'Grizzly Bears', `${names(0, 'hand')} / ${names(0, 'graveyard')}`);
    start(); lib(0); top(0, [bolt, bear, forest, wurm]); picked = ['Test Bolt', 'Test Wurm']; l = P(0).life; await cast(orb, 0, 'CCCC');
    ok('…and what the card says after it still happens', names(0, 'hand').sort().join() === 'Test Bolt,Test Wurm' && P(0).life === l - 2, `${names(0, 'hand')} ${P(0).life - l}`);
    start(); lib(0); top(0, [bolt, bear, forest, wurm, bolt, bolt]); picked = ['Forest']; await cast(ignis, 0, 'GC');
    y = P(0).z.battlefield.find(q => q.card.name === 'Forest');
    ok('"You may put a land card from among them onto the battlefield tapped"', !!y && y.tapped === true, y ? String(y.tapped) : 'not there');
    start(); P(0).z.library.length = 0; top(0, [bolt]); picked = ['Test Bolt']; await cast(planning, 0, 'UC');
    ok('a library with fewer cards than it says: what is there', names(0, 'hand').join() === 'Test Bolt' && P(0).z.library.length === 0, `${names(0, 'hand')} ${P(0).z.library.length}`);
    start(); P(0).bot = true; lib(0); top(0, [bolt, bear, forest]); x = give(planning, 0); mana(0, 'UC'); await playCard(findInst(x.uid)); await settle();
    ok('a bot takes one by itself', hand(0) === 1 && names(0, 'graveyard').length === 3, `${hand(0)} ${names(0, 'graveyard')}`);
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
