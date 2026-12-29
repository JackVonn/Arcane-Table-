const hand = i => G.players[i].z.hand.length, ctr = (n, k) => ((S.x(n) || {}).counters || {})[k] || 0, gyN = i => G.players[i].z.graveyard.length, nb = (n, p) => G.players.reduce((a, q, i) => a + (p == null || p === i ? q.z.battlefield.filter(x => x.card.name.startsWith(n)).length : 0), 0);
const att = (n, host, p = 0, more = {}) => S.put(n, p, 'battlefield', { att: S.x(host).uid, ...more }), by = async (n, p, ...say) => { const x = S.put(n, p, 'hand'); S.say(...say); await S.play(x); return x; };
const end = () => { S.eq('nothing by hand', S.byHand().join(' / '), ''); S.eq('no errors', (window.__s3err || []).join(' / '), ''); S.eq('no answers left', ANSWERS.length, 0); ANSWERS.length = 0; };

// Tokens and counters that are replaced
S.table({ 0: { battlefield: ['Divine Visitation'] } }); await by('Raise the Alarm', 0); S.eq('Divine Visitation', nb('Angel', 0) + ' ' + nb('Soldier', 0), '2 0'); await by('Raise the Alarm', 1); S.eq('not for others', nb('Soldier', 1), 2);
S.table({ 0: { battlefield: ['Divine Visitation', 'Parallel Lives'] } }); await by('Raise the Alarm', 0); S.eq('with a doubler', nb('Angel', 0), 4);
S.table({ 0: { battlefield: ['Stridehangar Automaton'] } }); await by('Strike It Rich', 0); ANSWERS.length = 0; S.eq('Stridehangar: a Thopter as well', nb('Treasure', 0) + ' ' + nb('Thopter', 0), '1 1');
S.table({ 0: { battlefield: ['Holo-Engineer'] } }); await by('Raise the Alarm', 0); S.eq('Holo-Engineer', nb('Illusion', 0), 2);
S.table({ 0: { battlefield: ['Flitwing, Lyev Detective'] } }); await by('Raise the Alarm', 0, 'yes'); S.eq('Flitwing: Clues', nb('Clue', 0) + ' ' + nb('Soldier', 0), '2 0'); await by('Raise the Alarm', 0, 'no'); S.eq('Flitwing: declined', nb('Clue', 0) + ' ' + nb('Soldier', 0), '2 2');
S.table({ 0: { battlefield: ["Jinnie Fay, Jetmir's Second"] } }); await by('Raise the Alarm', 0, 'Dog'); S.eq('Jinnie Fay', nb('Dog', 0) + ' ' + nb('Soldier', 0), '2 0');
S.table({ 0: { battlefield: ['Esix, Fractal Bloom', 'Serra Angel'] } }); await by('Raise the Alarm', 0, ['Serra Angel']); S.eq('Esix: copies', nb('Serra Angel', 0), 3); await by('Raise the Alarm', 0); S.eq('Esix: only the first time', nb('Soldier', 0), 2);
S.table({ 0: { battlefield: ['Mirrormind Crown', 'Serra Angel'] } }); S.x('Mirrormind').att = S.x('Serra Angel').uid; await by('Raise the Alarm', 0, 'yes'); S.eq('Mirrormind Crown', nb('Serra Angel', 0), 3);
S.table({ 0: { battlefield: ['Bilbo, Fellow Conspirator'] } }); await by('Gingerbrute', 0); await by('Witch\'s Oven', 0); await by('Fae Offering', 0); ANSWERS.length = 0; S.ok('Bilbo table', true);
S.table({ 0: { battlefield: ['Vizier of Remedies', 'Hill Giant'] } }); G.active = 1; await by('Skinrender', 1, 'Hill Giant'); S.eq('Vizier of Remedies', ctr('Hill Giant', '-1/-1'), 2);
S.table({ 0: { battlefield: ['Aether Refinery', 'Izzet Generatorium'] } }); await by('Attune with Aether', 0); ANSWERS.length = 0; S.eq('energy: one more, then doubled', G.players[0].energy, 6);
S.table({ 0: { battlefield: ['Melira, the Living Cure'] }, 1: { battlefield: ['Phyrexian Crusader', 'Plague Stinger'] } }); await S.turn(1); await S.attack([['Phyrexian Crusader', 0]]); S.eq('Melira: one poison counter', G.players[0].poison, 1); 
S.table({ 0: { battlefield: ['Winding Constrictor'] } }); await by('Attune with Aether', 0); ANSWERS.length = 0; S.eq('Winding Constrictor: energy', G.players[0].energy, 3);
S.table({ 0: { battlefield: ['Kenessos, Priest of Thassa'] } }); const n0 = ASK.length; await by('Opt', 0); S.ok('Kenessos: scry 2', S.said(/scries 2/).length === 1, LOGS.slice(-4).join(' / '));
S.table({ 0: { battlefield: ['Eligeth, Crossroads Augur'] } }); await by('Opt', 0); S.eq('Eligeth: draw instead of scry', hand(0), 2);
S.table({ 0: { battlefield: ['The Water Crystal'] } }); await by('Mind Sculpt', 0, 'P1'); S.eq('The Water Crystal: seven and four more', gyN(1), 11);
S.table({ 0: { battlefield: ['Twinning Staff'], hand: ['Shock'] } }); S.say('P1'); await S.cast('Shock'); { const x = S.put('Twincast', 0, 'hand'); S.say('Shock', 'no', 'no'); await S.cast(x); } await S.settle(); ANSWERS.length = 0; S.eq('Twinning Staff: two copies', S.life(), '40/34/40');
S.table({ 1: { battlefield: ['Stranglehold'] } }); await by('Time Warp', 0, 'P0'); await S.to('upkeep'); S.eq('Stranglehold: no extra turn', G.active, 1); S.table({}); await by('Time Warp', 0, 'P0'); await S.to('upkeep'); S.eq('without it', G.active, 0);
S.table({ 0: { battlefield: ['Guile'], hand: ['Counterspell'] }, 1: {} }); { const x = S.put('Hill Giant', 1, 'hand'); G.active = 1; await S.cast(x); S.say('Hill Giant', ['Hill Giant']); await S.cast('Counterspell'); await S.settle(); ANSWERS.length = 0; S.eq('Guile: the spell is cast for free', S.at('Hill Giant'), 'P0 battlefield 3/3'); }
S.table({ 0: { battlefield: ['Topography Tracker', 'Merfolk Branchwalker'], library: ['Forest', 'Island'] } }); { const x = S.put('Merfolk Branchwalker', 0, 'hand'); await S.play(x); S.eq('Topography Tracker: explores twice', hand(0), 2); }
S.table({ 0: { battlefield: ['Aven Mindcensor'] } }); G.active = 1; { S.put('Serra Angel', 1, 'library'); await by('Diabolic Tutor', 1); S.eq('Aven Mindcensor: only the top four', S.zone('hand', 1), 'Wastes'); ANSWERS.length = 0; }
S.table({ 0: { battlefield: ["Krark's Thumb"] } }); { let w = 0; const r = Math.random; Math.random = () => (w++ % 2 ? 0.1 : 0.9); S.eq("Krark's Thumb", OX.s3.coin(0), true); w = 0; S.eq('not for others', OX.s3.coin(1), false); Math.random = r; }
S.table({ 0: { battlefield: ['Wyll, Blade of Frontiers'] } }); { const l = [0.05, 0.95], r = Math.random; let k = 0; Math.random = () => l[k++ % 2]; S.eq('Wyll: the lower one is ignored', OX.s3.roll(0, 1, 20).join(), '20'); k = 0; S.eq('not for others', OX.s3.roll(1, 1, 20).join(), '2'); Math.random = r; }
end();
