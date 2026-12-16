// Choosing cards by clicking them, the hover preview, and a picture that will not load.
//   bash run.sh tests39.js
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const until = async (fn, ms = 6000) => { for (let t = 0; t < ms; t += 100) { if (fn()) return true; await wait(100); } return false; };
  try {
    const mk = (name, type, mana, text, pt) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '' });
    const withArt = (c, url) => Object.assign({}, c, { img: url, sm: url });
    const mountain = mk('Mountain', 'Basic Land — Mountain', '', '({T}: Add {R}.)');
    const bear = mk('Grizzly Bears', 'Creature — Bear', '{1}{G}', '', '2/2');
    const ogre = mk('Hill Giant', 'Creature — Giant', '{3}{R}', '', '3/3');
    Cards.add([mountain, bear, ogre]);
    const ovOpen = () => document.getElementById('overlay').style.display === 'flex';
    const tiles = () => [...document.querySelectorAll('#ovBox .cpc')];
    showTab('play'); await wait(200);

    // ---- a chooser made of cards, picked by clicking ----
    const items = [bear, ogre, mountain].map((c, i) => ({ uid: 100 + i, card: c }));
    let done = null;
    pickCards('Choose 2 cards to discard', items, { need: 2 }).then(r => { done = r; });
    await until(() => ovOpen());
    ok('the chooser shows the cards themselves, not a list of names', tiles().length === 3, 'tiles: ' + tiles().length);
    ok('each card can be hovered for the big view', tiles().every(t => t.dataset.prev));
    ok('Confirm is refused until enough are chosen', document.getElementById('cpOk').disabled);
    ok('it says how many are still wanted', /Pick 2 more/.test(document.getElementById('cpHint').textContent), document.getElementById('cpHint').textContent);
    tiles()[0].click(); await wait(30);
    ok('clicking a card picks it (no dragging)', tiles()[0].classList.contains('on'));
    ok('and it still wants one more', document.getElementById('cpOk').disabled && /Pick 1 more/.test(document.getElementById('cpHint').textContent));
    tiles()[0].click(); await wait(30);
    ok('clicking it again puts it back', !tiles()[0].classList.contains('on') && document.getElementById('cpOk').disabled);
    tiles()[1].click(); tiles()[2].click(); await wait(30);
    ok('with enough chosen, Confirm is allowed', !document.getElementById('cpOk').disabled, document.getElementById('cpHint').textContent);
    tiles()[0].click(); await wait(30);
    ok('it will not take more than it asked for', tiles().filter(t => t.classList.contains('on')).length === 2);
    document.getElementById('cpOk').click();
    ok('Confirm gives back the cards that were clicked', await until(() => done !== null) && done.length === 2 && done.includes(101) && done.includes(102), JSON.stringify(done));
    ok('and the chooser closes', !ovOpen());

    // ---- discarding down to seven: click and confirm, nothing dragged ----
    G = buildGame([0, 1].map(i => ({ name: 'P' + i, bot: i === 1, entries: [{ card: mountain, n: 40, cmdr: false }] })), 40, false);
    render();
    const me = G.players[0];
    while (me.z.hand.length < 10) { const x = me.z.library.shift(); if (!x) break; me.z.hand.push(x); }
    const handWas = me.z.hand.length, gyWas = me.z.graveyard.length, turnWas = G.turn;
    ok('a hand of ten is set up', handWas === 10, 'hand ' + handWas);
    endTurn(); await wait(200);
    ok('ending the turn asks which cards to discard', ovOpen() && tiles().length === 10, 'tiles ' + tiles().length);
    ok('it asks for exactly the three over seven', /choose 3 cards to discard/i.test(document.getElementById('ovBox').textContent), document.getElementById('ovBox').textContent.slice(0, 90));
    ok('nothing tells anyone to drag anything', !/drag/i.test(document.getElementById('ovBox').textContent));
    ok('the turn has not moved on yet', G.turn === turnWas && G.active === 0);
    tiles()[0].click(); tiles()[1].click(); tiles()[2].click(); await wait(30);
    document.getElementById('cpOk').click();
    ok('after confirming, those cards are discarded', await until(() => G.players[0].z.graveyard.length === gyWas + 3), 'graveyard ' + G.players[0].z.graveyard.length);
    ok('the hand is down to seven', G.players[0].z.hand.length === 7, 'hand ' + G.players[0].z.hand.length);
    ok('and the turn ends by itself', await until(() => G.active !== 0), 'active ' + G.active);

    // ---- a list of cards to choose one from shows the cards ----
    let chose = null;
    pickOption('Sacrifice which creature?', [bear, ogre].map(c => `<span data-prev="${c.id}">${c.name}</span> <span class="dim">2/2</span>`)).then(r => { chose = r; });
    await until(() => ovOpen());
    ok('choosing one card also shows the cards', tiles().length === 2, 'tiles ' + tiles().length);
    ok('the wording of each choice is kept', /Grizzly Bears/.test(document.getElementById('ovBox').textContent));
    tiles()[1].click();
    ok('clicking one chooses it', await until(() => chose === 1), 'got ' + chose);
    // choices that are not cards stay a plain list
    pickOption('Scry 1', ['keep on top', 'put on the bottom']).then(() => { });
    await until(() => ovOpen());
    ok('choices that are not cards stay a plain list', !document.querySelector('#ovBox .cpc') && !!document.querySelector('#ovBox .pick button'));
    closeOverlay();

    // ---- clicking the dark background must not answer for the player, nor hang the game ----
    const ov = () => document.getElementById('overlay');
    const clickAway = () => ov().dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));

    // a question that has to be answered cannot be clicked away
    let gotCards = 'waiting';
    pickCards('Choose 1 card to discard', items, { need: 1 }).then(r => { gotCards = r; });
    await until(() => ovOpen());
    clickAway(); await wait(150);
    ok('the discard question stays when the background is clicked', ovOpen() && gotCards === 'waiting');
    ok('and it is marked as one that must be answered', ov().dataset.must === '1');
    tiles()[0].click(); document.getElementById('cpOk').click();
    ok('it still answers normally', await until(() => gotCards !== 'waiting') && Array.isArray(gotCards) && gotCards.length === 1, JSON.stringify(gotCards));

    // the opening hand is the same: keep or mulligan, nothing else
    G = buildGame([0, 1].map(i => ({ name: 'P' + i, bot: false, entries: [{ card: mountain, n: 40, cmdr: false }] })), 40, false);
    gateFor = 0; mullBusy = false; openMulligans(G); render();
    ok('the opening hand comes up', await until(() => ovOpen() && document.getElementById('mlKeep')), 'never opened');
    clickAway(); await wait(150);
    ok('the opening hand cannot be clicked away', ovOpen() && !!document.getElementById('mlKeep'));
    ok('nobody has been made to keep or mulligan', mullPending());
    document.getElementById('mlKeep').click();
    ok('pressing Keep still works', await until(() => !ovOpen()), 'box stayed open');

    // in a game a question with a Cancel is no longer answered by a click beside it: its own buttons answer it
    let opt = 'waiting';
    pickOption('Sacrifice which creature?', [bear, ogre].map(c => `<span data-prev="${c.id}">${c.name}</span>`)).then(r => { opt = r; });
    await until(() => ovOpen());
    ok('a cancellable question is not marked must-answer', ov().dataset.must !== '1');
    clickAway(); await wait(150);
    ok('clicking beside it leaves it open (a missed click no longer cancels an ability)', opt === 'waiting' && ovOpen(), JSON.stringify(opt));
    document.getElementById('poNo').click();
    ok('its Cancel button answers it', await until(() => opt !== 'waiting') && opt === null && !ovOpen(), 'still ' + JSON.stringify(opt));
    let many = 'waiting';
    pickMany('Which counters?', ['a', 'b']).then(r => { many = r; });
    await until(() => ovOpen());
    clickAway(); await wait(150);
    ok('a tick-list stays open when clicked beside', many === 'waiting' && ovOpen(), JSON.stringify(many));
    document.getElementById('pmNo').click();
    ok('…and its Cancel comes back as none chosen', await until(() => many !== 'waiting') && Array.isArray(many) && many.length === 0, JSON.stringify(many));
    let yn = 'waiting';
    confirmBox('Are you sure?').then(r => { yn = r; });
    await until(() => ovOpen());
    clickAway(); await wait(150);
    ok('a yes/no stays open when clicked beside', yn === 'waiting' && ovOpen(), JSON.stringify(yn));
    document.getElementById('cNo').click();
    ok('…and its No answers no', await until(() => yn !== 'waiting') && yn === false, JSON.stringify(yn));
    let txt = 'waiting';
    askText('Name it', 'x').then(r => { txt = r; });
    await until(() => ovOpen());
    clickAway(); await wait(150);
    ok('a typed answer stays open when clicked beside', txt === 'waiting' && ovOpen(), JSON.stringify(txt));
    document.getElementById('askNo').click();
    ok('…and its Cancel comes back as cancelled', await until(() => txt !== 'waiting') && txt === null, JSON.stringify(txt));

    // ---- the hover preview ----
    const pv = document.getElementById('preview');
    ok('the preview never takes the mouse, so cards under it can still be used',
      getComputedStyle(pv).pointerEvents === 'none');
    ok('it sits on the right and stays there', !pv.classList.contains('left') && getComputedStyle(pv).right !== 'auto');
    previewFor(null);
    ok('with nothing hovered it is hidden', pv.style.display === 'none');
    const holder = document.createElement('div'); holder.dataset.prev = bear.id; document.body.appendChild(holder);
    previewFor(holder);
    ok('hovering a card shows it big', pv.style.display === 'block' && /Grizzly Bears/.test(pv.innerHTML));
    const ghost = document.createElement('div'); ghost.dataset.prev = 'no-such-card-at-all'; document.body.appendChild(ghost);
    previewFor(ghost);
    ok('a card it cannot find hides the preview instead of leaving the last one up', pv.style.display === 'none');
    ok('a redraw works out again what is under the mouse', typeof previewAt === 'function' && String(render).includes('previewAt'));
    holder.remove(); ghost.remove();

    // ---- a picture that will not load falls back to a readable card ----
    const broken = withArt(mk('Brokenart', 'Creature — Bear', '{1}{G}', 'It still has to be playable.', '2/2'), 'https://cards.scryfall.io/normal/front/0/0/does-not-exist.jpg');
    Cards.add([broken]);
    const box = document.createElement('div'); box.dataset.prev = broken.id;
    box.innerHTML = `<img src="/img?u=${encodeURIComponent(broken.img)}" alt="x">`;
    document.body.appendChild(box);
    const gotFrame = await until(() => box.querySelector('.frame'), 9000);
    ok('a card whose picture fails is drawn from its text instead of going blank', !!gotFrame, box.innerHTML.slice(0, 120));
    ok('and that drawn card still names the card', gotFrame && /Brokenart/.test(box.textContent));
    ok('the broken picture is taken away', !box.querySelector('img'));
    box.remove();
  } catch (e) { out.push('FAIL threw :: ' + (e && (e.stack || e.message))); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.concat((window.__errs || []).map(e => 'ERROR ' + e)).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 400));
