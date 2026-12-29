const tr = (n, p) => LOGS.filter(l => l.startsWith(n) && /: trigger goes on the stack/.test(l) && (p == null || l.includes('(P' + p + ')'))).length;

// a land enters during your turn / during another player's
S.table({ 0: { battlefield: ['Foe-liage'], hand: ['Forest', 'Island'] } });
await S.play('Forest'); S.eq('foe-liage', tr('Foe-liage'), 1); G.active = 1; moveInst(S.x('Island', 0, 'hand').uid, 0, 'battlefield'); await S.settle(); S.eq('not in their turn', tr('Foe-liage'), 1);
// enters from your graveyard
S.table({ 0: { battlefield: ['Dredging Claw'], graveyard: ['Grizzly Bears'], hand: ['Hill Giant'] } });
await S.play('Hill Giant'); S.eq('claw: from hand', tr('Dredging Claw'), 0);
moveInst(S.x('Grizzly Bears').uid, 0, 'battlefield'); await S.settle(); S.eq('claw: from graveyard', tr('Dredging Claw'), 1); S.eq('attached', S.x('Dredging Claw').att, S.x('Grizzly Bears').uid);
// ~ and/or others together, once
S.table({ 0: { battlefield: ['Anje, Maid of Dishonor'], hand: ['Vampire Nighthawk', 'Grizzly Bears'] } });
await S.play('Grizzly Bears'); S.eq('anje: no vampire', tr('Anje'), 0); await S.play('Vampire Nighthawk'); S.eq('anje', tr('Anje'), 1);
S.table({ 0: { battlefield: [], hand: ['Anje, Maid of Dishonor'] } }); await S.play('Anje, Maid of Dishonor'); S.eq('anje herself', tr('Anje'), 1); S.eq('blood', /Blood/.test(S.zone('battlefield')), true);
// put into an opponent's graveyard: a permanent, not a spell
S.table({ 0: { battlefield: ['Patron of the Nezumi'], hand: ['Doom Blade'] }, 1: { battlefield: ['Grizzly Bears'], hand: ['Shock'] } });
S.say('Grizzly Bears'); await S.play('Doom Blade'); S.eq('patron: once, not for your own spell', tr('Patron of the Nezumi'), 1); S.eq('life', S.life(), '40/39/40');
await S.kill('Patron of the Nezumi'); S.eq('patron: not itself', tr('Patron of the Nezumi'), 1);
G.active = 1; S.say('P2'); await S.play('Shock'); S.eq('a card that was no permanent', S.life(), '40/39/38');
// returned to your hand: a permanent, and "to its owner's hand"
S.table({ 0: { battlefield: ['Azorius Aethermage', 'Grizzly Bears'], hand: ['Unsummon', 'Unsummon'], graveyard: ['Raise Dead'] }, 1: { battlefield: ['Hill Giant'] } });
S.say('Hill Giant'); await S.play('Unsummon'); S.eq('their hand', tr('Azorius Aethermage'), 0); S.say('Grizzly Bears'); await S.play('Unsummon'); S.eq('your hand', tr('Azorius Aethermage'), 1);
// ~ or another creature you control leaves
S.table({ 0: { battlefield: ['Vela the Night-Clad', 'Grizzly Bears'] }, 1: { battlefield: ['Hill Giant'] } });
await S.kill('Grizzly Bears'); await S.settle(); S.eq('vela', S.life(), '40/39/39'); await S.kill('Hill Giant'); await S.settle(); S.eq('not theirs', S.life(), '40/39/39'); moveInst(S.x('Vela').uid, 0, 'exile'); checkState(); await S.settle(); S.eq('vela herself', S.life(), '40/38/38');
// both leave at once: each is seen
S.table({ 0: { battlefield: ['Vela the Night-Clad', 'Grizzly Bears', 'Llanowar Elves'], hand: ['Wrath of God'] } });
await S.play('Wrath of God'); S.eq('all three', tr('Vela'), 3); S.eq('life', S.life(), '40/37/37');
// an Aura goes back
S.table({ 0: { battlefield: ['Grizzly Bears'], hand: ['Unquenchable Fury'] } });
S.say('Grizzly Bears'); await S.play('Unquenchable Fury'); await S.kill('Grizzly Bears'); await S.settle(); S.eq('fury', S.at('Unquenchable Fury'), 'P0 hand');
// dies during your turn
S.table({ 0: { battlefield: ['Vogar, Necropolis Tyrant', 'Grizzly Bears'] }, 1: { battlefield: ['Hill Giant'] } });
await S.kill('Hill Giant'); await S.settle(); S.eq('vogar', S.x('Vogar').counters['+1/+1'], 1); G.active = 1; await S.kill('Grizzly Bears'); await S.settle(); S.eq('not in their turn', S.x('Vogar').counters['+1/+1'], 1);
// the size of what died
S.table({ 0: { battlefield: ['One with the Kami', 'Hill Giant'] } });
{ const a = S.x('One with the Kami'), h = S.x('Hill Giant'); a.att = h.uid; checkState(); await S.kill('Hill Giant'); await S.settle(); S.eq('three spirits', S.zone('battlefield').split('Spirit').length - 1, 3); }
// a land put into the graveyard: works from the graveyard
S.table({ 0: { battlefield: ['Forest'], hand: ['Mountain'], graveyard: ['Bloodghast', 'Akoum Firebird'] } });
await S.play('Mountain'); S.eq('bloodghast', S.at('Bloodghast'), 'P0 battlefield 2/1');
// losing and gaining control
S.table({ 0: { battlefield: [], hand: ['Act of Treason'] }, 1: { battlefield: ['Khârn the Betrayer', 'Zidane, Tantalus Thief'] } });
{ const n = G.players[1].z.hand.length; S.say('Khârn the Betrayer'); await S.play('Act of Treason'); S.eq('kharn', tr('Khârn', 1), 1); S.eq('its former controller draws', G.players[1].z.hand.length, n + 2); S.eq('zidane', tr('Zidane'), 1); }
// tokens
S.table({ 0: { battlefield: [], hand: ['Raise the Alarm'] }, 1: { battlefield: [] } });
await S.play('Raise the Alarm'); S.eq('two soldiers', S.zone('battlefield').split('Soldier').length - 1, 2);
