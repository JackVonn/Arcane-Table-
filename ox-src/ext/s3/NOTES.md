# s3: always-on lines (replacement, entering, trigger multipliers, the rest) and keywords without rules

Checked last on 2026-12-24, built from the core and this part alone unless it says otherwise.

## Numbers

- Slice (606 kinds of lines + 99 kinds of keywords = 926 different lines): **740 carried out, 186 not**. Of the 186, 149 are `{TK}` lines of sticker sheets (not cards one plays), the other 37 are either carried out by another part or open (both listed below).
- `audit sum`: 26,694 cards fully read with this part, 26,089 without it. Popular cards 2,658 (2,620 without).
- ok-sample: 688 effects, no EXC / STUCK / CRASH; 37 changed nothing, as without this part.
- Scenes: 22 files in `scenes/`. `with-others.js` needs t1,s1,s2,s3 built together, `with-e4.js` needs e4,s3, `with-e1.js` needs e1,s3.

## How it works

One reader for always-on lines (`Z(template, fn)` in runtime.js gives `{ k: kind, … }`), one list of what is active now (`S3.st(kind)`), and a call at each central place just before the event happens.

- **would … instead** (rule 616.1). Kinds `dmg` `noprev` `floor` `pwFloor` (damage), `draw` `mill` `scry` `dstep` `gain` `lose` `zero` `tok` `ctr` `ctrUp` `plc` `coin` `dice` `copies` `noextra` `untap` `explore` `connive` `seek` `gone` (dying, going to a graveyard) `destr`. Each applies once to an event. When several apply, the affected player (or the controller of the affected object) chooses: a person is asked when the order matters, a bot takes the best result. What happens "instead" is text the ordinary reader carries out (`s3Do`), at the end of the step (`S3.more` / `S3.drain`).
- **entering**. `ent` = what a permanent does as it enters. When it is cast, played or put there by an effect that can wait, `S3.entAsk` asks before it is there; otherwise `s3EntAuto` takes the plain answer. The result waits in `x.s3e` and `S3.enter` applies it before anything triggers. `entT` (others enter tapped or untapped), `entC` (others enter with counters, also with a type), `entx` / `entself` (exiled instead), `entcopy`, `entbe`, `entatk`, `payctr`.
- **entering, for a while** (`G.s3entT`): "This turn, each creature you control enters with …", "Until your next turn, …", "The next time one or more … enter this turn, each enters with …". Read by the same line reader as `entC`.
- **triggers**: `xtrig` (one more time) and `noTrig` (not at all).
- **keywords**: costs in words, banding, champion, haunt, offering, splice, aura swap, transfigure, devour of other things, landwalk of other kinds, riot, graft, and so on.
- **taking over lines** (`S3.mine` and `entMine`, `dmgMine`, `mine2`): the older code marks some lines as done because a pattern looks similar. Those functions ask the page's own patterns whether it really does the line, and only if not take it over. Lines both sides know are applied once (`s3EntPg`).

## Hooks, patches, wrappers

- `hooks.js`: 59 one-line calls (damage, drawing, dying, counters, tokens, entering, triggers, combat, resolving a spell).
- `patch.js`: 9 edits in p4, p5, p6, x4.
- `page.js`: wrappers around page functions; no page function is rewritten.
- New fields: on permanents `s3e s3n s3at s3disc …` (in the delete list of leaveBattlefield), on G `s3entT s3flU s3died`, on players `blessing`. All plain data.

## The two points from the coordinator

1. **Master Biomancer**: done, counters and the Mutant type (until it leaves the battlefield), tokens too, not itself.
2. **Combine Guildmage, Zameck Guildmage, Arlinn, the Pack's Hope (+1), Storyweave**: done. Arlinn's flash permission and counters end when that player's next turn begins; Storyweave is used up by the next enchantment creature.
   Scenes: `scenes/enter4.js`. `ext/r1/later-entermore.js`: 21 of 21.
   "When you next cast a creature spell this turn, that creature enters with …" is a trigger on casting, and e1 reads it: Kumano Faces Kakkazan, Savage Summoning, Jade Orb of Dragonkind, Animal Attendant and Biophagus were checked with e1,s3 and work.
   On a mana ability ("{T}: Add {G}. When you next cast …") that sentence was marked as done and dropped by everybody. `S3.rider` now hands it to e1: Yuna and Chocobo Camp work (`with-e1.js`). Without e1 they do not.

## What the check of lines already marked as done found

86 lines marked `S~` were tried in scenes and all 1,843 different `S~` lines were compared with the patterns that claim them. About 115 keywords were tried with one card each (`keywords.js`, `check3.js`, `check4.js`). These were marked as done and were not; all are fixed here:

- **Ascend: nothing in the game ever gave the city's blessing (27 cards).** Now with ten permanents, for spells as they resolve, and it is shown next to the name.
- **Riot did nothing (13 cards, and Rhythm of the Wild, Uncivil Unrest, Spider-Punk). Graft never moved its counters (13 cards).**
- **"Hexproof from black / planeswalkers / …" was full hexproof (13 cards).** Compleated ignored life paid (7). Trample over planeswalkers (Thrasta).
- **X lost between sentences**: "…, where X is …. You gain X life." used 0 in the second sentence (Tezzeret, Master of the Bridge, Shantotto, Balin, The Destruction of Praxis, Chainer's Torment; with an effects part also Keldon Flamesage, Sunbird's Invocation and Kotis).
- Martial Coup and White Sun's Twilight destroyed the tokens they had just made.
- Many wordings of "enters with … counters": conditions, colours or amount of mana spent, a choice of counters, amounts the old code could not count.
- About a dozen wordings of "prevent that damage" (Iroas, Dolmen Gate, Light of Sanction, Battletide Alchemist and others), Nefarious Lich.
- Single cards: Call to Arms, Roots of Life, Coin of Mastery, Loading Zone, River Song, Grifter's Blade, Eddymurk Crab, Horned Loch-Whale, Thran Portal, Lavabrink Venturer, Scarlet Spider, Watcher for Tomorrow, Darksteel Garrison, Booby Trap, Vampire Socialite (was counted twice by my own reader).

Two causes worth fixing in the core: `staticRead0` counts a line as done when a page pattern only matches its **beginning** (patterns that start with ^ have no coverage test), and `kwKnown` / `KEYWORDS` says only that a word is a keyword, not that anything carries it out.

## Open

- **Not carried out by any part I built with**: Psychic Paper; Paleontologist's Pick-Axe // Dinosaur Headdress; Ludevic, Necro-Alchemist // Olag; Space Beleren; the Attraction cards; the sticker sheets.
- **Read only by another part** (unread here on purpose): s1: War Balloon, Grist, Stunning Strike, Animate Artifact, Watchdog, Eon Hub, Temporal Distortion, Idol of False Gods, "Ward—Pay life equal to …", Romulan Bird-of-Prey, Comet, cumulative upkeep in words. e1: Vesuvan Doppelganger. s2: Siege Behemoth. e2/e3/e4/s2: Barrensteppe Siege. t1: Citadel Siege.
- **Seen, belongs to others**: Brass Infiniscope (draws, but gains no life) and Magus Lucea Kane (no copy), both "When you next cast …" on a mana ability in e1; Ether, Codie and Solar Array have the same wording and were not tried; Keldon Flamesage without e3, e4 or r1 (its exiled card goes back into the library); Opposition Agent (s2; the card still goes to the opponent's hand), Minthara's ward {X}, Marvin and Sharkey (having other cards' activated abilities, not confirmed), Shared Fate's second line, Emblazoned Golem's kicker limit, Shimmer, the last sentence of The Deck of Many Things.

## Doubtful

- Battletide Alchemist decides by itself: it prevents as much as it can for its controller, never for opponents.
- Something put onto the battlefield where nobody can be asked (a token, several at once) takes the plain answer: riot then gives haste in one's own turn before combat, otherwise the counter.
- Trample over planeswalkers always sends the excess to the player.
- Exploit is one trigger here: the target is chosen before the sacrifice, not after it.
- Fatal Lore's targets are choices, not targets. Paliano makes any colour. Myr Superion and Imperiosaur cannot use mana that is already in the pool. Eye of Ojer Taq's choice and Twins of Discord are not checked in a scene.
- 11 cards show more unread pieces than before, only because their lines are cut more finely.

## Joining the parts

- With s3 each of e1, e2, e3, e4, r1, s1, s2, t1 builds. `t1,s1,s2,s3` builds in that order; s1 before t1 does not (an anchor of theirs). r1 together with t1,s1,s2 failed on five of r1's anchors when last tried.
- s2 also wraps `pushAbility` and `candidates`; both wrappers run.
