# How the second reader (OX) works, and how to teach it more

Arcane Table is one HTML page that plays Magic: The Gathering (Commander) with real cards. The game must carry out **every card by itself, correctly**.
Nothing may be left to the players "by hand". A card that is *read* but then silently does nothing, or does something slightly different from its text, is
just as much a bug as a card that is not read. An unread line is honest: the game tells the players it cannot do it. **So never make a line count as read
unless the game really carries it out.** If you cannot do a line completely and correctly, leave it unread and list it in your notes.

The page has its own older reader (effectProgram / parseSentence / runProgram, staticRead, TRIG …). It covers most cards and must not change its
answers. OX is a second, compositional reader that is asked **only when the older one leaves something undone**. You extend OX (and, where needed, the page).

## Where you work
* Only inside ox-src/ext/<your name>/ (the name is in your task; below $AG). **Never edit any other file of the repository**: other people are working at the same
  time from the same core files. Do not run git commands that change anything (no add, commit, stash, checkout, reset). Do not edit arcane-table.html (it is generated).
* Temporary files go to <work>/$AG/ (see where.json → work), never into the repository.
* Your files (each is optional):
  * grammar.js: more wordings; pasted inside the reader after x1.js (you can use every name of p1–p4 and x1: V, S, CX, QX, NX, PX, rx, NP, PP, FILT, COND, QTY, seq, E, EX, engX …)
  * runtime.js: how they are carried out; pasted inside the reader after x4.js (names of p5, p6, x2, x4: A, doit, objs, refsOf, seatsOf, num, cond, ask, say, moveTo, statics …). New actions: A.name = async (X, n) => {…}. EXP.name = … hands a function to the page as OX.name
  * page.js: code of the page itself (outside the reader), pasted after it
  * hooks.js: module.exports = [[old, new], …] exact edits of the page (old must occur exactly once). Keep old as short as uniqueness allows and add a call instead of rewriting code: others hook the same functions, and all edits are applied one after another
  * patch.js: module.exports = [['p4', old, new], …] exact edits of the core reader files. Only when a rule cannot do it; keep them tiny
  * scenes/*.js: your scene tests (below). They stay in the project as the proof.
  * NOTES.md: at the end: what you did, what is still unread and why, anything the person merging should know
* Wrap your own top-level names so that they cannot clash with others': prefix them with your $AG name in lower case (e.g. const t1Foo = …), or put everything in a { … } block.
* The code style of the page: compact, plain comments that say what a player would see. Texts the players see are plain English.

## The tool:  cd ox-src; AG=<name> node ox.js <command>
Run "node ox.js" for the list. It rebuilds the page by itself when a file changed (core + only your ext part), into <work>/$AG/page.html.
* read "sentence" …  how a text is read (tree)        * line "always-on line" …       * card "Name" …  text + which lines are not done yet
* play "Card" ["words"]  carries out that card's effects on a full table and shows log and changes (TRACE=1: each step)
* list file.json  the same for a list [[card, rank, text], …]; shows exceptions and effects that changed nothing
* cov file.json  how many effects of a list can be read; the most frequent unread sentences
* audit <q>  the library audit: sum | culprit | top-T--200 | top-S?-200 | top-Gp-200 | top-K?-99 | top-Ac-200 | name-Card_One~Card_Two | has-some_words
* scene file.js  a scene with real cards through the real turn code (cast, attack, block, turns …), see scene.js for the helpers (S.table, S.cast, S.act, S.attack, S.to, S.turn, S.settle, S.say, S.ok, S.eq, S.at, S.byHand …) and scenes/basics.js for an example
* grep "regex", fn name …  look things up in the built page (about 20,000 lines)
JOBS=5 is the default number of processes; do not raise it, the machine is shared. Runs go through the shell; the path has a space in it, so quote it.

## How a text is read (p1–p4, x1)
Patterns are written as strings through rx('…'), never as regex literals of rules text inside the reader: the page scans its own source for regex literals to decide which
lines "some code" handles, so a stray literal like /^whenever .../i makes cards count as done that are not.
* p1: NUM, QTY (amounts), PP (players → { p: 'you' | 'target' | 'that' | 'opps' | 'all' | 'one' | 'ctrl' | 'own' … }), FILT (a description of objects → { h: { alts }, mods, z, zw }), NP (objects → { q: 'target' | 'choose' | 'all' | 'self' | 'it' | 'those' | 'that' | 'tag' | 'way' | 'rest' | 'pick' | 'top' | 'host' … })
* p2: CMP, COND (conditions → { c: … }), DUR, DEST, CTRS, KWS, PTS, TO; the pattern language: V('verb', 'put {O} {Z}', e => node): words must stand there; {O} objects, {P} player, {N} number, {Q} amount, {C} condition, {F} filter, {D} duration, {Z} destination, {K} keywords, {R} counters, {T} to-whom, {M} +1/+1, {W} whose, {B} comparison, {S} a whole sentence, {A} any words; a second one of a kind is {O2}; [x] optional, (a|b) one of, <name:regex> remembered
* p3/x1: the rules for verbs. x1 has S (a whole sentence), CX (a condition), QX (an amount), NX (objects), PX (players)
* p4: SEQ (a sentence → node), TEXTN (a whole effect: sentences that belong together, "If you do", "Otherwise", "instead", modes), LINK (numbers the targets)
* A plain sentence the older reader knows is handed to it: { a: 'eng', prog } or { a: 'engO', o, prog } (done to the objects o names); see E, EX, engQ, engX in p3/x1
Results are remembered (memo): never write on a node you got from a reader, copy it (clone / {...n}).

## How it is carried out (p5, p6, x2)
runProgram meets { op: 'ox', l: [nodes] } and calls exec; doit(X, node) runs A[node.a]. X is the state of one resolution: X.me (controller), X.by (who acts now), X.src (uid of the source), X.thatP ("that player"),
X.it / X.those (what was spoken of last), X.tags.{exiled, destroyed, sacrificed, created, chosen, …} ("exiled this way"), X.snap[uid] (how an object last looked), X.pile / X.taken ("the rest"), X.did (did the last thing happen: "if you do"), X.n (how many), X.x (X).
Questions go through ask.* (yes, cards, option, number, order, player …) with the seat that answers; bots answer by themselves. Never call confirmBox and the like directly from an action: with ask.* a person at another computer can be asked too.
The page: G (game), G.players[p].z.{battlefield, hand, library, graveyard, exile, stack, command} = lists of instances x = { uid, card, tapped, counters, … }; findInst(uid) → { x, p, zone }; moveInst(uid, toP, zone, pos); toGrave(x); draw(p, n); putCounters; pt(x, p); kws(x, p); typeOf(x); isCreature(x); linesOf(x) (its text now, line by line); turnKey(); pushAbility(x, p, text, { kind: 'trig', ctx }) puts a triggered ability on the stack; G.seq++ after a change that caches must notice; render() draws and checks the state.
Things kept on instances must be plain data (the game is saved and sent as JSON). A key named card or base that holds a card is packed on saving. leaveBattlefield(x) forgets a fixed list of fields: a field you add that must end when the permanent leaves has to be added there.

## Lines that are true all the time (x4)
Z('pattern', e => ({ k: 'kind', … })) teaches one wording; conditions ("As long as …", "During your turn, …", "… as long as …") are taken off by the reader and end up in .if. lineSt(line) reads a line. OX.statics('kind') → [{ x, p, zone, s }]: every such line at work now whose
conditions hold (kept until G.seq changes). OX.stX(e) gives the X with which to use fit(X, filter, ref), cond, num, seatsOf. The page then has to ask: add a hook at the place where the game decides the matter (cost of a spell, may this be cast, may this attack, damage about to be dealt …).
A line that lineSt can read counts as done (staticRead), so add the wording and its effect together. Lines the older reader already carries out never reach statics(), so nothing is done twice. (Lines the older reader does *partly*, status 'part' / "Gp" in the audit, are not used by statics() unless EXP.partOK is set: that part belongs to the person whose task says so.)

## How to work
1. Look at your slice (<work>/$AG/slice*.json), sorted by popularity. Group it by mechanism; write general rules, not one rule per card, but do write the single-card rule when a card is one of a kind. The aim is the whole slice.
2. For each batch: grammar → node ox.js read; runtime → node ox.js play / list; then a scene with real cards for every new mechanism, checking the actual result (life, zones, counters, who chose what), including the case where it must NOT happen (the condition is false, the target is gone, an opponent's permanent).
3. Read the results as a rules expert would: compare with the printed text word by word (whose choice? up to? each? may? until when? "instead"? last known information? a token copy's exceptions?). The full-table play shows log + changes: read them, do not only count.
4. No regressions: AG=<name> node ox.js list <work>/ok-sample.json must keep giving no EXC / STUCK / CRASH and no more "NOTHING CHANGED" than before (it is a sample of effects that work today), and node ox.js audit sum must not lose cards.
5. Bots and people both have to be able to do it: no dead ends when nothing can be chosen, no endless loops, no question to a bot.
6. Rules knowledge: use the current Comprehensive Rules. If you are unsure how a card works, its reminder text and wording decide.
Keep going until the slice is done, or what is left needs a whole mechanic that does not exist in the page and serves only a handful of cards; list those in NOTES.md with the reason. Do not stop at the easy half.
