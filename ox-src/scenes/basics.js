
S.table({ 0: { battlefield: ['Forest', 'Grizzly Bears', 'Llanowar Elves'], hand: ['Giant Growth', 'Serra Angel', 'Divination'] }, 1: { battlefield: ['Hill Giant'], hand: ['Shock'] } });
S.say('Grizzly Bears'); await S.cast('Giant Growth'); S.eq('on the stack', S.stack().join(), 'Giant Growth'); await S.settle(); S.eq('grown', S.at('Grizzly Bears'), 'P0 battlefield 5/5');
await S.play('Divination'); S.eq('drew 2', G.players[0].z.hand.length, 3);
await S.play('Serra Angel'); S.eq('angel', S.at('Serra Angel'), 'P0 battlefield 4/4');
await S.attack([['Grizzly Bears', 1], ['Llanowar Elves', 2]], [['Hill Giant', 'Grizzly Bears']]);
S.eq('life', S.life(), '40/40/39'); S.eq('giant died', S.at('Hill Giant'), 'P1 graveyard'); S.eq('phase', G.phase, 'main2');
await S.turn(1); S.eq('active', G.active, 1); S.eq('phase', G.phase, 'main1'); S.eq('worn off', S.at('Grizzly Bears'), 'P0 battlefield 2/2 tapped');
S.say('P0'); await S.play('Shock'); S.eq('shock', S.life(), '38/40/39');
