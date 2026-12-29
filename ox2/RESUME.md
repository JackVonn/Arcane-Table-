# Card library work: how to pick it up again (stopped 2026-12-25)

Branch card-library-work, merged into christian-version on 2026-12-25 (5074b1e), so it is live. The bots' target fixes (75e4642) are live since 2026-12-27. Pushed to GitHub and GitLab. The page in the repo root of this worktree is the same as the live one. ox2/one/page.html is a copy of it.

## Tools (in git on card-library-work since 2026-12-29; not in git: one/page.html, tools/all-cards.js, where.json, see .gitignore)
- Scenes with real cards in Node: `cd ox2 && PG=<page> AG=r2,u1,u2,v3,v4,v5,v1,v2 JOBS=8 node ox.js scenes` (339 files, about 12,600 checks); one file: `node ox.js scene <file.js>`; audit: `node ox.js audit sum`.
- tools/sweepall4.js: plays every card on a full table. tools/menu: every action in every right-click menu. tools/both: every effect with the old and the new reader, lists what comes out differently. tools/scan/lib-scan.js: runs a function over the whole library in parts. tools/all-cards.js: the card data they use.
- tools/shard.sh: the page's own suite in several parts at once (copy next to a folder with tests/ and arcane-table.html).

## State of the checks
- Menu sweep: complete, the two real by-hand cases are fixed (Toil // Trouble fused, Throes of Chaos).
- Sweep on a full table: 717 of 808 parts done; the first 490 parts (19,258 cards) reviewed; the cards that stopped it (322) not rerun alone.
- Two readers: 189 of 495 parts done (8,546 effects, 460 differences); the first 189 differences reviewed.
- "Those creatures" scan (tools/scan/ls1.js) was stopped before it gave a result.

- Triggers (2026-12-26): every trigger line of the library is watched; a bot takes a target whenever a trigger has a legal one (scenes/p2-bot-targets.js, p3-sides.js). What is left out are "you may" effects a bot declines (47 kinds in the scan).

## Known to be left
- Not done at all: sticker sheets ({TK}), Attraction decks, draft-only cards.
- Triggered abilities choose their targets as they resolve, not when they go on the stack. Several graveyard targets are asked one by one. "Any number of targets" offers at most 10.
- Dredge is chosen from the menu, not asked at the draw. Crewing picks the crew by itself.
- Bots never pay to block and do not use -X abilities, {X} abilities or casts from the graveyard.
- "Attacks/blocks if able" is only a reminder in some cards. Myriad tokens attack the player only.
- Not verified: Tomb of Aclazotz with escape, Camouflage, Panglacial Wurm, Heat Wave, Hipparion, Draugr Necromancer, Null Chamber, Guardian Beast, Dream Chisel, Agatha's Soul Cauldron, Psychic Paper, Ludevic // Olag, Ertai's Meddling, Winter's Chill, Selenia, playing another player's turn online, Wrenn and Realmbreaker's emblem.
- Run before it went live, all passed: every deck-*.js, deck-activate-sweep.js (also online), the 187 files of the suite, room tests 9, 140, 141, 143, 145. scenes/p1-played.js: cards the players' own games had left to them (cache/watch.log, a good place to look first).
- Not run after the last merge: brute.sh, a real two-tab room.
