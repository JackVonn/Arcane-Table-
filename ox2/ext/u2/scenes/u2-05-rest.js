// u2: rest
const FILL = () => ({ W: 20, U: 20, B: 20, R: 20, G: 20, C: 20 }), spent = p => { const o = G.players[p].pool || FILL(); return (20 - o.C) + ['W', 'U', 'B', 'R', 'G'].map(c => c.repeat(20 - o[c])).join(''); };
const paid = async (n, ...say) => { S.say(...say); G.players.forEach(pl => { pl.pool = FILL(); }); await S.cast(n); const r = S.stack().length ? spent(0) : 'not cast'; ANSWERS.length = 0; return r; };
const go = async (n, z, ...say) => { const x = typeof n === 'string' ? S.x(n, null, z) : n; G.players[0].pool = FILL(); S.say(...say); const r = await OX.mayDo(x.uid, 0); await S.idle(); const f = findInst(x.uid); ANSWERS.length = 0; const at = (r ? f ? f.zone : 'gone' : 'no') + ' ' + spent(0); await S.settle(); return at; };
const T = (bf, more, opp) => S.table({ 0: { battlefield: bf, ...(more || {}) }, 1: { battlefield: ['Grizzly Bears'], ...(opp || {}) } });
const poor = async (bf, more, opp, fn) => { S.mana = false; T(bf, more, opp); G.players.forEach(pl => { pl.pool = null; }); try { return await fn(); } finally { S.mana = true; } };

const fresh = () => { ANSWERS.length = 0; }, idl = async () => { await S.settle(); await S.idle(); checkState(); await S.idle(); await S.settle(); }, FULL = () => ({ W: 20, U: 20, B: 20, R: 20, G: 20, C: 20 }), R0 = Math.random, rig = async (l, f) => { let i = 0; Math.random = () => (/roll|dice/i.test(new Error().stack) && i < l.length ? (l[i++] - 0.5) / 6 : 0.45); try { return await f(); } finally { Math.random = R0; } };
const names = l => l.map(q => q[0]).join(' | ');
{ // Wall of Shadows
  S.table({ 0: { battlefield: ['Wall of Shadows', 'Wall of Stone'] }, 1: { hand: ['Tunnel'] } }); const T = t => effectProgram(t).T[0], can = (t, n) => candidates(T(t), 1, S.x('Tunnel')).some(c => c.uid === S.x(n).uid);
  S.eq('Wall of Shadows: not a target of "target Wall"', can('Destroy target Wall.', 'Wall of Shadows') + ' ' + can('Destroy target Wall.', 'Wall of Stone'), 'false true'); S.eq('…but of "target creature" and "target Wall or artifact"', can('Destroy target creature.', 'Wall of Shadows') + ' ' + can('Destroy target Wall or artifact.', 'Wall of Shadows'), 'true true');
}
{ // Guardian Beast
  const g = () => { S.table({ 0: { battlefield: ['Guardian Beast', 'Sol Ring', 'Ornithopter'] }, 1: { battlefield: ['Aladdin'], hand: ['Steal Artifact', 'Disenchant'] } }); };
  g(); const can = n => candidates(effectProgram('Destroy target artifact.').T[0], 1, S.x('Steal Artifact')).some(c => c.uid === S.x(n).uid); S.eq('Guardian Beast: a noncreature artifact can’t be enchanted, a creature can', can('Sol Ring') + ' ' + can('Ornithopter'), 'false true'); await S.turn(1); S.say('Sol Ring'); await S.play('Disenchant'); fresh(); S.eq('…it is indestructible', S.at('Sol Ring') + ' ' + S.kw('Sol Ring'), 'P0 battlefield indestructible');
  S.say('Sol Ring'); await S.act('Aladdin', 0); await idl(); fresh(); S.eq('…nobody else gains control of it', S.at('Sol Ring'), 'P0 battlefield'); g(); await S.turn(1); S.x('Guardian Beast').tapped = true; G.seq++; S.eq('…tapped it protects nothing', can('Sol Ring') + ' ' + S.kw('Sol Ring'), 'true '); S.say('Sol Ring'); await S.act('Aladdin', 0); await idl(); fresh(); S.eq('…and control can change', S.at('Sol Ring'), 'P1 battlefield');
}
{ // Damping Engine
  S.table({ 0: { battlefield: ['Damping Engine', 'Forest', 'Forest', 'Forest'], hand: ['Hill Giant', 'Lightning Bolt', 'Grizzly Bears'] }, 1: { battlefield: ['Forest'], hand: ['Hill Giant'] } }); const no = (p, n) => !!castLock(p, S.x(n).card, 'hand'); S.eq('Damping Engine: whoever has the most permanents can cast no creature, but an instant', no(0, 'Hill Giant') + ' ' + no(0, 'Lightning Bolt') + ' ' + no(1, 'Hill Giant'), 'true false false');
  S.say('no'); await S.cast(S.x('Hill Giant', 0)); fresh(); S.eq('…refused', S.at(S.x('Hill Giant', 0)), 'P0 hand'); S.say('yes', 'Forest'); await S.play(S.x('Hill Giant', 0)); fresh(); S.eq('…a sacrificed permanent lifts it for the turn', S.zone('battlefield') + ' / ' + no(0, 'Grizzly Bears'), 'Damping Engine, Forest, Forest, Hill Giant / false');
  await S.turn(1); S.eq('…only for that turn', no(0, 'Grizzly Bears'), true);
}
{ // City in a Bottle
  S.table({ 0: { battlefield: ['City in a Bottle', 'Hill Giant', 'Kird Ape'], hand: ['City of Brass', 'Erg Raiders', 'Forest'] }, 1: { battlefield: ['Juzám Djinn', 'Sol Ring'] } }); await idl(); S.eq('City in a Bottle: cards from Arabian Nights are sacrificed', [S.zone('battlefield'), S.zone('battlefield', 1), S.zone('graveyard'), S.zone('graveyard', 1)].join(' / '), 'City in a Bottle, Hill Giant / Sol Ring / Kird Ape / Juzám Djinn');
  S.eq('…and can’t be cast or played', !!castLock(0, S.x('Erg Raiders').card, 'hand') + ' ' + !!OX.landWhy(S.x('City of Brass'), 0, 'hand') + ' ' + !!OX.landWhy(S.x('Forest'), 0, 'hand') + ' ' + !!castLock(0, S.x('Hill Giant').card, 'hand'), 'true true false false');
}
{ // Nephalia Academy
  S.table({ 0: { battlefield: ['Nephalia Academy'], hand: ['Hill Giant', 'Sol Ring'] }, 1: { hand: ['Mind Rot'] } }); await S.turn(1); G.players[0].z.hand = G.players[0].z.hand.filter(x => /Hill|Sol/.test(x.card.name)); S.say('P0'); await S.cast(S.x('Mind Rot')); await idl(); fresh(); S.eq('Nephalia Academy: cards an opponent makes me discard go on top of the library', S.zone('graveyard') + ' / ' + G.players[0].z.library.slice(0, 2).map(x => x.card.name).sort().join(', '), ' / Hill Giant, Sol Ring');
  S.table({ 0: { battlefield: ['Nephalia Academy'], hand: ['Faithless Looting', 'Hill Giant', 'Sol Ring'] } }); S.say('Hill Giant', 'Sol Ring'); await S.play('Faithless Looting'); fresh(); S.eq('…my own discards do not', G.players[0].z.graveyard.length, 3);
}
{ // God-Eternal Kefnet
  S.table({ 0: { battlefield: ['God-Eternal Kefnet'], library: ['Divination', 'Lightning Bolt'] } }); G.draws = null; G.players[0].pool = FULL(); S.say('yes', 'yes'); draw(0, 1); await S.idle(); S.eq('Kefnet: the first card drawn is revealed and triggers', S.stack().length, 1); G.players[0].pool = FULL(); await resolveTop(); await S.idle(); const p = G.players[0].pool || {}; S.eq('…the copy costs {2} less', S.stack().join() + ' ' + (20 - p.U) + ' ' + (20 - p.C), 'Divination 1 0'); await idl(); fresh();
  S.eq('…it is a copy: the card stays in hand, two more are drawn', S.zone('hand').split(', ').length + ' ' + /Divination/.test(S.zone('hand')) + ' ' + S.zone('graveyard'), '3 true '); draw(0, 1); await S.idle(); S.eq('…not for a later draw', S.stack().length, 0);
  S.table({ 0: { battlefield: ['God-Eternal Kefnet'], library: ['Hill Giant'] } }); G.draws = null; S.say('yes'); draw(0, 1); await S.idle(); fresh(); S.eq('…a creature card is revealed, and gives nothing', S.stack().length + ' ' + S.zone('hand') + ' ' + S.said(/reveals Hill Giant/).length, '0 Hill Giant 1');
}
{ // Bane Alley Broker
  S.table({ 0: { battlefield: ['Bane Alley Broker'], hand: ['Hill Giant'], library: ['Forest'] } }); S.say('Hill Giant'); await S.act('Bane Alley Broker', 0); await idl(); fresh(); const h = S.x('Hill Giant'), v = G.viewHand; S.eq('Bane Alley Broker exiles it face down', S.at(h) + ' ' + (h.hidBy != null), 'P0 exile true');
  G.viewHand = 0; const a = e4FdHidden(h); G.viewHand = 1; const b = e4FdHidden(h); G.viewHand = v; S.eq('…I may look at it, others may not', a + ' ' + b, 'false true'); S.x('Bane Alley Broker').tapped = false; S.say('Hill Giant'); await S.act('Bane Alley Broker', 1); await idl(); fresh(); S.eq('…and get it back', S.at(h), 'P0 hand');
}
{ // Panglacial Wurm
  S.table({ 0: { hand: ['Rampant Growth'], library: ['Forest', 'Panglacial Wurm'] } }); S.say('yes', 'Forest'); await S.play('Rampant Growth'); await idl(); fresh(); S.eq('Panglacial Wurm is cast while the library is searched', S.at('Panglacial Wurm') + ' / ' + S.at('Forest'), 'P0 battlefield 9/5 / P0 battlefield tapped');
  S.table({ 0: { hand: ['Demonic Tutor'], library: ['Sol Ring', 'Panglacial Wurm'] } }); S.say('no', 'Sol Ring'); await S.play('Demonic Tutor'); await idl(); fresh(); S.eq('…or not', S.at('Panglacial Wurm') + ' / ' + S.at('Sol Ring'), 'P0 library / P0 hand');
}
{ // Serum Powder
  S.table({ 0: { hand: ['Serum Powder', 'Forest', 'Hill Giant', 'Sol Ring', 'Forest', 'Forest', 'Forest'] }, 1: { hand: ['Forest'] } }); S.ok('Serum Powder is offered only to whoever holds it', !!OX.u2.powder(0) && !OX.u2.powder(1)); u2Powder(0); S.eq('…seven cards exiled, seven drawn', G.players[0].z.exile.length + ' ' + G.players[0].z.hand.length, '7 7');
}
{ // Zabaz
  for (const [bf, n] of [[['Zabaz, the Glimmerwasp', { counters: { '+1/+1': 1 } }], 2], [null, 1]]) { S.table({ 0: { battlefield: [...(bf ? [bf] : []), ['Arcbound Worker', { counters: { '+1/+1': 1 } }], 'Ornithopter'] } }); S.say('Ornithopter', 'yes'); await S.kill('Arcbound Worker'); await idl(); fresh(); S.eq(bf ? 'Zabaz: a modular trigger puts one counter more' : '…without Zabaz just as many', (S.x('Ornithopter').counters || {})['+1/+1'], n); }
}
{ // Ashiok
  S.table({ 0: { battlefield: [['Ashiok, Wicked Manipulator', { counters: { loyalty: 5 } }], 'Greed', 'Polluted Delta'], library: ['Hill Giant', 'Sol Ring', 'Forest', 'Island'] } }); await S.act('Greed', 0); await idl(); S.eq('Ashiok: two cards are exiled instead of paying 2 life', G.players[0].life + ' ' + S.zone('exile') + ' ' + S.zone('hand'), '40 Hill Giant, Sol Ring Forest'); S.say('Island'); await S.act('Polluted Delta', 0); await idl(); fresh(); S.eq('…a fetch land as well', G.players[0].life + ' ' + G.players[0].z.exile.length, '40 3');
  G.players[0].z.library.length = 1; await S.act('Greed', 0); S.eq('…with too few cards life is paid', G.players[0].life, 38); await idl(); S.table({ 0: { battlefield: ['Greed'] } }); await S.act('Greed', 0); await idl(); S.eq('…without Ashiok too', G.players[0].life + ' ' + G.players[0].z.exile.length, '38 0');
}
{ // Hivis
  S.table({ 0: { battlefield: ['Hivis of the Scale', 'Forest'] }, 1: { battlefield: ['Shivan Dragon'] } }); const it = []; ctxExtra(it, findInst(S.x('Hivis').uid)); S.ok('Hivis: the choice not to untap is in its menu', it.some(q => q[1] === 'x:stay'), names(it)); S.say('Shivan Dragon'); await S.act('Hivis', 0); await idl(); fresh(); S.eq('…it steals the Dragon', S.at('Shivan'), 'P0 battlefield 5/5'); S.x('Hivis').stay = true; await S.turn(1); await S.turn(0); S.eq('…and stays tapped with it', S.at('Hivis') + ' / ' + S.at('Shivan'), 'P0 battlefield 3/4 tapped / P0 battlefield 5/5'); delete S.x('Hivis').stay; await S.turn(1); await S.turn(0); await idl(); S.eq('…untapped, the Dragon goes back', S.at('Hivis') + ' / ' + S.at('Shivan'), 'P0 battlefield 3/4 / P1 battlefield 5/5');
}
{ // the short name of a legend after a preposition
  S.table({ 0: { battlefield: ['Mageta the Lion', 'Hill Giant'], hand: ['Forest', 'Forest'] }, 1: { battlefield: ['Grizzly Bears'] } }); S.say(['Forest', 'Forest']); await S.act('Mageta', 0); await idl(); fresh(); S.eq('Mageta: "all creatures except for Mageta"', S.at('Mageta') + ' / ' + S.at('Hill Giant') + ' / ' + S.at('Grizzly'), 'P0 battlefield 3/3 tapped / P0 graveyard / P1 graveyard');
}
{ // looking at face-down creatures
  for (const n of ['Lens of Clarity', 'Keeper of the Lens', 'Found Footage', null]) { S.table({ 0: { battlefield: n ? [n] : [] }, 1: { hand: ['Willbender'] } }); const w = S.x('Willbender'); moveInst(w.uid, 1, 'battlefield'); w.faceDown = true; w.base = w.card; bandSync(w); G.seq++; const v = G.viewHand, it = []; G.viewHand = 0; e4SeeFd(it, w, 'battlefield', 1); const it2 = []; G.viewHand = 2; e4SeeFd(it2, w, 'battlefield', 1); G.viewHand = v; S.eq((n || 'without it') + ': the face-down creature of an opponent', /Willbender/.test(names(it)) + ' ' + /Willbender/.test(names(it2)), n ? 'true false' : 'false false'); }
  S.table({ 0: { battlefield: ['Lens of Clarity'] } }); S.ok('Lens of Clarity: the top card of the library too', OX.statics('lookTop').some(e => e.p === 0));
}
{ // Circling Vultures
  S.table({ 0: { hand: ['Circling Vultures'], battlefield: ['Circling Vultures'], graveyard: ['Grizzly Bears'] } }); const x = S.x('Circling Vultures', 0, 'hand'), l = OX.u2.items(findInst(x.uid), 0); S.eq('Circling Vultures can be discarded', l.length + ' ' + l[0][1], '1 x:u2dis'); { const m = []; ctxExtra(m, findInst(x.uid)); S.ok('…it stands in the menu', m.some(q => q[1] === 'x:u2dis'), names(m)); } await ctxExtraAct('x:u2dis', findInst(x.uid)); S.eq('…and is', S.at(x), 'P0 graveyard'); S.eq('…not from the battlefield', OX.u2.items(findInst(S.x('Circling Vultures', 0, 'battlefield').uid), 0).length, 0);
}
{ // Sidequest
  const N = 'Sidequest: Play Blitzball // World Champion, Celestial Weapon', go = async d => { S.table({ 0: { battlefield: [N, [d, {}]] }, 1: { battlefield: [] } }); S.say(d, d); await S.attack([[d, 1]]); await S.to('main2', 8); await idl(); fresh(); const w = G.players[0].z.battlefield.find(x => (x.base || x.card).name === N); return !!w.flipped + ' ' + (w.att === S.x(d).uid); };
  S.eq('Sidequest: 6 damage turn it over and attach it', await go('Hill Giant') + ' / ' + await go('Shivan Dragon'), 'false false / true true');
}
{ // Land Equilibrium
  const go = async (a, b) => { S.table({ 0: { battlefield: ['Land Equilibrium', ...Array(a).fill('Island')] }, 1: { battlefield: Array(b).fill('Forest'), hand: ['Swamp'] } }); await S.turn(1); S.say('Forest'); await playCard(findInst(S.x('Swamp', 1).uid)); await idl(); fresh(); return S.zone('battlefield', 1); }; S.eq('Land Equilibrium: as many lands as I: a land is sacrificed', await go(1, 1), 'Swamp'); S.eq('…fewer: it stays', await go(2, 1), 'Forest, Swamp');
  S.table({ 0: { battlefield: ['Land Equilibrium'], hand: ['Swamp'] }, 1: { battlefield: ['Forest'] } }); await playCard(findInst(S.x('Swamp', 0).uid)); await idl(); S.eq('…not for its controller', S.zone('battlefield'), 'Land Equilibrium, Swamp');
}
{ // dice
  const veg = (bf, l, ...say) => rig(l, async () => { S.table({ 0: { battlefield: ['Vegetation Abomination', ...bf] } }); S.say(...say); await S.act('Vegetation', 0); await idl(); fresh(); return G.players[0].life - 40; });
  S.eq('a die without anything: 4', await veg([], [4]), 4); S.eq('Xenosquirrels: one more, one less, or left', [await veg([['Xenosquirrels', { counters: { '+1/+1': 2 } }]], [4], 'Make it 5'), S.x('Xenosquirrels').counters['+1/+1'], await veg([['Xenosquirrels', { counters: { '+1/+1': 2 } }]], [4], 'Make it 3'), await veg([['Xenosquirrels', { counters: { '+1/+1': 2 } }]], [4], 'Leave')].join(), '5,1,3,4');
  S.eq('Night Shift: 1 life makes a 5 a 6, and a Zombie comes', await veg(['Night Shift of the Living Dead'], [5], 'Make it 6') + ' ' + G.players[0].z.battlefield.filter(x => x.token).map(x => x.card.name).join(), '5 Zombie Employee');
  S.eq('Monitor Monitor: rerolled for {1}', await veg(['Monitor Monitor'], [1, 6], 'Reroll the 1'), 6); await rig([2], async () => { S.x('Monitor Monitor'); const y = S.put('Vegetation Abomination', 0); await S.act(y, 0); await idl(); }); S.eq('…once each turn', G.players[0].life, 48);
  const w = ['Vedalken Squirrel-Whacker', {}]; await rig([1, 5, 6], async () => { S.table({ 0: { hand: ['Vedalken Squirrel-Whacker'], battlefield: ['Vegetation Abomination'] } }); await S.play('Vedalken Squirrel-Whacker'); S.eq('Squirrel-Whacker enters as what was rolled', S.at('Vedalken'), 'P0 battlefield 1/5'); S.say('base power 1'); await S.act('Vegetation', 0); await idl(); fresh(); }); S.eq('…a later 6 is exchanged with its base power', G.players[0].life + ' ' + S.at('Vedalken'), '41 P0 battlefield 6/5');
}
{ // Enhanced Surveillance
  S.table({ 0: { battlefield: ['Doom Whisperer', 'Enhanced Surveillance'] } }); S.say('yes'); await S.act('Doom Whisperer', 0); await idl(); fresh(); S.ok('Enhanced Surveillance: four cards instead of two', S.said(/surveils 4/).length === 1, LOGS.slice(-3).join('/')); S.table({ 0: { battlefield: ['Doom Whisperer', 'Enhanced Surveillance'] } }); S.say('no'); await S.act('Doom Whisperer', 0); await idl(); fresh(); S.ok('…or two', S.said(/surveils 2/).length === 1);
}
{ // The Enigma Jewel // Locus of Enlightenment
  const N = 'The Enigma Jewel // Locus of Enlightenment'; S.table({ 0: { battlefield: [N, 'Royal Assassin', 'Llanowar Elves', 'Forest'], graveyard: ['Grizzly Bears', 'Prodigal Pyromancer', 'Doom Whisperer', 'Hill Giant'] } }); S.say(['Royal Assassin', 'Llanowar Elves', 'Prodigal Pyromancer', 'Doom Whisperer']); await S.act('The Enigma', 'craft'); await idl(); fresh(); const e = G.players[0].z.battlefield.find(x => (x.base || x.card).name === N);
  S.eq('Locus of Enlightenment has the abilities of the crafted cards', !!e.flipped + ' ' + abilitiesOf(cardNow(e)).map(a => String(a.label).split(':')[0]).sort().join(' | '), 'true Pay 2 life | {T} | {T}'); delete e.sick; S.say('P1', 'yes', 'P1'); await S.act(e, '1 damage'); await idl(); fresh(); S.eq('…used, and copied', G.players[1].life, 38); e.tapped = false; S.eq('…each once a turn', usableAbilities(e, 0).some(a => /1 damage/.test(a.effect)), false);
}
{ // Zur's Weirding
  const go = async (...say) => { S.table({ 0: { battlefield: ["Zur's Weirding"] }, 1: { library: ['Hill Giant', 'Sol Ring'] } }); S.say(...say); draw(1, 1); await S.idle(); await idl(); fresh(); return S.life() + ' ' + S.zone('hand', 1) + ' / ' + S.zone('graveyard', 1); }; S.eq("Zur's Weirding: another player pays 2 life", await go('yes'), '38/40/40  / Hill Giant'); S.eq('…the next one may', await go('no', 'yes'), '40/40/38  / Hill Giant'); S.eq('…nobody does: it is drawn', await go('no', 'no'), '40/40/40 Hill Giant / ');
}
{ // radiation
  const go = async bf => { S.table({ 0: { battlefield: bf, library: ['Wastes', 'Hill Giant', 'Forest', 'Sol Ring', 'Grizzly Bears'] } }); await S.turn(0, 'upkeep'); G.players[0].z.library = [...['Hill Giant', 'Forest', 'Sol Ring'].map(n => S.x(n, 0, 'library') || S.put(n, 0, 'library')), ...G.players[0].z.library.filter(x => !/Hill|Forest|Sol/.test(x.card.name))]; G.players[0].z.library.unshift(S.put('Wastes', 0, 'exile')); G.players[0].z.exile.length = 0; G.players[0].rad = 3; await S.to('main1'); await idl(); return G.players[0].life + ' ' + G.players[0].rad + ' ' + S.zone('graveyard').split(', ').sort().join(', '); };
  S.eq('radiation: three cards milled, 1 life and a counter for each nonland card', await go([]), '38 1 Forest, Hill Giant, Sol Ring'); S.eq('Strong gains life instead', await go(['Strong, the Brutish Thespian']), '42 1 Forest, Hill Giant, Sol Ring');
}
{ // Orzhov Pontiff
  S.table({ 0: { hand: ['Orzhov Pontiff'], battlefield: ['Hill Giant'] }, 1: { battlefield: ['Grizzly Bears'] } }); S.say('+1/+1'); await S.play('Orzhov Pontiff'); await idl(); fresh(); S.eq('Orzhov Pontiff enters: my creatures grow', S.at('Hill Giant') + ' ' + S.at('Grizzly'), 'P0 battlefield 4/4 P1 battlefield 2/2'); S.say('Grizzly Bears'); await S.kill('Orzhov Pontiff'); await idl(); fresh(); S.eq('…it haunts the Bears', S.at('Orzhov Pontiff') + ' ' + (S.x('Orzhov Pontiff').s3ha === S.x('Grizzly').uid), 'P0 exile true'); S.put('Llanowar Elves', 1); S.say('-1/-1'); await S.kill('Grizzly Bears'); await idl(); fresh(); S.eq('…as they die it chooses again', S.at('Llanowar Elves'), 'P1 graveyard');
}
{ // Equinox
  const go = async (n, tg) => { S.table({ 0: { battlefield: ['Forest', 'Plains'] }, 1: { hand: [n], battlefield: [] } }); const q = S.put('Equinox', 0, 'battlefield'); q.att = S.x('Forest').uid; G.seq++; checkState(); await S.turn(1); S.x('Forest').tapped = false; if (tg) S.say(tg); await S.cast(S.x(n)); fresh(); S.say(n); const f = findInst(S.x('Forest').uid); await activate(f, abilitiesOf(cardNow(f.x)).find(a => /counter target/i.test(a.effect))); await S.idle(); fresh(); await idl(); return S.at('Plains') + ' ' + S.at(n); };
  S.eq('Equinox counters a spell that would destroy my land', await go('Stone Rain', 'Plains'), 'P0 battlefield P1 graveyard'); S.ok('…it was countered', S.said(/counter.*Stone Rain|Stone Rain.*counter/i).length >= 1); S.eq('…Armageddon as well', await go('Armageddon'), 'P0 battlefield P1 graveyard'); await go('Lightning Bolt', 'P0'); S.eq('…not a Lightning Bolt', G.players[0].life, 37);
}
{ // Lost in Thought, Volrath's Curse
  for (const [n, z, a, b] of [['Lost in Thought', { graveyard: ['Forest', 'Forest', 'Island', 'Sol Ring'] }, ['Forest', 'Island', 'Sol Ring'], () => G.players[1].z.graveyard.length], ["Volrath's Curse", {}, 'Sol Ring', () => S.zone('battlefield', 1)]]) {
    S.table({ 0: { battlefield: [n] }, 1: { battlefield: ['Prodigal Pyromancer', 'Sol Ring'], ...z } }); const y = S.x(n), h = S.x('Prodigal'); y.att = h.uid; G.seq++; checkState(); await S.turn(1); h.tapped = false; const bad = () => combatOn(h, 1).map(r => r.k).sort().join(); S.eq(n + ' holds it', bad() + ' ' + usableAbilities(h, 1).length, 'noAct,noAttack,noBlock 0');
    S.eq('…only its controller may pay', OX.u2.items(findInst(y.uid), 0).length + ' ' + OX.u2.items(findInst(y.uid), 1).length + ' ' + OX.u2.items(findInst(h.uid), 1).length, '0 1 1'); S.say(a); await OX.u2.act('x:u2ig:' + y.uid, findInst(y.uid), 1); fresh(); S.eq('…paid: free until end of turn', bad() + ' ' + usableAbilities(h, 1).length + ' ' + b(), n === 'Lost in Thought' ? ' 1 1' : ' 1 Prodigal Pyromancer'); await S.turn(2); S.eq('…then held again', bad(), 'noAct,noAttack,noBlock'); }
}
{ // Bewitching Leechcraft
  S.table({ 0: { battlefield: ['Bewitching Leechcraft'] }, 1: { battlefield: [['Hill Giant', { tapped: true, counters: { '+1/+1': 1 } }], ['Grizzly Bears', { tapped: true }]] } }); S.x('Bewitching').att = S.x('Hill Giant').uid; G.seq++; checkState(); await S.turn(1); S.eq('Bewitching Leechcraft: it untaps for a +1/+1 counter', S.at('Hill Giant') + ' ' + S.at('Grizzly'), 'P1 battlefield 3/3 P1 battlefield 2/2'); S.x('Hill Giant').tapped = true; await S.turn(0); await S.turn(1); S.eq('…without one it stays tapped', S.at('Hill Giant'), 'P1 battlefield 3/3 tapped');
}
{ // Centaur of Attention
  await rig([2, 2, 5, 1, 6, 2, 3], async () => { S.table({ 0: { hand: ['Centaur of Attention'] } }); await S.play('Centaur of Attention'); S.eq('Centaur of Attention: five results, two alike', S.x('Centaur').u2sto.join() + ' ' + S.at('Centaur'), '2,2,5,1,6 P0 battlefield 5/5'); S.say('Reroll the 5', 'Reroll the 1', 'No'); await S.to('attack'); await idl(); fresh(); S.eq('…some rolled again', S.x('Centaur').u2sto.join() + ' ' + S.at('Centaur'), '2,2,2,3,6 P0 battlefield 6/6'); });
}
{ // Pulmonic Sliver
  S.table({ 0: { battlefield: ['Pulmonic Sliver', 'Muscle Sliver', 'Grizzly Bears'] }, 1: { battlefield: ['Muscle Sliver'] } }); await S.kill(S.x('Muscle Sliver', 0)); await S.kill('Grizzly Bears'); await S.kill(S.x('Muscle Sliver', 1)); S.eq('Pulmonic Sliver: Slivers go on top of the library, others die', G.players[0].z.library[0].card.name + ' / ' + S.zone('graveyard') + ' / ' + G.players[1].z.library[0].card.name, 'Muscle Sliver / Grizzly Bears / Muscle Sliver');
  const m = S.put('Muscle Sliver', 0); S.eq('…its controller can choose otherwise', OX.u2.items(findInst(m.uid), 0).map(q => q[1]).join(), 'x:u2gy'); await OX.u2.act('x:u2gy', findInst(m.uid), 0); await S.kill(m); S.eq('…then it dies', S.at(m), 'P0 graveyard');
}
S.eq('nothing is left to do by hand', S.byHand().join(' / '), '');
