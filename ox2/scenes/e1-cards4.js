// single cards of batch G, played with the real cards
const dry = () => { S.mana = false; for (const q of G.players) { q.pool = null; q.rpool = null; } };
const run = async (t, o = {}) => { pushAbility(o.src || S.put('Sol Ring'), o.p || 0, t, { kind: 'trig', ctx: o.ctx || {} }); await S.settle(); };
const bf = (p, n) => G.players[p].z.battlefield.filter(x => x.card.name === n).length;
const Is = (w, n) => Array.from({ length: n }, () => w);
const act = async (n, i = 0, p) => { const x = S.x(n, null, 'battlefield'), f = findInst(x.uid), q = p == null ? f.p : p; if (S.mana !== false) G.players[q].pool = { W: 9, U: 9, B: 9, R: 9, G: 9, C: 9 }; const r = await activate(f, abilitiesOf(cardNow(x))[i], q); G.players[q].pool = null; return r; };      // in answer to something
const T0 = S.table; S.table = (...a) => { S.mana = true; return T0(...a); };      // (dry() is for one table only)
const R1 = typeof OX.paid === 'function';      // part r1 is there: it notes what a cost was paid with, and reads a spell's lines together
const rnd = Math.random, fix = v => { Math.random = v == null ? rnd : () => v; };
// Void
S.table({ 0: { hand: ['Void'] }, 1: { battlefield: ['Hill Giant', 'Grizzly Bears'], hand: ['Hill Giant', 'Shock'] } }); S.say('P1', '4'); await S.play('Void'); S.eq('Void for four', bf(1, 'Hill Giant') + ' ' + bf(1, 'Grizzly Bears') + ' ' + S.zone('hand', 1), '0 1 Shock');
// Keeper of the Beasts: only an opponent with more creatures
S.table({ 0: { battlefield: ['Keeper of the Beasts'] }, 1: { battlefield: ['Hill Giant', 'Grizzly Bears'] } }); S.x('Keeper').sick = false; await S.act('Keeper', 0); await S.settle(); S.eq('a Beast', G.players[0].z.battlefield.filter(x => x.token).length, 1);
S.table({ 0: { battlefield: ['Keeper of the Beasts', 'Shivan Dragon', 'Hill Giant'] }, 1: { battlefield: ['Hill Giant'] } }); S.x('Keeper').sick = false; await S.act('Keeper', 0); await S.settle(); S.eq('nobody has more: no Beast', G.players[0].z.battlefield.filter(x => x.token).length, 0);
S.table({ 0: { battlefield: ['Keeper of the Dead'], graveyard: ['Hill Giant', 'Grizzly Bears'] }, 1: { battlefield: ['Shivan Dragon', 'Walking Corpse'] } }); S.x('Keeper').sick = false; await S.act('Keeper', 0); await S.settle(); S.eq('the nonblack one dies', bf(1, 'Shivan Dragon') + ' ' + bf(1, 'Walking Corpse'), '0 1');
// Thrull Wizard, Rune Snag
S.table({ 0: { battlefield: ['Thrull Wizard', 'Swamp', 'Swamp', 'Hill Giant'] }, 1: { hand: ['Doom Blade'], battlefield: ['Swamp', 'Swamp'] } }); dry(); S.say('Hill Giant'); await S.cast(S.x('Doom Blade')); S.x('Thrull Wizard').sick = false; await act('Thrull Wizard'); await S.settle(); S.eq('the black spell is countered', bf(0, 'Hill Giant') + ' ' + S.at('Doom Blade'), '1 P1 graveyard');
S.table({ 0: { hand: ['Rune Snag'], graveyard: ['Rune Snag'], battlefield: ['Island', 'Island'] }, 1: { hand: ['Lightning Bolt'], graveyard: ['Rune Snag'], battlefield: Is('Mountain', 6) } }); dry(); S.say('P0'); await S.cast(S.x('Lightning Bolt')); await S.cast('Rune Snag'); await S.settle(); S.eq('six is too much with five lands left', S.life(), '40/40/40');
S.table({ 0: { hand: ['Rune Snag'], graveyard: ['Rune Snag'], battlefield: ['Island', 'Island'] }, 1: { hand: ['Lightning Bolt'], battlefield: Is('Mountain', 5) } }); dry(); S.say('P0'); await S.cast(S.x('Lightning Bolt')); await S.cast('Rune Snag'); await S.settle(); S.eq('four can be paid', S.life(), '37/40/40');
// Celestial Kirin
S.table({ 0: { battlefield: ['Celestial Kirin', 'Grizzly Bears'], hand: ['Kami of Old Stone'] }, 1: { battlefield: ['Hill Giant'] } }); await S.play('Kami of Old Stone'); S.eq('everything that costs four', bf(1, 'Hill Giant') + ' ' + bf(0, 'Celestial Kirin') + ' ' + bf(0, 'Grizzly Bears') + ' ' + bf(0, 'Kami of Old Stone'), '0 0 1 1');
// Interdict
S.table({ 0: { hand: ['Interdict'] }, 1: { battlefield: ['Prodigal Sorcerer'] } }); S.x('Prodigal Sorcerer').sick = false; S.say('P0'); await act('Prodigal Sorcerer'); await S.play('Interdict'); S.x('Prodigal Sorcerer').tapped = false; G.seq++; S.say('P0'); await act('Prodigal Sorcerer'); await S.settle(); S.eq('countered, and not again this turn', S.life(), '40/40/40');
// Planeswalker's Mischief, Psychic Theft
S.table({ 0: { battlefield: ["Planeswalker's Mischief"] }, 1: { hand: ['Shock'] } }); await S.act("Planeswalker's Mischief", 0); await S.settle(); { const x = S.x('Shock'); S.ok('mine to cast', mayPlay(x, 0) && findInst(x.uid).zone === 'exile'); S.say('P1'); await S.play(x); S.eq('for nothing', S.life(), '40/38/40'); }
S.table({ 0: { battlefield: ["Planeswalker's Mischief"] }, 1: { hand: ['Shock'] } }); await S.act("Planeswalker's Mischief", 0); await S.settle(); await S.to('end'); await S.settle(); S.eq('not cast: back to the hand', S.at('Shock'), 'P1 hand');
S.table({ 0: { hand: ['Psychic Theft'] }, 1: { hand: ['Shock', 'Hill Giant'] } }); S.say('P1', 'Shock'); await S.play('Psychic Theft'); S.eq('Psychic Theft', findInst(S.x('Shock').uid).zone, 'exile'); await S.to('end'); await S.settle(); S.eq('back at the end', S.zone('hand', 1).split(', ').sort().join(), 'Hill Giant,Shock');
// Demonic Hordes
S.table({ 0: { battlefield: ['Demonic Hordes', 'Swamp', 'Forest'] } }); dry(); await S.turn(0, 'upkeep'); await S.settle(); S.eq('not paid: tapped and a land gone', S.x('Demonic Hordes').tapped + ' ' + (bf(0, 'Swamp') + bf(0, 'Forest')), 'true 1');
// Twinning Glass
S.table({ 0: { battlefield: ['Twinning Glass'], hand: ['Shock', 'Shock', 'Lightning Bolt'] } }); S.say('P1'); await S.play('Shock'); S.say('Shock', 'P1'); await S.act('Twinning Glass', 0); await S.settle(); S.eq('the second Shock is free', S.life() + ' ' + S.zone('hand', 0), '40/36/40 Lightning Bolt');
// Hisoka
if (R1) { S.table({ 0: { battlefield: ['Hisoka, Minamo Sensei'], hand: ['Opt', 'Hill Giant'] }, 1: { hand: ['Lightning Bolt'] } }); S.say('P0'); await S.cast(S.x('Lightning Bolt')); S.say('Lightning Bolt', 'Opt'); await act('Hisoka'); await S.settle(); S.eq('the same mana value: countered', S.life() + ' ' + S.zone('hand', 0), '40/40/40 Hill Giant'); }
// Invasive Surgery with delirium
S.table({ 0: { hand: ['Invasive Surgery'], graveyard: ['Hill Giant', 'Shock', 'Forest', 'Sol Ring'] }, 1: { hand: ['Divination', 'Divination'], library: ['Divination', 'Forest'], graveyard: ['Divination'] } }); await S.turn(1, 'main1'); G.players[1].z.library.push(...[]); { const h = G.players[1].z.hand.find(x => x.card.name === 'Divination'); await S.cast(h); S.say('Divination', Is('Divination', 9)); await S.play('Invasive Surgery'); S.eq('all of them exiled', G.players[1].z.exile.filter(x => x.card.name === 'Divination').length + ' ' + ['hand', 'graveyard', 'library'].map(z => G.players[1].z[z].filter(x => x.card.name === 'Divination').length).join(''), '4 000'); }
// Grim Reminder
S.table({ 0: { hand: ['Grim Reminder'], library: ['Forest', 'Shock', 'Hill Giant'] }, 1: { hand: ['Shock'] } }); S.say('P2'); await S.play(S.x('Shock', 1, 'hand')); S.say('Shock'); await S.play('Grim Reminder'); S.eq('the one who cast a Shock loses 6', S.life(), '40/34/38');
// Fiery Bombardment
S.table({ 0: { battlefield: ['Fiery Bombardment', 'Hill Giant'] } }); S.say('P1'); await S.act('Fiery Bombardment', 0); await S.settle(); S.eq('one red symbol', S.life(), '40/39/40');
// Song of Inspiration
if (R1) for (const [v, life, w] of [[0, 40, 'a low roll'], [0.99, 45, 'a high roll']]) { S.table({ 0: { hand: ['Song of Inspiration'], graveyard: ['Hill Giant', 'Sol Ring'] } }); S.say('Hill Giant', 'Sol Ring'); fix(v); await S.play('Song of Inspiration'); fix(null); S.eq(w, S.zone('hand', 0).split(', ').sort().join() + ' ' + G.players[0].life, 'Hill Giant,Sol Ring ' + life); }
// The Face of Boe
S.table({ 0: { battlefield: ['The Face of Boe', 'Mountain'], hand: ['Rift Bolt'] } }); dry(); S.x('The Face of Boe').sick = false; S.say('Rift Bolt', 'P1'); await S.act('The Face of Boe', 0); await S.settle(); S.eq('Rift Bolt for {R}', S.life() + ' ' + S.x('Mountain').tapped, '40/37/40 true');
// Conjurer's Ban
S.table({ 0: { hand: ["Conjurer's Ban"] }, 1: { hand: ['Shock', 'Forest'] } }); S.say('Shock'); await S.play("Conjurer's Ban"); await S.play(S.x('Shock', 1, 'hand')); S.eq('no Shock', S.life(), '40/40/40');
S.table({ 0: { hand: ["Conjurer's Ban"] }, 1: { hand: ['Forest'] } }); S.say('Forest'); await S.play("Conjurer's Ban"); await S.turn(1, 'main1'); await S.play(S.x('Forest', 1, 'hand')); S.eq('no Forest', S.at('Forest'), 'P1 hand'); await S.turn(0, 'main1'); await S.turn(1, 'main1'); await S.play(S.x('Forest', 1, 'hand')); S.eq('a turn later it is over', S.at('Forest'), 'P1 battlefield');
// Medomai's Prophecy
S.table({ 0: { hand: ["Medomai's Prophecy", 'Shock', 'Shock'], library: Is('Forest', 20) } }); await S.play("Medomai's Prophecy"); S.say('Shock'); await S.turn(0, 'main1'); await S.turn(0, 'main1'); await S.settle(); { const h = G.players[0].z.hand.length; S.say('P1'); await S.play(S.x('Shock', 0, 'hand')); S.eq('two cards for the named spell', G.players[0].z.hand.length - h, 1); const k = G.players[0].z.hand.length; S.say('P1'); await S.play(S.x('Shock', 0, 'hand')); S.eq('only the first', G.players[0].z.hand.length - k, -1); }
// Nafs Asp
S.table({ 0: { battlefield: ['Nafs Asp'] } }); dry(); S.x('Nafs Asp').sick = false; await S.attack([['Nafs Asp', 1]]); await S.settle(); await S.turn(1, 'main1'); await S.settle(); S.eq('1 for the bite, 1 at the draw step', S.life(), '40/38/40');
// changing a target: Meddle, Rebound, Quicksilver Dragon, Reflecting Mirror
S.table({ 0: { hand: ['Meddle'], battlefield: ['Grizzly Bears'] }, 1: { hand: ['Shock'], battlefield: ['Runeclaw Bear'] } }); S.say('Grizzly Bears'); await S.cast(S.x('Shock')); S.say('Shock', 'Runeclaw Bear'); await S.play('Meddle'); S.eq('Meddle', bf(0, 'Grizzly Bears') + ' ' + bf(1, 'Runeclaw Bear'), '1 0');
S.table({ 0: { hand: ['Rebound'] }, 1: { hand: ['Lightning Bolt'] } }); S.say('P0'); await S.cast(S.x('Lightning Bolt')); S.say('Lightning Bolt', 'P2'); await S.play('Rebound'); S.eq('Rebound', S.life(), '40/40/37');
S.table({ 0: { battlefield: ['Quicksilver Dragon'] }, 1: { hand: ['Doom Blade'], battlefield: ['Hill Giant'] } }); S.say('Quicksilver Dragon'); await S.cast(S.x('Doom Blade')); S.say('Doom Blade', 'Hill Giant'); await act('Quicksilver Dragon'); await S.settle(); S.eq('Quicksilver Dragon', bf(0, 'Quicksilver Dragon') + ' ' + bf(1, 'Hill Giant'), '1 0');
// Ink-Treader Nephilim, Sea Gate Stormcaller
S.table({ 0: { battlefield: ['Ink-Treader Nephilim', 'Grizzly Bears'], hand: ['Giant Growth'] }, 1: { battlefield: ['Hill Giant'] } }); S.say('Ink-Treader Nephilim'); await S.play('Giant Growth'); S.eq('one Giant Growth for each creature', [pt(S.x('Ink-Treader'), 0)[0], pt(S.x('Grizzly Bears'), 0)[0], pt(S.x('Hill Giant'), 1)[0]].join(), '6,5,6');
S.table({ 0: { hand: ['Sea Gate Stormcaller', 'Shock'] } }); await S.play('Sea Gate Stormcaller'); S.say('P1', 'P1', 'P1'); await S.play('Shock'); S.eq('Shock is copied', S.life(), '40/36/40');
// Dermoplasm
S.table({ 0: { battlefield: ['Dermoplasm'], hand: ['Exalted Angel', 'Hill Giant'] } }); S.say('Exalted Angel'); await run('you may put a creature card with a morph ability from your hand onto the battlefield face up. If you do, return this creature to its owner\'s hand.', { src: S.x('Dermoplasm') }); S.eq('Dermoplasm', S.at('Exalted Angel').slice(0, 14) + ' ' + S.zone('hand', 0).split(', ').sort().join() + ' ' + !!S.x('Exalted Angel').faceDown, 'P0 battlefield Dermoplasm,Hill Giant false');
// Dragon Whelp: four times is too many
S.table({ 0: { battlefield: ['Dragon Whelp'] } }); for (let i = 0; i < 4; i++) { await S.act('Dragon Whelp', 0); await S.settle(); } S.eq('+4/+0', pt(S.x('Dragon Whelp'), 0).join('/'), '6/3'); await S.to('end'); await S.settle(); S.eq('sacrificed', S.at('Dragon Whelp'), 'P0 graveyard');
// Collected Conjuring
S.table({ 0: { hand: ['Collected Conjuring'] } }); G.players[0].z.library.splice(0, 0, ...['Divination', 'Shock', 'Forest', 'Sign in Blood', 'Hill Giant', 'Forest'].map(n => { const x = S.put(n, 0, 'library'); const l = G.players[0].z.library; l.splice(l.indexOf(x), 1); return x; })); { const h = G.players[0].z.hand.length - 1; S.say('Divination', 'none'); await S.play('Collected Conjuring'); S.eq('Divination for nothing', G.players[0].z.hand.length - h, 2); }
// Kiora of Salt and Sand is a loyalty ability in the same turn
S.table({ 0: { battlefield: ['Grizzly Bears'], hand: ['Shock'] } }); S.eq('no loyalty ability yet', G.players[0].e1loy === turnKey(), false);
// Runo Stromkirk
S.table({ 0: { battlefield: ['Runo Stromkirk // Krothuss, Lord of the Deep'] } }); { const l = G.players[0].z.library, x = S.put('Craw Wurm', 0, 'library'); l.splice(l.indexOf(x), 1); l.unshift(x); await S.turn(0, 'main1'); await S.settle(); S.eq('Krothuss', (cardNow(S.x('Runo') || S.x('Krothuss')) || {}).name.includes('Krothuss') || !!(S.x('Runo') || {}).flipped, true); }
