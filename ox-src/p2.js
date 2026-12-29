
  /* ----- comparisons: "4 or greater", "less than its toughness" → { op, n } ----- */
  const CMP = memo(s0 => {
    const s = s0.trim(); let m;
    if ((m = s.match(rx('^(' + NW1 + ') or (more|greater|less|fewer)$')))) return { op: rx('more|greater').test(m[2]) ? '>=' : '<=', n: num1(m[1]) };
    if ((m = s.match(rx('^(?:exactly )?(' + NW1 + ')$')))) return { op: '==', n: num1(m[1]) };
    if ((m = s.match(rx('^(?:less than or equal to|equal to or less than|no more than|at most) (.+)$')))) { const n = QTY(m[1]); return n == null ? null : { op: '<=', n }; }
    if ((m = s.match(rx('^(?:greater than or equal to|equal to or greater than|at least|no less than) (.+)$')))) { const n = QTY(m[1]); return n == null ? null : { op: '>=', n }; }
    if ((m = s.match(rx('^(?:less|fewer|lower) than (.+)$')))) { const n = QTY(m[1]); return n == null ? null : { op: '<', n }; }
    if ((m = s.match(rx('^(?:greater|more|higher) than (.+)$')))) { const n = QTY(m[1]); return n == null ? null : { op: '>', n }; }
    if ((m = s.match(rx('^(?:equal to |the same as )(.+)$')))) { const n = QTY(m[1]); return n == null ? null : { op: '==', n }; }
    if (rx('^(odd|even)$').test(s)) return { op: s.toLowerCase(), n: 0 };
    return null;
  });
  const CNT = s => {                                           // "three or more", "no", "a", "at least two", "exactly one"
    const l = s.trim().toLowerCase(); let m;
    if (l === 'no') return { op: '==', n: 0 };
    if (l === 'a' || l === 'an' || l === 'any' || l === 'one or more' || l === 'at least one' || l === 'another') return { op: '>=', n: 1, oth: l === 'another' };
    if ((m = l.match(rx('^(at least|exactly|at most) (' + NW1 + ')$')))) return { op: m[1] === 'at least' ? '>=' : m[1] === 'exactly' ? '==' : '<=', n: num1(m[2]) };
    if ((m = l.match(rx('^(' + NW1 + ') or (more|fewer|less)( other)?$')))) return { op: m[2] === 'more' ? '>=' : '<=', n: num1(m[1]), oth: !!m[3] };
    if ((m = l.match(rx('^(' + NW1 + ')$')))) return { op: '>=', n: num1(m[1]) };
    return null;
  };
  const CNTR = '(no|an?|any|another|one or more|at least (?:' + NW1 + ')|exactly (?:' + NW1 + ')|' + NW1 + '(?: or (?:more|fewer|less))?(?: other)?)';
  // engine conditions are asked with a dry run: null = it doesn't know the words
  const engCond = s => { try { return condCheck(s, 0, null, null, true) !== null || condCheck(s, 0, null, { k: 'perm', uid: -1, p: 0, pw: [1, 1], mv: 1 }, true) !== null; } catch (e) { return false; } };
  const isDesc = (d0, o) => {                                  // what comes after "is": "a creature card", "legendary", "tapped", "red", "in your graveyard"
    let d = d0.trim(), m; const neg = rx('^not ').test(d); if (neg) d = d.slice(4);
    if (rx("^(?:still )?on the battlefield$").test(d)) return { t: { m: 'zone', z: 'battlefield' }, neg };
    if ((m = d.match(rx("^(?:still )?(?:in|on|from) (?:the )?(exile|stack|command zone)$|^exiled$")))) return { t: { m: 'zone', z: m[1] === 'stack' ? 'stack' : rx('command').test(m[1] || '') ? 'command' : 'exile' }, neg };
    if ((m = d.match(rx("^in (?:your|a|their|its owner's) (graveyard|hand|library)$")))) return { t: { m: 'zone', z: m[1].toLowerCase() }, neg };
    if ((m = d.match(rx("^controlled by (.+)$")))) { const p = PP(m[1]); return p ? { t: { m: 'ctrl', w: p }, neg } : null; }
    if ((m = d.match(rx("^(?:the chosen|of the chosen|that|of that) (type|color|kind)$")))) return { t: { m: rx('color').test(m[1]) ? 'colC' : 'typC' }, neg };
    if (rx('^(?:dealt damage|dealt excess damage) this (?:turn|way)$').test(d)) return { t: { m: 'fact', f: 'hurt' }, neg };
    if (rx('^kicked$').test(d)) return { t: { m: 'fact', f: 'kicked' }, neg };
    if (rx('^paired$|^renowned$|^monstrous$|^saddled$|^suspected$|^prepared$|^solved$').test(d)) return { t: { m: 'fact', f: d.toLowerCase() }, neg };
    if ((m = d.match(rx('^both (.+?) and (.+)$')))) { const a = head(m[1]), b = head(m[2]); return a && b ? { t: { m: 'and', l: [{ m: 'is', f: a }, { m: 'is', f: b }] }, neg } : null; }
    d = d.replace(rx('^(?:an?|one or more) '), '');
    const f = FILT(d); if (f) return { t: { m: 'filt', f }, neg };
    return null;
  };
  const PAST = { exiled: 'exiled', destroyed: 'destroyed', sacrificed: 'sacrificed', discarded: 'discarded', milled: 'milled', revealed: 'revealed', returned: 'returned', countered: 'countered', created: 'created', drew: 'drawn', chosen: 'chosen', chose: 'chosen', put: 'moved', tapped: 'tapped', found: 'found', died: 'died', cast: 'cast', searched: 'searched', shuffled: 'shuffled', dealt: 'dealt', gained: 'gained', lost: 'lost', copied: 'copied', untapped: 'untapped', removed: 'removed', paid: 'paid' };
  const COND = memo(s0 => COND0(s0) || XT('c:*', s0.trim().replace(rx('\\.$'), '')) || null), COND0 = s0 => {
    let s = s0.trim().replace(rx('\\.$'), ''), m; if (!s || s.length > 260) return null;
    const l = s.toLowerCase();
    if (rx('^(?:you|they|that player|the player|a player|any player|an opponent|no one|its controller|he or she) (?:do|does|don\'t|doesn\'t|can\'t|cannot)$').test(l)) return { c: rx("n't|cannot|no one").test(l) ? 'didnt' : 'did' };
    if (l === "it doesn't" || l === "you didn't") return { c: 'didnt' };
    if ((m = l.match(rx('^(?:you|that player|they|the player) (win|won|lose|lost) (?:the|that) (flip|clash|coin flip|vote)$')))) return { c: 'flip', win: rx('^w').test(m[1]) };
    if ((m = l.match(rx('^you win$|^you won$')))) return { c: 'flip', win: true };
    if ((m = l.match(rx("^(?:both|all) coins come up (heads|tails)$")))) return { c: 'coins', w: m[1] };
    if ((m = s.match(rx("^the (?:result|total|roll) is (.+)$")))) { const c = CMP(m[1]); return c ? { c: 'cmp', a: { q: 'roll' }, ...c } : null; }
    if ((m = s.match(rx('^x is (.+)$')))) { const c = CMP(m[1]); return c ? { c: 'cmp', a: { q: 'x' }, ...c } : null; }
    if ((m = s.match(rx("^(it)(?:'s| is) (not |n't )?(?:an? )?(.+)$")))) { const d = isDesc((m[2] ? 'not ' : '') + m[3]); if (d && !rx('^(?:day|night|your|their|that player|the)\\b').test(m[3])) return { c: 'is', o: { q: 'it' }, t: d.t, not: d.neg ? 1 : 0 }; }
    if ((m = s.match(rx("^(they)(?:'re| are) (not )?(.+)$")))) { const d = isDesc((m[2] || '') + m[3]); if (d) return { c: 'is', o: { q: 'those' }, t: d.t, not: d.neg ? 1 : 0 }; }
    if ((m = s.match(rx("^(.+?)(?: is| are| was| were)(n't)? (.+)$"))) && !rx('^(?:there|your life total|x|the result|it$)').test(m[1])) {
      // several places may hold the verb: each is tried
      const words = s.split(' ');
      for (let i = 1; i < words.length - 1; i++) {
        const w = words[i].toLowerCase(); if (!rx("^(?:is|are|was|were|isn't|aren't|wasn't|weren't|remains)$").test(w)) continue;
        const a = words.slice(0, i).join(' '), b = words.slice(i + 1).join(' '), o = NP(a), neg0 = rx("n't$").test(w);
        if (o && o.q !== 'choose' && !(o.q === 'all' && o.bare)) { const d = isDesc(b); if (d) return { c: 'is', o, t: d.t, not: (d.neg ? 1 : 0) ^ (neg0 ? 1 : 0) }; const cb = b.match(rx('^(sacrificed|exiled|destroyed|discarded|countered|returned|milled|revealed|put into a graveyard)( this way)?$')); if (cb && (cb[2] || neg0)) return { c: 'wayO', o, v: PAST[cb[1].toLowerCase()] || 'moved', not: neg0 ? 1 : 0 }; }
        let mm;      // "a creature card is milled this way", "two or more cards were discarded this way"
        if ((mm = a.match(rx('^' + CNTR + ' (.+)$'))) && rx(' this way$').test(b)) { const c = CNT(mm[1]), f = FILT(mm[2]), v = b.replace(rx(' this way$'), '').split(' ')[0]; if (c && f && PAST[v]) return { c: 'way', v: PAST[v], f, op: c.op, n: c.n, not: neg0 ? 1 : 0 }; }
        const q = QTY(a); if (q != null && typeof q === 'object' && q.q !== 'x') { const c = CMP(b); if (c) return { c: 'cmp', a: q, ...c, not: neg0 ? 1 : 0 }; }
      }
    }
    if ((m = s.match(rx("^(.+?) (?:has|had|have)(n't| no)? (.+)$")))) {
      const o = m[2] ? null : NP(m[1]), p = PP(m[1]); let r = m[3];
      let q;
      if (NP(m[1]) && (q = r.match(rx('^' + CNTR + ' ([a-z0-9+/-]+ )?counters? on (?:it|them|him|her)$')))) { const c = CNT(q[1]); if (c) return { c: 'ctr', o: NP(m[1]), kind: (q[2] || '').trim().toLowerCase(), ...c }; }
      if (m[2] === ' no' && NP(m[1]) && (q = r.match(rx('^([a-z0-9+/-]+ )?counters on (?:it|them)$')))) return { c: 'ctr', o: NP(m[1]), kind: (q[1] || '').trim().toLowerCase(), op: '==', n: 0 };
      if (o && isKw(r.toLowerCase())) return { c: 'is', o, t: { m: 'kw', ks: [r.toLowerCase()] }, not: 0 };
      if (NP(m[1]) && (q = r.match(rx('^(power|toughness|mana value) (.+)$')))) { const c = CMP(q[2]); if (c) return { c: 'cmp', a: { q: 'stat', st: STAT[q[1].toLowerCase()], o: NP(m[1]) }, ...c }; }
      if (o && (q = r.match(rx('^the chosen name$')))) return { c: 'is', o, t: { m: 'nameC' }, not: 0 };
      if (o && (q = r.match(rx('^(?:the )?same name as (.+)$')))) { const b = NP(q[1]); if (b) return { c: 'is', o, t: { m: 'nameOf', o: b }, not: 0 }; }
      if (p) {
        const g = (m[2] === ' no' ? 'no ' : '') + r;
        if ((q = g.match(rx('^' + CNTR + ' cards? in hand$')))) { const c = CNT(q[1]); if (c) return { c: 'cmp', a: { q: 'cards', who: p, z: 'hand' }, op: rx('^' + NW1 + '$').test(q[1]) && !rx('^(?:an?|one)$').test(q[1]) ? '==' : c.op, n: c.n }; }
        if ((q = g.match(rx('^(.+?) (?:or (more|less|fewer) )?life$')))) { const c = CMP(q[1] + (q[2] ? ' or ' + q[2] : '')); if (c) return { c: 'cmp', a: { q: 'life', who: p }, ...c }; }
        if ((q = g.match(rx('^more life than (.+)$')))) { const b = PP(q[1]); if (b) return { c: 'cmpP', a: p, b, z: 'life', op: '>' }; }
        if ((q = g.match(rx('^less life than (.+)$')))) { const b = PP(q[1]); if (b) return { c: 'cmpP', a: p, b, z: 'life', op: '<' }; }
        if ((q = g.match(rx('^(more|fewer) cards in hand than (.+)$')))) { const b = PP(q[2]); if (b) return { c: 'cmpP', a: p, b, z: 'hand', op: q[1].toLowerCase() === 'more' ? '>' : '<' }; }
      }
    }
    if ((m = s.match(rx("^(.+?) (?:controls?|control) (more|fewer) (.+?) than (.+)$")))) { const a = PP(m[1]), f = FILT(m[3]), b = PP(m[4]); if (a && f && b) return { c: 'cmpP', a, b, f, op: m[2].toLowerCase() === 'more' ? '>' : '<' }; }
    if ((m = s.match(rx("^(.+?) (?:controls?|don't control|doesn't control) (.+)$")))) {
      const p = PP(m[1]), neg = rx("n't control").test(s), q = m[2].match(rx('^' + CNTR + ' (.+)$'));
      if (p && q) { const c = CNT(q[1]), f = FILT(q[2]); if (c && f) return { c: 'ctl', p, f, op: c.op, n: c.n, oth: c.oth ? 1 : 0, not: neg ? 1 : 0 }; }
      const o = p && NP(m[2]); if (o && ['it', 'that', 'self', 'those', 'tag', 'host'].includes(o.q)) return { c: 'is', o, t: { m: 'ctrl', w: p }, not: neg ? 1 : 0 };
    }
    if ((m = s.match(rx("^there (?:is|are|was|were)(n't| no)? ?(.*)$")))) { const q = (m[1] === ' no' ? 'no ' + m[2] : m[2]).match(rx('^' + CNTR + ' (.+)$')); if (q) { const c = CNT(q[1]), f = FILT(q[2]); if (c && f) return { c: 'cnt', o: { q: 'all', f }, op: c.op, n: c.n, not: m[1] === "n't" ? 1 : 0 }; const k = QTY('the number of ' + q[2]); if (c && k) return { c: 'cmp', a: k, op: c.op, n: c.n }; } }
    if ((m = s.match(rx("^(you|they|that player|the player|an opponent|a player) (?:(can't|didn't|don't|doesn't) )?(exiled?|destroy(?:ed)?|sacrificed?|discard(?:ed)?|mill(?:ed)?|reveal(?:ed)?|return(?:ed)?|counter(?:ed)?|created?|draw|drew|chose|choose|put|tapped|find|found|search(?:ed)?|cast|gain(?:ed)?|lose|lost|removed?|paid|pay)s? ?(.*?)(?: (?:onto the battlefield|into (?:your|their) (?:hand|graveyard)))? this way$")))) {
      const v0 = m[3].toLowerCase(), v = PAST[v0] || PAST[v0 + 'd'] || PAST[v0 + 'ed'] || { find: 'found', draw: 'drawn', choose: 'chosen' }[v0] || v0, w = m[4].trim(), neg = m[2] ? 1 : 0;
      if (!w || rx('^(?:it|them|a card|cards|one or more cards|that card)$').test(w)) return { c: 'way', v, f: null, op: '>=', n: 1, not: neg };
      const q = w.match(rx('^' + CNTR + ' (.+)$')); if (q) { const c = CNT(q[1]), f = FILT(q[2]); if (c && f) return { c: 'way', v, f, op: c.op, n: c.n, not: neg }; }
    }
    if ((m = s.match(rx("^(.+?) (died|dies|leaves the battlefield|left the battlefield) this way$")))) { const q = m[1].match(rx('^' + CNTR + ' (.+)$')); if (q) { const c = CNT(q[1]), f = FILT(q[2]); if (c && f) return { c: 'way', v: 'died', f, op: c.op, n: c.n, not: 0 }; } const o = NP(m[1]); if (o) return { c: 'wayO', o, v: 'died', not: 0 }; }
    if ((m = s.match(rx("^(.+?) (doesn't |don't |didn't )?shares? an? (creature type|color|card type|land type|name|mana value) with (.+)$")))) { const o = NP(m[1]), b = NP(m[4]); if (o && b) return { c: 'is', o, t: { m: 'share', of: m[3].toLowerCase(), o: b }, not: m[2] ? 1 : 0 }; }
    if (rx("^you can't(?: do so)?$").test(s)) return { c: 'didnt' };
    if ((m = s.match(rx("^(.+?),? and (?:if )?(.+)$")))) { const a = COND(m[1]), b = a && COND(m[2]); if (a && b) return { c: 'and', l: [a, b] }; }
    if ((m = s.match(rx("^(.+?),? or (?:if )?(.+)$")))) { const a = COND(m[1]), b = a && COND(m[2]); if (a && b) return { c: 'or', l: [a, b] }; }
    if (engCond(s)) return { c: 'eng', t: s };
    { const f = s.replace(rx("\\bthat (creature|permanent|land|artifact|spell|card)\\b"), 'it').replace(rx("\\bthat (creature|permanent|land|artifact|spell|card)'s\\b"), 'its'); if (f !== s && engCond(f)) return { c: 'eng', t: f }; }
    return null;
  };

  /* ----- how long ----- */
  const DUR = memo(s0 => {
    const s = s0.trim().toLowerCase().replace(rx('\\.$'), ''); let m;
    if (rx('^(?:until end of turn|this turn|until the end of (?:the|this) turn|until the end of turn)$').test(s)) return 'eot';
    if (rx('^until your next turn$|^until the beginning of your next turn$|^until your next upkeep$|^until your next untap step$').test(s)) return 'next';
    if (rx("^until (?:the )?end of your next turn$|^until your next end step$").test(s)) return 'nextEnd';
    if (rx("^until (?:that|target) player's next turn$|^until their next turn$|^until its controller's next turn$").test(s)) return 'theirNext';
    if (rx('^(?:for as long as|until) (?:~|this [a-z]+) (?:remains|leaves) (?:on )?the battlefield$|^for as long as you control (?:~|this [a-z]+)$|^until (?:~|this [a-z]+) leaves the battlefield$').test(s)) return 'src';
    if (rx('^for as long as (?:~|this [a-z]+) remains tapped$|^for as long as you control (?:~|this [a-z]+) and (?:~|this [a-z]+) remains tapped$').test(s)) return 'srcTap';
    if (rx('^(?:this combat|until end of combat)$').test(s)) return 'eoc';
    if (rx('^for the rest of the game$|^for as long as it remains on the battlefield$').test(s)) return 'ever';
    if (rx('^for as long as (?:it|they|that card|those cards|the exiled card|the card) (?:remains?) exiled$').test(s)) return 'exiled';
    if ((m = s.match(rx('^for as long as (?:it|that creature|that permanent|that land|they) (?:has|have) an? ([a-z0-9+/-]+) counter on (?:it|them)$')))) return { ctr: m[1] };
    return null;
  });
  // where a card goes: "into your hand", "onto the battlefield tapped under your control", "on the bottom of its owner's library in a random order"
  const DEST = memo(s0 => {
    let s = s0.trim().replace(rx('\\.$'), ''), m; const l = s.toLowerCase();
    if ((m = l.match(rx("^(?:back )?(?:in)?to (.+?) hands?$")))) { const w = POSS(m[1]); return w ? { z: 'hand', w } : null; }
    if ((m = l.match(rx("^into (.+?) graveyards?$")))) { const w = POSS(m[1]); return w ? { z: 'graveyard', w } : null; }
    if (rx('^into exile$').test(l)) return { z: 'exile' };
    if (rx('^(?:in)?to the command zone$').test(l)) return { z: 'command' };
    if ((m = l.match(rx("^(?:back )?on top(?: of (.+?) librar(?:y|ies))?( in any order| in a random order)?$")))) { const w = m[1] ? POSS(m[1]) : { p: 'ownx' }; return w ? { z: 'library', pos: 'top', w, ord: rx('any').test(m[2] || '') ? 1 : 0 } : null; }
    if (rx('^back in any order$').test(l)) return { z: 'library', pos: 'top', w: { p: 'ownx' }, ord: 1 };
    if ((m = l.match(rx("^on (?:the )?bottom(?: of (.+?) librar(?:y|ies))?( in any order| in a random order)?$")))) { const w = m[1] ? POSS(m[1]) : { p: 'ownx' }; return w ? { z: 'library', pos: 'bottom', w, ord: rx('any').test(m[2] || '') ? 1 : 0, rnd: rx('random').test(m[2] || '') ? 1 : 0 } : null; }
    if ((m = l.match(rx("^on (?:the|their choice of the|your choice of the|either the) top or (?:the )?bottom of (.+?) library$|^on their choice of the top or bottom of their library$")))) { const w = POSS(m[1] || 'their'); return w ? { z: 'library', pos: 'either', w } : null; }
    if ((m = l.match(rx("^into (.+?) library (second|third|fourth|fifth|sixth|seventh|eighth|tenth) from the top$")))) { const w = POSS(m[1]); return w ? { z: 'library', pos: { second: 2, third: 3, fourth: 4, fifth: 5, sixth: 6, seventh: 7, eighth: 8, tenth: 10 }[m[2]], w } : null; }
    if ((m = l.match(rx("^into (.+?) library just beneath the top (.+?) cards of that library$")))) { const w = POSS(m[1]), n = NUM(m[2]); return w && n != null ? { z: 'library', pos: { q: 'add', a: n, b: 1 }, w } : null; }
    if ((m = s.match(rx("^(?:on)?to the battlefield\\b(.*)$")))) {
      const d = { z: 'battlefield' }; let r = m[1].trim(), g = 0;
      while (r && g++ < 9) {
        if ((m = r.match(rx('^(?:and )?(tapped|transformed|converted|face down|untapped)\\b,? ?')))) { const w = m[1].toLowerCase(); if (w === 'tapped') d.tap = 1; else if (w === 'face down') d.fd = 1; else if (w !== 'untapped') d.flip = 1; r = r.slice(m[0].length); continue; }
        if ((m = r.match(rx("^(?:and )?attacking(?: (that player|that opponent|defending player|the same player|them))?\\b ?")))) { d.atk = 1; r = r.slice(m[0].length); continue; }
        if ((m = r.match(rx("^under (.+?) control\\b,? ?")))) { const w = POSS(m[1]); if (!w) return null; d.w = w; r = r.slice(m[0].length); continue; }
        if ((m = r.match(rx("^under the control of (.+)$")))) { const w = PP(m[1]); if (!w) return null; d.w = w; r = ''; continue; }
        if ((m = r.match(rx("^(?:and )?with (.+? counters?)(?: on (?:it|them|him|her))?(?=$| under| tapped| and attached)")))) { const k = CTRS(m[1]); if (!k) return null; d.ctr = k; r = r.slice(m[0].length).trim(); continue; }
        if ((m = r.match(rx("^(?:and )?attached to (.+)$")))) { const o = NP(m[1]); if (!o) return null; d.att = o; r = ''; continue; }
        return null;
      }
      return d;
    }
    return null;
  });
  // "a +1/+1 counter", "two additional +1/+1 counters", "a flying counter and a +1/+1 counter", "X charge counters" → [{ kind, n }]
  const CTRS = memo(s0 => {
    const s = s0.trim().toLowerCase(), out = [];
    for (const p of s.split(rx(',? and (?=(?:' + NW1 + '|that many|twice that many) )|, (?=(?:' + NW1 + '|that many) )'))) { const m = p.match(rx('^(an additional|that many|twice that many|' + NW1 + ')( additional)? ([a-z0-9+/-]+(?: [a-z]+)?) counters?$')); if (!m) return null; const n = m[1] === 'an additional' ? 1 : NUM(m[1]); if (n == null) return null; const k = m[3].trim(); if (rx(' ').test(k) && !rx('^(?:first strike|double strike)$').test(k)) return null; out.push({ kind: k, n }); }
    return out.length ? out : null;
  });
  // keywords and quoted abilities: 'flying and haste', 'trample and "When this creature dies, draw a card."'
  const KWS = memo(s0 => {
    let s = s0.trim().replace(rx('\\.$'), ''); const kw = [], ab = []; let g = 0;
    s = s.replace(rx('"([^"]+)"', 'g'), (t, q) => { ab.push(q.trim()); return '§' + (ab.length - 1); });
    for (let p of s.split(rx(',\\s*(?:and\\s+)?|\\s+and\\s+(?!from\\b)'))) {
      p = p.trim(); if (!p) continue; if (g++ > 12) return null;
      if (rx('^§\\d+$').test(p)) continue;
      const l = p.toLowerCase();
      if (isKw(l) || rx('^(?:protection from (?:the chosen color|that color|each color|all colors|everything|[a-z]+(?: and from [a-z]+)*)|hexproof from [a-z ]+|ward (?:\\{\\d+\\}|—.+)|toxic \\d+|annihilator \\d+|bushido \\d+|[a-z]+walk|protection from each of its colors|flanking|fear|intimidate|all creature types|afflict \\d+|melee|rampage \\d+|cascade|crew \\d+|absorb \\d+|firebending \\d+|decayed|firebending x|mobilize \\d+)$').test(l)) { kw.push(l); continue; }
      return null;
    }
    return kw.length || ab.length ? { kw, ab } : null;
  });
  // "+2/+0", "-X/-X", "+X/+0"
  const PTS = s => { const m = String(s).trim().match(rx('^([+−-])(\\d+|X)/([+−-])(\\d+|X)$')); if (!m) return null; const f = (sg, v) => { const n = v.toUpperCase() === 'X' ? { q: 'x' } : +v; return sg === '+' ? n : typeof n === 'number' ? -n || 0 : { q: 'neg', a: n }; }; return [f(m[1], m[2]), f(m[3], m[4])]; };
  // who or what something is done to: objects, players, or both
  const TO = memo(s0 => {
    const s = s0.trim(), p = PP(s); if (p) return [{ pl: p }];
    const o = NP(s); if (o) return [{ ob: o }];
    const m = s.match(rx('^each of (.+)$')); if (m) { const r = TO(m[1]); if (r) return r; }
    for (const re of [',? and(?: to)? ', ', ']) { const ps = s.split(rx(re)); for (let i = 1; i < ps.length; i++) { const sep = s.match(rx(re))[0], a = TO(ps.slice(0, i).join(sep)), b = a && TO(ps.slice(i).join(sep)); if (a && b) return [...a, ...b]; } }
    return null;
  });

  /* ----- patterns ----- "put {O} {Z}": the words must stand there, {…} are phrases read by the functions above.
     [ ] may be left out, (a|b) is one of these, <x:…> is remembered as x. Every way to cut the sentence is tried until all phrases can be read. */
  const SLOT = { O: NP, P: PP, N: NUM, Q: QTY, C: COND, F: FILT, D: DUR, Z: DEST, K: KWS, R: CTRS, T: TO, M: PTS, W: POSS, B: CMP, S: s => SEQ(s), A: s => s.trim() || null };
  const compile = t => {
    const out = []; let i = 0, lit = '';
    const flush = () => { if (lit) { out.push({ l: new RegExp(lit.replace(rx(' ', 'g'), '\\s+'), 'iy') }); lit = ''; } };
    while (i < t.length) {
      const ch = t[i];
      if (ch === '{') { flush(); const e = t.indexOf('}', i), w = t.slice(i + 1, e); out.push({ s: w[0], n: w }); i = e + 1; continue; }
      if (ch === '[') { flush(); let d = 1, j = i + 1; while (d) { if (t[j] === '[') d++; if (t[j] === ']') d--; j++; } out.push({ o: compile(t.slice(i + 1, j - 1)) }); i = j; continue; }
      if (ch === '<') { flush(); const e = t.indexOf('>', i), w = t.slice(i + 1, e), c = w.indexOf(':'); const el = { w: w.slice(0, c), l: new RegExp('(?:' + w.slice(c + 1) + ')', 'iy') }; i = e + 1; if (t[i] === '?') { out.push({ o: [el] }); i++; } else out.push(el); continue; }
      if (ch === '(') { let d = 1, j = i + 1; while (d) { if (t[j] === '(') d++; if (t[j] === ')') d--; j++; } lit += '(?:' + t.slice(i + 1, j - 1).replace(rx('^\\?:'), '') + ')'; i = j; continue; }
      if (ch === '\\') { lit += t.slice(i, i + 2); i += 2; continue; }
      lit += rx('[.*+^$]').test(ch) ? '\\' + ch : ch; i++;
    }
    flush(); return out;
  };
  let BUDGET = 0;
  const run = (els, k, s, pos, env, done) => {
    if (BUDGET-- <= 0) return null;
    if (k === els.length) return done(pos, env);
    const e = els[k];
    if (e.o) { const r = run([...e.o, ...els.slice(k + 1)], 0, s, pos, env, done); return r || run(els, k + 1, s, pos, env, done); }
    if (e.l) { e.l.lastIndex = pos; const m = e.l.exec(s); if (!m) return null; return run(els, k + 1, s, pos + m[0].length, e.w ? { ...env, [e.w]: m[0].toLowerCase() } : env, done); }
    const nx = els[k + 1];
    for (let end = s.length; end > pos; end--) {
      if (end < s.length && !rx('[\\s,.;:]').test(s[end])) continue;
      if (end === s.length && nx && (nx.l || nx.s)) continue;
      if (nx && nx.l) { nx.l.lastIndex = end; if (!nx.l.test(s)) continue; }
      const v = SLOT[e.s](s.slice(pos, end)); if (v == null) continue;
      const r = run(els, k + 1, s, end, { ...env, [e.n]: v }, done); if (r) return r;
    }
    return null;
  };
  const byHead = new Map();
  const V = (heads, tpl, fn) => { for (const t of [].concat(tpl)) { const els = compile(t), r = { els, fn, t, need: els.filter(e => e.l && e.l.source.replace(rx('\\\\s\\+', 'g'), '').length > 1).map(e => new RegExp(e.l.source, 'i')) }; for (const h of String(heads).split(' ')) { if (!byHead.has(h)) byHead.set(h, []); byHead.get(h).push(r); } } };
  const tryRules = (h, s) => { for (const r of byHead.get(h) || []) { if (!r.need.every(q => q.test(s))) continue; BUDGET = 4000; const v = run(r.els, 0, s, 0, {}, (pos, env) => pos === s.length ? r.fn(env, s) || null : null); if (v) return v; } return null; };
