(() => {
  const out = [];
  try {
    const mk = (name, type, mana, text, pt) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: 2, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '' });
    const forest = mk('Forest', 'Basic Land — Forest', '', '({T}: Add {G}.)');
    showTab('play');
    G = buildGame([0, 1, 2, 3].map(i => ({ name: 'P' + i, bot: i > 0, entries: [{ card: forest, n: 40, cmdr: false }] })), 40, false);
    for (let p = 0; p < 4; p++) {
      for (let i = 0; i < 9; i++) G.players[p].z.battlefield.push(inst(forest, p));
      for (let i = 0; i < 8; i++) { const x = inst(mk('Bear ' + i, 'Creature — Bear Cat', '{1}{G}', i % 2 ? 'Other Cats you control get +1/+1.\nWhenever another creature you control dies, you gain 1 life.' : '{1}{G}: This creature gets +1/+1 until end of turn.', '2/2'), p); delete x.sick; G.players[p].z.battlefield.push(x); }
    }
    for (let i = 0; i < 6; i++) G.players[0].z.hand.push(inst(mk('Spell ' + i, 'Creature — Elf', '{2}{G}', '', '2/2'), 0));
    const time = (label, fn, n = 20) => { const t = performance.now(); for (let i = 0; i < n; i++) fn(); out.push(`${label}: ${((performance.now() - t) / n).toFixed(2)} ms`); };
    for (const view of [false, true]) {
      $('#tableView').checked = view; render();
      out.push(`--- ${view ? 'table view' : 'boards view'}: 4 players, 17 permanents each`);
      time('whole screen update', () => render());
      time('  the old redraw alone', () => renderPlain());
      time('  glow hints (state unchanged)', () => hintPlayable());
      time('  glow hints (state changed)', () => { HINT.sig = ''; hintPlayable(); });
      time('  arrows, nothing to draw', () => { document.getElementById('arrowLayer').dataset.sig = 'x'; drawArrows(); });
      time('  effects', () => fxPlay());
      time('  chat', () => chatRender());
    }
    const all = []; G.players.forEach((pl, p) => pl.z.battlefield.forEach(x => all.push([x, p])));
    time('pt + keywords of all 68 permanents', () => all.forEach(([x, p]) => { pt(x, p); kws(x, p); }));
    time('checkState', () => checkState());
    time('botAttack planning', () => { const s = toggleAttack; toggleAttack = () => {}; try { botAttack(1); } finally { toggleAttack = s; } });
    const atk = G.players[0].z.battlefield.filter(isCreature); atk.forEach(x => { x.atkP = 1; x.atk = 'P1'; });
    render();
    time('arrows with 8 attackers', () => { document.getElementById('arrowLayer').dataset.sig = 'x'; drawArrows(); });
    time('whole screen update with 8 attackers', () => render());
  } catch (e) { out.push('EXCEPTION ' + e.message + '\n' + e.stack); }
  document.body.insertAdjacentHTML('beforeend', '<pre id="testout">' + out.join('\n') + '\nEND</pre>');
})();
