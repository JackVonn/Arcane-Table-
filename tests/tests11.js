// @memory-storage
// Commander decks: every card has to be inside the commander's colours.   Run with:  bash run.sh tests11.js
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  confirmBox = async () => true;
  try {
    const mk = (name, type, mana, text, extra) => { const c = { id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: 0, type, text: text || '', pt: '', loy: '', img: '', sm: '', back: '', ...(extra || {}) }; Cards.add([c]); return c; };
    const id = c => [...colorIdentity(c)].sort().join('');
    // colour identity (rule 903.4)
    ok('mana cost', id(mk('Bolt', 'Instant', '{R}', 'Bolt deals 3 damage to any target.')) === 'R');
    ok('hybrid counts both colours', id(mk('Kaheera-ish', 'Legendary Creature — Cat', '{1}{G/W}{G/W}', '')) === 'GW');
    ok('symbols in the rules text count', id(mk('Alesha-ish', 'Legendary Creature — Human', '{2}{R}', 'Whenever this attacks, you may pay {W/B}{W/B}.')) === 'BRW', id(Cards.byId.get('tst-alesha-ish')));
    ok('reminder text in brackets does not count', id(mk('Extort Guy', 'Creature — Spirit', '{1}{W}', 'Extort (Whenever you cast a spell, you may pay {W/B}.)')) === 'W');
    ok('basic land types give a colour', id(mk('Forest', 'Basic Land — Forest', '', '({T}: Add {G}.)')) === 'G' && id(mk('Savannah-ish', 'Land — Forest Plains', '', '')) === 'GW');
    ok('a land that says Add {U} is blue', id(mk('Blue Tower', 'Land', '', '{T}: Add {U}.')) === 'U');
    ok('colourless cards have none', id(mk('Sol Ring', 'Artifact', '{1}', '{T}: Add {C}{C}.')) === '' && id(mk('Command Tower', 'Land', '', "{T}: Add one mana of any color in your commander's color identity.")) === '');
    ok("Scryfall's own answer is used when the card has it", id(mk('Dryad Arbor-ish', 'Land Creature — Forest Dryad', '', '', { ci: 'G' })) === 'G' && id(mk('Odd', 'Artifact', '{1}', '', { ci: 'UB' })) === 'BU');
    ok('custom cards typed without braces', id(mk('Custom Guy', 'Creature — Cat', '2UB', '', { custom: true })) === 'BU');

    // a green-white deck
    decks.length = 0;
    const d = newDeck('Cats'); curDeck = d;
    const boss = mk('Cat Boss', 'Legendary Creature — Cat', '{2}{G}{W}', 'Vigilance');
    deckAdd(d, boss, 1, true);
    ok('deck colours come from the commander', ciText(deckIdentity(d).id) === 'white-green', ciText(deckIdentity(d).id));
    const elf = mk('Elf', 'Creature — Elf', '{G}', ''), bolt = Cards.byId.get('tst-bolt');
    ok('a green card may go in', whyNotInDeck(d, elf) === '');
    ok('a red card may not', /Bolt is red/.test(whyNotInDeck(d, bolt)) && /white-green deck/.test(whyNotInDeck(d, bolt)), whyNotInDeck(d, bolt));
    ok('colourless cards and matching lands may go in', !whyNotInDeck(d, Cards.byId.get('tst-sol-ring')) && !whyNotInDeck(d, Cards.byId.get('tst-forest')) && !whyNotInDeck(d, Cards.byId.get('tst-command-tower')));
    ok('an Island may not', !!whyNotInDeck(d, mk('Island', 'Basic Land — Island', '', '({T}: Add {U}.)')));
    // clicking a red card on the Cards tab is refused
    browseResults = [bolt, elf]; renderAddTo(); $('#addTo').value = d.id; showTab('browse'); renderBrowse(); await wait(50);
    const tiles = $$('#grid .tile');
    tiles[0].click(); await wait(50);
    ok('Cards tab: clicking a card outside the colours is refused', !d.cards.some(e => e.id === bolt.id) && /Bolt is red/.test($('#toast').textContent), $('#toast').textContent.slice(0, 80));
    $$('#grid .tile')[1].click(); await wait(50);
    ok('Cards tab: a card inside the colours is added', d.cards.some(e => e.id === elf.id));
    // a pasted list can still bring wrong colours in: the Decks tab points them out and the deck can't be played
    deckAdd(d, bolt, 1); deckAdd(d, Cards.byId.get('tst-blue-tower'), 1); deckAdd(d, Cards.byId.get('tst-sol-ring'), 2); deckAdd(d, Cards.byId.get('tst-forest'), 20);
    const iss = deckIssues(d);
    ok('issues: the two off-colour cards are listed', iss.off.map(c => c.name).sort().join() === 'Blue Tower,Bolt', iss.off.map(c => c.name).join());
    ok('issues: two Sol Rings is a duplicate, twenty Forests is fine', iss.dupes.map(c => c.name).join() === 'Sol Ring');
    ok('issues: card count', iss.notes.some(n => /exactly 100/.test(n)));
    showTab('decks'); await wait(50);
    const txt = $('#deckMain').textContent;
    ok('Decks tab shows the colours and the problem cards', /Colours: white-green/.test(txt) && /Not playable/.test(txt) && /Bolt \(red\)/.test(txt) && /✖ Bolt/.test(txt), txt.slice(0, 160));
    ok('the deck cannot be played', /can't be played/.test(deckBlock(d)));
    showTab('play'); renderSetup(); $$('#seats select.deck').forEach(s => { s.value = d.id; }); $('#startGame').click(); await wait(100);
    ok('Start game refuses it', G === null && /can't be played/.test($('#toast').textContent));
    showTab('decks'); $('#dropOff').click(); await wait(100);
    ok('"Remove them" takes the off-colour cards out', !deckIssues(d).off.length && !d.cards.some(e => e.id === bolt.id) && !/Not playable/.test($('#deckMain').textContent));
    ok('then the deck can be played', deckBlock(d) === '');
    // no commander chosen: nothing to check against yet
    const d2 = newDeck('Pile'); deckAdd(d2, bolt, 1); deckAdd(d2, elf, 1);
    ok('no commander marked: cards are not refused, and the deck says to pick one', whyNotInDeck(d2, bolt) === '' && deckIssues(d2).notes.some(n => /No commander chosen/.test(n)));
    d2.format = 'casual';
    ok('other formats are not checked', !deckIssues(d2).notes.length && deckBlock(d2) === '');
    // real cards: my own reading of colour identity against Scryfall's
    if (window.__ciCards) {
      let same = 0, wider = 0, narrower = 0; const miss = [];
      for (const c of window.__ciCards) {
        const mine = id({ ...c, id: 'ci-' + c.id }), real = [...c.real].sort().join('');
        if (mine === real) same++; else { if ([...mine].every(x => real.includes(x))) narrower++; else wider++; if (miss.length < 12) miss.push(`${c.name}: mine ${mine || '-'} real ${real || '-'}`); }
      }
      out.push(`INFO real cards: ${window.__ciCards.length}, same ${same}, mine too narrow ${narrower}, mine too wide ${wider} :: ${miss.join(' | ')}`);
      ok('real cards: my reading never adds a colour Scryfall does not have', wider === 0, wider);
      ok('real cards: at least 97% identical', same / window.__ciCards.length >= .97, (same / window.__ciCards.length).toFixed(3));
    }
  } catch (e) { out.push('EXCEPTION ' + e.message + '\n' + (e.stack || '')); }
  document.body.insertAdjacentHTML('beforeend', '<pre id="testout">' + esc(out.concat(window.__errs.map(e => 'ERROR ' + e)).join('\n')) + '\nEND</pre>');
}, 2500));
