const tr = (n, p) => LOGS.filter(l => l.startsWith(n) && /: trigger goes on the stack/.test(l) && (p == null || l.includes('(P' + p + ')'))).length;

const bf = l => ({ battlefield: l });
S.table({ 0: { battlefield: ['Nicanzil, Current Conductor', 'Jadelight Ranger'].slice(0, 1), hand: ['Merfolk Branchwalker', 'Merfolk Branchwalker'], library: ['Forest', 'Shock'] } });
await S.play('Merfolk Branchwalker'); S.eq('explored a land', tr('Nicanzil'), 1); S.eq('no counter', S.x('Nicanzil').counters['+1/+1'] || 0, 0); await S.play(S.x('Merfolk Branchwalker', 0, 'hand')); S.eq('explored a nonland card', S.x('Nicanzil').counters['+1/+1'], 1);
// evolve, training, mentor
S.table({ 0: { battlefield: ['Watchful Radstag'], hand: ['Hill Giant', 'Llanowar Elves'] } }); await S.play('Llanowar Elves'); S.eq('smaller: no', S.said(/Radstag.*create a token/).length, 0); await S.play('Hill Giant'); S.eq('evolves', S.said(/Radstag.*trigger goes.*create a token/).length, 1); S.eq('a copy', S.zone('battlefield').split('Watchful Radstag').length - 1, 2);
S.table({ 0: bf(['Savior of Ollenbock', 'Hill Giant', 'Llanowar Elves']) }); await S.attack([['Savior of Ollenbock', 1], ['Hill Giant', 1]]); S.eq('trains', S.said(/Savior of Ollenbock.*exile up to one/).length > 0, true);
S.table({ 0: bf(['Aegis of the Legion', 'Hammer Dropper', 'Grizzly Bears']) }); { S.x('Aegis').att = S.x('Hammer Dropper').uid; checkState(); S.say('Grizzly Bears'); await S.attack([['Hammer Dropper', 1], ['Grizzly Bears', 1]]); S.ok('mentors', tr('Hammer Dropper') > 0 && S.x('Grizzly Bears').counters.shield === tr('Hammer Dropper'), S.x('Grizzly Bears').counters.shield); }
// exploit
S.table({ 0: { battlefield: ['Skull Skaab', 'Llanowar Elves'], hand: ['Sidisi\'s Faithful'] } }); S.say('Skull Skaab', 'yes', 'Llanowar Elves'); await S.play('Sidisi\'s Faithful'); S.eq('exploited a nontoken creature', tr('Skull Skaab'), 1);
// crew, saddle
S.table({ 0: bf(['Mobilizer Mech', 'Veteran Motorist', 'Smuggler\'s Copter']) }); await S.act('Mobilizer Mech', 'crew'); await S.settle(); S.eq('crewed', tr('Mobilizer Mech'), 1); S.eq('crews', tr('Veteran Motorist'), 1);
// foretell, plot
S.table({ 0: { battlefield: ['Dream Devourer'], hand: ['Behold the Multiverse', 'Longhorn Sharpshooter'] } }); await setAside(findInst(S.x('Behold the Multiverse').uid), 'foretell'); await S.settle(); S.eq('foretold', S.at('Dream Devourer'), 'P0 battlefield 2/3');
S.say('P1'); await setAside(findInst(S.x('Longhorn Sharpshooter').uid), 'plot'); await S.settle(); S.eq('plotted', S.life(), '40/38/40');
// the Ring, monstrous, renowned, surveil, proliferate, discover, clash, dread, gift, fight
S.table({ 0: { battlefield: ['Call of the Ring', 'Grizzly Bears'], hand: ['Birthday Escape'], graveyard: ['Ringwraiths'] } }); await S.play('Birthday Escape'); S.eq('bearer', tr('Call of the Ring'), 1); S.eq('ringwraiths', S.at('Ringwraiths'), 'P0 hand');
S.table({ 0: { battlefield: ['Alpha Deathclaw'] }, 1: bf(['Hill Giant']) }); S.say('Hill Giant'); await S.act('Alpha Deathclaw', 0); await S.settle(); S.eq('monstrous', S.at('Hill Giant'), 'P1 graveyard'); S.eq('once', tr('Alpha Deathclaw'), 1);
S.table({ 0: bf(['Valeron Wardens', 'Topan Freeblade']) }); await S.attack([['Topan Freeblade', 1]]); S.eq('renowned', tr('Valeron Wardens'), 1);
S.table({ 0: { battlefield: ['Whispering Snitch'], hand: ['Notion Rain', 'Notion Rain'] } }); await S.play('Notion Rain'); await S.play('Notion Rain'); S.eq('surveil: first time', tr('Whispering Snitch'), 1);
S.table({ 0: { battlefield: ['Overzealous Muscle'], hand: ['Shock'] } }); S.say('P1'); await S.play('Shock'); S.eq('crime', tr('Overzealous Muscle'), 1);
S.table({ 0: { battlefield: ['Foe-Razer Regent', 'Hill Giant'], hand: ['Prey Upon'] }, 1: bf(['Grizzly Bears']) }); S.say('Hill Giant', 'Grizzly Bears'); await S.play('Prey Upon'); S.eq('fights: yours only', tr('Foe-Razer Regent'), 1);
S.table({ 0: { battlefield: ['Paranormal Analyst'], hand: ['Manifest Dread'] } }); await S.play('Manifest Dread'); S.eq('dread', tr('Paranormal Analyst'), 1);
S.table({ 0: { battlefield: ['Curator of Sun\'s Creation'], hand: ['Geological Appraiser'], library: ['Forest', 'Shock', 'Opt'] } }); await S.play('Geological Appraiser'); S.eq('discover', tr('Curator of Sun'), 1);
S.table({ 0: { battlefield: ['Resolute Survivors', 'Glorybringer'] }, 1: bf(['Hill Giant']) }); S.say('Hill Giant'); await S.attack([['Glorybringer', 1]]); S.eq('exert', S.said(/exert/i).length > 0, true); S.eq('survivors', tr('Resolute Survivors'), 1);
S.table({ 0: { battlefield: [], graveyard: ['Voidwing Hybrid'], hand: ['Tezzeret\'s Gambit'] } }); await S.play('Tezzeret\'s Gambit'); S.eq('proliferate', S.at('Voidwing Hybrid'), 'P0 hand');
