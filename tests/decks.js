// The built-in decks, checked against the real card list (window.__real, handed in by decks.sh):
// every name is a real card, the deck is 100 cards in its commander's colour with no repeats, and
// each deck is then played by a bot against the others to see that nothing breaks.
//   bash decks.sh
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const show = () => { let pre = document.getElementById('testout'); if (!pre) { pre = document.createElement('pre'); pre.id = 'testout'; document.body.appendChild(pre); } pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND'; };
  try {
    const botErrs = []; const warn = console.warn; console.warn = (...a) => { if (/Bot error/.test(String(a[0]))) botErrs.push(String((a[1] && (a[1].stack || a[1].message)) || a[1]).slice(0, 300)); warn.apply(console, a); };
    cacheCards((window.__real || []).map(c => ({ ...c, img: '', sm: '', back: '' })));
    decks = [];
    const done = await installStarters(true);
    ok('five decks are built in', STARTERS.length === 5 && decks.length === 5, decks.map(d => d.name).join(' | '));
    ok('no card name went unfound', !done.some(l => /not found/.test(l)), done.filter(l => /not found/.test(l)).join(' / '));
    const WANT = { 'mono-u-bruvac': ['Bruvac the Grandiloquent', 'U', ['The Mindskinner']], 'mono-r-hawkeye': ['Hawkeye, Young Avenger', 'R', []], 'mono-g-fynn': ['Fynn, the Fangbearer', 'G', []],
                   'mono-b-shirei': ["Shirei, Shizo's Caretaker", 'B', ['Massacre Girl', 'Massacre Girl, Known Killer']], 'mono-w-myrel': ['Myrel, Shield of Argive', 'W', []] };
    for (const d of decks) {
      const [cmdr, col, must] = WANT[d.starter] || [], is = deckIssues(d), ents = deckEntries(d), names = ents.map(e => e.card.name);
      const cm = ents.filter(e => e.cmdr).map(e => e.card.name);
      const lands = ents.filter(e => /\bLand\b/.test(e.card.type.split(' // ')[0])).reduce((a, e) => a + e.n, 0);
      ok(`${col}: the commander is ${cmdr}`, cm.length === 1 && cm[0] === cmdr, cm.join());
      ok(`${col}: exactly 100 cards`, is.count === 100, String(is.count));
      ok(`${col}: every card is in the commander's colour`, !is.off.length, is.off.map(c => c.name).join());
      ok(`${col}: one copy of everything but basic lands`, !is.dupes.length, is.dupes.map(c => c.name).join());
      ok(`${col}: nothing to complain about, and it may be played`, !is.notes.length && !deckBlock(d), is.notes.join(' / ') + deckBlock(d));
      ok(`${col}: 33 to 37 lands`, lands >= 33 && lands <= 37, String(lands));
      ok(`${col}: has the cards asked for`, must.every(n => names.includes(n)), must.filter(n => !names.includes(n)).join());
    }
    // an install from before the red deck changed: its Imodane deck becomes the Hawkeye deck, it is not left beside it
    {
      const fresh = decks; decks = [];
      const old = newDeck('Imodane: Burn the Messenger (mono-red burn)', 'commander'); old.starter = 'mono-r-imodane'; old.cards = [{ id: 'x-old', n: 1, cmdr: false }];
      await installStarters(true);
      const red = decks.filter(d => d.starter === 'mono-r-hawkeye');
      ok('an older install gets the new red deck in place of its old one, not beside it', decks.length === 5 && red.length === 1 && red[0].id === old.id && !decks.some(d => d.starter === 'mono-r-imodane'), decks.map(d => d.starter + ' / ' + d.name).join(' | '));
      ok('...which is named for its new commander and holds the new 100 cards', red.length === 1 && /^Hawkeye/.test(red[0].name) && deckIssues(red[0]).count === 100, red[0] && (red[0].name + ' ' + deckIssues(red[0]).count));
      decks = fresh;
    }
    show();
    // every deck in a bot's hands, two games of five players each
    pickOption = async () => 0; confirmBox = async () => true; askText = async (t, d) => d; pickMany = async (t, labels) => (labels.length ? [0] : []);
    const said = [], realLog = log; log = (m, c) => { said.push(String(m)); return realLog(m, c); };
    for (let game = 1; game <= (window.__dump ? 1 : 2); game++) {
      const before = (window.__errs || []).length, bb = botErrs.length;
      G = buildGame(decks.map(d => ({ name: d.name.split(':')[0], bot: true, entries: deckEntries(d) })), 40, false);
      said.length = 0; openMulligans(G); render();
      let stuck = 0, last = '', turns = 0;
      for (let i = 0; i < 2500 && !G.over && G.turn <= 12; i++) {
        await wait(400);
        const key = G.turn + '/' + G.active + '/' + G.phase + '/' + G.seq;
        stuck = key === last ? stuck + 1 : 0; last = key; turns = G.turn;
        if (stuck > 150) break;
      }
      const cast = said.filter(m => /\bcasts?\b/i.test(m)).length;
      ok(`game ${game}: the bots play the five decks without getting stuck`, stuck <= 150, `turn ${G.turn}, seat ${G.active}, ${G.phase}`);
      ok(`game ${game}: it got somewhere (round ${turns}${G.over ? ', finished' : ''})`, G.over || turns >= 8, 'round ' + turns);
      ok(`game ${game}: spells were cast`, cast > 20, String(cast));
      ok(`game ${game}: no errors`, (window.__errs || []).length === before && botErrs.length === bb, botErrs.slice(bb).join(' | '));
      out.push('NOTE game ' + game + ': ' + G.players.map(pl => `${pl.name} ${pl.lost ? 'out' : pl.life}`).join(', ') + `; round ${G.turn}; ${cast} spells`);
      if (window.__dump) out.push(...said.map(m => 'LOG ' + m));
      show();
    }
  } catch (e) { ok('threw', false, (e && (e.stack || e.message)) || String(e)); }
  show();
}, 400));
