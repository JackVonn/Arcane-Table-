// @memory-storage
// 1. Decks show the colours in them: round markers (W U B R G, or C for a deck with cards and no colour) in the deck list and in the deck's header, and the letters
//    after the name in the lists a deck is picked from.   2. Someone who opened an invite link (Wi-Fi or internet) is asked what to do with it and the question stays:
//    drawing the setup page again (the saved decks finishing to load, a profile change) must not wipe it out.
//   bash run.sh tests175.js      (expects 31 checks)
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const mk = (id, name, type, mana, text, ci) => ({ id, name, type, mana: mana || '', cmc: 0, text: text || '', pt: '', loy: '', img: '', sm: '', back: '', ...(ci != null ? { ci } : {}) });
    const forest = mk('t175-forest', 'Forest', 'Basic Land — Forest', '', '({T}: Add {G}.)'), plains = mk('t175-plains', 'Plains', 'Basic Land — Plains', '', '({T}: Add {W}.)');
    const island = mk('t175-island', 'Island', 'Basic Land — Island', '', '({T}: Add {U}.)'), mountain = mk('t175-mountain', 'Mountain', 'Basic Land — Mountain', '', '({T}: Add {R}.)');
    const swamp = mk('t175-swamp', 'Swamp', 'Basic Land — Swamp', '', '({T}: Add {B}.)'), wastes = mk('t175-wastes', 'Wastes', 'Basic Land', '', '({T}: Add {C}.)');
    const bear = mk('t175-bear', 'Test Bear', 'Creature — Bear', '{1}{G}', '', null), angel = mk('t175-angel', 'Test Angel', 'Creature — Angel', '{2}{W}{U}', 'Flying', null);
    const rock = mk('t175-rock', 'Test Rock', 'Artifact', '{2}', '{T}: Add {C}.', null), hyb = mk('t175-hyb', 'Test Hybrid', 'Creature — Elf', '{G/W}{G/W}', '', null);
    const five = mk('t175-five', 'Test Rainbow', 'Creature — Dragon', '{W}{U}{B}{R}{G}', '', 'WUBRG'), red = mk('t175-red', 'Test Bolt', 'Instant', '{R}', 'Test Bolt deals 3 damage to any target.', null);
    Cards.add([forest, plains, island, mountain, swamp, wastes, bear, angel, rock, hyb, five, red]);
    const mkDeck = (name, cards, fmt = 'casual') => { const d = newDeck(name, fmt); d.cards = cards.map(c => ({ id: c.id, n: 1, cmdr: false })); if (!decks.includes(d)) decks.push(d); return d; };
    const L = d => deckColors(d).join('');

    // ---------- the colours of a deck ----------
    ok('lands of one basic type and a creature with that colour in its cost: green', L(mkDeck('Green deck', [forest, bear])) === 'G', L(decks[decks.length - 1]));
    ok('two colours come in the usual order W U B R G, whatever order the cards are in', L(mkDeck('Blue-white', [angel, island, plains])) === 'WU', L(decks[decks.length - 1]));
    ok('…also for the others: red then white is W R', L(mkDeck('Red-white', [red, mountain, plains])) === 'WR', L(decks[decks.length - 1]));
    ok('a card with the five colours: all five, in order', L(mkDeck('Rainbow', [five])) === 'WUBRG', L(decks[decks.length - 1]));
    ok('a hybrid cost counts both of its colours', L(mkDeck('Hybrid', [hyb])) === 'WG', L(decks[decks.length - 1]));
    ok('a deck of colourless cards is colourless: C', L(mkDeck('Colourless', [rock, wastes])) === 'C', L(decks[decks.length - 1]));
    ok('an empty deck has no colours at all', L(mkDeck('Empty', [])) === '');
    ok('cards that are not known yet are no colour (and no error)', L(mkDeck('Unknown cards', [{ id: 'not-a-card-175' }])) === '');
    const swamps = mkDeck('Five basics', [forest, plains, island, mountain, swamp]);
    ok('the five basic lands: every colour', L(swamps) === 'WUBRG', L(swamps));
    const many = newDeck('Many copies', 'casual'); many.cards = [{ id: forest.id, n: 40, cmdr: false }]; decks.push(many);
    ok('forty copies of one card are still just green', L(many) === 'G', L(many));

    // ---------- the Decks tab ----------
    showTab('decks'); curDeck = decks.find(d => d.name === 'Blue-white'); renderDecks(); await wait(50);
    const item = nm => [...document.querySelectorAll('#deckList .ditem')].find(i => i.querySelector('span').textContent.trim().endsWith(nm));
    const pipsIn = el => el ? [...el.querySelectorAll('.pip')].map(p => p.className.replace('pip ', '') + ':' + p.textContent).join() : 'none';
    ok('the deck list shows round colour markers in front of each name: white and blue', pipsIn(item('Blue-white')) === 'W:W,U:U', pipsIn(item('Blue-white')));
    ok('…green for the green deck', pipsIn(item('Green deck')) === 'G:G', pipsIn(item('Green deck')));
    ok('…all five for the rainbow deck, in order', pipsIn(item('Rainbow')) === 'W:W,U:U,B:B,R:R,G:G', pipsIn(item('Rainbow')));
    ok('…a grey C for a colourless deck', pipsIn(item('Colourless')) === 'C:C', pipsIn(item('Colourless')));
    ok('…nothing for an empty deck', pipsIn(item('Empty')) === '' && !!item('Empty'), pipsIn(item('Empty')));
    ok('the markers say the colours in words when you point at them', item('Blue-white').querySelector('.pips').title === 'white, blue' && item('Colourless').querySelector('.pips').title === 'colourless', item('Blue-white').querySelector('.pips').title);
    ok('the name and the card count are still there', /Blue-white/.test(item('Blue-white').textContent) && /3 · casual/.test(item('Blue-white').textContent), item('Blue-white').textContent);
    ok('the open deck shows its colours in its header, before the card count', pipsIn($('#deckMain .dhead')) === 'W:W,U:U' && $('#deckMain .dhead .pips').nextElementSibling.textContent.startsWith('3 cards'), pipsIn($('#deckMain .dhead')));
    // a name or a card can not put markup into the page through the markers
    const evil = mkDeck('<img src=x onerror="window.__pwn175=1"> deck', [forest]); window.__pwn175 = 0; curDeck = evil; renderDecks(); await wait(150);
    ok('a deck named with markup is shown as text, with its own marker', !document.querySelector('#deckList img') && window.__pwn175 === 0 && pipsIn(item('deck') && [...document.querySelectorAll('#deckList .ditem')].find(i => /<img/.test(i.textContent))) === 'G:G', String(window.__pwn175));
    // adding a card changes the colours at once
    curDeck = decks.find(d => d.name === 'Green deck'); curDeck.cards.push({ id: island.id, n: 1, cmdr: false }); renderDecks();
    ok('adding a blue card to the green deck makes it blue-green (U G)', pipsIn(item('Green deck')) === 'U:U,G:G', pipsIn(item('Green deck')));
    // a Commander deck: all its cards count, even one that does not belong
    const cmd = mkDeck('Commander deck', [bear, angel], 'commander'); cmd.cards[0].cmdr = true; curDeck = cmd; renderDecks();
    ok('a Commander deck shows the colours of everything in it (the angel is off-colour for a green commander, and still counted)', pipsIn(item('Commander deck')) === 'W:W,U:U,G:G', pipsIn(item('Commander deck')));

    // ---------- the lists a deck is picked from ----------
    G = null; showTab('play'); renderSetup(); await wait(50);
    const optText = nm => { const o = [...document.querySelectorAll('#onDeck option')].find(q => q.textContent.startsWith(nm + ' (')); return o ? o.textContent : 'no such option'; };
    ok('the deck to play online with lists its colours after the name: "Blue-white (3) · WU"', optText('Blue-white') === 'Blue-white (3) · WU', optText('Blue-white'));
    ok('…a colourless deck says C, an empty deck says nothing', optText('Colourless') === 'Colourless (2) · C' && optText('Empty') === 'Empty (0)', optText('Colourless') + ' / ' + optText('Empty'));
    ok('…the seats on this computer pick from the same labels', !!document.querySelector('select.deck') && [...document.querySelector('select.deck').options].some(o => o.textContent === 'Blue-white (3) · WU'), [...document.querySelector('select.deck').options].map(o => o.textContent).slice(0, 4).join(' | '));
    ok('the option\'s value is still the deck\'s id (the colours are only in the words)', document.querySelector('#onDeck option').value === decks[0].id);

    // ---------- an invitation that has not been answered stays on the screen ----------
    NET = null; G = null; INVITE = 'ABCDEF'; showTab('play'); render(); await wait(50);
    ok('a friend who opened an invite link is asked what to do with it', !!$('#ivWeb') && !!$('#ivApp') && !!$('#ivLocal') && /ABCDEF/.test($('#setup').textContent) && !$('#onCreate'), $('#setup').textContent.slice(0, 80));
    renderSetup();
    ok('drawing the setup page again (the saved decks finished loading) keeps the question', !!$('#ivWeb') && !$('#onCreate'), $('#setup').textContent.slice(0, 80));
    PROF = PROF || { list: [], cur: null }; profSetCurrent(PROF.cur);
    ok('so does choosing or changing a profile', !!$('#ivWeb') && !$('#onCreate'), $('#setup').textContent.slice(0, 80));
    showTab('decks'); showTab('play');
    ok('and going to another tab and back', !!$('#ivWeb') && !$('#onCreate'), $('#setup').textContent.slice(0, 80));
    INVITE = null; renderSetup();
    ok('once it is answered the ordinary setup page is back', !!$('#onCreate') && !$('#ivWeb'), $('#setup').textContent.slice(0, 80));
    INVITE = 'ABCDEF'; G = null; NET = { room: 'ABCDEF', cid: 'x', v: 0, data: { lobby: { host: 'x', seats: [] } } };
    renderSetup();
    ok('with a room already joined the question does not take over the setup page', !$('#ivWeb') && !!$('#onCreate'), $('#setup').textContent.slice(0, 60));
    NET = null; INVITE = null;
  } catch (e) { out.push('EXCEPTION ' + e.message + '\n' + (e.stack || '')); }
  document.body.insertAdjacentHTML('beforeend', '<pre id="testout">' + esc(out.concat(window.__errs.map(e => 'ERROR ' + e)).join('\n')) + '\nEND</pre>');
}, 2500));
