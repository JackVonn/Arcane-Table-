
const T = (a, b, o) => S.table({ 0: a || {}, 1: b || {} }, o), noMana = () => G.players.forEach(p => { p.pool = { W: 0, U: 0, B: 0, R: 0, G: 0, C: 0 }; p.rpool = null; });
// Force of Negation on another player's turn: a blue card instead of the mana, and nothing asked again as it resolves
T({ hand: ['Force of Negation', 'Opt', 'Shock'] }, { hand: ['Divination'] }); await S.turn(1); S.mana = false; noMana(); G.players[1].pool.U = 3; await S.cast(S.x('Divination', 1, 'hand')); { const n = ASK.length; S.say(1); const x = S.x('Force of Negation', 0, 'hand'); await S.cast(x); ANSWERS.length = 0; await S.settle(); S.eq('Force of Negation for free', [S.at('Force of Negation'), S.at('Divination'), S.at('Opt'), S.zone('hand', 0)].join(' / '), 'P0 graveyard / P1 exile / P0 exile / Shock'); S.log = ASK.slice(n).join('\n'); } S.mana = true;
self1 = S.log + '\n' + LOGS.slice(-8).join('\n');
T({ hand: ['Force of Negation', 'Opt', 'Shock'] }); S.eq('…not on your own turn', altCosts(REAL['Force of Negation'], 0, 'hand').filter(a => /exile/i.test(JSON.stringify(a)) && a.ok !== false).length, 0);
// Braids: they refuse
T({ battlefield: ['Braids, Arisen Nightmare', 'Sol Ring'] }, { battlefield: ['Mind Stone', 'Forest'] }); S.say('yes', 'Sol Ring', 'no'); await S.to('end'); S.eq('Braids: P1 refuses, P2 has nothing', S.life() + ' ' + S.zone('hand', 0).split(',').length, '40/38/38 2');
T({ battlefield: ['Braids, Arisen Nightmare', 'Sol Ring'] }, { battlefield: ['Mind Stone', 'Forest'] }); S.say('no'); await S.to('end'); S.eq('…you refuse', S.life() + ' ' + S.zone('hand', 0), '40/40/40 ');
T({ battlefield: ['Braids, Arisen Nightmare', 'Sol Ring'] }, { battlefield: ['Mind Stone'] }); S.put('Mind Stone', 2); S.say('yes', 'Sol Ring', 'yes', 'no'); await S.to('end'); S.eq('…each one for itself', S.life() + ' ' + S.at(S.x('Mind Stone', 2)) + ' ' + S.zone('hand', 0), '40/40/38 P2 battlefield Wastes');
// Kindred Discovery
T({ battlefield: [['Kindred Discovery', { chosen: 'Elf' }], 'Llanowar Elves', 'Hill Giant'], hand: ['Elvish Mystic', 'Grizzly Bears'] }); await S.play('Elvish Mystic'); S.eq('Kindred Discovery: enters', S.zone('hand', 0), 'Grizzly Bears, Wastes'); await S.play('Grizzly Bears'); S.eq('…another type', S.zone('hand', 0), 'Wastes'); await S.attack([['Llanowar Elves', 1], ['Hill Giant', 1]]); S.eq('…attacks', S.zone('hand', 0), 'Wastes, Wastes');
// Urza's Incubator
T({ battlefield: [["Urza's Incubator", { chosen: 'Giant' }]] }); S.eq("Urza's Incubator", JSON.stringify([costShown(REAL['Hill Giant'], 0).now, costShown(REAL['Grizzly Bears'], 0), (costShown(REAL['Hill Giant'], 1) || {}).now]), '["{1}{R}",null,"{1}{R}"]');
// Anger
T({ battlefield: ['Mountain', 'Hill Giant'], graveyard: ['Anger'] }, { battlefield: ['Grizzly Bears'] }); S.eq('Anger in the graveyard', S.kw('Hill Giant') + '|' + S.kw('Grizzly Bears'), 'haste|'); T({ battlefield: ['Forest', 'Hill Giant'], graveyard: ['Anger'] }); S.eq('…no Mountain', S.kw('Hill Giant'), ''); T({ battlefield: ['Mountain', 'Hill Giant', 'Anger'] }); S.eq('…on the battlefield', S.kw('Hill Giant'), '');
// Utopia Sprawl
T({ battlefield: ['Forest', 'Forest'], hand: ['Utopia Sprawl'] }); S.say('Forest', 'red'); await S.play('Utopia Sprawl'); { const f = findInst(S.x('Utopia Sprawl').att).x; noMana(); await tapForMana(f, 0); await S.settle(); S.eq('Utopia Sprawl', JSON.stringify(G.players[0].pool), '{"W":0,"U":0,"B":0,"R":1,"G":1,"C":0}'); }
// Goldspan Dragon
T({ battlefield: ['Goldspan Dragon'] }); await runProgram(effectProgram('Create a Treasure token.'), { p: 0, src: S.x('Goldspan Dragon'), srcUid: S.x('Goldspan Dragon').uid, name: 'T', x: 0, tg: [] }); noMana(); { const t = S.x('Treasure'); S.eq('Goldspan: Treasures', [...new Set(manaNow(t).flatMap(a => a.opts))].join(','), 'W,U,B,R,G,WW,UU,BB,RR,GG'); S.say('{R}{R}'); await tapForMana(t, 0); await S.settle(); S.eq('…two red', G.players[0].pool.R + ' ' + S.at('Treasure'), '2 gone'); }
// Inventors' Fair
T({ battlefield: ["Inventors' Fair", 'Sol Ring', 'Mind Stone'] }); S.eq("Inventors' Fair with two artifacts", await S.act("Inventors' Fair", 'Search').then(async r => { await S.settle(); return S.at("Inventors' Fair"); }), 'P0 battlefield'); await S.turn(0, 'main1'); S.eq('…no life', G.players[0].life, 40);
// Port Town
T({ hand: ['Port Town', 'Plains'] }); await S.play('Port Town'); S.eq('Port Town: shown', S.at('Port Town'), 'P0 battlefield');
// Rakdos Charm
T({ hand: ['Rakdos Charm'], battlefield: ['Hill Giant'] }, { battlefield: ['Hill Giant', 'Grizzly Bears'] }); S.say(2); await S.play('Rakdos Charm'); S.eq('Rakdos Charm: creatures', S.life(), '39/38/40'); T({ hand: ['Rakdos Charm'] }, { graveyard: ['Opt', 'Shock'] }); S.say(0, 'P1'); await S.play('Rakdos Charm'); S.eq('…a graveyard', S.zone('graveyard', 1) + '|' + S.zone('exile', 1), '|Opt, Shock');
// Dovin's Veto
T({ hand: ["Dovin's Veto"] }, { hand: ['Opt', 'Counterspell'] }); G.active = 1; await S.cast(S.x('Opt', 1)); S.say('Opt'); await S.cast(S.x("Dovin's Veto", 0)); S.say("Dovin's Veto"); await S.cast(S.x('Counterspell', 1)); await S.settle(); S.eq("Dovin's Veto", S.at('Opt') + ' ' + S.zone('library', 1).split(',').length, 'P1 graveyard 30');
// Snap
T({ hand: ['Snap'], battlefield: [['Island', { tapped: true }], ['Forest', { tapped: true }], ['Swamp', { tapped: true }]] }, { battlefield: ['Hill Giant'] }); S.say('Hill Giant', ['Island', 'Forest']); await S.play('Snap'); S.eq('Snap', [S.at('Hill Giant'), S.at('Island'), S.at('Forest'), S.at('Swamp')].join('/'), 'P1 hand/P0 battlefield/P0 battlefield/P0 battlefield tapped');
// Dawn's Truce without the gift
T({ hand: ["Dawn's Truce"], battlefield: ['Hill Giant'] }); S.say('no'); await S.play("Dawn's Truce"); S.eq("Dawn's Truce, no gift", S.kw('Hill Giant') + ' ' + S.zone('hand', 1), 'hexproof '); await S.turn(1); S.eq('…ends', S.kw('Hill Giant'), '');
