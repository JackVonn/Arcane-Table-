// Cancelling an activated ability takes it back, costs and all. Triggered abilities are not taken back.
//   bash run.sh tests42.js
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const until = async (fn, ms = 6000) => { for (let t = 0; t < ms; t += 100) { if (fn()) return true; await wait(100); } return false; };
  try {
    const mk = (name, type, mana, text, pt) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '' });
    const forest = mk('Forest', 'Basic Land — Forest', '', '({T}: Add {G}.)');
    const bauble = mk("Wayfarer's Bauble", 'Artifact', '{1}', "{2}, {T}, Sacrifice Wayfarer's Bauble: Search your library for a basic land card, put that card onto the battlefield tapped, then shuffle.");
    const ball = mk('Crystal Ball', 'Artifact', '{3}', '{1}, {T}: Scry 2.');
    const elf = mk('Wood Scout', 'Creature — Elf Scout', '{2}{G}', 'When Wood Scout enters, search your library for a basic land card, put that card onto the battlefield tapped, then shuffle.', '1/1');
    Cards.add([forest, bauble, ball, elf]);
    const ovOpen = () => $('#overlay').style.display === 'flex';
    const noBtn = () => $('#poNo') || $('#cNo') || $('#askNo');
    const me0 = () => G.players[0];
    const tappedLands = () => me0().z.battlefield.filter(x => x.tapped && /Land/.test(x.card.type)).length;
    const said = re => G.log.some(e => re.test(e.msg));
    showTab('play'); await wait(200);
    let b;
    const start = card => {
      ACT = null;
      G = buildGame([{ name: 'Mike', bot: false, entries: [{ card: forest, n: 40, cmdr: false }] }, { name: 'Botty', bot: true, entries: [{ card: forest, n: 40, cmdr: false }] }], 40, false);
      G.mull = {}; mullBusy = false; gateFor = 0; G.revealed = true; G.rules = true; G.active = 0; G.phase = 'main1';
      b = inst(card, 0); b.sick = false; me0().z.battlefield.push(b);
      for (let i = 0; i < 3; i++) { const l = inst(forest, 0); l.sick = false; me0().z.battlefield.push(l); }
      render();
    };
    const click = () => document.querySelector(`#play .ci[data-uid="${b.uid}"]`).click();
    const zone = () => (findInst(b.uid) || {}).zone;

    // ---- Wayfarer's Bauble: cancel means it was never used ----
    start(bauble);
    const lib0 = me0().z.library.map(x => x.uid).join(), hand0 = me0().z.hand.length, view0 = G.viewHand;
    click();
    ok('using it pays at once: sacrificed, two lands tapped', await until(() => zone() === 'graveyard' && tappedLands() === 2), zone() + ' / ' + tappedLands());
    ok('then it asks which land', await until(() => ovOpen() && !!$('#poNo')), 'no question');
    ok('the Cancel button says what it will do', /don't use the ability/.test($('#poNo').textContent), $('#poNo').textContent);
    ok('and no longer claims "Cancel = no more"', !/Cancel = no more/.test($('#ovBox').textContent));
    $('#poNo').click();
    ok('cancelling puts the Bauble back on the battlefield', await until(() => zone() === 'battlefield' && !ovOpen()), String(zone()));
    ok('untapped', !findInst(b.uid).x.tapped);
    ok('the lands that paid for it are untapped again', tappedLands() === 0, String(tappedLands()));
    ok('nothing is left on the stack', stackItems().length === 0);
    ok('no mana is left floating', !me0().pool || !Object.values(me0().pool).some(v => v > 0), JSON.stringify(me0().pool));
    ok('the library is as it was, not shuffled', me0().z.library.map(x => x.uid).join() === lib0);
    ok('hand and view are untouched', me0().z.hand.length === hand0 && G.viewHand === view0 && G.revealed === true);
    ok('the log says it was taken back', said(/decides not to use Wayfarer's Bauble/));
    ok('and no longer says it was sacrificed', !said(/Battlefield → Graveyard/));
    ok('the game is not left waiting on anything', !resolving && !ACT && hasPrio(0));
    // and it still works when used for real afterwards
    await wait(300); click();
    ok('it can be used again straight away', await until(() => ovOpen() && !!$('#poNo')), 'no question the second time');
    const lands0 = me0().z.battlefield.filter(x => /Land/.test(x.card.type)).length;
    $$('#ovBox [data-i]')[0].click();
    ok('choosing a land fetches it', await until(() => me0().z.battlefield.filter(x => /Land/.test(x.card.type)).length === lands0 + 1), 'lands ' + me0().z.battlefield.filter(x => /Land/.test(x.card.type)).length);
    ok('and this time the Bauble is spent', zone() === 'graveyard');
    ok('with no take-back afterwards', !said(/decides not to use/) || G.log.filter(e => /decides not to use/.test(e.msg)).length === 1);

    // a click on the dark background no longer answers the question: Cancel does, and takes the ability back
    start(bauble); click();
    await until(() => ovOpen() && !!$('#poNo'));
    $('#overlay').dispatchEvent(new MouseEvent('mousedown', { bubbles: true })); await wait(200);
    ok('a click beside the question leaves it open, and the ability is still being used', ovOpen() && zone() !== 'battlefield', zone());
    $('#poNo').click();
    ok('…Cancel then takes the ability back', await until(() => zone() === 'battlefield' && tappedLands() === 0), zone() + ' / ' + tappedLands());

    // ---- once something else has happened, Cancel keeps its ordinary meaning ----
    start(bauble); click();
    await until(() => zone() === 'graveyard' && stackItems().length === 1);
    log('Botty does something in response');
    ok('after a response the question still comes', await until(() => ovOpen() && !!$('#poNo')));
    ok('but Cancel is plain Cancel', $('#poNo').textContent.trim() === 'Cancel', $('#poNo').textContent);
    $('#poNo').click(); await until(() => !ovOpen()); await wait(400);
    ok('and it does not rewind the game: the Bauble stays sacrificed', zone() === 'graveyard' && !said(/decides not to use/));

    // ---- an ability that shows hidden cards cannot be taken back after the look ----
    start(ball); click();
    ok('Crystal Ball asks about the top cards', await until(() => ovOpen() && !!noBtn()), 'no question');
    ok('its Cancel is plain Cancel, the cards have been seen', noBtn().textContent.trim() === 'Cancel', noBtn().textContent);
    noBtn().click(); await wait(200);
    for (let i = 0; i < 6 && ovOpen() && noBtn(); i++) { noBtn().click(); await wait(200); }
    await wait(400);
    ok('and cancelling does not give the cost back', findInst(b.uid).x.tapped && !said(/decides not to use/));

    // ---- triggered abilities are never taken back ----
    start(elf);
    const before = JSON.stringify(me0().z.battlefield.map(x => [x.uid, x.tapped]));
    await runTrigger(b, 0, 'search your library for a basic land card, put that card onto the battlefield tapped, then shuffle.');
    ok('a triggered search asks its question', await until(() => ovOpen() && !!$('#poNo')), 'no question');
    ok('with a plain Cancel', $('#poNo').textContent.trim() === 'Cancel', $('#poNo').textContent);
    $('#poNo').click(); await until(() => !ovOpen()); await wait(400);
    ok('cancelling a trigger just finds nothing', JSON.stringify(me0().z.battlefield.map(x => [x.uid, x.tapped])) === before && !said(/decides not to use/));
    ok('and the trigger is gone from the stack', stackItems().length === 0);

    // ---- a trigger that happens while an activated ability waits is not mixed up with it ----
    start(bauble); click();
    await until(() => zone() === 'graveyard' && stackItems().length === 1);
    const e2 = inst(elf, 0); me0().z.battlefield.push(e2);
    await runTrigger(e2, 0, 'search your library for a basic land card, put that card onto the battlefield tapped, then shuffle.');
    ok('the trigger resolves first and asks', await until(() => ovOpen() && !!$('#poNo')));
    ok('its Cancel is plain', $('#poNo').textContent.trim() === 'Cancel', $('#poNo').textContent);
    $('#poNo').click(); await until(() => !ovOpen());
    ok('then the Bauble asks, and can no longer be taken back', await until(() => ovOpen() && !!$('#poNo')) && $('#poNo').textContent.trim() === 'Cancel', $('#poNo') && $('#poNo').textContent);
    $('#poNo').click(); await until(() => !ovOpen()); await wait(300);
    ok('nothing was rewound', zone() === 'graveyard' && !said(/decides not to use/));
  } catch (e) { ok('threw', false, (e && (e.stack || e.message)) || String(e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 400));
