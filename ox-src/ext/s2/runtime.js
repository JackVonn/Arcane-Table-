
/* ---------- s2: the lines grammar.js reads (S2.line), asked whole line first ---------- */
EXP.S2 = S2;
Z('<x:.+>', (e, s) => { const n = S2.line(s); if (n) return n; const m = String(s).match(rx('^[A-Z][a-z]+(?:[ -][A-Za-z0-9]+){0,3} — ([A-Z~].+)$')); return m && !rx('^(?:when|whenever|at) ').test(m[1]) ? lineSt(m[1]) : null; });      // "Descend 8 — …": the words in front are only a name
EXP.parts = (line, card) => {                                  // several sentences: { k: 'many' } of those only the new reader knows, when the old one has the others
  const ss = String(line).split(rx('(?<=\\.)\\s+(?=[A-Z~"])')).filter(Boolean); if (ss.length < 2) return null;
  const out = []; for (const s of ss) { if (staticRead0(s, card)) continue; const r = lineSt(s) || lineSt(s.split(card.name.split(' // ')[0]).join('~')); if (!r) return null; if (r.k === 'many') out.push(...r.l); else out.push(r); }
  return out.length ? { k: 'many', l: out } : null;
};
{
  const T = () => s2T(), nameOfC = c => String(c.name || '').split(' // ')[0], alive2 = i => G.players[i] && !G.players[i].lost;
  // the cards a permanent has exiled ("cards exiled with ~"), however the game noted it
  const heldOf = x => [...new Set([...(Array.isArray(x.imprint) ? x.imprint : []), ...(Array.isArray(x.held) ? x.held : []), ...(Array.isArray(x.oxEx) ? x.oxEx : []), ...(Array.isArray(x.heldO) ? x.heldO : []), ...G.players.flatMap(pl => pl.z.exile.filter(y => y.hidBy === x.uid).map(y => y.uid))])];
  S2.held = heldOf;
  // the eyes of one line: e = { x, p, s }. cs = the spell or ability it is asked about: { p, x, tg, z }
  S2.X = (e, cs) => { const X = stX(e, {}); const h = heldOf(e.x); if (h.length) X.snap.held = h; if (e.x.chosen == null && typeof e.x.chosenAny === 'string') X.typ = e.x.chosenAny;      // a card type was chosen, not a creature type (Stenn, Cloud Key)
     if (cs) { X.cs = cs; if (cs.x && cs.x.uid != null) X.each = cs.x.uid; } if (e.s && e.s.xq != null) X.x = num(X, e.s.xq); return X; };
  const lastSpell = () => { const l = T().cast; return l[l.length - 1]; };
  const OWN = {                                                // the tests of S2.F's own wordings
    cyc: r => rx('(?:^|\\n|, )(?:[a-z]+ ?)?cycling(?: \\{|—)').test(String(r.x.card.text || '')), encCr: r => rx('(?:^|\\n)enchant creature(?:\\n|\\(| \\(|$)').test(String(r.x.card.text || '').trim()),
    even: r => cmcOf(r.x) % 2 === 0, odd: r => cmcOf(r.x) % 2 === 1, walk: r => [...kws(r.x, r.p)].some(k => rx('walk$').test(k)), noname: r => !!r.x.faceDown,
    abil: (r, n, X) => { const f = S2.F('creatures with no abilities'); return !!f && !fit(X, f, r); }, lastCol: r => { const c = lastSpell(); return !!c && [...colorsOf(c.card)].some(k => colorsOf(r.x.card).has(k)); }, myAura: (r, n, X) => G.players[X.me].z.battlefield.some(y => !y.faceDown && y.att === r.x.uid && rx('\\bAura\\b').test(typeOf(y))), ptOr: (r, n) => { const v = pt(r.x, r.p); return v[0] <= n || v[1] <= n; },
  };
  const fit2 = S2.fit = (X, f, r) => f.any ? f.any.some(q => fit2(X, q, r)) : !(f.adv && !rx('\\bAdventure\\b').test(r.x.card.type || '')) && fit(X, f, r) && (!f.own || f.own.every(o => OWN[o.k](r, o.n, X)));
  const asSpell = (x, p) => ({ uid: x.uid, x, p, zone: 'stack' });
  // the copy of a card itself, when only its printed side was handed over
  S2.inst = (card, p, z) => {
    if (S2.now && S2.now.x && S2.now.x.card === card) return S2.now.x;
    const zs = [z, 'hand', 'command', 'graveyard', 'exile', 'library', 'stack', 'battlefield'].filter(Boolean), pl = G.players[p];
    for (const w of zs) { const x = (pl.z[w] || []).find(y => y.card === card); if (x) return x; }
    for (const q of G.players) for (const w of ['exile', 'graveyard', 'library']) { const x = q.z[w].find(y => y.card === card); if (x) return x; }
    return { uid: -7, card, owner: p, counters: {} };
  };
  const castRef = c => asSpell({ uid: c.uid, card: c.card, owner: c.o != null ? c.o : c.p, counters: {}, xv: c.xv || 0, ...(c.fd ? { faceDown: true } : {}) }, c.p), sacRef = c => ({ uid: c.uid, x: { uid: c.uid, card: c.card, owner: c.p, counters: {}, token: c.tok }, p: c.p, zone: 'gone' });
  const taxes = p => Object.values(G.players[p].tax || {}).reduce((a, b) => a + (+b || 0), 0), hatT = (q, p) => { const h = (G.players[q].atkHist || []).find(e => e && e.k === turnKey()); return !!h && h.on.includes(p); };
  EXP.s2num = (X, q, r) => {
    const cs = X.cs || {}, me = X.me, bf = f => pool(X, f, 'battlefield');
    switch (q.f) {
      case 'cast': return T().cast.filter(c => (q.w === 'you' ? c.p === me : q.w === 'opps' ? c.p !== me : q.w === 'by' ? c.p === (cs.p != null ? cs.p : me) : true) && (!q.flt || fit2(X, q.flt, castRef(c)))).length;
      case 'tgN': return (cs.tg || []).filter(Boolean).length;
      case 'tgCr': return (cs.tg || []).filter(t => { const f = t && t.k === 'perm' && findInst(t.uid); return f && isCreature(f.x); }).length;
      case 'colCs': { const x = findInst(X.src), l = x && Array.isArray(x.x.s2cols) ? x.x.s2cols : x && Array.isArray(x.x.e4Cols) ? x.x.e4Cols.map(w => COLOR_WORD[w]) : []; return cs.x ? [...colorsOf(cs.x.card)].filter(c => l.includes(c)).length : 0; }
      case 'same': return cs.x ? G.players[me].z.graveyard.filter(y => y.uid !== cs.x.uid && nameOfC(y.card) === nameOfC(cs.x.card)).length : 0;
      case 'exTy': { const s = findInst(X.src); if (!s || !cs.x) return 0; const tys = c => String(c.type || '').split(' // ')[0].split(' — ')[0].split(' ').filter(w => rx('^(?:Artifact|Battle|Creature|Enchantment|Instant|Land|Planeswalker|Sorcery|Kindred|Tribal)$').test(w)); const l = new Set(heldOf(s.x).map(findInst).filter(f => f && f.zone === 'exile').flatMap(f => tys(f.x.card))); return tys(cs.x.card).filter(t => l.has(t)).length; }
      case 'cmdr': return taxes(me); case 'cmdr1': return cs.x ? +((G.players[me].tax || {})[taxName(cs.x.card)] || 0) : 0;
      case 'ctrlBy': return bf(q.flt).filter(o => o.p === (cs.p != null ? cs.p : me)).length;
      case 'opp': return G.players.filter((pl, i) => i !== me && !pl.lost && (q.w === 'atkT' ? hatT(me, i) : q.w === 'hurt' ? pl.dmgT === turnKey() : attackers().some(a => a.p === me && a.x.atkP === i))).length;
      case 'atkMe': return attackers().filter(a => a.x.atkP === me).length;
      case 'atkWith': return new Set(T().atk.filter(a => a.p === me).map(a => a.uid)).size;
      case 'advs': return q.z.reduce((a, z) => a + G.players[me].z[z].filter(y => rx('\\b(?:Instant|Sorcery|Adventure)\\b').test(y.card.type || '')).length, 0);
      case 'allCtr': return G.players.reduce((a, pl) => a + pl.z.battlefield.reduce((b, y) => b + Object.values(y.counters || {}).reduce((s, v) => s + Math.max(0, +v || 0), 0), 0) + ['poison', 'energy', 'exp', 'rad', 'ticket'].reduce((s, k) => s + Math.max(0, +pl[k] || 0), 0), 0);
      case 'nrg': return +T().nrg[me] || 0;
      case 'colorless': return everyone('battlefield').filter(o => o.p !== me && typeIs(typeOf(o.x), 'land') && !o.x.faceDown && manaAbilities(cardNow(o.x)).some(a => (a.opts || []).some(w => String(w).includes('C')))).length;
      case 'disc': return T().disc.filter(p => p === me).length;
      case 'own': return G.players.flatMap((pl, p) => ['exile', 'graveyard'].flatMap(z => pl.z[z].map(x => ({ uid: x.uid, x, p, zone: z })))).filter(o => o.x.owner === me && !o.x.token && !o.x.faceDown && fit2(X, q.flt, o)).length;
      case 'maxOpp': return Math.max(0, ...G.players.map((pl, i) => (i === me || pl.lost ? 0 : bf(q.flt).filter(o => o.p === i).length)));
      case 'ncd': return T().dmg.filter(d => !d.c && d.to !== me).reduce((a, d) => a + d.n, 0);
      case 'cmdMv': return Math.max(0, ...G.players.flatMap(pl => [...pl.z.battlefield, ...pl.z.command]).filter(y => y.cmdr && y.owner === me).map(y => cmcOf(y)));
      case 'myGy': return G.players[me].z.graveyard.filter(x => fit2(X, q.flt, { uid: x.uid, x, p: me, zone: 'graveyard' })).length;
      case 'allGy': return everyone('graveyard').filter(o => fit2(X, q.flt, o)).length;
      case 'sac': return T().sac.filter(c => (q.all || c.p === me) && fit2(X, q.flt, sacRef(c))).length;
      case 'sacTy': return new Set(T().sac.filter(c => c.p === me).flatMap(c => String(c.card.type || '').split(' // ')[0].split(' — ')[0].split(' ').filter(w => rx('^(?:Artifact|Battle|Creature|Enchantment|Land|Planeswalker|Kindred|Tribal)$').test(w)))).size;
      case 'lifeDef': return Math.max(0, (G.life0 || 40) - G.players[me].life);
      case 'way': return (S2.now && +S2.now.way) || 0;
    }
    return 0;
  };
  const cardRef = (m, p) => ({ uid: m.uid, x: { uid: m.uid, card: m.card, owner: m.o != null ? m.o : p, counters: {}, token: !!m.tok }, p, zone: 'graveyard' });
  EXP.s2cond = (X, c) => {
    const me = X.me, N = q => EXP.s2num(X, q), n = c.n;
    switch (c.f) {
      case 'atkMe': return N({ f: 'atkMe' }) > 0;
      case 'gyIn': return T().mv.some(m => m.z2 === 'graveyard' && m.o === me && !m.tok && fit2(X, c.flt, { uid: m.uid, x: { uid: m.uid, card: m.card, owner: m.o, counters: {} }, p: me, zone: 'graveyard' }));
      case 'gyOut': return T().mv.some(m => m.z1 === 'graveyard' && m.p === me && !m.tok);
      case 'void': return T().mv.some(m => m.z1 === 'battlefield' && !typeIs(m.ty, 'land')) || T().cast.some(q => q.alt === 'warp');
      case 'crLeft': return T().mv.some(m => m.z1 === 'battlefield' && m.p === me && m.cr);
      case 'sac': return N({ f: 'sac', flt: c.flt }) >= n;
      case 'crime': return T().crime.includes(me);
      case 'atkLast': return G.players.some((pl, i) => i !== me && !pl.lost && attackedLastTurn(i, me));
      case 'half': return G.players.some(pl => !pl.lost && pl.life <= (G.life0 || 40) / 2);
      case 'below': return G.players[me].life < (G.life0 || 40);
      case 'moreThan': { const l = pool(X, c.flt, 'battlefield'), k = i => l.filter(r => r.p === i).length; return G.players.some((pl, i) => i !== me && !pl.lost && k(i) >= k(me) + n); }
      case 'totTh': return G.players[me].z.battlefield.filter(y => isCreature(y)).reduce((a, y) => a + pt(y, me)[1], 0) >= n;
      case 'lifeLe': return G.players[me].life <= n;
      case 'castN': return T().cast.filter(q => q.p === me && (!c.flt || c.flt === 1 || fit2(X, c.flt, castRef(q)))).length >= n; case 'castO': return T().cast.some(q => q.p !== me); case 'hurtO': return G.players.some((pl, i) => i !== me && pl.dmgT === turnKey());
      case 'entA': return T().ent.some(m => m.p === me && typeIs(m.ty, 'artifact')); case 'entL': return T().ent.some(m => m.p === me && m.uid !== X.src && c.l.some(f => fit2(X, f, { uid: m.uid, x: { uid: m.uid, card: m.card, owner: m.o, counters: {} }, p: me, zone: 'graveyard' })));
      case 'scry': return T().scry.includes(me); case 'land': return (G.players[me].landsPlayed || 0) > 0; case 'meCast': return T().cast.some(q => q.uid === X.src); case 'meEnt': { const f = findInst(X.src); return !!f && f.x.inT === turnKey(); }
      case 'crDied': return T().mv.some(m => m.z1 === 'battlefield' && m.z2 === 'graveyard' && m.p === me && m.cr && (!c.flt || c.flt === 1 || fit2(X, c.flt, cardRef(m, me))));
      case 'ownEx': return G.players.some(pl => pl.z.exile.some(y => y.owner === me && !y.token)); case 'fought': return G.players[me].z.battlefield.some(y => y.s2ft === turnKey()); case 'mine': { const f = findInst(X.src); return !!f && !f.x.sick; }
      case 'died': return T().mv.filter(m => m.z1 === 'battlefield' && m.z2 === 'graveyard' && m.cr).length >= n; case 'gyTy': return new Set(G.players[me].z.graveyard.flatMap(y => String(y.card.type || '').split(' // ')[0].split(' — ')[0].split(' ').filter(w => rx('^(?:Artifact|Battle|Creature|Enchantment|Land|Planeswalker)$').test(w)))).size >= n;
      case 'hurtN': return T().dmg.some(d => !d.c && d.to !== me); case 'hurtL': return T().dmg.some(d => d.c && d.l && d.to !== me); case 'above': { const f = findInst(X.src); return !!f && f.zone === 'graveyard' && G.players[f.p].z.graveyard.slice(f.i + 1).filter(y => typeIs(String(y.card.type || '').split(' // ')[0], 'creature')).length >= n; }
      case 'attTo': { const s = findInst(X.src), h = s && s.x.att != null ? findInst(s.x.att) : null; return !!h && h.zone === 'battlefield' && fit2(X, c.flt, { uid: h.x.uid, x: h.x, p: h.p, zone: 'battlefield' }); }
      case 'entN': return T().ent.filter(m => m.p === me && c.l.some(f => fit2(X, f, cardRef(m, me)))).length >= n; case 'discN': return T().disc.includes(me); case 'nrgN': return (+T().nrg[me] || 0) >= n; case 'atkN': return N({ f: 'atkWith' }) >= n;
      case 'noDef': { const f = findInst(X.src); return !!f && !kws(f.x, f.p).has('defender'); } case 'hand07': return [0, 7].includes(G.players[me].z.hand.length); case 'handN': return G.players[me].z.hand.length >= n; case 'oil': return !!T().oilO || (T().oil || []).includes(me);
      case 'landNm': return new Set(G.players[me].z.battlefield.filter(y => !y.faceDown && typeIs(typeOf(y), 'land') && (!c.sph || rx('\\bBasic\\b').test(typeOf(y)) || isSub(y, 'Sphere') || isSub(y, 'Locus'))).map(y => nameOfC(cardNow(y)))).size >= n;
      case 'atkTwo': return new Set(attackers().filter(a => a.p === me && typeof a.x.atkP === 'number').map(a => a.x.atkP)).size >= 2; case 'gyOutN': return T().mv.filter(m => m.z1 === 'graveyard' && m.p === me && !m.tok).length >= n || (!!c.or && cond(X, c.or));
      case 'tok': return T().ent.some(m => m.p === me && m.tok); case 'blkMe': return G.players.some(pl => pl.z.battlefield.some(y => y.blk === X.src)); case 'lifeUp': return G.players[me].life >= (G.life0 || 40) + n; case 'blkCol': return (T().bp || []).some(e => (e.a === X.src && e.cb.includes(c.col)) || (e.b === X.src && e.ca.includes(c.col)));
      case 'meFought': return T().atk.some(a => a.uid === X.src) || T().blk.includes(X.src); case 'parity': { const f = findInst(X.src); return !!f && Math.abs(pt(f.x, f.p)[0]) % 2 === n; }
    }
    return false;
  };
  // does what is aimed at fit "that target …" ? est = nothing is aimed at yet: could something fit
  const tgOK = S2.tgOK = (X, spec, tg, est) => spec.l.some(q => {
    if (q.p) return est ? true : (tg || []).some(t => t && t.k === 'player' && seatsOf(X, q.p).includes(t.p));
    const one = r => { if (!r) return false; if (q.st) { const a = r.x.tg || (r.x.abil && r.x.abil.tg); return !!a && tgOK(X, q.st, a); } if (q.cc) { X.thatP = r.p; if (!cond(X, q.cc)) return false; } return q.o.q === 'self' || q.o.q === 'host' ? refsOf(X, q.o).some(o => o.uid === r.uid) : fit2(X, q.o.f, r) && !(q.o.other && r.uid === X.src); };
    if (est) return ['battlefield', 'graveyard', 'stack'].some(z => everyone(z).some(r => { try { return one(r); } catch (e) { return false; } }));
    return (tg || []).some(t => t && t.k !== 'player' && t.uid != null && one(ref(t.uid)));
  });
  // does a line about spells speak of this one: card x of player p, cast from zone z with targets tg
  const spellOK = S2.spellOK = (e, X, x, p, z, tg, est) => {
    const n = e.s;
    if (n.who && !seatsOf(X, n.who).includes(p)) return false; if (n.notown && x.owner === p) return false; if (n.cmdr && !(x.cmdr && x.owner === e.p)) return false;
    if (n.from && !n.from.split('|').includes(z || 'hand')) return false; if (n.way && z !== 'graveyard') return false;
    if (n.myT && G.active !== e.p) return false; if (n.notT && G.active === p) return false; if (n.step && phase() !== n.step) return false;
    if (n.f && !fit2(X, n.f, asSpell(x, p))) return false; if (n.haskw && !hasKwLine(x.card, n.haskw) && !kwCost(x.card, n.haskw)) return false;
    if (n.nth) { if (n.yt && G.active !== p) return false; if (T().cast.filter(c => c.p === p && (!n.f || fit2(X, n.f, castRef(c))) && !(n.from && !n.from.split('|').includes(c.z))).length !== n.nth - 1) return false; }
    if (n.now === 'barg' && !(S2.now && S2.now.cf && S2.now.cf.barg)) return false; if (n.now === 'evid' && !(S2.now && S2.now.kicked)) return false;
    if (n.tgt && !tgOK(X, n.tgt, tg, est)) return false;
    return true;
  };
  /* ----- what a spell costs ----- */
  // a sentence on the card about its own cost, when it is read here (the page then leaves it alone)
  EXP.ownCost = s => { const n = S2.cost1(String(s).trim()); return !!n && [].concat(n).every(q => q.self); };
  const ownNodes = card => { const l = []; for (const line of trigLines(card)) { const w = S2.line(line); if (w && w.k === 'addl' && w.self && w.more) l.push(w.more); for (const s of line.split(rx('(?<=\\.)\\s+'))) { const n = S2.cost1(s.replace(rx('\\.$'), '')); if (n) l.push(...[].concat(n).filter(q => q.self)); } } return l; };
  const ownMemo = new Map(), ownOf = card => { const k = (card.id || card.name) + '|' + card.name; let l = ownMemo.get(k); if (!l) ownMemo.set(k, l = ownNodes(card)); return l; };
  EXP.costAdd = (r, card, p, tg, quiet, from) => {
    if (!G || !G.rules) return r; const z = from || 'hand', x = S2.inst(card, p, z), cs = { p, x, tg: tg || [], z }, est = quiet === 1 && !G.players[p].bot && !(tg || []).length, why = r.why ? [r.why] : [], more = r.whyMore ? [r.whyMore] : [], said = (r.why || '') + (r.whyMore || '');
    const one = (e, n, who) => {
      const X = S2.X({ ...e, s: n }, cs); if (!spellOK({ ...e, s: n }, X, x, p, z, tg, est && !n.up)) return;
      if (n.if && n.self && !n.if.every(c => cond(X, c))) return;
      if (n.nc && quiet === false && S2.now && S2.now.cf) S2.now.cf.s2nc = e.x.card.name;
      const times = n.each != null ? Math.max(0, num(X, n.each)) : 1, g = (n.g || 0) * times + (n.x ? Math.max(0, num(X, n.xq)) : 0), cols = n.col ? Array.from({ length: Math.min(times, 40) }, () => n.col).flat() : [];
      const words = [g ? String(g) : '', cols.map(c => '{' + c + '}').join(''), n.life && n.up ? n.life * times + ' life' : ''].filter(Boolean).join(' and '); if (!words) return;
      if (n.up) { r.more += g; more.push(words + ' (' + who + ')'); if (cols.length) r.colUp = [...(r.colUp || []), ...cols]; if (n.life) r.life = (r.life || 0) + n.life * times; }
      else { r.cut += g; why.push(words + ' (' + who + ')'); if (cols.length) r.colLess = [...(r.colLess || []), ...cols.map(c => ({ c, only: n.only || 0 }))]; }
    };
    for (const n of ownOf(card)) one({ x, p }, n, 'its own text');
    if (S2.now && S2.now.wayG) { r.cut += S2.now.wayG; why.push(S2.now.wayG + ' (its additional cost)'); } else if (est) { const k = S2.wayMost(x, p); if (k) { r.cut += k; why.push(k + ' (its additional cost)'); } }
    for (const e of statics('cost')) {
      const n = e.s; if (n.ab || n.self) continue;
      if (n.min) { r.min = Math.max(r.min || 0, n.min); continue; }
      if (n.word) { if (n.word === 'flashback' && S2.now && S2.now.fb && (!n.who || seatsOf(stX(e), n.who).includes(p))) one(e, { ...n, who: null }, e.x.card.name); continue; }
      if (said && (e.x.chosen || e.x.chosenAny || e.x.chosenMode) && said.includes('(' + e.x.card.name)) continue;      // what was chosen is filled in by the game above (or another part): counted there already
      one(e, n, e.x.card.name);
    }
    r.why = why.join(', '); r.whyMore = more.join(', '); return r;
  };
  // the coloured part of it, and "costs three mana": applied to a cost whose generic part has been worked out. → words for the log
  EXP.costFix = (cost, r) => {
    let note = ''; if (!r) return note;
    if (r.colUp) { cost.colored = [...cost.colored, ...r.colUp.map(c => [c])]; }
    for (const { c, only } of r.colLess || []) { let i = cost.colored.findIndex(q => q.length === 1 && q[0] === c); if (i < 0) i = cost.colored.findIndex(q => q.includes(c)); if (i >= 0) cost.colored = cost.colored.filter((_, k) => k !== i); else if (!only && cost.generic > 0) cost.generic--; }
    if (r.min) { const t = cost.generic + cost.colored.length; if (t < r.min) { cost.generic += r.min - t; note = ', at least {' + r.min + '} in all'; } }
    return note;
  };
  // is there anything in what costCut found that changes coloured mana
  EXP.costMoves = r => !!(r && (r.colUp || r.colLess || r.min));
  // the price of a keyword ("Dash costs you pay cost {2} less"): the mana as it is now
  const fixMana = (mana, g, up, cols) => { const c = parseCost(mana); c.generic = Math.max(0, c.generic + (up ? g : -g)); if (cols && cols.length) EXP.costFix(c, up ? { colUp: cols } : { colLess: cols.map(q => ({ c: q })) }); return costText(c); };
  EXP.wordCost = (mana, word, p, card) => {
    if (!mana || !G || !G.rules) return mana; let up = 0, less = 0; const uc = [], lc = [];
    for (const e of statics('cost')) { const n = e.s; if (n.word !== word) continue; const X = S2.X(e, { p, x: card ? S2.inst(card, p) : null }); if (n.who && !seatsOf(X, n.who).includes(p)) continue; const t = n.each != null ? num(X, n.each) : 1, g = (n.g || 0) * t; if (n.up) { up += g; uc.push(...(n.col || [])); } else { less += g; lc.push(...(n.col || [])); } }
    if (!up && !less && !uc.length && !lc.length) return mana;
    let m = up || uc.length ? fixMana(mana, up, 1, uc) : mana; return less || lc.length ? fixMana(m, less, 0, lc) : m;
  };
  EXP.anyTurn = (word, p) => statics('cost').some(e => e.s.word === word && e.s.anyT && e.p === p);

  /* ----- "once each turn": remembered on the permanent, for the turn ----- */
  const key1 = (e, w) => (w || e.s.k) + strHash(e.line || '');
  S2.used = (e, w) => (e.x.s2U && e.x.s2U.k === turnKey() ? e.x.s2U.l[key1(e, w)] || 0 : 0);
  EXP.s2use = u => { const f = u && findInst(u.u); if (!f) return; if (!f.x.s2U || f.x.s2U.k !== turnKey()) f.x.s2U = { k: turnKey(), l: {} }; f.x.s2U.l[u.h] = (f.x.s2U.l[u.h] || 0) + 1; G.seq++; };
  const limOK1 = S2.limOK = (e, p, w) => !(e.s.lim && S2.used(e, w)) && !(e.s.lim === 'yt' && G.active !== p);

  /* ----- another way to pay for a spell ----- */
  const selfLines = (card, k) => trigLines(card).map(l => ({ l, n: S2.line(l) })).filter(q => q.n && q.n.k === k && q.n.self);
  EXP.altsAdd = (out, c, p, zone) => {
    if (!G || !G.rules) return out; const z = zone || 'hand', x = S2.inst(c, p, z), nmy = e => e.x.card.name.split(' // ')[0];
    const put = (e, n, X, who) => {
      const s2 = { u: e.x.uid, h: key1(e, 'alt'), ...(n.lim ? { lim: 1 } : {}), ...(n.flash ? { flash: 1 } : {}), ...(n.perm ? { perm: 1 } : {}) };
      if (n.free) return out.push({ mana: '', kind: 'free', label: 'Nothing: without paying its mana cost (' + who + ')', s2 });
      if (n.mana || n.mvX) { const mana = n.mvX ? '{' + cmcOf(x) + '}' : n.mana; return out.push({ mana, kind: 'perm', label: mana + ' instead (' + who + ')', s2 }); }
      const alt = (co, words) => co && out.push({ mana: co.mana || '', kind: 'alt', co, words, label: words[0].toUpperCase() + words.slice(1) + ' instead (' + who + ')', s2 });
      if (n.nrg) return alt({ mana: '', other: [], parts: [{ k: 'energy', n: n.nrg }] }, 'pay ' + n.nrg + ' {E}');
      if (n.lifeMv) return alt({ mana: '', other: [], parts: [], life: cmcOf(x) }, 'pay ' + cmcOf(x) + ' life');
      if (n.co) return alt(altCostOf(n.co), n.co);
      if (n.same) { const cols = Object.entries(COLOR_WORD).filter(([w, k]) => colorsOf(c).has(k)).map(([w]) => w); return cols.length ? alt({ mana: '', other: [], parts: [{ k: 's2', v: 'discard', n: 1, z: 'hand', col: [...colorsOf(c)], t: 'discard a card that shares a color with ' + c.name }] }, 'discard a card that shares a color with it') : 0; }
      if (n.gain) { s2.gain = n.gain; return alt({ mana: '', other: [], parts: [] }, n.words); }
    };
    for (const e of statics('alt')) { if (e.s.self) continue; const X = S2.X(e, { p, x, z }); if (limOK1(e, p, 'alt') && spellOK(e, X, x, p, z, [])) put(e, e.s, X, nmy(e)); }
    for (const { l, n } of selfLines(c, 'alt')) {
      const e = { x, p, s: n, line: l }, X = S2.X(e, { p, x, z }); if (n.if && !n.if.every(q => cond(X, q))) continue;
      if (n.tre) { for (let i = out.length - 1; i >= 0; i--) if (out[i].kind === 'own' && out[i].mana === n.mana) out.splice(i, 1); const co = altCostOf('sacrifice two Treasures'); if (co && G.players[p].z.battlefield.filter(y => !y.tapped && isSub(y, 'Treasure')).length >= 2) out.push({ mana: '', kind: 'alt', co, words: 'use two Treasures for ' + n.mana, label: 'Two Treasures for ' + n.mana + ' instead' }); continue; }
      put(e, n, X, 'its own text');
    }
    for (const a of out) if (a.mana && !a.s2 && ['dash', 'blitz', 'warp', 'mutate', 'overload', 'evoke', 'sneak'].includes(a.kind)) { const m = EXP.wordCost(a.mana, a.kind, p, c); if (m !== a.mana) { a.label = a.label.replace(a.mana, () => m); a.mana = m; } }
    return out;
  };
  // the ways to pay that fit the moment: a spell that may be cast now only because one of them says "as though it had flash", or only from here because of it, is cast that way
  EXP.altsNow = (alts, c, p, zone, now) => { const only = !now && !hasFlash0(c, p) ? alts.filter(a => a.s2 && a.s2.flash) : S2.needAlt(c, p, zone) ? alts.filter(a => a.s2 && a.s2.perm) : null; if (!only || !only.length) return alts; only.must = true; return only; };
  EXP.altFlash = (c, p) => { const z = (S2.inst(c, p) || {}).uid, f = z != null && z >= 0 ? findInst(z) : null, zn = f ? f.zone : 'hand'; return EXP.altsAdd([], c, p, zn).some(a => a.s2 && a.s2.flash); };
  S2.needAlt = () => false;

  /* ----- something more is paid as a spell is cast ----- */
  const pipsOf = (mana, c) => (String(mana || '').split(' // ')[0].match(rx('\\{[^}]+\\}', 'g')) || []).filter(t => t.slice(1, -1).toUpperCase().split('/').includes(c)).length;
  S2.pips = pipsOf;
  const wayPool = (n, x, p) => { const X = S2.X({ x, p, s: n }, { p, x }), pl = G.players[p]; if (n.v === 'remove') return pl.z.battlefield.filter(y => (y.counters || {})[n.ctr] > 0 && fit2(X, n.f, { uid: y.uid, x: y, p, zone: 'battlefield' })); const z = n.z || 'battlefield'; return pl.z[z].filter(y => y.uid !== x.uid && !(n.v === 'tap' && y.tapped) && fit2(X, n.f, { uid: y.uid, x: y, p, zone: z })); };
  S2.wayMost = (x, p) => { const w = selfLines(x.card, 'addl').find(q => q.n.v); if (!w) return 0; const l = wayPool(w.n, x, p); return w.n.g * (w.n.v === 'remove' ? l.reduce((a, y) => a + y.counters[w.n.ctr], 0) : l.length); };
  const coN = (co, n) => (n === 1 ? co : co.replace(rx('^(sacrifice) an? (.+)$'), (_, a, b) => a + ' ' + n + ' ' + (rx('s$').test(b) ? b : b + 's')));
  const addlFor = (x, p, z) => statics('addl').filter(e => !e.s.self && spellOK(e, S2.X(e, { p, x, z }), x, p, z, []));
  // why this spell can't be cast: something more would have to be paid, and can't be
  EXP.addlWhy = (c, p, z) => { const x = S2.inst(c, p, z); for (const e of addlFor(x, p, z)) if (!e.s.opt && e.s.co) { const n = e.s.pip ? pipsOf(c.mana, e.s.pip) : 1; if (!n) continue; const co = altCostOf(coN(e.s.co, n)); if (!co || !extraCostOK(co, x, p)) return e.x.card.name + ' asks you to ' + coN(e.s.co, n) + ' as well'; } return ''; };
  EXP.s2wayOwn = c => !rx('\\b(?:Instant|Sorcery)\\b').test(String(c.type || '').split(' // ')[0]) && selfLines(c, 'addl').some(q => q.n.v);
  // o: { c, f, p, bot, cost, cf, pays, canAdd } → { note } or null when it is not cast after all
  EXP.addl = async o => {
    const { c, f, p, bot, cost, pays } = o, x = f.x, pl = G.players[p]; let note = ''; const now = S2.now = { x, cf: o.cf, way: 0, wayG: 0, fb: o.fb };
    for (const e of addlFor(x, p, f.zone)) {
      const n = e.s, by = e.x.card.name;
      if (n.opt) {
        const col = (n.less.col || [])[0]; if (!cost.colored.some(q => q.includes(col)) || pl.life < n.life) continue;
        if (bot ? !(pl.life > 15 || (pl.life > n.life + 4 && !planPayment(p, cost))) : !(await confirmBox(c.name + ': pay ' + n.life + ' life, so that it costs {' + col + '} less? (' + by + ')'))) continue;
        EXP.costFix(cost, { colLess: [{ c: col, only: 1 }] }); note += ' + ' + n.life + ' life, {' + col + '} less (' + by + ')'; pays.push(() => { pl.life -= n.life; log(pl.name + ' pays ' + n.life + ' life (' + by + '; life → ' + pl.life + ')', 't'); }); continue;
      }
      const k = n.pip ? pipsOf(c.mana, n.pip) : 1; if (!k) continue; const words = coN(n.co, k), co = altCostOf(words);
      if (!co || !extraCostOK(co, x, p)) { if (!bot) toast(c.name + " can't be cast: " + by + ' asks you to ' + words + ' as well', 3600); return null; }
      const picked = await extraCostChoose(co, x, p, bot, c.name + ' (' + by + ')'); if (!picked) return null;
      note += ' + ' + words + ' (' + by + ')'; pays.push(() => { const said = extraCostPay(picked, x, p); log(pl.name + ' pays for ' + by + ': ' + said, 't'); });
    }
    for (const { n } of selfLines(c, 'addl')) {
      if (!n.v || rx('\\b(?:Instant|Sorcery)\\b').test(String(c.type || '').split(' // ')[0])) continue;
      const l = wayPool(n, x, p); if (!l.length) continue; const verb = { sacrifice: 'sacrifice', exile: 'exile', tap: 'tap', remove: 'remove counters from' }[n.v]; let xs = [], k = 0; const off = {};
      if (n.v === 'remove') {
        for (const y of l) { const have = y.counters[n.ctr]; let v = 0; if (!bot) { v = parseInt(await askText(c.name + ': remove how many ' + n.ctr + ' counters from ' + y.card.name + '? (0 to ' + have + ', each makes it cost {' + n.g + '} less)', '0'), 10); if (isNaN(v)) return null; v = Math.max(0, Math.min(have, v)); } if (v) { off[y.uid] = v; k += v; } }
      } else {
        const lab = l.map(y => '<span data-prev="' + esc(y.card.id) + '">' + esc(y.card.name) + '</span>' + (isCreature(y) && !n.z ? ' <span class="dim">' + pt(y, p).join('/') + '</span>' : ''));
        if (bot) { const need = () => { const t = { ...cost, colored: cost.colored.slice(), generic: Math.max(0, cost.generic + costCut(c, p, [], true, f.zone).more - costCut(c, p, [], true, f.zone).cut) }; return !planPayment(p, { ...t, generic: Math.max(0, t.generic - xs.length * n.g) }); }; const cheap = l.filter(y => n.z || n.v === 'tap' || y.token || cmcOf(y) <= 1).sort((a, b) => cmcOf(a) - cmcOf(b)); while (cheap.length && need() && xs.length * n.g < cost.generic) xs.push(cheap.shift()); }
        else { const got = await pickMany(c.name + ': ' + verb + ' any number of these, each makes it cost {' + n.g + '} less.', lab, l.map(() => false)); if (!got) return null; xs = got.map(i => l[i]).filter(Boolean); }
        k = xs.length;
      }
      if (!k) continue; now.way = k; now.wayG = k * n.g; note += ', ' + (n.v === 'remove' ? k + ' ' + n.ctr + ' counter' + (k === 1 ? '' : 's') + ' removed' : xs.map(y => y.card.name).join(', ') + ' ' + { sacrifice: 'sacrificed', exile: 'exiled', tap: 'tapped' }[n.v]);
      pays.push(() => {
        const live = xs.map(y => findInst(y.uid)).filter(g => g && g.zone === (n.z || 'battlefield'));
        if (n.v === 'remove') for (const u in off) { const g = findInst(+u); if (g) { g.x.counters[n.ctr] = Math.max(0, (g.x.counters[n.ctr] || 0) - off[u]); if (!g.x.counters[n.ctr]) delete g.x.counters[n.ctr]; } }
        else if (n.v === 'tap') for (const g of live) g.x.tapped = true;
        else if (n.v === 'exile') { for (const g of live) moveInst(g.x.uid, g.p, 'exile'); const h = findInst(x.uid); if (h) { h.x.oxEx = [...(h.x.oxEx || []), ...live.map(g => g.x.uid)]; h.x.heldO = [...(h.x.heldO || []), ...live.map(g => g.x.uid)]; } }
        else { OX.sacs(x, live.map(g => g.x)); s2Tog(() => { for (const g of live) { watchSac(g.x, g.p); toGrave(g.x); } }); }
      });
    }
    return { note };
  };
  /* ----- prices of our own making: { k: 's2', v: what is done, n: how many, z: where, f: which, t: the words } (S2.part in grammar.js says the rest) ----- */
  const colS = y => [...colorsOf(cardNow(y))], subsOf = y => (typeOf(y).split(' // ')[0].split(' — ')[1] || '').trim().split(rx('\\s+')).filter(Boolean), nm1 = y => nameOfC(y.faceDown ? y.card : cardNow(y));
  const tidy = l => (Array.isArray(l) ? l : []).slice(0, 60);
  const loyAt = (y, k) => Math.max(0, +(y.counters || {})[k] || 0), kindsOn = (y, part) => Object.keys(y.counters || {}).filter(k => loyAt(y, k) > 0 && (!part.kind.length || part.kind.includes(k)));
  const measure = { mv: y => cmcOf(y), pow: (y, q) => Math.max(0, pt(y, q)[0]), pipB: y => pipsOf((y.card || {}).mana, 'B') };
  // do these belong together the way the price asks ("with different names", "that share a creature type")
  const setOK = (part, xs, q) => {
    if (part.sum && xs.reduce((a, y) => a + measure[part.sum](y, q), 0) < part.min) return false; if (!part.set || xs.length < 2) return true;
    const all = fn => fn(xs[0]).some(k => xs.every(y => fn(y).includes(k)));
    return part.set === 'diff' ? new Set(xs.map(nm1)).size === xs.length : part.set === 'same' ? all(y => [nm1(y)]) : part.set === 'type' ? all(subsOf) || xs.filter(y => !kws(y, q).has('changeling')).length < 2 : part.set === 'color' ? all(colS) : part.set === 'gy' ? all(y => [findInst(y.uid) ? findInst(y.uid).p : -1]) : true;
  };
  // a cheapest choice of n (or of enough) that fits, or null
  const setFind = (part, l, q, n) => {
    if (part.sum) { const xs = []; for (const y of l.slice().sort((a, b) => measure[part.sum](b, q) - measure[part.sum](a, q))) { if (setOK(part, xs, q)) break; xs.push(y); } return setOK(part, xs, q) ? xs : null; }
    if (!part.set) return l.length >= n ? l.slice(0, n) : null;
    if (part.set === 'diff') { const by = new Map(); for (const y of l) if (!by.has(nm1(y))) by.set(nm1(y), y); return by.size >= n ? [...by.values()].slice(0, n) : null; }
    for (const y of l) { const xs = [y]; for (const z of l) if (xs.length < n && z !== y && setOK(part, [...xs, z], q)) xs.push(z); if (xs.length >= n) return xs; } return null;
  };
  S2.need = (part, q) => (part.opp ? G.players.filter((pl, i) => i !== q && !pl.lost).length : part.any || part.all ? part.sum ? 1 : part.n : part.n);
  S2.pool = (part, x0, q, co) => {
    const pl = G.players[q], me = findInst(x0.uid), on = me && me.zone === 'battlefield' ? me.x : x0; let ok = true;
    switch (part.v) {
      case 'ctrSelf': return { pool: null, ok: loyAt(on, part.kind) >= (part.n || 0) };
      case 'nrg': return { pool: null, ok: true }; case 'mana': case 'roll': case 'say': case 'choose': return { pool: null, ok: true };
      case 'life': return { pool: null, ok: pl.life >= (part.per ? part.per * loyAt(on, part.kind) : 0) };
      case 'ctr': { const l = S2.poolOf(part, x0, q, co).filter(y => kindsOn(y, part).length); const have = l.reduce((a, y) => a + kindsOn(y, part).reduce((b, k) => b + loyAt(y, k), 0), 0); return { pool: null, ok: part.one ? l.some(y => kindsOn(y, part).reduce((b, k) => b + loyAt(y, k), 0) >= (part.n || 0)) : have >= (part.n || 0) }; }
    }
    const l = S2.poolOf(part, x0, q, co), n = S2.need(part, q); ok = part.sum || part.set ? !!setFind(part, l, q, n) : l.length >= n;
    return { pool: l, ok };
  };
  S2.poolOf = (part, x0, q, co) => {
    const z = part.z || 'battlefield', pl = G.players[q], X = S2.X({ x: x0, p: q, s: part }, { p: q, x: x0 });
    if (part.self) return pl.z[z].filter(y => y.uid === x0.uid);
    if (part.host) return pl.z.battlefield.filter(y => y.uid === x0.att && !(part.v === 'tap' && y.tapped)).concat(G.players.flatMap((o, i) => (i === q || part.v !== 'tap' ? [] : o.z.battlefield.filter(y => y.uid === x0.att && !y.tapped))));
    const held = part.held ? heldOf(x0) : null, zs = part.allP || part.oppP ? G.players.map((o, i) => [o, i]) : [[pl, q]], nm0 = part.nm === '~' ? nameOfC(x0.base || x0.card) : part.nm;
    let l = zs.flatMap(([o, i]) => o.z[z].map(y => [y, i])).filter(([y, i]) => (y.uid !== x0.uid || (part.own && !(co && ((part.v === 'tap' && co.tap) || (part.v !== 'tap' && co.sac)))))
      && !(part.oppP && y.owner === q) && !(held && !held.includes(y.uid)) && !(z === 'stack' && y.abil) && (!part.col || [...colorsOf(y.card)].some(k => part.col.includes(k))) && !(part.v === 'tap' && y.tapped) && !(part.v === 'untap' && !y.tapped)
      && !(part.fd && !y.faceDown) && (part.fd || z !== 'battlefield' || !y.faceDown || !part.f) && !(part.unbl && !(y.atkP != null && (phase() === 'block' || phase() === 'damage') && !isBlocked(y.uid))) && !(part.onMe && y.att !== x0.uid)
      && !(nm0 && nm1(y).toLowerCase() !== String(nm0).toLowerCase()) && !(part.sameAs && !pl.z.battlefield.some(b => !b.faceDown && nm1(b) === nm1(y) && fit2(X, part.sameAs, { uid: b.uid, x: b, p: q, zone: 'battlefield' }))) && !(part.last && y.uid !== (T().drew || {})[q])
      && !(part.v === 'sac' && EXP.noSac(y, q, 1)) && (!part.f || fit2(X, part.f, { uid: y.uid, x: y, p: i, zone: z }))).map(e => e[0]);
    if (part.top) l = l.slice(-1); if (part.pay) l = l.filter(y => y.card.mana && planPayment(q, parseCost(EXP.payOf(y)))); return l;
  };
  EXP.payOf = y => String(y.card.mana || '').split(' // ')[0];
  const lab2 = (y, q) => { const f = findInst(y.uid), b = f && f.zone === 'battlefield'; return '<span data-prev="' + esc(y.card.id) + '">' + esc(y.card.name) + '</span>' + (b && isCreature(y) ? ' <span class="dim">' + pt(y, f.p).join('/') + '</span>' : '') + (b && y.tapped ? ' <span class="dim">(tapped)</span>' : '') + (f && f.p !== q ? ' <span class="dim">(' + esc(G.players[f.p].name) + ')</span>' : ''); };
  // which things pay for it: { part, xs, x (what X is), … } or null when it is not paid after all. st.x: X as an earlier part of the price has fixed it
  S2.choose = async (part, x0, q, bot, name, st, co) => {
    const pl = G.players[q], me = findInst(x0.uid) ? findInst(x0.uid).x : x0, words = nameIt(part.t, me.card), out = { part, xs: [] }, no = why => { if (!bot) toast(name + ': ' + why, 3400); return null; };
    const askN = async (what, lo, hi, def) => { if (lo > hi) return no("you can't " + words + ' right now'); if (bot) return Math.max(lo, Math.min(hi, def)); const v = parseInt(await askText(name + ': ' + what + ' (' + lo + ' to ' + hi + ')', String(Math.max(lo, Math.min(hi, def)))), 10); if (isNaN(v)) return null; if (v < lo || v > hi) return no('it has to be a number from ' + lo + ' to ' + hi); return v; };
    const fixed = part.X && st.x != null ? st.x : null; let v;
    switch (part.v) {
      case 'say': case 'mana': return out;
      case 'roll': return out;
      case 'choose': { if (bot) out.w = part.l[0]; else { const i = await pickOption(name + ': choose', part.l.map(w => esc(w))); if (i == null) return null; out.w = part.l[i]; } return out; }
      case 'nrg': { const have = +pl.energy || 0; v = fixed != null ? fixed : await askN('pay how much {E}?', st.min || 0, have, have); if (v == null) return null; if (v > have) return no("you don't have " + v + ' {E}'); return { ...out, k: v, x: v }; }
      case 'life': { if (part.half) return { ...out, k: Math.ceil(Math.max(0, pl.life) / 2) }; if (part.per) return { ...out, k: part.per * loyAt(me, part.kind) }; v = fixed != null ? fixed : await askN('pay how much life?', st.min || 0, Math.max(0, pl.life), bot ? Math.max(0, Math.min(3, pl.life - 10)) : 1); if (v == null) return null; if (v > pl.life) return no("you don't have " + v + ' life'); return { ...out, k: v, x: v }; }
      case 'ctrSelf': { const have = loyAt(me, part.kind); if (part.all) return { ...out, k: have, x: have }; v = fixed != null ? fixed : await askN('remove how many ' + part.kind + ' counters?', Math.max(part.n || 0, st.min || 0), have, have); if (v == null) return null; return { ...out, k: v, x: v }; }
      case 'ctr': {
        const l = S2.poolOf(part, x0, q, co).filter(y => kindsOn(y, part).length), opts = l.flatMap(y => kindsOn(y, part).map(k => ({ y, k, n: loyAt(y, k) }))), picks = []; const free = part.any && fixed == null, want = free ? null : fixed != null ? fixed : part.n; let left = want;
        const rank = o => (rx('^(?:-1/-1|stun|doom)$').test(o.k) ? 0 : o.k === 'loyalty' ? 3 : o.k === '+1/+1' ? 1 : 2);
        if (part.one) {
          const l2 = opts.filter(o => o.n >= Math.max(1, want || part.n || 0)); if (!l2.length) return want === 0 || (free && !part.n && !(st.min > 0)) ? { ...out, picks, x: part.X ? 0 : undefined } : no("you can't " + words + ' right now');
          let o = l2.slice().sort((a, b) => rank(a) - rank(b) || b.n - a.n)[0]; if (!bot && l2.length > 1) { const i = await pickOption(name + ': ' + words + ' — from which one?', l2.map(o2 => lab2(o2.y, q) + ' <span class="dim">' + esc(o2.k) + ' (' + o2.n + ')</span>')); if (i == null) return null; o = l2[i]; }
          v = free ? await askN('remove how many ' + o.k + ' counters from ' + o.y.card.name + '?', Math.max(part.n || 0, st.min || 0), o.n, o.n) : want; if (v == null) return null; if (v) picks.push({ u: o.y.uid, k: o.k, n: v }); return { ...out, picks, ...(part.X ? { x: v } : {}) };
        }
        if (free) { for (const o of opts) { v = await askN('remove how many ' + o.k + ' counters from ' + o.y.card.name + '?', 0, o.n, bot ? o.n : 0); if (v == null) return null; if (v) picks.push({ u: o.y.uid, k: o.k, n: v }); } }
        else if (opts.reduce((a, o) => a + o.n, 0) < want) return no("you can't " + words + ' right now');
        else if (opts.length === 1) { if (want) picks.push({ u: opts[0].y.uid, k: opts[0].k, n: want }); }
        else while (left > 0) {
          const l2 = opts.map(o => ({ ...o, n: o.n - picks.filter(e => e.u === o.y.uid && e.k === o.k).reduce((a, e) => a + e.n, 0) })).filter(o => o.n > 0); let o = l2.slice().sort((a, b) => rank(a) - rank(b) || b.n - a.n)[0];
          if (!bot && l2.length > 1) { const i = await pickOption(name + ': ' + words + ' (' + left + ' more) — from which one?', l2.map(o2 => lab2(o2.y, q) + ' <span class="dim">' + esc(o2.k) + ' (' + o2.n + ')</span>')); if (i == null) return null; o = l2[i]; }
          v = bot ? Math.min(left, o.n) : left === 1 ? 1 : l2.length === 1 ? left : await askN('how many from ' + o.y.card.name + '?', 1, Math.min(left, o.n), Math.min(left, o.n)); if (v == null) return null; picks.push({ u: o.y.uid, k: o.k, n: v }); left -= v;
        }
        v = picks.reduce((a, e) => a + e.n, 0); if (free && v < Math.max(part.n || 0, st.min || 0)) return no('at least ' + Math.max(part.n || 0, st.min || 0) + ' has to be removed'); return { ...out, picks, ...(part.X ? { x: v } : {}) };
      }
    }
    const taken = st.taken, l0 = S2.poolOf(part, x0, q, co).filter(y => !taken.has(y.uid)), rankB = part.z === 'hand' || part.z === 'graveyard' ? y => cmcOf(y) : y => (isCreature(y) ? 2 : 0) + cmcOf(y) + (y.token ? 0 : 2) + (y.cmdr ? 50 : 0), l = bot ? l0.slice().sort((a, b) => rankB(a) - rankB(b)) : l0; let xs;
    const free = part.any && fixed == null, n = part.all ? l.length : fixed != null ? fixed : S2.need(part, q), lo = Math.max(part.n || 0, part.X && !part.sum && !part.xsum ? st.min || 0 : 0);
    if (part.mvX && fixed != null) { const l2 = l.filter(y => cmcOf(y) === fixed); if (!l2.length) return no('nothing there has mana value ' + fixed); xs = l2.length === 1 || bot ? [l2[0]] : null; if (!xs) { const i = await pickOption(name + ': ' + words + ' — which one?', l2.map(y => lab2(y, q))); if (i == null) return null; xs = [l2[i]]; } }
    else if (free) {
      if (part.sum && !setFind(part, l, q, 0)) return no("you can't " + words + ' right now'); if (l.length < lo) return no("you can't " + words + ' right now');
      if (bot) xs = part.sum ? setFind(part, l, q, 0) : part.v === 'tap' ? l : part.v === 'sac' ? l.filter(y => y.token && !isCreature(y)).slice(0, 6) : l.slice(0, 6);
      else { const pre = part.sum ? new Set(setFind(part, l, q, 0).map(y => y.uid)) : null, got = l.length ? await pickMany(name + ': ' + words + ' — tick ' + (part.max ? 'up to ' + part.max : part.sum ? 'enough of them' : lo ? 'at least ' + lo : 'as many as you like') + '.' + (part.X && !part.sum && !part.xsum ? ' X is how many you tick.' : ''), l.map(y => lab2(y, q) + (part.sum || part.xsum ? ' <span class="dim">(' + measure[part.sum || part.xsum](y, q) + ')</span>' : '')), l.map(y => !!pre && pre.has(y.uid))) : []; if (!got) return null; xs = got.map(i => l[i]).filter(Boolean); }
      if (bot) while (xs.length < lo) xs.push(l.find(y => !xs.includes(y))); if (part.max && xs.length > part.max) return no('no more than ' + part.max + ' of them'); if (xs.length < lo) return no('at least ' + lo + ' of them'); if (part.sum && !setOK(part, xs, q)) return no('that is not enough');
    }
    else if (part.all) xs = l;
    else {
      if (l.length < n || (part.set && !setFind(part, l, q, n))) return no("you can't " + words + ' right now');
      if (!n) xs = []; else if (l.length === n) xs = l; else if (bot) xs = setFind(part, l, q, n);
      else if (n === 1) { const i = await pickOption(name + ': ' + words + ' — which one?', l.map(y => lab2(y, q))); if (i == null) return null; xs = [l[i]]; }
      else { const pre = new Set(setFind(part, l, q, n).map(y => y.uid)), got = await pickMany(name + ': ' + words + ' — tick ' + n + '.', l.map(y => lab2(y, q)), l.map(y => pre.has(y.uid))); if (!got || !got.length) return null; if (got.length !== n) return no('tick exactly ' + n); xs = got.map(i => l[i]); if (!setOK(part, xs, q)) return no('those do not belong together: ' + words); }
    }
    for (const y of xs) taken.add(y.uid); return { ...out, xs, ...(part.mvX ? { x: cmcOf(xs[0]) } : part.xsum ? { x: xs.reduce((a, y) => a + measure[part.xsum](y, q), 0) } : part.X ? { x: xs.length } : {}) };
  };
  // one card must not pay for two parts of a price: is there a way to give each part its own
  S2.match = (es, q) => { const need = es.filter(e => e.pool && !e.part.any && !e.part.all).flatMap(e => Array.from({ length: Math.min(8, S2.need(e.part, q) || 0) }, () => e.pool.map(y => y.uid))); if (need.length < 2) return true; const got = new Map(), go = (i, seen) => { for (const u of need[i]) { if (seen.has(u)) continue; seen.add(u); if (!got.has(u) || go(got.get(u), seen)) { got.set(u, i); return true; } } return false; }; return need.every((_, i) => go(i, new Set())); };
  // what was used to pay, as it was then: "the sacrificed creature", "the exiled card", "the creature tapped this way"
  const TAG = { sac: 'sacrificed', exile: 'exiled', tap: 'tapped', untap: 'untapped', discard: 'discarded', hand: 'returned', reveal: 'revealed', gy: 'put' };
  S2.payStart = x0 => { S2.paid = { uid: x0.uid, tags: {}, snap: {}, those: [], n: {} }; };
  S2.payNote = (tag, fs) => { const P = S2.paid; if (!P || !fs.length) return; for (const f of fs) { P.snap[f.x.uid] = snapOf(f); if (!P.those.includes(f.x.uid)) P.those.push(f.x.uid); } P.tags[tag] = [...new Set([...(P.tags[tag] || []), ...fs.map(f => f.x.uid)])]; };
  S2.pay = (o, x0, q) => {
    const { part, xs } = o, pl = G.players[q], me = findInst(x0.uid), on = me ? me.x : x0, live = xs.map(y => findInst(y.uid)).filter(f => f && f.zone === (part.z || 'battlefield')), names = live.map(g => (g.x.faceDown ? 'a face-down card' : g.x.card.name)).join(', ') || 'nothing';
    const offC = (y, k, n) => { y.counters[k] = loyAt(y, k) - n; if (!(y.counters[k] > 0)) delete y.counters[k]; };
    if (TAG[part.v]) S2.payNote(TAG[part.v], live);
    switch (part.v) {
      case 'discard': s2Tog(() => { for (const g of live) moveInst(g.x.uid, q, 'graveyard'); }); return 'discarded ' + names;
      case 'exile': s2Tog(() => { for (const g of live) { if (part.fd) faceUpNow(g.x); moveInst(g.x.uid, g.x.owner, 'exile'); } }); return 'exiled ' + (part.fd ? live.map(g => g.x.card.name).join(', ') : names);
      case 'gy': s2Tog(() => { for (const g of live) moveInst(g.x.uid, g.x.owner, 'graveyard'); }); return 'put ' + names + ' into its owner\'s graveyard';
      case 'hand': s2Tog(() => { for (const g of live) moveInst(g.x.uid, g.x.owner, 'hand'); }); return 'returned ' + names + ' to hand';
      case 'reveal': return 'revealed ' + names + ' from hand'; case 'say': return x0.chosen || x0.chosenAny ? 'revealed the creature type chosen: ' + (x0.chosen || x0.chosenAny) : '';
      case 'tap': for (const g of live) g.x.tapped = true; return 'tapped ' + names;
      case 'untap': for (const g of live) g.x.tapped = false; return 'untapped ' + names;
      case 'sac': OX.sacs(x0, live.map(g => g.x)); x0.sacPw = live.reduce((s, g) => s + (isCreature(g.x) ? Math.max(0, pt(g.x, g.p)[0]) : 0), 0); x0.sacTh = live.reduce((s, g) => s + (isCreature(g.x) ? Math.max(0, pt(g.x, g.p)[1]) : 0), 0); x0.sacMv = live.reduce((s, g) => s + cmcOf(g.x), 0); s2Tog(() => { for (const g of live) { watchSac(g.x, g.p); toGrave(g.x); } }); return 'sacrificed ' + names;
      case 'ctrSelf': offC(on, part.kind, o.k); return 'removed ' + o.k + ' ' + part.kind + ' counter' + (o.k === 1 ? '' : 's');
      case 'ctr': { const said = []; for (const e of o.picks) { const f = findInst(e.u); if (f) { S2.payNote('from', [f]); offC(f.x, e.k, e.n); said.push(e.n + ' ' + e.k + ' from ' + f.x.card.name); } } return 'removed counters: ' + (said.join(', ') || 'none'); }
      case 'ctrPut': { for (const y of part.self ? [on] : live.map(g => g.x)) { const f = findInst(y.uid); if (f) putCounters(y, f.p, part.kind, 1, q); } return 'put a ' + part.kind + ' counter on ' + (part.self ? on.card.name : names); }
      case 'nrg': EXP.nrgSpent(q, o.k); pl.energy = (+pl.energy || 0) - o.k; return 'paid ' + o.k + ' {E}'; case 'life': pl.life -= o.k; return 'paid ' + o.k + ' life';
      case 'choose': S2.paid.w = o.w; return 'chose ' + o.w; case 'roll': return '';
    }
    return '';
  };
  // what an ability on the stack remembers of its price
  EXP.payMark = (src, extra, text) => { if (extra.kind === 'act' && src && src.susp && rx('^Remove a time counter from (?:this card|~)\\.?$').test(String(text))) extra = { ...extra, zc: { k: 'suspend', uid: src.uid } };      // Greater Gargadon: the last one casts it, as in the upkeep
    const P = S2.paid; if (extra.kind === 'act' && P && src && P.uid === src.uid && (P.those.length || P.w)) { extra.s2t = JSON.parse(JSON.stringify(P)); if (rx('\\b(?:that card|that creature|that permanent|those cards|those creatures)\\b').test(String(text)) && !effectProgram(String(text)).T.length) extra = { ...extra, ctx: { ...(extra.ctx || {}), oxf: 1 } }; } return extra; };
  EXP.payTags = (X, c) => { const P = c.s2t; if (!P || !P.tags) return; Object.assign(X.snap, P.snap); for (const k in P.tags) X.tags[k] = P.tags[k].slice(); if (c.it == null && !c.lk && P.those.length) { X.those = P.those.slice(); if (!X.hist.length) X.hist.push(P.those.slice()); } };      // "… a copy of that card": the one given up

  /* ----- what abilities cost ----- */
  const KEXACT = ['equip', 'cycling', 'ninjutsu', 'loyalty', 'crew', 'embalm', 'eternalize', 'scavenge', 'encore', 'saddle', 'station', 'craft'];
  const kindOK = (k, ab) => !k || (k === 'mana' ? !!ab.mana : k === 'boast' ? rx('^if (?:this creature|~) attacked this turn and only once each turn').test(String(ab.only || '')) || rx('^boast').test(ab.label || '') : k === 'fortify' ? rx('^fortify').test(ab.label || '') : KEXACT.includes(k) ? ab.kind === k && !(k === 'equip' && rx('^fortify').test(ab.label || '')) : rx('^' + k + '\\b').test(String(ab.label || '')));
  const ofOK = (e, X, of, x, p) => {
    if (!of) return true; if (of.name) return !!nmOf(e.x) && nameOfC(x.card).toLowerCase() === String(nmOf(e.x)).split(' // ')[0].toLowerCase(); if (of.o === 'self') return x.uid === e.x.uid; if (of.o === 'host') return e.x.att === x.uid;
    const f = findInst(x.uid), z = f ? f.zone : 'battlefield'; if (z !== (of.z || 'battlefield')) return false; if (of.w && f && !seatsOf(X, of.w).includes(f.p)) return false; if (of.oth && x.uid === e.x.uid) return false; return fit2(X, of.f, f || { uid: x.uid, x, p, zone: z });
  };
  const abOK = S2.abOK = (e, X, n, x, p, ab, tg, est) => {
    if (n.who && !seatsOf(X, n.who).includes(p)) return false; if (n.nomana && ab.mana) return false; if (!kindOK(n.kind, ab) || !ofOK(e, X, n.of, x, p)) return false; if ((n.yt || n.myT) && G.active !== p) return false; if (n.notT && G.active === p) return false;
    if (n.nth && T().ab.filter(a => a.p === p && kindOK(n.kind, a) && ofOK(e, X, n.of, (findInst(a.uid) || { x: { uid: a.uid, card: a.card, owner: a.p, counters: {} } }).x, a.p)).length !== n.nth - 1) return false;
    return !(n.tgt && !tgOK(X, n.tgt, tg, est));
  };
  const wordOK = (w, ab) => (w === 'morph' || w === 'megamorph' || w === 'disguise' || w === 'cloak' ? ab.kind === 'faceup' && rx('\\(' + w).test(ab.label || '') : w === ab.kind);
  const total = c => c.generic + c.colored.length;
  // another price for it: the mana it costs that way, when that is less
  EXP.abBase = (x, p, ab) => {
    let best = ab.cost.mana, by = ''; if (G && G.rules) for (const e of statics('abAlt')) { const n = e.s; if (n.loy || e.p !== p || !abOK(e, S2.X(e, { p, x }), n, x, p, ab, [])) continue; if (total(parseCost(n.mana)) < total(parseCost(best))) { best = n.mana; by = e.x.card.name; } }
    for (const q of ab.cost.parts || []) if (q.k === 's2') { if (q.v === 'mana') { const h = q.host ? findInst(x.att) : null; best += q.host ? (h ? EXP.payOf(h.x) : '{99}') : '{' + loyAt(x, q.kind) + '}'; } if (q.pay && S2.pick) { const o = S2.pick.find(e => e.part === q); if (o && o.xs[0]) best += EXP.payOf(o.xs[0]); } }      // "Pay {1} for each +1/+1 counter on it", "exile a creature card from your graveyard and pay its mana cost"
    S2.abBy = by; return best;
  };
  // changes the mana of a cost; → words for the log
  EXP.abFix = (mana, x, p, ab, tg, est) => {
    if (!G || !G.rules) return ''; const had = total(mana), why = []; let up = 0, less = 0, floor = 0; const uc = [], lc = [];
    for (const e of statics('cost')) {
      const n = e.s; if (n.self || (n.word ? !wordOK(n.word, ab) : !n.ab) || n.kind === 'mana') continue; const X = S2.X(e, { p, x, tg });
      if (n.word ? n.who && !seatsOf(X, n.who).includes(p) : !abOK(e, X, n, x, p, ab, tg, est && !n.up)) continue;
      const t = n.each != null ? Math.max(0, num(X, n.each)) : 1, g = (n.g || 0) * t + (n.x ? Math.max(0, num(X, n.xq)) : 0); if (!g && !(n.col && t)) continue;
      if (n.up) { up += g; for (let i = 0; i < t; i++) uc.push(...(n.col || [])); } else { less += g; if (n.floor) floor = 1; for (let i = 0; i < t; i++) lc.push(...(n.col || []).map(c => ({ c, only: n.only || 0 }))); } why.push(e.x.card.name);
    }
    if (!why.length) return ''; const was = costText(mana); mana.generic += up; if (uc.length) EXP.costFix(mana, { colUp: uc }); const have = total(mana); mana.generic = Math.max(0, mana.generic - less); if (lc.length) EXP.costFix(mana, { colLess: lc });
    if (floor && had > 0 && have > 0 && total(mana) < 1) mana.generic = 1; const now = costText(mana); return now === was ? '' : 'costs ' + (now || '{0}') + ' instead of ' + (was || '{0}') + ' (' + [...new Set(why)].join(', ') + ')';
  };
  // the abilities a card has, with the prices and moments read here: abilitiesOf in the page goes through this
  const WAYW = '(?:[^ .,]+ )*?(?:counters?|cards?|creatures?|artifacts?|permanents?|lands?) (?:removed|exiled|sacrificed|tapped|discarded) this way';
  const fxOf = ab => {                                         // "for each charge counter removed this way": that number is the ability's X
    let e = ab.effect, m; const o = {}, hit = (re, to, mul, div) => { const f = e.replace(rx(re), to); if (f !== e) { e = f; if (mul) o.s2mul = mul; if (div) o.s2div = div; return true; } return false; }, NN = t => NUM(t) || 1;
    if ((m = e.match(rx(', where X is twice the number of ' + WAYW)))) hit(', where X is twice the number of ' + WAYW, '', 2); else hit(',? where X is the number of ' + WAYW, '');
    hit('deals damage to (.+?) equal to the number of ' + WAYW, 'deals X damage to $1'); hit('with power less than or equal to the number of ' + WAYW, 'with power X or less'); hit('that much damage', 'X damage'); hit('\\bthat many\\b', 'X'); hit('adds that much \\{C\\}', 'adds {C} for each X');
    if ((m = e.match(rx('^For each (\\w+) ' + WAYW + ', take an extra turn after this one\\.?$')))) { o.s2div = NN(m[1]); e = 'Take X extra turns after this one.'; }
    if (hit(', where X is the power of the creature tapped this way', '')) o.s2xp = 'pow'; if (hit('with mana value X plus 1 from', 'with mana value X from')) o.s2add = 1; hit('a copy of the exiled creature', 'a copy of that creature'); hit('other than the creature tapped this way', 'other than enchanted creature');
    hit('Create an? (.+? token) for each ' + WAYW, 'Create X $1s'); hit('gets -1/-1 until end of turn for each ' + WAYW, 'gets -X/-X until end of turn');
    if ((m = e.match(rx('[Yy]ou gain (\\d+) life for each ' + WAYW)))) hit('([Yy]ou) gain \\d+ life for each ' + WAYW, '$1 gain X life', +m[1]);
    if ((m = e.match(rx('adds three mana of the chosen color for each ' + WAYW)))) hit('adds three mana of the chosen color for each ' + WAYW, 'adds X mana of the chosen color', 3);
    return e === ab.effect ? null : { ...o, effect: e };
  };
  const readCost = co => { const c = { ...co, parts: (co.parts || []).slice(), other: [] }; for (const o of co.other) if (!S2.part(o, c)) c.other.push(o); if (!c.parts.length) delete c.parts; return c; };
  // "{3}, {T} or {B}, {T}", "Pay 2 life or {2}", "{3}, {T}, Sacrifice an artifact or discard a nonland card": two abilities, one for each price
  const orCost = t => { let m = t.match(rx('^(.+) or ((?:\\{[^}]+\\}|sacrifice |discard |pay ).*)$')); if (!m || rx('^(?:discard|exile) an? .+ cards?$').test(m[1]) && !rx('^\\{').test(m[2])) return null; const l = m[1].split(', '), pre = rx('^\\{').test(m[2]) ? '' : l.slice(0, -1).join(', '); return [m[1], (pre ? pre + ', ' : '') + m[2][0].toUpperCase() + m[2].slice(1)]; };
  // mana abilities the page leaves out because it can't read their price: "Exile a creature you control: Add …" (Food Chain), "Put a -0/-1 counter on this creature: Add {G}" (Wall of Roots)
  const moreMana = (l0, card) => {
    const out = []; if (!rx(': Add ').test(card.text || '')) return out;
    for (const t of trigLines(card)) {
      const m = t.match(rx('^([^:"•]+): (Add [^"]+)$')); if (!m || rx('\\{T\\}|\\{TK\\}').test(m[1]) || rx('^[+−-]?[\\dX]+$').test(m[1].trim()) || l0.some(a => a.kind === 'act' && String(a.label).startsWith(m[1] + ': '))) continue;
      const c0 = parseAbilityCost(m[1]), c = c0 && readCost({ other: [], ...c0 }); if (!c || c.other.length) continue;
      let e = m[2], only = ''; const o = e.match(rx(' Activate only ([^.]+)\\.$')); if (o) { only = o[1]; e = e.slice(0, o.index); }
      if (effectProgram(e).manual.length) continue; out.push({ zone: 'battlefield', kind: 'act', cost: c, mana: true, sorcery: rx('^as a sorcery').test(only), only: rx('^as a sorcery$').test(only) ? '' : only, lessEach: null, lessTurn: 0, anyone: false, effect: e, label: t.length > 110 ? t.slice(0, 108) + '…' : t });
    }
    return out;
  };
  EXP.abList = (l0, card) => {
    const out = []; let touched = 0;
    for (const a0 of l0) {
      if (a0.kind !== 'act' || rx('^\\{TK\\}').test(a0.label || '')) { out.push(a0); continue; }
      let l = [a0];
      if (a0.cost.other.length) {
        const txt = String(a0.label).split(': ')[0], two = a0.cost.other.some(o => rx(' or ').test(o)) && !a0.cost.other.every(o => S2.part(o, { mana: '', other: [] })) ? orCost(txt) : null;
        l = two ? two.map(t => ({ ...a0, cost: readCost(parseAbilityCost(t)), label: t + ': ' + String(a0.label).slice(txt.length + 2) })) : [{ ...a0, cost: readCost(a0.cost) }]; if (l.some(a => a.cost.other.length)) l = [a0]; else touched = 1;
      }
      for (let a of l) {
        { const own = (a.cost.parts || []).find(q => q.k === 'named' && (q.act === 'sacrifice' || q.act === 'exile') && nameOfC(card).startsWith(q.name) && nameOfC(card) !== q.name && rx('^(?:,| )').test(nameOfC(card).slice(q.name.length))); if (own) { const rest = a.cost.parts.filter(q => q !== own), c = { ...a.cost, parts: own.act === 'exile' ? [...rest, { k: 'selfExileBf' }] : rest }; if (own.act === 'sacrifice') c.sac = true; if (!c.parts.length) delete c.parts; a = { ...a, cost: c }; } }      // "Sacrifice King Darien": the card itself, by its short name
        const ps = a.cost.parts || []; if (ps.some(q => q.k === 's2')) { const f = fxOf(a); if (f) a = { ...a, ...f }; }
        if (rx("(?:^|\\. ?)X can't be 0\\.").test(a.effect)) a = { ...a, s2min: 1, effect: a.effect.replace(rx("\\s*X can't be 0\\.", 'g'), '').trim() };
        if (rx('^Choose [a-z ]+(?:\\.| —) • ').test(a.effect)) { const e = a.effect.replace(rx('^(Choose [a-z ]+)(?:\\.| —) • '), '$1 —\n• ').replace(rx(' • ', 'g'), '\n• '); if (effectProgram(a.effect).manual.length && !effectProgram(e).manual.length) a = { ...a, effect: e }; }
        if (a.zone === 'battlefield' && rx('^Put this card from your hand onto the battlefield').test(a.effect)) a = { ...a, zone: 'hand' };      // Zareth San
        if (rx('Only the controller of the enchanted creature may activate this ability\\.').test(a.effect)) a = { ...a, anyone: true, s2who: 'host', effect: a.effect.replace(rx('\\s*Only the controller of the enchanted creature may activate this ability\\.'), '') };
        if (a.only) {
          const cl = S2.only(a.only), has = w => cl.some(q => q.o === w);
          if (has('once') && !rx('(?:^| and )once$').test(a.only)) a = { ...a, only: (a.only.replace(rx('(?:^| and | )(?:only )?once(?: and (?=only))?(?! each)'), ' ').trim() + ' and once').replace(rx('^ ?and '), '') };
          if (has('if this card is in your graveyard')) a = { ...a, zone: 'graveyard' }; if (has('if this card is suspended')) a = { ...a, zone: 'exile' };
          if (has('if ~ is on the battlefield or in your graveyard')) out.push({ ...a, zone: 'graveyard' });
        }
        if (ps.some(q => (q.k === 'selfTuck' && q.gy) || q.k === 'selfExileGy')) a = { ...a, zone: 'graveyard' }; else if (ps.some(q => q.k === 'handReveal')) a = { ...a, zone: 'hand' };
        if (a !== a0) touched = 1; out.push(a);
      }
    }
    { const mm = moreMana(l0, card); if (mm.length) { touched = 1; out.push(...mm); } }
    return touched ? out : l0;
  };
  EXP.wayX = (ab, x) => Math.floor(Math.max(0, x) * (ab.s2mul || 1) / (ab.s2div || 1)) + (ab.s2add || 0);
  // words the reader has only with a number in them ("becomes an X/X green Hydra creature"): X is known by now
  EXP.abSub = (ab, x) => { if (!G || !G.rules || ab.kind !== 'act' || !rx('\\bX\\b').test(ab.effect) || !effectProgram(ab.effect).manual.length) return ab; const e = ab.effect.replace(rx('\\ban X/X'), 'a X/X').split(rx('\\bX\\b')).join(String(x)); return effectProgram(e).manual.length ? ab : { ...ab, effect: e }; };
  // ~ itself as part of the price
  EXP.selfGo = (part, uid, x) => { if (!part) return; if (part.k === 'selfHand') moveInst(uid, x.owner, 'hand'); else if (part.k === 'selfTuck') moveInst(uid, x.owner, 'library', 'bottom'); else if (part.k !== 'selfUnattach') moveInst(uid, x.owner, 'exile'); };
  // "Activate only …": why not now
  EXP.onlyWhy = (ab, x, q) => {
    if (ab.s2who === 'host') { const h = x.att != null ? findInst(x.att) : null; if (!h || h.p !== q) return 'Only the controller of the enchanted creature can use that ability'; }
    if (!ab.only) return '';
    for (const c of S2.only(ab.only)) {
      if (c.o === 'if this card is suspended') { const f = findInst(x.uid); if (!f || f.zone !== 'exile' || !(loyAt(f.x, 'time') > 0)) return 'That ability can be used only while the card is suspended'; }
      if (c.ph && !c.ph.includes(phase())) return 'That ability can be used only ' + ab.only; if (c.who === 'me' && G.active !== q) return 'That ability can be used only ' + ab.only; if (c.who === 'opp' && G.active === q) return 'That ability can be used only ' + ab.only;
      if (c.c && !cond(S2.X({ x, p: q, s: {} }, { p: q, x }), c.c)) return 'That ability can be used only if ' + nameIt(c.t, x.card);
    }
    return '';
  };
  // what an ability costs now, before it is aimed at anything
  EXP.abEst = (x, p, ab) => {
    const mana = parseCost(EXP.abBase(x, p, ab)); mana.s2a = { x, ab }; if (!G || !G.rules) return mana;
    if (ab.lessEach) mana.generic = Math.max(0, mana.generic - ab.lessEach.n * (countPhrase(ab.lessEach.each, p, x) || 0)); if (ab.lessTurn && G.active === p) mana.generic = Math.max(0, mana.generic - ab.lessTurn);
    if (ab.kind !== 'loyalty') { const ac = abilCostChange(x, p, ab), had = total(mana); let g = mana.generic + ac.more - ac.less; if (ac.floor && had > 0 && !mana.colored.length) g = Math.max(1, g); mana.generic = Math.max(0, g); }
    EXP.abFix(mana, x, p, ab, [], !G.players[p].bot); return mana;
  };
  // what else is asked for: "cost an additional 'Sacrifice a land' to activate"
  EXP.abExtra = (x, p, ab) => { const out = []; if (G && G.rules) for (const e of statics('cost')) { const n = e.s; if (!n.ab || !n.co || ab.mana || !abOK(e, S2.X(e, { p, x }), n, x, p, ab, [])) continue; const k = n.pip ? pipsOf(ab.cost.mana, n.pip) : 1; if (!k) continue; const co = altCostOf(coN(n.co, k)); if (co) out.push(...(co.parts || [])); } return out; };
  EXP.abWith = (x, p, ab) => { const l = EXP.abExtra(x, p, ab); return l.length ? { ...ab, cost: { ...ab.cost, parts: [...(ab.cost.parts || []), ...l] } } : ab; };
  EXP.manaLife = x => { let n = 0; if (G && G.rules) for (const e of statics('cost')) if (e.s.ab && e.s.kind === 'mana' && e.s.life && ofOK(e, S2.X(e), e.s.of, x, e.p)) n += e.s.life; return n; };
  // "activated abilities of … cost {2} more" without "unless they're mana abilities": the mana ability asks for it too
  EXP.s2more = x => { let n = 0; if (G && G.rules) for (const e of statics('cost')) if (e.s.ab && e.s.up && e.s.g && !e.s.nomana && !e.s.kind && !e.s.tgt && !e.s.nth && e.s.each == null) { const X = S2.X(e), p = (findInst(x.uid) || {}).p; if (p != null && !(e.s.who && !seatsOf(X, e.s.who).includes(p)) && ofOK(e, X, e.s.of, x, p)) n += e.s.g; } return n; };
  // Heart of Kiran: "You may remove a loyalty counter from a planeswalker you control rather than pay its crew cost"
  EXP.crewAlt = (x, p) => (G && G.rules && statics('abAlt').some(e => e.s.loy && e.x.uid === x.uid) ? G.players[p].z.battlefield.filter(y => !y.faceDown && typeIs(typeOf(y), 'planeswalker') && (y.counters.loyalty || 0) > 0) : []);

  /* ----- playing a card from somewhere else: { k: 'may' } ----- */
  const tyOf = x => String(x.card.type || '').split(' // ')[0], isLandC = x => rx('\\bLand\\b').test(tyOf(x)), PERMT = ['Creature', 'Artifact', 'Enchantment', 'Planeswalker', 'Battle'];
  const lastMv = (uid, z) => { const l = T().mv; for (let i = l.length - 1; i >= 0; i--) if (l[i].uid === uid && l[i].z2 === z) return l[i]; return null; };
  const cameOK = (t, x, z) => { if (!t) return true; const m = lastMv(x.uid, z); return !!m && (t === 'any' ? true : t === 'lib' ? m.z1 === 'library' : t === 'nbf' ? m.z1 !== 'battlefield' : m.z1 === 'library' && m.w === t); };
  const whoP = (e, w, p) => (w.p === 'act' ? G.active === p : w.p === 'all' ? true : e.p === p);
  const wayKind = (e, n, x, z, p) => {                         // may p play x by this line? as a land, as a spell, or not
    const land = isLandC(x), want = land ? n.land : n.cast; if (!want || (!land && !x.card.mana && !(n.free || n.lifeMv || n.mana))) return '';
    if ((n.own && x.owner !== p) || (n.nown && x.owner === p) || (n.ctr && !((x.counters || {})[n.ctr] > 0)) || !cameOK(n.t, x, z)) return '';
    if (want !== 1 && !fit2(S2.X({ ...e, s: n }, { p, x, z }), want, { uid: x.uid, x, p, zone: land ? z : 'stack' })) return '';
    return land ? 'land' : 'cast';
  };
  const wayKey = (e, n, kind, x) => {                          // what "once each turn" counts: the line, or each part of it; null = used up
    if (n.sep) { const l = kind === 'land' ? ['land'] : n.sep === 'type' ? PERMT.filter(t => rx('\\b' + t + '\\b').test(tyOf(x))) : ['cast'], t = l.find(q => !S2.used(e, 'may:' + q)); return t ? 'may:' + t : null; }
    if (n.limS && kind === 'cast') return S2.used(e, 'may:cast') ? null : 'may:cast';
    return n.lim && S2.used(e, 'may') ? null : 'may';
  };
  let mayMemo = { k: '', l: [] };
  // every way player p has to play a card from somewhere else now: { uid, x, hp (whose zone), z, kind, e, n, key }
  EXP.mays = p => {
    if (!G || !G.rules || !G.players[p]) return []; const t = T(), k = [G.gid, G.seq, p, G.active, G.phase, turnKey(), t.mv.length, t.cast.length, t.atk.length].join('|'); if (mayMemo.k === k) return mayMemo.l;
    const out = [], top = G.players[p].z.library[0];
    for (const e of statics('may')) {
      const n = e.s; if (!whoP(e, n.who, p) || ((n.yt || n.lim === 'yt') && G.active !== p)) continue;
      const l = n.self ? [{ x: e.x, p: e.p, zone: n.z }] : n.z === 'library' ? (top ? [{ x: top, p, zone: 'library' }] : []) : n.z === 'graveyard' && !n.all ? G.players[p].z.graveyard.map(x => ({ x, p, zone: 'graveyard' })) : n.held ? heldOf(e.x).map(u => findInst(u)).filter(f => f && f.zone === 'exile') : G.players.flatMap((pl, i) => pl.z[n.z].map(x => ({ x, p: i, zone: n.z })));
      for (const f of l) { if (f.x.token) continue; const kind = wayKind(e, n, f.x, n.z, p); if (!kind) continue; const key = wayKey(e, n, kind, f.x); if (key) out.push({ uid: f.x.uid, x: f.x, hp: f.p, z: n.z, kind, e, n, key }); }
    }
    if (top && !isLandC(top)) for (const e of statics('alt')) if (e.s.perm && limOK1(e, p, 'alt') && spellOK(e, S2.X(e, { p, x: top, z: 'library' }), top, p, 'library', [])) out.push({ uid: top.uid, x: top, hp: p, z: 'library', kind: 'cast', e, n: e.s, key: 'alt' });
    mayMemo = { k, l: out }; return out;
  };
  const byOf = w => String(w.e.x.card.name).split(' // ')[0], ZN = { graveyard: 'graveyard', library: 'the top of your library', exile: 'exile' };
  // what it costs that way: { mana, co, words, more }
  const wayCost = (w, p) => {
    const n = w.n, x = w.x, mv = cmcOf(x), mana0 = String(x.card.mana || '').split(' // ')[0];
    if (n.free) return { alt: '{0}', nocost: true, words: 'without paying its mana cost' };
    if (n.lifeMv) return { alt: '{0}', co: { mana: '', other: [], parts: [], life: mv }, words: 'pay ' + mv + ' life' };
    if (n.kw) { const k = EXP.kwPrice(x.card, n.kw); return k && { alt: k.mana || '{0}', co: k.co, words: n.kw + ' ' + k.words, kw: n.kw }; }
    const co = n.co ? coOf(n.co) : null; if (n.co && !co) return null;
    if (n.esc) return { alt: mana0, words: 'escape, ' + mana0 + ' and exile ' + n.esc + ' other cards from your graveyard' };
    if (n.mana) return { alt: n.mana, co, words: n.mana + (n.co ? ' and ' + n.co : '') };
    if (n.more) { const q = n.more.g * num(S2.X(w.e, { p, x, z: w.z }), n.more.q); return { alt: mana0 + (q ? '{' + q + '}' : ''), words: mana0 + (q ? ' and {' + q + '} more' : '') }; }
    return { co, words: mana0 + (n.co ? ' and ' + n.co : '') };
  };
  const coOf = t => { const m = String(t).match(rx('^exile (\\w+) other cards from your graveyard$')); if (m) { const n = S2.num(m[1]); return n == null ? null : { mana: '', other: [], parts: [{ k: 's2', v: 'exile', z: 'graveyard', n, t }] }; } const a = altCostOf(t); if (a) return a; const c = { mana: '', other: [], parts: [] }; return S2.part(t, c) ? c : null; };
  // "Warp {1}{B}" or "Blitz—{2}{R}{R}, Discard a card": the price of a keyword → { mana, co, words }
  EXP.kwPrice = (c, kw) => { const plain = kwCost(c, kw); if (plain) return { mana: plain, co: null, words: plain }; const m = kwText(c).match(rx('(?:^|\\n)' + kw + '\\s*[—-]\\s*([^\\n]+)')); if (!m) return null; const w = m[1].trim().replace(rx('\\.$'), ''), co = altCostOf(w.replace(rx('^((?:\\{[^}]+\\})+), '), 'pay $1 and ')); return co ? { mana: co.mana || '', co: { ...co, mana: '' }, words: w } : null; };
  EXP.kwAlts = c => ['warp', 'blitz', 'dash'].filter(k => !kwCost(c, k)).map(k => { const o = EXP.kwPrice(c, k); return o && { mana: o.mana, kind: k, co: o.co, words: o.words, label: k[0].toUpperCase() + k.slice(1) + '—' + o.words }; }).filter(Boolean);
  // {E} paid is noted as it is paid; what is lost some other way is noticed afterwards (page part, checkState)
  EXP.nrgSpent = (p, n) => { const pl = G.players[p], t = T(); t.nrg[p] = (t.nrg[p] || 0) + n; pl.s2e = Math.max(0, (+pl.s2e || 0) - n); };
  EXP.lookTop = p => statics('lookTop').some(e => e.p === p);
  // lines the page seems to know but carries out wrongly or not at all: these are read here instead
  const WRONG = ['^(?:the first )?face-down (?:creature )?spells? you cast .*costs? ', '^spells (?:you cast )?of the chosen type cost \\{\\d', "^(?:as long as (?!~ is in the command zone)|during ).+\\bspells?\\b.* costs? \\{", '^(?!this spell).+ spells you cast (?:with mana value .+ )?cost \\{\\d+\\} less to cast (?:for each|and )', '^spells you cast with mana value ', '^you may cast (?=.*(?: and |,)).+ spells from the top of your library', '^you may look at the top card of your library any time, and you may ', 'from the top of your library\\. (?:if|when) you cast ', '^(?:during |as long as |once ).*\\bmay (?:play|cast) .*(?:\\bfrom\\b|exiled with)', '^you may cast (?:this card|~) from your graveyard(?: (?:by|using|or from) |,|\\. if you do, it enters with a finality)', "can't attack you or block creatures you control", "can't block, and they can't attack you", "^each creature that's enchanted by an aura you control can't attack", 'untap step if this aura has', '^enchanted .+ untap step and its activated abilities', '^prevent all (?:combat )?damage that would be dealt to (?:other )?attacking ', 'unless their controller pays \\{[wubrg]/p\\}', '^during your turn, .+ cards? in your graveyard ha(?:s|ve) (?:flashback|retrace)', 'have cascade, where x is ', "^creatures with power less than .+ power can't block", "can't cast spells of the chosen type", "^creatures named .+ can't attack you", '^boast abilities you activate cost ', 'untap step if it attacked during '].map(w => rx(w));
  const wrongMemo = new Map();
  // the lines of a permanent, with those about "the chosen type" as they are printed when this part reads them so
  EXP.printed = x => { const l = x.chosenMode ? [...new Set(linesOf(x))] : linesOf(x); if (!x.chosen) return l; const raw = trigLines(cardNow(x)).filter(t => rx('\\bchosen (?:creature )?type\\b').test(t) && (q => q && q.k !== 'may')(stLine(t, x.card))); if (!raw.length) return l; const fill = new Set(raw.map(t => chosenFill(t, x.chosen))); return [...l.filter(t => !fill.has(t)), ...raw]; };
  EXP.wrongRead = line => { const l = String(line).trim(); let v = wrongMemo.get(l); if (v == null) { v = WRONG.some(r => r.test(l)); if (v) { wrongMemo.set(l, false); try { v = !!lineSt(l); } catch (e) { v = false; } } wrongMemo.set(l, v); } return v; };
  EXP.prevS = (t, combat) => { if (!t || t.uid == null || !t.card) return ''; const f = findInst(t.uid); if (!f || f.zone !== 'battlefield' || f.x.atkP == null) return ''; const e = ON('prevS').find(q => (!q.s.combat || combat) && inS(q, q.s.s, f.x, f.p)); return e ? NM(e) : ''; };
  S2.num = w => { const n = num({}, QTY(String(w)) == null ? 0 : QTY(String(w))); return typeof n === 'number' ? n : null; };
  const wayLabel = (w, p) => { const c = wayCost(w, p), whose = w.hp !== p ? G.players[w.hp].name + "'s " + w.z : w.z === 'graveyard' ? 'your graveyard' : ZN[w.z]; return (w.kind === 'land' ? 'Play it from ' + whose : 'Cast it from ' + whose + ': ' + (c ? c.words : '')) + ' (' + byOf(w) + ')'; };
  const withAny = (w, fn) => { const was = S2.anyU; S2.anyU = w.n.any ? w.x.card : null; try { return fn(); } finally { S2.anyU = was; } };
  // could it be done now, with what there is to pay
  EXP.mayNow = (w, p) => {
    const x = w.x, c = x.card, pl = G.players[p], myMain = p === G.active && rx('^main').test(phase()) && !stackItems().length;
    if (w.kind === 'land') return myMain && (pl.landsPlayed || 0) < landLimit(p) && !EXP.landWhy(x, p, w.z);
    if (castLock(p, c, w.z)) return false; const fast = w.n.fl || rx('\\bInstant\\b').test(tyOf(x)) || hasFlash(c, p); if (fast ? !hasPrio(p) : !myMain) return false;
    const k = wayCost(w, p); if (!k || (w.n.esc && pl.z.graveyard.length <= w.n.esc)) return false; if (k.co && (!extraCostOK(k.co, x, p) || (k.co.life && pl.life < k.co.life))) return false;
    return withAny(w, () => !!planPayment(p, castCost(c, p, w.z, k.alt != null ? k.alt : undefined)));
  };
  // does the page itself allow it already (a card an effect let this player play, lands from the graveyard, the top card)
  const baseOK = (f, p) => f.p === p && (f.zone === 'exile' ? mayPlay(f.x, p) : f.zone === 'library' ? (t => !!t && t.play && t.x === f.x)(topCard0(p)) : f.zone === 'graveyard' && isLandC(f.x) && gyLands(p));
  EXP.mayHas = (uid, p) => EXP.mays(p).some(w => w.uid === uid);
  // a card from another player's pile lies with the player who plays it meanwhile, and goes back when it is not played after all
  const take2 = (f, p) => { if (f.p === p) return null; const from = G.players[f.p].z[f.zone], i = from.indexOf(f.x); from.splice(i, 1); G.players[p].z[f.zone].push(f.x); G.seq++; return () => { const g = findInst(f.x.uid); if (!g || g.p !== p || g.zone !== f.zone) return; const l = G.players[p].z[f.zone]; l.splice(l.indexOf(g.x), 1); from.splice(Math.min(i, from.length), 0, g.x); G.seq++; }; };
  // p plays the card that way. → true when it was played
  EXP.mayDo = async (uid, p, pickI) => {
    const f0 = findInst(uid), pl = G.players[p]; if (!f0) return false; let ws = EXP.mays(p).filter(w => w.uid === uid); if (!ws.length) return false; let w = pickI != null ? ws[pickI] : ws[0]; if (!w) return false;
    if (pickI == null) {
      const base = baseOK(f0, p), opts = [...(base ? [null] : []), ...ws];
      if (pl.bot) { w = base ? null : ws.find(q => EXP.mayNow(q, p)) || ws[0]; } else if (opts.length > 1) { const i = await pickOption(f0.x.card.name + ': how?', opts.map(q => esc(q ? wayLabel(q, p) : 'As it may be played anyway'))); if (i == null) return false; w = opts[i]; }
      if (!w) { await playAny(f0, { s2m: 1 }); const g = findInst(uid); return !g || g.zone !== f0.zone; }
    }
    if (w.kind === 'land') { const why = EXP.landWhy(w.x, p, w.z); if (why) { if (!pl.bot) toast(why, 3400); return false; } }
    const k = w.kind === 'cast' ? wayCost(w, p) : {}; if (!k) return false; const e = w.e, n = w.n, src = e.x.uid, use = { u: src, h: key1(e, w.key) }, z = w.z, line = byOf(w);
    if (typeof closeViewer === 'function') closeViewer(); const cur = findInst(uid); if (!cur || cur.zone !== z) return false; const back = take2(cur, p), f = findInst(uid), was = S2.anyU, wasF = S2.flU; S2.anyU = n.any ? w.x.card : null; S2.flU = n.fl ? w.x.card : null;
    try { await (k.kw === 'bestow' ? (g, o) => castView(g, 'bestow', { ...o, kw: 'bestow' }) : playAny)(f, { s2m: 1, ...(k.kw && k.kw !== 'bestow' ? { s2kw: k.kw } : {}), ...(w.kind === 'cast' ? { kw: n.w || line, ...(n.esc ? { exileGy: n.esc } : {}), ...(k.alt != null ? { alt: k.alt } : {}), ...(k.nocost ? { nocost: true } : {}), ...(k.co ? { co: k.co, coWords: k.words } : {}), ...(n.ex ? { fb: true } : {}) } : {}) }); } finally { S2.anyU = was; S2.flU = wasF; }
    const g = findInst(uid); if (g && g.zone === z && g.p === p) { if (back) { back(); render(); } return false; }
    EXP.s2use(use);
    if (g) {
      if (w.kind === 'land') { if (n.gain && g.zone === 'battlefield') EXP.wayEnter(g.x, { gain: n.gain }); }
      else { const cr = rx('\\bCreature\\b').test(tyOf(g.x)), a = { ...(n.fin ? { fin: n.fin } : {}), ...(n.haste && cr ? { haste: 1 } : {}), ...(n.plus && cr ? { plus: n.plus } : {}), ...(n.tap ? { tap: 1 } : {}), ...(n.gain && (!n.gainEq || rx('\\bEquipment\\b').test(tyOf(g.x))) ? { gain: n.gain } : {}) }; if (Object.keys(a).length) { if (g.zone === 'stack') g.x.s2w = a; else EXP.wayEnter(g.x, a); } }
    }
    if (n.top) { const t = G.players[p].z.library[0], y = findInst(src); if (t) { moveInst(t.uid, p, 'exile'); if (y) y.x.oxEx = [...(y.x.oxEx || []), t.uid]; log(line + ': ' + pl.name + ' exiles the top card of their library, ' + t.card.name, 't'); } }
    render(); return true;
  };
  // what it enters the battlefield with, cast that way
  EXP.wayEnter = (x, a) => { if (a.tap) x.tapped = true; if (a.fin) x.counters = { ...(x.counters || {}), finality: ((x.counters || {}).finality || 0) + a.fin }; if (a.plus) x.counters = { ...(x.counters || {}), '+1/+1': ((x.counters || {})['+1/+1'] || 0) + a.plus }; if (a.haste) x.kwT = [...new Set([...(x.kwT || []), 'haste'])]; if (a.gain) x.abP = [...(x.abP || []), a.gain.replace(rx('\\bthis (?:permanent|creature|equipment)\\b', 'g'), '~')]; };
  const mySeats = () => G.players.map((pl, i) => i).filter(i => !G.players[i].bot && !G.players[i].lost && canControl(i));
  EXP.mayItems = (f, seats) => (f && ['graveyard', 'library', 'exile'].includes(f.zone) ? (seats || mySeats()).flatMap(p => EXP.mays(p).filter(w => w.uid === f.x.uid).map((w, i) => ['▶ ' + wayLabel(w, p), 'x:s2m:' + p + ':' + i, 'may be ' + (w.kind === 'land' ? 'played' : 'cast')])) : []);
  // the cards that lie elsewhere (exile, another player's graveyard), shown next to the hand
  EXP.mayShelf = p => { const seen = new Set(); return EXP.mays(p).filter(w => (w.z === 'exile' && !(w.hp === p && mayPlay(w.x, p))) || (w.z === 'graveyard' && w.hp !== p)).filter(w => !seen.has(w.uid) && seen.add(w.uid)).map(w => ciHTML(w.x).replace('<div class="ci ', () => '<div title="' + esc(wayLabel(w, p)) + ': double-click it." data-mp="' + w.z + ' · ' + esc(byOf(w)) + '" class="ci mayplay ')).join(''); };
  EXP.mayHint = (p, set) => { for (const w of EXP.mays(p)) { try { if (EXP.mayNow(w, p)) set.add(w.uid); } catch (e) { } } };
  EXP.mayAct = async (a, f) => { const [p, i] = a.split(':').slice(2).map(Number); return EXP.mayDo(f.x.uid, p, i); };
  // double-click or drag of a card that lies elsewhere: true when this took care of it
  EXP.mayDbl = f => { if (!f || !['graveyard', 'exile', 'library'].includes(f.zone)) return false; const me = mySeats(), p = me.includes(actor()) && EXP.mayHas(f.x.uid, actor()) ? actor() : me.find(q => EXP.mayHas(f.x.uid, q)); if (p == null) return false; EXP.mayDo(f.x.uid, p); return true; };
  EXP.botMay = p => { const pl = G.players[p]; return EXP.mays(p).filter(w => { if (botSkip.has(w.uid)) return false; const n = w.n; if (n.co || (w.kind === 'cast' && parseCost(w.x.card.mana).xs)) return false; if (n.lifeMv && pl.life <= cmcOf(w.x) + 10) return false; if (w.kind === 'cast' && rx('\\b(?:Instant|Sorcery)\\b').test(tyOf(w.x)) && !botWants(w.x, p)) return false; return EXP.mayNow(w, p); }).sort((a, b) => (b.kind === 'land') - (a.kind === 'land') || cmcOf(b.x) - cmcOf(a.x))[0] || null; };

  /* ----- as though it had flash ----- */
  const selfFlash = c => trigLines(c).map(l => S2.line(l)).find(n => n && n.k === 'flash' && n.self) || null;
  EXP.flashOK = (c, p) => {
    if (selfFlash(c) || (S2.flU && S2.flU === c)) return true; const x = S2.inst(c, p), f = x.uid >= 0 ? findInst(x.uid) : null, z = f ? f.zone : 'hand';
    for (const e of statics('flash')) { const n = e.s; if (n.self) continue; if (n.oppT && G.active === e.p) continue; if (spellOK(e, S2.X(e, { p, x, z }), x, p, z, [])) return true; }
    for (const e of statics('cost')) if (e.s.flash && !e.s.ab && spellOK(e, S2.X(e, { p, x, z }), x, p, z, [])) return true;
    return false;
  };
  // "if you cast it any time a sorcery couldn't have been cast …": noted on the spell, carried out in the next cleanup step
  EXP.flashSac = (c, x, sorc) => { const n = selfFlash(c); if (n && n.sacC && !sorc) x.s2w = { ...(x.s2w || {}), sacC: 1 }; };
  EXP.cleanSac = () => { for (const pl of G.players) for (const x of pl.z.battlefield.slice()) if (x.s2sac) { log(x.card.name + ' is sacrificed: it was cast at a time a sorcery could not have been', 't'); watchSac(x, G.players.indexOf(pl)); toGrave(x); } };

  /* ----- mana as though it were other mana: what each symbol of a cost can be paid with ----- */
  const ALLC = ['W', 'U', 'B', 'R', 'G'];
  EXP.widen = (p, cost) => {
    if (!G || !G.rules || !cost || !cost.colored || !cost.colored.length) return cost; const ab = cost.s2a, card = cost.s2c; let rules = []; const px = [];
    if (card && S2.anyU === card) rules.push({ any: 't' });
    for (const e of statics('anyM')) { const n = e.s; if (!whoP(e, n.who, p)) continue; if (n.cast && !(card && (n.cast === 1 || fit2(S2.X(e), n.cast, asSpell(S2.inst(card, p), p))))) continue; if (n.ab && !(ab && ab.x.uid === e.x.uid)) continue; rules.push(n); }
    for (const e of statics('phy')) if (e.p === p) px.push(e.s.col);
    if (!rules.length && !px.length) return cost;
    const out = cost.colored.map(c0 => {
      let c = c0.slice(); const col = c.some(q => ALLC.includes(q));
      for (const n of rules) { if (n.any && !n.src) { if (col || n.any === 't') c.push(...ALLC, 'C'); } else if (n.src && (n.any ? col : c.includes(n.as))) c.push(n.src); }
      if (rules.some(n => n.only)) { const l = rules.filter(n => n.src).map(n => n.src); c = c.filter(q => l.includes(q)); }
      c = [...new Set(c)]; if (c0.phy || (c0.length === 1 && px.includes(c0[0]))) c.phy = true; return c;
    });
    return { ...cost, colored: out };
  };
  EXP.loyMore = (p, x) => (x ? statics('loyN').filter(e => e.x.uid === x.uid).reduce((a, e) => a + e.s.n, 0) : 0);
  EXP.loyInst = (x, p) => statics('loyI').some(e => e.x.uid === x.uid && e.p === p);
  EXP.exhMore = (x, p, ab) => (rx('^power-up').test(String(ab.label || '')) ? statics('exhN').filter(e => e.p === p).reduce((a, e) => a + e.s.n, 0) : 0);

  /* ----- what is forbidden, required, or done as though it were otherwise ----- */
  const nmOf = x => x.chosenName || (typeof x.chosenAny === 'string' && x.chosenAny) || null;
  const NM = e => String(e.x.card.name).split(' // ')[0], PN = p => G.players[p].name;
  const whoIs = (e, w, p) => (!w || w === 'all' ? true : w === 'you' ? e.p === p : w === 'opps' ? e.p !== p : w === 'ench' ? e.x.attP === p : w === 'def' ? e.x.atkP === p : (h => !!h && h.zone === 'battlefield' && h.p === p)(e.x.att != null ? findInst(e.x.att) : null));
  const inS = (e, s, x, p, z) => { if (!s) return false; if (s.name) return ofOK(e, null, s, x, p); if (s.o === 'self') return x.uid === e.x.uid; if (s.o === 'host') return e.x.att === x.uid; if ((s.oth && x.uid === e.x.uid) || (s.notMe && nameOfC(x.card) === nameOfC(e.x.card))) return false; const X = S2.X(e); if (s.w && !seatsOf(X, s.w).includes(p)) return false; return fit2(X, s.f, { uid: x.uid, x, p, zone: z || 'battlefield' }); };
  const ONC = new WeakMap(), NONE = [], ON = k => { if (!G || !G.rules) return NONE; const l = statics(); let m = ONC.get(l); if (!m) { m = new Map(); for (const e of l) { const q = m.get(e.s.k); if (q) q.push(e); else m.set(e.s.k, [e]); } ONC.set(l, m); } return m.get(k) || NONE; }, combat2 = () => ['attack', 'block', 'damage'].includes(phase());
  const selfN = (card, k) => { const out = []; for (const l of trigLines(card)) { if (!rx("\\bcan't\\b|anywhere else").test(l) || staticRead0(l, card)) continue; const n = lineSt(l) || lineSt(l.split(nameOfC(card)).join('~')); for (const q of n && n.k === 'many' ? n.l : n ? [n] : []) if (q.k === k && q.self) out.push(q); } return out; };
  const selfMemo = new Map(), selfK = (card, k) => { const id = k + '|' + (card.id || card.name) + '|' + String(card.text || '').length; let l = selfMemo.get(id); if (!l) selfMemo.set(id, l = selfN(card, k)); return l; };
  // rules the page's combat code knows, handed to it for creature x of player p
  const cbMemo = new WeakMap();
  EXP.combatMore = (l, x, p) => {
    let out = cbMemo.get(l); if (out) return out; out = l;
    for (const e of ON('cbt')) { const n = e.s; if (!inS(e, n.s, x, p)) continue; const k = n.q != null ? num(S2.X(e), n.q) : 1; if (n.q != null && k <= 0) continue; if (out === l) out = l.slice(); out.push({ k: n.r, y: e.x, q: e.p, ...(n.you ? { you: true } : {}), ...(n.n != null ? { n: n.n * k } : {}) }); }
    cbMemo.set(l, out); return out;
  };
  const lastOf = p => { T(); return (G.s2L || {})[p] || null; };
  // why creature x of player p may not attack player def
  EXP.atkWhy = (x, p, def) => {
    for (const e of ON('atkNot')) {
      const n = e.s;
      if (n.w === 'alone') { const at = attackers(); if (inS(e, n.s, x, p) ? at.some(a => a.x.uid !== x.uid) : at.some(a => a.x.uid !== x.uid && inS(e, n.s, a.x, a.p))) return inS(e, n.s, x, p) ? 'it can only attack alone' : NM(e) + ' can only attack alone'; continue; }
      if (!inS(e, n.s, x, p)) continue; const L = lastOf(n.w === 'idle' ? def : p);
      if (n.w === 'again' && T().atk.some(a => a.uid === x.uid && a.on === def && x.atkP == null)) return 'it has already attacked ' + PN(def) + ' this turn';
      if (n.w === 'idle' && !(L && (L.cast || L.put))) return NM(e) + ' says ' + PN(def) + ' can\'t be attacked: no spell cast and no nontoken permanent put onto the battlefield during their last turn';
      if (n.w === 'last' && L && L.atk.includes(x.uid)) return NM(e) + ' says creatures that attacked during their controller\'s last turn can\'t attack';
      if (n.w === 'xt' && G.s2xt === turnKey()) return 'it can\'t attack during an extra turn';
      if (n.w === 'cast' && T().cast.some(c => c.p === p)) return NM(e) + ' says ' + PN(p) + ' can\'t attack: they cast a spell this turn';
    }
    if (def != null && kws(x, p).has('defender') && !defenderFree0(x, p) && !ON('defFree').some(e => inS(e, e.s.s, x, p) && (!e.s.to || attackedLastTurn(def, e.p)))) return 'it has defender';
    if (def != null && x.sick && !kws(x, p).has('haste') && !ON('atkHaste').some(e => hasteOK(e, x, p) && (!e.s.to || def !== e.p))) return 'it is summoning sick';
    return '';
  };
  const hasteOK = (e, x, p) => inS(e, e.s.s, x, p) && !(e.s.ent && x.inT === turnKey());
  EXP.atkHaste = (x, p) => ON('atkHaste').some(e => hasteOK(e, x, p));
  EXP.defFree = (x, p) => ON('defFree').some(e => inS(e, e.s.s, x, p) && (!e.s.to || G.players.some((pl, i) => i !== p && !pl.lost && attackedLastTurn(i, e.p))));
  EXP.atkTax = (x, p, seat) => { const out = { n: 0, by: [], col: [] }; for (const e of ON('atkTax')) if (e.s.sym && e.p === seat && p !== seat && inS(e, e.s.s, x, p)) { out.col.push(...parseCost(e.s.sym).colored); out.by.push(NM(e)); } for (const e of ON('atkTax')) if (!e.s.sym && e.p === seat && p !== seat && inS(e, e.s.s, x, p)) { const k = Object.values(x.counters || {}).reduce((a, v) => a + Math.max(0, +v || 0), 0); if (k) { out.n += k; out.by.push(NM(e)); } } return out; };
  // "must attack with at least one creature": → true when the step has to wait for it
  EXP.mustOne = () => {
    const p = G.active; for (const e of ON('mustOne')) {
      if (e.p === p || G.players[e.p].lost) continue; const at = attackers().filter(a => a.p === p); if (at.some(a => !e.s.you || a.x.atkP === e.p)) continue;
      const opps = opponentsOf(p).filter(i => !G.players[i].lost && (!e.s.you || i === e.p)), can = G.players[p].z.battlefield.filter(x => canAttackNow(x, p) && opps.some(d => !attackWhyNot(x, p, d))); if (!can.length) continue;
      if (G.players[p].bot) { const x = can.sort((a, b) => pt(b, p)[0] - pt(a, p)[0])[0]; toggleAttack(x, p, opps.find(d => !attackWhyNot(x, p, d))); continue; }
      const k = turnKey() + '/one/' + (G.batk || ''); if (G.s2One === k) continue; G.s2One = k; toast(NM(e) + ': you must attack ' + (e.s.you ? PN(e.p) + ' ' : '') + 'with at least one creature if able. Send one in, or press again to go on without it', 4600); return true;
    }
    return false;
  };
  EXP.thru = (x, p) => ON('thru').some(e => e.p === p && inS(e, e.s.s, x, p));
  EXP.noPrev = combat => ON('noPrev').some(e => !e.s.cb || combat);
  // blocker b (of bp) and attacker a (of ap): a reason why not, and what counts as though it were otherwise
  EXP.pairWhy = (b, bp, a, ap) => { for (const e of ON('pair')) { const n = e.s; if (!inS(e, n.a, a, ap)) continue; if (n.cmp && pt(a, ap)[0] < pt(b, bp)[1]) continue; if (n.bx ? !inS(e, n.bx, b, bp) : inS(e, n.b, b, bp)) return NM(e) === b.card.name || NM(e) === a.card.name ? b.card.name + " can't block " + a.card.name + ' (' + NM(e) + ')' : NM(e) + ' says ' + b.card.name + " can't block " + a.card.name; } return ''; };
  EXP.blockMask = (b, bp, a, ap) => {
    let add = null, off = null; for (const e of ON('walkOff')) (off = off || []).push(e.s.kw || '*');
    for (const e of ON('blkAs')) if (inS(e, e.s.b, b, bp) && inS(e, e.s.a, a, ap)) (add = add || []).push(e.s.kw);
    return !add && !off ? null : (s, x) => { if (add && x.uid === b.uid) { s = new Set(s); add.forEach(k => s.add(k)); } if (off && x.uid === a.uid) s = new Set([...s].filter(k => !rx('walk$').test(k) || !(off.includes('*') || off.includes(k)))); return s; };
  };
  /* casting spells, playing lands */
  const count2 = (X, f, p) => pool(X, f, 'battlefield').filter(r => r.p === p).length;
  const pcOK = (e, pc, p) => {
    if (!pc) return true; const X = S2.X(e), l = T();
    if (pc.t === 'cast') return l.cast.some(c => c.p === p && (pc.f === 1 || fit2(X, pc.f, castRef(c)))); if (pc.t === 'castN') return l.cast.filter(c => c.p === p).length >= pc.n; if (pc.t === 'atk') return l.atk.some(a => a.p === p); if (pc.t === 'atkYou') return l.atk.some(a => a.p === p && a.on === e.p);
    if (pc.t === 'most') return G.players.every((pl, i) => i === p || pl.lost || pl.z.battlefield.length < G.players[p].z.battlefield.length); return count2(X, pc.f, p) > count2(X, pc.f, e.p);
  };
  EXP.castWhy = (p, card, zone) => {
    if (!G || !G.rules) return ''; const x = card ? S2.inst(card, p, zone) : null;
    if (card) for (const n of selfK(card, 'noCast')) { if (n.only) { if (zone !== n.only) return card.name + ' can be cast only from the ' + n.only; continue; } if (n.turns ? G.active === p && (G.turn || 0) <= n.turns : (n.if || []).every(c => cond(S2.X({ x, p, s: n }, { p, x }), c))) return n.turns ? card.name + ' can\'t be cast during your first, second or third turn of the game' : 'its own text says when it can\'t be cast'; }
    for (const e of ON('noCast')) {
      const n = e.s; if (n.self || !whoIs(e, n.who, p) || (n.from && n.from !== zone) || (n.when === 'combat' && !combat2()) || (n.when === 'notMine' && G.active === p) || !pcOK(e, n.pc, p)) continue;
      if (n.chTy) { const t = String(e.x.chosenAny || e.x.chosen || '').toLowerCase(); if (!card || !t || !typeIs(String(card.type || '').split(' // ')[0], t)) continue; }
      if (n.f !== 1) { if (!card) continue; const X = S2.X(e, { p, x, z: zone }); X.thatP = p; X.nam = nmOf(e.x); if (!fit2(X, n.f, asSpell(x, p))) continue; }
      return NM(e) + ' says ' + PN(p) + ' can\'t cast this now';
    }
    if (card) { const ad = addlParse(card) || {}, no = EXP.payWhy(p, { life: ad.life }); if (no) return no; }
    return '';
  };
  EXP.landWhy = (x, p, zone) => { for (const e of ON('noLand')) { const n = e.s; if (!whoIs(e, n.who, p) || (n.from && n.from !== zone) || !pcOK(e, n.pc, p)) continue; if (n.f !== 1 && !fit2(S2.X(e), n.f, { uid: x.uid, x, p, zone: 'battlefield' })) continue; return NM(e) + ' says ' + PN(p) + ' can\'t play that land'; } return ''; };
  EXP.noLands = p => ON('noLand').some(e => e.s.f === 1 && !e.s.from && whoIs(e, e.s.who, p) && pcOK(e, e.s.pc, p));
  /* abilities */
  EXP.actOff = (x, p, isMana) => { for (const e of ON('noAct')) { const n = e.s; if (n.kind || n.gy || n.noloy || n.who || (n.tap && !isMana) || (n.nomana && isMana)) continue; if (n.when === 'combat' && !combat2()) continue; if (inS(e, n.of, x, p) || (n.of && n.of.name && ofOK(e, null, n.of, x, p))) return NM(e); } return ''; };
  EXP.payWhy = (p, co) => { if (co && co.life > 0) for (const e of ON('noPay')) if (e.s.life) return NM(e) + ' says players can\'t pay life for that'; return ''; };
  EXP.noSac = (x, p, cost) => ON('noSac').some(e => !(e.s.endP && !(phase() === 'end' && G.active === e.p)) && inS(e, e.s.s, x, p)) || (cost && ON('noPay').some(e => e.s.sac && fit2(S2.X(e), e.s.sac, { uid: x.uid, x, p, zone: 'battlefield' })));
  EXP.actWhy = (x, p, ab) => {
    if (!G || !G.rules || ab.kind === 'unlock') return ''; { const why = EXP.onlyWhy(ab, x, p); if (why) return why; } const f = findInst(x.uid), z = f ? f.zone : 'battlefield';
    if (ab.kind === 'faceup') { for (const e of ON('noFace')) if (!(e.s.myT && G.active !== e.p) && inS(e, e.s.s, x, p)) return NM(e) + ' says it can\'t be turned face up now'; return ''; }
    for (const e of ON('noAct')) {
      const n = e.s; if ((n.nomana && ab.mana) || (n.noloy && ab.kind === 'loyalty') || (n.tap && !ab.cost.tap) || (n.kind && ab.kind !== n.kind) || (n.when === 'combat' && !combat2()) || (n.gy && z !== 'graveyard') || (n.who && !whoIs(e, n.who, p))) continue;
      if (n.of && !(z === 'battlefield' ? inS(e, n.of, x, f ? f.p : p) : n.of.name && ofOK(e, null, n.of, x, p))) continue; return NM(e) + ' says that ability can\'t be activated';
    }
    if (!ab.mana) { const why = EXP.payWhy(p, ab.cost); if (why) return why; } if (ab.cost.sac && EXP.noSac(x, p, 1)) return x.card.name + ' can\'t be sacrificed for that'; return '';
  };
  /* searching, drawing, entering, untapping */
  EXP.noSearch = async (by, me, p) => {                        // by = who searches, by an effect of me; p = whose library
    for (const e of ON('noSearch')) {
      const n = e.s; if (!whoIs(e, n.who, by) || (n.own && !(me === by && by === p))) continue; const pl = G.players[by];
      if (n.pay) { const bill = parseCost('{' + n.pay + '}'); if (pl.s2ig && pl.s2ig[e.x.uid] === turnKey()) continue; if (planPayment(by, bill) && (pl.bot || (canControl(by) && await confirmBox(NM(e) + ': pay {' + n.pay + '} to search libraries this turn?')))) { const w = applyPlan(by, planPayment(by, bill)); pl.s2ig = { ...(pl.s2ig || {}), [e.x.uid]: turnKey() }; log(pl.name + ' pays {' + n.pay + '} to ignore ' + NM(e) + ' this turn (' + (w || 'mana from the pool') + ')', 't'); continue; } }
      log(NM(e) + ': ' + pl.name + ' can\'t search', 't'); return true;
    }
    return false;
  };
  EXP.resBy = p => { const s = stackItems(), t = s[s.length - 1]; return t ? t.p : p; };
  EXP.noDraw = p => { const e = ON('noDraw').find(q => whoIs(q, q.s.who, p)); return e ? NM(e) : ''; };
  EXP.noGain = p => { const e = ON('noGain').find(q => whoIs(q, q.s.who, p)); return e ? NM(e) : ''; };
  EXP.noEnter = (x, from) => { for (const e of ON('noEnter')) { const n = e.s; if ((n.from && !n.from.split('|').includes(from)) || !fit2(S2.X(e), n.f, { uid: x.uid, x, p: x.owner, zone: from })) continue; return NM(e); } return ''; };
  const worth2 = (x, p) => (isCreature(x) ? pt(x, p)[0] + pt(x, p)[1] : 0) + cmcOf(x) + (typeIs(typeOf(x), 'land') ? 3 : 0);
  EXP.untapAll = (pl, p) => {                                   // the untap step: what a limit holds down is untapped by choice, up to that limit
    const lims = ON('untapN').filter(e => whoIs(e, e.s.who, p)).map(e => ({ by: NM(e), n: e.s.n, u: pl.z.battlefield.filter(x => x.tapped && !staysTapped(x, p) && !x.frozen && !((x.counters || {}).stun > 0) && fit2(S2.X(e), e.s.f, { uid: x.uid, x, p, zone: 'battlefield' })).map(x => x.uid) })).filter(l => l.u.length > l.n);
    const held = new Set(lims.flatMap(l => l.u)); for (const x of pl.z.battlefield.slice()) if (!held.has(x.uid)) untapOne(x, p); if (!lims.length) return;
    const l = [...held].map(u => ref(u)).filter(Boolean), ok = s => lims.every(q => s.filter(r => q.u.includes(r.uid)).length <= q.n), key = turnKey(), by = [...new Set(lims.map(q => q.by))].join(' and ');
    const done = s => { if (turnKey() !== key) return; s.forEach(r => { const f = findInst(r.uid); if (f && f.zone === 'battlefield' && f.p === p) untapOne(f.x, p); }); log(PN(p) + ' untaps ' + (s.map(r => r.x.card.name).join(', ') || 'nothing') + ' of what ' + by + ' holds down', 't'); G.seq++; };
    if (pl.bot) { const got = []; for (const r of l.slice().sort((a, b) => worth2(b.x, p) - worth2(a.x, p))) if (ok([...got, r])) got.push(r); return done(got); }
    const X = newX({ p, src: null, srcUid: -1, name: by, x: 0, tg: [] }, { T: [] });
    ask.objs(X, p, l, 0, l.length, 'untap which? ' + lims.map(q => 'No more than ' + q.n + ' of ' + q.u.map(u => (ref(u) || { x: { card: { name: '?' } } }).x.card.name).join(', ')).join('. '), 'high', ok).then(s => { done(s); checkState(); render(); });
  };
  EXP.stays = (x, p) => { const e = ON('noUntap').find(q => inS(q, q.s.s, x, p) && (!q.s.latk || ((lastOf(p) || {}).atk || []).includes(x.uid)) && (!q.s.ctr || (q.x.counters || {})[q.s.ctr] > 0)); return e ? NM(e) : ''; };
  // "Spells you cast from your hand with mana value X or less have cascade"
  EXP.kwGivers = (c, p, kw, zone) => ON('spKw').filter(e => e.p === p && e.s.kw === kw && (!e.s.from || e.s.from === zone) && fit2(S2.X(e), e.s.cast, { uid: null, x: { uid: null, card: c, owner: p, counters: {} }, p, zone: 'stack' })).map(e => e.x);
  EXP.stuck = () => { const l = ON('noUntap').filter(e => !e.s.soft); G.players.forEach((pl, p) => { for (const x of pl.z.battlefield) { if (l.some(e => inS(e, e.s.s, x, p))) { if (x.tapped) x.s2stuck = 1; else if (x.s2stuck) x.tapped = true; } else if (x.s2stuck) delete x.s2stuck; } }); };
  EXP.ctrMay = (x, p, n, kind) => {                            // how many of n counters may be put on x (or, without x, on player p)
    for (const e of ON('noCtr')) { const q = e.s; if (q.kind && q.kind !== kind) continue; if (x ? q.s && inS(e, q.s, x, p) : q.who && whoIs(e, q.who, p)) return 0; }
    if (x) for (const e of ON('maxCtr')) if (e.x.uid === x.uid && e.s.kind === kind) n = Math.min(n, Math.max(0, e.s.n - ((x.counters || {})[kind] || 0))); return n;
  };
  EXP.noEdict = (p, me, disc) => p !== me && ON('noEdict').some(e => e.p === p && (!disc || e.s.disc));
  /* targets */
  const tapSelf = card => selfK(card, 'tgTapped').length > 0;
  EXP.tgFilter = (l, me, src) => {
    if (!l.length || !G || !G.rules) return l; const no = ON('noTgt'), sf = src && src.uid != null ? findInst(src.uid) : null, ab = S2.tgAb != null ? S2.tgAb : !!(sf && sf.zone === 'battlefield') || !!(src && src.abil) || !!(src && !sf && !src.cf), card = src && src.card ? src.card : null;
    if (card && !ab && (!sf || sf.zone !== 'stack') && rx('(?:^|\\n)you can.t choose an untapped').test(card.text || '') && tapSelf(card)) l = l.filter(t => t.k !== 'perm' || findInst(t.uid).x.tapped);
    if (ab && src && S2.abNow && S2.abNow.kind === 'equip') l = l.filter(t => t.k !== 'perm' || !EXP.attWhy(src, findInst(t.uid)));
    if (!no.length) return l;
    const hit = (by, e) => { if (by.opp && me === e.p) return false; if (ab ? !by.ab : !by.sp) return false; if (by.aura && !(card && rx('\\bAura\\b').test(card.type || ''))) return false; if (by.art && !(card && rx('\\bArtifact\\b').test(card.type || ''))) return false; if (by.cols) { const c = card ? colorsOf(sf && sf.zone === 'battlefield' ? cardNow(sf.x) : card) : new Set(), any = by.cols.some(k => c.has(k)); if (by.non ? any : !any) return false; } return true; };
    return l.filter(t => { if (t.uid == null) return true; const f = findInst(t.uid); if (!f) return true; return !no.some(e => { const n = e.s; if (n.gy ? f.zone !== 'graveyard' || (n.gy !== 1 && !fit2(S2.X(e), n.gy, f)) : f.zone !== 'battlefield' || !inS(e, n.s, f.x, f.p)) return false; return hit(n.by, e); }); });
  };
  EXP.gyNo = (x, i, me, src, text) => (!ON('noTgt').some(e => e.s.gy) || !rx('\\btarget\\b').test(text || '') ? false : !EXP.tgFilter([{ k: 'card', uid: x.uid, p: i, z: 'graveyard' }], me, src).length);      // the page's own effects choose the card only as they resolve
  EXP.hexMask = me => { const l = ON('hexOff').filter(e => !e.s.you || e.p === me); return l.length ? (s, x, p) => ([...s].some(k => rx('^hexproof').test(k)) && l.some(e => inS(e, e.s.s, x, p)) ? new Set([...s].filter(k => !rx('^hexproof').test(k))) : s) : null; };
  EXP.hexPl = (i, me) => ON('hexOff').some(e => e.s.pl && e.p === me && i !== me);
  EXP.wardOff = tg => { const l = ON('hexOff').filter(e => e.s.ward); return l.length && Array.isArray(tg) ? tg.map(t => { const f = t && t.k === 'perm' ? findInst(t.uid) : null; return f && l.some(e => inS(e, e.s.s, f.x, f.p)) ? null : t; }) : tg; };
  /* attaching, turning, crewing */
  EXP.attWhy = (eq, f) => { if (!f || f.zone !== 'battlefield') return ''; const o = ON('attOnly').find(e => e.x.uid === eq.uid && !fit2(S2.X(e), e.s.f, f)); if (o) return NM(o) + ' can\'t be attached to it'; const b = rx('\\bEquipment\\b').test(typeOf(eq)) && ON('noEquip').find(e => inS(e, e.s.s, f.x, f.p)); return b ? f.x.card.name + ' can\'t be equipped' : ''; };
  // counters that got onto something by a way that does not ask (infect, toxic): off again
  // oil counters that came off something this turn, and permanents with one that were put into a graveyard
  EXP.oilWatch = () => { for (const [i, pl] of G.players.entries()) for (const y of pl.z.battlefield) { const n = loyAt(y, 'oil'); if ((y.s2oil || 0) > n) { const t = T(); t.oil = t.oil || []; if (!t.oil.includes(i)) t.oil.push(i); G.seq++; } if (n) y.s2oil = n; else delete y.s2oil; } };
  EXP.ctrWatch = () => {
    if (!ON('noCtr').length) { delete G.s2nc; return; } const was = G.s2nc, now = {}, one = (id, o, k, x, p) => { const v = +o[k] || 0, w = was ? was[id + '/' + k] || 0 : v; if (v > w && !EXP.ctrMay(x, p, 1, k === 'exp' ? 'experience' : k)) { if (w || !x) o[k] = w; else delete o[k]; log((x ? x.card.name : PN(p)) + ' can\'t get ' + k + ' counters', 't'); } if (o[k]) now[id + '/' + k] = +o[k]; };
    G.players.forEach((pl, p) => { for (const k of ['poison', 'energy', 'exp']) one('p' + p, pl, k, null, p); for (const x of pl.z.battlefield) for (const k of Object.keys(x.counters || {})) one(x.uid, x.counters, k, x, p); }); G.s2nc = now;
  };
  EXP.blkMark = () => { const l = T().blk; G.players.forEach(pl => pl.z.battlefield.forEach(x => { if (x.blk != null && !l.includes(x.uid)) l.push(x.uid); if (x.blk != null) { const a = findInst(x.blk), bp = T().bp = T().bp || []; if (a && !bp.some(e => e.a === x.blk && e.b === x.uid)) bp.push({ a: x.blk, b: x.uid, ca: [...colorsOf(cardNow(a.x))], cb: [...colorsOf(cardNow(x))] }); } })); };
  EXP.offAtt = () => { if (!ON('attOnly').length && !ON('noEquip').length) return; for (const pl of G.players) for (const y of pl.z.battlefield) if (y.att != null && rx('\\bEquipment\\b').test(typeOf(y))) { const why = EXP.attWhy(y, findInst(y.att)); if (why) { delete y.att; log(y.card.name + ' comes off: ' + why, 't'); G.seq++; } } };
  EXP.atkOne = x => ON('atkOne').some(e => e.x.uid === x.uid);
  EXP.abHaste = (x, p) => ON('abHaste').some(e => e.p === p && inS(e, e.s.s, x, p));
  EXP.stunStay = (x, p) => ON('stunStay').some(e => inS(e, e.s.s, x, p));
  EXP.ventNo = p => { for (const e of ON('ventN')) if (whoIs(e, e.s.who, p) && T().vent.filter(q => q === p).length >= e.s.n) return NM(e); T().vent.push(p); return ''; };
  EXP.allWither = () => ON('dmgAs').some(e => !e.s.you);
  EXP.hurt = (p, target, n, src, combat) => { { const sf = src && src.uid != null && findInst(src.uid); T().dmg.push({ to: target, n, c: combat ? 1 : 0, ...(sf && sf.zone === 'battlefield' && isCreature(sf.x) && rx('\\bLegendary\\b').test(typeOf(sf.x)) ? { l: 1 } : {}) }); } const pl = G.players[target]; if (ON('dmgAs').some(e => e.s.you && e.p === target) && pl.life + n <= 0 && !(src && src.uid != null && findInst(src.uid) && kws(findInst(src.uid).x, findInst(src.uid).p).has('infect'))) { pl.life += n; pl.poison = (pl.poison || 0) + n; log(pl.name + ' gets ' + n + ' poison counter' + (n === 1 ? '' : 's') + ' instead of losing that life', 't'); } };
  EXP.noMana = card => selfK(card, 'noMana').length > 0;
  // "You can't spend mana to cast this spell. Convoke, delve": creatures and graveyard cards pay for all of it
  const nmPool = (p, c) => { const pl = G.players[p]; return { cr: pl.z.battlefield.filter(y => isCreature(y) && !y.tapped).sort((a, b) => pt(a, p)[0] - pt(b, p)[0]), gy: rx('(?:^|\\n|, )delve\\b').test(c.text || '') ? pl.z.graveyard.filter(y => nameOfC(y.card) !== nameOfC(c)) : [] }; };
  const nmPips = (l, cols) => { const go = (i, left) => i >= cols.length || left.some((y, j) => cols[i].some(k => colorsOf(cardNow(y)).has(k)) && go(i + 1, left.filter((_, q) => q !== j))); return go(0, l); };
  EXP.noManaOK = (c, p, cost) => { const o = nmPool(p, c); return cost.generic + cost.colored.length <= o.cr.length + o.gy.length && nmPips(o.cr, cost.colored); };
  EXP.noManaPay = async ({ c, p, bot, cost, pays }) => {
    if (!EXP.noManaOK(c, p, cost)) { if (!bot) toast(c.name + ' can\'t be cast: no mana may be spent on it, and your creatures and graveyard can\'t pay for all of it', 3800); return false; }
    const o = nmPool(p, c), need = cost.generic + cost.colored.length, lo = Math.max(cost.colored.length, need - o.gy.length), cols = cost.colored, show = y => '<span data-prev="' + esc(y.card.id) + '">' + esc(y.card.name) + '</span>';
    let cr = null; for (let n = lo; n <= Math.min(need, o.cr.length) && !cr; n++) { const pick = []; for (const col of cols) { const y = o.cr.find(q => !pick.includes(q) && col.some(k => colorsOf(cardNow(q)).has(k)) && nmPips([...pick, q], cols.slice(0, pick.length + 1))); if (y) pick.push(y); } for (const y of o.cr) if (pick.length < n && !pick.includes(y)) pick.push(y); if (pick.length === n && nmPips(pick, cols)) cr = pick; }
    if (!cr) return false; let gy = o.gy.slice().sort((a, b) => cmcOf(a) - cmcOf(b)).slice(0, need - cr.length);
    if (!bot) {
      for (let k9 = 0; ; k9++) { if (k9 > 4) return false; const got = await pickMany(esc(c.name) + ': tap which creatures for it (convoke)? At least ' + lo + ' of ' + need + '; the rest is paid by exiling cards from your graveyard', o.cr.map(show), o.cr.map(y => cr.includes(y))); if (!got || (!got.length && lo)) return false; const l = got.map(i => o.cr[i]); if (l.length >= lo && l.length <= need && nmPips(l, cols)) { cr = l; break; } toast('Those creatures can\'t pay for it: ' + lo + ' to ' + need + ', and one for each coloured symbol', 3200); }
      const m = need - cr.length; gy = o.gy.slice(0, m); if (m && m < o.gy.length) for (let k9 = 0; ; k9++) { if (k9 > 4) return false; const got = await pickMany(esc(c.name) + ': exile which ' + m + ' card' + (m === 1 ? '' : 's') + ' from your graveyard (delve)?', o.gy.map(show), o.gy.map((_, i) => i < m)); if (!got || !got.length) return false; if (got.length === m) { gy = got.map(i => o.gy[i]); break; } toast('Exactly ' + m + ', please', 2400); }
    }
    cost.generic = 0; cost.colored = []; pays.push(() => { cr.forEach(y => { y.tapped = true; }); gy.forEach(y => { const f = findInst(y.uid); if (f && f.zone === 'graveyard') moveInst(y.uid, y.owner, 'exile'); }); log(PN(p) + ' taps ' + cr.map(y => y.card.name).join(', ') + (gy.length ? ' and exiles ' + gy.map(y => y.card.name).join(', ') + ' from the graveyard' : '') + ' for ' + c.name, 't'); });
    return true;
  };
  EXP.enCols = async x => {                                    // "choose two colors" as it enters
    if (x.s2cols || typeof e4TwoCol === 'function' || !linesOf(x).some(l => rx('^as .+ enters, choose two colors').test(l))) return; const f = findInst(x.uid); if (!f) return; const p = f.p, names = { W: 'white', U: 'blue', B: 'black', R: 'red', G: 'green' }, k = Object.keys(names), pairs = k.flatMap((a, i) => k.slice(i + 1).map(b => [a, b]));
    const n = {}; for (const z of ['hand', 'library', 'command']) for (const y of G.players[p].z[z]) for (const c of colorsOf(y.card)) n[c] = (n[c] || 0) + 1; const v = pairs.map(q => (n[q[0]] || 0) + (n[q[1]] || 0)), best = v.indexOf(Math.max(...v)); x.s2cols = pairs[best];
    const i = await ask.option(newX({ p, src: x, srcUid: x.uid, name: x.card.name, x: 0, tg: [] }, { T: [] }), p, 'choose two colors', pairs.map(q => names[q[0]] + ' and ' + names[q[1]]), best); x.s2cols = pairs[i] || pairs[best]; G.seq++; log(x.card.name + ': ' + PN(p) + ' chooses ' + x.s2cols.map(c => names[c]).join(' and '), 't'); render();
  };
  // "As ~ enters, choose a card name / a number": asked at the seat of its controller; a bot names something an opponent has
  EXP.asEnter = (x, p, what) => {
    const name = rx('\\bcard name$').test(what), num1 = rx('^a number').test(what); if (!name && !num1) return false; const X = newX({ p, src: x, srcUid: x.uid, name: x.card.name, x: 0, tg: [] }, { T: [] });
    const seen = opponentsOf(p).flatMap(i => ['battlefield', 'command', 'graveyard'].flatMap(z => G.players[i].z[z])).filter(y => !y.token && !y.faceDown && !(rx('nonland').test(what) && typeIs(y.card.type || '', 'land')) && !(rx('noncreature').test(what) && typeIs(y.card.type || '', 'creature')) && !(rx('^an? (?:nonbasic )?land card').test(what) && !typeIs(y.card.type || '', 'land')) && !(rx('^a creature card').test(what) && !typeIs(y.card.type || '', 'creature'))).sort((a, b) => (b.cmdr ? 50 : 0) + cmcOf(b) - (a.cmdr ? 50 : 0) - cmcOf(a));
    const put = v => { const f = findInst(x.uid), y = f ? f.x : x; y.chosenAny = v; if (name) y.chosenName = v; else y.chosenNum = +v || 0; G.seq++; log(x.card.name + ': ' + PN(p) + ' chooses ' + v, 't'); };
    const def = name ? (seen[0] ? nameOfC(seen[0].card) : 'Lightning Bolt') : 1; if (G.players[p].bot) { put(def); return true; }
    (name ? ask.text(X, p, 'choose ' + what, def) : ask.number(X, p, 'choose ' + what, 0, 20, def)).then(v => { put(v); render(); }); return true;
  };
  EXP.noPhase = () => ON('noPhase').length > 0;
  EXP.noFlip = (x, p) => { const e = ON('noFlip').find(q => inS(q, q.s.s, x, p)); return e ? NM(e) : ''; };
  EXP.crewPt = kind => { const l = ON('crewP'); return !l.length ? pt : (y, p) => { const v = pt(y, p); let a = v[0]; for (const e of l) if (e.x.uid === y.uid && (kind === 'crew' || (kind === 'saddle' && e.s.sad) || (kind === 'station' && e.s.stat))) a = (a + (e.s.add || 0)) * (e.s.mul || 1); return [a, v[1]]; }; };
  EXP.castNow = o => { S2.now = o ? { ...(S2.now && S2.now.x === o.x ? S2.now : {}), ...o } : null; };
}
