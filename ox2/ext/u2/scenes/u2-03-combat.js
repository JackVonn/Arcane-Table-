// u2: combat
const FILL = () => ({ W: 20, U: 20, B: 20, R: 20, G: 20, C: 20 }), spent = p => { const o = G.players[p].pool || FILL(); return (20 - o.C) + ['W', 'U', 'B', 'R', 'G'].map(c => c.repeat(20 - o[c])).join(''); };
const paid = async (n, ...say) => { S.say(...say); G.players.forEach(pl => { pl.pool = FILL(); }); await S.cast(n); const r = S.stack().length ? spent(0) : 'not cast'; ANSWERS.length = 0; return r; };
const go = async (n, z, ...say) => { const x = typeof n === 'string' ? S.x(n, null, z) : n; G.players[0].pool = FILL(); S.say(...say); const r = await OX.mayDo(x.uid, 0); await S.idle(); const f = findInst(x.uid); ANSWERS.length = 0; const at = (r ? f ? f.zone : 'gone' : 'no') + ' ' + spent(0); await S.settle(); return at; };
const T = (bf, more, opp) => S.table({ 0: { battlefield: bf, ...(more || {}) }, 1: { battlefield: ['Grizzly Bears'], ...(opp || {}) } });
const poor = async (bf, more, opp, fn) => { S.mana = false; T(bf, more, opp); G.players.forEach(pl => { pl.pool = null; }); try { return await fn(); } finally { S.mana = true; } };

const block = async (b, a) => { const bx = typeof b === 'string' ? S.x(b, null, 'battlefield') : b, ax = typeof a === 'string' ? S.x(a, null, 'battlefield') : a; selBlk = null; clickBlock(findInst(bx.uid)); await S.idle(); clickBlock(findInst(ax.uid)); await S.idle(); await S.idle(); return bx.blk === ax.uid || (bx.blkX || []).includes(ax.uid); };
const fresh = () => { ANSWERS.length = 0; };
askAssign = u2AskAssign; window.__listTargets = true;

{ // Hollow Warrior: an untapped creature that is not in the combat is tapped for it
  S.table({ 0: { battlefield: ['Hollow Warrior', 'Llanowar Elves'] }, 1: { battlefield: ['Hill Giant'] } });
  S.say('Llanowar Elves'); await S.attack([['Hollow Warrior', 1]], [], { stop: 'attack' });
  S.ok('Hollow Warrior attacks when another creature is tapped for it', S.x('Hollow Warrior').atkP === 1, LOGS.slice(-3).join('/')); S.eq('…the Elves are tapped', S.x('Llanowar Elves').tapped, true); fresh();
  S.table({ 0: { battlefield: ['Hollow Warrior', ['Llanowar Elves', { tapped: true }]] } }); await S.attack([['Hollow Warrior', 1]], [], { stop: 'attack' }); S.ok('…not when there is nobody to tap', S.x('Hollow Warrior').atkP == null);
  S.table({ 0: { battlefield: ['Hollow Warrior', 'Llanowar Elves'] } }); S.say(null); await S.attack([['Hollow Warrior', 1]], [], { stop: 'attack' }); S.ok('…nor when I don’t want to', S.x('Hollow Warrior').atkP == null && !S.x('Llanowar Elves').tapped); fresh();
  S.table({ 0: { battlefield: ['Hill Giant'] }, 1: { battlefield: ['Hollow Warrior', 'Llanowar Elves'] } }); await S.attack([['Hill Giant', 1]], [], { stop: 'block' }); S.say('Llanowar Elves'); S.ok('…it blocks the same way', await block('Hollow Warrior', 'Hill Giant')); S.eq('…with a tapped Elves', S.x('Llanowar Elves').tapped, true); fresh();
  S.table({ 0: { battlefield: ['Hill Giant', 'Grizzly Bears'] }, 1: { battlefield: ['Hollow Warrior', 'Llanowar Elves'] } }); await S.attack([['Hill Giant', 1], ['Grizzly Bears', 1]], [], { stop: 'block' }); await block('Llanowar Elves', 'Grizzly Bears'); S.ok('…a creature that blocks can’t be tapped for it', !(await block('Hollow Warrior', 'Hill Giant'))); fresh();
}
{ // Hipparion
  const t = async (a, pool) => { S.table({ 0: { battlefield: [a] }, 1: { battlefield: ['Hipparion'] } }); await S.attack([[a, 1]], [], { stop: 'block' }); G.players[1].pool = { W: 0, U: 0, B: 0, R: 0, G: 0, C: pool }; const r = await block('Hipparion', a); return r + ' ' + (G.players[1].pool || { C: 0 }).C; };
  S.eq('Hipparion blocks a 2/2 for nothing', await t('Grizzly Bears', 1), 'true 1'); S.eq('…a 3/3 for {1}', await t('Hill Giant', 1), 'true 0'); S.eq('…not without the {1}', await t('Hill Giant', 0), 'false 0');
}
{ // Heat Wave
  const t = async (b, life, say) => { S.table({ 0: { battlefield: ['Heat Wave', 'Hill Giant'] }, 1: { battlefield: [b] } }); G.players[1].life = life; await S.attack([['Hill Giant', 1]], [], { stop: 'block' }); if (say) S.say(say); const r = await block(b, 'Hill Giant'); fresh(); return r + ' ' + G.players[1].life; };
  S.eq('Heat Wave: a green creature blocks for 1 life', await t('Grizzly Bears', 20, 'yes'), 'true 19'); S.eq('…not when its player won’t', await t('Grizzly Bears', 20, 'no'), 'false 20'); S.eq('…a blue one can’t', await t('Merfolk of the Pearl Trident', 20), 'false 20');
  S.table({ 0: { battlefield: ['Hill Giant'] }, 1: { battlefield: ['Heat Wave', 'Grizzly Bears'] } }); await S.attack([['Hill Giant', 1]], [], { stop: 'block' }); S.eq('…its own player’s creatures block for nothing', await block('Grizzly Bears', 'Hill Giant') + ' ' + G.players[1].life, 'true 40');
}
{ // Cunning Giant
  const t = async (say, blk) => { S.table({ 0: { battlefield: ['Cunning Giant'] }, 1: { battlefield: ['Hill Giant', 'Llanowar Elves'] } }); await S.attack([['Cunning Giant', 1]], blk || [], { stop: 'block' }); if (say !== undefined) S.say(say); await S.to('main2', 8); fresh(); return G.players[1].life + ' ' + S.zone('graveyard', 1); };
  S.eq('Cunning Giant unblocked: its damage goes to a creature', await t('Hill Giant'), '40 Hill Giant'); S.eq('…or to the player', await t(null), '36 '); S.eq('…not when it is blocked', await t(undefined, [['Llanowar Elves', 'Cunning Giant']]), '40 Llanowar Elves');
}
{ // Butcher Orgg
  const t = async (says, blk) => { S.table({ 0: { battlefield: ['Butcher Orgg'] }, 1: { battlefield: ['Hill Giant', 'Llanowar Elves', 'Grizzly Bears'] } }); await S.attack([['Butcher Orgg', 1]], blk || [], { stop: 'block' }); S.say(...says); await S.to('main2', 8); fresh(); return G.players[1].life + ' ' + S.zone('graveyard', 1).split(', ').sort().join(', '); };
  S.eq('Butcher Orgg: 3 to a Hill Giant, 1 to the Elves, 2 to the player', await t([['Hill Giant', 'Llanowar Elves'], 3, 1]), '38 Hill Giant, Llanowar Elves'); S.eq('…all to the player although it is blocked', await t([null], [['Grizzly Bears', 'Butcher Orgg']]), '34 '); S.eq('…blocked by one, it kills another', await t([['Hill Giant'], 6], [['Grizzly Bears', 'Butcher Orgg']]), '40 Hill Giant');
}
{ // Loot, the Anomaly: -2/4
  S.table({ 0: { battlefield: ['Loot, the Anomaly', 'Hill Giant'] }, 1: { battlefield: [] } }); await S.attack([['Loot, the Anomaly', 1]]); S.eq('Loot: -2 power deals 2 damage', G.players[1].life, 38);
  const w = S.x('Loot, the Anomaly'); w.counters['+1/+1'] = 3; G.seq++; S.eq('…with +3 it is 1', strikeOf(w, 0), 1); w.counters['+1/+1'] = 2; G.seq++; S.eq('…with +2 it is 0', strikeOf(w, 0), 0);
  S.table({ 0: { battlefield: ['Grizzly Bears'] } }); const g = S.x('Grizzly Bears'); g.counters['-1/-1'] = 1; g.bonT = [-3, 0]; G.seq++; S.eq('…others with negative power deal nothing', pt(g, 0)[0] + ' ' + strikeOf(g, 0), '-2 0');
}
{ // Masako the Humorless
  const t = async (own, more) => { S.table({ 0: { battlefield: ['Grizzly Bears', ...(own ? ['Masako the Humorless'] : [])] }, 1: { battlefield: [['Hill Giant', { tapped: true }], ...(own ? [] : more || [])] } }); await S.attack([['Grizzly Bears', 1]], [], { stop: 'block' }); return await block('Hill Giant', 'Grizzly Bears'); };
  S.eq('Masako: a tapped creature blocks', await t(false, ['Masako the Humorless']), true); S.eq('…not without her', await t(false), false); S.eq('…not when an opponent has her', await t(true), false);
}
{ // Gorm the Great: a request, as for "must be blocked if able"
  S.table({ 0: { battlefield: ['Gorm the Great'] }, 1: { battlefield: ['Hill Giant', 'Grizzly Bears'] } }); await S.attack([['Gorm the Great', 1]], [], { stop: 'block' });
  S.ok('Gorm must be blocked', /must be blocked if able/.test(blockReqMissing(1)), blockReqMissing(1)); await block('Hill Giant', 'Gorm the Great'); S.ok('…by two', /two or more/.test(blockReqMissing(1)), blockReqMissing(1)); await block('Grizzly Bears', 'Gorm the Great'); S.eq('…then it is fine', blockReqMissing(1), '');
  S.table({ 0: { battlefield: ['Gorm the Great'] }, 1: { battlefield: ['Hill Giant'] } }); await S.attack([['Gorm the Great', 1]], [], { stop: 'block' }); await block('Hill Giant', 'Gorm the Great'); S.eq('…one is enough when there is no other', blockReqMissing(1), '');
  S.table({ 0: { battlefield: ['Gorm the Great'] }, 1: { battlefield: ['Hill Giant', 'Grizzly Bears'] } }); G.players[1].bot = true; await S.attack([['Gorm the Great', 1]], [], { stop: 'block' }); S.eq('…a bot blocks with both', blockersOf(S.x('Gorm the Great').uid).length, 2); G.players[1].bot = false;
}
{ // Invasion Plans
  S.table({ 0: { battlefield: ['Invasion Plans', 'Hill Giant', 'Colossal Dreadmaw'] }, 1: { battlefield: ['Grizzly Bears', 'Llanowar Elves'] } }); S.say('Hill Giant', 'Colossal Dreadmaw'); await S.attack([['Hill Giant', 1], ['Colossal Dreadmaw', 1]], [], { stop: 'block' });
  const b = n => { const x = S.x(n), f = x.blk != null && findInst(x.blk); return f ? f.x.card.name : 'nothing'; };
  S.eq('Invasion Plans: the attacker says what each creature blocks', b('Grizzly Bears') + ', ' + b('Llanowar Elves'), 'Hill Giant, Colossal Dreadmaw'); S.ok('…"nothing" is no choice (all creatures block if able)', !ASK.some(a => /block\?.*nothing/.test(a)), ASK.join(' // ')); fresh();
  S.table({ 0: { battlefield: ['Hill Giant'] }, 1: { battlefield: ['Grizzly Bears'] } }); await S.attack([['Hill Giant', 1]], [], { stop: 'block' }); S.ok('…without it the defender decides', S.x('Grizzly Bears').blk == null && blocksOpen(1));
  S.table({ 0: { battlefield: ['Invasion Plans', 'Hill Giant', 'Colossal Dreadmaw'] }, 1: { battlefield: ['Grizzly Bears'] } }); G.players[0].bot = true; await S.attack([['Hill Giant', 1], ['Colossal Dreadmaw', 1]], [], { stop: 'block' }); S.ok('…a bot attacker chooses too', S.x('Grizzly Bears').blk != null); G.players[0].bot = false;
}
{ // bands with other legendary creatures: Mountain Stronghold (red), Cathedral of Serra (white) …
  const L = ['Kari Zev, Skyship Raider', 'Isamaru, Hound of Konda', 'Grizzly Bears'];
  S.table({ 0: { battlefield: ['Mountain Stronghold', ...L] }, 1: { battlefield: ['Hill Giant'] } });
  S.eq('Mountain Stronghold: a red legendary creature has it', L.map(n => OX.u2.bwo(S.x(n))).join(), 'true,false,false');
  S.say(['Kari Zev', 'Isamaru']); await S.attack([[L[0], 1], [L[1], 1], [L[2], 1]], [], { stop: 'attack' }); nextPhase(); await S.idle(); await S.settle(); S.eq('…a band of legendary creatures', S.x(L[0]).s3band != null && S.x(L[0]).s3band === S.x(L[1]).s3band && S.x(L[2]).s3band == null, true); fresh();
  if (phase() !== 'block') { nextPhase(); await S.idle(); await S.settle(); }
  await block('Hill Giant', L[1]); S.say(0); await S.to('main2', 8); S.eq('…I divide the damage of what blocks the band', S.at(L[1]) + ' ' + S.at('Hill Giant'), 'P0 battlefield 2/2 tapped P1 graveyard'); S.ok('…', S.said(/band/).length > 0, LOGS.slice(-9).join('/')); fresh();
  S.table({ 0: { battlefield: ['Mountain Stronghold', ...L] } }); S.say(['Kari Zev', 'Grizzly Bears'], null); await S.attack([[L[0], 1], [L[2], 1]], [], { stop: 'attack' }); nextPhase(); await S.idle(); await S.settle(); S.ok('…not with a creature that isn’t legendary', S.x(L[0]).s3band == null); fresh();
  for (const [l, c, o] of [['Cathedral of Serra', 'Isamaru, Hound of Konda', 'Kari Zev, Skyship Raider'], ["Adventurers' Guildhouse", 'Radha, Heir to Keld', 'Isamaru, Hound of Konda'], ['Unholy Citadel', 'Drana, Kalastria Bloodchief', 'Isamaru, Hound of Konda'], ["Seafarer's Quay", 'Azami, Lady of Scrolls', 'Isamaru, Hound of Konda']]) { S.table({ 0: { battlefield: [l, c, o] } }); S.eq(l, OX.u2.bwo(S.x(c)) + ' ' + OX.u2.bwo(S.x(o)), 'true false'); }
}
{ // Cover of Winter
  S.table({ 0: { battlefield: ['Hill Giant', 'Colossal Dreadmaw'] }, 1: { battlefield: [['Cover of Winter', { counters: { age: 2 } }], 'Grizzly Bears'] } }); await S.attack([['Hill Giant', 1], ['Colossal Dreadmaw', 1]], [['Grizzly Bears', 'Colossal Dreadmaw']]);
  S.eq('Cover of Winter with 2 age counters: 1 from the Giant, 4 − 2 from the Dreadmaw', G.players[1].life, 37); S.eq('…the blocker still gets its part', S.at('Grizzly Bears'), 'P1 graveyard');
  S.table({ 0: { battlefield: ['Hill Giant', ['Cover of Winter', { counters: { age: 2 } }]] }, 1: { battlefield: [] } }); await S.attack([['Hill Giant', 1]]); S.eq('…not for damage to others', G.players[1].life, 37);
}
{ // Rock Hydra
  S.table({ 0: { battlefield: [['Rock Hydra', { counters: { '+1/+1': 5 } }]], hand: ['Lightning Bolt', 'Lightning Bolt'] } }); S.say('Rock Hydra'); await S.play('Lightning Bolt'); S.eq('Rock Hydra: a Bolt takes three counters off', S.at('Rock Hydra') + ' ' + (S.x('Rock Hydra').dmg || 0), 'P0 battlefield 2/2 0'); S.say('Rock Hydra'); await S.play('Lightning Bolt'); S.eq('…then the last two', S.at('Rock Hydra'), 'P0 graveyard');
  S.table({ 0: { battlefield: [['Hill Giant', { counters: { '+1/+1': 5 } }]], hand: ['Lightning Bolt'] } }); S.say('Hill Giant'); await S.play('Lightning Bolt'); S.eq('…no other creature does it', S.at('Hill Giant') + ' ' + S.x('Hill Giant').dmg, 'P0 battlefield 8/8 3');
}
{ // Immortal Coil
  S.table({ 0: { battlefield: ['Hill Giant'] }, 1: { battlefield: ['Immortal Coil'], graveyard: ['Forest', 'Island', 'Swamp', 'Mountain', 'Plains'] } }); await S.attack([['Hill Giant', 1]]); S.eq('Immortal Coil: 3 damage become 3 cards exiled', G.players[1].life + ' ' + G.players[1].z.graveyard.length + ' ' + G.players[1].z.exile.length, '40 2 3');
  await S.turn(0); await S.attack([['Hill Giant', 1]]); await S.settle(); S.eq('…with an empty graveyard the game is lost', !!G.players[1].lost, true);
  S.table({ 0: { battlefield: ['Immortal Coil', 'Hill Giant'], graveyard: ['Forest'] } }); await S.attack([['Hill Giant', 1]]); S.eq('…other players are dealt damage', G.players[1].life, 37);
}
{ // Deification
  const t = async (cre, loy, type) => { S.table({ 0: { battlefield: [['Deification', { chosen: type || 'Jace' }], ['Jace Beleren', { counters: { loyalty: loy } }], ...(cre ? ['Grizzly Bears'] : [])] }, 1: { battlefield: ['Colossal Dreadmaw'] } }); await S.turn(1); const j = S.x('Jace Beleren'); await toggleAttack(S.x('Colossal Dreadmaw'), 1, 0); S.x('Colossal Dreadmaw').atkPW = j.uid; await S.to('main2', 8); return S.at('Jace Beleren').replace(/ .*? /, ' ') + ' ' + (j.counters || {}).loyalty; };
  S.table({ 0: { battlefield: [['Deification', { chosen: 'Jace' }], ['Jace Beleren', { counters: { loyalty: 3 } }], 'Grizzly Bears'], hand: ['Lightning Bolt', 'Lightning Bolt'] } }); S.say('Jace Beleren'); await S.play('Lightning Bolt'); S.eq('Deification: Jace keeps one loyalty counter', S.at('Jace Beleren') + ' ' + S.x('Jace Beleren').counters.loyalty, 'P0 battlefield 1'); S.say('Jace Beleren'); await S.play('Lightning Bolt'); S.eq('…also the last one', S.at('Jace Beleren') + ' ' + S.x('Jace Beleren').counters.loyalty, 'P0 battlefield 1');
  S.table({ 0: { battlefield: [['Deification', { chosen: 'Jace' }], ['Jace Beleren', { counters: { loyalty: 3 } }]], hand: ['Lightning Bolt'] } }); S.say('Jace Beleren'); await S.play('Lightning Bolt'); S.eq('…not without a creature', S.at('Jace Beleren'), 'P0 graveyard');
  S.table({ 0: { battlefield: [['Deification', { chosen: 'Chandra' }], ['Jace Beleren', { counters: { loyalty: 3 } }], 'Grizzly Bears'], hand: ['Lightning Bolt'] } }); S.say('Jace Beleren'); await S.play('Lightning Bolt'); S.eq('…not for another type', S.at('Jace Beleren'), 'P0 graveyard');
}
{ // Ogre Enforcer
  S.table({ 0: { battlefield: ['Ogre Enforcer'], hand: ['Lightning Bolt', 'Lightning Bolt', 'Flame Slash'] } }); for (let i = 0; i < 2; i++) { S.say('Ogre Enforcer'); await S.play('Lightning Bolt'); } S.eq('Ogre Enforcer lives with two Bolts', S.at('Ogre Enforcer') + ' ' + S.x('Ogre Enforcer').dmg, 'P0 battlefield 4/4 6'); S.say('Ogre Enforcer'); await S.play('Flame Slash'); S.eq('…4 from one source kill it', S.at('Ogre Enforcer'), 'P0 graveyard');
  S.table({ 0: { battlefield: ['Air Elemental'], hand: ['Lightning Bolt', 'Lightning Bolt'] } }); for (let i = 0; i < 2; i++) { S.say('Air Elemental'); await S.play('Lightning Bolt'); } S.eq('…others die', S.at('Air Elemental'), 'P0 graveyard');
}
{ // Ghostly Flame
  const t = async f => { S.table({ 0: { battlefield: f ? ['Ghostly Flame'] : [], hand: ['Pyroclasm'] }, 1: { battlefield: ['White Knight', 'Silver Knight'] } }); await S.play('Pyroclasm'); return S.zone('graveyard', 1); };
  S.eq('Without Ghostly Flame protection from red stops Pyroclasm', await t(false), 'White Knight'); S.eq('…with it the damage is colourless', (await t(true)).split(', ').sort().join(), 'Silver Knight,White Knight');
  S.table({ 0: { battlefield: ['Ghostly Flame', 'Hill Giant'], hand: ['Lightning Bolt'] }, 1: { battlefield: ['Silver Knight'] } }); S.eq('…a red spell still can’t target it', OX.u2.asSrc(S.x('Lightning Bolt')).card.name + ' ' + !!protectedFrom(S.x('Silver Knight'), 1, S.x('Lightning Bolt')), 'Lightning Bolt true'); S.ok('…a red creature still can’t block or be blocked by it', !!cantBlock(S.x('Hill Giant'), 0, S.x('Silver Knight'), 1));
  S.table({ 0: { battlefield: ['Circle of Protection: Red', 'Ghostly Flame'] }, 1: { battlefield: ['Hill Giant'] } }); await S.act('Circle of Protection: Red', 0); await S.settle(); S.ok('…and a Circle of Protection: Red finds no red source', S.said(/no red source|no such source/).length > 0, LOGS.slice(-4).join('/'));
}
{ // Tapestry Warden
  S.table({ 0: { battlefield: ['Tapestry Warden', 'Wall of Omens', 'Hill Giant'] } }); const pw = OX.crewPt('station'); S.eq('Tapestry Warden: 0/4 stations with 4, 3/4 with 4, 3/3 with 3', ['Wall of Omens', 'Tapestry Warden', 'Hill Giant'].map(n => pw(S.x(n), 0)[0]).join(), '4,4,3'); S.eq('…it crews with its power', OX.crewPt('crew')(S.x('Wall of Omens'), 0)[0], 0); S.eq('…others’ creatures too', pw(S.put('Wall of Omens', 1), 1)[0], 0);
}
S.eq('nothing is left to do by hand', S.byHand().join(' / '), '');
