# Where Arcane Table plays differently from MTG Arena

Checked against `arcane-table.html` on 12 December 2026, by reading the engine rather than
guessing: the phase machine, priority, combat, the trigger table and the cost code. Line numbers
are where to look, and they move as the file is edited.

Three kinds of entry, marked in each heading:

- **Gap** — Arena does something this does not, and a player would notice.
- **By design** — a deliberate difference, usually because this app does something Arena cannot.
- **Fine** — close enough that it is not worth changing.

The four things fixed in the commit that this file came with (using abilities by clicking,
auto-pass through combat, abilities working from the command zone, the real cost shown on the
card) are not listed again below.

---

## 1. Priority and the stack

### 1.1 You cannot act on an opponent's turn unless something is on the stack — **Was the biggest gap, mostly closed 24 December 2026**

Now: with an empty stack the other players are asked, in turn order, before another player's end
step ends and before combat damage, when they have something they could cast or use, and in any
step they have put a stop on (`ewClear`, `ewPeople`, `dmgPeople`, `STOPS`; tests `tests301.js`
to `tests303.js`). Not every step by default: a stop makes the game ask you in any step. What this
section said before:

`prioSeat()` returns `-1` whenever the stack is empty (line ~5814), and `hasPrio(p)` then gives
priority to the active player alone:

```js
const hasPrio = p => { const s = prioSeat(); return s === p || (s === -1 && p === G.active && !stackItems().length); };
```

So a player who is not taking the turn can only respond **to a spell or ability already on the
stack**. With an empty stack they cannot:

- cast an instant in an opponent's end step (the most common play in Magic),
- flash in a creature before their own turn,
- remove a creature in an opponent's main phase before it attacks,
- use an activated ability at instant speed on somebody else's turn.

Arena gives every player priority in every step. This is the one difference most likely to change
the outcome of a game, and it quietly favours whoever is taking the turn. Fixing it means giving
non-active players a priority window per step, which is a real piece of work: the auto-pass code,
the bots and the online sync all assume the active player is the only one who acts at an empty
stack.

### 1.2 Simultaneous triggers are not ordered — **Was a gap, closed 25 December 2026**

Now: the triggers of one moment go on the stack in turn order (the active player's lowest, then the
others as they sit), and a player with two or more different ones is asked which happens first
(`trigSort`, `trigSeat`, `trigAsk`; the Game menu box "Ask the order of my triggers"; tests
`tests312.js` and `tests313.js`). What this section said before:

When several abilities trigger at once they go on the stack in the order the code happens to walk
the battlefield. Arena asks you to order your own triggers (rule 603.3b, APNAP). It matters for
things like two "whenever a creature dies" abilities where one exiles the creature the other
wants.

### 1.3 No holding priority — **Gap, minor**

Arena lets you hold priority (Ctrl) to cast a second spell before the first resolves. Here each
cast goes on the stack and priority passes normally. Rarely decisive outside tight combos.

### 1.3a Being asked with nothing you could do — **Was a gap, closed 25 December 2026**

Arena passes for you whenever "pass" is the only thing you could do. Here a person was still asked
in these cases: attacked with no creature that could block ("Done blocking", then "Pass to
damage"); holding a Treasure or a Signet with nothing to spend the mana on; holding a spell with no
legal target (a counterspell with nothing to counter); and in their own main phase with a cycling
or flashback card they could not pay for. The attacking player also had to press once more after
the blocks. **Now:** none of these stops the game. What is still different: Arena shows each attack
and block with an animation; here the combat keeps a beat of about two thirds of a second before
the damage when nobody pressed anything.

### 1.4 Mana is auto-tapped, and can be tapped by hand — **Fine**

`planPayment` / `applyPlan` (lines ~3170–3207) choose lands and tap them, preferring sources that
cost no life, and clicking a land taps it yourself first if you want to choose. That is how Arena
behaves. This one is slightly kinder: a land tapped for mana can be untapped again as long as the
mana is still floating and unspent (line ~2825).

---

## 2. Turn structure

### 2.1 What exists

Untap happens automatically with no priority (correct — nobody gets priority in the untap step),
then `upkeep` → `draw` → `main1` → `attack` → `block` → `damage` → `main2` → `end`, with
until-end-of-turn effects and damage cleared at the end (`endTurn`). Upkeep, draw, both main
phases and the end step are all real steps the active player can act in. Closer to Arena than the
six-tab phase bar suggests.

### 2.2 No beginning-of-combat step — **Gap, minor**

`main1` goes straight to `attack`, firing "at the beginning of combat" triggers on the way
(`nextPhase`, `combatMine`). The triggers work; the step you could act in does not exist, so you
cannot respond to one before attackers are declared.

### 2.3 No end-of-combat step, and "at end of combat" never fires — **Gap**

`damage` goes straight to `main2`. The trigger table has no `endCombat` entry at all, so an
ability that says "at end of combat" does nothing. Cards that say "sacrifice it at end of combat"
or "return it to its owner's hand at end of combat" (a whole class of blink and goad effects) are
silently skipped. Myriad tokens are the one case handled, by hand (line ~2786).

### 2.4 No first-strike damage step — **Gap**

All combat damage is worked out in one pass (`combatDamageStep`, line ~4073), first strike and
double strike included. The arithmetic is right, but Arena has two damage steps with priority
between them, so here you cannot act after first-strike damage has killed something and before
regular damage — no saving a creature that already traded, no second-main-phase trick in between.

---

## 3. Combat

### 3.1 Declaring attackers needs a separate press — **Fine**

You click creatures to attack and then advance the step; Arena has an explicit confirm button. The
same number of actions.

### 3.2 Damage assignment order is asked for — **Fine**

`askAssign` asks when a creature is blocked by more than one, as Arena does.

### 3.3 Menace is enforced on leaving the block step — **Fine**

`nextPhase` refuses to leave the block step with a single blocker on a menace creature, with a
toast naming it. Arena simply will not let you assign the block. Same outcome.

### 3.4 Blocking and damage, checked against Arena (December 2026) — **Fine now**

Found and fixed: a blocker now deals its damage back to the creature it blocked; dragging a blocker
no longer moves it to the opponent's side; clicking after "Done blocking" no longer takes a block
away; menace is checked again when damage is dealt; an attacker whose blockers left the battlefield
stays blocked (no damage goes through unless it has trample); "becomes blocked" and "isn't
blocked" triggers fire on the right creatures; whoever is attacked is asked to block only with a
creature that could, and to pass before damage only with something they could cast or use (since 25
December 2026; before that every defender was always asked twice); an attacker blocked by several creatures gets a window to divide
its damage (also when something in the fight has first strike); the online game continues a block
trigger on the right screen.

### 3.5 What is still different in combat — **Gap, minor**

- An attacker with double strike that faces first strikers gets an automatic damage split in both
  steps instead of a prompt for each step.
- A creature that can block two attackers puts all its damage on the first of them.
- No priority between first-strike and regular damage (see 2.4).
- "Whenever this becomes blocked / blocks" triggers go on the stack when the attacker presses
  "Deal combat damage", not at the moment blockers are declared as in Arena.
- A defender whose only legal blocks are unusable (menace with one blocker) is still asked to say
  "done" if some other creature could legally block.
- In an online game, "that player may pay {cost}" questions (Chain Lightning and the other chain
  spells) are left "by hand" when the other player is a human on another computer: only that
  player's own screen can answer for them.

---

## 4. Cards and abilities

### 4.1 Abilities are read from card text, not written per card — **By design, with a real cost**

Arena implements every card by hand; nothing on it is ever half-understood. This app reads the
oracle text with a parser (`trigLines`, `TRIG`, `abilitiesOf`, `parseSpec`). That is what lets it
play any card Scryfall knows, including cards made up in the deck builder — Arena cannot do that
at all. The price is that some wordings are not understood.

When the game cannot read an ability it does not pretend: it logs `Trigger check — <card>: <the
text>` so the players can apply it themselves, and every triggered ability can be put on the
stack by hand from the right-click menu. That is the honest escape hatch, and it has no Arena
equivalent — but it does mean some cards need the table to do the work.

**How big is the gap?** `tests/trig-audit.sh` answers it by reading all 32,652 Commander-legal
cards. Run on 12 December 2026:

| | all cards | the 3,000 most played |
|---|---|---|
| triggered abilities | 15,255 | 1,399 |
| the game knows *when* it happens | 13,281 (87.1%) | 1,324 (**94.6%**) |
| the game plays it *in full* | 6,280 (41.2%) | 762 (**54.5%**) |

Read it this way: on the cards people actually play, the game almost always notices that something
triggered (94.6%) and says so in the log, but it carries out only about half of them (54.5%) on
its own — the rest it names and leaves to the table. 960 kinds of trigger moment are not watched
for at all, and 93 patterns are understood.

So the honest summary is: Arena plays 100% of its much smaller card pool perfectly; this plays
roughly half of a pool 30 times the size on its own, tells you about nearly all the rest, and lets
you do those by hand. Whether that reads as better or worse depends on the table.

The audit's own output is the best guide to what to teach the parser next — it is ordered by how
often each wording appears among popular cards. The commonest misses right now are small
follow-on clauses rather than whole abilities: "if you do, draw a card", "if you do, discard a
card", "put the rest on the bottom of your library in a random order", "you may choose new targets
for the copy". The commonest unwatched moments are "whenever you fully unlock a Room", "whenever
you cast a spell that targets a creature you control" and "whenever enchanted player is attacked".

Note the script downloads ~25 MB of bulk card data from Scryfall the first time, then works
offline from the cache.

### 4.1a Where the cards stand now (17 December 2026) — **Better, still a gap**

`tests/lib-audit.js` (run with `bash with-cards.sh lib-audit.js 600000 sum` from a copy of the
tests folder) reads every line of every card the way the game reads it and says what is carried
out by the game and what is left "by hand". After this round of work:

| | cards | fully read by the game |
|---|---|---|
| the whole library | 32,640 | 21,975 (**67.3%**) |
| the 3,000 most played (2,989 found in the list) | 2,989 | 2,322 (**77.7%**) |
| the five built-in decks | 401 | 400 (**99.8%**) |
| the 404 cards in the saved rooms | 404 | all but 7, and those 7 are read by special code the audit cannot see |

What changed in this round: a card should never say "do this part by hand". Every ability that
asked the players to apply something themselves in the saved rooms and the built-in decks is now
carried out by the game — both Jace planeswalkers (Telepath Unbound and the Perfected Mind), the
Backgrounds (the commander's "Choose a Background" partner granting a trigger to a group), Crosis,
Taigam, Jeska, Cait Sith, Intet, Territorial Hellkite, Kid Loki, the Circles of Protection and the
"next time a source of your choice would deal damage" shields, Feather, Paladin Class, Boneyard
Scourge (its own death trigger from the graveyard), Mirror of the Forebears and Scion of the
Ur-Dragon (a permanent that is a copy of another until end of turn), Sunforger (Unattach as a cost,
then cast a card from the library for free) and Fortunate Few.

The rest of the library has a long tail: 14,862 ability lines in 10,665 cards (667 of them among
the 2,989 most played) have a sentence that is not understood. The game then does not guess:
it logs `<card>: do this part by hand: <the sentence>` and shows the card's note, and the table
applies that one sentence. The most common leftovers are "look at the top N cards … you may cast
a spell from among them" variants, "copy that spell" on a trigger, "put it into your hand" after
a "reveal until" with a condition, cast-from-exile permission wordings, and keywords nobody
plays (mutate, banding, haunt, splice, champion).

A choice that belongs to another human player on another computer (the second player of a
two-computer game being asked to choose a permanent, to pay a "may pay {cost}" cost, to
search their library) cannot be asked from the host's screen. For most effects the game says
whose choice it was and the player applies it by hand; for Fortunate Few, where waiting is not
possible because everything else is destroyed at once, the game picks that player's most valuable
permanent for them and says so.

### 4.1b Conditions on free and alternative casts — **Fine now**

A Trap is cast for {0} or a lower cost only when its "if" is true: "If an opponent searched their
library this turn", "If a creature dealt damage to you this turn", "If you've been dealt damage by
two or more creatures this turn", "If an opponent had two or more cards in a graveyard this turn"
and the rest of the 20 Trap cards in the library. The same goes for every other alternative cost with a condition
(Prowl, Freerunning, "if an opponent controls a …" costs, "cast this spell only if …", flash only
under a condition). The game keeps what happened this turn for this (spells cast, damage dealt,
creatures that died, libraries searched, cards drawn, life gained, who attacked whom last turn).
Casting for the alternative cost when the condition is false is refused with the reason in a toast.
The right-click menu still has "Cast for a different cost…" as a manual override.

### 4.1c Smaller card gaps found in this round — **Gap, minor**

- Abilities that let you cast a card from a graveyard this turn (Jace, Telepath Unbound's −3,
  Emry and the like) pick the card when the ability resolves, not as a target when it is put on the
  stack. Arena asks at the same moment, so the result is the same unless the card is gone in between.
- Flash that depends on what the spell targets ("you may cast this as though it had flash if it
  targets a commander you control") is not read yet.
- About a dozen alternative costs that are not mana (exile a card from your hand, return a land and
  so on) are not read; "Cast for a different cost…" in the right-click menu covers them by hand.
- "The next time a source of your choice would deal damage to you this turn, prevent it" covers
  damage to you only, not "to you or a permanent you control".
- Eight of the Backgrounds grant an ability that is itself not understood, so the grant works and
  the granted ability is then left by hand.

### 4.2 Keyword coverage

Two lists do different jobs. `KEYWORDS` (line ~2869) is the 33 keywords the engine actually applies
in play, and the ones that come up are all there — flying, reach, first and double strike, trample,
deathtouch, lifelink, vigilance, haste, menace, defender, indestructible, hexproof, shroud, flash,
infect, wither, toxic, ward, protection, prowess, myriad, the landwalks, shadow, horsemanship,
skulk, fear, intimidate. `RULE_KW` (line ~873) is a much longer list of keyword *names*, which is
about recognising and explaining them, not applying them — a name there is not a promise that the
rule runs.

A few are spelled out by hand where the card only carries reminder text: job select, living weapon
and For Mirrodin! all work (`KEYWORD_ETB`, line ~3339), and exalted is handled inside `nextPhase`.

Verified as recognised but not applied: **banding, phasing, rampage, bushido, flanking,
annihilator, backup, prototype**. Of these only annihilator and, rarely, flanking turn up in a
modern Commander game; the rest are old cards nobody is likely to bring.

### 4.3 Replacement effects are thinner than triggers — **Gap**

"Enters tapped", "enters with counters" and "creatures your opponents control enter tapped" are
handled (`enterBattlefield`). Broader replacement effects — "if a creature would die, exile it
instead", damage prevention and redirection, "if you would draw, instead…" — are not systematic.
These are the effects most likely to be quietly wrong rather than visibly skipped, which makes
them worse than an ability that openly says it was not read.

---

## 5. Things Arena has that this does not

### 5.1 No concede — **Gap, easy**

There is no concede or "I lose" command anywhere in the file. A player who wants out has to drop
their own life total. One button, worth adding.

### 5.2 No sideboard, no best-of-three — **Gap**

Deck import skips a `Sideboard` section outright (line ~1142). There is no sideboarding between
games and no match structure, so every game is a single game.

### 5.3 No clocks — **By design**

Arena has turn timers and the rope. There is none here, which is right for a game played at a
table or between friends, and would need adding only for anonymous online play.

### 5.4 No per-step stop settings — **Gap, minor**

Arena lets you set a stop on each step, and auto-yields. Here there is one checkbox: "skip steps
where I can't do anything". It skips only when you genuinely cannot act, which is safer than
Arena's defaults but gives you no way to say "always stop in my second main phase".

### 5.5 No animations, no emotes beyond chat — **By design**

---

## 6. Things this has that Arena does not

Worth keeping in view when weighing any change above, because several of the gaps are the price of
these:

- **Several people at one screen**, with a pass screen that hides hands on handover.
- **1–8 players**, free-for-all multiplayer and Commander. Arena has no true multiplayer.
- **The rules engine can be switched off** ("Allow changes by hand"), so a table can play a card
  the parser cannot read, or fix anything by dragging it. This is the reason the engine never has
  to be perfect to be usable.
- **Any card, and made-up cards.** Scryfall lookup plus a card editor.
- **Every trigger can be fired by hand**, so nothing is unplayable.
- **An honest log.** The game says when it has not understood something instead of guessing.

---

## Suggested order, if these are to be fixed

1. **1.1, priority at an empty stack.** The only one that changes who wins games. Also the largest.
2. **2.3, the end-of-combat step.** A whole class of cards does nothing right now, silently.
3. **5.1, concede.** An hour's work.
4. **2.4, the first-strike damage step** and **1.2, ordering triggers.** Both matter in real games
   and are contained changes.
5. **4.3, replacement effects.** Open-ended; best driven by what `trig-audit.sh` reports.
