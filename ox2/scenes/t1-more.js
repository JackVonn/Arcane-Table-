const tr = (n, p) => LOGS.filter(l => l.startsWith(n) && /: trigger goes on the stack/.test(l) && (p == null || l.includes('(P' + p + ')'))).length;

const run = async (n, ...say) => { if (say.length) S.say(...say); await S.cast(n); await S.settle(); ANSWERS = []; }, bf = (...l) => ({ battlefield: l });
// "for the first time each turn", per creature, and only your own spells
S.table({ 0: { battlefield: ['Heartfire Hero', 'Emberheart Challenger'], hand: ['Giant Growth', 'Giant Growth', 'Giant Growth'] }, 1: { hand: ['Shock'] } });
await run('Giant Growth', 'Heartfire Hero'); S.eq('valiant', tr('Heartfire Hero') + '/' + tr('Emberheart Challenger'), '1/0'); await run('Giant Growth', 'Heartfire Hero'); S.eq('valiant once', tr('Heartfire Hero'), 1);
await run('Giant Growth', 'Emberheart Challenger'); S.eq('valiant, another creature', tr('Emberheart Challenger'), 1);
// cards that leave the graveyard for the battlefield, or are put there from the library
S.table({ 0: { battlefield: ['Spirit Mascot'], hand: ['Zombify', 'Raise Dead'], graveyard: ['Hill Giant', 'Grizzly Bears'] } });
await run('Zombify', 'Hill Giant'); S.eq('leaves for the battlefield', tr('Spirit Mascot'), 1); await run('Raise Dead', 'Grizzly Bears'); S.eq('leaves for the hand', tr('Spirit Mascot'), 2);
S.table({ 0: { battlefield: ['Undead Alchemist'], hand: ['Tome Scour', 'Tome Scour'], library: ['Craw Wurm'] }, 1: { library: ['Grizzly Bears', 'Forest', 'Hill Giant', 'Opt', 'Forest'] } });
await run('Tome Scour', 'P1'); S.eq('from their library', tr('Undead Alchemist'), 2); await run('Tome Scour', 'P0'); S.eq('from yours: no', tr('Undead Alchemist'), 2);
// two events, one effect
S.table({ 0: bf('Tergrid, God of Fright // Tergrid\'s Lantern'), 1: { battlefield: ['Mind Stone'], hand: ['Hill Giant', 'Shock'] } });
await run('Mind Rot', 'P1'); S.eq('Tergrid: a creature card is discarded', tr('Tergrid'), 1); S.eq('Tergrid takes it', S.at('Hill Giant').slice(0, 14), 'P0 battlefield');
{ const m = S.x('Mind Stone'); together(() => { watchSac(m, 1); toGrave(m); }); checkState(); await S.idle(); } await S.settle(); S.eq('Tergrid: a sacrifice', tr('Tergrid'), 2);
S.table({ 0: { battlefield: ['Case of the Pilfered Proof'], hand: ['Case File Auditor', 'Grizzly Bears'] } }); await run('Case File Auditor'); await run('Grizzly Bears'); S.eq('a Detective enters', tr('Case of the Pilfered'), 1);
// types and creature types mixed
S.table({ 0: { battlefield: ['HYDRA Assault Robot'], hand: ['Sol Ring', 'Grizzly Bears', 'Loki, God of Mischief'] } }); await run('Sol Ring'); await run('Grizzly Bears'); await run('Loki, God of Mischief'); S.eq('Villain and/or artifact', tr('HYDRA'), 2);
S.table({ 0: bf('Royal Decree'), 1: bf('Forest', 'Mountain', 'Swamp', 'Hill Giant', 'Grizzly Bears') }); for (const n of ['Forest', 'Mountain', 'Swamp', 'Hill Giant', 'Grizzly Bears']) { S.x(n, 1).tapped = true; checkState(); await S.settle(); } S.eq('Royal Decree', tr('Royal Decree') + ' ' + S.life(), '3 40/37/40');
// targets
S.table({ 0: { battlefield: ['Loki, God of Mischief', 'Rod of Ruin'], hand: ['Shock'] } }); await run('Shock', 'P1'); S.eq('a spell: no', tr('Loki'), 0); S.say('P1'); await S.act('Rod of Ruin', 0); await S.settle(); S.eq('an ability', tr('Loki'), 1);
S.table({ 0: bf('Reparations', 'Grizzly Bears'), 1: { battlefield: ['Hill Giant'], hand: ['Shock', 'Shock', 'Shock'] } }); G.active = 1; await run('Shock', 'Hill Giant'); S.eq('their own creature: no', tr('Reparations'), 0); await run('Shock', 'P0'); await run('Shock', 'Grizzly Bears'); S.eq('you, and your creature', tr('Reparations'), 2);
// drawing: an enchanted player
S.table({ 0: { battlefield: [], hand: [] }, 1: { hand: ['Divination'] } }); S.put('Curse of Fool\'s Wisdom', 0, 'battlefield', { attP: 1 }); G.draws = null; G.active = 1; await run('Divination'); S.eq('enchanted player draws two', tr('Curse of Fool') + ' ' + S.life(), '2 44/36/40');
// three numbers, a list of keywords
S.table({ 0: { battlefield: ['Sarkhan\'s Unsealing'], hand: ['Hill Giant', 'Serra Angel', 'Colossal Dreadmaw'] } }); S.say('P1', 'P1'); for (const n of ['Hill Giant', 'Serra Angel', 'Colossal Dreadmaw']) { await S.cast(n); await S.settle(); } S.eq('power 4, 5, or 6', tr('Sarkhan'), 2);
S.table({ 0: bf('Path of Mettle // Metzali, Tower of Triumph', 'Serra Angel', 'Elite Vanguard', 'Boros Swiftblade') }); await S.attack([['Serra Angel', 1], ['Elite Vanguard', 1]], [], { stop: 'block' }); S.eq('one with a keyword: no', tr('Path of Mettle'), 0);
S.table({ 0: bf('Path of Mettle // Metzali, Tower of Triumph', 'Serra Angel', 'Elite Vanguard', 'Boros Swiftblade') }); await S.attack([['Serra Angel', 1], ['Boros Swiftblade', 1]], [], { stop: 'block' }); S.eq('vigilance and double strike', tr('Path of Mettle'), 1);
S.table({ 0: { battlefield: [], hand: ['The Fantastic Four', 'Hill Giant', 'Serra Angel'] } }); await S.cast('The Fantastic Four'); await S.settle(); S.eq('Fantastic Four enter', tr('The Fantastic Four'), 1); await S.cast('Serra Angel'); await S.settle(); await S.cast('Hill Giant'); await S.settle(); S.eq('power, toughness or mana value 4', tr('The Fantastic Four'), 3);
// libraries are shuffled, life is paid
S.table({ 0: bf('Cosi\'s Trickster', 'River Song') }); shuffle(G.players[0].z.library); await S.settle(); S.eq('you shuffle: no', tr('Cosi'), 0); shuffle(G.players[1].z.library); await S.settle(); S.eq('an opponent shuffles', S.at('Cosi\'s Trickster'), 'P0 battlefield 2/2');
S.table({ 0: bf('River Song') }); await doScry(1, 1, 'scry', 'test'); await S.settle(); await doScry(1, 1, 'surveil', 'test'); await S.settle(); await doScry(0, 1, 'scry', 'test'); await S.settle(); S.eq('River Song: scry, surveil', tr('River Song') + ' ' + S.life(), '2 40/33/40');
// Sagas: the last chapter
S.table({ 0: { battlefield: ['Narci, Fable Singer', ['History of Benalia', { counters: { lore: 1 } }]] } }); await S.turn(0, 'main1'); S.eq('chapter II: no', tr('Narci'), 0); await S.turn(0, 'main1'); S.eq('the final chapter, and the Saga goes', S.life(), '43/37/37');
// suspended
S.table({ 0: { exile: [['Benalish Commander', { counters: { time: 3 }, susp: true }]] } }); await S.turn(0, 'main1'); S.eq('a time counter comes off in exile', S.zone('battlefield'), 'Soldier');
// transforms
S.table({ 0: bf('Cult of the Waxing Moon', 'Delver of Secrets // Insectile Aberration') }); transformNow(S.x('Delver'), 0); await S.settle(); S.eq('into a Human: no Wolf', tr('Cult'), 0);
// equipment
S.table({ 0: bf('Captain\'s Hook', 'Grizzly Bears', 'Hill Giant') }); S.say('Grizzly Bears'); await S.act('Captain\'s Hook', 0); await S.settle(); S.eq('attached', tr('Captain'), 0); S.say('Hill Giant'); await S.act('Captain\'s Hook', 0); await S.settle(); S.eq('moved away: the first one dies', tr('Captain') + ' ' + S.at('Grizzly Bears') + ' ' + S.at('Hill Giant'), '1 P0 graveyard P0 battlefield 5/3');
// crews
S.table({ 0: bf('Veteran Motorist', 'Smuggler\'s Copter') }); await S.act('Smuggler\'s Copter', 0); await S.settle(); S.eq('crews', tr('Veteran Motorist') + ' ' + S.at('Smuggler'), '1 P0 battlefield 4/4');
// steps of somebody else
S.table({ 0: bf('Lingering Death'), 1: bf('Grizzly Bears') }); S.x('Lingering Death').att = S.x('Grizzly Bears').uid; await S.to('end'); S.eq('your end step: no', tr('Lingering Death'), 0); await S.turn(1, 'end'); S.eq('its controller\'s end step', tr('Lingering Death') + ' ' + S.at('Grizzly Bears'), '1 P1 graveyard');
// plotted, from exile
S.table({ 0: { battlefield: [], hand: ['Longhorn Sharpshooter'] } }); S.say('P1'); await setAside(findInst(S.x('Longhorn').uid), 'plot'); await S.settle(); S.eq('plotted', tr('Longhorn'), 1);
// a creature that left with counters on it
S.table({ 0: bf('Nikara, Lair Scavenger', ['Ornithopter', { counters: { '+1/+1': 1 } }], 'Grizzly Bears') }); await S.kill('Grizzly Bears'); await S.settle(); S.eq('no counters: nothing', S.life(), '40/40/40'); await S.kill('Ornithopter'); await S.settle(); S.eq('had a counter', S.life(), '39/40/40');
// a curse whose attacking player gets something (not the one who controls the curse)
for (const [who, want] of [[2, '0 1 0'], [0, '0 0 0']]) { S.table({ 0: { battlefield: ['Curse of Shallow Graves'] }, 1: { battlefield: ['Grizzly Bears'] } }); S.x('Curse of Shallow Graves').attP = 2; G.active = 1; checkState(); await S.attack([['Grizzly Bears', who]], [], { stop: 'block' }); await S.settle(); S.eq('Shallow Graves, attack on P' + who, [0, 1, 2].map(p => (S.zone('battlefield', p).match(/Zombie/g) || []).length).join(' '), want); }
S.table({ 0: { battlefield: ['Curse of Chaos'] }, 1: { battlefield: ['Grizzly Bears'], hand: ['Forest'], library: ['Shock'] } }); S.x('Curse of Chaos').attP = 2; G.active = 1; checkState(); await S.attack([['Grizzly Bears', 2]], [], { stop: 'block' }); await S.settle(); S.eq('Curse of Chaos', S.zone('hand', 1) + ' ' + S.zone('graveyard', 1), 'Shock Forest');
S.eq('errors', __errs.join(' | ').slice(0, 300), '');