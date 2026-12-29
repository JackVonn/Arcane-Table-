const tr = (n, p) => LOGS.filter(l => l.startsWith(n) && /: trigger goes on the stack/.test(l) && (p == null || l.includes('(P' + p + ')'))).length;

const blk = async (a, b) => { await S.attack(a, b, { stop: 'block' }); nextPhase(); await S.idle(); };
const bf = l => ({ battlefield: l });
// attacking a player, two or more, alone, with a certain creature
S.table({ 0: { battlefield: ['Grizzly Bears', 'Hill Giant', 'Llanowar Elves'], graveyard: ['Phoenix Chick', 'Warcry Phoenix'] } });
await S.attack([['Grizzly Bears', 1], ['Hill Giant', 1]]); S.eq('two attackers: no', tr('Phoenix Chick') + tr('Warcry Phoenix'), 0);
S.table({ 0: { battlefield: ['Grizzly Bears', 'Hill Giant', 'Llanowar Elves', 'Mountain', 'Mountain'], graveyard: ['Phoenix Chick'] } });
await S.attack([['Grizzly Bears', 1], ['Hill Giant', 1], ['Llanowar Elves', 2]], [], { stop: 'block' }); S.eq('three: yes', tr('Phoenix Chick'), 1); S.eq('back', S.at('Phoenix Chick').slice(0, 14), 'P0 battlefield');
// block
S.table({ 0: bf(['Serra Inquisitors']), 1: bf(['Vampire Nighthawk', 'Grizzly Bears', 'Typhoid Rats']) });
await blk([['Serra Inquisitors', 1]], [['Grizzly Bears', 'Serra Inquisitors']]); S.eq('blocked by green', tr('Serra Inquisitors'), 0);
S.table({ 0: bf(['Serra Inquisitors']), 1: bf(['Vampire Nighthawk', 'Grizzly Bears', 'Typhoid Rats']) });
await blk([['Serra Inquisitors', 1]], [['Vampire Nighthawk', 'Serra Inquisitors'], ['Typhoid Rats', 'Serra Inquisitors']]); S.eq('by two black ones: once', tr('Serra Inquisitors'), 1); await S.settle(); S.eq('+2/+0', S.said(/Serra Inquisitors.*\+2\/\+0/).length > 1, true);
S.table({ 0: bf(['Grizzly Bears', 'Hill Giant', 'Hezrou // Demonic Stench']), 1: bf(['Llanowar Elves', 'Typhoid Rats', 'Ornithopter']) });
await blk([['Grizzly Bears', 1], ['Hill Giant', 1]], [['Llanowar Elves', 'Grizzly Bears'], ['Typhoid Rats', 'Hill Giant']]); S.eq('hezrou once', tr('Hezrou'), 1); await S.settle(); S.eq('elves died, thopter not', S.at('Llanowar Elves') + ', ' + S.at('Ornithopter'), 'P1 graveyard, P1 battlefield 0/2');
// not blocked
S.table({ 0: bf(['Master of Cruelties']), 1: {} }); await S.attack([['Master of Cruelties', 1]]); S.eq('life becomes 1', S.life(), '40/1/40'); S.eq('once', tr('Master of Cruelties'), 1);
S.table({ 0: bf(['Master of Cruelties']), 1: bf(['Hill Giant']) }); await S.attack([['Master of Cruelties', 1]], [['Hill Giant', 'Master of Cruelties']]); S.eq('blocked: no', S.life(), '40/40/40');
// end of combat, begin of combat
S.table({ 0: bf(['Lara Croft, Tomb Raider', 'Grizzly Bears']) }); await S.attack([['Grizzly Bears', 1]]); S.eq('treasure', tr('Lara Croft'), 1);
S.table({ 0: bf(['Lara Croft, Tomb Raider', 'Grizzly Bears']) }); await S.to('main2'); S.eq('no attack: no treasure', /Treasure/.test(S.zone('battlefield')), false);
// combat damage
S.table({ 0: bf(['Tyranid Harridan', 'Grizzly Bears']) }); await S.attack([['Tyranid Harridan', 1], ['Grizzly Bears', 1]]); S.eq('harridan itself', tr('Tyranid Harridan'), 1);
S.table({ 0: bf(['Wall of Essence', 'Pious Warrior']), 1: bf(['Hill Giant', 'Grizzly Bears']) }); await S.turn(1); await S.attack([['Hill Giant', 0]], [['Wall of Essence', 'Hill Giant'], ['Pious Warrior', 'Hill Giant']]); S.eq('gain what was dealt', S.life(), '43/40/40');
S.table({ 0: bf(['Francisco, Fowl Marauder', 'Dire Fleet Captain', 'Rigging Runner']) }); await S.attack([['Francisco', 1], ['Dire Fleet Captain', 1], ['Rigging Runner', 2]]); S.eq('one per player', tr('Francisco'), 2);
S.table({ 0: { battlefield: ['Tamanoa', 'Grizzly Bears'], hand: ['Shock'] } }); S.say('P1'); await S.play('Shock'); S.eq('tamanoa: shock', S.life(), '42/38/40'); await S.attack([['Grizzly Bears', 1]]); S.eq('a creature: no', S.life(), '42/36/40');
S.table({ 0: bf([['Quilled Greatwurm', { tapped: true }], 'Hill Giant']) }); await S.attack([['Hill Giant', 1]]); S.eq('three counters', S.x('Hill Giant').counters['+1/+1'], 3);
S.table({ 0: { battlefield: [], hand: ['Shock'] }, 1: bf(['Awaken the Sky Tyrant']) }); S.say('P1'); await S.play('Shock'); S.eq('sky tyrant', tr('Awaken the Sky Tyrant'), 1); S.eq('dragon', /Dragon/.test(S.zone('battlefield', 1)), true);
S.table({ 0: { battlefield: ['Taii Wakeen, Perfect Shot'], hand: ['Shock', 'Shock'] }, 1: bf(['Grizzly Bears', 'Hill Giant']) }); S.say('Hill Giant'); await S.play('Shock'); S.eq('not its toughness', tr('Taii Wakeen'), 0); S.say('Grizzly Bears'); await S.play('Shock'); S.eq('its toughness', tr('Taii Wakeen'), 1);
// a phoenix in the graveyard: noncombat damage of a red spell
S.table({ 0: { battlefield: ['Grizzly Bears'], hand: ['Shock'], graveyard: ['Chandra\'s Phoenix'] } }); await S.attack([['Grizzly Bears', 1]]); S.eq('combat damage of a bear', S.at('Chandra\'s Phoenix'), 'P0 graveyard'); S.say('P1'); await S.play('Shock'); S.eq('red spell', S.at('Chandra\'s Phoenix'), 'P0 hand');
// prevented
S.table({ 0: { battlefield: [], hand: ['Selfless Squire'] }, 1: { hand: ['Shock'] } }); await S.play('Selfless Squire'); S.say('P0'); await S.play(S.x('Shock', 1)); S.eq('squire', S.at('Selfless Squire'), 'P0 battlefield 3/3'); S.eq('no damage', S.life(), '40/40/40');
// dealt damage by two at once: one trigger with the sum
S.table({ 0: { battlefield: ['Ranging Raptors', 'Forest'], hand: ['Shock'] }, 1: bf(['Grizzly Bears', 'Llanowar Elves', 'Ornithopter']) }); await S.attack([['Ranging Raptors', 1]], [['Llanowar Elves', 'Ranging Raptors'], ['Ornithopter', 'Ranging Raptors']]); S.eq('enrage: once', tr('Ranging Raptors'), 1); S.say('Ranging Raptors'); await S.play('Shock'); S.eq('and for the spell', tr('Ranging Raptors'), 2);
S.table({ 0: { battlefield: [['Wall of Essence', {}], 'Hill Giant'] }, 1: bf(['Grizzly Bears', 'Hill Giant']) }); G.active = 1; await S.attack([[S.x('Grizzly Bears', 1), 0]], [['Wall of Essence', 'Grizzly Bears']]); S.eq('wall', S.life(), '42/40/40');
