# Arcane Table: Magic: The Gathering Play App Spec

Handoff document for finishing the app with agentic coding (Claude Code, etc.).
Owner: Mike. Last updated: 2026-11-18.

---

## 1. What this is

An app for playing Magic: The Gathering in the style of MTG Arena, with **every real card available**, including cards that are not on Arena. It also supports **custom cards**, so Mike's homemade cards can be played next to real ones.

It does **not** use anything from the MTG Arena client. Card data and images come from **Scryfall**, under Wizards of the Coast's Fan Content Policy (see §9).

### Core goals (from Mike)

1. **Search a card and see it with its art.** This must be dead simple: type a name, see the card, the way scryfall.com does it.
2. Look and feel like **MTG Arena**: the actual card images on screen.
3. **Three players** (support 1–4), and each seat can be **human or bot**.
4. **Networked**: each human plays on their own machine. Hotseat on one screen is a nice extra.
5. **Commander format first**: 40 life, command zone, commander damage.
6. **Custom cards** with art, playable alongside real cards.
7. Mike's own decks are built in (§7), with the **names he gave them kept exactly**.
8. A **starter set plus a card-file loader** (decklists and custom-card files).

### Non-goals (for now)

- Reproducing anything extracted from the Arena client, its data files or its servers.
- Charging money, ads, or paywalling any part of the app. This keeps it inside the Fan Content Policy.
- Full rules enforcement for every card (see §6, which takes a phased approach).

---

## 2. Current state (prototypes already built)

Two single-file HTML prototypes exist. Attach them alongside this doc.

### 2.1 `card-finder.html`: the simple search (the priority)

- One search box with autocomplete (`/cards/autocomplete`).
- Enter or click → `/cards/named?fuzzy=` → then `/cards/search?unique=art&q=!"<name>"` to show **every artwork** of the card, newest first.
- Click a card → large view (both faces for double-faced cards).
- Fallback: if `fetch` fails, it puts `https://api.scryfall.com/cards/named?format=image&version=large&fuzzy=<name>` straight into an `<img>`.
- **Status: did not work on Mike's machine.** It reported "Failed to fetch", and the image fallback failed too. See §3. Not yet resolved.

### 2.2 `arcane-table.html`: the full table (Mike said it was too complex as a first step)

Vanilla JS, with IndexedDB for storage. Features:

- **Cards tab:** Scryfall search defaulting to `-game:arena f:commander order:edhrec` (most-played non-Arena cards first). Has filters for format, "Not on Arena" and sort order, plus "Fetch top N" paging that caches everything it fetches.
- **Decks tab:**
  - Import pasted decklists in Arena, Moxfield or MTGO text formats, with `Commander` / `Deck` / `Sideboard` headers.
  - Name lookup: `/cards/collection` in batches of 75 names, then a `/cards/named?fuzzy=` fallback (handles missing commas and curly apostrophes). Name→id aliases are saved.
  - Deck editing: card counts, a ♛ commander toggle, export, and a custom-card editor (art-only or full-card image, downscaled to 488px wide JPEG).
  - Custom cards save to and load from a JSON card file.
- **Built-in decks** that auto-import on first run: "Mike's Deck" and "The Ur-Dragon (Draconic Domination)".
- **Play tab:**
  - Hotseat for 1–4 players: life, poison, library, hand, battlefield (lands in a separate row), graveyard, exile and command zone.
  - Moving and tapping cards: drag and drop between zones, click to tap, double-click to play.
  - Right-click menu: counters (+1/+1 and −1/−1 cancel each other, loyalty, custom), transform, face-down, token copy, give control to another player, library top or bottom.
  - Library tools: Top N, search library, mulligan.
  - Tokens looked up on Scryfall (`t:token !"name"`), with a custom token as fallback.
  - Dice, coin flip, game log, hidden hands on pass, and a saved or resumable game.
- **Rules engine (added 2026-11-27, switchable at the table):** turn steps, mana pool and automatic payment, land drop, timing checks, commander tax, a stack, combat (flying, reach, first/double strike, trample, deathtouch, lifelink, vigilance, haste, menace, defender, indestructible, infect, toxic), state-based actions, team and equipment bonuses. All of it is read from each card's Oracle text. Spell and ability effects are still resolved by hand; trigger reminders go to the log.
- **Gatherer:** `server.ps1` has `/gatherer?mvid=<multiverse id>`, which reads Oracle text and rulings from the card's page on gatherer.wizards.com (no public API, so it parses the data embedded in the page) and caches it in `cache/api`. The right-click menu shows it; it falls back to Scryfall's copy of the rulings.
- **Table view and 8 players (added 2026-11-27):** 1–8 seats locally and online. With 3+ players, `stageHTML()` lays every player out on a shared table picture from `battlefields/` (triangle for 3 up to octagon for 8; Mike's `multiplayer-battlefields.zip`, converted to JPEG). Geometry for each picture is in the `BF` table in `arcane-table.html`. (Removed 2026-12-24: `stageHTML()`, the `BF` table and the "Table view" tick box are gone; two or more players always get the split table, `splitRender()`, and a game for one shows that player's whole board. The pictures in `battlefields/` and the `server.ps1` route that served them were removed on 2026-12-25.)
- **Triggers and visible mana (added 2026-11-27):** `castTriggers` / `fire` / `runTrigger` / `parseOps` in `arcane-table.html` read triggered abilities from Oracle text and carry out the simple ones (draw, life, damage to each opponent, counters, pumps, vanilla tokens, prowess, "unless that player pays"); the rest are logged. Payments are logged with the sources tapped, shown on the stack, and pain-land damage is applied. Restricted mana ("Spend this mana only…") is never used automatically.
- **Built-in decks (updated 2026-11-27):** "Mike's Deck" is now **Freedom Fire** with partner commanders Kediss, Emberclaw Familiar and Ishai, Ojutai Dragonspeaker (existing installs are renamed in place, cards untouched). **Soverpain** was added: Sovereign Okinec Ahau as commander, Kaheera, the Orphanguard as companion, 71 other cards, 10 Forest, 15 Plains (3 cards short of 100).
- **Rulebook and more rules (added 2026-11-28):** `magic-rules.html` is the official Comprehensive Rules (effective 2026-11-06) with search, rule-number links and the glossary; the **Rules** tab shows it in an iframe (`openRulebook()`), and the rulings pop-up links each keyword on a card to its rule (`RULE_KW`, `ruleWords`). To update it, download the new `.txt` from magic.wizards.com/rules and paste it into the `<script id="src">` block. Engine additions in `arcane-table.html`: first-turn draw and free multiplayer mulligan (103.5c, 103.8), extra land drops (`landLimit`, 305.2), hand-size discard at cleanup (514.1), legend rule (`legendGroups` / `legendRule`, 704.5j), Auras falling off (704.5m), counter cancelling (704.5q), stun counters (122.1d), fear / intimidate / landwalk / protection in `cantBlock`, protection preventing combat damage (`protections`, `protectedFrom`, colours from the mana cost via `colorsOf`), planeswalker damage (120.3c), and players leaving the game (`leaveGame`, 800.4a). Tested in headless Edge with made-up cards; not yet played live. Still by hand: monarch / initiative / day-night, and the colour of tokens made by hand or looked up on Scryfall (tokens made by a card's own text get their colour).
- **Spells, targets, priority, abilities (added 2026-11-28, second pass):** the section of that name near the end of `arcane-table.html`.
  - `parseSentence` / `effectProgram` turn Oracle text into steps (`destroy`, `exile`, `bounce`, `counter`, `damage`, `draw`, `life`, `discard`, `mill`, `pump`, `ctr`, `tap`, `token`, `search`, `scry`, `control`, `mana`, `fight`, `attach`…); `runProgram` carries them out. A sentence it can't read becomes a `manual` step that is logged for the players. A target phrase with any unknown word makes the whole sentence manual, on purpose.
  - Targets: `parseSpec`, `candidates` (hexproof, shroud, protection), `chooseTargets`, `tgAlive` (re-check on resolution, rule 608.2b), `wardTax`. Spells and activated abilities choose targets up front; triggered abilities choose them when they resolve.
  - Stack and priority: `pushAbility` puts triggered and activated abilities on the stack as token-like objects with `x.abil`; `G.passed` / `G.pstart` / `prioSeat` track priority; `priorityTick` (every 450 ms) auto-passes for bots and for people with nothing to respond with (`canRespond`), resolves the top item on its controller's screen (`resolveTop`), and walks through upkeep and draw.
  - Casting (`playCard`): modes, X, kicker, convoke, flashback and "another cost" (`opt.alt`, `opt.fb`), ward, Aura targets. Activated abilities: `abilitiesOf`, `activate` (mana, {T}, sacrifice, life, loyalty, counters, discard; equip; cycling). Right-click entries come from `ctxExtra` / `ctxExtraAct`.
  - Turn: `PHASES` now starts with upkeep and draw; `nextPhase` and `endTurn` refuse to move while the stack is not empty. Combat: `toggleAttack` accepts `"pw:<uid>"`, `askAssign` lets a human divide damage among blockers.
  - Bots: `botWants`, `botTarget`, `tgPolarity`, async `botStep`.
  - Tested in headless Edge: about 100 checks with made-up cards, and the parser was run over the 418 real cards in `cache/api` without errors (35 of 84 instants and sorceries read completely, 25 partly, 24 not at all; 51 of 84 activated abilities). **Not tested: online rooms with these changes, and no full game has been played by a person yet.** Known gaps: copy effects, "each player sacrifices", graveyard targets, replacement and prevention effects, cost changes ("costs {1} less"), additional costs, creature-type words in mass effects ("all Dragon creatures"), triggers on other objects' events ("whenever a creature you control dies"), bots responding at instant speed.
- **Battlefield table view (added 2026-11-28, removed 2026-12-24: the split table is the one table style, there is no `#tvKind` list any more, and the picture table and the "Table view" tick box were removed the same day):** built from Mike's `Battlefield Table View.html` mock-up and now the default table (`#tvKind` = `bf`; `pic` is the older picture table). Code: the "Battlefield view" section of `arcane-table.html` (`BF_THEMES`, `BFV`, `bfGeometry`, `bfDraw`, `bfSeatsHTML`, `bfRender`, `bfTick`). The table is drawn in world units (each seat 1600 wide, 500 deep) as one SVG, built once per player count and theme; seats are HTML `div.wedge.bfseat` elements placed and rotated in the same world, so cards keep their normal click, drag, right-click and hover behaviour. `render()` only replaces the `#bfSeats` layer. The camera (`BFV.cur` easing to `BFV.tgt`) sets one CSS transform on `#bfWorld`; edge-of-stage mouse position turns it. Two players use a closer table with both boards in view. Seats across from the camera get the `flip` class so their cards read upright. Tests: `tests/tests5.js` (18 checks) plus screenshots taken with headless Edge.
- **Priority for everyone, stops, and a play screen that fits (added 2026-12-24):** all in `arcane-table.html`, tests `tests/tests300.js` to `tests311.js` (made-up cards, headless Edge) and the two-tab room test `tests/tests140.js`.
  - Auto-pass and step skipping use the same test as the glow: `canRespond` ends in `respondable(s, false)` (cached per state), `couldAct` likewise. Other costs, cost reducers, flash from elsewhere, a flash commander, cycling and flashback stop the game for a player; a bare mana rock or mana creature does not (`manaByHand` kept Treasure-like mana, which costs the permanent, as a reason to stop; since 2026-12-25 only when that mana would pay for something, see "Nothing to do" below).
  - A say for the others at an empty stack (rules 117.3d, 500.2): `ewClear()` is asked by `nextPhase` / `endTurn` before a step ends. `ewPeople()` lists, in turn order, the people who want a say there: a stop of theirs on that step (`stopHas`), or, in another player's end step (`EW_AUTO`), something they could cast or use with the box "Stop on others' turns when I can act" ticked (`oppStopOn`, `respondableAs`). `G.epass` names the step the active player has passed in, `G.eok` the seats that have passed since; `ewSeat()` is who holds priority, the button's act is `ewpass`, and the screen that plays the active seat moves on (`ewGoTick`, `ewGo`; `G.endGo` when it was "End turn"). Before combat damage the same question is asked through `dmgPeople()`. Bots are never asked. `hasPrio(p)` is the one answer to "may this seat act now".
  - A player's settings travel with their seat in a room: `prefPublish()` writes `G.players[s].pf = { os, st }` (only when something differs from how it comes).
  - Stops: `STOPS = { m: [...], t: [...] }` in `localStorage['at-stops']`; `m` = steps never skipped on your own turn, `t` = steps you are asked in on others' turns (`STOP_THEIRS`). Set from the Game menu (`stopsHTML`, `#stopsBox`) or the step track beside the button (`phasesHTML(true)` in `#stepTrack`); `stopToggle`, act `stop`.
  - The gate: `prioGate(p, what)` refuses a card played, a spell cast or an ability used by a seat that does not have priority, with a line that says why. It sits at the player's own gestures (double-click, drop, right-click menu); mana abilities and "Allow changes by hand" are let through. `playCard` itself is not gated, so the engine and the bots are unaffected.
  - Layout: `#tmain` has a right-hand column (`--rail`) that holds `#stackBox` and `#goBox`; `#boards` and `#handbar` end where it starts. Rows are centred and `fitBoards()` sizes each board's cards to its room: `--fit` from 1 down to `FIT_LAP` (0.5), then overlap (`--lap` up to `LAP_MAX`, class `lap`), then down to `FIT_MIN` (0.3), and only then scrolling (class `scrolls`). It runs from `splitRender`, on hover focus, on resize and when "Card size" moves. Bands are kept free for an opponent's hand, life and piles and for my life total and the raised hand; a lone opponent's life stands beside their hand (`--fanw`). Attack and block steps are a share of the card width, with padding so nothing leaves its board. While it measures, the class `fitting` switches every transition under `#boards` off: cards carry a transition on their margins, and a measurement taken in the middle of one is of the old layout. A board whose cards end up under 58px wide gets the class `tiny` (the Flip button of a two-sided card is then just its sign). The cards in hand are `clamp(84px, 16cqw, 122px)` wide, with `#handbar` (which ends at the column) as the container.
  - Targets: `tgEls` also marks the name tab of an opponent who is tucked away; everything that may be chosen is ringed (`body.tgpick #table .tgok`); `tgWords` / `tgHow` word the bar, and `tgPlace()` stands it in the right-hand column above the Chat button (class `rail`) instead of at the top of the screen, where it lay over the middle opponent's life total. Attack arrows are redrawn on resize.
  - Smaller: slim header during a match (`body.inmatch`), an opponent's piles with full labels, the Game menu in sections (`.mh`) ending above the Chat button, no other game named in the menu ("Turn timer"), and the empty Decks page counts `STARTERS`.
  - **Not tested:** a game played by people at two or more computers with these changes (the room test is two tabs of one browser), and touch screens. Not done: a "pass until end of turn" button (stops and the box above cover the need).
- **Order of simultaneous triggers; table pictures removed (added 2026-12-25):** tests `tests/tests312.js` (made-up cards) and the two-tab room test `tests/tests313.js`.
  - Rule 603.3b. Every triggered ability put on the stack since a player last had priority is one batch: `G.tb = [{ u: uid, p: controller }]`, kept by `pushAbility` (kind `trig`, rules engine on). `trigSort()` puts each new one in turn order among the batch's places on the stack: the active player's lowest, then the others as they sit (stable, so a player's own stay as the game found them). Whoever has the top one counts as passed, as with a single trigger.
  - A person with two or more different triggers in the batch chooses which happens first: `trigSeat()` is the seat being asked (active player first), `trigTick()` (from `priorityTick` and the fast interval) opens `trigAsk(s)` on the screen that controls that seat, `trigApply(s, keys)` permutes only that seat's places and adds the seat to `G.tbd`. Identical abilities of cards with one name are one line (`trigGroups`, "×n"). While `trigSeat() >= 0` nobody has priority (`hasPrio`, `prioGate`, the Pass and Resolve-all actions refuse, the button reads "<name>: ordering triggers", `waitingOn()` gives `kind: 'ord'` so the turn timer covers it and `trigSkip` moves on for them). `trigStale()` takes a question off the screen when its batch is gone.
  - The batch is closed (`trigClose`) when the last person has chosen and whenever somebody passes (`passPriority`), casts or activates (`onStackPush`) or something starts to resolve (`resolveTop`). A batch nobody is asked about is not deleted by the tick: each screen only remembers it as settled (`TRIG_OLD`), and the next trigger starts a new batch on top. That way no screen changes the game by itself, so two screens never push "the same" change at one moment.
  - The setting: Game menu box "Ask the order of my triggers" (`#trigAsk`, ticked as it comes; "Don't ask me again" in the question unticks it). In a room it travels with the seat as `pf.to = 0` (`prefPublish`). Bots are never asked. Test pages untick it unless the test sets `window.__trigAsk` (all runner scripts), like `#autoStep` and `#oppStop`.
  - Removed: the folder `battlefields/` (six table pictures nothing used since the Table view went), the route in `server.ps1` that handed them out, and their lines in `Dockerfile` and `.github/workflows/package.yml`. The server now hands out `.html` pages only (plus the card pictures it fetches); `tests313.js` checks the 404.
  - Numbers from another browser: `unpackGame` already made a player's counters numbers as a room's game arrives; it now does the same for life, timeouts (`to`), commander damage (each amount; dropped when it is no list) and the turn number, and every place that writes them into the page escapes them (`esc`): the life totals, the name tabs, the target list, the hand-over screen and the end card. Before, a life total sent as markup was written into every other player's page as it was. Test `tests/tests314.js`.
  - **Not tested:** people at two or more computers (the room test is two tabs of one browser); the Docker image and the packaging workflow were edited but not built here. Triggers that the game puts on the stack in separate moments of one event (with a wait in between that is not a resolution or a question) count as separate batches.
- **Nothing to do: the game goes on by itself (added 2026-12-25):** tests `tests/tests315.js` (made-up cards, the game's own clocks) and the two-tab room test `tests/tests316.js`; older tests that had the old rule written into them were changed to the new one: `tests40.js`, `tests80.js`, `tests101.js`, `tests107.js`, `tests113.js`, `tests300.js` to `tests302.js`, and the room tests `tests140.js` and `tests141.js` (their instant needed a creature to aim at and there was none, so it now needs no target). `tests313.js` no longer reads a message left over from its own set-up (both tabs press Keep in the same instant), and one check in `deck-sov-artifacts.js` no longer depends on which step the 450 ms clock has reached.
  - The report was "sometimes it is not passing when I have absolutely nothing I can do". A probe of 51 situations (now the first part of `tests315.js`) found where a person was asked with nothing they could do. Arena's behaviour, taken from how it plays and from public guides, not from its code: with no legal play you pass by yourself, mana abilities alone are no reason to stop, a spell with no legal target is not a play, and you are not asked to block with nothing that could block.
  - Blocks: `blockSay(d)` says whether the block step has anything to ask defender `d`: a creature that may block one of the creatures attacking them (`cantBlock`; one that already blocks counts), a stop on the step (`stopHas(d, 'theirs', 'block')`) or something they could cast or use (`respondableAs(d, true)`, crewing counted). `blockWaiters()` lists only those. `dmgPeople()` asks a defender to pass before damage only with a stop or with `respondableAs(d)`. Neither looks at one screen's boxes, so every screen in a room gives the same answer. `autoStepTick` no longer needs `blocksPossible` (removed): with no block waiter the attacking player's screen goes on, so the attacker is not kept waiting after the blocks either. When that happens with people defending it waits 700 ms instead of 120, so the attack and the blocks are seen first.
  - Mana: a source the automatic payment never taps (`manaByHand`: a Treasure, a Signet, an amount that varies) stopped the game by itself. Now `respondable` looks once without them and, if that finds nothing, once more with `PAY_HAND` set to the seat: `planPayment0` then counts those sources (never lands; the rest of their cost is left out and a varying amount is taken as plenty, so the answer can be "yes" once too often and never "no" when it is yes).
  - Targets (rule 601.2c): `castNoTarget(x, p)` and `abNoTarget(x, p, ab)` ask the same lists the cast asks (`candidates`, through `tgNone`) for every target that must be chosen; `playableNow`, `abUsable`, `gyFast` and `gyMain` use them, so such a card neither glows nor stops the game. A modal spell needs as many modes with their targets as it makes you choose. In doubt (optional, kicker- or X-dependent, unread, two halves, overload, cleave) the answer is "it has one".
  - Main phase: `canDoSomething(p)` is now `respondable(p, true)`, which in your own main phase with an empty stack also counts sorcery-speed abilities of cards in hand and `gyMain` (flashback, "beam me up", a graveyard ability, a land with a "play lands from your graveyard" permanent), each only when it can be paid for. Its old list took every cycling card, flashback card and Treasure for something to do.
  - `respondable` keeps one answer for each way of asking (`RESP` keyed by seat, crew, "as if they had priority") and its signature now has the stack and what the other players have, since a target can turn up there.
  - Found on the way, in a room: `undoableMana`, which runs on every redraw, made an empty mana pool for the viewer (`poolOf`). The other screen clears the pools when a step ends, so each redraw after that looked like a move and was sent; whatever the other player did at that moment was undone with "Another player moved at the same moment". `undoableMana` now only reads, and `packGame` leaves an empty pool out, so an empty pool and no pool are the same game.
  - `tests/run-server.sh` takes `PORT` (`PORT=8811 bash run-server.sh tests316.js`): two sessions testing rooms on one PC at once loaded each other's page on 8799 and stopped each other's server.
  - Merged with the card library on 2026-12-25 (`christian-version` at `5074b1e`). The two met in `planPayment0`, `canDoSomething`, `playableNow` and `abUsable`. `planPayment0` keeps the library's bookkeeping for mana with a restriction (`e1sp`, `r2stars`, `v1u`) and counts the by-hand sources on top; `abUsable` uses the library's cost estimate (`OX.abEst`) and then asks for a target. The library had added two things to the old `canDoSomething` list, and they are carried over as they stood, whatever they cost: `gyMain` counts a card that something lets you cast from your graveyard this turn (`e4GyMay`), and `respondable` a card in another player's graveyard that you may play this turn (`e4GyOthers`). A target the general reader reads in its own way (`sp.ox`), or one that depends on a condition (`sp.e1c`), counts as "it has one" for `tgNone`: such a spell glows and stops the game as before.
  - Found while merging: the bot has a clock of its own (`botStep`, every 900 ms), and it moved a combat on the moment it ticked. So the beat before the damage, for people who were attacked and not asked, lasted anything between nothing and 700 ms; a test had passed by the luck of where that clock stood. `botStep` now waits for the same beat (`combatBeat`, `botBeat`). `tests315.js` has ten more checks for the beat and the two graveyard permissions (94). And `tests313.js` asked the server for the game page and read only the status of the answer: with the page three times as large (4.8 MB) the unread answer filled the connection, and the server, which answers pages and rooms one request at a time, waited on it for ten minutes with everything else behind it. The test now reads every answer to its end; a browser always does, so this was the test's doing, but it shows that one reader who stalls holds up the whole table.
  - Seen while testing, not traced: a two-tab room test can fail at its very start with "Make a deck first" (`tests41.js` and `tests178.js` each did once, and `tests41.js` once in seven runs on this page and once in seven on `christian-version` alone, so it is not from the merge). Run it again before reading anything into it.
  - **Not tested:** people at two or more computers (two tabs of one browser stand in). **Known limits:** a card in your graveyard whose way of being cast is escape, jump-start, retrace, harmonize or "you may cast this card from your graveyard" is not counted as something to do in your main phase, so with "Auto step" on and nothing else to do the game walks past it (found 2026-12-25 while merging; the card library's page does the same, it is not from the merge); a land that makes mana at a further cost (a filter land) is still not counted as by-hand mana; a spell whose only way to be cast is one the glow does not know is not seen, as before, and with a person no longer asked to block by default that also applies while they are attacked: a stop on the block step asks them every time.
- **Choosing targets: the button, taking one back, and the spell on the stack (added 2026-12-27):** tests `tests/tests317.js` (made-up cards, clicks on the table) and the two-tab room test `tests/tests318.js`; `tests110.js` presses "No target" on the button now, and `tests309.js` reads the bar's shorter words.
  - The report: "the button is not litting up while chosing targets for a spell"; a spell with a set number of targets must have them all before it goes on, and the button shows Cancel if it can be cancelled; an "up to" spell may go on at any time; and "the ability card should still be shown until it is completely resolved and should show arrows pointing to its targets". A probe showed what the screen did: while targets were chosen for a spell the button still said "Go to combat" (a press did nothing), for a trigger it was grey ("Resolving…"); nothing showed which targets were chosen already; the spell was not on the stack until it was paid for; and a trigger was gone 100 ms after its target was clicked, so no arrow was ever seen.
  - Arena, from public patch notes and guides, not from its code: the button is "Submit" while targets are chosen, blue below the maximum and orange at it (0.14, April 2019); the choice goes on by itself "once you have selected all possible targets" (1.08, May 2020); hovering a stack item shows arrows to what it targets, and the stack makes room so the targets can be seen. The sources are from 2019 to 2022; nothing newer was found.
  - The button (`tgBtn`, `tgBtnShow`, `tgBtnPress`): while a target is chosen on the table, `#nextBtn` is lit and says "✕ Cancel" when a needed target is asked and the spell or ability can still be called off, "No target ▶" or "Done: n targets ▶" when the place being asked may stay empty or when every place is filled, and "Choose a target" (lit; a press only says what to do) when one must be chosen (a trigger). The bar (`#tgBar`) no longer repeats what the button carries: it keeps "Show as list", Cancel where the button says Done, and the count ("1 of 2 chosen").
  - One session for each spell or ability (`TS`, `tsOpen`, `tsClose`, around `chooseTargets0`, which still asks one place at a time): the targets chosen stay ringed (`.tgsel`); a click on one takes it back (`TG_REDO`: the places are asked again from the first and the ones still chosen answer for themselves, `tsPre`); "Done" leaves every optional place that is left empty. With several targets and every place filled it waits for the button (`tgFull`: "Done: 2 targets ▶"), so the one chosen last can still be taken back; a click on anything else says that this is as many as it can take, so more than the card allows can never be chosen. This is where it differs from Arena on purpose: Arena goes on by itself at the full number, and the report asked that the player may still choose more or take some back before going on. It goes on by itself with one target (one click, as before) and when nothing more could have been chosen (the places that are left have no legal target).
  - The bar's place (`tgPlace`): it stood at the foot of the column and was 268 px high there, so in a window 650 px high or less it lay over the button. It now hangs under the button and what stands with it, has short words in the column (`tgHowShort`; the long ones stay outside a match and in the hints), and scrolls inside itself when the window is too low for it (1024 by 560).
  - The stack: the spell or ability being aimed is drawn on the stack at its own screen from the start (`.stkc.pend`, a dashed frame; its card in the hand fades), with an arrow to each target chosen (`drawArrows`). This is drawing only: the game is not changed and nothing is sent, so no other screen sees it before it is cast. A trigger whose target is chosen as it resolves keeps its card for `TS_BEAT` (700 ms) with its arrow before its effect happens.
  - In a room: a target asked of the player at another screen carries what their button is to say (`s: { opt, cast }` in the `tgt` question; a page without it shows Cancel or "No target" as before). Found on the way: the player who answered such a question was told "One moment: a player is choosing something" by their own click. The click now stays with the handler that took it.
  - Known limits: a bot's or another player's trigger still chooses its target and resolves in the same instant, so nobody sees its arrow (a trigger's targets are chosen as it resolves, not when it goes on the stack). A target that is not on the table (a card in a graveyard) is still asked in a list, one at a time. "Any number of target" cards that the general reader reads (`v4n`) keep their tick list. Not played by people at two computers.
- **The opening hand is seven cards (changed 2026-12-27):** tests `tests/tests319.js` (made-up cards, the real start of a game) and the three-seat room test `tests/tests330.js`; `tests/tests.js` now expects seven.
  - The report: "the players are drawing 8 cards in their opening hand when it should be 7".
  - The cause, there since the first version of the file: with three or more players `buildGame` dealt seven cards to everybody and in the same breath drew the first-turn card of whoever goes first (rule 103.8c: only in a two-player game is that draw skipped). So that player's opening-hand box said "8 cards", and a mulligan gave them eight again. Nobody else held eight.
  - Now seven for everybody. `openMulligans` notes that the first draw is owed (`G.draw1`, which holds the turn it belongs to). `firstDraw` makes it once all hands are kept and the opening-hand cards (the Leylines) are done, at the screen that acts for whoever goes first (their own in a room, the host's for a bot), and the log says "… draws for the first turn (rule 103.8c: only with two players is it skipped)". It is called at the end of `mullCheck` and from a timer of its own; the timer is what makes the card come when somebody at another screen is the last to keep. Until it has come, `autoStepTick` and `botTick` do nothing (`firstDue`): the game cannot pass for you, and a bot cannot play, before the card is there. With two players nothing changes. A game started again by Karn Liberated deals seven too (`u1Deal`) and owes the draw to whoever restarted it.
  - `takeMulligan` draws seven; it draws 7 + 1 only for a player who has already drawn for the turn (a mulligan taken by hand after the game began). A game saved by an older page, where whoever goes first already holds eight, has no `G.draw1` and is left alone.
  - A game made by `buildGame` alone, without `openMulligans`, never gets the first draw (the tests make games that way): whoever goes first holds seven there.
  - Known limits: if whoever goes first is away from a room when the hands are kept and their turn is passed for them, the card does not come afterwards. Not tried with people at two computers (two tabs of one browser stand in).
- **Profiles and one-click invite links (added 2026-11-28):**
  - Profiles: the "Profiles" section of `arcane-table.html` (`PROF`, `me()`, `profScreen`, `profEdit`, `profMenu`, `profSignOut`, `requireProfile`, `profRecord`). Stored in `localStorage['at-profiles']` as `{ list: [{ id, name, av, pin, salt, cid, deck, stats: { games, wins }, lastGid }], cur }`. No server accounts. `clientId()` returns the signed-in profile's `cid`, which is what a room seat is tied to. The PIN is a non-cryptographic hash (the page can be served over plain http, where Web Crypto is unavailable); it only keeps other people at the same computer out. Each game has `G.gid`; `profRecord` counts a finished game once.
  - Play tab: `renderSetup` leads with "Create room" and a room-code box; `renderLobby` shows the room, invite links and, on the host computer, "Get an invite link".
  - Server: `POST /tunnel/start` (host computer only, see `Test-HostRequest`) downloads `cloudflared.exe` from Cloudflare's GitHub release if missing, checks its Authenticode signature is Cloudflare's, starts a quick tunnel and returns `{ public }`. `/info` now also returns `isHost` and `hasTunnelProgram`.
  - Tested: `tests/tests9.js` (16 checks from a file, 31 through `tests/run-server.sh`, which starts a real `server.ps1` on port 8799 and creates, joins and starts a room). **Not tested: the tunnel itself** (downloading cloudflared and opening a public link), and two different computers in one room.
- **No decks by default (changed 2026-11-28, at Mike's request):** the built-in decks are no longer installed on first run. `retireStarterDecks()` (called once from Init, guarded by the `startersRemoved` key) moves any deck with a `starter` tag from `decks` to the `decksArchived` key. The Decks-tab button `#reStarters` ("Add the built-in decks") restores archived copies, or downloads fresh ones via `installStarters(true)` after a confirm. The `STARTERS` lists are still in the file. Tests: `tests/tests10.js` (runs with in-memory storage; the IndexedDB path uses the same code but was not exercised headless).
- **Commander colour identity (added 2026-11-28):** `colorIdentity(card)` uses the `ci` field that `slim()` now stores from Scryfall's `color_identity`; for cards cached before that, it reads the mana cost, the mana symbols in the rules text outside reminder text, and basic land types. Against the 426 real cards in `cache/api` that reading matched Scryfall on 421 and was never wider; the 5 misses are split and double-faced cards whose second face isn't kept, so they err towards allowing a card. `deckIdentity`, `whyNotInDeck`, `deckIssues`, `deckBlock` do the checks: adding from the Cards tab is refused, the Decks tab shows a legality box, and `startGame`, `netCreate`, lobby join / change deck and bot deck choice all refuse decks with off-colour cards. Duplicates and a count other than 100 are warnings only (Mike's own lists are short of 100). Tests: `tests/tests11.js`.
- **Keywords that are really "enters" triggers (added 2026-11-28):** Job select, Living weapon and For Mirrodin! only spell their effect out in reminder text, which the engine strips. `KEYWORD_ETB` / `keywordEtb()` in `arcane-table.html` gives each one its rules text (702.182, 702.92, 702.163) and puts it on the stack when the Equipment enters. Supporting changes: `makeTok` returns the tokens it made, the `token` step makes "it" mean the new token, and `parseSentence` reads "attach ~ to it". Other keywords with hidden effects (e.g. fabricate, afterlife, exalted, annihilator) are **not** done yet and still show nothing; add them to the same table. Tests: `tests/tests12.js`.
- **No free tapping, ability words, "for as long as" (added 2026-11-28):** with the rules on, a left-click no longer toggles tapped on a permanent that has no mana ability (it attacks in the attack step, blocks in the block step, taps lands for mana, otherwise shows a hint); right-click → Tap / untap remains for card effects and is logged "BY HAND". `trigLines` drops ability words ("Royal Guard — ", "Landfall — ", rule 207.2c) so the ability behind them is recognised. `parseSentence` reads "…gains <keywords> for as long as you control ~" (stored on the target as `kwW: [{ kw, src, p }]`, honoured by `kws()` while the source stays with that player) and "another target …". Tests: `tests/tests13.js` (uses Thancred Waters' wording typed from memory, since the card was not in `cache/api`).
- **Auras, lifelink, watcher abilities and self-play (added 2026-11-28):**
  - Attached restrictions: `attachedSays()` enforces "Enchanted/equipped creature can't attack", "can't (attack or) block" and "doesn't untap during its controller's untap step".
  - Counting bonuses: `grantClause` keeps "for each …" and `countEach()` counts "<type> you control" and "Aura / Equipment attached to it". A count it can't do adds nothing.
  - Keyword counters (lifelink, flying, first strike…) are read by `kws()`.
  - Watchers: `watchEnter()` ("Whenever a/another <thing> enters…", landfall, creature types, "with power N or greater", tokens included, "it" = what entered) and `gainedLife()` ("Whenever you gain life…", "that much / that many", "for the first time each turn"; driven by `pl.lifeSeen` in `checkState`, so lifelink and by-hand life changes both count). `spellMatches` now knows colours, so "Whenever you cast a white spell" works.
  - Self-play: `tests/soak.sh [games] [turns] [seed]` makes four bots play full games with the real cards in `cache/api` (582 at the time) and prints crashes, stuck games and the text most often left by hand. Twenty games: 0 stuck, 0 errors. Still by hand most often: conditions ("if a player lost 4 or more life this turn"), "for each" token counts, "where X is…", proliferate, sacrifice choices, copy tokens, graveyard targets, "one or more" batch triggers, "whenever you cast your second spell".
  - Tests: `tests/tests14.js`, `tests/tests15.js`.
- Online rooms exist (see `README-ONLINE.txt`).
- **Bots (added 2026-11-27):** any local seat can be Human or Bot; in an online room the seats nobody took (up to the host's table size) become bots, driven by the host's browser. Heuristic only: land per turn, most expensive affordable permanent, safe attacks or good trades, blocks. No instants, sorceries, auras or card abilities.
- Tested only against a fake Scryfall (jsdom), never live, because the build sandbox has no access to Scryfall.

---

## 3. Known problem: "Could not reach Scryfall" / "Failed to fetch"

Mike can open scryfall.com in Chrome, but the page could not reach `api.scryfall.com`. The `<img>` fallback also failed. Likely causes, most likely first:

1. **The page was running inside the Claude app's file preview**, a sandboxed frame that blocks outside network calls and images. The fix is to open the downloaded file directly (the address bar shows `file:///…`), or to serve it from localhost.
2. **The network or a browser extension blocks the API subdomain.** A work firewall, DNS filter or ad blocker can allow `scryfall.com` but block `api.scryfall.com` and/or the image server `cards.scryfall.io`.
3. Opening it on a phone, where the file can only open inside the Claude app's preview.

**Diagnostic to run first:** open `https://api.scryfall.com/cards/named?fuzzy=kediss&format=image` in a normal Chrome tab.

- If the card image loads → the page's environment is the problem (cause 1).
- If it doesn't load → the network is blocking the API (cause 2), so use the bulk-data/local approach in §5.2.

**Design response:** don't depend on live API calls from the browser at play time. Ship a **local card database** built from Scryfall's bulk data (§5.2) and serve everything from a small local server. This removes CORS, sandbox and rate-limit problems. A blocked image host is the one problem it doesn't remove, so add local image caching too.

---

## 4. Recommended architecture

Mike's primary stack is C++/Qt with Boost.Asio. The earlier decision was a **browser game**. Two viable paths:

### Option A: Web (recommended; matches the earlier decision)

```
/server   Node + TypeScript (or Bun)
  - REST: /api/cards/search, /api/cards/:id, /api/cards/named?fuzzy=, /api/decks
  - WebSocket: authoritative game state, one room per game
  - SQLite card DB built from Scryfall bulk data
  - Image proxy + disk cache: /img/:id/:face/:size → cards.scryfall.io
/client   TypeScript + Vite (React or Svelte), talks only to /server
/shared   Types: Card, CardInstance, GameState, Action, protocol messages
/tools    build-card-db.ts (download bulk data → SQLite)
```

- One machine runs the server, and other players connect over the LAN by IP. Remote play works through a tunnel or a small VPS.
- The server is authoritative. Clients send intents (actions), and the server validates them and broadcasts state.

### Option B: C++/Qt desktop

- Qt 6 (QML for the table UI), Boost.Asio or Qt WebSockets for networking, and SQLite for the card DB.
- The same server-authoritative model and the same protocol. This is a better fit if Mike wants a native app or to run it on the Toradex boards, but it means more UI work.

Either way, keep the **game engine pure and deterministic**: `(state, action) → newState`, with a seeded RNG. That makes it testable, replayable and network-safe.

---

## 5. Card data: Scryfall

### 5.1 API essentials

Base URL: `https://api.scryfall.com`. Verify the current rules at https://scryfall.com/docs/api.

- **Headers:** send `Accept: application/json` and a descriptive `User-Agent` on server-side requests. Browsers set the User-Agent themselves.
- **Rate limit:** Scryfall asks for about 50–100 ms between requests (≤10/s). On HTTP 429, back off. Cache aggressively.
- Useful endpoints:
  - `GET /cards/autocomplete?q=` → up to 20 names (search-as-you-type)
  - `GET /cards/named?fuzzy=<name>` or `?exact=` → one card. Add `&format=image&version=normal|large|png` to get the image directly.
  - `GET /cards/search?q=<query>&unique=cards|art|prints&order=edhrec|name|cmc|released|usd&dir=asc|desc` → 175 cards per page, paged with `has_more` / `next_page`. A query with no matches returns **404** with `object: "error"`.
  - `POST /cards/collection` with `{ identifiers: [{name}|{id}|{set,collector_number}] }` → up to 75 cards per request, and returns a `not_found` list.
  - `GET /bulk-data` → links to the daily bulk JSON files.
- Useful search syntax:
  - `-game:arena` → cards with no Arena printing ("cards Arena doesn't have")
  - `f:commander` → Commander-legal
  - `order:edhrec` → sort by EDHREC popularity ("most important first")
  - `t:token !"Treasure"` → token lookup
  - `!"Exact Name"` → exact-name match
- Card object fields used: `id`, `oracle_id`, `name`, `mana_cost`, `cmc`, `type_line`, `oracle_text`, `power`, `toughness`, `loyalty`, `colors`, `color_identity`, `keywords`, `legalities`, `games` (contains `"arena"` if the card is on Arena), `edhrec_rank`, `image_uris{small,normal,large,png,art_crop}`, `card_faces[]` (double-faced and split cards; images live on the faces when `image_uris` is missing), `all_parts` (related tokens), `scryfall_uri`, `set`, `collector_number`, `layout`.

### 5.2 Bulk data (preferred for the real app)

- Download the **Oracle Cards** bulk file (one entry per card) daily or weekly. Add **Default Cards** if per-printing art choices are wanted.
- Build a SQLite DB: a `cards` table plus an FTS5 index on name and oracle text, a `prints` table (for `unique=art`), and an `aliases` table (fuzzy fixes).
- Fuzzy search locally: normalize (lowercase, strip punctuation, `’`→`'`, collapse spaces), try exact, then trigram or Levenshtein.
- Images: serve through a local proxy with a disk cache (`/img/<id>/<face>/<size>.jpg`). Load each image from Scryfall once and keep it for personal use. Don't redistribute the cache.

### 5.3 Image usage rules

- Show the full card image. Don't crop out or cover the artist credit or the copyright line.
- Credit Scryfall and Wizards (see the footer text in §9).

---

## 6. Rules engine: phased plan

Scryfall gives card text, not executable abilities. Plan:

| Phase | What | Notes |
|---|---|---|
| **0** | Manual table (done in the prototype) | Players apply the rules themselves, like at a real table, for any card. |
| **1** | Turn structure + zones | Phases and steps, priority passing, untap/upkeep/draw automation, mana pool, casting from hand or the command zone with commander tax, the stack, combat (attack, block, damage), state-based actions (0 life, 21 commander damage, 10 poison, 0 toughness, legend rule, empty-library draw). |
| **2** | Keyword abilities | Flying, reach, first and double strike, trample, deathtouch, lifelink, vigilance, haste, menace, hexproof, indestructible, flash, defender, ward, partner. |
| **3** | Scripted cards | Start with every card in Mike's decks (§7). Write card scripts in a small DSL or as TS/C++ functions keyed by `oracle_id`. Anything not scripted falls back to manual resolution, so a game never gets stuck. |
| **4** | Bots | Start with a heuristic bot: play a land, cast the biggest affordable spell, attack when it's favourable. Then add a simple lookahead. Seat type `human | bot`. |

**Reference engines (open source, worth studying for rules structure and card scripting):** Forge (Java; most cards scripted, has AI) and XMage (Java; client/server, online multiplayer). Respect their licenses (GPL). Study their design, don't copy code into a differently licensed project.

---

## 7. Mike's content (keep these names exactly)

### 7.1 Custom cards

These need art. Only Nightwound's ability is known so far; collect the rest from Mike.

| Card | Known details |
|---|---|
| **Scourge** | Goes in the Y'shtola deck. (Mike also has a separate game called Scourge, about a cat wizard. Don't confuse the two.) |
| **Cryovain's Bane** | Planeswalker |
| **Nightwound** | Deals 1 damage for each creature card in that player's graveyard. Companion to Joshua. |
| **Swift Scratcher** | Cat |
| **Joshua** | Commander (with Nightwound as companion) |
| **Fanged Fighter** | Snake |

Custom card JSON format (already supported by the prototype):

```json
[{ "name": "Nightwound", "mana": "{2}{B}", "type": "Creature — ...", "text": "...",
   "pt": "3/3", "loyalty": "", "image": "<url or data: URL>", "imageKind": "art" }]
```

`imageKind`: `"art"` = the app draws a frame around the picture; `"card"` = the picture is the whole card.

### 7.2 Mike's Commander decks (lists still needed from Mike)

- **Freedom Fire**
- **Soverpain**: cats, with Kaheera as companion
- **Quantum Quandrix**: Adrix and Nev
- **Y'shtola**: with Wizard's Staff and Displacer Kitten (and the custom card Scourge)
- **Joshua** (custom commander) + **Nightwound** (custom companion)

### 7.3 Built-in deck: "Mike's Deck" (97 cards, as Mike gave them)

No commander is marked yet, and there are no basic lands (3 short of 100). Ask Mike which card is the commander. Names have been normalized with commas and straight apostrophes. Some may not be real printed cards (unverified: Sally Pride, Patriot Shield Wielder, Lightning Runner, Kid Loki, Super Speed, Lizard Blades, Avatar of Fury). Anything Scryfall can't match should become a custom card.

```
Kediss, Emberclaw Familiar
Ishai, Ojutai Dragonspeaker
Bastion Protector
Kid Loki
Sally Pride
Slash, Reptile Rampager
Dragon Turtle
Lightning Runner
Pym Particles
Zetalpa, Primal Dawn
Patriot Shield Wielder
Feather, the Redeemed
Thancred Waters
Terror of the Peaks
Leonin Shikari
Tempered Veteran
Kykar, Wind's Fury
Balmor, Battlemage Captain
Avatar of Fury
Thundering Raiju
Dragonlord Ojutai
Sigarda's Summons
Sokka, Tenacious Tactician
Esper Sentinel
Jeska, Thrice Reborn
Cait Sith, Fortune Teller
Sol Ring
Arcane Signet
Talisman of Creativity
Talisman of Progress
Commander's Sphere
Mind Stone
Fellwar Stone
Thought Vessel
Lightning Greaves
Swiftfoot Boots
Colossus Hammer
Super Speed
Aetheric Amplifier
Wizard's Staff
Sunforger
Blade of Selves
Mirror Gallery
Champion's Helm
Bloodforged Battle-Axe
Captain America's Shield
Lizard Blades
Reyav, Master Smith
Pennon Blade
Dancer's Chakrams
Cathars' Crusade
Ghostly Prison
True Conviction
Paladin Class
Commander's Insignia
Aggravated Assault
Fiery Emancipation
Propaganda
Sphere of Safety
Aetherflux Reservoir
Ajani's Anguish
Slash the Ranks
Chaos Warp
Swords to Plowshares
Path to Exile
Reforge the Soul
Rite of Replication
Chandra's Ignition
Waves of Aggression
Boros Charm
Temur Battle Rage
Deflecting Palm
Generous Gift
Flaming Fist
Obelisk of Urd
Whirlwind of Thought
Inexorable Tide
Tandem Lookout
Gisela, Blade of Goldnight
Balefire Dragon
Seachrome Coast
Dragon-Cursed Halls
Command Tower
Path of Ancestry
Mystic Monastery
Sulfur Falls
Exotic Orchard
Skycloud Expanse
Prairie Stream
Clifftop Retreat
Spirebluff Canal
Shivan Reef
Battlefield Forge
Deserted Beach
Cascade Bluffs
Vivid Creek
Vivid Crag
```

### 7.4 Built-in deck: "The Ur-Dragon (Draconic Domination)", Commander 2017 precon, 100 cards

```
Commander
1 The Ur-Dragon

Deck
1 O-Kagachi, Vengeful Kami
1 Ramos, Dragon Engine
1 Scalelord Reckoner
1 Boneyard Scourge
1 Territorial Hellkite
1 Taigam, Ojutai Master
1 Wasitora, Nekoru Queen
1 Ryusei, the Falling Star
1 Scourge of Valkas
1 Utvara Hellkite
1 Sunscorch Regent
1 Deathbringer Regent
1 Hellkite Charger
1 Tyrant's Familiar
1 Atarka, World Render
1 Bladewing the Risen
1 Broodmate Dragon
1 Crosis, the Purger
1 Dromoka, the Eternal
1 Intet, the Dreamer
1 Kolaghan, the Storm's Fury
1 Niv-Mizzet, Dracogenius
1 Ojutai, Soul of Winter
1 Scion of the Ur-Dragon
1 Silumgar, the Drifting Death
1 Spellbound Dragon
1 Teneb, the Harvester
1 Steel Hellkite
1 Orator of Ojutai
1 Dragonlord's Servant
1 Dragonspeaker Shaman
1 Savage Ventmaw
1 Fortunate Few
1 Fractured Identity
1 Crux of Fate
1 Painful Truths
1 Earthquake
1 Cultivate
1 Farseek
1 Kodama's Reach
1 Rain of Thorns
1 Fist of Suns
1 Herald's Horn
1 Mirror of the Forebears
1 Armillary Sphere
1 Commander's Sphere
1 Darksteel Ingot
1 Dreamstone Hedron
1 Lightning Greaves
1 Nihil Spellbomb
1 Sol Ring
1 Wayfarer's Bauble
1 Kindred Discovery
1 Monastery Siege
1 Palace Siege
1 Crucible of Fire
1 Dragon Tempest
1 Frontier Siege
1 Curse of Verbosity
1 Curse of Opulence
1 Curse of Bounty
1 Elemental Bond
1 Crucible of the Spirit Dragon
1 Haven of the Spirit Dragon
6 Mountain
3 Swamp
3 Forest
3 Plains
3 Island
1 Path of Ancestry
1 Arcane Sanctum
1 Command Tower
1 Crumbling Necropolis
1 Frontier Bivouac
1 Jungle Shrine
1 Mystic Monastery
1 Nomad Outpost
1 Opulent Palace
1 Sandsteppe Citadel
1 Savage Lands
1 Seaside Citadel
1 Vivid Crag
1 Vivid Creek
1 Vivid Grove
1 Vivid Marsh
1 Vivid Meadow
```

---

## 8. Data model (shared types)

```ts
type Card = {                 // one per oracle card (or custom card)
  id: string;                 // Scryfall id, or "custom-<uuid>"
  oracleId?: string;
  name: string; manaCost: string; cmc: number;
  typeLine: string; oracleText: string;
  power?: string; toughness?: string; loyalty?: string;
  colorIdentity: string[]; keywords: string[];
  faces?: CardFace[];         // double-faced, split and adventure cards
  image?: { small: string; normal: string; large: string; artCrop?: string };
  onArena: boolean; edhrecRank?: number;
  custom?: { imageKind: 'art' | 'card'; imageData?: string };
  relatedTokens?: string[];   // from all_parts
};

type DeckEntry = { cardId: string; count: number; zone: 'main' | 'commander' | 'companion' | 'side' };
type Deck = { id: string; name: string; format: 'commander' | string; entries: DeckEntry[]; builtInKey?: string };

type CardInstance = {
  uid: number; cardId: string; owner: number; controller: number;
  tapped: boolean; faceDown: boolean; transformed: boolean; token: boolean;
  counters: Record<string, number>; attachedTo?: number; summoningSick: boolean;
};

type Zone = 'library' | 'hand' | 'battlefield' | 'graveyard' | 'exile' | 'command' | 'stack';

type Player = {
  seat: number; name: string; kind: 'human' | 'bot';
  life: number; poison: number;
  commanderDamage: Record<number /*commander uid*/, number>;
  commanderTax: Record<number, number>;
  zones: Record<Zone, number[]>;     // instance uids; library index 0 = top
};

type GameState = {
  id: string; seed: number; rngState: number;
  players: Player[]; instances: Record<number, CardInstance>;
  turn: number; activeSeat: number; phase: Phase; prioritySeat: number;
  stack: StackItem[]; log: LogEntry[];
};

type Action =                               // client → server intents
  | { t: 'move'; uid: number; to: Zone; toSeat?: number; pos?: 'top' | 'bottom' }
  | { t: 'tap'; uid: number } | { t: 'draw'; n: number } | { t: 'shuffle' }
  | { t: 'life'; seat: number; delta: number } | { t: 'counter'; uid: number; kind: string; delta: number }
  | { t: 'cast'; uid: number; targets?: number[]; xValue?: number }
  | { t: 'pass' } | { t: 'attack'; attackers: { uid: number; target: number }[] }
  | { t: 'block'; blocks: { blocker: number; attacker: number }[] } | { t: 'mulligan' } | { t: 'concede' };
```

Hidden information: the server sends each client a **redacted view**. Other players' hands and every library show only card counts and backs. Face-down cards hide their identity from everyone but their controller.

---

## 9. Legal / attribution

- **Wizards of the Coast Fan Content Policy:** the app must be free (no paywall, no selling access). Show this notice in the app:
  > Unofficial Fan Content permitted under the Fan Content Policy. Not approved/endorsed by Wizards. Portions of the materials used are property of Wizards of the Coast. ©Wizards of the Coast LLC.
- Credit **Scryfall** as the card data and image source, and follow their API and image guidelines (§5.3).
- Do **not** decompile, extract from, or connect to the MTG Arena client, its data files or its servers. That breaks the Arena EULA, and it isn't needed, since Scryfall covers every card.
- Don't use Wizards logos (the Magic logo, mana-symbol branding) as the app's own branding. Use an original name and logo ("Arcane Table" is a placeholder).

---

## 10. Milestones and acceptance criteria

**M1: Card search that just works**
- [ ] Type a partial name, see suggestions within about 300 ms, and see the card image(s) on Enter.
- [ ] `Kediss Emberclaw Familiar` (no comma) shows Kediss, Emberclaw Familiar.
- [ ] Works on Mike's machine and network. Run the §3 diagnostic first.
- [ ] Works offline for any card fetched before (local DB and image cache).

**M2: Decks**
- [ ] Both built-in decks (§7.3, §7.4) load. The Ur-Dragon deck is 100 cards with its commander set. Anything unmatched in Mike's Deck is listed.
- [ ] Paste-import works with Arena, Moxfield and MTGO formats. Export round-trips.
- [ ] Custom cards can be created, given art, saved to and loaded from JSON, and added to decks.
- [ ] Commander legality check: color identity, singleton, 100 cards.

**M3: Hotseat table (port of the prototype)**
- [ ] Everything in §2.2's Play tab works, using the new engine and shared types.

**M4: Networked play**
- [ ] Host a game; 2 more players join from other machines on the LAN.
- [ ] Hidden information is enforced by the server, not the client.
- [ ] Reconnecting restores a player's view, and a game in progress survives a page refresh.

**M5: Rules (Phase 1–2 of §6)**
- [ ] Turn and phase engine, mana, casting with commander tax, the stack, combat, state-based actions, and keywords.
- [ ] Unit tests for each state-based action and keyword, plus replay tests from a fixed seed.

**M6: Bots and scripted cards (Phase 3–4)**
- [ ] Each seat can be set to Human or Bot.
- [ ] Every card in Mike's decks is scripted, or explicitly marked "manual".

---

## 11. Open questions for Mike

1. Which card is the commander of "Mike's Deck"? Which basic lands fill the last 3 slots?
2. Decklists for Freedom Fire, Soverpain, Quantum Quandrix and Y'shtola.
3. Full text, mana cost, P/T and art for the custom cards (Scourge, Cryovain's Bane, Swift Scratcher, Joshua, Fanged Fighter; plus Nightwound's cost, type and P/T).
4. Web (Option A) or C++/Qt (Option B)?
5. Result of the §3 diagnostic: does `api.scryfall.com` load on the machine you'll play on?
6. Is online play over the internet needed, or is home LAN enough?
