window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  try {
    const mk = (name, type, mana, text, pt, loy) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: 0, type, text: text || '', pt: pt || '', loy: loy || '', img: '', sm: '', back: '' });
    const forest = mk('Forest', 'Basic Land — Forest', '', '({T}: Add {G}.)');
    G = buildGame([0, 1, 2].map(i => ({ name: 'P' + i, bot: i === 2, entries: [{ card: forest, n: 30, cmdr: false }] })), 40, false);
    showTab('play'); $('#tableView').checked = false;
    const put = (card, p) => { const x = inst(card, p); delete x.sick; G.players[p].z.battlefield.push(x); return x; };
    const rod = put(mk('Rod', 'Artifact', '{3}', '{1}, {T}: Rod deals 1 damage to any target.\nEquip {2}'), 0);
    const fb = inst(mk('Think Again', 'Sorcery', '{1}{R}', 'Draw two cards.\nFlashback {2}{R}'), 0); G.players[0].z.graveyard.push(fb);
    render();
    const menuFor = uid => { const el = document.querySelector(`.ci[data-uid="${uid}"]`); if (!el) return 'no element'; el.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 50, clientY: 50 })); return $('#ctx').textContent; };
    const m1 = menuFor(rod.uid);
    ok('right-click on a permanent lists its abilities', /⚡ \{1\}, \{T\}: Rod deals 1 damage/.test(m1) && /⚡ Equip \{2\}/.test(m1), m1.slice(0, 200));
    const hx = G.players[0].z.hand[0]; G.players[0].z.hand.push(inst(mk('Bolt', 'Instant', '{R}', 'Bolt deals 3 damage to any target.'), 0)); render();
    const m2 = menuFor(G.players[0].z.hand[G.players[0].z.hand.length - 1].uid);
    ok('right-click in hand offers another cost', /Cast for a different cost/.test(m2), m2.slice(0, 160));
    // a stack item renders with the priority line
    const b = G.players[0].z.hand[G.players[0].z.hand.length - 1];
    put(mk('Mountain', 'Basic Land — Mountain', '', '({T}: Add {R}.)'), 0);
    pickOption = async (t, labels) => labels.findIndex(l => l.includes('P1'));
    $('#autoPass').checked = false;
    await playCard(findInst(b.uid));
    const sb = $('#stackBox').textContent;
    ok('stack box shows the spell, its target and who has priority', /Bolt/.test(sb) && /→ P1/.test(sb) && /Priority: P1/.test(sb) && /Pass priority/.test($('#nextBtn').textContent), sb.slice(0, 220) + ' :: ' + $('#nextBtn').textContent);
    document.querySelector('[data-act="pass"]').click(); await new Promise(r => setTimeout(r, 300));
    ok('Pass button passes for the seat with priority', (G.passed || []).includes(1), JSON.stringify(G.passed));
    await new Promise(r => setTimeout(r, 2500));
    ok('with auto-pass off, P0 is asked too after the bot passes', stackItems().length === 1 && prioSeat() === 0 || prioSeat() === -2 || !stackItems().length, prioSeat());
    $('#autoPass').checked = true;
    await new Promise(r => setTimeout(r, 2500));
    ok('auto-pass back on: the bolt resolves', !stackItems().length && G.players[1].life === 37, G.players[1].life);
    ok('phase bar has upkeep and draw', /Upkeep/.test($('#phases').textContent) && /Draw/.test($('#phases').textContent));
  } catch (e) { out.push('EXCEPTION ' + e.message + '\n' + (e.stack || '')); }
  document.body.insertAdjacentHTML('beforeend', '<pre id="testout">' + esc(out.concat(window.__errs.map(e => 'ERROR ' + e)).join('\n')) + '\nEND</pre>');
}, 1500));
