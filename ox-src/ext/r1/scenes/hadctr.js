// "if it had counters on it": a creature that died, with the counters it had
const T = l => S.table({ 0: { battlefield: l, library: ['Forest', 'Forest', 'Forest', 'Forest'] }, 1: { battlefield: ['Hill Giant', 'Air Elemental'] } });
const kill = async (n, ...say) => { S.say(n, ...say); await S.play('Murder'); };
T(['Reluctant Role Model', 'Grizzly Bears', 'Serra Angel']); S.x('Grizzly Bears').counters = { '+1/+1': 2 }; await kill('Grizzly Bears', 'Serra Angel'); S.eq('Reluctant Role Model', S.at('Serra Angel'), 'P0 battlefield 6/6');
T(['Resourceful Defense', 'Grizzly Bears', 'Serra Angel']); S.x('Grizzly Bears').counters = { '+1/+1': 2 }; await kill('Grizzly Bears', 'Serra Angel'); S.eq('Resourceful Defense', S.at('Serra Angel'), 'P0 battlefield 6/6');
T(['Serra Angel']); S.put('Iron Apprentice').counters = { '+1/+1': 3 }; await kill('Iron Apprentice', 'Serra Angel'); S.eq('Iron Apprentice', S.at('Serra Angel'), 'P0 battlefield 7/7');
T(['Host of the Hereafter', 'Grizzly Bears', 'Serra Angel']); S.x('Host of the Hereafter').counters = {}; S.x('Grizzly Bears').counters = { '+1/+1': 1 }; await kill('Grizzly Bears', 'Serra Angel'); S.eq('Host of the Hereafter', S.at('Serra Angel'), 'P0 battlefield 5/5');
T(['Blowfly Infestation', 'Grizzly Bears']); S.x('Hill Giant', 1).counters = { '-1/-1': 1 }; S.say('Hill Giant', 'Air Elemental'); await S.play('Murder'); S.eq('Blowfly Infestation', S.at('Air Elemental'), 'P1 battlefield 3/3');
T(['Yuna, Grand Summoner', 'Grizzly Bears', 'Serra Angel']); S.x('Grizzly Bears').counters = { '+1/+1': 2 }; await kill('Grizzly Bears', 'Serra Angel', 'yes'); S.eq('Yuna, Grand Summoner', S.at('Serra Angel'), 'P0 battlefield 6/6');
T(['Reluctant Role Model', 'Grizzly Bears', 'Serra Angel']); await kill('Grizzly Bears', 'Serra Angel'); S.eq('Reluctant Role Model: no counters, nothing', S.at('Serra Angel'), 'P0 battlefield 4/4');
