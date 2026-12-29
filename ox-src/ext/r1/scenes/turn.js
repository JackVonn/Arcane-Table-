
// what happened this turn
S.table({ 0: { hand: ["Faith's Reward", 'Shock', 'Shock'], battlefield: ['Grizzly Bears', 'Llanowar Elves'], graveyard: ['Serra Angel'] } });
S.say('Grizzly Bears'); await S.play('Shock'); await S.play("Faith's Reward"); S.eq("Faith's Reward", S.zone('battlefield', 0).split(', ').sort().join(), 'Grizzly Bears,Llanowar Elves'); S.eq('…older card stays', S.at('Serra Angel'), 'P0 graveyard');

S.table({ 0: { battlefield: ["Smuggler's Share"] }, 1: { hand: ['Divination'] } });
await S.turn(1); await S.play('Divination'); await S.to('end'); await S.settle(); S.eq("Smuggler's Share: P1 drew three", G.players[0].z.hand.length, 1);

S.table({ 0: { battlefield: ['Rionya, Fire Dancer', 'Serra Angel'], hand: ['Shock', 'Divination'] } });
S.say('P1'); await S.play('Shock'); await S.play('Divination'); S.say('Serra Angel'); await S.to('attack'); await S.settle(); S.eq('Rionya: three', G.players[0].z.battlefield.filter(x => x.card.name === 'Serra Angel').length, 4);

S.table({ 0: { hand: ['Call Forth the Tempest', 'Divination'] }, 1: { battlefield: ['Hill Giant', 'Shivan Dragon'] } });
await S.play('Divination'); await S.cast('Call Forth the Tempest'); await S.settle(); S.eq('Tempest: at least 3', S.at('Hill Giant'), 'P1 graveyard');

S.table({ 0: { hand: ['Retaliate'] }, 1: { battlefield: ['Hill Giant', 'Grizzly Bears'] } });
await S.turn(1); await S.attack([['Hill Giant', 0]]); S.eq('hit', S.life(), '37/40/40'); await S.play('Retaliate'); S.eq('Retaliate', S.at('Hill Giant'), 'P1 graveyard'); S.eq('…not the others', S.at('Grizzly Bears'), 'P1 battlefield 2/2');

S.table({ 0: { hand: ['Rite of Harmony', 'Grizzly Bears'] } });
await S.play('Rite of Harmony'); await S.play('Grizzly Bears'); S.eq('Rite of Harmony', G.players[0].z.hand.length, 1);

S.table({ 0: { hand: ['High Tide', 'Think Twice'], battlefield: ['Island'] } }); S.mana = false; G.players[0].pool = { W: 0, U: 1, B: 0, R: 0, G: 0, C: 0 };
await S.play('High Tide'); await S.play('Think Twice'); S.eq('High Tide: one Island pays {1}{U}', S.at('Think Twice'), 'P0 graveyard'); S.mana = true;

S.table({ 0: { hand: ['Season of Weaving'], battlefield: ['Sol Ring'] } });
await S.play('Season of Weaving'); S.byHand();
