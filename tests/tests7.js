// The commander is shown with the hand, glows, can be cast from there, and never counts as a card in hand.
// Run with:  bash run.sh tests7.js      (add ?shot to the address for a screenshot set-up, see tests5.js)
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const settle = async () => { for (let i = 0; i < 60 && (stackItems().length || resolving || tickBusy); i++) await wait(250); await wait(100); };
  try {
    const mk = (name, type, mana, text, pt) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '' });
    const mountain = mk('Mountain', 'Basic Land — Mountain', '', '({T}: Add {R}.)'), boss = mk('Boss Dragon', 'Legendary Creature — Dragon', '{2}{R}', 'Flying', '4/4');
    G = buildGame([0, 1, 2].map(i => ({ name: ['Mike', 'Ana', 'Bo'][i], bot: i > 0, entries: [{ card: mountain, n: 30, cmdr: false }, { card: i ? mk('Boss ' + i, 'Legendary Creature — Dragon', '{9}{R}', '', '5/5') : boss, n: 1, cmdr: true }] })), 40, false);
    for (let i = 0; i < 8; i++) { const x = inst(mountain, 0); delete x.sick; G.players[0].z.battlefield.push(x); }
    $('#tvKind').value = 'bf'; showTab('play'); render();
    if (new URLSearchParams(location.search).has('shot')) return;
    const cz = G.players[0].z.command[0];
    const inHand = () => document.querySelector(`#handbar .ci.cmdr[data-uid="${cz.uid}"]`);
    ok('commander is shown with the hand, glowing', !!inHand() && /cmdrGlow/.test(getComputedStyle(inHand()).animationName), inHand() ? getComputedStyle(inHand()).animationName : 'missing');
    ok('it is still in the command zone, not in the hand', G.players[0].z.command.length === 1 && !G.players[0].z.hand.includes(cz));
    ok('hand count does not include it', new RegExp(`hand \\(${G.players[0].z.hand.length}\\)`).test($('#handTools').textContent) && !$('#handbar .hinfo'), $('#handTools').textContent.slice(0, 40));
    // 3 players: the command zone and library on the table are on screen
    bfTick(performance.now());
    const box = BFV.root.getBoundingClientRect(), vis = sel => { const r = document.querySelector(`#bfSeats .bfseat[data-p="0"] ${sel}`).getBoundingClientRect(); return r.left >= box.left && r.right <= box.right && r.top >= box.top && r.bottom <= box.bottom; };
    ok('3 players: my command zone is on screen', vis('.wslot[data-zone="command"]'));
    ok('3 players: my library is on screen', vis('.wslot[data-zone="library"]'));
    // eight cards in hand plus the commander: the commander is not discarded and not counted
    G.players[0].z.hand.splice(7);
    ok('7 cards + commander: no discard needed', (() => { const before = G.active; G.phase = 'end'; endTurn(); const passed = G.active !== before; return passed; })());
    G.active = 0; G.phase = 'main1'; G.players[0].z.battlefield.forEach(x => { x.tapped = false; }); render();
    // cast it by double-clicking it in the hand bar
    inHand().dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    await wait(200);
    ok('double-click casts the commander from the hand bar', (findInst(cz.uid) || {}).zone === 'stack', (findInst(cz.uid) || {}).zone);
    await settle();
    ok('it resolves onto the battlefield', (findInst(cz.uid) || {}).zone === 'battlefield' && G.players[0].z.battlefield.filter(x => x.tapped).length === 3);
    ok('no commander shown with the hand while it is on the battlefield', !document.querySelector('#handbar .ci.cmdr'));
    // it dies, goes back to the command zone, and costs 2 more
    cz.dmg = 9; render(); await settle();
    ok('when it dies it waits in the graveyard: its owner is asked, and the game does not send it to the command zone by itself', (findInst(cz.uid) || {}).zone === 'graveyard' && G.cmdAsk.length === 1, (findInst(cz.uid) || {}).zone);
    confirmBox = async () => true; await cmdOffers();      // "Command zone"
    ok('"Command zone": it returns there', (findInst(cz.uid) || {}).zone === 'command');
    ok('the hand bar shows the commander tax', !!inHand() && inHand().dataset.tax === '+2', inHand() && inHand().dataset.tax);
    inHand().dispatchEvent(new MouseEvent('dblclick', { bubbles: true })); await wait(200); await settle();
    ok('second cast costs 2 more (5 lands)', (findInst(cz.uid) || {}).zone === 'battlefield' && G.players[0].z.battlefield.filter(x => x.tapped && x.card.name === 'Mountain').length === 8);
  } catch (e) { out.push('EXCEPTION ' + e.message + '\n' + (e.stack || '')); }
  document.body.insertAdjacentHTML('beforeend', '<pre id="testout">' + esc(out.concat(window.__errs.map(e => 'ERROR ' + e)).join('\n')) + '\nEND</pre>');
}, 1500));
