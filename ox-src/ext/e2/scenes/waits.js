
// "When that creature dies this turn, …", "Whenever it deals combat damage to a player this turn, …"
S.table({ 0: { battlefield: ['Adarkar Valkyrie', 'Grizzly Bears'], hand: ['Shock', 'Shock'] }, 1: { battlefield: ['Runeclaw Bear', 'Hill Giant'] } });
S.say('Runeclaw Bear'); await S.act('Adarkar Valkyrie'); await S.settle(); S.say('Grizzly Bears'); await S.play('Shock'); S.eq('another one is not meant', S.at('Grizzly Bears'), 'P0 graveyard'); S.say('Runeclaw Bear'); await S.play('Shock'); S.eq('comes to me', S.at('Runeclaw Bear'), 'P0 battlefield 2/2');
S.table({ 0: { battlefield: ['Adarkar Valkyrie'], hand: ['Shock'] }, 1: { battlefield: ['Runeclaw Bear'] } });
S.say('Runeclaw Bear'); await S.act('Adarkar Valkyrie'); await S.settle(); await S.turn(1); S.say('Runeclaw Bear'); await S.play(S.x('Shock', 0)); S.eq('over by then', S.at('Runeclaw Bear'), 'P1 graveyard');
S.table({ 0: { battlefield: ['Hill Giant', 'Grizzly Bears'], hand: ['Forth Eorlingas!'] }, 1: {} });
S.say(1); await S.play('Forth Eorlingas!'); S.log && S.log(); await S.attack([['Hill Giant', 1], ['Grizzly Bears', 1]]); S.eq('monarch', G.monarch, 0);
