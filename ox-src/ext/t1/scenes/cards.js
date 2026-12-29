const tr = (n, p) => LOGS.filter(l => l.startsWith(n) && /: trigger goes on the stack/.test(l) && (p == null || l.includes('(P' + p + ')'))).length;

const cyc = async x => { G.players[0].pool = { W: 9, U: 9, B: 9, R: 9, G: 9, C: 9 }; const f = findInst(x.uid); await activate(f, abilitiesOf(cardNow(f.x)).find(a => a.kind === 'cycling')); await S.idle(); };
// drawing (the table begins with one card drawn)
const fresh = () => { G.draws = null; };
S.table({ 0: { battlefield: ['Lady Octopus, Inspired Inventor'], hand: ['Divination', 'Divination'] } }); fresh();
await S.play('Divination'); S.eq('first and second', tr('Lady Octopus'), 2); await S.play('Divination'); S.eq('not the third', tr('Lady Octopus'), 2);
S.table({ 0: { hand: ['Divination', 'Opt'], graveyard: ['Sneaky Snacker'] } }); fresh(); await S.play('Divination'); S.eq('two cards', S.at('Sneaky Snacker'), 'P0 graveyard'); await S.play('Opt'); S.eq('three', S.at('Sneaky Snacker'), 'P0 battlefield 2/1 tapped');
S.table({ 0: { battlefield: ['Troi, Winging It'] }, 1: { hand: ['Opt', 'Opt'] } }); await S.play(S.x('Opt', 1)); S.eq('during your turn', tr('Troi'), 1); await S.turn(1); S.eq('in their own turn', tr('Troi'), 1);
// discarding
S.table({ 0: { hand: ['Mind Rot'], battlefield: ['Rielle, the Everwise'] }, 1: { hand: ['Metrognome', 'Grizzly Bears'] } });
S.say('P1'); await S.play('Mind Rot'); S.eq('metrognome', tr('Metrognome'), 1); S.eq('gnomes', S.zone('battlefield', 1).split('Gnome').length - 1, 4); S.eq('not yours', tr('Rielle'), 0);
S.table({ 0: { hand: ['Faithless Looting', 'Metrognome', 'Bartered Cow'], battlefield: ['Rielle, the Everwise'] } }); S.say(['Metrognome', 'Bartered Cow']); await S.play('Faithless Looting');
S.eq('your own effect: no', tr('Metrognome'), 0); S.eq('cow', tr('Bartered Cow'), 1); S.eq('rielle once', tr('Rielle'), 1);
S.table({ 0: { battlefield: ['Doctor Doom, King of Latveria'], hand: ['Faithless Looting', 'Forest', 'Island'] } }); S.say(['Forest', 'Island']); await S.play('Faithless Looting'); S.eq('one or more lands: once', tr('Doctor Doom'), 1); S.eq('life', S.life(), '40/38/38');
// milling
S.table({ 0: { battlefield: ['Screeching Scorchbeast'], hand: ['Tome Scour'] }, 1: { library: ['Shock', 'Opt', 'Forest', 'Shock', 'Island'] } }); S.say('P1'); await S.play('Tome Scour'); S.eq('scorchbeast', tr('Screeching Scorchbeast'), 1); S.eq('three', S.zone('battlefield').split('Zombie').length - 1, 3);
S.table({ 0: { battlefield: ['Lo and Li, Royal Advisors'], hand: ['Tome Scour'] } }); S.say('P1'); await S.play('Tome Scour'); S.eq('mill: once', tr('Lo and Li'), 1);
// tokens
S.table({ 0: { battlefield: ['Akim, the Soaring Wind'], hand: ['Raise the Alarm', 'Raise the Alarm'] } }); await S.play('Raise the Alarm'); S.eq('two together: once, and its own bird not', tr('Akim'), 1); await S.play('Raise the Alarm'); S.eq('only the first time', tr('Akim'), 1);
// cycling
S.table({ 0: { battlefield: ['Valiant Rescuer'], hand: ['Tranquil Thicket', 'Tranquil Thicket'] } }); await cyc(S.x('Tranquil Thicket', 0, 'hand')); await S.settle(); S.eq('cycled', tr('Valiant Rescuer'), 1); await cyc(S.x('Tranquil Thicket', 0, 'hand')); await S.settle(); S.eq('second: no', tr('Valiant Rescuer'), 1);
// sacrificing
S.table({ 0: { battlefield: ['Kingpin, Wilson Fisk', 'Grizzly Bears', 'Llanowar Elves', 'Viscera Seer'] } }); S.say('Grizzly Bears'); await S.act('Viscera Seer', 0); await S.settle(); S.eq('kingpin', tr('Kingpin'), 1); S.say('Llanowar Elves'); await S.act('Viscera Seer', 0); await S.settle(); S.eq('once each turn', tr('Kingpin'), 1);
S.table({ 0: { battlefield: ['Grizzly Bears', 'Clue Token'].slice(0, 1), graveyard: ['Curious Cadaver'], hand: ['Thraben Inspector'] } }); await S.play('Thraben Inspector'); S.eq('waits', S.at('Curious Cadaver'), 'P0 graveyard'); await S.act('Clue', 0); await S.settle(); S.eq('clue', S.at('Curious Cadaver'), 'P0 hand');
// destroyed by an opponent
S.table({ 0: { hand: ['Disenchant'], battlefield: ['Sol Ring', 'Forest'] }, 1: { battlefield: ['Karmic Justice', 'Mind Stone'] } }); S.say('Mind Stone'); await S.play('Disenchant'); S.eq('karmic justice', tr('Karmic Justice'), 1);
S.table({ 0: { hand: ['Doom Blade'] }, 1: { battlefield: ['Karmic Justice', 'Grizzly Bears'] } }); S.say('Grizzly Bears'); await S.play('Doom Blade'); S.eq('a creature: no', tr('Karmic Justice'), 0);
// becoming a target
S.table({ 0: { hand: ['Shock', 'Giant Growth'], battlefield: ['Wild Defiance', 'Grizzly Bears'] } }); S.say('Grizzly Bears'); await S.play('Giant Growth'); S.eq('wild defiance', S.at('Grizzly Bears'), 'P0 battlefield 8/8'); S.say('P1'); await S.play('Shock'); S.eq('a player: no', tr('Wild Defiance'), 1);
S.table({ 0: { hand: ['Shock'], battlefield: ['Prodigal Pyromancer'] }, 1: { battlefield: ['Leyline of Combustion', 'Grizzly Bears'] } }); S.say('Grizzly Bears'); await S.play('Shock'); S.eq('spell', S.life(), '38/40/40'); S.say('P1'); await S.act('Prodigal Pyromancer', 0); await S.settle(); S.eq('ability', S.life(), '36/39/40');
S.table({ 0: { hand: ['Pacifism', 'Shock'] }, 1: { battlefield: ['Fugitive Druid'] } }); S.say('Fugitive Druid'); await S.play('Pacifism'); S.eq('aura spell', tr('Fugitive Druid'), 1);
