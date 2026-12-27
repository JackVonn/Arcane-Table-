// @memory-storage
// Dragging a card of yours onto ANY battlefield plays it: a card from the hand (or the command zone, or a flashback card in the graveyard) is cast as usual even when it is let go a
// little too high, on an opponent's battlefield. It used to answer "Play your cards onto your own battlefield" and do nothing. With the rules off it comes down on your own side.
//   bash run.sh tests176.js      (expects 21 checks)
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  confirmBox = async () => true;
  try {
    const mk = (name, type, mana, text, pt, cmc) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: cmc || 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '' });
    const land = mk('Wastes', 'Basic Land', '', '{T}: Add {C}.');
    const scout = mk('Test Scout', 'Creature — Cat Scout', '{G}', '', '1/1', 1);
    const bolt = mk('Test Bolt', 'Instant', '{R}', 'Test Bolt deals 3 damage to any target.', '', 1);
    const okinec = mk('Test Okinec', 'Legendary Creature — Cat Noble', '{3}{G}{W}', '', '2/2', 5);
    const flash = mk('Test Flash', 'Instant', '{3}{U}', 'Test Flash deals 1 damage to any target.\nFlashback {R}', '', 4);
    const ogre = mk('Test Ogre', 'Creature — Ogre', '{4}{R}{R}', '', '5/5', 6);
    Cards.add([land, scout, bolt, okinec, flash, ogre]);
    showTab('play'); await wait(200);
    const P = i => G.players[i];
    const start = (rules = true) => {
      ACT = null;
      const seat = (name, i) => ({ name, bot: false, entries: [{ card: land, n: 60, cmdr: false }, ...(i === 0 ? [{ card: okinec, n: 1, cmdr: true }] : [])] });
      G = buildGame(['Ann', 'Bob'].map((nm, i) => seat(nm, i)), 40, false);
      G.mull = {}; mullBusy = false; gateFor = 0; G.revealed = true; G.rules = rules; G.active = 0; G.phase = 'main1'; G.draws = null; G.viewHand = 0;
      G.players.forEach(pl => { pl.z.hand.length = 0; });
      $('#autoUD').checked = true;
      render();
    };
    const give = (c, p = 0, zone = 'hand') => { const y = inst(c, p); P(p).z[zone].push(y); log('test: card'); render(); return y; };
    const where = x => (findInst(x.uid) || {}).zone, owner = x => (findInst(x.uid) || {}).p;
    const settle = async () => { for (let k = 0; k < 60 && (stackItems().length || resolving); k++) { if (!resolving) await resolveTop(); await wait(50); } };
    const mana = (p, s) => { const po = poolOf(P(p)); for (const ch of s) po[ch]++; };
    let toasts = [];
    const toast0 = toast; toast = (m, t) => { toasts.push(String(m)); return toast0(m, t); };
    const lastToast = () => toasts[toasts.length - 1] || '';
    pickTarget = async (t, cands) => cands.find(c => c.k === 'player' && c.p === 1) || cands[0];
    pickOption = async () => 0; pickMany = async () => []; pickPlayer = async (t, opts, dflt) => dflt != null ? dflt : opts[0];
    pickCards = async (t, items, o) => items.slice(0, (o && o.need) || 1).map(i => i.uid);
    askText = async () => '0';
    // the battlefield drop area of one player, as it is on the table
    const bfOf = p => [...document.querySelectorAll('.drop[data-zone="battlefield"]')].find(d => { const h = d.closest('[data-p]'); return h && +h.dataset.p === p; });
    // drag a card by its picture and let go on a battlefield: dragstart on the card itself, then over and drop on the target
    const drag = async (x, p) => {
      const el = document.querySelector('.ci[data-uid="' + x.uid + '"]'), tgt = bfOf(p), dt = new DataTransfer();
      if (!el || !tgt) return 'no ' + (el ? 'battlefield of ' + p : 'card');
      el.dispatchEvent(new DragEvent('dragstart', { bubbles: true, cancelable: true, dataTransfer: dt }));
      tgt.dispatchEvent(new DragEvent('dragover', { bubbles: true, cancelable: true, dataTransfer: dt }));
      tgt.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: dt }));
      el.dispatchEvent(new DragEvent('dragend', { bubbles: true }));
      await wait(80); await settle(); return '';
    };
    const OWN = 'Play your cards onto your own battlefield';
    const noOwnToast = () => !toasts.some(t => t === OWN);

    // ---------- the rules on ----------
    start(); mana(0, 'G'); toasts.length = 0;
    const s1 = give(scout);
    ok('the table has a battlefield for each player to drop on', !!bfOf(0) && !!bfOf(1));
    ok('(drop on your own battlefield) a creature is cast and comes into play for you', await drag(s1, 0) === '' && where(s1) === 'battlefield' && owner(s1) === 0, where(s1) + ' of ' + owner(s1) + ' ' + lastToast());

    start(); mana(0, 'G'); toasts.length = 0;
    const s2 = give(scout);
    ok('(drop on an OPPONENT\'S battlefield) the same creature is cast too', await drag(s2, 1) === '' && where(s2) === 'battlefield', where(s2) + ' ' + lastToast());
    ok('…it comes down on YOUR side, not the opponent\'s', owner(s2) === 0 && !P(1).z.battlefield.some(y => y.uid === s2.uid), 'owner ' + owner(s2));
    ok('…and it was paid for: the green mana is gone', Object.values(P(0).pool || {}).reduce((a, v) => a + v, 0) === 0);
    ok('…and there is no error message about the battlefield', noOwnToast(), toasts.join(' | '));

    start(); toasts.length = 0;
    const l1 = give(land);
    ok('a land let go on an opponent\'s battlefield is played as your land', await drag(l1, 1) === '' && where(l1) === 'battlefield' && owner(l1) === 0 && P(0).landsPlayed === 1, where(l1) + ' ' + owner(l1) + ' ' + P(0).landsPlayed);
    const l2 = give(land); toasts.length = 0; await drag(l2, 1);
    ok('…a second land the same turn is refused the way it is on your own side (and stays in hand)', where(l2) === 'hand' && noOwnToast(), where(l2) + ' | ' + toasts.join(' | '));

    start(); mana(0, 'R'); toasts.length = 0;
    const b1 = give(bolt);
    await drag(b1, 1);
    ok('an instant dropped on an opponent\'s battlefield is cast (and resolves)', where(b1) === 'graveyard' && noOwnToast(), where(b1) + ' | ' + toasts.join(' | '));
    ok('…and aimed the way a cast from the hand is (it hit Bob, 3 damage)', P(1).life === 37, 'Bob ' + P(1).life);

    start(); mana(0, 'GGWWCCC'); toasts.length = 0;
    const c1 = P(0).z.command[0];
    ok('the commander is in the command zone', !!c1 && where(c1) === 'command');
    if (c1) {
      const el = document.querySelector('.ci[data-uid="' + c1.uid + '"]');
      ok('(a commander has its picture on the table to drag)', !!el);
      if (el) { await drag(c1, 1); }
      ok('a commander dragged from the command zone onto an opponent\'s battlefield is cast, on your side', where(c1) === 'battlefield' && owner(c1) === 0 && noOwnToast(), where(c1) + ' ' + owner(c1) + ' | ' + toasts.join(' | '));
    }

    start(); toasts.length = 0;
    const o1 = give(ogre);
    await drag(o1, 1);
    ok('with no mana to pay it stays in the hand, and the message is about the cost, not about whose battlefield it was', where(o1) === 'hand' && noOwnToast() && toasts.length > 0, where(o1) + ' | ' + toasts.join(' | '));
    const o1own = toasts.slice(); toasts.length = 0;
    await drag(o1, 0);
    ok('…the same message as dropping it on your own battlefield', toasts.join('|') === o1own.join('|'), toasts.join(' | ') + ' // ' + o1own.join(' | '));

    start(); mana(0, 'R'); toasts.length = 0;
    const f1 = give(flash, 0, 'graveyard');
    const gy = P(0).z.graveyard.some(y => y.uid === f1.uid);
    await drag(f1, 1).catch(() => { });
    // a graveyard card has no picture on the table to drag: drive the drop the way the page does it
    if (where(f1) === 'graveyard') {
      const dt = new DataTransfer(); dt.setData('text/plain', String(f1.uid));
      bfOf(1).dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: dt })); await wait(80); await settle();
    }
    ok('a flashback card in the graveyard dropped on an opponent\'s battlefield is cast with its flashback cost', gy && where(f1) === 'exile' && noOwnToast(), where(f1) + ' | ' + toasts.join(' | '));

    // ---------- things that are not changed ----------
    start(); toasts.length = 0;
    const s3 = give(scout, 1);
    await drag(s3, 0);
    ok('another player\'s card can still not be picked up', where(s3) === 'hand' && owner(s3) === 1, where(s3) + ' ' + owner(s3));
    start(); const s4 = give(scout, 0, 'battlefield'); render(); toasts.length = 0;
    await drag(s4, 1);
    ok('a permanent already in play is still not moved to an opponent by a drag (rules on)', owner(s4) === 0 && where(s4) === 'battlefield', where(s4) + ' ' + owner(s4) + ' | ' + toasts.join(' | '));

    // ---------- the rules off ----------
    start(false); toasts.length = 0;
    const s5 = give(scout);
    await drag(s5, 0);
    ok('rules off: a card dropped on your own battlefield is put there', where(s5) === 'battlefield' && owner(s5) === 0, where(s5) + ' ' + owner(s5));
    start(false); toasts.length = 0;
    const s6 = give(scout);
    await drag(s6, 1);
    ok('rules off: dropped on an opponent\'s battlefield it comes down on yours, with no message', where(s6) === 'battlefield' && owner(s6) === 0 && !P(1).z.battlefield.some(y => y.uid === s6.uid) && noOwnToast(), where(s6) + ' ' + owner(s6) + ' | ' + toasts.join(' | '));
    start(false); const s7 = give(scout, 0, 'battlefield'); render(); toasts.length = 0;
    await drag(s7, 1);
    ok('rules off: a permanent you drag onto an opponent\'s battlefield is still handed over (that is a move by hand)', owner(s7) === 1, where(s7) + ' ' + owner(s7));
  } catch (e) { out.push('EXCEPTION ' + e.message + '\n' + (e.stack || '')); }
  document.body.insertAdjacentHTML('beforeend', '<pre id="testout">' + esc(out.concat(window.__errs.map(e => 'ERROR ' + e)).join('\n')) + '\nEND</pre>');
}, 2500));
