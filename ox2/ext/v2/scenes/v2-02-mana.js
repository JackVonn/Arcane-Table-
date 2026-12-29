// Mana abilities that do not begin with "Add": no stack, and Bloom Tender pays by itself
const pool = () => Object.entries(G.players[0].pool || {}).filter(e => e[1]).map(e => e[0] + e[1]).join(' ') + (G.players[0].rpool || []).map(e => e.c).join('');
S.mana = false; const none = () => { G.players[0].pool = null; G.seq++; };
S.table({ 0: { battlefield: ['Bloom Tender', 'Hill Giant', 'Storm Crow'], hand: ['Lightning Bolt'] } }); none();
S.eq('Bloom Tender: one mana of each colour of my permanents', manaNow(S.x('Bloom Tender')).map(a => a.opts.join('/')).join(' | '), 'URG');
S.eq('Bloom Tender has no ability that uses the stack', usableAbilities(S.x('Bloom Tender'), 0).filter(a => !a.mana).length, 0);
{ const x = S.x('Bloom Tender'); G.players[0].pool = {}; await activate(findInst(x.uid), abilitiesOf(x.card)[0]); S.eq('Bloom Tender: its printed ability gives the mana at once, without the stack', stackItems().length + ' ' + ['U', 'R', 'G', 'W', 'B'].map(c => G.players[0].pool[c] || 0).join('') + ' ' + !!x.tapped, '0 11100 true'); x.tapped = false; none(); }
S.say('P1'); await S.play('Lightning Bolt'); S.eq('Bloom Tender pays for Lightning Bolt', S.life(), '40/37/40'); S.eq('what is left floats', pool(), 'U1 G1');
S.table({ 0: { battlefield: ['Faeburrow Elder', 'Island'] } }); none(); await tapForMana(S.x('Faeburrow Elder'), 0); S.eq('Faeburrow Elder', pool(), 'W1 G1');
S.table({ 0: { battlefield: ['Nykthos, Shrine to Nyx', 'Forest', 'Forest', 'Leatherback Baloth'] } }); none(); S.say('{G}'); await S.act('Nykthos', 'Choose a color'); S.eq('Nykthos: nothing on the stack', S.stack().length, 0); S.eq('Nykthos: devotion to green', pool(), 'G3'); S.eq('Nykthos: {2} was paid', S.zone('battlefield') && G.players[0].z.battlefield.filter(x => x.tapped).length, 3);
S.table({ 0: { battlefield: ['Metalworker'], hand: ['Sol Ring', 'Ornithopter', 'Shock'] } }); none(); S.say(['Sol Ring', 'Ornithopter']); await S.act('Metalworker', 0); S.eq('Metalworker: no stack', S.stack().length, 0); S.eq('Metalworker: two artifacts shown', pool(), 'C4');
S.table({ 0: { battlefield: [['Astral Cornucopia', { counters: { charge: 3 } }]] } }); none(); S.say('{R}'); await S.act('Astral Cornucopia', 0); S.eq('Astral Cornucopia: three red', pool(), 'R3');
S.table({ 0: { battlefield: [['Three Tree City', { chosen: 'Bear' }], 'Grizzly Bears', 'Runeclaw Bear', 'Hill Giant', 'Forest', 'Forest'] } }); none(); S.say('{U}'); await S.act('Three Tree City', 'Choose a color'); S.eq('Three Tree City: Bears only', pool(), 'U2');
S.mana = true; S.eq('nothing by hand', S.byHand().join(' / '), '');
