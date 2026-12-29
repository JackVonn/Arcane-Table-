// u2: may
const FILL = () => ({ W: 20, U: 20, B: 20, R: 20, G: 20, C: 20 }), spent = p => { const o = G.players[p].pool || FILL(); return (20 - o.C) + ['W', 'U', 'B', 'R', 'G'].map(c => c.repeat(20 - o[c])).join(''); };
const paid = async (n, ...say) => { S.say(...say); G.players.forEach(pl => { pl.pool = FILL(); }); await S.cast(n); const r = S.stack().length ? spent(0) : 'not cast'; ANSWERS.length = 0; return r; };
const go = async (n, z, ...say) => { const x = typeof n === 'string' ? S.x(n, null, z) : n; G.players[0].pool = FILL(); S.say(...say); const r = await OX.mayDo(x.uid, 0); await S.idle(); const f = findInst(x.uid); ANSWERS.length = 0; const at = (r ? f ? f.zone : 'gone' : 'no') + ' ' + spent(0); await S.settle(); return at; };
const T = (bf, more, opp) => S.table({ 0: { battlefield: bf, ...(more || {}) }, 1: { battlefield: ['Grizzly Bears'], ...(opp || {}) } });
const poor = async (bf, more, opp, fn) => { S.mana = false; T(bf, more, opp); G.players.forEach(pl => { pl.pool = null; }); try { return await fn(); } finally { S.mana = true; } };

// Draugr Necromancer: snow mana as any colour, for the ice-counter cards of the opponents
const ice = (n, p) => { const x = S.put(n, p, 'exile', { counters: { ice: 1 } }); G.seq++; return x; };
await poor(['Draugr Necromancer', 'Snow-Covered Swamp', 'Snow-Covered Swamp'], {}, {}, async () => { const x = ice('Grizzly Bears', 1); S.ok('Draugr Necromancer: Grizzly Bears from exile glows', OX.mays(0).some(w => w.uid === x.uid && OX.mayNow(w, 0))); const r = await OX.mayDo(x.uid, 0); await S.idle(); S.eq('…cast with two Snow-Covered Swamps', r + ' ' + S.at(x), 'true P0 stack'); S.eq('…both tapped', G.players[0].z.battlefield.filter(y => y.tapped).length, 2); await S.settle(); });
await poor(['Draugr Necromancer', 'Swamp', 'Snow-Covered Swamp'], {}, {}, async () => { const x = ice('Grizzly Bears', 1); await OX.mayDo(x.uid, 0); S.eq('…a Swamp for {1} and a snow one for {G}', S.at(x), 'P0 stack'); await S.settle(); });
await poor(['Draugr Necromancer', 'Swamp', 'Snow-Covered Swamp'], {}, {}, async () => { const x = ice('Watchwolf', 1); await OX.mayDo(x.uid, 0); S.eq('…{G}{W} not with one snow land', S.at(x), 'P1 exile'); });
await poor(['Draugr Necromancer', 'Swamp', 'Swamp'], {}, {}, async () => { const x = ice('Grizzly Bears', 1); await OX.mayDo(x.uid, 0); S.eq('…not with two plain Swamps', S.at(x), 'P1 exile'); });
await poor(['Draugr Necromancer', 'Snow-Covered Swamp', 'Snow-Covered Swamp'], { hand: ['Grizzly Bears'] }, {}, async () => { await S.cast('Grizzly Bears'); S.eq('…and not for a spell from the hand', S.at('Grizzly Bears'), 'P0 hand'); });
T(['Draugr Necromancer']); { const x = ice('Hill Giant', 0), y = S.put('Hill Giant', 1, 'exile'); G.seq++; S.ok('…my own card and one without ice are not offered', !OX.mayHas(x.uid, 0) && !OX.mayHas(y.uid, 0)); }

// Null Summoner
T([], { hand: ['Null Summoner'], graveyard: ['Opt', 'Opt', 'Opt', 'Opt', 'Opt', 'Opt'] }, { hand: ['Hill Giant', 'Forest'] }); S.say('P1'); await S.play('Null Summoner'); S.eq('Null Summoner exiles the nonland card', S.zone('exile', 1), 'Hill Giant'); { const x = S.x('Hill Giant', 1, 'exile'); S.ok('…six cards in the graveyard: it can’t be cast', !OX.mayHas(x.uid, 0)); S.put('Opt', 0, 'graveyard'); G.seq++; S.ok('…seven: it can', OX.mayHas(x.uid, 0));
  S.mana = false; G.players[0].pool = { W: 0, U: 4, B: 0, R: 0, G: 0, C: 0 }; G.seq++; await OX.mayDo(x.uid, 0); await S.idle(); S.eq('…with blue mana', S.at(x), 'P0 stack'); S.mana = true; await S.settle(); }

// The Fourth Doctor: historic from the top, once each turn, and a Food
T(['The Fourth Doctor'], { library: ['Darksteel Ingot', 'Bottle Gnomes', 'Hill Giant'] }); S.eq('The Fourth Doctor: a historic spell', await go('Darksteel Ingot', 'library'), 'stack 3'); S.eq('…then a Food', S.zone('battlefield').includes('Food'), true); S.eq('…once each turn', await go('Bottle Gnomes', 'library'), 'no 0'); await S.turn(1); await S.turn(0); { const h = S.put('Hill Giant', 0, 'library', null, true); G.seq++; S.ok('…not a card that is not historic', !OX.mayHas(h.uid, 0)); const y = S.put('Phyrexian Tower', 0, 'library', null, true); G.seq++; S.eq('…a legendary land', (await go(y, 'library')).split(' ')[0], 'battlefield'); S.eq('…a second Food', S.zone('battlefield').split(', ').filter(n => n === 'Food').length, 2); }

// The Holodeck
T(['The Holodeck'], { graveyard: ['Hill Giant', 'Opt', 'Forest', 'Grizzly Bears'] }); S.ok('The Holodeck: no instant', !OX.mayHas(S.x('Opt').uid, 0)); S.eq('…a creature from the graveyard', await go('Hill Giant', 'graveyard'), 'stack 3R'); S.eq('…once in a turn', await go('Forest', 'graveyard'), 'no 0'); await S.turn(1); S.ok('…not on another turn', !OX.mayHas(S.x('Forest', 0, 'graveyard').uid, 0)); await S.turn(0); S.eq('…a land the next time', await go('Forest', 'graveyard'), 'battlefield 0');

// Shared Fate
T(['Shared Fate'], {}, { library: ['Hill Giant', 'Grizzly Bears'] }); S.say('P1'); draw(0, 1); await S.settle(); await S.idle(); { const x = S.x('Hill Giant'); S.eq('Shared Fate: my draw exiles the top card of an opponent', S.at(x), 'P1 exile'); S.ok('…I may play it, nobody else', OX.mayHas(x.uid, 0) && !OX.mayHas(x.uid, 1) && !OX.mayHas(x.uid, 2)); S.eq('…and cast it', await go(x), 'stack 3R'); S.eq('…it is mine and face up', S.at(x) + ' ' + !!x.faceDown, 'P0 battlefield 3/3 false'); }

// Ninja Teen: sneak from the graveyard
const teen = async (bf, blk, n) => { T([['Ninja Teen', { level: 3, lvl: 3 }], ...bf], { graveyard: ['Hill Giant', 'Opt'] }); };
T(['Ninja Teen', 'Grizzly Bears'], { graveyard: ['Hill Giant', 'Opt'] }); await S.act('Ninja Teen', 0); await S.settle(); S.ok('Ninja Teen at level 2: nothing yet', !OX.mayHas(S.x('Hill Giant').uid, 0)); await S.act('Ninja Teen', 'level 3'); await S.settle(); G.seq++;
S.ok('…at level 3 a creature card may be sneaked, an instant not', OX.mayHas(S.x('Hill Giant').uid, 0) && !OX.mayHas(S.x('Opt').uid, 0)); S.eq('…not in the main phase', await go('Hill Giant', 'graveyard'), 'no 0');
await S.attack([['Grizzly Bears', 1]], [], { stop: 'block' }); { const b = S.x('Grizzly Bears', 0); S.eq('…in the declare blockers step', await go('Hill Giant', 'graveyard'), 'stack 3B'); S.eq('…the attacker is back in hand', S.at(b), 'P0 hand'); S.eq('…and it attacks the same player, tapped', S.at('Hill Giant') + ' ' + S.x('Hill Giant').atkP, 'P0 battlefield 4/3 tapped 1'); await S.to('main2', 8); S.eq('…for its damage (and Ninja Teen’s 1)', G.players[1].life, 35); }

// Fblthp: plot from the top
T(['Fblthp, Lost on the Range'], { library: ['Hill Giant', 'Forest'] }); { const x = S.x('Hill Giant'); S.ok('Fblthp: the top card can be plotted', OX.mayNow(OX.mays(0).find(w => w.uid === x.uid), 0)); G.players[0].pool = FILL(); await OX.mayDo(x.uid, 0); await S.idle(); S.eq('…for its mana cost', S.at(x) + ' ' + spent(0) + ' ' + !!x.plotted, 'P0 exile 3R true'); S.ok('…a land can’t', !OX.mayHas(S.x('Forest').uid, 0)); await S.turn(1); await S.turn(0); { const it = []; ctxExtra(it, { x, zone: 'exile', p: 0 }); S.ok('…and is cast on a later turn for nothing', it.some(q => q[1] === 'x:plotcast')); G.players[0].pool = FILL(); await ctxExtraAct('x:plotcast', findInst(x.uid)); await S.idle(); S.eq('…it is', S.at(x) + ' ' + spent(0), 'P0 stack 0'); await S.settle(); } }
T(['Fblthp, Lost on the Range'], { library: ['Hill Giant'] }); await S.to('attack'); S.eq('…only in the main phase', await go('Hill Giant', 'library'), 'no 0');

// Scotty: beam me up
T(['Scotty, Miracle Worker', 'Grizzly Bears', 'Grizzly Bears'], { graveyard: ['Opt', 'Divination', 'Hill Giant'] }); S.x('Grizzly Bears', 0).att = null; S.ok('Scotty: instants and sorceries only', OX.mayHas(S.x('Opt').uid, 0) && OX.mayHas(S.x('Divination').uid, 0) && !OX.mayHas(S.x('Hill Giant').uid, 0)); S.eq('…Divination', await go('Divination', 'graveyard', 'Grizzly'), 'stack 2U'); S.eq('…a creature went back to my hand and the spell is exiled', S.zone('hand').includes('Grizzly Bears') + ' ' + S.zone('exile'), 'true Divination');
await S.turn(1); S.ok('…not on another turn', !OX.mayNow(OX.mays(0).find(w => w.x.card.name === 'Opt'), 0));
T(['Scotty, Miracle Worker'], { graveyard: ['Opt'] }); S.eq('…Scotty himself can’t be beamed up', await go('Opt', 'graveyard'), 'no 0'); S.eq('…he stays', S.at('Scotty'), 'P0 battlefield 2/3');
{ const g = S.put('Grizzly Bears', 0); S.put('Marooned', 0, 'battlefield', { att: g.uid }); G.seq++; checkState(); S.eq('Marooned: that creature can’t be beamed up', await go('Opt', 'graveyard'), 'no 0'); S.eq('…it stays', S.at(g), 'P0 battlefield 2/2'); g.tapped = true; await S.turn(1); await S.turn(0); S.eq('…and doesn’t untap', g.tapped, true); }

// Nathan Drake
await poor(['Nathan Drake, Treasure Hunter', 'Swamp', 'Swamp'], { hand: ['Grizzly Bears'] }, {}, async () => { const x = S.x('Grizzly Bears', 0, 'hand'); await S.cast(x); S.eq('Nathan Drake: not for my own spells', S.at(x), 'P0 hand'); x.owner = 1; G.seq++; await S.cast(x); S.eq('…for one I don’t own', S.at(x), 'P0 stack'); });
await poor(['Nathan Drake, Treasure Hunter', 'Swamp', 'Swamp', 'Prodigal Pyromancer'], {}, {}, async () => { const y = S.put('Shivan Dragon', 0); G.seq++; const ab = () => abilitiesOf(cardNow(y))[0]; await activate(findInst(y.uid), ab()); await S.idle(); S.eq('…not for abilities of my own permanents', S.stack().length, 0); y.owner = 1; G.seq++; await activate(findInst(y.uid), ab()); await S.idle(); S.eq('…for those of one I don’t own', S.stack().length, 1); });

// Yume: assist, and a card each
S.table({ 0: { battlefield: ['Yume, Chronicler of Valor'], hand: ['Hill Giant', 'Hill Giant'] } }); { const h1 = G.players[1].z.hand.length; S.say('yes', 'P1', 2); G.players.forEach(pl => { pl.pool = FILL(); }); await S.cast('Hill Giant'); S.eq('Yume: the first spell has assist', spent(0) + ' ' + spent(1), '1R 2'); ANSWERS.length = 0; await S.settle(); S.eq('…both draw a card', G.players[0].z.hand.length + ' ' + (G.players[1].z.hand.length - h1), '2 1'); ASK.length = 0; await S.cast(S.x('Hill Giant', 0, 'hand')); S.ok('…the second spell has not', !ASK.some(q => /assist/.test(q)), ASK.join()); }
S.table({ 0: { battlefield: ['Yume, Chronicler of Valor'], hand: ['Hill Giant'] } }); S.say('no'); await S.cast('Hill Giant'); ANSWERS.length = 0; await S.settle(); S.eq('…nobody helps: no card', S.zone('hand'), '');

// Averna
T(['Averna, the Chaos Bloom'], { hand: ['Bloodbraid Elf'], library: ['Forest', 'Mountain', 'Grizzly Bears'] }); S.say('Mountain', 'yes'); await S.play('Bloodbraid Elf'); ANSWERS.length = 0; S.eq('Averna: a land from the cascade, tapped', S.at('Mountain') + ' ' + !!S.x('Mountain').tapped, 'P0 battlefield tapped true'); S.eq('…and the spell', S.at(S.x('Grizzly Bears', 0)), 'P0 battlefield 2/2'); S.eq('…the other land goes to the bottom', S.at('Forest'), 'P0 library');
T([], { hand: ['Bloodbraid Elf'], library: ['Forest', 'Grizzly Bears'] }); await S.play('Bloodbraid Elf'); S.eq('…without Averna none', S.at('Forest'), 'P0 library');

// Elvish Refueler
T(['Elvish Refueler']); await S.act('Elvish Refueler', 0); await S.settle(); S.eq('Elvish Refueler: exhausted once', S.x('Elvish Refueler').counters['+1/+1'], 1); await S.act('Elvish Refueler', 0); await S.settle(); S.eq('…not twice in a turn', S.x('Elvish Refueler').counters['+1/+1'], 1); await S.turn(1); await S.act('Elvish Refueler', 0); await S.settle(); S.eq('…not on another turn', S.x('Elvish Refueler').counters['+1/+1'], 1); await S.turn(0); await S.act('Elvish Refueler', 0); await S.settle(); S.eq('…again on my next turn', S.x('Elvish Refueler').counters['+1/+1'], 2);
S.ok('nothing by hand', !S.byHand().length, S.byHand());
