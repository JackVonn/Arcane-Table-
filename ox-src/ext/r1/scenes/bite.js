// "Target creature you control gets +1/+0. It deals damage equal to its power to …": the creature deals it
const T = (l, o, l1) => S.table({ 0: { battlefield: l, library: ['Forest', 'Shock', 'Forest', 'Forest', 'Forest', 'Forest', 'Forest'], ...(o || {}) }, 1: { battlefield: l1 || ['Air Elemental', 'Elvish Mystic'], library: ['Forest', 'Forest', 'Forest', 'Forest'] } });
for (const n of ['Ambuscade', 'Clear Shot', "Nature's Way", 'Rabid Gnaw', 'Knockout Maneuver', 'Assert Perfection', "Huatli's Final Strike", 'Venom Blast', 'Diplomatic Relations', "Hunter's Edge", "Domri's Ambush", 'Colossal Collision', 'Felling Blow', 'Burrog Barrage', 'Bite Down on Crime', 'Throw from the Saddle', 'Wolf Strike', "Hunter's Mark"]) {
  T(['Vampire Nighthawk'], {}, ['Craw Wurm']); S.say('Vampire Nighthawk', 'Craw Wurm'); await S.play(n);
  S.ok(n + ': the Nighthawk deals it (deathtouch and lifelink)', S.at('Craw Wurm') === 'P1 graveyard' && G.players[0].life > 41, S.at('Craw Wurm') + ' life ' + G.players[0].life);
}
T(['Vampire Nighthawk'], {}, ['Craw Wurm']); S.say(1, 'Vampire Nighthawk', 'Craw Wurm'); await S.play("Archdruid's Charm"); S.eq("Archdruid's Charm", S.at('Craw Wurm') + ' ' + G.players[0].life, 'P1 graveyard 43');
T(['Vampire Nighthawk'], {}, ['Craw Wurm']); S.say(3, 'Vampire Nighthawk', 'Craw Wurm'); await S.play('Bionic Blow'); S.eq('Bionic Blow, X = 3', S.at('Craw Wurm') + ' ' + G.players[0].life, 'P1 graveyard 45');
T(['Serra Angel']); S.say(2, 'Serra Angel'); await S.play('Nova Flame'); S.eq('Nova Flame spares its own creature', S.at('Serra Angel') + ' ' + S.at('Air Elemental'), 'P0 battlefield 6/6 P1 graveyard');
T(['Serra Angel']); S.say('Serra Angel'); await S.play('Nibelheim Aflame'); S.eq('Nibelheim Aflame spares its own creature', S.at('Serra Angel') + ' ' + S.at('Air Elemental'), 'P0 battlefield 4/4 P1 graveyard');
T([], { graveyard: ['Craw Wurm'] }); S.say('Craw Wurm'); await S.play('Too Greedily, Too Deep'); S.eq('Too Greedily, Too Deep spares the one it returned', S.at('Craw Wurm') + ' ' + S.at('Air Elemental'), 'P0 battlefield 6/4 P1 graveyard');
T([]); S.say('Air Elemental'); await S.play('Backlash'); S.eq('Backlash', G.players[1].life, 36);
T([]); S.say('Air Elemental'); await S.play("Traitor's Roar"); S.eq("Traitor's Roar", G.players[1].life, 36);
T(['Serra Angel']); S.say('Serra Angel', 'Air Elemental'); await S.play('Deadshot'); S.eq('Deadshot', S.at('Air Elemental'), 'P1 graveyard');
T(['Tracker']); { const x = S.x('Tracker'); x.sick = false; S.say('Air Elemental'); await S.act(x, 0); await S.settle(); S.eq('Tracker and the Elemental hit each other', S.at('Tracker') + ' ' + S.x('Air Elemental').dmg, 'P0 graveyard 2'); }
