
// Damage that is replaced, prevented or sent to somebody else
const att = (n, host, p = 0, more = {}) => S.put(n, p, 'battlefield', { att: S.x(host).uid, ...more }), hand = i => G.players[i].z.hand.length, ctr = (n, k) => (S.x(n).counters || {})[k] || 0;
const shock = async (who, p = 1, card = 'Shock') => { const x = S.put(card, p, 'hand'); S.say(who); await S.play(x); };

S.table({ 0: { battlefield: ['Grizzly Bears'] }, 1: { battlefield: ['Hill Giant'] } }); att('Pariah', 'Hill Giant'); await shock('P0'); S.eq('Pariah: you take nothing', S.life(), '40/40/40'); S.eq('Pariah: the giant takes it', S.x('Hill Giant').dmg, 2);
await shock('P2'); S.eq('Pariah: not for another player', S.life(), '40/40/38'); await S.turn(1); await S.attack([['Hill Giant', 0]]); S.eq('Pariah: combat damage too', S.life() + ' ' + S.at('Hill Giant'), '40/40/38 P1 graveyard');
await shock('P0'); S.eq('Pariah: over when it is gone', S.life(), '38/40/38');

S.table({ 0: { battlefield: ["Urza's Armor"] }, 1: { battlefield: ['Grizzly Bears'] } }); await shock('P0'); S.eq("Urza's Armor", S.life(), '39/40/40'); S.put('Furnace of Rath', 2); await shock('P0'); S.eq('prevent 1, then double: the better order for the one it hits', S.life(), '37/40/40'); await shock('P1', 1); S.eq('not for others', S.life(), '37/36/40');

S.table({ 0: { battlefield: [['Polukranos, Unchained', { counters: { '+1/+1': 6 } }], 'Phytohydra', ['Anti-Venom, Horrifying Healer', {}]] }, 1: { battlefield: ['Hill Giant', 'Grizzly Bears'] } });
await shock('Polukranos'); S.eq('Polukranos', ctr('Polukranos', '+1/+1') + ' ' + (S.x('Polukranos').dmg || 0), '4 0'); await shock('Phytohydra'); S.eq('Phytohydra grows', S.at('Phytohydra'), 'P0 battlefield 3/3'); await shock('Anti-Venom'); S.eq('Anti-Venom grows', ctr('Anti-Venom', '+1/+1'), 2);
await S.turn(1); await S.attack([['Hill Giant', 0], ['Grizzly Bears', 0]], [['Polukranos', 'Hill Giant'], ['Phytohydra', 'Grizzly Bears']]); S.eq('Polukranos in combat', ctr('Polukranos', '+1/+1') + ' ' + (S.x('Polukranos').dmg || 0), '1 0'); S.eq('Phytohydra in combat', S.at('Phytohydra'), 'P0 battlefield 5/5');

S.table({ 0: { battlefield: ['Nine Lives', 'Purity'] }, 1: { battlefield: ['Hill Giant', 'Grizzly Bears'] } }); await S.turn(1); await S.attack([['Hill Giant', 0], ['Grizzly Bears', 0]]); S.eq('Nine Lives: one counter for each source', ctr('Nine Lives', 'incarnation') + ' ' + S.life(), '2 40/40/40');
S.table({ 0: { battlefield: ['Purity'] }, 1: { battlefield: ['Grizzly Bears'] } }); await shock('P0'); S.eq('Purity: life instead', S.life(), '42/40/40'); await S.turn(1); await S.attack([['Grizzly Bears', 0]]); S.eq('Purity: not combat damage', S.life(), '40/40/40');

S.table({ 0: { battlefield: ['Swans of Bryn Argoll'] } }); { const h = hand(1); await shock('Swans'); S.eq('Swans: the one who dealt it draws', hand(1) - h + ' ' + hand(0), '2 0'); }
S.table({ 0: { battlefield: ['Worship', 'Grizzly Bears'] } }); G.players[0].life = 3; await shock('P0', 1, 'Explosive Impact'); S.eq('Worship', S.life(), '1/40/40'); await shock('P0'); S.eq('Worship at 1', S.life(), '1/40/40'); S.ok('still in the game', !G.players[0].lost); await S.kill('Grizzly Bears'); await shock('P0'); S.ok('Worship without a creature', G.players[0].lost);
S.table({ 0: { battlefield: ['Elderscale Wurm'] } }); G.players[0].life = 9; await shock('P0', 1, 'Explosive Impact'); S.eq('Elderscale Wurm', S.life(), '7/40/40'); G.players[0].life = 6; checkState(); await shock('P0'); S.eq('Elderscale Wurm below 7', S.life(), '4/40/40');

S.table({ 0: { battlefield: [['Harsh Judgment', { chosenCol: 'red' }]] } }); await shock('P0'); S.eq('Harsh Judgment', S.life(), '40/38/40');
S.table({ 0: { battlefield: ["Urza's Armor"] }, 1: { battlefield: ['Excruciator'] } }); await S.turn(1); await S.attack([['Excruciator', 0]]); S.eq("Excruciator can't be prevented", S.life(), '33/40/40');
S.table({ 0: { battlefield: ['Phyrexian Vindicator'] }, 1: { battlefield: ['Hill Giant'] } }); S.say('Phyrexian Vindicator', 'P1'); await S.play(S.put('Shock', 1, 'hand')); S.eq('Phyrexian Vindicator hits back', S.life() + ' ' + (S.x('Phyrexian Vindicator').dmg || 0), '40/38/40 0');
S.table({ 0: { battlefield: ['Angel of Suffering'] } }); await shock('P0'); S.eq('Angel of Suffering', S.life() + ' ' + G.players[0].z.graveyard.length, '40/40/40 4');
S.table({ 0: { battlefield: ['Martyrs of Korlis'] }, 1: { battlefield: ['Ornithopter', 'Grizzly Bears', 'Phyrexian Walker', 'Juggernaut'] } }); await S.turn(1); await S.attack([['Juggernaut', 0], ['Grizzly Bears', 0]]); S.eq('Martyrs of Korlis: artifacts only', S.life() + ' ' + S.at('Martyrs'), '38/40/40 P0 battlefield 1/6');
S.table({ 1: { battlefield: ['Hill Giant'] } }); att('Treacherous Link', 'Hill Giant'); await shock('Hill Giant', 2); S.eq('Treacherous Link', S.life() + ' ' + (S.x('Hill Giant').dmg || 0), '40/38/40 0');
S.table({ 0: { battlefield: ['Ojer Axonil, Deepest Might // Temple of Power'] } }); await shock('P1', 0); S.eq('Ojer Axonil', S.life(), '40/36/40'); await shock('P1', 2); S.eq('Ojer Axonil: only your sources', S.life(), '40/34/40');
S.table({ 0: { battlefield: ['Divine Presence'] }, 1: { battlefield: [['Colossal Dreadmaw', {}]] } }); await shock('P0', 1, 'Explosive Impact'); S.eq('Divine Presence', S.life(), '37/40/40'); await shock('P0'); S.eq('Divine Presence: less than 4 stays', S.life(), '35/40/40');
S.table({ 0: { battlefield: [["Gideon's Intervention", { chosenName: 'Shock' }]] } }); await shock('P0'); S.eq("Gideon's Intervention", S.life(), '40/40/40'); await shock('P0', 1, 'Explosive Impact'); S.eq('another name', S.life(), '35/40/40');
S.table({ 2: { battlefield: ['Crumbling Sanctuary'] } }); await shock('P0'); S.eq('Crumbling Sanctuary', S.life() + ' ' + G.players[0].z.exile.length, '40/40/40 2');
S.table({ 0: { battlefield: ['Hostility'] } }); await shock('P1', 0); S.eq('Hostility', S.life() + ' ' + S.zone('battlefield'), '40/40/40 Hostility, Elemental Shaman, Elemental Shaman');
S.table({ 0: { battlefield: ['Furnace of Rath', 'Hill Giant'] }, 1: { battlefield: [['Jace Beleren', { counters: { loyalty: 9 } }]] } }); await S.to('attack'); await toggleAttack(S.x('Hill Giant'), 0, 'pw:' + S.x('Jace Beleren').uid); await S.to('main2'); S.eq('double damage to a planeswalker in combat', ctr('Jace Beleren', 'loyalty'), 3);
S.table({ 0: { battlefield: ['Goblin Furrier', 'Wall of Shadows'] }, 1: { battlefield: ['Boreal Druid', 'Grizzly Bears'] } }); await S.turn(1); await S.attack([['Boreal Druid', 0], ['Grizzly Bears', 0]], [['Goblin Furrier', 'Boreal Druid'], ['Wall of Shadows', 'Grizzly Bears']]); S.eq('Goblin Furrier spares snow creatures', S.at('Boreal Druid'), 'P1 battlefield 1/1 tapped'); S.eq('Wall of Shadows', S.at('Wall of Shadows') + ' ' + (S.x('Wall of Shadows').dmg || 0), 'P0 battlefield 0/1 0');
S.table({ 0: { battlefield: ['Temple Altisaur', 'Colossal Dreadmaw'] } }); await shock('Colossal', 1, 'Lightning Bolt'); S.eq('Temple Altisaur: all but 1', S.x('Colossal').dmg, 1); await shock('Temple', 1, 'Lightning Bolt'); S.eq('not itself', S.x('Temple').dmg, 3);
S.eq('nothing by hand', S.byHand().join(' / '), ''); S.eq('no errors', (window.__s3err || []).join(' / '), '');
