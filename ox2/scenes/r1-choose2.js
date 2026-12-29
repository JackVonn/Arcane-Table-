// "Choose two target creatures. …" spells without modes: their whole line was dropped before
const T = (o) => S.table({ 0: { battlefield: ['Grizzly Bears', 'Serra Angel'], graveyard: ['Craw Wurm', 'Hill Giant', 'Goblin Piker'], library: ['Opt', 'Forest', 'Sol Ring', 'Island'], ...(o || {}) }, 1: { battlefield: ['Hill Giant', 'Air Elemental'], library: ['Opt', 'Forest'] } });
T(); S.say('Craw Wurm', 'Hill Giant', 'Grizzly Bears'); await S.play('Victimize'); S.eq('Victimize', S.at('Craw Wurm') + ' ' + S.at('Grizzly Bears'), 'P0 battlefield 6/4 tapped P0 graveyard');
// after the helpers: T(); S.say('Grizzly Bears', 'Hill Giant'); await S.play('Run Away Together'); S.eq('Run Away Together', S.at('Grizzly Bears') + ' ' + S.at(S.x('Hill Giant', 1)), 'P0 hand P1 hand');
T(); S.say('Serra Angel'); await S.play("Avatar's Wrath"); S.eq("Avatar's Wrath", S.at('Serra Angel') + ' ' + S.at('Grizzly Bears') + ' ' + S.at('Air Elemental') + ' ' + S.at("Avatar's Wrath"), 'P0 battlefield 4/4 P0 exile P1 exile P0 exile');
// after the helpers: T(); S.say('Grizzly Bears', 'Serra Angel'); await S.play('Last Night Together'); S.eq('Last Night Together', S.at('Grizzly Bears') + ' ' + S.at('Serra Angel'), 'P0 battlefield 4/4 P0 battlefield 6/6');
T(); S.say('Hill Giant'); await S.play('Duneblast'); S.eq('Duneblast', S.zone('battlefield', 0) + '/' + S.zone('battlefield', 1), '/Hill Giant');
T(); S.x('Grizzly Bears').counters = { '+1/+1': 2 }; S.say('Grizzly Bears', 'Serra Angel', 'Air Elemental'); await S.play("Nissa's Judgment"); S.ok("Nissa's Judgment", S.at('Air Elemental') === 'P1 graveyard', S.at('Air Elemental'));
T(); S.x('Grizzly Bears').counters = { '+1/+1': 2 }; S.say('Grizzly Bears', null); await S.play('Solidarity of Heroes'); S.eq('Solidarity of Heroes', S.at('Grizzly Bears'), 'P0 battlefield 6/6');
T(); await S.play('Scheming Symmetry'); S.ok('Scheming Symmetry', S.byHand().length === 0, S.byHand().join(' | '));
T(); await S.play('Twinflame'); S.eq('Twinflame', G.players[0].z.battlefield.filter(x => x.token).map(x => x.card.name + ' ' + S.kw(x)).sort().join('; '), 'Grizzly Bears haste; Serra Angel flying, vigilance, haste');
T(); await S.play('Rousing Refrain'); S.eq('Rousing Refrain is exiled with three time counters', S.at('Rousing Refrain') + ' ' + (S.x('Rousing Refrain').counters || {}).time + ' ' + S.x('Rousing Refrain').susp, 'P0 exile 3 true');
