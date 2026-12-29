# v1: 800 of the 4,000 most played cards, one by one

## What was done
Every card of the slice (slice.json, 800 names) was put on a full table with `see` (cast, each ability, attack, a round of turns, death, blocked, all answers "no"), its text read against what happened, and every sentence that this did not show was shown with a scene. The verdicts are in the work folder (done.json).
* scenes/v1-01.js … v1-24.js: the cards in the order of the slice; v1-lookback.js (what a creature was as it left), v1-massx.js ("each … with mana value X or less"), v1-cascade.js, v1-nocost.js (cards without a mana cost).
* fix.js (73 edits, each with its reason), grammar.js (v1Who), page.js (all names begin with v1).

## Repaired, by cause (examples)
Who and what is meant
* "for each opponent who doesn't", "each opponent who does": each one's own answer (Braids; The Second Doctor). "that opponent" is not the attacker (Breena). "they" is the owner (Brainstealer Dragon). "that player" is who aimed at the Dragon (Thunderbreak Regent). The exiled card's owner (Skyclave Apparition). "Each opponent … and gets a poison counter" (Vraska's Fall).
* "return it / that card" of a creature that died (Ares, Demonic Vigor, Together Forever), of a creature just exiled (Eldrazi Displacer); "another card" is not the one just sacrificed (Rise of the Witch-king); "each other" is not itself (Heroes' Podium); a legend called by its short name (Arcanis returned the Changelings).
* "If you sacrificed a creature this way": only what you did (Rise of the Witch-king). "Sacrifice an artifact. If you do": not with nothing to sacrifice (Daretti).
What a thing was as it left
* "whenever an attacking creature dies", "if it was attacking" (Kardur, Garna); Auras that were on it (Hateful Eidolon); counters on it (Eumidian Hatchery).
How often
* "for the first time each turn" (Crawling Sensation); "the first spell you cast from exile each turn" (Wild-Magic Sorcerer); "whenever a counter is put on": once for each counter (Flourishing Defenses).
How much
* "each … with mana value X or less" took everything (Pernicious Deed, Ugin). "Creatures you control that have a creature type in common" as an amount of mana (White Lotus Tile). "the exiled cards' colors" (Pit of Offerings).
How long
* "can't block for as long as you control ~" (There and Back Again). "you may play it if you control a Kavu" is asked whenever it is played (Possibility Technician).
What can be played, and from where
* cards without a mana cost could be cast for nothing (Profane Tutor, Ancestral Vision); a click offers to suspend them, bots do it too. Buyback that is not mana (Constant Mists). "You may pay {B/R} to cast this spell" (Asmoranomardicadaistinaculdacar). "you may cast it if it's a creature spell" never worked (Vivien, Champion of the Wilds; Nivix). Permissions "and you may spend mana as though" (Cunning Rhetoric). Derevi from the command zone. Dredge on lands (Dakmor Salvage, The Necrobloom). Bots cast the spell of a prepared creature (Emeritus of Woe). Mana that makes a spell uncounterable is used first (Cavern of Souls). "using mana produced by ~" (Tecutlan). "−X" was not offered on a click (Ugin).
Others
* third from the top (God-Eternal Oketra). Face-down exile (Expensive Taste). An ability inside an ability (Nesting Dragon, Reef Worm). New targets for copies of Auras (Amphibian Downpour). Opponents' mana abilities (Myrel). Destroy "those creatures" (Day of Black Sun). Opening hand (Gemstone Caverns). A land that sets its own basic type (Multiversal Passage: the type came and went). Needless notes (Timely Ward, Witch's Cottage, Oscorp Industries, Life from the Loam).

## Still wrong in my part, because another helper repairs it
* v3: mana "… instead" (Urza's Tower); mixed colours (Gwenna, Orcish Lumberjack); two mana abilities with the same label (Urza's Workshop, Arbor Adherent, Vault of Catlacan); what is said after "Add …" (Eumidian Hatchery's counter, Gemstone Caverns with a luck counter).
* v4: second targets chosen only on resolution (Return to Dust); a target card in a graveyard is chosen as the spell or ability resolves (26 cards of the slice, for example Dread Return, Persist, Life from the Loam, Reya Dawnbringer; they are marked in done.json). By v4's notes every triggered ability of the page chooses its targets as it resolves: that holds for the triggers of my slice too and is not marked card by card.
* v5: "You may …. When you do, … target …" asks for the target too early (Sorin, Imperious Bloodlord).
* v2: "that hasn't been chosen this turn" (Breeches, Eager Pillager). r2: Opposition Agent (unread).
None of these was tried with the other parts laid on: see them again when all parts are together.

## Proof on the base
All scene files of this part were also run on base.html: each repair named above has at least one check that fails there and passes here (the needless note on Witch's Cottage was compared in the log by hand). One "repair" did not stand up to this and was taken out again (affinity given to spells: the base does it, my test had asked for the price of the printed card instead of the card in the hand; corrected in FAULTS.md).

## Last runs
* scenes: 6,622 of 6,623 checks pass (194 files); the one that fails is Adrestia, which fails on the base too.
* audit sum: 32,190 of 32,640 fully read; the base, run the same day, 32,186. The four more: Timely Ward, Flash Photography, Asmoranomardicadaistinaculdacar, Gemstone Caverns; each was seen to work.
* Verdicts in done.json: 724 ok, 43 fixed, 32 wrong (all in a part that another helper repairs), 1 unread (Opposition Agent, r2).

## For whoever joins the parts
* A pattern in page.js that begins with ^when or ^whenever makes the page believe its own code watches such lines (trigWatched reads all scripts), and the triggers of the new reader stop. v1Each therefore compares words.
* "Cascade, cascade" is edited by v2 and by v3.
* effectProgram begins with s3Rows(v1Quote(text)); s1Rec's caller, moveInst and lkClean carry my marks v1not, v1lk, v1was, v1 on a card or an ability.

## Seen, not repaired
* Not in the slice: "Hivis … and Hivis remains tapped", "Gorm must be blocked … and Gorm must", "Starke's controller gains control of Starke" are left by hand.
* An intervening "if" that is not true still goes on the stack and says "nothing happens (not true: …)"; the result is right (Skyline Despot, Sygg).
* Logs only: "+0/+0 and hexproof"; Baleful Mastery; Wild-Magic Surge ("there is nothing to move"); an empty line for Winds of Change.
* Bots never use "−X", abilities with {X}, spells from the graveyard, dredge, or most other ways to pay.
* scenes/e4-13-table-2.js, the second Adrestia line, fails on the base too: she becomes an Assassin although none crewed her.
* Dredge has to be chosen before the draw, from the menu of the card; it is not asked at the draw.

## Not checked
* Play between two computers (questions to a person elsewhere), the look of the page, and the slices of the others.
* Bots were tried only where a repair concerned them.
