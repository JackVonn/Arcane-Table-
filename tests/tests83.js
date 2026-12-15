// Token copies with exceptions (Helm of the Host), cards exiled from other players' libraries (Ragavan, Etali),
// free casts from hand, Living Death, Thassa's Oracle, Adeline, Selvala, Sylvan Library, Necropotence.
//   bash run.sh tests83.js
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const mk = (name, type, mana, text, pt, cmc, more) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: cmc || 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '', ...(more || {}) });
    const two = (lay, b) => ({ layout: lay, bmana: '', bpt: '', bloy: '', bcol: '', ...(b || {}) });
    const land = mk('Wastes', 'Basic Land', '', '{T}: Add {C}.');
    const bear = mk('Grizzly Bears', 'Creature — Bear', '{1}{G}', '', '2/2', 2);
    const beast = mk('Test Beast', 'Creature — Beast', '{3}{G}', '', '4/4', 4);
    const relic = mk('Test Relic', 'Artifact', '{1}', '', '', 1);
    const shock = mk('Test Shock', 'Instant', '{R}', 'Test Shock deals 2 damage to any target.', '', 1);
    const forest = mk('Forest', 'Basic Land — Forest', '', '({T}: Add {G}.)');
    const legend = mk('Test Legend', 'Legendary Creature — Human Knight', '{1}{W}', 'Vigilance', '3/3', 2);
    const helm = mk('Test Helm', 'Legendary Artifact — Equipment', '{4}', "At the beginning of combat on your turn, create a token that's a copy of equipped creature, except the token isn't legendary. That token gains haste.\nEquip {5}", '', 4);
    const artistry = mk('Test Artistry', 'Sorcery', '{4}{U}{U}', "Create a token that's a copy of target creature, except it's an artifact in addition to its other types.", '', 6);
    const twin = mk('Test Twin', 'Creature — Shapeshifter', '{2}{R}', "{T}: Create a token that's a copy of this creature, except it has haste.", '1/1', 3);
    const monkey = mk('Test Monkey', 'Legendary Creature — Monkey Pirate', '{R}', "Whenever Test Monkey deals combat damage to a player, create a Treasure token and exile the top card of that player's library. Until end of turn, you may cast that card.", '2/1', 1);
    const etali = mk('Test Etali', 'Legendary Creature — Elder Dinosaur', '{4}{R}{R}', "Whenever Test Etali attacks, exile the top card of each player's library, then you may cast any number of spells from among those cards without paying their mana costs.", '6/6', 6);
    const expertise = mk('Test Expertise', 'Sorcery', '{4}{G}{G}', 'Draw cards equal to the greatest power among creatures you control. You may cast a spell with mana value 5 or less from your hand without paying its mana cost.', '', 6);
    const growth = mk('Test Growth', 'Enchantment', '{1}{G}{G}{G}{G}', 'At the beginning of each combat, double the power and toughness of each creature you control until end of turn.', '', 5);
    const offering = mk('Test Offering', 'Sorcery', '{2}{B}', 'Each player sacrifices all creatures they control.', '', 3);
    const living = mk('Test Living', 'Sorcery', '{3}{B}{B}', 'Each player exiles all creature cards from their graveyard, then sacrifices all creatures they control, then puts all cards they exiled this way onto the battlefield.', '', 5);
    const oracle = mk('Test Oracle', 'Creature — Merfolk Wizard', '{U}{U}', 'When this creature enters, look at the top X cards of your library, where X is your devotion to blue. Put up to one of them on top of your library and the rest on the bottom of your library in a random order. If X is greater than or equal to the number of cards in your library, you win the game.', '1/3', 2);
    const cathar = mk('Test Cathar', 'Legendary Creature — Human Knight', '{1}{W}{W}', "Vigilance\nWhenever you attack, for each opponent, create a 1/1 white Human creature token that's tapped and attacking that player or a planeswalker they control.", '3/4', 3);
    const scout = mk('Test Scout', 'Legendary Creature — Elf Scout', '{1}{G}{G}', "Whenever another creature enters, its controller may draw a card if its power is greater than each other creature's power.", '2/3', 3);
    const restore = mk('Test Restoration', 'Instant', '{2}{G}', 'Sacrifice a land. Search your library for up to two basic land cards, put them onto the battlefield tapped, then shuffle. If you control a creature with power 4 or greater, instead search your library for up to three basic land cards, put them onto the battlefield tapped, then shuffle.', '', 3);
    const reclaim = mk('Test Reclamation', 'Sorcery', '{2}{W}', 'Return target permanent card with mana value 3 or less from your graveyard to the battlefield. If this spell was cast from a graveyard, you may copy this spell and may choose a new target for the copy.\nFlashback {4}{W}', '', 3);
    const sylvan = mk('Test Library', 'Enchantment', '{1}{G}', 'At the beginning of your draw step, you may draw two additional cards. If you do, choose two cards in your hand drawn this turn. For each of those cards, pay 4 life or put the card on top of your library.', '', 2);
    const necro = mk('Test Necro', 'Enchantment', '{B}{B}{B}', 'Skip your draw step.\nWhenever you discard a card, exile that card from your graveyard.\nPay 1 life: Exile the top card of your library face down. Put that card into your hand at the beginning of your next end step.', '', 3);
    const blasph = mk('Test Blasphemy', 'Sorcery', '{3}{B}{B}', "You may pay {B} rather than pay this spell's mana cost if there are thirteen or more creatures on the battlefield.\nEach player sacrifices a creature of their choice.", '', 5);
    const bolt = mk('Test Bolt', 'Instant', '{R}', 'Test Bolt deals 3 damage to any target.', '', 1);
    const rummage = mk('Test Rummage', 'Sorcery', '{R}', 'Discard a card, then draw a card.', '', 1);
    const all = [land, bear, beast, relic, shock, forest, legend, helm, artistry, twin, monkey, etali, expertise, growth, offering, living, oracle, cathar, scout, restore, reclaim, sylvan, necro, blasph, bolt, rummage];
    Cards.add(all);
    showTab('play'); await wait(200);
    const P = i => G.players[i];
    const start = (n = 2) => {
      ACT = null;
      const seat = (name) => ({ name, bot: false, entries: [{ card: land, n: 60, cmdr: false }] });
      G = buildGame(['Ann', 'Bob', 'Cid'].slice(0, n).map(seat), 40, false);
      G.mull = {}; mullBusy = false; gateFor = 0; G.revealed = true; G.rules = true; G.active = 0; G.phase = 'main1'; G.draws = null;
      G.players.forEach(pl => { pl.z.hand.length = 0; });
      $('#autoUD').checked = true;
      render();
    };
    const put = (c, p = 0, o = {}) => { const y = inst(c, p); y.sick = false; Object.assign(y, o); P(p).z.battlefield.push(y); log('test: ' + c.name + ' is put down'); checkState(); render(); return y; };
    const give = (c, p = 0, zone = 'hand') => { const y = inst(c, p); if (zone === 'library') P(p).z.library.unshift(y); else P(p).z[zone].push(y); log('test: card'); render(); return y; };
    const where = x => (findInst(x.uid) || {}).zone;
    const settle = async () => { for (let k = 0; k < 60 && (stackItems().length || resolving); k++) { if (!resolving) await resolveTop(); await wait(50); } };
    const mana = (p, s) => { const po = poolOf(P(p)); for (const ch of s) po[ch]++; };
    let want = [], yes = true, optPick = 0, toasts = [], text = '0', many = [], asked = [];
    const toast0 = toast; toast = (m, t) => { toasts.push(String(m)); return toast0(m, t); };
    pickTarget = async (t, cands) => { const w = want.shift(); return cands.find(c => w && (w.p != null && c.k === 'player' ? c.p === w.p : c.uid === w.uid)) || cands[0]; };
    confirmBox = async (msg) => typeof yes === 'function' ? yes(String(msg)) : yes;
    pickOption = async (t, opts) => { asked.push(String(t) + ' :: ' + opts.join(' | ')); return typeof optPick === 'function' ? optPick(String(t), opts) : optPick; };
    pickMany = async () => many;
    pickPlayer = async (t, opts, d) => d != null ? d : opts[0];
    pickCards = async (t, items, o) => items.slice(0, (o && o.need) || 1).map(i => i.uid);
    askText = async () => text;
    const POOL = 'WWWWUUUUBBBBRRRRGGGGCCCCCCCC';
    const left = p => Object.values(P(p).pool || {}).reduce((s, v) => s + v, 0);
    const play = async (x, pool = POOL) => { const f = findInst(x.uid); P(f.p).pool = null; mana(f.p, pool); await playAny(f); await wait(60); await settle(); const l = left(f.p); P(f.p).pool = null; return l; };
    const cast = async (c, p = 0, pool = POOL) => { const x = give(c, p); await play(x, pool); return x; };
    const unread = c => unreadLines(c, trigLines(c)).map(u => u.text || u.line || u).join(' | ');
    const hand = p => P(p).z.hand.length;
    const menu = async (y, a, pool = POOL) => { const f = findInst(y.uid); P(f.p).pool = null; mana(f.p, pool); await ctxExtraAct(a, f); await wait(60); await settle(); const l = left(f.p); P(f.p).pool = null; return l; };
    const items = y => { const it = []; ctxExtra(it, findInst(y.uid)); return it.map(i => i[0] + '→' + i[1]).join(' | '); };
    const use = async (x, re, pool = POOL) => { const f = findInst(x.uid), ab = abilitiesOf(f.zone === 'battlefield' ? cardNow(f.x) : f.x.card).find(a => a.zone === f.zone && re.test(a.label || a.effect || '')); if (!ab) return 'no such ability'; P(f.p).pool = null; mana(f.p, pool); const r = await activate(f, ab); await wait(60); await settle(); const l = left(f.p); P(f.p).pool = null; return r === false ? 'refused' : l; };
    const combat = async () => { for (let i = 0; i < 8 && /^(attack|block|damage)$/.test(phase()); i++) { nextPhase(); await settle(); await wait(30); } };
    const turn = async () => { endTurn(); await wait(60); await settle(); await wait(60); };
    const lib = (p, n = 6) => { for (let i = 0; i < n; i++) give(land, p, 'library'); };
    let x, y, b, h, l, lf, r;
    const toMain = async () => { for (let i = 0; i < 4 && phase() !== 'main1'; i++) { nextPhase(); await settle(); await wait(30); } await settle(); await wait(30); };      // the game may have walked through upkeep and draw by itself
    const round = async () => { await turn(); await toMain(); await turn(); await toMain(); };      // the other player's turn, then back to this one's main phase
    const said = re => G.log.some(e => re.test(e.msg));
    const tail = (n = 6) => G.log.slice(-n).map(e => e.msg).join(' | ');
    const choose = re => { optPick = (t2, opts) => { const i = opts.findIndex(o => re.test(o)); return i < 0 ? 0 : i; }; };
    const toks = (p, re) => P(p).z.battlefield.filter(q => q.token && re.test(q.card.name + ' ' + q.card.type));
    const drain = async () => { for (let i = 0; i < 8 && (stackItems().length || resolving); i++) { await settle(); await wait(40); } };
    const lands = p => P(p).z.battlefield.filter(q => /\bLand\b/.test(q.card.type)).length;
    const attack = async (a, p, d) => { G.phase = 'attack'; await toggleAttack(a, p, d); await combat(); await drain(); };
    let a, t, n0, g1, g2, g3, z;

    for (const c of [helm, artistry, twin, monkey, etali, expertise, growth, offering, living, oracle, cathar, scout, restore, reclaim, sylvan, necro, blasph]) ok(`${c.name}: no line is left unread`, !unread(c), unread(c));

    // ---------- token copies with exceptions ----------
    start(); a = put(legend, 0); h = put(helm, 0, { att: a.uid }); nextPhase(); await drain(); t = toks(0, /Test Legend/)[0];
    ok('Helm of the Host: at the beginning of combat, a copy of the equipped creature that is not legendary', !!t && !/Legendary/.test(t.card.type) && /Creature — Human Knight/.test(t.card.type) && where(a) === 'battlefield' && toks(0, /Test Legend/).length === 1, t ? `${t.card.type} ${where(a)} ${toks(0, /Test Legend/).length}` : `no token ${tail()}`);
    ok('…and that token has haste', !!t && kws(t, 0).has('haste') && kws(t, 0).has('vigilance'), t ? [...kws(t, 0)].join(',') : '');
    start(); h = put(helm, 0); nextPhase(); await drain();
    ok('…attached to nothing, it makes no token', toks(0, /./).length === 0 && !said(/by hand/i), `${toks(0, /./).length} ${tail()}`);
    start(); a = put(bear, 1); want = [a]; await cast(artistry, 0); t = toks(0, /Grizzly/)[0];
    ok('a copy "except it\'s an artifact in addition to its other types"', !!t && /^Token Artifact Creature — Bear$/.test(t.card.type) && pt(t, 0).join('/') === '2/2', t ? t.card.type : `no token ${tail()}`);
    start(); a = put(twin, 0); await use(a, /copy/, ''); t = toks(0, /Test Twin/)[0];
    ok('a copy "except it has haste"', !!t && kws(t, 0).has('haste') && !kws(a, 0).has('haste') && abilitiesOf(t.card).some(q => /copy/.test(q.effect || '')), t ? `${[...kws(t, 0)].join(',')} ${t.card.text.replace(/\n/g, ' / ')}` : `no token ${tail()}`);

    // ---------- Ragavan ----------
    start(); lib(0); lib(1); a = put(monkey, 0); g1 = give(bolt, 1, 'library'); await attack(a, 0, 1);
    ok('Ragavan: a Treasure, and the top card of that player\'s library is exiled for you to cast', toks(0, /Treasure/).length === 1 && where(g1) === 'exile' && findInst(g1.uid).p === 0 && g1.owner === 1 && !!g1.mp && g1.mp.p === 0 && g1.mp.cast === 1, `${toks(0, /Treasure/).length} ${where(g1)} holder ${(findInst(g1.uid) || {}).p} owner ${g1.owner} ${JSON.stringify(g1.mp)} ${tail()}`);
    mana(0, 'R');
    ok('…it shows as castable for you', playableNow(g1, 0, 'exile') !== false && handHTML(P(0), 0).includes('mayplay'), `${playableNow(g1, 0, 'exile')}`);
    l = P(1).life; want = [{ p: 1 }]; await play(g1, 'R');
    ok('…you cast it with your mana, and afterwards it is in its owner\'s graveyard', P(1).life === l - 3 && where(g1) === 'graveyard' && findInst(g1.uid).p === 1, `${P(1).life - l} ${where(g1)} ${(findInst(g1.uid) || {}).p} ${tail()}`);
    start(); lib(0); lib(1); a = put(monkey, 0); g2 = give(land, 1, 'library'); await attack(a, 0, 1); toasts = [];
    await playAny(findInst(g2.uid)); await drain();
    ok('…a land exiled this way can\'t be played: the card may only be cast', where(g2) === 'exile' && playableNow(g2, 0, 'exile') === false && toasts.some(q => /cast, not played/.test(q)), `${where(g2)} ${playableNow(g2, 0, 'exile')} ${toasts.join(' / ')}`);
    await turn();
    ok('…at the end of the turn the permission is gone and the card is back with its owner\'s exiled cards', where(g2) === 'exile' && !g2.mp && findInst(g2.uid).p === 1, `${where(g2)} ${JSON.stringify(g2.mp)} ${(findInst(g2.uid) || {}).p}`);

    // ---------- Etali ----------
    start(); lib(0); lib(1); a = put(etali, 0); g1 = give(bear, 1, 'library'); g2 = give(bolt, 0, 'library'); yes = true; l = P(1).life; want = [{ p: 1 }]; await attack(a, 0, 1);
    ok('Etali: the top card of each library is exiled and both are cast without paying', where(g1) === 'battlefield' && findInst(g1.uid).p === 0 && g1.owner === 1 && where(g2) === 'graveyard' && P(1).life === l - 6 - 3, `${where(g1)} ${(findInst(g1.uid) || {}).p} ${where(g2)} life ${P(1).life - l} ${tail(8)}`);
    start(); lib(0); lib(1); a = put(etali, 0); g1 = give(bear, 1, 'library'); g2 = give(land, 0, 'library'); yes = false; await attack(a, 0, 1); yes = true;
    ok('…declined, or a land: the cards stay exiled, each with its owner', where(g1) === 'exile' && findInst(g1.uid).p === 1 && where(g2) === 'exile' && findInst(g2.uid).p === 0 && !g1.mp, `${where(g1)} ${(findInst(g1.uid) || {}).p} ${where(g2)} ${(findInst(g2.uid) || {}).p}`);

    // ---------- Rishkar's Expertise ----------
    start(); lib(0); put(beast, 0); g1 = give(bear, 0); x = give(expertise, 0); yes = true; choose(/Grizzly/); n0 = hand(0); await play(x, 'GGGGGG'); await drain(); optPick = 0;
    ok('Rishkar\'s Expertise: draw four, then a spell with mana value 5 or less is cast from hand for nothing', where(g1) === 'battlefield' && hand(0) === n0 - 2 + 4 && where(x) === 'graveyard', `${where(g1)} hand ${hand(0) - n0} ${where(x)} ${tail(8)}`);
    start(); lib(0); put(beast, 0); g1 = give(etali, 0); x = give(expertise, 0); yes = true; await play(x, 'GGGGGG'); await drain();
    ok('…a spell that costs more than 5 is not offered', where(g1) === 'hand' && said(/has no spell with mana value 5 or less in hand/), `${where(g1)} ${tail()}`);

    // ---------- doubling power and toughness ----------
    start(); put(growth, 0); a = put(bear, 0); b = put(beast, 1); nextPhase(); await drain();
    ok('Unnatural Growth: at the beginning of combat your creatures\' power and toughness are doubled', pt(a, 0).join('/') === '4/4' && pt(b, 1).join('/') === '4/4', `${pt(a, 0).join('/')} ${pt(b, 1).join('/')} ${tail()}`);
    await turn();
    ok('…until end of turn', pt(a, 0).join('/') === '2/2', pt(a, 0).join('/'));

    // ---------- each player sacrifices all creatures ----------
    start(); a = put(bear, 0); b = put(beast, 1); r = put(relic, 1); await cast(offering, 0, 'BBB');
    ok('"Each player sacrifices all creatures they control."', where(a) === 'graveyard' && where(b) === 'graveyard' && where(r) === 'battlefield', `${where(a)} ${where(b)} ${where(r)} ${tail()}`);

    // ---------- Living Death ----------
    start(); a = put(bear, 0); b = put(beast, 1); g1 = give(beast, 0, 'graveyard'); g2 = give(bear, 1, 'graveyard'); g3 = give(relic, 0, 'graveyard'); await cast(living, 0, 'BBBBB'); await drain();
    ok('Living Death: the creatures on the battlefield and the creature cards in graveyards change places', where(a) === 'graveyard' && where(b) === 'graveyard' && where(g1) === 'battlefield' && findInst(g1.uid).p === 0 && where(g2) === 'battlefield' && findInst(g2.uid).p === 1 && where(g3) === 'graveyard', `${where(a)} ${where(b)} ${where(g1)} ${where(g2)} ${where(g3)} ${tail()}`);

    // ---------- Thassa's Oracle ----------
    start(); g1 = give(bear, 0, 'library'); g2 = give(beast, 0, 'library'); n0 = P(0).z.library.length; choose(/Grizzly/); await cast(oracle, 0, 'UU'); await drain(); optPick = 0;
    ok('Thassa\'s Oracle: look at two cards (devotion to blue is 2), one goes on top and the other to the bottom', P(0).z.library[0] === g1 && P(0).z.library[n0 - 1] === g2 && P(0).z.library.length === n0 && !said(/wins the game/), `${P(0).z.library[0].card.name} ${P(0).z.library[n0 - 1].card.name} ${tail()}`);
    start(); P(0).z.library.length = 2; await cast(oracle, 0, 'UU'); await drain();
    ok('…with no more cards in the library than the devotion, you win the game', said(/Ann wins the game/), tail());
    start(); P(0).z.library.length = 3; await cast(oracle, 0, 'UU'); await drain();
    ok('…with one card more, you don\'t', !said(/wins the game/), tail());

    // ---------- Adeline ----------
    start(3); a = put(cathar, 0); l = P(1).life; lf = P(2).life; await attack(a, 0, 1);
    ok('Adeline: a Human token for each opponent, attacking that opponent', toks(0, /Human/).length === 2 && P(1).life === l - 3 - 1 && P(2).life === lf - 1 && toks(0, /Human/).every(q => q.tapped), `${toks(0, /Human/).length} ${P(1).life - l} ${P(2).life - lf} ${tail(8)}`);

    // ---------- Selvala ----------
    start(); lib(0); lib(1); a = put(scout, 0); G.active = 1; yes = true; n0 = hand(1); await cast(beast, 1); await drain();
    ok('Selvala: a creature with the greatest power enters and its controller may draw a card', hand(1) === n0 + 1, `${hand(1) - n0} ${tail()}`);
    n0 = hand(1); await cast(bear, 1); await drain();
    ok('…a smaller one draws nothing', hand(1) === n0, `${hand(1) - n0} ${tail()}`);

    // ---------- Entish Restoration ----------
    start(); put(forest, 0); put(forest, 0); n0 = lands(0); await cast(restore, 0, 'GGG'); await drain();
    ok('Entish Restoration: a land is sacrificed and two basic lands are fetched', lands(0) === n0 - 1 + 2, `${lands(0) - n0} ${tail(8)}`);
    start(); put(forest, 0); put(forest, 0); put(beast, 0); n0 = lands(0); await cast(restore, 0, 'GGG'); await drain();
    ok('…with a creature of power 4 or greater: three, and not two as well', lands(0) === n0 - 1 + 3, `${lands(0) - n0} ${tail(8)}`);

    // ---------- Sevinne's Reclamation ----------
    start(); g1 = give(bear, 0, 'graveyard'); g2 = give(relic, 0, 'graveyard'); want = [g1]; yes = true; x = await cast(reclaim, 0, 'WWW'); await drain();
    ok('Sevinne\'s Reclamation from hand: one card returns, no copy', where(g1) === 'battlefield' && where(g2) === 'graveyard' && where(x) === 'graveyard', `${where(g1)} ${where(g2)} ${where(x)} ${tail()}`);
    P(0).pool = null; mana(0, 'WWWWW'); want = [g2, g1]; g1 = give(bear, 0, 'graveyard'); want = [g2, g1]; await playCard(findInst(x.uid), { alt: flashbackCost(reclaim), fb: true }); await wait(60); await drain(); P(0).pool = null;
    ok('…cast from the graveyard: it is copied, and both cards return', where(g1) === 'battlefield' && where(g2) === 'battlefield' && where(x) === 'exile', `${where(g1)} ${where(g2)} ${where(x)} ${tail(8)}`);

    // ---------- Sylvan Library ----------
    start(); lib(0); a = put(sylvan, 0); G.active = 1; yes = true; { let pays = 1; optPick = (t2) => /pay 4 life to keep/.test(t2) ? (pays-- > 0 ? 0 : 1) : 0; } l = P(0).life; n0 = hand(0); z = P(0).z.library.length;
    await turn(); await toMain(); await drain(); optPick = 0;
    ok('Sylvan Library: two more cards; one is kept for 4 life and one goes back on top', G.active === 0 && hand(0) === n0 + 2 && P(0).life === l - 4 && P(0).z.library.length === z - 2, `active ${G.active} hand ${hand(0) - n0} life ${P(0).life - l} library ${P(0).z.library.length - z} ${tail(8)}`);
    start(); lib(0); a = put(sylvan, 0); G.active = 1; yes = false; n0 = hand(0); await turn(); await toMain(); await drain(); yes = true;
    ok('…declined: only the usual card', hand(0) === n0 + 1, `${hand(0) - n0}`);

    // ---------- Necropotence ----------
    start(); lib(0); a = put(necro, 0); g1 = give(bolt, 0, 'library'); l = P(0).life; await use(a, /Exile the top/, '');
    ok('Necropotence: 1 life, and the top card of the library is set aside', P(0).life === l - 1 && where(g1) === 'exile', `${P(0).life - l} ${where(g1)} ${tail()}`);
    await turn();
    ok('…it is in hand after your end step', where(g1) === 'hand', where(g1));
    n0 = hand(0); await turn(); await toMain();
    ok('…and your draw step is skipped', G.active === 0 && hand(0) === n0, `active ${G.active} ${hand(0) - n0}`);
    start(); lib(0); a = put(necro, 0); g2 = give(bear, 0); await cast(rummage, 0, 'R'); await drain();
    ok('…a card you discard is exiled from your graveyard', where(g2) === 'exile', `${where(g2)} ${tail()}`);

    // ---------- Blasphemous Edict ----------
    start(); x = give(blasph, 0); put(bear, 0); put(bear, 1);
    ok('Blasphemous Edict: {B} is not offered with two creatures on the battlefield', !altCosts(blasph, 0, 'hand').some(q => q.mana === '{B}'), JSON.stringify(altCosts(blasph, 0, 'hand').map(q => q.label)));
    for (let i = 0; i < 6; i++) { put(bear, 0); put(bear, 1); }
    ok('…and is with thirteen or more', altCosts(blasph, 0, 'hand').some(q => q.mana === '{B}' && !/only if/.test(q.label)), JSON.stringify(altCosts(blasph, 0, 'hand').map(q => q.label)));
    choose(/\{B\} instead/); n0 = P(0).z.battlefield.length; z = P(1).z.battlefield.length; lf = await play(x, 'B'); optPick = 0;
    ok('…cast for {B}: each player sacrifices a creature', where(x) === 'graveyard' && P(0).z.battlefield.length === n0 - 1 && P(1).z.battlefield.length === z - 1, `${where(x)} ${P(0).z.battlefield.length - n0} ${P(1).z.battlefield.length - z} ${tail()}`);
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
