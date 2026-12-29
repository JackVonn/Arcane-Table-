const tr = (n, p) => LOGS.filter(l => l.startsWith(n) && /: trigger goes on the stack/.test(l) && (p == null || l.includes('(P' + p + ')'))).length;

S.table({ 0: { battlefield: ['Prodigal Pyromancer', 'Llanowar Elves', 'Elrond, Moon-Reader'] }, 1: { battlefield: ['Harsh Mentor', 'Runic Armasaur'] } });
S.say('P2'); await S.act('Prodigal Pyromancer', 0); S.eq('mentor', tr('Harsh Mentor'), 1); S.eq('armasaur', tr('Runic Armasaur'), 1); S.eq('elrond', tr('Elrond'), 1); await S.settle(); S.eq('life', S.life(), '38/40/39');
await tapForMana(S.x('Llanowar Elves'), 0); await S.idle(); S.eq('a mana ability: no', tr('Harsh Mentor'), 1);
// an ability of an artifact its controller has
S.table({ 0: { battlefield: ['Rod of Ruin', 'Prodigal Pyromancer'] }, 1: { battlefield: ['Avalanche of Sector 7'] } });
S.say('P2'); await S.act('Prodigal Pyromancer', 0); await S.settle(); S.eq('a creature: no', tr('Avalanche of Sector 7'), 0);
S.say('P2'); await S.act('Rod of Ruin', 0); await S.settle(); S.eq('an artifact: yes', tr('Avalanche of Sector 7'), 1); S.eq('life', S.life(), '39/40/38');
// a loyalty ability of a certain planeswalker
S.table({ 0: { battlefield: ['Keral Keep Disciples', ['Chandra Nalaar', { counters: { loyalty: 6 } }], ['Jace Beleren', { counters: { loyalty: 3 } }]] } });
await S.act('Jace Beleren', 0); await S.settle(); S.eq('Jace: no', tr('Keral Keep Disciples'), 0);
S.say('P1'); await S.act('Chandra Nalaar', 0); await S.settle(); S.eq('Chandra: yes', tr('Keral Keep Disciples'), 1); S.eq('life', S.life(), '40/38/39');
// without {T} in the cost
S.table({ 0: { battlefield: ['Rod of Ruin', ['Walking Ballista', { counters: { '+1/+1': 2 } }]] }, 1: { battlefield: ['Haunting Wind'] } });
S.say('P2'); await S.act('Walking Ballista', 'Remove'); await S.settle(); S.eq('ballista', tr('Haunting Wind'), 1);
S.say('P2'); await S.act('Rod of Ruin', 0); await S.settle(); S.eq('rod: once, because it became tapped', tr('Haunting Wind'), 2); S.eq('life', S.life(), '38/40/38');
// from the graveyard: an exhaust ability
S.table({ 0: { battlefield: ['Rangers\' Aetherhive', 'Prodigal Pyromancer'], graveyard: ['Afterburner Expert'] } });
S.say('P1'); await S.act('Prodigal Pyromancer', 0); await S.settle(); S.eq('no exhaust', S.at('Afterburner Expert'), 'P0 graveyard');
