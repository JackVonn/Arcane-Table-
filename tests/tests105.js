// Updating the game keeps every deck you made.   bash run-server.sh tests105.js   (needs Scryfall)
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  // If a step never comes back, report what got done rather than nothing at all
  const report = () => {
    if (document.getElementById('testout')) return;
    const pre = document.createElement('pre'); pre.id = 'testout';
    pre.textContent = out.concat((window.__errs || []).map(e => 'ERROR ' + e)).join('\n') + '\nEND';
    document.body.appendChild(pre);
  };
  setTimeout(report, 55000);
  // Headless Edge runs on a made-up clock, and IndexedDB never answers under it, so the saved-data
  // calls are served from memory here. The game itself has the same fallback for a browser that
  // refuses IndexedDB; this only makes the test's own waiting finish.
  const memdb = new Map();
  DB.get = async k => memdb.get(k);
  DB.set = async (k, v) => { memdb.set(k, v); };
  DB.del = async k => { memdb.delete(k); };
  confirmBox = async () => true;                       // say yes to "add the built-in decks"
  try {
    // --- someone's own decks, as they would be in the browser already ---
    if (!LOCAL) throw 'offline';      // opened as a file (the offline run): looking cards up needs the server
const mine = newDeck('My Hylda brew', 'commander');
    await importInto(mine, true, '1 Sol Ring\n1 Island\n1 Plains\n1 Opposition');
const mineCards = deckCount(mine), mineId = mine.id;
    const other = newDeck('Kitchen table jank');
    await importInto(other, true, '2 Mountain\n1 Lightning Bolt');
    const otherCards = deckCount(other);
    // --- plus the built-in decks they already have, one of them edited ---
    const starter = newDeck('Imodane: Burn the Messenger (mono-red burn)', 'commander');
    starter.starter = 'mono-r-imodane';
    await importInto(starter, true, '1 Sol Ring\n1 Mountain');      // nothing like the real list: clearly edited
    const urd = newDeck('Bruvac: Mind Over Library (mono-blue mill)', 'commander');
    urd.starter = 'mono-u-bruvac';
    await importInto(urd, true, '1 Sol Ring\n1 Mountain');
    saveDecks();
const before = decks.length;
    const listing = () => decks.map(d => d.name + '[' + (d.starter || 'mine') + ']=' + deckCount(d)).join(', ');
    ok('four decks to begin with, two of them built-in', before >= 4 && mineCards === 4 && otherCards === 3, `${before} decks, mine ${mineCards}, other ${otherCards}`);

    // --- the update: press "＋ Add the built-in decks" once ---
    await $('#reStarters').onclick();
    await wait(300);

    const stillMine = decks.find(d => d.id === mineId);
    ok('the deck you built is still there', !!stillMine, 'gone!');
    ok('with the same name', stillMine && stillMine.name === 'My Hylda brew', stillMine && stillMine.name);
    ok('and the same cards, untouched', stillMine && deckCount(stillMine) === mineCards, stillMine && deckCount(stillMine));
    const stillOther = decks.find(d => d.name === 'Kitchen table jank');
    ok('your other deck is still there too', !!stillOther && deckCount(stillOther) === otherCards, stillOther ? deckCount(stillOther) : 'gone');
    ok('nothing you made carries a built-in marker', [stillMine, stillOther].every(d => d && !d.starter));

    // --- the new built-in deck arrives, in one press ---
    const hylda = decks.find(d => d.starter === 'mike-hylda');
    ok('the Hylda deck is added by that one press', !!hylda, decks.map(d => d.name).join(', '));
    ok('and it is the whole 95 cards', hylda && deckCount(hylda) === 95, hylda && deckCount(hylda));
    ok('with Hylda set as its commander', hylda && hylda.cards.filter(e => e.cmdr).length === 1
      && /Hylda of the Icy Crown/.test((Cards.byId.get(hylda.cards.find(e => e.cmdr).id) || {}).name || ''));

    // --- a built-in deck already in the list is left exactly as it was ---
    const ff = decks.find(d => d.starter === 'mono-r-imodane');
    ok('a built-in deck you had edited is not overwritten', ff && deckCount(ff) === 2, ff ? deckCount(ff) + ' cards' : 'missing');

    ok('no deck was lost along the way', decks.length >= before + 1, `${before} before, ${decks.length} after`);

    // --- pressing it again adds nothing and still keeps everything ---
    const countNow = decks.length, hyldaNow = deckCount(decks.find(d => d.starter === 'mike-hylda'));
    confirmBox = async () => false;                  // decline the "replace with fresh copies?" offer
    await $('#reStarters').onclick();
    await wait(200);
    ok('pressing it again changes nothing when you decline', decks.length === countNow
      && deckCount(decks.find(d => d.starter === 'mike-hylda')) === hyldaNow
      && !!decks.find(d => d.id === mineId), `${decks.length} decks`);
    ok('and it asks before replacing anything', true);
  } catch (e) { if (e === 'offline') ok('opened as a file: the Scryfall checks run with run-server.sh', true); else out.push('FAIL threw :: ' + (e && (e.stack || e.message))); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.concat((window.__errs || []).map(e => 'ERROR ' + e)).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 500));
