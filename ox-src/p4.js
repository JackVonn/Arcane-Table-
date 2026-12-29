
  const asYou = s => s.replace(rx('\\btheir\\b', 'g'), 'your').replace(rx('\\bthey (control|own|cast|sacrificed|discarded|controlled|do|don\'t|have)\\b', 'g'), 'you $1').replace(rx('\\bthat player controls\\b', 'g'), 'you control').replace(rx('\\bthemselves\\b', 'g'), 'yourself');
  // what a player does, in the imperative: "draw a card", "exile a card from their hand"
  const VP = memo(s => {
    const w = s.split(' ')[0].toLowerCase(); if (!VERBW(w) && !rx('^(?:investigate|proliferate|populate|scry|surveil|connive|learn|clash|goad|open|manifest|cloak|meld|unlock|time|forage|collect|detain|bolster|support|adapt|assemble|planeswalk|waterbend|earthbend|airbend|firebend|blight|behold|endure|suspect|heist|conjure|seek|harness|prepare|face|activate|secretly|note|ignore|do|vote|have|don\'t|can|name)$').test(w)) return null;
    if (w === 'create') { const c = createVP(s); if (c) return c; }
    const r = tryRules(VERBW(w) || w, s); if (r) return r;
    if (w === 'have') { const h = SEQ(s.slice(5)); if (h) return h; }
    return DELEG(s);
  });
  const OBJV = (o, s) => {                                     // what an object does: "get +2/+2 until end of turn"
    const w = s.split(' ')[0].toLowerCase(), r = tryRules('o:' + (VERBW(w) || w), s); return r ? { ...r, s: o } : null;
  };
  // a clause with its subject: "that player draws a card", "~ deals 2 damage to any target", "target creature gains flying"
  const SV = memo(s => {
    const words = s.split(' ');
    for (let i = 1; i < Math.min(words.length, 34); i++) {
      const w = words[i].toLowerCase(), v = VERBW(w), md = MODAL[w]; if (!v && !md) continue;
      const subj = words.slice(0, i).join(' ').replace(rx(',$'), ''); if ((subj.match(rx('"', 'g')) || []).length % 2) continue;
      let vi = i + 1, also = 0; while (rx('^(?:also|each|then|both|instead|simultaneously|secretly)$').test(words[vi] || '') && md) { vi++; also = 1; }
      const rest = words.slice(i + 1).join(' '), p = PP(subj), o = NP(subj);
      if (md === 'may' && p) { const vp = rest.replace(rx('^(?:also|instead) '), ''), a = VP(vp) || SEQ(vp), b = a || p.p === 'you' ? null : VP(asYou(vp)) || SEQ(asYou(vp)); if (a || b) return { a: 'may', who: p, s: b ? { a: 'as', s: b } : a, txt: rest }; continue; }
      if (md) continue;
      const vp = v + (rest ? ' ' + rest : '').replace(rx('^ each '), ' ');
      if (p) { const a = VP(vp); if (a) return p.p === 'you' ? { a: 'by', p, s: a } : { a: 'by', p, s: a }; if (p.p !== 'you') { const b = VP(asYou(vp)); if (b) return { a: 'by', p, s: { a: 'as', s: b } }; } }
      if (o) { const a = OBJV(o, vp); if (a) return a; }
      if (!p && !o) { const l = TO(subj); if (l && l.length > 1) { if (l.every(q => q.pl)) { const a = VP(vp); if (a) return { a: 'by', p: { p: 'list', list: l.map(q => q.pl) }, s: a }; } if (l.every(q => q.ob)) { const a = OBJV({ q: 'list', list: l.map(q => q.ob) }, vp); if (a) return a; } } }
    }
    return null;
  });
  const NOF = ['draw', 'mill', 'life', 'dmg', 'tok', 'copytok', 'plCtr', 'mana'];
  const times = (n, q) => {                                    // "…for each creature you control"
    if (n.a === 'by' || n.a === 'may' || n.a === 'as') { const r = times(n.s, q); return r ? { ...n, s: r } : null; }
    if (NOF.includes(n.a) && n.n != null) return { ...n, n: { q: 'times', a: n.n, b: q } };
    if (n.a === 'ctr') return { ...n, k: n.k.map(k => ({ ...k, n: { q: 'times', a: k.n, b: q } })) };
    if (n.a === 'pump' && n.m) return { ...n, m: n.m.map(v => ({ q: 'times', a: v, b: q })) };
    if (n.a === 'pay') return { ...n, mul: q };
    if (n.a === 'engO' || n.a === 'eng' || n.a === 'engP') return n.prog.steps.length === 1 && ['pump', 'draw', 'life', 'token', 'damage', 'ctr'].includes(n.prog.steps[0].op) && !n.prog.steps[0].each ? { ...n, mul: q } : null;
    return null;
  };
  const each = (over, s) => {                                  // "For each opponent, …"  "For each creature exiled this way, …"
    const p = PP('each ' + over) || PP('each of ' + over); const r = SEQ(s); if (!r) return null;
    if (p) return { a: 'eachP', p, s: r };
    const o = NP('each ' + over) || NP(over) || (rx('^of ').test(over) ? NP(over.slice(3)) || NP('each ' + over) : null); if (o) return { a: 'eachO', o: toAll(o), s: r };
    const q = QTY('the number of ' + over); if (q != null) { const t = times(r, q); return t || { a: 'timesDo', n: q, s: r }; }
    return null;
  };
  const effReads = t => { try { const s = t.trim().replace(rx('^[a-z]', ''), ch => ch.toUpperCase()).replace(rx('\\.?$'), '.'); return !effectProgram(s).manual.length ? s : null; } catch (e) { return null; } };
  const ellip = (l, r) => {                                    // the subject and the verb of the part before, when the next part leaves them out
    const out = [r], lw = l.split(' '), f = lw[0].toLowerCase(); if (VERBW(f)) out.push(lw[0] + ' ' + r);
    const rw = (r.split(' ')[0] || '').toLowerCase();
    for (let i = 1; i < Math.min(lw.length, 20); i++) { const w = lw[i].toLowerCase(), subj = lw.slice(0, i).join(' '); if ((VERBW(w) || MODAL[w]) && (PP(subj) || NP(subj))) { if (rx('\\btarget\\b').test(subj)) { const o = PP(subj), pr = o ? (o.hi > 1 ? 'they' : 'that player') : (NP(subj) || {}).hi === 1 ? 'it' : 'they'; if (VERBW(rw)) out.push(pr + ' ' + r); if (MODAL[w] === 'may' && VERBW(rw)) out.push(pr + ' may ' + r); if (VERBW(w)) out.push(pr + ' ' + lw[i] + ' ' + r); if (MODAL[w] && !VERBW(rw)) out.push(pr + ' ' + lw[i] + ' ' + r); break; } if (VERBW(rw)) out.push(subj + ' ' + r); if (MODAL[w] === 'may' && VERBW(rw)) out.push(subj + ' may ' + r); if (VERBW(w)) out.push(subj + ' ' + lw[i] + ' ' + r); break; } }
    return out;
  };
  let DEEP = 0;
  const SEQ = memo(s0 => { if (DEEP > 14) return null; DEEP++; try { const r = seq0(s0); if (r) return r; const s = s0.trim().replace(rx('\\.$'), ''), e = !rx(PRON).test(noQ(s)) && !rx(', where x is ').test(s) ? engQ(s) : null; return e ? { a: 'eng', prog: e, txt: s } : null; } finally { DEEP--; } });
  const NOENG = new Set(['pileTop', 'exileTop', 'exile', 'gyExile', 'gy', 'mill', 'pileUntil', 'peekTop', 'peek', 'handPut', 'exileHand', 'gyAll', 'handPick', 'search', 'bounce', 'selfBack', 'tap']);
  const seq0 = s0 => {
    let s = s0.trim().replace(rx('\\.$'), ''), m; if (!s || s.length > 700) return null;
    if ((m = s.match(rx('^(?:then|and then|also|next|and),? (.+)$')))) return SEQ(m[1]);
    if (rx('^(?:rounded (?:up|down)|round (?:up|down) each time|piles can be empty|a deck can have .*)$').test(s)) return { a: 'nop' };
    { const e = !rx(PRON).test(noQ(s)) && !rx(', where x is ').test(s) ? engQ(s) : null; if (e && !e.steps.some(q => NOENG.has(q.op))) return { a: 'eng', prog: e, txt: s }; }
    { const r = tryRules('s:' + (s.match(rx('^[a-z~]*')) || [''])[0].toLowerCase(), s) || tryRules('s:*', s); if (r) return r; }
    if ((m = s.match(rx('^(.+?),? where x is (.+)$')))) { const q = QTY(m[2]), r = q != null && SEQ(m[1]); if (r) return { a: 'let', x: q, s: r }; const mm = m[2].match(rx('^(.+?), (then .+|and .+)$')); if (mm) { const q2 = QTY(mm[1]), r2 = q2 != null && SEQ(m[1] + ', ' + mm[2]); if (r2) return { a: 'let', x: q2, s: r2 }; } }
    // what comes first: conditions, durations, "for each", "at the beginning of …"
    if (rx('^(?:if|as long as|unless|until|for each|for as long as|during|at the beginning of|when|whenever|this turn|starting with|the next time|while|by|instead)\\b').test(s)) {
      const cs = []; let q = 0; for (let i = 0; i < s.length; i++) { if (s[i] === '"') q ^= 1; if (s[i] === ',' && !q) cs.push(i); }
      for (const i of cs) {
        const a = s.slice(0, i), b = s.slice(i + 1).trim();
        if ((m = a.match(rx('^if (.+)$')))) {
          const c = COND(m[1]); if (!c) continue;
          let t = b, ins = 0; if (rx('^instead,? ').test(t)) { t = t.replace(rx('^instead,? '), ''); ins = 1; } else if (rx(' instead$').test(t)) { t = t.replace(rx(',? instead$'), ''); ins = 1; } else if (rx('^(?:\\S+ ){0,3}instead ').test(t)) { const t2 = t.replace(rx('\\binstead '), ''); if (SEQ(t2)) { t = t2; ins = 1; } }
          const r = SEQ(t); if (r) return { a: 'if', c, s: r, ...(ins ? { ins: 1 } : {}) };
        }
        if ((m = a.match(rx('^for each (.+)$')))) { const r = each(m[1], b); if (r) return r; }
        if ((m = a.match(rx('^starting with you$')))) { const r = SEQ(b); if (r) return r; }
        if ((m = a.match(rx('^starting with .+$')))) { const r = SEQ(b); if (r) return r; }
        const d = DUR(a);
        if (d) { const r = SEQ(b + ' ' + a.toLowerCase()) || DURIN(b, a); if (r) return r; }
        if (rx('^at the beginning of (?:the|your) next (?:end step|upkeep|turn\'s upkeep|main phase|cleanup step)$|^at end of combat$|^at the beginning of (?:your next|the next turn\'s) (?:upkeep|end step|combat on your turn|main phase|draw step)$|^at the beginning of (?:that|this|the next) (?:turn\'s |player\'s next )?(?:end step|upkeep)$|^at the beginning of (?:that player\'s|their|target player\'s) next (?:upkeep|turn|draw step|end step)$').test(a)) { const r = SEQ(b); if (r) return { a: 'later', at: a.toLowerCase(), s: r, t: b }; }
      }
      if ((m = s.match(rx('^(whenever|when) (.+)$')))) { const r = TEMPT(s); if (r) return r; }
    }
    if ((m = s.match(rx("^(.+?),? (at the beginning of (?:the|your) next end step|at the beginning of the end step|at end of combat|at the beginning of (?:your next upkeep|the next turn's upkeep|the next upkeep|the next cleanup step)|at end of turn|at the beginning of the next turn's end step)(?: instead)?$")))) { const r = SEQ(m[1]); if (r) return { a: 'later', at: m[2].toLowerCase(), s: r, t: m[1] }; }
    const cl = CLA(s); if (cl) return cl;
    // two or more things: "A, then B", "A and B", "A, B, and C"
    const cuts = []; { let q = 0; for (let i = 0; i < s.length; i++) { if (s[i] === '"') q ^= 1; if (q) continue; const t = s.slice(i).match(rx('^(?:, then |; then |, and then | and then |; |, and |, | and | then )')); if (t) { cuts.push([i, t[0]]); if (t[0].length > 2) i += t[0].length - 2; } } }
    const pri = c => rx('then').test(c[1]) ? 0 : c[1] === '; ' ? 0 : 1;
    for (const c of cuts.slice().sort((x, y) => pri(x) - pri(y) || x[0] - y[0]).slice(0, 14)) {
      const l = s.slice(0, c[0]), r = s.slice(c[0] + c[1].length); let L = null;
      const ds = s.match(rx(' (until end of turn|this turn|until your next turn)$'));
      L = pri(c) && ds && !rx(' (?:until|this turn|for as long)').test(l) && rx("\\b(?:gets?|gains?|becomes?|has|have|loses?|can't|doesn't)\\b").test(l) ? CLA(l + ds[0]) : null; if (!L) L = pri(c) ? CLA(l) || seqL(l) : SEQ(l); let withD = 0; if (!L && ds) { L = CLA(l + ds[0]); withD = 1; } if (!L) continue;
      for (const t of ellip(l, r)) { const R = SEQ(t); if (R && !R.ins) return seq(L, R); }
    }
    // what comes last: "… unless …", "… if …", "… for each …"
    if ((m = s.match(rx('^(.+?),? unless (.+)$')))) { const r = !rx("\\b(?:can't|cannot) (?:attack|block|be)\\b").test(m[1]) && SEQ(m[1]), u = r && UNL(m[2]); if (u) return { a: 'unless', ...u, s: r }; }
    for (let i = s.length; (i = s.lastIndexOf(' if ', i - 1)) > 0;) { const a = s.slice(0, i), c = COND(s.slice(i + 4)); if (!c) continue; let ins = 0, a2 = a; if (rx(' instead$').test(a)) { a2 = a.replace(rx(',? instead$'), ''); ins = 1; } const r = SEQ(a2); if (r) return { a: 'if', c, s: r, ...(ins ? { ins: 1 } : {}) }; }
    for (let i = s.length; (i = s.lastIndexOf(' for each ', i - 1)) > 0;) { let over = s.slice(i + 10), more = null; const mm = over.match(rx('^(.+?) (until end of turn|this turn)$')); let head0 = s.slice(0, i); if (mm) { over = mm[1]; head0 += ' ' + mm[2]; } const q = QTY('the number of ' + over); if (q == null) continue; const r = SEQ(head0), t = r && times(r, q); if (t) return t; }
    { const w = noQ(s).replace(rx("\\bthat(?: (?:would|is|are|was|were|has|have|had|can|could|you|they|an? |target|your|its|share|shares|entered|attacked|blocked|died|costs?|deals?|dealt|isn't|aren't|don't|doesn't)|'s|'re)\\b", 'g'), ' '); if (w !== noQ(s) && !rx(PRON).test(w)) { const e = engQ(s); if (e) return { a: 'eng', prog: e, txt: s }; } }
    return null;
  };
  const seqL = l => { const m = l.match(rx(', | and ')); return m && l.length < 400 ? SEQ(l) : null; };
  const CLA = memo(s => {
    let m; if (rx('^(?:if|for each|when|whenever|at the beginning) ').test(s)) return null;
    if (rx('^(?:you may )?have ').test(s)) { const t = s.replace(rx('^(?:you may )?have '), ''), r = SEQ(t); if (r) return rx('^you may').test(s) ? { a: 'may', who: { p: 'you' }, s: r, txt: 'have ' + t } : r; }
    return VP(s) || SV(s) || DELEG(s) || SPECIAL(s);
  });
  // "until end of turn, …" in front of something that lasts by itself: "you may cast that card", "whenever …"
  const DURIN = (b, d) => { let m; if ((m = b.match(rx('^(whenever|when) .+$')))) return TEMPT(b + ' ' + d); return null; };
  // a trigger or a rule that lasts for the turn: put into the command zone as an emblem that goes away, when the game reads that line
  const TEMPT = s => {
    const m = s.match(rx('^(.+?)(?: (this turn|until end of turn|until your next turn))(,.+)?$')); let line = null, d = 'eot';
    if (m) { line = (m[1] + (m[3] || '')); d = DUR(m[2]); } if (!line) return null;
    line = line.replace(rx('^[a-z]', ''), ch => ch.toUpperCase()) + '.';
    return !rx("\\b(?:it|that creature|those|them|that player|this way)\\b").test(line.split(',')[0]) && !rx('~').test(line) && emblemReads(line) ? { a: 'rule', line, dur: d } : null;
  };
  const UNL = u => {                                           // "unless they pay {2}", "unless you control a Plains", "unless that player discards a card"
    const c = COND(u); if (c) return { c };
    const w = u.split(' ');
    for (let i = 1; i < Math.min(w.length, 8); i++) { const v = VERBW(w[i].toLowerCase()); if (!v) continue; const subj = w.slice(0, i).join(' '), p = PP(subj); if (p) { const vp = v + ' ' + w.slice(i + 1).join(' '), r = VP(vp) || (p.p === 'you' ? SEQ(vp) : SEQ(asYou(vp))); if (r) return { who: p, cost: r, t: vp }; } }
    return null;
  };
  const LASTRULE = memo(s => {                                 // "creatures you control can't be blocked this turn", "players can't gain life this turn"
    const m = s.match(rx('^(.+?) (this turn|until end of turn|until your next turn)$')); if (!m) return null;
    const line = m[1].replace(rx('^[a-z]', ''), ch => ch.toUpperCase()) + '.'; return !rx("\\b(?:it|that|those|them|they|target|~|this way|x)\\b").test(noQ(line)) && emblemReads(line) ? { a: 'rule', line, dur: DUR(m[2]) } : null;
  });
  const SPECIAL = s => {
    let m;
    if (rx("^(?:it|they) can't be regenerated(?: this turn)?$").test(s)) return { a: 'noRegen' };
    if (rx("^(?:you may )?choose new targets for (?:the |those |that )?cop(?:y|ies)$|^its controller may choose new targets for the copy$").test(s)) return { a: 'retarget', o: { q: 'tag', tag: 'copy' } };
    if ((m = s.match(rx("^(?:it|they|that creature|those creatures|the token|that land|he|she)(?:'s| is|'re| are) (?:still|no longer) .+$")))) return { a: 'nop' };
    if ((m = s.match(rx("^(?:you may )?spend mana as though it were mana of any (?:color|type) to cast (?:it|them|that spell|those spells|that card|those cards|spells this way)$|^mana of any (?:color|type) can be spent to cast (?:it|them|that spell|those spells)$|^you may spend (?:white|blue|black|red|green|colorless)? ?mana as though it were mana of any (?:color|type) to (?:cast|play) (?:it|them|that spell|those spells|that card|those cards|spells this way)$")))) return { a: 'anymana' };
    if ((m = s.match(rx("^(it|that creature|that token|the token|they|those creatures|the tokens|those tokens|he|she) (?:enters?|entered) (tapped|with .+)$")))) { const r = OBJV(NP(m[1]) || { q: 'it' }, 'enter ' + m[2]); if (r) return r; }
    return LASTRULE(s);
  };

  /* ----- a whole effect: line by line, sentence by sentence ----- */
  const ABWORD = "^(?:[A-Z][A-Za-z'’-]*(?:,? [A-Za-z'’-]+){0,5}) — (?=[A-Z{~])";
  const SQ = s => clone(SEQ(s));                               // SEQ's answers are kept for the next time: what is written on them has to be written on a copy
  const TEXTN = text => {
    const top = []; let ok = true; const bad = [];
    for (let line of String(text).split('\n')) {
      { const b = line.trim().match(rx('^(?:•\\s*|(?=(?:\\{P\\})+ — ))(?:((?:\\{P\\})+) — )?(?:[A-Z][A-Za-z\'’ -]{2,30} — (?=[A-Z{~]))?(.+)$')); if (b) { const md = top[top.length - 1], t = b[2].replace(rx('\\s*\\([^()"]*\\)', 'g'), '').trim(); if (md && md.a === 'modes' && (effReads(t) || TEXTN(t).ok)) { md.l.push({ t, cost: b[1] ? b[1].length / 3 : 0 }); continue; } ok = false; bad.push(line.trim()); continue; } }
      line = line.replace(rx('\\s*\\([^()"]*\\)', 'g'), '').trim(); if (!line) continue;
      let row = null; { const m = line.match(rx('^(\\d+)(?:\\s*[–—-]\\s*(\\d+)|(\\+| or (?:more|greater|less)))?\\s*\\|\\s*(.+)$')); if (m) { row = [rx('less').test(m[3] || '') ? 1 : +m[1], m[2] ? +m[2] : rx('less').test(m[3] || '') ? +m[1] : m[3] ? 999 : +m[1]]; line = m[4]; } }
      line = line.replace(rx(ABWORD, ''), '');
      const out = [];
      const ss = splitSents(line);
      for (let i = 0; i < ss.length; i++) {
        let s = ss[i].trim().replace(rx('\\.$'), ''), m; if (!s) continue;
        const pv = out.length ? out[out.length - 1] : top.length && !row ? top[top.length - 1] : null, setPv = n => { if (out.length) out[out.length - 1] = n; else top[top.length - 1] = n; };
        // two sentences that only mean something together
        const s2 = i + 1 < ss.length ? ss[i + 1].trim().replace(rx('\\.$'), '') : '';
        const pr = PAIR(s, s2); if (pr) { out.push(pr); i++; continue; }
        if (pv && (m = s.match(rx("^(?:then )?if (?:you|they|that player|the player|a player|any player|an opponent|its controller|he or she|that opponent|the opponent|one or more players|any opponent) (?:do|does|did), (.+)$")))) { let t = m[1], ins = 0; const r = SQ(t); if (r) { if (pv.a === 'may' || pv.a === 'try') { pv.then = pv.then ? seq(pv.then, r) : r; } else setPv({ a: 'try', s: pv, then: r }); continue; } bad.push(s); ok = false; continue; }
        if (pv && (m = s.match(rx("^(?:otherwise|if not|if (?:you|they|that player|the player|no one|no player|its controller|he or she|that opponent|the opponent|that creature's controller) (?:do|does|did)(?:n't| not)?(?: do so)?|if (?:no one|no player) does|if you can't(?: do so)?|if they can't|if that player can't|if the player can't),? (.+)$"))) && !rx("^if (?:you|they|that player) (?:do|does|did),").test(s)) { const r = SQ(m[1]); if (r) { if (['may', 'try', 'if', 'unless'].includes(pv.a)) { const at = deepIf(pv); at.els = at.els ? seq(at.els, r) : r; } else setPv({ a: 'try', s: pv, els: r }); continue; } bad.push(s); ok = false; continue; }
        if (pv && (m = s.match(rx("^when you (?:do|pay this cost one or more times), (.+)$|^when (?:that player|they|a player) (?:do|does), (.+)$")))) { const t = effReads(m[1] || m[2]); if (t) { const w = { a: 'when', t }; if (pv.a === 'may' || pv.a === 'try') pv.then = pv.then ? seq(pv.then, w) : w; else setPv({ a: 'try', s: pv, then: w }); continue; } bad.push(s); ok = false; continue; }
        { const md = MODEH(s); if (md) { out.push(md); continue; } if (pv && pv.a === 'modes' && !pv.l.length) { if (rx('^you may choose the same mode more than once$').test(s)) { pv.rep = 1; if (pv.paw == null && pv.hi > pv.l.length) pv.rep = 1; continue; } const q = s.match(rx('^if (.+?), (?:you may )?(?:instead )?choose (both|two|three|any number|one or more|one or both)(?: of them)?(?: instead)?$')); if (q) { const c = COND(q[1]), m2 = c && MODEH('choose ' + (q[2].toLowerCase() === 'both' ? 'two' : q[2])); if (m2) { pv.alt2 = { c, lo: rx('you may').test(s) ? pv.lo : m2.lo, hi: m2.hi }; continue; } } } }
        const r = SQ(s);
        if (!r) { ok = false; bad.push(s); continue; }
        if (r.a === 'nop') continue;
        if (r.a === 'post') { if (pv && post(pv, r, setPv)) continue; ok = false; bad.push(s); continue; }
        if (r.a === 'noRegen' && pv) { markNoRegen(pv); continue; }
        if (r.a === 'if' && r.ins && pv) { const { ins, ...q } = r; setPv({ ...q, els: pv, alt: 1 }); continue; }
        if (r.a === 'if' && r.ins) { ok = false; bad.push(s); continue; }
        out.push(r);
      }
      if (row) top.push({ a: 'row', lo: row[0], hi: row[1], s: { a: 'seq', l: out } }); else top.push(...out);
    }
    return { ok, l: top, bad };
  };
  const post = (pv, r, setPv) => { if (r.k === 'np') { pv.np = 1; return true; } if (r.k === 'xs') { const d = n => { if (!n || typeof n !== 'object') return null; if (n.a === 'dmg') { n.xs = 1; return n; } if (n.a === 'eng' && n.txt && n.prog.steps.some(q => q.op === 'damage')) { const v = clone(SV(n.txt)); if (v && v.a === 'dmg') return { ...v, xs: 1 }; } if (n.l) for (let i = 0; i < n.l.length; i++) { const v = d(n.l[i]); if (v) { n.l[i] = v; return n; } } if (n.s) { const v = d(n.s); if (v) { n.s = v; return n; } } return null; }, v = d(pv); if (v) { setPv(v); return true; } } return false; };
  const deepIf = n => (n.then && ['may', 'try', 'if'].includes(n.then.a) && !n.then.els && n.a !== 'if' ? n : n);
  const markNoRegen = n => { if (n.a === 'engO' && n.prog.steps[0].op === 'destroy') { const p = engQ("Destroy target permanent. It can't be regenerated."); if (p) n.prog = p; } for (const k of ['s', 'then', 'els']) if (n[k] && n[k].a) markNoRegen(n[k]); if (n.l) n.l.forEach(q => q.a && markNoRegen(q)); };
  const PAIR = (a, b) => {
    if (!b) return null; let m;
    // "You may cast target card from your graveyard. If that spell would be put into a graveyard, exile it instead."
    if ((m = b.match(rx("^if (?:that spell|a spell cast this way|that card|it|a card cast this way|an? .+? spell cast this way|those spells|the copy|this spell) would be put into (?:your|a|its owner's|their) graveyard(?: this turn)?, exile it instead$")))) { const r = SQ(a); if (r) { const c = findCast(r); if (c) { c.ex = 1; return r; } } return null; }
    if (rx("^(?:it's|they're|it is|they are|that token is|it) (?:an? |still |has |gains |gets )").test(b)) return null;
    return null;
  };
  const findCast = n => { if (!n || typeof n !== 'object') return null; if (n.a === 'cast') return n; for (const k of ['s', 'then', 'els']) { const r = findCast(n[k]); if (r) return r; } if (n.l) for (const q of n.l) { const r = findCast(q); if (r) return r; } return null; };

  /* ----- the targets, in the order they are read ----- */
  const clone = n => { if (!n || typeof n !== 'object') return n; if (Array.isArray(n)) return n.map(clone); const o = {}; for (const k in n) o[k] = k === 'prog' || k === 'st' ? n[k] : clone(n[k]); return o; };
  const LINK = (nodes, T) => {
    let grp = 100;
    const add = (n, spec) => {
      n.ti = T.length; const lo = n.lo, hi = n.hi, x = o => o && typeof o === 'object';
      if (x(hi)) { for (let i = 0; i < 8; i++) T.push({ ...spec, opt: true, grp, needX: i + 1, ...(lo === 0 ? {} : { must: true }) }); grp++; n.tn = 8; return; }
      const k = Math.min(hi, 10); for (let i = 0; i < k; i++) T.push(i < lo ? { ...spec, opt: false } : { ...spec, opt: true, grp }); grp++; n.tn = k;
    };
    let PER = null; const walk = n => {
      if (!n || typeof n !== 'object') return; if (Array.isArray(n)) { n.forEach(walk); return; }
      if (n.prog && n.a) { if (n.a === 'eng') { n.off = T.length; T.push(...n.prog.T); } for (const k in n) if (k !== 'prog') walk(n[k]); return; }
      if (n.a === 'eachP' && !PER) { PER = n.p; try { for (const k in n) if (k !== 'prog') walk(n[k]); } finally { PER = null; } return; }
      if (n.q === 'target' && PER && JSON.stringify(n.f || '').includes('"p":"that"')) { const t0 = T.length, h = Math.min(typeof n.hi === 'number' ? n.hi : 1, 5); n.ti = t0; n.tn = h; n.per = 1; for (let k = 0; k < 6; k++) for (let i = 0; i < h; i++) T.push({ ox: { f: n.f, other: n.other, seat: { p: PER, k } }, oxMust: n.lo > i ? 1 : 0, types: ['permanent'], non: [], adj: [], groups: [['permanent']], adjAny: [], ctrl: '', withs: '', loose: false, raw: n.f.txt, opt: true }); walk(n.f); return; }
      if (n.q === 'target') { add(n, { ox: { any: n.any, f: n.f, other: n.other, orP: n.orP }, types: n.any ? ['creature', 'planeswalker', 'battle', 'player'] : ['permanent'], non: [], adj: [], groups: [['permanent']], adjAny: [], ctrl: '', withs: '', loose: false, raw: n.any ? 'any' : n.f.txt + (n.orP ? ' or ' + n.orP : '') }); walk(n.f); return; }
      if (n.p === 'target') { add(n, { ox: { pl: 1, opp: n.opp, other: n.other, if: n.if }, types: [n.opp ? 'opponent' : 'player'], non: [], adj: [], groups: [[n.opp ? 'opponent' : 'player']], adjAny: [], ctrl: '', withs: '', loose: false, raw: n.opp ? 'opponent' : 'player' }); return; }
      for (const k in n) if (k !== 'st' && k !== 'h') walk(n[k]);
    };
    walk(nodes);
  };
  const parse = text => { const r = TEXTN(text); if (!r.ok || !r.l.length) return { bad: r.bad }; const l = clone(r.l), T = []; LINK(l, T); return { T, l }; };
