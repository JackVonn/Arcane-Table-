
  /* ---------- What a trigger waits for ----------
     t1Read("whenever …, …") → { l: [events], eff: the effect behind it } or null. An event is a node { ev: 'cast' | 'enter' | 'zone' | 'attack' | …, who does it,
     what it happens to, how often, … , q: [when: during whose turn, for the first time each turn, while …] }. The runtime (ext/t1/runtime.js) says whether something
     that has just happened is such an event. The words are taken apart by the same phrase readers as the effects, so every wording of a part goes with every other.
     Slots of their own: {@} objects, {%} players, {=} either of them, {&} a spell or a card that is played, {#} an ability, {~} what targets something. */
  const T1THIS = '(?:~|this (?:creature|artifact|enchantment|land|aura|vehicle|equipment|permanent|planeswalker|token|spell|card|saga|siege|battle|room|fortification|class|case|mount|spacecraft|planet|attraction|contraption|emblem|background|hero|villain)|it|itself|he|she|him|her)';
  const T1ORD = { first: 1, second: 2, third: 3, fourth: 4, fifth: 5, sixth: 6, seventh: 7, eighth: 8, ninth: 9, tenth: 10, eleventh: 11, twelfth: 12, twentieth: 20 };
  const T1ORDW = '(?:first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|eleventh|twelfth|twentieth)';
  const T1COL = { white: 'W', blue: 'U', black: 'B', red: 'R', green: 'G' };
  const t1Num = w => { const n = num1(String(w).trim()); return typeof n === 'number' ? n : null; };
  // qualities FILT has no words for: each is taken off the end of the phrase and tested by t1Ex in the runtime
  const T1X = [
    ["(?:with|that has|that have) (?:a mana cost that contains )?\\{([^{}]+)\\}(?: in (?:its|their) mana costs?)?$", m => ({ t: 'pip', v: m[1].toUpperCase() })],
    ["with one or more (white|blue|black|red|green) mana symbols in (?:its|their) mana costs?$", m => ({ t: 'pip', v: T1COL[m[1].toLowerCase()] })],
    ["(?:that's|that is|that are) both (white|blue|black|red|green) and (white|blue|black|red|green)$", m => ({ t: 'cols', c: [T1COL[m[1].toLowerCase()], T1COL[m[2].toLowerCase()]] })],
    ["(?:that's|that is|that are) exactly (" + NW1 + ") colors$", m => ({ t: 'ncol', op: '==', n: t1Num(m[1]) })],
    ["(?:that's|that is|that are) one or more colors$", () => ({ t: 'ncol', op: '>=', n: 1 })],
    ["with (" + NW1 + ") or more card types$", m => ({ t: 'ntype', n: t1Num(m[1]) })],
    ["with one or more targets$", () => ({ t: 'ntg', op: '>=', n: 1 })],
    ["with a single target$", () => ({ t: 'ntg', op: '==', n: 1 })],
    ["with the chosen name$", () => ({ t: 'nameC' })],
    ["with mana value, power, or toughness equal to the chosen number$", () => ({ t: 'numC' })],
    ["with mana value of the chosen quality$", () => ({ t: 'mvC' })],
    ["with mana value equal to the chosen number$", () => ({ t: 'mvN' })],
    ["of the chosen color$", () => ({ t: 'colC' })],
    ["(?:that has|with|that have) an adventure$", () => ({ t: 'adv' })],
    ["with doctor's companion$", () => ({ t: 'txt', v: "doctor's companion" })],
    ["(?:that has|that have|with) (convoke|cascade|flash|infect|disturb|teamwork|emerge|flashback|kicker)$", m => ({ t: 'hask', v: m[1].toLowerCase() })],
    ["with power (" + NW1 + ")$", m => ({ t: 'pw', op: '==', n: t1Num(m[1]) })],
    ["with (power|toughness|mana value) (" + NW1 + "), (" + NW1 + "),? or (" + NW1 + ")$", m => ({ t: 'stIn', s: { p: 'pw', t: 'th', m: 'mv' }[m[1][0].toLowerCase()], v: [m[2], m[3], m[4]].map(t1Num) })],
    ["(?:that have|that has|with) ((?:[a-z]+(?: strike)?, ){2,}and\\/or [a-z]+(?: strike)?)$", m => ({ t: 'kwIn', v: m[1].toLowerCase().split(rx(', (?:and\\/or )?')) })],
    ["enchanted (?:player|opponent) controls$", () => ({ t: 'ctrlE' })],
    ["with power, toughness, or mana value (" + NW1 + ")$", m => ({ t: 'numN', n: t1Num(m[1]) })],
    ["with power greater than its base power$", () => ({ t: 'pwBase' })],
    ["with power$", () => ({ t: 'haspw' })],
    ["they don't own$", () => ({ t: 'notown', w: 'that' })],
    ["with an odd mana value$", () => ({ t: 'odd', v: 1 })], ["with an even mana value$", () => ({ t: 'odd', v: 0 })],
    ["that shares a (color|name|mana value|creature type|card type) or (color|name|mana value|creature type|card type) with (.+)$", m => { const o = NP(m[3]); return o ? { t: 'share', of: [m[1].toLowerCase(), m[2].toLowerCase()], o: [o] } : null; }],
    ["that doesn't share a (color|name|mana value|creature type|card type) with (.+?) or (an? .+)$", m => { const a = NP(m[2]), b = NP(m[3]); return a && b ? { t: 'share', of: [m[1].toLowerCase()], o: [a, b], not: 1 } : null; }],
    ["other than the first (.+? spell) (?:that player casts|you cast|they cast) each turn$", m => { const f = FILT(m[1]); return f ? { t: 'notFirst', f } : null; }],
    ["other than (?:your|their) first spell (?:that|each) turn$", () => ({ t: 'notFirst', f: null })],
    ["you've cast$", () => ({ t: 'ctrl', w: 'you' })],
    ["dealt damage by (?:~|this creature) this turn$", () => ({ t: 'hurtBy' })],
    ["you control attacking$", null],
  ];
  const t1Filt = memo(s0 => {                                  // → { f: FILT, ex: [qualities] }
    const s = s0.trim();
    for (const [re, fn] of T1X) { if (!fn) continue; const m = s.match(rx('^(.*?),? ?(?:^|\\b)' + re)); if (!m || !m[1].trim()) continue; const q = fn(s.slice(m[1].length).trim().match(rx(re))); if (!q) continue; const r = t1Filt(m[1]); if (r) return { f: r.f, ex: [...r.ex, q] }; }
    // "noncreature or Dragon spell", "goaded attacking or blocking creature": both halves stand before the noun
    for (const re of ['^(non-?[a-z]+) or ([a-z]+) ((?:spell|card|permanent|creature)s?\\b.*)$', '^((?:goaded|tapped|untapped|nontoken|legendary) attacking) or (blocking) (.+)$']) {
      const m = s.match(rx(re)); if (!m) continue; const ld = rx('^non').test(m[1]) ? '' : m[1].split(' ')[0] + ' ', a = FILT(m[1] + ' ' + m[3]), b = FILT(ld + m[2] + ' ' + m[3]);
      if (a && b && t1Known(a) && t1Known(b)) return { f: { ...a, h: { ...a.h, alts: [...a.h.alts, ...b.h.alts] }, txt: s }, ex: [] };
    }
    const f = FILT(s.replace(rx('\\bthat (?:has|have) the same name as\\b'), 'with the same name as')); return f && t1Known(f) ? { f: t1Hue(s, f), ex: [] } : null;
  });
  const T1SUB = new Set(['army', 'armies', 'mice', 'mouse', 'tentacle', 'tentacles']);
  const t1Known = f => f.h.alts.every(a => a.every(q => q.k !== 'sub' || T1SUB.has(String(q.v).toLowerCase()) || subAlts(q.v).some(w => SUBTYPE_WORDS.has(String(w).toLowerCase()) || SUBTYPE_PLAIN.has(String(w).toLowerCase()))));      // "Captain Janeway" is a name, not a kind of creature
  const t1Hue = (s, f) => {                                    // "a white instant or sorcery spell": the colour belongs to both
    const m = s.match(rx('^(?:white|blue|black|red|green|colorless|multicolored) [a-z]+ or ([a-z]+)\\b')); if (!m || f.h.alts.length < 2 || T1COL[m[1].toLowerCase()]) return f;
    const hue = q => q.k === 'col' || (q.k === 'adj' && rx('^(?:colorless|multicolored)$').test(q.v)), c = f.h.alts[0].filter(hue); if (!c.length || f.h.alts.slice(1).some(a => a.some(hue))) return f;
    return { ...f, h: { ...f.h, alts: f.h.alts.map((a, i) => (i ? [...c, ...a] : a)) } };
  };
  const t1Alt = (s, oth) => { const r = t1Filt(s); return r ? { k: 'f', f: r.f, ex: r.ex, oth: oth ? 1 : 0 } : null; };
  const t1One = memo(s0 => {
    const s = s0.trim(); let m;
    if (rx('^' + T1THIS + '$').test(s)) return { l: [{ k: 'self' }] };
    if ((m = s.match(rx('^(?:enchanted|equipped|fortified) ([^,]+)$')))) { const r = t1Filt(m[1]); return r ? { l: [{ k: 'host', f: r.f, ex: r.ex }] } : null; }
    if (rx("^(?:a|the) creature (?:it's|~ is|this creature is) paired with$").test(s)) return { l: [{ k: 'pair' }] };
    if (rx("^the creature (?:it|~|this card|this spell) haunts$").test(s)) return null;      // haunt: done by s3 (creatures) and e4 (spells)
    if (rx("^the chosen creature$").test(s)) return { l: [{ k: 'chosen' }] };
    if (rx("^the creature put onto the battlefield with (?:~|this enchantment)$|^the token(?: created with ~)?$").test(s)) return { l: [{ k: 'made' }] };
    if (rx("^your commander$").test(s)) { const r = t1Filt('commander you own'); return r && { l: [{ k: 'f', ...r, oth: 0 }] }; }
    if (rx('^(?:the|this|that|its|their|your|his|her|you|no|only|damage|life|mana|players?|opponents?)\\b').test(s)) return null;
    if ((m = s.match(rx('^(one or more|at least one|at least ' + NW1 + '|exactly ' + NW1 + '|' + NW1 + ' or more|two|three|four|five|ten)( other)? (.+)$')))) {
      const w = m[1].toLowerCase(), n = t1Num(w.replace(rx('^(?:at least|exactly) | or more$', 'g'), '')) , a = t1Alt(m[3], m[2]); if (!a || n == null) return null;
      return { l: [a], many: 1, op: rx('^exactly|^(?:two|three|four|five|ten)$').test(w) ? '==' : '>=', n };
    }
    if ((m = s.match(rx('^all (other )?(.+)$')))) { const a = t1Alt(m[2], m[1]); return a ? { l: [a], many: 1, all: 1, op: '>=', n: 1 } : null; }
    if ((m = s.match(rx('^(an?|another) (.+)$')))) { const a = t1Alt(m[2], rx('^another').test(m[1])); return a ? { l: [a] } : null; }
    { const oth = rx('^other ').test(s), a = t1Alt(s.replace(rx('^other '), ''), oth); return a && !(s[0] !== s[0].toLowerCase() && rx('^[a-z]+[a-rt-z]$').test(s)) ? { l: [a], bare: 1 } : null; }      // "Vraska" alone is a name
  });
  const t1Obj = memo(s0 => {
    const s = s0.trim(); if (!s || s.length > 160 || rx('^(?:or|and)\\b|\\b(?:or|and)$').test(s)) return null; const one = t1One(s); if (one) return one;
    for (const pass of [1, 2]) for (const sep of [' and/or ', ', or ', ', ', ' or ']) for (let i = s.lastIndexOf(sep); i > 0; i = s.lastIndexOf(sep, i - 1)) {
      const a = t1Obj(s.slice(0, i)), b = a && t1Obj(s.slice(i + sep.length)); if (!a || !b || a.all || b.all || (pass === 1 && (a.bare || b.bare))) continue;      // "another creature or planeswalker you control" is one phrase, not two
      let al = a.l; if (b.bare && !a.many) { const q = b.l[0], c = q.f ? q.f.mods.filter(m => m.m === 'ctrl') : [], z = al[al.length - 1]; if (c.length && z.f && !z.f.mods.some(m => m.m === 'ctrl')) al = [...al.slice(0, -1), { ...z, f: { ...z.f, mods: [...z.f.mods, ...c] } }]; }
      return { l: [...al, ...b.l], ...(a.bare || b.bare ? { bare: 1 } : {}), ...(a.many || b.many ? { many: 1, op: '>=', n: Math.min(a.n || 1, b.n || 1) } : {}) };
    }
    return null;
  });
  const T1NOWHO = new Set(['that', 'those', 'ctrl', 'own', 'target', 'list', 'selfctrl', 'selfown', 'hostctrl', 'def', 'ctrlO', 'ownO', 'didP', 'didntP', 'left', 'right', 'active']);
  const t1Who = memo(s0 => {
    const s = s0.trim().toLowerCase();
    if (rx('^one or more players$|^players$').test(s)) return { p: { p: 'all' }, many: 1 };
    if (rx('^one or more (?:of your )?opponents$|^your opponents$').test(s)) return { p: { p: 'opps' }, many: 1 };
    if (s === 'another one of your opponents') return { p: { p: 'oppsBut' } };
    if (s === 'the player with the most life or tied for most life') return { p: { p: 'mostLife' } };
    if (s === 'the player who has the initiative') return { p: { p: 'init' } };
    if (s === 'one of the chosen players' || s === 'different players') return null;
    const p = PP(s0.trim()); return p && !T1NOWHO.has(p.p) ? { p } : null;
  });
  const t1To = memo(s0 => {                                    // whom or what it is done to: players, objects or both
    const s = s0.trim(); if (!s || rx('^(?:or|and)\\b|\\b(?:or|and)$').test(s)) return null;
    if (s.toLowerCase() === 'defending player') return { l: [{ pl: { p: { p: 'def' } } }] };
    if (s === 'its owner') return { l: [{ pl: { p: { p: 'itsown' } } }] };
    const p = t1Who(s === 'player' ? 'a player' : s === 'opponent' ? 'an opponent' : s); if (p) return { l: [{ pl: p }], ...(p.many ? { many: 1 } : {}) };
    for (const sep of [' and/or ', ', or ', ', ', ' or ', ' and ']) for (let i = s.indexOf(sep); i > 0; i = s.indexOf(sep, i + 1)) {
      const a = t1To(s.slice(0, i)); if (!a || (a.l.every(q => q.ob) && t1Obj(s))) continue; const b = t1To(s.slice(i + sep.length)); if (b) return { l: [...a.l, ...b.l], ...(a.many || b.many ? { many: 1 } : {}) };
    }
    const o = t1Obj(s); return o ? { l: [{ ob: o }], ...(o.many ? { many: 1 } : {}) } : null;
  });
  // "a spell", "your first instant or sorcery spell from your graveyard each turn", "a card exiled with ~", "~"
  const t1Spell = memo(s0 => {
    let s = s0.trim(), m; const r = { l: [] }; let per = 0;
    if (rx('^' + T1THIS + '$').test(s)) return { self: 1 };
    for (let g = 0; g < 5; g++) {
      if ((m = s.match(rx("^(.*?)(?:^|,? )from (your|a|their|an opponent's) (hand|graveyard|library)$")))) { r.from = { z: [m[3].toLowerCase()], w: rx('^a$').test(m[2]) ? null : 'own' }; s = m[1]; }
      else if ((m = s.match(rx('^(.*?)(?:^|,? )from exile$')))) { r.from = { z: ['exile'] }; s = m[1]; }
      else if ((m = s.match(rx("^(.*?)(?:^|,? )from anywhere other than (?:your|their) hand$")))) { r.from = { not: ['hand'] }; s = m[1]; }
      else if ((m = s.match(rx("^(.*?)(?:^|,? )from anywhere other than exile$")))) { r.from = { not: ['exile'] }; s = m[1]; }
      else if ((m = s.match(rx('^(.*?),? using mana produced by (?:~|this [a-z]+)$')))) { r.manaBy = 1; s = m[1]; }
      else if ((m = s.match(rx('^(.*?),? using teamwork$')))) { r.team = 1; s = m[1]; }
      else if (!rx('\\bother than the first\\b').test(s) && (m = s.match(rx('^(.*?) (?:each turn|in a turn|of a turn)$')))) { per = 1; s = m[1]; }
      else break;
    }
    s = s.trim(); if (rx('^' + T1THIS + '$').test(s)) return { ...r, self: 1 };
    if ((m = s.match(rx('^(?:your|their|the) (' + T1ORDW + ')(?: or (' + T1ORDW + '))? (.+)$')))) { r.nth = [T1ORD[m[1].toLowerCase()], ...(m[2] ? [T1ORD[m[2].toLowerCase()]] : [])]; s = m[3]; per = 0; if (!rx('\\b(?:spell|card)\\b').test(s)) return null; }
    else if (per) return null;
    else if (rx('^your commander$').test(s)) { const a = t1Alt('commander', 0); return a ? { ...r, l: [a] } : null; }
    else if ((m = s.match(rx('^(an?|another) (.+)$')))) { r.oth = rx('^another').test(m[1]) ? 1 : 0; s = m[2]; }
    else return null;
    if ((m = s.match(rx('^((?:.+? )?spell) that targets? ((?:you|an? (?:opponent|player)) or .+|[^,]+ or (?:you|(?:an? )?(?:opponent|player)))$')))) { const a = t1Alt(m[1], 0), to = t1To(m[2]); if (a && to) { r.l = [{ ...a, ex: [...a.ex, { t: 'tgs', to }] }]; return r; } }      // "a spell that targets you or a creature you control"
    const a = t1Alt(s, 0); if (a) { r.l = [a]; return r; }
    const ps = s.split(rx(',? or (?:an? )?')); if (ps.length === 2) { const l = ps.map(q => t1Alt(q, 0)); if (l.every(Boolean)) { r.l = l; return r; } }
    return null;
  });
  // "an ability of a creature that isn't a mana ability", "a loyalty ability", "an artifact's ability without {T} in its activation cost"
  const t1Abil = memo(s0 => {
    let s = s0.trim(), m; const r = {};
    for (let g = 0; g < 5; g++) {
      if ((m = s.match(rx("^(.+?),? (?:that isn't a mana ability|if it isn't a mana ability)$")))) { r.nomana = 1; s = m[1]; }
      else if ((m = s.match(rx('^(.+?),? without \\{T\\} in its activation cost$')))) { r.notap = 1; s = m[1]; }
      else if ((m = s.match(rx('^(.+?),? with \\{([^{}]+)\\} in its activation cost$')))) { r.pip = m[2].toUpperCase(); s = m[1]; }
      else if ((m = s.match(rx('^(.+?),? that targets only it$')))) { r.only = 1; s = m[1]; }
      else if ((m = s.match(rx('^(.+?),? that targets (.+)$')))) { const t = t1To(m[2]); if (!t) return null; r.tg = t; s = m[1]; }
      else break;
    }
    if ((m = s.match(rx("^(?:an ability|abilities) of (.+)$")))) { const o = rx('^an? card in your graveyard$').test(m[1]) ? { l: [{ k: 'gycard' }] } : t1Obj(m[1]); return o && !o.many ? { ...r, of: o } : null; }
    if ((m = s.match(rx("^a loyalty ability of (.+)$")))) { const o = t1Obj(m[1]); return o && !o.many ? { ...r, of: o, kind: ['loyalty'] } : null; }
    if ((m = s.match(rx("^(an? .+?)'s ability$")))) { const o = t1Obj(m[1]); return o && !o.many ? { ...r, of: o } : null; }
    if ((m = s.match(rx("^(?:this creature|~)'s ([a-z-]+) ability$")))) return { ...r, of: { l: [{ k: 'self' }] }, kind: [m[1].toLowerCase()] };
    if (rx('^an ability$').test(s)) return r;
    if ((m = s.match(rx('^an? (loyalty|exhaust|boast|power-up|ninjutsu|outlast|eternalize|embalm|equip|cycling|crew|backup|activated)(?: or (eternalize|embalm))? ability$')))) return { ...r, kind: [m[1], m[2]].filter(Boolean).map(w => w.toLowerCase()) };
    return null;
  });
  // what something becomes the target of
  const t1Src = memo(s0 => {
    let s = s0.trim(), m; const r = {};
    if ((m = s.match(rx('^(.+?),? (an opponent controls|you control|a player controls)$')))) { r.by = rx('^an opp').test(m[2]) ? 'opps' : rx('^you').test(m[2]) ? 'you' : null; s = m[1]; }
    if (rx('^a spell or ability$').test(s)) return { ...r, sp: 1, ab: 1 };
    if ((m = s.match(rx('^an? (.*?)spell or ability$'))) && !m[1]) return { ...r, sp: 1, ab: 1 };
    if (rx('^(?:an? .*spells?)$').test(s)) { const q = t1Spell(s); return q && !q.nth && !q.self ? { ...r, sp: q } : null; }
    { const q = t1Abil(s); if (q) return { ...r, ab: q }; }
    return null;
  });
  const T1Z = z => { const l = []; if (rx('battlefield').test(z)) l.push('battlefield'); if (rx('graveyard').test(z)) l.push('graveyard'); if (rx('hand').test(z)) l.push('hand'); if (rx('librar').test(z)) l.push('library'); if (rx('exile').test(z)) l.push('exile'); if (rx('command').test(z)) l.push('command'); return l; };
  const t1From = s0 => {                                       // "your hand", "anywhere other than a graveyard or exile", "your library and/or your graveyard"
    const s = s0.trim().toLowerCase().replace(rx('^from '), '');
    if (!rx("^(?:anywhere(?: other than .+)?|(?:your|a|an opponent's|their|the|each)? ?(?:hand|library|graveyards?|battlefield|exile|command zone)(?:(?: or| and/or) (?:your|a|the)? ?(?:hand|library|graveyards?|battlefield|exile))?)$").test(s)) return null;
    if (s === 'anywhere') return { any: 1 };
    const not = rx('^anywhere other than').test(s), z = T1Z(s); if (!z.length) return null;
    return { ...(not ? { not: z } : { z }), ...(rx("\\byour\\b").test(s) ? { w: 'you' } : rx("opponent's").test(s) ? { w: 'opps' } : rx('\\btheir\\b').test(s) ? { w: 'by' } : {}) };
  };
  const t1Cnt = s0 => {                                        // "one or more +1/+1 counters", "a time counter", "the last depletion counter", "the tenth +1/+1 counter"
    const m = s0.trim().toLowerCase().match(rx('^(one or more|an?|the last|the ' + T1ORDW + '|' + NW1 + ' or more) (?:([a-z0-9+/-]+(?: strike)?) )?counters?$')); if (!m) return null;
    const w = m[1], r = { kind: m[2] || '' };
    if (w === 'one or more') r.many = 1; else if (w === 'the last') r.last = 1; else if (rx('^the ').test(w)) r.nth = T1ORD[w.slice(4)]; else if (rx(' or more$').test(w)) { r.many = 1; r.min = t1Num(w.replace(rx(' or more$'), '')); }
    return r;
  };
  SLOT['@'] = t1Obj; SLOT['%'] = t1Who; SLOT['='] = t1To; SLOT['&'] = t1Spell; SLOT['#'] = t1Abil; SLOT['~'] = t1Src; SLOT['|'] = s => t1Cnt(s); SLOT['>'] = s => t1From(s);
  const TT = (tpl, fn) => V('t:*', tpl, fn);
  const T1BF = O => O.l.every(a => a.k !== 'f' || !a.f.h.card) && !O.l.some(a => a.k === 'self' && 0);      // permanents, not cards: they come from the battlefield
  const t1Amt = w => { if (!w) return {}; const s = w.trim().toLowerCase().replace(rx('^exactly '), ''); const n = t1Num(s.replace(rx(' or more$'), '')); return n == null ? null : { amt: { op: rx(' or more$').test(s) ? '>=' : '==', n } }; };
  const T1D = ' ?(?:combat |noncombat )?damage';
  const t1Cmb = w => (w ? { cmb: rx('noncombat').test(w) ? 0 : 1 } : {});

  // spells, lands, copies
  TT('{%} casts? {&}', e => ({ ev: 'cast', by: e['%'], sp: e['&'] }));
  TT('{%} casts? {&} during your turn other than your first spell that turn', e => ({ ev: 'cast', by: e['%'], sp: { ...e['&'], l: e['&'].l.map(a => ({ ...a, ex: [...a.ex, { t: 'notFirst', f: null }] })) }, q: [{ t: 'turn', w: 'you' }] }));
  TT('{%} casts? or (copy|copies) {&}', e => [{ ev: 'cast', by: e['%'], sp: e['&'] }, { ev: 'copy', by: e['%'], sp: e['&'] }]);
  TT('{%} casts? or cycles? {&}', e => [{ ev: 'cast', by: e['%'], sp: e['&'] }, { ev: 'cycle', by: e['%'], o: { l: [{ k: 'self' }] } }]);
  TT('{%} casts? {&}, (then|or) copies it', () => null);
  TT(['{&} is cast', '{&} are cast'], e => ({ ev: 'cast', by: { p: { p: 'all' } }, sp: { ...e['&'], anyone: 1 } }));
  TT('{%} (copy|copies) {&}', e => ({ ev: 'copy', by: e['%'], sp: e['&'] }));
  TT('{%} kicks? a spell', e => ({ ev: 'cast', by: e['%'], sp: { l: [], kick: 1 } }));
  TT('{%} casts? {&} (with|for) (its|their) (kicker|overload) cost', () => null);
  TT('{%} plays? {&}', e => ({ ev: 'play', by: e['%'], sp: e['&'] }));
  TT("a spell or ability is put onto the stack", () => ({ ev: 'stack' }));
  TT(["a spell you've cast is countered", 'a spell you control is countered', 'a spell you cast is countered'], () => ({ ev: 'countered', of: 'you' }));
  TT(['a spell or ability {%} controls? counters a spell', 'a spell {%} controls? counters a spell'], (e, s) => ({ ev: 'countered', by: e['%'], ab: rx('or ability').test(s) ? 1 : 0 }));
  // abilities
  TT('{%} activates? {#}', e => ({ ev: 'activate', by: e['%'], ab: e['#'] }));
  TT(['{#} is activated', '{#} are activated'], e => ({ ev: 'activate', by: { p: { p: 'all' } }, ab: e['#'] }));
  // things arrive
  TT(["{@} enters?( the battlefield)?<t: tapped| untapped>?<c: under your control| under an opponent's control>?<f: from (?:your|a|exile|anywhere)[a-z ]*>?<x: without being played| attached to a creature| attacking>?"], e => {
    const f = e.f ? t1From(e.f) : null; if (e.f && !f) return null;
    return { ev: 'enter', o: e['@'], ...(e.t ? { tap: rx('untapped').test(e.t) ? 0 : 1 } : {}), ...(e.c ? { under: rx('your').test(e.c) ? 'you' : 'opps' } : {}), ...(f ? { from: f } : {}), ...(e.x ? { how: e.x.trim() } : {}) };
  });
  TT('{%} puts? {@} onto the battlefield', e => ({ ev: 'enter', o: e['@'], by: e['%'] }));
  // things go: from one zone into another
  const T1GO = (e, from, to, more) => ({ ev: 'zone', o: e['@'], from, to, ...(more || {}) });
  TT('{@} dies?', e => T1GO(e, { z: ['battlefield'] }, { z: ['graveyard'] }, { dies: 1 }));
  TT('{@} leaves? the battlefield<x: without dying>?', e => T1GO(e, { z: ['battlefield'] }, e.x ? { not: ['graveyard'] } : { any: 1 }));
  TT(["{@} (is|are) put into <w:an opponent's|a player's|their owner's|its owner's|your|a> graveyards?[ {>}]", '{@} (is|are) put into graveyards?[ {>}]'], e => {
    const f = e['>'] || (T1BF(e['@']) ? { z: ['battlefield'] } : null); if (!f) return null;
    return T1GO(e, f, { z: ['graveyard'], ...(e.w === 'your' ? { w: 'you' } : rx('opponent').test(e.w || '') ? { w: 'opps' } : {}) });
  });
  TT(['{@} (is|are) (put into exile|exiled)[ {>}]'], e => T1GO(e, e['>'] || (T1BF(e['@']) ? { z: ['battlefield'] } : { any: 1 }), { z: ['exile'] }));
  TT(["{@} (is|are) returned to <w:your|its owner's|their owners'|their owner's|a player's|an opponent's> hands?[ {>}]", '{@} (is|are) returned to hands?[ {>}]'], e => T1GO(e, e['>'] || (T1BF(e['@']) ? { z: ['battlefield'] } : { any: 1 }), { z: ['hand'], ...(e.w === 'your' ? { w: 'you' } : rx('opponent').test(e.w || '') ? { w: 'opps' } : {}) }));
  TT("{@} (is|are) put into your hand {>}", e => T1GO(e, e['>'], { z: ['hand'], w: 'you' }));
  TT(['{@} (is|are) put into <w:a player\'s|their owner\'s|your|a> library[ {>}]'], e => T1GO(e, e['>'] || { any: 1 }, { z: ['library'], ...(e.w === 'your' ? { w: 'you' } : {}) }));
  TT('{@} (is|are) put into the command zone[ {>}]', e => T1GO(e, e['>'] || (T1BF(e['@']) ? { z: ['battlefield'] } : { any: 1 }), { z: ['command'] }));
  TT("{@} leaves? <w:an opponent's|a player's|your|a> graveyard", e => T1GO(e, { z: ['graveyard'], ...(e.w === 'your' ? { w: 'you' } : rx('opp').test(e.w) ? { w: 'opps' } : {}) }, { any: 1 }));
  TT('{@} (is|are) sacrificed or destroyed', e => [{ ev: 'sac', by: { p: { p: 'all' } }, o: e['@'] }, { ev: 'destroy', o: e['@'] }]);
  TT('{@} (is|are) sacrificed', e => ({ ev: 'sac', by: { p: { p: 'all' } }, o: e['@'] }));
  TT('{@} (is|are) destroyed', e => ({ ev: 'destroy', o: e['@'] }));
  TT(['a spell or ability {%} controls? destroys? {@}'], e => ({ ev: 'destroy', o: e['@'], cause: e['%'] }));
  TT(['a spell or ability {%} controls? causes {@} to be put into <w:an opponent\'s|a player\'s|your|a> graveyard[ {>}]'], e => T1GO(e, e['>'] || { any: 1 }, { z: ['graveyard'], ...(e.w === 'your' ? { w: 'you' } : {}) }, { cause: e['%'] }));
  TT(['a spell or ability {%} controls? causes {@} to be exiled[ {>}]'], e => T1GO(e, e['>'] || { any: 1 }, { z: ['exile'] }, { cause: e['%'] }));
  TT(['a spell or ability {%} controls? exiles? {@}[ {>}]'], e => T1GO(e, e['>'] || { z: ['battlefield'] }, { z: ['exile'] }, { cause: e['%'] }));
  TT(['{%} sacrifices? {@}'], e => ({ ev: 'sac', by: e['%'], o: e['@'] }));
  TT(['{%} creates? or sacrifices? {@}'], e => [{ ev: 'token', by: e['%'], o: e['@'] }, { ev: 'sac', by: e['%'], o: e['@'] }]);
  TT(['{%} creates? {@}'], e => ({ ev: 'token', by: e['%'], o: e['@'] }));
  // cards: drawn, discarded, cycled, milled
  TT(['{%} discards? {@}<r: at random>?'], e => ({ ev: 'discard', by: e['%'], o: e['@'], ...(e.r ? { rnd: 1 } : {}) }));
  TT(['a spell or ability {%} controls? causes {%2} to discard {@}'], e => ({ ev: 'discard', by: e['%2'], o: e['@'], cause: e['%'] }));
  TT(['{%} cycles? {@}'], e => ({ ev: 'cycle', by: e['%'], o: e['@'] }));
  TT(['{%} cycles? or discards? {@}'], e => ({ ev: 'discard', by: e['%'], o: e['@'] }));
  TT(['{%} mills? {@}'], e => ({ ev: 'mill', by: e['%'], o: e['@'] }));
  TT(['{@} (is|are) milled'], e => ({ ev: 'mill', by: { p: { p: 'all' } }, o: e['@'] }));
  TT(['{%} draws? a card'], e => ({ ev: 'draw', by: e['%'] }));
  TT(['{%} draws? a card with the chosen name'], e => ({ ev: 'draw', by: e['%'], nameC: 1 }));
  TT(["{%} draws? (your|their) <n:" + T1ORDW + "(?: or " + T1ORDW + ")?> card <h:each turn|in a turn|of a turn|during each of (?:your|their) draw steps|in each of (?:your|their) draw steps|during (?:your|their) turn>"], e => ({ ev: 'draw', by: e['%'], nth: e.n.split(' or ').map(w => T1ORD[w]), ...(rx('draw step').test(e.h) ? { inStep: 1 } : {}), ...(rx('during (?:your|their) turn').test(e.h) ? { q: [{ t: 'turn', w: 'their' }] } : {}) }));
  // combat
  TT(['{@} attacks?<x: alone>?'], e => ({ ev: 'attack', o: e['@'], ...(e.x ? { alone: 1 } : {}) }));
  TT(['{@} attacks? {=}<x: alone>?'], e => ({ ev: 'attack', o: e['@'], at: e['='], ...(e.x ? { alone: 1 } : {}) }));
  TT(["{@} attacks?[ {=}] and isn't blocked"], e => ({ ev: 'unblocked', o: e['@'], ...(e['='] ? { at: e['='] } : {}) }));
  TT(['{@} attacks? while saddled'], e => ({ ev: 'attack', o: e['@'], q: [{ t: 'saddled' }] }));
  TT(['{@} attacks? or enters attacking'], e => [{ ev: 'attack', o: e['@'] }, { ev: 'enter', o: e['@'], how: 'attacking' }]);
  TT(['{%} attacks?[ {=}]'], e => ({ ev: 'attack', by: e['%'], ...(e['='] ? { at: e['='] } : {}) }));
  TT(['{%} attacks? with creatures'], e => ({ ev: 'attack', by: e['%'] }));
  TT(['{%} attacks? with {@}', '{%} attacks? {=} with {@}'], e => (e['@'].l[0].k === 'self' && !e['@'].many && e['@'].l.length === 1 || !e['@'].bare ? { ev: 'attack', by: e['%'], wi: e['@'], ...(e['='] ? { at: e['='] } : {}) } : null));
  TT(['{%} attacks? with creatures with total power <n:' + NW1 + '> or greater'], e => ({ ev: 'attack', by: e['%'], tot: t1Num(e.n) }));
  TT(['{%} attacks? with {@} and {@2}'], e => (e['@'].l.length === 1 && !e['@2'].bare ? { ev: 'attack', by: e['%'], wi: e['@'], wi2: e['@2'] } : null));
  TT(['{@} and {@2} attack'], e => (e['@'].l.length === 1 && !e['@'].many ? { ev: 'attack', wi: e['@'], wi2: e['@2'] } : null));
  TT(['{@} and {@2} attack different players'], e => (e['@'].l.length === 1 && !e['@'].many ? { ev: 'attack', wi: e['@'], wi2: e['@2'], diff: 1 } : null));
  TT(['{=} (is|are) attacked'], e => ({ ev: 'attack', at: e['='], once: 1 }));
  TT(['{@} blocks?'], e => ({ ev: 'block', b: e['@'] }));
  TT(['{@} blocks? {@2}'], e => ({ ev: 'block', b: e['@'], a: e['@2'] }));
  TT(['{@} becomes? blocked'], e => ({ ev: 'block', a: e['@'], bd: 1 }));
  TT(['{@} becomes? blocked by {@2}'], e => ({ ev: 'block', a: e['@'], b: e['@2'], bd: 1 }));
  TT(['{@} blocks? or becomes? blocked by {@2}'], e => [{ ev: 'block', b: e['@'], a: e['@2'] }, { ev: 'block', a: e['@'], b: e['@2'], bd: 1 }]);
  TT(['{@} attacking {=} becomes? blocked by {@2}'], e => ({ ev: 'block', a: e['@'], at: e['='], b: e['@2'], bd: 1 }));
  TT(['{@} blocks? or becomes? blocked'], e => [{ ev: 'block', b: e['@'] }, { ev: 'block', a: e['@'], bd: 1 }]);
  TT(['{@} fights?'], e => ({ ev: 'kw', k: 'fight', o: e['@'] }));
  // damage
  TT(['{@} deals?<n: (?:exactly )?' + NW1 + '(?: or more)?>? <c:combat |noncombat >?damage[ to {=}]'], (e, s) => { const a = t1Amt(e.n); return a && { ev: 'damage', src: e['@'], ...a, ...t1Cmb(e.c), ...(e['='] ? { to: e['='] } : {}) }; });
  TT(['{@} deals? <c:combat |noncombat >?damage to {=} equal to that creature\'s toughness'], e => ({ ev: 'damage', src: e['@'], ...t1Cmb(e.c), to: e['='], tough: 1 }));
  TT(['{=} (is|are) dealt<x: excess>?<n: (?:exactly )?' + NW1 + '(?: or more)?>? <c:combat |noncombat >?damage[ by {@}]'], e => { const a = t1Amt(e.n); return a && { ev: 'damage', ...a, ...t1Cmb(e.c), to: e['='], got: 1, ...(e.x ? { xs: 1 } : {}), ...(e['@'] ? { src: e['@'] } : {}) }; });
  TT(['{=} (is|are) dealt <n:' + NW1 + '> or more damage by a single source'], e => ({ ev: 'damage', to: e['='], got: 1, amt: { op: '>=', n: t1Num(e.n) } }));
  TT(['<c:combat |noncombat >?damage is dealt to {=}'], e => ({ ev: 'damage', ...t1Cmb(e.c), to: e['='], got: 1 }));
  TT(['damage that would be dealt to {=} is prevented'], e => ({ ev: 'prevented', to: e['='] }));
  // counters
  TT(['{%} puts? {|} on {=}'], e => ({ ev: 'ctr', by: e['%'], c: e['|'], to: e['='] }));
  TT(['{|} (is|are) put on {=}'], e => ({ ev: 'ctr', c: e['|'], to: e['='] }));
  TT(['{|} (is|are) removed from {=}[ while (it\'s|~ is) exiled]', "{|} (is|are) removed from {=}"], (e, s) => ({ ev: 'ctroff', c: e['|'], to: e['='], ...(rx('exiled$').test(s) ? { ex: 1 } : {}) }));
  TT(["{%} removes? {|} from {=}[ while (it's|~ is) exiled]"], (e, s) => ({ ev: 'ctroff', by: e['%'], c: e['|'], to: e['='], ...(rx('exiled$').test(s) ? { ex: 1 } : {}) }));
  TT(['{%} gets? one or more \\{E\\}'], e => ({ ev: 'energy', by: e['%'] }));
  // life
  TT(['{%} gains? life'], e => ({ ev: 'life', by: e['%'], sg: 1 }));
  TT(['{%} loses? life'], e => ({ ev: 'life', by: e['%'], sg: -1 }));
  TT(['{%} gains? or loses? life'], e => ({ ev: 'life', by: e['%'], sg: 0 }));
  TT(['{%} (each )?loses? exactly <n:' + NW1 + '> life'], e => ({ ev: 'life', by: e['%'], sg: -1, amt: { op: '==', n: t1Num(e.n) } }));
  TT(['{%} pays? life'], e => ({ ev: 'paylife', by: e['%'] }));
  TT(['{&} causes {%} to gain life'], e => ({ ev: 'life', by: e['%'], sg: 1, bySp: e['&'] }));
  TT(['a spell or ability {%} controls? causes {%2} to lose exactly <n:' + NW1 + '> life'], e => ({ ev: 'life', by: e['%2'], sg: -1, amt: { op: '==', n: t1Num(e.n) }, cause: e['%'] }));
  // tapping and mana
  TT(['{@} (is|are) tapped for mana'], e => ({ ev: 'mana', by: { p: { p: 'all' } }, o: e['@'] }));
  TT(['{%} taps? {@} for mana'], e => ({ ev: 'mana', by: e['%'], o: e['@'] }));
  TT(['{@} becomes? tapped'], e => ({ ev: 'tap', o: e['@'] }));
  TT(['{@} becomes? tapped to pay a teamwork cost'], e => ({ ev: 'tap', o: e['@'], why: 'teamwork' }));
  TT(['{@} becomes? untapped'], e => ({ ev: 'untap', o: e['@'] }));
  TT(['{%} taps? {@}'], e => ({ ev: 'tap', by: e['%'], o: e['@'] }));
  TT(['{%} untaps? {@}'], e => ({ ev: 'untap', by: e['%'], o: e['@'] }));
  // targets
  TT(['{=} becomes? the target of {~}'], e => ({ ev: 'target', to: e['='], sr: e['~'] }));
  TT(['{%} chooses? one or more targets'], e => ({ ev: 'target', by: e['%'], once: 1 }));
  TT(['{%} commits? a crime'], e => ({ ev: 'kw', k: 'crime', by: e['%'] }));
  // attached, controlled, turned
  TT(['{@} becomes? attached to {@2}'], e => ({ ev: 'attach', o: e['@'], h: e['@2'] }));
  TT(['{@} becomes? unattached[ from {@2}]'], e => ({ ev: 'unattach', o: e['@'], ...(e['@2'] ? { h: e['@2'] } : {}) }));
  TT(['{%} loses? control of {@}'], e => ({ ev: 'control', lose: e['%'], o: e['@'] }));
  TT(['{%} gains? control of {@}[ from {%2}]'], e => ({ ev: 'control', gain: e['%'], o: e['@'], ...(e['%2'] ? { lose: e['%2'] } : {}) }));
  TT(['{@} (is|are) turned face up'], e => ({ ev: 'faceup', o: e['@'] }));
  TT(['{%} turns? {@} face up'], e => ({ ev: 'faceup', o: e['@'], by: e['%'] }));
  TT(['{@} transforms?'], e => ({ ev: 'transform', o: e['@'] }));
  TT(['{@} transforms? into (an? )?{F}'], e => ({ ev: 'transform', o: e['@'], into: e.F }));
  TT(['{@} phases? out'], e => ({ ev: 'phaseout', o: e['@'] }));
  TT(['{@} phases? in'], e => ({ ev: 'phasein', o: e['@'] }));
  // keyword actions of a permanent
  TT(['{@} <k:evolves?|trains?|explores?|exploits? a creature>'], e => ({ ev: 'kw', k: e.k.replace(rx('s?(?: a creature)?$'), ''), o: e['@'] }));
  TT(['{@} <k:exploits?|crews?|saddles?|enlists?|mentors?|explores?> {@2}'], e => ({ ev: 'kw', k: e.k.replace(rx('s$'), ''), o: e['@'], o2: e['@2'] }));
  TT(['{@} becomes? <k:renowned|monstrous|crewed|saddled|plotted|suspected>'], e => ({ ev: 'kw', k: e.k, o: e['@'] }));
  TT(['{@} (is|are) championed with {@2}'], e => ({ ev: 'kw', k: 'champion', o: e['@2'], o2: e['@'] }));
  TT(["(this creature|~)'s echo cost is paid"], () => ({ ev: 'kw', k: 'echo', o: { l: [{ k: 'self' }] } }));
  TT(["(this creature|this enchantment|~)'s cumulative upkeep is paid", "you pay (this creature|this enchantment|~)'s cumulative upkeep"], () => ({ ev: 'kw', k: 'cumPaid', o: { l: [{ k: 'self' }] } }));
  TT(["{%} (doesn't|don't) pay (this creature|this enchantment|~)'s cumulative upkeep"], () => ({ ev: 'kw', k: 'cumNot', o: { l: [{ k: 'self' }] } }));
  // …and of a player
  TT(['{%} exerts? {@}'], e => ({ ev: 'kw', k: 'exert', by: e['%'], o: e['@'] }));
  TT(['{%} foretells? {@}'], e => ({ ev: 'kw', k: 'foretell', by: e['%'] }));
  TT(['{%} <k:investigates?|proliferates?|discovers?|surveils?|forages?|waterbends?|clash|clashes|connives?|manifests? dread|solves? a case|gives? a gift|ventures? into the dungeon|completes? a dungeon|collects? evidence>'], e => ({ ev: 'kw', k: e.k.replace(rx('^(\\S+?)(?:(?<=sh)es|s)?(?= |$)'), '$1').replace(rx('^(?:solve a case)$'), 'solve').replace(rx('^give a gift$'), 'gift').replace(rx('^(?:venture into the dungeon)$'), 'venture').replace(rx('^complete a dungeon$'), 'dungeon').replace(rx('^collect evidence$'), 'evidence').replace(rx('^manifest dread$'), 'dread'), by: e['%'] }));
  TT(['{%} (scry|scries)'], e => ({ ev: 'kw', k: 'scry', by: e['%'] }));
  TT(['you choose to put one or more cards on the bottom of your library while scrying'], () => ({ ev: 'kw', k: 'scryBottom', by: { p: { p: 'you' } } }));
  TT(['the ring tempts {%}'], e => ({ ev: 'kw', k: 'ring', by: e['%'] }));
  TT(['{%} chooses? a creature as (your|their) ring-bearer'], e => ({ ev: 'kw', k: 'bearer', by: e['%'] }));
  TT(['{%} becomes? the monarch'], e => ({ ev: 'kw', k: 'monarch', by: e['%'] }));
  TT(['{%} clash(es)? and wins?', '{%} wins? a clash'], e => ({ ev: 'kw', k: 'clash', by: e['%'], win: 1 }));
  TT(['players finish voting'], () => ({ ev: 'kw', k: 'vote', by: { p: { p: 'all' } } }));
  TT(['{%} shuffles? (your|their) library'], e => ({ ev: 'shuffle', by: e['%'] }));
  TT(['a spell or ability causes a player to shuffle (their|his or her) library'], () => ({ ev: 'shuffle', by: { p: { p: 'all' } }, eff: 1 }));
  TT(['a spell or ability causes its controller to shuffle (their|his or her) library'], () => ({ ev: 'shuffle', by: { p: { p: 'all' } }, eff: 1, own: 1 }));
  TT(['{%} searches? (your|their) library'], e => ({ ev: 'search', by: e['%'] }));
  TT(['{%} loses? the game'], e => ({ ev: 'lose', by: e['%'] }));
  TT(['{%} wins? a coin flip'], e => ({ ev: 'coin', by: e['%'], win: 1 }));
  TT(['{%} loses? a coin flip'], e => ({ ev: 'coin', by: e['%'], win: 0 }));
  TT(['{%} rolls? a die', '{%} rolls? one or more dice'], (e, s) => ({ ev: 'roll', by: e['%'], ...(rx('one or more').test(s) ? { many: 1 } : {}) }));
  TT(['{%} rolls? (your|their) <n:' + T1ORDW + '> die each turn'], e => ({ ev: 'roll', by: e['%'], nth: T1ORD[e.n] }));
  TT(["{%} rolls? a die's highest natural result"], e => ({ ev: 'roll', by: e['%'], top: 1 }));
  TT(['{%} rolls? (a )?(natural )?<n:\\d+>', '{%} rolls? (a )?<n:\\d+> or <n2:\\d+|higher>'], e => ({ ev: 'roll', by: e['%'], v: e.n2 === 'higher' ? { op: '>=', n: +e.n } : { in: [+e.n, ...(e.n2 ? [+e.n2] : [])] } }));
  // triggers about triggers
  TT(['the final chapter ability of {@} <k:triggers|resolves>'], e => ({ ev: e.k === 'triggers' ? 'trigger' : 'resolved', saga: 1, o: e['@'] }));
  TT(["a creature you control attacking causes a triggered ability of that creature to trigger"], () => ({ ev: 'trigger', cz: 'attack', own: 1, o: t1Obj('a creature you control') }));
  TT(["a creature entering under an opponent's control causes a triggered ability of that creature to trigger"], () => ({ ev: 'trigger', cz: 'enter', own: 1, o: t1Obj('a creature an opponent controls') }));
  TT(['a permanent entering causes a triggered ability to trigger'], () => ({ ev: 'trigger', cz: 'enter' }));
  // the turn: "at the beginning of …"
  const T1STEP = { upkeep: 'upkeep', 'draw step': 'draw', 'end step': 'end', 'precombat main phase': 'main', 'first main phase': 'main', 'postcombat main phase': 'main2', 'second main phase': 'main2', 'main phase': 'anymain', combat: 'combat', 'untap step': 'untap', 'end of combat': 'eoc', turn: 'upkeep' };
  const T1SW = "(?:upkeep|draw step|end step|precombat main phase|first main phase|postcombat main phase|second main phase)";
  const T1WHOSE = s => { const l = s.trim().toLowerCase().replace(rx("'s$"), ''); if (l === 'your' || l === 'you') return { p: { p: 'you' } }; if (rx('^each (?:player)?$|^the$|^each$|^every$|^each player$').test(l)) return { p: { p: 'all' } }; if (l === 'each other player' || l === 'each opponent' || l === "an opponent") return { p: { p: 'opps' } }; if (rx("^(?:enchanted|equipped) (?:creature|permanent|land|artifact|enchantment|equipment)'s controller$").test(l)) return { p: { p: 'hostctrl' } }; return t1Who(l); };
  SLOT['*'] = T1WHOSE;
  TT(["the beginning of {*} <s:" + T1SW + ">"], e => ({ ev: 'step', k: T1STEP[e.s], of: e['*'] }));
  TT(["the beginning of the <s:" + T1SW + "> of {*}"], e => ({ ev: 'step', k: T1STEP[e.s], of: e['*'] }));
  TT(["the beginning of each of {*} <s:" + T1SW + ">s"], e => ({ ev: 'step', k: T1STEP[e.s], of: e['*'] }));
  TT(["the beginning of combat on {*} turn"], e => ({ ev: 'step', k: 'combat', of: e['*'] }));
  TT(["the beginning of each combat"], () => ({ ev: 'step', k: 'combat', of: { p: { p: 'all' } } }));
  TT(["end of combat"], () => ({ ev: 'step', k: 'eoc', of: { p: { p: 'all' } } }));
  TT(["end of combat on {*} turn"], e => ({ ev: 'step', k: 'eoc', of: e['*'] }));

  // when it counts: taken off the end, one after another
  const T1Q = [
    [" during your turn$| on your turn$", () => ({ t: 'turn', w: 'you' })], [" during their turn$| during (?:his or her|its controller's) turn$", () => ({ t: 'turn', w: 'their' })], [" during (?:an|each) opponent's turn$", () => ({ t: 'turn', w: 'opps' })],
    [" for the first time during each of your turns$", () => ({ t: 'first', w: 'you' })], [" during each of your turns$", () => ({ t: 'turn', w: 'you' })], [" for the first time each turn$", () => ({ t: 'first' })],
    [" during combat$", () => ({ t: 'phase', l: ['attack', 'block', 'damage'] })], [" during (your|the) declare attackers step$", m => ({ t: 'phase', l: ['attack', 'block'], decl: 1 })], [" during your main phase$", () => ({ t: 'phase', l: ['main1', 'main2'], w: 'you' })],
    [" during your untap step$", () => ({ t: 'untap' })],
    [" while (?:casting a spell with emerge)$", () => ({ t: 'emerge' })], [" while you're activating a craft ability$", () => ({ t: 'craft' })],
    [" while (?:~|this creature|this enchantment|this permanent) is on the battlefield$", () => ({ t: 'nop' })],
    [" while (.+)$", m => { if (rx("^you're the monarch$").test(m[1])) return { t: 'monarch' }; const c = COND(m[1]); return c ? { t: 'if', c } : null; }],
  ];
  const T1BAD = new Set(['ev', 'q']);
  const t1Node = memo(s => { const r = tryRules('t:*', s); return r ? [].concat(r) : null; });
  const t1Ev = memo(s0 => {                                    // one event, or several that share an effect → [nodes]
    const s = s0.trim().replace(rx(' or by (?=an? )'), ' or ').replace(rx('^(you attack enchanted opponent) or a planeswalker they control or when they attack '), '$1 or a planeswalker enchanted opponent controls or when enchanted opponent attacks ').replace(rx("^you're "), 'you are ').replace(rx("^(~|this [a-z]+)'s power is "), "$1's power is "); if (!s || s.length > 300 || rx('\\btarget (?!of\\b)[a-z]').test(s)) return null;      // "when target creature dies this turn" waits for one creature: the effect that chose it has to watch it
    const one = t1Node(s); if (one) return one; if (rx('^[^,]+, [^,]+, (?:[^,]+, )*or [^,]+$').test(s)) { const r = t1Ev(s.replace(rx(', (?:or )?', 'g'), ' or ')); if (r) return r; }                      // "attacks, blocks, or becomes the target of a spell"
   
    for (const [re, fn] of T1Q) { const m = s.match(rx(re)); if (!m) continue; const q = fn(m); if (!q) continue; const r = t1Ev(s.slice(0, m.index)); if (r) return r.map(n => ({ ...n, q: [...(n.q || []), q] })); }
    for (const sep of [', and when ', ', and whenever ', ' and whenever ', ' and when ', ', or ', ' or ', ' and/or ']) for (let i = s.indexOf(sep); i > 0; i = s.indexOf(sep, i + 1)) {
      const a = t1Ev(s.slice(0, i)); if (!a) continue; const right = s.slice(i + sep.length).replace(rx('^(?:when|whenever) '), ''); let b = t1Ev(right);
      if (!b) { const w = s.slice(0, i).split(' '); for (let k = Math.min(w.length - 1, 16); k > 0 && !b; k--) { const subj = w.slice(0, k).join(' '); if (t1Who(subj) || t1Obj(subj)) b = t1Ev(subj + ' ' + right); } }
      if (b) { const F = b.length === 1 && b[0].ev === 'cast' && b[0].sp.from; return [...(F && a.length === 1 && a[0].ev === 'play' && !a[0].sp.from && !rx('\\bfrom\\b').test(s.slice(0, i)) ? [{ ...a[0], sp: { ...a[0].sp, from: F } }] : a), ...b]; }
    }
    return null;
  });
  // a state: "you have 40 or more life", "there are ten or more page counters on ~", "this creature has flying"
  const t1State = memo(s0 => {
    const s = s0.trim(), l = s.toLowerCase(); let m;
    if (rx("^(?:you|they|that player|it|he|she) (?:do|does|don't|can't|doesn't|win|lose|won|lost)\\b|\\bthis way\\b|\\bthis turn\\b").test(l)) return null;
    if ((m = l.match(rx('^(you|an opponent|a player) (?:has|have) no cards in hand$')))) return { c: 't1hand', w: m[1] === 'you' ? 'you' : rx('opp').test(m[1]) ? 'opps' : 'all' };
    if ((m = l.match(rx('^(you|an opponent|a player) (?:has|have) (' + NW1 + ') or (less|more) life$')))) return { c: 't1life', w: m[1] === 'you' ? 'you' : rx('opp').test(m[1]) ? 'opps' : 'all', op: m[3] === 'less' ? '<=' : '>=', n: t1Num(m[2]) };
    if (rx("^a player other than (?:this creature|this permanent|~)'s owner controls it$").test(l)) return { c: 't1own' };
    if ((m = l.match(rx("^(?:there are no lands on the battlefield|no lands are on the battlefield)$")))) return { c: 't1none', f: FILT('land') };
    if ((m = s.match(rx("^(?:there are no|no) (.+?) (?:are )?on the battlefield$")))) { const f = FILT(m[1]); if (f) return { c: 't1none', f }; }
    if (rx("^there are no cards in your graveyard$").test(l)) return { c: 't1gy0' };
    if ((m = s.match(rx("^(an? .+?) has (" + NW1 + ") or more ([a-z0-9+/-]+) counters on it$")))) { const o = t1Obj(m[1]); return o ? { c: 't1ctr', o, kind: m[3].toLowerCase(), n: t1Num(m[2]) } : null; }
    if ((m = l.match(rx("^(~|this [a-z]+) has (?:no|(" + NW1 + ") or (more|fewer|less)) ([a-z0-9+/-]+) counters on (?:it|him|her|them)$")))) return { c: 't1me', kind: m[4], op: !m[2] ? '==' : m[3] === 'more' ? '>=' : '<=', n: m[2] ? t1Num(m[2]) : 0 };
    if ((m = l.match(rx("^there are ([a-z]+|[0-9,]+) or more ([a-z0-9+/-]+) counters on (?:~|this [a-z]+)$")))) { const n = rx('^[0-9]').test(m[1]) ? +m[1].split(',').join('') : t1Num(m[1]); return n ? { c: 't1me', kind: m[2], op: '>=', n } : null; }
    const c = COND(s); return c && ['ctl', 'cnt', 'is', 'cmp', 'cmpP', 'ctr', 'and'].includes(c.c) ? c : null;
  });
  const t1Read = memo(line0 => {
    const line = String(line0).trim(), h = line.match(rx('^(whenever|when|at) ')); if (!h) return null;
    const body = line.slice(h[0].length), cut = []; let q = 0; for (let i = 0; i < body.length && cut.length < 8; i++) { if (body[i] === '"') q ^= 1; if (body[i] === ',' && body[i + 1] === ' ' && !q) cut.push(i); }
    for (const i of cut.slice().reverse()) {
      if (i > 300) continue; if (rx('^(?:and\\/or|and|or) |^[^,. ]+(?: [^,. ]+){0,2}, (?:[^,.]{1,40}, )*(?:and\\/or|or) [^,.]{1,40}, ').test(body.slice(i + 2))) continue; const s = body.slice(0, i); if (rx(', [^, ]+$').test(s) && rx('^(?:[^, ]+, )*and ').test(body.slice(i + 2))) continue; const l = t1Ev(s.replace(rx("^[A-Z](?=[a-z]* )", ''), ch => ch)); if (!l) continue;
      const eff = body.slice(i + 2).trim().replace(rx('\\bthat attacking player\\b', 'g'), 'the attacking player'), tn = eff.match(rx("^if it's (not )?(?:their|that player's) turn, ")); if (tn) return { l: l.map(n => ({ ...n, q: [...(n.q || []), { t: 'theirs', not: !!tn[1] }] })), eff: eff.slice(tn[0].length), head: s, w: h[1].toLowerCase() };
      return { l, eff, head: s, w: h[1].toLowerCase() };
    }
    if (h[1].toLowerCase() !== 'at' && cut.length) for (const i of cut.slice(0, 3)) { const c = t1State(body.slice(0, i)); if (c) return { l: [{ ev: 'state', c }], eff: body.slice(i + 2).trim(), head: body.slice(0, i), w: h[1].toLowerCase() }; }
    return null;
  });
