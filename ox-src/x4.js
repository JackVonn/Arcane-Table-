
  /* ---------- Lines that are true all the time ----------
     Z('pattern', e => ({ k: 'kind', … })) teaches one wording. lineSt(line) → { k, … , if: [conditions], not: [..] } or null; a line of several
     sentences becomes { k: 'many', l: [...] }. Only lines the reader above does not carry out are ever looked at (statics()), so nothing is done twice. */
  const Z = (tpl, fn) => { for (const t of [].concat(tpl)) { const w = t.match(new RegExp('^[a-z~]+', 'i')); V('z:' + (w && t[w[0].length] !== '|' && !rx('^[(\\[{<]').test(t) ? w[0].toLowerCase() : '*'), t, fn); } };
  const EXP = {};                                              // what the parts added later hand to the page: EXP.name = … becomes OX.name
  const zTry = s => { const w = (s.match(rx('^[a-z~]+', 'i')) || [''])[0].toLowerCase(); return (w && tryRules('z:' + w, s)) || tryRules('z:*', s); };
  const st1 = memo(s0 => {                                     // one sentence
    const s = s0.trim().replace(rx('\\.$'), ''); if (!s || s.length > 420) return null; let m, r, c;
    if ((r = zTry(s))) return r;
    const withIf = (rest, cd) => { const q = st1(rest); return q ? { ...q, if: [...(q.if || []), cd] } : null; };
    if ((m = s.match(rx('^(?:as long as|while|if) (.+)$')))) for (let i = m[1].indexOf(', '); i > 0; i = m[1].indexOf(', ', i + 1)) if ((c = COND(m[1].slice(0, i))) && (r = withIf(m[1].slice(i + 2), c))) return r;
    if ((m = s.match(rx('^during your turn, (.+)$')))) if ((c = COND("it's your turn")) && (r = withIf(m[1], c))) return r;
    if ((m = s.match(rx("^during turns other than yours, (.+)$")))) if ((c = COND("it's not your turn")) && (r = withIf(m[1], c))) return r;
    for (const w of [' as long as ', ' if ', ' while ', ' unless ']) for (let i = s.lastIndexOf(w); i > 0; i = s.lastIndexOf(w, i - 1)) if ((c = COND(s.slice(i + w.length))) && (r = withIf(s.slice(0, i), w === ' unless ' ? { c: 'not', x: c } : c))) return r;
    return null;
  });
  const lineSt = memo(line => {                                // a whole line
    const l = String(line).trim(), one = st1(l); if (one) return one;
    const ss = l.split(rx('(?<=\\.)\\s+(?=[A-Z~"])')).filter(Boolean); if (ss.length < 2) return null;
    const out = []; for (const s of ss) { const r = st1(s); if (!r) return null; out.push(r); }
    return { k: 'many', l: out };
  });
  // every such line at work now: [{ x, p, zone, s, line }]. A line works on the battlefield; one that speaks of another zone ({ zone: 'graveyard' } in its answer) works there.
  let STC = { seq: -1, g: null, l: [], busy: 0 };
  const LOOK = { battlefield: 1, graveyard: 1, command: 1, hand: 1, exile: 1, stack: 1 };
  const statics = k => {
    if (!G || !G.rules) return [];
    if (STC.busy) return k ? STC.l.filter(e => e.s.k === k) : STC.l;      // asked again while working the list out: what was true a moment ago
    if (STC.seq !== G.seq || STC.g !== G) {
      const old = STC.l; STC = { seq: G.seq, g: G, l: STC.g === G ? old : [], busy: 1 }; const out = [];
      try {
        G.players.forEach((pl, p) => { if (pl.lost) return; for (const z of ['battlefield', 'command', 'graveyard', 'exile', 'stack', 'hand']) for (const x of pl.z[z]) {
          if (x.faceDown || x.abil || (x.phased && z === 'battlefield')) continue;
          for (const line of z === 'battlefield' ? linesOf(x) : trigLines(x.card)) {
            const s = stLine(line, x.card); if (!s) continue;
            for (const e of s.k === 'many' ? s.l : [s]) if ((e.zone || 'battlefield').split('|').includes(z)) out.push({ x, p, zone: z, s: e, line });
          }
        } });
        STC.l = out; STC.l = out.filter(e => !e.s.if || e.s.if.every(c => { try { return cond(stX(e), c); } catch (er) { return false; } }));
      } finally { STC.busy = 0; }
    }
    return k ? STC.l.filter(e => e.s.k === k) : STC.l;
  };
  const stX = (e, more) => newX({ p: e.p, src: e.x, srcUid: e.x.uid, name: e.x.card.name, x: 0, tg: [], ...(more || {}) }, { T: [] });      // the eyes with which the line looks at the table: cond(stX(e), …), fit(stX(e), filter, ref), seatsOf(stX(e), who), num(stX(e), amount)
  // the reader's answer for a line of this card, or null when the game above already carries the line out (or nobody can read it)
  const STM = new Map();
  const stLine = (line, card) => {
    const key = (card.id || card.name) + '|' + line; let r = STM.get(key); if (r !== undefined) return r;
    r = null;
    if (!isTrigLine(line) && !/^•/.test(line) && !isKwLine(line) && !rx('\\b(Instant|Sorcery)\\b').test((card.type || '').split(' // ')[0]) && !rx('^[^:."]+: ').test(line)) {
      const gs = cardGrants(card).status.get(line);
      if (gs !== 'ok' && !(gs == null && staticRead0(line, card))) { r = lineSt(line) || lineSt(line.split(card.name.split(' // ')[0]).join('~')); if (r && gs === 'part' && !EXP.partOK) r = null; }
    }
    STM.set(key, r); return r;
  };
