// The Hylda deck as a built-in deck.   bash run-server.sh tests104.js   (needs Scryfall through the server)
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const S = STARTERS.find(s => s.key === 'mike-hylda');
    ok('the deck is one of the built-in decks', !!S);
    ok('it is a Commander deck called after its commander', S.format === 'commander' && S.name === 'Hylda of the Icy Crown', S && S.name);

    // what the written list says, before any looking up
    const parsed = parseList(S.list);
    const asked = parsed.reduce((a, e) => a + e.n, 0);
    ok('the list is the 95 cards Mike wrote down', asked === 95, 'counted ' + asked);
    ok('21 Plains and 12 Island, as written', parsed.some(e => e.n === 21 && /^plains$/i.test(e.name)) && parsed.some(e => e.n === 12 && /^island$/i.test(e.name)),
      parsed.filter(e => /plains|island/i.test(e.name)).map(e => e.n + ' ' + e.name).join(', '));
    ok('nothing is asked for twice except the basic lands',
      parsed.filter(e => e.n > 1 && !/^(plains|island)$/i.test(e.name)).length === 0,
      parsed.filter(e => e.n > 1).map(e => e.n + ' ' + e.name).join(', '));

    // now really look every card up on Scryfall, through the server
    if (!LOCAL) throw 'offline';      // opened as a file (the offline run): looking cards up needs the server
    const d = newDeck('Hylda test', 'commander');
    const r = await importInto(d, true, S.list);
    ok('every card is found on Scryfall', r && r.missing.length === 0, r ? ('not found: ' + r.missing.join(', ')) : 'import returned nothing');
    ok('all 95 go in', deckCount(d) === 95, 'got ' + deckCount(d));

    const cmd = d.cards.filter(e => e.cmdr).map(e => (Cards.byId.get(e.id) || {}).name);
    ok('Hylda is marked as the commander, and only her', cmd.length === 1 && cmd[0] === 'Hylda of the Icy Crown', cmd.join(', '));

    const iss = deckIssues(d);
    ok('no card is outside her white and blue', iss.off.length === 0, iss.off.map(c => c.name + ' [' + [...colorIdentity(c)].join('') + ']').join(', '));
    ok('nothing is in there twice by mistake', iss.dupes.length === 0, iss.dupes.map(c => c.name).join(', '));
    ok('the app says it is five short of 100', iss.notes.some(n => /95 cards/.test(n)), iss.notes.join(' | '));
    ok('so it can still be played (only off-colour cards stop a deck)', deckBlock(d) === '', deckBlock(d));

    // the names that were spelled differently in the written list
    const names = d.cards.map(e => (Cards.byId.get(e.id) || {}).name);
    for (const n of ['Burnished Hart', 'Tranquil Cove', 'Glimpse the Sun God', 'High Sentinels of Arashin', 'Ornithopter of Paradise', 'Junk Winder'])
      ok(`"${n}" is the card it meant`, names.includes(n));
    ok('Hylda\'s own Crown of Winter is in there', names.includes('Hylda\'s Crown of Winter'));

    // and it can actually be played with
    G = buildGame([{ name: 'Mike', entries: deckEntries(d) }, { name: 'Bot', bot: true, entries: deckEntries(d) }], 40, false);
    render(); await wait(200);
    ok('a game starts with it', !!G && G.players.length === 2);
    const mine = G.players[0];
    ok('the commander waits in the command zone', mine.z.command.length === 1 && /Hylda/.test(mine.z.command[0].card.name), mine.z.command.map(x => x.card.name).join(','));
    ok('and the rest of the deck is the library plus an opening hand',
      mine.z.library.length + mine.z.hand.length === 94, 'library ' + mine.z.library.length + ' hand ' + mine.z.hand.length);
    ok('every card in the library knows its picture or its text', mine.z.library.every(x => x.card && x.card.name && (x.card.img || x.card.text !== undefined)));
  } catch (e) { if (e === 'offline') ok('opened as a file: the Scryfall checks run with run-server.sh', true); else out.push('FAIL threw :: ' + (e && (e.stack || e.message))); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.concat((window.__errs || []).map(e => 'ERROR ' + e)).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 500));
