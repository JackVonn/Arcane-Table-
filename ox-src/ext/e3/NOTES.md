# e3: creatures, permanents and combat

State when this was written: 930 of the 983 effects of the slice are read (popular: 44 of 45). 22 more are read together with the
other lines of their card ("… instead if …" on a line of its own, checked in scenes/instead.js), so 31 texts are really open in a build with e3 alone;
20 of those are read by a colleague and 11 by nobody (lists below).
In the test game ('list') none of the 930 ends in EXC, STUCK or CRASH.

* 770 change the table at once.
* about 95 set something up and say so in the log: a shield, a rule for this turn, an ability that waits.
* about 50 find nothing to do on the test table, because their condition is not met there.
* 8 have no legal target there, 5 belong to a trigger whose condition is not met there.

The mechanisms were checked with real cards in scenes/ (13 files, 378 checks). Library audit: 26,089 cards read in the base,
27,644 with e3.

## What is where

* grammar.js: the wordings. runtime.js: what they do. page.js: two small wrappers. patch.js: openings in the shared parts. hooks.js: calls out of the page.
* Tables that patch.js opens: E3N (amounts), E3C (conditions), E3M (tests on an object), E3P (players), E3O (objects), E3T (moments: tick, begin, end, moment; pool; pol = what a computer player likes; can = is an offer possible; tog = do targets fit each other).
* E3PT.name: what a sentence does to the one before it. $pair: two sentences read as one. $join: a sentence that belongs to a waiting ability.
* A test on an object must not look at m.not itself; the caller turns the answer round.

## Mechanisms

* Record of this turn and the last one (OX.e3Ev, e3L()): entered, left, died, damage dealt, counters put, attacked, blocked, sacrificed, discarded, cast, turned face up, regenerated. Conditions, amounts and "for each … this turn" look things up there. Hand sizes at the beginning of the turn are kept too.
* Damage prevented, dealt to something else instead, or changed (e3shield): next N, next time, this turn, by a source of your choice, "when damage is prevented this way".
* Rules made by effects (e3rule): has to attack, can't attack or block, who blocks whom, for a turn or longer.
* More combat and main phases, only certain creatures attacking, somebody else choosing attackers or blocks, piles (Raging River, Camouflage).
* Becoming something else (e3be): types, colours, base power and toughness, text; for as long as something is true.
* Tokens of any description (e3tok), token copies with exceptions, tokens with their own power and toughness text.
* Waiting abilities (e3watch): "whenever … this turn", "when that creature leaves", "at the beginning of the next …".
* Control: exchanges, control while something is true, playing another player's turn (Mindslaver).
* Friend or foe, villainous choice, balancing, auctions, divided damage, fights, melding, manifesting, energy, level up, saddle, crew.
* "If you don't cast it / put it onto the battlefield / sacrifice a Forest, …" is looked up in what really happened.
* "You may pay {X}" of a trigger asks for X as it is paid.
* An ability that was given to a creature ("When this creature dies, …") still triggers as it leaves.

## Hooks and patches

One patch repairs a fault of the shared reader that e4 and r1 repair in their own way too: the modes of a card were written into the remembered
header ("Choose up to five …"), so the second card with the same header was no longer read.

69 hooks and 37 patches; the hooks have their reason in a comment above each group. The larger groups: damage (before and after it is dealt),
combat rules and blocks, phases, a permanent changing or leaving, counters that change power and toughness, losing the game,
paying for spells, whose seat a browser plays, state-based actions waiting until the whole effect is done.

Pair builds of e3 with each of e1, e2, e4, r1, s1, s2, s3 and t1 have no anchor that does not fit. The build of all folders together does not
fit at the moment: 23 edits, exactly the same ones with and without e3 (the others were still being worked on when this was counted).

## Still open

Read by nobody at the last look:
* Golgothian Sylex, Apocalypse Chime: the card data does not say in which set a name was first printed.
* Word of Command, Ertai's Meddling, Space Beleren, Winter's Chill (all of it), Blood of the Martyr (a question in the middle of damage), Noctis (attacking in a later step), Selenia, Custodi Peacekeeper (draft).

Read by a colleague's folder: Ob Nixilis Reignited (e1, e2), Monstrous Emergence (e1), Words of War (e2, e4), Phyrexian Processor (s3), and by e2:
New Blood, Lethal Throwdown, Voodoo Doll, Chromatic Armor, Swallow Whole, Siren's Call, Origin of Iron Man, Tetravus, Guerrilla Tactics,
Sosuke's Summons, Reach of Branches, Command the Stage, Council's Deliberation, Curse of the Cabal, All Hallow's Eve. Slicer: s1 and s2. Origin of Iron Man also s1.

Lines the base counted as read and e3 does not, because the base only wrote them down and did nothing: Laboratory Drudge, Lumbering Laundry,
Captain Benjamin Sisko. (Predator's Howl is read with its whole card.)

## Doubts

* Playing another player's turn was not tested over the internet. Meanwhile the computer runs the controller's own seat; a computer player in control lets the turn pass.
* "Has to attack / block if able" is a reminder that a person can override. That is how the page did it before.
* A "next time" shield without a named victim takes the first damage of a combat, not one of the player's choice.
* Dovin Baan's emblem asks a person at upkeep, not in the untap step.
* The Master, Transcendent: any card that went from library to graveyard this turn counts as milled.
* "Enters with an additional counter" is sometimes added just after entering (Ochre Jelly).
* An exchange of life total and power sets the base power.
* "Unless any player pays" asks only one player (Wild Might); base behaviour.
* "Attacked with three or more creatures" counts all attackers of the turn. Total War looks at this turn only.
* Iron Mastiff: the rows of the die roll are carried out only when e1 or s3 is built in as well.
* "Can't block or be blocked by non-Spirit creatures" on a token needs s2.
* "Creature dealt damage by this creature this turn dies" can miss deaths in the same combat damage; base behaviour.
* Lava Burst does not switch off redirections written by other folders.
* Pile effects take "that player" from the trigger when a trigger names one player and targets another; no card in this slice does that; the rest of the library was not searched.
