
// "it", "the rest", "you": what the words mean when the parts of a card are carried out one after another
S.table({ 0: { hand: ['Fatal Push', 'Fatal Push'] }, 1: { battlefield: ['Hill Giant', 'Grizzly Bears'] } });
S.say('Hill Giant'); await S.play('Fatal Push'); S.eq('Fatal Push: 4 mana lives', S.at('Hill Giant'), 'P1 battlefield 3/3');
S.say('Grizzly Bears'); await S.play('Fatal Push'); S.eq('Fatal Push: 2 mana dies', S.at('Grizzly Bears'), 'P1 graveyard');

S.table({ 0: { hand: ['Expressive Iteration'], library: ['Shock', 'Divination', 'Grizzly Bears'] } });
S.say(null, 'Shock', 'Divination'); await S.play('Expressive Iteration');
S.eq('Expressive Iteration hand', S.at('Shock'), 'P0 hand'); S.eq('…bottom', G.players[0].z.library[G.players[0].z.library.length - 1].card.name, 'Divination'); S.eq('…exile', S.at('Grizzly Bears'), 'P0 exile'); S.ok('…may play it', mayPlay(S.x('Grizzly Bears'), 0));

S.table({ 0: { hand: ['Terastodon'], battlefield: ['Forest'] }, 1: { battlefield: ['Sol Ring', 'Mind Stone'] } });
S.say('Sol Ring', 'Mind Stone', null); await S.play('Terastodon'); S.eq('Terastodon destroys', S.zone('graveyard', 1).split(', ').sort().join(), 'Mind Stone,Sol Ring'); S.eq('…two elephants for P1', S.zone('battlefield', 1), 'Elephant, Elephant');

S.table({ 0: { hand: ['Consuming Aberration', 'Shock'], library: ['Forest'] }, 1: { library: ['Shock', 'Divination', 'Island', 'Opt'] }, 2: { library: ['Grizzly Bears', 'Swamp', 'Opt'], graveyard: ['Hill Giant'] } });
await S.play('Consuming Aberration'); S.say('P1'); await S.play('Shock');
S.eq('Aberration P1 graveyard', S.zone('graveyard', 1).split(', ').sort().join(), 'Divination,Island,Shock'); S.eq('…P2', S.zone('graveyard', 2).split(', ').sort().join(), 'Grizzly Bears,Hill Giant,Swamp');

S.table({ 0: { hand: ['Promise of Loyalty'], battlefield: ['Serra Angel', 'Llanowar Elves'] }, 1: { battlefield: ['Hill Giant', 'Grizzly Bears'] }, 2: { battlefield: ['Shivan Dragon'] } });
S.say('Serra Angel', 'Hill Giant'); await S.play('Promise of Loyalty');
S.eq('Promise: one each', [0, 1, 2].map(p => S.zone('battlefield', p)).join('|'), 'Serra Angel|Hill Giant|Shivan Dragon'); S.eq('…vow', S.x('Hill Giant').counters.vow, 1);
S.ok('…cannot attack me', !!attackWhyNot(S.x('Hill Giant'), 1, 0)); S.ok('…can attack P2', !attackWhyNot(S.x('Hill Giant'), 1, 2) || /turn|step|now|sick/i.test(attackWhyNot(S.x('Hill Giant'), 1, 2)));

S.table({ 0: { hand: ['Slaughter the Strong'], battlefield: ['Serra Angel', 'Llanowar Elves'] }, 1: { battlefield: ['Shivan Dragon', 'Grizzly Bears'] } });
S.say(['Serra Angel'], ['Grizzly Bears']); await S.play('Slaughter the Strong'); S.eq('Slaughter keeps the chosen', [0, 1].map(p => S.zone('battlefield', p)).join('|'), 'Serra Angel|Grizzly Bears');

S.table({ 0: { hand: ['Winds of Abandon'] }, 1: { battlefield: ['Hill Giant'], library: ['Shock', 'Mountain'] } });
S.say('Hill Giant'); await S.play('Winds of Abandon'); S.eq('Winds: exiled', S.at('Hill Giant'), 'P1 exile'); S.eq('…their land', S.at('Mountain'), 'P1 battlefield tapped'); S.said(/P1 shuffles/);

S.table({ 0: { hand: ['Kwain, Itinerant Meddler'] } });
await S.play('Kwain'); S.x('Kwain').sick = false; const h0 = G.players.map(p => p.z.hand.length); S.say('yes', 'no', 'yes'); await S.act('Kwain', 0); await S.settle(); S.eq('Kwain draws', G.players.map((p, i) => p.z.hand.length - h0[i]).join(), '1,0,1'); S.eq('…life', S.life(), '41/40/41');

S.table({ 0: { hand: ['Combustible Gearhulk'], library: ['Divination', 'Hill Giant', 'Shock', 'Opt'] } });
S.say('P1', 'yes'); await S.play('Combustible Gearhulk'); S.eq('Gearhulk: I draw', S.zone('hand', 0).split(', ').length, 3); S.eq('…not P1', S.zone('hand', 1), '');
S.table({ 0: { hand: ['Combustible Gearhulk'], library: ['Divination', 'Hill Giant', 'Shock', 'Opt'] } });
S.say('P1', 'no'); await S.play('Combustible Gearhulk'); S.eq('Gearhulk: milled', S.zone('graveyard', 0).split(', ').length, 3); S.eq('…8 damage', S.life(), '40/32/40');

S.table({ 0: { hand: ['Chronomantic Escape'] }, 1: { battlefield: ['Hill Giant'] } });
await S.play('Chronomantic Escape'); await S.turn(1); S.ok('Escape: P1 cannot attack me', !!attackWhyNot(S.x('Hill Giant'), 1, 0)); S.eq('…but P2', attackWhyNot(S.x('Hill Giant'), 1, 2), ''); await S.turn(0); await S.turn(1); S.eq('…over', attackWhyNot(S.x('Hill Giant'), 1, 0), ''); S.eq('…suspended', S.at('Chronomantic Escape'), 'P0 exile');
S.table({ 0: { battlefield: ['Orzhov Advokist'] }, 1: { battlefield: ['Hill Giant'] }, 2: { battlefield: ['Grizzly Bears'] } });
S.say('yes', 'yes', 'no'); await S.turn(0, 'upkeep'); await S.settle(); await S.turn(1); S.eq('Advokist counters', S.at('Hill Giant'), 'P1 battlefield 5/5'); S.ok('…cannot attack me', !!attackWhyNot(S.x('Hill Giant'), 1, 0)); S.eq('…who declined may', attackWhyNot(S.x('Grizzly Bears'), 2, 0), '');
