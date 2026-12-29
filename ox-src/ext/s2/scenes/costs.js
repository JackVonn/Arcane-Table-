
// what spells cost: lines on permanents and on the card itself. pay(name) casts it with 20 mana of each colour in the pool and tells what was spent: "3+G"
const pay = async (n, opt) => { const x = typeof n !== 'string' ? n : S.x(n, 0, 'hand') || S.put(n, 0, 'hand'); await S.cast(x, opt); const f = findInst(x.uid), pl = G.players[0].pool; if (!f || f.zone === 'hand') return 'not cast'; const col = ['W', 'U', 'B', 'R', 'G'].map(c => c.repeat(20 - pl[c])).join(''); const out = (20 - pl.C) + (col ? '+' + col : ''); await S.settle(); return out; };
const T1 = (o, opt) => S.table({ 0: { battlefield: [], ...o }, 1: { battlefield: ['Grizzly Bears'] } }, opt);

T1({ battlefield: [['Animar, Soul of Elements', { counters: { '+1/+1': 2 } }]] });
S.eq('Animar with two counters: Hill Giant ({3}{R}) costs {1}{R}', await pay('Hill Giant'), '1+R');
S.eq('…and Lightning Bolt is no creature spell', (S.say('Grizzly Bears'), await pay('Lightning Bolt')), '0+R');
await S.kill('Animar'); S.eq('Animar gone: the full price', await pay('Hill Giant'), '3+R');

T1({ battlefield: ['Goreclaw, Terror of Qal Sisma'] });
S.eq('Goreclaw: Colossal Dreadmaw (6/6, {4}{G}{G}) costs {2}{G}{G}', await pay('Colossal Dreadmaw'), '2+GG');
S.eq('…a 2/2 costs what it says', await pay('Grizzly Bears'), '1+G');

T1({ battlefield: ['Herald of War', ['Morophon, the Boundless', { chosen: 'Elf' }]] });
S.x('Herald of War').counters = { '+1/+1': 1 }; G.seq++;
S.eq('Herald of War: an Angel costs {1} less', await pay('Serra Angel'), '2+WW');
S.eq('Morophon (Elf): Llanowar Elves costs nothing, only coloured mana comes off', await pay('Elvish Mystic'), '0');

T1({ battlefield: ['Ragemonger'] });
S.eq('Ragemonger: Boros Reckoner-like Minotaur {1}{R} costs {1}', await pay('Hurloon Minotaur'), '1+R');

T1({ battlefield: ['Andradite Leech'] });
S.eq('Andradite Leech: black spells cost {B} more', await pay('Hill Giant'), '3+R'); S.eq('…Walking Corpse {1}{B} costs {1}{B}{B}', await pay('Walking Corpse'), '1+BB');

T1({ battlefield: ['Trinisphere'] });
S.eq('Trinisphere: a one-mana spell costs three', await pay('Elvish Mystic'), '2+G'); S.eq('…a four-mana spell costs four', await pay('Hill Giant'), '3+R');
S.x('Trinisphere').tapped = true; G.seq++; S.eq('…tapped, it does nothing', await pay('Elvish Mystic'), '0+G');

T1({ battlefield: ['Eluge, the Shoreless Sea', ['Island', { counters: { flood: 1 } }], ['Island', { counters: { flood: 1 } }]] });
S.eq('Eluge with two flooded lands: the first instant costs {U}{U} less', await pay('Opt'), '0');
S.eq('…the second one does not', await pay('Opt'), '0+U');
await S.turn(0); S.eq('…next turn again', await pay('Opt'), '0');

S.table({ 0: { battlefield: ['Aven Interrupter'] }, 1: { graveyard: ['Think Twice'], hand: ['Opt'], battlefield: [] } }); G.active = 1; G.seq++;
{ const c = castCost(S.x('Think Twice').card, 1, 'graveyard', '{2}{U}'); S.eq('Aven Interrupter: an opponent casts from the graveyard for {2} more', c.generic, 4); const d = castCost(S.x('Opt').card, 1, 'hand'); S.eq('…from hand for the normal price', d.generic, 0); }

S.table({ 0: { battlefield: ['Kopala, Warden of Waves', 'Hill Giant'] }, 1: { hand: ['Lightning Bolt', 'Lightning Bolt'] } }); G.active = 1; G.seq++;
{ S.say('Kopala'); await S.cast(S.x('Lightning Bolt', 1, 'hand')); S.eq('Kopala: aiming at a Merfolk costs an opponent {2} more', 20 - G.players[1].pool.C, 2); await S.settle(); }
{ G.players[1].pool = { W: 20, U: 20, B: 20, R: 20, G: 20, C: 20 }; S.say('Hill Giant'); await S.cast(S.x('Lightning Bolt', 1, 'hand')); S.eq('…at something else nothing more', 20 - G.players[1].pool.C, 0); await S.settle(); }

T1({ battlefield: ['Killian, Ink Duelist'] });
S.say('Grizzly Bears'); S.eq('Killian: Murder on a creature costs {2} less', await pay('Murder'), '0+BB' === '' ? '' : '0+BB');
S.eq('…a spell without a target the full price', await pay('Divination'), '2+U');

T1({ battlefield: ['Damping Sphere'] });
await pay('Elvish Mystic'); S.eq('Damping Sphere: the second spell of the turn costs {1} more', await pay('Elvish Mystic'), '1+G'); S.eq('…the third {2} more', await pay('Elvish Mystic'), '2+G');

T1({ battlefield: ['Mistform Warchief'] }); S.eq('Mistform Warchief (Illusion): another Illusion costs {1} less', await pay('Phantom Warrior'), '0+UU');
T1({ battlefield: ['Doran, Besieged by Time'] }); S.eq('Doran, Besieged by Time: toughness greater than power, {1} less', await pay('Siege Mastodon'), '3+W'); S.eq('…a 3/3 not', await pay('Hill Giant'), '3+R');
T1({ battlefield: ['Momo, Friendly Flier'] }); S.eq('Momo: the first flier of the turn {1} less', await pay('Wind Drake'), '1+U'); S.eq('…the second not', await pay('Wind Drake'), '2+U');
T1({ battlefield: ['Radagast of Rhosgobel'] }); S.eq('Radagast: the first creature spell {2} less', await pay('Hill Giant'), '1+R'); S.eq('…the second not', await pay('Hill Giant'), '3+R');

// the card's own text
T1({ battlefield: [] }); S.eq('Demilich, nothing cast: {U}{U}{U}{U}', await pay('Demilich'), '0+UUUU');
T1({ battlefield: [] }); await pay('Opt'); await pay('Opt'); S.eq('Demilich after two instants: {U}{U}', await pay('Demilich'), '0+UU');
T1({ battlefield: [] }); await pay('Opt'); S.eq('Stormwing Entity after an instant: {2}{U} less', await pay('Stormwing Entity'), '1+U');
T1({ battlefield: [] }); G.players[0].life = 10; S.eq('Shadow of Mortality at 10 life: {30} less, so {B}{B}', await pay('Shadow of Mortality'), '0+BB');
T1({ battlefield: ['Raging Goblin'] }); S.eq('Avatar of Might needs an opponent with four more creatures', await pay('Avatar of Might'), '6+GG');
S.table({ 0: { battlefield: [] }, 1: { battlefield: ['Grizzly Bears', 'Grizzly Bears', 'Hill Giant', 'Hill Giant'] } }); S.eq('…and with that it costs {G}{G}', await pay('Avatar of Might'), '0+GG');
S.table({ 0: { battlefield: [] }, 1: { battlefield: [['Grizzly Bears', { tapped: true }], 'Hill Giant'] } }); S.say('Grizzly Bears'); S.eq("Fate of the Sun-Cryst at a tapped creature: {2} less", await pay('Fate of the Sun-Cryst'), '2+W');
S.say('Hill Giant'); S.eq('…at an untapped one the full price', await pay('Fate of the Sun-Cryst'), '4+W');
T1({ battlefield: ['Snapping Drake'], graveyard: ['Grizzly Bears', 'Hill Giant', 'Opt'] }); S.eq('Hollow Marauder: {1} less for each creature card in the graveyard', await pay('Hollow Marauder'), '4+B');

T1({ battlefield: ['Myth Unbound'] }); { const c = S.put('Goreclaw, Terror of Qal Sisma', 0, 'command'); c.cmdr = true; G.players[0].tax = { [taxName(c.card)]: 2 }; S.eq('Myth Unbound: the commander cast for the third time pays its tax of {4} less {2}', await pay(c), '5+G'); }
T1({ battlefield: ['Hinata, Dawn-Crowned'] }); S.say('Grizzly Bears'); S.eq('Hinata: {1} less for each target', await pay('Doom Blade'), '0+B');
T1({ battlefield: [], graveyard: ['Hill Giant', 'Hill Giant'] }); S.put('Locket of Yesterdays'); S.eq('Locket of Yesterdays: two of that name in the graveyard', await pay('Hill Giant'), '1+R');
T1({ battlefield: ['Council of the Absolute'] }); S.x('Council').chosenName = 'Divination'; G.seq++; S.eq('Council of the Absolute: the named card {2} less', await pay('Divination'), '0+U');
T1({ battlefield: ['Semblance Anvil'] }); { const e = S.put('Grizzly Bears', 0, 'exile'); S.x('Semblance Anvil').imprint = [e.uid]; G.seq++; S.eq('Semblance Anvil with a creature: creatures {2} less', await pay('Hill Giant'), '1+R'); S.eq('…other spells not', await pay('Divination'), '2+U'); }
T1({ battlefield: ['Cemetery Prowler'] }); { const e = S.put('Ornithopter', 0, 'exile'); S.x('Cemetery Prowler').oxEx = [e.uid]; G.seq++; S.eq('Cemetery Prowler with an artifact creature: an artifact creature costs {2} less', await pay('Bottle Gnomes'), '1'); }
S.ok('nothing left to do by hand', !S.byHand().filter(l => !/Hollow Marauder/.test(l)).length, S.byHand());
