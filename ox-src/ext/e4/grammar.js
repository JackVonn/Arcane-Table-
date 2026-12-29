
  /* ====================== e4: cards, players, votes, piles, life, oddities ====================== */
  const e4Cap = s => s.replace(rx('^[a-z]', ''), ch => ch.toUpperCase());
  const e4SUF = l => { for (const u of l.flatMap(([re, fn]) => re.split('$|^').map(alt => { const pat = alt.replace(rx('^\\^'), '').replace(rx('\\$$'), ''); const plain = pat.match(rx('^[a-z ]{4,}(?= |$)')); return { key: plain ? plain[0].trim().toLowerCase() : '', cut: new RegExp('^(.*?)(?:\\s+|, |^)(' + pat + ')$', 'i'), re: new RegExp('^(?:' + pat + ')$', 'i'), fn }; }))) SUFX.push(u); };
  const e4Ok = s => { try { const r = TEXTN(s); return r.ok && r.l.length > 0; } catch (e) { return false; } };
  const e4All = () => ({ h: { alts: [[]], card: true, spell: false }, mods: [], z: 'card', txt: 'card' });
  // "an instant card or a card with flash": one description made of several
  const e4Or = fs => { const last = fs[fs.length - 1], z = last.z !== 'card' ? last.z : (fs.find(f => f.z !== 'card') || last).z, zw = last.zw || (fs.find(f => f.zw) || {}).zw || null, card = fs.some(f => f.h.card); return { h: { alts: [[]], card, spell: false }, mods: [{ m: 'e4', k: 'or', fs: fs.map(f => ({ ...f, z, zw })) }], z, zw, txt: fs.map(f => f.txt).join(' or ') }; };
  const e4LIST = (s, first) => {                                // "a snow permanent card, a legendary card, or a Saga card" → the descriptions, or null
    const ps = s.split(rx(',? and/or (?:an? )?|, (?:or )?(?:an? )?| or (?:an? )?')).map(t => t.trim()).filter(Boolean); if (ps.length < 2) return null; const fs = ps.map(t => FILT(t)); return fs.every(Boolean) ? fs : null; };
  // rewriting a text before it is read: sentences that change an earlier one
  const e4PRE = [];                                            // [regular expression, replacement or function]
  // (an ability that resolves comes without its last full stop: the rules for whole texts still have to know it)
  const e4Pre = memo(t0 => { const run = s => { let t = s.includes(' ¦ ') && !rx('\\bwhen (?:you|they|that player|a player) do(?:es)?, ').test(s) ? s.split(' ¦ ').join('. ') : s; for (const [re, to] of e4PRE) t = t.replace(rx(re, 'g'), to); return t; }, a = String(t0), r = run(a); if (!a || rx('[.!?"]$').test(a)) return r; const b = run(a + '.'); return b === r + '.' ? r : b; });

  /* ---- slices of the list, most played cards first ---- */
  S(['transmute {A}', 'aftermath', 'fuse', 'changeling', 'undaunted', 'escalate {A}'], (e, s) => (e4KwDone(s) ? { a: 'nop' } : null));
  const e4KwDone = s => rx('^(?:transmute|undaunted|escalate|changeling|aftermath|fuse)\\b').test(s);
  S(['if ~ would be put into a graveyard from anywhere, reveal ~ and shuffle it into its owner\'s library instead', 'if ~ would be put into a graveyard from anywhere, exile it instead'], () => ({ a: 'nop' }));      // moveInst does this (gyInstead)
  // numbers at random
  V('choose', ['choose <l:\\d+(?:, \\d+)*,? or \\d+> at random'], e => ({ a: 'e4Num', l: e.l.match(rx('\\d+', 'g')).map(Number) }));
  // who did it, asked of each player
  PX(['each <w:player|opponent> who <v:searche[sd]|drew|discarded|sacrificed|exiled|revealed|returned|milled|cast|created> <r:.+> this way', 'each <w:player|opponent> who <v:searche[sd]|discarded|sacrificed|exiled|revealed|lost life|did|does|gained life|paid|returned|milled|copied it> this way'], (e, s) => { const v = { searches: 'searched', searched: 'searched', drew: 'drawn', discarded: 'discarded', sacrificed: 'sacrificed', exiled: 'exiled', revealed: 'revealed', returned: 'returned', milled: 'milled', created: 'created', cast: 'cast' }[e.v] || null, r = (e.r || '').trim(); let f = null; const m = r.match(rx('^(?:an?|one or more) (.+)$')); if (m && !rx('^(?:card|cards)$').test(m[1])) f = v ? FILT(m[1]) : null; return { p: 'e4', k: 'way', v, f, opp: e.w === 'opponent' ? 1 : 0 }; });
  QX(['the number of <w:opponent|player> <r:who .+>'], (e, s) => { const w = PP('each ' + s.slice(14)); return w ? { q: 'npl', who: w } : null; });
  QX(['the number of <w:card type|mana value|name|creature type|basic land type> among {O}'], e => ({ q: 'distinct', of: e.w + 's', o: toAll(e.O) }));
  QX(['the number of color among {O}'], e => ({ q: 'colors', o: toAll(e.O) }));
  // of what kind something is from now on: "It's a black Zombie in addition to its other colors and types."  "They're Vampires in addition to…"
  const e4KIND = (t0, dur) => { let t = t0.trim(), pt = null, m; const neg = rx("^(?:not|no longer) ").test(t); if (neg) return null; if ((m = t.match(rx('^(?:an? )?(\\d+)/(\\d+) (.+)$')))) { pt = m[1] + '/' + m[2]; t = m[3]; } const h = head(t.replace(rx('^(?:an? |and )'), '').replace(rx(' and ', 'g'), ' ')); if (!h || h.alts.length !== 1 || h.alts[0].some(q => q.not || (q.k === 'adj' && !['legendary', 'snow', 'basic', 'colorless'].includes(q.v)))) return null; return { l: h.alts[0].filter(q => q.k !== 'card' && q.k !== 'perm'), pt }; };
  const e4SING = { it: 'it', they: 'those', he: 'it', she: 'it' };
  const e4IS = (o, a, tail, add, kw, dur) => { const k = e4KIND(a); return k && (k.l.length || k.pt) ? { a: 'e4Is', o, l: k.l, pt: k.pt, add: add ? 1 : 0, kw: kw ? kw.kw : null, ab: kw ? kw.ab : null, dur: dur || null } : null; };
  const e4WHO = "it's|it is|they're|they are|he's|she's|that creature is|that card is|that permanent is|that token is|the token is|those creatures are|the creature is|those tokens are|the tokens are|those cards are|each of them is|those lands are|that land is|it";
  const e4Ob = w => ({ q: rx('^(?:they|those|each|the tokens)').test(w) ? 'those' : 'it' });
  S(['<w:' + e4WHO + '> {A} in addition to (its|their|his|her) other <t:colors and types|types and colors|creature types|types|card types|land types|colors|types and abilities>', '<w:' + e4WHO + '> {A} in addition to (its|their|his|her) other <t:colors and types|types and colors|creature types|types|card types|land types|colors> {D}'], (e, s) => (e.w === 'it' ? null : e4IS(e4Ob(e.w), e.A, e.t, 1, null, e.D)));
  S(['<w:it|they|that creature|that token|the token> (has|have|gains?) {K}(,)? and (is|are|it\'s|they\'re) {A} in addition to (its|their) other <t:colors and types|creature types|types>', '<w:it|they> (is|are) {A} in addition to (its|their) other <t:colors and types|creature types|types> and (has|have|gains?) {K}', "<w:it's|they're> {A} in addition to (its|their) other <t:colors and types|creature types|types> and (has|have|gains?) {K}"], e => e4IS(e4Ob(e.w), e.A, e.t, 1, e.K));
  S(["<w:it's|they're> {A} in addition to (its|their) other <t:colors and types|creature types|types>, and (has|have|gains?|it has|they have) {K}"], e => e4IS(e4Ob(e.w), e.A, e.t, 1, e.K));
  // "It's a Forest land." "It's a 2/2 Cyberman artifact creature." said of a face-down permanent
  S(["it's an? <a:(?:\\d+/\\d+ )?(?:colorless )?(?:[a-z]+ )+(?:land|artifact|artifact creature|enchantment|creature)>"], (e, s) => { const a = s.replace(rx("^it's an? "), ''), k = e4KIND(a); return k ? { a: 'e4Fd', l: k.l, pt: k.pt } : null; });
  V('turn', ['turn {O} face down', 'turn {O} face up'], (e, s) => ({ a: 'e4Turn', o: e.O, up: rx('up$').test(s) ? 1 : 0 }));

  /* a creature's own trigger for the turn: "Whenever that creature deals combat damage to a player this turn, draw that many cards." */
  S(['whenever <o:that creature|it|the creature|that permanent> <r:.+?> this turn, {A}', 'whenever <o:that creature|it> <r:.+?>, {A} this turn'], (e, s) => { const m = s.match(rx('^whenever (?:that creature|it|the creature|that permanent) (.+?)(?: this turn)?, (.+?)(?: this turn)?$')); if (!m) return null; const l = 'Whenever this creature ' + m[1] + ', ' + m[2].replace(rx('\\bthat creature\\b', 'g'), 'this creature') + '.'; return trigWatched(l) && effReads(m[2]) && lineOK(l) ? { a: 'pump', s: { q: 'it' }, m: null, kw: { kw: [], ab: [l] }, dur: 'eot', mine: 1 } : null; });
  V('choose', ['choose a player with <w:the most life|the least life|the most cards in hand|the highest life total|the lowest life total>( or tied for .+)?'], e => ({ a: 'e4Pl', w: e.w }));
  S(["{O} can't be blocked by creatures <w:that player controls|the chosen player controls|they control> this turn"], e => ({ a: 'e4NoBlk', o: e.O }));

  // a land card and/or an instant card from among them; "an artifact card, a creature card, and/or a land card"
  const e4PICKS = (s, from, opt) => { const ps = s.split(rx(',? and/or |, and |,? and |, ')).map(t => t.trim()).filter(Boolean); if (ps.length < 2) return null; const l = []; for (const p of ps) { const m = p.match(rx('^(up to )?(an?|one|two|three) (.+)$')); if (!m) return null; const f = FILT(m[3]) || (m2 => m2 && e4Or(m2))(e4LIST(m[3])); if (!f || !f.h.card) return null; const n = num1(m[2]); l.push({ q: 'pick', from, f, lo: opt || m[1] ? 0 : n, hi: n }); } return { q: 'list', list: l }; };
  NX(['<l:an? .+?> from among (them|those cards|the revealed cards|the milled cards|the cards)', '<l:up to one .+?> from among (them|those cards|the revealed cards|the milled cards|the cards)'], (e, s) => { const m = s.match(rx('^(.+?) from among (them|those cards|the revealed cards|the milled cards|the cards)$')); const from = rx('revealed').test(m[2]) ? { q: 'tag', tag: 'revealed' } : rx('milled').test(m[2]) ? { q: 'way', v: 'milled' } : { q: 'pile0' }, r = e4PICKS(m[1], from, rx('and/or').test(m[1])); if (r) return r; const o = e4LIST(m[1].replace(rx('^(?:up to one|an?) '), '')); return o && o.every(f => f.h.card) ? { q: 'pick', from, f: e4Or(o), lo: rx('^up to').test(m[1]) ? 0 : 1, hi: 1 } : null; });
  // each player goes through both halves before the next one starts, when the second half speaks of the first
  S(['<p:each player|each opponent|each other player|those players|each of those players> <r:.+>'], (e, s) => { const m = s.match(rx('^(each player|each opponent|each other player|those players|each of those players) (.+?),? (?:and )?then (.+)$')); if (!m || !rx('\\b(?:that many|that much|them|the rest|those cards|those|that card|the other|the difference|this way)\\b').test(m[3])) return null; const p = PP(m[1]), one = t => { const w = t.split(' ')[0].toLowerCase(), v = VERBW(w); if (!v) return null; const vp = v + t.slice(w.length); return VP(vp) || SEQ(vp) || ((q => q && { a: 'as', s: q })(VP(asYou(vp)) || SEQ(asYou(vp)))); }, a = one(m[2]), b = a && one(m[3]); return p && a && b ? { a: 'by', p, s: seq(a, b) } : null; });
  V('draw', ['draw that many cards <w:plus|minus> {N}'], e => ({ a: 'draw', n: { q: e.w === 'plus' ? 'add' : 'sub', a: { q: 'that' }, b: e.N } }));
  S(['draw that many cards and add that much <m:(?:\\{[WUBRGC]\\})+>'], e => ({ a: 'let', x: { q: 'that' }, s: seq({ a: 'draw', n: { q: 'x' } }, { a: 'mana', l: [e.m.toUpperCase()], n: { q: 'x' } }) }));
  V('add', ['add <n:that much|that many|' + NW1 + '> <m:\\{[WUBRGC]\\}>', 'add <m:(?:\\{[WUBRGC]\\})+> for each {A}'], e => { const n = e.A ? QTY('the number of ' + e.A) : NUM(e.n); return n == null ? null : { a: 'mana', l: [e.m.toUpperCase()], n }; });
  V('draw', ['draw 2ˣ cards'], () => ({ a: 'draw', n: { q: 'e4', k: 'pow2' } }));

  // conditions about how many
  const e4CNT = '(?:no|an?|exactly ' + NW1 + '|at least ' + NW1 + '|' + NW1 + ' or (?:more|fewer|less)|' + NW1 + ')';
  CX(['{P} (have|has|had) <n:exactly ' + NW1 + '|' + NW1 + ' or (?:more|fewer|less)|no|at least ' + NW1 + '> cards? in (your|their|his or her) hands?'], e => { const c = CNT(e.n); return c ? { c: 'cmp', a: { q: 'cards', who: e.P, z: 'hand' }, op: c.op, n: c.n } : null; });
  CX(['{P} (have|has|had) (fewer|less) than {N} cards in (hand|your hand|their hand)'], e => ({ c: 'cmp', a: { q: 'cards', who: e.P, z: 'hand' }, op: '<', n: e.N }));
  CX(['{P} (have|has|had) <w:more|fewer> cards in (hand|their hand|your hand) than {P2}'], e => ({ c: 'cmpP', a: e.P, b: e.P2, z: 'hand', op: e.w === 'more' ? '>' : '<' }));
  CX(['{P} (have|has) <n:' + e4CNT + '> {F}'], e => { const c = CNT(e.n); if (!c || e.F.z === 'battlefield' || e.F.z === 'card' || e.F.z === 'way') return null; return { c: 'cnt', o: { q: 'all', f: e.F }, op: c.op, n: c.n }; });
  CX(['there (is|are) an? {F} and an? {F2}', 'there (is|are) an? {F}, an? {F2}, and an? {F3}'], e => { const l = [e.F, e.F2, e.F3].filter(Boolean), z = l[l.length - 1]; if (z.z === 'card') return null; return { c: 'and', l: l.map(f => ({ c: 'cnt', o: { q: 'all', f: f.z === 'card' ? { ...f, z: z.z, zw: z.zw } : f }, op: '>=', n: 1 })) }; });
  CX(['{P} (has|have) the <w:most|least> life( or (is|are) tied for (the )?(most|least) life)?', '{P} (has|have) the <w:highest|lowest> life total( or (is|are) tied for (the )?(highest|lowest) life total)?'], (e, s) => ({ c: 'e4', k: 'life1', p: e.P, lo: rx('least|lowest').test(e.w) ? 1 : 0, tie: rx('tied').test(s) ? 1 : 0 }));
  CX(['{P} (has|have) the most cards in hand( or (is|are) tied for (the )?most cards in hand)?', '{P} (has|have) more cards in hand than each other player'], (e, s) => ({ c: 'e4', k: 'hand1', p: e.P, tie: rx('tied').test(s) ? 1 : 0 }));
  CX(['<n:one|two|three|four|five> or more of those creatures are attacking you( and/or planeswalkers you control)?', '<n:one|two|three|four|five> or more of those creatures are attacking you( or planeswalkers you control)?'], (e, s) => ({ c: 'e4', k: 'atkMe', n: num1(e.n), pw: rx('planeswalker').test(s) ? 1 : 0 }));
  CX(['{P} controlled {O}'], e => (['it', 'that', 'self', 'those', 'tag', 'way'].includes(e.O.q) ? { c: 'is', o: e.O, t: { m: 'ctrl', w: e.P }, not: 0 } : null));
  CX(['{O} entered (the battlefield )?this turn', '{O} entered( the battlefield)? under your control this turn'], e => (['it', 'that', 'self', 'those'].includes(e.O.q) ? { c: 'is', o: e.O, t: { m: 'fact', f: 'inT' }, not: 0 } : null));
  CX(['~ is your Ring-bearer'], () => ({ c: 'e4', k: 'ringB' })); CX(['the ring has tempted you <n:' + NW1 + '> or more times this game'], e => ({ c: 'e4', k: 'ringN', n: num1(e.n) }));
  CX(['(an opponent|any opponent) discarded a card this turn', 'a player discarded a card this turn', 'you discarded a card this turn', '{P} discarded <n:' + NW1 + '> or more cards this turn'], (e, s) => ({ c: 'e4', k: 'discT', p: e.P || (rx('oppon').test(s) ? { p: 'opps' } : rx('^you').test(s) ? { p: 'you' } : { p: 'all' }), n: e.n ? num1(e.n) : 1 }));
  CX(["you don't put (the|that) card into your hand", "you didn't put (the|that) card into your hand"], () => ({ c: 'e4', k: 'inHand', not: 1 }));
  CX(["{O}'s a card of {A}"], () => null);
  e4SUF([["of (?:that|the chosen) type$", () => [{ m: 'typC' }]], ["of ([A-Z][a-z]+)$", m => (subWord(m[1].toLowerCase()) || TY.includes(m[1].toLowerCase()) ? [{ m: 'e4', k: 'ofT', v: e4Cap(m[1].toLowerCase()) }] : null)],
    ["of a (creature )?type chosen this way$", () => [{ m: 'e4', k: 'typs' }]], ["(?:that aren't|that isn't|not) of a (?:creature )?type chosen this way$", () => [{ m: 'e4', k: 'typs', not: 1 }]],
    ["not (chosen|revealed|exiled|returned) this way$", m => [{ m: 'e4', k: 'notWay', v: m[1].toLowerCase() }]], ["that (?:weren't|wasn't) (chosen|revealed|exiled) this way$", m => [{ m: 'e4', k: 'notWay', v: m[1].toLowerCase() }]],
    ["that (?:weren't|wasn't) put there this way$", () => [{ m: 'e4', k: 'notWay', v: 'died' }]], ["(?:that (?:was|were) )?(?:manifested|cloaked) this way$", () => [{ m: 'way', v: 'manifested' }]],
    ["from the battlefield$", () => [{ m: 'zone', z: 'battlefield' }]], ["(?:that's |that are )?owned by (.+)$", m => { const p = PP(m[1]); return p ? [{ m: 'own', w: p }] : null; }]]);
  PX(['the voter', 'that voter', 'the player who (cast|gave) that vote'], () => ({ p: 'that' }));
  PX(["<w:~|this [a-z]+>'s owner"], () => ({ p: 'selfown' })); PX(["<o:[^,]+>'s controllers?"], (e, s) => { const o = NP(s.replace(rx("'s controllers?$"), '')); return o ? { p: 'ctrlO', o } : null; }); PX(["<o:[^,]+>'s owners?"], (e, s) => { const o = NP(s.replace(rx("'s owners?$"), '')); return o ? { p: 'ownO', o } : null; });
  PX(["each of that player's opponents", "each of their opponents", "that player's opponents"], () => ({ p: 'e4', k: 'oppsOf' }));

  // search for this or that
  NX(['<n:up to one|up to two|up to three|an?|another target|target|up to one target> <r:.+>'], (e, s) => { const m = s.match(rx('^(up to one|up to two|up to three|an?|target|up to one target) (.+)$')); if (!m || rx(', and an? ').test(s) || !rx(' or |, ').test(m[2]) || rx(' or (?:less|more|greater|fewer|higher|lower)\\b').test(m[2]) && !rx(' or an? ').test(m[2])) return null; const l = e4LIST(m[2]); if (!l) return null; const tg = rx('target').test(m[1]); if (!tg && !l.every(f => f.h.card || f.z !== 'battlefield')) return null; if (!l.some(f => f.h.card) && !tg) return null; const f = e4Or(l), lo = rx('^up to').test(m[1]) ? 0 : 1, hi = rx('two').test(m[1]) ? 2 : rx('three').test(m[1]) ? 3 : 1; return { q: tg ? 'target' : 'choose', f, lo, hi }; });
  NX(['any card'], () => ({ q: 'choose', f: e4All(), lo: 1, hi: 1 }));
  NX(['exactly {N} {F}'], e => ({ q: 'choose', f: e.F, lo: e.N, hi: e.N }));
  NX(['{W} (graveyard and hand|hand and graveyard|hand and/or graveyard)'], e => allCards('hand|graveyard', e.W));
  NX(['that {F}', 'the {F}'], (e, s) => (e.F.h.card && !e.F.mods.length && rx('^that|^the (?:nonland|permanent|creature|artifact|land|enchantment|instant|sorcery|legendary)').test(s) ? { q: 'e4', k: 'lastCard', f: e.F } : null));
  S(["return each other card exiled with (~|this [a-z]+) to its owner's graveyard", "return all other cards exiled with (~|this [a-z]+) to their owners' graveyards"], () => ({ a: 'move', o: { q: 'e4', k: 'heldBut' }, to: { z: 'graveyard', w: { p: 'ownx' } } }));
  V('reveal', ['reveal a card from your hand or the top card of your library'], () => ({ a: 'e4HandTop' }));
  S(["put {R} on it if it's {A} and {R2} on it if it's {A2}", "each of them enters with {R} on it if it's {A} and {R2} on it if it's {A2}"], (e, s) => { const d = [isDesc(e.A), isDesc(e.A2)], ob = { q: 'it' }; if (!d[0] || !d[1]) return null; const r = seq({ a: 'if', c: { c: 'is', o: ob, t: d[0].t, not: 0 }, s: { a: 'ctr', o: ob, k: e.R } }, { a: 'if', c: { c: 'is', o: ob, t: d[1].t, not: 0 }, s: { a: 'ctr', o: ob, k: e.R2 } }); return rx('^each').test(s) ? { a: 'eachO', o: { q: 'those' }, s: r } : r; });
  // "a white card, a blue card, and a black card": one of each
  NX(['<l:an? .+>'], (e, s) => { if (rx(' or ').test(s) || !rx(', and an? ').test(s)) return null; const l = s.split(rx(', (?:and )?(?=an? )')).map(t => FILT(t.replace(rx('^an? '), ''))); return l.length > 1 && l.every(f => f && f.h.card) ? { q: 'list', list: l.map(f => ({ q: 'choose', f, lo: 1, hi: 1 })) } : null; });
  e4PRE.push(["(At the beginning of the next end step, return (?:each of them|them|those cards|that card|it) to the battlefield under (?:its|their) owner(?:'s|s') control)\\. (Each of them enters with an additional [^.]+)\\.", '$1, then e4§ $2.']);
  S(['e4§ {A}'], (e, s) => SEQ(s.replace(rx('^e4§ '), '').replace(rx('^[A-Z]', ''), c => c.toLowerCase())));
  V('return', ['return {O} to {W} graveyards?', 'return {O} from {W2} exile to {W} graveyards?'], e => ({ a: 'move', o: e.O, to: { z: 'graveyard', w: e.W } }));
  V('return', ["return all {F} to their owners' hands except for {A}"], e => { const l = e.A.split(rx(',? and |, ')).map(t => head(t)); return l.every(Boolean) ? { a: 'move', o: { q: 'all', f: { ...e.F, mods: [...e.F.mods, ...l.map(f => ({ m: 'is', f, not: 1 }))] } }, to: { z: 'hand', w: { p: 'ownx' } }, ret: 1 } : null; });
  V('shuffle', ['shuffle {O} into {W} library from {W2} graveyard'], e => ({ a: 'move', o: e.O, to: { z: 'library', pos: 'shuffle', w: e.W } }));
  V('manifest', ['manifest {N} cards? from (your|their) hands?', 'manifest that card', 'manifest it', 'manifest them'], e => ({ a: 'e4Manif', n: e.N != null ? e.N : null }));
  V('investigate proliferate populate', ['<v:investigate|proliferate|populate> {N} times', '<v:investigate|proliferate|populate> <t:twice|three times|four times>', '<v:investigate|proliferate|populate>( once)? for each {A}', '<v:investigate|proliferate|populate> a number of times equal to {Q}', '<v:investigate|proliferate|populate> {N} (more|additional) times?'], e => { const p = engQ(e4Cap(e.v) + '.'), n = e.t ? { twice: 2, 'three times': 3, 'four times': 4 }[e.t] : e.N != null ? e.N : e.Q != null ? e.Q : QTY('the number of ' + e.A); return p && n != null ? { a: 'timesDo', n, s: { a: 'eng', prog: p } } : null; });
  S(['{P} also {A}'], (e, s) => SEQ(s.replace(rx(' also '), ' ')));
  S(['shuffle your library, then <v:reveal|exile> cards from the top of it until you <w:reveal|exile> {N} {F}'], e => seq({ a: 'shuffle', w: { p: 'you' } }, { a: 'until', w: { p: 'you' }, n: e.N, f: e.F, ...(e.v === 'reveal' ? { rev: 1 } : { ex: 1 }) }));
  V('exile', ['exile <n:one|two|three>( of them| of those cards)? face down and put the (rest|other|others) {Z}'], e => seq({ a: 'exile', o: { q: 'pick', from: { q: 'those' }, lo: num1(e.n), hi: num1(e.n) }, fd: 1 }, { a: 'e4Rest', to: e.Z }));
  V('look', ['look at the top {N} cards of {W} library, exile <n:one|two|three> of them face down, then put the rest {Z}'], e => seq({ a: 'look', o: { q: 'top', n: e.N, w: e.W } }, { a: 'exile', o: { q: 'pick', from: { q: 'those' }, lo: num1(e.n), hi: num1(e.n) }, fd: 1 }, { a: 'e4Rest', to: e.Z }));
  V('put', ['put {O} into {W} (hand or graveyard)'], e => ({ a: 'e4Two', o: e.O, l: [{ z: 'hand', w: e.W }, { z: 'graveyard', w: e.W }], t: ['Hand', 'Graveyard'] }));
  S(['you may put {F} from {W} hand onto the battlefield for each {A}'], () => null);
  V('put', ['put an? {F} from {W} hand onto the battlefield for each <w:[a-z]+?(?= vote)> vote'], e => ({ a: 'move', o: { q: 'choose', f: { ...e.F, z: 'hand', zw: e.W }, lo: 0, hi: { q: 'votes', w: e.w } }, to: { z: 'battlefield' } }));
  V('put', ['put {O} <t:second|third|fourth|fifth|sixth|seventh> from the (top|bottom)', 'put {O} into {W} library <t:second|third|fourth|fifth|sixth|seventh> from the (top|bottom)', 'put {O} into {W} library <t:second|third|fourth|fifth|sixth|seventh> from the (top|bottom) or on the (top|bottom)'], (e, s) => { const n = ORD[e.t], bot = rx('from the bottom').test(s); return { a: 'move', o: e.O, to: { z: 'library', pos: bot ? { q: 'e4', k: 'fromBottom', n } : n, w: e.W || { p: 'ownx' } } }; });
  V('put', ["put {O} into (your|its owner's|their owner's) library <t:second|third|fourth|fifth|sixth|seventh> from the top or on the bottom"], e => ({ a: 'e4Two', o: e.O, l: [{ z: 'library', pos: ORD[e.t], w: { p: 'ownx' } }, { z: 'library', pos: 'bottom', w: { p: 'ownx' } }], t: [e4Cap(e.t) + ' from the top', 'Bottom'], own: 1 }));
  V('put', ['put {O} onto the battlefield under (your|their) control tapped and attacking that player or a planeswalker they control', 'put {O} onto the battlefield tapped and attacking that player or a planeswalker they control'], e => ({ a: 'move', o: e.O, to: { z: 'battlefield', w: { p: 'by' }, tap: 1, atk: 1 } }));
  V('put', ['put {O} onto the battlefield from the command zone'], e => ({ a: 'move', o: e.O, to: { z: 'battlefield' } }));
  S(['you may look at and <v:play|cast> {A}'], (e, s) => SEQ(s.replace(rx('look at and '), '')));
  S(['<x:.+> and mana of any type can be spent to cast (that spell|it|them|those spells|spells this way)'], (e, s) => { const r = SEQ(s.replace(rx(',? and mana of any type can be spent to cast .+$'), '')); return r ? seq(r, { a: 'anymana' }) : null; });
  // damage to what a creature attacks
  V('o:deal', ["deal {N} damage to the player or planeswalker <w:it's attacking|that creature is attacking|~ is attacking|this creature is attacking|that creature's attacking|he's attacking|she's attacking>", "deal damage equal to {Q} to the player or planeswalker <w:it's attacking|that creature is attacking|~ is attacking|this creature is attacking>", 'deal {N} damage to the player, planeswalker, or battle <w:it\'s attacking|that creature is attacking>'], (e, s) => { const o = { q: rx('^that').test(e.w) ? 'that' : rx('^it').test(e.w) ? 'it' : 'self', ty: 'creature' }; return { a: 'dmg', n: e.N != null ? e.N : e.Q, to: [{ pl: { p: 'e4', k: 'atkP', o } }, { ob: { q: 'e4', k: 'atkW', o } }] }; });
  V('o:gain', ['gain (your|their) choice of {A} {D}', 'gain your choice of {A}'], e => { const l = e.A.split(rx(',? or |, ')).map(t => t.trim().toLowerCase()); return l.length > 1 && l.every(k => { const q = KWS(k); return q && q.kw.length === 1 && !q.ab.length; }) ? { a: 'pump', m: null, kw: { kw: l, ab: [] }, dur: e.D || 'ever', pick: 1 } : null; });
  V('o:gain', ['gain (that ability|the chosen ability|the chosen keyword) {D}', 'gain (that ability|the chosen ability)'], e => ({ a: 'e4Opt', dur: e.D || 'ever' }));
  S(['(it|that spell) gains <k:rebound|sunburst|storm|cascade>'], e => ({ a: 'e4Sp', k: e.k }));
  V('roll', ['roll two d<d:\\d+> and choose one result'], e => ({ a: 'e4Two2', d: +e.d }));
  QX(['that result', 'the chosen result'], () => ({ q: 'roll' })); QX(['the other result'], () => ({ q: 'e4', k: 'other' }));
  S(["if one or more opponents had the highest result, ~ can't attack those players or planeswalkers they control this combat", "if one or more opponents had the highest result, this creature can't attack those players or planeswalkers they control this combat"], () => ({ a: 'e4ChaosD' }));
  S(['then exile each permanent unless it\'s colorless or it\'s only the color its controller chose', 'exile each permanent unless it\'s colorless or it\'s only the color its controller chose'], () => ({ a: 'e4OneCol' }));
  // from among the permanents: an artifact, a creature, an enchantment, and a planeswalker
  S(['you choose from among the {F} that player controls {A}', 'you choose from among the {F} that player controls {A}'], e => { const l = e4KINDS(e.A); return l ? { a: 'e4Kinds', l, f: e.F, by: 'you' } : null; });
  V('choose', ['choose {A} from among (the )?{F} (they|you) control', 'choose from among (the )?{F} (they|you) control {A}'], e => { const l = e4KINDS(e.A); return l ? { a: 'e4Kinds', l, f: e.F } : null; });
  const e4KINDS = s => { const ps = s.split(rx(',? and/or |,? and |, ')).map(t => t.trim()).filter(Boolean), l = []; if (ps.length < 2) return null; for (const p of ps) { const m = p.match(rx('^(?:an?|one) (.+)$')), f = m && FILT(m[1]); if (!f) return null; l.push(f); } return l; };
  V('sacrifice', ['sacrifice the rest'], () => ({ a: 'e4SacRest' }));
  // other players in turn: "Choose a second player to draw a card."
  S(['choose a (second|third|fourth|different|another) player to {A}'], e => { const r = SEQ('that player ' + e.A.replace(rx('^(\\w+)'), w => (Object.entries(VB).find(([k, v]) => v === w.toLowerCase()) || [w])[0])); return r ? { a: 'e4Next', s: r } : null; });
  // the top cards of two libraries
  S(['you and target opponent each reveal the top card of your library', 'you and target opponent each reveal the top card of (your|their) library'], () => ({ a: 'e4Duel', k: 0, p: { p: 'target', opp: true, lo: 1, hi: 1 } }));
  S(['you each lose life equal to the mana value of the card revealed by the other player'], () => ({ a: 'e4Duel', k: 1 })); S(['you each put the card you revealed into your hand'], () => ({ a: 'e4Duel', k: 2 }));
  S(['only creatures can be enchanted this way'], () => ({ a: 'nop' }));
  S(['{O} loses all abilities until your next turn'], e => ({ a: 'e4NoAb', o: e.O }));
  S(['if it\'s a creature, it also has base power and toughness <p:\\d+/\\d+> until your next turn'], e => ({ a: 'if', c: { c: 'is', o: { q: 'it' }, t: { m: 'is', f: head('creature') }, not: 0 }, s: { a: 'e4BaseN', p: e.p } }));
  // votes
  const e4WORDS = s => { const l = s.trim().replace(rx('^either '), '').split(rx(',? or |, ')).map(t => t.trim().toLowerCase()).filter(Boolean); return l.length > 1 && l.every(t => rx('^[a-z][a-z\' -]{1,24}$').test(t) && !rx('^(?:an?|the|one|up|target|that|those|it) ').test(t)) ? l : null; };
  V('vote', ['vote for {A}', 'secretly vote for {A}', 'secretly votes for {A}, then those votes are revealed', 'vote for {A}, then those votes are revealed'], (e, s) => { const l = e4WORDS(e.A); return l ? { a: 'e4Vote1', l } : null; });
  S(['{P} <v:votes|secretly votes|secretly chooses|chooses> <r:.+>'], (e, s) => { if (!['all', 'opps', 'others'].includes(e.P.p)) return null; const m = s.match(rx(' (?:secretly )?(votes|chooses) (?:for )?(.+?)(?:, then (?:those votes|the choices|those choices|all (?:the )?choices) are revealed)?$')); if (!m) return null; const l = e4WORDS(m[2]); return l ? { a: 'e4Vote', who: e.P, l, sec: rx('secretly').test(s) ? 1 : 0, ch: m[1].toLowerCase() === 'chooses' ? 1 : 0 } : null; });
  PX(['each <w:player|opponent> who (chose|voted for|choose|secretly chose) <o:[a-z][a-z\' -]*>'], e => (e4Bad(e.o) ? null : { p: 'e4', k: 'voted', w: e.o, opp: e.w === 'opponent' ? 1 : 0 }));
  const e4Bad = w => rx('this way|^(?:an?|the|to|one|not|it|that) ').test(w);
  CX(['each <w:player|opponent> (chose|voted for) <o:[a-z][a-z\' -]*>'], e => (e4Bad(e.o) ? null : { c: 'e4', k: 'allVoted', w: e.o, opp: e.w === 'opponent' ? 1 : 0 }));
  S(['for each <w:[a-z][a-z\' -]*?(?= votes?)> vote, {S}'], e => ({ a: 'e4EachV', w: e.w, s: e.S })); QX(['the number of <w:[a-z][a-z\' -]*?(?= votes?)> votes?', 'each <w:[a-z][a-z\' -]*?(?= votes?)> vote'], e => ({ q: 'votes', w: e.w }));
  CX(['<w:[a-z][a-z\' -]*?(?= (?:gets|receives|has) )> (gets|receives|has) more votes'], e => ({ c: 'e4', k: 'voteTop', w: e.w })); CX(['<w:[a-z][a-z\' -]*?(?= (?:gets|receives|has) )> (gets|receives|has) more votes or the vote is tied', 'the vote is tied or <w:[a-z][a-z\' -]*?(?= (?:gets|receives|has) )> (gets|receives) more votes'], e => ({ c: 'e4', k: 'voteTop', w: e.w, tie: 1 })); CX(['the vote is tied', 'the votes are tied'], () => ({ c: 'e4', k: 'voteTie' }));
  NX(['a permanent owned by the voter'], () => ({ q: 'choose', f: { h: head('permanent'), mods: [{ m: 'own', w: { p: 'that' } }], z: 'battlefield', zw: null, txt: 'permanent owned by that player' }, lo: 1, hi: 1 }));
  V('reveal', ['reveal cards from the top of your library until you reveal an? {F} for each <w:[a-z]+?(?= vote)> vote'], e => ({ a: 'until', w: { p: 'you' }, n: { q: 'votes', w: e.w }, f: e.F, rev: 1 }));
  // draws that turn into something else
  S(['the next time <p:they|you|that player|target player> would draw a card this turn, instead they exile the top card of their library'], e => ({ a: 'e4DrawX', k: 'exile' }));
  QX(['the total amount of life {P} lost this turn', 'the amount of life {P} lost this turn'], e => ({ q: 'lostT', who: e.P })); QX(['your starting life total', 'their starting life total'], () => ({ q: 'e4', k: 'start' }));
  // for the turn: cards that would go to your graveyard
  S(['if a card would be put into your graveyard from anywhere this turn, exile that card instead', 'if a card would be put into your graveyard from anywhere this turn, exile it instead'], () => ({ a: 'e4GyEx' }));
  S(["players can't lose life this turn and players can't lose the game or win the game this turn"], () => ({ a: 'e4Everybody' }));
  S(["players can't cast {A} until the end of your next turn", "until the end of your next turn, players can't cast {A}"], (e, s) => { const line = "Players can't cast " + e.A + '.'; return emblemReads(line) ? { a: 'rule', line, dur: 'e4nextEnd' } : null; });
  S(['there is an additional beginning phase after this (phase|one)'], () => ({ a: 'e4Beg' })); CX(["it's the first end step of the turn"], () => ({ c: 'e4', k: 'end1' })); S(['there is an additional end step after this step', 'there is an additional end step after this one'], () => ({ a: 'e4End' }));
  S(['as many times as you choose, you may exile the top card of your library'], () => ({ a: 'e4Dance' }));
  V('search', ['search your library for {O}, then shuffle and put that card <t:third|second|fourth|fifth|seventh|tenth> from the top'], e => seq({ a: 'search', w: { p: 'you' }, z: ['library'], o: e.O }, { a: 'shuffle', w: { p: 'you' } }, { a: 'move', o: { q: 'tag', tag: 'found' }, to: { z: 'library', pos: ORD[e.t], w: { p: 'you' } } }));
  S(['for each card type, you may put a card of that type from among (the revealed cards|them|those cards) into your hand', 'for each card type, you may put a card of that type from among (the revealed cards|them|those cards) onto the battlefield'], (e, s) => ({ a: 'e4PerType', to: rx('battlefield$').test(s) ? 'battlefield' : 'hand' }));
  // Explore the Vastlands
  S(['each player looks at the top {N} cards of their library and may reveal {A} from among them'], e => { const r = e4PICKS(e.A, { q: 'pile0' }, 1); return r ? { a: 'by', p: { p: 'all' }, s: seq({ a: 'look', o: { q: 'top', n: e.N, w: { p: 'by' } } }, { a: 'e4Rev', o: r }, { a: 'e4Keep' }) } : null; });
  S(['each player puts the cards they revealed this way into their hand and the rest {Z}'], e => ({ a: 'by', p: { p: 'all' }, s: seq({ a: 'e4Load' }, { a: 'move', o: { q: 'e4', k: 'mineRev' }, to: { z: 'hand', w: { p: 'ownx' } } }, { a: 'e4Rest', to: e.Z }) }));
  NX(['~ in your graveyard'], () => ({ q: 'self' }));
  S(['return target commander you own from the battlefield to your hand'], () => ({ a: 'e4CmdHand', o: { q: 'target', f: { h: head('commander'), mods: [{ m: 'own', w: { p: 'you' } }], z: 'battlefield', zw: null, txt: 'commander you own' }, lo: 1, hi: 1 } }));
  S(['you may play it until you exile another card with (~|this [a-z]+)'], () => ({ a: 'e4Until1' }));


  /* ---- corrections and more, second round ---- */
  const e4PAIR = [];                                           // two sentences that only mean something together: (a, b) → node | null
  const e4Pair = (a, b) => { for (const f of e4PAIR) { const r = f(a, b); if (r) return r; } return null; };
  const e4Sg = w => { const l = w.toLowerCase(), c = [l.replace(rx('s$'), ''), l.replace(rx('es$'), ''), l.replace(rx('ies$'), 'y'), l.replace(rx('ves$'), 'f'), l.replace(rx('men$'), 'man')].filter(v => v !== l && subWord(v)); return c.length ? e4Cap(c[0]) : w; };
  e4PRE.push(["\\bIf you (?:don't|didn't) put (?:the|that) card into your hand,", "If that card isn't in your hand,"], ["\\bif you (?:don't|didn't) put (?:the|that) card into your hand,", "if that card isn't in your hand,"],
    [",? and mana of any type can be spent to cast (?:that spell|it|them|those spells|spells this way)\\.", '. e4any.'], [",? and you may spend mana as though it were mana of any (?:color|type) to cast (?:that spell|it|them|those spells|spells this way|that card)\\.", '. e4any.'],
    ["(target creatures) each (gets?|gain) (?=[^.]* and gain)", '$1 $2 '],
    ["(If each opponent chose [a-z]+, [^.]+\\. )If (each opponent chose [a-z]+, [^.]+\\. Otherwise, )", '$1Otherwise, if $2'],
    ["instead they exile the top card of their library\\. They may play it this turn\\.", 'instead they exile the top card of their library and they may play it this turn.']);
  S(['e4any', 'if you cast a spell this way, you may spend mana as though it were mana of any (type|color) to cast (it|that spell)', 'you may spend mana as though it were mana of any (type|color) to cast (that spell|it|them|those spells|spells this way)', 'mana of any type can be spent to cast (that spell|it|them|those spells|spells this way)'], () => ({ a: 'anymana' }));
  S(['the next time <p:they|you|that player|target player> would draw a card this turn, instead they exile the top card of their library and they may play it this turn'], () => ({ a: 'e4DrawX', k: 'play' }));
  S(["<o:~|this [a-z]+>'s owner shuffles (it|~) into (their|his or her|its owner's) library"], () => ({ a: 'move', o: { q: 'self' }, to: { z: 'library', pos: 'shuffle', w: { p: 'selfown' } } }));
  V('tap', ['tap X untapped {F}', 'tap any number of untapped {F}'], (e, s) => (rx('^tap X ', '').test(s) && e.F.z === 'battlefield' ? { a: 'e4TapX', f: e.F } : null));
  S(['you may tap X untapped {F}'], e => (e.F.z === 'battlefield' ? { a: 'e4TapX', f: e.F } : null));
  // Planechase does not exist in these games: a player can't planeswalk, chaos ensues for nobody (rules 701.31a, 901.3)
  for (const v of ['planeswalk', 'chaos ensues', 'roll the planar die', 'you planeswalk']) S([v, 'you may ' + v], () => ({ a: 'e4Plane' }));
  CX(['<w:[a-z][a-z\' -]*?(?= gets )> gets more votes', '<w:[a-z][a-z\' -]*?(?= gets )> gets more votes or the vote is tied', '<w:[a-z][a-z\' -]*?(?= gets )> gets at least as many votes'], (e, s) => ({ c: 'e4', k: 'voteTop', w: e.w, tie: rx('tied$|at least').test(s) ? 1 : 0 }));



  /* ---- third round: whole texts of single cards, what happened this turn, choices made in secret, piles ---- */
  // a text that only makes sense as a whole is replaced by one made-up sentence, which one rule reads
  let e4WN = 0;
  const e4Esc = t => t.replace(rx('[.*+?^(){}|\\[\\]\\\\$]', 'g'), q => '\\' + q);
  const e4W = (txt, fn, ph, slot) => { const id = 'xw' + 'abcdefghijklmnopqrstuvwxyz'[Math.floor(e4WN / 26)] + 'abcdefghijklmnopqrstuvwxyz'[e4WN++ % 26]; for (const t of [].concat(txt)) e4PRE.push(['[' + t[0].toUpperCase() + t[0].toLowerCase() + ']' + e4Esc(t.slice(1)), e4Cap(id) + (ph ? ' with ' + ph : '') + '.']); S([id + (ph ? ' with {' + (slot || 'P') + '}' : '')], fn); };
  const e4TX = t => { const r = TEXTN(t); return r.ok && r.l.length ? (r.l.length > 1 ? { a: 'seq', l: r.l } : r.l[0]) : null; };      // a node made of words
  const e4YOU = { p: 'you' };
  // short names of legends that the page does not turn into "~"
  e4PRE.push(['\\b(?:Acererak|Asmodeus|Crovax)\\b(?! the| of)', '~'], ["\\b([Ii])f there's (an?|no|one|two|three|four|five|six|seven) ", '$1f there is $2 '], ["\\b([Ii])f there're ", '$1f there are ']);

  // ----- what happened this turn: {A} this turn -----
  const e4NOUN = w0 => {                                       // "nontoken creatures you controlled" → { h, ctl, other }
    let w = w0.trim(), m; const q = {};
    if ((m = w.match(rx('^(.+?) (?:that )?(you|an opponent|that player|your opponents) (?:controlled|owned)$')))) { q.ctl = rx('oppon').test(m[2]) ? { p: 'opps' } : PP(m[2]); w = m[1]; }
    if ((m = w.match(rx('^(?:an)?other (.+)$')))) { q.other = 1; w = m[1]; }
    if (rx('^cards?$').test(w)) return q; const f = FILT(w); if (!f || f.mods.length) return null; q.h = { ...f.h, card: false }; return q;
  };
  const e4CNTR = rx('^(no|an?|another|one or more|at least [a-z]+|(?:one|two|three|four|five|six|seven|eight|nine|ten) or more|exactly [a-z]+) (.+)$');
  const e4MV = s => {                                          // what moved: { from, notFrom, to, own, … }
    const t = s.trim(); let m, q = null; const ownOf = w => { const l = w.toLowerCase(); return l === 'a' || l === 'the' ? null : l === "an opponent's" ? { p: 'opps' } : POSS(w); };
    if ((m = t.match(rx("^(.+?) (?:was|were|has been|have been|that was|that were)?(?: )?(?:put|returned) (?:into|to) (your|a|their|that player's|an opponent's|target player's|target opponent's) (graveyard|hand|exile)( from (?:the battlefield|your library|their library|that player's library|anywhere other than the battlefield|anywhere|your graveyard|your hand))?$")))) {
      q = { t: m[3].toLowerCase(), noun: m[1] }; const o = ownOf(m[2]); if (o) q.own = o; const f = (m[4] || '').toLowerCase(); if (rx('other than').test(f)) q.nf = 'battlefield'; else if (rx('battlefield').test(f)) q.f = 'battlefield'; else if (rx('library').test(f)) q.f = 'library'; else if (rx('graveyard').test(f)) q.f = 'graveyard'; else if (rx('hand$').test(f)) q.f = 'hand';
    } else if ((m = t.match(rx('^(.+?) (?:that )?died(?: under your control)?$')))) q = { f: 'battlefield', t: 'graveyard', noun: m[1], ...(rx('under your control$').test(t) ? { ctl: { p: 'you' } } : {}) };
    else if ((m = t.match(rx('^(.+?) (?:that )?left (your|a) graveyard$')))) q = { f: 'graveyard', nt: 'graveyard', noun: m[1], ...(m[2].toLowerCase() === 'your' ? { own: { p: 'you' } } : {}) };
    else return null;
    return q;
  };
  const e4MVN = (q, noun) => { const n = e4NOUN(noun); if (!n) return null; const { noun: z, ...r } = q; return { ...r, ...n, ctl: n.ctl || r.ctl || null }; };
  CX(['{A} this turn'], e => {
    let m; const q = e4MV(e.A); if (q && (m = q.noun.match(e4CNTR))) { const c = m[1].toLowerCase() === 'another' ? { op: '>=', n: 1 } : CNT(m[1]), k = c && e4MVN(q, (m[1].toLowerCase() === 'another' ? 'other ' : '') + m[2]); if (k) return { c: 'e4', k: 'mv', q: k, op: c.op, n: c.n }; }
    if ((m = e.A.match(rx("^you(?:'ve| have)? cycled (two|three|one) or more cards$")))) return { c: 'e4', k: 'cycT', n: num1(m[1]) };
    if ((m = e.A.match(rx("^(.+?) (gained or lost|lost or gained|gained|lost)( [0-9]+ or more)? life$")))) { const p = PP(m[1]); if (!p) return null; const n = m[3] ? parseInt(m[3], 10) : 1, one = k => ({ c: 'cmp', a: { q: k, who: p }, op: '>=', n }); return rx('or').test(m[2]) ? { c: 'or', l: [one('gainT'), one('lostT')] } : one(m[2].toLowerCase() === 'lost' ? 'lostT' : 'gainT'); }
    if ((m = e.A.match(rx("^an? (.+?) entered(?: the battlefield)? under your control$")))) { const n = e4NOUN(m[1]); return n && n.h ? { c: 'e4', k: 'entT', h: n.h } : null; }
    if (rx("^you (?:didn't|did not|haven't) play(?:ed)? a land$").test(e.A)) return { c: 'e4', k: 'noLand' };
    return null;
  });
  QX(['the number of {A} this turn', 'the total number of {A} this turn'], e => { const q = e4MV(e.A), k = q && e4MVN(q, q.noun); if (k) return { q: 'e4', k: 'mv', w: k }; const m = e.A.match(rx('^creatures? (you controlled|that player controlled) that dealt combat damage to (?:a player|you|an opponent)$')); return m ? { q: 'e4', k: 'hitters', p: rx('^you').test(m[1]) ? { p: 'you' } : { p: 'that' } } : null; });
  CX(["you've cycled a card named ~ <n:" + NW1 + "> or more times this game", "you have cycled a card named ~ <n:" + NW1 + "> or more times this game"], e => ({ c: 'e4', k: 'cycG', n: num1(e.n) }));
  e4SUF([['that (?:was|were) put (?:there|into (?:that|your|a|their|its owner\'s) graveyard) from the battlefield this turn$', () => [{ m: 'e4', k: 'mvd', f: 'battlefield' }]], ['that (?:was|were) put (?:there|into (?:that|your|a|their|its owner\'s) graveyard)(?: from anywhere)? this turn$', () => [{ m: 'e4', k: 'mvd' }]], ['that (?:was|were) put (?:there|into (?:that|your|a|their) graveyard) from anywhere other than the battlefield this turn$', () => [{ m: 'e4', k: 'mvd', nf: 'battlefield' }]],
    ['(?:that has|that have|with) an? Adventure$', () => [{ m: 'e4', k: 'st', v: 'adv' }]], ["that's double-faced$", () => [{ m: 'e4', k: 'st', v: 'dfc' }]], ["that isn't exactly two colors$", () => [{ m: 'e4', k: 'st', v: 'not2' }]], ["that's exactly two colors$", () => [{ m: 'e4', k: 'st', v: 'two' }]], ['with enchant creature$', () => [{ m: 'e4', k: 'st', v: 'enchC' }]],
    ['with (?:eternalize or embalm|embalm or eternalize)$', () => [{ m: 'e4', k: 'st', v: 'embet' }]], ['exiled (?:with|by) (?:it|him|her|them)$', () => [{ m: 'e4', k: 'held' }]],
    ["that player or that planeswalker's controller controls$|the player or that planeswalker's controller controls$|that player or that permanent's controller controls$", () => [{ m: 'e4', k: 'tgc' }]]]);
  e4PRE.push(['\\bdouble-faced card\\b', "card that's double-faced"]);

  // ----- cards, one after the other -----
  S(['you may reveal an? {A} you own from outside the game or choose an? face-up {F} you own in exile', 'you may choose an? face-up {F} you own in exile or reveal an? {A} you own from outside the game'], e => (e.F.h.card ? { a: 'may', who: e4YOU, txt: 'choose a face-up card you own in exile', s: { a: 'chooseO', o: { q: 'choose', f: { ...e.F, z: 'exile', mods: [...e.F.mods, { m: 'own', w: e4YOU }, { m: 'e4', k: 'st', v: 'fup' }] }, lo: 1, hi: 1 } } } : null));
  S(['you may reveal {A} you own from outside the game', 'you may reveal {A} you own from outside the game and put (it|that card|them) into your hand', 'you may put {A} you own from outside the game into your hand', 'you may cast {A} you own from outside the game', 'you may choose {A} you own from outside the game'], () => ({ a: 'e4Wish' }));
  S(['recruit', 'you recruit'], () => e4TX('Draw a card, then discard a card. If you discarded a nonland card this way, create a 1/1 white Human Soldier creature token.'));
  S(['{O} phases out until {A} leaves the battlefield'], e => ({ a: 'e4Phase', o: e.O })); S(['tap (that creature|that permanent|it) as it phases in this way'], () => ({ a: 'e4Phase', tap: 1 }));
  S(["until your next upkeep, {O} can't phase out", "{O} can't phase out until your next upkeep"], e => ({ a: 'e4NoPh', o: e.O }));
  NX(['target loyalty ability( of a planeswalker)?'], () => ({ q: 'target', f: { h: { alts: [[]], card: false, spell: false }, mods: [{ m: 'e4', k: 'loyab' }], z: 'stack', zw: null, txt: 'loyalty ability of a planeswalker' }, lo: 1, hi: 1 }));
  e4PRE.push(['\\b(Each player may draw a card), then each (player who drew a card this way gains 1 life\\.)', '$1. Each $2']);      // Kwain: first all of them draw
  e4PRE.push(['\\bfrom among those exiled cards\\b', 'from among those cards'], ["\\b([Ee])xile cards equal to (its mana value|its power) from the top of (target player's|target opponent's|its owner's|that player's) library\\b", '$1xile the top X cards of $3 library, where X is $2']);      // Stolen Strategy, Rakdos, Dead Man's Chest
  // both things are done by the same players, whoever "it" is by then (Bounty Board)
  e4W("each of its controller's opponents draws a card and gains 2 life", () => ({ a: 'by', p: { p: 'e4', k: 'oppsOf', o: { q: 'it' } }, s: { a: 'seq', l: [{ a: 'draw', n: 1 }, { a: 'life', n: 2, sg: 1 }] } }));
  PX(["each of its controller's opponents", "each of that creature's controller's opponents"], () => ({ p: 'e4', k: 'oppsOf', o: { q: 'it' } })); PX(['each player on your team'], () => e4YOU);
  S(['(that creature|it|that card|that permanent|that token) is <c:white|blue|black|red|green|colorless> and is an? {A} in addition to its other creature types'], e => { const k = e4KIND(e.A); return k ? seq({ a: 'e4Is', o: { q: 'it' }, l: [e.c === 'colorless' ? { k: 'adj', v: 'colorless' } : head(e.c + ' card').alts[0].find(q => q.k === 'col')], add: 0 }, { a: 'e4Is', o: { q: 'it' }, l: k.l, pt: k.pt, add: 1 }) : null; });
  e4SUF([['attacking (your opponents|your opponent) and/or planeswalkers (?:they|your opponents) control$', () => [{ m: 'e4', k: 'atkS', p: { p: 'opps' } }]], ['attacking you and/or (?:a planeswalker|planeswalkers) you control$', () => [{ m: 'e4', k: 'atkS', p: { p: 'you' } }]]]);
  S(['put all commanders you own from the command zone and from your graveyard into your hand'], () => ({ a: 'move', o: { q: 'all', f: { h: { alts: [[]], card: true, spell: false }, mods: [{ m: 'own', w: e4YOU }, { m: 'e4', k: 'st', v: 'cmdr' }], z: 'command|graveyard', zw: null, txt: 'commander you own' } }, to: { z: 'hand', w: { p: 'ownx' } } }));
  S(['flip a coin until you lose a flip or choose to stop flipping'], () => ({ a: 'e4Gambit' })); S(['if you lose a flip, ~ has no effect'], () => ({ a: 'nop' })); CX(['you win <n:one|two|three|four|five> or more flips'], e => ({ c: 'e4', k: 'won', n: num1(e.n) }));
  V('lose', ['lose a third of (your|their) life, rounded <u:up|down>'], e => ({ a: 'life', sg: -1, n: { q: 'e4', k: 'frac', a: { q: 'life', who: { p: 'by' } }, d: 3, up: e.u === 'up' ? 1 : 0 } }));
  V('note', ['note your life total'], () => ({ a: 'e4NoteLife' })); CX(['your life total is <o:greater than or equal to|less than or equal to|greater than|less than> the last noted life total for {A}'], e => ({ c: 'e4', k: 'lifeN', op: { 'greater than or equal to': '>=', 'less than or equal to': '<=', 'greater than': '>', 'less than': '<' }[e.o] }));
  e4W('Flip a coin. If you win the flip, you gain 1 life and target opponent loses 1 life, and you decide whether to flip again. If you lose the flip, you lose 1 life and that opponent gains 1 life, and that player decides whether to flip again. Double the life stakes with each flip.', e => ({ a: 'e4Chaos', p: e.P }), 'target opponent');
  CX(['evidence was collected', 'the gift was promised', "this spell's additional cost was paid"], (e, s) => COND(s.toLowerCase() === 'the gift was promised' ? s : 'this spell was kicked'));
  QX(['the number of cards? you put into your hand this way'], () => ({ q: 'e4', k: 'intoHand' }));
  e4PRE.push(['\\bWhen target creature is put into your graveyard this turn,', 'Choose target creature. When that creature is put into your graveyard this turn,']);
  S(['when <o:that creature|it> (dies|is put into (a|your) graveyard) this turn, {A}'], (e, s) => { const t = effReads(e.A) || (e4Ok(e.A) ? e4Cap(e.A) + '.' : null); return t ? { a: 'e4WhenDies', t, mine: rx('into your graveyard').test(s) ? 1 : 0 } : null; });
  CX(['you search your library this way', 'you searched your library this way'], () => ({ c: 'e4', k: 'srch' }));
  S(["they're <a:\\d+/\\d+ (?:[a-z]+ )*creatures>", "they're <a:\\d+/\\d+ (?:[a-z]+ )*lands>"], e => { const k = e4KIND(e.a.replace(rx('s$'), '')); return k ? { a: 'e4Fd', l: k.l, pt: k.pt } : null; });
  S(["(they're|it's|he's|she's) an? <a:artifact|enchantment>"], e => { const k = e4KIND(e.a); return k ? { a: 'e4Is', o: { q: 'it' }, l: k.l, pt: null, add: 0 } : null; });
  S(["it's an? <a:(?:[A-Za-z]+ ?){1,3}>"], (e, s) => { const w = s.replace(rx("^it's an? "), '').split(' '); return w.every(q => rx('^[A-Z]', '').test(q) && subWord(q.toLowerCase())) ? { a: 'e4Is', o: { q: 'it' }, l: w.map(q => ({ k: 'sub', v: q.toLowerCase() })), pt: null, add: 0, cset: 1 } : null; });
  V('exile', ['exile all cards from all hands and graveyards'], () => ({ a: 'exile', o: allCards('hand|graveyard', { p: 'all' }) })); V('exile', ['exile all {F} and (all )?graveyards'], e => (e.F.z === 'battlefield' ? seq({ a: 'exile', o: { q: 'all', f: e.F } }, { a: 'exile', o: allCards('graveyard', { p: 'all' }) }) : null));
  // a villainous choice, a dilemma: one of two things, chosen by the player it happens to
  S(['{P} (faces|face) a villainous choice — {A}'], e => { const t = e.A; for (let i = t.indexOf(', or '); i > 0; i = t.indexOf(', or ', i + 1)) { const a = t.slice(0, i), b = t.slice(i + 5), x = SEQ(a.replace(rx('^[A-Z]', ''), c => c.toLowerCase())), y = x && SEQ(b); if (y) return { a: 'e4Vill', p: e.P, l: [x, y], t: [e4Cap(a), e4Cap(b)] }; } return null; });
  V('choose', ['choose {A} at random'], e => { const l = e.A.split(rx(',? or |, ')).map(t => t.trim().toLowerCase()); return l.length > 1 && l.every(k => { const q = KWS(k); return q && q.kw.length === 1 && !q.ab.length; }) ? { a: 'e4OptR', l } : null; });
  CX(['they attacked you and/or a planeswalker you control', 'they attacked you or a planeswalker you control'], () => ({ c: 'e4', k: 'atkBy' }));
  NX(['each chosen (creature|permanent|card|artifact|land)'], () => ({ q: 'those' }));
  S(['for each graveyard with an? {A} in it, {A2}'], e => { const t = e.A2.replace(rx("from that graveyard$"), "from that player's graveyard"), r = t !== e.A2 && SEQ(t); return r ? { a: 'eachP', p: { p: 'all' }, s: r } : null; });
  e4W('Starting with you, each player chooses one of the exiled cards and puts it onto the battlefield tapped under their control. Repeat this process until all cards exiled this way have been chosen.', () => ({ a: 'e4Draft' }));
  S(['repeat this process until no one {A}'], () => ({ a: 'if', c: { c: 'did' }, s: { a: 'again', n: 1, once: 1 } }));
  S(['<o:it|that creature|~|this creature> explores {N} times'], (e, s) => { const r = SEQ(s.replace(rx(' explores .+$'), ' explores')); return r ? { a: 'timesDo', n: e.N, s: r } : null; });
  V('put', ['put {O} onto the battlefield or into (your|their) hand'], e => ({ a: 'e4Two', o: e.O, l: [{ z: 'battlefield', w: { p: 'by' } }, { z: 'hand', w: { p: 'ownx' } }], t: ['Battlefield', 'Hand'] }));
  V('put', ["put one back and the rest into (that player's|your|their) graveyard", "put one back on top and the rest into (that player's|your|their) graveyard"], () => seq({ a: 'move', o: { q: 'pick', from: { q: 'pile0' }, lo: 1, hi: 1 }, to: { z: 'library', pos: 'top', w: { p: 'ownx' } } }, { a: 'e4Rest', to: { z: 'graveyard', w: { p: 'ownx' } } }));
  // "a creature card and/or a land card from your hand", "a creature card and a land card from your graveyard"
  NX(['an? {A} (and|and/or) an? {A2} from {W} (hand|graveyard|library)'], (e, s) => { const m = s.match(rx('^an? (.+?) (and|and/or) an? (.+?)( from .+? (?:hand|graveyard|library))$')); if (!m) return null; const l = [FILT(m[1] + m[4]), FILT(m[3] + m[4])]; return l.every(f => f && f.h.card) ? { q: 'list', list: l.map(f => ({ q: 'choose', f, lo: m[2] === 'and' ? 1 : 0, hi: 1 })) } : null; });
  e4W('Exile target nontoken creature you own and the top two cards of your library in a face-down pile, shuffle that pile, then cloak those cards.', e => ({ a: 'e4Cloak', o: e.O }), 'target nontoken creature you own', 'O');
  S(["(they're|it's|those creatures are|that creature is) goaded for the rest of the game"], () => ({ a: 'e4Goad' }));
  e4W('For each of those permanents, choose a different opponent. Each opponent gains control of the permanent for which they were chosen.', () => ({ a: 'e4Deal' }));
  S(['the owner of each card exiled with (~|this [a-z]+) puts that card (on|onto) the <w:bottom|top> of their library'], e => ({ a: 'move', o: { q: 'tag', tag: 'exiled' }, to: { z: 'library', pos: e.w, w: { p: 'ownx' } } }));
  S(["{O} is all colors"], e => (e.O.q === 'self' ? { a: 'nop' } : null));
  S(['each player with fewer cards in hand than the player with the most cards in hand draws cards equal to the difference'], () => ({ a: 'e4UpTo' }));
  S(['you skip your next <n:two|three> turns', 'skip your next <n:two|three> turns'], e => { const q = engQ('You skip your next turn.'); return q ? { a: 'timesDo', n: num1(e.n), s: { a: 'eng', prog: q } } : null; });
  V('gain', ['gain {N} life for each 1 life (you|they) lost'], e => ({ a: 'life', sg: 1, n: { q: 'mul', a: { q: 'that' }, k: e.N } }));
  S(['you may activate the loyalty abilities of planeswalkers you control twice this turn rather than only once'], () => ({ a: 'e4Loy2' }));
  CX(["it's face down", 'it is face down', "that creature is face down"], () => ({ c: 'is', o: { q: 'it' }, t: { m: 'e4', k: 'st', v: 'fd' }, not: 0 }));
  e4W('Reveal the cards in your library. An opponent chooses from among them a creature card, a land card, and a noncreature, nonland card. You put the chosen cards into your hand. Then shuffle.', () => ({ a: 'e4Guide' }));
  S(['exile it instead of putting it into (a|its owner\'s|their) graveyard as it resolves'], () => ({ a: 'e4ExRes' }));
  S(['until your next turn, {A} spells that player casts cost \\{<n:\\d+>\\} <w:less|more> to cast'], (e, s) => { const m = s.match(rx('^until your next turn, (.+) spells that player casts cost \\{(\\d+)\\} (less|more) to cast$')), line = m && e4Cap(m[1]) + ' spells you cast cost {' + m[2] + '} ' + m[3] + ' to cast.'; return line && emblemReads(line) ? { a: 'e4RuleP', line, dur: 'next' } : null; });
  S(['the owner of {O} puts it into their library <t:second|third> from the top or on the bottom', "{O}'s owner puts it into their library <t:second|third> from the top or on the bottom"], e => ({ a: 'e4Two', o: e.O, l: [{ z: 'library', pos: ORD[e.t], w: { p: 'ownx' } }, { z: 'library', pos: 'bottom', w: { p: 'ownx' } }], t: [e4Cap(e.t) + ' from the top', 'Bottom'], own: 1 }));
  S(['search your library and/or outside the game for exactly four {F} you own with different names, then reveal those cards', 'search your library for exactly four {F} with different names, then reveal those cards'], e => ({ a: 'e4Four', f: e.F }));
  S(['the next <k:creature|artifact|sorcery|enchantment|planeswalker> card you play this turn can be played as though it had flash', 'the next <k:sorcery|creature|artifact|enchantment|planeswalker> spell you cast this turn can be cast as though it had flash'], e => ({ a: 'e4Flash1', k: e.k }));
  V('exile', ['exile the top card of {W} library for each {A}'], e => { const n = QTY('the number of ' + e.A) ?? QTY('each ' + e.A); return n == null ? null : { a: 'exile', o: { q: 'top', n, w: e.W } }; });
  S(['that player chooses target player who <w:controls more creatures than they do|controls more lands than they do|has more life than they do|has more cards in hand than they do> and is their opponent', 'that player chooses target player whose graveyard has fewer creature cards in it than their graveyard does and is their opponent'], (e, s) => ({ a: 'e4Oath', k: rx('more creatures').test(s) ? 'cr' : rx('more lands').test(s) ? 'land' : rx('more life').test(s) ? 'life' : rx('graveyard').test(s) ? 'gy' : 'hand' }));
  e4PRE.push(['\\b[Tt]he first player may ', 'That player may '], ['\\bIf the first player does, that player ', 'If they do, that player ']); PX(['the second player'], () => ({ p: 'e4', k: 'list', v: 'second' }));
  V('scry surveil', ['<v:scry|surveil> a number of cards equal to {Q}'], (e, s) => { const r = SEQ(e.v + ' X'); return r ? { a: 'let', x: e.Q, s: r } : null; });
  S(['you may play (that card|it) until you exile another card with (~|this [a-z]+)', 'you may play that card until you exile another card this way'], () => ({ a: 'e4Until1' }));
  NX(['up to {N} other target creatures from the battlefield and/or creature cards from graveyards'], e => { const f1 = { h: head('creature'), mods: [], z: 'battlefield', zw: null, txt: 'creature' }, f2 = { h: head('creature card'), mods: [], z: 'graveyard', zw: null, txt: 'creature card in a graveyard' }; return { q: 'target', other: true, f: { h: { alts: [[]], card: false, spell: false }, mods: [{ m: 'e4', k: 'orz', fs: [f1, f2] }], z: 'battlefield|graveyard', zw: null, txt: 'creature or creature card in a graveyard' }, lo: 0, hi: e.N }; });
  S(["until your next turn, players may play cards they exiled this way, and they can't play cards from their hand"], () => ({ a: 'e4Vessel' }));
  e4W("You may pay {X}. If you do, draw X cards. X can't be greater than the amount of life you gained this turn.", () => ({ a: 'e4PayX', max: { q: 'gainT', who: e4YOU }, s: { a: 'draw', n: { q: 'x' } } }));
  V('choose', ['choose a color of {O}'], e => ({ a: 'e4ColOf', o: toAll(e.O) }));
  S(['the next time you would draw a card this turn, {A} instead', 'the next time you would draw a card this turn, instead {A}'], e => { const t = effReads(e.A) || (e4Ok(e.A) ? e4Cap(e.A) + '.' : null); return t ? { a: 'e4DrawDo', t } : null; });
  QX(['the number of cards? fewer than <n:' + NW1 + '> in {W} hands?'], e => ({ q: 'e4', k: 'fewer', n: num1(e.n), who: e.W }));
  e4W('Choose up to seven face-up exiled cards you own. Exile all the cards from your library, then put the chosen cards on top of your library.', () => ({ a: 'e4Mirror' }));
  S(['exile any number of them in a face-down pile and the rest in a face-up pile'], () => ({ a: 'e4FdPiles' }));
  NX(['target {F} chosen at random'], e => ({ q: 'pick', from: { q: 'all', f: e.F }, lo: 1, hi: 1, rand: 1 }));
  S(['you choose an? {F} from it or a card from (their|that player\'s) graveyard'], e => ({ a: 'chooseO', o: { q: 'choose', f: { h: { alts: [[]], card: true, spell: false }, mods: [{ m: 'e4', k: 'orz', fs: [{ ...e.F, z: 'hand', zw: { p: 'that' } }, { ...e4All(), z: 'graveyard', zw: { p: 'that' } }] }], z: 'hand|graveyard', zw: { p: 'that' }, txt: 'card' }, lo: 1, hi: 1 } }));
  S(["exile the pile of an opponent's choice and return the other to the battlefield"], () => seq({ a: 'by', p: { p: 'one', opp: true }, s: { a: 'pickPile' } }, { a: 'exile', o: { q: 'pile', c: 1 } }, { a: 'move', o: { q: 'pile' }, to: { z: 'battlefield' } }));
  NX(["the bottom card of {W} graveyard"], e => ({ q: 'e4', k: 'gyBottom', w: e.W }));
  // chosen in secret, shown afterwards
  S(['you and target opponent each secretly choose <l:\\d+(?:, \\d+)*,? or \\d+>'], e => ({ a: 'e4Sec', two: { p: 'target', opp: true, lo: 1, hi: 1 }, l: e.l.match(rx('\\d+', 'g')).map(Number) })); S(['{P} secretly (chooses|choose) a number', '{P} secretly (chooses|choose) a number (between|from) <a:\\d+> (and|to|through) <b:\\d+>', '{P} secretly (chooses|choose) a number {A} or greater'], e => ({ a: 'e4Sec', p: e.P, lo: e.a ? +e.a : 0, hi: e.b ? +e.b : 99 }));
  S(['(then )?those (choices|numbers) are revealed', 'then the (choices|numbers) are revealed', 'all chosen numbers are revealed', 'reveal the chosen numbers'], () => ({ a: 'e4SecShow' })); CX(['they match', 'the numbers match', 'the choices match'], () => ({ c: 'e4', k: 'match' }));
  S(['each player with the <w:highest|lowest> number loses that much life'], e => ({ a: 'e4SecHi', lo: e.w === 'lowest' ? 1 : 0 })); CX(['you are one of those players', "you're one of those players"], () => ({ c: 'e4', k: 'amI' }));
  NX(['target exiled card {A}'], e => { const r = NP('target card ' + e.A); return r && r.f ? { ...r, f: { ...r.f, z: 'exile', zw: null } } : null; });
  V('put', ['put {O} onto the battlefield tapped and attacking defending player or a planeswalker they control'], e => ({ a: 'move', o: e.O, to: { z: 'battlefield', w: { p: 'by' }, tap: 1, atk: 1 } }));
  S(['when you put an? {A} onto the battlefield this way, {A2}'], e => { const t = effReads(e.A2) || (e4Ok(e.A2) ? e4Cap(e.A2) + '.' : null); return t ? { a: 'if', c: { c: 'e4', k: 'putBf' }, s: { a: 'when', t } } : null; });
  S(['exchange your hand and graveyard'], () => ({ a: 'e4HandGy' }));
  S(['~ can be your commander'], () => ({ a: 'nop' }));
  V('assimilate', ['assimilate {O}'], e => ({ a: 'e4Assim', o: e.O }));
  CX(["it's an? {A}", 'it is an? {A}'], (e, s) => { const l = e4LIST(s.replace(rx("^it(?:'s| is) an? "), '')); return l ? { c: 'is', o: { q: 'it' }, t: { m: 'e4', k: 'or', fs: l.map(f => ({ ...f, z: 'card' })) }, not: 0 } : null; });
  e4W('Target opponent reveals the top three cards of their library, may put a creature card from among them onto the battlefield, then puts the rest into their graveyard. You do the same with the top three cards of your library. If two creatures are put onto the battlefield this way, those creatures fight each other.', e => ({ a: 'e4Feud', p: e.P }), 'target opponent');
  e4W('If your library has ten or more cards in it, target opponent looks at the top ten cards of your library and separates them into two face-down piles. Exile one of those piles. Search the other pile for a card, put it into your hand, then shuffle the rest of that pile into your library.', e => ({ a: 'e4Portal', p: e.P }), 'target opponent');
  S(["(it|that creature)( also)? (doesn't|does not) have {K}"], () => null); CX(["(it|that creature) (doesn't|does not) have rampage"], () => ({ c: 'is', o: { q: 'it' }, t: { m: 'e4', k: 'st', v: 'rampage' }, not: 1 })); S(['(it|that creature) gains rampage <n:\\d+> until end of turn'], e => ({ a: 'pump', s: { q: 'it' }, m: null, kw: { kw: [], ab: ['Rampage ' + e.n] }, dur: 'eot' }));
  S(['{P} loses {N} life unless (that player|they) {A} of their choice', '{P} loses {N} life unless (that player|they) {A}'], e => { const l = e.A.replace(rx(' of their choice$'), '').split(rx(' or (?=(?:sacrifices|discards|pays|exiles|mills)\\b)')).map(t => { const w = t.split(' ')[0].toLowerCase(), v = VERBW(w); return v ? { t, n: VP(v + t.slice(w.length)) } : { n: null }; }); return l.length > 1 && l.every(q => q.n) ? { a: 'e4Else', p: e.P, s: { a: 'life', sg: -1, n: e.N }, st: 'lose ' + (typeof e.N === 'number' ? e.N : 'the') + ' life', l: l.map(q => q.n), t: l.map(q => q.t) } : null; });
  NX(['a number of {F} equal to {Q}'], e => ({ q: 'choose', f: e.F, lo: e.Q, hi: e.Q })); NX(['one or more {F}'], e => ({ q: 'choose', f: e.F, lo: 1, hi: 99 }));
  S(['your maximum hand size is reduced by <n:' + NW1 + '> for the rest of the game'], e => ({ a: 'e4Less', n: num1(e.n) })); S(['you have no maximum hand size for the rest of the game'], () => ({ a: 'e4Less', n: 0 }));
  e4W('Each player chooses a card in their hand. Then each player reveals their chosen card. The owner of each creature card revealed this way with the lowest mana value puts it onto the battlefield.', () => ({ a: 'e4Strong' }));
  S(['you draw a card for each {A} and {A2} card in it'], e => { const l = [FILT(e.A + ' card'), FILT(e.A2 + ' card')]; return l.every(Boolean) ? { a: 'draw', n: { q: 'count', o: { q: 'all', f: { ...e4Or(l), z: 'hand', zw: { p: 'that' } } } } } : null; });
  S(['when you <v:discard|sacrifice|exile|reveal|return|mill> an? {A} this way, {A2}'], (e, s) => { const v = { discard: 'discarded', sacrifice: 'sacrificed', exile: 'exiled', reveal: 'revealed', return: 'returned', mill: 'milled' }[e.v], f = FILT(e.A), t = effReads(e.A2) || (e4Ok(e.A2) ? e4Cap(e.A2) + '.' : null); return f && t ? { a: 'if', c: { c: 'way', v, f, op: '>=', n: 1 }, s: { a: 'when', t } } : null; });
  S(['the owners? of (those cards|that card|each of those cards) shuffles? (them|it|those cards|that card) into their librar(y|ies)'], () => ({ a: 'move', o: { q: 'those' }, to: { z: 'library', pos: 'shuffle', w: { p: 'ownx' } } }));
  e4PRE.push(['a land card of each basic land type,', 'a Plains card, an Island card, a Swamp card, a Mountain card, and a Forest card,']);
  e4W("Reveal your hand and discard a card of target opponent's choice. Then that player reveals their hand and discards a card of your choice.", e => ({ a: 'e4Aug', p: e.P }), 'target opponent');
  V('choose', ['choose an? <k:artifact|instant|sorcery|enchantment|planeswalker|nonland|noncreature|nonartifact, nonland|legendary> card name'], e => ({ a: 'choose', w: 'name', k: e.k }));
  e4W("Target opponent chooses a card in your graveyard. You may pay {G}. If you do, repeat this process except that opponent can't choose a card already chosen for ~. Then put the last chosen card into your hand.", e => ({ a: 'e4Lore', p: e.P }), 'target opponent');
  V('put', ['put any number of them on the <a:top|bottom> of (that|the|your) library in any order and the rest on (the )?<b:top|bottom> of (that|the|your) library in any order'], e => ({ a: 'e4Split', a1: e.a, b1: e.b }));
  S(['reveal the top {N} cards of your library and put all of them with that name into your hand'], e => seq({ a: 'reveal', o: { q: 'top', n: e.N, w: e4YOU }, whole: 0 }, { a: 'e4Named' }));
  e4W('Exile the top card of your library. You may put that card into your hand unless it has the same name as another card exiled this way. Repeat this process until you put a card into your hand or you exile two cards with the same name, whichever comes first.', () => ({ a: 'e4Pact' }));
  S(['{P} each {A}'], (e, s) => (e.P.p === 'target' ? SEQ(s.replace(rx(' each '), ' ')) : null));
  S(['you may reveal (this card|~) from your opening hand'], () => ({ a: 'may', who: e4YOU, txt: 'reveal this card from your opening hand', s: { a: 'e4Open' } })); S(['at the beginning of the first upkeep, {S}'], (e, s) => ({ a: 'later', at: 'at the beginning of the first upkeep', s: e.S, t: s.replace(rx('^at the beginning of the first upkeep, '), '') }));
  S(['your life total becomes <n:\\d+>'], e => ({ a: 'setlife', w: e4YOU, n: +e.n }));

  e4PRE.push([', where X is (the greatest power among creatures you control) as you activate this ability', ', where X is $1']);


  /* ---- fourth round ---- */
  Object.assign(VB, { blights: 'blight', assimilates: 'assimilate', recruits: 'recruit', collects: 'collect', cloaks: 'cloak', harnesses: 'harness', explores: 'explore', separates: 'separate' });
  const e4Nil = () => ({ a: 'e4Nil' });
  // each of these lines is carried out somewhere else, not as the effect resolves: gyInstead (Nexus of Fate), colorsOf, the deck check, and in page.js e4Flash, e4XMax, e4OnlyWhy
  S(['e4nil', '~ can be your commander', '~ is all colors', '~ is colorless', 'a deck can have any number of cards named ~', "if ~ would be put into a graveyard from anywhere, reveal ~ and shuffle it into its owner's library instead", "X can't be greater than the number of players in the game", 'activate no more than <n:twice|three times> each turn'], e4Nil);
  S(['~ has flash as long as {A}'], e => (rx("^you(?:'ve| have) committed a crime this turn$").test(e.A) || condCheck(e.A, 0, null, null, true) != null ? e4Nil() : null));
  S(['activate only if there are {N} or more loyalty counters among {A} you control'], e4Nil); CX(["you've committed a crime this turn", 'you have committed a crime this turn'], () => ({ c: 'e4', k: 'crime' }));
  // what a card does on its way to the graveyard, or from there, is not part of the spell: its line is carried out when it happens
  e4PRE.push(['(^|\\n)When (?:~|this card) is put into (?:your|a) graveyard from your library, [^\\n]+', '$1E4nil.'], ['(^|\\n)When you roll a natural 20, return this card from your graveyard to your hand\\.', '$1E4nil.'], ['(^|\\n)When the creature this card haunts dies, [^\\n]+', '$1E4nil.'], ['(^|\\n)When you cast an? [A-Za-z ]+ spell, exile this card from your graveyard\\. That planeswalker enters with an additional loyalty counter on it\\.', '$1E4nil.'], ['(^|\\n)At the beginning of your upkeep, if (?:you have more cards in hand than each opponent|an opponent has no cards in hand), you may return this card from your graveyard to your hand\\.', '$1E4nil.']);
  e4PRE.push(['\\b(?:Kaito|Gandalf|Galadriel)\\b(?! Shizuki| the| of)', '~'], ['\\b(it|they|he|she|that creature|you|that player|they each) also (gains?|gets?|has|have|deals?|draws?|loses?|untaps?|becomes?|creates?)\\b', '$1 $2'], ['\\bthat have ([-+0-9/a-z]+) counters on them\\b', 'with $1 counters on them'], ['\\bput (an? (?:[a-z]+(?:, | or |, or )?)+ cards?) onto the battlefield from (your|their) hand\\b', 'put $1 from $2 hand onto the battlefield'], ['\\b[Dd]escend \\d+ — (?=Choose)', ''],
    ['(Each opponent|Each player|You|Target opponent|That player) ([^.]*?) for each ([a-z]+) votes? and ([^.]*?) for each ([a-z]+) votes?\\.', (q, p, a, w, b, v) => { const l = p === 'You' ? 'you' : p.toLowerCase(); return 'For each ' + w + ' vote, ' + l + ' ' + a + '. For each ' + v + ' vote, ' + l + ' ' + b + '.'; }]);
  S(['all suspected creatures are no longer suspected'], () => ({ a: 'e4Unsus' }));
  PX(['each <w:player|opponent> who <v:searche[sd]|drew|discarded|sacrificed|exiled|revealed|returned|milled|cast|created|investigated|paid|explored> {A} this way'], (e, s) => { const v = { searches: 'searched', searched: 'searched', drew: 'drawn', discarded: 'discarded', sacrificed: 'sacrificed', exiled: 'exiled', revealed: 'revealed', returned: 'returned', milled: 'milled', created: 'created', cast: 'cast' }[e.v] || null; let f = null; const m = e.A.match(rx('^(?:an?|one or more) (.+)$')); if (m && !rx('^(?:cards?|library)$').test(m[1])) f = v ? FILT(m[1]) : null; return { p: 'e4', k: 'way', v, f, opp: e.w === 'opponent' ? 1 : 0 }; });
  PX(['each <w:player|opponent> who (investigated|explored|learned|conjured) this way'], e => ({ p: 'e4', k: 'way', v: null, f: null, opp: e.w === 'opponent' ? 1 : 0 }));
  S(['when(ever)? <o:that creature|it|the creature|that permanent> {A} this turn, {A2}'], (e, s) => { const m = s.match(rx('^(when(?:ever)?) (?:that creature|it|the creature|that permanent) (.+?) this turn, (.+)$')); if (!m || rx('^(?:dies|is put into|is destroyed)').test(m[2])) return null; const l = 'Whenever this creature ' + m[2] + ', ' + m[3].replace(rx('\\bthat creature\\b', 'g'), 'this creature') + '.'; return trigWatched(l) && effReads(m[3]) && lineOK(l) ? { a: 'pump', s: { q: 'it' }, m: null, kw: { kw: [], ab: [l] }, dur: 'eot', mine: 1 } : null; });
  S(['when(ever)? <o:that creature|it|the creature> {A} deals combat damage to a player or planeswalker this turn, {A2}'], () => null);
  e4PRE.push(['\\bdeals combat damage to a player or planeswalker this turn, draw that many cards', 'deals combat damage to a player or planeswalker this turn, e4draw that many cards']); S(['whenever that creature deals combat damage to a player or planeswalker this turn, e4draw that many cards'], () => ({ a: 'e4WhenHits', t: 'Draw that many cards.' }));
  S(['until your next turn, creatures can\'t attack you or planeswalkers you control unless their controller pays {N} life for each of those creatures'], (e, s) => ({ a: 'rule', line: e4Cap(s.replace(rx('^until your next turn, '), '')) + '.', dur: 'next' }));
  { const w0 = a => { const m = a.match(rx('^(.*\\b(?:land|artifact|enchantment|creature|token|permanent)s?) with (.+)$')); if (!m) return null; const k = KWS(m[2]); return k ? [m[1], k] : null; };
    S(['<w:' + e4WHO + '> {A} in addition to (its|their|his|her) other <t:colors and types|types and colors|creature types|types|card types|land types|colors>'], e => { const q = w0(e.A); return q && e.w !== 'it' ? e4IS(e4Ob(e.w), q[0], e.t, 1, q[1]) : null; });
    S(["<w:it's|they're|it is|they are> an? {A}"], (e, s) => { const q = w0(e.A) || [e.A, null], k = e4KIND(q[0]); return k && k.pt && k.l.some(t => t.k === 'type' && t.v === 'creature') ? e4IS(e4Ob(e.w), q[0], 'types', 1, q[1]) : null; }); }
  V('o:gain', ['gain <k:encore|embalm|eternalize|scavenge|jump-start|harmonize|retrace> until end of turn'], e => ({ a: 'e4GyKw', k: e.k }));
  S(['the <k:encore|embalm|eternalize|scavenge|harmonize> cost is equal to its mana cost'], e4Nil);
  S(['{A} for each {A2} this turn'], e => { const q = QTY('the number of ' + e.A2 + ' this turn'), r = q != null && q.q === 'e4' ? SEQ(e.A) : null; return r ? times(r, q) || { a: 'timesDo', n: q, s: r } : null; });
  S(['the next time target player would roll one or more dice this turn, instead they roll that many dice plus one and you choose one of those rolls to ignore'], () => ({ a: 'e4Dice', p: { p: 'target', lo: 1, hi: 1 } }));
  S(['assimilate {O}'], e => ({ a: 'e4Assim', o: e.O })); V('discard', ['discard <o:it|that card>'], () => ({ a: 'discard', o: { q: 'it' } }));
  CX(["(it|that card|that creature|that permanent) (isn't|is not|wasn't) {A}"], e => { const d = isDesc(e.A); return d ? { c: 'is', o: { q: 'it' }, t: d.t, not: d.not ? 0 : 1 } : null; });
  S(['~ deals {N} damage to each opponent and planeswalker it has dealt damage to this game', 'this creature deals {N} damage to each opponent and planeswalker it has dealt damage to this game'], e => ({ a: 'e4Fallen', n: e.N }));
  S(['(you may have )?{P} plays? with their hands? revealed for as long as (this creature|~) remains on the battlefield', 'you may have {P} play with their hand revealed for as long as (this creature|~) remains on the battlefield'], (e, s) => { const n = { a: 'e4OpenH', p: e.P }; return rx('^you may').test(s) ? { a: 'may', who: e4YOU, txt: 'have that player play with their hand revealed', s: n } : n; });
  V('put', ['put {O} onto the battlefield from (your|their) graveyard'], e => ({ a: 'move', o: e.O, to: { z: 'battlefield', w: { p: 'by' } } }));
  // damage that is stopped, turned round or turned aside
  S(['prevent all <c:combat damage|damage> that would be dealt to you and planeswalkers you control this turn', "prevent all <c:combat damage|damage> that would be dealt to you and planeswalkers you control this turn by sources you don't control"], (e, s) => ({ a: 'e4Prev', cb: e.c === 'combat damage' ? 1 : 0, foe: rx("don't control$").test(s) ? 1 : 0 }));
  e4W("Prevent all damage that would be dealt to you and planeswalkers you control this turn by sources you don't control. If damage from a creature source is prevented this way, ~ deals that much damage to that creature. If damage from a noncreature source is prevented this way, ~ deals that much damage to the source's controller.", () => ({ a: 'e4Prev', cb: 0, foe: 1, back: 1 }));
  QX(['the number of times (this enchantment|~|it|this creature|this spell|this permanent) was kicked'], () => ({ q: 'e4', k: 'kickN' }));
  // piles made out of the top of a library
  S(['(they|that player|{P}) looks? at the top {N} cards of your library and separates? them into a face-down pile and a face-up pile'], e => ({ a: 'by', p: e.P || { p: 'that' }, s: { a: 'e4LPiles', n: e.N } })); V('look', ['look at the top {N} cards of your library and separate them into a face-down pile and a face-up pile'], e => ({ a: 'e4LPiles', n: e.N }));
  S(['exile the top {N} cards of your library in a face-down pile, then exile the top {N2} cards of your library in <w:a face-up|another face-down> pile'], e => ({ a: 'e4XPiles', n: e.N, m: e.N2, up: e.w === 'a face-up' ? 1 : 0 })); S(['look at the cards in each pile, then turn a pile of your choice face up'], () => ({ a: 'e4TurnPile' })); V('look', ['look at the cards in the other pile'], () => ({ a: 'look', o: { q: 'pile' } }));
  S(['until your next turn, each player may attack only the nearest opponent in the last chosen direction and planeswalkers controlled by that opponent'], () => ({ a: 'e4DirOnly' }));
  V('exile', ["exile all but the bottom card of {W} library"], e => ({ a: 'exile', o: { q: 'e4', k: 'libBut1', w: e.W } })); V('exile', ['exile all cards from {W} (hand and graveyard|graveyard and hand)'], e => ({ a: 'exile', o: allCards('hand|graveyard', e.W) }));
  NX(['up to twice X target {F}'], e => ({ q: 'target', f: e.F, lo: 0, hi: { q: 'mul', a: { q: 'x' }, k: 2 } })); NX(['up to X {F}'], e => ({ q: 'choose', f: e.F, lo: 0, hi: { q: 'x' } })); NX(['each {F}'], e => (e.F.h.card ? { q: 'all', f: e.F } : null)); NX(['all {F} from it'], e => (e.F.h.card ? { q: 'pick', from: { q: 'those' }, f: e.F, all: 1, lo: 0, hi: 999 } : null)); NX(['(one, two, or three|one, two or three) {F}'], e => ({ q: 'choose', f: e.F, lo: 1, hi: 3 })); NX(['one or two {F}'], e => ({ q: 'choose', f: e.F, lo: 1, hi: 2 }));
  S(['(he|she) phases out'], () => SEQ('~ phases out')); 
  QX(['the number of graveyards? with {A} in (it|them)'], e => { const m = e.A.match(rx('^(.+? or (?:more|fewer)|an?|no) (.+)$')), c = m && CNT(m[1]), f = m && FILT(m[2]); return c && f && f.h.card ? { q: 'e4', k: 'gys', f, op: c.op, n: c.n } : null; });
  NX(['target {A} from your graveyard or exiled {A2} you own'], e => { const f1 = FILT(e.A), f2 = FILT(e.A2.replace(rx('^card$'), 'card')); return f1 && f2 && f1.h.card && f2.h.card ? { q: 'target', f: { h: { alts: [[]], card: true, spell: false }, mods: [{ m: 'e4', k: 'orz', fs: [{ ...f1, z: 'graveyard', zw: e4YOU }, { ...f2, z: 'exile', zw: e4YOU, mods: [...f2.mods, { m: 'own', w: e4YOU }] }] }], z: 'graveyard|exile', zw: null, txt: e.A + ' in your graveyard, or exiled ' + e.A2 + ' you own' }, lo: 1, hi: 1 } : null; });
  { const kws1 = 'flashback|disturb|freerunning|jump-start|aftermath|escape|embalm|eternalize|foretell|madness|cycling|suspend|morph|kicker|storm|cascade|mutate|ninjutsu|haunt|adventure'; e4SUF([['with (?:' + kws1 + ')(?: or (?:' + kws1 + '))?$', m => [{ m: 'e4', k: 'kwt', l: m[0].replace(rx('^with '), '').toLowerCase().split(' or ') }]]]); }
  e4SUF([['(?:that (?:was|were) )?put into (?:a |their |your |that )?graveyards? this way$', () => [{ m: 'way', v: 'milled' }]], ['attacking the same player or planeswalker(?: as ~| as this creature)?$', () => [{ m: 'e4', k: 'sameAtk' }]], ['that (?:crewed|saddled) (?:it|~|this [a-z]+) this turn$', () => [{ m: 'e4', k: 'crew' }]], ['that was activated this turn$', () => [{ m: 'e4', k: 'st', v: 'act' }]],
    ["(?:controlled by that player or by that planeswalker's controller|that opponent or that planeswalker's controller controls|that player or by that planeswalker's controller controls)$", () => [{ m: 'ctrl', w: { p: 'e4', k: 'tgCtl' } }]], ["put into (?:your|their|a) (?:graveyard|hand) this way$", () => [{ m: 'e4', k: 'tagd', v: 'moved' }]]]);
  PX(["that opponent or that planeswalker's controller", "that player or that planeswalker's controller", "the player or that planeswalker's controller"], () => ({ p: 'e4', k: 'tgCtl' }));
  e4W("Each player puts all artifact, creature, and land cards revealed this way onto the battlefield, then does the same for enchantment cards, then puts all cards revealed this way that weren't put onto the battlefield on the bottom of their library.", () => ({ a: 'e4Warp' }));
  V('add', ['add <k:twice|three times> that (much|many) <m:\\{[WUBRGC]\\}>'], e => ({ a: 'mana', l: [e.m.toUpperCase()], n: { q: 'mul', a: { q: 'that' }, k: e.k === 'twice' ? 2 : 3 } }));
  CX(['you chose a creature other than ~ as your ring-bearer'], () => ({ c: 'e4', k: 'ringO' }));
  e4PRE.push(["\\b[Rr]epeat the following process for each opponent in turn order\\. Reveal the top card of your library\\. That player may pay life equal to that card's mana value\\. If they do, exile that card\\. Otherwise, put it into your hand\\.", 'Xwracket.']);
  S(['xwracket'], () => { const r = e4TX("Reveal the top card of your library. That player may pay life equal to that card's mana value. If they do, exile that card. Otherwise, put it into your hand."); return r ? { a: 'eachP', p: { p: 'opps' }, s: r } : null; });
  S(['you may collect evidence {N}', 'collect evidence {N}'], (e, s) => { const n = { a: 'e4Evid', n: e.N }; return rx('^you may').test(s) ? { a: 'may', who: e4YOU, txt: 'collect evidence', s: n } : n; });
  e4W("You and target opponent each flip a coin. ~ deals 1 damage to each player whose coin comes up tails. Repeat this process until both players' coins come up heads on the same flip.", e => ({ a: 'e4Clash', p: e.P }), 'target opponent');
  CX(['you lost life this way'], () => ({ c: 'e4', k: 'lostW' }));
  NX(['target face-up exiled card'], () => ({ q: 'target', f: { ...e4All(), z: 'exile', mods: [{ m: 'e4', k: 'st', v: 'fup' }], txt: 'face-up exiled card' }, lo: 1, hi: 1 }));
  S(['put an? {A} you own from outside the game into your hand', 'you may put an? {A} you own from outside the game on top of your library', 'you may put an? {A} you own from outside the game into your hand'], () => ({ a: 'e4Wish' }));
  S(['exile any number of target <k:creatures|permanents> controlled by different players'], e => { const r = SEQ('exile up to one target ' + e.k.slice(0, -1) + ' that player controls'); return r ? { a: 'eachP', p: { p: 'all' }, s: r } : null; });
  V('o:deal', ["deal damage to the player or planeswalker <w:it's attacking|that creature is attacking|~ is attacking|this creature is attacking> equal to {Q}"], e => { const o = { q: rx('^that').test(e.w) ? 'that' : rx('^it').test(e.w) ? 'it' : 'self', ty: 'creature' }; return { a: 'dmg', n: e.Q, to: [{ pl: { p: 'e4', k: 'atkP', o } }, { ob: { q: 'e4', k: 'atkW', o } }] }; });
  e4W("Target opponent sacrifices a creature of their choice. If they can't, they lose 2 life and you draw a card. Then repeat this process for an enchantment and a planeswalker.", e => ({ a: 'e4Despair', p: e.P }), 'target opponent');
  S(["for each color pair, choose a card that's exactly those colors from among them"], () => ({ a: 'e4Pairs' }));
  e4W('Each opponent exiles a card from their hand and may play that card for as long as it remains exiled. Each spell cast this way costs {1} more to cast. Each land played this way enters tapped.', () => ({ a: 'by', p: { p: 'opps' }, s: { a: 'e4Inquis' } }));
  S(['learn', 'you learn'], () => ({ a: 'may', who: e4YOU, txt: 'learn: discard a card, then draw a card (there is no Lesson outside the game)', s: { a: 'discard', o: { q: 'choose', f: { ...e4All(), z: 'hand', zw: { p: 'by' } }, lo: 1, hi: 1 } }, then: { a: 'draw', n: 1 } }));
  S(["until end of turn, you may activate loyalty abilities of <t:[A-Za-z]+> planeswalkers you control on any player's turn any time you could cast an instant"], e => ({ a: 'e4LoyAny', t: e4Cap(e.t) }));
  S(['secretly choose an opponent'], () => ({ a: 'e4SecP' }));
  S(['for each card type, you may exile a card of that type from among (the revealed cards|them|those cards)'], () => ({ a: 'e4PerType', to: 'exile' })); S(['for each permanent type, return up to one card of that type from your graveyard to the battlefield'], () => ({ a: 'e4PerPerm' }));
  S(['choose a planeswalker type'], () => ({ a: 'e4PwType' })); S(['until end of turn, whenever you activate an ability of a planeswalker of that type, copy that ability'], () => ({ a: 'e4PwCopy' }));
  V('cloak manifest', ['<v:cloak|manifest> {N} of them'], e => ({ a: 'e4ManOf', k: e.v, n: e.N }));
  S(['change the text of {O} by replacing all instances of one color word with another or one basic land type with another( until end of turn)?'], (e, s) => ({ a: 'e4Words', o: e.O, eot: rx('until end of turn$').test(s) ? 1 : 0 }));
  S(["the owner of {O} puts it on their choice of the top or bottom of their library", "{O}'s owner puts it on their choice of the top or bottom of their library"], e => ({ a: 'e4Two', o: e.O, l: [{ z: 'library', pos: 'top', w: { p: 'ownx' } }, { z: 'library', pos: 'bottom', w: { p: 'ownx' } }], t: ['Top', 'Bottom'], own: 1 }));
  S(['you investigate {N} times', 'you investigate X times'], (e, s) => SEQ(s.replace(rx('^you '), '')));
  NX(['up to one target {A}'], (e, s) => { const l = s.split(rx(',? and/or (?=up to one target )|, (?=up to one target )')); if (l.length < 2) return null; const q = l.map(t => NP(t)); return q.every(o => o && o.q === 'target') ? { q: 'list', list: q } : null; });
  S(['<o:it|~|this creature> deals {N} damage to each of up to one target creature, up to one target player, and/or up to one target planeswalker'], e => { const a = NP('up to one target creature'), b = NP('up to one target planeswalker'); return a && b ? { a: 'dmg', n: e.N, to: [{ ob: a }, { pl: { p: 'target', lo: 0, hi: 1 } }, { ob: b }] } : null; });
  S(["your opponents can't cast spells or activate planeswalkers' loyalty abilities this turn"], () => { const r = SEQ("your opponents can't cast spells this turn"); return r ? seq(r, { a: 'e4NoLoy' }) : null; });
  CX(['(no|there are no) cards (are )?in that graveyard'], () => ({ c: 'e4', k: 'gyEmpty' })); CX(['you were the monarch as the turn began'], () => ({ c: 'e4', k: 'monT' }));
  // the second sentence belongs to the delayed part too: "return it … at the beginning of your next upkeep. It gains haste."
  e4PAIR.push((a, b) => { if (!rx('^(?:it|that creature|he|she) gains haste\\.?$').test(b.trim())) return null; const m = a.match(rx('^(.*\\breturn (?:it|that card|him|her) to the battlefield[^.]*?) (at the beginning of (?:the|your) next [^.]+?)\\.?$')); if (!m) return null; const s = SEQ(a), g = SEQ('it gains haste'); if (!s || !g) return null; const add = n => (n && n.a === 'later' ? { ...n, s: { a: 'seq', l: [n.s, g] }, t: String(n.t).replace(rx('\\.$'), '') + '. It gains haste' } : n && n.then ? { ...n, then: add(n.then) } : n && n.a === 'if' && !n.els ? { ...n, s: add(n.s) } : n && n.a === 'seq' ? { ...n, l: n.l.map((q, i) => (i === n.l.length - 1 ? add(q) : q)) } : null), r = add(s); return r && JSON.stringify(r).includes(JSON.stringify(g)) ? r : null; });
  // "If …, choose an opponent. That player …": without the choice there is no such player
  e4PAIR.push((a, b) => { if (!rx('^That (?:player|opponent) ').test(b) || !rx('^if (?:you do|you win the flip|you lose the flip), choose (?:an opponent|one of your opponents)\\b', 'i').test(a)) return null; const s = SEQ(a), t = SEQ(b); return s && t && s.a === 'if' && !s.els ? { ...s, s: { a: 'seq', l: [s.s, t] } } : null; });
  // "destroy … unless you pay {3} and repeat this process"
  S(['if you lose the flip, {A} and repeat this process'], e => { const m = e.A.match(rx('^(.+?) unless you pay ((?:\\{[^}]+\\})+)$')), s = m && SEQ(m[1]); return s ? { a: 'if', c: { c: 'flip', win: false }, s: { a: 'may', who: { p: 'you' }, s: { a: 'pay', mana: m[2] }, txt: 'pay ' + m[2] + ' and repeat this process', then: { a: 'again', n: 1, once: 1 }, els: s } } : null; });
  // the coin is flipped later, and so is what hangs on it (Fickle Efreet, Goblin Kites)
  e4PAIR.push((a, b) => { const m = a.match(rx('^(flip a coin) (at end of combat|at the beginning of the next end step)\\.?$', 'i')); if (!m || !rx('^if you (?:win|lose) the flip, ').test(b)) return null; const s = SEQ('flip a coin'), t = SEQ(b); return s && t ? { a: 'later', at: m[2].toLowerCase(), s: { a: 'seq', l: [s, t] }, t: 'flip a coin. ' + b } : null; });
  e4PAIR.push((a, b) => { const m = a.match(rx('^(at the beginning of your next upkeep), (choose a basic land type)\\.?$')); if (!m || !rx('^(?:~|this creature|it) gains landwalk of the chosen type until the end of that turn\\.?$').test(b.trim())) return null; const s = SEQ(m[2]); return s ? { a: 'later', at: m[1].toLowerCase(), s: { a: 'seq', l: [s, { a: 'e4Walk', t: null }] }, t: m[2] + '. ~ gains landwalk of the chosen type until the end of that turn' } : null; });
  e4PAIR.push((a, b) => {                                       // "creatures you control gain flying … if … has flying. The same is true for fear, …"
    const m = b.match(rx('^the same is true for (.+)$')); if (!m) return null; const l0 = m[1].split(rx(', and |, | and ')).map(t => t.trim().toLowerCase()).filter(Boolean), base = a.toLowerCase().match(rx('\\b(flying|first strike|deathtouch|vigilance|haste)\\b')); if (!base || a.toLowerCase().split(base[1]).length < 3) return null;
    const l = l0.flatMap(k => (k === 'landwalk' ? ['plainswalk', 'islandwalk', 'swampwalk', 'mountainwalk', 'forestwalk'] : k === 'protection' ? ['white', 'blue', 'black', 'red', 'green'].map(c => 'protection from ' + c) : [k])), out = [SEQ(a)]; for (const k of l) out.push(SEQ(a.replace(new RegExp('\\b' + base[1] + '\\b', 'gi'), k))); return out.every(Boolean) ? { a: 'e4Same', l: out } : null;
  });
  V('choose', ['choose an opponent with <w:the most life|the least life|the most cards in hand|the highest number|the lowest number>( among your opponents)?'], e => (rx('number').test(e.w) ? { a: 'e4SecPick', lo: rx('lowest').test(e.w) ? 1 : 0 } : { a: 'e4Pl', w: e.w, opp: 1 }));
  e4W('Target opponent mills a card, then repeats this process until a creature card or X cards have been put into their graveyard this way, whichever comes first.', e => ({ a: 'e4Helm', p: e.P }), 'target opponent');
  NX(['up to one {A} and up to one {A2} from {W} (hand|graveyard|library)'], (e, s) => { const m = s.match(rx('^up to one (.+?) and up to one (.+?)( from .+? (?:hand|graveyard|library))$')), l = m ? [FILT(m[1] + m[3]), FILT(m[2] + m[3])] : []; return l.length && l.every(f => f && f.h.card) ? { q: 'list', list: l.map(f => ({ q: 'choose', f, lo: 0, hi: 1 })) } : null; });
  S(['for each player, choose friend or foe', 'choose friend or foe for each player'], () => ({ a: 'e4Friend' })); PX(['each <w:friend|foe>'], e => ({ p: 'e4', k: 'list', v: e.w }));
  V('blight', ['blight {N}'], e => ({ a: 'e4Blight', n: e.N }));
  e4W('You and target opponent each secretly choose a creature that player controls. Then those choices are revealed, and that player sacrifices those creatures.', e => ({ a: 'e4Malik', p: e.P }), 'target opponent');
  CX(["it's not their turn", "it isn't their turn", "it's not that player's turn", "it isn't that player's turn"], () => ({ c: 'e4', k: 'notTurn' })); CX(["it isn't your main phase", "it's not your main phase"], () => ({ c: 'e4', k: 'notMain' }));
  e4PRE.push(['\\bIf X is ([123]), (?=[\\s\\S]*do all of the above)', 'If X is $1 or X is 4 or more, '], ['\\n?If X is 4 or more, do all of the above\\.', '']); CX(['X is <n:\\d> or X is 4 or more'], e => ({ c: 'e4', k: 'xIs', n: +e.n }));
  S(['skip your next turn'], () => SEQ('you skip your next turn')); S(['you skip your <s:draw step|untap step|upkeep step> this turn'], e => { const r = SEQ('you skip your next ' + e.s) || SEQ('skip your next ' + e.s); return r; });
  S(['the owner of {O} shuffles it into their library, then exiles the top card of their library'], e => seq({ a: 'move', o: e.O, to: { z: 'library', pos: 'shuffle', w: { p: 'ownx' } } }, { a: 'e4OwnTop' })); S(['the owner of {O} shuffles it into their library', "{O}'s owner shuffles it into their library"], e => ({ a: 'move', o: e.O, to: { z: 'library', pos: 'shuffle', w: { p: 'ownx' } } }));
  S(['exile (~|this [a-z]+) or {O}'], e => (e.O.q === 'target' ? { a: 'e4SelfOr', o: e.O } : null));
  S(['for each opponent, assimilate {A}'], e => { const o = NP(e.A); return o ? { a: 'eachP', p: { p: 'opps' }, s: { a: 'e4Assim', o } } : null; });
  S(['for each card less than <n:two|three|one> a player draws this way, that player gains {N} life'], e => ({ a: 'e4Truce', k: num1(e.n), n: e.N }));
  NX(['(the|all) cards exiled with (it|him|her)', 'each card exiled with (it|him|her)'], () => ({ q: 'tag', tag: 'exiled' }));
  S(["for each creature attacking you or a planeswalker you control, create a token that's a copy of that creature and that's blocking that creature"], () => ({ a: 'e4Mirr' }));
  e4PAIR.push((a, b) => { const m = b.match(rx('^(.+? deals) (\\d+) damage instead if (.+)$')), n = a.match(rx('^(.+? deals) (\\d+) damage to .+$')); if (!m || !n || m[1].toLowerCase() !== n[1].toLowerCase()) return null; const c = COND(m[3]), r = SEQ(a); if (!c || !r) return null; const d = r.a === 'dmg' ? r : null; return d ? { ...d, n: { q: 'e4', k: 'ifQ', c, a: +m[2], b: d.n } } : null; });
  CX(["(this creature|~) didn't enter the battlefield this turn", "(this creature|~) didn't enter this turn"], () => ({ c: 'is', o: { q: 'self' }, t: { m: 'fact', f: 'inT' }, not: 1 }));
  S(['those players each {A}'], (e, s) => SEQ('those players ' + e.A) || SEQ('they ' + e.A));
  V('choose', ['choose a card at random that was exiled with (~|this [a-z]+)', 'choose a card exiled with (~|this [a-z]+) at random'], () => ({ a: 'chooseO', o: { q: 'pick', from: { q: 'tag', tag: 'exiled' }, lo: 1, hi: 1, rand: 1 } }));
  // "…, put up to two creature cards … instead of one."
  const e4Either = (c, a, b) => { const q = COND(c), x = e4TX(a), y = e4TX(b); return q && x && y ? { a: 'if', c: q, s: x, els: y } : null; };
  e4W(['Search your library for up to two basic Forest cards, reveal those cards, and put one onto the battlefield tapped and the rest into your hand. Then shuffle.\nIf there are two or more instant and/or sorcery cards in your graveyard, search your library for up to three basic Forest cards instead of two.'], () => e4Either('there are two or more instant and/or sorcery cards in your graveyard', 'Search your library for up to three basic Forest cards, reveal those cards, and put one onto the battlefield tapped and the rest into your hand. Then shuffle.', 'Search your library for up to two basic Forest cards, reveal those cards, and put one onto the battlefield tapped and the rest into your hand. Then shuffle.'));
  e4W("Target opponent sacrifices a creature of their choice that attacked or blocked this turn. If you control a Gideon planeswalker, that player sacrifices two of those creatures of their choice instead.", e => { const f = FILT('creature that attacked or blocked this turn'), c = COND('you control a Gideon planeswalker'); if (!f || !c) return null; const n = { q: 'e4', k: 'ifQ', c, a: 2, b: 1 }; return { a: 'by', p: e.P, s: { a: 'sac', o: { q: 'choose', f: { ...f, mods: [...f.mods, { m: 'ctrl', w: { p: 'by' } }] }, lo: n, hi: n } } }; }, 'target opponent');
  S(["you put a card from among them that wasn't cast this way into your hand"], () => ({ a: 'move', o: { q: 'pick', from: { q: 'e4', k: 'pileEx' }, lo: 1, hi: 1 }, to: { z: 'hand', w: { p: 'ownx' } } }));
  S(['until end of turn, if target player would draw a card, instead that player skips that draw and you draw a card'], () => ({ a: 'e4Steal', p: { p: 'target', lo: 1, hi: 1 } }));
  S(['support X'], () => e4TX('Put a +1/+1 counter on each of up to X target creatures.'));
  S(["until the end of your next turn, they can't phase in"], () => ({ a: 'e4PhLock' })); S(["all permanents other than (this creature|~) that weren't chosen this way phase out"], () => ({ a: 'e4PhAll' }));
  S(["if you didn't put the revealed card onto the battlefield this way, put it into your hand"], () => ({ a: 'if', c: { c: 'e4', k: 'revBf', not: 1 }, s: { a: 'move', o: { q: 'tag', tag: 'revealed' }, to: { z: 'hand', w: { p: 'ownx' } } } }));
  S(['if you lose the flip, (~|this [a-z]+) deals damage to you equal to {Q}'], e => ({ a: 'if', c: { c: 'flip', win: false }, s: { a: 'dmg', n: e.Q, to: [{ pl: e4YOU }] } }));
  V('exile', ['exile (~|this card|it) haunting {O}'], e => ({ a: 'e4Haunt', o: e.O }));
  S(['{A}, then do the same for {A2}'], e => { const w = e.A.split(' ').find(t => rx('^[A-Z]', '').test(t) && subWord(t.toLowerCase())); if (!w) return null; const l = e.A2.split(rx(',? and |, ')).map(t => t.trim()); if (!l.every(t => subWord(t.toLowerCase()))) return null; const out = [w, ...l].map(t => SEQ(e.A.replace(new RegExp('\\ban? ' + w + '\\b'), (rx('^[aeiou]').test(t) ? 'an ' : 'a ') + t))); return out.every(Boolean) ? { a: 'e4Same', l: out } : null; });
  e4W('For each defending player, separate all creatures that player controls into two piles and that player chooses one. Only creatures in the chosen piles can block this turn.', () => ({ a: 'e4Stand' }));
  CX(['your team controls {A}'], e => COND('you control ' + e.A));
  CX(['this card is in your graveyard with a creature card directly above it'], () => ({ c: 'e4', k: 'gyAbove' })); CX(['you own a card named ~ in exile, in your hand, in your graveyard, and on the battlefield'], () => ({ c: 'e4', k: 'hedron' }));
  e4PRE.push(["\\bAt the beginning of the end step of that player's next turn, that player returns those cards to their hand", "At the beginning of that player's next turn's end step, return those cards to their owner's hand"]);
  S(["at the beginning of that player's next turn's end step, {S}"], (e, s) => ({ a: 'later', at: "at the beginning of that player's next turn's end step", s: e.S, t: s.replace(rx("^at the beginning of that player's next turn's end step, "), '') }));
  S(['{P} reveals cards from the top of their library until {A} or {N} cards are revealed, whichever comes first'], e => { const f = FILT(e.A.replace(rx('^an? '), '')); return f ? { a: 'by', p: e.P, s: { a: 'e4UntilX', f, n: e.N } } : null; });
  CX(['that opponent reveals exactly the chosen number of cards of the chosen color'], () => ({ c: 'e4', k: 'glass' })); CX(['you have more cards in hand than each opponent'], () => ({ c: 'e4', k: 'hand1', p: e4YOU }));
  CX(['your life total is <o:greater than or equal to|less than or equal to|greater than|less than|equal to|higher than|lower than> your starting life total'], e => ({ c: 'e4', k: 'lifeS', op: { 'greater than or equal to': '>=', 'less than or equal to': '<=', 'greater than': '>', 'less than': '<', 'equal to': '==', 'higher than': '>', 'lower than': '<' }[e.o] }));
  S(['for each opponent, exile {A} they revealed this way until (~|this [a-z]+) leaves the battlefield'], e => { const f = FILT(e.A.replace(rx('^an? '), '')); return f && f.h.card ? { a: 'eachP', p: { p: 'opps' }, s: { a: 'exile', o: { q: 'choose', f: { ...f, z: 'hand', zw: { p: 'that' } }, lo: 1, hi: 1 }, dur: 'src' } } : null; });
  S(['as long as (this enchantment|~) remains on the battlefield, that creature is goaded', 'as long as (this enchantment|~) remains on the battlefield, that creature is also goaded'], () => ({ a: 'e4Goad', src: 1 }));
  V('return', ['return {O} from your graveyard to the battlefield face up or face down'], e => ({ a: 'e4Two', o: e.O, l: [{ z: 'battlefield', w: { p: 'by' } }, { z: 'battlefield', w: { p: 'by' }, fd: 1 }], t: ['Face up', 'Face down'] })); S(['you may return (this card|~) from your graveyard to the battlefield face up or face down'], () => ({ a: 'may', who: e4YOU, txt: 'return it to the battlefield', s: { a: 'e4Raptor' } }));
  // votes for players
  S(['{P} (secretly )?votes? for a player(, then those votes are revealed)?'], (e, s) => ({ a: 'e4VoteP', p: e.P, sec: rx('secretly').test(s) ? 1 : 0 })); S(['each player draws a card for each vote they received'], () => ({ a: 'by', p: { p: 'all' }, s: { a: 'draw', n: { q: 'e4', k: 'gotV' } } })); PX(['each <w:player|opponent> who received no votes'], e => ({ p: 'e4', k: 'noV', opp: e.w === 'opponent' ? 1 : 0 }));
  QX(['the number of cards shuffled into your library this way'], () => ({ q: 'e4', k: 'tagN', v: 'moved' })); S(['exchange your hand and library, then shuffle'], () => ({ a: 'e4HandLib' })); S(['you choose how each player votes this turn'], () => ({ a: 'e4VoteAll' }));
  CX(['an? {F} (crewed|saddled) it this turn'], e => ({ c: 'e4', k: 'crewed', f: e.F })); S(['<o:~|this [a-z]+> becomes an? {A} in addition to its other types {D}'], e => e4IS({ q: 'self' }, e.A, 'types', 1, null, e.D));
  S(['flip a coin that many times or until you lose a flip, whichever comes first'], () => ({ a: 'e4Squee' })); CX(['you win all the flips'], () => ({ c: 'e4', k: 'allWon' })); e4PRE.push(['\\bdraw (a|two|three) cards? for each flip\\b', 'e4 flipdraw $1']); S(['e4 flipdraw <n:a|two|three>'], e => ({ a: 'draw', n: { q: 'e4', k: 'flipN', m: num1(e.n) } }));
  S(['target creature loses {A} or {A2} until end of turn'], e => { const l = [e.A, e.A2].map(t => t.toLowerCase()); const t = NP('target creature'); return t && l.every(k => { const q = KWS(k); return q && q.kw.length === 1; }) ? { a: 'e4LoseOpt', o: t, l } : null; });
  V('choose', ['choose land or nonland'], () => ({ a: 'choose', w: 'opt', l: ['land', 'nonland'] })); S(['an opponent guesses whether the top card of your library is the chosen kind'], () => ({ a: 'e4Guess' })); CX(['they guessed right', 'that player guessed right', 'the guess is right'], () => ({ c: 'e4', k: 'right' }));
  S(['they put one on the bottom of your library', 'then they put one on the bottom of your library'], () => ({ a: 'by', p: { p: 'that' }, s: { a: 'move', o: { q: 'pick', from: { q: 'pile0' }, lo: 1, hi: 1 }, to: { z: 'library', pos: 'bottom', w: { p: 'ownx' } } } })); S(['you put one into your hand'], () => ({ a: 'move', o: { q: 'pick', from: { q: 'pile0' }, lo: 1, hi: 1 }, to: { z: 'hand', w: { p: 'ownx' } } }));
  S(['you may exile any number of cards from your graveyard with four or more card types among them'], () => ({ a: 'e4Winter' }));


  /* ---- part 5: corrections found by playing, and the rest of the list ---- */
  // the sentences after "When you do, …" that go on speaking of what it did belong to that trigger (" ¦ " stands for ". " until it resolves)
  e4PRE.push(['\\b(When (?:you|they|that player|a player) do(?:es)?, )([^\\n]+)', (m, a, b) => {
    const ss = b.split(rx('\\. (?=[A-Z~])')); let k = 1; while (k < ss.length && rx("^(?:It|It's|He|He's|She|She's|They|They're|That|Those|Its|If (?:it|that|you put)|(?:Exile|Sacrifice|Return|Put|Untap|Tap|Attach|Goad) (?:it|them|that|those)|Then)\\b").test(ss[k])) k++;
    return a + ss.slice(0, k).join(' ¦ ') + (k < ss.length ? '. ' + ss.slice(k).join('. ') : '');
  }]);
  e4PRE.push(['(deals [^.]+? damage to each (opponent|player))\\. Those players each ', '$1. Each $2 ']);
  e4PRE.push(['^([Cc])reate ([^.]+?) if (an opponent lost [^.]+? this turn)\\.', 'If $3, create $2.']);
  e4PRE.push(['\\bOtherwise, put that card onto the battlefield\\. That creature gains haste\\. Sacrifice it at the beginning of the next end step\\.', 'Otherwise, e4¤ put that card onto the battlefield ¤ That creature gains haste ¤ Sacrifice it at the beginning of the next end step.']);
  S(['e4¤ {A}'], (e, s) => e4TX(s.replace(rx('^e4¤ '), '').split(' ¤ ').map(t => e4Cap(t) + '.').join(' ')));
  e4PRE.push(['If one or more creature cards were put into that graveyard this way, sacrifice (?:~|this artifact) and put one of them onto the battlefield under your control\\.', 'E4helmput.']);
  S(['e4helmput'], () => ({ a: 'if', c: { c: 'e4', k: 'helm' }, s: seq({ a: 'sac', o: { q: 'self' } }, { a: 'move', o: { q: 'e4', k: 'helmC' }, to: { z: 'battlefield', w: { p: 'you' } } }) }));
  e4PRE.push(['\\bthe rest of the exiled cards\\b', 'all e4 still exiled cards']);
  NX(['all e4 still exiled cards'], () => ({ q: 'e4', k: 'exStill' }));
  e4PRE.push(['\\bChoose (an? [^.]+? card and/or an? [^.]+? card) from among them\\.', 'E4choose $1.']);
  S(['e4choose {A}'], e => { const o = e4PICKS(e.A, { q: 'those' }, 1); return o ? { a: 'chooseO', o } : null; });
  S(['choose one of them at random and copy it'], () => ({ a: 'e4RandCopy' }));
  e4PRE.push(["^((?:[Ii])f this (creature|artifact|enchantment|land) didn't enter the battlefield this turn, (?:return|sacrifice|exile|untap|tap)) it\\b", '$1 this $2']);
  e4PRE.push(["\\bland or (?:double-faced card|card that's double-faced)\\b", "card that's a land or double-faced"]);
  e4SUF([["that's a land or double-faced$", () => [{ m: 'e4', k: 'st', v: 'landDfc' }]]]);



  /* ---- part 6: rewordings ---- */
  const e4NW = '(?:one|two|three|four|five|six|seven|eight|nine|ten|\\d+)';
  e4PRE.push(['^A deck can have any number of cards named ~\\.$', 'E4nil.'], ['^~ can be your commander\\.$', 'E4nil.'], ["^If ~ would be put into a graveyard from anywhere, reveal ~ and shuffle it into its owner's library instead\\.$", 'E4nil.'],
    ['(^|\\n)Haunt(?=\\n|$)', '$1E4nil.'],
    ['\\bloses two times X\\b', 'loses twice X'],
    ['\\b(your|a|that player\'s) graveyard, hand and/or library\\b', '$1 graveyard, hand, and/or library'], ['\\blibrary, graveyard, and/or outside the game\\b', 'library and/or graveyard'],
    ['\\breturns each creature card from their graveyard\\b', 'returns all creature cards from their graveyard'],
    ["\\b([Ee])xile all cards from all opponents' hands and graveyards\\.", "$1xile each opponent's hand and graveyard."],
    ['\\b([Rr])eturn all non-Aura enchantment cards from your graveyard to the battlefield, then do the same for Aura cards\\.', '$1eturn all non-Aura enchantment cards from your graveyard to the battlefield, then return all Aura cards from your graveyard to the battlefield.'],
    ['\\bPut all non-Aura permanent cards revealed this way onto the battlefield, then do the same for Aura cards, then put the rest', 'Put all non-Aura permanent cards revealed this way onto the battlefield. Put all Aura cards revealed this way onto the battlefield. Put the rest'],
    ["\\beach player draws a card\\. If you have the city's blessing, instead only you draw a card\\.", "if you have the city's blessing, you draw a card. Otherwise, each player draws a card."],
    ["\\bfrom a player's graveyard on top of their library\\b", "from a single graveyard on top of their owner's library"],
    ["\\b([Tt])arget nonland permanent's owner puts it into their library\\b", '$1he owner of target nonland permanent puts it into their library'],
    ["\\bher controller loses\\b", 'its controller loses'],
    ['\\bShuffle your library, then (reveal|exile) the top (card|' + e4NW + ' cards)\\.', 'Shuffle your library. e4^$1 the top $2 of your library.'],
    ['\\b[Pp]roliferate, then proliferate again\\b', 'Proliferate. Proliferate'],
    ['\\b([Ii])ncubate (\\d+|X) twice\\.', '$1ncubate $2. Incubate $2.'],
    ['^~ target creature\\.', 'Regenerate target creature.'],
    ["\\b(Target|Enchanted|target|enchanted) creature's owner shuffles it into their library(, then faces|\\.)", (m, a, b) => (rx('^[TE]').test(a) ? 'Shuffle ' : 'shuffle ') + a.toLowerCase() + " creature into its owner's library" + (b === '.' ? '.' : '. Its owner faces')],
    ["\\bPut (this creature|~) and target creature on top of their owners' libraries, then those players shuffle their libraries\\.", "Shuffle target creature into its owner's library. Shuffle $1 into its owner's library."],
    ['\\b(Put [^.]+? counters? on [^.]+?|[A-Z][^.]+?) for each ([a-z]+) vote and ([^.]+?) for each ([a-z]+) vote\\.', 'For each $2 vote, e4_$1. For each $4 vote, $3.'],
    ['\\bFor each ([a-z]+) vote, e4_([A-Z])', (m, w, c) => 'For each ' + w + ' vote, ' + c.toLowerCase()],
    ['\\bif you descended this turn\\b', 'if a permanent card was put into your graveyard from anywhere this turn'],
    ['\\b([Ii])f (' + e4NW + ') or more creature cards are in your graveyard\\b', '$1f there are $2 or more creature cards in your graveyard'],
    ['\\buntil (' + e4NW + ') land cards are revealed\\b', 'until they reveal $1 land cards'],
    ['\\bUntil the beginning of your next upkeep, you may play\\b', 'Until your next turn, you may play'], ['\\buntil your next upkeep\\b', 'until your next turn'],
    ['\\bDuring your next turn, you may play that card\\.', 'At the beginning of your next upkeep, you may play that card this turn.'],
    ["\\bif you haven't played it, put it into its owner's graveyard\\.", "put all e4 still exiled cards into their owner's graveyard."], ["\\bif the player hasn't played the card, they put it into their graveyard\\.", "put all e4 still exiled cards into their owner's graveyard."], ["\\bput any of those cards you didn't play into your graveyard\\.", "put all e4 still exiled cards into their owner's graveyard."],
    ['\\bchoose (first strike, vigilance, or lifelink)\\. Creatures you control gain that ability until end of turn\\.', 'creatures you control gain your choice of $1 until end of turn.'],
    ['\\bchoose (flying, first strike, trample, or rampage 3)\\. ~ gains that ability until your next turn\\.', 'e4gain $1.'],
    ['\\bif (this [a-z]+|~) has loyalty counters on it\\b', 'if $1 has one or more loyalty counters on it'],
    ['\\bany number of those permanent cards onto\\b', 'any number of those cards onto'],
    ['\\bWhen it connives this way, ', 'When you do, '],
    ["\\bIf any of them are suspected, they're no longer suspected\\.", 'E4 those are no longer suspected.'],
    ['\\bone of the other creatures\\. If you do, e4 unmark suspected this creature', 'one of those creatures. If you do, e4 unmark suspected this creature'],
    ['\\bPut a random creature card from among them\\b', 'Put a creature card at random from among them'],
    ['(\\bthen |^|\\. )([Rr])eturn (target|an?) ([a-z ]*?card) of an opponent\'s choice from your graveyard to your hand\\.', (m, a, r, t, c) => (a === 'then ' ? 'then ' : a) + (a === 'then ' ? 'an' : 'An') + ' opponent chooses ' + (t === 'target' ? 'a' : t) + ' ' + c + ' in your graveyard. Return that card to your hand.'],
    ['\\bMill two cards, then an opponent chooses', 'Mill two cards. An opponent chooses'],
    ['\\bPut the nonland cards revealed this way into your hand, then put\\b', 'Put those cards into your hand, then put'],
    ['\\bdiscard a card for each card drawn this way\\b', 'discard that many cards'], ['\\bdraws as many cards as they discarded this way\\b', 'draws that many cards'], ['\\ba card for each Swamp returned this way\\b', 'that many cards'],
    ['\\bIf fewer than two cards were discarded this way, you draw cards equal to the difference\\.', 'You draw cards equal to 2 minus the number of cards discarded this way.'],
    ['\\bexile one face down, then put the rest\\b', 'exile one of them face down, then put the rest'],
    ['\\bexile a card from the top of your library face down for each opponent you have\\b', 'exile the top X cards of your library face down, where X is the number of opponents you have'],
    ["\\bthe rest of those exiled cards\\b", 'the rest'],
    ["\\bReturn ~ and the exiled card to their owner's hand\\.", "Return ~ to its owner's hand. Return the exiled card to its owner's hand."],
    ['\\bPut one into your hand and exile the rest\\.', 'Put one of them into your hand. Exile the rest.'],
    ['\\bReturn an enchantment card from your graveyard to your hand for each card revealed this way\\.', 'Return that many enchantment cards from your graveyard to your hand.'],
    ['\\bThey each deal damage equal to their power to\\b', 'Each of them deals damage equal to its power to'],
    ["\\bIf the creature an opponent controls would die this turn\\b", 'If e4 second target would die this turn'],
    ["\\bexile that many cards from the top\\.", 'exile that many cards from the top of your library.'], ['\\bIf you paid one or more \\{E\\} this way, shuffle your library, then exile', 'If you paid one or more {E} this way, shuffle your library. If e4 paid, exile'],
    ["\\bthen each opponent who didn't draws a card\\.", "then each opponent who didn't put a land card onto the battlefield this way draws a card."],
    ['\\bif she was a nonland creature\\b', 'if it was a nonland creature'],
    ["\\bdeals X damage to target opponent or planeswalker and half X damage, rounded up, to you, where X is (the number of [^.]+?)\\.", (m, q) => 'deals damage equal to ' + q + ' to target opponent or planeswalker. ~ deals damage equal to half ' + q + ', rounded up, to you.'],
    ["\\ban instant or sorcery card or a creature card with flying\\b", "a card that's e4isf"],
    ["\\bThis mana can't be spent to cast nonartifact spells\\.", 'E4 artifact mana.'],
    ['\\bIf an instant card or a card with flash is exiled this way\\b', 'If an e4 flash card is exiled this way'],
    ["\\bDraw three cards instead if an opponent has at least four more cards in hand than you\\.", 'E4insteadthree.'],
    ['\\b(If an opponent has more cards in hand than you, draw two cards)\\. E4insteadthree\\.', 'If e4 four ahead, draw three cards. Otherwise, if an opponent has more cards in hand than you, draw two cards.'],
    ['\\bif ~ is in your graveyard or on the battlefield, ', ''],
    ['\\bthe number of cards (target opponent|target player) discarded this turn\\b', 'the number of e4 discards of $1'],
    ["\\bThen that player or that permanent's controller may\\b", 'Then e4 seat of the target may'],
    ['\\bchoose up to one target card in a graveyard that was discarded or put there from a library this turn\\. Put that card into', "put up to one target card from a graveyard that's e4fresh into"],
    ['\\bReturn to your hand all cards in your graveyard that you cycled or discarded this turn\\.', "Return all cards that are e4disced from your graveyard to your hand."],
    ['\\bput two cards from your hand both on top of your library or both on the bottom of your library\\b', 'put two cards from your hand e4 both top or bottom'],
    ['\\bLook at the top (three|two|four) cards of your library\\. Put one of those cards into your hand, one (into your graveyard|on top of your library), and one on the bottom of your library\\.', (m, n, w) => 'Look at the top ' + n + ' cards of your library. Put one of them into your hand. Put one of them ' + w + '. Put the rest on the bottom of your library.'],
    ['\\bManifest one of those cards, then put the other on the top or bottom of your library\\.', 'Manifest one of them. Put the other on the top or bottom of your library.'],
    ["\\bIt gains haste until end of turn if it exploited that creature\\.", 'If e4 exploited, it gains haste until end of turn.'],
    ["\\bIf no life is lost this way\\b", 'If no life was lost this way']);
  e4PRE.push(['\\be4\\^(reveal|exile)\\b', (m, w) => e4Cap(w)]);
  // two kinds of cards looked for at once
  const e4FIND = s => { const ps = s.split(rx(' and/or |, and |, | and (?=an? )')).map(t => t.trim()).filter(Boolean), l = []; if (ps.length < 2) return null; for (const p of ps) { const m = p.match(rx('^(an?) (.+)$')), f = m && FILT(m[2]); if (!f || !f.h.card) return null; l.push({ q: 'choose', f, lo: 0, hi: 1 }); } return { q: 'list', list: l }; };
  V('search', 'search {W} <z:graveyard, hand, and/or library|library and/or graveyard|library and graveyard|graveyard and/or library|library> for {A}', e => { const o = e4FIND(e.A); return o ? { a: 'search', w: e.W, z: e.z.split(rx('[^a-z]+')).filter(t => rx('^(?:graveyard|hand|library)$').test(t)), o } : null; });
  // coins
  S(['for each flip (you|they) <w:win|won|lose|lost>, {S}'], e => ({ a: 'e4EachFlip', win: rx('^w').test(e.w) ? 1 : 0, s: e.S }));
  CX(['you won {N} flips this way'], e => ({ c: 'cmp', a: { q: 'e4', k: 'flW' }, op: '>=', n: e.N }));
  QX(['the number of coins that came up <w:heads|tails>'], e => ({ q: 'e4', k: e.w === 'heads' ? 'flW' : 'flL' }));
  S(['flip a coin for each opponent you have'], () => ({ a: 'e4FlipO' })); V('take', ['take an extra turn after this one for each coin that comes up heads'], () => ({ a: 'xturn', n: { q: 'e4', k: 'flW' } }));
  e4W("Flip a coin for each creature that isn't a Demon, Devil, or Imp. Destroy each creature whose coin comes up tails.", () => { const f = FILT("creature that isn't a Demon, Devil, or Imp"); return f ? { a: 'seq', l: [{ a: 'e4FlipC', f }, { a: 'as', s: SEQ('destroy those creatures') }] } : null; });
  V('skip', ['skip {W} next X turns', 'skip {W} next {N} turns'], e => ({ a: 'e4SkipT', n: e.N != null ? e.N : { q: 'x' } }));
  // graveyards in order
  NX(['the top card of {W} graveyard', 'the top <f:creature|land|instant|sorcery|artifact|enchantment> card of {W} graveyard'], e => ({ q: 'e4', k: 'gyTop', f: e.f ? FILT(e.f + ' card') : null, w: e.W }));
  e4W("If the top card of target player's graveyard is a creature card, put that card on top of that player's library.", e => ({ a: 'if', c: { c: 'e4', k: 'gyTopC', p: e.P }, s: { a: 'move', o: { q: 'e4', k: 'gyTop', w: { p: 'that' } }, to: { z: 'library', pos: 'top', w: { p: 'ownx' } } } }), 'target player');
  V('reorder', ['reorder {W} graveyard as you choose'], e => ({ a: 'e4Reord' })); S(['reorder your graveyard at random'], () => ({ a: 'e4Reord', rnd: 1 })); S(['an opponent chooses a card at random in your graveyard'], () => ({ a: 'chooseO', o: { q: 'choose', f: { ...e4All(), z: 'graveyard', zw: e4YOU }, lo: 1, hi: 1, rand: 1 } }));
  CX(['this card is in your graveyard with <n:two|three|four|five> or more creature cards above it'], e => ({ c: 'e4', k: 'gyAboveN', n: num1(e.n) })); CX(['this card is the only creature card in your graveyard'], () => ({ c: 'e4', k: 'gyOnly' }));
  // numbers
  S(['bolster X'], () => ({ a: 'e4Bolster', n: { q: 'x' } })); S(['support <n:six|6|five|5|four|4>'], e => e4TX('Put a +1/+1 counter on each of up to ' + (rx('6|six').test(e.n) ? 'six' : rx('5|five').test(e.n) ? 'five' : 'four') + ' other target creatures.'));
  S(['incubate {N} X times', 'incubate {N} {N2} times'], e => { const s = SEQ('incubate ' + (typeof e.N === 'number' ? e.N : 'X')); return s ? { a: 'timesDo', n: e.N2 != null ? e.N2 : { q: 'x' }, s } : null; });
  QX(['the number of e4 discards of {P}'], e => ({ q: 'e4', k: 'discN', p: e.P })); QX(['the number of foretold cards you own in exile'], () => ({ q: 'e4', k: 'fore' }));
  S(['you gain {N} life for each foretold card you own in exile'], e => ({ a: 'life', sg: 1, n: { q: 'mul', a: { q: 'e4', k: 'fore' }, k: e.N } }));
  S(['you gain {N} life for each of its colors', 'you gain {N} life for each color of (it|that creature|that permanent)'], e => ({ a: 'life', sg: 1, n: { q: 'mul', a: { q: 'e4', k: 'colN' }, k: e.N } }));
  e4W('Count the number of cards in your library. Your life total becomes that number.', () => { const n = QTY('the number of cards in your library'); return n == null ? null : { a: 'setlife', w: e4YOU, n }; });
  S(['you lose all but {N} life'], e => ({ a: 'e4LoseBut', n: e.N })); QX(['the life you lost when it entered'], () => ({ q: 'e4', k: 'lostE' }));
  S(["if its controller has more than {N} cards in hand, they exile cards from their hand equal to the difference"], e => ({ a: 'e4OverH', n: e.N }));
  CX(["you've discarded a card this turn", 'you discarded a card this turn'], () => ({ c: 'e4', k: 'discT', p: { p: 'you' }, n: 1 })); CX(["the gift wasn't promised"], () => { const c = COND('the gift was promised'); return c ? { ...c, not: c.not ? 0 : 1 } : null; }); CX(['no life was lost this way'], () => ({ c: 'e4', k: 'lostW', not: 1 }));
  CX(['e4 four ahead'], () => ({ c: 'e4', k: 'ahead', n: 4 })); CX(['you paid one or more {A} this way', 'e4 paid'], () => ({ c: 'cmp', a: { q: 'that' }, op: '>=', n: 1 })); CX(['that card is still on top of your library'], () => ({ c: 'e4', k: 'onTop' }));
  CX(['this creature is enchanted by <n:one|two|three> or more Auras'], e => ({ c: 'e4', k: 'auras', n: num1(e.n) })); CX(['all cards exiled with (~|this [a-z]+) share a card type'], () => ({ c: 'e4', k: 'exShare' }));
  CX(['that permanent shares a color with the most common color among all permanents or a color tied for most common'], () => ({ c: 'e4', k: 'comCol' })); CX(['an e4 flash card is exiled this way'], () => ({ c: 'e4', k: 'exFlash' }));
  e4SUF([["that's e4isf$", () => [{ m: 'e4', k: 'st', v: 'isf' }]], ["that's e4fresh$", () => [{ m: 'e4', k: 'st', v: 'fresh' }]], ['that are e4disced$', () => [{ m: 'e4', k: 'st', v: 'disced' }]], ["with awaken$|with warp$|with doctor's companion$", m => [{ m: 'e4', k: 'kwt', l: [m[0].replace(rx('^with '), '').toLowerCase()] }]], ['that could enchant (?:it|this creature|~)$', () => [{ m: 'e4', k: 'canEnch' }]]]);
  NX(['e4 second target'], () => ({ q: 'e4', k: 'tgN', n: 1 }));
  // turns, spells, life
  S(['the player whose turn it is may end the turn'], () => ({ a: 'by', p: { p: 'active' }, s: { a: 'may', who: { p: 'by' }, txt: 'end the turn', s: { a: 'endturn' } } }));
  S(['you can cast only <n:one|two> more spells? this turn'], e => ({ a: 'e4OnlyN', n: num1(e.n) })); S(["until your next turn, your opponents can't cast spells with the chosen name"], () => ({ a: 'e4NameLk' }));
  S(['until that player\'s next turn, they gain protection from everything and their life total can\'t change'], () => ({ a: 'e4Repro' }));
  S(["that player can't gain life for the rest of the game"], () => ({ a: 'e4NoGain', p: { p: 'that' }, ever: 1 })); S(["if that player or that planeswalker's controller would gain life this turn, that player gains no life instead", "that player can't gain life this turn"], () => ({ a: 'e4NoGain', p: { p: 'e4', k: 'tgCtl' } }));
  S(["you can't lose life this turn, you can't lose the game this turn, and your opponents can't win the game this turn"], () => ({ a: 'e4Safe' }));
  S(["players can't search libraries this turn"], () => ({ a: 'e4NoSrch' })); S(["until end of combat, you don't lose this mana as steps end"], () => ({ a: 'e4KeepC' })); S(['e4 artifact mana'], () => ({ a: 'e4ArtM' }));
  // looking at what lies face down in exile
  S(['you may look at <w:it|that card|those cards|them> for as long as (it remains|they remain) exiled', 'you may look at <w:it|that card|those cards|them> as long as (it remains|they remain) exiled'], () => ({ a: 'e4Look' }));
  // groups of players
  PX(['each player who controls the most creatures'], () => ({ p: 'e4', k: 'mostCr' })); PX(['e4 seat of the target'], () => ({ p: 'e4', k: 'tgCtl' }));
  S(['e4 those are no longer suspected'], () => ({ a: 'e4UnsusT' })); S(['{P} may choose to put those cards into your hand'], e => ({ a: 'may', who: e.P, txt: 'put those cards into the hand of the one who revealed them', s: { a: 'move', o: { q: 'those' }, to: { z: 'hand', w: { p: 'ownx' } } } }));
  // things that enchant again
  S(['its controller chooses target creature one of their opponents controls'], () => ({ a: 'e4CtlCr' })); S(['choose a creature at random this Aura can enchant'], () => ({ a: 'e4RandEn' })); S(["that creature's controller returns (this Aura|~|this card) from its owner's graveyard to the battlefield"], () => ({ a: 'by', p: { p: 'ctrlO', o: { q: 'it' } }, s: { a: 'move', o: { q: 'self' }, to: { z: 'battlefield', w: { p: 'by' } } } }));
  NX(['the creature put onto the battlefield with this enchantment'], () => ({ q: 'e4', k: 'putW' }));
  // Bolster-like words, one card each
  S(['e4gain flying, first strike, trample, or rampage 3'], () => ({ a: 'e4Angel' }));
  S(["<o:this creature|~|it> gains landwalk of {A} until (end of turn|the end of that turn|the end of turn)"], (e, s) => ({ a: 'e4Walk', t: rx('^the chosen type$', 'i').test(e.A) ? null : e.A.toLowerCase() })); S(['choose a nonbasic land type'], () => ({ a: 'e4NbLand' }));
  S(['put a creature card at random from among them onto the battlefield'], () => ({ a: 'move', o: { q: 'pick', from: { q: 'pile0' }, f: FILT('creature card'), lo: 1, hi: 1, rand: 1 }, to: { z: 'battlefield', w: { p: 'by' } } }));
  S(['put two cards from your hand e4 both top or bottom'], () => ({ a: 'e4Both', n: 2 })); S(['return it to the battlefield flipped'], () => ({ a: 'e4Flip' })); S(['flip it'], () => EX('Flip this creature.'));
  S(["<w:it's|she's|he's> a land named {A}"], (e, s) => ({ a: 'e4LandNm', t: s.replace(rx("^(?:it|she|he)'s a land named "), '') }));
  { const f0 = () => { const a = FILT('nonland permanent'); return a ? { ...e4All(), z: 'battlefield|exile', mods: [{ m: 'e4', k: 'orz', fs: [{ ...a, z: 'battlefield' }, { ...e4All(), z: 'exile', mods: [{ m: 'e4', k: 'st', v: 'susp' }] }] }], txt: 'nonland permanent or suspended card' } : null; }; NX(['target nonland permanent or suspended card'], () => { const f = f0(); return f ? { q: 'target', f, lo: 1, hi: 1 } : null; }); }
  // damage with a second number
  e4PAIR.push((a, b) => { let m = b.match(rx('^~ deals ([0-9]+) damage instead if (.+?)\\.?$')); const c = m && COND(m[2]); if (c) { const r = SEQ(a.replace(rx('\\.$'), '')); return r && r.a === 'dmg' ? { ...r, n: { q: 'e4', k: 'ifQ', c, a: +m[1], b: r.n } } : null; }
    if (rx('^It deals X plus 1 damage instead if that target is a creature or planeswalker\\.?$').test(b)) { const r = SEQ(a.replace(rx('\\.$'), '')); return r && r.a === 'dmg' ? { ...r, n: { q: 'e4', k: 'ifQ', c: { c: 'e4', k: 'tgPerm' }, a: { q: 'add', a: r.n, b: 1 }, b: r.n } } : null; }
    if (rx('^You gain life equal to the damage dealt, but not more').test(b)) { const r = SEQ(a.replace(rx('\\.$'), '')); return r && r.a === 'dmg' ? { a: 'e4Drain', d: r, bl: rx('the amount of \\{B\\} spent on X').test(b) ? 1 : 0 } : null; }
    if (rx('^If \\{B\\}\\{R\\} was spent to cast (?:this spell|~), you choose the permanents for each player instead\\.?$').test(b)) { const r = e4TX(a + (rx('\\.$').test(a) ? '' : '.')); return r ? { a: 'e4YouCh', cols: ['B', 'R'], s: r } : null; } return null; });
  e4PRE.push(["\\n(If you had a land enter the battlefield under your control this turn, ~ deals 3 damage to that player or planeswalker and 3 damage to that creature instead\\.)", ' $1']);
  e4PAIR.push((a, b) => { if (!rx('^If you had a land enter the battlefield under your control this turn, ~ deals 3 damage to that player or planeswalker and 3 damage to that creature instead').test(b)) return null; const r = SEQ(a.replace(rx('\\.$'), '')), c = COND('you had a land enter the battlefield under your control this turn') || COND('a land entered the battlefield under your control this turn'), n = { q: 'e4', k: 'ifQ', c, a: 3, b: 1 }; return r && c && r.a === 'dmg' ? { ...r, n, ...(r.more ? { more: r.more.map(q => ({ ...q, n })) } : {}) } : null; });



  /* ---- part 7: cards of their own kind ---- */
  const e4DMG = t => { const s = t.trim().replace(rx('\\.$'), ''), m = s.match(rx('^(?:~|it) deals ([0-9]+|X) damage to (.+)$')); if (!m) return null; const n = m[1].toLowerCase() === 'x' ? { q: 'x' } : +m[1]; const one = TO(m[2]); if (one) return { a: 'dmg', n, to: one }; const q = m[2].match(rx('^(.+?) and ([0-9]+) damage to (.+)$')); if (!q) return null; const a = TO(q[1]), b = TO(q[3]); return a && b ? { a: 'dmg', n, to: a, more: [{ n: +q[2], to: b }] } : null; };
  const e4WP = [];
  e4PRE.push(['\\{S\\} spent to cast (?:this spell|~)', 'e4 snow spent'], ["\\bchooses (one of the top two cards of your graveyard)\\. Exile that card and put the other one into your hand\\.", 'e4grim.'],
    ['(^|\\n)Escalate—Discard a card\\.?(?=\\n|$)', '$1E4nil.'], ['\\bthis spell or ~\\b', '~'],
    ["\\bthat player loses 2 life for each 1 life they gained\\b", 'that player loses twice that much life'],
    ["\\bexile the top card of two target players' libraries\\b", 'two target players each exile the top card of their library'],
    ['\\breveal the Aura card and put it into your hand\\b', 'reveal that card, then put it into your hand'], [", then reorder your graveyard as you choose\\.", '. E4reorder.'],
    ['\\bSpend this mana only on costs that contain \\{X\\}\\.', 'E4 xmana.'], ['\\b([Ii])f twenty or more creature cards are in your graveyard\\b', '$1f there are twenty or more creature cards in your graveyard'],
    ['\\bthe number of colors that creature was\\b', 'e4 colors of it'], ['\\bdeals damage equal to half (the number of [^.]+?), rounded up, to you\\b', 'deals damage to you equal to half $1, rounded up'],
    ["\\bDestroy it at the beginning of the next end step if it didn't attack this turn\\.", "At the beginning of the next end step, e4 destroy the idler."], ["\\b(the creature attacks this turn if able), and at the beginning of the next end step, destroy it if it didn't attack this turn\\.", 'e4 whistle.'],
    ["\\(?\\bIf the gift wasn't promised\\b", 'If e4 no gift'], ['(^|\\n)(Roll a six-sided die\\.)\\n((?:\\d — [^\\n]+\\n?)+)', (m, a, b, c) => a + b + '\n' + c.replace(rx('(^|\\n)(\\d) — ', 'g'), '$1$2 | ')]);
  S(["<w:it|that creature> (also )?has base power and toughness <v:\\d+/\\d+> {D}"], e => ({ a: 'e4Is', o: { q: 'it' }, l: [], pt: e.v, add: 1, kw: null, ab: null, dur: e.D }));
  S(["until your next turn, {O} can't phase out"], e => ({ a: 'e4NoPh', o: e.O }));
  // damage with a second number, or life back up to a limit
  e4PAIR.push((a, b) => { const d = e4DMG(a); if (!d) return null; const m = b.match(rx('^~ deals ([0-9]+) damage instead if (.+?)\\.?$')), c = m && COND(m[2]); if (c) return { ...d, n: { q: 'e4', k: 'ifQ', c, a: +m[1], b: d.n } };
    if (rx('^It deals X plus 1 damage instead if that target is a creature or planeswalker\\.?$').test(b)) return { ...d, n: { q: 'e4', k: 'ifQ', c: { c: 'e4', k: 'tgPerm' }, a: { q: 'add', a: d.n, b: 1 }, b: d.n } };
    if (rx('^You gain life equal to the damage dealt, but not more').test(b)) return { a: 'e4Drain', d, bl: rx('the amount of \\{B\\} spent on X').test(b) ? 1 : 0 };
    if (rx('^If you had a land enter the battlefield under your control this turn, ~ deals 3 damage to that player or planeswalker and 3 damage to that creature instead').test(b)) { const n = { q: 'e4', k: 'ifQ', c: { c: 'e4', k: 'landfall' }, a: 3, b: 1 }; return { ...d, n, more: (d.more || []).map(q => ({ ...q, n })) }; }
    if (rx("^That player or that planeswalker's controller may choose a creature they control and have ~ deal that damage to it instead\\.?$").test(b)) return { a: 'e4qGambit', d }; return null; });
  e4PRE.push(['^The next X damage that would be dealt to (target creature, planeswalker, or player) this turn is dealt to another (target creature, planeswalker, or player) instead\\.', 'E4shift $1 to $2.'], ['^Prevent the next X damage that would be dealt to you this turn\\. If damage is prevented this way, this creature deals that much damage to (target player or planeswalker)\\.', 'E4shield $1.']);
  S(['e4shift {T} to {T2}'], e => ({ a: 'e4Shift', n: { q: 'x' }, d: { a: 'dmg', n: 1, to: e.T }, d2: { a: 'dmg', n: 1, to: e.T2 } })); S(['e4shield {T}'], e => ({ a: 'e4Shield', n: { q: 'x' }, d: { a: 'dmg', n: 1, to: e.T } }));
  S(['target planeswalker you control deals damage equal to its loyalty to {T}'], e => { const o = NP('target planeswalker you control'); return o ? { a: 'e4qPw', o, to: e.T } : null; });
  S(["(~|this [a-z]+) deals {N} damage to that player or a planeswalker that player controls", "(~|this [a-z]+) deals damage equal to {Q} to that player or a planeswalker that player controls"], e => ({ a: 'e4qPwOr', n: e.N != null ? e.N : e.Q }));
  S(['e4 destroy the idler'], () => ({ a: 'if', c: { c: 'e4', k: 'idle' }, s: SEQ('destroy that creature') })); S(['e4 whistle'], () => { const a = SEQ('that creature attacks this turn if able'); return a ? { a: 'seq', l: [a, { a: 'later', at: 'at the beginning of the next end step', s: SEQ('e4 destroy the idler'), t: 'e4 destroy the idler' }] } : null; });
  e4SUF([['(?:that )?the active player has controlled continuously since the beginning of the turn$', () => [{ m: 'e4', k: 'st', v: 'contA' }]], ["that wasn't put there this combat$", () => [{ m: 'e4', k: 'st', v: 'notCb' }]]]);
  S(["if (they|that player|he or she|you) don't pay, {S}"], e => ({ a: 'if', c: { c: 'didnt' }, s: e.S }));
  e4PRE.push(['^Choose (?:five|X)\\. You may choose the same mode more than once\\.?$', 'E4nil.'], ['\\bIf you do, it has affinity for artifacts\\.', 'E4 affinity.'], ['(^|\\n|• )~ — (?=[A-Z])', '$1'], ['^X is the number of cards in an opponent\'s hand\\.?$', 'E4nil.'], ['\\. X is the number of cards in an opponent\'s hand\\.', '.']);
  S(['e4 affinity'], () => ({ a: 'e4qAff' })); S(['target <w:(?:artifact|creature|enchantment|land)> card'], e => SEQ('return target ' + e.w + ' card from your graveyard to your hand'));
  S(['until the end of your next turn, whenever you cast a spell, ~ deals 2 damage to up to one target creature'], () => ({ a: 'rule', line: 'Whenever you cast a spell, this emblem deals 2 damage to up to one target creature.', dur: 'e4nextEnd' }));
  CX(['it shares a card type with the card exiled this way'], () => ({ c: 'e4', k: 'shEx' }));
  // what happened before
  S(['{A} for each Zubera that died this turn'], e => { const r = SEQ(e.A), q = { q: 'e4', k: 'mv', w: { f: 'battlefield', t: 'graveyard', h: { alts: [[{ k: 'sub', v: 'Zubera' }]] } } }; return r ? times(r, q) || { a: 'timesDo', n: q, s: r } : null; });
  QX(['the amount of e4 snow spent'], () => ({ q: 'e4', k: 'snow' })); S(['you gain {N} life for each e4 snow spent'], e => ({ a: 'life', sg: 1, n: { q: 'mul', a: { q: 'e4', k: 'snow' }, k: e.N } }));
  QX(['e4 colors of it'], () => ({ q: 'e4', k: 'colN' })); QX(['e4 twice that much'], () => ({ q: 'mul', a: { q: 'that' }, k: 2 })); CX(['e4 no gift'], () => ({ c: 'e4', k: 'noGift' })); S(['that player loses twice {N} life', 'that player loses twice that much life'], e => ({ a: 'by', p: { p: 'that' }, s: { a: 'life', sg: -1, n: { q: 'mul', a: e.N != null ? e.N : { q: 'that' }, k: 2 } } }));
  CX(['a creature or planeswalker an opponent controlled was dealt excess damage this turn'], () => ({ c: 'e4', k: 'exc' })); CX(["the difference between your life total and that player's life total is 5 or less"], () => ({ c: 'e4', k: 'lifeD', n: 5 })); CX(['no creature got votes'], () => ({ c: 'e4', k: 'noVo' }));
  S(['activate only if there are twenty-five or more loyalty counters among ~s you control'], e4Nil);
  S(['target snow <w:permanent|land> isn\'t snow until end of turn', 'target snow <w:permanent|land> is no longer snow'], (e, s) => { const o = NP('target snow ' + e.w); return o ? { a: 'e4qThaw', o, eot: rx('until').test(s) ? 1 : 0 } : null; });
  // mana, coins and dice
  S(['e4 xmana'], () => ({ a: 'e4ArtM', x: 1 })); S(['roll two d{N} and ignore the lower roll'], () => null); S(['roll two d20 and ignore the lower roll'], () => ({ a: 'e4qHi', d: 20 }));
  S(['the active player adds \\{C\\}\\{C\\} for each of your opponents who lost life this turn'], () => null); e4PRE.push(['\\bthe active player adds (\\{C\\}\\{C\\}) for each of your opponents who lost life this turn', 'the active player adds e4 opponents twice']); S(['the active player adds e4 opponents twice'], () => ({ a: 'by', p: { p: 'active' }, s: { a: 'mana', col: 'C', n: { q: 'mul', a: { q: 'e4', k: 'oppLost' }, k: 2 } } }));
  e4W("Roll two d10 and choose one result. Return a creature card from your graveyard to the battlefield with a number of +1/+1 counters on it equal to that result. Then each opponent loses X life and you gain X life, where X is the other result.", () => { const s = e4TX('Each opponent loses X life and you gain X life.'); return s ? { a: 'e4qGrave', s } : null; });
  S(['the next time target player would roll one or more dice this turn, instead they roll that many dice plus one, then you choose one of those rolls to ignore'], () => ({ a: 'e4Dice', p: { p: 'target', lo: 1, hi: 1 } }));
  // keywords and protections
  S(['(~|this creature) gains battle cry until end of turn'], () => SEQ('~ gains "Whenever this creature attacks, each other attacking creature gets +1/+0 until end of turn." until end of turn')); S(['it gains bloodthirst {N}'], e => ({ a: 'e4qBlood', n: e.N }));
  S(['its harmonize cost is equal to its mana cost'], e4Nil); V('o:gain', ['gain flashback <c:[^ ]+> until end of turn'], e => (rx('^(?:\\{[^}]+\\})+$').test(e.c) ? { a: 'e4GyKw', k: 'flashback', co: e.c.toUpperCase() } : null));
  S(['{O} gains protection from colorless or from the color of your choice until end of turn'], e => ({ a: 'e4qProt', o: e.O, cl: 1 })); S(["{O} gains protection from the color of its controller's choice until end of turn"], e => ({ a: 'e4qProt', o: e.O, own: 1 }));
  S(['until your next turn, you and planeswalkers you control gain protection from that player'], () => ({ a: 'e4qFrolic' })); S(['this creature gains protection from each color with the most votes or tied for most votes'], () => ({ a: 'e4qVoteProt' }));
  S(['target creature loses your choice of flying, first strike, or trample until end of turn'], () => { const o = NP('target creature'); return o ? { a: 'e4LoseOpt', o, l: ['flying', 'first strike', 'trample'] } : null; });
  S(['if you do, it has affinity for artifacts'], () => ({ a: 'e4qAff' })); S(['harness ~'], () => ({ a: 'e4qHarness' }));
  S(["you get an emblem with \"you may activate loyalty abilities of planeswalkers you control on any player's turn any time you could cast an instant\\.?\""], () => ({ a: 'e4qTef' }));
  S(["the next spell you cast this turn has cascade( and you may planeswalk)?"], () => ({ a: 'e4qCasc' }));
  S(["create a token that's a copy of that card, except it's an artifact and it loses all other card types"], () => SEQ("create a token that's a copy of that card, except it's an artifact"));
  S(["for as long as this enchantment remains on the battlefield, exchange the text boxes of those creatures"], () => ({ a: 'e4qBox' }));
  S(['the next time one or more creatures or planeswalkers enter this turn, they enter as copies of the chosen creature'], () => ({ a: 'e4qMystic' }));
  S(["{O} don't untap during their controller's next untap step", "{O} don't untap during their controllers' next untap steps?"], e => ({ a: 'e4qFroz', o: e.O }));
  // piles
  S(['{P} looks at the top {N} cards of your library and separates them into a face-down pile and a face-up pile'], e => ({ a: 'by', p: e.P, s: { a: 'e4LPiles', n: e.N } }));
  S(['put a card from the chosen pile into your hand, then put all other cards revealed this way on the bottom of your library in any order'], () => ({ a: 'e4qTruth' }));
  S(['exile it and the top card of your library in a face-down pile, shuffle that pile, then manifest those cards'], () => ({ a: 'e4qPileM', it: 1 })); S(["exile all creature cards from {W} graveyard in a face-down pile, shuffle that pile, then manifest those cards"], e => ({ a: 'e4qPileM', w: e.W }));
  S(['the next time you would draw a card this turn, instead put the top card of the exiled pile into its owner\'s hand'], () => ({ a: 'e4qTome' }));
  S(['cloak a card from your hand'], () => ({ a: 'e4qCloakH' }));
  S(["exile up to one card of each card type from defending player's graveyard"], () => ({ a: 'e4qGorger' }));
  // choices of players
  S(['for each of those colors, you may exile a card of that color from among the revealed cards'], () => ({ a: 'e4qSanar' }));
  S(['you may put a face-up exiled card they own into their graveyard'], () => ({ a: 'may', who: e4YOU, txt: 'put a face-up exiled card they own into their graveyard', s: { a: 'move', o: { q: 'choose', f: { ...e4All(), z: 'exile', zw: { p: 'that' }, mods: [{ m: 'e4', k: 'st', v: 'fup' }] }, lo: 1, hi: 1 }, to: { z: 'graveyard', w: { p: 'ownx' } } } }));
  S(['if it has a single target, change the target to enchanted creature if able'], () => ({ a: 'e4qAim' }));
  S(['choose an exiled card used to craft (this artifact|~) at random'], () => ({ a: 'chooseO', o: { q: 'pick', from: { q: 'e4', k: 'craft' }, lo: 1, hi: 1, rand: 1 } }));
  S(['until your next end step, each player may play the card they exiled this way'], () => ({ a: 'by', p: { p: 'all' }, s: { a: 'cast', o: { q: 'e4', k: 'exMine' }, dur: 'nextEnd', free: 0, land: 1, e4end: 1 } }));
  S(['return each card with the most votes or tied for most votes to your hand'], () => ({ a: 'move', o: { q: 'e4', k: 'mostV' }, to: { z: 'hand', w: { p: 'ownx' } } })); S(['destroy each creature with the most votes or tied for most votes'], () => ({ a: 'e4qMostD' }));
  S(['{P} votes for an artifact, creature, or enchantment card in your graveyard'], e => { const f = FILT('artifact, creature, or enchantment card in your graveyard'); return f ? { a: 'e4qVote', p: e.P, f } : null; });
  S(['{P} secretly votes for up to one creature, then those votes are revealed'], e => { const f = FILT('creature'); return f ? { a: 'e4qVote', p: e.P, f, sec: 1, opt: 1 } : null; });
  S(['{P} (secretly )?votes? for another player(, then those votes are revealed)?'], (e, s) => ({ a: 'e4VoteP', p: e.P, sec: rx('secretly').test(s) ? 1 : 0, oth: 1 }));
  S(['for each vote an opponent received, {S}'], e => ({ a: 'e4qGot', s: e.S })); S(['for each vote you received, {S}'], e => ({ a: 'timesDo', n: { q: 'e4', k: 'gotV' }, s: e.S }));
  S(['{A}, then faces? a villainous choice {A2}'], () => null);
  S(['at the beginning of the next end step, each player discards their hand and returns to their hand each card they exiled this way'], () => ({ a: 'later', at: 'at the beginning of the next end step', s: { a: 'e4qJar' }, t: 'e4 jar back.' })); S(['e4 jar back'], () => ({ a: 'e4qJar' }));
  S(["(then )?for each card you put on top of your library, you draw a card and you lose 3 life"], () => { const s = e4TX('You draw a card and you lose 3 life.'); return s ? { a: 'timesDo', n: { q: 'e4', k: 'survT' }, s } : null; }); e4PRE.push(['\\bsurveil 2\\. Then for each card you put on top of your library,', 'e4 surveil 2. Then for each card you put on top of your library,']); S(['e4 surveil {N}'], e => ({ a: 'e4qSurv', n: e.N, s: SEQ('surveil ' + e.N) }));
  S(["if that opponent's speed is greater than each other player's speed, reduce that opponent's speed by 1"], () => ({ a: 'e4qSlow' })); S(["this effect can't reduce their speed below 1"], e4Nil);
  S(["if that creature was a God, its controller reveals their hand and exiles all cards from it with the same name as that creature"], () => ({ a: 'e4qGlory' }));
  S(['secretly choose <l:[A-Z][a-z]+, [A-Z][a-z]+, or [A-Z][a-z]+>', 'then secretly choose <l:[A-Z][a-z]+, [A-Z][a-z]+, or [A-Z][a-z]+>'], e => ({ a: 'e4qSecT', l: e.l.split(rx(',? or |, ')).map(t => e4Cap(t.trim())) }));
  S(['assimilate one of the creature cards revealed this way'], () => { const f = FILT('creature card'); return f ? { a: 'e4Assim', o: { q: 'pick', from: { q: 'e4', k: 'revL' }, f, lo: 1, hi: 1 } } : null; }); S(['each opponent puts the other cards they revealed this way on the bottom of their library in a random order', 'then each opponent puts the other cards they revealed this way on the bottom of their library in a random order'], () => ({ a: 'e4qRevB' }));
  S(['you may exile a nonland card from their hand or the chosen creature until (~|this [a-z]+) (leaves|leave) the battlefield'], () => ({ a: 'may', who: e4YOU, txt: 'exile a nonland card from their hand or the chosen creature', s: { a: 'e4qDagger' } }));
  S(['e4reorder'], () => ({ a: 'e4Reord' })); S(['choose a creature card name, then goad all creatures with a name chosen for this enchantment'], () => ({ a: 'e4qMoon' }));
  S(["{O} draws two cards, then shuffles that creature into their library"], () => null); S(["the owner of {O} draws {N} cards, then shuffles that creature into their library"], e => ({ a: 'e4qUnif', o: e.O, n: e.N }));
  S(['each player turns face up all cards they own exiled with this artifact, then puts all permanent cards among them onto the battlefield'], () => ({ a: 'e4qPyxis' }));
  // whole cards
  S(['<v:\\d+/\\d+> <w:Turtle|Spider|Elephant> with {A}'], e => SEQ('until end of turn, target creature you control has base power and toughness ' + e.v + ', becomes ' + (rx('^e', 'i').test(e.w) ? 'an ' : 'a ') + e4Cap(e.w) + ', and gains ' + e.A));
  S(['<v:\\d+/\\d+> Human <w:Warrior|Cleric|Rogue> with {A}'], e => SEQ('create a ' + e.v + ' red and white Human ' + e4Cap(e.w) + ' creature token with ' + e.A)); S(['<v:\\d+/\\d+> <c:white|blue|black> <w:Fox|Moonfolk|Rat> with {A}'], e => SEQ('create a ' + e.v + ' ' + e.c + ' ' + e4Cap(e.w) + ' creature token with ' + e.A));
  e4PRE.push(['\\b(choose one at random|choose one that hasn\'t been chosen this turn)\\. Create a (?:red and white )?creature token with those characteristics\\.', '$1.'], ['\\bexile any number of other target creatures controlled by different players until ~ leaves the battlefield\\. When an exiled card enters under your control this way, put two \\+1/\\+1 counters on it\\.', 'E4 magpie. For each player, choose up to one other target creature that player controls. Exile those creatures until ~ leaves the battlefield. E4 magpie mark.']);
  S(['e4 magpie'], e4Nil); S(['e4 magpie mark'], () => ({ a: 'e4qMag' }));
  S(["until end of turn, for as long as that card remains on top of your library, play with the top card of your library revealed and you may play that card without paying its mana cost"], () => ({ a: 'e4qAper' })); S(['reveal the top card'], () => SEQ('reveal the top card of your library'));
  S(["if it's at least one of the chosen colors, you gain 1 life for each of the chosen colors it is"], () => ({ a: 'e4qTab' }));
  const e4Q = (t, k, ph, slot) => e4W(t, e => ({ a: k, ...(e.P ? { p: e.P } : {}), ...(e.O ? { o: e.O } : {}) }), ph, slot);
  e4W("creatures you control gain flying until end of turn if a creature you control has flying. The same is true for fear, first strike, double strike, landwalk, protection, trample, and vigilance.", () => ({ a: 'e4qConcert', l: ['flying', 'fear', 'first strike', 'double strike', 'landwalk', 'protection', 'trample', 'vigilance'] }));
  e4W('Search your library for a basic land card, reveal it, put it into your hand, then shuffle.\nYou may put that card onto the battlefield instead of putting it into your hand if a creature died this turn.', () => { const a = e4TX('Search your library for a basic land card and reveal it.'), c = COND('a creature died this turn'), h = { a: 'move', o: { q: 'those' }, to: { z: 'hand', w: { p: 'ownx' } } }, z = SEQ('shuffle'); return a && c && z ? { a: 'seq', l: [a, { a: 'if', c, s: { a: 'e4Two', o: { q: 'those' }, l: [{ z: 'battlefield', w: { p: 'by' } }, { z: 'hand', w: { p: 'ownx' } }], t: ['Onto the battlefield', 'Into your hand'] }, els: h }, z] } : null; });
  e4W("Reveal the top five cards of your library. You may put a creature card from among them into your hand. Put the rest into your graveyard.\nIf there are two or more instant and/or sorcery cards in your graveyard, put up to two creature cards from among the revealed cards into your hand instead of one.", () => e4Either('there are two or more instant and/or sorcery cards in your graveyard', 'Reveal the top five cards of your library. Put up to two creature cards from among them into your hand. Put the rest into your graveyard.', 'Reveal the top five cards of your library. You may put a creature card from among them into your hand. Put the rest into your graveyard.'));
  e4Q("Redistribute any number of players' life totals.", 'e4qSands');
  e4Q('Each player may bid life. You start the bidding with a bid of any number. In turn order, each player may top the high bid. The bidding ends if the high bid stands. The high bidder loses life equal to the high bid and draws four cards.', 'e4qBid');
  e4Q('each player discards a card. Each opponent who discarded a card that shares a card type with the card you discarded loses 3 life.', 'e4qDread');
  e4Q('Choose left or right. Starting with you and proceeding in the chosen direction, each player chooses a creature controlled by the next player in that direction. Each player gains control of the creature they chose.', 'e4qSucc');
  e4Q("Each player shuffles their hand, graveyard, and all permanents they own into their library, then draws seven cards. Each player's life total becomes 7.", 'e4qSway');
  e4Q('Exile all permanents. For as long as any of those cards remain exiled, at the beginning of each player\'s upkeep, that player returns one of the exiled cards they own to the battlefield.', 'e4qBreach'); S(['e4 breach back'], () => ({ a: 'e4qBrBack' }));
  e4Q('You may play a card you own from outside the game this turn.', 'e4Wish'); e4Q('You may reveal exactly two cards you own with different names from outside the game. An opponent chooses one of them. You put that card into your hand.', 'e4Wish');
  e4W('Shuffle up to four cards you own from outside the game into your library.', () => ({ a: 'seq', l: [{ a: 'e4Wish' }, { a: 'shuffle', w: e4YOU }] }));
  e4Q('Each player reveals their hand, chooses one card of each color from it, then discards all other nonland cards.', 'e4qVapors');
  e4Q('Choose an order for artifacts, creatures, and lands. Each player sacrifices one permanent of their choice of the first type, sacrifices two of their choice of the second type, then sacrifices three of their choice of the third type.', 'e4qRite');
  e4Q('Target opponent reveals their hand. That player exiles a card from it, then you exile a card from it. Repeat this process until all cards in that hand have been exiled. That player returns the cards they exiled this way to their hand and puts the rest into their graveyard.', 'e4qSanity', 'target opponent');
  e4Q('Each player shuffles all creatures they own into their library. Each player who shuffled a nontoken creature into their library this way reveals cards from the top of their library until they reveal a creature card, then puts that card onto the battlefield and the rest on the bottom of their library in a random order.', 'e4qCollide');
  e4W('You get {E}{E}{E}, then you may pay any amount of {E}.\nEach player may exile their hand and draw a number of cards equal to the amount of {E} paid this way. If seven or more {E} was paid this way, you may play cards you own exiled this way until the end of your next turn.', () => ({ a: 'e4qWheel', get: 3 }));
  e4Q('Choose a card name that hasn\'t been chosen from among Disenchant, Braingeyser, Terror, Shivan Dragon, Regrowth, and Black Lotus. Create a copy of the card with the chosen name. You may cast the copy.', 'e4qGarth');
  e4Q('Simultaneously, all phased-out creatures phase in and all creatures with phasing phase out.', 'e4qTide');
  e4Q("Target creature's controller reveals a card at random from their hand. ~ deals damage to that creature and that player equal to the revealed card's mana value.", 'e4qFrFire', 'target creature', 'O');
  e4Q('two target players each reveal the top card of their library. They each lose life equal to the mana value of the card revealed by the other player. Then they each put the card they revealed into their hand.', 'e4qLuck', 'two target players');
  e4Q('Each player may exile their hand and draw a number of cards equal to the amount of {E} paid this way. If seven or more {E} was paid this way, you may play cards you own exiled this way until the end of your next turn.', 'e4qWheel');
  e4Q('Choose a card name. Target opponent guesses whether a card with that name is in your hand. You may reveal your hand. If you do and your opponent guessed wrong, draw a card.', 'e4qPend', 'target opponent');
  e4W('Prevent all damage that would be dealt to target player or planeswalker this turn by sources of the color of your choice.', e => ({ a: 'e4qPrevC', d: { a: 'dmg', n: 1, to: e.T } }), 'target player or planeswalker', 'T');
  e4Q('Reveal the top ten cards of your library. Starting with the next opponent in turn order, each opponent chooses a different nonland card from among them. Put the chosen cards into your hand and the rest on the bottom of your library in a random order.', 'e4qInsights');
  e4Q("each player chooses a card name. Then each player reveals the top card of their library. If the card a player revealed has the name they chose, that player puts it into their hand. If it doesn't, that player puts it on the bottom of their library.", 'e4qConun');
  e4Q('Reveal the top seven cards of your library. Choose from among them a card with flying, a card with first strike, and so on for double strike, deathtouch, haste, hexproof, indestructible, lifelink, menace, reach, trample, and vigilance. Put one of the chosen cards onto the battlefield, the other chosen cards into your hand, and the rest into your graveyard.', 'e4qAdapt');
  e4Q("Each player separates all nontoken lands they control into two piles. For each player, one of their piles is chosen by one of their opponents of their choice. Destroy all lands in the chosen piles. Tap all lands in the other piles.", 'e4qBend');
  e4Q("Exile the top card of your library. Exile the top card of your library. Exile the top card of your library. If the last card exiled isn't a land card, repeat this process. Create a 1/1 red Warrior creature token for each nonland card exiled this way.", 'e4qRally');
  e4Q('Target opponent looks at the top card of your library, then exiles it face down. You look at the top two cards of their library, then exile them face down. For each card exiled this way, the player who exiled it may play it for as long as it remains exiled. Mana of any type can be spent to cast spells this way.', 'e4qMeld', 'target opponent');
  e4Q('that player exiles the top four cards of their library. If two or more of those cards have the same name, repeat this process.', 'e4qScalp');
  S(['{P} e4grim'], e => ({ a: 'e4qGrim', p: e.P }));
  e4Q("Those permanents' owners shuffle them into their libraries. Each player who controlled one of those permanents exiles cards from the top of their library until they exile a nonland card, then puts the rest on the bottom of their library in a random order. Each player may cast the nonland card they exiled without paying its mana cost.", 'e4qGuff');
  e4Q('Search your library for three creature cards and reveal them. If you reveal three cards with different names, choose one of them at random and put that card into your hand. Shuffle the rest into your library.', 'e4qClans');
  e4Q('Each player hides at least one item, then all players reveal them simultaneously. Each player loses life equal to the number of items they revealed. The player who revealed the fewest items then loses half their life, rounded up. If two or more players are tied for fewest, each loses half their life, rounded up.', 'e4qGoblin');
  e4Q("secretly choose a number between 1 and 5 that hasn't been chosen. If you do, an opponent guesses which number you chose, then you reveal the number you chose. If they guessed wrong, they lose life equal to the number they guessed and you draw a card. If they guessed right, sacrifice this enchantment.", 'e4qToy');
  e4Q('Exchange your graveyard and library. Then shuffle your library.', 'e4qMoral');
  e4Q('Choose a card name. Target player reveals cards from the top of their library until a card with that name is revealed. If it is, that player puts the rest of the revealed cards into their graveyard and puts the card with the chosen name on top of their library. Otherwise, the player shuffles.', 'e4qTunnel', 'target player');
  e4Q("Target opponent chooses a card in your graveyard. You may pay {B}. If you do, repeat this process except that opponent can't choose a card already chosen for ~. Then put the last chosen card into your hand.", 'e4qShroud', 'target opponent');
  e4Q('that player chooses artifact, creature, land, or non-Aura enchantment. All nontoken permanents of that type phase out.', 'e4qRealm');
  e4Q('Target player reveals their hand, then you choose a nonland card from it for each card discarded this way. That player discards those cards.', 'e4qRites', 'target player');
  e4Q('Starting with you, each player chooses an artifact, a creature, and a land from among the permanents controlled by the player to their left. Destroy each permanent chosen this way.', 'e4qGrenzo');
  e4Q('Target opponent reveals their hand. You choose up to X nonland cards from it and exile them. For each card exiled this way, search that player\'s graveyard, hand, and library for any number of cards with the same name as that card and exile them. Then that player shuffles.', 'e4qReap', 'target opponent');
  e4W("If the difference between your life total and target player's life total is 5 or less, exchange life totals with that player.", e => ({ a: 'if', c: { c: 'e4', k: 'lifeD', n: 5, p: e.P }, s: { a: 'swapLife', a1: { p: 'by' }, b: { p: 'that' } } }), 'target player');
  NX(['target planeswalker that player controls or battle that player protects'], () => { const a = FILT('planeswalker that player controls'); return a ? { q: 'target', f: { ...e4All(), z: 'battlefield', mods: [{ m: 'e4', k: 'pwBat' }], txt: 'planeswalker that player controls or battle that player protects' }, lo: 1, hi: 1 } : null; });
  S(["reverse the game's turn order"], () => ({ a: 'e4qRev' }));

  S(['until end of turn, whenever a player gains life, that player loses twice that much life'], () => ({ a: 'rule', line: 'Whenever a player gains life, that player loses twice that much life.', dur: 'eot' }));



  /* ---- part 8: corrections found by reading the logs ---- */
  const e4P8 = e4PRE.length;
  e4W("Reveal cards from the top of your library until you reveal a Doctor card, a card with doctor's companion, or a Vehicle card. Put that card into your hand and the rest on the bottom of your library in a random order.", () => {
    const f = [FILT('Doctor card'), FILT("card with doctor's companion"), FILT('Vehicle card')], b = SEQ('put that card into your hand and the rest on the bottom of your library in a random order'); if (!f.every(Boolean) || !b) return null;
    return { a: 'seq', l: [{ a: 'until', w: e4YOU, n: 1, f: { h: { alts: [[]], card: true }, mods: [{ m: 'e4', k: 'or', fs: f }], z: 'card' }, rev: 1 }, b] }; });
  e4W("You may pay {2}. When you do, exile the top card of two target players' libraries. For each nonland card exiled this way, its owner loses life equal to its mana value and it becomes plotted.", () => ({ a: 'may', who: e4YOU, s: { a: 'pay', mana: '{2}' }, then: { a: 'when', t: "Exile the top card of two target players' libraries. For each nonland card exiled this way, its owner loses life equal to its mana value and it becomes plotted." } }));
  e4W('Pay any amount of {E}. If you paid one or more {E} this way, shuffle your library, then exile that many cards from the top. You may play one of those cards without paying its mana cost.', () => {
    const a = SEQ('shuffle your library'), b = SEQ('you may play one of those cards without paying its mana cost'); if (!a || !b) return null; const n = { q: 'e4', k: 'paidE' };
    return { a: 'seq', l: [{ a: 'pay', any: 'energy' }, { a: 'if', c: { c: 'cmp', a: n, op: '>=', n: 1 }, s: { a: 'seq', l: [a, { a: 'exile', o: { q: 'top', n, w: e4YOU } }, b] } }] }; });
  e4PRE.push(['\\bPut one of (?:those cards|them) into your hand, one (on top of your library|into your graveyard), and one on the bottom of your library\\.', (m, w) => 'E4three ' + (rx('graveyard').test(w) ? 'graveyard' : 'top') + '.'],
    ['\\b([Ff])lip a coin for each opponent you have\\b', 'e4 opponents flip'], ['\\bloses two times (?=[0-9])', 'loses twice '],
    ["\\btarget (basic land cards|cards|[a-z]+ cards) from a player's graveyard on top of their library\\b", "target $1 from a single graveyard on top of their owner's library"],
    ['\\bPut any number of those permanent cards onto the battlefield, then put the rest of the revealed cards\\b', 'E4untake. Put any number of those permanent cards onto the battlefield, then put the rest']);
  e4PRE.unshift(...e4PRE.splice(e4P8));
  S(['e4three <w:top|graveyard>'], e => { const p = () => ({ q: 'pick', from: { q: 'pile0' }, lo: 1, hi: 1 }); return { a: 'seq', l: [{ a: 'move', o: p(), to: { z: 'hand', w: e4YOU } }, { a: 'move', o: p(), to: e.w === 'top' ? { z: 'library', pos: 'top', w: e4YOU, ord: 0 } : { z: 'graveyard', w: e4YOU } }, { a: 'move', o: { q: 'rest' }, to: { z: 'library', pos: 'bottom', w: e4YOU, ord: 0, rnd: 0 } }] }; });
  S(['e4 opponents flip'], () => ({ a: 'e4FlipO' })); S(['e4untake'], () => ({ a: 'e4UnTake' }));
  V('add', ['add twice {N} <m:\\{[wubrgc]\\}>'], e => ({ a: 'mana', n: { q: 'mul', a: e.N, k: 2 }, col: e.m.toUpperCase() }));
  // "choose a land type. ~ gains landwalk of the chosen type": the one chosen now, not the one of last turn
  e4PAIR.push((a, b) => { if (!rx('^choose a land type\\.?$').test(a.trim()) || !rx('^(?:~|this creature|it) gains landwalk of .+ until (?:the )?end of (?:that |the )?turn\\.?$').test(b.trim())) return null; const s = SEQ('choose a land type'); return s ? { a: 'seq', l: [s, { a: 'e4Walk', t: null }] } : null; });

  /* ---- part 9: found by scenes with real cards ---- */
  e4PRE.unshift(['\\breturned to your hand this way\\b', 'returned this way'],
    ['\\bcast any number of spells from among cards exiled with (~|this [a-z]+) (with total mana value [^ ]+ or less)\\b', 'cast any number of spells $2 from among cards exiled with $1']);

  NX(['E4cspell'], () => ({ q: 'e4', k: 'cspell' }));
  e4PRE.push(['\\bwith a different name than that spell\\b', 'with a different name than E4cspell']);

  const e4FirstTg = n => { let ti = null; const find = q => { if (!q || typeof q !== 'object' || ti != null) return; if ((q.q === 'target' || q.p === 'target') && q.ti != null) { ti = q.ti; return; } if (q.a === 'eng' && q.prog && q.prog.T.length) { ti = q.off || 0; return; } for (const k in q) if (k !== 'c') find(q[k]); }; find(n); return ti; };
  // "target creature with power X or less, where X is …": what may be chosen depends on X, so the place for the target knows how to work X out
  const e4LetX = (l, T) => { const walk = (n, x) => { if (!n || typeof n !== 'object') return; if (n.q === 'target' && x && n.ti != null && JSON.stringify(n.f || '').includes('"q":"x"')) for (let i = n.ti; i < n.ti + (n.tn || 1); i++) if (T[i] && T[i].ox) T[i] = { ...T[i], ox: { ...T[i].ox, xl: x } }; for (const k in n) if (k !== 'prog') walk(n[k], n.a === 'let' && k === 's' ? n.x : x); }; walk(l, null); };
  // "… deals 10 damage to that player and the damage can't be prevented": belongs to what stands before it
  const e4Post = n => { if (!n || typeof n !== 'object') return n; if (Array.isArray(n)) { const o = []; for (const q of n) { if (q && q.a === 'post' && q.k === 'np' && o.length && o[o.length - 1].a) o[o.length - 1] = { ...o[o.length - 1], np: 1 }; else o.push(e4Post(q)); } return o; } if (!JSON.stringify(n).includes('"a":"post"')) return n; const r = {}; for (const k in n) r[k] = e4Post(n[k]); return r; };
  const e4TrailIf = (text, l, T) => {
    if (JSON.stringify(l).includes('"a":"post"')) l.splice(0, l.length, ...e4Post(l));
    e4LetX(l, T);
    { const w2 = n => { if (!n || typeof n !== 'object') return; if (n.p === 'target' && n.ti != null && n.tn > 1) for (let i = n.ti; i < n.ti + n.tn; i++) if (T[i] && T[i].grp == null) T[i] = { ...T[i], e4g: n.ti + 1 }; for (const k in n) if (k !== 'prog') w2(n[k]); }; w2(l); }      // "two target players": two different ones
    // "… target creature. If it's an Elf, … instead": the question comes before anything has been done with the target
    for (const n of l) if (n && n.a === 'if' && n.alt && n.els) { const t = e4FirstTg(n.els); if (t != null) { const c = JSON.stringify(n.c), ty = (c.match(rx('"q":"that","ty":"[a-z]+"', 'g')) || []).map(s => s.slice(17, -1)), raw = String((T[t] && (T[t].raw || (T[t].ox && T[t].ox.f && T[t].ox.f.txt))) || ''); n.e4m = t; if (ty.length ? !ty.every(w => rx('\\b' + w + '\\b').test(raw)) : !c.includes('"q":"it"')) n.e4w = 1; } }
    // "If target … is …, put a counter on it": the target is what is spoken of
    for (const n of l) if (n && n.a === 'if' && n.c && n.c.o && n.c.o.q === 'target' && n.c.o.ti != null && n.e4m == null) n.e4m = n.c.o.ti;
    if (!l.length || !rx("^(?:you may )?[^.\\n]*?\\btarget\\b[^.\\n]*? if (?:its |(?:it|that (?:creature|spell|permanent|card|land|artifact|enchantment|planeswalker|player))(?:'s| is| has| was| isn't| doesn't| had| wasn't| shares| attacked| blocked) )").test(String(text))) return;
    const ti = e4FirstTg(l[0]); if (ti == null) return;
    const walk = n => { if (!n || typeof n !== 'object') return false; if (n.a === 'if' && n.c) { n.e4m = ti; delete n.e4w; return true; } for (const k in n) if (k !== 'c' && walk(n[k])) return true; return false; }; walk(l[0]);
  };

  // "… is no longer suspected / goaded" (the core reader took every "is no longer" for a reminder)
  e4PRE.unshift(["\\b([Ii]t)'s no longer (suspected|goaded)\\b", 'e4 unmark $2 $1'], ['\\b([Tt]his creature|[Ee]ach creature you control|[Tt]hat creature) is no longer (suspected|goaded)\\b', 'e4 unmark $2 $1']);
  S(['you may have it become no longer suspected'], () => ({ a: 'may', who: { p: 'you' }, txt: 'have it become no longer suspected', s: { a: 'e4Unmark', w: 'suspected', o: { q: 'it' } } }));
  S(['e4 unmark <w:suspected|goaded> {O}'], e => ({ a: 'e4Unmark', w: e.w, o: e.O }));

  e4PRE.push(['\\bplay lands and cast spells from ', 'play cards from ']);

  // "… you may cast that card. If that spell would be put into your graveyard, exile it instead": said on a copy (what a reader gives is remembered), and a later ability keeps the second sentence
  e4PAIR.push((a, b) => {
    if (!rx("^if (?:that spell|a spell cast this way|that card|it|a card cast this way|an? .+? spell cast this way|those spells|the copy|this spell) would be put into (?:your|a|its owner's|their) graveyard(?: this turn)?, exile it instead\\.?$", 'i').test(b.trim())) return null;
    const r0 = SEQ(a); if (!r0) return null; const r = clone(r0), c = findCast(r); if (!c) return null; c.ex = 1; const t = b.trim().replace(rx('\\.$'), '');
    const w = n => { if (!n || typeof n !== 'object') return; if (n.a === 'later' && n.t && !n.t.includes(t)) n.t = n.t.replace(rx('\\.$'), '') + '. ' + t; for (const k in n) if (k !== 'prog') w(n[k]); }; w(r); return r;
  });

  // "a card for each card exiled from their hand this way": only the ones that were there
  e4PRE.push(["\\b(for each (?:[a-z]+ )?card (?:exiled|discarded|returned|revealed|shuffled)) from (?:their|that player's|your|its owner's|a|the) (hand|graveyard|library) this way\\b", '$1 e4from$2 this way']);
  e4SUF([['(exiled|discarded|returned|revealed|shuffled) e4from(hand|graveyard|library) this way$', m => [{ m: 'way', v: m[1].toLowerCase() }, { m: 'e4', k: 'cameFrom', v: m[2].toLowerCase() }]]]);

  e4PRE.push(["\\byou draw a card and ~ can't be blocked this turn\\b", 'e4 draw and slip by']); S(['e4 draw and slip by'], () => { const a = SEQ('you draw a card'), b = SEQ("~ can't be blocked this turn"); return a && b ? seq(a, b) : null; });

  e4PRE.unshift(["\\bIf this creature is still on the battlefield, put that Aura card onto the battlefield attached to it\\.", 'If ~ is on the battlefield, put that Aura card onto the battlefield attached to ~.']); e4PRE.unshift(['\\bchoose a number greater than 0 and a color\\b', 'e4 number above zero and a color']); S(['e4 number above zero and a color'], () => seq({ a: 'choose', w: 'number', lo: 1, hi: 20 }, { a: 'choose', w: 'color' }));

  e4PRE.unshift(['\\bup to one target creature they control\\. They reveal their hand\\.', "up to one target creature that player or that permanent's controller controls. They reveal their hand."]);

  e4PRE.unshift(["\\bShe's a land named Moon\\. She gains \"\\{T\\}: Add \\{C\\}\\.\"", 'e4 moonrise.']); S(['e4 moonrise'], () => ({ a: 'e4LandNm', t: 'moon', ab: ['{T}: Add {C}.'] }));

  // which lines can stand as a rule for the turn: "Creatures can't block", "Whenever you cast a spell, …", not "Draw a card for each …", "This creature gets …"
  const e4Rule = line => { const s = String(line).replace(rx('"[^"]*"', 'g'), '"q"'), trg = rx('^when(?:ever)? ', 'i').test(s); if (trg) return !rx('^when(?:ever)? (?:this|~)', 'i').test(s) && !rx(' (?:on|to|return|transform|untap|tap) (?:this creature|this artifact|this permanent|it transformed)', 'i').test(s); if (rx('^(?:add|create|draw|becomes?|gains?|put|only|look at face|each creature you control becomes|(?:he|she|it|this creature|this artifact|this permanent)|(?:this creature|~)[\'’]s|~) ?', 'i').test(s)) return false; return !rx("(?:^|[^'t] )(?<!can't |don't |doesn't )(?:gains?|loses?|becomes?) ", 'i').test(s); };
  e4PRE.push(['\\binstead only creatures your opponents control get\\b', 'instead creatures your opponents control get']);

  /* counts of what happened this turn, which the reader took for a rule that stands for the turn (nothing happened then) */
  e4PRE.push(["\\bcards? you've discarded this turn\\b", 'e4 discards of you'], ['\\b((?:nontoken )?creature)s? put into your graveyard from the battlefield this turn\\b', 'e4 $1 lost'], ["\\bcreature tokens equal to the number of nontoken creatures you had enter the battlefield under your control this turn\\b", 'creature tokens equal to the number of e4 nontoken creature entered'], ['\\bthe number of nontoken creatures you had enter the battlefield under your control this turn\\b', 'the number of e4 nontoken creature entered'], ['\\bif you had two or more creatures enter the battlefield under your control this turn\\b', 'if e4 two creatures entered'], ['\\bthe number of opponents who were dealt combat damage this turn\\b', 'the number of e4 opponents hit'], ['\\bfor each opponent who was dealt damage this turn\\b', 'for each e4 opponent hurt'], ['\\bthe total life lost by all players this turn\\b', 'the number of e4 life lost by all'], ["\\bfor each card type among spells you've cast this turn\\b", 'for each e4 type cast'], ["\\bfor each other instant and sorcery spell you've cast this turn\\b", 'for each e4 other spell cast'], ['\\bif a player other than you lost life this turn\\b', 'if e4 another lost life'], ['\\b([Aa])dd ((?:\\{[WUBRGC]\\})+) at the beginning of your next main phase this turn\\b', 'at the beginning of your next main phase, add $2'],
    ['\\bUntil end of turn, (whenever you cast [^,."]+), put a \\+1/\\+1 counter on this creature\\.', 'This creature gains "$1, put a +1/+1 counter on this creature." until end of turn.'], ['\\bbecomes a ~ in addition to its other types until end of turn\\b', 'becomes a Coward in addition to its other types until end of turn'], ['\\beach get \\+1/\\+0 and gain "', 'get +1/+0 and gain "'],
    ['\\bif this is the first or second time this ability has resolved this turn\\b', 'if e4 first or second time'], ['\\bCreate a 2/2 green Wolf creature token\\.\\n(?:Morbid — )?Create three 2/2 green Wolf creature tokens instead if a creature died this turn\\.', 'If a creature died this turn, create three 2/2 green Wolf creature tokens. Otherwise, create a 2/2 green Wolf creature token.']);
  QX(['the number of e4 creature lost'], () => ({ q: 'e4', k: 'mv', w: { f: 'battlefield', t: 'graveyard', own: { p: 'you' }, h: { alts: [[{ k: 'type', v: 'creature' }]] } } })); QX(['the number of e4 nontoken creature lost'], () => ({ q: 'e4', k: 'mv', w: { f: 'battlefield', t: 'graveyard', own: { p: 'you' }, ntk: 1, h: { alts: [[{ k: 'type', v: 'creature' }]] } } }));
  for (const k of ['nontoken creature entered', 'opponents hit', 'opponent hurt', 'life lost by all', 'type cast', 'other spell cast']) QX(['the number of e4 ' + k], () => ({ q: 'e4', k: 'cnt', w: k }));
  CX(['e4 two creatures entered', 'e4 another lost life', 'e4 first or second time'], (e, s) => ({ c: 'e4', k: 'cnt', w: s.slice(3) }));
  // base power alone: the toughness stays what it is
  S(['(this creature|~) has base power {N}( and gains trample)? until end of turn', "(this creature|~)'s base power becomes? {N} until end of turn", "(this creature|~)'s base power becomes? 1 plus the greatest power among other creatures you control until end of turn", 'until end of turn, (this creature|~) has base power {N} and gains trample', "until end of turn, (this creature|~)'s base power becomes? (?:equal to )?{N}", "until end of turn, (this creature|~)'s base power becomes? equal to {Q}"], (e, s) => ({ a: 'e4BaseP', n: e.N != null ? e.N : e.Q || { q: 'e4', k: 'cnt', w: 'arni' }, ...(rx('gains trample').test(s) ? { kw: ['trample'] } : {}) }));
  S(["(this creature|~) isn't a creature until end of turn"], () => ({ a: 'e4NoCre' }));
  S(['until end of turn, (this creature|~) has base power and toughness <p:\\d+/\\d+>, gains trample, and is a Werewolf'], e => ({ a: 'e4Is', o: { q: 'self' }, l: [{ k: 'sub', v: 'Werewolf' }], pt: e.p, add: 0, cset: 1, kw: ['trample'], ab: null, dur: 'eot' }));
  S(['until end of turn, {O} each have base power and toughness 3/3, gain flying, and become blue Illusions in addition to their other colors and types'], e => ({ a: 'e4Is', o: e.O, l: [{ k: 'sub', v: 'Illusion' }, { k: 'col', v: 'U' }], pt: '3/3', add: 1, kw: ['flying'], ab: null, dur: 'eot' }));
  S(['until end of turn, creatures you control gain protection from white if you control a Plains, from blue if you control an Island, from black if you control a Swamp, from red if you control a Mountain, and from green if you control a Forest'], () => ({ a: 'e4qJudge' }));
  S(['{O} gains protection from artifacts or from the color of your choice until end of turn', 'this creature gains protection from artifacts or from the color of your choice until end of turn'], e => ({ a: 'e4qProt', o: e.O || { q: 'self' }, art: 1 }));

  S(['you gain protection from the color of your choice until end of turn'], () => ({ a: 'e4qTiger' }));
  S(['when (this creature|~) dies this turn, return it to the battlefield transformed under your control'], () => ({ a: 'e4WhenDies', self: 1, t: 'Return this card to the battlefield transformed under your control.' }));

  e4PRE.push(['\\bdraw a card if you had no cards in hand at the beginning of this turn\\. If you had a card in hand, ', 'If e4 hand was empty, draw a card. If e4 hand was not empty, '], ['\\bfor each opponent who drew two or more cards this turn\\b', 'for each e4 opponent drew two'], ['\\bfor each opponent who had two or more lands enter the battlefield under their control this turn\\b', 'for each e4 opponent landed two'], ["\\bif you've cast a spell from a graveyard or activated an ability of a card in a graveyard this turn\\b", 'if e4 graveyard used'], ["\\bfor each \\+1/\\+1 counter you've put on creatures under your control this turn\\b", 'for each e4 counter put'], ['\\bthe number of opponents you attacked this turn\\b', 'the number of e4 opponents attacked'], ["\\bfor each dilemma you've faced this turn\\b", 'for each e4 dilemma'],
    ['\\bChoose a color\\. Whenever this creature becomes blocked by a creature of that color this turn, destroy that creature\\.', 'Choose a color. e4 blocked by that color.'], ['\\bTowns\\b', 'Town'], ['\\bif you faced a dilemma this turn\\b', 'if e4 dilemma faced']);
  for (const k of ['opponent drew two', 'opponent landed two', 'counter put', 'opponents attacked', 'dilemma']) QX(['the number of e4 ' + k], () => ({ q: 'e4', k: 'cnt', w: k }));
  CX(['e4 hand was empty', 'e4 hand was not empty', 'e4 graveyard used', 'e4 dilemma faced'], (e, s) => ({ c: 'e4', k: 'cnt', w: s.slice(3) }));
  S(['e4 blocked by that color'], () => ({ a: 'e4Boa' })); S(["until end of turn, you may look at face-down creatures you don't control any time"], () => ({ a: 'e4LookFd' }));
  S(['when this (?:creature|artifact) leaves the battlefield this turn, (sacrifice|destroy) that creature'], (e, s) => ({ a: 'e4WhenLeft', w: 'self', t: rx('destroy').test(s) ? "Destroy that creature. It can't be regenerated." : 'Sacrifice that creature.' })); S(['e4 other one leaves'], () => ({ a: 'e4WhenLeft', w: 'it', t: 'Sacrifice ~.' })); S(["a creature destroyed this way can't be regenerated"], () => ({ a: 'nop' }));

  e4PRE.unshift(['\\bWhen the creature leaves the battlefield this turn, sacrifice this creature\\.', 'e4 other one leaves.'], ['\\bthat player may draw a card if a player other than you lost life this turn\\b', 'if e4 another lost life, that player may draw a card'], ['\\bcreate a Treasure token if this is the first or second time this ability has resolved this turn\\. Otherwise, you may pay \\{X\\}\\. When you do, this creature deals X damage to any target\\.', 'if e4 first or second time, create a Treasure token. If e4 third time or later, you may pay {X}. When you do, this creature deals X damage to any target.']);
  CX(['e4 third time or later'], () => ({ c: 'e4', k: 'cnt', w: 'third time or later' }));

  e4PRE.unshift(['\\byou may pay \\{X\\}\\. If you do, return another target Zombie creature card with mana value X from your graveyard to the battlefield\\.', 'choose another target Zombie creature card in your graveyard. You may pay {X}, where X is that card\'s mana value. If you do, return it to the battlefield.']);

  // "If you don't cast it, …": what happens when the thing that may be done isn't done, for whatever reason. → 1 taken, 0 not understood, -1 something else
  const e4IfNot = (s, pv, out, setPv, SQ) => {
    // "When you do, create a token. Put a counter on that token": the second sentence is a part of what goes onto the stack
    { const wl = n => (!n ? null : n.a === 'when' ? [n, w => w] : n.a === 'seq' ? (r => r && [r[0], w => ({ ...n, l: [...n.l.slice(0, -1), r[1](w)] })])(wl(n.l[n.l.length - 1])) : n.then ? (r => r && [r[0], w => ({ ...n, then: r[1](w) })])(wl(n.then)) : null), r = wl(pv);
      if (r && rx('\\b(?:that (?:token|card|creature|permanent)|those (?:tokens|cards|creatures)|the exiled cards|the sacrificed creature)\\b', 'i').test(s) && !rx('^(?:when|if you do|if they do|otherwise|if not)', 'i').test(s)) { const t = effReads(String(r[0].t).replace(rx('\\.$'), '') + '. ' + s + '.'); if (t) { setPv(r[1]({ ...r[0], t })); return 1; } } }
    const m = s.match(rx("^(?:then )?if (?:you|they|that player|he or she|its controller|its owner) (?:don't|didn't|doesn't|do not|did not|does not)(?: (?:put|cast|play|sacrifice|reveal|exile) (?:it|the card|that card|a card|the spell|that spell|the revealed card|an? [A-Za-z]+)(?: (?:onto the battlefield|into (?:your|their) hand|on top of (?:your|their) library))?(?: this way)?)?, (.+)$", 'i')); if (!m) return -1;
    const plain = rx("^(?:then )?if [a-z ]+ (?:don't|didn't|doesn't|do not|did not|does not), ", 'i').test(s), inner = pv.a === 'if' && pv.s && pv.s.a === 'may' && !pv.els && !pv.s.els, may = pv.a === 'may' && !pv.els;
    if (plain && !inner) return -1;
    const prev = pv.a === 'if' && pv.c && pv.c.c === 'way' && out.length > 1 && out[out.length - 2].a === 'may' && !out[out.length - 2].els ? out[out.length - 2] : null; if (!inner && !may && !prev) return -1;
    const r = SQ(m[1]); if (!r) return 0; if (prev) { prev.els = r; return 1; } if (may && pv.s && pv.s.a === 'if' && !pv.s.els && !pv.then && (pv.who || {}).p === 'you') { const o = pv.s.s && pv.s.s.o, q = { a: 'if', c: pv.s.c, s: { ...pv, s: pv.s.s, txt: String(pv.txt || '').replace(rx(' if [^,]+$'), '') } }; setPv({ a: 'try', s: o && !['it', 'that', 'those'].includes(o.q) ? { a: 'seq', l: [{ a: 'mention', o }, q] } : q, els: r }); return 1; } if (may) { pv.els = r; return 1; } setPv({ a: 'try', s: pv, els: r }); return 1;
  };
  CX(["you can't sacrifice a creature"], () => ({ c: 'e4', k: 'cnt', w: 'nothing sacrificed' }));
  const e4AnyM = (a, y, w, x) => (rx('this turn|until|for as long as|exiled with').test(w) && !rx('instant or sorcery card exiled with').test(w) ? y + ' may cast ' + w + '.' + (x || '') + ' Mana of any type can be spent to cast that spell.' : 'Mana of any type can be spent to cast that spell. ' + y + ' may cast ' + w + '.' + (x || ''));
  e4PRE.unshift(['\\b([Yy]ou) may cast ([^.]*?), and mana of any type can be spent to cast that spell\\.( If that spell would be put into a graveyard, exile it instead\\.)?', e4AnyM]);

  e4PRE.unshift(["\\bif it's a spell with lesser mana value\\b", 'if e4 cheaper than that spell']); CX(['e4 cheaper than that spell'], () => ({ c: 'e4', k: 'cnt', w: 'cheaper than that spell' }));

  e4PRE.unshift(["\\bIf you (?:don't|didn't) put a card into your hand this way,", 'If e4 nothing to hand,']); CX(['e4 nothing to hand'], () => ({ c: 'e4', k: 'cnt', w: 'nothing to hand' }));

  e4PRE.unshift(['(^|\\n)Descend \\d+ — ', '$1']);
  // "Create a 2/2 Citizen creature token that's all colors" was taken for a rule that stands for the turn
  S(["create {A} (that's|that are) all colors"], e => { const r = rx(' tokens?( with .+)?$').test(e.A) ? SEQ('create ' + e.A) : null; return r ? seq(clone(r), { a: 'e4AllCol' }) : null; });
  S(["(it|that creature|this creature) has base toughness {N} until end of turn"], (e, s) => ({ a: 'e4BaseT', o: { q: rx('^this').test(s) ? 'self' : 'it' }, n: e.N }));
  e4W('Create three 2/2 green Wolf creature tokens instead if a creature died this turn.', () => SQ1('if a creature died this turn, create three 2/2 green Wolf creature tokens'));
  e4W('That creature gets -10/-10 until end of turn instead if there are four or more permanent cards in your graveyard.', () => SQ1('if there are four or more permanent cards in your graveyard, that creature gets -10/-10 until end of turn'));
  const SQ1 = s => { const r = SEQ(s); return r && r.a === 'if' ? { ...clone(r), ins: 1, e4solo: 1 } : null; };      // "… instead if …", read as a line of its own: it replaces the line before it

  e4PRE.unshift(['(^|\\n)As an additional cost to cast this spell, you may pay (?:\\{[^}]+\\})+ any number of times\\.', '$1e4nil.']);
  e4PRE.unshift(['You gain (\\d+) life plus an additional (\\d+) life for each additional (?:\\{[^}]+\\})+ you paid\\.', (m, a, b) => 'You gain X life, where X is ' + a + ' plus ' + b + ' times the number of times this spell was kicked.']);
  e4PRE.unshift(["\\bIt deals an additional (\\d+) damage to that player or planeswalker at the beginning of your next upkeep step unless that player or that planeswalker's controller pays (\\{\\w+\\}) before that step\\.", "At the beginning of your next upkeep, ~ deals $1 damage to that player or planeswalker unless that player or that planeswalker's controller pays $2."]);
  CX(['that land had a nonbasic land type'], () => ({ c: 'e4', k: 'cnt', w: 'returned land not basic' }));
  CX(['e4 exploited'], () => ({ c: 'e4', k: 'cnt', w: 'exploited it' }));

  // lines that only mean something together with the line before them; the card is played as a whole
  e4PRE.unshift(['^(?:\\{P\\})+ — ([^\\n]+)$', '$1']);
  for (const [t, u] of [
    ['Add {B}{B}{B}{B}{B} instead if there are seven or more cards in your graveyard.', 'if there are seven or more cards in your graveyard, add {B}{B}{B}{B}{B}'],
    ['Return that card from your graveyard to the battlefield instead if there are seven or more cards in your graveyard.', 'if there are seven or more cards in your graveyard, return that card from your graveyard to the battlefield'],
    ['If there are four or more card types among cards in your graveyard, instead search your library for any card, put it into your hand, then shuffle.', 'if there are four or more card types among cards in your graveyard, search your library for any card, put it into your hand, then shuffle'],
    ['If there are four or more card types among cards in your graveyard, instead that player sacrifices a creature and a planeswalker of their choice.', 'if there are four or more card types among cards in your graveyard, that player sacrifices a creature and a planeswalker of their choice'],
    ['If a creature died this turn, instead that player reveals their hand, you choose two cards from it, then that player discards those cards.', 'if a creature died this turn, that player reveals their hand, you choose two cards from it, then that player discards those cards'],
    ['If there are two or more instant and/or sorcery cards in your graveyard, those creatures also gain vigilance until end of turn.', 'if there are two or more instant and/or sorcery cards in your graveyard, those creatures gain vigilance until end of turn'],
  ]) e4W(t, () => SQ1(u));

  // Takklemaggot
  e4W("that creature's controller chooses a creature that this card could enchant. If the player does, return this card to the battlefield under your control attached to that creature. If they don't, return this card to the battlefield under your control as a non-Aura enchantment. It loses \"enchant creature\" and gains \"At the beginning of that player's upkeep, this enchantment deals 1 damage to that player.\"", () => ({ a: 'e4Takk' }));
  CX(['e4 its player'], () => ({ c: 'e4', k: 'cnt', w: 'its player' }));
  // Tahngarth, First Mate
  e4W('if ~ is tapped, you may have that opponent gain control of ~ until end of combat. If you do, choose a player or planeswalker that opponent is attacking. ~ is attacking that player or planeswalker.', () => { const s = SEQ('that opponent gains control of ~ until end of combat'); return s ? { a: 'e4Tahn', s: clone(s) } : null; });

  e4PRE.push(['\\b(of those creatures are attacking you and/or planeswalkers you control, )that opponent\\b', '$1the attacking player']);      // the trigger names the one who is attacked
  S(['the next time target player would roll one or more dice this turn, instead they roll {N} dice plus one and you choose one of those rolls to ignore', 'the next time target player would roll one or more dice this turn, instead they roll {N} dice plus one, then you choose one of those rolls to ignore'], () => ({ a: 'e4Dice', p: { p: 'target', lo: 1, hi: 1 } }));      // where the game has already put a number for "that many"
