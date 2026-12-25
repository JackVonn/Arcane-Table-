// The steps of the turn are on the table itself, over the action button: no need to open the game menu to see where
// the turn is. The step the game is in is filled; a click on a step sets a stop there.
// Run with:  bash run.sh tests305.js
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

    const clearStops = () => { STOPS = { m: [], t: [] }; try { localStorage.removeItem('at-stops'); } catch (e) { } };
    const tr = () => all('#stepTrack span'), cur = () => all('#stepTrack span.on').map(s => s.dataset.step).join();
    clearStops();
    start(2, [1]); render(); await wait(60);
    ok('the game menu is closed', !$('#tside').classList.contains('open'));
    ok('the table shows the eight steps of the turn, in order', tr().map(s => s.dataset.step).join() === 'upkeep,draw,main1,attack,block,damage,main2,end' && tr().every(vis), tr().map(s => s.dataset.step).join());
    ok('…in the column, between the turn line and the action button', R('#stepTrack').top >= R('#goCap').bottom - 0.5 && R('#stepTrack').bottom <= R('#nextBtn').top + 0.5 && R('#stepTrack').left >= R('#boards').right && R('#stepTrack').right <= R('#tmain').right, JSON.stringify(R('#stepTrack')));
    ok('every step is wide enough to read and none runs out of the column', tr().every(s => R(s).width >= 14 && s.scrollWidth <= s.clientWidth + 1 && R(s).right <= R('#goBox').right + 0.5), tr().map(s => Math.round(R(s).width) + '/' + s.scrollWidth + '/' + s.clientWidth).join(' '));
    ok('the step the game is in is the filled one', cur() === 'main1', cur());
    ok('each step says its full name when pointed at', /^Main 1 \(now\)\./.test(tr()[2].title) && /^Attack\./.test(tr()[3].title), tr()[2].title);
    G.phase = 'attack'; render();
    ok('it follows the turn', cur() === 'attack', cur());
    G.phase = 'end'; render();
    ok('…to the end step', cur() === 'end', cur());
    ok('on my own turn the filled step is gold', !$('#stepTrack').classList.contains('theirs'));
    G.active = 1; G.phase = 'main1'; render();
    ok('on another player\'s turn it is marked as theirs', $('#stepTrack').classList.contains('theirs') && cur() === 'main1');

    // ---------- a click sets a stop ----------
    const sp = k => document.querySelector(`#stepTrack span[data-step="${k}"]`);
    ok('on another player\'s turn the steps where I can be asked can be clicked; choosing attackers and the damage cannot', !!sp('end').dataset.act && !!sp('block').dataset.act && !sp('attack').dataset.act && !sp('damage').dataset.act);
    sp('end').click(); await wait(60);
    ok('a click on their end step puts a stop there for other players\' turns', STOPS.t.join() === 'end' && sp('end').classList.contains('stop') && !STOPS.m.length, JSON.stringify(STOPS));
    G.active = 0; G.phase = 'main1'; render();
    ok('back on my turn that stop is not shown: these are my own-turn stops', !sp('end').classList.contains('stop') && sp('end').dataset.i === 'm:end');
    sp('attack').click(); await wait(60);
    ok('a click on my attack step puts a stop on my own turns', STOPS.m.join() === 'attack' && sp('attack').classList.contains('stop'), JSON.stringify(STOPS));
    sp('attack').click(); await wait(60);
    ok('a second click takes it away', !STOPS.m.length && !sp('attack').classList.contains('stop'));
    clearStops(); render();

    // ---------- it does not push the button around, and goes away with the rules engine ----------
    const top0 = R('#nextBtn').top;
    G.phase = 'main2'; render();
    ok('the button stays where it is from step to step', Math.abs(R('#nextBtn').top - top0) < 0.5);
    G.rules = false; render();
    ok('with the rules engine off there are no steps to show', tr().length === 0 && !vis($('#stepTrack')));
    G.rules = true; render();
    ok('…and they are back with it', tr().length === 8);
    start(4); render(); await wait(60);
    ok('four players: the same track', tr().length === 8 && cur() === 'main1' && tr().every(vis));
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
