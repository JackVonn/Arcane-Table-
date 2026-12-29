# u1: triggers, abilities and spell texts nobody read (136 cards of the slice)

## Files
- `page.js`: `u1Lines` puts printed lines into words the reader knows (table `U1LINES`), before anybody reads them. Wrappers of page functions: `applyPlan` (which mana paid, Treasure and snow mana from the pool), `activate` (waterbend, lines that work at once), `playCard`/`pushAbility`/`candidates` (Peace Talks), `chooseDiscard` (at random), `nextPhase`, `combatDamageStep`, `resolveTop`. `e4Voted` (the base only asks whether it exists) tells the end of a vote.
- `grammar.js`: G1 = first half (prices, combat, triggers, single cards), G2 = second half (one card at a time and what they share). `runtime.js` the same in R1 and R2.
- `fix.js`: small changes in base.html. No anchor of mine overlaps with r2, u2, v1 to v5 (state of 25 Dec, 14:10 UTC); a page with r2, u1 and u2 together builds and passes my scenes and u2's. (With v1 to v5 as well it does not build: 21 anchors of r2, u2 and v1 to v5 clash with each other, none of them mine.)
- `scenes/`: u1-prices, u1-combat, u1-triggers, u1-triggers2, u1-singles, u1-cards1 to u1-cards3. All real cards, each with the case where nothing may happen where there is one.

## General mechanisms (usable by other cards)
- Line for a while: `EXP.u1emb(X, text)` = an emblem until end of turn; an activated ability on it works at once, without the stack (Guardian Angel, Blood of the Martyr, Shaman's Trance). `y.u1exp = { n, k }` keeps it for n turns, `{ stk: uid }` while a spell is on the stack.
- `EXP.u1prev(X, to, n, from)`: prevention shield. Filter "with a name originally printed in the … expansion" (rule 206.3 lists for Arabian Nights, Antiquities, Homelands). `EXP.u1mana()`: the mana that paid for the ability resolving now. Mana for one card only: `only: 'to cast the card numbered <uid>'`; for cumulative upkeep: `'to pay cumulative upkeep costs'`.
- New moments (kw): vote, waterbend, earthbend, airbend, firebend, u1rnd (something chosen or discarded at random).
- Waterbend: `cost.wb`, `EXP.u1wbTap` (tap artifacts and creatures, each pays {1}). Spells with a waterbend cost all go the way of part e1 now.
- "to a creature or player" without target: `A.u1cp`.
- Control for one spell (Word of Command): `EXP.u1ctlOn / u1ctlOff`; a bot that decides for somebody else re-aims the spell (`EXP.u1turnAround`).
- Restart of the game (Karn): `A.u1restart` builds a new game with `buildGame`; cards exiled with him wait in `G.u1Karn` until the opening hands are kept.

## Left out (rules of the task)
- Stickers, tickets, attractions: Done for the Day, Robo-Piñata, Tusk and Whiskers, Myra the Magnificent, Elemental Time Flamingo, Carnival Elephant Meteor, Unglued Pea-Brained Dinosaur.
- Draft: Aether Searcher, Spire Phantasm, Smuggler Captain, Custodi Peacekeeper, Volatile Chimera, Regicide.

## Left to r2 (its folder already has them)
Verrak, Warped Sengir; Ashnod the Uncaring; Illusionist's Bracers; Unbound Flourishing; Firemane Commando. Battlemage's Bracers (no scene in r2) was tried on a page with r2 and u1: it copies for {1}.

## The audit still lists, although the game does it (scenes prove it)
Etchings of the Chosen, Doom Cannon ("a Elf creature"), Skeleton Shard, Bullseye, Tidal Control (prices with "or"), Library of Lat-Nam, Fatal Lore, Misfortune (an opponent chooses), Forsaken Monument, Ultima, Shirei.

## Shared with others
- r2 repairs the same two places (prices "Reveal the player you chose", "Put a card …"; the card exiled by Void Maw) and Rose, Cutthroat Raider; u2 has Centaur of Attention as well (mine hands over to it when it is there). Both versions can stand side by side.
- Emissary of Grudges and Guardian Archon: with my part alone their price is read but not their effect; r2 has the effects.
- Also done with the new vote event: Grudge Keeper, Model of Unity.

## Known limits
- scenes/e4-13-table-2.js, "Adrestia": the expected value was changed there on 25 Dec, 13:52 UTC by somebody else; the untouched base page fails it too.
- Waterbend {X} as an activation cost and Ward—Waterbend: mana only.
- Shaman's Trance: a bot plays at most one card with it, as it resolves. Illusionary Mask, Ice Cauldron: bots do not use abilities with {X} on purpose.
- Noctis: "at the beginning of the declare attackers step" is after the attackers have been declared.
- Karn's restart was not tried in a room over the internet.
