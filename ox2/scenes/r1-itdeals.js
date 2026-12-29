// "Whenever another creature …, it deals damage": the creature does it, with its own power
const T = (l, o) => S.table({ 0: { battlefield: l, ...(o || {}) }, 1: { battlefield: ['Hill Giant', 'Air Elemental'] } });
T(['Warstorm Surge']); S.say('P1'); await S.play('Serra Angel'); S.eq('Warstorm Surge: the Angel hits for four', G.players[1].life, 36);
T(['Warstorm Surge']); S.say('Air Elemental'); await S.play('Typhoid Rats'); S.eq('Warstorm Surge: a deathtouch creature kills what it hits', S.at('Air Elemental'), 'P1 graveyard');
T(['Stalking Vengeance', 'Serra Angel']); S.say('P1'); toGrave(S.x('Serra Angel')); checkState(); await S.settle(); S.eq('Stalking Vengeance: the dead Angel hits for four', G.players[1].life, 36);
T(["Be'lakor, the Dark Master"], { library: ['Opt', 'Opt', 'Opt', 'Opt'] }); S.say('P1'); await S.play('Rakdos Cackler', {}); S.ok("Be'lakor and no Demon", G.players[1].life === 40, G.players[1].life);
T(['Champion of the Path']); await S.play('Air Elemental'); S.eq('Champion of the Path: each opponent takes four', G.players[1].life + '/' + G.players[2].life, '36/36');
T(['Dragon Tempest']); S.say('P1'); await S.play('Shivan Dragon'); S.eq('Dragon Tempest: one Dragon, one damage', G.players[1].life, 39);
T(['Grizzly Bears', 'Fiendlash']); S.x('Fiendlash').att = S.x('Grizzly Bears').uid; S.say('Grizzly Bears', 'P1'); { const p0 = pt(S.x('Grizzly Bears'), 0); await S.play('Gut Shot'); S.ok('Fiendlash: the creature that was hurt hits back', G.players[1].life === 40 - p0[0], G.players[1].life + ' for ' + p0.join('/')); }
T(['Rose Room Treasurer', 'Grizzly Bears']); await S.play('Hill Giant'); S.eq('Rose Room Treasurer, first time: a Treasure and nothing else', G.players[0].z.battlefield.filter(x => x.token).length + ' ' + S.said(/trigger goes on the stack/).length, '1 1');
T(['Rose Room Treasurer']); await S.play('Hill Giant'); await S.play('Hill Giant'); S.say('yes', 3, 'P1'); await S.play('Hill Giant'); S.eq('Rose Room Treasurer, third time: pay three, three damage', G.players[0].z.battlefield.filter(x => x.token).length + ' ' + G.players[1].life, '2 37');
