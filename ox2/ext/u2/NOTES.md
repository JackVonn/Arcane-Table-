# u2: always-on lines that nobody carried out (slice of 153 cards)

Build: `AG=u2 node ox.js build`. Proof: `AG=u2 node ox.js scenes u2-` (five files, 305 checks with real cards, each with a case in which it must not happen).
Files: fix.js (109 edits of the page), grammar.js (how the lines are read), runtime.js (what they do, `EXP.u2` = `OX.u2`), page.js (where the page asks).

## How it is built
* `u2R('pattern', m => node)` reads a whole line. `OX.u2.on('kind')` = the lines of that kind on the battlefield, `OX.u2.self(x, 'kind')` = of the card itself, `OX.u2.selfK(card, 'kind')` = of a card anywhere.
* `OX.u2.split(line)` rewrites a printed line into one or more lines that are read (used by S3.kwText). A line is only rewritten where the parts are really carried out.
* `OX.u2.ban(p, card)` = why a card can't be cast or played (castLock, landWhy). `OX.u2.look()` runs at every check of the state. `OX.u2.items / act` = lines in the card's menu (codes `x:u2…`).
* `OX.u2.payLife(player, n)`: every place where life is PAID must call it (Ashiok exiles cards instead). `OX.u2.dice(p, results, sides)`: every roll must go through it. `both.u2k = [f0, opt]` marks a cost that is judged with reductions and taxes.
* A copy of a card with other text needs a new id (memoize keys by id).

## Done, each with a scene
* u2-01-costs: Vine Gecko, Thick-Skinned Goblin, Oakshade Stalker, Asmoranomardicadaistinaculdacar, Liesa, Valiant Changeling, Emblazoned Golem
* u2-02-may: Draugr Necromancer, Null Summoner, The Fourth Doctor, The Holodeck, Shared Fate, Ninja Teen, Fblthp, Scotty, Marooned, Nathan Drake, Yume, Averna, Elvish Refueler
* u2-03-combat: Hollow Warrior, Hipparion, Heat Wave, Cunning Giant, Butcher Orgg, Loot, Masako, Gorm, Invasion Plans, the five "bands with other" lands, Cover of Winter, Rock Hydra, Immortal Coil, Deification, Ogre Enforcer, Ghostly Flame, Tapestry Warden
* u2-04-enter: Null Chamber, Frankenstein's Monster, Molten Sentry, Psychic Paper, Paleontologist's Pick-Axe, Ludevic, Vesuvan Shapeshifter, Clara Oswald, Skyway Robber, Pharika's Spawn, Gaea's Liege, Benalish Commander
* u2-05-rest: the other 33, from Wall of Shadows to Pulmonic Sliver

## Simplified
* Bots: do not tap a creature for Hollow Warrior's block, choose the creature's own name and type for Psychic Paper, do not use Squirrel-Whacker or Xenosquirrels, use Night Shift only to turn a 5 into a 6, use Serum Powder at once when the first hand has fewer than 2 or more than 5 lands, never pay to ignore Lost in Thought, Volrath's Curse or Damping Engine.
* Heat Wave asks 1 life for each blocking creature. Ogre Enforcer still dies to deathtouch.
* Pulmonic Sliver and Nephalia Academy: "you may" is a switch in the menu (on at first), because a permanent leaves without a question.
* Panglacial Wurm is offered before the library is looked through, and pays its printed cost as an alternative cost (X and additional costs are not asked).
* God-Eternal Kefnet: the question comes just after the draw. The copy goes away if it is not cast.
* Land Equilibrium: the land enters and the sacrifice follows at once, without the stack.
* Equinox knows "destroy target …", "destroy it / them" after a target, "destroy all / each …". It does not know a spell whose text destroys in another way (a mode is not told apart: any mode that destroys counts).
* City in a Bottle uses a fixed list of names (78 cards, without Mountain, which was a misprint).

## Left out on purpose
Attractions, stickers, tickets, draft and conspiracy cards, planes (as the task says), and Monitor Monitor's first line (it opens an Attraction). Cards of r2: Opposition Agent, Fated Firepower, Veyran, Cloud, Combat Celebrant, Timely Ward, Gemstone Caverns; Panoptic Projektor and Themberchaud are done there too.

## Checked at the end (25 December)
* All scenes: 6046 of 6047. The one that fails (scenes/e4-13-table-2.js, Adrestia crewed by a Hill Giant) fails in the untouched base page too: that file was changed at 07:52 to expect a repair of another part.
* Audit: 32,280 of 32,640 cards fully read (base 32,185). No card that was read before is unread now. Outside the slice also Roiling Horror, Fungal Behemoth, Aeon Chronicler, Detritivore, Harbinger of the Tides, Grimoire Thief, The Prismatic Piper.
* `see` for the 86 cards: no exception, nothing left by hand except the Attraction of Monitor Monitor.
* No edit in fix.js overlaps an edit of r2, u1 or v1 to v5 (as of 08:13).

## Not checked
* A page with all parts together.
* Harbinger of the Tides is read now as a side effect; it was not run. Grimoire Thief too: it was looked at once (its controller may look at the exiled cards, their owner may not), without a scene.
* Serum Powder's button was not clicked in a browser; the function behind it is checked.
* Play in a room with several computers: my questions go through `ask`, but nothing here was run online.
* Master of the Hunt ("bands with other creatures named …"), Shelkin Brownie, Tolaria. Roiling Horror, Fungal Behemoth, Aeon Chronicler and Detritivore share "Suspend X" with Benalish Commander, which is the one that was run.
