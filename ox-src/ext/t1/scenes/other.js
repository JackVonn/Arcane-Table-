const tr = (n, p) => LOGS.filter(l => l.startsWith(n) && /: trigger goes on the stack/.test(l) && (p == null || l.includes('(P' + p + ')'))).length;

const bf = l => ({ battlefield: l });
// life
S.table({ 0: { battlefield: ['Wax-Wane Witness', 'Vampire Scrivener'], hand: ['Healing Salve', 'Sign in Blood', 'Shock'] } });
S.say('P0'); await S.play('Sign in Blood'); S.eq('lost', S.at('Wax-Wane Witness'), 'P0 battlefield 3/4'); S.eq('scrivener: lost, not gained', tr('Vampire Scrivener'), 1);
S.table({ 0: { battlefield: ['Cat Collector', 'Ajani\'s Pridemate', 'Soul Warden'], hand: ['Raise the Alarm', 'Raise the Alarm'] } });
await S.play('Raise the Alarm'); S.eq('first time only', tr('Cat Collector'), 1); await S.play('Raise the Alarm'); S.eq('still once', tr('Cat Collector'), 1);
S.table({ 0: { battlefield: ['Ob Nixilis, Captive Kingpin'], hand: ['Shock'] }, 1: {} }); S.say('P1'); await S.play('Shock'); S.eq('two life: no', tr('Ob Nixilis'), 0); G.players[1].life--; G.players[2].life--; checkState(); await S.settle(); S.eq('one life each: once', tr('Ob Nixilis'), 1);
// counters
S.table({ 0: { battlefield: ['Hapatra, Vizier of Poisons', 'Nest of Scarabs'], hand: ['Dead Weight', 'Splendid Agony'] }, 1: bf(['Hill Giant', 'Grizzly Bears']) });
await S.play('Splendid Agony'); S.eq('hapatra', tr('Hapatra') > 0, true); S.eq('insects', S.zone('battlefield').split('Insect').length - 1, 2);
S.table({ 0: { battlefield: ['Cloaked Cadet', 'Elite Vanguard', 'Grizzly Bears'], hand: ['Travel Preparations', 'Battlegrowth'] } }); S.say('Grizzly Bears'); await S.play('Battlegrowth'); S.eq('a bear: no', tr('Cloaked Cadet'), 0);
S.table({ 0: { battlefield: ['Knight of Wundagore', 'Grizzly Bears'], hand: ['Battlegrowth', 'Battlegrowth'] } }); S.say('Knight of Wundagore'); await S.play('Battlegrowth'); S.eq('on itself: no', tr('Knight of Wundagore'), 0); S.say('Grizzly Bears'); await S.play('Battlegrowth'); S.eq('on another', S.x('Knight of Wundagore').counters['+1/+1'], 2);
// states
S.table({ 0: { battlefield: ['Goblins of the Flarg'], hand: ['Dwarven Soldier'] } }); await S.settle(); S.eq('no dwarf yet', S.at('Goblins of the Flarg'), 'P0 battlefield 1/1'); await S.play('Dwarven Soldier'); S.eq('sacrificed', S.at('Goblins of the Flarg'), 'P0 graveyard'); S.eq('once', tr('Goblins of the Flarg'), 1);
S.table({ 0: { battlefield: [['Nine Lives', { counters: { incarnation: 8 } }]] }, 1: { hand: ['Shock'] } }); await S.settle(); S.eq('eight', S.at('Nine Lives'), 'P0 battlefield'); S.x('Nine Lives').counters.incarnation = 9; checkState(); await S.settle(); S.eq('nine: exiled', S.at('Nine Lives'), 'P0 exile'); S.eq('it, and then "you lose the game"', tr('Nine Lives'), 2);
S.table({ 0: bf(['Opal Avenger']) }); G.players[0].life = 11; checkState(); await S.settle(); S.eq('eleven', tr('Opal Avenger'), 0); G.players[0].life = 10; checkState(); await S.settle(); checkState(); await S.settle(); S.eq('ten: once', tr('Opal Avenger'), 1); S.eq('soldier', S.at('Opal Avenger'), 'P0 battlefield 3/5');
S.table({ 0: { battlefield: ['Bronze Bombshell'] }, 1: { hand: ['Act of Treason'] } }); G.active = 1; await S.play(S.x('Act of Treason')); S.eq('bombshell', S.at('Bronze Bombshell'), 'P0 graveyard'); S.eq('7 damage', S.life(), '40/33/40');
// tapped and untapped
S.table({ 0: { battlefield: ['Interface Ace', 'Forest'] } }); S.x('Interface Ace').tapped = true; checkState(); await S.settle(); S.eq('ace untaps', S.at('Interface Ace').includes('tapped'), false); G.active = 1; S.x('Interface Ace').tapped = true; checkState(); await S.settle(); S.eq('not in their turn', S.at('Interface Ace').includes('tapped'), true);
S.table({ 0: { battlefield: ['The Millennium Calendar', ['Forest', { tapped: true }], ['Island', { tapped: true }]] } }); await S.turn(0, 'upkeep'); S.eq('two untapped', S.x('The Millennium Calendar').counters.time, 2); S.eq('one trigger', tr('The Millennium Calendar'), 1);
// mana
{ const m = async (n, p) => { const x = S.x(n); G.players[p].pool = { W: 0, U: 0, B: 0, R: 0, G: 0, C: 0 }; await tapForMana(x, p); await S.idle(); return Object.entries(G.players[p].pool).filter(e => e[1]).map(e => e.join('')).join(''); };
  S.table({ 0: bf(['Badgermole Cub', 'Llanowar Elves', 'Forest']) }); S.eq('elves: one more', await m('Llanowar Elves', 0), 'G2'); S.eq('a land: no', await m('Forest', 0), 'G1'); }
// attaching
S.table({ 0: { battlefield: ['Siona, Captain of the Pyleas', 'Grizzly Bears'], hand: ['Rancor', 'Pacifism'] }, 1: bf(['Hill Giant']) }); S.say('Hill Giant'); await S.play('Pacifism'); S.eq('their creature', tr('Siona'), 0); S.say('Grizzly Bears'); await S.play('Rancor'); S.eq('your creature', tr('Siona'), 1);
S.table({ 0: { battlefield: ['Grafted Wargear', 'Grizzly Bears', 'Hill Giant'] } }); S.say('Grizzly Bears'); await S.act('Grafted Wargear', 0); await S.settle(); S.eq('nothing yet', tr('Grafted Wargear'), 0); S.say('Hill Giant'); await S.act('Grafted Wargear', 0); await S.settle(); S.eq('the first one is sacrificed', S.at('Grizzly Bears'), 'P0 graveyard'); S.eq('the second is not', S.at('Hill Giant'), 'P0 battlefield 6/5');
await S.kill('Hill Giant'); await S.settle(); S.eq('left by itself', tr('Grafted Wargear'), 2);
// turned face up, phased out
S.table({ 0: { battlefield: ['Growing Dread', 'Grizzly Bears'], hand: ['Efreet Weaponmaster'] } }); { const x = S.x('Efreet Weaponmaster'); moveInst(x.uid, 0, 'battlefield'); x.faceDown = true; LOGS.length = 0; if (G.stk) await S.settle(); LOGS.length = 0; checkState(); turnFaceUp(x, 0); } await S.settle(); S.eq('face up', tr('Efreet Weaponmaster'), 1); S.eq('dread', S.x('Efreet Weaponmaster').counters['+1/+1'], 1);
S.table({ 0: { battlefield: ['The War Doctor', 'Grizzly Bears', 'Hill Giant'] } }); together(() => { phaseOut(S.x('Grizzly Bears'), 0); phaseOut(S.x('Hill Giant'), 0); }); checkState(); await S.settle(); S.eq('two at once: once', tr('The War Doctor'), 1);
// coins and dice
S.table({ 0: { battlefield: ['Tavern Scoundrel', 'Brazen Dwarf', 'Complaints Clerk', 'Krark\'s Thumb'].slice(0, 3), hand: ['Stitch in Time'] } });
{ const r = Math.random; Math.random = () => 0.1; try { await S.play('Stitch in Time'); } finally { Math.random = r; } } S.eq('won', tr('Tavern Scoundrel'), 1);
S.table({ 0: { battlefield: ['Tavern Scoundrel'], hand: ['Stitch in Time'] } }); { const r = Math.random; Math.random = () => 0.9; try { await S.play('Stitch in Time'); } finally { Math.random = r; } } S.eq('lost', tr('Tavern Scoundrel'), 0);
S.table({ 0: { battlefield: ['Brazen Dwarf', 'Complaints Clerk', 'Netherese Puzzle-Ward'], hand: ['Valor Singer', 'Contact Other Plane'] } }); { const r = Math.random; Math.random = () => 0.01; try { await S.play('Contact Other Plane'); } finally { Math.random = r; } } S.eq('dwarf', tr('Brazen Dwarf'), 1); S.eq('a 1', tr('Complaints Clerk'), 1); S.eq('not the highest', tr('Netherese Puzzle-Ward'), 0);
S.table({ 0: { battlefield: ['Complaints Clerk', 'Netherese Puzzle-Ward'], hand: ['Contact Other Plane'] } }); { const r = Math.random; Math.random = () => 0.999; try { await S.play('Contact Other Plane'); } finally { Math.random = r; } } S.eq('20: not a 1', tr('Complaints Clerk'), 0); S.eq('highest', tr('Netherese Puzzle-Ward'), 1);
// a player loses
S.table({ 0: bf(['Blood Tyrant', 'Share the Spoils']), 1: {} }); G.players[2].life = 0; checkState(); await S.settle(); S.eq('tyrant', S.x('Blood Tyrant').counters['+1/+1'], 5); S.eq('spoils', tr('Share the Spoils'), 1);
// energy
S.table({ 0: { battlefield: ['Territorial Gorger'], hand: ['Attune with Aether'] } }); await S.play('Attune with Aether'); S.eq('gorger', S.at('Territorial Gorger'), 'P0 battlefield 4/4'); S.eq('once', tr('Territorial Gorger'), 1);
// steps
S.table({ 0: bf([]), 1: bf(['Grizzly Bears']) }); { const b = S.x('Grizzly Bears'), l = S.put('Lingering Death', 0); l.att = b.uid; checkState(); await S.to('end'); S.eq('your end step', S.at('Grizzly Bears'), 'P1 battlefield 2/2'); await S.turn(1, 'end'); S.eq('its controller\'s end step', S.at('Grizzly Bears'), 'P1 graveyard'); }
// a creature that enters gives another ability: an ability triggers because of it
S.table({ 0: { battlefield: [], hand: ['Elvish Visionary'] }, 1: bf(['Strict Proctor']) }); S.mana = true; await S.cast('Elvish Visionary'); await resolveTop(); await S.idle(); S.eq('proctor', tr('Strict Proctor'), 1); await S.settle();
