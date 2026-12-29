# e4: cards and players

What this part adds to the effect reader: the 968 effects of the slice (library, hand, graveyard, exile, searching, revealing, piles, manifest, votes,
dice, coins, chosen words, life totals, winning and losing, extra turns and phases, repeating, wishes, oddities).
Files: grammar.js (reads), runtime.js (does), page.js (functions of the page and wrappers around them), hooks.js (125 edits of the page), patch.js
(49 edits of p1, p4, p5, p6, p9, x1), scenes/ (33 files, 846 checks, real cards).

## State of the last build (2,351,083 characters, e4 alone on the core)

| Check | Result |
|---|---|
| cov slice.json | 899 of 968 read, popular 56 of 58, 0 errors |
| the 899 played one by one | 809 changed something, 86 changed nothing on the test table, 4 had no legal target; 0 EXC, STUCK, CRASH |
| all scenes | 846 of 846 |
| ok-sample.json | e4: 651 ok, 37 nothing changed; core0: the same numbers. 0 errors. Two effects differ, see below |
| all 9,080 effects of the library | 6,028 read; core0 4,765; none that core0 reads is unread here |
| full audit | 27,148 of 32,640 cards read completely (core0 26,089), popular 2,678 of 2,989 (2,620), built-in decks 688 of 691 (688) |
| audit line by line | effect texts with something unread: 3,040 (core0 4,295); none that core0 reads completely is worse here |
| 24 whole games of four bots with cards of the slice | all played to the end, 0 errors, 0 stuck |

- ok-sample: Zul Ashur is "nothing changed" here because his permission is kept in another place (pl.e4GyP) that the sample does not look at; scene 07
  plays him. Bag of Devouring changes something here and not in core0.
- The 90 without a change or target: 86 have a real-card scene on a table that meets their condition. The other 4 have none:
  The Raven's Warning III and Vivien, Arkbow Ranger (wishes, nothing happens in Commander, rule 903.11), Fractured Powerstone (planar die, nothing happens
  without a planar deck, rule 901.3), Squid Fire Knight (the sample puts a number for "that many"; its sticker line is unread).

## What was added

- **What happened this turn** (page.js e4Moved, e4L(): G.e4Mv, at most 400 moves a turn): died, put into a graveyard from the battlefield / library / anywhere,
  put into a hand, creatures damaged and by whom (x.e4Dt), players attacked, modes chosen, spells and abilities from a graveyard, counters put, crimes.
- **Permissions**: play cards from a graveyard this turn (pl.e4GyP: some cards or every card that fits, once or always, free, exiled afterwards, tapped, any mana);
  "one of those cards" / "up to two of those" for exile and graveyard (mp.e4g, scene 29, 30); cards of an opponent, face-down exiled cards that only some may look at.
- **"This way"** for every player on their own; "each … does A, then does B"; "if you do / don't / can't", "if you don't put it …", "instead if …", "otherwise";
  "when you do" with everything that follows in the same sentence group; X worked out by "where X is" also for later sentences and for targets.
- **Votes** (open, secret, one more vote), **piles** (two, face down, chosen by an opponent), **coins and dice** (results known to later parts, ignored dice,
  natural 20, tables), **words chosen** (name, type, color, number), text changing, color of a card.
- **Players**: exchange life or hands, can't gain or lose life, lose at 20 life, extra beginning phases, end steps, combats and turns, skipped ones, turn order reversed,
  attack only left or right, protection from a player, no search, no cards from hand, max hand size.
- **Damage** prevented, redirected or moved to another target this turn, excess damage; "that damage" in triggers (E4DMG → dmgN).
- **Cards from outside**: haunt on spells, opening hands, mystic reflection, dimensional breach, temporal aperture, snow mana spent, cascade for the next spell,
  "choose four / five / X", kicker "any number of times", loyalty at instant speed, face-down cards with a text, coming back in the state they left.
- Mechanisms that were put in as a reserve and that no card of the library uses at the moment, so **no scene proves them**: A.e4SacRest, A.e4BaseN, A.e4Vote1,
  A.e4ExRest, A.e4qTef, MOD.mvd, MOD.tagd, NUM.frac, NUM.flL, COND.landfall, ST.two. ST.dfc is used only by Nick Fury and has no scene either.

## What the hooks touch

- **Edits of the page** (hooks.js, 125): life setter, draw (loop and instead), watchDiscard, watchCycle, watchHit, noteDamage, dealtDamage, damage to planeswalkers,
  moveInst (after leaveBattlefield, enter, cloneEnter), leaveBattlefield's list of marks, entersWithCounters, phasing (out, in, phaseOut), untap / upkeep / end step / cleanup
  and turn order (nextTurn, priority order), attack and block checks and their taxes, castLock, playCard (exile and graveyard sources, X, alternatives, kicker, any mana, payment and
  spent colours), modes (spellText, pick), effect runner (flip, roll, draw, sacrifice, sub effects, delayed returns), activate (loyalty, X, costs that exile or return, crew),
  abOnlyWhy, chooseTargets, colorsOf, cardNow (last word: e4Last), search, watchLeaves, opening hands, graveyard menus, context items, card drawing for hidden cards, sagas' chapter lines.
- **Wrappers in page.js** (assigned at the end, keep the old function): prevLeft, watchHit, srcDamagePlayer, fire, pushAbility, checkState (twice), abUsable, cleanup, turnBegins,
  unreadLines, and the questions and messages confirmBox, askText, pickOption, pickMany, pickPlayer, pickCards, pickTarget, log, toast (only to put reworded text back into plain words).
- **Edits of the reader** (patch.js): p5 21, p4 12, p6 6, p9 5, p1 4, x1 1. Most only add a line; these change one: p5 'gyT', 'gyBfT', 'dealt', 'rest', tag 'exiled', 'it' after nothing was
  found, pick from "those"; p1 the facts "put there … this turn" and "dealt damage this turn"; p6 mana for an immediate cast; p4 "if you don't", emblem rule; x1 MODEH no longer remembered.
- Marks on instances are plain data. New ones that leaveBattlefield must forget are in its list ('e4…').

## Faults of the core that are repaired here

The list with card names is in the reports to the coordinator. The large ones: the result of a simple coin flip was unknown to later parts (every flip counted as won); the marks for
"put there / died / dealt damage this turn" were never set (about 40 effects); "that damage" was 0 in triggers; what was sacrificed was unknown; sentences after "when you do" ran at once;
"each / target player does A, then does B" let the controller do B; X of "where X is" was forgotten; "you may pay {X}. When you do" paid 0; "target … X or less, where X is" had no target;
"until ~ leaves the battlefield" brought cards exiled from a hand onto the battlefield; gain control until end of combat never ended; permission "exile it instead" did not exile;
"you may play one of those cards" allowed all of them; a modal list was mixed up between cards with the same heading.

## Unread in the slice (69), and why

- **Attractions, stickers, tickets, stored dice (45)**: no such rules in the game; agreed to leave.
- **Draft lines (8)**: Regicide, Garbage Fire (twice each), Spire Phantasm, Smuggler Captain, Aether Searcher, Volatile Chimera; there is no draft.
- **Fragments the slice cut out of their sentence (10)**: Caravan Vigil, Gather the Pack, Nissa's Pilgrimage, Searing Blaze, Multiple Choice ("do all of the above"), Wail of the Forgotten,
  Ultima ("land"), Forsaken Monument ("permanent"), Shirei ("1"), Six-Sided Die ("6 — Exile it"). The card itself is read as a whole; Six-Sided Die was played with all six results.
- **Single cards (6)**: Cruel Entertainment (controls another player's turn, e3), Urza, Lord Protector (meld, e2/e3), Karn Liberated (restart: a new game start, also in rooms),
  Magar (a face-down 3/3 with an ability of its own that casts a copy), Icatian Skirmishers (banding), Berserker's Frenzy (somebody else chooses blocks, e2).

## Belongs to other parts

Meld and controlling another player's turn (e3, e2); graveyard and phasing triggers (t1); haunt of creatures (s3: when both are in, a spell with haunt must be exiled by only one of them; e4 marks it
x.e4Ha); The Raven's Warning II; Primo and Soundwave ("one or more creatures … deal combat damage"); Avacyn "another target creature"; Invasion of Alara's enter trigger; Leonin's reveal cost;
Araumi and The Soul Stone costs (s2, craft); Comet Storm multikicker targets; Corpseweft's "one or more" cost; March of Reckless Joy's additional cost (its effect is read, but the spell
says "by hand" as long as the cost line is unread); Dimir Strandcatcher, Memory Vampire, The Best of Both Worlds III, Brass's Tunnel-Grinder's end step, Hungering Puppetbeast's Heartwood token.

## Not proven or doubtful

- Everything ran in the page outside a browser (node, no display) with one player at the screen. **Not tried: a real browser, a room with a person at another computer.** Questions go through ask.*, so
  they should reach them, but none of the new questions was seen there.
- About 350 effects outside the slice are read by e4 and not by core0. Only a part of them was played or has a scene; the others were not checked against their card. Without a scene, for example:
  Pir's Whim, Zndrsplt's Judgment, Regna's Sanction, Eluge, Rottenmouth Viper, Savage Summoning, Seize the Spotlight, Harsh Mercy, Endless Detour, Finale of Revelation.
- Bots do not use a permission to play from a graveyard. Bots choose simply.
- Quenchable Fire asks for the payment at the start of that upkeep. Kynaios and Tiro when an opponent declines, the nonland part of Mohiam and the view of face-down cards (e4SeeFd) have no scene.
- "Gains control" is written twice in the log for Goblin Festival, Order of Succession and Tahngarth. "Choose up to one target creatures" is the wording for one target after another.
- Maarika's "excess damage this turn" is read as ordinary damage (core).
- Garruk, Curse Breaker's -4 did not pump in a quick try (outside the slice, not looked into).
- Laid over the other parts: not tested here.
