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
    ok('fifteen decks are built in: the five mono-colour ones, the seven two-colour ones, the colourless one, Soverpain and the Hylda deck', STARTERS.length === 15 && decks.length === 15, decks.map(d => d.name).join(' | '));
    ok('no card name went unfound', !done.some(l => /not found/.test(l)), done.filter(l => /not found/.test(l)).join(' / '));
    const WANT = { 'mono-u-bruvac': ['Bruvac the Grandiloquent', 'U', ['The Mindskinner']], 'mono-r-hawkeye': ['Hawkeye, Young Avenger', 'R', ['Chainsaw', "Champion's Helm", 'Swiftfoot Boots', 'Fiery Confluence', 'Chandra, Torch of Defiance', 'Chandra, Pyrogenius', "Chandra, Flame's Catalyst"]], 'mono-g-fynn': ['Fynn, the Fangbearer', 'G', []],
                   'mono-b-shirei': ["Shirei, Shizo's Caretaker", 'B', ['Massacre Girl', 'Massacre Girl, Known Killer']], 'mono-w-myrel': ['Myrel, Shield of Argive', 'W', []] };
    const DUAL = { 'rw-feather': ['Feather, the Redeemed', 'WR', ['Unleash Fury', "Regent's Authority", 'Fell the Mighty', 'Spectacular Showdown', 'Goldspan Dragon']],
                   'wu-inniaz': ['Inniaz, the Gale Force', 'WU', ['Empyrean Eagle', "Sephara, Sky's Blade", 'Skycat Sovereign', 'Thunderclap Wyvern']],
                   'bg-morcant': ['High Perfect Morcant', 'BG', ['Lathril, Blade of the Elves', 'Abomination of Llanowar', "Trystan's Command", 'Sylvan Offering']],
                   'wb-drana': ['Drana and Linvala', 'WB', ['Lyra Dawnbringer', 'Resplendent Angel', "Sephara, Sky's Blade", 'Bruna, the Fading Light', 'Gisela, the Broken Blade', 'Avacyn, Angel of Hope', 'Akroma, Angel of Wrath']],
                   'ub-runo': ['Runo Stromkirk // Krothuss, Lord of the Deep', 'UB', ['Spawning Kraken', 'Hullbreaker Horror', 'Starwinder', 'Stormtide Leviathan', 'Deep-Sea Kraken', 'Whelming Wave', 'Halimar Depths', 'Mortuary Mire']],
                   'br-rakdos': ['Rakdos, Lord of Riots', 'BR', ['Spear Spewer', 'Creeping Bloodsucker', 'Thermo-Alchemist', 'Lightning Bolt', 'Flame Rift', 'Sanctum of Stone Fangs', 'Leechridden Swamp', 'Archfiend of Despair', 'Dread Cacodemon', "Liliana's Contract"]],
                   'br-rakdos-big': ['Rakdos, Lord of Riots', 'BR', ['Platinum Angel', 'Kozilek, Butcher of Truth', 'Ulamog, the Infinite Gyre', 'Emrakul, the Promised End', 'It That Betrays', 'Through the Breach', 'Heartless Hidetsugu', 'Eye of Ugin', 'Boltwave', 'Entomb', 'Ancient Cellarspawn', 'Bloodletter of Aclazotz', 'Sol Ring', "Sarkhan's Unsealing", 'Neheb, the Eternal']] };
    const CLESS = { 'colourless-omnath': ['Omnath, Locus of the Void', 'colourless', ['Sol Ring', 'Forsaken Monument', 'Ultima, Origin of Oblivion', 'Zhulodok, Void Gorger', "Commander's Plate", 'Urza\'s Tower', 'Wastes', "Seer's Sundial", 'Ulamog, the Ceaseless Hunger']] };
    Object.assign(WANT, DUAL, CLESS);
    const mono = decks.filter(d => WANT[d.starter] && !DUAL[d.starter] && !CLESS[d.starter]), duals = decks.filter(d => DUAL[d.starter]), clear = decks.filter(d => CLESS[d.starter]);
    ok('the five mono-colour decks are all there', mono.length === 5, mono.map(d => d.starter).join());
    ok('the seven two-colour decks are all there', duals.length === 7, duals.map(d => d.starter).join());
    ok('the colourless deck is there', clear.length === 1, clear.map(d => d.starter).join());
    for (const d of [...mono, ...duals, ...clear]) {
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
    // Drana and Linvala (white-black Angels): the deck is about Angels, Gisela and Bruna are both in so they can meld, and Archangel Avacyn (red on her back) is not
    {
      const dr = decks.find(d => d.starter === 'wb-drana'), ents = dr ? deckEntries(dr) : [], names = ents.map(e => e.card.name);
      const front = e => e.card.type.split(' // ')[0];
      const angels = ents.filter(e => !e.cmdr && /\bCreature\b/.test(front(e)) && /\bAngel\b/.test(front(e))).reduce((a, e) => a + e.n, 0);
      ok('Drana and Linvala: heavy on Angels (at least 30 Angel creatures besides the commander)', angels >= 30, String(angels));
      ok('Drana and Linvala: Gisela and Bruna are both there, so they can meld into Brisela', ['Gisela, the Broken Blade', 'Bruna, the Fading Light'].every(n => names.includes(n)), names.filter(n => /Gisela|Bruna/.test(n)).join());
      ok('Drana and Linvala: Archangel Avacyn (red-white) is not in it', !names.includes('Archangel Avacyn'));
    }
    // Runo Stromkirk // Krothuss (blue-black sea monsters): Runo turns over when the top card is a creature of mana value 6 or more, so the deck has many of them, and
    // Krothuss copies a Kraken, Leviathan, Octopus or Serpent twice, so most of the creatures are those
    {
      const ru = decks.find(d => d.starter === 'ub-runo'), ents = ru ? deckEntries(ru) : [];
      const front = e => e.card.type.split(' // ')[0], crs = ents.filter(e => !e.cmdr && /\bCreature\b/.test(front(e)));
      const big = crs.filter(e => e.card.cmc >= 6).reduce((a, e) => a + e.n, 0), sea = crs.filter(e => /\b(Kraken|Leviathan|Octopus|Serpent)\b/.test(front(e))).reduce((a, e) => a + e.n, 0);
      ok('Runo: at least 15 creatures of mana value 6 or more, so he turns over often', big >= 15, String(big));
      ok('Runo: at least 20 Krakens, Leviathans, Octopuses and Serpents', sea >= 20, String(sea));
    }
    // Rakdos, Lord of Riots (black-red Demons): he can only be cast once an opponent has lost life, so the deck is full of things that cost them life, and most of its creatures are Demons
    {
      const rk = decks.find(d => d.starter === 'br-rakdos'), ents = rk ? deckEntries(rk) : [];
      const front = e => e.card.type.split(' // ')[0], crs = ents.filter(e => !e.cmdr && /\bCreature\b/.test(front(e)));
      const demons = crs.filter(e => /\bDemon\b/.test(front(e))).reduce((a, e) => a + e.n, 0);
      ok('Rakdos: at least 20 Demons besides the commander', demons >= 20, String(demons));
    }
    // Rakdos, Lord of Riots (black-red huge creatures): the same commander as the Demon deck, but here most creatures are enormous, because his discount takes the cost away; many have annihilator, and the cheap ones all cost the opponents life
    {
      const rb = decks.find(d => d.starter === 'br-rakdos-big'), ents = rb ? deckEntries(rb) : [];
      const front = e => e.card.type.split(' // ')[0], crs = ents.filter(e => !e.cmdr && /\bCreature\b/.test(front(e)));
      const big = crs.filter(e => e.card.cmc >= 7).reduce((a, e) => a + e.n, 0), anni = crs.filter(e => /annihilator/i.test(e.card.text || '')).reduce((a, e) => a + e.n, 0), cheap = crs.filter(e => e.card.cmc <= 3);
      ok('Rakdos, big: at least 20 creatures of mana value 7 or more', big >= 20, String(big));
      ok('Rakdos, big: at least 6 creatures with annihilator', anni >= 6, String(anni));
      ok('Rakdos, big: at most 10 creatures of mana value 3 or less, and every one of them costs the opponents life (or looks at the life they lost)', cheap.length <= 10 && cheap.every(e => /\b(lose|loses|lost)\b|damage to each (opponent|player)/.test(e.card.text || '')), cheap.length + ' ' + cheap.filter(e => !/\b(lose|loses|lost)\b|damage to each (opponent|player)/.test(e.card.text || '')).map(e => e.card.name).join());
      const rocks = ents.filter(e => /\bArtifact\b/.test(front(e)) && !/\bCreature\b/.test(front(e)) && /\{T\}: Add \{C\}/.test(e.card.text || '') && !/\{[BR]\}|any (color|type)/.test(e.card.text || '')), twoC = ents.filter(e => /\bLand\b/.test(front(e)) && /Add \{C\}\{C\}/.test(e.card.text || ''));
      ok('Rakdos, big: Sol Ring is the only mana rock that makes only colourless mana, and no land makes two (his discount takes the colourless cost away)', rocks.length === 1 && rocks[0].card.name === 'Sol Ring' && !twoC.length, rocks.map(e => e.card.name).concat(twoC.map(e => e.card.name)).join());
    }
    // Omnath, Locus of the Void (no colour): plenty of Wastes for the lands that fetch basic lands, mana rocks and Eldrazi, and no card with a colour (the check above); Tron is there
    {
      const om = decks.find(d => d.starter === 'colourless-omnath'), ents = om ? deckEntries(om) : [], names = ents.map(e => e.card.name);
      const front = e => e.card.type.split(' // ')[0], n = f => ents.filter(f).reduce((a, e) => a + e.n, 0);
      ok('Omnath: at least 10 Wastes, for the lands that fetch a basic land', n(e => e.card.name === 'Wastes') >= 10, String(n(e => e.card.name === 'Wastes')));
      ok('Omnath: at least 10 mana rocks', n(e => !/\bLand\b/.test(front(e)) && /\{T\}: Add \{C\}/.test(e.card.text || '')) >= 10, String(n(e => !/\bLand\b/.test(front(e)) && /\{T\}: Add \{C\}/.test(e.card.text || ''))));
      ok('Omnath: at least 12 Eldrazi creatures', n(e => !e.cmdr && /\bCreature\b/.test(front(e)) && /\bEldrazi\b/.test(front(e))) >= 12, String(n(e => !e.cmdr && /\bCreature\b/.test(front(e)) && /\bEldrazi\b/.test(front(e)))));
      ok('Omnath: all three Urza lands are there', ["Urza's Mine", "Urza's Power Plant", "Urza's Tower"].every(x => names.includes(x)), names.filter(x => /^Urza's (Mine|Power|Tower)/.test(x)).join());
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
    const drana = decks.find(d => d.starter === 'wb-drana'), runo = decks.find(d => d.starter === 'ub-runo'), rakdos = decks.find(d => d.starter === 'br-rakdos'), big = decks.find(d => d.starter === 'br-rakdos-big'), omnath = decks.find(d => d.starter === 'colourless-omnath');
    const tables = [mono, [...duals.filter(d => d !== drana && d !== runo && d !== rakdos && d !== big), sov, hyl].filter(Boolean), [drana, runo, rakdos, big, omnath].filter(Boolean)];      // the five mono-colour decks; the three older two-colour decks, Soverpain and Hylda; the Angel, sea monster, two Rakdos and colourless decks
    for (let game = 1; game <= (window.__dump ? 1 : 3); game++) {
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
      ok(`game ${game}: spells were cast (a game that is over early may have fewer: the Angel deck ends game 3 in eight rounds)`, cast > 20 || (G.over && cast >= 10), String(cast));
      ok(`game ${game}: no errors`, (window.__errs || []).length === before && botErrs.length === bb, botErrs.slice(bb).join(' | '));
      out.push('NOTE game ' + game + ': ' + G.players.map(pl => `${pl.name} ${pl.lost ? 'out' : pl.life}`).join(', ') + `; round ${G.turn}; ${cast} spells`);
      if (window.__dump) out.push(...said.map(m => 'LOG ' + m));
      show();
    }
  } catch (e) { ok('threw', false, (e && (e.stack || e.message)) || String(e)); }
  show();
}, 400));
