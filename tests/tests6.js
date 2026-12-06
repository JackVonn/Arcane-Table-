// Only the player whose turn it is can end it or move it along. Run with:  bash run.sh tests6.js
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const forest = { id: 'tst-forest', name: 'Forest', mana: '', cmc: 0, type: 'Basic Land — Forest', text: '({T}: Add {G}.)', pt: '', loy: '', img: '', sm: '', back: '' };
    const game = bots => { G = buildGame([0, 1, 2].map(i => ({ name: 'P' + i, bot: bots.includes(i), entries: [{ card: forest, n: 30, cmdr: false }] })), 40, false); G.players.forEach(pl => pl.z.hand.splice(7)); showTab('play'); render(); };
    const press = async act => { document.querySelector(`#tside [data-act="${act}"]`).click(); await wait(150); };
    let asked = 0; confirmBox = async () => { asked++; return true; };

    // one shared screen, three people
    game([]);
    G.viewHand = 1; render();                       // P1 is looking at their own hand during P0's turn
    await press('endturn');
    ok('shared screen: another player cannot end the turn', G.active === 0 && G.turn === 1, G.active);
    await press('nextphase');
    ok('shared screen: another player cannot move the turn along', G.phase === 'main1', G.phase);
    G.viewHand = 0; render();
    await press('nextphase');
    ok('the player whose turn it is can move it along', G.phase === 'attack', G.phase);
    G.phase = 'main1'; await press('endturn');
    ok('the player whose turn it is can end it', G.active === 1, G.active);

    // a person and bots: the person cannot end a bot's turn
    game([1, 2]);
    G.active = 1; G.phase = 'main1'; botBusy = true; render();        // (the bot is held still so only the button is tested)
    await press('endturn');
    ok('a person cannot end a bot\'s turn', G.active === 1, G.active);

    // online: the host cannot do it for someone else any more
    game([]);
    G.online = true; NET = { me: 1, cid: 'host', busy: false, dirty: false, room: 'T', data: { lobby: { host: 'host' } } };
    netChanged = () => { }; saveGame = () => { };
    await press('endturn');
    ok('online: the host cannot end another player\'s turn, and is not even asked', G.active === 0 && asked === 0, `${G.active}/${asked}`);
    NET.me = 0;
    await press('endturn');
    ok('online: your own turn still ends', G.active === 1, G.active);
    NET = null; G = null;
  } catch (e) { out.push('EXCEPTION ' + e.message + '\n' + (e.stack || '')); }
  document.body.insertAdjacentHTML('beforeend', '<pre id="testout">' + esc(out.concat(window.__errs.map(e => 'ERROR ' + e)).join('\n')) + '\nEND</pre>');
}, 1500));
