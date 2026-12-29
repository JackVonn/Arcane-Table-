// "deals damage to itself", counters of a card that paid for its own ability, "them" = a card with a plural name
const T = (l, o, l1) => S.table({ 0: { battlefield: l, library: ['Forest', 'Forest', 'Forest', 'Forest'], ...(o || {}) }, 1: { battlefield: l1 || ['Hill Giant', 'Air Elemental'], library: ['Forest', 'Forest', 'Forest', 'Forest'] } });
T([]); S.say('Hill Giant'); await S.play('Wisecrack'); S.eq('Wisecrack: the Giant hits itself', S.at('Hill Giant') + ' ' + G.players[1].life, 'P1 graveyard 40');
T([]); S.say('Air Elemental'); await S.play('Cut Propulsion'); S.eq('Cut Propulsion', S.at('Air Elemental'), 'P1 graveyard');
T([], {}, ['Wall of Air', 'Giant Spider']); S.say('Wall of Air'); await S.play('Cut Propulsion'); S.eq('Cut Propulsion: power one, twice is two, the Wall lives', S.at('Wall of Air'), 'P1 battlefield 1/5');
T([]); S.say('Hill Giant'); await S.play('Justice Strike'); S.eq('Justice Strike', S.at('Hill Giant'), 'P1 graveyard');
T(['Grizzly Bears', 'Wall of Air']); await S.play('Solar Blaze'); S.eq('Solar Blaze: each creature hits itself', S.zone('battlefield', 0) + ' | ' + S.zone('battlefield', 1), 'Wall of Air | ');
T(['Lost Isle Calling']); S.x('Lost Isle Calling').counters = { verse: 3 }; await S.act('Lost Isle Calling', 0); await S.settle(); S.eq('Lost Isle Calling: three cards', G.players[0].z.hand.length, 3);
T([]); await S.play('The Notary Hobbits'); S.eq('The Notary Hobbits: two copies', G.players[0].z.battlefield.length + ' ' + G.players[0].z.battlefield.filter(x => x.token && !/Legendary/.test(x.card.type)).length, '3 2');
T([]); S.say(2, 'P1'); await S.play('Increasing Confusion'); S.eq('Increasing Confusion: X cards', G.players[1].z.graveyard.length, 2);
T(['Craw Wurm']); S.say('Craw Wurm', 'Air Elemental', 'no'); await S.play('Chocobo Kick'); S.ok('Chocobo Kick: the Wurm hits the Elemental', S.at('Air Elemental') === 'P1 graveyard', S.at('Air Elemental'));
