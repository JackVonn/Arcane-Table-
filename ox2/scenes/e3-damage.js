
// damage that is prevented, dealt to something else instead, or changed
const pr = p => { G.pstart = p; G.passed = []; };
S.table({ 0: { battlefield: ['Grizzly Bears', 'Hill Giant', 'Nomads en-Kor'], hand: ['Honorable Passage', 'Temper', 'Safe Passage'] }, 1: { battlefield: ['Serra Angel'], hand: ['Shock', 'Lightning Bolt', 'Pyroclasm', 'Fireball'] } });
S.say('P0'); await S.cast('Shock'); S.say('P0', 'Shock'); await S.cast('Honorable Passage'); await S.settle(); S.eq('prevented, and back to the red source', S.life(), '40/38/40');
S.say('Hill Giant'); await S.cast('Lightning Bolt'); S.say('3', 'Hill Giant'); await S.cast('Temper'); await S.settle(); S.ok('Temper: ' + S.at('Hill Giant'), S.x('Hill Giant').counters['+1/+1'] === 3, JSON.stringify(S.x('Hill Giant').counters));
await S.play('Safe Passage'); S.say('P0'); await S.play('Shock'); S.eq('nothing gets through', S.life(), '40/38/40');
S.table({ 0: { battlefield: ['Nomads en-Kor', 'Hill Giant'] }, 1: { hand: ['Shock'] } });
S.say('Hill Giant'); await S.act('Nomads en-Kor'); await S.settle(); S.say('Nomads en-Kor'); await S.play('Shock'); S.eq('1 to the giant', S.x('Hill Giant').dmg, 1); S.ok('1 stays: the 1/1 dies', S.at('Nomads en-Kor').includes('graveyard'), S.at('Nomads en-Kor'));
S.table({ 0: { battlefield: ['Kjeldoran Royal Guard', 'Serra Angel'] }, 1: { battlefield: ['Hill Giant', 'Grizzly Bears'], hand: ['Shock'] } }); await S.turn(1);
await S.attack([['Hill Giant', 0], ['Grizzly Bears', 0]], [], { stop: 'block' }); S.say('P2'); await S.cast('Shock'); pr(0); await S.act('Kjeldoran Royal Guard'); await S.settle(); await S.to('main2'); S.eq('the guard takes it', S.life(), '40/40/38'); S.ok('the guard died of 5', S.at('Kjeldoran Royal Guard').includes('graveyard'), S.at('Kjeldoran Royal Guard'));
S.table({ 0: { battlefield: ['Hill Giant'], hand: ['Isengard Unleashed', 'Shock'] }, 1: { battlefield: [] } });
await S.play('Isengard Unleashed'); S.say('P1'); await S.play('Shock'); S.eq('triple', S.life(), '40/34/40');
S.table({ 0: { hand: ["Angel's Grace"] }, 1: { hand: ['Lava Axe'] } }); G.players[0].life = 3; await S.turn(1); await S.play("Angel's Grace"); S.say('P0'); await S.play('Lava Axe'); S.eq('stays at 1', S.life(), '1/40/40');
S.table({ 0: { hand: ['Divine Deflection'] }, 1: { hand: ['Lava Axe'] } }); await S.turn(1); S.say('P0'); await S.cast('Lava Axe'); S.say('3', 'P1'); await S.cast('Divine Deflection'); await S.settle(); S.eq('Divine Deflection', S.life(), '38/37/40');
S.table({ 0: { battlefield: ['Story Circle'] }, 1: { hand: ['Shock', 'Shock'] } }); S.x('Story Circle').chosenCol = 'red'; await S.turn(1); S.say('P0'); await S.cast('Shock'); pr(0); await S.act('Story Circle'); await S.settle(); S.eq('circle', S.life(), '40/40/40'); S.say('P0'); await S.play('Shock'); S.eq('only once', S.life(), '38/40/40');
