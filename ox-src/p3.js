
  /* ----- handing a plain sentence to the engine's own reader ----- */
  let ENGN = 0;
  const eng = memo(s => {                                      // the steps for a sentence the game already reads in full, or null
    if (ENGN) return null; ENGN++;
    try { const p = effectProgram(s.replace(rx('^[a-z]', ''), ch => ch.toUpperCase()).replace(rx('\\.?$'), '.')); return p.manual.length || !p.steps.length || p.steps.some(q => q.op === 'ox' || q.op === 'manual') ? null : { T: p.T, steps: p.steps }; } catch (e) { return null; } finally { ENGN--; }
  });
  // one clause, straight to the reader of sentences (effectProgram also cuts a sentence up, which is this part's own work)
  const engC = memo(s0 => {
    if (ENGN) return null; ENGN++;
    try {
      const s = s0.replace(rx('^[a-z]', ''), ch => ch.toUpperCase()).replace(rx('\\.$'), ''); let T = [], g = parseSentence(s, T);
      if (!g) { T = []; const cc = countClause(s); g = cc ? parseSentence(cc.s, T) : null; if (g) g = g.map(q => (q.xq || q.xa || q.each || q.xroll ? q : { ...q, xq: cc.xq, xa: cc.xa, each: cc.each, xplus: cc.xplus, xroll: cc.xroll })); }
      return g && g.length && !g.some(q => q.op === 'manual' || q.op === 'ox') ? { T, steps: g.map(q => ({ may: false, cond: '', text: s, ...q })) } : null;
    } catch (e) { return null; } finally { ENGN--; }
  });
  const engQ = s => engC(s.replace(rx('\\.$'), '')) || (rx('\\. ').test(s) ? eng(s) : null);
  const E = (sent, o, more) => { const p = engQ(sent); return p ? { a: 'engO', o, prog: p, ...(more || {}) } : null; };       // "Destroy target permanent." done to the objects o names
  const EX = (sent, x, more) => { const p = engQ(sent); return p ? { a: 'eng', prog: p, x, ...(more || {}) } : null; };        // "Scry X." with X worked out first
  const seq = (...l) => ({ a: 'seq', l: l.filter(Boolean).flatMap(n => n.a === 'seq' && !n.x ? n.l : [n]) });
  const allCards = (z, w) => ({ q: 'all', f: { h: { alts: [[]], card: true, spell: false }, mods: [], z, zw: w } });

  /* ---------- What a player does ---------- */
  V('put', ['put {O} {Z}', 'put {Z} {O}'], e => ({ a: 'move', o: e.O, to: e.Z }));
  V('put', 'put {O} on <i:top|the bottom|bottom> or the <j:bottom|top> of {W} library', e => ({ a: 'move', o: e.O, to: { z: 'library', pos: 'either', w: e.W } }));
  V('return', ['return {O} {Z}', 'return {Z} {O}'], e => ({ a: 'move', o: e.O, to: e.Z, ret: 1 }));
  V('put', 'put {R} on {O}', e => ({ a: 'ctr', o: e.O, k: e.R }));
  V('put', 'put (a number of|that many) [additional ]<k:[a-z0-9+/-]+> counters on {O} equal to {Q}', e => ({ a: 'ctr', o: e.O, k: [{ kind: e.k, n: e.Q }] }));
  V('put', 'put <k:[a-z0-9+/-]+> counters on {O} equal to {Q}', e => ({ a: 'ctr', o: e.O, k: [{ kind: e.k, n: e.Q }] }));
  V('put', 'put {Q} <k:[a-z0-9+/-]+> counters on {O}', e => ({ a: 'ctr', o: e.O, k: [{ kind: e.k, n: e.Q }] }));
  V('put', 'put your choice of <k:(?:an? )?[a-z0-9+/, -]+?> counter on {O}', e => { const ks = e.k.replace(rx('\\ban? ', 'g'), '').split(rx(',? or |, ')).map(t => t.trim()).filter(Boolean); return ks.length > 1 ? { a: 'ctr', o: e.O, k: [{ kind: ks, n: 1 }] } : null; });
  V('put', ['put that many of those counters on {O}', 'put those counters on {O}', "put (its|that creature's|that permanent's|the exiled card's) counters on {O}", 'put the same number of each kind of counter on {O}'], e => ({ a: 'ctrCopy', o: e.O }));
  V('put', 'put another <k:[a-z0-9+/-]+> counter on {O}', e => ({ a: 'ctr', o: e.O, k: [{ kind: e.k, n: 1 }] }));
  V('put', 'put {R} on {O} and {R2} on {O2}', e => seq({ a: 'ctr', o: e.O, k: e.R }, { a: 'ctr', o: e.O2, k: e.R2 }));
  V('distribute', 'distribute {N} <k:[a-z0-9+/-]+> counters among {O}', e => ({ a: 'ctr', o: e.O, k: [{ kind: e.k, n: e.N }], div: 1 }));
  V('remove', ['remove {N} <k:[a-z0-9+/-]+> counters? from {O}', 'remove {N} counters? from {O}'], e => ({ a: 'ctrOff', o: e.O, kind: e.k || '', n: e.N }));
  V('remove', ['remove <all:all|any number of|each|every> <k:[a-z0-9+/-]+> counters? from {O}', 'remove <all:all|any number of> counters from {O}', 'remove <all:up to> {N} <k:[a-z0-9+/-]+> counters? from {O}', 'remove <all:up to> {N} counters? from {O}'], e => ({ a: 'ctrOff', o: e.O, kind: e.k || '', n: e.N != null ? e.N : 'all', upto: e.all === 'any number of' || e.all === 'up to' ? 1 : 0 }));
  V('remove', 'remove one or more <k:[a-z0-9+/-]+> counters from {O}', e => ({ a: 'ctrOff', o: e.O, kind: e.k, n: 'all', upto: 1, min: 1 }));
  V('remove', 'remove {O} from combat', e => ({ a: 'outOfCombat', o: e.O }));
  V('move', ['move {N} <k:[a-z0-9+/-]+> counters? from {O} (?:on)?to {O2}', 'move {N} counters? from {O} (?:on)?to {O2}'], e => ({ a: 'ctrMove', o: e.O, to: e.O2, kind: e.k || '', n: e.N }));
  V('move', ['move <all:all|any number of> <k:[a-z0-9+/-]+> counters from {O} (?:on)?to {O2}', 'move <all:all|any number of> counters from {O} (?:on)?to {O2}'], e => ({ a: 'ctrMove', o: e.O, to: e.O2, kind: e.k || '', n: 'all', upto: e.all === 'all' ? 0 : 1 }));
  V('double', 'double the number of <k:[a-z0-9+/-]+> counters on {O}', e => ({ a: 'ctr', o: e.O, dbl: 1, k: [{ kind: e.k, n: 0 }] }));
  V('double', ['double the number of each kind of counter on {O}'], e => ({ a: 'ctr', o: e.O, dbl: 1, k: [] }));
  V('double', "double the <st:power and toughness|power|toughness> of {O} {D}", e => ({ a: 'pump', o: e.O, m: [rx('power').test(e.st) ? { q: 'stat', st: 'pw', o: { q: 'each' } } : 0, rx('toughness').test(e.st) ? { q: 'stat', st: 'th', o: { q: 'each' } } : 0], dur: e.D }));
  V('exile', 'exile {O}', e => ({ a: 'exile', o: e.O }));
  V('exile', ['exile {O} face down', 'exile {O} in a face-down pile', 'exile {O} face down in a pile'], e => ({ a: 'exile', o: e.O, fd: 1 }));
  V('exile', 'exile {O} with {R} on (it|them|each of them)', e => ({ a: 'exile', o: e.O, ctr: e.R }));
  V('exile', 'exile {O} {D}', e => e.D === 'src' ? { a: 'exile', o: e.O, dur: 'src' } : null);
  V('sacrifice', 'sacrifice {O}', e => ({ a: 'sac', o: e.O }));
  V('discard', 'discard {O}', e => ({ a: 'discard', o: e.O }));
  V('discard', ['discard {W} hand', 'discard all the cards in {W} hand'], e => ({ a: 'discard', o: allCards('hand', e.W) }));
  V('draw', ['draw {N}[ additional| more] cards?', 'draw {N}(?: additional| more) cards?', 'draw cards equal to {Q}', 'draw a number of cards equal to {Q}'], e => ({ a: 'draw', n: e.N != null ? e.N : e.Q }));
  V('draw', 'draw another card', () => ({ a: 'draw', n: 1 }));
  V('draw', 'draw up to {N} cards', e => ({ a: 'draw', n: e.N, upto: 1 }));
  V('mill', ['mill {N} cards?', 'mill cards equal to {Q}', 'mill a number of cards equal to {Q}'], e => ({ a: 'mill', n: e.N != null ? e.N : e.Q }));
  V('mill', ['mill half {W} library[, rounded <r:up|down>]'], e => ({ a: 'mill', n: { q: 'half', a: { q: 'cards', who: e.W, z: 'library' }, up: e.r === 'up' } }));
  V('gain', ['gain {N} life', 'gain life equal to {Q}', 'gain an amount of life equal to {Q}'], e => ({ a: 'life', n: e.N != null ? e.N : e.Q, sg: 1 }));
  V('lose', ['lose {N} life', 'lose life equal to {Q}'], e => ({ a: 'life', n: e.N != null ? e.N : e.Q, sg: -1 }));
  V('lose', ['lose half {W} life[, rounded <r:up|down>]'], e => ({ a: 'life', n: { q: 'half', a: { q: 'life', who: e.W }, up: e.r === 'up' }, sg: -1 }));
  V('lose', 'lose the game', () => ({ a: 'lose' }));
  V('win', 'win the game', () => ({ a: 'win' }));
  V('gain', 'gain control of {O}[ {D}]', e => ({ a: 'control', o: e.O, dur: e.D || 'ever' }));
  V('gain', ['gain {K} {D}'], e => e.K.kw.length && !e.K.ab.length ? { a: 'plKw', kw: e.K.kw, dur: e.D } : null);
  V('pay', 'pay <m:(?:\\{[^}]+\\})+>[ for each {O}]', e => ({ a: 'pay', mana: e.m.toUpperCase(), each: e.O }));
  V('pay', ['pay {N} life'], e => ({ a: 'pay', life: e.N }));
  V('pay', ['pay life equal to {Q}'], e => ({ a: 'pay', life: e.Q }));
  V('pay', ['pay any amount of <w:life|mana>'], e => ({ a: 'pay', any: e.w }));
  V('pay', ['pay mana equal to {Q}', 'pay an amount of mana equal to {Q}'], e => ({ a: 'pay', gen: e.Q }));
  V('pay', ['pay (its|that card\'s|their) mana cost'], () => ({ a: 'pay', cost: { q: 'it' } }));
  V('destroy', 'destroy {O}', e => E('Destroy target permanent.', e.O));
  V('destroy', 'destroy {O}<x:, and (it|they) can\'t be regenerated>', e => E("Destroy target permanent. It can't be regenerated.", e.O));
  V('tap', 'tap {O}', e => E('Tap target permanent.', e.O));
  V('untap', 'untap {O}', e => E('Untap target permanent.', e.O));
  V('tap', 'tap or untap {O}', e => ({ a: 'tapun', o: e.O }));
  V('regenerate', 'regenerate {O}', e => E('Regenerate target creature.', e.O));
  V('goad', 'goad {O}', e => E('Goad target creature.', e.O));
  V('transform convert', '(transform|convert) {O}', e => ({ a: 'flipO', o: e.O }));
  V('attach', 'attach {O} to {O2}', e => ({ a: 'attach', o: e.O, to: e.O2 }));
  V('unattach', 'unattach {O}[ from {O2}]', e => ({ a: 'unattach', o: e.O }));
  V('counter', ['counter {O}'], e => ({ a: 'counter', o: e.O }));
  V('copy', ['copy {O}', 'copy {O} {N} times', 'copy {O} <t:twice>', 'copy {O} for each {O2}'], e => ({ a: 'copy', o: e.O, n: e.N != null ? e.N : e.t ? 2 : e.O2 ? { q: 'count', o: toAll(e.O2) } : 1 }));
  V('choose', ['choose new targets for {O}', 'choose new targets for the cop(y|ies)', 'choose a new target for {O}'], e => ({ a: 'retarget', o: e.O || { q: 'tag', tag: 'copy' } }));
  V('choose', 'choose a color[ other than <n:[a-z]+>]', e => ({ a: 'choose', w: 'color', not: e.n }));
  V('choose', ['choose a creature type[ other than <n:[a-z]+>]'], e => ({ a: 'choose', w: 'ctype' }));
  V('choose', ['choose a card type', 'choose a permanent type'], e => ({ a: 'choose', w: 'cardtype' }));
  V('choose', ['choose a basic land type', 'choose a land type'], e => ({ a: 'choose', w: 'landtype' }));
  V('choose', ['choose a <k:nonland |land |creature |artifact |noncreature, nonland |nonbasic land >?card name', 'choose the name of a <k:nonland |land |creature |artifact >?card', 'choose a card name other than a basic land card name'], e => ({ a: 'choose', w: 'name', k: (e.k || '').trim() }));
  V('choose', ['choose a number between {N} and {N2}', 'choose a number from {N} to {N2}'], e => ({ a: 'choose', w: 'number', lo: e.N, hi: e.N2 }));
  V('choose', ['choose a number', 'choose any number', 'choose a number greater than 0'], () => ({ a: 'choose', w: 'number', lo: 0, hi: 20 }));
  V('choose', ['choose <a:[a-z-]+> or <b:[a-z-]+>'], e => ({ a: 'choose', w: 'opt', l: [e.a, e.b] }));
  V('choose', ['choose <w:an opponent|a player|another player|a player at random|an opponent at random>'], e => ({ a: 'choose', w: 'player', p: PP(e.w) }));
  V('choose', 'choose {P}', e => e.P.p === 'target' ? { a: 'mention', p: e.P } : null);
  V('choose', 'choose {O}', e => ({ a: e.O.q === 'target' ? 'mention' : 'chooseO', o: e.O }));
  V('choose', 'choose {O} at random', e => ({ a: 'chooseO', o: { ...e.O, rand: 1 } }));
  V('choose', ['choose a counter on {O}', 'choose a kind of counter on {O}'], e => ({ a: 'choose', w: 'ctr', o: e.O }));
  V('reveal', ['reveal {W} hand'], e => ({ a: 'reveal', o: allCards('hand', e.W), whole: 1 }));
  V('reveal', ['reveal {O}', 'reveal {O} from {W} hand'], e => ({ a: 'reveal', o: e.O }));
  V('reveal', ['reveal cards from the top of {W} library until {P} reveals? {N} {F}[ or {F2}]', 'reveal cards from the top of {W} library until {P} (have|has) revealed {N} {F}'], e => ({ a: 'until', w: e.W, n: e.N, f: e.F, rev: 1 }));
  V('reveal', ['reveal cards from the top of {W} library until <x:a|an> {F} is revealed'], e => ({ a: 'until', w: e.W, n: 1, f: e.F, rev: 1 }));
  V('exile', ['exile cards from the top of {W} library until {P} exiles? {N} {F}', 'exile cards from the top of {W} library until {P} (have|has) exiled {N} {F}'], e => ({ a: 'until', w: e.W, n: e.N, f: e.F, ex: 1 }));
  V('mill', ['mill cards until {P} mills? {N} {F}'], e => ({ a: 'until', w: { p: 'by' }, n: e.N, f: e.F, mil: 1 }));
  V('look', ['look at {O}', 'look at {W} hand'], e => ({ a: 'look', o: e.O || allCards('hand', e.W), whole: e.O ? 0 : 1 }));
  V('look', ['look at {W} hand and {O}'], e => seq({ a: 'look', o: allCards('hand', e.W), whole: 1 }, { a: 'look', o: e.O }));
  const LIBZ = { library: ['library'], 'library and graveyard': ['library', 'graveyard'], 'library and/or graveyard': ['library', 'graveyard'], 'graveyard and/or library': ['library', 'graveyard'], 'library or graveyard': ['library', 'graveyard'], 'graveyard, hand, and library': ['library', 'graveyard', 'hand'], 'graveyard, hand, and/or library': ['library', 'graveyard', 'hand'], 'graveyard, hand, or library': ['library', 'graveyard', 'hand'], 'hand and/or library': ['library', 'hand'], 'library and/or hand': ['library', 'hand'], 'hand or library': ['library', 'hand'], 'library, hand, and/or graveyard': ['library', 'graveyard', 'hand'], 'graveyard and library': ['library', 'graveyard'], 'graveyard, library, and hand': ['library', 'graveyard', 'hand'], graveyard: ['graveyard'], hand: ['hand'] };
  V('search', 'search {W} <z:graveyard, hand, and/or library|graveyard, hand, and library|graveyard, hand, or library|library, hand, and/or graveyard|graveyard, library, and hand|library and/or graveyard|library and graveyard|library or graveyard|graveyard and/or library|graveyard and library|hand and/or library|library and/or hand|hand or library|library|graveyard|hand> for {O}', e => e.O.q === 'choose' || e.O.q === 'all' || e.O.q === 'list' ? { a: 'search', w: e.W, z: LIBZ[e.z], o: e.O } : null);
  V('shuffle', ['shuffle {W} library', 'shuffle that library'], e => ({ a: 'shuffle', w: e.W || { p: 'that' } }));
  V('shuffle', ['shuffle'], () => ({ a: 'shuffle', w: { p: 'last' } }));
  V('shuffle', ['shuffle {O} into {W} librar(y|ies)'], e => ({ a: 'move', o: e.O, to: { z: 'library', pos: 'shuffle', w: e.W } }));
  V('shuffle', ['shuffle the rest into {W} library'], e => ({ a: 'move', o: { q: 'rest' }, to: { z: 'library', pos: 'shuffle', w: e.W } }));
  V('shuffle', ['shuffle {O}'], e => ({ a: 'mix', o: e.O }));
  V('separate', ['separate {O} into two piles', 'separate {O} into a pile and another pile'], e => ({ a: 'piles', o: e.O }));
  V('flip', ['flip a coin', 'flip {N} coins'], e => ({ a: 'flipcoin', n: e.N != null ? e.N : 1 }));
  V('flip', ['flip a coin until (you|they) lose a flip'], e => ({ a: 'flipcoin', until: 1, n: 1 }));
  V('roll', ['roll a d<d:\\d+>', 'roll {N} d<d:\\d+>', 'roll a six-sided die', 'roll {N} six-sided dice'], e => ({ a: 'roll', d: e.d ? +e.d : 6, n: e.N != null ? e.N : 1 }));
  V('take', ['take an extra turn after this one', 'take {N} extra turns after this one'], e => ({ a: 'xturn', n: e.N != null ? e.N : 1 }));
  V('take', ['take the initiative'], () => ({ a: 'initiative' }));
  V('become', ['become the monarch'], () => EX('You become the monarch.', null, { byOK: 1 }));
  V('exchange', ['exchange control of {O} and {O2}', 'exchange control of {O}'], e => ({ a: 'exchange', o: e.O2 ? { q: 'list', list: [e.O, e.O2] } : e.O }));
  V('exchange', ['exchange life totals with {P}'], e => ({ a: 'swapLife', a1: { p: 'by' }, b: e.P }));
  V('exchange', ['exchange life totals'], e => ({ a: 'swapLife' }));
  V('repeat', ['repeat this process', 'repeat this process <t:once|twice|any number of times>', 'repeat this process {N} [more ]times', 'repeat this process {N} more times', 'repeat this process for each {O}'], e => ({ a: 'again', n: e.t === 'once' ? 1 : e.t === 'twice' ? 2 : e.N != null ? e.N : e.t ? 'any' : e.O ? { q: 'count', o: toAll(e.O) } : 1, once: !e.t && e.N == null ? 1 : 0 }));
  V('do', ['do (this|so|the same) again'], () => ({ a: 'again', n: 1 }));
  V('end', ['end the turn'], () => ({ a: 'endturn' }));
  V('cast', ['cast {O}[ {D}]<x:( without paying (its|their|that card\'s) mana costs?)?>[ {D2}]'], e => ({ a: 'cast', o: e.O, dur: e.D || e.D2, free: e.x ? 1 : 0 }));
  V('cast', ['cast {O} by paying {A} rather than paying its mana cost'], e => null);
  V('play', ['play {O}[ {D}]<x:( without paying (its|their|that card\'s) mana costs?)?>[ {D2}]'], e => ({ a: 'cast', o: e.O, dur: e.D || e.D2, free: e.x ? 1 : 0, land: 1 }));
  V('spend', ['spend mana as though it were mana of any (color|type) to cast {A}'], () => ({ a: 'anymana' }));
  V('scry surveil', ['<v:scry|surveil> {Q}'], e => typeof e.Q === 'number' ? { a: 'eng', prog: eng((e.v === 'scry' ? 'Scry ' : 'Surveil ') + e.Q) } : EX((e.v === 'scry' ? 'Scry' : 'Surveil') + ' X.', e.Q));
  V('discover amass incubate', ['<v:discover|amass|amass [A-Za-z]+|incubate> {Q}'], (e, s) => { const v = s.slice(0, e.v.length); return EX(v[0].toUpperCase() + v.slice(1) + ' X.', e.Q) || (typeof e.Q === 'number' ? { a: 'eng', prog: eng(s) } : null); });
  V('get', ['get {N} <k:poison|rad|experience|energy|ticket> counters?', 'get a number of <k:poison|rad|experience> counters equal to {Q}'], e => ({ a: 'plCtr', kind: e.k, n: e.N != null ? e.N : e.Q }));
  V('get', ['get <e:(?:\\{E\\})+>'], e => ({ a: 'plCtr', kind: 'energy', n: e.e.length / 3 }));
  V('get', ['get {N} \\{E\\}', 'get an amount of \\{E\\} equal to {Q}', 'get that many \\{E\\}'], e => ({ a: 'plCtr', kind: 'energy', n: e.N != null ? e.N : e.Q || { q: 'that' } }));
  V('add', ['add <m:(?:\\{[WUBRGC]\\})+>'], e => ({ a: 'mana', l: [e.m.toUpperCase()] }));
  V('add', ['add {N} mana of any <x:one |>?color', 'add {N} mana in any combination of colors', 'add {N} mana of that color', 'add {N} mana of the chosen color', 'add an amount of mana of that color equal to {Q}', 'add an amount of <c:\\{[WUBRGC]\\}> equal to {Q}'], (e, s) => ({ a: 'mana', n: e.N != null ? e.N : e.Q, any: e.c ? 0 : 1, col: e.c ? e.c.toUpperCase() : rx('that color|chosen color').test(s) ? 'chosen' : '', mix: rx('combination').test(s) ? 1 : 0 }));
  V('add', ['add <a:(?:\\{[WUBRGC]\\})+> or <b:(?:\\{[WUBRGC]\\})+>'], e => ({ a: 'mana', l: [e.a.toUpperCase(), e.b.toUpperCase()] }));
  V('set', ["set {W} life total to {Q}"], e => ({ a: 'setlife', w: e.W, n: e.Q }));
  V('skip', ['skip {W} next <s:draw step|untap step|combat phase|turn|upkeep step|main phase>', 'skip {W} next {N} <s:draw steps|untap steps|combat phases|turns>', 'skip all combat phases of {W} next turn'], (e, s) => null);
  V('phase', ['phase out'], () => null);

  /* tokens: "create {N} …token(s)…" — what the token is comes from the engine's own reader of tokens */
  const tokStep = memo(d => {                                  // "tapped 1/1 white Soldier creature token with flying" → its step
    const t = 'Create a ' + d.replace(rx('\\btokens\\b'), 'token').replace(rx('\\btoken that are\\b'), "token that's").replace(rx('\\bwith "(.+)" and "', ''), 'with "$1" and "') + '.', t2 = t.replace(rx('^Create a (?=[aeio])', ''), 'Create an ');
    const p = engQ(t) || engQ(t2); return p && !p.T.length && p.steps.length === 1 && p.steps[0].op === 'token' ? p.steps[0] : null;
  });
  const TOKN = '(?:a number of|that many|twice that many|an additional|up to (?:' + NW1 + ')|' + NW1 + '(?: additional)?)';
  V('create', '<n:' + TOKN + '> {A}', (e, s) => null);
  const createVP = s => {
    let m = s.match(rx('^create (' + TOKN + ') (.+)$')); if (!m) return null;
    let n = NUM(m[1].replace(rx(' additional$|^up to ', 'g'), '').replace(rx('^an$'), 'a')), d = m[2], q;
    if (rx('^a number of$').test(m[1])) { n = null; }
    if ((q = d.match(rx('^(.*?\\btokens?\\b.*?) equal to (.+)$')))) { const v = QTY(q[2]); if (v == null) return null; if (n == null || typeof n === 'object') { n = v; d = q[1]; } }
    if (n == null) return null;
    // copies: "a token that's a copy of target creature, except it has haste"
    if ((q = d.match(rx("^(tapped )?tokens? that(?:'s| is| are) (?:a )?cop(?:y|ies) of (.+)$")))) {
      let t = q[2], ex = null, tail = {};
      const cut = t.match(rx('^(.+?)(?:, except|, except that| except)(?: that)? (.+)$')); if (cut) { t = cut[1]; ex = EXC(cut[2]); if (!ex) return null; }
      const tm = t.match(rx("^(.+?)(?:,)? (?:and )?that(?:'s| is| are) tapped and attacking(?: (?:that player|that opponent|them))?$")); if (tm) { t = tm[1]; tail.atk = 1; tail.tap = 1; }
      const o = NP(t); return o ? { a: 'copytok', n, o, ex: ex || {}, tap: q[1] || tail.tap ? 1 : 0, atk: tail.atk || 0 } : null;
    }
    if ((q = d.match(rx('^(.+?\\btokens?\\b.*?) attached to (.+)$')))) { const o = NP(q[2]), st = tokStep(q[1]); return o && st ? { a: 'tok', n, st, att: o } : null; }
    { const st = tokStep(d); if (st) return { a: 'tok', n, st }; }
    // "an X/X green Ooze creature token, where X is …" keeps X; "a white Spirit creature token with power and toughness each equal to …"
    if ((q = d.match(rx("^(.+? tokens?) with (?:base )?power and toughness each equal to (.+)$")))) { const v = QTY(q[2]), st = v != null && tokStep('X/X ' + q[1]); return st ? { a: 'let', x: v, s: { a: 'tok', n, st } } : null; }
    if ((q = d.match(rx("^(.+? tokens?)(?:, | and | )(?:where|with) (.+)$")))) return null;
    const parts = d.split(rx(',? and (?=(?:' + NW1 + '|that many) )|, (?=(?:' + NW1 + '|that many) )'));      // "a 1/1 … token and a Treasure token"
    if (parts.length > 1) { const l = [createVP('create ' + m[1] + ' ' + parts[0]), ...parts.slice(1).map(p => createVP('create ' + p))]; if (l.every(Boolean)) return seq(...l); }
    return null;
  };
  // "it's a 1/1 green Frog", "it isn't legendary", "it has haste and "…"", "its name is Mishra's Warform and it's a 4/4 …"
  const EXC = s0 => {
    const ex = { kw: [], ab: [] }; let s = s0.trim().replace(rx('\\.$'), '');
    s = s.replace(rx("^(?:the token|the tokens|it|they|the copy|that token|he|she)(?='| )"), 'it');
    for (const p of s.split(rx(",? and (?=(?:it|its|he|she|they|the token|they're|isn't|aren't|has|have|it's|gains?) ?)|, (?=(?:it|its|he|she|they|isn't|aren't|has|it's) ?)"))) {
      const t = p.trim().replace(rx("^(?:it|he|she|they|the token)(?: also)? "), '').replace(rx("^(?:it's|he's|she's|they're) "), 'is ').replace(rx("^is not |^are not "), "isn't "); let m;
      if (rx("^(?:is|are)n't legendary$|^is not legendary$|^the token isn't legendary$").test(t)) { ex.noLeg = 1; continue; }
      if ((m = t.match(rx('^(?:has|have|gains?) (.+)$')))) { if (rx('^this ability$').test(m[1])) { ex.self = 1; continue; } const c = m[1].match(rx("^base power and toughness (\\d+)/(\\d+)$")); if (c) { ex.pt = c[1] + '/' + c[2]; continue; } const k = KWS(m[1]); if (!k) return null; ex.kw.push(...k.kw); ex.ab.push(...k.ab); continue; }
      if ((m = t.match(rx("^(?:is|are) (?:an? )?(?:(\\d+)/(\\d+))?\\s*(.*?)(?: (?:in addition to (?:its|their) other (?:types|colors and types|creature types|colors|card types)))?$")))) { if (m[1]) ex.pt = m[1] + '/' + m[2]; const w = m[3].trim(); if (w) { const f = head(w.replace(rx('^(?:and|a|an) '), '')); if (!f || f.alts.length !== 1) return null; ex.types = f.alts[0]; ex.add = rx('in addition').test(t) ? 1 : 0; } continue; }
      if ((m = t.match(rx("^its (?:name is|name's) (.+)$")))) { ex.name = m[1]; continue; }
      if ((m = t.match(rx("^(?:enters? )?with (.+?)(?: on (?:it|them))?$")))) { const k = CTRS(m[1]); if (!k) return null; ex.ctr = k; continue; }
      if ((m = t.match(rx("^its power(?: and toughness)? (?:is|are) (.+)$")))) return null;
      return null;
    }
    return ex;
  };

  /* ---------- What an object does ---------- the verb is in its base form, the subject was read already */
  const D0 = d => d || 'ever';
  V('o:deal', ['deal {N} damage to {T}', 'deal damage equal to {Q} to {T}', 'deal damage to {T} equal to {Q}', 'deal {Q} damage to {T}', 'deal damage to {T} equal to {Q}'], e => ({ a: 'dmg', n: e.N != null ? e.N : e.Q, to: e.T }));
  V('o:deal', ['deal {N} damage to {T}, {N2} damage to {T2}, and {N3} damage to {T3}'], e => ({ a: 'dmg', n: e.N, to: e.T, more: [{ n: e.N2, to: e.T2 }, { n: e.N3, to: e.T3 }] }));
  V('o:deal', ['deal {N} damage to {T} and {N2} damage to {T2}'], e => ({ a: 'dmg', n: e.N, to: e.T, more: [{ n: e.N2, to: e.T2 }] }));
  V('o:deal', ['deal {N} damage divided (as you choose|evenly, rounded down,|as evenly as you choose) among {T}', 'deal damage equal to {Q} divided as you choose among {T}', 'deal {N} damage divided evenly, rounded down, among {T}'], (e, s) => ({ a: 'dmg', n: e.N != null ? e.N : e.Q, to: e.T, div: rx('evenly').test(s) ? 'even' : 1 }));
  V('o:deal', ['deal (its|that) damage to {T}', 'deal that much damage to {T}'], e => ({ a: 'dmg', n: { q: 'that' }, to: e.T }));
  V('o:get', ['get {M}[ and (?:gain|have) {K}][ {D}]', 'get {M} {D} and gain {K}', 'get {M}, (?:gain|have) {K},? {D}', 'get {M}[,] and gain {K} {D}'], e => ({ a: 'pump', m: e.M, kw: e.K, dur: D0(e.D) }));
  V('o:gain', ['gain {K}[ and get {M}][ {D}]', 'gain your choice of {K} {D}'], (e, s) => ({ a: 'pump', m: e.M, kw: e.K, dur: D0(e.D), pick: rx('your choice of').test(s) ? 1 : 0 }));
  V('o:have', ['have {K}[ {D}]', 'have {K} and get {M}[ {D}]'], e => ({ a: 'pump', m: e.M, kw: e.K, dur: D0(e.D) }));
  V('o:lose', ['lose {K}[ {D}]'], e => e.K.ab.length ? null : { a: 'loseKw', kw: e.K.kw, dur: D0(e.D) });
  V('o:fight', ['fight {O}'], e => ({ a: 'fight', b: e.O }));
  V('o:fight', ['fight each other'], () => ({ a: 'fight' }));
  V('o:become', ['become a copy of {O}[ {D}]'], e => ({ a: 'become', of: e.O, dur: D0(e.D) }));
  V('o:become', ['become a copy of {O}, except {A}'], e => { let t = e.A, d = null; const m = t.match(rx('^(.+?) (until end of turn|until your next turn)$')); if (m) { t = m[1]; d = DUR(m[2]); } const ex = EXC(t); return ex ? { a: 'become', of: e.O, ex, dur: D0(d) } : null; });
  V('o:become', ['become tapped'], () => ({ a: 'opO', sent: 'Tap target permanent.' }));
  V('o:enter', ['enter tapped', 'enter with {R} on (it|them)', 'enter tapped with {R} on (it|them)', 'enter tapped and attacking'], (e, s) => ({ a: 'entMod', tap: rx('tapped').test(s) ? 1 : 0, ctr: e.R, atk: rx('attacking').test(s) ? 1 : 0 }));
  V('o:remain', ['remain exiled'], () => ({ a: 'nop' }));
  V('o:be', ['be put into {W} graveyard'], () => null);

  /* ---------- Clauses ---------- */
  const VB = { gets: 'get', gains: 'gain', has: 'have', loses: 'lose', deals: 'deal', becomes: 'become', fights: 'fight', enters: 'enter', draws: 'draw', discards: 'discard', sacrifices: 'sacrifice', exiles: 'exile', puts: 'put', returns: 'return', reveals: 'reveal', chooses: 'choose', creates: 'create', mills: 'mill', searches: 'search', shuffles: 'shuffle', pays: 'pay', taps: 'tap', untaps: 'untap', destroys: 'destroy', looks: 'look', casts: 'cast', plays: 'play', scries: 'scry', surveils: 'surveil', adds: 'add', copies: 'copy', attaches: 'attach', takes: 'take', skips: 'skip', separates: 'separate', removes: 'remove', wins: 'win', flips: 'flip', rolls: 'roll', phases: 'phase', connives: 'connive', explores: 'explore', attacks: 'attack', blocks: 'block', transforms: 'transform', converts: 'convert', moves: 'move', repeats: 'repeat', faces: 'face', investigates: 'investigate', manifests: 'manifest', distributes: 'distribute', gives: 'give', exchanges: 'exchange', does: 'do', remains: 'remain', perpetually: '', populates: 'populate', proliferates: 'proliferate', regenerates: 'regenerate', ends: 'end', votes: 'vote', learns: 'learn', ventures: 'venture', endures: 'endure', amasses: 'amass', discovers: 'discover', incubates: 'incubate', controls: 'control', owns: 'own', says: 'say', guesses: 'guess', bids: 'bid', stops: 'stop', cycles: 'cycle', turns: 'turn', counters: 'counter', sets: 'set', cloaks: 'cloak', doubles: 'double', unattaches: 'unattach', names: 'name', antes: 'ante', secretly: 'secretly' };
  const BASE = new Set(Object.values(VB).filter(Boolean));
  const VERBW = w => VB[w] || (BASE.has(w) ? w : null);
  const PRON = '\\b(?:it|its|them|they|their|those|that|this way|the chosen|the revealed|the exiled|the rest|the other|the discarded|the sacrificed|the milled|instead)\\b';
  const noQ = s => s.replace(rx('"[^"]*"', 'g'), '""');
  const MODAL = { may: 'may', "can't": 'cant', cannot: 'cant', "doesn't": 'dont', "don't": 'dont', must: 'must', would: 'would' };
  const PH = ['target creature', 'target permanent', 'target land', 'target artifact', 'target creature or planeswalker', 'target planeswalker'];
  // an engine sentence with one of its phrases put in place of what it was written for
  const DELEG = memo(s => {
    const bare = noQ(s);
    if (!rx(PRON).test(bare)) { const p = engC(s); if (p) return { a: 'eng', prog: p, txt: s }; }
    const words = s.split(' '), n = words.length; if (n > 48 || rx('"').test(s) && n > 60) return null;
    for (let len = n - 1; len >= 1; len--) for (let i = 0; i + len <= n; i++) {
      const raw = words.slice(i, i + len).join(' '), tail = (raw.match(rx('[,.]$')) || [''])[0], t = tail ? raw.slice(0, -1) : raw;
      if ((t.match(rx('"', 'g')) || []).length % 2 || (words.slice(0, i).join(' ').match(rx('"', 'g')) || []).length % 2) continue;
      if (rx('^(?:~|this [a-z]+|you|your .*|himself|itself|herself)$').test(t)) continue;
      const o = NP(t);
      if (o && !(o.q === 'choose' && rx('^(?:an?|one|two|x|three) (?:cards?|token.*|creature token.*)$').test(t))) {
        const sp = o.f && (o.f.z === 'stack' || (o.f.h && o.f.h.spell)) || rx('\\b(?:spell|ability)$').test(t);
        if (o.f && ['card', 'graveyard', 'hand', 'library', 'exile', 'way'].includes(o.f.z)) continue;
        for (const ph of sp ? ['target spell'] : PH) { const p = engC([...words.slice(0, i), ph + tail, ...words.slice(i + len)].join(' ')); if (p && p.T.length === 1 && !rx(PRON).test(noQ([...words.slice(0, i), ...words.slice(i + len)].join(' ')).replace(rx("\\b(?:it's|its|it) (?:still|other|controller|owner)\\b|\\bin addition to its\\b"), ''))) return { a: 'engO', o, prog: p, txt: s }; }
      }
      const pp = !o && PP(t);
      if (pp && pp.p !== 'you') for (const ph of ['target player', 'target opponent']) { const p = engC([...words.slice(0, i), ph + tail, ...words.slice(i + len)].join(' ')); if (p && p.T.length === 1 && !rx(PRON).test(noQ([...words.slice(0, i), ...words.slice(i + len)].join(' ')).replace(rx('\\btheir (?:hand|library|graveyard|next)\\b', 'g'), ''))) return { a: 'engP', who: pp, prog: p, txt: s }; }
    }
    return null;
  });
