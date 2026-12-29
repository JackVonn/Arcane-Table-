
/* ====================== The general reader ("OX") ======================
   parseSentence() knows whole sentences. This part reads the text those sentences don't cover: it takes a sentence apart
   into a verb and phrases (which objects, which players, how many, under which condition, for how long) and carries the
   parts out one after another, remembering what each part spoke of ("that card", "those creatures", "the rest", "this way").
   effectProgram() turns to it only for a text it can't read in full, so nothing that was read before is read differently.
   What the parts do (damage, counters, tokens, control…) is done by the same steps of runProgram0 as everywhere else.
   Patterns are kept as strings, not as regex literals: staticReaders() and trigWatched() look for regex literals in the page
   to find out which lasting abilities and triggers the game follows, and these patterns say nothing about that. */
const OX = (() => {
  const RX = { i: new Map(), g: new Map(), '': new Map() }, rx = (s, f) => { const m = RX[f == null ? 'i' : f]; let r = m.get(s); if (!r) m.set(s, r = new RegExp(s, f === 'g' ? 'gi' : f == null ? 'i' : f)); r.lastIndex = 0; return r; };
  const memo = fn => { const m = new Map(); return s => { if (m.has(s)) return m.get(s); m.set(s, null); let v = null; v = fn(s); m.set(s, v); return v; }; };
  const NUMW = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, twenty: 20, thirty: 30, 'ninety-nine': 99 };
  const NW1 = '(?:a|an|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|twenty|thirty|ninety-nine|x|\\d+)';
  const num1 = w => { w = String(w).toLowerCase(); return w === 'x' ? { q: 'x' } : NUMW[w] != null ? NUMW[w] : /^\d+$/.test(w) ? +w : null; };
  const COLW = { white: 'W', blue: 'U', black: 'B', red: 'R', green: 'G' };
  const TY = ['creature', 'artifact', 'enchantment', 'land', 'planeswalker', 'battle', 'instant', 'sorcery', 'kindred'];
  const ADJW = ['attacking', 'blocking', 'tapped', 'untapped', 'legendary', 'basic', 'snow', 'multicolored', 'monocolored', 'colorless', 'historic', 'modified', 'goaded', 'commander', 'face-down', 'face-up', 'token', 'suspected', 'saddled', 'unblocked', 'blocked', 'equipped', 'enchanted', 'outlaw', 'permanent', 'colored', 'prepared', 'party'];
  const KWX = ['cycling', 'flashback', 'morph', 'disguise', 'suspend', 'foretell', 'madness', 'adventure', 'kicker', 'equip', 'crew', 'mutate', 'ninjutsu', 'plot', 'escape', 'unearth', 'bestow', 'enchant', 'reconfigure', 'changeling', 'landwalk', 'islandwalk', 'swampwalk', 'forestwalk', 'mountainwalk', 'plainswalk', 'infect', 'toxic', 'banding', 'shadow', 'horsemanship', 'exalted', 'undying', 'persist', 'convoke', 'delve', 'cascade', 'storm', 'annihilator', 'soulbond', 'dredge', 'phasing', 'wither', 'prowess', 'ward', 'skulk'];
  const isKw = k => KEYWORDS.includes(k) || KWX.includes(k);

  /* ----- a kind of thing: "nonland permanent", "Elf or Warrior creature card", "noncreature, nonland card" -----
     → { alts: [[req, …], …], card, spell } or null. req = { k: 'type'|'sub'|'adj'|'col', v, not } */
  const oneWord = (w0, first) => {
    const w = w0.toLowerCase(), sg = w.replace(rx('ies$'), 'y').replace(rx('(ch|sh|x)es$'), '$1').replace(rx('s$'), '');
    if (w === 'permanent' || w === 'permanents') return { k: 'perm' };
    if (w === 'card' || w === 'cards') return { k: 'card' };
    if (w === 'spell' || w === 'spells') return { k: 'spell' };
    if (w === 'token' || w === 'tokens') return { k: 'adj', v: 'token' };
    if (w === 'commander' || w === 'commanders') return { k: 'adj', v: 'commander' };
    if (w === 'source' || w === 'sources') return { k: 'perm', src: 1 };
    if (w === 'sorceries') return { k: 'type', v: 'sorcery' };
    if (TY.includes(w)) return { k: 'type', v: w };
    if (TY.includes(sg)) return { k: 'type', v: sg };
    if (COLW[w]) return { k: 'col', v: COLW[w] };
    if (w === 'outlaws') return { k: 'adj', v: 'outlaw' };
    if (ADJW.includes(w)) return { k: 'adj', v: w };
    let m;
    if ((m = w.match(rx('^non-?(.+)$')))) { if (m[1] === 'token') return { k: 'adj', v: 'token', not: 1 }; const r = oneWord(rx('^non-?[A-Z]', '').test(w0) ? w0.replace(rx('^non-?'), '') : m[1]); return r ? { ...r, not: 1 } : null; }
    if (rx("^[A-Z][A-Za-z'-]+$", '').test(w0) && !first) return { k: 'sub', v: w0 };
    if (rx("^[A-Z][A-Za-z'-]+$", '').test(w0) && (subWord(w) || subWord(sg))) return { k: 'sub', v: w0 };
    if (subWord(w)) return { k: 'sub', v: w0[0].toUpperCase() + w0.slice(1) };
    return null;
  };
  const isNoun = r => !r.not && (r.k === 'type' || r.k === 'sub' || r.k === 'perm' || r.k === 'card' || r.k === 'spell' || (r.k === 'adj' && (r.v === 'token' || r.v === 'commander' || r.v === 'permanent' || r.v === 'outlaw')));
  const head = memo(str => {
    const s = str.trim().replace(rx('^(?:target|other|the) '), ''); if (!s) return null;
    const toks = s.match(rx('[^\\s,]+|,', 'g')) || [], segs = [[]]; let bad = false; const seps = [];
    toks.forEach((w, i) => {
      if (w === ',' || rx('^(?:or|and|and/or|nor)$').test(w)) { if (segs[segs.length - 1].length) { segs.push([]); seps.push(w); } else if (seps.length) seps[seps.length - 1] = w; return; }
      const r = oneWord(w, false); if (!r) bad = true; else segs[segs.length - 1].push(r);
    });
    if (bad || !segs[segs.length - 1].length) return null;
    const last = segs[segs.length - 1], out = { alts: [], card: false, spell: false };
    const isC = segs.some(g => g.some(r => r.k === 'card')), isS = segs.some(g => g.some(r => r.k === 'spell'));
    out.card = isC; out.spell = isS;
    if (isS && segs.length > 1 && segs.some(g => g.some(r => r.k === 'perm' || (r.k === 'type' && !['instant', 'sorcery'].includes(r.v))) && !g.some(r => r.k === 'spell')) && segs[0].some(r => r.k === 'spell')) out.mixed = 1;      // "spell or permanent"
    if (segs.length > 1 && segs.every((g, i) => i === segs.length - 1 || g.every(r => r.not)) && !seps.includes('or')) { out.alts = [segs.flat().filter(r => r.k !== 'card')]; return out; }
    const lastN = last.filter(isNoun), lastExtra = isC ? [] : [];
    const st = segs[0].filter(r => (r.k === 'adj' && ['tapped', 'untapped', 'attacking', 'blocking', 'face-down'].includes(r.v)) || (r.k === 'adj' && r.v === 'token' && r.not));
    segs.forEach((g, i) => {
      let q = g.filter(r => r.k !== 'card');
      if (i < segs.length - 1 && !g.some(isNoun)) q = [...q, ...lastN.filter(r => r.k !== 'card')];
      if (i > 0 && st.length && segs[0].some(isNoun) && !g.some(r => r.k === 'adj')) q = [...q, ...st];
      out.alts.push(q);
    });
    return out;
  });

  /* ----- players ----- "you", "target opponent", "each player", "that player", "its controller", "each opponent who controls an artifact" */
  let XT = () => null;                                         // the rules further down, tried when these readers have no answer
  const PP = memo(s0 => PP0(s0) || XT('p:*', s0.trim()) || null), PP0 = s0 => {
    const s = s0.trim().toLowerCase(); let m;
    if (s === 'you' || s === 'yourself') return { p: 'you' };
    if (rx('^(?:they|them|that player|that opponent|the player|that person|themselves|those players|those opponents|each of those (?:players|opponents)|each of them|both players)$').test(s)) return { p: rx('those|each|both').test(s) ? 'those' : 'that' };
    if (rx('^each player$|^all players$|^players$|^every player$').test(s)) return { p: 'all' };
    if (rx('^(?:each opponent|your opponents|each of your opponents|all opponents|all of your opponents|opponents|each of your other opponents)$').test(s)) return { p: 'opps' };
    if (rx('^(?:each other player|all other players|the other players)$').test(s)) return { p: 'others' };
    if (rx('^(?:each other opponent|your other opponents)$').test(s)) return { p: 'oppsBut' };
    if (rx('^(?:defending player|the defending player)$').test(s)) return { p: 'def' };
    if (rx('^(?:attacking player|the attacking player|the active player)$').test(s)) return { p: 'active' };
    if (rx('^the chosen player$|^the chosen opponent$').test(s)) return { p: 'chosen' };
    if (rx('^enchanted (?:player|opponent)$').test(s)) return { p: 'ench' };
    if (rx('^(?:an opponent|an opponent of your choice|one of your opponents|another player|a player|a player of your choice|any opponent|one opponent)$').test(s)) return { p: 'one', opp: !rx('^a player').test(s), any: rx('^any').test(s) ? 1 : 0 };
    if (rx('^any player$').test(s)) return { p: 'one', opp: false, any: 1 };
    if (rx('^an opponent (?:chosen )?at random$|^a randomly chosen opponent$').test(s)) return { p: 'one', opp: true, rand: 1 };
    if (rx('^a player (?:chosen )?at random$|^a randomly chosen player$').test(s)) return { p: 'one', opp: false, rand: 1 };
    if (rx("^(?:its|their|that creature's|that permanent's|that land's|that spell's|that artifact's|that card's|that token's|that planeswalker's|that ability's|that enchantment's|the creature's|the permanent's|the token's|that source's|the spell's|the card's|the source's|those creatures'|those permanents') controllers?$").test(s)) return { p: 'ctrl' };
    if (rx("^(?:its|their|that creature's|that permanent's|that card's|that spell's|the card's|the exiled card's|that land's) owners?$").test(s)) return { p: 'own' };
    if (rx("^(?:~'s|this creature's|this permanent's|this artifact's|this enchantment's) controller$").test(s)) return { p: 'selfctrl' };
    if (rx("^~'s owner$").test(s)) return { p: 'selfown' };
    if (rx("^enchanted (?:creature|permanent|land|artifact)'s controller$|^equipped creature's controller$").test(s)) return { p: 'hostctrl' };
    if ((m = s.match(rx("^the player to your (left|right)$")))) return { p: m[1] };
    if (rx('^the monarch$').test(s)) return { p: 'monarch' };
    if ((m = s.match(rx('^you and (.+)$')))) { const a = PP(m[1]); return a ? { p: 'list', list: [{ p: 'you' }, a] } : null; }
    if ((m = s.match(rx('^(.+?) and you$')))) { const a = PP(m[1]); return a ? { p: 'list', list: [a, { p: 'you' }] } : null; }
    if ((m = s.match(rx('^(up to one |up to two |up to three |any number of |two |three |one or two |another |each of any number of |each of two |up to x |x |up to one other )?(other )?target (player|opponent)s?( other than you)?$')))) {
      const c = (m[1] || '').trim(), t = { p: 'target', opp: m[3] === 'opponent', other: !!(m[2] || rx('other').test(c)) };
      if (m[4]) t.opp = true;
      const w = c.replace(rx('^each of '), '');
      if (w === 'any number of') { t.lo = 0; t.hi = 8; } else if (rx('^up to one').test(w)) { t.lo = 0; t.hi = 1; } else if (w === 'up to two') { t.lo = 0; t.hi = 2; } else if (w === 'up to three') { t.lo = 0; t.hi = 3; } else if (w === 'two') { t.lo = 2; t.hi = 2; } else if (w === 'three') { t.lo = 3; t.hi = 3; } else if (w === 'one or two') { t.lo = 1; t.hi = 2; } else if (w === 'up to x') { t.lo = 0; t.hi = 8; t.x = 1; } else if (w === 'x') { t.lo = 8; t.hi = 8; t.x = 1; } else { t.lo = 1; t.hi = 1; }
      return t;
    }
    if ((m = s0.trim().match(rx('^(each player|each opponent|each other player|an opponent|a player|target player|target opponent|any opponent) (who|with|whose) (.+)$')))) {
      const b = PP(m[1]), who = m[2].toLowerCase(); if (!b) return null;
      const t = m[3], c = COND(who === 'who' ? 'they ' + t.replace(rx("^(controls|has|had|lost|gained|cast|drew|discarded|sacrificed|didn't|doesn't|does|did|can't|attacked|searched|chose|was|were|played|is|isn't|owns|put|revealed)\\b"), v => ({ controls: 'control', has: 'have', is: 'are', "isn't": "aren't", was: 'were', "doesn't": "don't", does: 'do', owns: 'own' })[v.toLowerCase()] || v) : who === 'with' ? 'they have ' + t : 'their ' + t);
      return c ? { ...b, if: c } : null;
    }
    return null;
  };
  // whose: "your", "their", "that player's", "target player's", "each player's", "its owner's", "an opponent's"
  const POSS = memo(s0 => {
    const s = s0.trim().toLowerCase(); let m;
    if (s === 'your') return { p: 'you' };
    if (s === 'their' || s === "that player's" || s === "that opponent's" || s === 'his or her') return { p: 'that' };
    if (s === "its owner's" || s === "their owner's" || s === "their owners'" || s === "that card's owner's" || s === "the owner's" || s === "owner's" || s === "their owner's'") return { p: 'ownx' };
    if (s === "its controller's" || s === "their controller's" || s === "that creature's controller's" || s === "that spell's controller's") return { p: 'ctrl' };
    if (s === "each player's" || s === 'all' || s === "all players'" || s === 'each' || s === 'any' || s === 'a' || s === 'graveyards') return { p: 'all' };
    if (s === "each opponent's" || s === "your opponents'" || s === "all opponents'" || s === "an opponent's" || s === "each of your opponents'") return { p: 'opps', any: s === "an opponent's" ? 1 : 0 };
    if (s === "a player's" || s === 'a single' || s === "any player's") return { p: 'all', single: s === 'a single' ? 1 : 0 };
    if ((m = s.match(rx("^(.+?)'s?$")))) return PP(m[1]) || PP(m[1] + 's');
    return null;
  });

  /* ----- amounts ----- a number, or { q: … } worked out as the effect is carried out */
  const NUM = memo(s0 => {                                     // where a plain amount stands: "three", "X", "that many", "twice that many"
    const s = s0.trim().toLowerCase(); let m;
    const n = num1(s); if (n != null) return n;
    if (rx('^(?:that many|that much|the same number of|as many|an equal number of|that number of)$').test(s)) return { q: 'that' };
    if ((m = s.match(rx('^(twice|double|three times|four times|five times|ten times) (.+)$')))) { const a = NUM(m[2].trim()) ; return a == null ? null : { q: 'mul', a, k: { twice: 2, double: 2, 'three times': 3, 'four times': 4, 'five times': 5, 'ten times': 10 }[m[1]] }; }
    if ((m = s.match(rx('^(.+?) (plus|minus) (.+)$')))) { const a = NUM(m[1]), b = NUM(m[3]) != null ? NUM(m[3]) : QTY(m[3]); return a == null || b == null ? null : { q: m[2] === 'plus' ? 'add' : 'sub', a, b }; }
    if ((m = s.match(rx('^half (that many|that much|x)(?:,? rounded (up|down))?$')))) return { q: 'half', a: NUM(m[1]), up: m[2] === 'up' };
    if ((m = s.match(rx('^(\\d+)x$')))) return { q: 'mul', a: { q: 'x' }, k: +m[1] };
    return null;
  });
  const STAT = { power: 'pw', toughness: 'th', 'mana value': 'mv', loyalty: 'loy' };
  const QTY = memo(s0 => QTY0(s0) ?? XT('q:*', s0.trim().replace(rx('\\.$'), '')) ?? null), QTY0 = s0 => {
    let s = s0.trim().replace(rx('\\.$'), ''), m; const n = NUM(s); if (n != null) return n;
    const l = s.toLowerCase();
    if ((m = s.match(rx('^(twice|double|three times|four times|five times|half) (.+?)(?:,? rounded (up|down))?$')))) { const a = QTY(m[2]); if (a == null) return null; const w = m[1].toLowerCase(); return w === 'half' ? { q: 'half', a, up: (m[3] || '').toLowerCase() === 'up' } : { q: 'mul', a, k: { twice: 2, double: 2, 'three times': 3, 'four times': 4, 'five times': 5 }[w] }; }
    if ((m = s.match(rx('^(' + NW1 + ') plus (.+)$')))) { const b = QTY(m[2]); return b == null ? null : { q: 'add', a: num1(m[1]), b }; }
    if ((m = s.match(rx('^(' + NW1 + ') minus (.+)$')))) { const b = QTY(m[2]); return b == null ? null : { q: 'sub', a: num1(m[1]), b }; }
    if ((m = s.match(rx('^(?:the )?(?:result|difference|total)$')))) return { q: rx('result').test(s) ? 'roll' : 'diff' };
    if (rx('^the (?:amount of |total )?(?:excess |total )?(?:non)?(?:combat )?damage (?:already )?(?:dealt|prevented)(?: to (?:that creature|it|that player|those creatures))? this way$|^the damage dealt(?: this way)?$|^the amount of damage dealt(?: to it)?$|^that damage$').test(l)) return { q: rx('excess').test(l) ? 'excess' : rx('prevented').test(l) ? 'prevd' : 'dealt' };
    if (rx('^the (?:amount of |total )?(?:amount of )?(?:life|total life) (?:lost|you lost|they lost|that player lost|your opponents lost) this way$').test(l)) return { q: 'lost' };
    if (rx('^the (?:amount of )?life (?:gained|you gained|they gained) this way$').test(l)) return { q: 'gained' };
    if ((m = l.match(rx('^the (?:amount of |total )?life (you|they|that player|your opponents|target opponent)(?:\'ve|\'s| have| has)? (lost|gained) this turn$')))) { const w = m[1] === 'your opponents' ? { p: 'opps' } : PP(m[1]); return { q: m[2] === 'lost' ? 'lostT' : 'gainT', who: w }; }
    if (rx('^the chosen number$|^that number$|^the number chosen(?: this way)?$|^the noted number$').test(l)) return { q: 'chosenN' };
    if (rx('^the (?:amount of )?mana spent to cast (?:it|~|this spell|that spell)$').test(l)) return { q: 'spent', self: !rx('that spell').test(l) };
    if ((m = s.match(rx("^(.+?) life total$")))) { const w = POSS(m[1]); if (w) return { q: 'life', who: w }; }
    if ((m = s.match(rx("^the (highest|lowest|greatest) life total among (all players|your opponents|players)$")))) return { q: 'lifeX', hi: !rx('low').test(m[1]), who: rx('opp').test(m[2]) ? { p: 'opps' } : { p: 'all' } };
    if ((m = s.match(rx("^the (greatest|highest|least|lowest|total|combined) (power|toughness|mana value)s? (?:among|of) (.+)$")))) { const o = NP(m[3]) || NP('all ' + m[3]); return o ? { q: 'agg', how: rx('total|combined').test(m[1]) ? 'sum' : rx('least|lowest').test(m[1]) ? 'min' : 'max', st: STAT[m[2].toLowerCase()], o: toAll(o) } : null; }
    if ((m = s.match(rx("^the (?:total|combined) power and toughness of (.+)$")))) return null;
    if ((m = s.match(rx("^(its|~'s|this creature's|this permanent's|this card's) (power|toughness|mana value)( as it last existed on the battlefield)?$")))) return { q: 'stat', st: STAT[m[2].toLowerCase()], o: rx('^its$').test(m[1]) ? { q: 'it' } : { q: 'self' } };
    if ((m = s.match(rx("^the (power|toughness|mana value) of (.+)$")))) { const o = NP(m[2]); return o ? { q: 'stat', st: STAT[m[1].toLowerCase()], o } : null; }
    if ((m = s.match(rx("^(.+?)'s? (power|toughness|mana value|loyalty)$")))) { const o = NP(m[1]) || NP(m[1] + 's'); return o && !rx("^(?:its|their)$").test(m[1]) ? { q: 'stat', st: STAT[m[2].toLowerCase()], o } : null; }
    if ((m = s.match(rx("^the (?:total )?number of (?:([a-z0-9+/-]+) )?counters (?:on|among) (.+)$")))) { const o = NP(m[2]); return o ? { q: 'ctrs', kind: (m[1] || '').toLowerCase(), o: toAll(o) } : null; }
    if ((m = s.match(rx("^the number of (?:([a-z0-9+/-]+) )?counters (?:removed|put on (?:it|them)) this way$")))) return { q: 'rem' };
    if ((m = s.match(rx("^the number of colors (?:of|among) (.+)$")))) { const o = NP(m[1]); return o ? { q: 'colors', o: toAll(o) } : null; }
    if ((m = s.match(rx("^the number of colors (?:that )?(.+?) (?:is|are|was|were)$")))) { const o = NP(m[1]); return o ? { q: 'colors', o: toAll(o) } : null; }
    if ((m = s.match(rx("^the number of (?:different )?(card types|mana values|names|powers|creature types|basic land types) (?:among|shared among) (.+)$")))) { const o = NP(m[2]); if (o) return { q: 'distinct', of: m[1].toLowerCase(), o: toAll(o) }; }
    if ((m = s.match(rx("^the number of cards in (.+?) (hands?|library|libraries|graveyards?)$")))) { const w = POSS(m[1]); if (w) return { q: 'cards', who: w, z: rx('hand').test(m[2]) ? 'hand' : rx('lib').test(m[2]) ? 'library' : 'graveyard' }; }
    if ((m = s.match(rx("^the (greatest|highest|total) number of cards in (all hands|a player's hand|an opponent's hand|their hands)$")))) return { q: 'handX', opp: rx('opponent').test(m[2]), sum: rx('total').test(m[1]) };
    if ((m = s.match(rx("^the greatest number of (.+?) (?:controlled by (?:a|one) (player|opponent)|(a player|an opponent) controls)$")))) { const f = FILT(m[1]); return f ? { q: 'maxCtl', f, opp: rx('opp').test(m[2] || m[3]) } : null; }
    if ((m = s.match(rx("^the greatest number of cards (?:a player|an opponent|any player) discarded this way$")))) return { q: 'maxWay', v: 'discarded' };
    if ((m = s.match(rx("^the number of (?:cards|times) (.+?) (?:has |have |'ve )?(drawn|cast|discarded) this turn$")))) { const w = PP(m[1]); if (w && m[2] === 'drawn') return { q: 'drawnT', who: w }; }
    if ((m = s.match(rx("^the number of (players|opponents) who (.+)$")))) { const w = PP((m[1].toLowerCase() === 'players' ? 'each player' : 'each opponent') + ' who ' + m[2]); if (w) return { q: 'npl', who: w }; }
    if (rx('^the number of (?:players|opponents)(?: in the game| you have)?$').test(l)) return { q: 'npl', who: rx('opp').test(l) ? { p: 'opps' } : { p: 'all' } };
    if ((m = s.match(rx("^the number of (.+?) votes(?: cast)?$|^the number of votes (.+?) received$")))) return { q: 'votes', w: (m[1] || m[2]).toLowerCase() };
    if ((m = s.match(rx("^the (?:total )?number of (.+)$")))) {
      const o = NP(m[1]) || NP('all ' + m[1]); if (o) return { q: 'count', o: toAll(o) };
      if (countPhrase(m[1], 0, null, true) != null) return { q: 'eng', t: s };
    }
    if (amountOf(s, 0, null, null, true) != null) return { q: 'eng', t: s };
    return null;
  };
  const toAll = o => o.q === 'choose' ? { ...o, q: 'all' } : o;

  /* ----- the words after a noun ----- each is taken off the end of the phrase and becomes one test */
  const CMPQ = s => QTY(s);
  const SUF = [
    ["(?:that )?(?:you (?:both )?own and control|you control and own)$", () => [{ m: 'ctrl', w: { p: 'you' } }, { m: 'own', w: { p: 'you' } }]],
    ["(?:that )?you own but don't control$", () => [{ m: 'ctrl', w: { p: 'you' }, not: 1 }, { m: 'own', w: { p: 'you' } }]],
    ["(?:that )?you control but don't own$", () => [{ m: 'ctrl', w: { p: 'you' } }, { m: 'own', w: { p: 'you' }, not: 1 }]],
    ["(?:that )?you don't own$", () => [{ m: 'own', w: { p: 'you' }, not: 1 }]],
    ["(?:that )?(you|they|that player|target player|target opponent|defending player|an opponent|your opponents|each player|each opponent|a player|enchanted player|the chosen player|its controller|that creature's controller|another player|that opponent|the monarch|other players|each other player|another target player|any opponent|that permanent's controller|that land's controller|any player|the attacking player) controls?$", m => { const w = m[1].toLowerCase(), p = w === 'an opponent' || w === 'your opponents' || w === 'each opponent' || w === 'any opponent' ? { p: 'opps' } : w === 'each player' || w === 'a player' || w === 'any player' ? { p: 'all' } : w === 'another player' || w === 'other players' || w === 'each other player' ? { p: 'others' } : PP(w); return p ? [{ m: 'ctrl', w: p }] : null; }],
    ["you don't control$", () => [{ m: 'ctrl', w: { p: 'opps' } }]],
    ["(?:that )?(?:that player|they) don't control$", () => [{ m: 'ctrl', w: { p: 'that' }, not: 1 }]],
    ["(?:that )?(you|they|that player|an opponent|your opponents|target player|target opponent|each player) owns?$", m => { const w = m[1].toLowerCase(), p = rx('opponents?$').test(w) && !rx('target').test(w) ? { p: 'opps' } : PP(w); return p ? [{ m: 'own', w: p }] : null; }],
    ["(?:that's |that are )?(?:from|in) (?:the )?(exile|the command zone)$", m => [{ m: 'zone', z: rx('command').test(m[1]) ? 'command' : 'exile' }]],
    ["(?:that's |that are )?on the battlefield$", () => [{ m: 'zone', z: 'battlefield' }]],
    ["(?:from|in|of) (your|their|his or her|a|all|any|an opponent's|your opponents'|each opponent's|target player's|target opponent's|that player's|each player's|a single|defending player's|its owner's|its controller's|any player's|the chosen player's|enchanted player's|all players'|each|that opponent's) (graveyard|graveyards|hand|hands|library|libraries)$", m => { const w = POSS(m[1]); return w ? [{ m: 'zone', z: rx('grave').test(m[2]) ? 'graveyard' : rx('hand').test(m[2]) ? 'hand' : 'library', w }] : null; }],
    ["(?:from|in) graveyards$", () => [{ m: 'zone', z: 'graveyard', w: { p: 'all' } }]],
    ["(?:exiled with|exiled by) (?:~|this [a-z]+)$", () => [{ m: 'held' }]],
    ["(?:that (?:was|were) )?(exiled|destroyed|sacrificed|discarded|milled|revealed|returned|chosen|created|tapped|countered|drawn|untapped|copied|put into (?:a|your|their) graveyard|put onto the battlefield|returned to (?:your|their) hand|returned to its owner's hand|put into (?:your|their) hand|dealt damage|goaded|searched for|found|moved|phased out)(?: from (?:their|your|a|that player's) (?:hand|graveyard|library))? this way$", m => [{ m: 'way', v: m[1].toLowerCase() }]],
    ["with (power|toughness|mana value) (" + NW1 + ") or (less|greater|more|fewer)$", m => [{ m: 'cmp', st: STAT[m[1].toLowerCase()], op: rx('less|fewer').test(m[3]) ? '<=' : '>=', n: num1(m[2]) }]],
    ["with (power|toughness|mana value) (" + NW1 + ")$", m => [{ m: 'cmp', st: STAT[m[1].toLowerCase()], op: '==', n: num1(m[2]) }]],
    ["with (power|toughness|mana value) (?:equal to or less than|less than or equal to|no greater than) (.+)$", m => { const n = CMPQ(m[2]); return n != null ? [{ m: 'cmp', st: STAT[m[1].toLowerCase()], op: '<=', n }] : null; }],
    ["with (power|toughness|mana value) (?:equal to or greater than|greater than or equal to) (.+)$", m => { const n = CMPQ(m[2]); return n != null ? [{ m: 'cmp', st: STAT[m[1].toLowerCase()], op: '>=', n }] : null; }],
    ["with (power|toughness|mana value) less than (.+)$", m => { const n = CMPQ(m[2]); return n != null ? [{ m: 'cmp', st: STAT[m[1].toLowerCase()], op: '<', n }] : null; }],
    ["with (power|toughness|mana value) greater than (.+)$", m => { const n = CMPQ(m[2]); return n != null ? [{ m: 'cmp', st: STAT[m[1].toLowerCase()], op: '>', n }] : null; }],
    ["with (power|toughness|mana value) equal to (.+)$", m => { const n = CMPQ(m[2]); return n != null ? [{ m: 'cmp', st: STAT[m[1].toLowerCase()], op: '==', n }] : null; }],
    ["with (lesser|greater) (power|toughness|mana value)$", m => [{ m: 'cmp', st: STAT[m[2].toLowerCase()], op: m[1].toLowerCase() === 'lesser' ? '<' : '>', n: { q: 'stat', st: STAT[m[2].toLowerCase()], o: { q: 'it' } } }]],
    ["with power greater than (?:its|their) (?:base power|toughness)$", () => [{ m: 'fact', f: 'pwOver' }]],
    ["with the same mana value(?: as (.+))?$", m => { const o = NP(m[1] || 'it'); return o ? [{ m: 'cmp', st: 'mv', op: '==', n: { q: 'stat', st: 'mv', o } }] : null; }],
    ["with (?:an )?(odd|even) mana value(?: \\(zero is even\\))?$|^with mana value that's (odd|even)$", m => [{ m: 'parity', odd: rx('odd').test(m[0]) }]],
    ["with the (greatest|highest|least|lowest) (power|toughness|mana value)(?: (?:among|or tied for the (?:greatest|highest|least|lowest) (?:power|toughness|mana value)(?: among)?) ?(.*))?$", m => [{ m: 'best', st: STAT[m[2].toLowerCase()], min: rx('least|lowest').test(m[1]), among: m[3] ? (FILT(m[3]) || undefined) : null }]],
    ["with total (mana value|power|toughness) (" + NW1 + ") or (less|greater)$", m => [{ m: 'total', st: STAT[m[1].toLowerCase()], op: rx('less').test(m[3]) ? '<=' : '>=', n: num1(m[2]) }]],
    ["with total (mana value|power) (?:less than or equal to|equal to or less than|no greater than) (.+)$", m => { const n = CMPQ(m[2]); return n != null ? [{ m: 'total', st: STAT[m[1].toLowerCase()], op: '<=', n }] : null; }],
    ["(?:with different names|with different mana values|with different powers|that have different names|each with a different name|that don't share a (?:land|creature|card) type)$", m => [{ m: 'diff', of: rx('mana').test(m[0]) ? 'mv' : rx('power').test(m[0]) ? 'pw' : rx('type').test(m[0]) ? 'type' : 'name' }]],
    ["(?:with the same name|that share a name)$", () => [{ m: 'same', of: 'name' }]],
    ["(?:that share a creature type|that share a land type|that share a card type)$", m => [{ m: 'same', of: 'type' }]],
    ["with the same name as (.+)$", m => { const o = NP(m[1]); return o ? [{ m: 'nameOf', o }] : null; }],
    ["(?:with|that has|that have) that name$|^with the chosen name$|^with the noted name$|^with the chosen name$", () => [{ m: 'nameC' }]],
    ["with the chosen name$", () => [{ m: 'nameC' }]],
    ["not named (.+)$", m => [{ m: 'name', v: m[1], not: 1 }]],
    ["named (.+)$", m => [{ m: 'name', v: m[1] }]],
    ["with a different name than (.+)$", m => { const o = NP(m[1]); return o ? [{ m: 'nameOf', o, not: 1 }] : null; }],
    ["with (?:one or more |an? |" + NW1 + " or more )?(?:([a-z0-9+/-]+) )?counters? on (?:it|them)$", m => { const k = (m[1] || '').toLowerCase(), n = m[0].match(rx('^with (' + NW1 + ') or more ')); return [{ m: 'ctr', kind: k === 'no' ? '' : k, not: k === 'no' ? 1 : 0, n: n ? num1(n[1]) : 1 }]; }],
    ["with no ([a-z0-9+/-]+ )?counters on (?:it|them)$", m => [{ m: 'ctr', kind: (m[1] || '').trim().toLowerCase(), not: 1, n: 1 }]],
    ["(with|without|that has|that have|that doesn't have|that don't have) ((?:first strike|double strike|[a-z]+)(?:(?:,| or|, or| and) (?:first strike|double strike|[a-z]+))*)$", m => { const ks = m[2].toLowerCase().split(rx(',\\s*(?:or |and )?| or | and ')).map(t => t.trim()).filter(Boolean); return ks.length && ks.every(isKw) ? [{ m: 'kw', ks, not: rx("without|n't").test(m[1]) ? 1 : 0, all: rx(' and ').test(m[2]) ? 1 : 0 }] : null; }],
    ["with a (cycling|flashback|suspend|foretell|activated|triggered|mana|kicker|morph|disguise|madness)(?: ability| cost)$", m => [{ m: 'kw', ks: [m[1].toLowerCase()], not: 0 }]],
    ["with (?:one or more|a|an) (?:activated |mana |triggered )?abilit(?:y|ies)$|^with no abilities$", m => [{ m: 'fact', f: rx('no abil').test(m[0]) ? 'noabil' : rx('mana').test(m[0]) ? 'manaab' : rx('activated').test(m[0]) ? 'actab' : 'abil' }]],
    ["with (?:\\{([wubrgcx])\\}) in (?:its|their) mana costs?$", m => [{ m: 'pip', v: m[1].toUpperCase() }]],
    ["with a basic land type$|^with basic land types$", () => [{ m: 'fact', f: 'basicType' }]],
    ["that(?:'s| is| are| was| were) ((?:not |n't )?)(?:both )?(?:an? )?(attacking|blocking|tapped|untapped|legendary|enchanted|equipped|modified|colorless|multicolored|monocolored|white|blue|black|red|green|suspected|goaded|face down|historic|saddled)$", m => [{ m: 'is', f: { alts: [[COLW[m[2].toLowerCase()] ? { k: 'col', v: COLW[m[2].toLowerCase()] } : { k: 'adj', v: m[2].toLowerCase().replace('face down', 'face-down') }]] }, not: m[1].trim() ? 1 : 0 }]],
    ["that(?:'s| is| are| was| were)(n't| not)? (?:both )?(?:an? )?(.+)$", m => { const f = head(m[2]); return f ? [{ m: 'is', f, not: m[1] ? 1 : 0 }] : null; }],
    ["that (?:isn't|aren't|wasn't|weren't) (?:an? )?(.+)$", m => { const f = head(m[1]); return f ? [{ m: 'is', f, not: 1 }] : null; }],
    ["that(?:'s| is| are)? attack(?:ing|ed) (you|that player|one of your opponents|an opponent|defending player|them)$|^attacking (you|that player|one of your opponents|an opponent|them)$", m => { const w = (m[1] || m[2]).toLowerCase(), p = rx('oppon').test(w) ? { p: 'opps' } : PP(w); return p ? [{ m: 'atk', w: p }] : null; }],
    ["attacking (you|that player|one of your opponents|an opponent|them)(?: or a planeswalker (?:you|they) control)?$", m => { const w = m[1].toLowerCase(), p = rx('oppon').test(w) ? { p: 'opps' } : PP(w); return p ? [{ m: 'atk', w: p }] : null; }],
    ["(?:that's |that is |that are |that was |that were )?block(?:ing|ed) (?:by )?(.+)$", m => { const o = NP(m[1]); return o ? [{ m: rx('blocked by').test(m[0]) ? 'blkBy' : 'blks', o }] : null; }],
    ["that (?:blocked or was blocked by|it blocked or was blocked by|blocked or were blocked by) (.+?)(?: this turn)?$", m => { const o = NP(m[1]); return o ? [{ m: 'blkAny', o }] : null; }],
    ["(?:that's |that is |that are |that were |that was )?attached to (.+)$", m => { const o = NP(m[1]); return o ? [{ m: 'att', o }] : null; }],
    ["that (?:was|were) dealt damage (?:by (?:~|this creature) )?this turn$", m => [{ m: 'fact', f: 'hurt' }]],
    ["(?:that )?(?:dealt|that dealt) damage (?:to (you|that player|an opponent) )?this turn$", m => [{ m: 'fact', f: 'dealt' }]],
    ["that (?:entered|came under your control)(?: the battlefield)?(?: under your control)? this turn$|^that (?:have|has) entered(?: the battlefield)? this turn$", () => [{ m: 'fact', f: 'inT' }]],
    ["that (?:didn't|did not) enter(?: the battlefield)? this turn$", () => [{ m: 'fact', f: 'inT', not: 1 }]],
    ["that (?:attacked|attacked or blocked) this turn$", () => [{ m: 'fact', f: 'atkT' }]],
    ["that (?:didn't|did not) attack this turn$", () => [{ m: 'fact', f: 'atkT', not: 1 }]],
    ["that (?:could attack|could have attacked).*$", () => null],
    ["that (?:was|were) put (?:there|into (?:a|your|their|that) graveyards?) (?:from (anywhere|the battlefield|their library|your library) )?this turn$", m => [{ m: 'fact', f: rx('battlefield').test(m[1] || '') ? 'gyBfT' : 'gyT' }]],
    ["(?:that (?:has|have) been )?put into (?:a|your|their) graveyards? (?:from (?:anywhere|the battlefield) )?this turn$", m => [{ m: 'fact', f: rx('battlefield').test(m[0]) ? 'gyBfT' : 'gyT' }]],
    ["that died this turn$", () => [{ m: 'fact', f: 'gyBfT' }]],
    ["(?:that )?shares? (?:a|at least one) (creature type|color|card type|land type|name|mana value) with (.+)$", m => { const o = NP(m[2]); return o ? [{ m: 'share', of: m[1].toLowerCase(), o }] : null; }],
    ["that (?:doesn't|don't) share (?:a|any) (creature type|color|card type|name)s? with (.+)$", m => { const o = NP(m[2]); return o ? [{ m: 'share', of: m[1].toLowerCase(), o, not: 1 }] : null; }],
    ["of the chosen color$|^of that color$|^of the color of your choice$|^of the chosen colors$", m => [{ m: 'colC', ask: rx('your choice').test(m[0]) ? 1 : 0 }]],
    ["of the chosen type$|^of that type$|^of the chosen kind$|^that(?:'s| is| are) the chosen type$", m => [{ m: 'typC' }]],
    ["(?:that aren't|that isn't|not) of (?:the chosen|that) type$", () => [{ m: 'typC', not: 1 }]],
    ["(?:that aren't|that isn't|not) (?:of )?(?:the chosen|that) color$", () => [{ m: 'colC', not: 1 }]],
    ["of the creature type of your choice$|^of the type of your choice$|^of a creature type of your choice$", () => [{ m: 'typC', ask: 1 }]],
    ["of (?:the|a) color of your choice$", () => [{ m: 'colC', ask: 1 }]],
    ["other than (.+)$", m => { const o = NP(m[1]); if (o) return [{ m: 'notO', o }]; const f = head(m[1].replace(rx('^an? '), '')); return f ? [{ m: 'is', f, not: 1 }] : null; }],
    ["except for (.+)$", m => { const o = NP(m[1]); if (o) return [{ m: 'notO', o }]; const f = head(m[1]); return f ? [{ m: 'is', f, not: 1 }] : null; }],
    ["that (?:weren't|wasn't|haven't been|hasn't been) (?:chosen|returned|revealed|exiled)(?: this way)?$", () => [{ m: 'way', v: 'chosen', not: 1 }]],
    ["(?:that targets?|targeting) (.+)$", m => { const o = NP(m[1]) , w = PP(m[1]); return o ? [{ m: 'tgts', o }] : w ? [{ m: 'tgts', w }] : null; }],
    ["with a single target$", () => [{ m: 'fact', f: 'oneTg' }]],
    ["that (?:was|were) kicked$", () => [{ m: 'fact', f: 'kicked' }]],
    ["you've cast this turn$|^you cast this turn$", () => [{ m: 'castT', w: { p: 'you' } }]],
    ["paired with (.+)$", () => null],
    ["at random$", () => [{ m: 'rand' }]],
    ["(?:of|you control of|they control of) (?:your|their|his or her|that player's|the player's|each player's|its controller's) choice$|^of your choice$", m => [{ m: 'choice' }]],
    ["for each opponent$", () => null],
    ["without paying (?:its|their) mana costs?$", () => null],
  ];
  // each alternative ready to use: a word that has to be there, the cut before it, and the words themselves
  const SUFX = SUF.flatMap(([re, fn]) => re.split('$|^').map(alt => { const pat = alt.replace(rx('^\\^'), '').replace(rx('\\$$'), ''); let w = pat.replace(rx('\\(\\?:|[()^$]', 'g'), '|').split(rx('[^a-z ]+')).map(t => t.trim()); const plain = pat.match(rx('^[a-z ]{4,}(?= |$)')); return { key: plain ? plain[0].trim().toLowerCase() : '', cut: new RegExp('^(.*?)(?:\\s+|, |^)(' + pat + ')$', 'i'), re: new RegExp('^(?:' + pat + ')$', 'i'), fn }; }));
  // "creature card with mana value 3 or less from your graveyard" → { h: kind of thing, mods: […], z: zone }
  const FILT = memo(s0 => {
    let s = s0.trim().replace(rx('\\.$'), ''); const mods = []; let guard = 0;
    const go = (str, left) => {                                // the words after the noun come off one by one; a wrong cut is taken back
      const h = head(str); if (h) return { h, mods: [] };
      if (left <= 0) return null;
      const low = str.toLowerCase();
      const hits = []; for (const u of SUFX) { if (u.key && !low.includes(u.key)) continue; if (++guard > 1500) return null; const m = str.match(u.cut); if (m) hits.push([u, m]); }
      for (const [u, m] of hits.sort((a, b) => b[1][2].length - a[1][2].length)) {
        const m2 = m[2].match(u.re); if (!m2) continue;
        const md = u.fn(m2); if (!md) continue;
        const rest = m[1].trim().replace(rx(',$'), ''); if (!rest) { if (md.some(q => q.m === 'way' || q.m === 'zone')) return { h: { alts: [[]], card: false, spell: false }, mods: md }; continue; }
        const r = go(rest, left - 1); if (r) return { h: r.h, mods: [...r.mods, ...md] };
      }
      return null;
    };
    const r = go(s, 5); if (!r) return null;
    const z = r.mods.find(m => m.m === 'zone'), w = r.mods.some(m => m.m === 'way'), held = r.mods.some(m => m.m === 'held');
    return { h: r.h, mods: r.mods.filter(m => m !== z), z: z ? z.z : r.h.spell && !r.h.card ? 'stack' : r.h.card ? (held ? 'exile' : w ? 'way' : 'card') : w ? 'way' : held ? 'exile' : 'battlefield', zw: z ? z.w : null, txt: s };
  });

  /* ----- a phrase naming objects ----- */
  const SELFS = '~|this (?:creature|permanent|artifact|enchantment|land|card|spell|aura|equipment|saga|vehicle|token|class|case|room|planeswalker|battle|spacecraft|emblem|siege|planet|mount)|himself|herself|itself|(?:he|she|him|her)';
  const THATN = '(?:creature|permanent|card|spell|token|land|artifact|enchantment|planeswalker|aura|equipment|vehicle|creature card|permanent card|source|ability|spell or ability|creature or planeswalker|copy|instant|sorcery|commander|battle|creature or land|artifact or creature|land card|spell or permanent|[A-Z][a-z]+)';
  const NP = memo(s0 => NP0(s0) || XT('n:*', s0.trim().replace(rx('\\.$'), '')) || null), NP0 = s0 => {
    let s = s0.trim().replace(rx('\\.$'), ''), m; if (!s || s.length > 260) return null;
    const l = s.toLowerCase();
    if (rx('^(?:' + SELFS + ')$').test(s)) return rx('^(?:he|she|him|her|itself)$').test(s) ? { q: 'self', pr: 1 } : { q: 'self' };
    if (l === 'it') return { q: 'it' };
    if (rx('^(?:them|they|those|these|both|both of them|all of them|each of them|each of those)$').test(s)) return { q: 'those' };
    if (rx('^any target$').test(s)) return { q: 'target', any: 1, lo: 1, hi: 1 };
    if (rx('^any other target$').test(s)) return { q: 'target', any: 1, lo: 1, hi: 1, other: 1 };
    if ((m = s.match(rx('^(up to )?(' + NW1 + '|one or two|any number of|one, two, or three)(?: other)? targets$')))) return tgN({ q: 'target', any: 1, other: rx(' other ').test(s) }, m[1], m[2]);
    if ((m = s.match(rx('^each of (up to )?(' + NW1 + '|one or two|any number of|one, two, or three)( other)? targets$')))) return tgN({ q: 'target', any: 1, other: !!m[3] }, m[1], m[2]);
    if ((m = s.match(rx('^(?:enchanted|equipped|fortified) (creature|permanent|land|artifact|planeswalker|[A-Z][a-z]+)$')))) return { q: 'host' };
    if ((m = s.match(rx('^that (' + THATN + ')$'))) && (/^[A-Z]/.test(m[1]) || rx('^(?:' + THATN.slice(3).replace('|[A-Z][a-z]+)', '') + ')$').test(m[1]))) return { q: 'that', ty: m[1].toLowerCase() };
    if ((m = s.match(rx('^that (creature|permanent|card) if (?:it|.+)$')))) return null;
    if ((m = s.match(rx('^(?:each of |all of |all |each |both )?(?:those|these) (?:other )?(.+)$')))) { const f = FILT(m[1]); return f ? { q: 'those', f: f.h.alts.every(a => a.every(r => r.k === 'perm')) && !f.mods.length ? null : f } : null; }
    if (rx('^(?:the rest|the others|the other|the remaining cards|the rest of (?:the cards|them|those cards|the revealed cards|the exiled cards|those creatures)|the other cards?|all other cards revealed this way|the rest of the cards revealed this way|the cards not chosen|all the other cards|the other cards revealed this way|the remainder|the unchosen cards|the rest of your library)$').test(s)) return rx('library$').test(s) ? null : { q: 'rest' };
    if (rx('^(?:all |each of |each |all of )?the (?:exiled|cards? exiled with (?:~|this [a-z]+)|exiled cards?|exiled (?:creature|permanent|instant|land) cards?)(?: cards?)?$|^(?:the )?cards? exiled with (?:~|this [a-z]+)$|^all cards exiled with (?:~|this [a-z]+)$|^each card exiled with (?:~|this [a-z]+)$').test(s)) return { q: 'tag', tag: 'exiled' };
    if ((m = s.match(rx('^(?:each of |all of |all |each )?the (chosen|revealed|discarded|sacrificed|milled|destroyed|returned|countered|tapped|copied|created|untapped|noted|drawn|found|targeted) (.+)$')))) { const f = FILT(m[2]); return f ? { q: 'tag', tag: m[1].toLowerCase(), f: null } : null; }
    if ((m = s.match(rx('^the (token|tokens|copy|copies|creature|card|permanent|land|spell|cards|creatures|permanents|new token)$')))) return rx('token').test(m[1]) ? { q: 'tag', tag: 'created' } : rx('cop').test(m[1]) ? { q: 'tag', tag: 'copy' } : rx('s$').test(m[1]) ? { q: 'those' } : { q: 'that', ty: m[1].toLowerCase() };
    if ((m = s.match(rx('^(?:the|a|one) (?:first|second|other|last) (?:one|card|creature)$')))) return { q: 'rest' };
    if (rx("^(?:the )?top card of (.+?) library$").test(s) && (m = s.match(rx("^(?:the )?top card of (.+?) library$")))) { const w = POSS(m[1]); return w ? { q: 'top', n: 1, w } : null; }
    if ((m = s.match(rx("^(?:the )?top (.+?) cards of (.+?) library$")))) { const w = POSS(m[2]), n = NUM(m[1]); return w && n != null ? { q: 'top', n, w } : null; }
    if ((m = s.match(rx("^(?:the )?bottom card of (.+?) library$")))) { const w = POSS(m[1]); return w ? { q: 'top', n: 1, w, bottom: 1 } : null; }
    if ((m = s.match(rx("^(?:that many|a number of) cards from the top of (.+?) library(?: equal to (.+))?$")))) { const w = POSS(m[1]), n = m[2] ? QTY(m[2]) : { q: 'that' }; return w && n != null ? { q: 'top', n, w } : null; }
    // "one of them", "two of those cards", "up to one of the revealed cards", "any number of them"
    if ((m = s.match(rx('^(up to )?(' + NW1 + '|any number|one or two|that many|one or more|another|all but one|all|half) (?:of )?(them|those|those (?:cards|creatures|permanents|lands|tokens)|the (?:exiled|revealed|chosen|milled|discarded) cards|the cards)( at random)?$')))) { const b = NP(m[3]) || { q: 'those' }; if (rx('^half$').test(m[2])) return null; if (rx('^all$').test(m[2])) return b; if (rx('^all but one$').test(m[2])) return { q: 'pick', from: b, butOne: 1 }; return cntN({ q: 'pick', from: b, rand: !!m[4] }, m[1], m[2]); }
    // "a creature card from among them", "up to two land cards from among the milled cards", "all creature cards from among them"
    if ((m = s.match(rx('^(up to |each |all |any number of )?(' + NW1 + ' |another )?(.*?) ?from among (them|those (?:cards|creatures|permanents)|the (?:exiled|revealed|chosen|milled|discarded) cards|the cards (?:exiled|revealed|milled|discarded) (?:with ~|this way)|cards (?:you own )?(?:exiled|revealed|milled|discarded) (?:with ~|this way)|(?:the )?cards? exiled with (?:~|this [a-z]+)|the cards|cards in your graveyard)( at random)?$')))) {
      const b = NP(m[4]) || (rx('milled').test(m[4]) ? { q: 'way', v: 'milled' } : rx('revealed').test(m[4]) ? { q: 'tag', tag: 'revealed' } : rx('discarded').test(m[4]) ? { q: 'way', v: 'discarded' } : rx('exiled').test(m[4]) ? { q: 'tag', tag: 'exiled' } : { q: 'those' });
      let w = m[3].trim(), f = null, each = rx('each|all').test(m[1] || '');
      if (w && !rx('^(?:cards?|of|one|ones)$').test(w)) { f = FILT(w); if (!f) { const am = altCards(w); if (am) f = am; else return null; } }
      if (each) return { q: 'pick', from: b, f, all: 1 };
      return cntN({ q: 'pick', from: b, f, rand: !!m[5] }, rx('up to').test(m[1] || '') ? 'up to' : '', rx('any number').test(m[1] || '') ? 'any number' : (m[2] || (rx('^cards$|s$').test(w) ? 'x' : 'one')).trim());
    }
    // "a creature card, a land card, and/or an artifact card from …"
    // lists: "target artifact and target enchantment", "~ and that creature", "it and ~"
    if ((m = s.match(rx('^(.+?)(?:,)? and (up to one (?:other )?target .+|(?:another )?target .+|~|it|that .+|each .+|all .+|this [a-z]+|up to .+ target .+)$')))) { const a = NP(m[1]), b = a && NP(m[2]); if (a && b) return { q: 'list', list: a.q === 'list' ? [...a.list, b] : [a, b] }; }
    if ((m = s.match(rx('^((?:up to one |another )?target .+?), ((?:up to one |another )?(?:other )?target .+)$')))) { const a = NP(m[1]), b = a && NP(m[2]); if (a && b) return { q: 'list', list: b.q === 'list' ? [a, ...b.list] : [a, b] }; }
    // targets
    if ((m = s.match(rx('^(?:each of )?(up to )?(' + NW1 + ' |one or two |one or more |any number of |one, two, or three |another |that many )?(?:(other|another) )?target (.+)$')))) {
      const f = FILT(m[4]); if (!f) { const al = altTargets(m[4]); if (!al) return null; return tgN({ q: 'target', f: al.f, orP: al.p, other: !!m[3] }, m[1], (m[2] || 'one').trim()); }
      return tgN({ q: 'target', f, other: !!m[3] || (m[2] || '').trim() === 'another' }, m[1], (m[2] || 'one').trim() === 'another' ? 'one' : (m[2] || 'one').trim());
    }
    if ((m = s.match(rx('^(?:each|all|every)( other)? (.+)$')))) { const o2 = rx('^other ').test(m[2]), f = FILT(m[2].replace(rx('^other '), '')); return f ? { q: 'all', f, other: !!m[1] || o2 } : null; }
    if ((m = s.match(rx('^(up to )?(' + NW1 + '|another|any number of|one or more|one or two|that many|half the|half of the|a number of|twice that many)( other| additional)? (.+)$')))) {
      if (rx('^half').test(m[2])) { const f = FILT(m[4].replace(rx(',? rounded (?:up|down)$'), '')); return f ? { q: 'choose', f, lo: { q: 'halfOf', up: rx('rounded up').test(m[4]) }, hi: { q: 'halfOf', up: rx('rounded up').test(m[4]) } } : null; }
      if (rx('^a number of$').test(m[2])) return null;
      const f = FILT(m[4]); if (!f) return null;
      return cntN({ q: 'choose', f, other: !!m[3] || rx('^another$').test(m[2]) }, m[1], rx('^another$').test(m[2]) ? 'one' : m[2]);
    }
    // a group named without "all": "creatures you control", "other Elves you control", "cards in your hand"
    if (!rx("^(?:the|a|an|this|that|its|their|your|his|her|one|two|no|only|either|you|damage|life|mana|half|twice)\\b").test(s)) {
      const oth = rx('^other ').test(s), f = FILT(s.replace(rx('^other '), '')); if (f && (rx('s\\b|folk\\b|kin\\b|men\\b|zi\\b').test(s))) return { q: 'all', f, other: oth, bare: 1 };
    }
    return null;
  };
  const altCards = w => { const ps = w.split(rx(',? and/or (?:an? )?|, (?:an? )?|,? or (?:an? )?')).filter(Boolean).map(t => FILT(t)); return ps.length > 1 && ps.every(Boolean) && ps.every(f => !f.mods.length) ? { h: { alts: ps.flatMap(f => f.h.alts), card: true, spell: false }, mods: [], z: 'card', txt: w } : null; };
  const altTargets = w => { const m = w.match(rx('^(.+?),? or (player|opponent|planeswalker or player)$|^(player|opponent) or (.+)$')); if (!m) return null; const f = FILT(m[1] || m[4]); return f ? { f, p: (m[2] || m[3]).replace(rx('.*player$'), 'player') } : null; };
  const cntN = (o, up, w) => { w = String(w).toLowerCase().trim().replace(rx(' of$'), ''); if (w === 'any number') return { ...o, lo: 0, hi: 999 }; if (w === 'one or more') return { ...o, lo: 1, hi: 999 }; if (w === 'one or two') return { ...o, lo: 1, hi: 2 }; if (w === 'one, two, or three') return { ...o, lo: 1, hi: 3 }; if (w === 'another') w = 'one'; const n = NUM(w); return n == null ? null : { ...o, lo: up ? 0 : n, hi: n }; };
  const tgN = (o, up, w) => { const r = cntN(o, up, w); return r; };
