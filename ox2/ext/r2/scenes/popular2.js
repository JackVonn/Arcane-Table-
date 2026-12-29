const lf = p => +S.life().split('/')[p], cnt = (z, p) => G.players[p].z[z].length, trg = n => LOGS.filter(l => l.startsWith(n) && /trigger goes on the stack/.test(l)).length;
// Veyran
S.table({ 0: { battlefield: ['Veyran, Voice of Duality', 'Guttersnipe', 'Young Pyromancer', 'Soul Warden'], hand: ['Lightning Bolt', 'Hill Giant'] } });
S.say('P1'); await S.play('Lightning Bolt'); await S.settle(); S.eq('Veyran: Guttersnipe twice', lf(1), 33); S.eq('Veyran: herself twice', S.at('Veyran, Voice of Duality'), 'P0 battlefield 4/4'); S.eq('Veyran: two tokens', G.players[0].z.battlefield.filter(x => x.token).length, 2);
S.eq('Veyran: the token entering is not the spell', trg('Soul Warden'), 2); await S.play('Hill Giant'); await S.settle(); S.eq('Veyran: a creature spell: no', trg('Soul Warden'), 3);
// Cloud
S.table({ 0: { battlefield: ['Cloud, Midgar Mercenary', 'Sword of Fire and Ice', 'Soul Warden'] }, 1: { battlefield: [] } }); S.x('Sword of Fire and Ice').att = S.x('Cloud, Midgar Mercenary').uid; G.seq++;
S.say('P1', 'P1'); await S.attack([['Cloud, Midgar Mercenary', 1]]); await S.settle(); S.eq('Cloud: the Sword twice', trg('Sword of Fire and Ice'), 2);
S.table({ 0: { battlefield: ['Cloud, Midgar Mercenary', 'Sword of Fire and Ice', 'Hill Giant'] } }); S.x('Sword of Fire and Ice').att = S.x('Hill Giant').uid; G.seq++;
S.say('P1'); await S.attack([['Hill Giant', 1]]); await S.settle(); S.eq('Cloud: not equipped, once', trg('Sword of Fire and Ice'), 1);
// Firemane Commando
S.table({ 0: { battlefield: ['Firemane Commando'], library: ['Island', 'Island', 'Island', 'Island'] }, 1: { battlefield: ['Hill Giant', 'Craw Wurm'], library: ['Island', 'Island', 'Island'] }, 2: { library: ['Island', 'Island', 'Island'] } });
await S.turn(1, 'main1'); let h = cnt('hand', 1); await S.attack([['Hill Giant', 2], ['Craw Wurm', 2]]); await S.settle(); S.eq('Commando: they attacked someone else', cnt('hand', 1), h + 1);
S.table({ 0: { battlefield: ['Firemane Commando'] }, 1: { battlefield: ['Hill Giant', 'Craw Wurm'], library: ['Island', 'Island', 'Island'] } });
await S.turn(1, 'main1'); h = cnt('hand', 1); await S.attack([['Hill Giant', 0], ['Craw Wurm', 2]]); await S.settle(); S.eq('Commando: one attacked you', cnt('hand', 1), h);
// Combat Celebrant
S.table({ 0: { battlefield: ['Combat Celebrant', ['Hill Giant', { tapped: true }]] } });
S.say('yes'); await S.attack([['Combat Celebrant', 1]]); await S.settle(); S.eq('Celebrant: the others untap', !!S.x('Hill Giant').tapped, false); S.ok('Celebrant: one more combat', S.said(/additional combat|another combat/i)); S.ok('Celebrant: exerted', !!S.x('Combat Celebrant').frozen);
// Opposition Agent
S.table({ 0: { battlefield: ['Opposition Agent'], hand: [] }, 1: { hand: ['Rampant Growth', 'Demonic Tutor'], library: ['Forest', 'Craw Wurm', 'Island', 'Sol Ring'] } });
await S.turn(1, 'main1'); S.say('Island'); await S.play('Rampant Growth'); await S.settle(); S.eq('Agent: the land is exiled', /exile/.test(S.at('Island', 1) + S.at(S.x('Island', 0, 'exile') || S.x('Island', 1, 'exile'))), true); S.eq('Agent: nothing entered', G.players[1].z.battlefield.filter(x => x.card.name === 'Island').length, 0);
S.say('Sol Ring'); await S.play('Demonic Tutor'); await S.settle(); S.ok('Agent: Sol Ring is exiled', /exile/.test(S.at('Sol Ring')));
await S.turn(0, 'main1'); await S.play('Sol Ring'); await S.settle(); S.eq('Agent: you may cast it', S.at('Sol Ring'), 'P0 battlefield');
S.ok('nothing by hand', !S.byHand().length);
// Themberchaud
S.table({ 0: { battlefield: [['Themberchaud', { sick: false }]] } }); S.say('yes'); await S.attack([['Themberchaud', 1]], [], { stop: 'block' }); await S.settle(); S.ok('Themberchaud flies', S.kw('Themberchaud').includes('flying')); S.ok('Themberchaud: exerted', !!S.x('Themberchaud').frozen);
S.table({ 0: { battlefield: ['Themberchaud'] } }); S.say('no'); await S.attack([['Themberchaud', 1]], [], { stop: 'block' }); await S.settle(); S.ok('Themberchaud: not asked for, no flying', !S.kw('Themberchaud').includes('flying')); S.ok('Themberchaud: not exerted', !S.x('Themberchaud').frozen);
// Celebrant: only once each turn
S.table({ 0: { battlefield: ['Combat Celebrant', 'Hill Giant'] } }); S.x('Combat Celebrant').exT = turnKey(); await S.attack([['Combat Celebrant', 1]]); await S.settle(); S.ok('Celebrant: exerted already, not again', !S.x('Combat Celebrant').frozen);
