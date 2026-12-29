# s1: lasting bonuses and the other always-on lines

Checked last on 2026-12-24. "Alone" = the core and this part only. "Together" = built with e1 e2 e3 e4 s2 s3 (r1 and t1 do not fit with the e parts at the moment, see below).

## Numbers

- Slice: 420 kinds of lasting bonuses + 349 kinds of always-on lines = 812 different lines. **741 carried out alone (71 unread), 746 of the 792 that exist together (46 unread)**; some lines are cut up differently there. Of the 46, 31 are stickers, Attractions and draft cards, 3 need t1 (Extraction Integrant, Tale of Katara and Toph, Folk Hero), 12 are really open.
- `audit sum`: 26,678 cards fully read with this part alone (26,089 without it), popular 2,639 (2,620). Lasting bonuses only partly applied: 37 lines (441 before).
- The number for this part alone would be higher without the honesty work: 205 cards that the page called done have lines it did not carry out. They count as unread now until a part really does them; together, 31 of the 205 are still open.
- Together: 31,442 cards fully read. An earlier build with t1 as well gave 32,157 with this part and 31,498 without it.
- ok-sample (688 effects) alone: 0 EXC / STUCK / CRASH, 37 changed nothing, 8 unread. Those 8 were "this turn" lines that the core laid down as a rule nobody applied (Smuggler's Share, PuPu UFO, Dihada's Ploy, Coward // Killer, Conduit of Storms, Conduit of Worlds, Mindstorm Crown, Jeweled Spirit); together all 8 are read, and all 688 effects end the same with and without this part (650 ok, 38 changed nothing).
- Scenes: 12 files in `scenes/`, 541 checks, all pass alone. Together, five checks fail: four only because another part gives the ability in its own way (Six, Imoti, Lier) or leaves out the word "Power-up" in the label (that Six's retrace, Imoti's cascade and Lier's flashback really work together was checked on an earlier build); the fifth shows a fault in s2 (Flamekin Herald, below).
- Every permanent of the library was put on a full table (25,516), alone and together, before the last additions: no exception except Tazri (below, not from this part).

## How it works

- **One reader for lines** (`s1Line` → `s1Sent` → `s1Subj` / `s1Part` / `s1Kw` / `s1Be` in runtime.js). It gives the page's own kind of grants (`g`: pt, kw, abil, prot, be …) with extra fields: `oxn` (amounts worked out with num), `be` with `dyn` (worked out anew all the time), `conds`, `gid` (group with a filter of the new reader), `says`.
- **Layers**: `EXP.typeSync` lays the `be` records on permanents (`x.ovS`) in the order of time stamps (`x.ts`), in up to three passes; also on cards in hand, graveyard, library, stack (`G.s1z`). `EXP.over` = more fields for overCard.
- **Rules for fighting** (`combatOn` kinds such as noAttack, noBlock, unblockable …) come from the same reader (`R`).
- **Abilities in quotes** are judged by `s1AbOK`: an ability the game cannot carry out makes the line unread. Abilities that name the permanent that gave them are read with `¤gv` (`EXP.s1gv`).
- **Entering**: `EXP.s1choose` (choices with a real list instead of free text), `s1Enter` ("have 'This creature enters with an additional counter'").
- **Protection**: `EXP.s1prots` / `s1prot` / `s1protFrom` (mana values, the colors among permanents, chosen numbers …), `EXP.s1fall` takes Auras and Equipment off, with the printed exceptions.
- **Single cards** at the place "cards whose words are about something the page has to notice" in runtime.js: Rain of Riches, Shadow, Tyvar the Bellicose, The Masamune, Noble Heritage, Mistform Sliver, Mirage Phalanx, Bigger on the Inside, Ob Nixilis (casualty X), The Master, Multiplied.

## Hooks, patches, wrappers

- `hooks.js`: 128 exact edits, all one-line calls into OX. `patch.js`: 14 edits in p1, p2, p5, p6.
- `page.js` wraps resolveAbility, copySpell, doScry, trigWatched, castTriggers, tapForMana, applyPlan, extraTriggers, laterDo, moveInst.
- New fields. On permanents: ts, tsA, ovS, oxCh, chosen2, chosenAbs, entPaid, s1wp, s1cp, s1mas, s1mr. On spells: s1ss, cf.casX. On players: s1pp, s1nc, s1tr, s1sv. On G: s1z, tsN. All plain data.
- `staticRead` = the page's own answer, but not for lines known to be claimed without being done, or `EXP.s1stat`. `OX.s1set('force', true)` makes this part take every line it can read (for tests).

## What this part needs from others

- **e2**: the memory "exiled with" (`x.oxEx`). Without it Duplicant, Mirror Golem, Keen-Eyed Curator, Agatha's Soul Cauldron, Strata Scythe and the like know nothing.
- **s2**: the checks for "can't be sacrificed" (`EXP.noSac` is combined with my rule, whichever part sets it). The Master, Multiplied counts as read only when s2 is there.
- **s3**: the number paid or sacrificed as something enters (`x.s3n`), sides chosen by each player (`x.s3side`), banding, "enters with" for others (Master Chef).
- **e1**: where the mana came from (`cf.srcN`). Rain of Riches and Shadow count as read only with e1. "You can't cast spells this turn" (Conduit of Worlds) too.
- **e4**: Brago's Representative (votes), the emblem of Teferi's Talent.

## Clashes

- Each of the other nine parts builds with s1 alone. Together, e1 e2 e3 e4 s1 s2 s3 fit. The edits that do not fit now are all in `r1/patch.js`, `r1/hooks.js` and one in `t1/hooks.js` ("flipWon = Math.random()"); none is mine.
- r1 and s1 both edit `case 'cmp'` in p5 and the line with `bonNOf(x)[g.pw.st]`; my anchors are short enough to fit after r1's.

## Seen in other parts, not mine to change

- **s2, Flamekin Herald**: "Commander spells you cast have cascade" counts as read, but no cascade happens. `EXP.kwGivers` tests a made-up spell without `cmdr`; it should pass the flag of the real card. My part steps back because s2 reads the line.
- **s2 with another part, Tazri, Stalwart Survivor**: with the mana ability she gives to creatures, `planPayment` throws "Cannot read properties of undefined (reading 'sac')" in `EXP.actWhy`, so nothing can be paid while she is on the battlefield. It does not happen with s1+s2 or s1+e1, and it happens without s1 too. `actWhy` is called with an ability that has no `cost`.
- **s2, Valiant Changeling**: a creature with changeling counts as one creature type for the cost.
- **core, Rancor and others with "return it to its owner's hand"** from the graveyard: the trigger resolves and nothing moves. r1 repairs it.
- **core, Deathrender** does not attach itself to the creature that was put onto the battlefield.

## Still unread, and why

- **Stickers, {TK}, Attractions, draft cards**: left out as agreed (31 lines of the slice).
- **"Bands with other legendary creatures"** (Cathedral of Serra, Mountain Stronghold, Adventurers' Guildhouse, Unholy Citadel, Seafarer's Quay): a rule of its own for five lands.
- **A special action to ignore an Aura for a turn**: Volrath's Curse, Lost in Thought.
- **Pulmonic Sliver**: "you may put it on top of its owner's library instead" has to ask while the card is moving; moveInst cannot wait.
- **Ghostly Flame** (colorless sources), **Bewitching Leechcraft** (instead of untapping), **Equinox** ("if it would destroy a land"), **Centaur of Attention** (stored dice), **Yume** (assist paid by another player), **Scotty** (beam me up for every card in the graveyard).
- **Abilities in quotes that no part reads**: Blue Mage's Cane, The Dominion Bracelet, Starfleet Communicator, Shuriken.
- **For s2 (costs, flash)**: Timely Ward, Harbinger of the Tides, Mystical Tether, Oakshade Stalker, Quantum Reduction, Plate Armor, Vine Gecko, Valiant Changeling, Thick-Skinned Goblin, Elvish Refueler, Nathan Drake.
- **For s3**: Strong, the Brutish Thespian, Pharika's Spawn. **Commander color chosen before the game**: Clara Oswald, Faceless One, The Prismatic Piper.

## Doubtful

- The check of lines already counted as done was a sample (about 200 real cards, then the same wording elsewhere). More such lines are likely in kinds I did not hit.
- "At the end of combat" in a turn without attackers happens at the end step (the page's own way; seen with Mirage Phalanx).
- Tyvar the Bellicose counts one mana ability a turn as a whole, whether tapped by hand or by paying automatically; an ability that makes mana in several steps counts the first step.
- Casualty X: if another effect copies Ob Nixilis before the casualty trigger resolves, that other copy gets the loyalty X.
- Bots choose simply: the first or the most common value. Whether a bot ever pays casualty was not checked.
