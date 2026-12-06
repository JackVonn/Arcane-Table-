// Smothering Tithe: "that player may pay {2}. If the player doesn't, you create a Treasure token."   bash run.sh tests24.js
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const settle = async () => { for (let i = 0; i < 80 && (stackItems().length || resolving || tickBusy); i++) await wait(250); await wait(100); };
  let yes = true;
  pickOption = async () => 0; confirmBox = async () => yes; askText = async (t, d) => d;
  try {
    const mk = (name, type, mana, text, pt) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '' });
    const plains = mk('Plains', 'Basic Land — Plains', '', '({T}: Add {W}.)');
    const put = (card, p, extra) => { const x = inst(card, p); delete x.sick; Object.assign(x, extra || {}); G.players[p].z.battlefield.push(x); return x; };
    const fresh = () => { G = buildGame([0, 1, 2].map(i => ({ name: 'P' + i, bot: false, entries: [{ card: plains, n: 30, cmdr: false }] })), 40, false); G.active = 0; G.phase = 'main1'; yes = true; put(mk('Smothering Tithe', 'Enchantment', '{3}{W}', 'Whenever an opponent draws a card, that player may pay {2}. If the player doesn\'t, you create a Treasure token.'), 0); render(); };
    const treasures = () => G.players[0].z.battlefield.filter(x => x.card.name === 'Treasure').length;
    const byHand = () => G.log.filter(l => /by hand/i.test(l.msg)).map(l => l.msg);

    fresh();
    draw(1, 1); await settle();
    ok('an opponent with no mana draws: I get a Treasure', treasures() === 1, `${treasures()} ${byHand().join('|')}`);
    put(plains, 1); put(plains, 1);
    draw(1, 1); await settle();
    ok('an opponent who pays {2}: no Treasure, and their lands are tapped', treasures() === 1 && G.players[1].z.battlefield.filter(x => x.tapped).length === 2, `${treasures()} ${G.players[1].z.battlefield.filter(x => x.tapped).length}`);
    put(plains, 2); put(plains, 2); yes = false;
    draw(2, 1); await settle();
    ok('an opponent who could pay but says no: I get a Treasure', treasures() === 2 && !G.players[2].z.battlefield.some(x => x.tapped), treasures());
    draw(0, 1); await settle();
    ok('my own draw does nothing', treasures() === 2 && !stackItems().length);
    ok('nothing was left by hand', !byHand().length, byHand().join('|'));
  } catch (e) { out.push('EXCEPTION ' + e.message + '\n' + (e.stack || '')); }
  document.body.insertAdjacentHTML('beforeend', '<pre id="testout">' + esc(out.concat(window.__errs.map(e => 'ERROR ' + e)).join('\n')) + '\nEND</pre>');
}, 1500));
