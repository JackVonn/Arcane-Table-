# t1: what triggers wait for

## What it is
- **grammar.js**: a reader for trigger conditions, put together from PP / FILT / COND. `OX.t1Read(line)` / `OX.trigOf(line)` → { l: [events], eff: the effect behind the condition, … }. Two events that share an effect ("X or Y", "enters and whenever …", "attacks, blocks, or becomes the target of …"), ability words in front, counts ("one or more", "their second … each turn", "for the first time each turn"), whose turn, from where, with which qualities, and "during …" can be combined freely.
- **runtime.js**: `OX.emit(event, facts)` compares what happened with every line at work: permanents, the command zone (only lines that say so), and graveyard, exile and hand for lines that work from there. What fits goes on the stack with the page's own context (ent, hitP, caster, spell, amount, last known information). Things that happen together are gathered and go on once. State triggers go on when the state becomes true and not again until it was false or the ability has left the stack. Extra mana ("whenever you tap a land for mana, add …") does not use the stack.
- **page.js / hooks.js**: small calls at the places where things happen. `oxOld(lines)` takes the lines this reader carries out away from the page's older loops.
- `OX.trigMine(line)`: this part carries the line out. `OX.trigTaken(line)`: the older code has to leave it alone. `trigWatched` = older code or trigMine. `trigEffectOf` gives the effect in both cases.

## Rules for the next person
- A new wording: add a pattern in grammar.js (V/TT style, words through rx('…')). A new event: emit it, add a MATCH entry, and only then may t1Can let it through.
- A line the older code watches stays with the older code. Only the kinds in `t1Hard` / `t1Take` are taken over, because the older code did them wrong (list below). There are about 540 such lines.
- **Lines another part fires itself**: `T1E` in runtime.js lists them (e4FromLib, e4Nat, e4GyUpkeep, e4LifeState, e4Cast, e2gyL, e1CastW). When that function is built in, the dispatcher leaves the moment to it. Whoever removes one of those functions needs to do nothing here; whoever adds a new one of that kind must add a line, or it happens twice. `scenes/shared.js` checks this: run it with everything built together.
- Haunt belongs to s3 (creatures) and e4 (spells), championing to s3. This part does not read those conditions.
- The oxOld edits in hooks.js must stay the last ones. t1 has to come after the other parts in the build (it does, by name).
- "When target creature dies this turn, …" is refused on purpose: the effect that chose the creature has to watch it. Emblems that last for a turn may use every condition that does not speak of the emblem itself (OX.trigSelf).

## Older mistakes that are put right here
- Abilities that work from the graveyard, exile or hand never happened there, and did happen on the battlefield (Bloodghast, Squee, Vengevine, Arclight Phoenix, suspended cards …).
- "Is dealt damage" happened once for each source, not once for damage dealt at the same time.
- "Creature or artifact you control dies" and the like missed what is not a creature (G'raha Tia, Cruel Celebrant, Susurian Voidborn …); "nontoken", "historic", "equipped", "you own", "source", "nonland card" were not understood; Tergrid, Loki, Surrak, Royal Decree, Curse of Fool's Wisdom, Zurzoth, Gremlin Infestation; "attack a player" happened once in all and not once for each player; "not their turn" was looked at too late (Glademuse, Price of Glory …).
- "If it had counters on it" was always false as the ability resolved (patch.js, p5: Nikara, Felisa, Buzzard-Wasp Colony …).
- "Causes you to discard this card, that player loses 5 life": that player is the opponent.

## Still not watched (37 lines)
- facing a dilemma (7: Melkotian Adjudicator, Seven of Nine, Jett Reno, Gabriel Lorca, Obsidian Order Operative, Tell Me What You See, Elim Garak): the game has no dilemmas.
- stickers and Attractions (9: "Lifetime" Pass Holder, _____ Balls of Fire, Goblin Airbrusher, Wee Champion, Motion Sickness, The Most Dangerous Gamer twice, Tusk and Whiskers, Make a _____ Splash); teamwork (2: Virtual Assistant, Agent Maria Hill).
- voting (3: Erestor, Model of Unity, Grudge Keeper): who voted for what is not kept, and the effects are unread.
- haunt (7) and Mistbind Clique: s3 does them.
- Snowfall (extra mana with a limit on spending), Call to Arms (most common colour), Miss Highwater (contract counters), City in a Bottle (first printed in …), Avatar Aang (waterbending is not reported), Sower of Discord (two chosen players), Grip of Chaos (its effect), Chira, All In (discarding at random is not told apart).

## Doubtful or left as it was
- For about 110 newly watched lines the moment is seen but the effect is not read by the core and t1 alone (audit "Tm"); the ability goes on the stack and the players are told. The other parts read some of them.
- Some older lines whose "if" the page can't check early go on the stack and are checked only as they resolve (Lux Artillery, Curator's Ward): one harmless extra entry on the stack.
- Koll, the Forgemaster ("if it was enchanted or equipped") does nothing with core and t1 alone, because what was attached is forgotten; with r1 built in it works (tried).
- Battlegate Mimic (base power and toughness) and Paranormal Analyst: the moment is right, the effect is not done.
- Keywords given by another card ("equipped creature has mentor") trigger only with s1.
- Four checks of the page's own tests expect what is no longer true: tests37.js (3) and tests89.js (1) use "Whenever a creature you control attacking causes a triggered ability of that creature to trigger" and "Whenever you open an Attraction" as examples of a trigger nobody watches; the first is watched now.
