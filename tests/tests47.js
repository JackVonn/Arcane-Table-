// Looking at the top of your library, and saying which cards are meant: every wording of "look at / reveal the top N
// cards… take some… the rest go…", the top card alone ("if it's a land card, …"), and card kinds with a mana value,
// power or toughness limit — in searches, in graveyards and among the cards looked at. Real card texts throughout.
//   bash run.sh tests47.js
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const mk = (name, type, mana, text, pt, cmc) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || (/Land/.test(type) ? '' : '{0}'), cmc: cmc || 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '' });
    const land = mk('Wastes', 'Basic Land', '', '{T}: Add {C}.');
    const forest = mk('Forest', 'Basic Land — Forest', '', '({T}: Add {G}.)');
    const bear = mk('Grizzly Bears', 'Creature — Bear', '{1}{G}', '', '2/2', 2);
    const giant = mk('Hill Giant', 'Creature — Giant', '{3}{R}', '', '3/3', 4);
    const wurm = mk('Craw Wurm', 'Creature — Wurm', '{4}{G}{G}', '', '6/4', 6);
    const elf = mk('Test Elf', 'Creature — Elf', '{G}', '', '1/1', 1);
    const relic = mk('Test Relic', 'Artifact', '{1}', '', '', 1);
    const blade = mk('Test Blade', 'Artifact — Equipment', '{2}', 'Equip {2}', '', 2);
    const aura = mk('Test Ward', 'Enchantment — Aura', '{W}', 'Enchant creature', '', 1);
    const bolt = mk('Shock', 'Instant', '{R}', 'Shock deals 2 damage to any target.', '', 1);
    const planning = mk('Strategic Planning', 'Sorcery', '', 'Look at the top three cards of your library. Put one of them into your hand and the rest into your graveyard.');
    const stock = mk('Stock Up', 'Sorcery', '', 'Look at the top five cards of your library. Put two of them into your hand and the rest on the bottom of your library in any order.');
    const mulch = mk('Mulch', 'Sorcery', '', 'Reveal the top four cards of your library. Put all land cards revealed this way into your hand and the rest into your graveyard.');
    const charter = mk('Star Charter', 'Creature — Bat Cleric', '', 'Flying\nAt the beginning of your end step, if you gained or lost life this turn, look at the top four cards of your library. You may reveal a creature card with power 3 or less from among them and put it into your hand. Put the rest on the bottom of your library in a random order.', '1/1');
    const charterS = mk('Charter Test', 'Sorcery', '', 'Look at the top four cards of your library. You may reveal a creature card with power 3 or less from among them and put it into your hand. Put the rest on the bottom of your library in a random order.');
    const scout = mk('Scout the Borders', 'Sorcery', '', 'Reveal the top five cards of your library. You may put a creature or land card from among them into your hand. Put the rest into your graveyard.');
    const tower = mk('Tower Geist', 'Creature — Spirit', '', 'Flying\nWhen this creature enters, look at the top two cards of your library. Put one of them into your hand and the other into your graveyard.', '2/2');
    const reef = mk('Risen Reef', 'Creature — Elemental', '', "Whenever this creature or another Elemental you control enters, look at the top card of your library. If it's a land card, you may put it onto the battlefield tapped. If you don't put the card onto the battlefield, put it into your hand.", '1/1');
    const thrasios = mk('Thrasios, Triton Hero', 'Legendary Creature — Merfolk Wizard', '', "{4}: Scry 1, then reveal the top card of your library. If it's a land card, put it onto the battlefield tapped. Otherwise, draw a card.\nPartner", '1/3');
    const botanist = mk('Traveling Botanist', 'Sorcery', '', "Look at the top card of your library. If it's a land card, you may reveal it and put it into your hand. If you don't put the card into your hand, you may put it into your graveyard.");
    const zoo = mk('Zoologist Test', 'Sorcery', '', "Reveal the top card of your library. If it's a creature card, put it onto the battlefield. Otherwise, put it into your graveyard.");
    const recruiter = mk('Imperial Recruiter', 'Creature — Human Advisor', '', 'When this creature enters, search your library for a creature card with power 2 or less, reveal it, put it into your hand, then shuffle.', '1/1');
    const guard = mk('Recruiter of the Guard', 'Creature — Human Soldier', '', 'When this creature enters, you may search your library for a creature card with toughness 2 or less, reveal it, put it into your hand, then shuffle.', '1/1');
    const unearth = mk('Unearth', 'Sorcery', '', 'Return target creature card with mana value 3 or less from your graveyard to the battlefield.');
    const trinket = mk('Trinket Mage', 'Creature — Human Wizard', '', 'When this creature enters, you may search your library for an artifact card with mana value 1 or less, reveal that card, put it into your hand, then shuffle.', '2/2');
    const cultivate = mk('Cultivate', 'Sorcery', '', 'Search your library for up to two basic land cards, reveal those cards, put one onto the battlefield tapped and the other into your hand, then shuffle.');
    const ponder = mk('Ponder', 'Sorcery', '', 'Look at the top three cards of your library, then put them back in any order. You may shuffle.\nDraw a card.');
    Cards.add([land, forest, bear, giant, wurm, elf, relic, blade, aura, bolt, planning, stock, mulch, charter, charterS, scout, tower, reef, thrasios, botanist, zoo, recruiter, guard, unearth, trinket, cultivate, ponder]);
    showTab('play'); await wait(200);
    const P = i => G.players[i];
    const said = re => G.log.some(e => re.test(e.msg));
    const start = () => {
      ACT = null;
      const seat = (name) => ({ name, bot: false, entries: [{ card: land, n: 60, cmdr: false }] });
      G = buildGame([seat('Ann'), seat('Bob')], 40, false);
      G.mull = {}; mullBusy = false; gateFor = 0; G.revealed = true; G.rules = true; G.active = 0; G.phase = 'main1';
      G.players.forEach(pl => { pl.z.hand.length = 0; });
      render();
    };
    const put = (c, p = 0) => { const y = inst(c, p); y.sick = false; P(p).z.battlefield.push(y); render(); return y; };
    const give = (c, p = 0, zone = 'hand') => { const y = inst(c, p); P(p).z[zone].push(y); render(); return y; };
    const top = (...cs) => { const ys = cs.map(c => inst(c, 0)); P(0).z.library.unshift(...ys); return ys; };     // the first is the top card
    const where = x => (findInst(x.uid) || {}).zone;
    const settle = async () => { for (let k = 0; k < 40 && (stackItems().length || resolving); k++) { if (!resolving) await resolveTop(); await wait(60); } };
    const mana = (p, s) => { const po = poolOf(P(p)); for (const ch of s) po[ch]++; };
    let want = null, picks = [], many = [], yes = true, asked = [], offered = [];
    pickTarget = async (t, cands) => cands.find(c => want && (want.p != null && c.k === 'player' ? c.p === want.p : c.uid === want.uid)) || cands[0];
    confirmBox = async (msg) => { asked.push(String(msg)); return typeof yes === 'function' ? yes(String(msg)) : yes; };
    pickOption = async (title, labels) => { offered.push(labels.join(' | ')); const w = picks.shift(); const i = w ? labels.findIndex(l => l.includes(w)) : 0; return i < 0 ? 0 : i; };
    pickMany = async (title, labels, checked) => { offered.push(labels.join(' | ')); const w = many.shift(); return w ? w.map(n => labels.findIndex(l => l.includes(n))).filter(i => i >= 0) : labels.map((l, i) => i).filter(i => checked && checked[i]); };
    const cast = async (c, p = 0, tg = null) => { want = tg; const x = give(c, p); await playCard(findInst(x.uid)); await wait(100); await settle(); return x; };
    const names = zone => P(0).z[zone].map(y => y.card.name).sort().join(',');

    // ---- which cards a phrase means ----
    const fits = (what, card) => { const f = cardFilter(what); return f ? f(card) : null; };
    ok('"creature" fits a creature, not an artifact', fits('creature', bear) === true && fits('creature', relic) === false);
    ok('"Aura or Equipment" fits either', fits('Aura or Equipment', blade) === true && fits('Aura or Equipment', aura) === true && fits('Aura or Equipment', relic) === false);
    ok('"artifact, creature, or land" fits all three', fits('artifact, creature, or land', relic) && fits('artifact, creature, or land', bear) && fits('artifact, creature, or land', land) && !fits('artifact, creature, or land', bolt));
    ok('"instant or sorcery" fits Shock, not a creature', fits('instant or sorcery', bolt) === true && fits('instant or sorcery', bear) === false);
    ok('"nonland permanent" leaves out lands and instants', fits('nonland permanent', relic) === true && fits('nonland permanent', land) === false && fits('nonland permanent', bolt) === false);
    ok('"red or green creature" reads the colour for both', fits('red or green creature', bear) === true && fits('red or green creature', giant) === true && fits('red or green creature', blade) === false);
    ok('"creature card with mana value 3 or less"', fits('creature card with mana value 3 or less', bear) === true && fits('creature card with mana value 3 or less', giant) === false);
    ok('"creature with power 2 or less" reads the printed power', fits('creature with power 2 or less', bear) === true && fits('creature with power 2 or less', giant) === false);
    ok('"basic land" and "basic Forest"', fits('basic land', forest) === true && fits('basic Forest', forest) === true && fits('basic Forest', land) === false);
    ok('"Elf" is a subtype', fits('Elf', elf) === true && fits('Elf', bear) === false);
    ok('a phrase with words the game does not know is refused, not guessed', cardFilter('creature card with flying') === null && cardFilter('card that shares a name') === null && cardFilter('creature of the chosen type') === null);

    // ---- Strategic Planning: one to hand, the rest to the graveyard ----
    start(); let [a, b, c2] = top(bear, giant, relic); picks = ['Hill Giant'];
    await cast(planning);
    ok('Strategic Planning: the chosen card goes to hand', where(b) === 'hand', where(b));
    ok('Strategic Planning: the other two go to the graveyard', where(a) === 'graveyard' && where(c2) === 'graveyard', where(a) + '/' + where(c2));
    ok('Strategic Planning: nothing is left for the players to do', !said(/do this part by hand/i));
    ok('Strategic Planning: the card kept is not named in the log', !said(/looks at the top 3 cards.*Hill Giant/));

    // ---- Stock Up: two to hand, the rest to the bottom ----
    start(); let five = top(bear, giant, relic, elf, wurm); many = [['Test Relic', 'Craw Wurm']];
    await cast(stock);
    ok('Stock Up: the two chosen cards go to hand', where(five[2]) === 'hand' && where(five[4]) === 'hand' && P(0).z.hand.length === 2, names('hand'));
    ok('Stock Up: the other three go to the bottom of the library', five.filter((x, i) => i !== 2 && i !== 4).every(x => P(0).z.library.indexOf(x) >= P(0).z.library.length - 3));
    ok('Stock Up: the top of the library is the card that was sixth', P(0).z.library[0].card.name === 'Wastes');

    // ---- Mulch: every land to hand, the rest to the graveyard ----
    start(); let four = top(forest, bear, land, relic);
    await cast(mulch);
    ok('Mulch: both lands go to hand', where(four[0]) === 'hand' && where(four[2]) === 'hand', names('hand'));
    ok('Mulch: the others go to the graveyard', where(four[1]) === 'graveyard' && where(four[3]) === 'graveyard');
    ok('Mulch: the cards are revealed in the log', said(/reveals Forest, Grizzly Bears, Wastes, Test Relic/));

    // ---- "a creature card with power 3 or less from among them" ----
    start(); four = top(wurm, giant, relic, bear); offered = []; picks = ['Hill Giant'];
    await cast(charterS);
    ok('power 3 or less: Craw Wurm (6/4) is not offered, Hill Giant and Grizzly Bears are', offered.some(o => /Hill Giant/.test(o) && /Grizzly Bears/.test(o) && !/Craw Wurm/.test(o) && !/Test Relic/.test(o)), offered.join(' ## '));
    ok('power 3 or less: the chosen creature goes to hand, the rest to the bottom', where(four[1]) === 'hand' && [0, 2, 3].every(i => P(0).z.library.indexOf(four[i]) >= P(0).z.library.length - 3));
    start(); four = top(wurm, relic, land, land); offered = []; picks = ['None'];
    await cast(charterS);
    ok('power 3 or less: with no such card nothing is taken', P(0).z.hand.length === 0 && said(/takes none/));
    ok('Star Charter itself is read whole (its end-step trigger has no part by hand)', !effectProgram('look at the top four cards of your library. You may reveal a creature card with power 3 or less from among them and put it into your hand. Put the rest on the bottom of your library in a random order.').manual.length);

    // ---- Scout the Borders: may take a creature or land, the rest to the graveyard ----
    start(); five = top(relic, bolt, giant, land, blade); offered = []; picks = ['Hill Giant'];
    await cast(scout);
    ok('Scout the Borders: only the creature and the land are offered', offered.some(o => /Hill Giant/.test(o) && /Wastes/.test(o) && !/Test Relic/.test(o) && !/Shock/.test(o)), offered.join(' ## '));
    ok('Scout the Borders: the creature goes to hand, the other four to the graveyard', where(five[2]) === 'hand' && [0, 1, 3, 4].every(i => where(five[i]) === 'graveyard'));

    // ---- Tower Geist: "…and the other into your graveyard" ----
    start(); let two = top(bear, giant); picks = ['Grizzly Bears'];
    await cast(tower);
    ok('Tower Geist: one to hand, the other to the graveyard', where(two[0]) === 'hand' && where(two[1]) === 'graveyard', where(two[0]) + '/' + where(two[1]));

    // ---- the top card alone ----
    start(); let [t1] = top(forest); yes = true; const rr = put(reef);
    watchEnter(rr, 0); await settle();
    ok('Risen Reef: a land on top goes onto the battlefield tapped', where(t1) === 'battlefield' && t1.tapped === true, where(t1));
    start(); [t1] = top(bear); const rr2 = put(reef); watchEnter(rr2, 0); await settle();
    ok('Risen Reef: a nonland goes into your hand', where(t1) === 'hand', where(t1));
    start(); [t1] = top(forest); yes = false; const rr3 = put(reef); watchEnter(rr3, 0); await settle();
    ok('Risen Reef: a land you choose not to put down goes into your hand', where(t1) === 'hand', where(t1) + ' :: ' + asked.slice(-3).join(' ## ') + ' :: ' + G.log.slice(-5).map(e => e.msg).join(' ## '));
    yes = true;
    start(); [t1] = top(forest); let th = put(thrasios); mana(0, 'CCCC'); picks = [];
    let ab = abilitiesOf(th.card).find(q => /Scry 1/.test(q.effect));
    await activate(findInst(th.uid), ab); await settle();
    ok('Thrasios: a land on top goes onto the battlefield tapped', P(0).z.battlefield.some(y => y.card.name === 'Forest' && y.tapped), names('hand'));
    start(); [t1] = top(bear); th = put(thrasios); mana(0, 'CCCC');
    await activate(findInst(th.uid), abilitiesOf(th.card).find(q => /Scry 1/.test(q.effect))); await settle();
    ok('Thrasios: otherwise you draw a card', P(0).z.hand.length === 1 && P(0).z.hand[0].card.name === 'Grizzly Bears', names('hand'));
    start(); [t1] = top(bear); yes = m => /graveyard/.test(m);
    await cast(botanist);
    ok('Traveling Botanist text: a nonland may be put into the graveyard', where(t1) === 'graveyard', where(t1));
    start(); [t1] = top(forest); yes = true;
    await cast(botanist);
    ok('Traveling Botanist text: a land may be revealed and put into your hand', where(t1) === 'hand' && said(/Forest/), where(t1));
    start(); [t1] = top(giant);
    await cast(zoo);
    ok('Zoologist text: a creature goes onto the battlefield', where(t1) === 'battlefield', where(t1));
    start(); [t1] = top(relic);
    await cast(zoo);
    ok('Zoologist text: anything else goes into your graveyard', where(t1) === 'graveyard', where(t1));

    // ---- searches and graveyards with a limit ----
    start(); top(wurm, giant, bear, elf); offered = []; picks = ['Grizzly Bears'];
    let rc = put(recruiter); fire(rc, 0, 'etb'); await settle();
    ok('Imperial Recruiter: only creatures with power 2 or less are offered', offered.some(o => /Grizzly Bears/.test(o) && /Test Elf/.test(o) && !/Craw Wurm/.test(o) && !/Hill Giant/.test(o) && !/Wastes/.test(o)), offered.join(' ## ').slice(0, 300));
    ok('Imperial Recruiter: the chosen creature goes to hand', P(0).z.hand.some(y => y.card.name === 'Grizzly Bears'));
    start(); top(wurm, giant, bear, elf); offered = []; picks = ['Test Elf'];
    rc = put(guard); fire(rc, 0, 'etb'); await settle();
    ok('Recruiter of the Guard: toughness 2 or less', offered.some(o => /Grizzly Bears/.test(o) && /Test Elf/.test(o) && !/Craw Wurm/.test(o) && !/Hill Giant/.test(o)) && P(0).z.hand.some(y => y.card.name === 'Test Elf'), offered.join(' ## ').slice(0, 300));
    start(); top(blade, relic, giant); offered = []; picks = ['Test Relic'];
    rc = put(trinket); fire(rc, 0, 'etb'); await settle();
    ok('Trinket Mage: an artifact with mana value 1 or less', offered.some(o => /Test Relic/.test(o) && !/Test Blade/.test(o)) && P(0).z.hand.some(y => y.card.name === 'Test Relic'), offered.join(' ## ').slice(0, 300));
    start(); const gb = give(bear, 0, 'graveyard'), gw = give(wurm, 0, 'graveyard'); want = { uid: gb.uid }; picks = ['Grizzly Bears']; offered = [];
    await cast(unearth, 0, { uid: gb.uid });
    ok('Unearth: the small creature comes back to the battlefield', where(gb) === 'battlefield', where(gb));
    ok('Unearth: Craw Wurm (mana value 6) was never a choice', where(gw) === 'graveyard' && !offered.some(o => /Craw Wurm/.test(o)), offered.join(' ## '));
    start(); top(forest, forest, bear); picks = ['Forest', 'Forest'];
    await cast(cultivate);
    ok('Cultivate still works: one Forest onto the battlefield tapped, one into hand', P(0).z.battlefield.some(y => y.card.name === 'Forest' && y.tapped) && P(0).z.hand.some(y => y.card.name === 'Forest'), names('hand'));

    // ---- Ponder ----
    start(); let three = top(bear, giant, relic); picks = ['Test Relic', 'Grizzly Bears']; yes = false;
    await cast(ponder);
    ok('Ponder: the cards go back in the chosen order and the top one is drawn', P(0).z.hand.length === 1 && P(0).z.hand[0].card.name === 'Test Relic' && P(0).z.library[0].card.name === 'Grizzly Bears' && P(0).z.library[1].card.name === 'Hill Giant', names('hand') + ' / ' + P(0).z.library.slice(0, 2).map(y => y.card.name));
    ok('Ponder: "you may shuffle" is asked', asked.some(m => /shuffle/i.test(m)), asked.slice(-3).join(' ## '));
  } catch (e) { ok('threw', false, (e && (e.stack || e.message)) || String(e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 400));
