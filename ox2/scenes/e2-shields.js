
// Damage that is prevented, sent elsewhere or changed
S.table({ 0: { battlefield: ['Pack Leader', 'Isamaru, Hound of Konda', 'Grizzly Bears'], hand: ['Divine Light', 'Vine Snare', 'Equal Treatment', 'Refraction Trap', 'Remedy', 'Luminesce', 'Gatta and Luzzu', 'Dazzling Reflection', 'Lightning Bolt'] }, 1: { battlefield: ['Hill Giant', 'Hill Giant', 'Craw Wurm'], hand: ['Lightning Bolt', 'Lightning Bolt', 'Lightning Bolt', 'Shock'] } });
await S.attack([['Pack Leader', 1], ['Isamaru', 1], ['Grizzly Bears', 1]], [['Hill Giant', 'Isamaru'], ['Craw Wurm', 'Grizzly Bears']]);
S.eq('the dog lives', S.at('Isamaru'), 'P0 battlefield 3/3 tapped'); S.eq('the bear dies', S.at('Grizzly Bears'), 'P0 graveyard');
S.table({ 0: { battlefield: ['Grizzly Bears'], hand: ['Divine Light', 'Equal Treatment', 'Lightning Bolt'] }, 1: { hand: ['Lightning Bolt', 'Lightning Bolt'], battlefield: ['Craw Wurm'] } });
await S.play('Divine Light'); S.say('Grizzly Bears'); await S.play(S.x('Lightning Bolt', 1)); S.eq('creature safe', S.at('Grizzly Bears'), 'P0 battlefield 2/2'); S.say('P0'); await S.play(S.x('Lightning Bolt', 1)); S.eq('player not', S.life(), '37/40/40');
await S.play('Equal Treatment'); S.say('P1'); await S.play('Lightning Bolt'); S.eq('2 instead of 3', S.life(), '37/38/40');
S.table({ 0: { battlefield: ['Grizzly Bears'], hand: ['Refraction Trap', 'Vine Snare', 'Gatta and Luzzu'] }, 1: { hand: ['Lightning Bolt', 'Lightning Bolt', 'Shock'], battlefield: ['Craw Wurm', 'Hill Giant'] } });
S.say('P0'); await S.cast(S.x('Lightning Bolt', 1)); S.say(0, 'P1', 'Lightning Bolt'); await S.cast('Refraction Trap'); await S.settle(); S.eq('3 prevented, 3 back', S.life(), '40/37/40');
S.say('Grizzly Bears'); await S.play('Gatta and Luzzu'); S.say('Grizzly Bears'); await S.play(S.x('Lightning Bolt', 1)); S.eq('three counters', S.at('Grizzly Bears'), 'P0 battlefield 5/5');
await S.turn(1); await S.play('Vine Snare'); await S.attack([['Craw Wurm', 0], ['Hill Giant', 0]]); S.eq('only the wurm', S.life(), '34/37/40');
S.table({ 0: { battlefield: ['Grizzly Bears', 'Llanowar Elves'], hand: ['Remedy'] }, 1: { hand: ['Lightning Bolt', 'Lightning Bolt', 'Shock'] } });
S.say('Grizzly Bears', 'P0', null, 3); await S.play('Remedy'); S.say('Grizzly Bears'); await S.play(S.x('Lightning Bolt', 1)); S.say('P0'); await S.play(S.x('Lightning Bolt', 1)); S.eq('remedy', S.at('Grizzly Bears') + ' ' + S.life(), 'P0 battlefield 2/2 40/40/40');
S.table({ 0: { battlefield: ['Grizzly Bears', 'Hill Giant'], hand: ['Repel the Abominable', 'Inspire Awe'] }, 1: { battlefield: ['Elite Vanguard', 'Runeclaw Bear'], hand: ['Shock'] } });
await S.play('Repel the Abominable'); await S.turn(1); await S.play(S.put('Repel the Abominable', 0, 'hand')); await S.attack([['Elite Vanguard', 0], ['Runeclaw Bear', 0]]); S.eq('only the Human hurts', S.life(), '38/40/40');
// a creature whose damage is doubled, one that hurts itself, control of the shield's end
S.table({ 0: { battlefield: ['Craw Wurm', 'Grizzly Bears'], hand: ['Ascent of the Worthy'] }, 1: { hand: ['Shock', 'Shock'] } });
S.say('Craw Wurm'); await S.play('Ascent of the Worthy'); S.say('Grizzly Bears'); await S.play(S.x('Shock', 1)); S.eq('sent on', S.at('Grizzly Bears') + ' ' + (S.x('Craw Wurm').dmg || 0), 'P0 battlefield 2/2 2');
S.say('Craw Wurm'); await S.turn(0); LOGS.push('ASCENT ' + JSON.stringify(G.e2Sh)); S.say('Grizzly Bears'); await S.play(S.x('Shock', 1)); S.eq('chapter II does the same', S.at('Grizzly Bears'), 'P0 battlefield 2/2');
