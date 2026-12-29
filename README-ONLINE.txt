ARCANE TABLE - PLAYING ONLINE WITH FRIENDS
==========================================

HOSTING (you)
1. Double-click "Start Arcane Table.bat". Keep the black window open while
   you play.
2. Go to the Play tab, pick your deck and press "Create room". The first time
   you are asked to make a profile (a name and a picture).
3. In the room, press "Open to online players". After a few seconds a link appears
   (https://....trycloudflare.com/...). Press Copy and send it to your friends.
4. When everyone shows up in the player list, press "Start game".

JOINING (your friends)
Friends who have Arcane Table on their own computer play with their own
profiles and decks:
1. Open the invite link in Chrome/Edge/Brave.
2. Press "Open in my Arcane Table" (the browser asks first). That starts your
   game if it isn't running, or opens the room in it if it is. A copy of the
   game that has stopped answering is closed and started again.
   This works once your game is this version or newer and has been started
   once with "Start Arcane Table.bat" (that sets up invite links).
   Or: in your own game, paste the invite link under "Got a room code or
   invite link?" on the Play tab and press "Join room".
3. Pick your deck and press "Join". Wait for the host to start.
Friends without Arcane Table press "Play here in this browser" instead, make a
profile when asked, and paste their decklist on the Decks tab the first time.
If you close the page by accident, open the same link again and sign in to the
same profile: you get your seat back.
Everyone should have the same version of the game: a player whose version is
different from the host's is marked "different version" in the room.


THE INVITE LINK
- "Open to online players" uses Cloudflare's free "quick tunnel". No account.
- The first time, the game downloads Cloudflare's tunnel program
  (cloudflared.exe, from Cloudflare's official release page on GitHub) into
  this folder, and only keeps it if Windows confirms Cloudflare signed it.
- While the black window is open, anyone who has the link can reach the game
  pages and rooms on this computer. Nothing else on the computer is shared.
  Only send the link to people you want to play with.
- The link stops working when you close the black window, and is different
  every time you start the game, so send the new one each session.
- Only the host computer can open the link; friends can't do it from their
  side. "Play online (internet link).bat" opens it straight away at start-up
  once the tunnel program is there.
- If the link says it was dropped: Cloudflare throws a quick link away after
  the computer slept or the network cut out. Press "Open to online players"
  again for a new one. The game also stops any tunnel program left over from
  an earlier run before it starts a new one (a leftover one used to write its
  "Tunnel not found" retries into the shared log and make a working new link
  look dead). Each tunnel now has a log of its own, cache/tunnel-<time>.log.


FRIENDS ON THE SAME WI-FI (no internet link needed)
Run "Allow friends on my Wi-Fi.bat" once (Windows asks for admin permission).
After that, the room shows a "Same Wi-Fi" link. Your Wi-Fi must be set to
"Private network" in Windows Settings > Network & internet > Wi-Fi > (your network).


DECKS
- The game comes with no decks. The deck list starts empty and only holds
  decks you make or import on the Decks tab ("+ New deck", then paste a list).
- You need at least one deck before you can create a room, join one, or
  start a game on this computer. The Play tab tells you if you have none.
- A profile has no usual deck until you pick one.
- Commander decks follow the colour rule: every card has to be inside the
  commander's colours (its colour identity: the mana symbols in its cost and
  in its rules text). Mark your commander with the crown button first.
  - On the Cards tab, a card outside those colours is refused.
  - A pasted decklist can still bring wrong colours in. The Decks tab then
    lists them in red, with a "Remove them" button.
  - A deck with cards outside its colours can't be used to start a game on
    this computer, and bots are never given one. In a room it can be used
    if the others agree (see ILLEGAL DECKS IN A ROOM, below).
  - The Decks tab also warns about extra copies (only basic lands may
    repeat), a card count that isn't 100, no commander marked, and illegal
    cards: custom cards, and cards Scryfall lists as banned or not legal in
    Commander. None of those stop you playing on this computer.
  - Decks set to another format (casual, modern...) are not checked.
- "+ Add the built-in decks" on the Decks tab adds the built-in Commander decks:
  one for each colour, eight in two colours and one with no colour, if you want them. Nothing is added unless you press it.
    Blue   Bruvac the Grandiloquent  (mill, with The Mindskinner)
    Red    Hawkeye, Young Avenger    (pings: a little damage to a lot of targets and
                                      ten Chandras; every point of it gets bigger)
    Green  Fynn, the Fangbearer      (deathtouch and poison)
    Black  Shirei, Shizo's Caretaker (small creatures that come back, with
                                      both Massacre Girls)
    White  Myrel, Shield of Argive   (Soldiers)
    Red-White    Feather, the Redeemed        (spells that come back to hand)
    White-Blue   Inniaz, the Gale Force       (flyers)
    Black-Green  High Perfect Morcant         (Elves and blight)
    Green-White  Sovereign Okinec Ahau        (cats, with Kaheera as companion)
    White-Black  Drana and Linvala            (Angels, 35 of them)
    Blue-Black   Runo Stromkirk // Krothuss   (sea monsters)
    Black-Red    Rakdos, Lord of Riots        (Demons)
    Black-Red    Rakdos, Lord of Riots        (huge creatures: Eldrazi with annihilator,
                                              Platinum Angel, cast for almost nothing,
                                              and cheap ones that make opponents lose life)
    Colourless   Omnath, Locus of the Void    (Eldrazi and big mana)
  If an earlier version had put Freedom Fire, The Ur-Dragon or Soverpain in
  your list, they were taken off once and set aside; the same button brings
  those back exactly as they were (a Soverpain set aside that way counts as the
  built-in one), and then offers the built-in decks.

ILLEGAL DECKS IN A ROOM
- A Commander deck is "illegal" when the Decks tab warns about it: cards
  outside the commander's colours, extra copies, custom cards, cards that are
  banned or not legal in Commander, no commander marked, or not 100 cards.
- You can still pick such a deck in a room (create, join, "Use this deck"),
  but the others have to agree. The lobby shows everyone the cards that make
  it illegal and why, with Approve and Reject buttons for each of the other
  people there. Bots don't vote, and nor does someone who has gone quiet.
- Half or more of the others rejecting means the player has to fix the deck.
  More than half approving settles it the other way. Nobody else in the room
  means nobody to ask. Votes can be changed until the deck is replaced.
- The host can't start the game while a deck is waiting for votes or was
  rejected; the lobby says whose.
- "Fix my deck…" opens a screen like the Decks tab on a COPY of the deck:
  replace, add or remove cards (Quick add, Import, the Cards tab, the + and −
  buttons all work on the copy). A bar at the top says what is still wrong;
  "Use this deck in the room" works once it is legal. Cancel drops the copy.
- The copy is only for that room's game. Your saved deck is not changed, and
  nothing of the copy is saved. Back in the lobby after a game, your saved
  deck is put back, so an illegal one is voted on again.
- Scryfall's word on banned cards is asked once for cards an earlier version
  saved without it (when you open the Decks tab, pick a deck, or join), so it
  needs the internet that one time.

PROFILES, SIGN IN AND SIGN OUT
- Your profile is at the top right of the page: a name, a picture, an
  optional PIN, your usual deck, and your record (wins and games).
- Click it for Edit profile, Switch profile and Sign out. Signed out, the
  button says "Sign in" and shows everyone who has a profile on this computer.
- Several people can each have a profile on one computer. A PIN keeps the
  others out of yours. It is a lock for family and friends, not real security.
- Profiles are saved in this browser only. Nothing is sent to a server, so
  there is no password to recover, and a profile made on one computer does
  not exist on another. Clearing the browser's site data deletes them.
- Decks are shared by everyone on the same computer; they are not per profile.
- A finished game counts on your record if you were signed in and had a seat.
- Signing out or switching profile takes you out of the room you are in.


BOTS
- In the room, the host adds a bot with "Add bot" and picks which of the host's
  decks it plays in the "Bot's deck" list ("a random deck of mine" is one of
  the choices). Each bot takes a seat (the room holds 8) and has a Remove
  button until the game starts. No bot, no empty seats: only the people there
  and the bots you added play. Bots stay in the room when the game ends.
- The host's browser moves the bots, so they stop if the host closes the page.
- When a bot attacks you, pick your blockers and press "Deal combat damage".
- Bots play lands and permanents, attack and block, and cast the instants,
  sorceries and auras the game fully understands (see below).
- Playing on one computer: on the New game screen, set each seat to Human or Bot.

THE CARDS TAB
- "Advanced search…" opens a form like Gatherer's: card name, rules text,
  type, subtype, colour (exactly these, these and maybe more, or only from
  these; optionally by colour identity), mana cost, rarity, set code,
  artist, flavour text and format.
- Card name and rules text each have a dropdown: all of these words, any of
  these words, or exact (exactly this name / this exact phrase).
- Type and Subtype: click in the box to see the types there are, or start
  typing to narrow the list. Enter (or a click) adds the word as a tag and
  the box is ready for the next one; the × on a tag, or Backspace, removes
  it. The dropdown beside the box says how tags combine: "and" finds cards
  with all of them (Cat + Angel = Cat Angels), "or" finds cards with any of
  them (Cat + Dog = every Cat and every Dog). Enter in an empty box searches.
- Mana value, power and toughness are each one bar with two sliders: drag
  them to set the lowest and highest; the whole bar means any, and the top
  end means "16 or more".
- The search it will run is shown as you fill the form in. It remembers
  what you entered until you press Clear.
- Custom cards are here now: open "Custom cards" above the results to make,
  edit, load or save them. "+" adds one to the deck at "Click adds to".
- The format box says "Commander" (it still means legal in Commander).
- Results come in pages of 1,000 cards. Arrows at the left and right edge
  of the results go to the previous and next page. A page is only fetched
  when you open it, and pages you have seen are kept.
- "Sort by" is on the right, beside "Click adds to". The "Not on Arena" box
  and "Fetch top" are gone: searches now include cards that are on Arena.

BUILDING A DECK: QUICK ADD
- On the Decks tab, the search box above the list is "Quick add". Start
  typing a card name (two letters or more) and matching cards appear under
  it as you type. Names that start with what you typed come first.
- Arrow keys move the highlight, Enter adds the highlighted card, or click
  one. The box empties and keeps the cursor, ready for the next card.
- The highlighted suggestion shows its full card at the side. Hover over
  another suggestion, or use the arrow keys, to see that one instead.
- Cards this computer already knows show at once, with cost and type, also
  with no internet. Other cards come from the Scryfall card search.
- Import and Export are two buttons beside the Quick add box. Import opens
  a window to paste a decklist (Add to deck, or Replace deck). Export shows
  the deck as text, to copy or save as a file.
- Categories: drag any card in the list onto another category to move it
  there. "＋ Category" makes your own (Ramp, Removal, …). The ✕ beside a
  category name removes it; its cards stay in the deck. Dropping a card on
  Commander makes it a commander. Categories are only for sorting the list.
- Art and version: right-click a card in the deck list (or in the Cards tab)
  and choose "Change art / version…". A window shows every printing of
  that card, newest first, with its set, number and year (promo, borderless
  and similar versions say so). Click one and the deck line uses that
  picture: in the deck list, the hover view and in a game, also for friends
  in your room. In the Cards tab the version you pick replaces that card in
  the list, so clicking it adds that version. The box at the top filters by
  set, year or number. Custom cards have only the one picture. The version
  list comes from Scryfall, so it needs the internet.
- In a Commander deck a card outside the commander's colours is refused,
  with the reason. Shift+Enter (or Shift+click) adds it anyway.

MANA AND TRIGGERS
- Every spell says what it cost and what was tapped for it: in the log, on the
  stack ("paid ..."), and as a pop-up when a bot or another player casts.
- Next to each name, "N/M untapped" counts that player's lands and mana rocks.
- Pain lands and talismans deal their 1 damage when tapped for coloured mana.
- Simple triggered abilities happen by themselves: draw cards, gain or lose
  life, damage to each opponent, +1/+1 counters, pumps, plain creature tokens,
  prowess. This covers "whenever ... casts a spell" (Esper Sentinel, Rhystic
  Study), "when this enters", "whenever this attacks", "whenever this deals
  combat damage to a player", and upkeep / end step / start of combat.
- "Unless that player pays": a person is asked; a bot pays whenever it has
  untapped mana left, and the log says which it did.
- Anything more complicated is written in the log as "Trigger - card (owner)"
  for you to do by hand.
- Abilities that watch for other things happen by themselves too:
  "whenever a creature enters" (Soul Warden, Cathars' Crusade), landfall,
  "whenever a Cat you control enters", "whenever you gain life" (Ajani's
  Pridemate; lifelink counts), and "whenever you cast a white spell".
  Tokens entering count.
- Proliferate (Inexorable Tide and others): a box lists everything that has
  counters, including planeswalkers and poisoned players. Your own good
  counters and opponents' bad ones start ticked; change the ticks and press OK.
- Lands that enter tapped do so by themselves. "Unless" lands are checked for
  you (two or more opponents, two or more basic lands, other lands, "a Swamp
  or a Mountain"). Pay-2-life lands ask you. A condition the game does not
  know enters tapped with a note; right-click the land to untap it if needed.
- "Costs {N} less to cast" is taken off for you (Avatar of Fury, "Dragon
  spells you cast cost {2} less", "for each creature on the battlefield").
  The log line for the cast shows what came off and why.
- Chat: the "Chat" button in the bottom right corner of the Play tab. In a
  room, everyone sees the messages, in the lobby and during the game. A red
  number on the button shows unread messages. Without a room the messages
  stay on your own screen.
- Nothing is tapped, given counters or moved by hand. Right-clicking a
  permanent only offers its abilities. If a card says to do something the
  game cannot do by itself, tick "Allow changes by hand" in the side panel:
  the by-hand tools come back and each use is written in the log as BY HAND.

PLAYING TOGETHER
- Your own picture: click your name (top right) → Change profile → "Use my
  own picture". Any photo works; it is cropped to a small circle. It shows
  in the room lobby, at your seat and next to your chat messages.
- A green dot next to a name means that player's screen is open; grey means
  nothing has been heard from them for over a minute.
- "Mike joined the room" / "left the room" pops up with a soft chime.
- What someone says in the chat also pops up as a speech bubble at their seat.
- Right-click any card on the table → "Point at this": it lights up on
  everyone's screen with your name.
- A chime plays when it becomes your turn, when you get priority online, and
  when a chat message arrives. Untick "Sounds" in the side panel to stop it.

MORE CARDS THE GAME NOW PLAYS BY ITSELF
- Cards you may play from somewhere else wait next to your hand with an
  orange edge and a label: cards exiled with "you may play it this turn"
  (or "until the end of your next turn"), and the top card of your library
  when a permanent lets you look at it or play it (Courser of Kruphix,
  Future Sight, Vizier of the Menagerie). Double-click to play, as from hand.
- Crucible of Worlds: right-click a land in your graveyard, "Play this land".
- Extra costs are asked for as you cast: "As an additional cost, sacrifice
  a creature / discard a card / pay 2 life" (Village Rites, Fling, Thrill of
  Possibility). Fling uses the sacrificed creature's power.
- Cascade, Torrential Gearhulk: the free spell is found and cast for you.
- Triggers that now go on the stack by themselves: a creature you control
  deals combat damage to a player (Coastal Piracy, Swords), equipped creature
  dies (Skullclamp), you or an opponent discards, a player loses life
  (Exquisite Blood), your draw step, your first main phase, one or more
  creatures enter, playing a card from exile. "Only once each turn" is kept.
- Also read now: Brainstorm, Ephemerate / Cloudshift, Windfall, Splendid
  Reclamation, Goblin Guide, adapt, bolster, the Enduring cycle (comes back
  as an enchantment), "look at the top three, put them back in any order".
- Always-on effects: Hardened Scales / Branching Evolution (more counters),
  Boon Reflection (double life), Vedalken Orrery (flash for everything),
  Grand Abolisher (no spells on its controller's turn), Authority of the
  Consuls (enter tapped), "spells you control can't be countered",
  Vanquisher's Banner (chosen type), Caged Sun (chosen colour), changeling,
  affinity for artifacts, improvise.
- Still by hand: Class levels, copying spells, changing targets, evoke,
  extort, dash, Bolas's Citadel paying life, sacrificing for mana (altars).

TRIGGERS: WHAT THE GAME NOTICES, AND HOW THAT IS CHECKED
Every Commander-legal card (about 32,650) was read and each "When…",
"Whenever…" and "At the beginning…" ability checked against the game:
- For about 87 in 100 triggers (95 in 100 on the 3,000 most-played cards)
  the game notices the moment itself and puts the ability on the stack.
- For about 41 in 100 (55 in 100 on the most-played cards) it then also
  carries out the whole effect. For the rest it shows the ability on the
  stack and says in the log what to do by hand.
- The others the game cannot see (about 960 different wordings, nearly all
  on one or two cards each: "whenever you fully unlock a Room", "whenever
  an opponent activates an ability", "enchanted player is attacked"...).
NO TRIGGER IS LOST, THOUGH:
- When a permanent with such an ability arrives, the log says "Watch this
  one yourself" with its text.
- Right-click any permanent: every triggered ability it has is listed as
  "Trigger now". Pressing it puts the ability on the stack, and the game
  carries out as much of the effect as it understands. Use it for the
  ones the game cannot see, or whenever you think it missed one.
Also new: committing a crime, "becomes the target of a spell or ability",
"searches their library", noncombat damage to an opponent, the monarch
(crown by the life total, a card each end step, taken by combat damage),
Class levels (one at a time), the Ring tempting you, energy and experience
counters, bounce lands, "that player draws an additional card", and "look
at the top five cards, you may take a creature card, the rest go to the
bottom".
Moments the game notices since the first check:
- this permanent leaves the battlefield; a creature or token you control
  leaves; "this or another creature dies" (Blood Artist); "when enchanted
  creature dies"; an artifact is put into a graveyard from the battlefield;
  "dies or is put into exile"; a token's own "when this dies"
- a creature is dealt damage (this one, a Dinosaur you control, the
  enchanted one); equipped creature deals combat damage (Umezawa's Jitte)
- "whenever you attack", "…with two or more creatures", "one or more
  Dragons you control attack", a creature attacks you or a planeswalker
- this creature blocks or becomes blocked; the triggers resolve, then the
  game goes on to combat damage by itself
- you sacrifice a permanent, a Clue, a Food, a Treasure; you create a
  token; an opponent plays a land; cards leave your graveyard; you cycle
- +1/+1 counters are put on a creature
- this becomes tapped (by attacking or by its own ability) or untapped
- "when you cast this spell"; spells "with mana value 5 or greater",
  "during your turn", "from anywhere other than your hand"
- an opponent discards a land card or a creature card (Waste Not)
- the end step, your second main phase, the upkeep of whoever controls
  the enchanted creature, "enters untapped"
- a land tapped by hand makes the extra mana from Wild Growth, Utopia
  Sprawl, Mana Flare or Nirkana Revenant. When the game pays a cost for you
  it does not count that extra mana: tap such a land yourself first.
- a legend named by the start of its name ("When Loran enters") and two
  triggers sharing one effect ("When this enters and whenever you cast…")
To run the check again: in the tests folder, "bash trig-audit.sh". The
first run downloads the card list from Scryfall (about 25 MB).

EVERY CARD, REALLY PLAYED (THE BRUTE-FORCE TEST)
"bash brute.sh" in the tests folder plays each of those cards in a small
game of its own: it is cast (or played, if a land) and resolved, taken
through every step of a turn, its mana and other abilities are used, things
happen around it (cards drawn and discarded, life gained and lost, another
spell, a land, a token, creatures dying, a sacrifice), it attacks, it
blocks, two turns go by, it leaves the battlefield, and the table is drawn.
The test lists every card that causes an error, never finishes, or leaves
the game with a broken number. It takes a few minutes.
- Last run: 32,652 cards, no errors, nothing stuck, no broken numbers.
  About 175 instants and sorceries were not cast because the test table had
  nothing they could target.
- This shows that no card breaks the game. It does not show that each card
  does what its text says: for that see the numbers above.
- "bash brute.sh 0 500" does only cards 0-499. To look at a few cards
  closely, with their text and the game log:
  ONLY="Talon%20of%20Pain|Blood%20Artist" bash brute.sh 0 1
  then read brute-res.txt in the temp folder (arcane-table-tests).


THE TABLE
- The table is split in two: your own board is always the whole bottom, and
  your opponents share the top. It looks the same whether you have one
  opponent or seven.
- Normally each opponent gets an equal share of the top. Point at an
  opponent and their board grows to take most of the top, with the others
  shown as name tabs (name and life) at the sides. Point at a name tab to
  switch to that player. Move the mouse away and it goes back.
- The change is smooth: the share of the top glides to its new size, the
  board fades as it narrows and the name tab fades in.
- On an opponent's turn their board is the big one, unless you are pointing
  at someone else.
- Dragging a card over a name tab opens that board so you can drop on it.
- The Draw, Shuffle, Mulligan and similar buttons on each board are hidden
  unless "Allow changes by hand" is ticked. Clicking the library draws a card
  only with that box ticked too: the game draws your cards in your draw step
  and by what cards say.
- During a match the Cards, Decks, Play and Rules tabs are put away. They
  come back when the game is won or lost, or when you end it from the
  game menu.
- When that button is not yours to press it turns grey and tells you what
  is happening instead: whose step it is ("Ana · Attacking"), or who has
  priority while something is on the stack.
- There is one button on the table, at the right: it takes you to the next
  step ("Go to combat", "Deal combat damage", "Pass the turn" and so on),
  with the turn and step in small print above it. When you attack, the
  choice of who to attack appears beside it.
- Everything else is in the game menu behind the small ☰ under that
  button: the steps of the turn, End turn, whose hand is showing (Hide
  hand, show another player's hand), the settings, dice and tokens, the
  log and End game. ✕ or Esc closes it.
- The right-hand side of the table is a column of its own: the stack at
  the top, the button under it. Cards on the boards and in your hand no
  longer lie under either of them.
- Under the turn and step, above the button, is a small track of the
  steps (Up, Dr, M1, Atk, Blk, Dmg, M2, End). The step the game is in is
  filled in: gold on your turn, blue on someone else's. Click a step to
  put a stop there (a line under it), click again to take it away; see
  "Stops" further down.
- The game menu is in sections: the turn, its steps and End turn at the
  top, then "How the game runs", "Table tools", "This screen", "The game"
  and the log. The menu ends above the Chat button, so nothing in it is
  ever under that button.
- During a match the bar at the top of the page is one slim line, which
  gives the table more height.
- Your life total is at the bottom middle, where the hand is (the hand
  covers it when it comes up). Poison, commander damage and floating mana
  show beside it only when you have any. The row with your name, mana and
  hand count is gone; it returns with "Allow changes by hand".
- Opponents show their life and hand the way you see your own, turned
  around: a curve of card backs (one for each card they hold) hanging in
  from the top, and a round life total with their name just inside it.
  The player whose turn it is has a gold ring.
- An opponent's board is yours turned around, with the cards still the
  right way up: name and life at their far edge, lands at the back,
  creatures towards the middle, piles on the other side.
- Attacking: in the attack step click your creature, then click the
  player or planeswalker it attacks (anywhere on that player's side
  counts). With only one thing to attack, the creature goes straight in.
  Click an attacking creature again to take it back; Esc lets go.
- All attack (like Arena): in the attack step an "All attack" button sends
  in every creature that can attack at once, at the player you pick when
  there is more than one. The creatures that can attack glow orange; a
  creature that is summoning sick shows "Zzz" and does not glow. A limit
  like "no more than one creature can attack you" is kept.
- Identical permanents pile up on the table: tokens, basic lands,
  two of the same card, in the same state (tapped, counters, summoning sick,
  attacking...) and with nothing attached. A pile shows a count (x5) and
  every card in it can still be clicked, dragged or right-clicked on its
  own; a card that attacks or taps leaves the pile.
- Clicking a permanent that has a mana ability and another ability asks
  which one to use (a manland: tap for mana, or turn it into a creature).
- Shield counters work (Family's Favor and the like): a permanent with one
  that would be dealt damage, by a spell, a fight or combat, or would be
  destroyed, loses a shield counter instead and nothing else happens (no
  damage, no lifelink, no deathtouch). Blockers hitting it together use up
  just one counter. "Remove a shield counter from it. If you do, draw a
  card." is done by the game: no counter, no card.
- Clicking never untaps anything, as in Arena. A tapped land stays tapped
  until your untap step. If you tapped the wrong one, press Z or the "Undo
  mana" button: it takes back the last tap whose mana is not spent yet.
- Combat looks more like Arena. A creature you choose to attack leans and
  steps forward but is not tapped yet; it taps when you press "Attack with
  N" (a creature with vigilance only steps forward). Blockers step forward
  to meet their attacker. When damage is dealt, each creature lunges at
  what it hits, one after another, with a flash and the damage number.
- One red arrow for each group of attackers shows who that group attacks.
  It ends at that player's life total (at the name tab of an opponent who
  is tucked away) and is drawn again when the window changes size.
- Steps where there is nothing you could do are skipped by themselves, as
  in Arena and practically at once: with nothing to play, use or attack with, the game walks on
  and passes the turn. "Skip steps where I can't do anything" in the game
  menu turns this off. A card with cycling or flashback that you cannot
  pay for, an Aura with nothing to enchant, a Treasure with nothing to
  spend its mana on: none of these keeps the game waiting in your main
  phase any more.
- When you are attacked you are asked to block only if you have a creature
  that could block one of the attackers (untapped, and not shut out by
  flying and the like), and to pass before damage only if you have
  something you could cast or use. With neither, the combat goes on by
  itself, as in Arena, after a short beat so that you see what is coming.
  The attacking player is not kept waiting either: once the blocks are
  in and nobody could do anything, the damage is dealt without a press.
  If you want to be asked every time, set a stop on the block step (click
  "Block" on the step track during another player's turn).
- The hand is only redrawn when a card in it changes, so it no longer
  twitches as the steps pass.
- Cards on the battlefield are as big as there is room for. "Card size"
  in the game menu sets the largest they get. A board that would not fit
  at that size makes its cards smaller until it does, down to half size;
  after that the cards in a row overlap (point at one to bring it to the
  front); only when even that is not enough does the board scroll.
  Opponents' cards are as big as yours when their share of the top has
  the room.
- Rows of cards are centred. Nothing on a board runs under a life total,
  the hand or the piles, in a small window too, and creatures that step
  forward to attack or block stay inside their own board.
- In a narrow window the cards in your hand are a little smaller, so a
  full hand still fans out beside the column at the right. On very small
  cards the Flip button of a two-sided card shows only its sign (⟳).
- With one opponent their life total stands beside their hand and their
  piles sit in the corner, so their cards get more room. An opponent's
  piles are small, with name and count written on each ("Graveyard (11)");
  in a narrow share only the count shows, and pointing at a pile says
  which it is.
- The hand comes up when the mouse reaches the cards at the bottom and
  stays up while the mouse is anywhere over the raised hand.
- Lands and mana rocks of the same name are kept in one pile with a count
  (×3); tapped ones form their own pile.
- There is no command zone pile on the table. Your commander waits at the
  right end of your hand; an opponent's shows face up at the left end of their
  hand of card backs.
- Your library, graveyard and exile are in your lower left
  corner beside the hand (the hand goes over them). An opponent's are in
  the upper right corner of their side.
- The hand is only the cards, held in a curve like a real hand. The card
  under the mouse straightens and lifts. The battlefield runs all the way
  to the bottom underneath it.
- The hand lies over the bottom of the table and tucks itself away: about
  a third of the front card shows (the cards at the ends a little less)
  until you put the mouse on it. Then it slides
  up over the battlefield. Move away and it slides back down.
- The table is one surface, not separate boxes: thin lines mark the sides.
- Poison counters are given by the cards themselves (infect, toxic,
  "gets a poison counter", proliferate). The count shows beside a player's
  life once they have any; ten and they lose. The − and + buttons for life
  and poison only show when "Allow changes by hand" is ticked.

YOUR HAND
- Your hand is a fanned row of bigger cards along the bottom. With few
  cards they sit side by side; with more they overlap so the whole hand
  fits without scrolling.
- Point at a card and the cards after it slide aside, so that card shows
  in full. The large preview still appears in the corner as well.
- The opening hand (Keep / Mulligan) is the same kind of row, and hovering
  a card there now shows the large preview too.
- Piles of overlapping cards on the table (the command zone) slide aside
  the same way.

CHAT AND VOICE
- Text chat is part of the room, so it reaches everyone who is in the
  room, also over the internet invite link.
- Voice chat: open Chat and press "🎤 Join voice". The browser asks to use
  your microphone. Everyone in the room who also joins can hear each
  other. "Mute" switches your microphone off without leaving; "Leave
  voice" hangs up. The chat panel shows who is in the call.
- The sound goes straight from one player's browser to the other's, not
  through this server. The room only carries the call set-up.
- Browsers only allow the microphone on a secure page. That means the
  internet invite link (https) or the host's own computer. Friends who
  join over Wi-Fi with a plain http://192.168… address can chat by text
  but their browser will refuse the microphone.
- To find each other across the internet the browsers ask a public
  address-finder (Google's and Cloudflare's STUN servers). On some strict
  networks two players may still fail to connect; text chat keeps working.

LIKE ARENA
- Cards you can play right now glow light blue in your hand; permanents with
  an ability you can use glow gold.
- Arrows: gold from a spell on the stack to its target, red from an attacker
  to the player it attacks, blue from a blocker to what it blocks.
- New game: you see your opening hand with Keep and Mulligan. The game waits
  until every person has kept. With 3 or more players the first is free.
- Scry and surveil show each card with two buttons (keep on top / bottom or
  graveyard).
- Tapped a land by mistake? Click it again before you spend the mana.
- Turn timer (online rooms): there is no fixed turn clock. A player who
  takes a long time over one decision (about 45 seconds) gets the rope: a
  burning fuse across the screen that lasts 30 seconds. When it burns out
  one of that player's timeouts (⌛) is used and the rope starts again. With
  no timeouts left the game moves on for them: they pass, stop blocking, or
  their turn ends. Everyone starts with one timeout and earns one more
  every third turn of their own, up to three. A player whose time runs out
  three times in a row counts as away, and the game passes for them at
  once until they do something. The host's screen keeps the time and the
  host can untick "Turn timer" (it was called "Arena timer").
- The game now does by itself: "you may pay {2}. If you do…", "you may
  sacrifice a land. If you do…", "if you control…/Otherwise…", "where X is
  the number of…", "for each…", "sacrifices a creature of their choice",
  cards from the graveyard, "exile until this leaves the battlefield",
  "your second spell each turn", "choose two" on a permanent, and Propaganda
  (you pay when you declare the attacker, or it can't attack that player).
- Bots mulligan bad hands, trade and double-block, push when you are low,
  hold creatures back when they are, use planeswalkers and abilities, and say
  a few friendly things in the chat. Online bots are called Ember, Glim,
  Flicker, Wisp, Pip, Mote and Zap.
- More abilities that happen by themselves: "whenever a Dragon you control
  attacks", "whenever equipped creature attacks", "enters or attacks",
  "whenever you / an opponent draws a card", "your second card each turn",
  "whenever another creature you control dies", "one or more Cats die",
  "this or another Cat enters", "when this Equipment enters", exalted.
- "As this enters, choose a creature type" asks you (it suggests your most
  common type) and remembers it; Herald's Horn then makes that type cheaper
  and checks your top card at upkeep. "Choose Khans or Dragons" asks too.
- Also done for you now: a token copy of target creature, "look at the top
  three, one into your hand", "reveal until a creature card", an additional
  combat phase, "untap all creatures that attacked", protection from a colour
  you choose, Terror of the Peaks, "each player discards their hand, then
  draws seven", "destroy all creatures except commanders", "doesn't untap
  during its controller's next untap step".
- Smothering Tithe asks the opponent to pay {2}. Trygon Predator only offers
  the hit player's artifacts and enchantments. Kemba, Ruxa, Avenger of
  Zendikar's landfall, Hydra's Growth and Forgotten Ancient (you choose where
  the counters go) work by themselves.
- Bonuses for a group work: "Other Cats you control get +1/+1", "Commander
  creatures you control…", "Equipped creatures you control…", "Creatures you
  control with no abilities…", and "has hexproof as long as it's untapped".
- "If you control a commander, you may cast this spell without paying its
  mana cost" asks you and casts it free. "Choose one… you may choose both
  instead" lets you pick both when you control a commander.
- Goad: the creature has to attack, and not the player who goaded it if it
  can attack someone else. Investigate, "can't be blocked this turn",
  "sacrifice a creature", "double target creature's power" and "exile target
  card from a graveyard" are done for you.
- Vehicles: right-click → Crew. Eternalize / Embalm: right-click the card in
  your graveyard.
- Token doublers double, "can't be countered" spells can't be countered, and
  "no more than one creature can attack you" is enforced.
- Chat has one-click emotes. When a game ends a summary card shows the winner
  and everyone's final life; it never blocks the table.

AURAS AND EQUIPMENT
- Casting an Aura asks which creature it goes on, and it arrives attached.
  It goes to the graveyard if that creature leaves.
- What the Aura or Equipment says about its creature is applied: +N/+N,
  keywords such as lifelink or trample, "+1/+1 for each enchantment you
  control", "can't attack or block" (Pacifism), "doesn't untap".
- A keyword counter (a lifelink counter, a flying counter) gives that keyword.
- Clicking a creature does not tap it. Creatures tap by attacking or by
  paying for an ability (right-click). If a card effect taps something,
  right-click it and choose Tap / untap.

SPELLS, TARGETS AND THE STACK (plays like Arena)
- Casting a spell asks for its targets first. Hexproof, shroud and protection
  are respected, and ward adds its cost. No legal target = it can't be cast.
- While you choose a target, everything you may choose has a thin gold
  ring: cards, life totals, and the name tab of an opponent who is tucked
  away (click the tab to choose that player). The rest of the table is
  dimmed. Only the card under the mouse and the one you chose glow.
  The bar that asks stands in the column at the right, above the Chat
  button, where it covers no card and no life total (it used to lie over
  the life total of the opponent in the middle).
  The bar says in plain words what is wanted, for example "choose any
  target (a creature, planeswalker, battle or player)".
- When a spell resolves the game does what the card says: destroy, exile,
  bounce, counter, damage, draw, discard, mill, gain or lose life, tokens,
  +1/+1 counters, pumps, tap/untap, searching for lands or tutoring, fight,
  gaining control. Parts it can't read are written in the log as "do this
  part by hand", and the rest still happens.
- Triggered abilities ("when this enters", "whenever this attacks", "when
  this dies"...) go on the stack like in the real game.
- Triggers that happen at the same moment go on the stack in turn order:
  first those of the player whose turn it is, then the other players' as
  they sit. So the turn player's happen last. If two or more different
  ones are yours, you are asked which happens first: a small window lists
  them, the one at the top happens first. Drag a line to its place or use
  the arrows, then press Done. The same ability several times is one line
  ("×3"). Nobody can pass or cast until you have chosen; the others see
  "(your name): ordering triggers" on their grey button. "Don't ask me
  again" in that window, or unticking "Ask the order of my triggers" in
  the game menu, leaves them in the order the game found them. Bots are
  never asked. In a room each player is asked on their own screen, and
  the turn timer counts for it too.
- Priority: after anything goes on the stack, every other player gets a
  chance to respond. If you have nothing you could cast or use, you pass by
  yourself. If you do, press "Pass priority" or respond. When everyone has
  passed, the top item resolves. Untick "Auto-pass when I can't respond" to
  always be asked. "Resolve now" and "Counter" are still there, by hand.
- "Nothing you could cast or use" is the same test as the glow on your
  cards. The game stops for you when you hold something you could really
  cast now: also for another cost (pay life, a free cost), with a cost
  reducer, with flash given by a permanent, a commander with flash, a
  card with cycling, or flashback in your graveyard. Mana alone never
  stops it: not a mana rock or a mana creature, and not a Treasure or a
  Signet either, unless its mana would pay for something you hold. A
  spell or an ability that needs a target is not something you could cast
  while there is nothing to aim it at (a counterspell with nothing it
  may counter, "destroy target creature" on an empty table): it does not
  glow and it does not stop the game.
- Other players get a say before a step ends, also with nothing on the
  stack. To keep a game of four moving you are only stopped where it
  matters: in another player's end step, and before combat damage is
  dealt, when you have something you could cast or use. The player whose
  turn it is sees "Waiting for (your name)" until you pass or act; what
  you cast goes on the stack and is answered as usual. Untick "Stop on
  others' turns when I can act" in the game menu and you are only asked
  when something is on the stack. Bots are never asked.
- Stops: in the game menu, under the steps of the turn, are "Stops on my
  turn" and "Stops on others' turns". A stop on your own turn means the
  game never skips that step for you. A stop on others' turns means you
  are asked before that step ends on every other player's turn, even
  with nothing you could do. The step track by the button sets the same
  stops. They are remembered between games, and in a room they travel
  with your seat.
- When it is not your moment to act, playing a card or using an ability
  is refused with a line that says why ("Ana has priority. Wait until
  they have passed") instead of just happening. Mana abilities are never
  refused. "Allow changes by hand" switches this check off.
- The stack is shown at the top of the column at the right as cards: the one that
  resolves next is in front, older ones peek out to its left. Under it you
  see what it targets and who has priority, and under that the buttons:
  "Pass priority", "Resolve now" and "Counter". Hover a card to see it big.
- Abilities: right-click a permanent for its "cost: effect" abilities, Equip
  and planeswalker loyalty abilities (one per turn, main phase only).
  Right-click a card in hand for Cycling, or "Cast for a different cost"
  (cost reductions, evoke and so on). Right-click a card in your graveyard
  for Flashback. Kicker and convoke are asked about when you cast.
- "Choose one" spells ask which mode you want.
- Turns now have Upkeep and Draw steps. The game walks through them by
  itself, even when you hold an instant; it stops only if something triggers
  from drawing a card. Tick "Stop at upkeep + draw" if you want to act there anyway.
- You can't move to the next step while something is on the stack.
- Attack button: planeswalkers can be attacked. An attacker with two or more
  blockers asks how to split its damage.
- Bots cast removal, burn, card draw, ramp and auras when the game fully
  understands the card, and equip their equipment. They don't respond on
  other players' turns and don't use modal or X spells.

YOUR COMMANDER
- Your commander is shown at the front of your hand with a purple-blue glow,
  like in Arena. Double-click it (or drag it onto your battlefield) to cast
  it. It is still in the command zone: it is not a card in your hand, so it
  never counts towards the 7-card hand size and is never discarded.
- When it dies, is exiled, or goes to a hand or a library, you are asked
  whether it goes back to the command zone instead: "Command zone" or "Leave
  it in your graveyard" (or exile, hand, library). Whatever you pick, a "tax +2"
  tag shows how much more it costs each time it is cast from the command zone.
  A bot always puts its commander back. Cards you move yourself (right-click,
  dragging) are not asked about.
- It is also in the COMMAND slot at the left of your battlefield.

YOUR COMPANION
- A companion is not a commander. Mark it with the knight button next to the crown
  on the Decks tab (a pasted list's "Companion" heading does it too). It is not one of
  the 100 cards, and it has to be in your commander's colours.
- In the game it waits outside the game, not in the command zone: at the end of your
  hand, with a teal glow. Once per game, in your own main phase while the stack is
  empty, double-click it (or right-click it) to pay {3} and put it into your hand.
- From then on it is an ordinary card. If it dies it goes to the graveyard and does not
  come back for {3}: a companion comes into the game only once.
- Everyone can see it: it stands above an opponent's hand on the table.
- A bot does the same with spare mana: it pays {3} once what is left could also cast it.
- Decks made before this, with the companion marked with the crown, are put right
  when the page loads (a card that says "Companion —" next to another commander).

RULEBOOK AND RULES THE GAME ENFORCES
- The "Rules" tab is the official Magic Comprehensive Rules (effective
  November 6, 2026), searchable by word or rule number. It lives in
  magic-rules.html next to the game.
- Right-click a card > "Oracle text & rulings" now has a "Rulebook:" row with
  a button for each keyword on the card (Trample, Ward, Scry...).
- Start of game: with 3 or more players everyone draws on their first turn
  and the first mulligan is free. With 2 players, whoever goes first skips
  their first draw.
- One land a turn, or more with cards like Exploration.
- You can't end your turn with more than 7 cards in hand: discard first.
- Legend rule: two legendary permanents with the same name make you choose
  one to keep (Mirror Gallery switches this off).
- Blocking: fear, intimidate, islandwalk and the other landwalks, and
  protection are checked. Protection also prevents combat damage.
- An Aura goes to the graveyard when its creature leaves. +1/+1 and -1/-1
  counters cancel out. A stun counter keeps a permanent tapped once.
- Damage to a planeswalker (right-click > Deal damage) removes loyalty.
- When a player loses, their cards leave the game and anything they had
  taken goes back to its owner.
- Using an effect on an opponent's permanent warns you if it has hexproof,
  shroud, ward or protection.
- Log lines quote the rule number, so you can look it up in the Rules tab.

GOOD TO KNOW
- Up to 8 players per room (people and bots together).
- With 2 or more players the game shows one table: your board fills the bottom
  and your opponents share the top, each with their name, life total and hand
  of card backs. Point at an opponent, or wait for their turn, and their board
  grows. Hover a card to see it large. A game for one player shows that
  player's whole board.
- The rules engine runs turn steps, mana, casting costs, targets, the stack,
  priority and combat, and carries out the card text it can read (keywords
  and effects come from each card's Oracle text).
- You control only your own seat: your cards, your life, your turn. On another
  player's permanent the right-click menu offers only what your own spell could
  do to it (damage, -1/-1 counter, tap, destroy, exile, bounce), and the log
  says who did it. Only the player whose turn it is can end it or move it
  to the next step: nobody else can, not even the host. On one shared
  screen that means the player whose hand is showing.
- Spells have to be paid for. A tapped land stays tapped until your next turn,
  "Untap all" is off during a game, dragging a card into play costs the same as
  double-clicking it, and a spell you can't afford is refused. For card effects
  that put something into play for free, right-click the card and choose
  "Battlefield without paying"; the log records it.
- Anyone can switch the rules engine off at the table to play fully by hand.
- Right-click a card > "Oracle text & rulings (Gatherer)" looks the card up on
  Wizards' Gatherer through the host's server.
- Hands and libraries are hidden on screen. It's a game between friends, not
  cheat-proof: someone who knows browser developer tools could peek.
- If two people act at the exact same moment, one of them gets a message to redo
  their last move.
