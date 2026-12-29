// effects that ran and did nothing, or did it to the wrong one
const T = (l, o, l1) => S.table({ 0: { battlefield: l, library: ['Forest', 'Shock', 'Forest', 'Forest', 'Forest', 'Forest', 'Forest'], ...(o || {}) }, 1: { battlefield: l1 || ['Hill Giant', 'Air Elemental'], library: ['Forest', 'Forest', 'Forest', 'Forest'] } });
const die = async n => { toGrave(S.x(n)); checkState(); await S.settle(); };
T(['Siege Dragon', 'Llanowar Elves'], {}, ['Grizzly Bears', 'Air Elemental']); await S.attack([['Siege Dragon', 1]], [], { stop: 'block' }); await S.settle(); S.eq('Siege Dragon hits the defending player only', S.at('Grizzly Bears') + ' ' + S.at('Llanowar Elves'), 'P1 graveyard P0 battlefield 1/1');
T(['Spreading Plague', 'Llanowar Elves']); await S.play('Grizzly Bears'); S.eq('Spreading Plague spares the one that entered', S.at('Grizzly Bears') + ' ' + S.at('Llanowar Elves'), 'P0 battlefield 2/2 P0 graveyard');
T(['Personal Incarnation']); await die('Personal Incarnation'); S.eq('Personal Incarnation: half the life', G.players[0].life, 20);
T(['Cyclopean Mummy']); await die('Cyclopean Mummy'); S.eq('Cyclopean Mummy is exiled', S.at('Cyclopean Mummy'), 'P0 exile');
T(['Haunted Angel']); await die('Haunted Angel'); S.eq('Haunted Angel is exiled, a 3/3 Angel for the other', S.at('Haunted Angel') + ' ' + G.players[1].z.battlefield.filter(x => x.token).length, 'P0 exile 1');
for (const [mine, w] of [[['Shivan Dragon'], 'Opt'], [[], 'Opt']]) { T(mine); const o = S.put('Opt', 1, 'hand'); await S.cast(o); G.players[1].pool = null; S.say('Opt'); const k = S.put("Silumgar's Scorn", 0, 'hand'); await S.cast(k); await S.settle(); S.eq("Silumgar's Scorn counters, with " + mine.length + ' Dragons', S.zone('graveyard', 1) + ' ' + S.zone('hand', 1), 'Opt '); }
T(['Serra Angel'], {}, ['Hill Giant']); S.say('Serra Angel', 'Hill Giant'); await S.play('Grim Contest'); S.eq('Grim Contest: toughness to each other', S.at('Hill Giant') + ' ' + S.x('Serra Angel').dmg, 'P1 graveyard 3');
T([]); S.say('P1'); await S.play("Laquatus's Champion"); await die("Laquatus's Champion"); S.eq("Laquatus's Champion: lost and regained", G.players[1].life, 40);
T(['Llanowar Elves']); S.say('Giant'); await S.play('Extinction'); S.eq('Extinction: Giants', S.at('Hill Giant') + ' ' + S.at('Air Elemental'), 'P1 graveyard P1 battlefield 4/4');
T(['Llanowar Elves', 'Elvish Mystic']); S.say('Elf'); await S.play('Defensive Maneuvers'); S.eq('Defensive Maneuvers: Elves', S.at('Llanowar Elves'), 'P0 battlefield 1/5');
T([]); S.say(0, 1, 'Shock'); await S.play('Library of Lat-Nam'); S.eq('Library of Lat-Nam: the second choice', S.zone('hand', 0), 'Shock');
T([]); await S.play('Abby, Merciless Soldier'); S.eq('Abby: a token for each mana', G.players.reduce((a, pl) => a + pl.z.battlefield.filter(x => x.token).length, 0), cmcOf(S.x('Abby, Merciless Soldier') || { card: REAL['Abby, Merciless Soldier'] }));
T(['Llanowar Elves']); S.say(0, 1); await S.play('Misfortune'); S.eq('Misfortune: the second choice', G.players[1].life + ' ' + S.at('Hill Giant'), '36 P1 battlefield 2/2');
T([]); S.say(0); await S.play('Fatal Lore'); S.eq('Fatal Lore: three cards', G.players[0].z.hand.length, 3);
