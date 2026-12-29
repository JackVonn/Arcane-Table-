# v5: 800 cards checked one by one (slice v5)

Results per card: work folder, `done.json` (800 entries). Scenes: `ext/v5/scenes/v5-01 … v5-16` (one file for about 50 cards) and `v5-17-changed-readings.js` (cards outside the slice whose reading these repairs change), all with the real cards.

## How it was checked
Every card's printed text was read sentence by sentence against what `see` shows. What `see` did not show, or what looked wrong, got a scene. "ok" means: seen to work, or the same words were seen to work on another card.

At the end four runs over all effects of the slice, because the reading by eye had missed things: every "you may … If (When) you do" once with "no" and once with nothing to pay (29 texts), every "another / other" with the permanent alone (88 texts), everything once by a computer player (1,066 texts: no error, nothing by hand except "copy that spell" where the trial has no spell). They found three cards that had been marked ok (Eden, Temur Sabertooth, Summon: Knights of Round) and the general fault below.

The readings of all 32,652 cards were compared with the base page: 82 texts are read otherwise (and after that Eden and Lithobraking), none of them has more left by hand. The 69 "When you do" texts among them were each carried out once.

## Repaired (the general cause, not the card)
- lands: "you may reveal an Island or Swamp card" is asked; colours "among legendary permanents / creature cards in your graveyard"; a colour whose condition is false is not offered (page.js, manaNow while tapping by hand)
- hidden cards: hideaway, Necropotence, Praetor's Grasp no longer name the card in the log; Necropotence's cards are face down
- cast information for permanents that ask as they enter (Mockingbird)
- "it" / "that card" / "that permanent or player": Kappa Cannoneer, Sigarda's Aid, Elixir of Immortality, Planar Incision, Tinder Wall, Momentous Fall, One Ring to Rule Them All, Ghyrson Starn, Neheb
- commanders exiled and returned by one effect (Brago, Ghostly Flicker)
- "You may X. When you do, … target …" (74 cards): the target is chosen after X, not before
- **"you may sacrifice / discard / remove … If (When) you do, …": the rest happened even after a "no" or with nothing to give up** (about 45 cards that the new reader hands to an old step: Tenured Tethermage, Magmasaur, Cornered Crook, Shire Shirriff, Heart-Shaped Herb …). On the base page too for the "If you do" ones. The same for "Mill two cards. Then you may sacrifice this land. When you do, …" (Eden, Lithobraking)
- "return another creature you control to its owner's hand" could be the permanent itself (11 cards: Temur Sabertooth, Havengul Skaab …)
- "Other creatures … Put a counter on each of them" with no other creature (Summon: Knights of Round)
- a pattern of the reader that ran away: Hypergenesis stood still for 15 seconds, now half a second
- "repeat this process" (Grist), "two cards that share a card type were milled" (The Tale of Tamiyo)
- tokens with "This token's power and toughness are each equal to …" (Wrenn and Seven, Saproling Burst, Gutter Grime)
- "Whenever … dies, return that card … at the beginning of the next end step" (Avacyn, Marchesa, Resurrection Orb)
- "Whenever you cast a … spell, it gains "…"" (Rivaz); "if it was attacking" of what died or left (Zurgo Stormrender, Garna)
- myriad is a triggered ability (tokens enter, are doubled, counted twice for "Myriad, myriad")
- Auras: "Enchant creature with another Aura attached to it", rule 704.5m for an Aura that may no longer enchant what it is on
- "Equip worthy {1}"; levels of a Class in order and only as a sorcery; Archangel of Tithes' cost to block; "a Plains card" and changelings; Grist outside the battlefield
- unspent mana that is kept is also kept from turn to turn (Omnath, Upwelling)
- "Counter target spell with mana value X or less, where X is …" (Spellstutter Sprite)
- "enters tapped and doesn't untap during your untap step" (Traxos, Grimgrin, Leviathan)
- "you and the attacking player each A and B" (Karazikar)
- "deals combat damage to a player or planeswalker" never triggered on the planeswalker (15 cards)

## Two base checks that now fail, on purpose
`scenes/r1-edict.js`, Heart-Piercer Manticore (line 4) and Ziatora (line 10): the scene answers the target before the sacrifice. "When you do" is a second trigger, so the target comes after it. New answers: `'yes', 'Craw Wurm', 'P1'` instead of `'P1', 'yes', 'Craw Wurm'` (with a single creature to sacrifice: `'yes', 'P1'`). The file was not touched, it is not mine.

`scenes/e4-13-table-2.js`, Adrestia (line 69) fails on the bare base page too: the scene file was changed on 25 December at 07:52 and waits for a repair of another helper (the "if" after a trigger holds for the whole ability).

## Left to other helpers (their repair was seen to work on a trial page with all parts)
- v3: Selvala, Pristine Talisman, Grove of the Burnwillows, Ilysian Caryatid, Great Hall of the Citadel, Songbirds' Blessing (an Aura put onto the battlefield, also a token copy: Calix)
- v2: Silent Hallcreeper, Gala Greeters, Faeburrow Elder (no stack)
- r2: Veyran, Firemane Commando
- u1: The Darkness Crystal
- v4: targets in the graveyard are chosen when cast (Eternal Witness, Reveillark, Zombify …), the extra combat comes right after this one (Seize the Day, Aurelia)

## Laying the parts together
All of v5's edits fit in the order `r2,v3,v2,v1,v4,u1,u2,v5` and beside each single helper (v3 by itself no longer fits on the base page without r2 before it). v1 also changed `afterEng` for "nothing was there to sacrifice"; v5's edit is where the old step reports (`c.oxOut.gate`), both fit together. The others clash with each other: the line `case 'undie'` ("return it to the battlefield") is repaired by v1, v2, v3 and v5, each in its own way; v5's stands on a free anchor and works beside any of them.

## Not changed, by choice
- Clicking a permanent does not offer {X} abilities by itself; computer players never pay to block; myriad tokens attack the player, not a planeswalker of theirs.
- A creature with printed myriad that gets it once more from a team effect (Legion Loyalty) counts the team effect at most once.
