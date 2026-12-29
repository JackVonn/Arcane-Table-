
// what happened this turn
S.table({ 0: { battlefield: ['Gadrak, the Crown-Scourge', 'Grizzly Bears', 'Llanowar Elves'], hand: ['Pyroclasm'] }, 1: { battlefield: ['Serra Angel', 'Grizzly Bears'] } });
await S.play('Pyroclasm'); await S.to('end'); S.eq('a Treasure for each', G.players[0].z.battlefield.filter(x => x.card.name === 'Treasure').length, 3);
S.table({ 0: { hand: ['Mysteries of the Deep', 'Mysteries of the Deep', 'Forest'] } });
await S.play('Mysteries of the Deep'); S.eq('two', G.players[0].z.hand.length, 4); await S.play('Forest'); await S.play('Mysteries of the Deep'); S.eq('three', G.players[0].z.hand.length, 5);
S.table({ 0: { battlefield: ['Grizzly Bears'], hand: ['Groundswell', 'Forest'] } }); await S.play('Forest'); S.say('Grizzly Bears'); await S.play('Groundswell'); S.eq('+4/+4', S.at('Grizzly Bears'), 'P0 battlefield 6/6');
S.table({ 0: { battlefield: ['Grizzly Bears'], hand: ['Brimstone Volley', 'Brimstone Volley', 'Shock'] } }); S.say('P1'); await S.play('Brimstone Volley'); S.eq('3', S.life(), '40/37/40'); S.say('Grizzly Bears'); await S.play('Shock'); S.say('P1'); await S.play('Brimstone Volley'); S.eq('5', S.life(), '40/32/40');
S.table({ 0: { battlefield: ['Dripping-Tongue Zubera', 'Ashen-Skin Zubera'], hand: ['Pyroclasm'] } }); await S.play('Pyroclasm'); await S.settle(); S.eq('two Spirits', G.players[0].z.battlefield.filter(x => x.card.name === 'Spirit').length, 2);
