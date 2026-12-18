// Flip button on two-sided cards in the hover view; big stacks resolve quickly
//   bash run.sh tests124.js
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
    const dfc = mk('Test Delver // Test Aberration', 'Creature — Human Wizard // Creature — Human Insect', '{U}', "At the beginning of your upkeep, look at the top card of your library.\n\nFlying", '1/1', 1, { layout: 'transform', img: 'https://x.invalid/front.jpg', sm: 'https://x.invalid/front-s.jpg', back: 'https://x.invalid/back.jpg', backSm: 'https://x.invalid/back-s.jpg', bpt: '3/2' });
    const mdfc = mk('Test Bat // Test Man', 'Creature — Bat // Land', '{1}{B}', "Flying\n\n{T}: Add {B}.", '1/1', 2, { layout: 'modal_dfc', back: 'https://x.invalid/man.jpg' });
    const bare = mk('Test Bare // Test Other', 'Creature — Human // Creature — Wolf', '{G}', "Bare side text.\n\nOther side text.", '1/1', 1, { layout: 'transform' });
    const split = mk('Test Fire // Test Ice', 'Instant // Instant', '{1}{R} // {1}{U}', "Fire half.\n\nIce half.", '', 2, { layout: 'split' });
    const stackSrc = mk('Test Source', 'Creature — Bear', '{1}{G}', '', '2/2', 2);
    const all = [dfc, mdfc, bare, split, stackSrc, bear];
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
    const hov = (c, pb) => { const e = document.createElement('div'); e.dataset.prev = c.id; if (pb) e.dataset.pb = '1'; return e; };
    const pvBtn = () => document.querySelector('#preview .pvFlip');
    const pvSrc = () => { const i = document.querySelector('#preview img'); return i ? decodeURIComponent(i.getAttribute('src')) : ''; };
    const pvName = () => { const n = document.querySelector('#preview .fn span'); return n ? n.textContent : ''; };
    const shown = () => $('#preview').style.display === 'block';
    start();
    // ---------- the Flip button ----------
    ok('a card with a picture of its other side is two-sided', twoFaced(dfc) && twoFaced(mdfc), '');
    ok('…a drawn card with a second face is too (no pictures)', twoFaced(bare), '');
    ok('…a plain card and a split card are not', !twoFaced(bear) && !twoFaced(split), '');
    hidePreview(); previewFor(hov(dfc));
    ok('hovering a two-sided card shows its front with a Flip button at the bottom', shown() && /front\.jpg/.test(pvSrc()) && !!pvBtn() && pvBtn() === $('#preview').lastElementChild, `${shown()} ${pvSrc()} ${!!pvBtn()}`);
    pvBtn().click();
    ok('clicking Flip turns it to the other side', /back\.jpg/.test(pvSrc()) && !!pvBtn(), pvSrc());
    pvBtn().click();
    ok('…and back again', /front\.jpg/.test(pvSrc()), pvSrc());
    pvBtn().click(); previewFor(hov(dfc));
    ok('the side you turned to stays while the table is redrawn under the mouse', /back\.jpg/.test(pvSrc()), pvSrc());
    previewFor(hov(mdfc));
    ok('another card starts on its front again', /man\.jpg/.test(pvSrc()) === false && !/back\.jpg/.test(pvSrc()) && !!pvBtn(), pvSrc());
    pvBtn().click();
    ok('…a modal two-sided card flips too', /man\.jpg/.test(pvSrc()), pvSrc());
    previewFor(hov(dfc, true));
    ok('a permanent that has transformed starts on its back', /back\.jpg/.test(pvSrc()), pvSrc());
    pvBtn().click();
    ok('…and Flip shows its front', /front\.jpg/.test(pvSrc()), pvSrc());
    previewFor(hov(bear));
    ok('a card with one side has no Flip button', shown() && !pvBtn(), `${shown()} ${!!pvBtn()}`);
    previewFor(hov(split));
    ok('…nor does a split card', shown() && !pvBtn(), '');
    previewFor(hov(bare));
    ok('a two-sided card with no pictures shows its drawn front', shown() && pvName() === 'Test Bare // Test Other' && !!pvBtn(), pvName());
    pvBtn().click();
    ok('…and Flip draws the other face', /Test Other/.test(pvName()) && !/Test Bare/.test(pvName()), pvName());

    // ---------- the mouse can get to the button ----------
    previewFor(hov(dfc)); pvHold = Date.now() + 900;
    previewFor(null);
    ok('leaving a two-sided card does not drop the preview at once (the button has to be reached)', shown() && !!pvBtn(), `${shown()}`);
    pvHold = 0; previewFor(null);
    ok('…but once the moment has passed, it goes', !shown(), `${shown()}`);
    previewFor(hov(dfc)); pvHold = Date.now() + 900; pvTrail.length = 0; pvTrail.push({ x: 100, y: 100, t: Date.now() });
    const br = pvBtn().getBoundingClientRect(), bx = br.left + br.width / 2, by = br.top + br.height / 2;
    pvAt = { x: 100 + (bx - 100) * 0.1, y: 100 + (by - 100) * 0.1 };
    previewFor(hov(bear));
    ok('crossing another card on the way to the button keeps the two-sided card', shown() && PV && PV.c.id === dfc.id && !!pvBtn(), `${shown()} ${PV && PV.c.name}`);
    pvHold = Date.now() + 900; pvAt = { x: 40, y: 40 }; pvTrail.length = 0; pvTrail.push({ x: 100, y: 100, t: Date.now() });
    previewFor(hov(bear));
    ok('…but moving the other way shows the other card at once', shown() && PV && PV.c.id === bear.id && !pvBtn(), `${shown()} ${PV && PV.c.name} ${!!pvBtn()}`);
    previewFor(hov(dfc));
    pvBtn().dispatchEvent(new MouseEvent('mouseover', { bubbles: true, clientX: 5, clientY: 5 }));
    ok('the mouse on the button does not take the preview away', shown() && !!pvBtn(), '');
    hidePreview();
    ok('hiding clears it', !shown() && PV === null, `${shown()}`);

    // ---------- the Flip button is where the mouse is: on the card, or by the name in a deck list ----------
    const press = (el, o = {}) => { for (const t of ['mousedown', 'mouseup', 'click']) el.dispatchEvent(new MouseEvent(t, { bubbles: true, cancelable: true, button: 0, detail: 1, ...o })); };
    ok('flipBtn: a two-sided card gets a button, a plain card and a split card do not', /data-flip=/.test(flipBtn(dfc)) && flipBtn(bear) === '' && flipBtn(split) === '' && /class="flipn"/.test(flipBtn(mdfc, 'flipn')), flipBtn(dfc).slice(0, 60));
    // the card list
    G.over = true; showTab('browse'); await wait(100);      // the lists can only be on screen when no game is on
    browseResults = [dfc, bear, split]; browseTotal = 3; browsePage = 0; renderBrowse();
    const tiles = [...document.querySelectorAll('#grid .tile')];
    ok('card list: only the two-sided card has a Flip button, on its picture', tiles.length === 3 && !!tiles[0].querySelector('.flipc') && !tiles[1].querySelector('.flipc') && !tiles[2].querySelector('.flipc'), `${tiles.length}`);
    const inLowerPart = (box, btn) => { const tr = box.getBoundingClientRect(), br = btn.getBoundingClientRect(); return br.width > 10 && br.left >= tr.left - 1 && br.right <= tr.right + 1 && br.bottom <= tr.bottom + 1 && br.top > tr.top + tr.height * 0.6; };
    ok('…the button sits inside the picture, in its lower part', inLowerPart(tiles[0], tiles[0].querySelector('.flipc')), JSON.stringify([tiles[0].getBoundingClientRect(), tiles[0].querySelector('.flipc').getBoundingClientRect()].map(r => [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)])));
    hidePreview(); previewFor(tiles[0]);
    ok('…and the preview under the mouse has no second button then', shown() && !pvBtn() && PV.own === true && /front\.jpg/.test(pvSrc()), `${shown()} ${!!pvBtn()} ${pvSrc()}`);
    let nt = toasts.length;
    press(tiles[0].querySelector('.flipc'));
    ok('pressing it turns the big picture over (once), and does not add the card to a deck', /back\.jpg/.test(pvSrc()) && toasts.length === nt, `${pvSrc()} toasts ${toasts.length - nt}`);
    press(tiles[0].querySelector('.flipc'));
    ok('…and again turns it back', /front\.jpg/.test(pvSrc()), pvSrc());
    press(tiles[0].querySelector('.flipc')); renderBrowse(); previewFor(document.querySelector('#grid .tile'));
    ok('the side you turned to stays when the list is drawn again under the mouse', /back\.jpg/.test(pvSrc()), pvSrc());
    nt = toasts.length; press(document.querySelector('#grid .tile img') || document.querySelector('#grid .tile'));
    ok('clicking the picture itself still adds the card (a message comes)', toasts.length > nt, `${toasts.length - nt}`);
    // a deck list
    decks.length = 0; const dk = newDeck('Flips'); curDeck = dk; deckAdd(dk, dfc, 1, false); deckAdd(dk, bear, 1, false); showTab('decks'); renderDecks();
    const rows = [...document.querySelectorAll('#deckMain .dline')], rowOf = c => rows.find(r => r.dataset.id === c.id);
    ok('deck list: the two-sided card has a Flip button right by its name, the plain card has none', !!rowOf(dfc) && !!rowOf(dfc).querySelector('.nm .flipn') && !!rowOf(bear) && !rowOf(bear).querySelector('.flipn'), `${rows.length}`);
    hidePreview(); previewFor(rowOf(dfc).querySelector('.nm'));
    ok('…hovering the name shows the card without a second button', shown() && !pvBtn() && /front\.jpg/.test(pvSrc()), `${shown()} ${!!pvBtn()} ${pvSrc()}`);
    const cnt = dk.cards.length; press(rowOf(dfc).querySelector('.flipn'));
    ok('…pressing it turns the picture over and changes nothing in the deck', /back\.jpg/.test(pvSrc()) && dk.cards.length === cnt && dk.cards.find(e => e.id === dfc.id).n === 1, `${pvSrc()}`);
    showTab('play'); await wait(100);
    // the hand and the table
    start(); const handDfc = give(dfc, 0), tbl = put(dfc, 0), dead = put(mdfc, 0, { faceDown: true }); render();
    const ciOf = u => document.querySelector(`.ci[data-uid="${u.uid}"]`);
    ok('in hand and on the table: the two-sided card has a Flip button at the bottom of the card', !!ciOf(handDfc) && !!ciOf(handDfc).querySelector('.flipc') && !!ciOf(tbl) && !!ciOf(tbl).querySelector('.flipc'), `${!!ciOf(handDfc)} ${!!ciOf(tbl)}`);
    ok('…a face-down card has none (it must not give itself away)', !!ciOf(dead) && !ciOf(dead).querySelector('.flipc'), '');
    ok('…and on the table it sits inside the card, in its lower part', inLowerPart(ciOf(tbl), ciOf(tbl).querySelector('.flipc')), JSON.stringify([ciOf(tbl).getBoundingClientRect(), ciOf(tbl).querySelector('.flipc').getBoundingClientRect()].map(r => [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)])));
    hidePreview(); previewFor(ciOf(tbl));
    ok('hovering the card on the table shows its front, with no second button', shown() && !pvBtn() && /front\.jpg/.test(pvSrc()), `${shown()} ${!!pvBtn()}`);
    press(ciOf(tbl).querySelector('.flipc'));
    ok('pressing the button turns the big picture over, and does not tap the card', /back\.jpg/.test(pvSrc()) && !tbl.tapped && tbl.atk == null, `${pvSrc()} tapped ${tbl.tapped}`);
    render(); previewAt && (pvAt = { x: -1, y: -1 });
    // a permanent that has transformed
    start(); const tf = put(dfc, 0); tf.flipped = true; bandSync(tf); render();
    ok('a permanent that has transformed is on the table as its back face', tf.card.id !== dfc.id && /Aberration/.test(tf.card.name), tf.card.name);
    ok('…and still has a Flip button', !!ciOf(tf) && !!ciOf(tf).querySelector('.flipc'), '');
    hidePreview(); previewFor(ciOf(tf));
    ok('hovering it shows the back it is on', shown() && /back\.jpg/.test(pvSrc()) && PV.c.id === dfc.id, `${shown()} ${pvSrc()} ${PV && PV.c.id}`);
    press(ciOf(tf).querySelector('.flipc'));
    ok('…and Flip shows its front', /front\.jpg/.test(pvSrc()), pvSrc());
    // a list without cards of its own
    hidePreview(); const plain = document.createElement('span'); plain.dataset.prev = dfc.id; previewFor(plain);
    ok('a name in a question list (no button of its own) still gets the Flip button under the preview', shown() && !!pvBtn() && PV.own === false, `${shown()} ${!!pvBtn()}`);
    hidePreview();

    // ---------- a big stack resolves by itself, quickly ----------
    start(); lib(0, 10); lib(1, 10); const srcX = put(stackSrc, 0);
    for (let i = 0; i < 20; i++) pushAbility(srcX, 0, 'You gain 1 life.', { ctx: {}, kind: 'trig' });
    ok('twenty triggers are on the stack', stackItems().length === 20, stackItems().length);
    let t0 = Date.now(); for (let k = 0; k < 700 && stackItems().length; k++) await wait(50);
    let dt = Date.now() - t0;
    ok('…and resolve by themselves in under 8 seconds', !stackItems().length && dt < 8000 && P(0).life === 60, `${stackItems().length} left, ${dt} ms, life ${P(0).life}`);
    start(3); lib(0, 10); lib(1, 10); lib(2, 10); const srcY = put(stackSrc, 1);
    for (let i = 0; i < 12; i++) pushAbility(srcY, 1, 'You gain 1 life.', { ctx: {}, kind: 'trig' });
    t0 = Date.now(); for (let k = 0; k < 700 && stackItems().length; k++) await wait(50);
    dt = Date.now() - t0;
    ok('with three players too: twelve triggers in under 8 seconds', !stackItems().length && dt < 8000 && P(1).life === 52, `${stackItems().length} left, ${dt} ms, life ${P(1).life}`);
    // somebody who can answer is still asked, and the pile waits for them
    start(); lib(0, 10); lib(1, 10); const srcZ = put(stackSrc, 0); give(shock, 1); mana(1, 'R');
    for (let i = 0; i < 6; i++) pushAbility(srcZ, 0, 'You gain 1 life.', { ctx: {}, kind: 'trig' });
    await wait(2500);
    ok('a player holding an instant they can pay for gets to answer: the stack waits', stackItems().length > 0 && stackItems().length < 6 || stackItems().length === 6, `${stackItems().length} left`);
    const waiting = stackItems().length, who = prioSeat();
    await wait(1500);
    ok('…and does not run away while they decide', stackItems().length === waiting && who === 1, `${stackItems().length} vs ${waiting}, priority seat ${who}`);
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
