const T = async (name, fn) => { try { await fn(); if (S.byHand().length) S.ok(name + ': nothing by hand', false, S.byHand().join(' / ')); if (__errs && __errs.length) S.ok(name + ': no error', false, __errs.slice(0, 2).join(' / ')); } catch (e) { S.ok(name + ' threw', false, String(e && e.stack || e).slice(0, 500)); } };
const cnt = (n, p, z) => (p == null ? G.players : [G.players[p]]).flatMap(q => z ? q.z[z] : Object.values(q.z).flat()).filter(x => !x.abil && x.card.name.startsWith(n)).length;
const ctr = (n, k) => { const x = typeof n === 'string' ? S.x(n) : n; return (x && x.counters || {})[k] || 0; };
const pr = p => { G.pstart = p; G.passed = []; G.seq++; };
const use = async (n, i = 0, by) => { const f = findInst((S.x(n, null, 'battlefield') || S.x(n)).uid); G.players[by ?? f.p].pool = { W: 20, U: 20, B: 20, R: 20, G: 20, C: 20 }; await activate(f, abilitiesOf(cardNow(f.x))[i], by); await S.idle(); };      // in another player's turn with nothing on the stack
const RND = Math.random, die = (v, d = 6) => { Math.random = v == null ? RND : () => (v - 0.5) / d; };      // every die shows v
const tok = (p, k, n) => makeTok(p, tokenCardOf({ named: k }), n || 1);
S.eq = (n, g, w, more) => S.ok(n, String(g) === String(w), 'got ' + g + ', wanted ' + w + (more != null ? '  ## ' + more : ''));
await T('Etchings', async () => {
  S.table({ 0: { battlefield: ['Etchings of the Chosen', 'Goblin Piker', 'Hill Giant'] } }); S.x('Etchings').chosen = 'Goblin'; S.x('Etchings').chosenAny = 'Goblin'; G.seq++; checkState();
  S.say('Hill Giant'); const ok = await S.act('Etchings', 0); await S.settle();
  S.ok('Etchings: the Goblin pays', !S.x('Goblin Piker', 0, 'battlefield')); S.ok('Etchings: the Giant is indestructible', /indestructible/.test(S.kw('Hill Giant')), S.kw('Hill Giant'));
  const n = usableAbilities(S.x('Etchings'), 0).length; S.say('Hill Giant'); await S.act('Etchings', 0); await S.settle(); S.ok('Etchings: a Giant is no Goblin, so it can not pay', !!S.x('Hill Giant', 0, 'battlefield'), S.at('Hill Giant')); });
await T('Doom Cannon', async () => {
  S.table({ 0: { battlefield: ['Doom Cannon', 'Hill Giant'] }, 1: { battlefield: ['Grizzly Bears'] } }); const c = S.x('Doom Cannon'); c.chosen = c.chosenAny = 'Goblin'; G.seq++; checkState();
  S.say('Grizzly Bears'); await S.act('Doom Cannon', 0); await S.settle(); S.ok('Doom Cannon: without a creature of the type it can not be used', !!S.x('Grizzly Bears', 1, 'battlefield') && !c.tapped && !!S.x('Hill Giant', 0, 'battlefield'));
  c.chosen = c.chosenAny = 'Giant'; G.seq++; checkState(); ANSWERS = []; S.say('Grizzly Bears'); await S.act('Doom Cannon', 0); await S.settle(); S.ok('Doom Cannon: 3 damage', !S.x('Grizzly Bears', 1, 'battlefield')); S.ok('Doom Cannon: the Giant was the price', !S.x('Hill Giant', 0, 'battlefield') && c.tapped); });
await T('Skeleton Shard', async () => {
  S.table({ 0: { battlefield: ['Skeleton Shard'], graveyard: ['Ornithopter'] } }); S.eq('Skeleton Shard: two ways to pay', usableAbilities(S.x('Skeleton Shard'), 0).length, 2);
  S.say('Ornithopter'); await S.act('Skeleton Shard', 1); await S.settle(); S.eq('Skeleton Shard: back in hand', S.zone('hand', 0), 'Ornithopter'); S.ok('Skeleton Shard: tapped', S.x('Skeleton Shard').tapped); });
await T('Bullseye', async () => {
  S.table({ 0: { battlefield: ['Bullseye, Death Dealer', 'Ornithopter'], hand: ['Shock', 'Forest'] }, 1: { battlefield: ['Grizzly Bears'] } });
  const l = usableAbilities(S.x('Bullseye'), 0).map(a => a.label); S.eq('Bullseye: two ways to pay', l.length, 2);
  S.say('Grizzly Bears'); await S.act('Bullseye', 1); await S.settle(); S.eq('Bullseye: only the nonland card can be discarded', S.zone('hand', 0), 'Forest'); S.ok('Bullseye: 2 damage', !S.x('Grizzly Bears', 1, 'battlefield')); });
await T('Tidal Control', async () => {
  S.table({ 0: { hand: ['Lightning Bolt', 'Ponder'] }, 1: { battlefield: ['Tidal Control'] } });
  S.say('P1'); await S.cast('Lightning Bolt'); S.say('Lightning Bolt');
  await S.act('Tidal Control', 0, 0); await S.settle(); S.eq('Tidal Control: P0 used it, paid 2 life, the Bolt is countered', S.life(), '38/40/40'); S.ok('Tidal Control: countered', S.said(/counter/i).length > 0);
  await S.cast('Ponder'); await S.act('Tidal Control', 0, 1); S.eq('Tidal Control: a blue spell is no target', S.life(), '38/40/40'); });
await T('Penance', async () => {
  S.table({ 0: { battlefield: ['Penance'], hand: ['Forest'] }, 1: { battlefield: ['Hill Giant', 'Grizzly Bears'] } }); S.say('Hill Giant'); await S.act('Penance', 0); await S.settle();
  S.eq('Penance: the card is on top', G.players[0].z.library[0].card.name, 'Forest'); await S.turn(1); const l0 = G.players[0].life; await S.attack([['Hill Giant', 0]]); S.ok('Penance: only this turn', G.players[0].life === l0 - 3, S.life()); });
await T('Penance prevents', async () => {
  S.table({ 0: { battlefield: ['Penance'], hand: ['Forest'] }, 1: { battlefield: ['Hill Giant', 'Goblin Piker'] } }); await S.turn(1); await S.attack([['Hill Giant', 0], ['Goblin Piker', 0]], [], { stop: 'block' }); S.say('Hill Giant'); await use('Penance'); await S.settle(); await S.to('main2', 8); S.eq('Penance: the Giant is stopped, the Piker is not', G.players[0].life, 38); });
await T('Battlefield Scrounger', async () => {
  S.table({ 0: { battlefield: ['Battlefield Scrounger'], graveyard: ['Shock', 'Ponder', 'Forest', 'Island', 'Swamp', 'Plains'] } }); await S.act('Battlefield Scrounger', 0); await S.settle(); S.eq('Scrounger: six cards are not enough', S.at('Battlefield Scrounger'), 'P0 battlefield 3/3');
  S.put('Mountain', 0, 'graveyard'); S.say(['Shock', 'Ponder', 'Forest']); await S.act('Battlefield Scrounger', 0); await S.settle(); S.eq('Scrounger: +3/+3', S.at('Battlefield Scrounger'), 'P0 battlefield 6/6'); S.eq('Scrounger: four cards left', G.players[0].z.graveyard.length, 4); S.eq('Scrounger: they are at the bottom', G.players[0].z.library.slice(-3).map(x => x.card.name).sort().join(), 'Forest,Ponder,Shock');
  for (const n of ['Shock', 'Ponder', 'Forest', 'Island']) S.put(n, 0, 'graveyard'); await S.act('Battlefield Scrounger', 0); await S.settle(); S.eq('Scrounger: only once each turn', S.at('Battlefield Scrounger'), 'P0 battlefield 6/6'); });
await T('Void Maw', async () => {
  S.table({ 0: { battlefield: ['Void Maw'] }, 1: { battlefield: ['Grizzly Bears', 'Hill Giant'] } }); await S.act('Void Maw', 0); await S.settle(); S.eq('Void Maw: nothing exiled, nothing to pay with', S.at('Void Maw'), 'P0 battlefield 4/5');
  await S.kill('Grizzly Bears'); S.eq('Void Maw: exiled instead', S.zone('exile', 1), 'Grizzly Bears'); await S.act('Void Maw', 0); await S.settle(); S.eq('Void Maw: +2/+2', S.at('Void Maw'), 'P0 battlefield 6/7'); S.eq('Void Maw: the card is in its graveyard', S.zone('graveyard', 1), 'Grizzly Bears'); });
await T('Sasaya', async () => {
  S.table({ 0: { battlefield: ["Sasaya, Orochi Ascendant // Sasaya's Essence", 'Forest', 'Forest', 'Forest', 'Island'], hand: ['Forest', 'Forest', 'Forest', 'Forest', 'Forest', 'Forest', 'Shock'] } }); await S.act('Sasaya', 0); await S.settle(); S.ok('Sasaya: six lands are not enough', !S.x('Sasaya').flipped);
  S.put('Island', 0, 'hand'); await S.act('Sasaya', 0); await S.settle(); S.ok('Sasaya: seven lands flip it', !!S.x('Sasaya').flipped, JSON.stringify([S.x('Sasaya').flipped, S.x('Sasaya').card.name]));
  G.players[0].pool = { W: 0, U: 0, B: 0, R: 0, G: 0, C: 0 }; await tapForMana(G.players[0].z.battlefield.find(x => x.card.name === 'Forest'), 0); await S.idle(); S.eq('Sasaya: one Forest makes three green', G.players[0].pool.G, 3); });
await T('Stalking Leonin', async () => {
  S.table({ 0: { hand: ['Stalking Leonin'] }, 1: { battlefield: ['Hill Giant'] }, 2: { battlefield: ['Grizzly Bears'] } }); S.say('P1'); await S.play('Stalking Leonin'); await S.turn(2); await S.attack([['Grizzly Bears', 0]], [], { stop: 'block' }); await use('Stalking Leonin'); await S.settle(); S.ok('Leonin: not the chosen player, so it stays', !!S.x('Grizzly Bears', 2, 'battlefield')); });
await T('Stalking Leonin hits', async () => {
  S.table({ 0: { hand: ['Stalking Leonin'] }, 1: { battlefield: ['Hill Giant'] } }); S.say('P1'); await S.play('Stalking Leonin'); await S.turn(1); await S.attack([['Hill Giant', 0]], [], { stop: 'block' }); await use('Stalking Leonin'); await S.settle(); S.eq('Leonin: exiled', S.zone('exile', 1), 'Hill Giant'); S.put('Goblin Piker', 1); S.x('Goblin Piker').atkP = 0; G.seq++; await use('Stalking Leonin'); await S.settle(); S.ok('Leonin: only once', !!S.x('Goblin Piker', 1, 'battlefield')); });
await T('Captain America', async () => {
  S.table({ 0: { battlefield: ['Captain America, First Avenger', 'Loxodon Warhammer'] }, 1: { battlefield: ['Grizzly Bears'] } }); await S.act('Captain America', 0); await S.settle(); S.eq('Captain America: nothing attached, nothing thrown', S.life(), '40/40/40');
  const h = S.x('Loxodon Warhammer'); h.att = S.x('Captain America').uid; G.seq++; checkState(); S.say('Grizzly Bears', 'P1'); await S.act('Captain America', 0); await S.settle(); S.ok('Captain America: the Warhammer is unattached', h.att == null); S.ok('Captain America: 3 damage in all', G.players[1].life < 40 || !S.x('Grizzly Bears', 1, 'battlefield'), S.life() + S.said(/damage/).join('/')); });
