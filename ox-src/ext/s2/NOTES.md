# s2: what spells and abilities cost, what may be cast from where, what is forbidden

Files: grammar.js (reads the lines), runtime.js (carries them out, everything is on EXP / OX), page.js (wraps page functions), hooks.js (exact page edits),
patch.js (edits of p5, p6, x4), scenes/ (24 files, 946 checks, all pass alone and on a page built with e3, e4, s1, s3, t1). Own names start with s2 / S2.

## Kinds of always-on lines (k: …)
- `cost`: spells or abilities cost more or less. f = which spells (FILT), who, from (zone), tgt (what they target), ab / kind / of = abilities (equip, cycling, boast …) and
  whose, nth / per / yt = only the first (second …) each turn, each / x / xq = amounts worked out by num, col = coloured mana, self = the spell's own words, if = condition.
- `alt`: another price ("you may pay {0} rather than …"). `addl`: something more is paid (Defilers, Gorex …). `phy`: mana symbols payable with life.
- `may`: play or cast from graveyard, library top, exile, hand of another; z, cast (what), n / per (how often, remembered per permanent and turn: x.s2U),
  co / mana (price), ex (exiled afterwards), w (flashback, retrace, escape …), held (cards exiled with it). `lookTop`: see the top card. `spKw`: spells have cascade.
- `flash`, `anyM` (mana as though of any colour), `loyI` / `loyN` (loyalty abilities more often / at instant speed), `exhN`, `abHaste`, `untapN`.
- cant: `noCast noAct noLand noSearch noDraw noGain noEnter noCtr maxCtr noPay noMana noSac noEdict noTgt noUntap noPrev noEquip noPhase noFlip noFace attOnly tgTapped hexOff`.
- fights: `cbt` and `pair` (the page's own combat rules), `atkTax` (pay to attack, coloured and {W/P} symbols too), `atkNot atkOne atkHaste defFree mustOne walkOff blkAs thru`.
- `prevS`, `dmgAs`, `crewP`, `ventN`, `enCols`, `stunStay`, `myAura`: small ones, see the comments in grammar.js.

## Prices of abilities
`S2.part(words, cost)` turns the words into { k: 's2', v: verb, n, z, f, … }; pool / choose / pay are S2.pool, extraCostChoose, extraCostPay (page.js). Paid before the effect; cancelling
gives everything back. What was paid is known to the effect ("the exiled creature's mana value", "that card"): EXP.payTags. X can come from the price: EXP.wayX.
Mana abilities the page leaves out because of their price (Wall of Roots, Food Chain, Jungle Patrol, Grinning Ignus): moreMana in runtime.js.

## Lines the page claimed but did not carry out
The list WRONG in runtime.js: a line that matches AND that lineSt can read is taken away from the page (staticRead0 is wrapped) and carried out here. When you add a pattern,
write a scene first that fails. `EXP.printed`: once a creature type is chosen the page fills it into the line ("Creature Elf spells cost …") and nobody read that form;
the printed words are used now (Urza's Incubator, Gathering Stone, Morophon).

## Next to other parts
page.js ends with three guarded wrappers (they do nothing when the other part is missing): s1 would take over lines of mine it only half carries out (OX.s1ctx),
s3 reads "exile a creature you control" as a price of its own (OX.s3.costParse), e1 asks for Gorex's optional price a second time (OX.e1Cost).
Anchors in hooks.js were moved so that no edit of mine overlaps another part's edit (checked with r1, e1, e2, e3, e4, s1, s3, t1). Still in conflict, not with me: e1 with e3
("const paid = applyPlan(p, plan)" in activate), r1 with e1 / e2 / e3 / e4 / s1 (several).

## Open (left unread on purpose)
- Search and draft: Opposition Agent, Panglacial Wurm, all draft and opening-hand cards (Chancellors, Gemstone Caverns, Serum Powder).
- Paying to block (Heat Wave, Hipparion, Hollow Warrior), Invasion Plans, Masako, Gorm's "two or more blockers if able", Butcher Orgg, Cunning Giant.
- Draugr Necromancer and Null Summoner (mana from snow sources / any type for one exiled card), Valki's emblem, Shared Fate, The Holodeck, Fblthp (plot from the library).
- Suspend X (Benalish Commander), Frankenstein's Monster, Nameless Race, Guardian Beast, Damping Engine, City in a Bottle, Null Chamber, Scheming Fence, Emblazoned Golem.
- {TK} sticker costs (19 lines).

## Approximations
- Bots do not use abilities with extra price parts (the page's own rule), they do use permissions, optional life of the Defilers and "no more than one attacker".
- Target cards in graveyards that a price or permission speaks of are chosen on resolution. Convoke pays generic mana only (page). "End of combat step" is the damage phase.
- "Created a token this turn" means a token entered under your control. "First / second / third turn" goes by the round. Thran Portal's life shows as damage.
- "Cards you exiled that have fetch counters" does not check who exiled them.
