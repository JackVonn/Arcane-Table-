# v4: the slice of 800 cards (tasks/v4.md)

Result of every card: <scratch>/ag2/v4/done.json (800 entries: ok 725, fixed 60, wrong 15, not shown 0).
How: the output of `see` read against the printed text, 20 cards at a time, all 800. What it did not show was played in a scene with the real card (scenes/v4-01 … v4-13). "ok" without a scene means: `see` showed it, or the same words were seen to work on another card.
"wrong" = wrong on the base and on this page alone, repaired by another helper (named there). v4-15 plays those cards and passes when all parts are together.

Last runs (25 December): `scenes` 6,629 of 6,634 (the five are explained below); `audit sum` 32,186 of 32,640 fully read (base 32,185); the page builds. The scenes of the base on a page with all parts together: 5,740 of 5,742.

## Files
- fix.js: 78 exact edits, each with its reason
- grammar.js: "… gains flashback until end of turn" with a target (Snapcaster Mage)
- runtime.js: v4phase (extra combat right after the phase), v4fb, v4spell (control of a spell), wrappers of A.control, A.when, A.if ("that many" from the condition, "it" = the source after its own counters), A.eng (what the old engine's damage hit), A.dieEx
- page.js: v4Reveal, v4Late (which targets the old reader leaves until it resolves: those texts go to the other reader), v4Many, v4NoLoy, v4Inst / v4Twice / v4Last (one permanent for two "target"s), v4BotBlk (blocks after the attack triggers), v4Share, v4Is / v4IsCard (changelings and "non-X"), V4_AMT (amounts), v4ManaX (mana costs with a number to choose), v4SacAmt, V4_HIT
- scenes: 01–13 the slice, 10 the mana costs, 14 the general repairs with cards outside the slice, 15 only when all parts are together

## Repaired (the general cause)
- targets: "target card from a graveyard" and a few more were chosen as the spell or ability resolves, and could be cast with no target at all; gift spells ask only for the half that applies; "any number of target" in one question; the same permanent for two different "target"s (commands, kicked Inscriptions); the same mode twice; "red instant or sorcery card"
- magecraft: a copy of a spell set nothing off (31 cards); "You have protection from each of your opponents" was never applied
- mana: costs with a number to choose (storage counters, "Sacrifice X Goats", exhaust, exert) made one mana and left the cost open; Spirit Guides stayed in the hand; "Max speed —"; "could produce" of Gates and basic lands; mana that stays until end of turn; Urza's Saga gave its chapter ability to the card before it; amounts from what is sacrificed; abilities quoted for tokens were offered on the card
- combat: the extra combat comes right after the phase that says so; nobody blocks until the attack triggers have resolved; a creature that blocks several attackers divides its damage; a God that is no creature could attack
- "it", "that card", "those creatures", "that many": dies-triggers that put the card somewhere (The Cauldron of Eternity, Zask, Rienne, Sword of the Realms), several creatures at once (The Skullspore Nexus), after counters on the permanent itself (Waterbender Ascension, Thing in the Ice), after an "if" (Lathiel), "attach this Equipment to it" (Nim Deathmantle), "each card exiled with ~" (Arcane Bombardment), "its controller's graveyard" (Drown in the Loch)
- control: of a spell (Commandeer), "until the end of your next turn" (Treasure Nabber)
- "dealt damage this way would die, exile it instead" after damage of the old reader, with planeswalkers too
- changelings: no "non-Dinosaur creature", but "another Merfolk" in "as long as you control"
- lands that "may reveal" a card ask; Temple of the Dragon Queen; a planeswalker without loyalty that was never one dies (Shifting Woodland); protection of a spell while something is being cast (Emrakul, the World Anew); "copy that card three times"

## When the parts are put together
On 25 December my edits all fit after r2, u1, u2, v1, v2, v3 (they were anchored anew for that). Some repairs exist twice; that does no harm, both ways were tried together: selfGo with ExileHand (v3), "Max speed" (v2), tap N others (v2), mana produced by ~ (v1), "equipped creature dies, return it" (v1).
Edits of the others that did not fit each other in that order at the last look (they were still working, so look again): v1 row 4, v1 row 58, v2 row 15, v2 row 29, v2 row 32, v2 row 60, v2 row 62, v3 row 15, v3 row 31, v3 row 32, v3 row 33, v3 row 34, v3 row 45, v3 row 46, v3 row 47. v3's "w3 = s.own || s.hand" and v2's "undie" edit declare `uid` twice.
Illuminor Szeras, Soldevi Adnate and Accomplished Alchemist need v3's "varying mana with another cost" and my amount.

## Scenes of the base that do not pass
- e1-cards10 "Amped Raptor: from gy" and s3-rest2 "Soul Stone returns a creature": the graveyard target is asked for first now, and the answers do not fit. To change (tried: both files then pass on the base, on this page and on all parts together): e1-cards10 line 195 `if (z === 'gy') S.say(0);` → `S.say('Amped Raptor');`; s3-rest2 line 27 put `ANSWERS.length = 0;` before `S.say('Hill Giant');`.
- v4-01 "Urza's Power Plant" and v4-03 "Imp's Mischief: no spell with a single target" need v3; they pass when the parts are together.
- e4-13-table-2 "Adrestia": fails on the base page as well.

## Left
- EVERY triggered ability of the page chooses its targets (and the mode of "choose one") as it resolves, not as it goes on the stack. This is how the page is built; I did not change it.
- "When you do, … target" of the old reader is no ability of its own on the stack (v5 repaired 74 of them).
- crewing picks the creatures by itself; "any number of target" offers at most 10; the window for the target of an ability says "Cancel = don't cast it".
- a commander that ninjutsu returns goes straight to the command zone.
- Last Light of Durin's Day searches only the library, not the hand (not in the slice, not looked into).
