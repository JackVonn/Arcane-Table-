# v3: the slice of 800 cards (tasks/v3.md)

Result of every card: <scratch>/ag2/v3/done.json (ok 744, fixed 49, wrong 7, not shown 0).
How: the output of `see` (base page) read against the printed text, 20 cards at a time; what it did not show was played in a scene with the real card (scenes/v3-01 … v3-37, v3-mana).
"ok" for a card without a scene of its own means: `see` showed it, or the same words were seen on another card.

Last runs (25 December): `scenes` 6,752 of 6,754 (the two are explained below); `audit sum` 32,188 of 32,640 fully read (base 32,185).

## Files
- fix.js: 85 exact edits, each with its reason
- grammar.js: "… for each opponent dealt damage" (Malcolm)
- runtime.js: E3P.v3hit (the opponents hit in the event), X.v3E ("that opponent" inside "each opponent"), v3Host (what an Aura is put on)
- page.js: what a mana ability does besides the mana (v3After, v3Rider, v3Paid, v3Mix), "with a single target", legendary instants and sorceries, Auras that enter without being cast (v3Aura, v3AuraTok), "if it's attacking" after ninjutsu (V3ATK)

## When the parts are put together
Edits of the same place in other parts (old text the same or overlapping):
- v4: selfGo with ExileHand (Simian Spirit Guide): the same repair, one of the two is enough; case 'control' (Dihada / Commandeer); chooseTargets "cands" (The Lord of Pain / two modes with the same target)
- v2: cascade count: the same repair; "const uid = s.hand ? …" (returning a card)
- v5: "exile target …, then return it" (Eldrazi Confluence / Planar Incision); mana choices "const seen = new Map()" (Crypt of Agadeem / Willowrush Verge)
- v1: a card without a mana cost cast from the hand
- r2: tapBonus and "additional one mana of any color" (Fertile Ground), new targets for an ability, "is this true right now?", playWay with nothing to play, doSearch, "that spell or ability"

## Scenes of the base that do not pass
- e4-14-table-3 "Isildur's Fateful Strike": it is a legendary instant and the scene has no legendary creature or planeswalker. By rule 205.4e it can't be cast; the scene has to be changed.
- e4-13-table-2 "Adrestia": the file was changed by somebody else on 25 December at 07:52; it fails on the base page without v3 too (tried with AG=none).

## Left
- Trading Post, Codex Shredder, Angel of Indemnity, Red XIII, Smile at Death: the card in the graveyard is chosen as the ability resolves (v4 repairs the cause)
- Electro, Assaulting Battery: the target is asked for before {X} is paid (v5 repairs the cause)
- Karn, the Great Creator −2: only cards in exile, the page has no "outside the game"
- myriad makes its copies without asking ("you may"); ward is paid without asking when there is enough mana
- "search for a card" with the older reader can still be cancelled (rule 701.23d says it has to be found)
- Undiscovered Paradise and Altar of the Pantheon (not in the slice): what their mana ability does besides is not read
