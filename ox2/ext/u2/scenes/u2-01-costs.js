// u2: costs
const FILL = () => ({ W: 20, U: 20, B: 20, R: 20, G: 20, C: 20 }), spent = p => { const o = G.players[p].pool || FILL(); return (20 - o.C) + ['W', 'U', 'B', 'R', 'G'].map(c => c.repeat(20 - o[c])).join(''); };
const paid = async (n, ...say) => { S.say(...say); G.players.forEach(pl => { pl.pool = FILL(); }); await S.cast(n); const r = S.stack().length ? spent(0) : 'not cast'; ANSWERS.length = 0; return r; };
const go = async (n, z, ...say) => { const x = typeof n === 'string' ? S.x(n, null, z) : n; G.players[0].pool = FILL(); S.say(...say); const r = await OX.mayDo(x.uid, 0); await S.idle(); const f = findInst(x.uid); ANSWERS.length = 0; const at = (r ? f ? f.zone : 'gone' : 'no') + ' ' + spent(0); await S.settle(); return at; };
const T = (bf, more, opp) => S.table({ 0: { battlefield: bf, ...(more || {}) }, 1: { battlefield: ['Grizzly Bears'], ...(opp || {}) } });
const poor = async (bf, more, opp, fn) => { S.mana = false; T(bf, more, opp); G.players.forEach(pl => { pl.pool = null; }); try { return await fn(); } finally { S.mana = true; } };

T(['Vine Gecko'], { hand: ['Kavu Titan', 'Kavu Titan', 'Hill Giant'] });
S.eq('Vine Gecko: a spell without a kicker costs what it says', await paid('Hill Giant'), '3R'); await S.settle();
S.eq('…the first kicked spell costs {1} less', await paid('Kavu Titan', 'yes'), '2GG'); await S.settle(); S.eq('…and the Gecko grows', S.x('Vine Gecko').counters['+1/+1'], 1);
S.eq('…the second kicked spell does not', await paid(S.x('Kavu Titan', 0, 'hand'), 'yes'), '3GG'); await S.settle();
T(['Vine Gecko'], { hand: ['Kavu Titan', 'Kavu Titan'] }); S.eq('…not kicked: no reduction', await paid('Kavu Titan', 'no'), '1G'); await S.settle(); S.eq('…and the first KICKED one is still to come', await paid(S.x('Kavu Titan', 0, 'hand'), 'yes'), '2GG');
await poor(['Vine Gecko', 'Forest', 'Forest', 'Forest', 'Forest'], { hand: ['Kavu Titan'] }, {}, async () => { S.say('yes'); await S.cast('Kavu Titan'); S.ok('…four Forests are enough for the kicked Kavu Titan', !!S.x('Kavu Titan', 0, 'stack') && !!S.x('Kavu Titan').kicked, S.at('Kavu Titan')); });
await poor(['Forest', 'Forest', 'Forest', 'Forest'], { hand: ['Kavu Titan'] }, {}, async () => { await S.cast('Kavu Titan'); S.ok('…without the Gecko they are not: it is cast without', !S.x('Kavu Titan').kicked, S.at('Kavu Titan')); });

// echo for nothing
T([], { hand: ['Mogg War Marshal', 'Thick-Skinned Goblin'] }); await S.play('Thick-Skinned Goblin'); await S.play('Mogg War Marshal'); await S.turn(1); LOGS.length = 0; await S.turn(0, 'upkeep'); G.players[0].pool = null; await S.settle(); await S.to('main1'); S.eq('Thick-Skinned Goblin: echo costs {0}', S.at('Mogg War Marshal') + ' ' + !!S.x('Mogg War Marshal').echoDone, 'P0 battlefield 1/1 true');
S.mana = false; T([], { hand: ['Mogg War Marshal'] }); await S.play('Mogg War Marshal'); await S.turn(1); G.players[0].pool = null; await S.turn(0); S.eq('…without the Goblin it has to be paid', S.x('Mogg War Marshal').card.name + ' ' + findInst(S.x('Mogg War Marshal').uid).zone, 'Mogg War Marshal graveyard'); S.mana = true;

// flash for {2} more, with what else changes the price
T([], { hand: ['Oakshade Stalker // Moonlit Ambusher'] }); S.eq('Oakshade Stalker in my main phase', await paid('Oakshade Stalker'), '2G'); await S.settle();
T([], { hand: ['Oakshade Stalker // Moonlit Ambusher'] }); await S.turn(1); S.eq('…on another turn for {2} more', await paid(S.x('Oakshade Stalker', 0, 'hand')), '4G');
T([], { hand: ['Oakshade Stalker // Moonlit Ambusher'] }, { battlefield: ['Sphere of Resistance'] }); await S.turn(1); S.eq('…and what makes spells dearer counts too', await paid(S.x('Oakshade Stalker', 0, 'hand')), '5G');

// no mana cost
T([], { hand: ['Asmoranomardicadaistinaculdacar', 'Hill Giant', 'Ancestral Vision'] }); S.eq('Asmoranomardicadaistinaculdacar: not without a discard', await paid('Asmoranomardicadaistinaculdacar'), 'not cast'); S.eq('Ancestral Vision has no mana cost: it is not cast for nothing', await paid('Ancestral Vision'), 'not cast');
S.say('Hill Giant'); await chooseDiscard(0, 1, false, 'test'); ANSWERS.length = 0; G.seq++; { const r = await paid(S.x('Asmoranomardicadaistinaculdacar', 0, 'hand')); S.ok('…after a discard for {B/R}', r === '0B' || r === '0R', r); } await S.settle(); S.eq('…it is there', S.at('Asmoranomardicadaistinaculdacar'), 'P0 battlefield 3/3');

// 2 life instead of {2}
S.table({ 0: { command: [['Liesa, Shroud of Dusk', { cmdr: true }]] } }); S.eq('Liesa: the first time', await paid(S.x('Liesa', 0, 'command')), '2WWB'); await S.settle(); const l0 = G.players[0].life; S.ok('…commander tax noted', G.players[0].tax && Object.values(G.players[0].tax)[0] === 1);
{ const x = S.x('Liesa'); moveInst(x.uid, 0, 'command'); G.seq++; } S.eq('…the second time the mana is the same', await paid(S.x('Liesa', 0, 'command')), '2WWB'); S.eq('…and 2 life is paid', l0 - G.players[0].life, 2); await S.settle();
{ const x = S.x('Liesa'); moveInst(x.uid, 0, 'command'); G.players[0].life = 3; G.seq++; } S.eq('…the third time with 3 life: it can’t be', await paid(S.x('Liesa', 0, 'command')) + ' ' + G.players[0].life, 'not cast 3');
S.table({ 0: { command: [['Kemba, Kha Regent', { cmdr: true }]] } }); await S.play(S.x('Kemba', 0, 'command')); moveInst(S.x('Kemba').uid, 0, 'command'); S.eq('…another commander still pays {2} more', await paid(S.x('Kemba', 0, 'command')), '3WW');

// for each creature type, at most {5}
T(['Llanowar Elves', 'Hill Giant'], { hand: ['Valiant Changeling'] }); S.eq('Valiant Changeling: Elf, Druid, Giant', await paid('Valiant Changeling'), '2WW');
T([], { hand: ['Valiant Changeling'] }); S.eq('…nothing there', await paid('Valiant Changeling'), '5WW');
T(['Woodland Changeling'], { hand: ['Valiant Changeling'] }); S.eq('…every creature type: {5} less, not more', await paid('Valiant Changeling'), '0WW');
T(['Woodland Changeling', 'Goblin Electromancer'], { hand: ['Valiant Changeling'] }, { battlefield: ['Sphere of Resistance', 'Sphere of Resistance'] }); S.eq('…{5} less, no matter what else is owed', await paid('Valiant Changeling'), '2WW');

// kicker {X} with coloured mana only
T([], { hand: ['Emblazoned Golem'] }); S.eq('Emblazoned Golem: X = 3 with three colours', await paid('Emblazoned Golem', 3), '2WUB'); await S.settle(); S.eq('…three counters', S.x('Emblazoned Golem').counters['+1/+1'], 3);
T([], { hand: ['Emblazoned Golem'] }); await paid('Emblazoned Golem', 6); await S.settle(); S.eq('…six colours there are not', S.x('Emblazoned Golem').counters['+1/+1'] || 0, 0);
await poor(['Forest', 'Forest', 'Forest', 'Mountain'], { hand: ['Emblazoned Golem'] }, {}, async () => { S.say(2); await S.cast('Emblazoned Golem'); S.eq('…with three Forests and a Mountain X = 2 can be paid', S.x('Emblazoned Golem').xv, 2); });
await poor(['Forest', 'Forest', 'Forest', 'Forest'], { hand: ['Emblazoned Golem'] }, {}, async () => { S.say(2); await S.cast('Emblazoned Golem'); S.eq('…with four Forests it can’t', S.x('Emblazoned Golem').xv || 0, 0); });
S.ok('nothing by hand', !S.byHand().length, S.byHand());
