// scenes that need the trigger part (t1): run them after everything is put together
S.table({ 0: { graveyard: ['Ichorid', 'Gravedigger', 'Grizzly Bears'] } }); await S.turn(0, 'upkeep'); await S.settle(); S.eq('Ichorid comes back for Gravedigger', S.at('Ichorid') + ' ' + S.at('Gravedigger') + ' ' + S.at('Grizzly Bears'), 'P0 battlefield 3/1 P0 exile P0 graveyard');
S.table({ 0: { battlefield: ['Grizzly Bears', 'Mammoth Harness'] }, 1: { battlefield: ['Hill Giant'] } }); S.x('Mammoth Harness').att = S.x('Grizzly Bears').uid; await S.attack([['Grizzly Bears', 1]], [['Hill Giant', 'Grizzly Bears']], { stop: 'block' }); await S.settle(); S.ok('Mammoth Harness: the Giant strikes first', kws(S.x('Hill Giant'), 1).has('first strike') && !kws(S.x('Grizzly Bears'), 0).has('first strike'));
// need the label fix of s1
S.table({ 0: { battlefield: ['Jumbo Cactuar'] } }); await S.attack([['Jumbo Cactuar', 1]]); await S.settle(); S.eq('Ten thousand needles', G.players[1].life, 40 - 10000);
S.table({ 0: { battlefield: ['Echo of Dusk'], graveyard: ['Grizzly Bears', 'Forest', 'Sol Ring', 'Island'] } }); S.eq('Descend 4', S.at('Echo of Dusk') + ' ' + S.kw('Echo of Dusk'), 'P0 battlefield 3/3 lifelink');

// what a cost was paid with, after the helpers' cost reader
{ const TP = (l, o, l1) => S.table({ 0: { battlefield: l, library: ['Forest', 'Forest', 'Forest', 'Forest'], ...(o || {}) }, 1: { battlefield: l1 || ['Hill Giant', 'Air Elemental'], library: ['Forest', 'Forest', 'Forest', 'Forest'] } });
const actS = async (n, ...say) => { S.say(...say); await S.play(n); };
const actA = async (n, i, ...say) => { S.say(...say); await S.act(n, i || 0); await S.settle(); };
TP(['Keldon Battlewagon', 'Craw Wurm']); await actA('Keldon Battlewagon'); S.eq('Keldon Battlewagon: +6/+0', pt(S.x('Keldon Battlewagon'), 0)[0], 6);
TP(['Impelled Giant', 'Shivan Dragon']); await actA('Impelled Giant'); S.eq('Impelled Giant: +5/+0', pt(S.x('Impelled Giant'), 0)[0], 8);
TP(['Painbringer'], { graveyard: ['Opt', 'Shock', 'Murder'] }); S.say(['Opt', 'Shock', 'Murder'], 'Hill Giant'); S.say('Hill Giant'); await S.act('Painbringer', 0); await S.settle(); S.log && 0; S.ok('Painbringer: -X/-X for the cards exiled', S.at('Hill Giant') === 'P1 graveyard', S.at('Hill Giant') + ' exile ' + S.zone('exile', 0));
TP(['Slumbering Tora'], { hand: ['Kami of Ancient Law'] }); await actA('Slumbering Tora'); S.eq('Slumbering Tora: a 2/2', S.at('Slumbering Tora'), 'P0 battlefield 2/2');
TP(['Osgir, the Reconstructor'], { graveyard: ['Mind Stone'] }); { const i = usableAbilities(S.x('Osgir, the Reconstructor'), 0).findIndex(a => /copies of the exiled/.test(a.label)); S.say(2); await S.act('Osgir, the Reconstructor', i); await S.settle(); S.eq('Osgir: two Mind Stones', G.players[0].z.battlefield.filter(x => x.token && x.card.name === 'Mind Stone').length, 2); }
TP(['Corpseweft'], { graveyard: ['Craw Wurm', 'Hill Giant'] }); S.say(['Craw Wurm', 'Hill Giant']); await S.act('Corpseweft', 0); await S.settle(); S.eq('Corpseweft: twice the two cards', G.players[0].z.battlefield.filter(x => x.token).map(x => pt(x, 0).join('/')).join(), '4/4');
TP(['Holistic Wisdom'], { hand: ['Opt'], graveyard: ['Shock'] }); await actA('Holistic Wisdom', 0, 'Shock'); S.eq('Holistic Wisdom: instant for instant', S.zone('hand', 0), 'Shock');
TP(['Holistic Wisdom'], { hand: ['Opt'], graveyard: ['Hill Giant'] }); await actA('Holistic Wisdom', 0, 'Hill Giant'); S.eq('Holistic Wisdom: no shared type', S.zone('hand', 0), '');
TP(['Grizzly Bears', 'Hill Giant']); await actS('Burn at the Stake', 'P1'); S.eq('Burn at the Stake: three for each creature tapped', G.players[1].life, 34);
}

{ // "When you do, A. B.": both sentences belong to the ability that triggers
const TW = (l, o, l1) => S.table({ 0: { battlefield: l, library: ['Forest', 'Shock', 'Forest', 'Forest'], ...(o || {}) }, 1: { battlefield: l1 || ['Hill Giant', 'Air Elemental'], library: ['Forest', 'Forest', 'Forest', 'Forest'] } });
TW(['Inti, Seneschal of the Sun'], { hand: ['Opt'] }); S.say('yes', 'Opt', 'Inti'); await S.attack([['Inti, Seneschal of the Sun', 1]], [], { stop: 'block' }); S.ok('Inti: a counter and trample', /3\/3/.test(S.at('Inti, Seneschal of the Sun')) && /trample/.test(S.kw(S.x('Inti, Seneschal of the Sun'))), S.at('Inti, Seneschal of the Sun') + S.kw(S.x('Inti, Seneschal of the Sun')));
TW([], { graveyard: ['Craw Wurm'], battlefield: ['Isareth the Awakener'] }); S.say('yes', 6, 'Craw Wurm'); await S.attack([['Isareth the Awakener', 1]], [], { stop: 'block' }); S.eq('Isareth: X is six, the Wurm is back', S.at('Craw Wurm') + ' ' + JSON.stringify(S.x('Craw Wurm').counters), 'P0 battlefield 6/4 {"corpse":1}'); toGrave(S.x('Craw Wurm')); checkState(); await S.settle(); S.eq('Isareth: and leaves the game when it dies', S.at('Craw Wurm'), 'P0 exile');
TW(['Minsc & Boo, Timeless Heroes', 'Hill Giant']); S.x('Minsc & Boo, Timeless Heroes').counters = { loyalty: 5 }; { const i = usableAbilities(S.x('Minsc & Boo, Timeless Heroes'), 0).findIndex(a => /[-−–]2/.test(a.label)); S.say('Hill Giant', 'P1'); await S.act('Minsc & Boo, Timeless Heroes', i); await S.settle(); S.eq('Minsc & Boo: three damage, no Hamster, no cards', G.players[1].life + ' ' + G.players[0].z.hand.length, '37 0'); }
TW(['Bolg of the North']); S.log && 0;
TW(['Guide of Souls', 'Grizzly Bears']); G.players[0].energy = 3; S.say('yes', 'Grizzly Bears'); await S.attack([['Grizzly Bears', 1]], [], { stop: 'block' }); S.ok('Guide of Souls: two counters, flying, an Angel', /4\/4/.test(S.at('Grizzly Bears')) && /Angel/.test(typeOf(S.x('Grizzly Bears'))) && /flying/.test(S.kw(S.x('Grizzly Bears'))), S.at('Grizzly Bears') + typeOf(S.x('Grizzly Bears')) + S.kw(S.x('Grizzly Bears')));
TW(['Terror of Towashi'], { graveyard: ['Craw Wurm'] }); S.say('yes', 'Craw Wurm'); await S.attack([['Terror of Towashi', 1]], [], { stop: 'block' }); S.ok('Terror of Towashi: back as a Phyrexian', S.at('Craw Wurm') === 'P0 battlefield 6/4' && /Phyrexian/.test(typeOf(S.x('Craw Wurm'))), S.at('Craw Wurm') + typeOf(S.x('Craw Wurm')));
TW(['Megatron, Tyrant // Megatron, Destructive Force', 'Mind Stone']); S.log && 0;

TW(['Surtland Flinger', 'Hill Giant']); S.say('yes', 'P1'); await S.attack([['Surtland Flinger', 1]], [], { stop: 'block' }); S.eq('Surtland Flinger: a Giant, twice three', G.players[1].life, 34);
TW(['Surtland Flinger', 'Air Elemental']); S.say('yes', 'P1'); await S.attack([['Surtland Flinger', 1]], [], { stop: 'block' }); S.eq('Surtland Flinger: no Giant, four', G.players[1].life, 36);
}
// needs s2 (mana-ability cost) and s3 (enters with odd counters)
{ const T = (l, o, l1) => S.table({ 0: { battlefield: l, library: ['Forest', 'Shock', 'Forest', 'Forest', 'Forest'], ...(o || {}) }, 1: { battlefield: l1 || ['Hill Giant', 'Air Elemental'], library: ['Forest', 'Forest', 'Forest', 'Forest'] } });
T(['Wall of Roots']); { const i = usableAbilities(S.x('Wall of Roots'), 0).findIndex(a => /Add/.test(a.label)); await S.act('Wall of Roots', Math.max(0, i)); await S.settle(); S.eq('Wall of Roots', S.at('Wall of Roots'), 'P0 battlefield 0/4'); }
T(['Hill Giant']); await S.play('Clockwork Beast'); S.eq('Clockwork Beast enters with seven +1/+0 counters', S.at('Clockwork Beast'), 'P0 battlefield 7/4');
}
// needs t1
{ const T = l => S.table({ 0: { battlefield: l, library: ['Forest', 'Forest', 'Forest', 'Forest'] }, 1: { battlefield: ['Hill Giant', 'Air Elemental'] } });
const kill = async (n, ...say) => { S.say(n, ...say); await S.play('Murder'); };
T(['Grizzly Bears', 'Serra Angel']); S.put('Reyhan, Last of the Abzan').counters = { '+1/+1': 3 }; S.x('Grizzly Bears').counters = { '+1/+1': 2 }; await kill('Grizzly Bears', 'Serra Angel', 'yes'); S.eq('Reyhan, Last of the Abzan', S.at('Serra Angel'), 'P0 battlefield 6/6');
}
