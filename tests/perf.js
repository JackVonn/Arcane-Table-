window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  try {
    const mk = (name, type, mana, text, pt) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: 2, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '' });
    const forest = mk('Forest', 'Basic Land — Forest', '', '({T}: Add {G}.)');
    showTab('play');
    G = buildGame([0, 1, 2, 3].map(i => ({ name: 'P' + i, bot: i > 0, entries: [{ card: forest, n: 40, cmdr: false }] })), 40, false);
    for (let p = 0; p < 4; p++) { for (let i = 0; i < 9; i++) { const x = inst(forest, p); G.players[p].z.battlefield.push(x); } for (let i = 0; i < 8; i++) { const x = inst(mk('Bear ' + i, 'Creature — Bear', '{1}{G}', '{1}{G}: This creature gets +1/+1 until end of turn.', '2/2'), p); delete x.sick; G.players[p].z.battlefield.push(x); } }
    for (let i = 0; i < 6; i++) G.players[0].z.hand.push(inst(mk('Spell ' + i, 'Creature — Elf', '{2}{G}', '', '2/2'), 0));
    const time = (label, fn, n = 30) => { const t = performance.now(); for (let i = 0; i < n; i++) fn(); out.push(`${label}: ${((performance.now() - t) / n).toFixed(1)} ms`); };
    for (const view of [false, true]) {
      $('#tableView').checked = view; render();
      time(`view=${view ? 'table' : 'boards'} render (everything)`, () => render());
      time('  plain redraw only', () => renderPlain());
      time('  hintPlayable', () => hintPlayable());
      time('  drawArrows', () => { document.getElementById('arrowLayer').dataset.sig = 'x'; drawArrows(); });
      time('  fxPlay', () => fxPlay());
      time('  chatRender', () => chatRender());
      time('  endCard', () => endCard());
    }
  } catch (e) { out.push('EXCEPTION ' + e.message + '\n' + e.stack); }
  document.body.insertAdjacentHTML('beforeend', '<pre id="testout">' + out.map(l => 'T ' + l).join('\n') + '\nEND</pre>');
}, 1500));
