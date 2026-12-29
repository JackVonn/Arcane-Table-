# Second stage: check that the cards really work, and repair what does not

Arcane Table is one HTML page that plays Magic: The Gathering (Commander) with real cards. Goal: **every card is carried out by the game itself, correctly**. Nothing may be left to the
players "by hand". A card that is read but silently does nothing, or does something other than its text, is just as bad as an unread one. An unread line is honest (the game tells the
players so): never make a line count as read unless the game really does it. The first stage taught the page nearly every wording; all of that is in `base.html` (4.4 MB: old engine + the
new reader "OX", about 31,000 lines). How the reader is built (patterns V, S, CX, QX, NX, PX, Z; state X; actions A; ask.*): read `../ox-src/GUIDE.md` first, from "How a text is read" on.

## Where you work
* Only in `ox2/ext/<your name>/` ($AG). **Never edit base.html or any other file of the repository**, never run git commands that change anything. Temporary files: `<work>/$AG/` (where.json → work).
* Your files, each optional:
  * `fix.js`: `module.exports = [[old, new, why], …]` exact edits of the page; each old text must occur exactly once in base.html. Reader code included. Keep old and new as short as you can: others edit the same page, and all edits are laid on it one after another at the end. Regex literals of rules text inside the reader part must be written rx('…') (the page scans its own source for regex literals to decide which lines some code handles)
  * `grammar.js`: more wordings, inside the reader after everything else. `runtime.js`: how they are carried out (inside the reader); always-on lines (Z patterns) go here too, Z does not exist yet where grammar.js is read. `page.js`: code of the page itself
  * `scenes/*.js`: a check with real cards for everything you repair or add. They stay as the proof. `NOTES.md`: what you did, what is left and why. Keep it up to date as you go
* Prefix your own names with your $AG name, or put them in a { … } block (names inside a block are not visible to others).
* A text is read by one part at a time: first by the part that owns it, then by each part in turn (r1, e1, e2, e3, e4, s3, s1, s2, t1, then yours), and by all together when none can. So your new wordings are only asked for texts nobody reads. If another part already reads a text but wrongly, repair that reading with fix.js, or take the text over: `OXR.own('the whole text as prog shows it', …)` in your grammar.js.
* `FAULTS.md` is shared: one line for every fault with a general cause ("ability copies: 'that ability' was never looked up. r2"). Look there before you repair something general; add your line (append only: `echo "…" >> FAULTS.md`) when you start on one, so that nobody does it twice.

## The tool:  cd ox2; AG=<name> node ox.js <command>      (quote the path, it has a space; JOBS=2, the machine is shared)
* `see "Card" "Card" …` or `see names.json 0 25`: plays whole cards on a full table: cast, each ability, attack, a turn round with many events (life, draws, spells, creatures dying …), death. Prints the text, every question (?), log line and change (Δ). FULL=1 shows all of it
* `prog "Card"` or `prog "a text"`: how each effect is read, and by which part. `read`, `line` (always-on lines), `card` (what is unread), `grep`, `fn name` as before
* `scene file.js`: a scene with real cards through the real turn code. `scenes [words]`: all scene files (5,700 checks that pass today, and yours). Run it after every general repair and at the end: nothing may be lost
* `audit name-Card_One~Card_Two`, `audit has-some_words`, `audit sum` (about 5 minutes; must not lose cards: 32,185 of 32,640 fully read at the start)

## Scenes in short (more in scene.js; ox2/scenes has hundreds of examples)
`S.table({ 0: { battlefield: ['Hill Giant', ['Serra Angel', { tapped: true, counters: { '+1/+1': 2 } }]], hand: [], graveyard: [], library: [], exile: [] }, 1: {…} })` seats 0, 1, 2 (you are 0);
`S.say('P1', 'yes', 'Hill Giant', 3, ['A', 'B'])` answers for the questions to come (a list ticks several); `await S.play('Card')` (cast and resolve), `S.cast` (leaves it on the stack), `S.act('Card', 'words of the ability' or index)`,
`S.attack([['Card', 1]], [['Blocker', 'Card']], { stop: 'block' })`, `S.turn(1, 'main1')`, `S.to('end')`, `S.kill('Card')`, `await S.settle()`, `S.x('Card', seat, zone)`, `S.at('Card')` ("P0 battlefield 3/3"), `S.zone('hand', 0)`, `S.life(1)`, `S.kw('Card')`, `S.said(/…/)`, `S.byHand()`, `S.eq(name, got, wanted)`, `S.ok(name, true)`.
A trigger with a target asks for the target first, then "you may", then which card. X is asked first for spells. A single choice is made by itself (do not answer it). After setting .att, counters or life by hand do `G.seq++; checkState();`. S.mana = false turns the free mana off. dir "scenes" of the first stage: ../ox-src/ext/*/NOTES.md lists more.
A changed card needs a new card id (readings are remembered by id). Things kept on instances must be plain data (the game is saved and sent as JSON).

## How to check a card
Read the printed text word by word and compare it with what `see` shows, as a rules expert would:
* who does it, who chooses, who is hit (you, each opponent, that player, defending player, any player)? how many, and is the number right? is "may" asked, "up to" optional, "each", "another", "nontoken", "other" kept?
* is the condition kept (when it is false nothing may happen; "if you do", "otherwise", "instead", "only once each turn", "during your turn")? how long does it last, and does it end?
* is anything asked twice, done twice, or done although nobody was asked? is a trigger missing, or set off by the wrong thing? does "by hand" or "Not done by the game" appear? is an extra cost or "can't" really kept? do always-on lines change what they should (Δ after the cast), and stop when the card leaves?
* the full table does not meet every condition (a tribe, a morph, ten permanents, combat with blockers, an opponent casting a spell). When `see` cannot show a part of the card, write a scene where it must happen, and one where it must not. "nothing" after a trigger that should have happened is a reason to look, not to go on.
* a fault found on one card usually sits in a wording or a mechanism that many cards share: repair it there, and try three or four other cards with the same words.
Do not trust that a card works because it is fully read. Do not report a card as working if you have not seen it work.

## Rules of repair
Find the cause before you change anything. No special case for one card where a general rule is meant. Bots and people both have to be able to do it: no dead ends when nothing can be chosen, no endless loops; every question goes through ask.* (or the page's own pick… functions), so that bots answer by themselves. Current Comprehensive Rules. Texts the players see are plain English.
