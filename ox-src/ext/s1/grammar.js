  /* ---------- s1: conditions and amounts of lasting effects ---------- { c: 's1', k, … } is answered by s1Cnd, { q: 's1', k, … } by s1Num (runtime.js) */
  ADJW.push('transformed', 'foretold');
  const s1F1 = (f, z, w) => ({ q: 'all', f: { ...f, z, zw: w || null } });
  const s1Or = (a, b) => (a && b ? { c: 'or', l: [a, b] } : null), s1And = (a, b) => (a && b ? { c: 'and', l: [a, b] } : null), s1Not = x => (x ? { c: 'not', x } : null);
  const s1Cnt = t0 => { const t = String(t0).trim().toLowerCase(); let m; if (t === 'a' || t === 'an') return { op: '>=', n: 1 }; if (t === 'another') return { op: '>=', n: 1, oth: 1 }; if (t === 'no') return { op: '==', n: 0 }; if ((m = t.match(rx('^exactly (.+)$')))) return { op: '==', n: num1(m[1]) }; if ((m = t.match(rx('^(.+) or (more|fewer|less)$')))) return { op: m[2] === 'more' ? '>=' : '<=', n: num1(m[1]) }; return { op: '>=', n: num1(t) }; };
  // life totals and the starting life total
  CX(["{W} life total is <a:greater than or equal to|less than or equal to|greater than|less than|equal to> <h:half )?{W2} starting life total".replace('<h:half )?', '<h:half >?')], e => ({ c: 's1', k: 'life0', w: e.W, one: e.W.p === 'opps' ? 1 : 0, op: { 'greater than or equal to': '>=', 'less than or equal to': '<=', 'greater than': '>', 'less than': '<', 'equal to': '==' }[e.a], half: e.h ? 1 : 0, add: 0 }));
  CX(['{W} life total is at least {N} greater than {W2} starting life total', '{P} (have|has) at least {N} life more than {W2} starting life total', '{P} (have|has) at least {N} more life than {W2} starting life total'], e => ({ c: 's1', k: 'life0', w: e.W || e.P, op: '>=', half: 0, add: e.N }));
  CX(['a library has {N} or fewer cards in it'], e => ({ c: 's1', k: 'libLe', n: e.N }));
  // what entered, left, was sacrificed … this turn
  CX(['<n:another|an?|two or more|three or more|four or more> {F} entered the battlefield under your control this turn', '<n:another|an?|two or more|three or more|four or more> {F} entered under your control this turn', 'you had <n:another|an?|two or more|three or more> {F} enter the battlefield under your control this turn', 'you\'ve had <n:another|an?|two or more|three or more> {F} enter the battlefield under your control this turn'], e => (e.F.mods.length ? null : { c: 's1', k: 'ent', f: e.F, ...s1Cnt(e.n) }));
  CX(['{O} (entered|entered the battlefield|came under your control) this turn'], e => (e.O.q === 'all' || e.O.q === 'choose' ? null : { c: 'is', o: e.O, t: { m: 'fact', f: 'inT' }, not: 0 }));
  CX(['{O} attacked this turn'], e => (e.O.q === 'all' || e.O.q === 'choose' ? null : { c: 's1', k: 'atkT', o: e.O }));
  CX(['{O} attacked during (your|its controller\'s) last turn'], e => ({ c: 's1', k: 'atkL', o: e.O })); CX(['{O} attacked a battle this turn'], e => ({ c: 's1', k: 'atkB', o: e.O }));
  CX(["you've sacrificed <n:an?|two or more|three or more> {F} this turn", 'you sacrificed <n:an?|two or more|three or more> {F} this turn'], e => (e.F.mods.length ? null : { c: 's1', k: 'sacT', f: e.F, ...s1Cnt(e.n) }));
  CX(["you've committed a crime this turn"], () => ({ c: 's1', k: 'crime' }));
  CX(["you've rolled {N} or more dice this turn"], e => ({ c: 's1', k: 'dice', n: e.N }));
  CX(['<n:two or more|three or more|four or more|five or more|seven or more> creatures died (<u:under your control >)?this turn'.replace('(<u:under your control >)?', '<u:under your control >?')], e => ({ c: 's1', k: 'died', mine: e.u ? 1 : 0, ...s1Cnt(e.n) }));
  CX(["you've lost life this turn", 'you lost life this turn'], () => ({ c: 'cmp', a: { q: 'lostT', who: { p: 'you' } }, op: '>=', n: 1 }));
  CX(["you've put one or more \\+1/\\+1 counters on {O} this turn"], e => ({ c: 's1', k: 'ctrT', o: e.O }));
  CX(['an opponent was dealt noncombat damage this turn'], () => ({ c: 's1', k: 'burnt' }));
  CX(['{O} (hasn\'t|haven\'t) dealt <b:combat >?damage yet'], e => ({ c: 's1', k: 'noDmgYet', o: e.O.q === 'those' ? { q: 'self' } : e.O, cmb: e.b ? 1 : 0 }));
  CX(['you attacked with <n:an?|two or more|three or more|four or more|five or more> {F} this turn'], e => (e.F.mods.length ? null : { c: 's1', k: 'atkW', f: e.F, ...s1Cnt(e.n) }));
  CX(['{O} devoured a creature'], e => ({ c: 's1', k: 'dev', o: e.O }));
  // what is attached
  CX(['{O} is enchanted by <n:exactly one|exactly two|three or more|two or more> Auras?'], e => ({ c: 's1', k: 'att', o: e.O, w: 'Aura', ...s1Cnt(e.n) }));
  CX(['another Aura is attached to {O}'], e => ({ c: 's1', k: 'att', o: e.O, w: 'Aura', op: '>=', n: 1, oth: 1 })); CX(['<n:an|two or more|three or more> <w:Equipment|Auras?> (is|are) attached to {O}'], e => ({ c: 's1', k: 'att', o: e.O, w: rx('^a').test(e.w) ? 'Aura' : 'Equipment', ...s1Cnt(e.n) }));
  // colours
  CX(['{O} is (the )?most common color among all permanents or is tied for most common'], () => null);
  CX(['<c:white|blue|black|red|green> is the most common color among all permanents or is tied for most common'], e => ({ c: 's1', k: 'mostC', col: COLW[e.c] }));
  CX(['{O} shares a color with the most common color among all permanents or a color tied for most common'], e => ({ c: 's1', k: 'mostC', o: e.O }));
  CX(["the chosen color is the most common color among nontoken permanents the chosen player controls but isn't tied for most common"], () => ({ c: 's1', k: 'mostC', only: 1 }));
  CX(['they all share a color'], () => ({ c: 's1', k: 'allShare' }));
  // counters, cards and players
  CX(['{O} has an <n:even|odd> number of <k:[a-z0-9+/-]+ >?counters on (it|him|her)'], e => ({ c: 'cmp', a: { q: 'ctrs', kind: (e.k || '').trim(), o: e.O }, op: e.n, n: 0 }));
  CX(['{P} (has|have) <n:no|an?|{NW} or more|{NW} or fewer> cards? in (their|your|his or her) graveyard'.split('{NW}').join(NW1)], e => ({ c: 's1', k: 'gyN', w: e.P, ...s1Cnt(e.n) }));
  CX(['{P} (is|are) poisoned'], e => ({ c: 's1', k: 'plC', kind: 'poison', w: e.P, n: 1 })); CX(['{P} (has|have) an? <k:poison|rad|energy|experience> counter'], e => ({ c: 's1', k: 'plC', kind: e.k, w: e.P, n: 1 }));
  CX(['{P} is the monarch'], e => ({ c: 's1', k: 'mon', w: e.P }));
  CX(['{P} owns? an? {F}'], e => (e.F.z === 'exile' ? { c: 'cnt', o: { q: 'all', f: { ...e.F, mods: [...e.F.mods, { m: 'own', w: e.P.p === 'one' ? { p: e.P.opp ? 'opps' : 'all' } : e.P }] } }, op: '>=', n: 1, not: 0 } : null));
  CX(['no opponent controls (an? )?{F}'], e => ({ c: 'not', x: { c: 'ctl', p: { p: 'one', opp: true }, f: e.F, op: '>=', n: 1, oth: 0, not: 0 } }));
  CX(['an? {F} (is|are) in {W} graveyard'], e => (e.F.h.card ? { c: 'cnt', o: s1F1(e.F, 'graveyard', e.W), op: '>=', n: 1, not: 0 } : null));
  CX(['an? <a:instant|sorcery|creature|artifact|enchantment|land> card and an? <b:instant|sorcery|creature|artifact|enchantment|land> card are in {W} graveyard'], e => s1And(...[e.a, e.b].map(t => ({ c: 'cnt', o: s1F1(FILT(t + ' card'), 'graveyard', e.W), op: '>=', n: 1, not: 0 }))));
  CX(['an? {F} is on the battlefield', "there('s| is) an? {F} on the battlefield"], e => ({ c: 'cnt', o: s1F1(e.F, 'battlefield'), op: '>=', n: 1, not: 0 })); CX(["there('s| is) another {F}"], e => ({ c: 'cnt', o: { q: 'all', f: e.F, other: true }, op: '>=', n: 1, not: 0 }));
  CX(["there's {A}"], e => COND('there is ' + e.A)); CX(["{O} isn't {A}"], e => { const d = isDesc(e.A); return d ? { c: 'is', o: e.O, t: d.t, not: d.neg ? 0 : 1 } : null; });
  CX(['an exiled {F} has <k:[a-z ]+>', 'an? {F} exiled with {O} has <k:[a-z ]+>', 'a card exiled with {O} has <k:[a-z ]+>', 'an exiled card used to craft (it|~) has <k:[a-z ]+>'], (e, s) => (isKw(e.k) || e.k === 'landwalk' ? { c: 's1', k: 'exKw', kw: e.k, f: e.F || null, all: rx('^an exiled').test(s) && e.F ? 1 : 0 } : null));
  CX(['a card exiled with {O} is an? {F}'], e => ({ c: 's1', k: 'exKw', f: e.F }));
  CX(['{O} (is|are) (an? )?<a:[A-Z][a-z]+> or (an? )?<b:[A-Z][a-z]+>'], (e, s) => { const m = s.match(rx('^(.+?) (?:is|are) (?:an? )?([A-Z][a-z]+) or (?:an? )?([A-Z][a-z]+)$')); if (!m || !subWord(m[2]) || !subWord(m[3])) return null; return s1Or(COND(m[1] + ' is a ' + s1U(m[2])), COND(m[1] + ' is a ' + s1U(m[3]))); });
  const s1U = w => w[0].toUpperCase() + w.slice(1);
  CX(['you control <a:another|an?> {F} or an? {F2}'], e => s1Or({ c: 'ctl', p: { p: 'you' }, f: e.F, op: '>=', n: 1, oth: e.a === 'another' ? 1 : 0, not: 0 }, { c: 'ctl', p: { p: 'you' }, f: e.F2, op: '>=', n: 1, oth: 0, not: 0 }));
  CX(['you have {N} or more unspent mana'], e => ({ c: 'cmp', a: { q: 's1', k: 'mana' }, op: '>=', n: e.N }));
  CX(["{O} (is|are|'s|'re) attacking its owner or a (permanent|planeswalker) its owner controls", "it's attacking its owner or a permanent its owner controls"], e => ({ c: 's1', k: 'atkOwn', o: e.O || { q: 'it' } }));
  CX(['defending player controls the most creatures or is tied for the most'], () => ({ c: 's1', k: 'defMost' }));
  CX(["{O} (is|'s) paired with a creature with soulbond", "it's paired with a creature with soulbond"], e => ({ c: 's1', k: 'pairSb', o: e.O || { q: 'it' } }));
  CX(['there are {N} or more different kinds of counters among {O}'], e => ({ c: 's1', k: 'kinds', o: toAll(e.O), n: e.N }));
  CX(["it's attacking alone", '{O} is attacking alone'], e => ({ c: 's1', k: 'alone', o: e.O || { q: 'it' } }));
  CX(['(his|her|their|its) <s:power|toughness> is {B}'], e => ({ c: 'cmp', a: { q: 'stat', st: STAT[e.s], o: { q: 'it' } }, ...e.B }));
  CX(['<n:an?|two or more|three or more> creatures? (is|are) blocking {O}'], e => ({ c: 's1', k: 'blkN', o: e.O, ...s1Cnt(e.n) }));
  CX(['{O} is your Ring-bearer'], e => ({ c: 's1', k: 'ring', o: e.O }));
  CX(['there are {N} or more unlocked doors among Rooms you control'], e => ({ c: 's1', k: 'doors', n: e.N }));
  CX(["a creature card with <k:[a-z ]+?(?= was )> was exiled with (~|this creature)'s delve ability"], e => (isKw(e.k) ? { c: 's1', k: 'delved', kw: e.k } : null));
  CX(['you own a card in exile that has an adventure'], () => ({ c: 's1', k: 'advEx' })); CX(['there are fewer than {N} cards in your graveyard'], e => ({ c: 's1', k: 'gyN', w: { p: 'you' }, op: '<', n: e.N }));
  CX(['an opponent controls a creature with protection from <c:white|blue|black|red|green> not named ~'], e => ({ c: 's1', k: 'opProt', col: e.c }));
  CX(['you had another creature enter the battlefield under your control this turn'], () => ({ c: 's1', k: 'ent', f: FILT('creature'), op: '>=', n: 1, oth: 1 }));
  // amounts
  QX(['the number of opponents whose life total is less than half their starting life total', 'the number of opponent whose life total is less than half their starting life total'], () => ({ q: 's1', k: 'opps', c: { c: 's1', k: 'life0', w: { p: 'that' }, op: '<', half: 1, add: 0 } }));
  QX(['the number of of its colors'], () => ({ q: 's1', k: 'cols', o: { q: 'it' } })); QX(['the number of of its creature types, to a maximum of {N}'], e => ({ q: 's1', k: 'ctypes', o: { q: 'it' }, max: e.N }));
  QX(['the number of cards in the hand of the opponent with the most cards in hand'], () => ({ q: 'handX', opp: true, sum: false }));
  QX(['the number of <c:white|blue|black|red|green> mana symbols? in (its|the) mana costs?( of {O})?'.replace('( of {O})?', ''), 'the number of <c:white|blue|black|red|green> mana symbols? in the mana costs? of {O}'], e => ({ q: 's1', k: 'pips', col: COLW[e.c], o: e.O ? toAll(e.O) : { q: 'it' } }));
  QX(['{W} life total minus the life total of an opponent with the most life'], e => ({ q: 'sub', a: { q: 'life', who: e.W }, b: { q: 'lifeX', hi: true, who: { p: 'opps' } } }));
  QX(['the number of unspent <c:white |blue |black |red |green >?mana you have'], e => ({ q: 's1', k: 'mana', col: e.c ? COLW[e.c.trim()] : null }));
  QX(['the number of times? it has attacked this turn'], () => ({ q: 's1', k: 'atkN', o: { q: 'it' } }));
  QX(['the number of <k:[a-z0-9+/-]+> counters? on other {F}'], e => ({ q: 'ctrs', kind: e.k, o: { q: 'all', f: e.F, other: true } })); QX(['the number of <k:[a-z0-9+/-]+> counters? on them'], e => ({ q: 'ctrs', kind: e.k, o: { q: 'it' } }));
  QX(['the number of poison counters? your opponents have', 'the number of poison counters? among your opponents'], () => ({ q: 'plC', kind: 'poison', who: { p: 'opps' } }));
  QX(['the number of colors? among {O}', 'the number of colors? among other {F}'], e => ({ q: 's1', k: 'cols', o: e.O ? toAll(e.O) : { q: 'all', f: e.F, other: true, bare: 1 } }));
  QX(['the number of players? who (has|have) lost the game'], () => ({ q: 's1', k: 'lostP' })); QX(['the number of graveyards? with {N} or more cards in it'], e => ({ q: 's1', k: 'gys', n: e.N }));
  QX(['the greatest <s:power|toughness|mana value> among {O} and {O2}'], e => ({ q: 's1', k: 'max', l: [e.O, e.O2].map(o => ({ q: 'agg', how: 'max', st: STAT[e.s], o: toAll(o) })) }));
  QX(['the number of cards? exiled with (it|~|this creature|this [a-z]+)'], () => ({ q: 's1', k: 'held' })); QX(['the total <s:power|toughness|mana value> of the exiled cards', 'their total <s:power|toughness>', "the exiled (creature )?card's <s:power|toughness>"], e => ({ q: 's1', k: 'heldS', st: STAT[e.s] }));
  QX(['the (total )?number of {F} (cards )?you own in exile and in your graveyard'], e => ({ q: 'add', a: { q: 'count', o: { q: 'all', f: { ...e.F, z: 'graveyard', zw: { p: 'you' } } } }, b: { q: 'count', o: { q: 'all', f: { ...e.F, z: 'exile', zw: null, mods: [...e.F.mods, { m: 'own', w: { p: 'you' } }] } } } }));
  QX(['the number of cards? in your hand and each foretold card you own in exile'], () => ({ q: 'add', a: { q: 'cards', who: { p: 'you' }, z: 'hand' }, b: { q: 's1', k: 'foretold' } }));
  QX(['the number of other {F} with base <s:power|toughness> {N}', 'the number of {F} with base <s:power|toughness> {N}'], (e, s) => ({ q: 's1', k: 'baseN', f: e.F, st: e.s === 'power' ? 0 : 1, n: e.N, other: rx('^the number of other').test(s) ? 1 : 0 }));
  QX(['the number of points? of bushido it has'], () => ({ q: 's1', k: 'bushido', o: { q: 'it' } })); QX(['the last chosen number'], () => ({ q: 'chosenN' }));
  QX(['the life paid as it entered', 'the amount of life paid as it entered'], () => ({ q: 's1', k: 'paidE' })); QX(['the number of {F} sacrificed as it entered'], () => ({ q: 's1', k: 'sacE' }));
  CX(['the top card of your graveyard is an? {F}'], e => (e.F.h.card && !e.F.mods.length ? { c: 's1', k: 'topgy', f: e.F } : null));
  // cumulative upkeep whose cost is something to do ("Cumulative upkeep—Draw a card."): the keyword is written out as "…, put an age counter on it. Pay its cumulative upkeep, which is to <cost>."
  const s1CumNode = memo(t0 => {
    const t = t0.trim().replace(rx('\\.$'), ''), sac = TEXTN('Sacrifice ~.'); if (!sac.ok) return null; const N = (txt, o) => { const r = TEXTN(txt); return r.ok && r.l.length ? { a: 's1cum', l: r.l, t: t[0].toLowerCase() + t.slice(1), sac: sac.l[0], ...(o || {}) } : null; };
    if (rx('^put two cards from a single graveyard on the bottom of their owner\'s library$').test(t)) return { a: 's1cum', l: [{ a: 's1gy2' }], t: 'put two cards from a single graveyard on the bottom', sac: sac.l[0], gy2: 1 };
    let m; if ((m = t.match(rx('^pay ((?:\\{[^}]+\\})+) and (\\d+) life$')))) return N('Pay ' + m[1] + '. Pay ' + m[2] + ' life.');
    if ((m = t.match(rx('^have an opponent create (.+)$')))) return N('An opponent creates ' + m[1] + '.', { gift: 1 });
    if (rx('^an opponent gains (\\d+) life$').test(t)) return N(t + '.', { gift: 1 });
    if (rx('^put a \\+1/\\+1 counter on a creature an opponent controls$').test(t)) return N(t + '.', { need: FILT('creature an opponent controls'), gift: 1 });
    if (rx("^gain control of a land you don't control$").test(t)) return N(t + '.', { need: FILT("land you don't control"), each: 1 });
    if (rx('^(?:exile the top card of your library|draw a card)$').test(t)) return N(t + '.', { lib: 1 }); if (rx('^discard a card$').test(t)) return N(t + '.', { hand: 1 });
    return rx('^(?:put a -1/-1 counter on ~|add (?:\\{[WUBRGC]\\})+|flip a coin|sacrifice an? [a-z ]+)$').test(t) ? N(t + '.') : null;
  });
  S('pay its cumulative upkeep, which is to <x:.+>', e => s1CumNode(e.x));
  CX(['(it|~) is enchanted, equipped, and has a counter on it'], () => { const l = ['~ is enchanted', '~ is equipped', '~ has a counter on it'].map(t => COND(t)); return l.every(Boolean) ? { c: 'and', l } : null; });
  // "… you can't cast additional spells this turn" (Conduit of Worlds): the page's own pattern for that line did nothing
  S(["you can't cast additional spells this turn"], () => SEQ("you can't cast spells this turn"));
  QX(['the total power of the exiled cards used to craft (?:it|~|this creature)'], () => ({ q: 's1', k: 'craft', w: 'pow' })); QX(['the number of colors among the exiled cards used to craft (?:it|~|this creature)'], () => ({ q: 's1', k: 'craft', w: 'col' }));
  CX(["you've surveilled this turn", 'you have surveilled this turn'], () => ({ c: 'cmp', op: '>=', a: { q: 's1', k: 'surv' }, n: 1 }));
