const tr = (n, p) => LOGS.filter(l => l.startsWith(n) && /: trigger goes on the stack/.test(l) && (p == null || l.includes('(P' + p + ')'))).length;

// a spell with two qualities; near miss: only one of them
S.table({ 0: { battlefield: ['Battlegate Mimic'], hand: ['Lightning Helix', 'Lightning Bolt'] }, 1: { hand: ['Lightning Helix'] } });
S.say('P1'); await S.play('Lightning Bolt'); S.eq('only red: no', tr('Battlegate Mimic'), 0);
S.say('P1'); await S.cast('Lightning Helix'); S.eq('red and white: yes', tr('Battlegate Mimic'), 1); await S.settle(); 
// lands and spells: "play"
S.table({ 0: { battlefield: ['Nightmare Shepherd', 'The Endstone'], hand: ['Forest', 'Grizzly Bears'] } });
await S.play('Forest'); S.eq('land played', tr('The Endstone'), 1); S.eq('drew', G.players[0].z.hand.length, 2);
await S.play('Grizzly Bears'); S.eq('spell cast', tr('The Endstone'), 2);
S.put('Island', 0, 'hand'); moveInst(S.x('Island', 0, 'hand').uid, 0, 'battlefield'); await S.settle(); S.eq('a land put onto the battlefield is not played', tr('The Endstone'), 2);
// an opponent's creature spell turns the sleeping enchantment into a creature, once
S.table({ 0: { battlefield: [], hand: ['Shock', 'Grizzly Bears', 'Hill Giant'] }, 1: { battlefield: ['Opal Champion'] } });
S.say('P2'); await S.play('Shock'); S.eq('no creature spell', tr('Opal Champion'), 0);
await S.play('Grizzly Bears'); S.eq('creature spell', tr('Opal Champion'), 1); S.eq('is a knight', S.at('Opal Champion'), 'P1 battlefield 3/3');
await S.play('Hill Giant'); S.eq('not an enchantment any more', S.at('Opal Champion'), 'P1 battlefield 3/3'); S.eq('the condition is checked', tr('Opal Champion'), 1);
// from the graveyard
S.table({ 0: { battlefield: ['Devoted Grafkeeper // Departed Soulkeeper'], hand: ['Think Twice'], graveyard: ['Think Twice'] }, 1: { battlefield: ['Hill Giant'] } });
await S.play('Think Twice'); S.eq('from hand: no', tr('Devoted Grafkeeper'), 0);
S.x('Think Twice', 0, 'graveyard'); await S.castGy('Think Twice'); await S.settle(); S.eq('from graveyard: yes', tr('Devoted Grafkeeper'), 1); S.eq('giant tapped', S.at('Hill Giant'), 'P1 battlefield 3/3 tapped');
// when you cast ~ itself, or cycle it
S.table({ 0: { battlefield: [], hand: ['Drownyard Lurker', 'Drownyard Lurker'] } });
await S.cast('Drownyard Lurker'); S.eq('cast itself', tr('Drownyard Lurker'), 1); await S.settle(); S.eq('one spawn', S.zone('battlefield').split('Eldrazi Spawn').length - 1, 1);
// any player's spell: sacrifice and counter it
S.table({ 0: { battlefield: [], hand: ['Grizzly Bears'] }, 1: { battlefield: ['Hesitation'] } });
await S.play('Grizzly Bears'); S.eq('hesitation', tr('Hesitation'), 1); S.eq('gone', S.at('Hesitation'), 'P1 graveyard'); S.eq('countered', S.at('Grizzly Bears'), 'P0 graveyard');
// a spell cast from the graveyard: a phoenix in the graveyard comes back for a spell with cascade, not for another one
S.table({ 0: { battlefield: [], hand: ['Shock', 'Bloodbraid Elf'], graveyard: ['Aurora Phoenix'] } });
S.say('P1'); await S.play('Shock'); S.eq('no cascade', S.at('Aurora Phoenix'), 'P0 graveyard');
await S.play('Bloodbraid Elf'); S.eq('cascade', S.at('Aurora Phoenix'), 'P0 hand');
// playing: an opponent's nonbasic land
S.table({ 0: { battlefield: [], hand: ['Forest', 'Command Tower'] }, 1: { battlefield: ['Hidden Herd'] } });
await S.play('Forest'); S.eq('basic', tr('Hidden Herd'), 0); G.players[0].landT = null; G.landPlayed = 0; G.landsPlayed = 0; G.players.forEach(p => { p.lands = 0; p.landsPlayed = 0; });
S.table({ 0: { battlefield: [], hand: ['Command Tower'] }, 1: { battlefield: ['Hidden Herd'] } }); await S.play('Command Tower'); S.eq('nonbasic', tr('Hidden Herd'), 1); S.eq('beast', S.at('Hidden Herd'), 'P1 battlefield 3/3');
// copies are not cast
S.table({ 0: { battlefield: ['The Twelfth Doctor'], hand: ['Shock', 'Twincast'] } });
S.say('P1'); await S.cast('Shock'); S.eq('casting is not copying', tr('The Twelfth Doctor'), 0); S.say('Shock'); await S.play('Twincast'); S.eq('copied', tr('The Twelfth Doctor'), 1); S.eq('doctor grew', S.x('The Twelfth Doctor').counters['+1/+1'], 1);
// countering
S.table({ 0: { battlefield: ['Lullmage Mentor'], hand: ['Counterspell'] }, 1: { battlefield: ['Multani\'s Presence'], hand: ['Shock', 'Shock'] } });
G.active = 1; S.say('P0'); await S.cast('Shock'); S.say('Shock'); await S.cast(S.x('Counterspell')); await S.settle();
S.eq('mentor', tr('Lullmage Mentor'), 1); S.eq('presence', tr('Multani\'s Presence'), 1); S.eq('life', S.life(), '40/40/40');
S.say('P0'); await S.play('Shock'); S.eq('not countered', tr('Multani\'s Presence'), 1);
