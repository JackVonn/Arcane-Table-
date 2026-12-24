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
    ok('ten decks are built in: the five mono-colour ones, the three two-colour ones, Soverpain and the Hylda deck', STARTERS.length === 10 && decks.length === 10, decks.map(d => d.name).join(' | '));
    ok('no card name went unfound', !done.some(l => /not found/.test(l)), done.filter(l => /not found/.test(l)).join(' / '));
    const WANT = { 'mono-u-bruvac': ['Bruvac the Grandiloquent', 'U', ['The Mindskinner']], 'mono-r-hawkeye': ['Hawkeye, Young Avenger', 'R', ['Chainsaw', "Champion's Helm", 'Swiftfoot Boots', 'Fiery Confluence', 'Chandra, Torch of Defiance', 'Chandra, Pyrogenius', "Chandra, Flame's Catalyst"]], 'mono-g-fynn': ['Fynn, the Fangbearer', 'G', []],
                   'mono-b-shirei': ["Shirei, Shizo's Caretaker", 'B', ['Massacre Girl', 'Massacre Girl, Known Killer']], 'mono-w-myrel': ['Myrel, Shield of Argive', 'W', []] };
    const DUAL = { 'rw-feather': ['Feather, the Redeemed', 'WR', ['Unleash Fury', "Regent's Authority", 'Fell the Mighty', 'Spectacular Showdown', 'Goldspan Dragon']],
                   'wu-inniaz': ['Inniaz, the Gale Force', 'WU', ['Empyrean Eagle', "Sephara, Sky's Blade", 'Skycat Sovereign', 'Thunderclap Wyvern']],
                   'bg-morcant': ['High Perfect Morcant', 'BG', ['Lathril, Blade of the Elves', 'Abomination of Llanowar', "Trystan's Command", 'Sylvan Offering']] };
    Object.assign(WANT, DUAL);
    const mono = decks.filter(d => WANT[d.starter] && !DUAL[d.starter]), duals = decks.filter(d => DUAL[d.starter]);
    ok('the five mono-colour decks are all there', mono.length === 5, mono.map(d => d.starter).join());
    ok('the three two-colour decks are all there', duals.length === 3, duals.map(d => d.starter).join());
    for (const d of [...mono, ...duals]) {
      const [cmdr, col, must] = WANT[d.starter] || [], is = deckIssues(d), ents = deckEntries(d), names = ents.map(e => e.card.name);
      const cm = ents.filter(e => e.cmdr).map(e => e.card.name);
      const lands = ents.filter(e => /\bLand\b/.test(e.card.type.split(' // ')[0])).reduce((a, e) => a + e.n, 0);
      ok(`${col}: the commander is ${cmdr}`, cm.length === 1 && cm[0] === cmdr, cm.join());
      ok(`${col}: exactly 100 cards`, is.count === 100, String(is.count));
      ok(`${col}: every card is in the commander's colour`, !is.off.length, is.off.map(c => c.name).join());
      ok(`${col}: one copy of everything but basic lands`, !is.dupes.length, is.dupes.map(c => c.name).join());
      ok(`${col}: nothing to complain about, and it may be played`, !is.notes.length && !deckBlock(d), is.notes.join(' / ') + deckBlock(d));
      ok(`${col}: ${DUAL[d.starter] ? '20 to 37' : '33 to 37'} lands`, lands >= (DUAL[d.starter] ? 20 : 33) && lands <= 37, String(lands));
      ok(`${col}: has the cards asked for`, must.every(n => names.includes(n)), must.filter(n => !names.includes(n)).join());
    }
    // the Hylda deck is five cards short on purpose (the Decks tab says so); it only has to be whole, in its colours, and playable
    {
      const hy = decks.find(d => d.starter === 'mike-hylda'), is = hy && deckIssues(hy), cm = hy ? deckEntries(hy).filter(e => e.cmdr).map(e => e.card.name) : [];
      ok('Hylda: the commander is Hylda of the Icy Crown', cm.length === 1 && cm[0] === 'Hylda of the Icy Crown', cm.join());
      ok('Hylda: nothing off-colour or doubled, and it may be played', !!hy && !is.off.length && !is.dupes.length && !deckBlock(hy), hy ? is.off.map(c => c.name).concat(is.dupes.map(c => c.name)).join() + deckBlock(hy) : 'no deck');
    }
    // Soverpain (green-white cats): its companion Kaheera has the companion mark, so it waits outside the game and is not a commander. The deck is 97 cards and
    // the companion, which is not counted, so the Decks tab counts 97 and says so; it only has to be whole, in its colours, and playable
    {
      const sv = decks.find(d => d.starter === 'soverpain'), is = sv && deckIssues(sv), ents = sv ? deckEntries(sv) : [], names = ents.map(e => e.card.name);
      const cm = ents.filter(e => e.cmdr).map(e => e.card.name), cp = ents.filter(e => e.comp).map(e => e.card.name);
      ok('Soverpain: Sovereign Okinec Ahau is the commander', cm.join(' + ') === 'Sovereign Okinec Ahau', cm.join(' + '));
      ok('Soverpain: Kaheera, the Orphanguard is the companion, and not a commander', cp.join(' + ') === 'Kaheera, the Orphanguard' && !cm.includes('Kaheera, the Orphanguard'), cp.join(' + '));
      ok('Soverpain: 97 cards, the companion not counted', !!sv && is.count === 97, sv ? String(is.count) : 'no deck');
      ok('Soverpain: nothing off-colour or doubled, and it may be played', !!sv && !is.off.length && !is.dupes.length && !deckBlock(sv), sv ? is.off.map(c => c.name).concat(is.dupes.map(c => c.name)).join() + deckBlock(sv) : 'no deck');
      ok('Soverpain: the cats are there, and Ajani, Nacatl Pariah (red on its back) is not', ['Wild Nacatl', 'Kemba, Kha Regent', 'Ajani, Caller of the Pride', 'Pridemalkin', 'Path to Exile'].every(n => names.includes(n)) && !names.some(n => /^Ajani, Nacatl Pariah/.test(n)), names.filter(n => /Ajani|Pridemalkin/.test(n)).join());
    }
    show();
    // every deck in a bot's hands, two games of five players each
    pickOption = async () => 0; confirmBox = async () => true; askText = async (t, d) => d; pickMany = async (t, labels) => (labels.length ? [0] : []);
    const said = [], realLog = log; log = (m, c) => { said.push(String(m)); return realLog(m, c); };
    const hyl = decks.find(d => d.starter === 'mike-hylda'), sov = decks.find(d => d.starter === 'soverpain');
    const tables = [mono, [...duals, sov, hyl].filter(Boolean)];      // the five mono-colour decks, then the three two-colour decks, Soverpain and Hylda
    for (let game = 1; game <= (window.__dump ? 1 : 2); game++) {
      const before = (window.__errs || []).length, bb = botErrs.length;
      G = buildGame(tables[game - 1].map(d => ({ name: d.name.split(':')[0], bot: true, entries: deckEntries(d) })), 40, false);
      said.length = 0; openMulligans(G); render();
      let stuck = 0, last = '', turns = 0;
      for (let i = 0; i < 2500 && !G.over && G.turn <= 12; i++) {
        await wait(400);
        const key = G.turn + '/' + G.active + '/' + G.phase + '/' + G.seq;
        stuck = key === last ? stuck + 1 : 0; last = key; turns = G.turn;
        if (stuck > 150) break;
      }
      const cast = said.filter(m => /\bcasts?\b/i.test(m)).length;
      ok(`game ${game}: the bots play the ${tables[game - 1].length} decks without getting stuck`, stuck <= 150, `turn ${G.turn}, seat ${G.active}, ${G.phase}`);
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
