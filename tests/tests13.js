// Clicking no longer taps creatures for free, and Thancred Waters' "Royal Guard" ability works.
// Run with:  bash run.sh tests13.js
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const settle = async () => { for (let i = 0; i < 60 && (stackItems().length || resolving || tickBusy); i++) await wait(250); await wait(100); };
  let picks = [];
  pickOption = async (title, labels) => { const want = picks.shift(); if (want == null) return 0; const i = labels.findIndex(l => l.includes(want)); return i < 0 ? null : i; };
  confirmBox = async () => true;
  try {
    const mk = (name, type, mana, text, pt) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '' });
    const plains = mk('Plains', 'Basic Land — Plains', '', '({T}: Add {W}.)');
    G = buildGame([0, 1, 2].map(i => ({ name: 'P' + i, bot: false, entries: [{ card: plains, n: 30, cmdr: false }] })), 40, false);
    const put = (card, p, extra) => { const x = inst(card, p); delete x.sick; Object.assign(x, extra || {}); G.players[p].z.battlefield.push(x); return x; };
    for (let i = 0; i < 8; i++) put(plains, 0);
    const bear = put(mk('Bear', 'Creature — Bear', '{1}{G}', '', '2/2'), 0);
    const ring = put(mk('Trinket', 'Artifact', '{1}', ''), 0);
    showTab('play'); $('#tableView').checked = false; render();
    const click = async x => { document.querySelector(`#boards .ci[data-uid="${x.uid}"]`).click(); await wait(80); };

    // ---- clicking
    await click(bear);
    ok('clicking a creature in the main phase does not tap it', !bear.tapped && /taps by attacking/.test($('#toast').textContent), $('#toast').textContent.slice(0, 70));
    await click(ring);
    ok('clicking an artifact with nothing to tap for does not tap it', !ring.tapped);
    const land = G.players[0].z.battlefield.find(x => x.card.name === 'Plains');
    await click(land);
    ok('clicking a land still taps it for mana', land.tapped && G.players[0].pool.W === 1);
    G.players[0].pool = null; land.tapped = false;
    G.phase = 'attack'; atkTarget = 1; render(); await click(bear);          // (P1 already picked with the Attack button)
    ok('in the attack step a click still attacks (it leans forward; tapping waits for the declaration)', bear.atkP != null && !bear.tapped && bear.atkPend === true);
    await click(bear); G.phase = 'main1'; render();
    ok('clicking again takes the attack back and untaps', bear.atkP == null && !bear.tapped);
    // right-click → Tap / untap is there for card effects once "Allow changes by hand" is ticked, and is written in the log
    $('#byHand').checked = true;
    document.querySelector(`#boards .ci[data-uid="${bear.uid}"]`).dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 60, clientY: 60 }));
    document.querySelector('#ctx [data-a="tap"]').click(); await wait(80);
    ok('right-click → Tap / untap still works, and is logged as by hand', bear.tapped && G.log.some(l => /taps Bear BY HAND/.test(l.msg)));
    bear.tapped = false;
    G.rules = false; render(); await click(bear);
    ok('with the rules engine switched off, clicking taps as before', bear.tapped);
    bear.tapped = false; G.rules = true; render();

    // ---- ability words
    const thancred = mk('Thancred Waters', 'Legendary Creature — Human Warrior', '{4}{W}', 'Flash\nRoyal Guard — When Thancred Waters enters, another target legendary permanent you control gains indestructible for as long as you control Thancred Waters.\nWhenever you cast a noncreature spell, Thancred Waters gains indestructible until end of turn.', '3/5');
    ok('the ability word is dropped when the card is read', trigLines(thancred).some(l => /^When ~ enters, another target legendary permanent/.test(l)) && !trigLines(thancred).some(l => /Royal Guard/.test(l)), trigLines(thancred).join(' | ').slice(0, 120));
    ok('"Choose one —" is left alone', trigLines(mk('Charm', 'Instant', '{R}', 'Choose one —\n• Charm deals 4 damage to target player.')).includes('Choose one —'));
    const prog = effectProgram('another target legendary permanent you control gains indestructible for as long as you control ~.');
    ok('the effect is understood', prog.steps.length === 1 && prog.steps[0].op === 'pump' && prog.steps[0].dur === 'while' && prog.T[0].adj.includes('legendary') && prog.T[0].adj.includes('another') && !prog.manual.length, JSON.stringify(prog.steps[0]));

    // ---- casting Thancred
    const queen = put(mk('Cat Queen', 'Legendary Creature — Cat', '{1}{W}', '', '2/2'), 0);
    put(mk('Their Legend', 'Legendary Creature — Elf', '{G}', '', '1/1'), 1);
    const t = inst(thancred, 0); G.players[0].z.hand.push(t);
    await playCard(findInst(t.uid)); await wait(700);
    picks = ['Cat Queen'];
    await settle();
    ok('Thancred enters and his ability goes on the stack', findInst(t.uid).zone === 'battlefield' && G.log.some(l => /Thancred Waters \(P0\): trigger goes on the stack/.test(l.msg)));
    ok('only my other legendary permanents can be chosen', (() => { const c = candidates(prog.T[0], 0, t).map(tgName); return c.includes('Cat Queen') && !c.includes('Thancred Waters') && !c.includes('Their Legend') && !c.includes('Bear'); })(), candidates(prog.T[0], 0, t).map(tgName).join());
    ok('the chosen legendary creature has indestructible', kws(queen, 0).has('indestructible'), [...kws(queen, 0)].join());
    queen.dmg = 9; render(); await wait(100);
    ok('lethal damage does not destroy it', findInst(queen.uid).zone === 'battlefield');
    // next turn it is still indestructible
    G.players[0].z.hand.splice(7); endTurn(); await wait(1400);
    ok('it lasts past the end of the turn', kws(queen, 0).has('indestructible'));
    // second ability
    G.active = 0; G.phase = 'main1'; G.players[0].z.battlefield.forEach(x => { x.tapped = false; }); render();
    const spell = inst(mk('Cantrip', 'Sorcery', '{W}', 'Draw a card.'), 0); G.players[0].z.hand.push(spell);
    await playCard(findInst(spell.uid)); await wait(700); await settle();
    ok('casting a noncreature spell gives Thancred indestructible until end of turn', kws(t, 0).has('indestructible'), [...kws(t, 0)].join());
    // Thancred leaves: the gift ends
    moveInst(t.uid, 0, 'exile'); render(); await wait(100);
    ok('when Thancred leaves, the indestructible ends', !kws(queen, 0).has('indestructible'));
    // no other legendary: nothing to target, nothing breaks
    queen.dmg = 0; moveInst(queen.uid, 0, 'exile');
    G.players[0].z.battlefield.forEach(x => { x.tapped = false; });
    const t2 = inst(thancred, 0); G.players[0].z.hand.push(t2);
    await playCard(findInst(t2.uid)); await wait(700); await settle();
    ok('with no other legendary permanent the ability just does nothing', findInst(t2.uid).zone === 'battlefield' && !stackItems().length && G.log.some(l => /no legal one/.test(l.msg)));
  } catch (e) { out.push('EXCEPTION ' + e.message + '\n' + (e.stack || '')); }
  document.body.insertAdjacentHTML('beforeend', '<pre id="testout">' + esc(out.concat(window.__errs.map(e => 'ERROR ' + e)).join('\n')) + '\nEND</pre>');
}, 1500));
