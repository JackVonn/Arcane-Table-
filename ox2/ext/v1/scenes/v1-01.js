
// the most played cards: what a single play does not show
const T = (a, b, o) => S.table({ 0: a || {}, 1: b || {} }, o);
// The One Ring: only if you cast it; until your next turn
T({ battlefield: [], hand: ['The One Ring'] }, { battlefield: ['Hill Giant'], hand: ['Shock'] }); await S.play('The One Ring'); await S.turn(1); S.say('P0'); await S.play(S.x('Shock', 1, 'hand')); S.eq('One Ring: cannot be shot', G.players[0].life, 40); await S.attack([['Hill Giant', 0]]); S.eq('…nor hurt by an attacker', G.players[0].life, 40); await S.turn(0); await S.turn(1); await S.attack([['Hill Giant', 0]]); S.eq('…until your next turn', G.players[0].life, 37);
T({ battlefield: ['Hill Giant'] }, { battlefield: ['Hill Giant'] }); { const x = S.put('The One Ring', 0, 'exile'); moveInst(x.uid, 0, 'battlefield'); checkState(); await S.settle(); await S.turn(1); await S.attack([[S.x('Hill Giant', 1), 0]]); S.eq('…not cast: no protection', G.players[0].life, 37); }
T({ battlefield: ['The One Ring'] }); await S.act('The One Ring', 'burden'); await S.settle(); S.eq('…one card', S.zone('hand', 0).split(',').length, 1); S.x('The One Ring').tapped = false; await S.act('The One Ring', 'burden'); await S.settle(); S.eq('…then two more', S.zone('hand', 0).split(',').length, 3);
// Jeska's Will with a commander: both
T({ battlefield: [['Hill Giant', { cmdr: true }]], hand: ["Jeska's Will"] }, { hand: ['Shock', 'Opt', 'Forest'] }); S.say(0, 0); await S.cast("Jeska's Will"); G.players[0].pool = { W: 0, U: 0, B: 0, R: 0, G: 0, C: 0 }; await S.settle(); S.log = LOGS.join('\n'); S.ok("Jeska's Will: both modes with a commander", G.players[0].z.exile.length === 3 && G.players[0].pool.R === 3, G.players[0].z.exile.length + ' ' + JSON.stringify(G.players[0].pool) + ASK.join(';'));
T({ battlefield: ['Hill Giant'], hand: ["Jeska's Will"] }, { hand: ['Shock', 'Opt', 'Forest'] }); S.say(2); await S.cast("Jeska's Will"); G.players[0].pool = { W: 0, U: 0, B: 0, R: 0, G: 0, C: 0 }; await S.settle(); S.ok("…without one only one", !(G.players[0].z.exile.length === 3 && G.players[0].pool.R === 3), ASK.join(';'));
// Cavern of Souls: uncounterable
for (const [type, want] of [['Giant', 'P0 battlefield 3/3'], ['Elf', 'P0 graveyard']]) { T({ battlefield: [['Cavern of Souls', { chosen: type }], 'Mountain', 'Mountain', 'Mountain'], hand: ['Hill Giant'] }, { battlefield: ['Island', 'Island'], hand: ['Counterspell'] }); S.mana = false; G.players.forEach(p => p.pool = { W: 0, U: 0, B: 0, R: 0, G: 0, C: 0 });  await S.cast('Hill Giant'); ANSWERS.length = 0; const on = S.stack().join(); G.players[1].pool.U = 2; S.say('Hill Giant'); await S.cast(S.x('Counterspell', 1)); await S.settle(); S.eq('Cavern of Souls, chosen ' + type + ' (' + on + ')', S.at('Hill Giant'), want); S.mana = true; ANSWERS.length = 0; }
// Roaming Throne
T({ battlefield: [['Roaming Throne', { chosen: 'Elf' }], 'Elvish Visionary'].slice(0, 1), hand: ['Elvish Visionary', 'Solemn Simulacrum'] }); await S.play('Elvish Visionary'); S.eq('Roaming Throne: an Elf triggers twice', S.zone('hand', 0).split(', ').filter(Boolean).length, 3); T({ battlefield: [['Roaming Throne', { chosen: 'Goblin' }]], hand: ['Elvish Visionary'] }); await S.play('Elvish Visionary'); S.eq('…another type once', S.zone('hand', 0).split(', ').filter(Boolean).length, 1);
S.ok('…is that type', /Goblin/.test(typeOf(S.x('Roaming Throne'))));
// Hardened Scales
T({ battlefield: ['Hardened Scales', 'Hill Giant'], hand: ['Battlegrowth'] }, { battlefield: ['Grizzly Bears'] }); S.say('Hill Giant'); await S.play('Battlegrowth'); S.eq('Hardened Scales', S.at('Hill Giant'), 'P0 battlefield 5/5'); S.say('Grizzly Bears'); await S.play(S.put('Battlegrowth', 0, 'hand')); S.eq('…not for theirs', S.at('Grizzly Bears'), 'P1 battlefield 3/3');
// Command Beacon
T({ battlefield: ['Command Beacon'] }); { S.put('Krenko, Mob Boss', 0, 'command', { cmdr: true }); await S.act('Command Beacon', 'commander'); await S.settle(); S.eq('Command Beacon', S.at('Krenko, Mob Boss'), 'P0 hand'); }
// Rhystic Study, not paid
T({ battlefield: ['Rhystic Study'] }, { hand: ['Shock'] }); G.active = 1; S.say('P2', 'no'); await S.play(S.x('Shock', 1, 'hand')); S.eq('Rhystic Study: not paid', S.zone('hand', 0), 'Wastes'); G.active = 2; G.seq++; S.say('P1', 'yes'); await S.play(S.put('Shock', 2, 'hand')); S.eq('…paid', S.zone('hand', 0), 'Wastes'); G.active = 0; S.say('P1'); await S.play(S.put('Shock', 0, 'hand')); S.eq('…own spell', S.zone('hand', 0), 'Wastes');
// Nykthos
T({ battlefield: ['Nykthos, Shrine to Nyx', 'Glorious Anthem', 'Serra Angel'] }); G.players[0].pool = { W: 0, U: 0, B: 0, R: 0, G: 0, C: 2 }; { const m = S.mana; S.mana = false; S.say('white'); await S.act('Nykthos', 'devotion'); await S.settle(); S.eq('Nykthos: devotion to white 4', G.players[0].pool.W, 4); S.eq('…{2} paid', G.players[0].pool.C, 0); S.mana = m; }
// Gemstone Caverns
T({ hand: ['Gemstone Caverns', 'Shock'] }); G.active = 1; await openingHandPlays(0); S.eq('Gemstone Caverns: begins', S.at('Gemstone Caverns') + ' ' + JSON.stringify((S.x('Gemstone Caverns') || {}).counters) + ' ' + S.zone('exile', 0), 'P0 battlefield {"luck":1} Shock'); 

