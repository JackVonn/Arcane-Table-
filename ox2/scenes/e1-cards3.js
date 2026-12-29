// single cards of batch F, played with the real cards
const dry = () => { S.mana = false; for (const q of G.players) { q.pool = null; q.rpool = null; } };
const run = async (t, o = {}) => { pushAbility(o.src || S.put('Sol Ring'), o.p || 0, t, { kind: 'trig', ctx: o.ctx || {} }); await S.settle(); };
const bf = (p, n) => G.players[p].z.battlefield.filter(x => x.card.name === n).length;
const Is = (w, n) => Array.from({ length: n }, () => w);
// Once and Future: three green mana or not
S.table({ 0: { hand: ['Once and Future'], graveyard: ['Hill Giant', 'Shock'], battlefield: Is('Forest', 4) } }); dry(); S.say('Hill Giant', 'Shock'); await S.play('Once and Future'); S.eq('adamant: both to the hand', S.at('Hill Giant') + ' ' + S.at('Shock') + ' ' + S.at('Once and Future'), 'P0 hand P0 hand P0 exile');
S.table({ 0: { hand: ['Once and Future'], graveyard: ['Hill Giant', 'Shock'], battlefield: ['Forest', 'Forest', 'Island', 'Island'] } }); dry(); S.say('Hill Giant', 'Shock'); await S.play('Once and Future'); S.eq('two green: one on top', S.at('Hill Giant') + ' ' + S.at('Shock') + ' ' + G.players[0].z.library[0].card.name, 'P0 hand P0 library Shock');
// The Cloning of Shredder
S.table({ 0: { hand: ['The Cloning of Shredder'], graveyard: ['Isamaru, Hound of Konda'] } }); S.say('Isamaru, Hound of Konda'); await S.play('The Cloning of Shredder'); { const t = G.players[0].z.battlefield.find(x => x.token); S.ok('chapter I: a Mutant that is not legendary', t && t.card.name === 'Isamaru, Hound of Konda' && /Mutant/.test(typeOf(t)) && !/Legendary/.test(typeOf(t)) && S.zone('exile').includes('Isamaru'), t && typeOf(t)); await S.turn(0, 'main1'); S.eq('chapter II: another one', G.players[0].z.battlefield.filter(x => x.token).length, 2); }
// Jackal (the trigger itself is watched by part t1)
const T1 = typeof OX.zoneDone === 'function';
if (T1) {
S.table({ 0: { battlefield: ['Jackal, Genius Geneticist'], hand: ['Isamaru, Hound of Konda', 'Hill Giant'] } }); { const j = S.x('Jackal'), k = pt(j, 0)[0]; j.counters['+1/+1'] = 1 - k; G.seq++; await S.play('Isamaru'); S.eq('mana value 1, power 1: a copy that is not legendary, and a counter', bf(0, 'Isamaru, Hound of Konda') + ' ' + pt(j, 0)[0], '2 2'); await S.play('Hill Giant'); S.eq('mana value 4: nothing', bf(0, 'Hill Giant') + ' ' + pt(j, 0)[0], '1 2'); }
}
// Lwaxana Troi
S.table({ 0: { battlefield: ['Lwaxana Troi, Charming Guest', 'Soul Warden'], hand: ['Hill Giant', 'Grizzly Bears'] } }); S.x('Lwaxana').sick = false; S.say('Soul Warden'); { const i = abilitiesOf(S.x('Lwaxana').card).findIndex(a => /additional time/.test(a.effect || '')); await S.act('Lwaxana', Math.max(0, i)); await S.settle(); const l0 = G.players[0].life; await S.play('Hill Giant'); S.eq('Soul Warden triggers twice', G.players[0].life - l0, 2); S.x('Lwaxana').tapped = false; G.seq++; await S.play('Grizzly Bears'); S.eq('untapped: once', G.players[0].life - l0, 3); }
// Zevlor
S.table({ 0: { battlefield: ['Zevlor, Elturel Exile'], hand: ['Shock', 'Lightning Bolt'] } }); S.x('Zevlor').sick = false; await S.act('Zevlor', 0); await S.settle(); S.say('P1'); await S.play('Shock'); S.eq('the other opponent too', S.life(), '40/38/38'); S.say('P1'); await S.play('Lightning Bolt'); S.eq('once', S.life(), '40/35/38');
S.table({ 0: { battlefield: ['Zevlor, Elturel Exile', 'Hill Giant'], hand: ['Shock'] } }); S.x('Zevlor').sick = false; await S.act('Zevlor', 0); await S.settle(); S.say('Hill Giant'); await S.play('Shock'); S.eq('a target of my own: no copy', S.life(), '40/40/40');
// Muck Drubb
S.table({ 0: { hand: ['Muck Drubb'], battlefield: ['Hill Giant'] }, 1: { hand: ['Murder'], battlefield: Is('Swamp', 3) } }); S.mana = true; await S.turn(1); S.say('Hill Giant'); await S.cast('Murder', 1); S.ok('Murder waits', S.stack().length === 1, S.stack().join('|')); S.say('Murder'); await S.play('Muck Drubb'); S.eq('it hits the Drubb', S.at('Hill Giant') + ' / ' + S.at('Muck Drubb'), 'P0 battlefield 3/3 / P0 graveyard');
// Mistcaller
S.table({ 0: { battlefield: ['Mistcaller'], graveyard: ['Hill Giant'], hand: ['Grizzly Bears'] } }); await S.act('Mistcaller', 0); await S.settle(); await run('Return target creature card from your graveyard to the battlefield.'); S.eq('exiled instead', S.at('Hill Giant'), 'P0 exile'); await S.play('Grizzly Bears'); S.eq('a creature that was cast enters', S.at('Grizzly Bears'), 'P0 battlefield 2/2'); await run('Create a 1/1 white Soldier creature token.'); S.eq('a token enters', G.players[0].z.battlefield.filter(x => x.token).length, 1);
// Infernal Kirin
S.table({ 0: { battlefield: ['Infernal Kirin'], hand: ['Kodama of the North Tree'] }, 1: { hand: ['Shock', 'Air Elemental', 'Serra Angel', 'Hill Giant'] } }); S.say('P1'); await S.play('Kodama of the North Tree'); S.eq('mana value 5 goes', G.players[1].z.hand.map(x => x.card.name).join(','), 'Shock,Hill Giant');
// Vengevine (from the graveyard: part t1)
if (T1) {
S.table({ 0: { graveyard: ['Vengevine'], hand: ['Grizzly Bears', 'Hill Giant'] } }); await S.play('Grizzly Bears'); S.eq('after the first', S.at('Vengevine'), 'P0 graveyard'); await S.play('Hill Giant'); S.eq('after the second', S.at('Vengevine'), 'P0 battlefield 4/3');
}
// Desolation
S.table({ 0: { battlefield: ['Desolation', 'Plains', 'Forest'], hand: ['Isamaru, Hound of Konda'] }, 1: { battlefield: ['Plains'] } }); dry(); await S.play('Isamaru'); S.say('Plains'); await S.to('end'); await S.settle(); S.eq('only who tapped a land', G.players[0].z.battlefield.filter(x => typeIs(typeOf(x), 'land')).length + ' ' + G.players[1].z.battlefield.length + ' ' + G.players[0].life, '1 1 38'); S.mana = true;
// Smoldering Stagecoach: cascade for one instant and one sorcery
S.table({ 0: { hand: ['Counsel of the Soratami', 'Shock', 'Terminate'], library: ['Forest', 'Opt', 'Forest', 'Forest', 'Forest', 'Forest'] } }); await run('The next instant spell and the next sorcery spell you cast this turn each have cascade.'); S.say('yes'); await S.play('Counsel of the Soratami'); S.eq('a sorcery cascades into Opt', S.at('Opt'), 'P0 graveyard'); S.eq('Opt is an instant: it cascades too, and then both are used up', S.said(/Cascade: exile cards/).length + ' ' + (G.e1w || []).filter(e => e.k === 'kw').length, '2 0');
// Rowan's emblem
S.table({ 0: { battlefield: ['Prodigal Sorcerer'] } }); await run('Target player gets an emblem with "Whenever you activate an ability that isn\'t a mana ability, copy it. You may choose new targets for the copy."'); S.x('Prodigal').sick = false; S.say('P1', 'no'); await S.act('Prodigal', 0); await S.settle(); S.eq('the ability is copied', G.players[1].life, 38);
// Gimli
S.table({ 0: { battlefield: ['Gimli, Mournful Avenger'] }, 1: { battlefield: ['Craw Wurm'] } }); { const g = S.x('Gimli'), t = 'Put a +1/+1 counter on ~. When this ability resolves for the third time this turn, ~ fights up to one target creature you don\'t control.'; S.say('Craw Wurm'); await run(t, { src: g }); await run(t, { src: g }); S.ok('twice: no fight', !S.said(/Gimli, Mournful Avenger deals/).length); await run(t, { src: g }); S.ok('the third time it fights', S.said(/Gimli, Mournful Avenger deals \d+ damage to Craw Wurm/).length === 1); }
// Elite Arcanist
S.table({ 0: { hand: ['Elite Arcanist', 'Lightning Bolt'], battlefield: ['Island'] } }); S.say('yes', 'Lightning Bolt'); await S.play('Elite Arcanist'); ANSWERS.length = 0; const e2on = typeof e2manaOf !== 'undefined';      // (part e2 leaves out the question when targets are asked for anyway)
  S.eq('the Bolt is exiled', S.at('Lightning Bolt'), 'P0 exile'); S.x('Elite Arcanist').sick = false; S.mana = false; for (const c of 'WUBRGC') (G.players[0].pool = G.players[0].pool || {})[c] = 2; S.say('yes', 'P1'); await activate(findInst(S.x('Elite Arcanist').uid), abilitiesOf(cardNow(S.x('Elite Arcanist')))[0], 0); await S.settle(); S.eq('X is 1: a copy of it', G.players[1].life + ' ' + S.at('Lightning Bolt'), '37 P0 exile'); S.mana = true;
// Ravager Wurm: only a land that can do more than make mana
S.table({ 0: { battlefield: ['Hill Giant'] }, 1: { battlefield: ['Forest', 'Mishra\'s Factory'] } }); await run('Destroy target land with an activated ability that isn\'t a mana ability.'); S.eq('the Factory, not the Forest', S.zone('battlefield', 1), 'Forest');
// Zygon Infiltrator
S.table({ 0: { battlefield: ['Zygon Infiltrator'] }, 1: { battlefield: ['Craw Wurm'] } }); S.say('Craw Wurm'); await run("Tap another target creature and put a stun counter on it. This creature becomes a copy of that creature for as long as that creature remains tapped.", { src: S.x('Zygon') }); S.eq('a Wurm', S.at('Craw Wurm', 0) && G.players[0].z.battlefield.map(x => cardNow(x).name + ' ' + pt(x, 0).join('/'))[0], 'Craw Wurm 6/4'); const w = G.players[1].z.battlefield[0]; w.tapped = false; G.seq++; await S.settle(); await S.to('main2'); S.eq('itself again', cardNow(G.players[0].z.battlefield[0]).name, 'Zygon Infiltrator');
// Gauntlet of Power (the page itself adds the mana)
S.table({ 0: { battlefield: ['Gauntlet of Power', 'Forest', 'Forest'], hand: ['Craw Wurm'] } }); dry(); S.x('Gauntlet').chosenCol = 'green'; G.seq++; await tapForMana(S.x('Forest'), 0); S.eq('one Forest, two green', (G.players[0].pool || {}).G, 2); S.mana = true;
// Giggling Skitterspike: three events in one line
S.table({ 0: { battlefield: ['Giggling Skitterspike'], hand: ['Giant Growth'] } }); S.say('Giggling Skitterspike'); { const k = pt(S.x('Giggling'), 0)[0]; await S.play('Giant Growth'); S.eq('the target of a spell', S.life(), '40/' + (40 - k) + '/' + (40 - k)); await S.turn(0, 'main1'); const b = [G.players[1].life, G.players[2].life]; await S.attack([['Giggling Skitterspike', 1]]); S.eq('attacking', (b[0] - G.players[1].life) + ' ' + (b[1] - G.players[2].life), 2 * k + ' ' + k); }
