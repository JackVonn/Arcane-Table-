
S.table({ 0: { hand: ['Stitch Together'], graveyard: ['Serra Angel', 'Shock'] } });
S.say('Serra Angel'); await S.play('Stitch Together'); S.eq('Stitch: hand', S.at('Serra Angel'), 'P0 hand');
S.table({ 0: { hand: ['Stitch Together'], graveyard: ['Serra Angel', 'Shock', 'Opt', 'Divination', 'Forest', 'Island', 'Swamp'] } });
S.say('Serra Angel'); await S.play('Stitch Together'); S.eq('Stitch: threshold', S.at('Serra Angel'), 'P0 battlefield 4/4');

S.table({ 0: { hand: ['Intuition'], library: ['Shock', 'Opt', 'Divination'] } });
S.say('P1', ['Shock', 'Opt', 'Divination'], null, 'Opt'); await S.play('Intuition'); S.eq('Intuition hand', S.zone('hand', 0), 'Opt'); S.eq('…rest', S.zone('graveyard', 0).split(', ').sort().join(), 'Divination,Intuition,Shock');

S.table({ 0: { hand: ['Demonic Consultation'], library: ['Shock', 'Opt', 'Divination', 'Forest', 'Island', 'Swamp', 'Hill Giant', 'Mountain'] } });
S.say('Black Lotus'); await S.play('Demonic Consultation'); S.eq('Consultation: none', S.zone('hand', 0), ''); S.eq('…library gone', G.players[0].z.library.length, 0);
S.table({ 0: { hand: ['Demonic Consultation'], library: ['Shock', 'Opt', 'Divination', 'Forest', 'Island', 'Swamp', 'Hill Giant', 'Mountain'] } });
S.say('Hill Giant'); await S.play('Demonic Consultation'); S.eq('Consultation: found', S.zone('hand', 0), 'Hill Giant'); S.eq('…six exiled', G.players[0].z.exile.length, 6);

S.table({ 0: { hand: ['Price of Progress'], battlefield: ['Mutavault', 'Forest'] }, 1: { battlefield: ['Mutavault', 'Reliquary Tower', 'Island'] } });
await S.play('Price of Progress'); S.eq('Price of Progress', S.life(), '38/36/40');

S.table({ 0: { battlefield: ["Urza's Bauble"] }, 1: { hand: ['Shock', 'Opt', 'Divination'] } });
S.say('P1'); await S.act("Urza's Bauble", 0); await S.settle(); S.said(/looks at 1 card/);

S.table({ 0: { hand: ['Villainous Wealth'] }, 1: { library: ['Shock', 'Serra Angel', 'Llanowar Elves', 'Forest'] } });
S.say('4', 'P1', 'Llanowar Elves', null); await S.play('Villainous Wealth'); S.eq('Wealth: elves are mine', S.at('Llanowar Elves'), 'P0 battlefield 1/1'); S.eq('…angel too expensive', S.at('Serra Angel').slice(3), 'exile');

S.table({ 0: { battlefield: ['The Lord of Pain'], hand: ['Divination'] } });
S.say('P2'); await S.play('Divination'); S.eq('Lord of Pain', S.life(), '40/40/37');

S.table({ 0: { hand: ['Volatile Stormdrake'] }, 1: { battlefield: ['Shivan Dragon'] } });
G.players[0].energy = 0; S.say('Shivan Dragon', 'yes'); await S.play('Volatile Stormdrake'); S.eq('Stormdrake: 4 energy is not 6', S.at('Shivan Dragon'), 'P1 graveyard'); S.eq('…swapped', S.at('Volatile Stormdrake').slice(0, 14), 'P1 battlefield');
S.table({ 0: { hand: ['Volatile Stormdrake'] }, 1: { battlefield: ['Shivan Dragon'] } });
G.players[0].energy = 5; S.say('Shivan Dragon', 'yes'); await S.play('Volatile Stormdrake'); S.eq('Stormdrake paid', S.at('Shivan Dragon'), 'P0 battlefield 5/5'); S.eq('…energy left', G.players[0].energy, 3);

S.table({ 0: { hand: ['Scholar of New Horizons'], library: ['Plains'] }, 1: { battlefield: ['Forest', 'Island'] } });
await S.play('Scholar of New Horizons'); S.x('Scholar').sick = false; S.say('Plains', 'yes'); await S.act('Scholar', 0); await S.settle(); S.eq('Scholar: battlefield', S.at('Plains'), 'P0 battlefield tapped');
S.table({ 0: { hand: ['Scholar of New Horizons'], library: ['Plains'], battlefield: ['Forest', 'Island', 'Swamp'] }, 1: { battlefield: ['Forest', 'Island'] } });
await S.play('Scholar of New Horizons'); S.x('Scholar').sick = false; S.say('Plains'); await S.act('Scholar', 0); await S.settle(); S.eq('Scholar: hand', S.at('Plains'), 'P0 hand');

S.table({ 0: { hand: ['Dubious Challenge'], library: ['Grizzly Bears', 'Serra Angel', 'Forest', 'Shock'] } });
S.say('P1', null, ['Grizzly Bears', 'Serra Angel'], 'yes', 'Serra Angel'); await S.play('Dubious Challenge'); S.eq('Dubious: theirs', S.at('Serra Angel'), 'P1 battlefield 4/4'); S.eq('…mine', S.at('Grizzly Bears'), 'P0 battlefield 2/2'); S.eq('…nothing else', S.at('Forest'), 'P0 library');
for (const [top, want] of [['Grizzly Bears', 'Saproling'], ['Forest', 'Forest'], ['Shock', '42']]) { S.table({ 0: { battlefield: ['Druidic Satchel'], library: [top] } }); await S.act('Druidic Satchel', 0); await S.settle(); S.eq('Satchel ' + top, [G.players[0].z.battlefield.some(x => x.card.name === 'Saproling') ? 'Saproling' : '', G.players[0].z.battlefield.some(x => x.card.name === 'Forest') ? 'Forest' : '', G.players[0].life === 42 ? '42' : ''].join(''), want); }
S.table({ 0: { battlefield: ['Thief of Sanity'] }, 1: { library: ['Shock', 'Forest', 'Grizzly Bears', 'Opt'] } });
S.say(null, 'Shock', 'yes'); await S.attack([['Thief of Sanity', 1]]); await S.turn(0, 'main2'); await S.settle(); S.ok('Thief: may cast the exiled card', !!(S.x('Shock', null, 'exile') || {}).mp); S.ok('…not the others', !(S.x('Grizzly Bears', null, 'graveyard') || {}).mp);
S.table({ 0: { graveyard: ['Evershrike'], hand: ['Rancor'] } }); S.say(2, 'yes', 'Rancor'); const evs = S.x('Evershrike', null, 'graveyard'); await activate(findInst(evs.uid), abilitiesOf(evs.card).find(a => a.zone === 'graveyard')); await S.settle(); S.ok('Evershrike wears Rancor', (S.x('Rancor', null, 'battlefield') || {}).att === evs.uid);
S.table({ 0: { hand: ['Hellkite Courser'], command: ['Serra Angel'] } }); S.x('Serra Angel', null, 'command').cmdr = true; S.say('yes', 'Serra Angel'); await S.play('Hellkite Courser'); await S.settle(); S.eq('Courser: commander in play', S.at('Serra Angel'), 'P0 battlefield 4/4'); await S.turn(1); S.eq('…back in the command zone', S.at('Serra Angel'), 'P0 command');
