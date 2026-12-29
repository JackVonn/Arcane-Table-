
  /* ----- r1: wordings that were read as something else before ----- */
  V('play', ['play lands and cast (spells|cards) from among {O}[ <f:without paying (?:their|its) mana costs?>]'], e => ({ a: 'cast', o: e.O.q === 'choose' ? { ...e.O, q: 'all' } : e.O, free: e.f ? 1 : 0, land: 1 }));
  S(["if you cast <a:a spell|it|that card|that spell|them|spells|the copy> this way, <b:.+>"], e => (rx("^(?:mana of any (?:color|type) can be spent to cast (?:it|them|that spell)|you may spend mana as though it were mana of any (?:color|type) to cast (?:it|them|that spell))$").test(e.b) ? { a: 'anymana' } : null));
  S('choose another target player', () => ({ a: 'mention', p: { p: 'target', other: 1, lo: 1, hi: 1 } }));
  CX(['the gift was promised', "<n:the gift wasn't promised>"], e => ({ c: 'gift', not: e.n ? 1 : 0 }));
  CX(["you (don't|didn't) put {O} onto the battlefield[ this way]"], e => ({ c: 'inZone', o: e.O, z: 'battlefield', not: 1 }));
  CX(["you (don't|didn't) put {O} into your hand[ this way]"], e => ({ c: 'inZone', o: e.O, z: 'hand', not: 1 }));

  // what has happened this turn
  const r1P = "(?:you've|you have|you)", r1F = w => { const t = w.trim(); if (rx('^(?:spells?|cards?|permanents?)$').test(t)) return { f: null }; const f = FILT(t); return f && !f.mods.length ? { f: { h: { ...f.h, spell: false, alts: f.h.alts.map(a => a.filter(q => q.k !== 'spell' && q.k !== 'card' && q.k !== 'perm').map(q => (q.k === 'adj' && q.v === 'nontoken' ? { k: 'adj', v: 'token', not: 1 } : q))) } } } : null; };
  QX(["the number of <o:other> {A} <y:you've|you have|you> cast this turn", "the number of {A} <y:you've|you have|you> cast this turn"], e => { const f = r1F(e.A); return f && rx('spells?$').test(e.A) ? { q: 'r1', kind: 'cast', who: { p: 'you' }, f: f.f, other: e.o ? 1 : 0 } : null; });
  QX(["the number of cards {P} <h:discarded|have discarded|has discarded> this turn", "the number of cards <y:you've> discarded this turn", "the number of card you've discarded this turn"], e => ({ q: 'r1', kind: 'disc', who: e.P || { p: 'you' } }));
  QX(['the number of (opponents|opponent) you attacked this turn', "the number of (opponents|opponent) you've attacked this turn"], () => ({ q: 'r1', kind: 'atkd', who: { p: 'you' } }));
  QX(['[the ]total life lost by all players this turn', 'the total life lost by all players this turn'], () => ({ q: 'lostT', who: { p: 'all' } }));
  QX(["the number of card (types|type) among spells you've cast this turn"], () => ({ q: 'r1', kind: 'castTypes', who: { p: 'you' } }));
  QX(["the number of colors among permanents you control and spells you've cast this turn"], () => ({ q: 'r1', kind: 'cols', who: { p: 'you' } }));
  QX(['the number of {A} put into your graveyard from the battlefield this turn'], e => { const f = r1F(e.A); return f && rx('creature').test(e.A) ? { q: 'r1', kind: 'diedOwn', who: { p: 'you' }, f: f.f } : null; });
  QX(['the number of {A} that died this turn'], e => { const f = r1F(e.A); return f ? { q: 'r1', kind: 'died', f: f.f } : null; });
  QX(['the number of {A} you had enter[ the battlefield] under your control this turn', 'the number of {A} that entered[ the battlefield] under your control this turn'], e => { const f = r1F(e.A); return f ? { q: 'r1', kind: 'enter', who: { p: 'you' }, f: f.f } : null; });
  QX(["the number of +1/+1 (counters|counter) you've put on creatures under your control this turn"], () => ({ q: 'r1', kind: 'put', who: { p: 'you' } }));
  const r1N = w => (rx('^an?$').test(w) ? 1 : { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 }[w] || +w);
  CX(["{P} (drew|has drawn|have drawn|'ve drawn) <n:two|three|four|five|six|seven> or more cards this turn"], e => ({ c: 'cmp', a: { q: 'drawnT', who: e.P }, op: '>=', n: r1N(e.n) }));
  CX(['{P} had <n:one|two|three|four|five> or more {A} enter[ the battlefield] under (your|their) control this turn', '{P} had <n:an?> {A} enter[ the battlefield] under (your|their) control this turn'], e => { const f = r1F(e.A); return f ? { c: 'cmp', a: { q: 'r1', kind: 'enter', who: e.P, f: f.f }, op: '>=', n: r1N(e.n) } : null; });
  CX(['{P} (was|were) dealt <c:combat >?damage this turn'], e => ({ c: 'cmp', a: { q: 'r1', kind: 'hurt', who: e.P, combat: e.c ? 1 : 0 }, op: '>=', n: 1 }));
  CX(['<n:two|three|four|five|six|seven> or more creatures died this turn'], e => ({ c: 'cmp', a: { q: 'r1', kind: 'died' }, op: '>=', n: r1N(e.n) }));
  CX(['a permanent was put into a graveyard from the battlefield this turn'], () => ({ c: 'cmp', a: { q: 'r1', kind: 'gyBf' }, op: '>=', n: 1 }));
  CX(['you had no cards in hand at the beginning of this turn'], () => ({ c: 'cmp', a: { q: 'r1', kind: 'hand0', who: { p: 'you' } }, op: '==', n: 0 }));
  CX(['a player other than you lost life this turn'], () => ({ c: 'cmp', a: { q: 'lostT', who: { p: 'opps' } }, op: '>=', n: 1 }));
  CX(['this is the first or second time this ability has resolved this turn'], () => ({ c: 'or', l: [{ c: 'nth', n: 1 }, { c: 'nth', n: 2 }] }));
  PX(["(each|all) <w:player|opponent|other player> who <r:.+>"], e => { if (rx('this way').test(e.r)) return null; const c = COND('that player ' + e.r); return c ? { p: e.w === 'player' ? 'all' : e.w === 'opponent' ? 'opps' : 'others', if: c } : null; });
  // "if you don't cast it, …"  "if you can't sacrifice a creature, …"
  CX(["(you|they|that player) (don't|didn't|doesn't) cast (it|them|that card|that spell|the card|the spell|the revealed card|the exiled card|the copy|either card|any of them)[ this way]"], () => ({ c: 'way', v: 'cast', op: '==', n: 0 }));
  CX(["(you|they|that player) <d:can't|don't|didn't|doesn't> <v:sacrifice|discard|exile|return|destroy|reveal> <x:.+>"], e => ({ c: 'way', v: { sacrifice: 'sacrificed', discard: 'discarded', exile: 'exiled', return: 'returned', destroy: 'destroyed', reveal: 'revealed' }[e.v], op: '==', n: 0 }));
  CX(["(they|that player|you) (didn't|don't|doesn't) put {O} on top of (your|their) library"], e => ({ c: 'r1top', o: e.O, not: 1 }));
  // small things that were taken for rules of the turn
  S(['add <m:(?:\\{[WUBRGC]\\})+> at the beginning of your next main phase[ this turn]'], e => ({ a: 'later', at: 'at the beginning of your next main phase', s: SEQ('add ' + e.m), t: 'add ' + e.m }));
  S(['you may look at and play that card this turn'], () => ({ a: 'may', who: { p: 'you' }, s: { a: 'cast', o: { q: 'that', ty: 'card' }, dur: 'eot', free: 0, land: 1 } }));
  S(["you can't cast additional spells this turn", "you can't cast spells this turn"], () => ({ a: 'r1hush' }));
  S(['only <r:.+ get .+>'], e => SEQ(e.r));
  S(["until end of turn, you may look at the top card of your library any time, and you may play lands and cast spells from the top of your library"], () => { const line = 'You may look at the top card of your library any time.\nYou may play lands and cast spells from the top of your library.'; return emblemReads(line) ? { a: 'rule', line, dur: 'eot' } : null; });
  S(['mice <r:.+>'], e => SEQ('mouse creatures ' + e.r));
  S(["until end of turn, (this creature's|~'s) base power becomes equal to <q:.+>", "(this creature's|~'s) base power becomes <q:.+> until end of turn"], e => { const q = QTY(e.q.replace(rx('^equal to '), '')); return q != null ? { a: 'r1base', o: { q: 'self' }, pw: q } : null; });
  S(['(this creature|~) has base power <n:\\d+> until end of turn'], e => ({ a: 'r1base', o: { q: 'self' }, pw: +e.n }));
  S(['until end of turn, (this creature|~) has base power <n:\\d+> and gains <k:.+>'], e => { const k = SEQ('this creature gains ' + e.k + ' until end of turn'); return k ? seq({ a: 'r1base', o: { q: 'self' }, pw: +e.n }, k) : null; });
  QX(["the greatest mana value among {A} <y:you've|you have|you> cast this turn", "the total mana value of <o:other> {A} <y:you've|you have|you> cast this turn", "the total mana value of {A} <y:you've|you have|you> cast this turn"], (e, s) => { const f = r1F(e.A); return f ? { q: 'r1', kind: 'castMv', max: rx('^the greatest').test(s || '') ? 1 : 0, who: { p: 'you' }, f: f.f, other: e.o ? 1 : 0 } : null; });
  S(["until your next turn, creatures can't attack you[ or planeswalkers you control]", "creatures can't attack you[ or planeswalkers you control] until your next turn"], (e, s) => { const line = "Creatures can't attack you" + (rx('planeswalkers').test(s) ? ' or planeswalkers you control' : '') + '.'; return emblemReads(line) ? { a: 'rule', line, dur: 'next' } : null; });
  S(["until your next turn, creatures can't attack you[ or planeswalkers you control] unless their controller pays <m:(?:\\{[^}]+\\})+> for each of those creatures"], (e, s) => { const line = "Creatures can't attack you" + (rx('planeswalkers').test(s) ? ' or planeswalkers you control' : '') + ' unless their controller pays ' + e.m.toUpperCase() + ' for each of those creatures.'; return emblemReads(line) ? { a: 'rule', line, dur: 'next' } : null; });
  NX(["the <t:creature|permanent|card|land|artifact|enchantment|token|creatures|permanents|cards> (they|that player) <v:exiled|sacrificed|discarded|chose|revealed|returned|milled|destroyed>[ this way]"], e => ({ q: 'tag', tag: e.v === 'chose' ? 'chosen' : e.v, seat: 1 }));
  S(['each of those creatures deals damage equal to its <w:power|toughness> to the other'], e => ({ a: 'tgFight', th: e.w === 'toughness' ? 1 : 0 }));
