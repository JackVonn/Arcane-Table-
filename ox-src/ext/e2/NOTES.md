# e2: creatures, permanents and combat

What this part adds to the effect reader: 984 effects of the slice `slice.json` (creatures, permanents, combat, damage, prevention, becoming,
counters, tokens, attack and block orders, delayed triggers, exchanging control). Files: grammar.js (reads), runtime.js (does), page.js (wrappers
around functions of the page), hooks.js (edits of the page), patch.js (edits of p2, p4, p5, p6, p9), scenes/ (real cards, 317 checks).

## State when finished (e2 alone on the base)

- cov slice.json: 944 of 984 read. Of the 40 others, 29 are fragments the slice cut out of their sentence ("… instead if a creature died this turn");
  the whole card reads without a gap. One more (Knight of the Holy Nimbus) has its effect read; its other line is an always-on line of another part.
- list slice.json: 782 changed something when played, 150 changed nothing visible (nearly all wait for something later, or the test table has nothing for
  them to act on), 6 are not triggers for the harness, 8 found no legal target. No EXC, STUCK or CRASH.
- list ok-sample.json: 651 ok, 37 nothing changed, as before. No EXC, STUCK or CRASH.
- audit sum: 27616 cards read completely (26089 before), 2683 of the 2989 most popular (2620 before), 689 of 691 deck cards (688 before).
- 25 whole games of four bots with cards of the slice: no error, no stuck game.

## How it works

- **What happened this turn.** G.e2L = { k: turn, ev: [...] } is a log (at most 500 entries a turn) of damage, moves, entering, attacking, blocking,
  counters, sacrifices, casts and discards, each with a picture of the thing as it was (e2pic). OX.e2evs(kind) reads it. "This turn" counts and
  conditions (e2hist, e2tot; node { q|c: 'e2', k: 'h', h }) and "… this way" (e2since) read it.
- **What waits.** G.e2W holds delayed triggers ("When that creature dies this turn, …"); e2wait(kind) / e2go fire them. e2tick looks at taps, control
  changes and lapsed durations whenever the state of the game is looked at.
- **Shields.** G.e2Sh: prevent, redirect, double, add, set, "destroy instead", in the order made (e2sh, called before the page's own prevention).
- **Rules for a player's turn.** G.e2P: attack orders, no tokens, no loss, doubled or replaced draws, frozen permanents, "until your next turn".
- **Becoming.** Actions e2be / e2cr / e2give: types, colours, base power and toughness, abilities, combat orders, each with its own end (e2tillOf).
- **Extension tables.** Nodes { q|c|m|p|a: 'e2…', k } look up E2O (things), E2Q (amounts), E2C (conditions), E2M (filters), E2P (players), E2A (actions).
  Grammar helpers: e2DO, e2ck, e2M, e2SUF (endings of a description), e2SUBS (words exchanged in a line), e2TSUBS (in the whole text).
- **"… this way".** X.tags.tapped, goaded, 'put into a graveyard' and 'put onto the battlefield' are worked out from the log when they are asked for.
- **Paid costs.** While activate runs, E2PAY notes the counters removed and the creatures tapped; they travel with the ability (ctx.oxf). Mana from a
  Treasure or a snow source is remembered in the pool (player.e2tm) and shows in G.e2tr / G.e2sn after a payment.
- **0/0 creatures** made by an effect that is not over yet do not die in the middle of it (rule 704.4): OX.e2open / OX.e2young.
- **Fields.** Everything kept on instances is x.e2…, plain data, removed in OX.e2mv / OX.e2left when the card changes zones.

## The page

- **Wrapped in page.js (others can still edit these):** prevLeft, dmgChange, watchUnblocked, watchDiscard, watchAttackDecl, runProgram, extraCostPay,
  pushAbility, parseAbilityCost, activate, tapForMana, applyPlan.
- **hooks.js, 69 edits:** damage done; moving, leaving, entering, counters, blocks, sacrifices, casts; turn, combat and step boundaries; regeneration;
  draws, losing the game, losing life, making tokens; exile instead of dying; mayPlay; phasing in; sacrifice and tap costs; foretell costs; who decides
  for a player; adapt, monstrosity, enlist; colours of mana spent; limits on X; melded cards; what can attack and block; the monarch; Mechtitan Core's
  cost; dice rows; watched triggers of a permanent without abilities; scry counts; "only your opponents may activate", "no more times than", "costs less if";
  the toughness-0 check; convoke.
- **patch.js, 36 edits** of the core reader. The ones that may meet other parts: sentence pairs and tails (p4), the "it"/amount/condition/filter/player switches
  (p5), targets (p9).
- Merge builds e1+e2, e2+e3, e2+e4, e2+r1, e2+s1, e2+s2, e2+s3, e2+t1 all succeed (in alphabetical order).

## Not read, and why

- Space Beleren (sectors of the battlefield); Park Bleater, Robo-Piñata, Tusk and Whiskers, Done for the Day (tickets and stickers): the game has no such thing.
- Camouflage: blocking by piles at random.
- Primitive Justice: two additional costs, each payable any number of times, that also set the number of targets.
- Seize the Soul (haunt) and Viral Spawning (flashback under a condition): in parts e4 and e3.
- Zurzoth, Chaos Rider: the page cuts the trigger inside the quoted ability of the Devil token, so only its last words arrive here. That is a matter of the triggers.

## Doubtful or simplified

- Regicide and Garbage Fire look at what was noted during a draft; there is no draft, so they say that nothing was noted.
- Mana from a Treasure or a snow source counts as spent first when the pool also holds other mana of that colour.
- The Tomb of Aclazotz: a creature that can be cast from the graveyard in another way too (escape) counts as cast with the Tomb.
- Raiding Party: a second creature's two Plains may be the same as the first one's; bots do not avoid that.
- The log stops at 500 entries a turn: in a turn with more, "this turn" counts can be too low.
- Convoke: the creatures tapped are the ones the page picks (weakest first), so "each creature that convoked it" means those. Bots do not convoke.
- Effects checked only by the harness, not by a scene, are read and change what the log says, but rarer combinations (several of them on one creature,
  a control change in between) were not tried.
- Only one computer was tried: that a person at another computer is asked goes through ask.*, but was not tested over a connection.
