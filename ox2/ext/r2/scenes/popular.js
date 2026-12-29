const lf = p => +S.life().split('/')[p], cnt = (z, p) => G.players[p].z[z].length, trg = n => LOGS.filter(l => l.startsWith(n) && /trigger goes on the stack/.test(l)).length;
// "copy that ability"
S.table({ 0: { battlefield: ['Rings of Brighthearth', 'Prodigal Pyromancer', 'Island', 'Island'] } });
S.say('P1', 'yes', 'no'); await S.act('Prodigal Pyromancer', 0); await S.settle(); S.eq('Rings: two damage', lf(1), 38); S.eq('Rings: nothing by hand', S.byHand().length, 0);
S.table({ 0: { battlefield: ['Prodigal Pyromancer', ["Illusionist's Bracers"]] } }); S.x("Illusionist's Bracers").att = S.x('Prodigal Pyromancer').uid; G.seq++;
S.say('P1', 'no'); await S.act('Prodigal Pyromancer', 0); await S.settle(); S.eq('Bracers: two damage', lf(1), 38);
S.table({ 0: { battlefield: ['Llanowar Elves', ["Illusionist's Bracers"]] } }); S.x("Illusionist's Bracers").att = S.x('Llanowar Elves').uid; G.seq++;
await tapForMana(S.x('Llanowar Elves'), 0); await S.settle(); S.eq('Bracers: not for a mana ability', trg("Illusionist's Bracers"), 0);
S.table({ 0: { battlefield: ['Kurkesh, Onakke Ancient', 'Rod of Ruin'] } }); S.say('P1', 'yes', 'no'); await S.act('Rod of Ruin', 0); await S.settle(); S.eq('Kurkesh: two damage', lf(1), 38);
// Verrak: that much life again
S.table({ 0: { battlefield: ['Verrak, Warped Sengir', 'Erebos, God of the Dead', 'Prodigal Pyromancer'] } });
S.say('yes'); await S.act("Erebos, God of the Dead", 0); await S.settle(); S.eq('Verrak: 2 + 2 life', lf(0), 36); S.eq('Verrak: two cards', cnt('hand', 0), 2);
S.say('P1'); await S.act('Prodigal Pyromancer', 0); await S.settle(); S.eq('Verrak: no life paid, no copy', lf(1), 39);
// Ashnod: something was sacrificed
S.table({ 0: { battlefield: ['Ashnod the Uncaring', 'Bloodtracker', 'Viscera Seer', 'Hill Giant', 'Mogg Fanatic'] } });
S.say('P1', 'yes', 'no'); await S.act('Mogg Fanatic', 0); await S.settle(); S.eq('Ashnod: the Fanatic itself', lf(1), 38);
// Unbound Flourishing
S.table({ 0: { battlefield: ['Unbound Flourishing'], hand: ['Blaze', 'Endless One'] } });
S.say(3); await S.play('Endless One'); await S.settle(); S.eq('Flourishing: X is doubled', S.at('Endless One'), 'P0 battlefield 6/6');
S.say(2, 'P1', 'no'); await S.play('Blaze'); await S.settle(); S.eq('Flourishing: Blaze is copied', lf(1), 36);
S.table({ 0: { battlefield: ['Unbound Flourishing', 'Prodigal Pyromancer', 'Crypt Rats'] } });
S.say('P1'); await S.act('Prodigal Pyromancer', 0); await S.settle(); S.eq('Flourishing: no X, no copy', lf(1), 39);
S.table({ 0: { battlefield: ['Unbound Flourishing', 'Crypt Rats'] } }); S.say(1); await S.act('Crypt Rats', 0); await S.settle(); S.eq('Flourishing: an ability with X', lf(1), 38);
// Fated Firepower
S.table({ 0: { battlefield: [['Fated Firepower', { counters: { fire: 2 } }], 'Prodigal Pyromancer'] }, 1: { battlefield: ['Craw Wurm'] } });
S.say('P1'); await S.act('Prodigal Pyromancer', 0); await S.settle(); S.eq('Firepower: 1 + 2', lf(1), 37);
S.x('Prodigal Pyromancer').tapped = false; S.say('P0'); await S.act('Prodigal Pyromancer', 0); await S.settle(); S.eq('Firepower: not to you', lf(0), 39);
