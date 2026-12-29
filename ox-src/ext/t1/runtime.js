
  /* ====================== What a trigger waits for has happened ======================
     The page says what happens: OX.emit('enter' | 'zone' | 'cast' | …, facts). Every line at work that t1Read can take apart, and that the page's own code does not
     watch, is compared with it; a line that fits puts its ability on the stack. The facts (d): p = the player who did it, r = the object it happened to
     { uid, x, p, zone } as it was just before, l = several of them, from / to = zones, n = how many or how much, by = whose doing.
     Things that happen together ("one or more …", the damage of one combat, everything one instruction moves) are gathered in T1.pend and go on the stack once.
     An ability that speaks of "the first time each turn" is compared with G.oxT, a short plain list of what has happened this turn. */
  const T1 = { hold: 0, pend: new Map(), cause: null, late: [], sh: null, bid: 1, need: null, needG: null, life: new WeakMap(), craft: 0, zone: null, ent: null, by: null };
  const T1KW = new Set(['fight', 'evolve', 'train', 'explore', 'exploit', 'crew', 'saddle', 'crewed', 'saddled', 'enlist', 'mentor', 'renowned', 'monstrous', 'plotted', 'echo', 'cumPaid', 'cumNot', 'exert', 'foretell', 'investigate', 'proliferate', 'discover', 'surveil', 'scry', 'scryBottom', 'forage', 'clash', 'dread', 'solve', 'gift', 'evidence', 'ring', 'bearer', 'monarch', 'crime', 'connive', 'suspected']);
  const T1OFF = new Set(['stack']);                            // read, but the page has no place where it happens
  const t1Objs = n => [n.o, n.o2, n.wi, n.wi2, n.a, n.b, n.src, n.h, n.ab && n.ab.of].filter(Boolean).concat([n.at, n.to, n.ab && n.ab.tg].filter(q => q && Array.isArray(q.l)).flatMap(q => q.l.map(t => t.ob).filter(Boolean)));
  // can this event be seen at all? (what the words say, but the page can't tell yet, stays unwatched)
  const t1Can = (n, r) => {
    if (T1OFF.has(n.ev) || (n.o && n.o.l.some(a => a.f && a.f.mods.some(m => m.m === 'rand'))) || (n.ev === 'kw' && !T1KW.has(n.k)) ) return false;
    if (n.sp && n.sp.team || n.rnd || n.why) return false;
    if (n.ev === 'mana') { const m = t1ManaOf(r.eff); return m ? m.ok : !rx('\\badds?\\b.*\\bmana\\b|\\badds? (?:an additional )?\\{').test(r.eff); }
    return true;
  };
  // where a line works from: a card that brings itself back from the graveyard does so from there
  const t1Home = r => {
    const ME = '(?:~|this (?:card|creature|permanent|enchantment|artifact|land|vehicle))', e = r.eff.replace(rx('"[^"]*"', 'g'), '""'), h = r.head;
    if (r.l.some(n => t1Objs(n).some(o => o.l.some(a => a.k !== 'f' && a.k !== 'gycard' && a.k !== 'chosen' && a.k !== 'made')) || (n.c && n.c.c === 't1me' && !n.ex))) return r.l.some(n => n.ex) ? 'exile' : 'battlefield';
    if (rx('\\bif ' + ME + ' is (?:in your graveyard or )?on the battlefield\\b').test(e) && rx('\\bin your graveyard\\b').test(e)) return 'both';
    if (rx('\\b(?:if|while|as long as) ' + ME + ' is in your graveyard\\b').test(h + ', ' + e) || rx('\\b(?:return|cast|play|put|exile) ' + ME + ' from your graveyard\\b').test(e)) return 'graveyard';
    if (rx("\\bif " + ME + " is (?:exiled|suspended)\\b|\\bwhile (?:it's|" + ME + " is) exiled\\b").test(h + ', ' + e)) return 'exile';
    if (rx('^if ' + ME + ' is in your hand\\b').test(e) || rx('\\b(?:reveal|put|discard|cast) ' + ME + ' from your hand\\b').test(e)) return 'hand';
    return 'battlefield';
  };
  const t1Any = memo(line => { if (!isTrigLine(line)) return null; const r = t1Read(line); return r && r.l.every(n => t1Can(n, r)) ? { ...r, line, home: t1Home(r), evs: new Set(r.l.map(n => n.ev)) } : null; });
  const t1Old = memo(line => (trigWatched0(line) ? 1 : 0));
  const t1Mine = memo(line => { const r = t1Any(line); return r && (!t1Old(line) || t1Take(line, r)) ? r : null; });
  const t1Taken = memo(line => (t1Old(line) && t1Mine(line) ? 1 : 0));
  // can the page's own code tell what a phrase such as "nontoken creature you control" means? (fitsPhrase says no to everything when it can't)
  const t1Phrase = memo(raw => {
    const known = w => SPEC_TYPES.includes(w.toLowerCase()) || SPEC_ADJ.includes(w.toLowerCase()); let subs = 0;
    if (rx('\\bartifact creatures?\\b').test(raw)) return 0;      // a crewed Vehicle is one, too
    const mix = rx(' (?:and\\/)?or |, ').test(raw); let s = raw.replace(rx('\\bnon-?([A-Z][a-z\']+)\\b', ''), (t, w) => { if (known(w)) return 'non' + w.toLowerCase(); subs++; return ''; });
    s = s.replace(new RegExp('\\b([A-Z][a-z\'-]+)\\b(,? or |,? and\\/or |, )?', 'g'), (t, w) => { if (known(w)) return t; subs++; return ''; }).replace(rx('\\s+', 'g'), ' ').trim();
    const ty = SPEC_TYPES.some(t => rx('\\b' + t + 's?\\b').test(s)); if (subs && ty && mix) return 0; if (subs && !ty) s = 'permanent ' + s;      // "an artifact or Artificer"
    const sp = parseSpec(s); return sp.bad || sp.loose ? 0 : 1;
  });
  const t1OldObj = o => !o || o.l.every(a => a.k !== 'f' || (!a.ex.length && [a.f.txt, oneOf(a.f.txt)].some(t => t1Phrase(t))));
  // does the page's own code miss this event, or see it too often, although it knows the first words of the line?
  const t1Hard = (n, r) => {
    if (n.by && n.by.p && n.by.p.p === 'ench' && n.ev === 'draw' || (r.evs.size > 1 && (r.evs.has('faceup') || r.evs.has('discard')))) return true;
    switch (n.ev) {
      case 'cast': {
        const s = n.sp, line = r.line; if (s.self) return false; const m = line.match(CAST_RE);
        if (!m) return !(rx('^whenever enchanted (?:player|opponent) casts ').test(line) || rx('^whenever (?:you cast your|an opponent casts their|a player casts their) (?:second|third) spell each turn, ').test(line));
        if (['Creature', 'Instant', 'Artifact', 'Enchantment', 'Planeswalker', 'Sorcery', 'Artifact Creature — Elf'].some(t => ['', 'U', 'UG'].some(c => spellMatches(m[3], t + '|' + c) === null))) return true;
        const head = line.slice(0, line.length - m[5].length), tg = head.match(rx(' that targets ([^,]+),')); if (tg && !rx('^(?:~|this creature|this permanent)$').test(tg[1]) && !(rx('^(?:one or more |an? )').test(tg[1]) && !rx('\\b(?:only|or|you|player|opponent)\\b(?! controls?\\b)').test(tg[1]) && t1Phrase(oneOf(tg[1].replace(rx('^(?:one or more |an? )'), ''))))) return true;
        return rx(' from (?:their|a|your) (?!hand)').test(head);
      }
      case 'zone': if (n.o.l.some(a => a.k === 'f' && a.f.mods.some(m => m.m === 'cmp' && m.st === 'th')) || n.o.l.some(a => a.k === 'host') && rx('^(?:enchanted|equipped) (?!creature)[a-z]+ is put into ').test(r.head) || (rx('\\bdies?\\b').test(r.head) && n.o.l.some(a => a.k === 'f' && a.f.h.alts.some(l => l.some(h => h.k === 'type' && !h.not && h.v !== 'creature') && !l.some(h => h.v === 'creature'))))) return true;      // falls through
      case 'enter': case 'sac': case 'token': case 'untap': case 'destroy': return !t1OldObj(n.o) || (n.ev === 'sac' && !!(n.q || []).length) || (!!n.o && n.o.l.filter(a => a.k === 'f').length > 1);
      case 'tap': return !t1OldObj(n.o) || !!(n.o && n.o.many);
      case 'attack': return (!n.o && !!n.by && n.by.p.p === 'one' && !!n.at && !(n.wi && n.wi.n > 1) && n.at.l.some(q => q.pl && ['you', 'ench'].includes(q.pl.p.p))) || !t1OldObj(n.o) || !t1OldObj(n.wi) || !!(n.at && n.at.l.some(q => q.pl && q.pl.p.p === 'one' && (q.pl.p.opp || n.by)));
      case 'block': case 'unblocked': return !t1OldObj(n.a) || !t1OldObj(n.b) || !t1OldObj(n.o);
      case 'damage': return !t1OldObj(n.src) || !!(n.to && n.to.l.some(q => q.ob && !t1OldObj(q.ob)));
      case 'target': return !!(n.to && n.to.l && (n.to.l.length > 1 || n.to.l.some(q => q.ob && q.ob.l.length > 1 && q.ob.l.some(a => a.k === 'f' && a.f.h.spell)))) || !!(n.to && n.to.l && n.to.l.some(q => q.ob && !t1OldObj(q.ob)));
      case 'life': return !!(n.by && n.by.many);
      case 'discard': return !!n.o && n.o.l.some(a => a.k === 'f' && a.f.h.alts.some(l => l.some(h => h.not && h.v === 'land') && !l.some(h => h.not && h.v === 'creature')));      // "a nonland card"
      case 'draw': return !!(n.q || []).length || !!(n.nth && n.nth.includes(1));
    }
    return false;
  };
  // lines the page's own code watches, but not (or not always) as they are printed: they are carried out here instead
  const t1Take = (line, r) => {
    if (r.home !== 'battlefield') return !rx('\\bdies while (?:~|this card) is in your graveyard\\b').test(line);
    if (r.l.some(n => (n.q || []).some(q => q.t === 'first' || q.t === 'theirs') || t1Hard(n, r))) return true;
    if (r.l.every(n => n.ev === 'damage' && n.got && !n.src)) return true;                                       // "whenever ~ is dealt damage": once for all that is dealt at the same time
    return false;
  };
  // in an emblem "he", "~" and "the token" stand for something the emblem is not: such a line can't be left to it
  EXP.trigSelf = line => { const r = t1Mine(line); return !!r && !t1Old(line) && r.l.some(n => t1Objs(n).some(o => o.l.some(a => a.k !== 'f' && a.k !== 'gycard'))); };
  EXP.trigOf = line => t1Any(line); EXP.trigMine = line => t1Mine(line); EXP.trigTaken = line => !!t1Mine(line) && !(T1.sh && t1Old(line)); EXP.t1Read = t1Read; EXP.T1 = T1;

  /* ----- does it fit ----- */
  const t1Host = w => (w.x.att != null ? w.x.att : w.x.wasAtt != null ? w.x.wasAtt : w.z !== 'battlefield' ? w.x.lkAtt : null);
  const t1Pick = (w, k) => { const x = w.x; return k === 'num' ? (+x.chosenNum || +x.chosenAny || 0) : String(k === 'name' ? x.chosenName || x.chosenAny || '' : x.chosenAny || '').toLowerCase(); };
  const t1ExOK = (w, q, r, d) => {
    const c = r.x.card, X = w.X;
    switch (q.t) {
      case 'pip': return (String(c.mana || '').match(rx('\\{[^}]*\\}', 'g')) || []).some(t => t.toUpperCase().includes(q.v));
      case 'cols': { const s = colorsOf(c); return q.c.every(k => s.has(k)); }
      case 'ncol': return OPS[q.op](colorsOf(c).size, q.n);
      case 'ntype': return typesIn(cardTy(X, r)).length >= q.n;
      case 'ntg': return OPS[q.op](new Set((r.x.tg || []).filter(Boolean).map(t => (t.k === 'player' ? 'p' + t.p : t.uid))).size, q.n);
      case 'nameC': return !!t1Pick(w, 'name') && nameOf(r) === t1Pick(w, 'name');
      case 'mvC': { const v = t1Pick(w, 'any'); return v === 'odd' || v === 'even' ? (statOf(X, r, 'mv') % 2 === 1) === (v === 'odd') : false; }
      case 'mvN': return statOf(X, r, 'mv') === t1Pick(w, 'num');
      case 'numC': case 'numN': { const n = q.t === 'numN' ? q.n : t1Pick(w, 'num'), pt0 = String(c.pt || '').split('/'); return statOf(X, r, 'mv') === n || (pt0.length === 2 && (statOf(X, r, 'pw') === n || statOf(X, r, 'th') === n)); }
      case 'colC': { const k = w.x.chosenCol; return !!k && colorsOf(c).has(COLOR_WORD[String(k).toLowerCase()] || k); }
      case 'adv': return layoutOf(r.x.base || c) === 'adventure';
      case 'txt': return String(textOf(c) || '').toLowerCase().includes(q.v);
      case 'hask': return kwHas(c, q.v) || (r.zone === 'battlefield' && kws(r.x, r.p).has(q.v));
      case 'pw': return String(c.pt || '') !== '' && OPS[q.op](statOf(X, r, 'pw'), q.n);
      case 'tgs': return (r.x.tg || []).filter(Boolean).some(t => t1ToOK(w, q.to, t.k === 'player' ? { pl: t.p } : { ob: ref(t.uid) }, d));
      case 'stIn': return q.v.includes(statOf(X, r, q.s)) && (q.s === 'mv' || String(c.pt || '') !== ''); case 'kwIn': return q.v.some(v => kwHas(c, v) || (r.zone === 'battlefield' && kws(r.x, r.p).has(v)));
      case 'haspw': return String(c.pt || '') !== '';
      case 'notown': return r.x.owner !== (d.p != null ? d.p : r.p);
      case 'odd': return statOf(X, r, 'mv') % 2 === q.v;
      case 'share': { const v = q.o.some(o => refsOf(X, o).some(s => s.uid !== r.uid && q.of.some(k => shareOK(X, k, r, s)))); return q.not ? !v : v; }
      case 'notFirst': return t1Past(w, 'cast', d).some(e => e.p === d.p && (!q.f || fit(X, q.f, e.r)));
      case 'ctrl': return r.p === w.p;
      case 'ctrlE': return w.x.attP != null && r.p === w.x.attP;
      case 'pwBase': return isCreature(r.x) && pt(r.x, r.p)[0] > (parseInt(String(c.pt || '0').split('/')[0], 10) || 0);
      case 'hurtBy': return !!r.x.oxHb && r.x.oxHb.k === turnKey() && r.x.oxHb.l.includes(w.x.uid);
    }
    return false;
  };
  const t1AltOK = (w, a, r, d) => {
    const x = r.x;
    switch (a.k) {
      case 'self': return r.uid === w.x.uid;
      case 'host': return t1Host(w) === r.uid;
      case 'pair': return w.x.pair === r.uid;
      case 'chosen': return (w.x.oxCh || []).includes(r.uid);
      case 'made': return x.byU != null && x.byU === w.x.uid;
      case 'gycard': return r.zone === 'graveyard' && x.owner === w.p;
      case 'f': break; default: return false;
    }
    if (w.own || (a.oth && r.uid === w.x.uid) || (d.any && r.uid === w.x.uid)) return false;
    if (a.f.h.card && (x.token || x.copy || x.abil)) return false;      // a token is not a card
    if (d.ev === 'zone' && !a.f.h.card && !a.f.h.spell && r.zone !== 'battlefield') return false;      // "a creature" is one on the battlefield
    return fit(w.X, a.f, r) && a.ex.every(q => t1ExOK(w, q, r, d));
  };
  const t1Is = (w, o, r, d) => { if (!r) return false; if (d.sn && d.sn[r.uid]) w.X.snap[r.uid] = d.sn[r.uid]; return o.l.some(a => t1AltOK(w, a, r, d)); };
  const t1Subj = (o, r) => (o && o.l.length === 1 && o.l[0].k === 'self' ? 'self' : r ? r.uid : null);
  const t1WhoOK = (w, W, p, d) => {
    if (!W) return true; if (p == null || !G.players[p]) return false; const P = W.p, me = w.p; let v = false;
    switch (P.p) {
      case 'you': v = p === me; break; case 'opps': case 'others': v = p !== me; break; case 'all': v = true; break; case 'one': v = !P.opp || p !== me; break;
      case 'ench': v = w.x.attP === p; break; case 'chosen': v = w.x.chosenP === p; break; case 'monarch': v = G.monarch === p; break; case 'init': v = G.initiative === p; break; case 'active': v = G.active === p; break;
      case 'hostctrl': { const h = t1Host(w), f = h != null ? findInst(h) : null; v = !!f && f.p === p; break; }
      case 'mostLife': v = G.players[p].life === Math.max(...G.players.filter(q => !q.lost).map(q => q.life)); break;
      case 'oppsBut': v = p !== me && p !== d.p; break;
      case 'def': v = w.x.atkP === p; break;
      case 'itsown': v = !!d.r && d.r.x.owner === p; break;
      default: v = seatsOf(w.X, P).includes(p);
    }
    if (v && P.if) { const was = w.X.thatP; w.X.thatP = p; v = cond(w.X, P.if); w.X.thatP = was; }
    return v;
  };
  // a target: { pl: seat } or { ob: ref }
  const t1ToOK = (w, T, t, d) => T.l.some(q => (q.pl ? t.pl != null && t1WhoOK(w, q.pl, t.pl, d) : t.ob ? t1Is(w, q.ob, t.ob, d) : false));
  const t1FromOK = (w, F, d) => {
    if (!F || F.any) return true;
    if (F.z ? !F.z.includes(d.from) : F.not.includes(d.from) && (d.from !== 'hand' || d.fromP == null || d.fromP === d.p)) return false;
    if (!F.w || d.from === 'battlefield' || d.fromP == null) return true;
    return F.w === 'you' ? d.fromP === w.p : F.w === 'opps' ? d.fromP !== w.p : d.fromP === (d.p != null ? d.p : d.toP);
  };
  const t1SpOK = (w, s, d) => {
    const r = d.r; if (s === 1) return true; if (!r) return false; if (s.self) return r.uid === w.x.uid;
    if ((s.oth && r.uid === w.x.uid) || (s.kick && !r.x.kicked) || !t1FromOK(w, s.from, d) || (s.manaBy && !(d.paid || []).includes(w.x.uid))) return false;
    if (s.l.length && !s.l.some(a => t1AltOK(w, a, r, d))) return false;
    if (s.nth) { const k = t1Past(w, 'cast', d).filter(e => e.p === d.p && t1FromOK(w, s.from, e) && s.l.some(a => t1AltOK(w, a, e.r, e))).length + 1; if (!s.nth.includes(k)) return false; }
    return true;
  };
  const t1AbOK = (w, a, d) => a === 1 || !((a.nomana && d.mana) || (a.notap && d.tap) || (a.pip && !String(d.cost || '').toUpperCase().includes('{' + a.pip + '}')) || (a.kind && !a.kind.includes('activated') && !a.kind.includes(d.kind)) || (a.of && !t1Is(w, a.of, d.r, d)) || (a.tg && !(d.tg || []).some(t => t1ToOK(w, a.tg, t, d))) || (a.only && (d.tg || []).length !== 1));
  const t1CntOK = (o, n) => OPS[o.op || '>='](n, o.n || 1);
  const t1N = q => (q && q.many ? 1 : 0);
  const t1AtOf = a => (a.x.atkPW != null ? { ob: ref(a.x.atkPW) } : { pl: a.x.atkP });

  /* What each kind of event asks. An answer is null, or { us: the objects the words name, in order, p: "that player", n: "that much", sp: the spell or ability, g: what belongs to one group } */
  const MATCH = {
    cast: (w, n, d) => (t1WhoOK(w, n.by, d.p, d) && t1SpOK(w, n.sp, d) ? { p: d.p, sp: d.r.uid, cast: 1, u: d.r.uid, subj: 'sp' } : null),
    copy: (w, n, d) => (t1WhoOK(w, n.by, d.p, d) && t1SpOK(w, n.sp, d) ? { p: d.p, sp: d.r.uid, subj: 'sp' } : null),
    play: (w, n, d) => (t1WhoOK(w, n.by, d.p, d) && t1SpOK(w, n.sp, d) ? { p: d.p, us: d.land ? [d.r.uid] : [], sp: d.land ? null : d.r.uid } : null),
    countered: (w, n, d) => ((n.of === 'you' ? d.p === w.p : t1WhoOK(w, n.by, d.by, d) && (n.ab || !d.ab)) ? { p: d.p, us: [d.r.uid] } : null),
    activate: (w, n, d) => (t1WhoOK(w, n.by, d.p, d) && t1AbOK(w, n.ab, d) ? { p: d.p, sp: d.sk, us: d.r && d.r.uid !== w.x.uid ? [d.r.uid] : [], subj: t1Subj(n.ab.of, d.r) } : null),
    enter: (w, n, d) => {
      const r = d.r; if (!t1Is(w, n.o, r, d) || (n.tap != null && !!r.x.tapped !== !!n.tap) || (n.under && (n.under === 'you') !== (r.p === w.p)) || !t1FromOK(w, n.from, d) || (n.by && !t1WhoOK(w, n.by, d.p, d))) return null;
      if (n.how === 'without being played' && d.played) return null;
      return { us: [r.uid], p: r.p, subj: t1Subj(n.o, r), late: n.how && n.how !== 'without being played' ? n.how : null };
    },
    zone: (w, n, d) => {
      const r = d.r, T = n.to; d.any = n.from && n.from.any; if (d.any && w.z === 'left') return null; if (!t1FromOK(w, n.from, d) || (T.z && !T.z.includes(d.to)) || (T.not && T.not.includes(d.to)) || (T.w === 'you' && d.toP !== w.p) || (T.w === 'opps' && d.toP === w.p)) return null;
      if (n.cause && !(d.by && t1WhoOK(w, n.cause, d.by.p, d)) || !t1Is(w, n.o, r, d)) return null;
      return { us: [r.uid], p: T.w || rx('player.s graveyard').test(w.r.head) ? d.toP : r.p, subj: t1Subj(n.o, r), u: r.uid };
    },
    sac: (w, n, d) => (t1WhoOK(w, n.by, d.p, d) && t1Is(w, n.o, d.r, d) ? { us: [d.r.uid], p: d.p, subj: t1Subj(n.o, d.r), sn: 1 } : null),
    destroy: (w, n, d) => ((!n.cause || t1WhoOK(w, n.cause, d.by, d)) && t1Is(w, n.o, d.r, d) ? { us: [d.r.uid], p: n.cause ? d.by : d.r.p, subj: t1Subj(n.o, d.r), sn: 1 } : null),
    token: (w, n, d) => (t1WhoOK(w, n.by, d.p, d) ? d.l.filter(r => t1Is(w, n.o, r, d)).map(r => ({ us: [r.uid], p: d.p, subj: r.uid })) : null),
    discard: (w, n, d) => (t1WhoOK(w, n.by, d.p, d) && (!n.cause || (d.by && t1WhoOK(w, n.cause, d.by.p, d))) && t1Is(w, n.o, d.r, d) ? { us: [d.r.uid], p: n.cause ? d.by.p : d.p, subj: t1Subj(n.o, d.r) } : null),
    cycle: (w, n, d) => (t1WhoOK(w, n.by, d.p, d) && t1Is(w, n.o, d.r, d) ? { us: [d.r.uid], p: d.p, subj: t1Subj(n.o, d.r) } : null),
    mill: (w, n, d) => (t1WhoOK(w, n.by, d.p, d) ? d.l.filter(r => t1Is(w, n.o, r, d)).map(r => ({ us: [r.uid], p: d.p, subj: r.uid })) : null),
    draw: (w, n, d) => (t1WhoOK(w, n.by, d.p, d) && (!n.nth || (n.inStep ? !!d.step : n.nth.includes(d.nth))) && (!n.nameC || (!!d.r && t1ExOK(w, { t: 'nameC' }, d.r, d))) ? { us: d.r && rx('\\bthat card\\b|\\breveals? it\\b').test(w.r.eff) ? [d.r.uid] : [], p: d.p } : null),
    attack: (w, n, d) => {
      const at = a => !n.at || t1ToOK(w, n.at, t1AtOf(a), d), hp = a => (n.by && !(n.by.p.p === 'you') && !rx('\\bdefending player\\b').test(w.r.eff) ? d.p : a.x.atkP);
      if (n.o) {
        const l = d.l.filter(a => t1Is(w, n.o, a, d) && at(a)); if (!l.length || (n.alone && d.l.length !== 1)) return null;
        if (!t1N(n.o)) return l.map(a => ({ us: [a.uid], p: a.x.atkP, subj: t1Subj(n.o, a), u: a.uid }));
        const each = n.at && !n.at.many && n.at.l.some(q => q.pl && q.pl.p.p === 'one'), gs = each ? [...new Set(l.map(a => a.x.atkP))].map(p => l.filter(a => a.x.atkP === p)) : [l];
        return gs.filter(g => t1CntOK(n.o, g.length)).map(g => ({ us: g.map(a => a.uid), p: n.at && n.at.l[0].pl && n.at.l[0].pl.p.p === 'you' ? d.p : g[0].x.atkP, n: g.length, all: 1 }));
      }
      if (n.by && !t1WhoOK(w, n.by, d.p, d)) return null;
      const l = d.l.filter(at); if (!l.length) return null;
      if (n.wi && !n.by && !n.at && !d.l.some(a => t1Is(w, n.wi, a, d))) return null;
      if (n.tot != null && l.reduce((s, a) => s + Math.max(0, statOf(w.X, a, 'pw')), 0) < n.tot) return null;
      const each = n.at && !n.at.many && !n.once && n.at.l.some(q => q.pl && q.pl.p.p === 'one'), gs = each ? [...new Set(l.map(a => a.x.atkP))].map(p => l.filter(a => a.x.atkP === p)) : [l], out = [];
      for (const g of gs) {
        const m = n.wi ? g.filter(a => t1Is(w, n.wi, a, d)) : g; if (!m.length || (n.wi && t1N(n.wi) && !t1CntOK(n.wi, m.length))) continue;
        if (n.wi2) { const first = m[0], rest = g.filter(a => a.uid !== first.uid && t1Is(w, n.wi2, a, d) && (!n.diff || a.x.atkP !== first.x.atkP)); if (!t1CntOK(n.wi2, rest.length)) continue; }
        out.push({ us: n.wi && !t1N(n.wi) ? [m[0].uid] : m.map(a => a.uid), p: hp(m[0]), n: m.length, all: 1, subj: n.wi && !t1N(n.wi) ? t1Subj(n.wi, m[0]) : null });
      }
      return out;
    },
    unblocked: (w, n, d) => { const l = d.l.filter(a => t1Is(w, n.o, a, d) && (!n.at || t1ToOK(w, n.at, t1AtOf(a), d))); return t1N(n.o) ? (t1CntOK(n.o, l.length) && l.length ? [{ us: l.map(a => a.uid), p: l[0].x.atkP, n: l.length, all: 1 }] : null) : l.map(a => ({ us: [a.uid], p: a.x.atkP, subj: t1Subj(n.o, a) })); },
    block: (w, n, d) => {
      const pr = d.l.filter(q => (!n.a || t1Is(w, n.a, q.a, d)) && (!n.b || t1Is(w, n.b, q.b, d)) && (!n.at || t1ToOK(w, n.at, t1AtOf(q.a), d))); if (!pr.length) return null;
      const S = n.bd ? 'a' : 'b', O = n.bd ? 'b' : 'a', sj = n[S], ob = n[O], groups = [...new Set(pr.map(q => q[S].uid))].map(u => pr.filter(q => q[S].uid === u));
      const k = (q, us, more) => ({ us, p: n.bd ? q.b.p : q.a.p, subj: t1Subj(sj, q[S]), ...more });
      if (t1N(sj)) return t1CntOK(sj, groups.length) ? [k(pr[0], groups.map(g => g[0][S].uid), { n: groups.length, all: 1 })] : null;
      if (!ob) return groups.map(g => k(g[0], n[S].l[0].k === 'self' ? [g[0][O].uid] : [g[0][S].uid]));
      if (t1N(ob)) return groups.filter(g => t1CntOK(ob, new Set(g.map(q => q[O].uid)).size)).map(g => k(g[0], g.map(q => q[O].uid), { n: g.length, all: 1 }));
      return pr.map(q => k(q, t1Subj(sj, q[S]) === 'self' || sj.l[0].k === 'host' ? [q[O].uid] : [q[S].uid, q[O].uid]));
    },
    damage: (w, n, d) => {
      if (n.cmb != null && !!d.cmb !== !!n.cmb) return null; if (n.src && !t1Is(w, n.src, d.r, d)) return null; if (n.to && !t1ToOK(w, n.to, d.tgt, d)) return null; if (n.xs && !(d.xs > 0)) return null;
      const to = d.tgt.ob, sid = d.r ? d.r.uid : -1, k = { n: n.xs ? d.xs : d.n, us: [], p: d.tgt.pl != null ? d.tgt.pl : to.p, amt: n.amt, u: sid };
      if (n.tough && !(to && statOf(w.X, to, 'th') === d.n)) return null;
      if (d.tgt.pl != null && n.src && n.to && n.to.l.every(q => q.pl && q.pl.p.p === 'you')) k.p = d.r.p;
      const self = q => q && q.l.length === 1 && q.l[0].k === 'self';
      if (n.src && !self(n.src) && d.r) k.us.push(sid); if (to && !(n.to && n.to.l.length === 1 && n.to.l[0].ob && self(n.to.l[0].ob))) k.us.push(to.uid);
      k.subj = n.got ? (to ? t1Subj(n.to.l.length === 1 && n.to.l[0].ob || null, to) : null) : t1Subj(n.src, d.r); k.sum = 1;
      if (n.src && t1N(n.src)) k.g = n.to && !n.to.many ? 'to' + (to ? to.uid : 'p' + d.tgt.pl) : ''; else if (n.got) k.g = 'to' + (to ? to.uid : 'p' + d.tgt.pl) + (n.src ? '/' + sid : ''); else k.g = 'by' + sid + (n.to && !n.to.many ? '/' + (to ? to.uid : 'p' + d.tgt.pl) : '');
      return k;
    },
    prevented: (w, n, d) => (t1ToOK(w, n.to, d.tgt, d) ? { n: d.n, sum: 1, g: '', p: d.tgt.pl } : null),
    ctr: (w, n, d) => {
      const c = n.c; if ((c.kind && c.kind !== d.kind) || (n.by && !t1WhoOK(w, n.by, d.p, d)) || !t1ToOK(w, n.to, d.tgt, d)) return null;
      const to = d.tgt.ob, k = { us: to && to.uid !== w.x.uid ? [to.uid] : [], p: d.tgt.pl != null ? d.tgt.pl : to.p, n: d.n, subj: to ? (to.uid === w.x.uid ? 'self' : to.uid) : null, u: to ? to.uid : null };
      if (c.nth) return d.was < c.nth && d.now >= c.nth ? k : null; if (c.min && d.n < c.min) return null;
      if (n.to.many) return { ...k, sum: 1, g: '' };
      return c.many ? k : Array.from({ length: Math.min(d.n, 40) }, () => ({ ...k, n: 1 }));
    },
    ctroff: (w, n, d) => { const c = n.c, to = d.tgt.ob; if ((c.kind && c.kind !== d.kind) || (n.by && !t1WhoOK(w, n.by, d.p, d)) || !t1ToOK(w, n.to, d.tgt, d) || (c.last && d.now > 0) || (c.min && d.n < c.min)) return null; const k = { us: to.uid !== w.x.uid ? [to.uid] : [], p: to.p, n: d.n, subj: to.uid === w.x.uid ? 'self' : to.uid }; return c.many || c.last ? k : Array.from({ length: Math.min(d.n, 40) }, () => ({ ...k, n: 1 })); },
    energy: (w, n, d) => (t1WhoOK(w, n.by, d.p, d) ? { p: d.p, n: d.n } : null),
    life: (w, n, d) => { if (!t1WhoOK(w, n.by, d.p, d) || (n.sg && n.sg !== Math.sign(d.n)) || (n.amt && !OPS[n.amt.op](Math.abs(d.n), n.amt.n)) || (n.cause && !(d.by && t1WhoOK(w, n.cause, d.by.p, d)))) return null; if (n.bySp && !(d.by && !d.by.ab && d.by.r && t1SpOK(w, n.bySp, { ev: 'cast', p: d.by.p, r: d.by.r, sn: { [d.by.r.uid]: d.by.sn } }))) return null; return { p: d.p, n: Math.abs(d.n), ...(t1N(n.by) ? { g: '' } : {}) }; },
    paylife: (w, n, d) => (t1WhoOK(w, n.by, d.p, d) ? { p: d.p, n: d.n } : null),
    tap: (w, n, d) => (t1Is(w, n.o, n.by && d.r ? { ...d.r, x: { ...d.r.x, tapped: false, card: d.r.x.card } } : d.r, d) && (!n.by || t1WhoOK(w, n.by, d.p, d)) ? { us: [d.r.uid], p: d.r.p, subj: t1Subj(n.o, d.r), u: d.r.uid } : null),
    untap: (w, n, d) => (t1Is(w, n.o, d.r, d) && (!n.by || t1WhoOK(w, n.by, d.p, d)) ? { us: [d.r.uid], p: d.r.p, subj: t1Subj(n.o, d.r), u: d.r.uid } : null),
    mana: (w, n, d) => (t1WhoOK(w, n.by, d.p, d) && t1Is(w, n.o, d.r, d) ? { us: [d.r.uid], p: d.p, subj: t1Subj(n.o, d.r) } : null),
    target: (w, n, d) => {
      if (n.once) return t1WhoOK(w, n.by, d.p, d) ? { p: d.p, sp: d.r ? d.r.uid : null } : null;
      const s = n.sr; if (s.by && (s.by === 'you') !== (d.p === w.p)) return null;
      if (d.sp ? !s.sp || !t1SpOK(w, s.sp, { ...d, ev: 'cast' }) : !s.ab || !(s.ab === 1 || t1AbOK(w, s.ab, { ...d, r: d.src }))) return null;
      const seen = new Set(), l = d.tg.filter(t => { const k = t.pl != null ? 'p' + t.pl : t.ob ? t.ob.uid : null; if (k == null || seen.has(k) || !t1ToOK(w, n.to, t, d)) return false; seen.add(k); return true; }); if (!l.length) return null;
      const k = t => ({ us: t.ob && t.ob.uid !== w.x.uid ? [t.ob.uid] : [], p: d.p, sp: d.r ? d.r.uid : null, subj: t.ob ? (t.ob.uid === w.x.uid ? 'self' : t.ob.uid) : null, u: t.ob ? t.ob.uid : null });
      return n.to.many ? [{ us: l.map(t => (t.ob ? t.ob.uid : null)).filter(u => u != null), p: d.p, sp: d.r ? d.r.uid : null, n: l.length, all: 1 }] : l.map(k);
    },
    attach: (w, n, d) => (t1Is(w, n.o, d.r, d) && t1Is(w, n.h, d.h, d) ? { us: [d.r, d.h].filter(r => r.uid !== w.x.uid).map(r => r.uid), p: d.h.p, subj: t1Subj(n.o, d.r) } : null),
    unattach: (w, n, d) => (t1Is(w, n.o, d.r, d) && (!n.h || !d.h || t1Is(w, n.h, d.h, d)) ? { us: d.h ? [d.h.uid] : [], p: d.h ? d.h.p : d.r.p, subj: t1Subj(n.o, d.r) } : null),
    control: (w, n, d) => ((!n.lose || t1WhoOK(w, n.lose, d.fromP, d)) && (!n.gain || t1WhoOK(w, n.gain, d.toP, d)) && t1Is(w, n.o, d.r, d) ? { us: d.r.uid === w.x.uid ? [] : [d.r.uid], p: n.gain && n.gain.p.p !== 'you' ? d.toP : d.fromP, subj: t1Subj(n.o, d.r) } : null),
    faceup: (w, n, d) => (t1Is(w, { ...n.o, l: n.o.l.map(a => (a.k === 'f' && a.f.h.alts.some(l => l.some(h => h.v === 'face-down')) ? { ...a, f: { ...a.f, h: { ...a.f.h, alts: a.f.h.alts.map(l => l.filter(h => h.v !== 'face-down')) } } } : a)) }, d.r, d) && (!n.by || t1WhoOK(w, n.by, d.p, d)) ? { us: [d.r.uid], p: d.r.p, subj: t1Subj(n.o, d.r) } : null),
    transform: (w, n, d) => (t1Is(w, n.o, d.r, d) && (!n.into || fit(w.X, n.into, d.r)) ? { us: [d.r.uid], p: d.r.p, subj: t1Subj(n.o, d.r) } : null),
    phaseout: (w, n, d) => (t1Is(w, n.o, d.r, d) ? { us: [d.r.uid], p: d.r.p, subj: t1Subj(n.o, d.r) } : null),
    phasein: (w, n, d) => (t1Is(w, n.o, d.r, d) ? { us: [d.r.uid], p: d.r.p, subj: t1Subj(n.o, d.r) } : null),
    kw: (w, n, d) => {
      if (n.k !== d.k || (n.by && !t1WhoOK(w, n.by, d.p, d)) || (n.win != null && !!n.win !== !!d.win) || (n.o2 && !t1Is(w, n.o2, d.r2, d))) return null;
      if (!n.o) return { p: d.p, us: d.r ? [d.r.uid] : [], n: d.n };
      const l = (d.l || [d.r]).filter(r => t1Is(w, n.o, r, d)), two = d.r2 && d.r2.uid !== w.x.uid ? [d.r2.uid] : []; if (!l.length) return null;
      return t1N(n.o) ? [{ us: l.map(r => r.uid), p: l[0].p, n: l.length, all: 1 }] : l.map(r => ({ us: [...(r.uid === w.x.uid ? [] : [r.uid]), ...(n.o2 ? two : [])], p: r.p, subj: t1Subj(n.o, r), u: r.uid }));
    },
    shuffle: (w, n, d) => (t1WhoOK(w, n.by, d.p, d) && (!n.eff || !!d.by) && (!n.own || (d.by && d.by.p === d.p)) ? { p: d.p } : null),
    search: (w, n, d) => (t1WhoOK(w, n.by, d.p, d) ? { p: d.p } : null),
    lose: (w, n, d) => (t1WhoOK(w, n.by, d.p, d) ? { p: d.p } : null),
    coin: (w, n, d) => (t1WhoOK(w, n.by, d.p, d) && !!n.win === !!d.win ? { p: d.p } : null),
    roll: (w, n, d) => { if (!t1WhoOK(w, n.by, d.p, d)) return null; const k = v => ({ p: d.p, roll: v, n: v }); if (n.many) return { ...k(d.l.reduce((a, b) => a + b.v, 0)), rolls: d.l.map(q => q.v), g: '', sum: 1 }; if (n.nth) return d.nth <= n.nth && d.nth + d.l.length > n.nth ? k(d.l[n.nth - d.nth].v) : null; return d.l.filter(q => (n.top ? q.v === q.d : !n.v ? true : n.v.in ? n.v.in.includes(q.v) : OPS[n.v.op](q.v, n.v.n))).map(q => k(q.v)); },
    trigger: (w, n, d) => { if (n.saga) return d.saga && t1Is(w, n.o, d.r, d) ? { us: [d.r.uid], p: d.r.p, sp: d.sk } : null; if (d.cz !== n.cz || !d.cr || (n.own && d.cr.uid !== d.r.uid) || (n.o && !t1Is(w, n.o, d.cr, d)) || d.r.uid === w.x.uid && !n.own && d.self) return null; return { p: d.p, sp: d.sk, us: [] }; },
    resolved: (w, n, d) => (d.saga && t1Is(w, n.o, d.r, d) ? { us: [d.r.uid], p: d.r.p } : null),
    step: (w, n, d) => (d.k.split('|').includes(n.k) && t1WhoOK(w, n.of, d.p, d) ? { p: d.p, us: n.of && n.of.p.p === 'hostctrl' ? [t1Host(w)] : [] } : null),
  };

  /* ----- what has already happened this turn ----- */
  const t1Slim = r => ({ u: r.uid, q: r.p, z: r.zone, o: r.x.owner, ...(r.x.token ? { t: 1 } : {}), ...(r.x.cmdr ? { m: 1 } : {}), ...(r.x.atkP != null ? { a: r.x.atkP } : {}), c: [r.x.faceDown ? '' : r.x.card.name, r.x.card.mana || '', r.x.card.cmc || 0, r.x.card.col || '', r.x.faceDown ? 'Creature' : r.x.card.type || '', r.x.card.pt || ''] });
  const t1Wide = s => (s ? { uid: s.u, p: s.q, zone: s.z, past: 1, x: { uid: s.u, owner: s.o, token: !!s.t, cmdr: !!s.m, atkP: s.a, counters: {}, card: { id: 'was', name: s.c[0], mana: s.c[1], cmc: s.c[2], col: s.c[3], type: s.c[4], pt: s.c[5], text: '' } } } : null);
  const t1Needs = () => {                                      // which events some card of this game counts
    let k = 0; for (const pl of G.players) for (const z in pl.z) k += pl.z[z].length;
    if (T1.needG === G && T1.need && T1.needK === k) return T1.need; const s = new Set(['cast']); T1.needG = G; T1.need = s; T1.needK = k;
    for (const pl of G.players) for (const z in pl.z) for (const x of pl.z[z]) for (const line of trigLines(x.card)) { const r = (T1.sh ? t1Any : t1Mine)(line); if (r) for (const n of r.l) if ((n.q || []).some(q => q.t === 'first')) s.add(n.ev); }
    return s;
  };
  const t1Note = (ev, d) => {
    if (!t1Needs().has(ev)) return; const k = turnKey(); if (!G.oxT || G.oxT.k !== k) G.oxT = { k, l: [] };
    for (const r of ev === 'roll' ? [null] : d.l || [d.r || null]) { if (G.oxT.l.length >= 160) return; const e = { e: ev, b: d.b, p: d.p }; for (const q of ['from', 'to', 'fromP', 'toP', 'n', 'k', 'kind', 'cmb', 'win', 'was', 'now']) if (d[q] != null) e[q] = d[q]; if (r) e.r = t1Slim(r); const tm = t => (t.pl != null ? { pl: t.pl } : { ob: t1Slim(t.ob) }); if (d.tgt) e.tg = tm(d.tgt); if (d.tg) { e.tl = d.tg.map(tm); e.sp = d.sp ? 1 : 0; e.ab = d.kind || ''; if (d.src) e.sr = t1Slim(d.src); } G.oxT.l.push(JSON.parse(JSON.stringify(e))); }
  };
  const t1Past = (w, ev, d) => (G.oxT && G.oxT.k === turnKey() ? G.oxT.l : []).filter(e => e.e === ev && e.b !== d.b).map(e => { const r = t1Wide(e.r); const tm = t => (t.pl != null ? { pl: t.pl } : { ob: t1Wide(t.ob) }); return { ...e, ev, r, l: r ? [r] : [], tgt: e.tg ? tm(e.tg) : null, tg: e.tl ? e.tl.map(tm) : null, src: e.sr ? t1Wide(e.sr) : null }; });

  /* ----- when it counts ----- */
  const t1Quals = (w, n, d, k) => (n.q || []).every(q => {
    switch (q.t) {
      case 'turn': return q.w === 'you' ? G.active === w.p : q.w === 'opps' ? G.active !== w.p : G.active === (d.p != null ? d.p : d.r ? d.r.p : null);
      case 'phase': return (q.l.includes(phase()) || (q.decl && ['attack', 'unblocked', 'block'].includes(d.ev))) && (!q.w || G.active === w.p);
      case 'emerge': return w.x.oxEm === turnKey(); case 'theirs': return (G.active === k.p) !== q.not; case 'untap': return !!d.unt && G.active === w.p; case 'craft': return !!T1.craft; case 'nop': return true; case 'monarch': return G.monarch === w.p; case 'saddled': return w.x.saddledT === turnKey();
      case 'if': return cond(w.X, q.c);
      case 'first': {
        if (q.w === 'you' && G.active !== w.p) return false; const n0 = { ...n, q: n.q.filter(z => z.t !== 'first') }, one = !n.by && k.u != null;
        return !t1Past(w, n.ev, d).some(e => [].concat(MATCH[n.ev](w, n0, e) || []).some(m => (!one || m.u === k.u) && t1Quals(w, n0, e, m)));
      }
    }
    return false;
  });

  /* ----- the ability goes on the stack ----- */
  const t1LK = rx("\\b(?:its|his|her|their|that (?:creature|permanent|artifact|land|token|card)'s) (?:power|toughness|mana value|loyalty|total power)\\b|\\bcounters? on (?:it|that (?:creature|permanent))\\b");
  const t1Push = (w, n, k) => {
    const r = w.r; if (!G.players[w.p] || G.players[w.p].lost) return;
    let eff = r.eff; const us = [...new Set((k.us || []).filter(u => u != null && (k.all || u !== w.x.uid)))], ctx = {}, many = rx('\\bthat (?:much|many)\\b', 'g');
    if (k.n != null && many.test(eff)) { const e2 = eff.replace(rx('\\bthat (?:much|many)\\b', 'g'), String(k.n)); if (!effectProgram(e2).manual.length || k.roll != null || effectProgram(eff).manual.length) eff = e2; else k.keep = 1; }
    if (k.subj === 'self' && us.length) eff = itIsSelf(eff);
    eff = eff.replace(rx("^(if (?:~|this [a-z]+)(?: |'s )[^,]*, (?:then )?(?:you may have )?)it('s)?\\b"), (t, a, b) => a + '~' + (b || ''));      // "if this permanent is an enchantment, it becomes …"
    if (k.p != null) ctx.hitP = k.p; if (k.sp != null) ctx.spell = k.sp;
    if (k.cast) { ctx.caster = k.p; const f = findInst(k.sp); if (f) ctx.spent = +f.x.spent || 0; }
    const lk = k.sns && t1LK.test(eff);
    if (k.all || us.length > 1 || k.roll != null || k.keep || (lk && !LEAVING)) {
      const X = stX(w); X.thatP = k.p != null ? k.p : null; if (k.sns) for (const u of us.slice(0, 60)) if (k.sns[u]) X.snap[u] = k.sns[u];
      if (k.sp != null) mention(X, [k.sp]);
      if (k.all) { if (us.length) mention(X, us.slice(0, 60)); } else { for (const u of us) mention(X, [u]); if (us.length > 1 && typeof k.subj === 'number' && us.includes(k.subj)) X.it = [k.subj]; }
      if (k.n != null) X.n = k.n; if (k.roll != null) { X.roll = k.roll; if (k.rolls) X.rolls = k.rolls; }
      ctx.oxf = save(X); if (us.length || k.sp == null) delete ctx.spell; if (!us.length && k.sp != null) ctx.spell = k.sp;
    } else if (us.length === 1) ctx.ent = us[0];
    { const m = eff.match(rx('^if (.+?), ')), c = m && k.roll == null ? COND(m[1]) : null; if (c && effectProgram(eff).ox) { const X = newX({ p: w.p, src: w.x, srcUid: w.x.uid, name: w.x.card.name, x: 0, tg: [], hitP: ctx.hitP, spell: ctx.spell, it: ctx.ent, oxf: ctx.oxf }, { T: [] }); let v = true; try { v = cond(X, c); } catch (e) { v = true; } if (!v) return; } }
    if (T1.sh) { T1.sh.push({ u: w.x.uid, line: r.line, ev: n.ev, us, p: k.p, n: k.n, ent: ctx.ent, ox: ctx.oxf ? 1 : 0, eff, mine: !!t1Mine(r.line) }); return; }
    pushAbility(w.x, w.p, eff.trim(), { ctx, kind: 'trig' });
  };
  // several that belong together: on the stack once, when everything that happens at this moment has happened
  const flush = () => {
    if (BATCH || T1.hold || T1.zone && T1.zone.length) return; T1.bid++; T1.ent = null; if (!T1.pend.size) return;
    const l = [...T1.pend.values()]; T1.pend.clear();
    for (const e of l) {
      if (!e.ok(e)) continue; const k = { ...e.k, us: [...e.us], n: e.sum ? e.n : e.k.n != null && !e.many ? e.k.n : e.us.size || e.n, sns: e.sns };
      if (e.many) k.all = 1; if (e.rolls) { k.roll = e.n; k.rolls = e.rolls; } if (e.k.amt && !OPS[e.k.amt.op](k.n, e.k.amt.n)) continue;
      const go = () => t1Push(e.w, e.node, k); if (e.cz) causing(e.cz.k, e.cz.x, e.cz.p, go); else go();
    }
  };
  const t1Queue = (w, n, i, k) => {
    const many = [n.o, n.src].some(o => t1N(o)) && !k.all, O = [n.o, n.src].find(o => t1N(o)), grp = k.g != null ? k.g : many ? (n.by && !['you'].includes(n.by.p.p) ? 'p' + k.p : '') : null;
    if (k.amt && !k.sum && !OPS[k.amt.op](k.n, k.amt.n)) return;
    if (grp == null) { t1Push(w, n, k); return; }
    const key = w.x.uid + '|' + w.p + '|' + w.r.line + '|' + i + '|' + grp; let e = T1.pend.get(key);
    if (!e) { e = { w, node: n, k, us: new Set(), n: 0, sum: !!k.sum, many, sns: {}, cz: CAUSE, ok: q => !many || t1CntOK(O, n.ev === 'damage' ? 99 : q.us.size || 1) }; T1.pend.set(key, e); }
    for (const u of k.us || []) if (u != null) { e.us.add(u); if (k.sns && k.sns[u]) e.sns[u] = k.sns[u]; } e.n += k.n != null ? k.n : 1; if (k.rolls) e.rolls = [...(e.rolls || []), ...k.rolls];
  };

  /* ----- who is watching ----- */
  const FAR = new WeakMap(), t1Far = card => { let l = FAR.get(card); if (!l) { l = trigLines(card).map(t => (T1.sh ? t1Any : t1Mine)(t)).filter(r => r && r.home !== 'battlefield'); if (!T1.sh) FAR.set(card, l); } return l; };
  const t1SelfNode = n => (n.sp && n.sp.self) || [n.o, n.wi, n.src, n.a, n.b].some(o => o && o.l.some(a => a.k === 'self')) || (n.to && Array.isArray(n.to.l) && n.to.l.some(t => t.ob && t.ob.l.some(a => a.k === 'self')));
  // Lines that another part of the reader fires itself when it is built in (it was written at the same time): the dispatcher leaves the moment to it, so nothing happens twice.
  const T1E = [
    [() => typeof e4FromLib === 'function', '^when (?:~|this card) is put into (?:your|a) graveyard from your library, '],
    [() => typeof e4Nat === 'function', '^when you roll a natural 20, return this card from your graveyard to your hand\\.?$'],
    [() => typeof e4GyUpkeep === 'function', '^at the beginning of your upkeep, if (?:you have more cards in hand than each opponent|an opponent has no cards in hand), you may return this card from your graveyard to your hand\\.?$'],
    [() => typeof e4LifeState === 'function', '^when you have \\d+ or more life, '],
    [() => typeof e4Cast === 'function', '^when you cast an? [a-z]+ planeswalker spell, exile this card from your graveyard\\. '],
    [() => typeof e2gyL === 'function', '^whenever an? [^,]+? you control enters, you may (?:pay [^.]+\\. If you do, )?return this card from your graveyard to your hand\\.?$', 1],
    [() => typeof e2gyL === 'function', '^whenever you scry, if you control an? [a-z]+, you may exile this card from your graveyard\\. ', 1],
    [() => typeof e2gyL === 'function', '^at the beginning of each upkeep, if an opponent was dealt noncombat damage last turn, return this card from your graveyard to your hand\\.?$', 1],
    [() => typeof e2gyL === 'function', "^at the beginning of (?:your upkeep, if this card is exiled with a scream counter|each player's upkeep, if this card is suspended, that player may sacrifice a permanent)", 1],
    [() => typeof e2gyL === 'function', '^when a spell or ability an opponent controls causes you to discard this card, (?:it deals \\d+ damage to any target|that player loses \\d+ life)\\.?$', 1],
    [() => typeof e1CastW === 'function', '\\bwhen you cast this spell\\b', 0, l => !TRIG.castSelf.test(l) && !!e1CastW(l.replace(rx('\\.$'), '') + '.')],
  ].map(([on, re, sp, f]) => ({ on, re: rx(re, 'i'), sp, f }));
  const t1Else = (line, x) => T1E.some(e => e.re.test(line) && (!e.sp || rx('\\b(?:Instant|Sorcery)\\b').test(String(x.card.type || '').split(' // ')[0])) && e.on() && (!e.f || e.f(line)));
  const t1Watch = (ev, d) => {
    const out = [], M = T1.sh ? t1Any : t1Mine, seen = new Set(), add = (x, p, z, r, own) => { if (r && r.evs.has(ev) && !t1Else(r.line, x)) { out.push({ x, p, z, r, own: own || 0, X: null }); seen.add(x.uid); } };
    G.players.forEach((pl, p) => {
      if (pl.lost) return;
      for (const x of pl.z.battlefield.slice()) if (!x.faceDown) for (const line of linesOf(x)) { const r = M(line); if (r && (r.home === 'battlefield' || r.home === 'both')) add(x, p, 'battlefield', r); }
      for (const x of pl.z.command) if (!x.faceDown) for (const line of linesOf(x)) if (FROM_COMMAND.test(line)) add(x, p, 'command', M(line));
      for (const z of ['graveyard', 'exile', 'hand']) for (const x of pl.z[z]) if (!x.faceDown) for (const r of t1Far(x.card)) if (r.home === z || (r.home === 'both' && z === 'graveyard')) add(x, p, z, r);
    });
    if (d) {                                                   // the thing itself sees what happens to it, wherever it is; and so does what has left in the same moment
      for (const r of new Map([d.r, ...(d.l || [])].filter(Boolean).map(q => [q.uid, q])).values()) if (r.x && r.zone !== 'battlefield' && r.x.card && !r.x.abil && !r.old) for (const line of trigLines(r.x.card)) { const m = M(line); if (m && m.home === 'battlefield' && m.l.some(n => n.ev === ev && t1SelfNode(n))) add(r.x, d.p != null && ev !== 'zone' ? d.p : r.zone === 'stack' ? r.p : r.x.owner, r.zone, m, 1); }
      if (ev === 'control' && d.r.zone === 'battlefield' && !d.r.x.faceDown) for (const line of linesOf(d.r.x)) add(d.r.x, d.fromP, 'battlefield', M(line));      // "when you lose control of ~": the one who had it
      if (BATCH && ['zone', 'sac', 'destroy', 'discard', 'damage'].includes(ev)) for (const e of BATCH.left) if (!e.fd && !e.x.faceDown && e.p != null && !(d.r && d.r.uid === e.x.uid) && !seen.has(e.x.uid) && !((findInst(e.x.uid) || {}).zone === 'battlefield')) for (const line of trigLines(e.x.card)) { const m = M(line); if (m && m.home === 'battlefield') add(e.x, e.p, 'left', m); }
    }
    return out;
  };
  const t1Hits = (ev, d, ws) => {
    const out = [];
    for (const w of ws) for (let i = 0; i < w.r.l.length; i++) {
      const n = w.r.l[i]; if (n.ev !== ev) continue; let ks = null;
      try { w.X = w.X || stX(w); w.X.thatP = d.p != null ? d.p : null; ks = [].concat(MATCH[ev](w, n, d) || []).filter(k => k && t1Quals(w, n, d, k)); } catch (e) { console.error('OX trigger', w.r.line, e); continue; }
      if (!ks.length) continue; if (ev === 'mana' && t1ManaOf(w.r.eff)) continue;
      const keep = d.r && (t1LK.test(w.r.eff) || [n.o, n.src].some(o => t1N(o))) ? { [d.r.uid]: d.sn && d.sn[d.r.uid] || snapOf(d.r) } : null;
      for (const k of ks) { if (keep && (k.us || []).includes(d.r.uid)) k.sns = keep; out.push([w, n, i, k]); }
      break;
    }
    return out;
  };
  const t1Go = hits => { for (const [w, n, i, k] of hits) { if (k.late) T1.late.push([w, n, i, k]); else t1Queue(w, n, i, k); } };
  const quiet = () => BATCH || T1.hold || sbaBusy || resolving;
  const emit = (ev, d) => {
    if (!G || !G.rules || !G.players) return; d.ev = ev; d.b = T1.bid; if (d.by === undefined) d.by = T1.cause;
    if (ev === 'enter') { if (T1.cause && d.r && T1.cause.u !== d.r.uid) d.r.x.byU = T1.cause.u; }
    if (ev === 'damage' && d.r && d.tgt.ob) { const x = d.tgt.ob.x, k = turnKey(); if (!x.oxHb || x.oxHb.k !== k) x.oxHb = { k, l: [] }; if (!x.oxHb.l.includes(d.r.uid) && x.oxHb.l.length < 40) x.oxHb.l.push(d.r.uid); }
    const hits = t1Hits(ev, d, t1Watch(ev, d));
    if (ev === 'enter' && d.r) {                               // two that arrive together see each other
      const id = BATCH ? BATCH.id : null; if (id != null) { if (!T1.ent || T1.ent.id !== id) T1.ent = { id, l: [] }; const me = d.r.uid, ws = T1.ent.l.length ? t1Watch(ev, null).filter(w => w.x.uid === me) : []; for (const d0 of T1.ent.l) if (!ws.length) break; else hits.push(...t1Hits(ev, d0, ws)); T1.ent.l.push(d); }
    }
    t1Note(ev, d); t1Go(hits); if (!quiet()) flush();
  };
  // a card changes zones: looked at before it goes, so that everything is still as it was; the abilities go on the stack when the page is ready for them
  const zone = (x, fromP, from, toP, to) => {
    T1.zone = T1.zone || []; if (!G.rules || x.abil || DEALING || from === to) return; const r = { uid: x.uid, x, p: fromP, zone: from }, own = to === 'battlefield' || to === 'stack' ? toP : x.owner;
    const d = { ev: 'zone', r, from, fromP, to, toP: own, p: null, b: T1.bid, by: T1.cause }, hits = to === 'stack' && x.copy ? [] : t1Hits('zone', d, t1Watch('zone', d));
    if (from === 'battlefield' && x.att != null) { const h = ref(x.att), u = { ev: 'unattach', r, h, p: fromP, b: T1.bid }; hits.push(...t1Hits('unattach', u, t1Watch('unattach', u))); }
    if (hits.length || t1Needs().has('zone')) T1.zone.push({ uid: x.uid, hits, d });
  };
  const zoneDone = uid => { const l = T1.zone || [], i = l.findIndex(e => e.uid === uid); if (i < 0) return; const [e] = l.splice(i, 1); t1Note('zone', e.d); t1Go(e.hits); if (!quiet()) flush(); };

  /* ----- states: "when you have no cards in hand", "when ~ has five or more page counters on it" — once, when it becomes true ----- */
  const t1State1 = (w, c) => {
    const P = c.w === 'you' ? [w.p] : G.players.map((_, i) => i).filter(i => alive(i) && (c.w !== 'opps' || i !== w.p)), any = f => { const p = P.find(f); return [['', p != null, { p }]]; };
    switch (c.c) {
      case 't1hand': return any(p => !G.players[p].z.hand.length); case 't1life': return any(p => OPS[c.op](G.players[p].life, c.n)); case 't1own': return [['', w.p !== w.x.owner, { p: w.p }]];
      case 't1none': return [['', !everyone('battlefield').some(r => fit(w.X, c.f, r)), {}]]; case 't1gy0': return [['', !G.players[w.p].z.graveyard.length, {}]];
      case 't1me': { const k = (w.x.counters || {})[c.kind] || 0; return [['', OPS[c.op](k, c.n), {}]]; }
      case 't1ctr': return everyone('battlefield').filter(r => t1Is(w, c.o, r, { ev: 'state' })).map(r => ['/' + r.uid, ((r.x.counters || {})[c.kind] || 0) >= c.n, { us: [r.uid], p: r.p, subj: r.uid }]);
    }
    return [['', cond(w.X, c), {}]];
  };
  const states = () => {
    if (resolving || BATCH || !G.rules) return;
    for (const w of t1Watch('state', null)) for (const n of w.r.l) if (n.ev === 'state') {
      let l; try { w.X = w.X || stX(w); l = t1State1(w, n.c); } catch (e) { console.error('OX state', w.r.line, e); continue; }
      const h = strHash(w.r.line), s = w.x.oxSt || {};
      for (const [k, v, m] of l) { if (v && !s[h + k]) { s[h + k] = 1; w.x.oxSt = s; t1Push(w, n, { us: [], ...m }); } else if (!v && s[h + k]) { delete s[h + k]; w.x.oxSt = s; } }
    }
  };
  /* ----- what is seen by comparing with the last look: attached to, counters taken off ----- */
  const seen = () => {
    if (!G.rules || BATCH) return; const on = t1Watch('attach', null).length + t1Watch('unattach', null).length + t1Watch('ctroff', null).length;
    if (!on) { if (G.oxSeen) { delete G.oxSeen; for (const r of everyone('battlefield')) delete r.x.oxS; } return; }
    const first = !G.oxSeen; G.oxSeen = 1;
    for (const r of everyone('battlefield')) {
      const x = r.x, now = { a: x.att != null ? x.att : null, c: { ...(x.counters || {}) } }; let was = x.oxS; if (was && was.a === now.a && Object.keys({ ...was.c, ...now.c }).every(k => (was.c[k] || 0) === (now.c[k] || 0))) continue;
      x.oxS = now; if (!was) { if (first) continue; was = { a: null, c: now.c }; }
      if (was.a !== now.a) { if (was.a != null) { const h = ref(was.a); emit('unattach', { r, h: h && h.zone === 'battlefield' ? h : null, p: r.p }); } if (now.a != null) { const h = ref(now.a); if (h) emit('attach', { r, h, p: r.p }); } }
      for (const k in was.c) if ((now.c[k] || 0) < was.c[k]) emit('ctroff', { tgt: { ob: r }, kind: k, n: was.c[k] - (now.c[k] || 0), now: now.c[k] || 0, p: T1.cause ? T1.cause.p : r.p });
    }
  };
  // things known only a moment after it entered: attacking, attached
  const late = () => { if (resolving || !T1.late.length) return; const l = T1.late.splice(0); for (const [w, n, i, k] of l) { const f = findInst(k.us[0]); if (!f || f.zone !== 'battlefield') continue; if (k.late === 'attacking' ? f.x.atkP != null : (() => { const h = f.x.att != null ? findInst(f.x.att) : null; return !!h && h.zone === 'battlefield' && isCreature(h.x); })()) t1Queue(w, n, i, k); } };
  // called at the start (1) and at the end (0) of every look at the table
  const look = start => { if (start) { flush(); return; } late(); seen(); states(); flush(); };

  /* ----- mana: "whenever you tap a creature for mana, add an additional {G}" doesn't use the stack (rule 605.4a) ----- */
  const t1ManaOf = memo(eff => {
    const m = eff.trim().match(rx('^(?:its controller|that player|you)? ?adds? (?:an additional )?((?:\\{[WUBRGC]\\})+|one mana of any type that (?:land|permanent|artifact token|artifact|creature) produced|one mana of any color)( for each other land you control with the same name as it)?\\.?(?: (.+))?$')); if (!m) return null;
    return { ok: true, what: m[1], each: !!m[2], rest: m[3] || '' };
  });
  const manaMore = (x, p, o, dry) => {
    if (T1.mr == null || T1.mr.seq !== G.seq || T1.mr.g !== G) T1.mr = { seq: G.seq, g: G, l: t1Watch('mana', null) }; if (!T1.mr.l.length) return '';
    const d = { ev: 'mana', p, r: { uid: x.uid, x, p, zone: 'battlefield' }, o: String(o || ''), b: T1.bid }; let add = '';
    for (const w of T1.mr.l) { const M = t1ManaOf(w.r.eff); if (!M || !t1Mine(w.r.line)) continue; const n = w.r.l.find(q => q.ev === 'mana'); w.X = w.X || stX(w); const k = MATCH.mana(w, n, d); if (!k || !t1Quals(w, n, d, k)) continue;
      const times = M.each ? Math.max(0, G.players[w.p].z.battlefield.filter(y => y.uid !== x.uid && typeIs(typeOf(y), 'land') && nameOf({ x: y }) === nameOf({ x })).length) : 1, sy = (M.what.match(rx('\\{[WUBRGC]\\}', 'g')) || []).map(t => t[1].toUpperCase()).join(''), one = sy || (rx('any color').test(M.what) ? (d.o[0] && d.o[0] !== 'C' ? d.o[0] : ['W', 'U', 'B', 'R', 'G'].find(c => colorsOf(w.x.card).has(c)) || 'G') : d.o[0] || '');
      add += one.repeat(times); if (M.rest && !dry) t1Push({ ...w, r: { ...w.r, eff: M.rest } }, n, k); }
    if (!dry) emit('mana', d);
    return add;
  };

  Object.assign(EXP, { emit, zone, zoneDone, look, t1Mana: manaMore, flushTrig: flush,
    cause: o => { const was = T1.cause; T1.cause = o; return was; },
    lifeNote: (pl, n) => { const l = T1.life.get(pl) || []; l.push({ s: Math.sign(n), by: T1.cause }); if (l.length > 40) l.shift(); T1.life.set(pl, l); },
    lifeBy: (p, s) => { const pl = G.players[p], l = T1.life.get(pl) || []; while (l.length) { const e = l.shift(); if (e.s === s) return e.by; } return null; },
    holdTrig: v => { T1.hold = Math.max(0, T1.hold + v); if (!T1.hold && !quiet()) flush(); }, craftOn: v => { T1.craft = v; },
  });
