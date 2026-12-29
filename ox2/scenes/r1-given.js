// abilities a creature was given count as it dies; "Otherwise, …"; what a trigger speaks of when it is gone; differences per player
const T = (l, o, l1) => S.table({ 0: { battlefield: l, library: ['Forest', 'Shock', 'Forest', 'Forest', 'Forest', 'Forest', 'Forest'], ...(o || {}) }, 1: { battlefield: l1 || ['Hill Giant', 'Air Elemental'], library: ['Forest', 'Forest', 'Forest', 'Forest'] } });
const die = async n => { toGrave(S.x(n)); checkState(); await S.settle(); }, bf = p => S.zone('battlefield', p);
T(['Serra Angel']); S.say('Serra Angel'); await S.play("Tilonalli's Crown"); S.eq("Tilonalli's Crown", S.at('Serra Angel') + ' ' + S.x('Serra Angel').dmg, 'P0 battlefield 7/4 1');
T([]); S.say('Air Elemental'); await S.play('Fatal Attraction'); await S.turn(0, 'upkeep'); await S.settle(); S.eq('Fatal Attraction', S.at('Air Elemental'), 'P1 graveyard');
T([]); S.say('P1', 'no'); await S.play('Flame-Wreathed Phoenix'); await die('Flame-Wreathed Phoenix'); S.eq('Flame-Wreathed Phoenix', S.at('Flame-Wreathed Phoenix'), 'P0 hand');
T(['Serra Angel', 'Hill Giant'], {}, ['Air Elemental']); { const au = S.put('Holy Strength'); au.att = S.x('Hill Giant').uid; S.say('Holy Strength', 'Serra Angel'); await S.play('Enchantment Alteration'); S.eq('Enchantment Alteration', S.at('Serra Angel'), 'P0 battlefield 5/6'); }
T(['Forest'], {}, ['Forest', 'Island', 'Swamp', 'Island']); await S.play('Spiteful Repossession'); S.eq('Spiteful Repossession', G.players[1].life + ' ' + bf(0), '37 Forest, Treasure, Treasure, Treasure');
T(['Genestealer Patriarch']); S.x('Hill Giant').counters = { infection: 1 }; await die('Hill Giant'); S.eq('Genestealer Patriarch', bf(0), 'Genestealer Patriarch, Hill Giant');
T(['Rent Is Due', 'Hill Giant']); await S.to('end'); await S.settle(); S.eq('Rent Is Due: nothing to tap', S.at('Rent Is Due'), 'P0 graveyard');
T(['Rent Is Due', 'Hill Giant', 'Serra Angel']); S.say('yes', [0, 1]); await S.to('end'); await S.settle(); S.eq('Rent Is Due: paid', S.at('Rent Is Due') + ' ' + G.players[0].z.hand.length, 'P0 battlefield 1');
T([]); G.players.forEach(p => { p.life = 14; }); S.say('yes'); await S.play('Scourge of the Skyclaves'); S.eq('Scourge of the Skyclaves, kicked', G.players.map(p => p.life).join(), '7,7,7');
T(['Hill Giant', 'Infernal Scarring']); S.x('Infernal Scarring').att = S.x('Hill Giant').uid; G.seq++; await die('Hill Giant'); S.eq('Infernal Scarring: once', G.players[0].z.hand.length, 1);
T(['Endless Whispers', 'Hill Giant']); S.say('P1'); await die('Hill Giant'); await S.to('end'); await S.settle(); S.eq('Endless Whispers', S.at('Hill Giant'), 'P1 battlefield 3/3');
T(['Hill Giant', 'Serra Angel']); await S.play('Showstopper'); S.say('Air Elemental'); await die('Hill Giant'); S.eq('Showstopper', S.x('Air Elemental').dmg, 2);
T(['Hill Giant']); S.say('Hill Giant'); await S.play('Verdant Rebirth'); await die('Hill Giant'); S.eq('Verdant Rebirth', S.at('Hill Giant'), 'P0 hand');
T(['Hill Giant']); S.say('Hill Giant'); await S.play("Ashnod's Intervention"); S.say('Hill Giant'); await S.play('Swords to Plowshares'); S.eq("Ashnod's Intervention, exiled", S.at('Hill Giant'), 'P0 hand');
T([], { hand: ['Craw Wurm'] }); S.say('yes', 'Craw Wurm'); await S.play('Terminal Velocity'); await S.to('end'); await S.settle(); S.eq('Terminal Velocity', S.at('Craw Wurm') + ' ' + S.at('Air Elemental'), 'P0 graveyard P1 graveyard');
T(['Hill Giant']); S.say('Hill Giant'); await S.play('Not Dead After All'); await die('Hill Giant'); S.eq('Not Dead After All', bf(0) + ' ' + S.at('Hill Giant'), 'Hill Giant, Wicked Role P0 battlefield 4/4 tapped');
T(['Doomed Traveler', 'Humility']); await die('Doomed Traveler'); S.eq('Humility: no Spirit', bf(0), 'Humility');
T(['Panoptic Mirror', 'Forest', 'Forest'], { hand: ['Lightning Bolt'] }); { const x = S.x('Panoptic Mirror'); S.say(1, 'yes'); await activate(findInst(x.uid), abilitiesOf(cardNow(x))[0]); await S.settle(); S.say('yes', 'yes', 'P1'); await S.turn(0, 'upkeep'); await S.settle(); S.eq('Panoptic Mirror', S.at('Lightning Bolt') + ' ' + G.players[1].life, 'P0 exile 37'); }
