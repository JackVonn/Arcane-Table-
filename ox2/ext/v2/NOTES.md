# v2: a slice of 800 cards, checked one by one

## What was checked and how

- All 800 cards of `ag2/v2/slice.json` were gone through: printed text beside what `see` shows (cast, abilities, attack, one turn round, death).
  What the full table did not show was put into a scene with the real card: `scenes/v2-01…` to `v2-38.js`, 940 checks, all passing (all scene files together: 6,682 of 6,682).
- `ag2/v2/done.json` has the result per card: ok, fixed (what), wrong (what, and who repairs it).
- "ok" means: every sentence was seen to work, or has the same words as one that was seen to work.
- Not checked: how the questions look on the screen, play between two computers, bots' choices beyond "it can answer", rules the game's design leaves out (see below).

## What was wrong and is repaired (general causes)

Mana and costs
- Mana abilities that do not begin with "Add" went on the stack and were not tapped automatically (Nykthos, Nyx Lotus, Bloom Tender, Metalworker, Three Tree City).
- "Add six {G}" made one. "Max speed — {T}: Add …" worked at any speed.
- An ability could tap its own source for mana, or count it among "tap two untapped creatures", though {T} is in its cost (Heap Gate, Eladamri).
- Bolas's Citadel: the top card could not be played at all.

Triggers
- "if …" of a trigger: when it is false nothing later is carried out either, and beginning-of-step triggers don't go on the stack ("if you gained life this turn", kicked, bargained, mana spent, evolve).
- "Whenever one or more … attack a player / deal combat damage to a player": once per player, "that player" is the one attacked, "that damage" is all of it (Neyali, Broodcaller Scourge).
- "deals damage" without "combat" did not see other damage (Curiosity, Snake Umbra). "Cascade, cascade" cascaded once.
- "Whenever you cast a spell that targets … creature, … that creature" took the spell for the creature (Vesuvan Duplimancy, Loki).
- "it" in a permanent's own trigger was what had been sacrificed to cast it (Rottenmouth Viper).
- Keywords, power and toughness of a creature that has just died were not known any more (Luminous Broodmoth).
- Cards exiled together (delve, escape) set "one or more cards" off once for each (Laelia).
- Damage and entries of changelings, and tokens that entered, were missing in "this turn" counts (Anowon, Hobgoblin Bandit Lord, Kinbinding); creatures "with base power 0" (Primo).

Effects
- "Choose one that hasn't been chosen", "each mode must target a different player", "choose up to N, then destroy the rest".
- "Each opponent who doesn't …" did nothing (Fandaniel, Wernog). "Each of them searches" (Scheming Symmetry). "Target opponents each … and lose 3 life": you lost it (Will of the Abzan).
- "third from the top" put on top (God-Eternals, Ilharg). "then exile all other … tokens" took the new one too (Abyssal Harvester). Tokens "tapped and attacking that player" came untapped.
- "until your next end step", said in your own turn, lasted a turn too long (Haste Magic, Inti, Opera Love Song, Questing Druid).
- "greater power than this creature … the difference" compared the creature with itself (Conformer Shuriken).
- "the life you gained this turn" left out what the same ability had just gained (Blossoming Bogbeast).
- "As long as this creature is on the battlefield, it's a land in addition to its other types" counted as read and did nothing (Awakened Skyclave).
- What first-strike damage sets off waited until the regular damage was dealt too; now it resolves in between (rule 510.4; Glissa Sunslayer, double strike with "put a +1/+1 counter"). The game stops with `G.fsGo` and goes on by itself when the stack is empty, as it does with `G.blkGo` before damage.
- The world rule was missing (Concordant Crossroads). "Activate only if … and only as a sorcery" could be used any time (Temple of Civilization).

What the player reads
- The log asked to check "can't be blocked by …" by hand though the game does it. Questions showed inner marks ("transform ~?", "§revealuntil:…?").

## Wrong in this slice and left to other helpers (their tasks; not repaired here)

- v3: The Great Henge (2 life of its mana ability), Bolt Bend ("with a single target"), Urza's Mine, Twitching Doll, Temple of Cyclical Time (Ojer Pakpatiq).
- v4: Sevinne's Reclamation (target chosen on resolution); extra combat comes after the main phase: Genji Glove, Karlach, Bloodthirster, Godo, Tifa Martial Artist.
- v5: Cabal Stronghold and Baldur's Gate (the {3} / {2} of the mana ability is not paid).
- r2: Combat Celebrant (exert), Rings of Brighthearth, Cloud Midgar Mercenary.
- u1: Misleading Signpost (which player is attacked is left by hand).

## Known and not repaired (design of the engine, or not a fault of a card's text)

- Triggered abilities and activated abilities with modes choose targets and modes on resolution, not when they go on the stack.
- Eternalize/embalm, ninjutsu, encore, station and scavenge happen at once, without the stack. Reveal lands reveal without asking (v5).
- "that player …" conditions of triggers are only looked at on resolution.
- Mana abilities without {T} that take a counter or a sacrifice (Pentad Prism, Gemstone Array, Blood Pet) must be clicked; automatic payment does not use them.
- Automatic payment takes colourless mana first, also for sunburst (Lux Artillery): tap by hand for more colours.
- "until your next end step" given in another player's turn lasts to the end of your next turn, end step included.
- Modes with a cost (Fire Magic) show "{2} — ~ deals …" without the mode's name.
- The pause after first-strike damage was tested in scenes on one computer, not in a room with two computers.
- Bloom Tender and Faeburrow Elder can be tapped like a land and also show their printed ability in the menu; both give the same mana without the stack.

## Files

- `fix.js`: exact edits of the base page, each with its reason. `page.js`: functions of the page (v2…). `runtime.js`: parts of the reader's runtime.
- `scenes/v2-*.js`: one file for about 18 cards, in the order of the slice.
