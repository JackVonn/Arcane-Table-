// "target creature gets +X/+X, where X is that creature's power": the target's own size
const T = (l, o, l1) => S.table({ 0: { battlefield: l, library: ['Forest', 'Shock', 'Forest', 'Forest', 'Forest', 'Forest', 'Forest'], ...(o || {}) }, 1: { battlefield: l1 || ['Hill Giant', 'Air Elemental'], library: ['Forest', 'Forest', 'Forest', 'Forest'] } });
T(['Xenagos, God of Revels', 'Serra Angel']); S.say('Serra Angel'); await S.attack([], [], { stop: 'attack' }); S.eq('Xenagos: the Angel is 8/8', S.at('Serra Angel'), 'P0 battlefield 8/8');
T(['Serra Angel']); S.say('Serra Angel'); await S.play('Thickest in the Thicket'); S.eq('Thickest in the Thicket: four counters', S.at('Serra Angel'), 'P0 battlefield 8/8');
T(['Hill Giant', 'Serra Angel']); await S.turn(0, 'main1'); S.eq('nothing yet', S.at('Serra Angel'), 'P0 battlefield 4/4');
T(['Canopy Gargantuan', 'Serra Angel', 'Llanowar Elves']); await S.turn(0, 'main1'); S.eq('Canopy Gargantuan: each its own toughness', S.at('Serra Angel') + ' ' + S.at('Llanowar Elves'), 'P0 battlefield 8/8 P0 battlefield 2/2');
for (const [n, w] of [["Soul's Might", '8/8'], ['Fatal Frenzy', '8/4'], ['Rush of Blood', '8/4'], ['Surge of Strength', '9/4']]) { T(['Serra Angel'], { hand: ['Shock', 'Shock'] }); S.say('Serra Angel'); await S.play(n); S.eq(n, S.at('Serra Angel'), 'P0 battlefield ' + w); }
for (const [n, w] of [['Nantuko Mentor', '8/8'], ['Living Armor', '4/9'], ['Wine of Blood and Iron', '8/4']]) { T([n, 'Serra Angel']); S.say('Serra Angel'); await S.act(n, 0); await S.settle(); S.eq(n, S.at('Serra Angel'), 'P0 battlefield ' + w); }
T(['Craw Wurm', 'Serra Angel']); S.say('Serra Angel'); await S.play('Berserk'); S.eq('Berserk', S.at('Serra Angel'), 'P0 battlefield 8/4');
