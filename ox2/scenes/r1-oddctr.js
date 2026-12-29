// counters other than +1/+1 and -1/-1 change the size too
const T = (l, o, l1) => S.table({ 0: { battlefield: l, library: ['Forest', 'Shock', 'Forest', 'Forest', 'Forest'], ...(o || {}) }, 1: { battlefield: l1 || ['Hill Giant', 'Air Elemental'], library: ['Forest', 'Forest', 'Forest', 'Forest'] } });
T(['Armor Thrull', 'Serra Angel']); S.say('Serra Angel'); await S.act('Armor Thrull', 0); await S.settle(); S.eq('Armor Thrull', S.at('Serra Angel'), 'P0 battlefield 5/6');
T(['Necropolis'], { graveyard: ['Craw Wurm'] }); await S.act('Necropolis', 0); await S.settle(); S.eq('Necropolis: six +0/+1 counters', S.at('Necropolis'), 'P0 battlefield 0/7');
T(['Serra Angel']); { S.x('Serra Angel').counters = { '-0/-2': 2 }; checkState(); await S.settle(); S.eq('-0/-2 counters kill', S.at('Serra Angel'), 'P0 graveyard'); }
T([]); S.say('Hill Giant', 'Air Elemental'); { S.put('Forest'); await S.play('Contagion'); S.log && 0; S.ok('Contagion: -2/-1 counters', /P1 battlefield 1\/2|P1 battlefield -1\/1|P1 battlefield 2\/3/.test(S.at('Hill Giant') + S.at('Air Elemental')), S.at('Hill Giant') + ' ' + S.at('Air Elemental')); }
