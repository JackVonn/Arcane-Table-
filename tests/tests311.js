// Smaller things on the play screen: a slim header during a match, pile names that are not cut short, a game menu in
// sections with nothing under the Chat button, wording that does not name another game, and the right count of built-in decks.
// Run with:  bash run.sh tests311.js
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const mk = (name, type, mana, text, pt, loy) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: 0, type, text: text || '', pt: pt || '', loy: loy || '', img: '', sm: '', back: '' });
    const forest = mk('Forest', 'Basic Land — Forest', '', '({T}: Add {G}.)');
    const bear = mk('Test Bear', 'Creature — Bear', '{1}{G}', '', '2/2');
    const sip = mk('Test Sip', 'Instant', '{G}', 'You gain 2 life.');
    const spark = mk('Test Spark', 'Instant', '{G}', 'Test Spark deals 3 damage to any target.');
    Cards.add([forest, bear, sip, spark]);
    showTab('play'); await wait(200);
    const P = i => G.players[i];
    const start = (n = 2, bots = []) => {
      ACT = null;
      G = buildGame(['P0', 'P1', 'P2', 'P3'].slice(0, n).map((name, i) => ({ name, bot: bots.includes(i), entries: [{ card: forest, n: 60, cmdr: false }] })), 20, false);
      G.mull = {}; mullBusy = false; gateFor = 0; G.revealed = true; G.rules = true; G.active = 0; G.phase = 'main1'; G.draws = null; G.online = false; NET = null; G.viewHand = 0;
      G.players.forEach(pl => { pl.z.hand.length = 0; });
      $('#autoStep').checked = false; $('#autoPass').checked = false; $('#byHand').checked = false;
      render();
    };
    const put = (c, p = 0, o = {}) => { const y = inst(c, p); y.sick = false; Object.assign(y, o); P(p).z.battlefield.push(y); return y; };
    const give = (c, p = 0, zone = 'hand') => { const y = inst(c, p); P(p).z[zone].push(y); return y; };
    const onStack = (c, p) => { const s = inst(c, p); P(p).z.stack.push(s); (G.stk = G.stk || []).push(s.uid); return s; };
    const R = e => (typeof e === 'string' ? $(e) : e).getBoundingClientRect();
    const hit = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
    const vis = e => { const r = R(e); return r.width > 0 && r.height > 0; };
    const all = q => [...document.querySelectorAll(q)];

    { const st = document.createElement('style'); st.textContent = '#boards,#boards *:not(.ci){transition:none!important}';      /* (cards keep their own transitions: the page must not need them switched off to fit a board) */ document.head.appendChild(st); }      // the table is measured where it comes to rest
    const size = async (w, h) => { document.documentElement.style.width = w + 'px'; document.documentElement.style.height = h + 'px'; render(); await wait(450); };
    const mid = els => (Math.min(...els.map(e => R(e).left)) + Math.max(...els.map(e => R(e).right))) / 2, cx = e => (R(e).left + R(e).right) / 2;
    const cardsOf = (root, land) => all(root + ' .bfrow' + (land ? '.land' : ':not(.land)') + ' .ci');
    const fitOf = root => +(document.querySelector(root + ' .pboard').style.getPropertyValue('--fit') || 1);
    const noScroll = root => { const b = document.querySelector(root + ' .bf'); return b.scrollHeight <= b.clientHeight + 1 && b.scrollWidth <= b.clientWidth + 1; };
    // my cards keep clear of my life total, my piles and the tops of my hand; an opponent's of their hand, life total and piles
    const mineClear = () => { const cs = all('.splitBot .bf .ci'), peek = R('.splitBot').bottom - 64; return cs.length > 0 && !cs.some(c => hit(R(c), R('#myLife')) || all('.splitBot .pile').some(p => vis(p) && hit(R(c), R(p))) || R(c).bottom > peek + 1 || R(c).top < R('.splitBot').top - 1); };
    const oppClear = o => { const cs = all(o + ' .bf .ci'), band = R(o).top + (all('.opp').length === 1 ? 56 : 84); return cs.length > 0 && !cs.some(c => R(c).top < band - 1 || hit(R(c), R(o + ' .oppLife')) || all(o + ' .pile').some(p => vis(p) && hit(R(c), R(p))) || R(c).bottom > R(o).bottom + 1 || R(c).left < R(o).left - 1 || R(c).right > R(o).right + 1); };

    { const st = document.createElement('style'); st.textContent = '#tside{transition:none!important}'; document.head.appendChild(st); }
    const html = document.documentElement;

    // ---------- the Decks page with no decks ----------
    ok('a new visitor has no decks', decks.length === 0, decks.length);
    showTab('decks'); await wait(150);
    const dm = $('#deckMain').textContent;
    ok('the empty Decks page says how many built-in decks there are, and it is the real number', STARTERS.length >= 10 && dm.includes('adds the ' + STARTERS.length + ' ready-made ones') && !/three ready-made/.test(dm), dm.slice(-120));
    ok('…which is what the button\'s own description adds up to', STARTERS.length === 15 && /one for each colour, eight in two colours, a colourless one, and Hylda/.test($('#reStarters').title), STARTERS.length + ' ' + $('#reStarters').title);

    // ---------- the header ----------
    html.style.width = '1600px'; html.style.height = '900px';
    showTab('play'); await wait(150);
    const hOut = R('header').height;
    ok('outside a match the header has the tabs', !document.body.classList.contains('inmatch') && vis($('nav')) && hOut > 40, hOut);
    start(2, [1]); for (let i = 0; i < 4; i++) { put(forest, 0); put(forest, 1); } put(bear, 0); put(bear, 1); give(bear, 1, 'graveyard');
    await size(1600, 900);
    const hIn = R('header').height;
    ok('during a match the tabs are put away and the header is one slim line', document.body.classList.contains('inmatch') && !vis($('nav')) && hIn <= 40 && hIn < hOut - 15, `${hIn} (was ${hOut})`);
    const fine = $('header .fine');
    ok('the Fan Content notice is still there in full, on one line', /Unofficial Fan Content permitted under the Fan Content Policy\. Not approved\/endorsed by Wizards\..*©Wizards of the Coast LLC\./.test(fine.textContent.replace(/\s+/g, ' ')) && vis(fine) && R(fine).height < 18 && R(fine).left >= R('h1').right && R(fine).right <= R('#profChip').left + 1 && fine.scrollWidth <= fine.clientWidth + 1, `${R(fine).height} ${fine.scrollWidth}/${fine.clientWidth}`);
    ok('…and the table has the height the header gave up', R('#tmain').height >= 900 - 42, R('#tmain').height);
    await size(1024, 720);
    ok('in a narrow window the notice wraps instead of being cut, and the header is still slim', R('header').height <= 50 && fine.scrollWidth <= fine.clientWidth + 1 && R(fine).bottom <= R('header').bottom + 0.5, `${R('header').height} ${fine.scrollWidth}/${fine.clientWidth}`);

    // ---------- an opponent's piles ----------
    await size(1600, 900);
    const labels = o => all(o + ' .pile').filter(p => vis(p)).map(p => p.querySelector('.pl'));
    const apart = ls => !ls.some((a, i) => ls.some((b, j) => j > i && hit(R(a), R(b))));
    const named = ls => ls.map(l => l.textContent.trim()).join('|');
    const uncut = ls => ls.every(l => l.scrollWidth <= l.clientWidth + 1 && getComputedStyle(l).textOverflow !== 'ellipsis' || getComputedStyle(l).overflowX === 'visible');
    const offHand = o => !labels(o).some(l => all(o + ' .oppHand .ci').some(c => hit(R(l), R(c))));
    ok('a lone opponent\'s piles are named in full with their counts', named(labels('.opp')) === `Library (${P(1).z.library.length})|Graveyard (1)|Exile (0)`, named(labels('.opp')));
    ok('…no name is cut short, none runs into the next, none is under the hand', uncut(labels('.opp')) && apart(labels('.opp')) && offHand('.opp'));
    ok('…and the piles are inside the band along the far edge', all('.opp .pile').filter(vis).every(p => R(p).bottom <= R('.opp').top + 60 && R(p).right <= R('.opp').right), all('.opp .pile').filter(vis).map(p => Math.round(R(p).bottom - R('.opp').top)).join());
    ok('pointing at a pile says what it is', $('.opp .pile[data-zone="graveyard"]').title === 'Graveyard: 1 card' && $('.opp .pile[data-zone="library"]').title === `Library: ${P(1).z.library.length} cards`);
    start(4, [1, 2, 3]); for (let p = 0; p < 4; p++) { for (let i = 0; i < 4; i++) put(forest, p); put(bear, p); for (let i = 0; i < 11; i++) give(forest, p, 'graveyard'); for (let i = 0; i < 7; i++) give(forest, p); }
    await size(1600, 900);
    const os = [1, 2, 3].map(i => `.opp[data-opp="${i}"]`);
    ok('three opponents: every pile is named in full ("Graveyard (11)"), not cut, not touching the next, not under the hand', os.every(o => named(labels(o)) === `Library (${P(+$(o).dataset.opp).z.library.length})|Graveyard (11)|Exile (0)` && uncut(labels(o)) && apart(labels(o)) && offHand(o)), named(labels(os[0])) + ' ' + os.map(o => uncut(labels(o)) + '/' + apart(labels(o)) + '/' + offHand(o)).join(' '));
    ok('…inside each one\'s band, clear of their life total', os.every(o => all(o + ' .pile').filter(vis).every(p => R(p).bottom <= R(o).top + 88 && !hit(R(p), R(o + ' .oppLife')))));
    await size(1024, 720);
    ok('three opponents in a narrow window: the piles keep their counts, the names give way, and pointing still says which is which', os.every(o => labels(o).every(l => !vis(l.querySelector('.zn')) && /^\(\d+\)$/.test(l.innerText.trim())) && apart(labels(o)) && $(o + ' .pile[data-zone="graveyard"]').title === 'Graveyard: 11 cards'), labels(os[0]).map(l => l.innerText.trim()).join('|'));
    ok('…and piles and life total stay clear of each other', os.every(o => all(o + ' .pile').filter(vis).every(p => !hit(R(p), R(o + ' .oppLife')) && R(p).right <= R(o).right)));

    // ---------- the game menu ----------
    html.style.width = ''; html.style.height = ''; render(); await wait(100);
    const side = $('#tside'), heads = all('#tside .mh');
    ok('the game menu is in sections', heads.map(h => h.textContent).join('|') === 'How the game runs|Table tools|This screen|The game|Log', heads.map(h => h.textContent).join('|'));
    const sec = sel => { const e = side.querySelector(sel); let h = ''; for (const k of side.children) { if (k.classList.contains('mh')) h = k.textContent; if (k === e || k.contains(e)) return h; } return '?'; };
    const where = { '#rulesOn': 'How the game runs', '#stopUD': 'How the game runs', '#autoPass': 'How the game runs', '#autoStep': 'How the game runs', '#oppStop': 'How the game runs', '#turnTimer': 'How the game runs', '#byHand': 'How the game runs',
      '[data-act="d20"]': 'Table tools', '[data-act="token"]': 'Table tools', '[data-act="players"]': 'Table tools', '[data-act="endcombat"]': 'Table tools', '#soundOn': 'This screen', '#csize': 'This screen',
      '#lobbyBtn': 'The game', '[data-act="report"]': 'The game', '[data-act="quit"]': 'The game', '#log': 'Log', '#turnInfo': '', '#phases': '', '#stopsBox': '', '[data-act="endturn"]': '' };
    const wrong = Object.entries(where).filter(([q, h]) => sec(q) !== h).map(([q]) => q + ' in "' + sec(q) + '"');
    ok('each thing is under its own heading; the turn, its steps and End turn come first', wrong.length === 0, wrong.join(', '));
    const words = side.textContent + ' ' + all('#table [title]').map(e => e.title).join(' ');
    ok('nothing on the table or in the menu names another game', !/Arena/.test(words), (words.match(/.{0,40}Arena.{0,40}/) || [''])[0]);
    ok('the timer is called what it is', /Turn timer \(online: rope \+ timeouts\)/.test($('#turnTimer').parentElement.textContent));

    // ---------- the Chat button and the end of the menu ----------
    const cb = chatBox(); cb.style.display = 'flex';
    side.classList.add('open'); await wait(60); side.scrollTop = side.scrollHeight; await wait(30);
    const quit = side.querySelector('[data-act="quit"]');
    const strip = parseFloat(getComputedStyle(side).borderBottomWidth), cbR = () => R('#chatBtn');
    const under = () => { const r = cbR(); return [[r.left + 4, r.top + 4], [r.right - 4, r.bottom - 4], [R(side).left + 24, (r.top + r.bottom) / 2]].map(([x, y]) => { cb.style.pointerEvents = 'none'; const e = document.elementFromPoint(x, y); cb.style.pointerEvents = ''; return e; }); };
    ok('the Chat button floats over the corner of the open menu', hit(cbR(), R(side)), JSON.stringify(cbR()));
    ok('the menu ends above it: its last strip is kept free', strip >= cbR().height + 8 && cbR().top >= R(side).bottom - strip - 0.5, `${strip} ${cbR().top} ${R(side).bottom}`);
    ok('the menu is longer than the window here, so it scrolls', side.scrollHeight > side.clientHeight + 40, `${side.scrollHeight}/${side.clientHeight}`);
    ok('at its start nothing of the menu is under the Chat button or beside it in that strip', under().every(e => e === side), under().map(e => e && (e.id || e.className || e.tagName)).join());
    side.scrollTop = Math.round(side.scrollHeight / 2); await wait(30);
    ok('…nor half-way down', under().every(e => e === side), under().map(e => e && (e.id || e.className || e.tagName)).join());
    side.scrollTop = side.scrollHeight; await wait(30);
    ok('…nor at its end: End game and the last line of the log are above the button', under().every(e => e === side) && R(quit).bottom <= cbR().top && R('#log').bottom <= cbR().top + 1, `${R(quit).bottom} ${R('#log').bottom} ${cbR().top}`);
    side.scrollTop = 0;
    side.classList.remove('open'); cb.style.display = 'none';
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
