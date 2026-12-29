
// playing cards from the graveyard, the library, exile; as though they had flash; mana as though it were other mana
const FILL = () => ({ W: 20, U: 20, B: 20, R: 20, G: 20, C: 20 }), spent = p => { const o = G.players[p].pool || FILL(); return (20 - o.C) + ['W', 'U', 'B', 'R', 'G'].map(c => c.repeat(20 - o[c])).join(''); };
let LAST = '';
const go = async (n, z, ...say) => { const x = typeof n === 'string' ? S.x(n, null, z) : n; G.players[0].pool = FILL(); S.say(...say); const r = await OX.mayDo(x.uid, 0); await S.idle(); const f = findInst(x.uid); ANSWERS.length = 0; LAST = spent(0); const at = f ? f.zone : 'gone'; await S.settle(); return r ? at : 'no'; };
const has = (n, z) => OX.mayHas(S.x(n, null, z).uid, 0), glow = (n, z) => { const u = S.x(n, null, z).uid; G.players[0].pool = FILL(); G.seq++; return OX.mays(0).some(w => w.uid === u && OX.mayNow(w, 0)); };
const T = (bf, more, opp) => S.table({ 0: { battlefield: bf, ...(more || {}) }, 1: { battlefield: ['Grizzly Bears'], ...(opp || {}) } });

// exiled with it, in another player's exile pile
T(['Nightveil Specter'], {}, { exile: ['Hill Giant', 'Forest'] }); S.x('Nightveil Specter').imprint = [S.x('Hill Giant', 1, 'exile').uid, S.x('Forest', 1, 'exile').uid]; G.seq++;
S.ok('Nightveil Specter: shown next to the hand', OX.mayShelf(0).includes('Hill Giant')); S.eq('…a card another player owns', await go('Hill Giant', 'exile'), 'stack'); S.eq('…is under your control', S.at('Hill Giant').slice(0, 14), 'P0 battlefield'); S.eq('…a land', await go('Forest', 'exile') + ' ' + S.at('Forest'), 'battlefield P0 battlefield');
T(['Nightveil Specter'], {}, { exile: ['Hill Giant'] }); S.x('Nightveil Specter').imprint = [S.x('Hill Giant', 1, 'exile').uid]; G.seq++; S.mana = false; { const x = S.x('Hill Giant', 1, 'exile'); G.players[0].pool = null; const r = await OX.mayDo(x.uid, 0); S.eq('…not paid for: it stays where it was', r + ' ' + S.at('Hill Giant'), 'false P1 exile'); } S.mana = true; await S.kill('Nightveil Specter'); S.ok('…gone with the Specter', !OX.mayHas(S.x('Hill Giant').uid, 0));

// flash
T(['Kianne, Corrupted Memory'], { hand: ['Rooftop Storm', 'Grizzly Bears'] }); await S.turn(1); { const e = pt(S.x('Kianne'), 0)[0] % 2; S.eq('Kianne: with her power even a noncreature spell has flash, with odd power a creature spell', [hasFlash(S.x('Rooftop Storm', 0, 'hand').card, 0), hasFlash(S.x('Grizzly Bears', 0, 'hand').card, 0)].join(), e ? 'false,true' : 'true,false'); }
T(['The Blue Spirit'], { hand: ['Grizzly Bears', 'Hill Giant'] }); await S.turn(1); S.ok('The Blue Spirit: the first creature spell', hasFlash(S.x('Hill Giant', 0, 'hand').card, 0)); await S.cast('Grizzly Bears'); S.eq('…is cast on another’s turn', S.stack().join(), 'Grizzly Bears'); await S.settle(); S.ok('…the second not', !hasFlash(S.x('Hill Giant', 0, 'hand').card, 0));
T(['Rootwater Shaman'], { hand: ['Pacifism', 'Rooftop Storm'] }); S.ok('Rootwater Shaman: an Aura with enchant creature', hasFlash(S.x('Pacifism').card, 0) && !hasFlash(S.x('Rooftop Storm').card, 0));
T([['Grizzly Bears', {}]], { hand: ['Spider Climb'] }); await S.turn(1); S.say('Grizzly Bears'); await S.play(S.x('Spider Climb')); S.eq('Spider Climb at another time', S.at('Spider Climb').slice(0, 14), 'P0 battlefield'); await S.turn(0); S.eq('…it is sacrificed in the cleanup step', S.zone('graveyard'), 'Spider Climb'); S.say('Grizzly Bears'); { const y = S.put('Spider Climb', 0, 'hand'); await S.play(y); await S.turn(1); S.eq('…cast in the main phase it stays', S.at(y).slice(0, 14), 'P0 battlefield'); }

// mana
S.mana = false; T(['Chromatic Orrery', 'Island', 'Island', 'Island', 'Island'], { hand: ['Hill Giant'] }); S.x('Chromatic Orrery').tapped = true; G.players[0].pool = null; await S.cast(S.x('Hill Giant')); S.eq('Chromatic Orrery: a red spell with Islands', S.stack().join(), 'Hill Giant'); await S.settle(); await S.kill('Chromatic Orrery'); await S.turn(0); { const y = S.put('Hill Giant', 0, 'hand'); G.players[0].pool = null; await S.cast(y); S.eq('…without it not', S.stack().join(), ''); }
T(['Sunglasses of Urza', 'Plains'], { hand: ['Raging Goblin'] }); G.players[0].pool = null; await S.cast(S.x('Raging Goblin')); S.eq('Sunglasses of Urza: white mana as red', S.stack().join(), 'Raging Goblin'); await S.settle();
T(["K'rrik, Son of Yawgmoth", 'Swamp'], { hand: ['Hypnotic Specter'] }); G.players[0].pool = { W: 0, U: 0, B: 0, R: 0, G: 0, C: 1 }; await S.cast(S.x('Hypnotic Specter')); S.eq("K'rrik: {B} for 2 life", S.stack()[0] + ' ' + G.players[0].life, 'Hypnotic Specter 38'); await S.settle(); S.mana = true;

// bots use them
S.table({ 0: { battlefield: [] }, 1: { battlefield: ['Lurrus of the Dream-Den', 'Forest', 'Forest'], graveyard: ['Grizzly Bears'], hand: [] } }); G.players[1].bot = true; G.active = 1; G.seq++; { const w = OX.botMay(1); S.eq('a bot sees it', w && w.x.card.name, 'Grizzly Bears'); const r = w && await OX.mayDo(w.uid, 1); await S.settle(); S.eq('…and casts it', r + ' ' + S.at('Grizzly Bears').slice(0, 14), 'true P1 battlefield'); }
S.ok('nothing left to do by hand', !S.byHand().length, S.byHand());
