// "the exiled card", "the discarded card", "the tapped creature", "the revealed card": what the cost was paid with
const T = (l, o, l1) => S.table({ 0: { battlefield: l, library: ['Forest', 'Forest', 'Forest', 'Forest'], ...(o || {}) }, 1: { battlefield: l1 || ['Hill Giant', 'Air Elemental'], library: ['Forest', 'Forest', 'Forest', 'Forest'] } });
const act2 = async (n, ...say) => { S.say(...say); await S.play(n); };
const act = async (n, i, ...say) => { S.say(...say); await S.act(n, i || 0); await S.settle(); };
T(['Dollhouse of Horrors'], { graveyard: ['Craw Wurm'] }); await act('Dollhouse of Horrors'); S.eq('Dollhouse of Horrors: a 0/0 Construct Craw Wurm, itself one Construct', G.players[0].z.battlefield.filter(x => x.token).map(x => x.card.name + ' ' + pt(x, 0).join('/')).join(), 'Craw Wurm 1/1');
T(['Dread Defiler'], { graveyard: ['Craw Wurm'] }); await act('Dread Defiler', 0, 'P1'); S.eq('Dread Defiler: the exiled Wurm has power six', G.players[1].life, 34);
T(['Jhoira of the Ghitu'], { hand: ['Craw Wurm'] }); await act('Jhoira of the Ghitu'); { const y = G.players[0].z.exile[0]; S.eq('Jhoira: four time counters on the exiled card', y.card.name + ' ' + (y.counters.time || 0), 'Craw Wurm 4'); }
T(['Mercurial Chemister'], { hand: ['Hill Giant'] }); { const i = usableAbilities(S.x('Mercurial Chemister'), 0).findIndex(a => /damage/.test(a.label)); await act('Mercurial Chemister', i, 'Air Elemental'); S.eq('Mercurial Chemister: four damage for a card with mana value four', S.at('Air Elemental'), 'P1 graveyard'); }
T(['Volrath the Fallen'], { hand: ['Hill Giant'] }); await act('Volrath the Fallen'); S.eq('Volrath: +4/+4', S.at('Volrath the Fallen'), 'P0 battlefield 10/8');
T(['Curie, Emergent Intelligence', 'Ornithopter']); S.x('Ornithopter').sick = false; await act('Curie, Emergent Intelligence'); S.ok('Curie becomes the exiled Ornithopter', /Ornithopter/.test(S.zone('battlefield', 0)), S.zone('battlefield', 0));
T(['Necropolis'], { graveyard: ['Craw Wurm'] }); await act('Necropolis'); S.eq('Necropolis: six +0/+1 counters', (S.x('Necropolis').counters || {})['+0/+1'], 6);
T(['Phyrexian Devourer'], { library: ['Hill Giant', 'Forest', 'Forest'] }); S.x('Phyrexian Devourer').counters = {}; await act('Phyrexian Devourer'); S.eq('Phyrexian Devourer: four +1/+1 counters', (S.x('Phyrexian Devourer') || { counters: {} }).counters['+1/+1'], 4);
T(["Necromancer's Stockpile"], { hand: ['Walking Corpse'] }); await act("Necromancer's Stockpile"); S.eq("Necromancer's Stockpile: a Zombie card makes a Zombie", G.players[0].z.battlefield.filter(x => x.token).length, 1);
T(["Necromancer's Stockpile"], { hand: ['Hill Giant'] }); await act("Necromancer's Stockpile"); S.eq("Necromancer's Stockpile: a Giant card makes none", G.players[0].z.battlefield.filter(x => x.token).length, 0);
T(["Land's Edge"], { hand: ['Forest'] }); await act("Land's Edge", 0, 'P1'); S.eq("Land's Edge: a land card, two damage", G.players[1].life, 38);
T(["Land's Edge"], { hand: ['Opt'] }); await act("Land's Edge", 0, 'P1'); S.eq("Land's Edge: no land card, no damage", G.players[1].life, 40);
T(['Moria Scavenger'], { hand: ['Hill Giant'] }); await act('Moria Scavenger'); S.eq('Moria Scavenger: a creature card, amass Orcs', G.players[0].z.battlefield.filter(x => x.token).length, 1);
T(['Stormscale Anarch'], { hand: ['Hill Giant'] }); await act('Stormscale Anarch', 0, 'P1'); S.eq('Stormscale Anarch: two for a card of one colour', G.players[1].life, 38);
T(['Pyromancy'], { hand: ['Hill Giant'] }); await act('Pyromancy', 0, 'P1'); S.eq('Pyromancy: four', G.players[1].life, 36);
T(['Tawnos, Solemn Survivor', 'Darksteel Relic'], { graveyard: ['Craw Wurm'] }); S.x('Darksteel Relic').token = true; { const r = S.put('Mind Stone'); r.token = true; const i = usableAbilities(S.x('Tawnos, Solemn Survivor'), 0).findIndex(a => /copy of the exiled/.test(a.label)); await act('Tawnos, Solemn Survivor', i); S.ok('Tawnos: a Craw Wurm token', G.players[0].z.battlefield.some(x => x.token && x.card.name === 'Craw Wurm'), S.zone('battlefield', 0)); }
T([], { graveyard: ['Craw Wurm'] }); await act2('Corpse Lunge', 'Air Elemental'); S.eq('Corpse Lunge: six damage', S.at('Air Elemental'), 'P1 graveyard');
T([], { hand: ['Hill Giant'] }); await act2('Induce Despair', 'Air Elemental'); S.eq('Induce Despair: -4/-4', S.at('Air Elemental'), 'P1 graveyard');
T([], { hand: ['Craw Wurm'] }); await act2('Living Destiny'); S.eq('Living Destiny: six life', G.players[0].life, 46);
T([], { graveyard: ['Hill Giant'] }); await act2('Corpse Explosion'); S.eq('Corpse Explosion: three to each creature', S.zone('battlefield', 1), 'Air Elemental');
T(['Hill Giant'], { hand: ['Shivan Dragon'] }); await act2('Draconic Intervention'); S.log && 0;
T(['Oft-Nabbed Goat']); S.x('Oft-Nabbed Goat').counters = { '-1/-1': 2 }; S.say('Oft-Nabbed Goat'); await S.play('Murder'); S.eq('Oft-Nabbed Goat: two cards and two life', G.players[0].z.hand.length + ' ' + G.players[1].life + ' ' + G.players[2].life, '2 38 38');
T(['Bonesplitter']); S.say('Bonesplitter'); await S.play('Cloud, Ex-SOLDIER'); S.eq('Cloud: the Equipment is attached', S.x('Bonesplitter').att, S.x('Cloud, Ex-SOLDIER').uid);
T(['Kemba, Kha Enduring', 'Bonesplitter']); S.say('Bonesplitter'); await S.play('Leonin Skyhunter'); S.eq('Kemba: attached to the Cat that entered', S.x('Bonesplitter').att, S.x('Leonin Skyhunter').uid);
