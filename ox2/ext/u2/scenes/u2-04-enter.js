// u2: enter
const FILL = () => ({ W: 20, U: 20, B: 20, R: 20, G: 20, C: 20 }), spent = p => { const o = G.players[p].pool || FILL(); return (20 - o.C) + ['W', 'U', 'B', 'R', 'G'].map(c => c.repeat(20 - o[c])).join(''); };
const paid = async (n, ...say) => { S.say(...say); G.players.forEach(pl => { pl.pool = FILL(); }); await S.cast(n); const r = S.stack().length ? spent(0) : 'not cast'; ANSWERS.length = 0; return r; };
const go = async (n, z, ...say) => { const x = typeof n === 'string' ? S.x(n, null, z) : n; G.players[0].pool = FILL(); S.say(...say); const r = await OX.mayDo(x.uid, 0); await S.idle(); const f = findInst(x.uid); ANSWERS.length = 0; const at = (r ? f ? f.zone : 'gone' : 'no') + ' ' + spent(0); await S.settle(); return at; };
const T = (bf, more, opp) => S.table({ 0: { battlefield: bf, ...(more || {}) }, 1: { battlefield: ['Grizzly Bears'], ...(opp || {}) } });
const poor = async (bf, more, opp, fn) => { S.mana = false; T(bf, more, opp); G.players.forEach(pl => { pl.pool = null; }); try { return await fn(); } finally { S.mana = true; } };

const fresh = () => { ANSWERS.length = 0; };
{ // Null Chamber
  S.table({ 0: { battlefield: [], hand: ['Null Chamber', 'Lightning Bolt', 'Sol Ring', 'Tarfire', 'Wasteland', 'Forest'] }, 1: { battlefield: [] } }); S.say('Lightning Bolt', 'P1', 'Wasteland'); await S.play('Null Chamber'); fresh();
  S.eq('Null Chamber: both names are noted', (S.x('Null Chamber').chosenNames || []).join(), 'Lightning Bolt,Wasteland');
  S.ok('…a spell with the first name can’t be cast', !!castLock(0, S.x('Lightning Bolt').card, 'hand') && !!castLock(1, S.x('Lightning Bolt').card, 'hand')); S.eq('…others can', castLock(0, S.x('Sol Ring').card, 'hand') || '', '');
  await playCard(findInst(S.x('Wasteland').uid)); await S.idle(); S.eq('…a land with the second name can’t be played', S.at('Wasteland'), 'P0 hand'); await playCard(findInst(S.x('Forest').uid)); await S.idle(); S.eq('…another can', S.at('Forest'), 'P0 battlefield');
}
{ // Frankenstein's Monster
  S.table({ 0: { hand: ["Frankenstein's Monster"], graveyard: ['Hill Giant', 'Grizzly Bears', 'Air Elemental', 'Forest'] } }); S.say(3, '+2/+0', '+1/+1', '+0/+2'); await S.play("Frankenstein's Monster"); fresh(); S.eq("Frankenstein's Monster with X = 3: three cards, three counters", S.at("Frankenstein's Monster") + ' ' + S.zone('graveyard') + ' ' + G.players[0].z.exile.length, 'P0 battlefield 3/4 Forest 3');
  S.table({ 0: { hand: ["Frankenstein's Monster"], graveyard: ['Hill Giant', 'Forest'] } }); S.say(2); await S.play("Frankenstein's Monster"); fresh(); S.eq('…not enough creature cards: into the graveyard', S.at("Frankenstein's Monster") + ' ' + S.at('Hill Giant'), 'P0 graveyard P0 graveyard');
  S.table({ 0: { hand: ["Frankenstein's Monster"], graveyard: ['Hill Giant'] } }); S.say(0); await S.play("Frankenstein's Monster"); fresh(); S.eq('…X = 0: a 0/1', S.at("Frankenstein's Monster") + ' ' + S.at('Hill Giant'), 'P0 battlefield 0/1 P0 graveyard');
}
{ // Molten Sentry
  const r0 = Math.random; const t = async v => { S.table({ 0: { hand: ['Molten Sentry'] } }); Math.random = () => v; try { await S.play('Molten Sentry'); } finally { Math.random = r0; } return S.at('Molten Sentry') + ' ' + S.kw('Molten Sentry'); };
  S.eq('Molten Sentry, heads', await t(0.1), 'P0 battlefield 5/2 haste'); S.eq('…tails', await t(0.9), 'P0 battlefield 2/5 defender');
  S.table({ 0: { battlefield: [], graveyard: ['Molten Sentry'] } }); Math.random = () => 0.9; try { putOnto(S.x('Molten Sentry'), 0, false); await S.idle(); await S.settle(); } finally { Math.random = r0; } S.eq('…put onto the battlefield some other way', S.at('Molten Sentry'), 'P0 battlefield 2/5');
}
{ // Psychic Paper
  S.table({ 0: { battlefield: ['Psychic Paper', 'Grizzly Bears', 'Hill Giant'] }, 1: { battlefield: ['Air Elemental'] } }); const g = S.x('Grizzly Bears'), h = S.x('Hill Giant'); S.say('Grizzly Bears', 'Llanowar Elves', 'Elf'); await S.act('Psychic Paper', 0); await S.settle(); await S.idle(); checkState(); fresh();
  S.eq('Psychic Paper: name and type are what was chosen', g.card.name + ' / ' + typeOf(g), 'Llanowar Elves / Creature — Elf'); S.eq('…ward', S.kw(g), 'ward'); S.ok('…can’t be blocked', !!cantBlock(S.x('Air Elemental'), 1, g, 0)); S.eq('…its size stays', pt(g, 0).join('/'), '2/2');
  S.say('Hill Giant', 'Grizzly Bears', 'Bear'); await S.act('Psychic Paper', 0); await S.settle(); await S.idle(); checkState(); fresh(); S.eq('…moved: the first is itself again, the other what is chosen now', g.card.name + ' ' + typeOf(g) + ' / ' + h.card.name + ' ' + typeOf(h), 'Grizzly Bears Creature — Bear / Grizzly Bears Creature — Bear');
  await S.kill('Psychic Paper'); checkState(); S.eq('…gone with the Paper', h.card.name + ' ' + typeOf(h) + ' ' + !!cantBlock(S.x('Air Elemental'), 1, h, 0), 'Hill Giant Creature — Giant false');
}
{ // Paleontologist's Pick-Axe // Dinosaur Headdress
  const N = "Paleontologist's Pick-Axe // Dinosaur Headdress"; S.table({ 0: { battlefield: [N, 'Grizzly Bears', 'Llanowar Elves'], graveyard: ['Air Elemental', 'Hill Giant'] } });
  S.say(['Air Elemental', 'Hill Giant'], 'Grizzly Bears', 'Hill Giant'); await S.act("Paleontologist's", 'craft'); await S.settle(); await S.idle(); checkState(); await S.idle(); fresh(); const g = G.players[0].z.battlefield.find(x => (x.base || x.card).name === 'Grizzly Bears');
  S.eq('Dinosaur Headdress: the equipped creature is a copy of the chosen card', g.card.name + ' ' + pt(g, 0).join('/'), 'Hill Giant 3/3'); S.ok('…it was crafted with both', (S.x('Dinosaur') || S.x("Paleontologist's")).crafted.length === 2, ASK.slice(-5).join(' // '));
  const e = S.x('Dinosaur') || S.x("Paleontologist's"); S.say('Llanowar Elves', 'Air Elemental'); await S.act(e, 'attach'); await S.settle(); await S.idle(); checkState(); await S.idle(); fresh(); const l = G.players[0].z.battlefield.find(x => (x.base || x.card).name === 'Llanowar Elves'); S.eq('…moved: the Bears are Bears again, the Elves an Air Elemental', g.card.name + ' / ' + l.card.name + ' ' + S.kw(l), 'Grizzly Bears / Air Elemental flying');
}
{ // Ludevic // Olag
  S.table({ 0: { battlefield: ['Ludevic, Necrogenius // Olag, Ludevic\'s Hubris'], graveyard: ['Air Elemental', 'Hill Giant', 'Forest'] } }); S.say(['Air Elemental', 'Hill Giant'], 'Air Elemental'); { const lu = S.x('Ludevic'); await activate(findInst(lu.uid), abilitiesOf(cardNow(lu))[0]); } await S.settle(); await S.idle(); checkState(); await S.idle(); fresh(); const o = G.players[0].z.battlefield[0];
  S.eq('Olag: a copy of the Air Elemental, 4/4, with a counter for each card', o.card.name + ' ' + pt(o, 0).join('/') + ' ' + (o.counters || {})['+1/+1'] + ' ' + S.kw(o), "Olag, Ludevic's Hubris 6/6 2 flying"); S.eq('…a legendary blue and black Zombie as well', typeOf(o) + ' ' + [...colorsOf(o.card)].sort().join(''), 'Legendary Creature — Elemental Zombie BU');
}
{ // Vesuvan Shapeshifter
  S.table({ 0: { hand: ['Vesuvan Shapeshifter'], battlefield: ['Hill Giant'] }, 1: { battlefield: ['Air Elemental'] } }); S.say('Air Elemental'); await S.play('Vesuvan Shapeshifter'); fresh(); const v = G.players[0].z.battlefield.find(x => (x.base || x.card).name === 'Vesuvan Shapeshifter');
  S.eq('Vesuvan Shapeshifter enters as a copy', v ? v.card.name + ' ' + pt(v, 0).join('/') : 'dead', 'Air Elemental 4/4'); S.say('yes'); await S.turn(0, 'upkeep'); await S.settle(); fresh(); S.eq('…in my upkeep it may be turned face down', v.faceDown + ' ' + pt(v, 0).join('/'), 'true 2/2');
  S.say('Hill Giant'); G.players[0].pool = { W: 20, U: 20, B: 20, R: 20, G: 20, C: 20 }; await activate(findInst(v.uid), { zone: 'battlefield', kind: 'faceup', cost: parseAbilityCost(fdCosts(v)[0].cost), effect: '', label: 'turn it face up' }); await S.settle(); await S.idle(); fresh(); S.eq('…and face up again as something else', v.card.name + ' ' + pt(v, 0).join('/') + ' ' + !!v.faceDown, 'Hill Giant 3/3 false');
  S.table({ 0: { hand: ['Vesuvan Shapeshifter'] }, 1: { battlefield: ['Air Elemental'] } }); S.say(null); await S.play('Vesuvan Shapeshifter'); fresh(); S.eq('…without a copy it is a 0/0 and dies', S.at('Vesuvan Shapeshifter'), 'P0 graveyard');
}
{ // the colour of a commander
  for (const [n, k] of [['Clara Oswald', 'blue'], ['The Prismatic Piper', 'red'], ['Faceless One', 'green']]) { S.table({}); const x = S.put(n, 0, 'command', { cmdr: true }); S.say(k); checkState(); await S.idle(); fresh(); S.eq(n + ': the chosen colour', [...colorsOf(x.card)].join('') + ' ' + [...colorIdentity(x.card)].join(''), { blue: 'U U', red: 'R R', green: 'G G' }[k]); if (n === 'Clara Oswald') { await S.play(x); S.eq('…on the battlefield as well', S.at('Clara Oswald') + ' ' + [...colorsOf(S.x('Clara Oswald').card)].join(''), 'P0 battlefield 2/6 U'); } }
  S.table({ 0: { battlefield: ['Clara Oswald'] } }); checkState(); await S.idle(); S.eq('…not when it isn’t the commander', colorsOf(S.x('Clara Oswald').card).size, 0);
}
{ // Skyway Robber
  S.table({ 0: { graveyard: ['Skyway Robber', 'Lightning Bolt', 'Sol Ring', 'Forest', 'Island', 'Grizzly Bears'] }, 1: { battlefield: [] } }); const w = S.x('Skyway Robber'); await playCard(findInst(w.uid), { alt: escapeOf(w.card).mana, kw: 'escape', exileGy: 5 }); await S.idle(); await S.settle(); S.eq('Skyway Robber escapes', S.at('Skyway Robber') + ' ' + G.players[0].z.exile.length, 'P0 battlefield 3/3 5');
  delete w.sick; S.say('Sol Ring'); await S.attack([['Skyway Robber', 1]]); fresh(); S.eq('…its hit casts one of the cards exiled with it', S.at('Sol Ring'), 'P0 battlefield'); if (S.at('Sol Ring') !== 'P0 battlefield') S.eq('DBG', JSON.stringify([w.oxEx, w.heldO, w.wasCf]) + ASK.slice(-4).join('//') + LOGS.slice(-6).join('//'), '');
  S.table({ 0: { battlefield: ['Skyway Robber'], exile: ['Sol Ring'] }, 1: { battlefield: [] } }); await S.attack([['Skyway Robber', 1]]); S.ok('…one that didn’t escape has no such ability', S.at('Sol Ring') === 'P0 exile' && !S.said(/Skyway Robber.*trigger/).length, LOGS.slice(-4).join('/'));
}
{ // Pharika's Spawn
  S.table({ 0: { graveyard: ["Pharika's Spawn", 'Forest', 'Forest', 'Island'] }, 1: { battlefield: ['Grizzly Bears'] }, 2: { battlefield: ['Gorgon Recluse'] } }); const w = S.x("Pharika's Spawn"); await playCard(findInst(w.uid), { alt: escapeOf(w.card).mana, kw: 'escape', exileGy: 3 }); await S.idle(); await S.settle();
  S.eq("Pharika's Spawn escapes with two counters", S.at("Pharika's Spawn"), 'P0 battlefield 5/6'); S.eq('…each opponent sacrifices a creature that is no Gorgon', S.at('Grizzly Bears') + ' ' + S.at('Gorgon Recluse'), 'P1 graveyard P2 battlefield 2/4');
  S.table({ 0: { hand: ["Pharika's Spawn"] }, 1: { battlefield: ['Grizzly Bears'] } }); await S.play("Pharika's Spawn"); S.eq('…cast from the hand it does neither', S.at("Pharika's Spawn") + ' ' + S.at('Grizzly Bears'), 'P0 battlefield 3/4 P1 battlefield 2/2');
}
{ // Gaea's Liege
  S.table({ 0: { battlefield: ["Gaea's Liege", 'Forest', 'Forest', 'Island'] }, 1: { battlefield: ['Forest', 'Forest', 'Forest', 'Forest', 'Island'] } }); S.eq("Gaea's Liege: my two Forests", S.at("Gaea's Liege"), 'P0 battlefield 2/2'); await S.attack([["Gaea's Liege", 1]], [], { stop: 'attack' }); S.eq('…attacking, the four of the defender', pt(S.x("Gaea's Liege"), 0).join('/'), '4/4'); await S.to('main2', 8); S.eq('…4 damage, then 2/2 again', G.players[1].life + ' ' + pt(S.x("Gaea's Liege"), 0).join('/'), '36 2/2');
}
{ // suspend X
  S.table({ 0: { hand: ['Benalish Commander'] } }); S.say(3); const x = S.x('Benalish Commander'); await setAside(findInst(x.uid), 'suspend'); await S.idle(); fresh(); S.eq('Benalish Commander suspended with three time counters', S.at(x) + ' ' + (x.counters || {}).time, 'P0 exile 3');
  await S.turn(0, 'upkeep'); await S.settle(); S.eq('…each one that comes off makes a Soldier', (x.counters || {}).time + ' ' + G.players[0].z.battlefield.filter(y => y.token).length, '2 1'); await S.turn(0, 'upkeep'); await S.settle(); await S.turn(0, 'upkeep'); await S.settle(); S.eq('…then it is cast: with three Soldiers and itself it is 4/4', S.at(x), 'P0 battlefield 4/4');
  await poor([['Plains', {}], ['Plains', {}]], { hand: ['Benalish Commander'] }, {}, async () => { const y = S.x('Benalish Commander'); await setAside(findInst(y.uid), 'suspend'); S.eq('…not with X = 0', S.at(y), 'P0 hand'); });
}
S.eq('nothing is left to do by hand', S.byHand().join(' / '), '');
