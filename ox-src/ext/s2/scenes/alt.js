
// other ways to pay: lines on permanents ("You may pay {0} rather than pay the mana cost for …") and on the card; what has to be paid as well
const spent = p => { const o = G.players[p].pool; return (20 - o.C) + ['W', 'U', 'B', 'R', 'G'].map(c => c.repeat(20 - o[c])).join(''); };
const go = async (n, ...say) => { const x = typeof n === 'string' ? S.x(n, 0, 'hand') || S.put(n, 0, 'hand') : n; S.say(...say); await S.cast(x); const f = findInst(x.uid); ANSWERS.length = 0; if (!f || f.zone !== 'stack') return 'not cast'; const s = spent(0); await S.settle(); return s; };
const T0 = (bf, more) => S.table({ 0: { battlefield: bf, ...(more || {}) }, 1: { battlefield: ['Grizzly Bears'] } });

T0(['Rooftop Storm']); S.eq('Rooftop Storm: a Zombie for {0}', await go('Walking Corpse', '{0}'), '0'); S.eq('…or for its mana cost', await go('Walking Corpse', 'its mana cost'), '1B'); S.eq('…a Bear is no Zombie', await go('Grizzly Bears'), '1G');
S.eq('Dracogenesis: a Dragon for nothing', (T0(['Dracogenesis']), await go('Shivan Dragon', 'Nothing')), '0');
T0(['Darksteel Monolith']); S.eq('Darksteel Monolith: a colorless spell for {0}', await go('Bottle Gnomes', '{0}'), '0'); S.eq('…once each turn', await go('Bottle Gnomes', '{0}'), '3'); await S.turn(0); S.eq('…and again on the next turn', await go('Bottle Gnomes', '{0}'), '0');
T0(['As Foretold']); S.x('As Foretold').counters = { time: 1 }; G.seq++; S.eq('As Foretold with one time counter: a one-drop for {0}', await go('Elvish Mystic', '{0}'), '0'); T0(['As Foretold']); S.x('As Foretold').counters = { time: 1 }; G.seq++; S.eq('…not a two-drop', await go('Grizzly Bears'), '1G');
T0(['Fires of Invention', 'Forest', 'Forest']); S.eq('Fires of Invention with two lands: a two-drop for nothing', await go('Grizzly Bears', 'Nothing'), '0'); S.eq('…a four-drop for its price', await go('Hill Giant'), '3R');
T0(['Kentaro, the Smiling Cat']); S.eq('Kentaro: a Samurai for generic mana', await go("Devoted Retainer", '{1}'), '1');
T0(['Nissa, Worldsoul Speaker']); G.players[0].energy = 9; S.eq('Nissa: eight energy instead', await go('Hill Giant', '{E}'), '0'); S.eq('…they are gone', G.players[0].energy, 1); S.eq('…and one is not enough', await go('Hill Giant', '{E}', null), 'not cast');
T0(['Conspiracy Unraveler'], { graveyard: ['Shivan Dragon', 'Shivan Dragon'] }); S.eq('Conspiracy Unraveler: evidence 10 instead', await go('Hill Giant', 'evidence', [0, 1]), '0'); S.eq('…both cards are exiled', S.zone('graveyard'), '');
T0(["Demon of Fate's Design"]); S.eq('Demon of Fate’s Design: an enchantment for life', await go('Rooftop Storm', 'life'), '0'); S.eq('…its mana value', G.players[0].life, 34); S.eq('…once a turn', await go('Rooftop Storm'), '5U');
S.table({ 0: { battlefield: ['Dream Halls'] }, 1: { hand: ['Hill Giant', 'Lightning Bolt', 'Opt'], battlefield: [] } }); G.active = 1; G.seq++; { G.players[1].pool = {}; const x = S.x('Hill Giant', 1, 'hand'); S.mana = false; S.say('discard'); await S.cast(x); S.eq("Dream Halls: anybody discards a card of the same color instead", S.stack().join() + ' / ' + S.zone('graveyard', 1), 'Hill Giant / Lightning Bolt'); S.mana = true; await S.settle(); }

// at another time than usual
S.table({ 0: { battlefield: ['Aluren'], hand: ['Grizzly Bears', 'Hill Giant'] }, 1: { battlefield: [], hand: ['Elvish Mystic'] } });
G.active = 1; G.phase = 'upkeep'; G.seq++;
S.eq('Aluren: a small creature on somebody else’s turn, for nothing', await go('Grizzly Bears'), '0'); S.eq('…Hill Giant has mana value 4', await go('Hill Giant'), 'not cast');
{ await S.cast(S.x('Elvish Mystic', 1, 'hand')); S.eq('…any player', S.stack().join(), 'Elvish Mystic'); await S.settle(); }
await S.kill('Aluren'); S.eq('Aluren gone', await go(S.put('Grizzly Bears', 0, 'hand')), 'not cast');
S.table({ 0: { battlefield: ['Forest', 'Plains'], hand: ['Qasali Ambusher'] }, 1: { battlefield: ['Hill Giant'] } }); G.active = 1; G.seq++; S.ok('Qasali Ambusher: not without an attacker', await go('Qasali Ambusher') === 'not cast');
await S.attack([['Hill Giant', 0]], [], { stop: 'attack' }); S.eq('…when a creature attacks you, free and with flash', await go('Qasali Ambusher'), '0');

// about the card itself
T0(['Forest']); S.eq('Skyshroud Cutter with a Forest', await go('Skyshroud Cutter', 'gain 5'), '0'); S.eq('…the others gain 5', S.life(), '40/45/45');
T0([]); S.eq('…without one', await go('Skyshroud Cutter'), '3G');

// something more to pay
T0(['Defiler of Vigor']); S.eq('Defiler of Vigor: 2 life for {G}', await go('Grizzly Bears', 'yes'), '1'); S.eq('…paid', G.players[0].life, 38); S.eq('…or not', await go('Grizzly Bears', 'no'), '1G'); S.eq('…an instant is not asked about', await go('Giant Growth', 'Grizzly Bears'), '0G');
T0(['Drought', 'Swamp', 'Swamp']); S.eq('Drought: Hypnotic Specter {1}{B}{B} costs two Swamps more', await go('Hypnotic Specter'), '1BB'); S.eq('…they are sacrificed', S.zone('graveyard'), 'Swamp, Swamp'); S.eq('…and without Swamps it can’t be cast', await go('Walking Corpse'), 'not cast'); S.ok('…which the game says beforehand', !!castLock(0, REAL['Walking Corpse'], 'hand'), castLock(0, REAL['Walking Corpse'], 'hand')); S.eq('…a red spell can', await go('Hill Giant'), '3R');
T0(['Grizzly Bears', 'Elvish Mystic', 'Hill Giant']); S.eq('Torgaar: two creatures sacrificed, {4} less', await go('Torgaar, Famine Incarnate', ['Grizzly Bears', 'Elvish Mystic'], 'P1'), '2BB'); S.eq('…they are gone', S.zone('graveyard').split(', ').sort().join(), 'Elvish Mystic,Grizzly Bears');
T0(['Grizzly Bears']); { const was = pickMany; pickMany = async () => null; S.eq('…cancelled, nothing is lost', (await go('Torgaar, Famine Incarnate')) + ' ' + S.zone('battlefield'), 'not cast Grizzly Bears'); pickMany = was; }
T0([], { graveyard: ['Grizzly Bears', 'Hill Giant', 'Opt'] }); S.eq('Gorex: two creature cards exiled, {4} less', await go('Gorex, the Tombshell', ['Grizzly Bears', 'Hill Giant']), '2BB'); S.eq('…exiled with it', S.zone('graveyard') + ' | ' + OX.S2.held(S.x('Gorex')).length, 'Opt | 2');
T0([['Grizzly Bears', { counters: { '+1/+1': 3 } }]]); S.eq('Hierophant Bio-Titan: two counters removed, {4} less', await go('Hierophant Bio-Titan', '2'), '6GG'); S.eq('…one is left', S.x('Grizzly Bears', 0).counters['+1/+1'], 1);
S.ok('nothing left to do by hand', !S.byHand().length, S.byHand());
