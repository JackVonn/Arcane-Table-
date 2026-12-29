
// attacking and blocking: what lines on permanents forbid, demand or allow
const P_ = n => { const x = typeof n === 'string' ? S.x(n, null, 'battlefield') : n; return [x, findInst(x.uid).p]; };
const at = (n, d) => { const [x, p] = P_(n); return canAttackNow(x, p) && !attackWhyNot(x, p, d); };            // may it attack player d
const bl = (b, a) => { const [x, p] = P_(b), [y, q] = P_(a); return !cantBlock(x, p, y, q); };                     // may b block a
const T = (a, b, c) => { S.table({ 0: { battlefield: a }, 1: { battlefield: b || [] }, 2: { battlefield: c || [] } }); };
const off = async n => { await S.kill(n); G.seq++; };

// as though it didn't have defender, as though it had haste
T(['Ogre Jailbreaker']); S.ok('Ogre Jailbreaker has defender', !at('Ogre Jailbreaker', 1)); S.put('Azorius Guildgate', 0); S.ok('…with a Gate it attacks', at('Ogre Jailbreaker', 1));
T(['Slithering Shade'], [], []); S.ok('Slithering Shade: no cards in hand', at('Slithering Shade', 1)); S.put('Forest', 0, 'hand'); S.ok('…with one not', !at('Slithering Shade', 1));
T(['Mechan Shieldmate']); S.ok('Mechan Shieldmate stays', !at('Mechan Shieldmate', 1)); S.put('Sol Ring', 0, 'hand'); await S.play('Sol Ring'); S.ok('…after an artifact it attacks', at('Mechan Shieldmate', 1));
T(['Surveillance Phantasm', 'Forest'], [], []); S.ok('Surveillance Phantasm stays', !at('Surveillance Phantasm', 1)); S.put('Opt', 0, 'hand'); await S.cast('Opt'); await S.settle(); G.seq++; S.ok('…after a scry it attacks', at('Surveillance Phantasm', 1));
T(['Weathered Sentinels'], ['Hill Giant']); S.ok('Weathered Sentinels stay', !at('Weathered Sentinels', 1)); await S.turn(1); await S.attack([['Hill Giant', 0]]); await S.turn(0); S.eq('…they attack who attacked you', [at('Weathered Sentinels', 1), at('Weathered Sentinels', 2)], 'true,false');
T([['Chaos Lord', { sick: true, inT: 'x' }], ['Hill Giant', { sick: true }]]); S.eq('Chaos Lord attacks although it is sick', [at('Chaos Lord', 1), at('Hill Giant', 1)], 'true,false');
T(['Frenzied Saddlebrute'], [['Hill Giant', { sick: true }]]); G.active = 1; G.seq++; S.eq('Frenzied Saddlebrute: haste against its opponents only', [at('Hill Giant', 2), at('Hill Giant', 0)], 'true,false');

// must attack, must block
T(['Grand Melee'], ['Hill Giant'], ['Grizzly Bears']); S.ok('Grand Melee: all attack and block if able', combatOn(S.x('Hill Giant'), 1).some(r => r.k === 'mustAttack') && combatOn(S.x('Grizzly Bears'), 2).some(r => r.k === 'mustBlock')); await off('Grand Melee'); S.ok('…not without it', !combatOn(S.x('Hill Giant'), 1).length);
T(['Goblin Rabblemaster', 'Goblin Piker', 'Hill Giant'], ['Goblin Piker']); S.eq('Goblin Rabblemaster: other Goblins of yours', [S.x('Goblin Rabblemaster'), S.x('Goblin Piker', 0), S.x('Hill Giant'), S.x('Goblin Piker', 1)].map(x => combatOn(x, findInst(x.uid).p).some(r => r.k === 'mustAttack')), 'false,true,false,false'); await S.to('attack'); nextPhase(); S.ok('…asked for when the attack is over', phase() === 'attack' && S.x('Goblin Piker', 0).atkP == null); await toggleAttack(S.x('Goblin Piker', 0), 0, 1); nextPhase(); S.eq('…then it goes on', phase(), 'block');
T(['Graaz, Unstoppable Juggernaut'], []); S.ok('Graaz: Juggernauts attack', combatOn(S.x('Graaz'), 0).some(r => r.k === 'mustAttack'));
T(['Curse of the Nightly Hunt'], ['Hill Giant'], ['Grizzly Bears']); S.x('Curse of the Nightly Hunt').attP = 1; G.seq++; S.eq('Curse of the Nightly Hunt: the enchanted player’s creatures', [combatOn(S.x('Hill Giant'), 1).some(r => r.k === 'mustAttack'), combatOn(S.x('Grizzly Bears'), 2).some(r => r.k === 'mustAttack')], 'true,false');
T(['Trove of Temptation'], ['Hill Giant', 'Grizzly Bears']); G.players[1].bot = true; G.active = 1; G.seq++; G.phase = 'attack'; nextPhase(); await S.idle(); S.ok('Trove of Temptation: a bot sends one at you', attackers().some(a => a.x.atkP === 0));

// blocking
T(['Boldwyr Intimidator', 'Goblin Piker'], ['Hill Giant', 'Craven Giant']); { const c = S.x('Hill Giant'); c.card = { ...c.card, type: 'Creature — Coward' }; G.seq++; S.eq('Cowards can’t block Warriors', [bl('Hill Giant', 'Boldwyr Intimidator'), bl('Craven Giant', 'Boldwyr Intimidator')], 'false,false'); }
T(['Hill Giant', 'Grizzly Bears'], ['Hunted Ghoul', 'Gibbering Hyenas'], ['Soldier of the Pantheon']); S.put('Royal Assassin', 0); S.eq('Hunted Ghoul can’t block Humans, Gibbering Hyenas no black creature', [bl('Hunted Ghoul', 'Royal Assassin'), bl('Hunted Ghoul', 'Hill Giant'), bl('Gibbering Hyenas', 'Royal Assassin'), bl('Gibbering Hyenas', 'Hill Giant')], 'false,true,false,true');
T(['Void Winnower'], ['Grizzly Bears', 'Llanowar Elves']); S.eq('Void Winnower: even mana values can’t block', [bl('Grizzly Bears', 'Void Winnower'), bl('Llanowar Elves', 'Void Winnower')], 'false,true');
T(['Tetsuko Umezawa, Fugitive', 'Llanowar Elves', 'Hill Giant'], ['Grizzly Bears']); S.eq('Tetsuko: power or toughness 1 can’t be blocked', [bl('Grizzly Bears', 'Llanowar Elves'), bl('Grizzly Bears', 'Hill Giant')], 'false,true'); await off('Tetsuko'); S.ok('…without her it can', bl('Grizzly Bears', 'Llanowar Elves'));
T(['Relic Runner'], ['Grizzly Bears']); S.ok('Relic Runner can be blocked', bl('Grizzly Bears', 'Relic Runner')); S.put('Sol Ring', 0, 'hand'); await S.play('Sol Ring'); S.ok('…after a historic spell not', !bl('Grizzly Bears', 'Relic Runner'));
T(['Fugitive Droid'], ['Grizzly Bears']); S.put('Sol Ring', 0, 'hand'); S.ok('Fugitive Droid can be blocked', bl('Grizzly Bears', 'Fugitive Droid')); await S.play('Sol Ring'); S.ok('…after an artifact entered not', !bl('Grizzly Bears', 'Fugitive Droid'));
T(['Dauthi Slayer', 'Shivan Dragon', 'Hill Giant'], ['Heartwood Dryad', 'Aetherflame Wall', 'Dragon Hunter', 'Grizzly Bears']); S.eq('Heartwood Dryad and Aetherflame Wall block shadow', [bl('Heartwood Dryad', 'Dauthi Slayer'), bl('Aetherflame Wall', 'Dauthi Slayer'), bl('Grizzly Bears', 'Dauthi Slayer'), bl('Heartwood Dryad', 'Hill Giant')], 'true,true,false,true'); S.eq('Dragon Hunter blocks Dragons as with reach', [bl('Dragon Hunter', 'Shivan Dragon'), bl('Grizzly Bears', 'Shivan Dragon')], 'true,false');
T(['Bog Wraith', 'Quagmire'], ['Swamp', 'Grizzly Bears']); S.ok('Quagmire: swampwalk doesn’t help', bl('Grizzly Bears', 'Bog Wraith')); await off('Quagmire'); S.ok('…without it it does', !bl('Grizzly Bears', 'Bog Wraith'));
T(['Bog Wraith', 'Staff of the Ages'], ['Swamp', 'Grizzly Bears']); S.ok('Staff of the Ages: no landwalk at all', bl('Grizzly Bears', 'Bog Wraith'));
T(['Kraken of the Straits', 'Island', 'Island', 'Island'], ['Grizzly Bears', 'Hill Giant']); S.eq('Kraken of the Straits (three Islands)', [bl('Grizzly Bears', 'Kraken of the Straits'), bl('Hill Giant', 'Kraken of the Straits')], 'false,true');
T(['Jasmine Boreal of the Seven', 'Grizzly Bears'], ['Hill Giant', 'Shivan Dragon']); S.eq('Jasmine Boreal: no abilities, not blocked by creatures with abilities', [bl('Hill Giant', 'Grizzly Bears'), bl('Shivan Dragon', 'Grizzly Bears')], 'true,false');
T(['Silumgar Assassin'], ['Hill Giant', 'Grizzly Bears']); S.eq('Silumgar Assassin (power 2)', [bl('Hill Giant', 'Silumgar Assassin'), bl('Grizzly Bears', 'Silumgar Assassin')], 'false,true');
T(['Hexmark Destroyer'], ['Hill Giant']); S.eq('Hexmark Destroyer: six or more', minBlockers({ x: S.x('Hexmark Destroyer'), p: 0 }), 6);
T([], ['Watcher in the Web', "Kemba's Legion", 'Loxodon Warhammer', 'Leonin Scimitar']); for (const n of ['Loxodon Warhammer', 'Leonin Scimitar']) S.x(n).att = S.x("Kemba's Legion").uid; G.seq++; S.eq('Watcher in the Web blocks eight, Kemba’s Legion with two Equipment three', [blockCap(S.x('Watcher in the Web'), 1), blockCap(S.x("Kemba's Legion"), 1)], '8,3');
T(['Hill Giant', 'Grizzly Bears'], ['Sneaky Homunculus']); S.eq('Sneaky Homunculus and power 2 or greater', [bl('Sneaky Homunculus', 'Grizzly Bears')], 'false');
T(['Ironclaw Curse', 'Hill Giant', 'Grizzly Bears'], [['Bottle Gnomes', {}]]); S.x('Ironclaw Curse').att = S.x('Bottle Gnomes').uid; G.seq++; S.eq('Ironclaw Curse on a creature with toughness 3 (one less with the curse)', [bl('Bottle Gnomes', 'Hill Giant'), bl('Bottle Gnomes', 'Grizzly Bears')], 'false,false');
T(['Ruxa, Patient Professor', 'Hill Giant', 'Shivan Dragon']); S.eq('Ruxa: damage as though not blocked, for creatures without abilities', [thruOn(S.x('Hill Giant'), 0), thruOn(S.x('Shivan Dragon'), 0)], 'true,false');
