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

### 1.1 You cannot act on an opponent's turn unless something is on the stack — **Gap, the biggest one**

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

### 1.2 Simultaneous triggers are not ordered — **Gap**

When several abilities trigger at once they go on the stack in the order the code happens to walk
the battlefield. Arena asks you to order your own triggers (rule 603.3b, APNAP). It matters for
things like two "whenever a creature dies" abilities where one exiles the creature the other
wants.

### 1.3 No holding priority — **Gap, minor**

Arena lets you hold priority (Ctrl) to cast a second spell before the first resolves. Here each
cast goes on the stack and priority passes normally. Rarely decisive outside tight combos.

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
