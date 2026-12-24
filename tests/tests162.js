// @memory-storage
// Companions are not commanders. On the Decks tab a companion has a mark of its own (♞, beside the commander's ♛), its own group, and a "Companion" heading in a pasted or
// exported list; it is not one of the 100 cards. In a game it waits OUTSIDE it: not in the library, not in the command zone. Once per game, in its owner's main phase with the
// stack empty, {3} puts it into their hand (rule 702.139). From then on it is an ordinary card: no commander tax, and when it dies it goes to the graveyard.
// Decks made when the companion wore the commander's crown are put right when they load.   bash run.sh tests162.js
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  confirmBox = async () => true;
  try {
    const mk = (name, type, mana, text, pt, cmc, more) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: cmc || 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '', ...(more || {}) });
    const COMP = 'Companion — Each creature card in your starting deck is a Cat, Elemental, Nightmare, Dinosaur, or Beast card. (If this card is your chosen companion, you may put it into your hand from outside the game for {3} any time you could cast a sorcery.)';
    const land = mk('Wastes', 'Basic Land', '', '{T}: Add {C}.');
    const okinec = mk('Test Okinec', 'Legendary Creature — Cat Noble', '{3}{G}{W}', '', '2/2', 5);
    const kah = mk('Test Kaheera', 'Legendary Creature — Cat Beast', '{1}{G/W}{G/W}', COMP, '3/2', 3);
    const beast = mk('Test Beast Companion', 'Legendary Creature — Beast', '{1}{G}{G}', COMP, '3/3', 3);
    const redComp = mk('Test Red Companion', 'Creature — Beast', '{2}{R}', COMP, '2/2', 3);
    const scout = mk('Test Scout', 'Creature — Cat Scout', '{G}', '', '1/1', 1);
    const bolt = mk('Test Bolt', 'Instant', '{R}', 'Test Bolt deals 3 damage to any target.', '', 1);
    const pa = mk('Test Partner A', 'Legendary Creature — Human', '{1}{G}', 'Partner', '2/2', 2);
    const pb = mk('Test Partner B', 'Legendary Creature — Human', '{1}{W}', 'Partner', '2/2', 2);
    Cards.add([land, okinec, kah, beast, redComp, scout, bolt, pa, pb]);

    // ================= the Decks tab: the mark, the group, the count =================
    decks.length = 0; const d = newDeck('Cats'); curDeck = d;
    deckAdd(d, okinec, 1, true); deckAdd(d, kah, 1, false, true); deckAdd(d, scout, 1); deckAdd(d, land, 5);
    const ent = (dk, c) => dk.cards.find(e => e.id === c.id);
    const flags = (c, dk = d) => { const e = ent(dk, c); return e ? (e.cmdr ? 'C' : '') + (e.comp ? 'P' : '') : '-'; };
    showTab('decks'); renderDecks(); await wait(150);
    const cats = () => [...document.querySelectorAll('#deckMain .group')].map(g => g.dataset.cat);
    const inCat = cat => { const g = [...document.querySelectorAll('#deckMain .group')].find(g => g.dataset.cat === cat); return g ? [...g.querySelectorAll('.dline .nm')].map(n => n.textContent.trim().replace(/^✖ /, '')) : null; };
    const lineOf = name => [...document.querySelectorAll('#deckMain .dline')].find(l => l.querySelector('.nm').textContent.trim().replace(/^✖ /, '') === name);
    const click = async (name, sel) => { lineOf(name).querySelector(sel).click(); await wait(80); };
    const head = () => document.querySelector('#deckMain .dhead .dim').textContent;
    const drag = async (name, cat) => {
      const dt = new DataTransfer(), line = lineOf(name), g = [...document.querySelectorAll('#deckMain .group')].find(g => g.dataset.cat === cat);
      line.dispatchEvent(new DragEvent('dragstart', { bubbles: true, cancelable: true, dataTransfer: dt }));
      g.dispatchEvent(new DragEvent('dragover', { bubbles: true, cancelable: true, dataTransfer: dt }));
      g.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: dt })); line.dispatchEvent(new DragEvent('dragend', { bubbles: true }));
      await wait(150);
    };

    ok('a card added as the companion has the companion mark, and is not a commander', flags(kah) === 'P' && flags(okinec) === 'C', flags(kah) + ' ' + flags(okinec));
    ok('the Decks tab has a Companion group after the Commander group', cats().slice(0, 3).join('|') === 'Commander|Companion|Creatures' && inCat('Commander').join() === 'Test Okinec' && inCat('Companion').join() === 'Test Kaheera', cats().join('|'));
    ok('the companion is not one of the cards: the deck counts 7, and the heading says "+ companion"', deckCount(d) === 7 && /^7 cards \+ companion/.test(head()), deckCount(d) + ' / ' + head());
    ok('each line has a crown ♛ and a knight ♞; only the right one is lit', lineOf('Test Kaheera').querySelector('[data-cp]').classList.contains('on') && !lineOf('Test Kaheera').querySelector('[data-cm]').classList.contains('on')
      && lineOf('Test Okinec').querySelector('[data-cm]').classList.contains('on') && !lineOf('Test Okinec').querySelector('[data-cp]').classList.contains('on'));
    ok('the knight\'s tip says what a companion does', /once per game/.test(lineOf('Test Kaheera').querySelector('[data-cp]').title) && /\{3\}/.test(lineOf('Test Kaheera').querySelector('[data-cp]').title));

    await click('Test Kaheera', '[data-cp]');
    ok('pressing ♞ on the companion takes the mark off: it is an ordinary card in the deck again (8 cards)', flags(kah) === '' && !cats().includes('Companion') && deckCount(d) === 8 && !/companion/.test(head()), flags(kah) + ' ' + cats().join('|') + ' ' + head());
    await click('Test Kaheera', '[data-cp]');
    await click('Test Scout', '[data-cp]');
    ok('a deck has one companion: marking another card moves the mark', flags(scout) === 'P' && flags(kah) === '' && inCat('Companion').join() === 'Test Scout', flags(scout) + ' ' + flags(kah));
    await click('Test Scout', '[data-cm]');
    ok('pressing the crown ♛ on the companion makes it a commander instead, and the companion mark goes', flags(scout) === 'C' && !ent(d, scout).comp && !cats().includes('Companion'), flags(scout));
    await click('Test Scout', '[data-cm]');
    ok('…and off again: neither', flags(scout) === '', flags(scout));
    await click('Test Kaheera', '[data-cp]'); await click('Test Kaheera', '[data-cm]');
    ok('pressing ♛ on the companion makes it a commander and nothing else', flags(kah) === 'C' && ent(d, kah).comp === undefined, flags(kah));
    await click('Test Kaheera', '[data-cm]'); await click('Test Kaheera', '[data-cp]');
    ok('back to the start: Kaheera is the companion', flags(kah) === 'P' && inCat('Companion').join() === 'Test Kaheera', flags(kah));

    // dragging between the groups
    await drag('Test Scout', 'Companion');
    ok('dragging a card onto the Companion group makes it the companion, and the old one steps out', flags(scout) === 'P' && flags(kah) === '' && inCat('Companion').join() === 'Test Scout', flags(scout) + ' ' + flags(kah));
    await drag('Test Okinec', 'Companion');
    ok('…a commander dragged there stops being one', flags(okinec) === 'P' && flags(scout) === '', flags(okinec) + ' ' + flags(scout));
    await click('Test Okinec', '[data-cm]');
    ok('…the crown makes it the commander again (there is no Commander group to drop on while nobody is one)', flags(okinec) === 'C' && ent(d, okinec).comp === undefined, flags(okinec));
    await click('Test Kaheera', '[data-cp]'); await drag('Test Kaheera', 'Commander');
    ok('a companion dragged onto the Commander group becomes a commander, and the companion mark goes', flags(kah) === 'C' && ent(d, kah).comp === undefined, flags(kah));
    await click('Test Kaheera', '[data-cp]');
    ok('(the knight makes it the companion again, and it is no commander)', flags(kah) === 'P' && ent(d, kah).cmdr === false, flags(kah));
    await drag('Test Kaheera', 'Creatures');
    ok('dragging the companion onto an ordinary group takes the mark off', flags(kah) === '', flags(kah));
    await click('Test Kaheera', '[data-cp]');
    ok('(Kaheera is the companion again)', flags(kah) === 'P' && flags(okinec) === 'C');

    // a copy of the deck keeps it
    $('#dupDeck').click(); await wait(100);
    const copy = decks.find(x => x.name === 'Cats (copy)');
    ok('Duplicate keeps the companion mark', !!copy && flags(kah, copy) === 'P' && flags(okinec, copy) === 'C');
    if (copy) decks.splice(decks.indexOf(copy), 1); curDeck = d; renderDecks(); await wait(60);

    // ================= the deck's rules =================
    const h = newDeck('Hundred'); curDeck = h;
    deckAdd(h, okinec, 1, true); deckAdd(h, land, 99); deckAdd(h, kah, 1, false, true);
    let iss = deckIssues(h);
    ok('99 cards, the commander and a companion: the deck counts exactly 100 and is called legal', deckCount(h) === 100 && iss.count === 100 && !iss.notes.length && !iss.off.length && !iss.dupes.length && deckBlock(h) === '', JSON.stringify({ n: iss.count, notes: iss.notes }));
    ok('the deck\'s colours come from the commander only (green-white), whatever the companion is', [...deckIdentity(h).id].sort().join('') === 'GW' && deckIdentity(h).cmd.length === 1);
    delete ent(h, kah).comp; deckAdd(h, redComp, 1, false, true);
    iss = deckIssues(h);
    ok('a companion outside the commander\'s colours is still caught, and stops the deck being played', iss.off.map(c => c.name).join() === 'Test Red Companion' && /can't be played/.test(deckBlock(h)), iss.off.map(c => c.name).join() + ' / ' + deckBlock(h));
    ok('…and the card that lost the mark counts as a card again (101)', iss.count === 101, String(iss.count));
    ent(h, kah).comp = true; ent(h, kah).n = 1;
    ok('two companions get a note: a deck has one', deckIssues(h).notes.some(n => /one companion/.test(n)), deckIssues(h).notes.join(' | '));
    delete ent(h, redComp).comp; ent(h, kah).n = 2;
    ok('two copies of the companion get the same note', deckIssues(h).notes.some(n => /one copy/.test(n)), deckIssues(h).notes.join(' | '));
    ent(h, kah).n = 1;

    // the list: a Companion heading in, a Companion section out
    const txt = exportDeck(d);
    ok('the exported list has a Commander, a Companion and a Deck section', /^Commander\n1 Test Okinec\n\nCompanion\n1 Test Kaheera\n\nDeck\n/.test(txt) && /5 Wastes/.test(txt) && /1 Test Scout/.test(txt), JSON.stringify(txt));
    const pl = parseList(txt), pf = n => pl.find(x => x.name === n);
    ok('read back, the companion is marked as one and the commander as one', pf('Test Kaheera').comp === true && !pf('Test Kaheera').cmdr && pf('Test Okinec').cmdr === true && !pf('Test Okinec').comp && !pf('Wastes').comp && !pf('Wastes').cmdr, JSON.stringify(pl));
    ok('"Companion" and "Companions" headings both mean it, and Deck ends it', parseList('Companions\n1 A\nDeck\n1 B').map(x => x.comp).join() === 'true,false' && parseList('Companion:\n1 A').map(x => x.comp).join() === 'true');
    const f = newDeck('Imported'); curDeck = f;
    const r = await importInto(f, true, txt);
    ok('importing the list gives back the same deck: commander, companion, 7 cards', r && !r.missing.length && flags(okinec, f) === 'C' && flags(kah, f) === 'P' && flags(scout, f) === '' && deckCount(f) === 7, JSON.stringify(r) + ' ' + flags(kah, f));
    const g = newDeck('Plain'); deckAdd(g, okinec, 1, true); deckAdd(g, land, 3);
    ok('a deck with no companion exports exactly as before', exportDeck(g) === 'Commander\n1 Test Okinec\n\nDeck\n3 Wastes', JSON.stringify(exportDeck(g)));
    const g2 = newDeck('Plainer'); deckAdd(g2, land, 2);
    ok('…and a plain list stays a plain list', exportDeck(g2) === '2 Wastes', JSON.stringify(exportDeck(g2)));
    const e1 = deckEntries(d);
    ok('the game gets the mark with the cards: deckEntries carries it, the commander does not have it', e1.find(x => x.card === kah).comp === true && !e1.find(x => x.card === kah).cmdr && !e1.find(x => x.card === okinec).comp && e1.find(x => x.card === scout).comp === false);

    // ================= decks made before: the companion wearing the commander's crown =================
    const mkd = (name, cards, format = 'commander') => ({ id: 'mig-' + name, name, format, cards });
    const crown = c => ({ id: c.id, n: 1, cmdr: true });
    const old1 = mkd('old', [crown(okinec), crown(kah), { id: scout.id, n: 1, cmdr: false }]);
    ok('an old deck: the card that says "Companion —" beside the commander moves to the companion mark', splitCompanions([old1]) === 1 && flags(kah, old1) === 'P' && flags(okinec, old1) === 'C' && flags(scout, old1) === '', flags(kah, old1) + flags(okinec, old1));
    ok('…and doing it twice changes nothing', splitCompanions([old1]) === 0 && flags(kah, old1) === 'P');
    const old2 = mkd('partners', [crown(pa), crown(pb)]);
    ok('two partner commanders are left alone', splitCompanions([old2]) === 0 && flags(pa, old2) === 'C' && flags(pb, old2) === 'C');
    const old3 = mkd('partners and a companion', [crown(pa), crown(pb), crown(kah)]);
    ok('partners with a crowned companion: only the companion moves', splitCompanions([old3]) === 1 && flags(pa, old3) === 'C' && flags(pb, old3) === 'C' && flags(kah, old3) === 'P');
    const old4 = mkd('lone', [crown(kah), { id: scout.id, n: 1, cmdr: false }]);
    ok('a lone crowned card is the commander, even if it says "Companion —"', splitCompanions([old4]) === 0 && flags(kah, old4) === 'C');
    const old5 = mkd('two companions', [crown(okinec), crown(kah), crown(redComp)]);
    ok('two crowned cards that say "Companion —": nobody can tell which one is meant, so none move', splitCompanions([old5]) === 0 && flags(kah, old5) === 'C' && flags(redComp, old5) === 'C');
    const old6 = mkd('modern', [crown(okinec), crown(kah)], 'modern');
    ok('only Commander decks are looked at', splitCompanions([old6]) === 0 && flags(kah, old6) === 'C');
    const old7 = mkd('done', [crown(okinec), { id: scout.id, n: 1, cmdr: false, comp: true }, crown(kah)]);
    ok('a deck that already has a companion is left as it is', splitCompanions([old7]) === 0 && flags(kah, old7) === 'C');
    ok('nothing in the list, or something that is not a list, is fine', splitCompanions([]) === 0 && splitCompanions(null) === 0 && splitCompanions([null, { cards: null }]) === 0);

    // ================= the built-in Soverpain deck =================
    const sv = STARTERS.find(s => s.key === 'soverpain');
    ok('Soverpain: Sovereign Okinec Ahau is the commander and Kaheera the companion (in its list too)', !!sv && sv.cmdrs.join() === 'Sovereign Okinec Ahau' && sv.comps.join() === 'Kaheera, the Orphanguard'
      && /^Commander\n1 Sovereign Okinec Ahau\n\nCompanion\n1 Kaheera, the Orphanguard\n\nDeck\n/.test(sv.list.replace(/\r/g, '')), sv ? JSON.stringify(sv.list.slice(0, 100)) : 'missing');
    const pS = sv ? parseList(sv.list) : [];
    ok('…read as a list: one commander, one companion, 97 cards in the deck', pS.filter(x => x.cmdr).length === 1 && pS.filter(x => x.comp).length === 1 && pS.filter(x => !x.comp).reduce((a, x) => a + x.n, 0) === 97, pS.filter(x => x.cmdr || x.comp).map(x => x.name + (x.comp ? ' (companion)' : '')).join(', ') + ' / ' + pS.filter(x => !x.comp).reduce((a, x) => a + x.n, 0));

    // ================= the game =================
    showTab('play'); await wait(200);
    const P = i => G.players[i];
    const start = (n = 2, o = {}) => {
      ACT = null;
      const seat = (name, i) => ({ name, bot: false, entries: [{ card: land, n: 60, cmdr: false },
        ...(i === 0 ? [{ card: okinec, n: 1, cmdr: true }] : []),
        ...(i === 0 && !o.noComp ? [{ card: kah, n: 1, cmdr: false, comp: true }] : []),
        ...(i === 1 && o.bobComp ? [{ card: beast, n: 1, cmdr: false, comp: true }] : [])] });
      G = buildGame(['Ann', 'Bob', 'Cid'].slice(0, n).map((nm, i) => seat(nm, i)), 40, false);
      G.mull = {}; mullBusy = false; gateFor = 0; G.revealed = true; G.rules = true; G.active = 0; G.phase = 'main1'; G.draws = null; G.viewHand = 0;
      G.players.forEach(pl => { pl.z.hand.length = 0; });
      $('#autoUD').checked = true;
      render();
    };
    const put = (c, p = 0, o = {}) => { const y = inst(c, p); y.sick = false; Object.assign(y, o); P(p).z.battlefield.push(y); log('test: ' + c.name + ' is put down'); checkState(); render(); return y; };
    const give = (c, p = 0, zone = 'hand') => { const y = inst(c, p); P(p).z[zone].push(y); log('test: card'); render(); return y; };
    const where = x => (findInst(x.uid) || {}).zone;
    const settle = async () => { for (let k = 0; k < 60 && (stackItems().length || resolving); k++) { if (!resolving) await resolveTop(); await wait(50); } };
    const mana = (p, s) => { const po = poolOf(P(p)); for (const ch of s) po[ch]++; };
    let want = [], toasts = [], boxes = [];
    const toast0 = toast; toast = (m, t) => { toasts.push(String(m)); return toast0(m, t); };
    const lastToast = () => toasts[toasts.length - 1] || '';
    pickTarget = async (t, cands) => { const w = want.shift(); return cands.find(c => w && (w.p != null && c.k === 'player' ? c.p === w.p : c.uid === w.uid)) || cands[0]; };
    confirmBox = async (msg) => { boxes.push(String(msg)); return true; };
    pickOption = async () => 0;
    pickMany = async () => [];
    pickPlayer = async (t, opts, dflt) => dflt != null ? dflt : opts[0];
    pickCards = async (t, items, o) => items.slice(0, (o && o.need) || 1).map(i => i.uid);
    askText = async () => '0';
    const POOL = 'WWWWUUUUBBBBRRRRGGGGCCCCCCCC';
    const left = p => Object.values(P(p).pool || {}).reduce((s, v) => s + v, 0);
    const play = async (x, pool = POOL) => { const fi = findInst(x.uid); P(fi.p).pool = null; mana(fi.p, pool); await playAny(fi); await wait(60); await settle(); const l = left(fi.p); P(fi.p).pool = null; return l; };
    const cast = async (c, p = 0, pool = POOL) => { const x = give(c, p); await play(x, pool); return x; };
    const names = (p, z) => P(p).z[z].map(y => y.card.name).join(', ');
    const tell = (n = 6) => G.log.slice(-n).map(e => e.msg).join(' | ');
    const items = y => { const it = []; ctxExtra(it, findInst(y.uid)); return it.map(i => i[0] + '→' + i[1]).join(' | '); };
    const unread = c => unreadLines(c, trigLines(c)).map(u => u.text || u.line || u).join(' | ');
    const opens = () => { const t = document.createElement('div'); t.innerHTML = handHTML(P(0), 0); return t; };

    // games built from whole decks (buildGame sets the global game, so these are built before the game the rest of the test plays)
    const hh = newDeck('Clean hundred'); deckAdd(hh, okinec, 1, true); deckAdd(hh, land, 99); deckAdd(hh, kah, 1, false, true);
    const twoSeats = dk => [{ name: 'Ann', bot: false, entries: deckEntries(dk) }, { name: 'Bob', bot: false, entries: deckEntries(dk) }];
    const gd = buildGame(twoSeats(hh), 40, false), gdInfo = { lib: gd.players[0].z.library.length, hand: gd.players[0].z.hand.length, cmd: gd.players[0].z.command.length, comp: gd.players[0].z.companion.length };
    const gn = buildGame(twoSeats(g), 40, false), gnInfo = { cmd: gn.players[0].z.command.length, comp: gn.players[0].z.companion.length };

    // at the start
    start(2, { bobComp: true });
    let comp = P(0).z.companion[0], bcomp = P(1).z.companion[0];
    ok('each companion waits in its owner\'s own companion zone', !!comp && comp.card.name === 'Test Kaheera' && !!bcomp && bcomp.card.name === 'Test Beast Companion' && P(0).z.companion.length === 1 && P(1).z.companion.length === 1);
    ok('…outside the game: not in the library, not in the hand, not in the command zone', ![...P(0).z.library, ...P(0).z.hand, ...P(0).z.command].some(y => y.card.name === 'Test Kaheera') && names(0, 'command') === 'Test Okinec' && !P(1).z.library.some(y => y.card.name === 'Test Beast Companion'));
    ok('…and it is no commander: only the commander has the mark', !comp.cmdr && P(0).z.command[0].cmdr === true);
    ok('the zone has a name and is open to everyone, like the command zone', ZLABEL.companion === 'Companion' && PUBLIC.has('companion') && /Companion \(1\)/.test(pileHTML(P(0), 'companion')));
    ok('the Companion line is not an unread ability', unread(kah) === '', unread(kah));
    ok('a game built from the 100-card deck: 99 cards to draw from, the commander in the command zone, the companion aside', gdInfo.lib + gdInfo.hand === 99 && gdInfo.cmd === 1 && gdInfo.comp === 1, JSON.stringify(gdInfo));
    ok('a deck without a companion has an empty companion zone', gnInfo.comp === 0 && gnInfo.cmd === 1, JSON.stringify(gnInfo));

    // how it looks
    let tmp = opens(), marks = [...tmp.querySelectorAll('.ci.cmdr')].map(e => e.classList.contains('comp') ? 'companion' : 'commander');
    ok('the hand row shows your commander and then your companion', marks.join() === 'commander,companion', marks.join());
    ok('the companion has no commander tax tag, and its tip says {3}, once per game', !tmp.querySelector('.ci.comp').hasAttribute('data-tax') && /\{3\}/.test(tmp.querySelector('.ci.comp').title) && /once per game/.test(tmp.querySelector('.ci.comp').title));
    ok('it is not a card in the hand', P(0).z.hand.length === 0);
    ok('an opponent\'s strip shows both players\' companions, each by its owner', /Bob's companion/.test(oppTopHTML(1)) && !/Ann's companion/.test(oppTopHTML(1)) && /Ann's companion/.test(oppTopHTML(0)));
    ok('the full board shows it as a pile', /data-zone="companion"/.test(pileHTML(P(0), 'companion')));
    const copy2 = unpackGame(JSON.parse(JSON.stringify(packGame(G))));
    ok('a game sent to another browser keeps it', copy2.players[0].z.companion.length === 1 && copy2.players[0].z.companion[0].card.name === 'Test Kaheera' && copy2.players[1].z.companion[0].card.name === 'Test Beast Companion');
    delete P(0).z.companion; delete P(1).z.companion; render();
    ok('a game saved before companions existed still opens, with the zone empty', Array.isArray(P(0).z.companion) && P(0).z.companion.length === 0 && Array.isArray(P(1).z.companion));

    // the special action: when it is refused
    start(2, { bobComp: true });
    comp = P(0).z.companion[0]; bcomp = P(1).z.companion[0];
    const F = () => findInst(comp.uid);
    G.phase = 'attack'; mana(0, 'CCC');
    const r1 = await takeCompanion(F());
    ok('in combat (not a main phase) it is refused, and nothing is paid', r1 === false && where(comp) === 'companion' && left(0) === 3 && /sorcery/.test(lastToast()), where(comp) + ' ' + left(0) + ' ' + lastToast());
    G.phase = 'main1'; G.active = 1;
    await takeCompanion(F());
    ok('on another player\'s turn it is refused', where(comp) === 'companion' && left(0) === 3 && /sorcery/.test(lastToast()));
    G.active = 0;
    const sp = give(bolt, 0, 'stack'); G.stk = [sp.uid];
    await takeCompanion(F());
    ok('with something on the stack it is refused', where(comp) === 'companion' && left(0) === 3 && /stack is empty/.test(lastToast()), lastToast());
    P(0).z.stack.length = 0; G.stk = [];
    P(0).pool = null; mana(0, 'CC');
    await takeCompanion(F());
    ok('with only {2} to spend it is refused, and the {2} stays', where(comp) === 'companion' && left(0) === 2 && /can't pay \{3\}/.test(lastToast()), where(comp) + ' ' + left(0) + ' ' + lastToast());
    P(1).bot = true;
    toasts.length = 0; await takeCompanion(findInst(bcomp.uid));
    ok('someone else\'s companion can\'t be used', where(bcomp) === 'companion' && /belongs to Bob/.test(lastToast()) && items(bcomp) === '', lastToast() + ' / ' + items(bcomp));
    P(1).bot = false;

    // the special action: when it works, once
    mana(0, 'CC');
    const r2 = await takeCompanion(F());
    ok('in your own main phase, empty stack, with {3}: it comes into the hand and {3} is paid (4 mana, 1 left)', r2 === true && where(comp) === 'hand' && left(0) === 1 && P(0).z.companion.length === 0 && P(0).z.hand.some(y => y.uid === comp.uid), where(comp) + ' ' + left(0));
    ok('…and the log says so, and that it is once per game', /pays \{3\}.*puts their companion Test Kaheera into their hand\. A companion comes in only once per game/.test(tell(4)), tell(4));
    const spare = left(0);
    const r3 = await takeCompanion(F());
    ok('a second time there is nothing to take: it is a card in the hand now', r3 === false && where(comp) === 'hand' && left(0) === spare && P(0).z.companion.length === 0);
    ok('Bob\'s companion was not touched', where(bcomp) === 'companion' && P(1).z.companion.length === 1);

    // it is an ordinary card now: cast it, no tax, and it dies to the graveyard
    const lf = await play(comp, 'CGW');
    ok('it is cast from the hand like any card, for its own cost', where(comp) === 'battlefield' && lf === 0, where(comp) + ' left ' + lf);
    ok('…and no commander tax is counted for it', !(P(0).tax && P(0).tax['Test Kaheera']));
    boxes.length = 0; want = [{ uid: comp.uid }];
    await cast(bolt, 0);
    ok('when it dies it goes to the graveyard, and nothing asks about the command zone', where(comp) === 'graveyard' && !boxes.some(b => /command/i.test(b)) && !/command zone/.test(tell(10)), where(comp) + ' ' + tell(5));
    ok('…it cannot come back for {3}: the companion zone stays empty', P(0).z.companion.length === 0 && names(0, 'companion') === '');
    // the commander, by contrast
    const cmdr = P(0).z.command[0];
    const lc = await play(cmdr, 'CCCGW');
    ok('the commander, cast from the command zone, is taxed from then on', where(cmdr) === 'battlefield' && lc === 0 && P(0).tax && P(0).tax['Test Okinec'] === 1, where(cmdr) + ' left ' + lc);
    want = [{ uid: cmdr.uid }];
    await cast(bolt, 0);
    ok('…and when it dies it goes back to the command zone', where(cmdr) === 'command', where(cmdr));

    // paying with lands, and the double-click in the hand row
    start(2);
    comp = P(0).z.companion[0];
    for (let i = 0; i < 3; i++) put(land, 0);
    P(0).pool = null; G.viewHand = 0; render();
    const el = document.querySelector('.ci.comp[data-uid="' + comp.uid + '"]');
    ok('your companion is in the hand row of the table, marked as one', !!el && el.classList.contains('cmdr'));
    if (el) el.dispatchEvent(new MouseEvent('dblclick', { bubbles: true })); await wait(150); await settle();
    ok('double-click it: {3} is paid by tapping three lands, and it is in the hand', where(comp) === 'hand' && P(0).z.battlefield.filter(y => y.tapped).length === 3, where(comp) + ' tapped ' + P(0).z.battlefield.filter(y => y.tapped).length);
    ok('…and the teal companion card is gone from the row: it is an ordinary hand card now', !document.querySelector('.ci.comp[data-uid="' + comp.uid + '"]') && !!document.querySelector('.ci[data-uid="' + comp.uid + '"]'));

    // the right-click menu
    start(2);
    comp = P(0).z.companion[0];
    ok('right-click offers to put it into the hand for {3}', /Put it into your hand: pay \{3\}.*→x:comp/.test(items(comp)), items(comp));
    mana(0, 'CCC');
    await ctxExtraAct('x:comp', findInst(comp.uid)); await wait(60);
    ok('…and the menu entry does the same', where(comp) === 'hand' && left(0) === 0, where(comp) + ' ' + left(0));

    // dragging it onto the battlefield, and the rules off
    start(2);
    comp = P(0).z.companion[0]; toasts.length = 0;
    const bf = document.querySelector('.drop[data-zone="battlefield"]');
    if (bf) {
      const dt = new DataTransfer(); dt.setData('text/plain', String(comp.uid));
      bf.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: dt })); await wait(60);
      ok('dragging it onto the battlefield tells you to take it into your hand first, and does not move it', where(comp) === 'companion' && /into your hand first/.test(lastToast()), where(comp) + ' ' + lastToast());
    } else ok('(no battlefield drop area on this view: the drop check is skipped)', true);
    G.rules = false; render();
    const el2 = document.querySelector('.ci.comp[data-uid="' + comp.uid + '"]');
    if (el2) el2.dispatchEvent(new MouseEvent('dblclick', { bubbles: true })); await wait(100);
    ok('with the rules off, double-clicking it just puts it into the hand', where(comp) === 'hand', where(comp));

    // how the others see it, in each way of showing the table
    start(2, { bobComp: true }); G.viewHand = 0; render();
    const strip = () => document.querySelector('.oppHand .ci.cmdr.comp');
    ok('split view (the default): an opponent\'s companion stands in the strip above their hand', !!strip() && strip().dataset.prev === bcomp.card.id && document.querySelectorAll('.oppHand .ci.comp').length === 1, strip() ? strip().dataset.prev : 'none');
    $('#tvKind').value = 'bf'; render();
    const slotComp = p => document.querySelector('.bfseat[data-p="' + p + '"] .bfcmd .ci.comp');
    ok('look-around table: each seat shows its own companion beside its commander, in teal', !!slotComp(0) && !!slotComp(1) && slotComp(0).dataset.uid === String(P(0).z.companion[0].uid) && slotComp(1).dataset.uid === String(P(1).z.companion[0].uid)
      && document.querySelectorAll('.bfseat[data-p="0"] .bfcmd .ci').length === 2 && document.querySelectorAll('.bfseat[data-p="1"] .bfcmd .ci').length === 1, document.querySelectorAll('.bfseat').length + ' seats');
    ok('…and the seat\'s tip says what the teal card is', /companion waiting outside the game/.test((document.querySelector('.bfseat[data-p="1"] .wslot.bfcmd') || {}).title || ''), (document.querySelector('.bfseat[data-p="1"] .wslot.bfcmd') || {}).title);
    $('#tvKind').value = 'split'; $('#tableView').checked = false; render();
    ok('a plain full board has a Companion pile with the card in it', document.querySelectorAll('.pile[data-zone="companion"]').length === 2 && /Companion \(1\)/.test(document.querySelector('.pile[data-zone="companion"]').textContent), document.querySelectorAll('.pile[data-zone="companion"]').length + ' piles');
    $('#tableView').checked = true; render();
    start(2); G.viewHand = 0; $('#tvKind').value = 'bf'; render();
    ok('a seat with no companion shows none', !!slotComp(0) && !slotComp(1) && !document.querySelector('.bfseat[data-p="1"] .wslot.bfcmd .ci'));
    $('#tvKind').value = 'split'; render();
    ok('(back to the split view) nothing in the strip above Bob', !strip());

    // a bot takes its companion when what is left could cast it too ({3} to bring it in and its own cost), and not before
    start(2, { bobComp: true }); P(1).bot = true; G.active = 1; G.phase = 'main1'; botSkip.clear();
    const bb = P(1).z.companion[0];
    mana(1, 'CCCCC'); toasts.length = 0;
    await botStep(1, P(1), 'bot-a');
    ok('a bot with 5 mana to spare does not bring in a companion it could not cast as well (3 + 3 = 6)', where(bb) === 'companion' && P(1).z.hand.length === 0, where(bb));
    start(2, { bobComp: true }); P(1).bot = true; G.active = 1; G.phase = 'main1'; botSkip.clear();
    const bb2 = P(1).z.companion[0];
    mana(1, 'CCCCCC'); toasts.length = 0;
    await botStep(1, P(1), 'bot-b');
    ok('with 6 to spare it pays {3} and puts the companion into its hand, with no message to the player', where(bb2) === 'hand' && left(1) === 3 && !toasts.length && /pays \{3\}.*puts their companion Test Beast Companion into their hand/.test(tell(4)), where(bb2) + ' left ' + left(1) + ' toasts ' + toasts.join('|') + ' ' + tell(3));
    botSkip.clear();
    start(2, { bobComp: true }); P(1).bot = true; G.active = 0; G.phase = 'main1'; botSkip.clear();
    const bb3 = P(1).z.companion[0];
    mana(1, 'CCCCCC');
    ok('a bot can not take it on someone else\'s turn', (await takeCompanion(findInst(bb3.uid), true)) === false && where(bb3) === 'companion' && !toasts.some(t => /sorcery/.test(t)), where(bb3));
    botSkip.clear();
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
