
  /* ---------- More ways to say things ---------- S = a whole sentence, CX = a condition, QX = an amount, NX = objects, PX = players */
  const S = (tpl, fn) => { for (const t of [].concat(tpl)) { const w = t.match(new RegExp('^[a-z~]+', 'i')); V('s:' + (w && t[w[0].length] !== '|' ? w[0].toLowerCase() : '*'), t, fn); } }, CX = (tpl, fn) => V('c:*', tpl, fn), QX = (tpl, fn) => V('q:*', tpl, fn), NX = (tpl, fn) => V('n:*', tpl, fn), PX = (tpl, fn) => V('p:*', tpl, fn);
  const ORD = { second: 2, third: 3, fourth: 4, fifth: 5, sixth: 6, seventh: 7, eighth: 8, ninth: 9, tenth: 10 };
  // the same sentence with a number where it says X, worked out as it is carried out
  const engX = memo(s => { const a = engC(s.replace(rx('\\bX\\b', 'g'), '3')), b = a && engC(s.replace(rx('\\bX\\b', 'g'), '1')); return a && b && a.T.length === b.T.length ? a : null; });
  const EXT = (sent, o) => { const p = engX(sent); return p && p.T.length === (o ? 1 : 0) ? { a: 'engT', sent, o } : null; };

  // sentences about what came before
  S('if {P} search(es)? (your|their|that player\'s|its) library this way, (they )?(then )?shuffles?', () => ({ a: 'shufS' }));
  S(['each player who searched their library this way shuffles', 'each opponent who searched their library this way shuffles', 'each player who searched a library this way shuffles', 'each player who does shuffles', 'then (those players|they) shuffle'], () => ({ a: 'shufS' }));
  S(['the damage can\'t be prevented', 'that damage can\'t be prevented', 'this damage can\'t be prevented', 'damage dealt this way can\'t be prevented'], () => ({ a: 'post', k: 'np' }));
  S(['excess damage is dealt to that (creature|permanent)\'s controller instead', 'excess damage is dealt to its controller instead'], () => ({ a: 'post', k: 'xs' }));
  S(['a creature destroyed this way can\'t be regenerated', 'creatures destroyed this way can\'t be regenerated', '(it|they|that creature|those creatures|that permanent) can\'t be regenerated[ this turn]'], () => ({ a: 'noRegen' }));
  S(['spend this mana only {A}', 'this mana can\'t be spent {A}'], (e, s) => ({ a: 'post', k: 'only', v: s }));
  S(['mana of any type can be spent to cast (a spell|spells|cards) this way', '(you|they) may spend mana as though it were mana of any (color|type) to cast (it|them|that spell|those spells|a spell|spells) this way'], () => ({ a: 'anymana' }));
  S(['if {O} would die this turn, exile (it|them|that creature) instead', 'if {O} would be put into a graveyard this turn, exile (it|them) instead'], e => ({ a: 'dieEx', o: e.O }));
  S(['if a creature dealt damage this way would die this turn, exile it instead', 'if (a|any) (creature|permanent|creature or planeswalker) dealt damage this way would die this turn, exile it instead', 'if a creature dealt damage by ~ this turn would die, exile it instead'], () => ({ a: 'dieEx', o: { q: 'way', v: 'dealt' } }));
  S(['if {O} would leave the battlefield, exile (it|them) instead of putting (it|them) anywhere else'], e => ({ a: 'flagO', o: e.O, k: 'exLeave', v: 1 }));
  S(['if (it|that card) doesn\'t have suspend, it gains suspend', 'if (it|that card) doesn\'t have suspend, it gains suspend.*'], () => ({ a: 'suspend', o: { q: 'those' } }));
  S(['each (card|of them|of those cards) (that doesn\'t have|without) suspend gains suspend', 'those cards gain suspend', '(it|they|that card) gains? suspend'], () => ({ a: 'suspend', o: { q: 'those' } }));
  S(['(it|they|that card|those cards) becomes? plotted'], () => ({ a: 'flagO', o: { q: 'those' }, k: 'plotted', v: 'turn' }));
  S(['{O} (is|are) {A} in addition to (its|their) other {A2}'], (e, s) => (e.O.q === 'self' && e.O.pr ? null : E('Target permanent becomes ' + e.A + ' in addition to its other ' + e.A2 + '.', e.O) || E('Target creature becomes ' + e.A + ' in addition to its other ' + e.A2 + '.', e.O) || EXT('Target permanent becomes ' + e.A + ' in addition to its other ' + e.A2, e.O)));
  S('{O} (is|are) (still|no longer) {A}', () => ({ a: 'nop' }));
  S(['{O} fight each other', '{O} fights each other'], e => ({ a: 'fight', s: e.O }));
  S(['{O} can\'t be blocked (this turn|until end of turn) <x:(?:except )?by .+>'], e => canLine(e.O, "can't be blocked " + e.x, 'eot'));
  S(["{O} <c:can't|doesn't|don't|must|can> {A} {D}", "{D}, {O} <c:can't|doesn't|don't|must|can> {A}"], e => canLine(e.O, (e.c === "don't" ? "doesn't" : e.c) + ' ' + e.A, e.D));
  S(['{O} <v:attacks?|blocks?> {A} if able {D}', '{O} <v:attacks?|blocks?> {A} {D} if able', '{D}, {O} <v:attacks?|blocks?> {A} if able'], e => canLine(e.O, (rx('^a').test(e.v) ? 'attacks ' : 'blocks ') + e.A + ' if able', e.D));
  const lineOK = memo(line => { try { const c = { id: 'oxl-' + strHash(line), name: 'x', mana: '', cmc: 1, col: '', type: 'Creature — Human', text: line, pt: '1/1', loy: '' }; return !unreadLines(c, trigLines(c)).length; } catch (e) { return false; } });
  const canLine = (o, what, dur) => { if (!dur || !o || o.q === 'choose' && !o.f) return null; const w = what.replace(rx('\\bthem\\b', 'g'), 'it').replace(rx('\\btheir\\b', 'g'), 'its').replace(rx('\\btheirs\\b', 'g'), 'its'), l1 = 'This creature ' + w + '.', l2 = 'This permanent ' + w + '.'; for (const l of [l1, l2]) if (lineOK(l)) return { a: 'pump', s: o, m: null, kw: { kw: [], ab: [l] }, dur }; return null; };

  // piles and "one … the other …"
  NX(['one pile', 'that pile', 'the chosen pile', 'the first pile', 'a pile of (your|their) choice', 'one of (those|the|them) piles', 'one of those piles'], () => ({ q: 'pile', c: 1 }));
  NX(['the other pile', 'the (second|remaining) pile', 'each pile not chosen', 'the pile not chosen'], () => ({ q: 'pile', c: 0 }));
  S(['{P} chooses? (one of (those|the|them)( two)? piles|one pile|one of those piles|a pile|one of the piles)'], e => ({ a: 'by', p: e.P, s: { a: 'pickPile' } }));
  S(['choose (one of (those|the|them)( two)? piles|one pile|a pile)'], () => ({ a: 'pickPile' }));
  V('put return exile', ['<v:put|return|exile> <n:one|two|three> {Z} and the (other|rest|others) {Z2}', '<v:put> <n:one|two|three> {Z}, <m:one|two> {Z2}, and the (other|rest) {Z3}'], e => { const pk = n => ({ q: 'pick', from: { q: 'those' }, lo: num1(n), hi: num1(n) }); return e.m ? seq({ a: 'move', o: pk(e.n), to: e.Z }, { a: 'move', o: { q: 'pick', from: { q: 'rest' }, lo: num1(e.m), hi: num1(e.m) }, to: e.Z2 }, { a: 'move', o: { q: 'rest' }, to: e.Z3 }) : seq({ a: 'move', o: pk(e.n), to: e.Z }, { a: 'move', o: { q: 'rest' }, to: e.Z2 }); });
  V('put', ['put <n:one|two|three> of them {Z} and the (other|rest|others) {Z2}'], e => seq({ a: 'move', o: { q: 'pick', from: { q: 'those' }, lo: num1(e.n), hi: num1(e.n) }, to: e.Z }, { a: 'move', o: { q: 'rest' }, to: e.Z2 }));
  // "…from it": a card out of the hand (or the cards) just shown
  NX(['<n:an?|one|two|three|up to one|up to two|any number of|x> {F} from (it|there|among them|that hand|among those cards|the revealed hand)'], e => { const w = e.n.replace('up to ', ''), up = rx('^up to').test(e.n); if (!e.F.h.card && !e.F.h.spell) return null; const n = w === 'any number of' ? 99 : NUM(w); return { q: 'pick', from: { q: 'pile0' }, f: { ...e.F, z: 'card' }, lo: up || n === 99 ? 0 : n, hi: n }; });
  NX(['the cards (from|in) {W} hands?', 'all (the )?cards (from|in) {W} hands?', 'all cards in {W} hands?', '{W} hands?'], e => (e.W ? allCards('hand', e.W) : null));
  NX(['{W} graveyards?', 'all cards (from|in) {W} graveyards?', 'all graveyards', 'each graveyard', 'every graveyard', 'all cards (from|in) all graveyards'], e => allCards('graveyard', e.W || { p: 'all' }));
  NX(['{W} library', 'all cards (from|in) {W} library'], e => allCards('library', e.W));
  NX(['<b:~|it|that card|this card|them|those cards|that creature|that permanent> from {W} (graveyard|hand|library)', '<b:~|it|that card|this card|them|those cards> from exile'], e => NP(e.b));
  NX(['that (permanent|creature|planeswalker|creature or planeswalker) or player', 'that player or (permanent|planeswalker|creature)', 'the chosen (permanent|creature) or player', 'that target'], () => ({ q: 'tg0' }));
  NX(['{O} it\'s blocking', '{O} ~ is blocking', '{O} (that )?this creature is blocking', '{O} blocked by ~', '{O} it blocks'], e => (e.O.f ? { ...e.O, f: { ...e.O.f, mods: [...e.O.f.mods, { m: 'blkBy', o: { q: 'self' } }] } } : null));
  SUF.push(["without (?:an? |any )?(?:([a-z0-9+/-]+) )?counters? on (?:it|them)$", m => [{ m: 'ctr', kind: (m[1] || '').toLowerCase(), not: 1, n: 1 }]]);
  SUF.push(["(?:from|in) (your|their|that player's|its owner's) (?:hand (?:and/or|or|and) graveyard|graveyard (?:and/or|or|and) hand)$", m => [{ m: 'zone', z: 'hand|graveyard', w: POSS(m[1]) }]]);
  SUF.push(["(?:from|in) (your|their|that player's) (?:hand (?:and/or|or|and) library|library (?:and/or|or|and) hand)$", m => [{ m: 'zone', z: 'hand|library', w: POSS(m[1]) }]]);
  SUF.push(["(?:from|in) (your|their|that player's) (?:library (?:and/or|or|and) graveyard|graveyard (?:and/or|or|and) library)$", m => [{ m: 'zone', z: 'library|graveyard', w: POSS(m[1]) }]]);
  SUF.push(["(?:from|in) (?:exile|a graveyard) (?:or|and/or) (?:from |in )?(?:exile|a graveyard)$", () => [{ m: 'zone', z: 'graveyard|exile', w: { p: 'all' } }]]);
  SUF.push(["with (?:a |an |one or more )?(?:([a-z0-9+/-]+) )?counters? (?:on it )?(?:in exile|on it in exile)$", m => [{ m: 'zone', z: 'exile' }, { m: 'ctr', kind: (m[1] || '').toLowerCase(), n: 1 }]]);
  for (const u of SUF.slice(-6).flatMap(([re, fn]) => re.split('$|^').map(alt => { const pat = alt.replace(rx('^\\^'), '').replace(rx('\\$$'), ''); const plain = pat.match(rx('^[a-z ]{4,}(?= |$)')); return { key: plain ? plain[0].trim().toLowerCase() : '', cut: new RegExp('^(.*?)(?:\\s+|, |^)(' + pat + ')$', 'i'), re: new RegExp('^(?:' + pat + ')$', 'i'), fn }; }))) SUFX.push(u);

  // amounts
  QX('two times {Q}', e => ({ q: 'mul', a: e.Q, k: 2 })); QX('{Q} times {Q2}', e => ({ q: 'times', a: e.Q, b: e.Q2 }));
  QX(['{Q} plus {Q2}'], e => ({ q: 'add', a: e.Q, b: e.Q2 })); QX(['{Q} minus {Q2}'], e => ({ q: 'sub', a: e.Q, b: e.Q2 }));
  QX(['the (amount of )?life (you|they|that player) (gained|lost)', 'the amount of life gained'], (e, s) => ({ q: rx('lost').test(s) ? 'lost' : 'gained' }));
  QX(['the number of times this ability has resolved this turn'], () => ({ q: 'nth' }));
  QX(['the number of <w:flips> (you|they) (won|win)', 'the number of (heads|coins that came up heads)'], () => ({ q: 'that' }));
  QX(['the number of <w:[a-z -]+?> counters {P} (has|have)'], e => ({ q: 'plC', kind: e.w.replace(' ', ''), who: e.P }));
  QX(['the total number of cards in all players\' hands'], () => ({ q: 'handX', opp: false, sum: true }));
  QX(['the number of cards put into {W} hand this way', 'the number of cards {P} put into (their|your) hand this way'], () => ({ q: 'that' }));

  // conditions
  CX(['this is the <n:first|second|third|fourth|fifth|sixth|seventh|tenth> time this ability has resolved this turn', "it's the <n:first|second|third|fourth|fifth|sixth|seventh|tenth> time[ this ability has resolved this turn]"], e => ({ c: 'nth', n: e.n === 'first' ? 1 : ORD[e.n] }));
  CX(['(it|that creature|that permanent) was <d:.+>'], e => { const d = isDesc(e.d); return d ? { c: 'is', o: { q: 'it' }, t: d.t, not: d.neg ? 1 : 0 } : null; });
  CX(["(it|that creature|that permanent) wasn't <d:.+>"], e => { const d = isDesc(e.d); return d ? { c: 'is', o: { q: 'it' }, t: d.t, not: d.neg ? 0 : 1 } : null; });
  CX(['any of (those cards|them) remain exiled', 'that card (is still|remains) exiled', 'it(\'s still| remains| is still) exiled', '(one or more|any) of those cards (are|remain) exiled'], () => ({ c: 'zoneAny', z: 'exile' }));
  CX(['(it|that creature|that permanent) had (one or more )?counters on it', '(it|that creature) had a counter on it'], () => ({ c: 'ctr', o: { q: 'it' }, kind: '', op: '>=', n: 1 }));
  CX(['{O} (would be|is) destroyed this way', '{O} was destroyed this way', '{O} dies this way', '{O} died this way'], e => ({ c: 'wayO', o: e.O, v: 'destroyed', not: 0 }));
  CX(['{P} (wins?|won) the (clash|flip|vote)'], () => ({ c: 'flip', win: true })); CX(['{P} (loses?|lost) the (clash|flip)', "{P} (don't|didn't|doesn't) win the (clash|flip)"], () => ({ c: 'flip', win: false }));
  CX(['the clash is won'], () => ({ c: 'flip', win: true }));
  CX(['you\'ve completed a dungeon', 'you have completed a dungeon'], () => ({ c: 'cmp', a: { q: 'dun', who: { p: 'you' } }, op: '>=', n: 1 })); CX(["you haven't completed <d:.+>"], e => ({ c: 'cmp', a: { q: 'dun', who: { p: 'you' }, d: e.d }, op: '==', n: 0 }));
  CX(['you have the initiative'], () => ({ c: 'init' }));
  CX(['{P} (has|have) {N} or more <k:[a-z]+> counters'], e => ({ c: 'cmp', a: { q: 'plC', kind: e.k, who: e.P }, op: '>=', n: e.N }));

  // players
  PX(['{O}\'s controllers?'], e => ({ p: 'ctrlO', o: e.O })); PX(['{O}\'s owners?'], e => ({ p: 'ownO', o: e.O }));
  PX(['each player who (searched|did)( .+)? this way', 'each player who does', 'each opponent who does'], () => ({ p: 'didP' })); PX(["each player who doesn't", "each opponent who doesn't", "each player who didn't"], () => ({ p: 'didntP' }));

  // what a player does
  V('double', ['double {W} life total'], e => ({ a: 'by', p: e.W.p === 'that' ? { p: 'by' } : e.W, s: { a: 'life', n: { q: 'life', who: { p: 'by' } }, sg: 1 } }));
  V('roll', ['roll a d<d:\\d+> and add {Q}', 'roll {N} d<d:\\d+> and add {Q}', 'roll a d<d:\\d+> and add {Q} to the (result|roll)', 'roll a d<d:\\d+>[,] adding {Q}'], e => ({ a: 'roll', d: +e.d, n: e.N != null ? e.N : 1, add: e.Q }));
  V('roll', ['roll a d<d:\\d+> and subtract {Q}'], e => ({ a: 'roll', d: +e.d, n: 1, add: { q: 'neg', a: e.Q } }));
  V('copy', ['copy {O} and (may )?choose (a )?new targets? for (the|that|those) cop(y|ies)', 'copy {O}\\. (you|they) may choose new targets for the copy'], e => ({ a: 'copy', o: e.O, n: 1 }));
  V('copy', ['copy {O} <n:twice|three times|four times|{N} times>', 'copy {O} an additional time'], e => ({ a: 'copy', o: e.O, n: e.n ? { twice: 2, 'three times': 3, 'four times': 4 }[e.n] || 1 : 1 }));
  V('pay', ['pay any amount of \\{E\\}'], () => ({ a: 'pay', any: 'energy' })); V('pay', ['pay one or more \\{E\\}'], () => ({ a: 'pay', any: 'energy', min: 1 })); V('pay', ['pay (an amount of )?\\{E\\} equal to {Q}', 'pay an amount of \\{E\\} equal to {Q}', 'pay {N} \\{E\\}'], e => ({ a: 'pay', en: e.N != null ? e.N : e.Q }));
  V('pay', ['pay (one or more|any amount of) life'], () => ({ a: 'pay', any: 'life' })); V('pay', ['pay half {W} life, rounded up'], e => ({ a: 'pay', life: { q: 'half', up: true, a: { q: 'life', who: e.W } } }));
  V('clash', ['clash with (an|target|defending) (opponent|player)'], () => ({ a: 'clash' }));
  V('venture', ['venture into the dungeon'], () => ({ a: 'venture' })); V('venture', ['venture into Undercity', 'venture into the Undercity'], () => ({ a: 'venture', under: 1 }));
  V('play', ["can't play lands this turn", "not play lands this turn"], () => ({ a: 'flagP', k: 'noLandT', v: 'turn' }));
  S(["{P} can't play lands {D}", "{P} can't play lands this turn"], e => ({ a: 'by', p: e.P, s: { a: 'flagP', k: 'noLandT', v: 'turn' } }));
  V('skip', ['skip {W} next <s:draw step|untap step|combat phase|main phase|upkeep step|beginning phase|untap, upkeep, and draw steps>', 'skip {W} next {N} <s:draw steps|untap steps|combat phases>', 'skip <al:all> combat phases of {W} next turn', 'skip <al:all> combat phases of (your|their|that player\'s) next turn'], (e, s) => ({ a: 'skipSt', st: rx('untap').test(s) ? 'untap' : rx('draw').test(s) ? 'draw' : rx('combat').test(s) ? 'combat' : null, n: e.N != null ? e.N : 1 }));
  V('discard', ['discard {O} at random'], e => ({ a: 'discard', o: { ...e.O, rand: 1 } }));
  V('prevent', ['prevent all <c:combat >?damage that would be dealt to {O} {D}'], e => (e.D === 'eot' ? E('Prevent all ' + (e.c || '') + 'damage that would be dealt to target creature this turn.', e.O) : null));
  V('prevent', ['prevent all <c:combat >?damage {O} would deal {D}', 'prevent all <c:combat >?damage that would be dealt by {O} {D}', 'prevent all <c:combat >?damage that would be dealt {D} by {O}'], e => (e.D === 'eot' ? E('Prevent all ' + (e.c || '') + 'damage target creature would deal this turn.', e.O) : null));
  V('prevent', ['prevent all <c:combat >?damage that would be dealt to and dealt by {O} {D}'], e => (e.D === 'eot' ? seq(E('Prevent all ' + (e.c || '') + 'damage that would be dealt to target creature this turn.', e.O), E('Prevent all ' + (e.c || '') + 'damage target creature would deal this turn.', e.O.q === 'target' ? { q: 'it' } : e.O)) : null));
  V('exile', ['exile the top {Q} cards? of {W} library', 'exile {Q} cards from the top of {W} library', 'exile a number of cards from the top of {W} library equal to {Q}', 'exile cards from the top of {W} library equal to {Q}'], e => ({ a: 'exile', o: { q: 'top', n: e.Q, w: e.W } }));
  V('exile', ['exile the top half of {W} library, rounded <u:up|down>'], e => ({ a: 'exile', o: { q: 'top', n: { q: 'half', a: { q: 'cards', who: e.W, z: 'library' }, up: e.u === 'up' }, w: e.W } }));
  V('reveal look', ['<v:reveal|look at> {Q} cards from the top of {W} library', '<v:reveal|look at> the top {Q} cards? of {W} library', '<v:reveal|look at> (a number of )?cards from the top of {W} library equal to {Q}'], e => ({ a: e.v === 'reveal' ? 'reveal' : 'look', o: { q: 'top', n: e.Q, w: e.W } }));
  V('create', ['create {A}, where x is {Q}'], e => { const r = createVP('create ' + e.A); return r ? { a: 'let', x: e.Q, s: r } : null; });
  V('switch', ["switch {O}'s power and toughness {D}", 'switch the power and toughness of {O} {D}'], e => E("Switch target creature's power and toughness until end of turn.", e.O));
  V('choose', ['choose <a:[a-z][a-z -]*?>, <b:[a-z][a-z -]*?>, or <c:[a-z][a-z -]*>'], e => ({ a: 'choose', w: 'opt', l: [e.a, e.b, e.c] }));
  V('choose', ['choose {O}[,] then {S}'], () => null);
  V('name', ['name a <k:nonland |land |creature |artifact |noncreature, nonland >?card'], e => ({ a: 'choose', w: 'name', k: (e.k || '').trim() }));
  V('sacrifice', ['sacrifice {O} and {O2}'], e => seq({ a: 'sac', o: e.O }, { a: 'sac', o: e.O2 }));
  V('untap tap', ['<v:untap|tap> {O} and {O2}'], e => { const t = (e.v === 'tap' ? 'Tap' : 'Untap') + ' target permanent.'; return seq(E(t, e.O), E(t, e.O2)); });
  V('put', ['put {O} {Z} and {O2} {Z2}', 'put {O} {Z}, then put {O2} {Z2}'], e => seq({ a: 'move', o: e.O, to: e.Z }, { a: 'move', o: e.O2, to: e.Z2 }));
  V('put', ['put any number of {F} from {W} (hand) onto the battlefield[ tapped]'], (e, s) => ({ a: 'move', o: { q: 'choose', f: { ...e.F, z: 'hand', zw: e.W }, lo: 0, hi: 99 }, to: { z: 'battlefield', tap: rx('tapped$').test(s) ? 1 : 0 } }));

  // what an object does
  V('o:get', ['get {M} or {M2} {D}', 'get your choice of {M} or {M2} {D}'], e => ({ a: 'pump', m: e.M, m2: e.M2, dur: e.D }));
  V('o:lose', ['lose your choice of {K} {D}', 'lose {K} {D}'], (e, s) => (e.K.ab.length ? null : { a: 'loseKw', kw: e.K.kw, dur: D0(e.D), pick: rx('your choice').test(s) ? 1 : 0 }));
  V('o:be', ['be goaded'], () => ({ a: 'opO', sent: 'Goad target creature.' }));
  V('o:become', ['become goaded'], () => ({ a: 'opO', sent: 'Goad target creature.' })); V('o:become', ['become untapped'], () => ({ a: 'opO', sent: 'Untap target permanent.' })); V('o:become', ['become suspected'], () => ({ a: 'opO', sent: 'Suspect target creature.' }));
  V('o:gain', ['gain {K} and {K2} {D}'], e => ({ a: 'pump', kw: { kw: [...e.K.kw, ...e.K2.kw], ab: [...e.K.ab, ...e.K2.ab] }, dur: D0(e.D) }));
  V('o:deal', ['deal {N} damage plus {Q} to {T}'], e => ({ a: 'dmg', n: { q: 'add', a: e.N, b: e.Q }, to: e.T })); V('o:deal', ['deal damage equal to {Q} (total )?divided (as you choose|evenly, rounded down,) among {T}'], (e, s) => ({ a: 'dmg', n: e.Q, to: e.T, div: rx('evenly').test(s) ? 'even' : 1 }));
  V('o:deal', ['deal {N} damage to {T}, or {N2} damage (to (it|that .+?) )?(instead )?if {C}', 'deal {N} damage to {T}, or {N2} damage instead if {C}'], e => ({ a: 'if', c: e.C, s: { a: 'dmg', n: e.N2, to: e.T }, els: { a: 'dmg', n: e.N, to: e.T } }));

  // modes inside an effect: "choose one —" and the lines that begin with •
  const MODEH = memo(h => { { const q = PAWH(h.trim().replace(rx('\\.$'), '')); if (q) return q; } let m = h.trim().replace(rx('\\s*—$'), '').replace(rx('\\.$'), '').match(rx('^(?:(.+?) (?:chooses|choose)|(you may )?choose) (one or both|one or more|up to one|up to two|up to three|any number|one that hasn\'t been chosen|one|two|three|four|all)(?: at random)?(?: of the following)?(?: —)?$')); if (!m) return null; const who = m[1] ? PP(m[1]) : { p: 'by' }; if (!who) return null; const w = m[3].toLowerCase(), k = { one: [1, 1], two: [2, 2], three: [3, 3], four: [4, 4], 'one or both': [1, 2], 'one or more': [1, 9], 'up to one': [0, 1], 'up to two': [0, 2], 'up to three': [0, 3], 'any number': [0, 9], all: [9, 9] }[w]; return k ? { a: 'modes', who, lo: m[2] ? 0 : k[0], hi: k[1], rand: rx('at random').test(h) ? 1 : 0, l: [] } : null; });
  const PAWH = s => { const m = s.replace(rx('\\s*—$'), '').match(rx('^choose up to (' + NW1 + ') \\{P\\} worth of modes$')); return m ? { a: 'modes', who: { p: 'by' }, lo: 0, hi: 99, paw: NUM(m[1]), l: [] } : null; };
