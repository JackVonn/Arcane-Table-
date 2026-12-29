
  /* ----- answers to the conditions and amounts of grammar.js ----- */
  const s1Ghost = e => ({ uid: e.uid != null ? e.uid : -9, zone: 'battlefield', p: e.p || 0, x: { uid: e.uid != null ? e.uid : -9, card: { id: 's1g', name: e.nm || '', type: e.ty || '', colSet: e.col || '', text: '' }, counters: {}, token: !!e.tk } });
  const s1TurnL = (pl, k) => (pl && pl[k] && pl[k].k === turnKey() && Array.isArray(pl[k].list) ? pl[k].list : []);
  const s1Any = (X, w) => seatsOf(X, w.p === 'one' ? { p: w.opp ? 'opps' : 'all' } : w);
  const s1Colors = () => { const n = { W: 0, U: 0, B: 0, R: 0, G: 0 }; for (const pl of G.players) for (const x of pl.z.battlefield) if (!x.faceDown) for (const c of colorsOf(x.card)) if (n[c] != null) n[c]++; return n; };
  const s1HeldU = X => { const s = findInst(X.src), l = new Set(heldBy(X)); if (s) for (const k of ['held', 'imprint', 'crafted']) for (const u of Array.isArray(s.x[k]) ? s.x[k] : []) l.add(u); return [...l]; };
  const s1Held = X => s1HeldU(X).map(u => ref(u)).filter(r => r && r.zone === 'exile');
  const s1Cnd = (X, c) => {
    const o1 = () => (c.o ? refsOf(X, c.o) : []), op = n => OPS[c.op](n, typeof c.n === 'number' ? c.n : num(X, c.n));
    switch (c.k) {
      case 'life0': { const s = +G.startLife || 40, t = c.half ? s / 2 : s + (c.add ? num(X, c.add) : 0), l = s1Any(X, c.w); return l.some(p => OPS[c.op](G.players[p].life, t)); }
      case 'libLe': return G.players.some((pl, p) => alive(p) && pl.z.library.length <= num(X, c.n));
      case 'ent': return op(s1TurnL(G.players[X.me], 'entL').filter(e => !(c.oth && e.uid === X.src) && headOK(X, c.f.h, s1Ghost(e))).length);
      case 'sacT': return op(s1TurnL(G.players[X.me], 'sacL').filter(e => headOK(X, c.f.h, s1Ghost(e))).length);
      case 'atkW': return op(s1TurnL(G.players[X.me], 'atkL').filter(e => headOK(X, c.f.h, s1Ghost(e))).length);
      case 'died': return op(s1TurnL(G, 'diedL').filter(e => !c.mine || e.p === X.me).length);
      case 'crime': return G.players[X.me].crimeT === turnKey();
      case 'dice': return s1TurnL(G.players[X.me], 'rollT').length >= num(X, c.n);
      case 'burnt': return opponentsOf(X.me).some(p => s1TurnL(G.players[p], 'dmgL').some(e => !e.cmb));
      case 'ctrT': { const hit = x => x.ctrPutT && x.ctrPutT.k === turnKey() && x.ctrPutT.by === X.me; return c.o.q === 'choose' ? pool(X, c.o.f).some(r => hit(r.x)) : o1().some(r => hit(r.x)); }
      case 'noDmgYet': return o1().some(r => !(c.cmb ? r.x.dealtC : r.x.dealtE));
      case 'atkT': return o1().some(r => r.x.atkN && r.x.atkN.k === turnKey());
      case 'atkB': return o1().some(r => r.x.atkBT === turnKey());
      case 'atkL': return o1().some(r => { const k = G.players[r.p].lastTk; return !!k && (r.x.atkK || []).includes(k); });
      case 'dev': return o1().some(r => +r.x.devoured > 0);
      case 'att': { const l = o1(); return l.some(r => op(G.players.flatMap(pl => pl.z.battlefield).filter(y => y.att === r.uid && !y.faceDown && isSub(y, c.w) && !(c.oth && y.uid === X.src)).length)); }
      case 'mostC': { const s = ref(X.src); let n = s1Colors(); if (c.only) { const cp = s && s.x.chosenP, k = s && COLOR_WORD[s.x.chosenCol]; if (cp == null || !k) return false; n = { W: 0, U: 0, B: 0, R: 0, G: 0 }; for (const x of G.players[cp].z.battlefield) if (!x.token && !x.faceDown) for (const q of colorsOf(x.card)) if (n[q] != null) n[q]++; return n[k] > 0 && Object.keys(n).every(q => q === k || n[q] < n[k]); } const top = Math.max(...Object.values(n)); if (!top) return false; if (c.o) return o1().some(r => [...colorsOf(r.x.card)].some(q => n[q] === top)); return n[c.col] === top; }
      case 'allShare': { const l = pool(X, FILT('nonartifact creature')); if (!l.length) return true; return ['W', 'U', 'B', 'R', 'G'].some(q => l.every(r => colorsOf(r.x.card).has(q))); }
      case 'gyN': return s1Any(X, c.w).some(p => op(G.players[p].z.graveyard.length));
      case 'plC': return s1Any(X, c.w).some(p => (+G.players[p][c.kind === 'experience' ? 'exp' : c.kind] || 0) >= c.n);
      case 'mon': return G.monarch != null && s1Any(X, c.w).includes(G.monarch);
      case 'exKw': { const f = c.f, l = (c.all ? pool(X, { h: f.h, mods: f.mods, z: 'exile', zw: null }) : s1Held(X).filter(r => !f || (headOK(X, f.h, r) && f.mods.every(m => modOK(X, m, r))))); if (!c.kw) return l.length > 0; return l.some(r => (c.kw === 'landwalk' ? rx('\\b[a-z]+walk\\b').test(textOf(r.x.card)) : kwHas(r.x.card, c.kw))); }
      case 'atkOwn': return o1().some(r => r.x.atkP != null && r.x.atkP === r.x.owner);
      case 'defMost': { const n = p => G.players[p].z.battlefield.filter(x => isCreature(x)).length, d = seatsOf(X, { p: 'def' })[0]; return d != null && n(d) > 0 && G.players.every((pl, p) => !alive(p) || n(p) <= n(d)); }
      case 'pairSb': return o1().some(r => { const q = r.x.pair != null && ref(r.x.pair); return !!q && hasKwLine(q.x.card, 'soulbond'); });
      case 'kinds': { const s = new Set(); o1().forEach(r => { for (const k in r.x.counters || {}) if (r.x.counters[k] > 0) s.add(k); }); return s.size >= num(X, c.n); }
      case 'alone': return o1().some(r => r.x.atkP != null && attackers().length === 1);
      case 'blkN': return o1().some(r => op(blockersOf(r.uid).length));
      case 'delved': { const s = ref(X.src); return !!s && (s.x.delved || []).map(u => ref(u)).some(r => r && r.zone === 'exile' && typeIs(String(r.x.card.type || '').split(' // ')[0], 'creature') && kwHas(r.x.card, c.kw)); }
      case 'advEx': return G.players[X.me].z.exile.some(x => !x.faceDown && rx('\\bAdventure\\b').test((x.base || x.card).type || ''));
      case 'opProt': return opponentsOf(X.me).some(p => G.players[p].z.battlefield.some(x => isCreature(x) && x.card.name !== X.nm0 && x.card.name !== (ref(X.src) || { x: { card: {} } }).x.card.name && protections(x, p).some(q => q === c.col || rx('^(?:each|all) colors?$').test(q))));
      case 'topgy': { const g = G.players[X.me].z.graveyard, y = g[g.length - 1]; return !!y && headOK(X, c.f.h, ref(y.uid)); }
      case 'ring': return o1().some(r => !!r.x.ringBearer);
      case 'doors': return G.players[X.me].z.battlefield.filter(x => isRoom(x.base || x.card)).reduce((n, x) => n + (x.doors || []).filter(Boolean).length, 0) >= num(X, c.n);
    }
    return false;
  };
  let s1Snow = 0;
  const s1Num = (X, q) => {
    const l = q.o ? refsOf(X, q.o) : [];
    switch (q.k) {
      case 'opps': return opponentsOf(X.me).filter(p => { if (!alive(p)) return false; const w = X.thatP; X.thatP = p; const v = s1Is(X, q.c); X.thatP = w; return v; }).length;
      case 'cols': { const s = new Set(); l.forEach(r => { if (!r.x.faceDown) for (const c of colorsOf(r.x.card)) s.add(c); }); return s.size; }
      case 'ctypes': { const r = l[0]; if (!r) return 0; const m = num(X, q.max); if (isSub(r.x, 'Brushwagg') && isSub(r.x, 'Kavu')) return m; return Math.min(m, subsIn(cardTy(X, r)).filter(w => !OV_LAND_SUBS.test(w) && !OV_OBJ_SUBS.test(w)).length); }
      case 'pips': return l.reduce((n, r) => n + (r.x.faceDown ? 0 : (String(r.x.card.mana || '').split(' // ')[0].toUpperCase().match(rx('\\{[^}]+\\}', 'g')) || []).filter(t => t.includes(q.col)).length), 0);
      case 'mana': { const po = poolOf(G.players[X.me]), rp = G.players[X.me].rpool || []; return q.col ? (po[q.col] || 0) + rp.filter(e => e.c === q.col).length : Object.values(po).reduce((a, b) => a + (+b || 0), 0) + rp.length; }
      case 'atkN': return l.reduce((n, r) => n + (r.x.atkN && r.x.atkN.k === turnKey() ? r.x.atkN.n : 0), 0);
      case 'lostP': return G.players.filter(pl => pl.lost).length;
      case 'gys': return G.players.filter(pl => pl.z.graveyard.length >= num(X, q.n)).length;
      case 'max': return Math.max(0, ...q.l.map(e => num(X, e) || 0));
      case 'snow': { const r = ref(X.it && X.it[0] != null ? X.it[0] : -1) || refsOf(X, { q: 'it' })[0]; if (!r) return 0; const p = r.x.atkP != null ? r.x.atkP : r.p, n = G.players[p].z.battlefield.filter(y => typeIs(typeOf(y), 'land') && rx('\\bSnow\\b').test(typeOf(y))).length; if (!q.y) return s1Snow ? 0 : n; if (s1Snow) return 0; s1Snow = 1; try { return Math.min(n, Math.max(0, pt(r.x, r.p)[1] - 1)); } finally { s1Snow = 0; } }
      case 'held': return s1Held(X).length; case 'craft': { const y = ref(X.src), l = (y && Array.isArray(y.x.crafted) ? y.x.crafted : []).map(u => findInst(u)).filter(f => f && f.zone === 'exile').map(f => f.x.base || f.x.card); return q.w === 'col' ? new Set(l.flatMap(c => [...colorsOf(c)])).size : l.reduce((n, c) => n + (parseInt(String(c.pt || '0').split('/')[0], 10) || 0), 0); } case 'surv': return (G.players[X.me] || {}).s1sv === turnKey() ? 1 : 0; case 'strife': { const y = ref(X.src), r = ref(X.it[0]); return y && r && (y.x.s1wp || y.x.s3side || {})[r.p] === q.w ? 1 : 0; } case 'div': return Math.floor((num(X, q.a) || 0) / q.n);
      case 'heldS': return s1Held(X).reduce((n, r) => n + (statOf(X, r, q.st) || 0), 0);
      case 'foretold': return G.players[X.me].z.exile.filter(x => x.foretold).length;
      case 'baseN': return pool(X, q.f).filter(r => !(q.other && r.uid === X.src) && s1Base(r.x, r.p)[q.st] === num(X, q.n)).length;
      case 'bushido': return l.reduce((n, r) => { const t = trigLines(r.x.card).join('\n'); let m = 0; for (const e of t.matchAll(rx('(?:^|\\n|, )bushido (\\d+)', 'g'))) m += +e[1]; return n + m; }, 0);
      case 'paidE': case 'sacE': { const y = (ref(X.src) || { x: {} }).x; return +(q.k === 'paidE' ? y.entPaid : y.entSac) || +y.s3n || 0; }      // (s3n: the number ext/s3 keeps for "pay any amount of life", "sacrifice any number of …")
    }
    return 0;
  };
  // power and toughness without what is added to it (rule 613.4b)
  const s1Base = (x, p) => { const bo = bonusesNow(x, p); let v = bo.base && !x.faceDown ? bo.base : String(x.faceDown ? '2/2' : x.card.pt || '').split('/').map(w => parseInt(w, 10) || 0); v = [v[0] || 0, v[1] || 0]; if (bo.star && !bo.base) v = v.map((w, i) => (bo.star[i] != null ? bo.star[i] : w)); if (bo.bs) v = v.map((w, i) => (bo.bs[i] != null ? bo.bs[i] : w)); return v; };
  // what the page notes for these questions
  EXP.s1declared = l => { for (const a of l) { const x = a.x, k = turnKey(); x.atkN = { k, n: (x.atkN && x.atkN.k === k ? x.atkN.n : 0) + 1 }; x.atkK = [...(x.atkK || []).filter(q => q !== k).slice(-3), k]; if (x.atkPW != null) { const w = findInst(x.atkPW); if (w && typeIs(typeOf(w.x), 'battle')) x.atkBT = k; } turnList(G.players[a.p], 'atkL').push({ uid: x.uid, ty: typeOf(x), col: [...colorsOf(x.card)].join(''), tk: x.token ? 1 : 0 }); } if (l.length) G.seq++; };
  EXP.s1turn = () => { const pl = G.players[G.active], k = turnKey(); if (pl.curTk !== k) { pl.lastTk = pl.curTk; pl.curTk = k; } };
  EXP.s1sac = (x, p) => { const l = turnList(G.players[p], 'sacL'); if (l.length < 60) l.push({ uid: x.uid, ty: x.lkTy || String(x.card.type || '').split(' // ')[0], col: '', tk: x.token ? 1 : 0 }); };
  EXP.s1hit = (x, combat) => { if (!x || x.uid == null) return; const f = findInst(x.uid), y = f ? f.x : x; y.dealtE = 1; if (combat) y.dealtC = 1; };

  /* ---------- s1: what is given for as long as it lasts: power and toughness, abilities, types, colours ----------
     cardGrants() of the page reads the common wordings of such a line. What it reads only in part, or not at all, comes here:
     s1Line(line, card) takes the WHOLE line over or answers null (then nothing of the old partial reading is changed). Its answer has the
     same shape as the page's own (g: pt, kw, lose, prot, abil, base, be, group, cond), so the same functions apply it, with these additions:
       g.cond  = { l: [{ t: 'words the page knows' } | { x: condition of this reader }, …] } (each may have no: 1 = must not hold)
       g.group = { ox: filter, other, z: the zones } (inGroupX hands it to s1In)
       g.oxn   = { add: [[a, b, each, x]], base: [p, t], ts } amounts worked out by num(); g.noKw = abilities it can't have; g.be = records for overCard */
  const S1BAD = ['did', 'didnt', 'flip', 'coins', 'way', 'wayO', 'nth', 'zoneAny'];
  const s1OkC = c => !!c && !S1BAD.includes(c.c) && (!c.l || c.l.every(s1OkC)) && (!c.x || s1OkC(c.x));
  const s1Name = t => t.replace(rx('named ~ on the battlefield', 'g'), 'named ~').replace(rx('named ~ you control', 'g'), 'you control named ~');
  const s1Cond = memo(t => { const c = COND(s1Name(t.trim())); return s1OkC(c) ? c : null; });
  const s1C = memo(t0 => { const t = t0.trim(), l = t.toLowerCase(); if (grantCondKnown0(l)) return { t: l }; const c = s1Cond(t); return c ? { x: c } : null; });
  // the eyes of the line of y (controlled by yp) as it looks at x (controlled by p)
  const s1X = (y, yp, x, p) => { const X = newX({ p: yp, src: y, srcUid: y.uid, name: y.card.name, x: 0, tg: [], hitP: x && x.atkP != null ? x.atkP : null }, { T: [] }); if (x) { X.it = [x.uid]; X.those = [x.uid]; if (X.thatP == null) X.thatP = p; } return X; };
  const s1Is = (X, c) => (c.c === 'not' ? !s1Is(X, c.x) : c.c === 'and' ? c.l.every(q => s1Is(X, q)) : c.c === 'or' ? c.l.some(q => s1Is(X, q)) : !!cond(X, c));
  // g.cond of this reader, or words only this reader knows ("As long as …" anywhere on the page: grantOn asks here when condCheck has no answer)
  EXP.s1on = (c, x, p, y, yp) => { if (typeof c === 'string') { const n = s1Cond(c); return !!n && s1Is(s1X(y, yp, x, p), n); } return c.l.every(e => (e.t != null ? grantOn(e.t, x, p, y, yp) : s1Is(s1X(y, yp, x, p), e.x)) !== !!e.no); };
  EXP.s1cond = t => !!s1Cond(String(t));
  EXP.s1cc = (t, x, p, other) => { const n = s1Cond(String(t)); if (!n) return null; const X = s1X(x, p, x, p); if (other != null) { X.c.hitP = other; X.thatP = other; } return s1Is(X, n); };

  /* A group that asks for an ability or for power ("creatures you control with flying", "with power 4 or greater") sees what the creature really has now.
     Working that out can come back to the same question; the inner question is then answered from what is printed, plus counters and effects until end of turn. */
  const S1N = { kw: new Set(), pt: new Set() };
  EXP.s1nest = (k, x, deep, flat) => { const s = S1N[k]; if (s.has(x.uid) || s.size > 1) return flat(); s.add(x.uid); try { return deep(); } finally { s.delete(x.uid); } };
  EXP.s1key = () => (S1N.kw.size || S1N.pt.size ? ':' + [...S1N.kw].join(',') + '/' + [...S1N.pt].join(',') : '');
  const s1FlatKw = (x, k) => printedKeywords(x.card).has(k) || (x.kwP || []).includes(k) || (x.kwT || []).includes(k) || (x.counters || {})[k] > 0 || rx('(?:^|\\n|, )' + k + '\\b').test(textOf(x.card));
  const s1FlatPt = (x, i) => { const c = x.counters || {}, d = (c['+1/+1'] || 0) - (c['-1/-1'] || 0); return (parseInt(String(x.card.pt || '').split('/')[i], 10) || 0) + d + ((x.bonP || [0, 0])[i] || 0) + ((x.bonT || [0, 0])[i] || 0) + bonNOf(x)[i]; };
  const s1IsDeep = m => m.m === 'kw' || (m.m === 'cmp' && (m.st === 'pw' || m.st === 'th')) || (m.m === 'fact' && m.f === 'pwOver') || (m.m === 'best' && m.st !== 'mv') || (m.m === 'and' && m.l.some(s1IsDeep));
  const s1Deep = (X, m, r) => {
    if (m.m === 'and') return m.l.every(q => (s1IsDeep(q) ? s1Deep(X, q, r) : modOK(X, q, r)));
    if (r.zone !== 'battlefield') return modOK(X, m, r);
    if (m.m === 'kw') return EXP.s1nest('kw', r.x, () => modOK(X, m, r), () => { const v = m.all ? m.ks.every(k => s1FlatKw(r.x, k)) : m.ks.some(k => s1FlatKw(r.x, k)); return m.not ? !v : v; });
    return EXP.s1nest('pt', r.x, () => modOK(X, m, r), () => { if (m.m === 'fact') return s1FlatPt(r.x, 0) > s1FlatPt(r.x, 1); if (m.m === 'best') return false; const n = typeof m.n === 'number' ? m.n : num(X, m.n, r); return isCreature(r.x) && OPS[m.op](s1FlatPt(r.x, m.st === 'pw' ? 0 : 1), n); });
  };
  const s1Zin = (z, r) => { const l = z.split('|'); return l.includes(r.zone) || (r.zone === 'library' && l.includes('libtop') && (G.players[r.p].z.library[0] || {}).uid === r.uid); };      // 'libtop' = the top card of the library
  const s1More = (X, m, r, y, yp) => {                          // what the words of a group ask for besides what a filter knows
    switch (m.k) {
      case 'atk': return r.x.atkP != null && r.x.atkPW == null && seatsOf(X, m.w).includes(r.x.atkP);
      case 'tag': return refsOf(X, { q: 'tag', tag: m.tag }).some(o => o.uid === r.uid);
      case 'blkMe': return r.x.blk === y.uid || (r.x.blkX || []).includes(y.uid) || y.blk === r.uid || (y.blkX || []).includes(r.uid);
      case 'aura': return G.players[yp].z.battlefield.some(z => z.att === r.uid && isSub(z, 'Aura'));
      case 'ncol': return !r.x.faceDown && OPS[m.op](colorsOf(r.x.card).size, m.n);
      case 'own': return r.x.owner === yp;
      case 'cast': return r.zone === 'exile' ? r.x.owner === yp : r.p === yp;
      case 'nonland': return !typeIs(String(r.x.card.type || '').split(' // ')[0], 'land');
      case 'cmdr': return !!r.x.cmdr;
      case 'mvx': return statOf(X, r, 'mv') <= (num(X, m.q) || 0);
      case 'odd': return (statOf(X, r, 'mv') % 2 === 1) === rx('^odd').test(String(y.chosenMode || y.chosenAny || y.chosen || ''));
      case 'kwl': return hasKwLine(r.x.card, m.kw) !== !!m.not;
      case 'first': if (m.turn && G.active !== yp) return false; return !s1TurnL(G.players[yp], 'castL').some(e => e.uid !== r.uid && !(m.nothand && e.fr === 'hand') && headOK(X, m.f.h, s1Ghost(e)) && (!m.f.mods.length || m.f.mods.every(q => modOK(X, q, s1Ghost(e)))));      // "the first … spell you cast each turn"
      case 'exact': return pool(X, m.f).length === m.n;
    }
    return false;
  };
  const s1Fit = (g, r, y, yp) => { if (g.any) return g.any.some(q => (q.me ? r.uid === y.uid : q.at ? y.att === r.uid : q.ox ? s1Fit(q, r, y, yp) : r.zone === 'battlefield' && inGroupX(q, r.x, r.p, y, yp))); if (g.other && r.uid === y.uid) return false; if (!s1Zin(g.z || 'battlefield', r)) return false; if (g.ox.zw && r.zone !== 'battlefield' && r.zone !== 'stack' && !seatsOf(s1X(y, yp, r.x, r.p), g.ox.zw).includes(r.p)) return false; const X = s1X(y, yp, r.x, r.p); return fit(X, g.z && g.z !== 'battlefield' ? { ...g.ox, z: r.zone } : g.ox, r) && g.deep.every(m => s1Deep(X, m, r)) && (!g.more || g.more.every(m => s1More(X, m, r, y, yp))); };
  EXP.s1in = (g, x, xp, y, yp) => (!g.z || s1Zin(g.z, { zone: 'battlefield' })) && s1Fit(g, { uid: x.uid, x, p: xp, zone: 'battlefield' }, y, yp);

  // amounts
  EXP.s1num = (n, src, p, x) => (typeof n === 'number' ? n : num(s1X(src, p, x || src, p), n) || 0);
  const num2 = (Z, q) => num(Z, q);
  // "an opponent has 10 or less life", "a player has 13 or less life": true as soon as it is true of one of them
  function s1AnyP(X, c) { const w = c.a && typeof c.a === 'object' && c.a.who; if (!w || w.p !== 'one') return null; const b = num(X, c.n); return seatsOf(X, { p: w.opp ? 'opps' : 'all' }).some(p => OPS[c.op](num({ ...X, thatP: p }, { ...c.a, who: { p: 'that' } }), b)); }
  // how many: "lands with different names" = the names, "creatures with the same name" = the most that share one
  function s1Cn(X, f, l) {
    const m = f && f.mods && f.mods.find(q => q.m === 'diff' || q.m === 'same'); if (!m) return l.length;
    const v = r => (m.of === 'name' ? [r.x.faceDown ? 'fd' + r.uid : nameOf(r)] : m.of === 'type' ? String(typeOf(r.x)).split(' — ').slice(1).join(' ').split(' ').filter(Boolean) : [String(statOf(X, r, m.of))]);
    if (m.m === 'diff') return m.of === 'type' ? l.length : new Set(l.flatMap(v)).size; const n = new Map(); for (const r of l) for (const w of new Set(v(r))) n.set(w, (n.get(w) || 0) + 1); return Math.max(0, ...n.values());
  }
  const s1OthM = new WeakMap(), s1Oth = q => { if (!q || typeof q !== 'object') return false; let v = s1OthM.get(q); if (v == null) { const j = JSON.stringify(q); v = j.includes('"other":true') && !j.includes('"q":"self"'); s1OthM.set(q, v); } return v; };
  EXP.s1add = (out, g, x, p, y, yp) => {
    const n = g.oxn, X = s1X(y, yp, x, p), num0 = num2, num = (Z, q) => num0(x !== y && s1Oth(q) ? { ...Z, src: x.uid } : Z, q);      // "each creature gets +1/+1 for each other creature …": other than that creature
    for (const [a, b, each, xn] of n.add || []) { const e = each != null ? num(X, each) || 0 : 1, v = xn != null ? num(X, xn) || 0 : 0; out.a += (a[0] + a[1] * v) * e; out.b += (b[0] + b[1] * v) * e; }
    if (n.base) { const w = n.base.map(q => (q == null ? null : typeof q === 'number' ? q : num(X, q) || 0)); if (EXP.s1later(out, y)) out.bs = [w[0] != null ? w[0] : (out.bs || out.base || [])[0], w[1] != null ? w[1] : (out.bs || out.base || [])[1]]; }
  };
  EXP.s1later = (out, y) => { const t = y.ts || 0; if (out.bts != null && t < out.bts) return false; out.bts = t; return true; };      // of two effects that set power and toughness the newer one counts (rule 613.7)
  // "protection from …": the words that depend on the permanent that gives it
  EXP.s1prot = (q, y, yp, x) => { if (q === 'the chosen card type') { const t = String(y.chosen || y.chosenAny || '').toLowerCase(); return t ? ['f:' + t + (/^(?:instant|sorcery)$/.test(t) ? ' spells' : 's')] : []; } if (q === 'the chosen type' || q === 'the chosen creature type' || q === 'creatures of the chosen type') return y.chosen ? ['f:' + y.chosen + ' ' + (/^(?:artifact|creature|enchantment|land|planeswalker|instant|sorcery|battle)$/i.test(y.chosen) ? 'permanents' : 'creatures')] : []; if (q === 'the chosen name' || q === 'the card with the chosen name') return y.chosenName ? ['name:' + y.chosenName] : []; if (q === 'the last chosen color') return y.chosenCol ? [y.chosenCol] : []; if (q === 'its colors' || q === 'each of its colors') return [...colorsOf(x.card)].map(c => Object.keys(COLOR_WORD).find(w => COLOR_WORD[w] === c)); if (q === 'each of your opponents' || q === 'your opponents') return opponentsOf(yp).map(o => 'player:' + o); if (q === 'each color among permanents you control') return EXP.s1prots([q], x, yp); return null; };
  // words whose meaning depends on the board: "each mana value among artifacts you control", "each of the exiled card's card types", …
  const S1MV = [['^mana values? (\\d+) or (?:less|lower)$', m => 'mv:<' + m[1]], ['^mana values? (\\d+) or (?:greater|higher|more)$', m => 'mv:>' + m[1]], ['^mana value (\\d+)$', m => 'mv:=' + m[1]], ['^(even|odd) mana values$', m => 'mv:' + m[1]]];
  EXP.s1prots = (l, x, p) => { const o = []; for (const q0 of l) for (let q of q0.includes(';') ? q0.split(';') : [q0]) { q = q.trim(); let m; if (q0.includes(';') && KEYWORDS.includes(q)) continue; const mv = S1MV.map(([re, f]) => ((m = q.match(rx(re))) ? f(m) : null)).find(Boolean); if (mv) { o.push(mv); continue; }
    if (q === 'each mana value other than the chosen number') { if (rx('^\\d+$').test(String(x.chosenAny))) o.push('mv:!' + x.chosenAny); continue; }
    if (q === 'each mana value of the chosen quality') { const w = String(x.chosenMode || x.chosenAny || '').toLowerCase(); if (w === 'odd' || w === 'even') o.push('mv:' + w); continue; }
    if (q === 'each mana value among artifacts you control') { o.push('mv:=' + [...new Set(G.players[p].z.battlefield.filter(y => !y.phasedOut && typeIs(typeOf(y), 'artifact')).map(y => cmcOf(y)))].join(',')); continue; }
    if (q === 'each color among permanents you control' || q === 'the colors of permanents you control') { for (const w in COLOR_WORD) if (G.players[p].z.battlefield.some(y => !y.faceDown && !y.phasedOut && colorsOf(y.card).has(COLOR_WORD[w]))) o.push(w); continue; }
    if (rx("^each of the exiled card's card types$").test(q)) { for (const u of S1HeldOf(x)) { const f = findInst(u); if (f && f.zone === 'exile') for (const w of ['artifact', 'battle', 'creature', 'enchantment', 'instant', 'kindred', 'land', 'planeswalker', 'sorcery']) if (typeIs(typeOf(f.x), w)) o.push(w === 'kindred' ? 'f:kindred cards' : w === 'instant' ? 'instants' : w === 'sorcery' ? 'sorceries' : w === 'battle' ? 'battles' : w + 's'); } continue; }
    o.push(q); } return o; };
  const S1HeldOf = x => { const l = new Set([...(x.heldO || []), ...(x.oxEx || [])]); for (const k of ['held', 'imprint', 'crafted']) for (const u of Array.isArray(x[k]) ? x[k] : []) l.add(u); return [...l]; };
  /* ----- protection takes Auras and Equipment off (rules 702.16c, 702.16d), unless the effect says that it doesn't; an Aura for creatures leaves what is no creature any more ----- */
  EXP.s1fall = (x, p) => {
    if (x.att == null || x.faceDown || x.phasedOut) return false; const h = findInst(x.att); if (!h || h.zone !== 'battlefield' || h.x.phasedOut) return false;
    const best = rx('(?:^|\\n)bestow\\b').test(x.card.text || ''), aura = typeIs(typeOf(x), 'aura') || !!x.becameAura || best, eq = typeIs(typeOf(x), 'equipment'); if (!aura && !eq) return false;
    const q = protectedFrom(h.x, h.p, x); let why = '';
    if (q) {
      const kept = G.players.some((pl, o) => pl.z.battlefield.some(y => { if (y.att !== h.x.uid || y.faceDown) return false; const t = String(y.card.text || ''); return (y === x && rx("doesn't remove this Aura").test(t)) || (aura && rx("doesn't remove Auras\\.").test(t)) || (o === p && rx("doesn't remove Auras and Equipment you control").test(t)); }));
      if (!kept || protectedFrom({ ...h.x, uid: -7 }, h.p, x)) why = 'has protection from ' + EXP.s1protN(q);
    }
    if (!why && !isCreature(h.x) && (aura ? rx('(?:^|\\n)Enchant creature(?: you control)?(?=\\n| \\(|$)').test(x.card.text || '') && !x.becameAura : !typeIs(typeOf(h.x), 'planeswalker') && !(x.lkAtt == null && x.inT === turnKey()))) why = 'is not a creature any more';
    if (!why) return false;
    delete x.att; G.seq++;
    if (eq || best) { log(x.card.name + ' becomes unattached: ' + h.x.card.name + ' ' + why, 't'); return false; }
    log(h.x.card.name + ' ' + why, 't'); return true; };
  /* ----- what can't be sacrificed (Assault Suit, Garland, Alexios …); ext/s2 asks EXP.noSac wherever something is sacrificed ----- */
  let S1TRG = null; EXP.s1trg = v => { const o = S1TRG; S1TRG = v; return o; }; EXP.s1trgOn = () => S1TRG != null;
  const S1MASTER = "Triggered abilities you control can't cause you to sacrifice or exile creature tokens you control";
  EXP.s1tokStays = (x, p, now) => !!x && !!x.token && (now || S1TRG === 'any' || (S1TRG != null && S1TRG === p)) && !!G && !!G.rules && !!G.players[p] && isCreature(x) && G.players[p].z.battlefield.some(y => !y.faceDown && String(y.card.text || '').includes(S1MASTER));
  { const mine = (x, p) => !!EXP.s1rule(x, p, 'noSac') || EXP.s1tokStays(x, p); let f = mine; Object.defineProperty(EXP, 'noSac', { configurable: true, enumerable: true, get: () => f, set: v => { f = (x, p, ...r) => v(x, p, ...r) || mine(x, p); } }); }
  /* ----- cards whose words are about something the page has to notice (page.js of this part calls these) ----- */
  const s1Say = (y, re) => !y.faceDown && linesOf(y).filter(l => re.test(l)).length, S1RAIN = rx('^the first spell you cast each turn that mana from a treasure was spent to cast has cascade\\.?$'), S1SHAD = rx('^each spell you cast has split second if mana from an artifact was spent to cast it\\.?$');
  EXP.s1spell = (uid, p, casc) => { if (!G || !G.rules || !G.players[p]) return; const g = findInst(uid); if (!g) return; const cf = g.x.cf || {}, sn = cf.srcN || {}, pl = G.players[p], bf = pl.z.battlefield; delete g.x.s1ss;
    if ((sn.tr || 0) > 0 || (cf.e3t || 0) > 0) { const first = pl.s1tr !== turnKey(); pl.s1tr = turnKey(); if (first) for (const y of bf.slice()) for (let k = s1Say(y, S1RAIN); k > 0; k--) casc(g.x, y.card.name); }
    if ((pl.s1nc || {}).t === turnKey()) { const w = pl.s1nc; delete pl.s1nc; for (const by of w.l) casc(g.x, by); }
    if ((sn.art || 0) > 0 && bf.some(y => s1Say(y, S1SHAD))) { g.x.s1ss = 1; log(g.x.card.name + ' has split second: mana from an artifact was spent to cast it', 't'); } };
  EXP.s1ss = f => !f.x.abil && (!!f.x.s1ss || printedKeywords(f.x.card).has('split second'));
  const S1TYV = rx('^whenever a mana ability of this creature resolves, put a number of \\+1/\\+1 counters on it equal to the amount of mana this creature produced\\. this ability triggers only once each turn\\.?$'), S1MAS = rx('^if a creature dying causes a triggered ability of (?:this creature|~) or an emblem you own to trigger, that ability triggers an additional time\\.?$');
  EXP.s1made = (x, p, n) => { if (!x || !(n > 0) || !x.card || !isCreature(x) || x.s1mr === turnKey()) return; const k = [...linesOf(x), ...((givenTo(x) || {}).lines || [])].some(l => S1TYV.test(l)) ? 1 : 0; if (!k) return; x.s1mr = turnKey(); delete x.mt; for (let i = 0; i < k; i++) pushAbility(x, p, 'Put ' + (n === 1 ? 'a +1/+1 counter' : n + ' +1/+1 counters') + ' on ~.', { kind: 'trig', ctx: {} }); };
  const S1CASX = rx("^casualty X\\. the copy isn't legendary and has starting loyalty X\\.?$"); EXP.s1casX = c => trigLines(c).some(l => S1CASX.test(l)); EXP.s1casC = (x, n) => { const c = x.base || x.card; x.card = { ...c, id: c.id + ':cas' + n, loy: String(n), type: String(c.type).replace(rx('\\blegendary '), '') }; if (x.base) x.base = x.card; if (x.cf) delete x.cf.casX; G.seq++; };
  EXP.s1tw = l => S1TYV.test(l);
  EXP.s1masL = uid => { const f = findInst(uid); if (!f || f.zone !== 'battlefield') return; const n = new Set([...linesOf(f.x), ...((givenTo(f.x) || {}).lines || [])].filter(t => S1MAS.test(t))).size; if (n) f.x.s1mas = n; else delete f.x.s1mas; };
  EXP.s1xt = (src, q, ca) => { if (!ca.x || !typeIs(String((ca.x.base || ca.x.card).type || '').split(' // ')[0], 'creature') && !isCreature(ca.x)) return []; const l = [], f = findInst(src.uid), em = typeIs(String(src.card.type || ''), 'emblem'); if (!em && !(f && f.zone === 'battlefield' && f.p === q) && ca.x !== src) return l;
    if (ca.x === src) for (let k = src.s1mas || 0; k > 0; k--) l.push(src.card.name); for (const y of G.players[q].z.battlefield) if ((em || y.uid === src.uid)) for (let k = new Set([...linesOf(y), ...((givenTo(y) || {}).lines || [])].filter(t => S1MAS.test(t))).size; k > 0; k--) l.push(y.card.name); return l; };
  // effects of single cards, read as one text
  A.s1nc = X => { const t = (X.c.tg || []).find(q => q && q.k === 'player'), p = t ? t.p : X.thatP != null ? X.thatP : X.me, pl = G.players[p]; if (!pl) return; const w = (pl.s1nc || {}).t === turnKey() ? pl.s1nc.l : []; pl.s1nc = { t: turnKey(), l: [...w, X.c.name] }; say(X, 'the next spell ' + nm(p) + ' casts this turn has cascade'); X.did = true; };
  S(['the next spell (they cast|you cast|that player casts) this turn has cascade'], () => ({ a: 's1nc' }));
  A.s1noble = async X => { for (let k = 0; k < G.players.length; k++) { const p = (G.active + k) % G.players.length; if (G.players[p].lost) continue; const l = G.players[p].z.battlefield.filter(y => isCreature(y) && !y.phasedOut).map(y => ref(y.uid)).filter(Boolean); if (!l.length) continue;
    if (!(await ask.yes(X, p, 'put two +1/+1 counters on a creature you control?' + (p === X.me ? '' : ' (' + nm(X.me) + ' then has protection from you until their next turn)'), p === X.me))) continue; const r = (await ask.objs(X, p, l, 1, 1, 'two +1/+1 counters on which creature?', 'high'))[0]; if (!r) continue; putCounters(r.x, r.p, '+1/+1', 2, p); say(X, nm(p) + ' puts two +1/+1 counters on ' + cn(r)); X.did = true;
    if (opponentsOf(X.me).includes(p)) { const pl = G.players[X.me]; pl.s1pp = [...new Set([...(pl.s1pp || []), p])]; say(X, nm(X.me) + ' has protection from ' + nm(p) + ' until their next turn'); } } G.seq++; };
  A.s1mist = async X => { const r = ref(X.src); if (!r || r.zone !== 'battlefield') return; const n = new Map(); for (const z of ['battlefield', 'hand', 'library']) for (const y of G.players[X.me].z[z]) for (const w of typeIs(typeOf(y), 'creature') ? (typeOf(y).split('—')[1] || '').trim().split(rx('\\s+')) : []) if (w) n.set(w, (n.get(w) || 0) + 1); const d = ([...n].sort((a, b) => b[1] - a[1])[0] || ['Elf'])[0], v = s1Cap(String(await ask.text(X, X.me, 'choose a creature type', d) || d).trim()); if (!rx("^[A-Z][A-Za-z' -]{1,30}$", '').test(v)) return; r.x.be = [...(Array.isArray(r.x.be) ? r.x.be : []), { t: turnKey(), d: { sub: [v] } }]; G.seq++; X.did = true; say(X, cn(r) + ' is also a ' + v + ' until end of turn'); };
  const s1Node = node => { const r = oxProgram('Draw a card.'), s = r && r.steps && r.steps[0]; return s && s.l ? { ...r, steps: [{ ...s, l: [node], text: '' }] } : null; };
  const S1TXT = [
    [rx('^each player may put two \\+1/\\+1 counters on a creature they control\\. for each opponent who does, you gain protection from that player until your next turn\\.?$'), () => s1Node({ a: 's1noble' })],
    [rx('^this (?:permanent|creature) becomes the creature type of your choice in addition to its other types until end of turn\\.?$'), () => s1Node({ a: 's1mist' })],
    [rx('^(create a token that\'s a copy of (?:this creature|~), except it has haste) and loses soulbond\\. (exile it at end of combat)\\.?$'), m => { const r = oxProgram(s1Cap(m[1]) + '. ' + s1Cap(m[2]) + '.'); if (!r) return null; let hit = 0; const fix = n => { if (!n || typeof n !== 'object') return n; if (Array.isArray(n)) return n.map(fix); const o = {}; for (const k in n) o[k] = fix(n[k]); if (o.a === 'copytok') { hit = 1; o.ex = { ...(o.ex || { kw: [], ab: [] }), lose: 'soulbond' }; } return o; }; const s = r.steps.map(q => (q.l ? { ...q, l: fix(q.l) } : q)); return hit ? { ...r, steps: s } : null; }]];
  const s1Txt = text => { const t = String(text || '').trim(); if (t.length > 260) return null; for (const [re, f] of S1TXT) { const m = t.match(re); if (m) return f(m); } return null; };
  // "Protection from blue, from black, and from red" is one ability
  EXP.s1kws = l => l.split(rx('[,;]\\s*')).reduce((o, w) => { if (o.length && rx('^(?:and )?from ').test(w) && rx('^protection from ').test(o[o.length - 1])) o[o.length - 1] += ', ' + w; else o.push(w); return o; }, []);
  EXP.s1protN = q => String(q).replace(rx('^(?:f|name):'), '').replace(rx('^mv:<'), 'mana values up to ').replace(rx('^mv:>'), 'mana values from ').replace(rx('^mv:!'), 'mana values other than ').replace(rx('^mv:=?'), 'mana value ');
  EXP.s1protFrom = (q, s) => { if (q.startsWith('mv:')) { const n = cmcOf(s), k = q.slice(3), a = k.slice(1); return k === 'odd' ? n % 2 === 1 : k === 'even' ? n % 2 === 0 : k[0] === '<' ? n <= +a : k[0] === '>' ? n >= +a : k[0] === '!' ? n !== +a : a !== '' && a.split(',').includes(String(n)); }
    if (q === 'permanents that were cast this turn') { const f = findInst(s.uid); return !!f && f.zone === 'battlefield' && !!s.wasCast && s.inT === turnKey(); }
    if (q === 'spells') { const f = findInst(s.uid); return !f || f.zone === 'stack'; }
    if (q.startsWith('name:')) return String(s.card.name).split(' // ')[0].toLowerCase() === q.slice(5).toLowerCase(); const t = q.startsWith('f:') ? q.slice(2) : q, f = s1ProtF(t); if (!f) return false; const fi = findInst(s.uid), r = { uid: s.uid, x: s, p: fi ? fi.p : s.owner, zone: fi ? fi.zone : 'stack' }; const X = s1X(s, r.p, s, r.p); return headOK(X, f.h, r) && f.mods.every(m => modOK(X, m, r)); };
  const s1ProtF = memo(t => { if (rx('^(?:everything|each color|all colors?|monocolored|multicolored|colorless|white|blue|black|red|green|creatures|artifacts|enchantments)$').test(t)) return null; const f = FILT(t.replace(rx('^(?:each |all )'), '')); return f && !f.h.alts.some(a => !a.length) ? f : null; });
  const s1ProtOK = q => rx("^(?:everything|each color|all colors?|monocolored|multicolored|colorless|white|blue|black|red|green|creatures|artifacts|enchantments|the chosen color|the chosen player|the chosen (?:creature |card )?type|creatures of the chosen type|the chosen name|each color among permanents you control|its colors|each of its colors|each of your opponents|your opponents|each color that's not in your commander's color identity)$").test(q) || !!s1ProtF(q);

  /* ----- reading the line ----- */
  const S1VERB = "(?:gets?|gains?|ha(?:s|ve)|loses?|is|are|isn't|aren't|can't|can|doesn't|don't|attacks?|blocks?|must|assigns?|its activated|their activated|it can't|it (?:has|gains|loses|gets|doesn't|can)|they (?:have|gain|lose|can't)|all creatures able|and its activated)\\b";
  const s1Parts = c => c.split(rx('(?:,? and |, (?:and )?)(?=' + S1VERB + ')', 'g')).map(t => t.trim().replace(rx('^(?:it|they) (?=' + S1VERB + ')'), '')).filter(Boolean);
  const s1New = () => ({ pt: [0, 0], px: [0, 0], each: '', xa: '', kw: [], lose: [], abil: [], prot: [], ward: 0, loseAll: false, base: null, rest: [] });
  const s1Q = memo(t0 => { const t = s1Name(t0.trim()).replace(rx('^the total (?:amount of )?life (?:(your opponents) (?:have )?lost|lost by (your opponents)) this turn$'), 'the amount of life your opponents have lost this turn'); const q = QTY(t); return q == null || (typeof q === 'object' && q.q === 'x') ? null : q; });
  const s1Each = memo(t0 => { const t = s1Name(t0.trim()).replace(rx('\\bcounter (on|among)\\b'), 'counters $1'); return s1Q('the number of ' + t); });
  const s1Cap = t => t[0].toUpperCase() + t.slice(1);
  // is an ability in quotes one the game carries out by itself?
  const s1AbOK = memo(q0 => {
    if (q0.includes('~') && !rx('^~').test(q0)) { EXP.s1gvReg('Zzgiver'); q0 = q0.split('~').join('Zzgiver'); }
    const q = q0.replace(rx('^~'), 'This creature'); let m; if (S1TYV.test(q) || S1MAS.test(q)) return true;
    const pOK = e => !effectProgram(e).manual.length || !effectProgram(e.replace(rx('\\bthat (?:much|many)\\b', 'g'), '2')).manual.length;
    if (isTrigLine(q)) { if (!trigWatched(q)) { const l = trigLines({ id: 's1t' + strHash(q), name: 'x', type: 'Creature', text: q, mana: '', pt: '1/1' }); if (!(l.length > 1 && l.every(t => isTrigLine(t) && trigWatched(t)))) return false; } const e = q.replace(rx('^[^,]+(?:, if [^,]+)?, '), ''); return pOK(e) || pOK(q.replace(rx('^[^,]+, '), '')) || pOK(trigEffectOf(q)); }
    if ((m = q.match(rx('^([^:]+): (.+)$')))) {
      if (rx('^[+−–-]?(?:\\d+|x)$').test(m[1]) && pOK(m[2])) return true;
      const co1 = parseAbilityCost(m[1]); if (!!co1 && !(co1.other || []).length && (rx('^add ').test(m[2]) ? manaAbilities({ id: 's1m' + strHash(q), name: 'x', type: 'Creature', text: q, mana: '' }).length > 0 : pOK(m[2]))) return true;
      if (rx('^add ').test(m[2]) && manaAbilities({ id: 's1n' + strHash(q), name: 'x', type: 'Creature', text: q.replace(rx('\\bthis (?:permanent|land|artifact|enchantment)\\b', 'g'), 'this creature'), mana: '' }).length > 0) return true;
      const ab = abilitiesOf({ id: 's1a' + strHash(q), name: 'x', type: rx('^[+−–-]?(?:\\d+|x): ').test(q) ? 'Planeswalker' : 'Creature', text: q, mana: '', pt: '1/1' })[0]; if (!ab || (ab.cost && ab.cost.other || []).length) return false;
      if (rx('^add ').test(ab.effect || '')) return manaAbilities({ id: 's1m' + strHash(q), name: 'x', type: 'Creature', text: q.replace(rx('\\bthis (?:permanent|land|artifact|enchantment)\\b', 'g'), 'this creature'), mana: '' }).length > 0 || ab.kind === 'loyalty' || !!ab.mana;
      return !!ab.effect && pOK(ab.effect);
    }
    return lineOK(q) || lineOK(q0.replace(rx('\\bthis (?:land|artifact|enchantment|permanent|equipment|token)\\b', 'g'), 'this creature')) || !!s1Line(q, { id: 's1l' + strHash(q), name: 'x', type: 'Creature', text: q, mana: '', pt: '1/1' });
  });
  // one ability in a list: into g, or false
  const s1Kw = (w0, g, st) => {
    const w = w0.trim().replace(rx('^and '), ''), l = w.toLowerCase(); let m; if (!w) return true;
    if (!rx('^§|^ward—').test(w) && rx("\\b(?:if|as long as|that's|that are|in addition|during|until|while|unless|for each|except|equal to)\\b").test(l)) return false;      // a condition behind the word is not part of it
    if ((m = w.match(rx('^§(\\d+)§$')))) { const q = st.qs[+m[1]], ks = q.replace(rx('\\.$'), '').split(rx(', ')); if (ks.every(k => kwKnown(k))) { (g.be = g.be || []).push({ lines: ks.map(s1Cap) }); return true; } if (!s1AbOK(q)) return false; if (isTrigLine(q) || rx('^[^:."]+: ').test(q)) g.abil.push(q); else (g.be = g.be || []).push({ lines: [q] }); return true; }
    if (st.kwc && l === st.kwc.kw) { (g.be = g.be || []).push({ dyn: 'kwCost', kw: s1Cap(l), less: st.kwc.less, ...(st.kwc.gy ? { gy: st.kwc.gy } : {}) }); return true; }
    if ((m = l.match(rx('^absorb (\\d+)$')))) { (g.be = g.be || []).push({ lines: ['If a source would deal damage to this creature, prevent ' + m[1] + ' of that damage.'] }); return true; }
    if ((m = l.match(rx('^frenzy (\\d+)$')))) { g.abil.push('Whenever this creature attacks and isn\'t blocked, it gets +' + m[1] + '/+0 until end of turn.'); return true; }
    if (l === 'protection from any color' || l === 'protection') return false;
    // "ward {X}, where X is …", "annihilator X": the number is worked out anew all the time
    if (rx('\\bx\\b').test(l) && !rx('^"|§').test(l)) { const q = l.match(rx('^([a-z]+(?: [a-z]+)?) (x|\\{x\\})$')); if (!q || st.x == null || !kwKnown(q[1] + (q[2] === 'x' ? ' 2' : ' {2}'))) return false; (g.be = g.be || []).push({ dyn: 'kwN', kw: s1Cap(q[1]), n: st.x, ...(q[2] === 'x' ? {} : { br: 1 }) }); return true; }
    if ((m = l.match(rx('^protection from (.+)$')))) { const qs = m[1].split(rx(',?\\s+and\\s+from\\s+|,\\s*from\\s+')).map(q => q.trim()).filter(Boolean); if (!qs.every(s1ProtOK)) return false; g.prot.push(...qs); g.kw.push('protection'); return true; }
    if ((m = l.match(rx('^hexproof from (monocolored|multicolored|colorless|white|blue|black|red|green)$')))) { g.kw.push(l); return true; }
    if ((m = l.match(rx('^ward \\{(\\d+)\\}$')))) { g.kw.push('ward'); g.ward = Math.max(g.ward, +m[1]); return true; }
    if ((m = w.match(rx('^ward—(.+)$')))) { if (!gateCostOf(m[1].replace(rx('\\.$'), ''))) return false; g.kw.push('ward'); g.abil.push('Ward—' + s1Cap(m[1]) + '.'); return true; }
    if (KEYWORDS.includes(l) && !rx('^(?:ward|protection|toxic|umbra armor|totem armor|phasing|devoid|ascend|riot|persist|undying|flanking|prowess|myriad)$').test(l)) { g.kw.push(l); return true; }
    if (kwKnown(w)) { (g.be = g.be || []).push({ lines: [s1Cap(w)] }); if (KEYWORDS.includes(l)) g.kw.push(l); return true; }
    return false;
  };
  const s1List = (t, g, st) => {
    const it = t.split(rx(',\\s*(?:and\\s+)?(?!from\\b)|\\s+and\\s+(?!from\\b)', 'g')).map(q => q.trim()).filter(Boolean); if (!it.length) return false;
    for (let i = 0; i < it.length; i++) {
      let w = it[i];
      if (rx('^(?:protection|hexproof) from ').test(w)) { const add = []; while (i + 1 < it.length && !rx('^§|^ward\\b|^protection|^hexproof').test(it[i + 1]) && !KEYWORDS.includes(it[i + 1].toLowerCase()) && !kwKnown(it[i + 1])) add.push(it[++i]); if (add.length) { if (rx('^hexproof').test(w)) return false; for (const a of [w.replace(rx('^protection from '), ''), ...add]) if (!s1Kw('protection from ' + a, g, st)) return false; continue; } }
      const g0 = { ...g, kw: g.kw.slice(), prot: g.prot.slice(), abil: g.abil.slice() }; if (!s1Kw(w, g0, st)) return false; Object.assign(g, g0);
    }
    return true;
  };
  const s1PtR = '([+−-])(\\d[\\d,]*|X)/([+−-])(\\d[\\d,]*|X)';
  // one part of what is said of it ("gets +1/+1 for each …", "has flying", "is a Zombie in addition …", "can't be blocked"): into g / R (combat rules), or false
  const s1Part = (p0, g, R, st) => {
    let m, q; const p = p0.replace('§m§', "unless they're mana abilities").replace('§a§', 'if able').replace('attack§k§', 'attack, block, or '); const add = (a, b, each, xn) => { if (each == null && xn == null) { g.pt[0] += a[0]; g.pt[1] += b[0]; } else { g.oxn = g.oxn || {}; (g.oxn.add = g.oxn.add || []).push([a, b, each, xn]); } };
    if ((m = p.match(rx('^gets? (?:an additional )?' + s1PtR + '(?: for each (.+?))?(?:,? where X is (.+))?$')))) {
      const co = (sg, v) => { const s = sg === '+' ? 1 : -1; return rx('^x$').test(v) ? [0, s] : [s * +v.replace(/,/g, ''), 0]; }, a = co(m[1], m[2]), b = co(m[3], m[4]), hasX = a[1] || b[1];
      const ea = m[5] ? s1Each(m[5]) : null, xn = m[6] ? s1Q(m[6]) : hasX ? st.x : null;
      if ((m[5] && ea == null) || (hasX && xn == null) || (m[6] && xn == null)) return false; add(a, b, ea, hasX ? xn : null); return true;
    }
    if ((m = p.match(rx('^ha(?:s|ve) base power and toughness (\\d+)/(\\d+)$')))) { g.base = [+m[1], +m[2]]; return true; }
    if ((m = p.match(rx('^ha(?:s|ve) base power and toughness (\\d+)/(\\d+)(?:,? and |, )(?:ha(?:s|ve) )?(.+)$')))) { g.base = [+m[1], +m[2]]; return s1Part('has ' + m[3], g, R, st); }
    // "gets +X/+Y, where X is … and Y is …"
    if ((m = p.match(rx('^gets? ([+−-])X/([+−-])Y$'))) && st.x != null && st.y != null) { add([0, m[1] === '+' ? 1 : -1], [0, 0], null, st.x); add([0, 0], [0, m[2] === '+' ? 1 : -1], null, st.y); return true; }
    if ((m = p.match(rx('^gets? ' + s1PtR + ' for every (two|three|four|five|six|seven|eight|nine|ten) (.+)$')))) { const q2 = s1Each(m[6]); if (q2 == null || rx('x').test(m[2] + m[4])) return false; const v = (sg, w) => [(sg === '+' ? 1 : -1) * +w, 0]; add(v(m[1], m[2]), v(m[3], m[4]), { q: 's1', k: 'div', a: q2, n: num1(m[5]) }, null); return true; }
    if ((m = p.match(rx('^(?:is|are|becomes?) (?:an? )?(artifact |enchantment )?creatures? with power and toughness each equal to (.+)$')))) { const v = s1Q(m[2]); if (v == null) return false; g.oxn = { ...(g.oxn || {}), base: [v, v] }; (g.be = g.be || []).push(m[1] ? { add: [s1Cap(m[1].trim().toLowerCase()), 'Creature'] } : { only: ['Creature'], subSet: 'all' }); return true; }
    if ((m = p.match(rx('^(?:is|are) (an? .+? with base power and toughness \\d+/\\d+.*?) named ([A-Z][A-Za-z\' -]+)$')))) { (g.be = g.be || []).push({ name: m[2] }); return s1Be(m[1], g, st, false, false); }
    if ((m = p.match(rx('^ha(?:s|ve) the full text of that card$')))) { (g.be = g.be || []).push({ dyn: 'topgy' }); return true; }
    if ((m = p.match(rx('^ha(?:s|ve) the text (§\\d+§)$')))) { const q0 = st.qs[+m[1].slice(1, -1)]; if (!s1AbOK(q0)) return false; (g.be = g.be || []).push({ lines: [q0] }); return true; }
    if ((m = p.match(rx('^ha(?:s|ve) all activated abilities of all (creature|land|artifact) cards exiled with (?:~|this [a-z]+)$')))) { (g.be = g.be || []).push({ dyn: 'heldAct', w: m[1] }); return true; }
    if ((m = p.match(rx('^ha(?:s|ve) all (activated|loyalty|activated and triggered) abilities of (.+?)(?: except (?:for )?(mana|loyalty) abilities)?$')))) {
      const d = { dyn: 'abOf', w: m[1].toLowerCase(), ...(m[3] ? { no: m[3].toLowerCase() } : {}) }, t = m[2].replace(rx("that don't have the same name as (?:~|this [a-z]+)$"), 'with a different name than ~').replace(rx('^the last chosen card$'), 'the chosen card'); let h;
      if ((h = t.match(rx('^(?:all (?:([a-z]+) )?cards exiled with (?:~|it|this [a-z]+)|the exiled card)$')))) { d.held = 1; if (h[1]) d.ty = h[1].toLowerCase(); } else if (rx('^that card$').test(t)) { if (!rx('top card of your library').test(st.line || '')) return false; d.top = 1; }
      else { const o = NP(t); if (!o || ['it', 'that', 'those', 'target', 'choose', 'way'].includes(o.q)) return false; d.o = o; }
      (g.be = g.be || []).push(d); return true;
    }
    if (rx('^ha(?:s|ve) landwalk of ([A-Z][a-z]+|the chosen type)$').test(p)) { (g.be = g.be || []).push({ dyn: 'walk' }); return true; }
    if (rx('^ha(?:s|ve) each of the chosen abilities$').test(p)) { (g.be = g.be || []).push({ dyn: 'chosenAb' }); return true; }
    if (rx('^ha(?:s|ve) (landwalk|protection)$').test(p) && (st.held || st.hk)) { (g.be = g.be || []).push({ dyn: 'heldKw', w: rx('walk').test(p) ? 'walk' : 'prot', ...(st.hk ? { from: st.hk } : {}) }); return true; }
    if ((m = p.match(rx('^loses? all land types and abilities$')))) { g.loseAll = true; (g.be = g.be || []).push({ subSet0: 'land' }); return true; }
    if ((m = p.match(rx('^ha(?:s|ve) base power and toughness X/X(?:,? where X is (.+))?$')))) { const xn = m[1] ? s1Q(m[1]) : st.x; if (xn == null) return false; g.oxn = { ...(g.oxn || {}), base: [xn, xn] }; return true; }
    if ((m = p.match(rx('^ha(?:s|ve) base power and toughness each equal to (.+)$')))) { const xn = s1Q(m[1]); if (xn == null) return false; g.oxn = { ...(g.oxn || {}), base: [xn, xn] }; return true; }
    if ((m = p.match(rx('^ha(?:s|ve) base (power|toughness) (\\d+|equal to (.+))$')))) { const v = m[3] ? s1Q(m[3]) : +m[2]; if (v == null) return false; const i = m[1].toLowerCase() === 'power' ? 0 : 1, b = (g.oxn && g.oxn.base) || [null, null]; g.oxn = { ...(g.oxn || {}), base: i ? [b[0], v] : [v, b[1]] }; return true; }
    if ((q = s1Dyn(p, st))) { (g.dyn = g.dyn || []).push(q); return true; }
    if ((m = p.match(rx('^(?:ha(?:s|ve)|gains?) (.+)$'))) && s1List(m[1], g, st)) return true;
    if (rx('^ha(?:s|ve) the chosen creature type in addition to (?:its|their) other types$').test(p)) { (g.be = g.be || []).push({ dyn: 'type', keep: 1 }); return true; }
    if (rx('^loses? all (?:other )?abilities$').test(p)) { g.loseAll = true; return true; }
    if (rx('^loses? all (?:other )?abilities except mana abilities$').test(p)) { (g.be = g.be || []).push({ manaOnly: 1 }); return true; }
    if ((m = p.match(rx('^loses? (.+)$')))) { const ks = m[1].toLowerCase().split(rx(',\\s*(?:and\\s+)?|\\s+and\\s+', 'g')); if (ks.every(k => KEYWORDS.includes(k) && k !== 'protection')) { g.lose.push(...ks); return true; } if (ks.every(k => rx('^all (?:other )?(?:creature|card|land|artifact) types$|^all (?:other )?colors$|^(?:all )?(?:other )?card types$|^abilities$|^creature types$').test(k))) { const d = {}; for (const k of ks) { if (rx('card types').test(k)) { if (!(g.be || []).some(b => b.only)) return false; } else if (rx('creature types').test(k)) d.subSet0 = 'creature'; else if (rx('abilities').test(k)) g.loseAll = true; else return false; } if (Object.keys(d).length) (g.be = g.be || []).push(d); return true; } return false; }
    if ((m = p.match(rx("^can't have or gain (.+)$")))) { const ks = m[1].toLowerCase().split(rx(',\\s*(?:(?:and|or)\\s+)?|\\s+(?:and|or)\\s+', 'g')); if (!ks.every(k => KEYWORDS.includes(k))) return false; g.noKw = [...(g.noKw || []), ...ks]; g.lose.push(...ks); return true; }
    if ((m = p.match(rx("^(?:is|are) goaded$")))) { g.goad = true; return true; }
    if ((m = p.match(rx("^(is|are|isn't|aren't) (.+)$"))) && s1Be(m[2], g, st, rx('^are').test(m[1]), rx("n't$").test(m[1]))) return true;
    const cr = combatClause(p); if (cr.rules.length && !cr.left.length && cr.rules.every(r => !r.cond || combatCondKnown(r.cond))) { R.push(...cr.rules); return true; }
    const own = s1Combat(p, st); if (own) { R.push(...own); return true; }
    // a sentence another part of the page reads by itself: it gets it with this subject (staticSents)
    if (/§/.test(p)) return false;
    for (const sj of st.sj) { const s = sj + ' ' + p; if (staticRead0(s + '.', st.card)) { (g.says = g.says || []).push(s); return true; } }
    return false;
  };
  // rules about attacking, blocking and the like that combatClause has no word for
  const s1Fee = (t, own) => {                                  // what has to be paid: { n, each } mana | { sac | ret: how many, f: of what }
    let m; if ((m = t.match(rx('^pays? \\{(\\d+)\\}(?: for each (.+))?$')))) { const e = m[2] ? s1Each(m[2].replace(rx('^\\+1/\\+1 counter on it$'), '+1/+1 counters on ~')) : null; return m[2] && e == null ? null : { n: +m[1], each: e }; }
    if ((m = t.match(rx('^sacrifices? (an?|two|three) ([A-Za-z ]+?)(?: of their choice)?(?: for each .+ they control that\'s attacking)?$')))) { const f = FILT(m[2]); return f && !f.mods.length ? { sac: m[1] === 'two' ? 2 : m[1] === 'three' ? 3 : 1, f } : null; }
    if ((m = t.match(rx('^returns? an? ([a-z ]+?) (?:you|they) control to its owner\'s hand$')))) { const f = FILT(m[1]); return f && !f.mods.length ? { ret: 1, f } : null; }
    return null;
  };
  const s1Combat = (p, st) => {
    let m, f; const G1 = t => { const w = s1Subj(t); return w && w.length === 1 && w[0].s === 'team' ? w[0].group : null; };
    if ((m = p.match(rx("^can't (attack or block|attack|block) unless (?:its controller|their controller|you) (.+)$"))) && (f = s1Fee(m[2]))) return (m[1] === 'attack' ? ['feeAtk'] : m[1] === 'block' ? ['feeBlk'] : ['feeAtk', 'feeBlk']).map(k => ({ k, fee: f }));
    if ((m = p.match(rx("^can't be blocked unless defending player pays \\{(\\d+)\\} for each creature they control that's blocking it$")))) return [{ k: 'feeBlkMe', fee: { n: +m[1], each: null } }];
    if ((m = p.match(rx("^can't (attack|block) unless (?:at least (two|three) other creatures (?:attack|block)|an? (.+?) also (?:attacks|blocks))$")))) { let pw = 0, w = m[3]; if (w && rx('^creature with greater power$').test(w)) { pw = 1; w = null; } const g = w ? G1('all ' + w.replace(rx('creature$'), 'creatures')) : null; if (w && !g) return null; return [{ k: m[1] === 'attack' ? 'withAtk' : 'withBlk', n: m[2] ? num1(m[2]) : 1, g, pw }]; }
    if (rx('^can only attack alone$').test(p)) return [{ k: 'onlyAlone' }];
    if ((m = p.match(rx('^must be blocked by an? ([A-Z][a-z]+) if able$')))) { const g = G1('all ' + m[1] + ' creatures'); return g ? [{ k: 'mbbBy', g }] : null; }
    if (rx("^can't attack its owner(?: or planeswalkers its owner controls)?$").test(p)) return [{ k: 'noAttack', own: true }];
    if (rx('^attacks? each combat if able$').test(p)) return [{ k: 'mustAttack' }]; if (rx('^blocks? each combat if able$').test(p)) return [{ k: 'mustBlock' }];
    if ((m = p.match(rx("^can't attack, block, or (crew vehicles|transform)$")))) return [{ k: 'noAttack' }, { k: 'noBlock' }, { k: rx('^crew').test(m[1]) ? 'noCrew' : 'noTransform' }];
    if (rx("^can't transform$").test(p)) return [{ k: 'noTransform' }]; if (rx("^can't crew vehicles$").test(p)) return [{ k: 'noCrew' }];
    if (rx("^doesn't untap during (?:your|its controller's) untap step$").test(p)) return [{ k: 'noUntapS', mine: rx('your').test(p) ? 1 : 0 }];
    if ((m = p.match(rx('^can block an additional (one|two|three|four|five|ninety-nine) creatures each combat$')))) return [{ k: 'xBlk', n: m[1].toLowerCase() === 'ninety-nine' ? 99 : num1(m[1]) }];
    if (rx("^can't be blocked unless all creatures defending player controls block it$").test(p)) return [{ k: 'allBlk' }];
    if ((m = p.match(rx("^can't block ([A-Z][a-z]+s)$"))) ) { const g = G1('all ' + m[1]); return g && (g.subs || []).flat().some(w => SUBTYPE_WORDS.has(String(w).toLowerCase())) ? [{ k: 'noBlock', of: g, text: m[1] }] : null; }
    if ((m = p.match(rx("^can't be blocked by (monocolored|multicolored|colorless) creatures$")))) { const g = G1('all ' + m[1] + ' creatures'); return g ? [{ k: 'notBy', by: [g], text: m[1] + ' creatures' }] : null; }
    if (rx("^can't be the target of spells$").test(p)) return [{ k: 'noTgSp' }]; if (rx("^can't be enchanted by other auras$").test(p)) return [{ k: 'noEnch' }];
    if (rx("^can't become untapped$").test(p)) return [{ k: 'noUntap' }]; if (rx("^can't become suspected$").test(p)) return [{ k: 'noSus' }]; if (rx("^can't be sacrificed$").test(p)) return [{ k: 'noSac' }];
    if (rx('^all creatures able to block (?:it|~|this creature|enchanted creature|equipped creature) do so$').test(p)) return [{ k: 'lure' }];
    if ((m = p.match(rx("^can block creatures with (landwalk abilities|shadow|flying) as though (?:they|those creatures) didn't have (?:those abilities|shadow|flying)$")))) return [{ k: 'seeWalk', w: m[1].split(' ')[0].toLowerCase() }];
    return null;
  };
  const s1Dyn = () => null;
  // "is …": types, colours, base power and toughness, abilities ("a 2/2 Elemental creature with trample that's still a land")
  const s1Be = (t0, g, st, plural, neg) => {
    const t = t0.trim(); let m;
    if (neg) { if ((m = t.match(rx('^(?:an? )?(creature|artifact|land|enchantment|planeswalker)s?$')))) { (g.be = g.be || []).push({ rmType: [s1Cap(m[1].toLowerCase())] }); return true; } if ((m = t.match(rx('^(legendary|snow|basic)$')))) { (g.be = g.be || []).push({ rmSup: [s1Cap(m[1].toLowerCase())] }); return true; } return false; }
    if ((m = t.match(rx('^also an? ([A-Z][a-z]+(?:, [A-Z][a-z]+)*,? and [A-Z][a-z]+)$', '')))) { (g.be = g.be || []).push({ sub: m[1].split(rx(',? and |, ', 'g')) }); return true; }
    if (rx('^every nonbasic land type$').test(t)) { (g.be = g.be || []).push({ sub: ['Desert', 'Gate', 'Lair', 'Locus', 'Mine', 'Power-Plant', 'Tower', "Urza's", 'Cave', 'Sphere', 'Town', 'Planet'] }); return true; }
    if ((m = t.match(rx('^no longer (legendary|snow|basic)$')))) { (g.be = g.be || []).push({ rmSup: [s1Cap(m[1].toLowerCase())] }); return true; }
    if (rx('^all colors$|^every color$').test(t)) { (g.be = g.be || []).push({ col: 'WUBRG' }); return true; }
    if (rx('^the chosen color(?: in addition to (?:its|their) other colors)?$').test(t)) { (g.be = g.be || []).push({ dyn: 'color', keep: rx('in addition').test(t) ? 1 : 0 }); return true; }
    if ((m = t.match(rx("^(.+?) with (.+?) (that's still an? [a-z]+|in addition to (?:its|their) other [a-z ]+)$"))) && !rx('base power|§').test(m[2])) return s1List(m[2], g, st) && s1Be(m[1] + ' ' + m[3], g, st, plural, neg);
    if ((m = t.match(rx('^(.+?) with base power and toughness (\\d+)/(\\d+)(?:,? and |, )(?!toughness)(.+)$')))) { if (!s1Be(m[1] + ' with ' + m[4], g, st, plural, neg)) return false; g.base = [+m[2], +m[3]]; return true; }
    if (rx('^an? [A-Z][a-z]+, [A-Z]', '').test(t)) return s1Be(t.replace(rx(',? and |, ', 'g'), ' '), g, st, plural, neg);
    if ((m = t.match(rx('^(.+?) with ([^§]+)$'))) && !rx('base power|creature types').test(m[2]) && !m[2].split(rx(',\\s*(?:and\\s+)?|\\s+and\\s+', 'g')).every(k => KEYWORDS.includes(k.toLowerCase()))) return s1List(m[2], g, st) && s1Be(m[1], g, st, plural, neg);
    if (rx('^(?:every creature type|all creature types)$').test(t)) { (g.be = g.be || []).push({ lines: ['Changeling'] }); return true; }
    if ((m = t.match(rx('^the chosen (?:creature |land |basic land )?type(?: in addition to (?:its|their) other (?:creature |land )?types)?$')))) { (g.be = g.be || []).push({ dyn: 'type', keep: rx('in addition').test(t) ? 1 : 0 }); return true; }
    if ((m = t.match(rx('^(basic|snow|legendary)$')))) { (g.be = g.be || []).push({ supA: [s1Cap(m[1].toLowerCase())] }); return true; }
    if (rx('^every land type in addition to (?:its|their) other types$').test(t)) { (g.be = g.be || []).push({ sub: ['Plains', 'Island', 'Swamp', 'Mountain', 'Forest', 'Desert', 'Gate', 'Lair', 'Locus', 'Mine', 'Power-Plant', 'Tower', "Urza's", 'Cave', 'Sphere', 'Town', 'Planet'] }); return true; }
    const be = beClause(t, st.qs, plural, st.onlyNow); if (!be) return false;
    if (be.abil.some(a => !s1AbOK(a))) return false;
    if (be.d) (g.be = g.be || []).push(be.d); if (be.pt) g.base = be.pt; g.kw.push(...be.kw); for (const a of be.abil) { if (isTrigLine(a) || rx('^[^:."]+: ').test(a)) g.abil.push(a); else (g.be = g.be || []).push({ lines: [a] }); }
    return true;
  };
  // everything said of it → [{ conds, g, R }] or null
  const s1Pred = (c0, st0) => {
    let c = c0.trim().replace(rx('\\.$'), '').replace(" unless they're mana abilities", ' §m§').replace(rx(' if able(?=$|,| and )', 'g'), ' §a§').replace(rx("can't attack, block, or (?=crew|transform)"), "can't attack§k§"), m; const st = { ...st0 };
    if ((m = c.match(rx('^(.*?),? where X is (.+?),? and Y is (.+)$')))) { const ex = rx('exiled').test(m[2]), x = s1Q(m[2]), y = s1Q(ex ? m[3].replace(rx('^its '), "the exiled card's ") : m[3]); if (x == null || y == null) return null; st.x = x; st.y = y; c = m[1]; }
    if ((m = c.match(rx('^(.*?),? where X is (.+?)((?:,? and | ?, )(?=' + S1VERB + ').*)?$')))) { const x = s1Q(m[2]); if (x != null) { st.x = x; c = m[1] + (m[3] || ''); } else if ((m = c.match(rx('^(.*?),? where X is (.+)$'))) && s1Q(m[2]) != null) { st.x = s1Q(m[2]); c = m[1]; } else return null; }
    if ((m = c.match(rx(',? and (?:it )?loses all other (abilities, card types, and creature types|card types and abilities|abilities and card types|card types and creature types|card types|abilities)$')))) { st.lose1 = rx('abilities').test(m[1]); if (rx('card types').test(m[1])) st.onlyNow = true; c = c.slice(0, m.index); }
    const out = [], one = (body, conds) => { const g = s1New(), R = []; if (st.lose1) g.loseAll = true; for (const p of s1Parts(body)) if (!s1Part(p, g, R, st)) return false; if (g.loseAll && g.be && g.be.some(d => d.lines || d.dyn)) { g.loseAll = false; g.loseKw = 1; g.be = [{ noText: 1 }, ...g.be]; } out.push({ conds, g, R }); return true; };
    const TAIL = [' for as long as ', ' as long as ', ' if ', ' while ', ' unless '];
    // the condition at the very end holds for all of it, unless an earlier part has one of its own
    const n = (c.match(rx(' (?:as long as|if|unless|while) ', 'g')) || []).length;
    if (!n || rx("^can't (?:attack|block|be blocked)[^,]* unless ").test(c)) if (one(c, [])) return out;
    out.length = 0;
    if ((m = c.match(rx('^(.+?),? during (your turn|turns other than yours)$')))) { if (one(m[1], [{ t: rx('^your').test(m[2]) ? "it's your turn" : "it's not your turn" }])) return out; out.length = 0; }
    if (n === 1) for (const w of TAIL) { const i = c.toLowerCase().lastIndexOf(w); if (i > 0) { const cd = s1C(c.slice(i + w.length)); if (cd && one(c.slice(0, i), [w === ' unless ' ? { ...cd, no: 1 } : cd])) return out; out.length = 0; } }
    // "has vigilance if it's white, hexproof if it's blue, …": every part, or every item of the list, with a condition of its own
    const cut = (b, pre) => { for (const w of TAIL) { const i = b.toLowerCase().lastIndexOf(w); if (i > 0) { const cd = s1C(b.slice(i + w.length).replace(rx(',$'), '')); if (cd && one((pre || '') + b.slice(0, i), [w === ' unless ' ? { ...cd, no: 1 } : cd])) return true; } } return false; };
    for (const p of s1Parts(c)) {
      if (!rx(' (?:as long as|if|unless|while) ').test(p)) { if (!one(p, [])) return null; continue; }
      if (cut(p)) continue;
      const h = p.match(rx('^(ha(?:s|ve)|gains?) (.+)$')); if (!h) return null;
      for (const it of h[2].split(rx(', (?:and )?', 'g'))) if (!cut(it, h[1] + ' ')) return null;
    }
    return out;
  };
  // who it is said of → [{ s: 'self' | 'host' | 'team', group }] or null
  const S1SELF = "^(?:~|this (?:creature|permanent|artifact|land|vehicle|enchantment|equipment|aura|planeswalker|spacecraft|token|mount|class|saga)|he|she)$", S1HOST = '^(?:equipped|enchanted|fortified) (?:creature|permanent|land|artifact|planeswalker|enchantment|vehicle|equipment|[A-Z][a-z]+)$';
  const s1Group = (o, st) => {
    const f = o.f, z = f.z === 'way' || f.z === 'card' ? null : f.z; if (!z) return null; if (f.mods.some(m => ['way', 'rand', 'total', 'same', 'diff'].includes(m.m))) return null;
    const deep = f.mods.filter(s1IsDeep); return { ox: { ...f, mods: f.mods.filter(m => !s1IsDeep(m)) }, deep, other: !!o.other, z };
  };
  const S1ALLZ = 'hand|graveyard|exile|library|command';
  const s1Two = t => t.replace(rx('^(non[a-zA-Z-]+), (?=non)'), '$1 ').replace(rx('^([Ee]ach |[Aa]ll |[Oo]ther )?([A-Za-z]+) (you control )?of ([A-Z][a-z-]+)$', ''), (q, a, b, c, d) => (a || '') + d + ' ' + b + (c ? ' ' + c.trim() : ''));
  // one kind of thing → { s, group } or null
  const s1One = t0 => {
    let t = s1Two(s1Name(t0.trim()).replace(rx('\\byour team controls\\b'), 'you control')), m; const more = [];
    if (rx(S1SELF).test(t)) return { s: 'self' };
    if (rx(S1HOST).test(t)) return { s: 'host' };
    const zone = (words, z, add, fz) => { const f = FILT(words); if (!f || !f.h.card || f.mods.some(q => ['way', 'rand', 'total', 'same', 'diff'].includes(q.m))) return null; return { s: 'team', group: { ox: { ...f, z: 'x', zw: null }, deep: [], other: false, z, more: [...add, ...more], ...(fz ? { fz: 1 } : {}) } }; };
    if ((m = t.match(rx("^(.+?) (?:that's|that are|that is) (exactly )?(one|two|three|four|five)( or more)? colors?$")))) { more.push({ k: 'ncol', op: m[4] ? '>=' : '==', n: num1(m[3]) }); t = m[1]; }
    // "the first artifact spell you cast each turn", "creature spells you cast from your hand"
    if ((m = t.match(rx('^(each |all |the first )?(?:(.+?) )?spells? you cast(?: from (your hand|exile|your graveyard|anywhere other than your hand))?( each turn| during each of your turns)?(?: (with .+))?$')))) {
      let w = (m[2] || '').trim(); const add = [{ k: 'cast' }, { k: 'nonland' }]; if (rx('\\bcommander\\b').test(w)) { add.push({ k: 'cmdr' }); w = w.replace(rx('\\s*\\bcommander\\b'), '').trim(); }
      const words = (w ? w + ' ' : '') + 'card' + (m[5] ? ' ' + m[5] : ''), f = FILT(words); if (!f) return null; const first = rx('^the first').test(m[1] || ''); if (first !== !!m[4]) return null;
      if (first) add.push({ k: 'first', f, turn: rx('your turns').test(m[4]) ? 1 : 0, ...(rx('^anywhere').test(m[3] || '') ? { nothand: 1 } : {}) });
      return zone(words, m[3] ? { 'your hand': 'hand', exile: 'exile', 'your graveyard': 'graveyard', 'anywhere other than your hand': 'graveyard|exile|command|libtop' }[m[3].toLowerCase()] : 'hand|graveyard|exile|command|libtop', add, 1);
    }
    if (rx('^the top card of your library$').test(t)) return zone('card', 'libtop', [{ k: 'cast' }, { k: 'nonland' }]);
    if ((m = t.match(rx("^(?:all |each )?(.*?)\\bcards?( you own)? (?:that (?:aren't|isn't) on the battlefield|in any zone other than the battlefield( or the stack)?)$")))) return zone((m[1] ? m[1].trim() + ' ' : '') + 'card', S1ALLZ + (m[3] ? '' : '|stack'), m[2] ? [{ k: 'own' }] : []);
    if ((m = t.match(rx('^(.+?) without ([a-z]+)$'))) && !isKw(m[2]) && kwKnown(s1Cap(m[2]) + ' {1}')) { more.push({ k: 'kwl', kw: m[2], not: 1 }); t = m[1]; }
    if ((m = t.match(rx('^(.+?) with mana value of the chosen quality$')))) { more.push({ k: 'odd' }); t = m[1]; }
    if (rx('^the chosen (?:creature|permanent)$').test(t)) return { s: 'team', group: { ox: FILT(t.split(' ')[2]), deep: [], other: false, z: 'battlefield', more: [{ k: 'tag', tag: 'chosen' }] } };
    if (rx('^creatures blocking or blocked by (?:~|this creature)$').test(t)) return { s: 'team', group: { ox: FILT('creature'), deep: [], other: false, z: 'battlefield', more: [{ k: 'blkMe' }] } };
    if ((m = t.match(rx("^(?:each |all )?(.+?) (?:that are|that's|that is) enchanted by (?:an aura|auras) you control$")))) { more.push({ k: 'aura' }); t = m[1]; }
    if ((m = t.match(rx('^(.+?) attacking (enchanted player|your opponents|(?:the )?(?:last )?chosen player)$')))) { const w = PP(m[2].replace(rx('^(?:the )?(?:last )?chosen player$'), 'the chosen player')); if (!w) return null; more.push({ k: 'atk', w }); t = m[1]; }
    if ((m = t.match(rx('^(.+?) you control with (\\+1/\\+1 counters on them)$')))) t = m[1] + ' you control with a +1/+1 counter on it';
    if (rx('^(?:~|this [a-z]+|(?:enchanted|equipped) [a-z]+),? and ').test(t)) return null;
    if (!more.length) { const g = groupSpec(t); if (g) return { s: 'team', group: g }; }
    const o = NP(t) || NP('all ' + t); if (!o) return null;
    if (o.q === 'self') return { s: 'self' }; if (o.q === 'host') return { s: 'host' }; if (o.q !== 'all') return null;
    const gr = s1Group(o); if (!gr) return null; if (more.length) gr.more = more; return { s: 'team', group: gr };
  };
  const s1Join = l => { const any = l.flatMap(e => (e.s === 'self' ? [{ me: 1 }] : e.s === 'host' ? [{ at: 1 }] : e.group.any || [e.group])), z = [...new Set(any.flatMap(g => (g.me || g.at ? ['battlefield'] : (g.z || 'battlefield').split('|'))))].join('|'); return { s: 'team', group: { ox: 1, any, z, deep: [], ...(any.some(g => g.fz) ? { fz: 1 } : {}) } }; };
  // who it is said of → [{ s: 'self' | 'host' | 'team', group }] or null.  "this creature and other Vampires you control": one group, so nothing gets it twice
  const s1Subj = memo2(t => {
    const w = s1One(t); if (w) return [w];
    for (const re of [rx(',? and ', 'g'), rx(', ', 'g')]) { let k; while ((k = re.exec(t))) { const a = s1Subj(t.slice(0, k.index)), b = a && s1Subj(t.slice(k.index + k[0].length)); if (b) return [s1Join([...a, ...b])]; } }
    return null;
  });
  function memo2(fn) { const m = new Map(); return (t0, st) => { const t = t0.trim(); if (m.has(t)) return m.get(t); const v = fn(t, st); m.set(t, v); return v; }; }
  // one sentence → [{ s, group, conds, g, R }] or null
  const s1Sent = (s0, st, conds = [], ctx = '') => {
    const s = s0.trim().replace(rx('\\.$'), '').replace(rx("^(it|he|she|that creature)'s (?=an? |the )"), '$1 is ').replace(rx(' also (?=gets? |ha(?:s|ve) )'), ' ').replace(rx('\\bbase power and base toughness\\b', 'g'), 'base power and toughness').replace(rx(' each (?=gets? |ha(?:s|ve) )'), ' ').replace(rx('( gets? [+-]\\d+/[+-]\\d+ for each .+?) and (?=[+-]\\d+/[+-]\\d+ for each )'), '$1 and gets ').replace(rx("can't attack you or block (?=creatures you control$)"), "can't attack you and can't block "); let m, r, c; if (!s) return [];
    if ((m = s.match(rx("^(?:~|this creature)'s power and toughness are each (?:equal to )?(.+)$"))) && conds.length) { const v = rx('^\\d+$').test(m[1]) ? +m[1] : s1Q(m[1]); return v == null ? null : [{ s: 'self', conds, g: { ...s1New(), oxn: { base: [v, v] } }, R: [] }]; }
    if ((m = s.match(rx('^as long as (?:~|this [a-z]+) is on the battlefield, (.+)$')))) return s1Sent(m[1].replace(rx('^it '), '~ '), st, conds, ctx);
    if ((m = s.match(rx('^(spells? .+? with mana value) X or less ((?:have|has) .+), where X is (.+)$'))) && (c = s1Q(m[3])) != null && (r = s1Sent(m[1] + ' 0 or less ' + m[2], st, conds, ctx)) && r.length === 1 && r[0].group && r[0].group.ox) { const o = r[0].group.ox, i = o.mods.findIndex(q => q.m === 'num' || q.m === 'cmp' || q.m === 'mv' || q.k === 'mv'); if (i < 0) return null; r[0] = { ...r[0], group: { ...r[0].group, ox: { ...o, mods: o.mods.filter((q, j) => j !== i) }, more: [...(r[0].group.more || []), { k: 'mvx', q: c }] } }; return r; }
    if (rx('^as long as a card exiled with (?:~|this creature) is a creature card, (?:~|this creature) has the power, toughness, and creature types of the last creature card exiled with (?:it|~|this creature)$').test(s)) return [{ s: 'self', conds, g: { ...s1New(), be: [{ dyn: 'dup' }] }, R: [] }];
    if ((m = s.match(rx('^(?:as long as|while|if) (.+)$')))) { for (let i = m[1].indexOf(', '); i > 0; i = m[1].indexOf(', ', i + 1)) if ((c = s1C(m[1].slice(0, i))) && (r = s1Sent(m[1].slice(i + 2), st, [...conds, c], ctx + ' ' + m[1].slice(0, i)))) return r; return null; }
    if ((m = s.match(rx('^during (your turn|turns other than yours), (.+)$')))) return s1Sent(m[2], st, [...conds, { t: rx('^your').test(m[1]) ? "it's your turn" : "it's not your turn" }], ctx);
    if ((m = s.match(rx("^its activated abilities can't be activated( unless they're mana abilities)?$"))) && st.last) return st.last.map(w => ({ ...w, conds, g: s1New(), R: [{ k: 'noAct', mana: !!m[1] }] }));
    if (rx('^prevent all damage that would be dealt by (?:enchanted|equipped) creature$').test(s) && staticRead0(s + '.', st.card)) return [{ s: 'self', conds, g: { ...s1New(), says: [s] }, R: [] }];
    if ((m = s.match(rx("^(?:you may spend (blue )?mana as though it were mana of any color|mana of any type can be spent) to (?:pay the activation costs of (this [a-z]+|~)'s abilities|activate (~|this [a-z]+)'s abilities|activate abilities of (.+))$")))) { const w = s1Subj(m[2] || m[3] || m[4]); return w && w.map(e => ({ ...e, conds, g: { ...s1New(), be: [{ costAny: m[1] ? 'U' : 1 }] }, R: [] })); }
    if ((m = s.match(rx("^activated abilities of (.+?) can't be activated( unless they're mana abilities)?$"))) && (r = s1Subj(m[1]))) return r.map(w => ({ ...w, conds, g: s1New(), R: [{ k: 'noAct', mana: !!m[2] }] }));
    if ((m = s.match(rx('^you and (.+?) have (protection from .+)$')))) { const a = s1Sent('You have ' + m[2], st, conds, ctx), b = a && s1Sent(s1Cap(m[1]) + ' have ' + m[2], st, conds, ctx); return b && [...a, ...b]; }
    if ((m = s.match(rx('^you and (.+?) have (hexproof|shroud)$')))) { const b = s1Sent(s1Cap(m[1]) + ' have ' + m[2], st, conds, ctx); return b && [{ s: 'self', conds, g: { ...s1New(), says: ['You have ' + m[2]] }, R: [] }, ...b]; }
    if ((m = s.match(rx('^for every (two|three|four|five|six|seven|eight|nine|ten) (.+?), (.+ gets? .+)$')))) return s1Sent(m[3] + ' for every ' + m[1] + ' ' + m[2], st, conds, ctx);
    if ((m = s.match(rx('^(Firebending|Mobilize|Toxic|Annihilator|Bushido|Rampage|Afflict|Crew) X, where X is (.+)$', '')))) { const q = s1Q(m[2]); return q == null ? null : [{ s: 'self', conds, g: { ...s1New(), be: [{ dyn: 'kwN', kw: m[1], n: q }] }, R: [] }]; }
    if (rx('^(?:enchanted creature|equipped creature) is a copy of the chosen creature$').test(s)) return [{ s: 'host', conds, g: { ...s1New(), be: [{ dyn: 'cpCh' }] }, R: [] }];
    if (rx('^basic lands of the first chosen type are the second chosen type$').test(s)) return [{ s: 'team', group: groupSpec('basic lands'), conds, g: { ...s1New(), be: [{ dyn: 'terr' }] }, R: [] }];
    if ((m = s.match(rx('^creatures controlled by players who chose (war|peace) get \\+(\\d+)/\\+(\\d+)$')))) return [{ s: 'team', group: groupSpec('creatures'), conds, g: { ...s1New(), oxn: { add: [[[+m[2], 0], [+m[3], 0], { q: 's1', k: 'strife', w: m[1].toLowerCase() }]] } }, R: [] }];
    if (rx('^for each basic land type among lands you control, (?:~|this creature) has landwalk of that type$').test(s)) return [{ s: 'self', conds, g: { ...s1New(), be: [{ dyn: 'domWalk' }] }, R: [] }];
    if (rx('^each noncreature, non-Equipment artifact is an Equipment with equip \\{X\\} and §0§,? where X is that artifact\'s mana value$').test(s) && st.qs[0] === 'Equipped creature gets +X/+0.') return [{ s: 'team', group: groupSpec('noncreature non-Equipment artifacts'), conds, g: { ...s1New(), be: [{ sub: ['Equipment'] }, { dyn: 'mvEquip' }] }, R: [] }];
    if (rx('^equip abilities you activate cost \\{\\d+\\} less to activate$').test(s)) return [{ s: 'self', conds, g: { ...s1New(), says: [s1Cap(s)] }, R: [] }];
    if ((m = s.match(rx('^you have protection from (.+)$')))) return s1PlOK(m[1]) ? [{ s: 'self', conds, g: { ...s1New(), says: [s] }, R: [] }] : null;
    const re = rx(' (?=' + S1VERB + ')', 'g'); let k;
    while ((k = re.exec(s))) {
      const at = k.index, sj = s.slice(0, at), pr = s.slice(at + 1); let who = null;
      if (rx('^(?:that creature|it)$').test(sj) && (m = ctx.match(rx('\\byou control exactly one ([a-z]+)$')))) who = s1Subj(m[1] + 's you control');
      else if (rx('^(?:it|they|he|she|that creature|that permanent|those creatures|both)$').test(sj)) who = rx('\\b(?:equipped|enchanted|fortified) (?:creature|permanent|land|artifact|planeswalker|vehicle|enchantment|equipment)').test(ctx) ? [{ s: 'host' }] : rx('~|\\bthis [a-z]+').test(ctx) ? [{ s: 'self' }] : st.last; else who = s1Subj(sj, st);
      if (who) { const names = who.length === 1 && who[0].s === 'self' ? ['~', 'This creature'] : who.length === 1 && who[0].s === 'host' && !rx(S1HOST).test(sj) ? ['Enchanted creature', 'Equipped creature'] : [sj]; const l = s1Pred(pr, { ...st, sj: names }); if (l) { st.last = who; return who.flatMap(w => l.map(e => ({ ...w, conds: [...conds, ...e.conds], g: e.g, R: e.R }))); } }
      re.lastIndex = at + 1;
    }
    // two sentences in one: "this creature gets +2/+2 and creatures you control have vigilance"
    for (let i = s.indexOf(' and '); i > 0; i = s.indexOf(' and ', i + 1)) { const l0 = st.last, a = s1Sent(s.slice(0, i), st, conds, ctx), b = a && s1Sent(s.slice(i + 5), st, conds, ctx); if (b) return [...a, ...b]; st.last = l0; }
    return null;
  };
  const s1Line = (line, card) => {
    if (rx('^enchanted creature gets -X/-Y\\. If that creature is attacking, X is the number of snow lands defending player controls\\.').test(line)) return [{ s: 'host', conds: [], g: { ...s1New(), oxn: { add: [[[0, -1], [0, 0], null, { q: 's1', k: 'snow' }], [[0, 0], [0, -1], null, { q: 's1', k: 'snow', y: 1 }]] } }, R: [] }];
    if (rx('^all instances of color words in the text of spells and permanents are changed to the chosen color word\\.?$').test(line)) return s1Zones([{ s: 'team', group: { ox: 1, any: [groupSpec('all permanents'), ...s1Subj('spells')[0].group.any || [s1Subj('spells')[0].group]], deep: [], z: 'battlefield|stack' }, conds: [], g: { ...s1New(), be: [{ dyn: 'colWord' }] }, R: [] }]);
    line = String(line).replace(rx(' If this enchantment leaves the battlefield, this effect continues until end of turn\\.$'), '').replace(rx('\\bloses all abilities and becomes an\\b'), 'loses all abilities and is an');
    const st = { qs: [], last: null, card, line, held: rx('exiled with').test(line) }; let k0m;
    let l = String(line).trim().replace(rx(' as you cast them(?=\\.|$)'), '');
    if ((k0m = l.match(rx(" (?:its|the) ([a-z-]+) cost is equal to (?:its|that card's|the card's) mana cost(?: reduced by \\{(\\d+)\\})?(?: plus exile ([a-z]+) other cards from your graveyard)?\\.?$")))) { st.kwc = { kw: k0m[1].toLowerCase(), less: +k0m[2] || 0, gy: k0m[3] || '' }; l = l.slice(0, k0m.index); }
    l = l.replace(rx('"([^"]*)"', 'g'), (t, q, i0, s0) => { if (q.includes('~') && rx('(?:^|, |\\. )(?:~|this creature) (?:also )?(?:has|gets? [+-]\\d+/[+-]\\d+ and has|is [^",]+ and has) (?:[a-z ,]+ and )?$').test(s0.slice(0, i0))) q = q.replace(rx('^~'), 'This creature').split('~').join('this creature'); q = q.replace(rx("(you get an emblem with )'([^']+(?:'[a-z][^']*)*)'(?=\\.?$)"), (z, a, b) => a + '"' + b + '"'); st.qs.push(q.trim().replace(/,$/, '.').replace(rx('([^.!?])$'), '$1.')); return '§' + (st.qs.length - 1) + '§' + (/[.]$/.test(q.trim()) ? '.' : /,$/.test(q.trim()) ? ',' : ''); }).replace(rx('§\\.(?= ([A-Za-z]))', 'g'), (t, c) => (c === c.toLowerCase() ? '§' : t));
    l = l.replace(rx("\\b((?:is|are) [^.]*?)\\. (?:it's|they're) still (?:an? )?(lands?|planeswalkers?|artifacts?|enchantments?)\\b"), "$1 that's still a $2");
    const out = []; let prev = null, prevS = '';
    for (const s of l.split(rx('(?<=\\.)\\s+(?=[A-Z~"§])', '')).filter(Boolean)) {
      let m, r = null;
      if ((m = s.match(rx('^the same is true for (.+?)\\.?$'))) && prev && prev.every(e => !e.R.length) && s1Subj(m[1])) { const w = s1Subj(m[1])[0]; r = prev.map(e => ({ ...e, s: w.s, group: w.group })); }
      else if ((m = s.match(rx('^the same is true for (.+?)\\.?$'))) && prev) {
        const kw = [...prevS.toLowerCase().matchAll(new RegExp('\\b(' + KEYWORDS.join('|') + ')\\b', 'g'))].map(q => q[1]), k0 = kw[kw.length - 1]; const ks = m[1].toLowerCase().split(rx(',\\s*(?:and\\s+)?|\\s+and\\s+', 'g')); if (!k0) return null;
        r = []; for (const k of ks.flatMap(k => (k === 'protection from any color' ? ['white', 'blue', 'black', 'red', 'green'].map(c => 'protection from ' + c) : [k]))) { let hs = prevS.split(k0).join(k); st.hk = null; if (k === 'landwalk' || k === 'protection') { const hm = hs.match(rx('^As long as (a creature card with \\w+ is in a graveyard|an exiled creature card with a blood counter on it has \\w+), (.+)$')) || hs.match(rx('^(.+? has \\w+) as long as (an exiled card used to craft it) has \\w+\\.?$')); if (hm) { st.hk = rx('graveyard').test(hm[1]) ? 'gy' : rx('blood').test(hm[1]) ? 'blood' : 'held'; hs = s1Cap((st.hk === 'held' ? hm[1] : hm[2])); } } const q = s1Sent(hs, st); st.hk = null; if (!q) return null; r.push(...q); }
      } else if ((m = s.match(rx('^otherwise, (.+)$'))) && prev) { const cs = prev[0].conds; if (!cs.length || prev.some(e => e.conds.length !== cs.length)) return null; r = s1Sent(m[1], st); if (!r) return null; const no = cs.length === 1 ? [{ ...cs[0], no: cs[0].no ? 0 : 1 }] : null; if (!no) return null; r = r.map(e => ({ ...e, conds: [...no, ...e.conds] })); }
      else if (rx("^this ability doesn't affect (?:its|their) color identity").test(s) && prev) continue;
      else if (rx("^it's still a shapeshifter\\.?$").test(s) && prev && prev.some(e => (e.g.be || []).some(d => d.dyn === 'dup'))) continue;
      else if (prev && (m = s.match(rx('^you may (?:(spend mana as though it were mana of any color) to activate those abilities|activate each of those abilities only once each turn)\\.?$')))) { const l = prev.flatMap(e => e.g.be || []).filter(d => d.dyn === 'abOf'); if (!l.length) return null; for (const d of l) d[m[1] ? 'any' : 'once'] = 1; continue; }
      else if (rx("^(?:this effect|~|this aura) doesn't (?:remove|cause) ").test(s) && prev) { for (const e of prev) e.g.keep = 1; continue; }
      else if ((m = s.match(rx('^(it|they|~|enchanted creature|equipped creature) (.+?) instead (?:as long as|if) (.+?)\\.?$'))) && prev && prev.length === 1) { const c = s1C(m[3]); r = c && s1Sent(m[1] + ' ' + m[2], st, [c]); if (!r) return null; prev[0].conds = [...prev[0].conds, { ...c, no: 1 }]; }
      else r = s1Sent(s, st);
      if (!r) return null; out.push(...r); prev = r; if (!rx('^the same is true').test(s)) prevS = s;
    }
    if (!out.length) return null;
    return s1Zones(out);
  };
  // what is given to cards and spells is laid on the card itself (overCard): abilities as lines of its text
  const s1Zones = out => {
    const res = [];
    for (const e of out) {
      const g = e.group; if (e.s !== 'team' || !g.z || g.z === 'battlefield') { res.push(e); continue; }
      const parts = g.any || [g], onB = q => q.me || q.at || !q.z || q.z === 'battlefield', bf = parts.filter(onB), off = parts.filter(q => !onB(q)), G0 = l => (l.length === 1 && l[0].ox ? l[0] : { ox: 1, any: l, deep: [], z: [...new Set(l.flatMap(q => (q.z || 'battlefield').split('|')))].join('|') });
      if (bf.length) res.push({ ...e, group: G0(bf) }); if (!off.length) continue;
      if (e.R.length || e.g.oxn || e.g.dyn || e.g.goad || e.g.says || e.g.each) return null;
      const be = [], q = e.g; if (q.loseAll) be.push({ noText: 1 }); be.push(...(q.be || []));
      const lines = [...q.kw.filter(k => k !== 'protection' && k !== 'ward').map(s1Cap), ...q.prot.map(p => 'Protection from ' + p), ...(q.ward ? ['Ward {' + q.ward + '}'] : []), ...q.abil]; if (lines.length) be.push({ lines });
      if (q.pt[0] || q.pt[1]) be.push({ ptAdd: q.pt }); if (q.base) be.push({ ptSet: q.base }); if (q.lose.length) return null;
      const fz = off.some(o => o.fz); res.push({ ...e, group: G0(off), g: { ...s1New(), be: fz ? be.map(d => ({ ...d, fz: 1 })) : be } });
    }
    return res;
  };
  // "You have protection from …": what a player can be protected from
  const s1PlOK = q => rx('^(?:everything|the chosen (?:card )?name|the chosen card type|the chosen color|each color|(?:white|blue|black|red|green)|creatures|artifacts|the chosen player|each opponent|.+)$').test(q) && (rx('^(?:everything|the chosen (?:card )?name|the chosen card type|the chosen color|each color)$').test(q) || s1ProtOK(q));
  // may player i not be targeted, dealt damage or enchanted by s? (protection of a player, rule 702.16)
  EXP.s1plProt = (i, s) => { if (!s || !s.card || !G.rules) return ''; { const pp = (G.players[i] || {}).s1pp; if (pp && pp.length) { const f = findInst(s.uid), c = f ? f.p : s.owner; if (pp.includes(c)) return 'Noble Heritage'; } } return eachSaying((t, y, q) => { if (q !== i) return null; const m = t.match(rx('^you have protection from (.+)$')); if (!m) return null; const w = m[1].toLowerCase();
    if (rx('^the chosen (?:card )?name$').test(w)) return y.chosenName && String(s.card.name).split(' // ')[0].toLowerCase() === String(y.chosenName).toLowerCase() ? y.card.name : null;
    if (w === 'the chosen card type') return y.chosen || y.chosenAny ? (typeIs(typeOf(s), String(y.chosen || y.chosenAny).toLowerCase()) ? y.card.name : null) : null;
    if (w === 'everything') return y.card.name; const cs = colorsOf(s.card); if (w === 'the chosen color') return cs.has(COLOR_WORD[String(y.chosenCol || '').toLowerCase()]) ? y.card.name : null; if (w === 'each color') return cs.size ? y.card.name : null; if (COLOR_WORD[w]) return cs.has(COLOR_WORD[w]) ? y.card.name : null;
    return EXP.s1protFrom(w, s) ? y.card.name : null; }) || ''; };
  const s1Has = g => g.pt[0] || g.pt[1] || g.kw.length || g.lose.length || g.abil.length || g.prot.length || g.loseAll || g.base || (g.be && g.be.length) || g.goad || g.oxn || g.noKw || g.dyn || g.says;
  // called by cardGrants for every line: the line before it is taken over if the page read it only in part, or not at all
  EXP.s1ctx = (card, team, host, self, combat, status) => {
    let prev = null, mk = [0, 0, 0, 0]; const A4 = [team, host, self, combat], spell = rx('\\b(?:Instant|Sorcery)\\b').test((card.type || '').split(' // ')[0]);
    return line => {
      if (prev != null && !spell && (EXP.s1force || status.get(prev) !== 'ok') && !isTrigLine(prev) && !/^•/.test(prev) && !rx('^[^:."]+: ').test(prev) && !isKwLine(prev) && (status.get(prev) === 'part' || (EXP.s1force && status.has(prev)) || !staticRead0(prev, card))) {
        let r = null; try { r = s1Line(prev, card); } catch (e) { if (EXP.s1debug) throw e; }
        if (r) {
          A4.forEach((a, i) => { a.length = mk[i]; });
          for (const e of r) {
            const cd = e.conds.length ? { l: e.conds } : null, g = cd ? { ...e.g, cond: cd } : { ...e.g };
            if (e.R.length) combat.push({ scope: e.s === 'team' ? 'group' : e.s, group: e.group || null, cond: cd || '', rules: e.R, pwOver: '' });
            if (s1Has(g)) { if (e.s === 'team') { g.group = g.be && g.be.length ? { ...e.group, gid: 'g' + strHash(prev) + '.' + team.length } : e.group; team.push(g); } else if (e.s === 'host') host.push(g); else self.push(g); }
          }
          status.set(prev, 'ok');
        }
      }
      prev = line; mk = A4.map(a => a.length);
    };
  };
  // the sentences of such a line that another part of the page carries out ("assigns combat damage equal to its toughness …"): staticSents adds them
  EXP.s1says = (x, p) => { const out = [], gr = cardGrants(cardNow(x)); for (const g of [...gr.self, ...gr.host, ...gr.team]) if (g.says && (!g.cond || EXP.s1on(g.cond, x, p, x, p))) out.push(...g.says); return out; };
  // "~'s power is equal to …" with an amount the page can't work out
  EXP.s1cda = line => {
    const me = "^(?:~|this (?:creature|vehicle|artifact|spacecraft|permanent))'s "; let m, a, b; const l = line.trim().replace(rx('\\.$'), '');
    if ((m = l.match(rx(me + 'power and toughness are each equal to (.+)$')))) { a = s1Q(m[1]); return a == null ? null : { p: a, t: a, plus: 0 }; }
    if ((m = l.match(rx(me + 'power is equal to (.+?) and its toughness is equal to that number plus (\\d+)$')))) { a = s1Q(m[1]); return a == null ? null : { p: a, t: a, plus: +m[2] }; }
    if ((m = l.match(rx(me + 'power is equal to (.+?) and its toughness is equal to (.+)$')))) { a = s1Q(m[1]); b = s1Q(m[2]); return a == null || b == null ? null : { p: a, t: b, plus: 0 }; }
    if ((m = l.match(rx(me + 'power is equal to (.+)$')))) { a = s1Q(m[1]); return a == null ? null : { p: a, t: null, plus: 0 }; }
    if ((m = l.match(rx(me + 'toughness is equal to (.+)$')))) { a = s1Q(m[1]); return a == null ? null : { p: null, t: a, plus: 0 }; }
    return null;
  };

  /* ----- types and colours (layers 4 and 5), abilities a permanent's text gets (layer 6) ----- the page's typeSync() is this now.
     Every permanent starts from its own characteristics; the effects are laid on in the order of their age, and one that starts to fit because
     of another is laid on after it (Ashaya makes a creature a Forest, Blood Moon then makes that nonbasic land a Mountain). Cards in other
     zones are looked at only while something on the battlefield speaks of them. */
  EXP.s1stamp = () => { for (const pl of G.players) for (const x of pl.z.battlefield) if (x.ts == null || (x.att != null && x.tsA !== x.att)) { x.ts = G.tsN = (+G.tsN || 0) + 1; if (x.att != null) x.tsA = x.att; } };
  EXP.s1left = x => { for (const k of ['ts', 'tsA', 'delved', 'dealtE', 'dealtC', 'atkN', 'atkK', 'atkBT', 'feeOK', 'entPaid', 'entSac', 'chosenAbs', 'ovG']) delete x[k]; };
  const s1Rec = (d, y, q, x) => {                              // a record as overCard wants it: the chosen colour or type filled in, ~ in a line = the name of what gives it
    if (d.fz && !d.dyn && !d.lines) return d; const F = r => (d.fz ? { ...r, fz: 1 } : r);
    if (d.dyn === 'color') { const c = y.chosenCol && (COLOR_WORD[String(y.chosenCol).toLowerCase()] || y.chosenCol); return c ? F(d.keep ? { colAdd: c } : { col: c }) : null; }
    if (d.dyn === 'colWord') return y.chosenCol ? F({ colw: String(y.chosenCol).toLowerCase() }) : null;
    // "its foretell cost is equal to its mana cost reduced by {2}"
    if (d.dyn === 'kwCost') { let mn = String((x.base || x.card).mana || '').split(' // ')[0]; if (!mn) return null; if (d.less) mn = mn.replace(rx('\\{(\\d+)\\}'), (q, n) => (+n > d.less ? '{' + (+n - d.less) + '}' : '')) || '{0}'; return F({ lines: [d.gy ? d.kw + '—' + mn + ', Exile ' + d.gy + ' other cards from your graveyard.' : d.kw + ' ' + mn] }); }
    if (d.dyn === 'heldAct' || d.dyn === 'heldKw') {              // abilities of the cards exiled with it
      const X = s1X(y, q, x, q), out = []; for (const r of d.from === 'gy' ? G.players.flatMap((pl, o) => pl.z.graveyard.filter(z => typeIs(String((z.base || z.card).type || '').split(' // ')[0], 'creature')).map(z => ({ x: z }))) : d.from === 'blood' ? G.players.flatMap(pl => pl.z.exile.filter(z => ((z.counters || {}).blood || 0) > 0 && typeIs(String((z.base || z.card).type || '').split(' // ')[0], 'creature')).map(z => ({ x: z }))) : s1Held(X)) { const cd = r.x.base || r.x.card; if (d.w === 'creature' || d.w === 'land' || d.w === 'artifact') { if (typeIs(String(cd.type || '').split(' // ')[0], d.w)) out.push(...trigLines(cd).filter(l => rx('^[^:."]+: ').test(l) && !isTrigLine(l) && !isKwLine(l))); } else for (const l of trigLines(cd)) for (const w of l.split(rx(', '))) if (rx(d.w === 'walk' ? '^[a-z]+walk$' : '^protection from ').test(w)) out.push(s1Cap(w)); }
      return out.length ? F({ lines: [...new Set(out)] }) : null; }
    if (d.dyn === 'abOf') {                                     // "all activated abilities of all creature cards in all graveyards": as lines of its own
      const X = s1X(y, q, x, q), l = d.top ? G.players[q].z.library.slice(0, 1).map(z => ({ x: z, zone: 'library' })) : d.held ? s1Held(X).filter(r => !d.ty || typeIs(String((r.x.base || r.x.card).type || '').split(' // ')[0], d.ty)) : refsOf(X, d.o), out = [];
      const ok = t => { const a = rx('^[^:."]+: ').test(t) && !isTrigLine(t), loy = rx('^(?:[+−–-]?\\d+|[−–-]X): ').test(t); return d.w === 'loyalty' ? loy : (rx('trig').test(d.w) && isTrigLine(t)) || ((a && !(d.no === 'loyalty' && loy) && !(d.no === 'mana' && rx('^[^:]+: add ').test(t))) || (isKwLine(t) && rx('^(?:outlast|crew|saddle|equip|reconfigure|level up|adapt|fortify) ').test(t))); };
      for (const r of l) { if (r.x === x || r.x.uid === x.uid || r.x.faceDown || (r.zone === 'battlefield' && lostAll(r.x))) continue; const cd = r.x.base || r.x.card; for (const t0 of trigLines(cd)) if (ok(t0)) { let t = t0; if (d.any) t = t.replace(rx('^[^:]+'), c => c.replace(rx('\\{[WUBRG](?:/[WUBRG])?\\}', 'g'), '{1}')); if (d.once && !rx('once each turn').test(t)) t = t.replace(rx('\\.?$'), '.') + ' Activate only once each turn.'; out.push(t); } }
      return out.length ? F({ lines: [...new Set(out)] }) : null; }
    if (d.dyn === 'kwN') { const n = num(s1X(y, q, x, q), d.n) || 0; return n > 0 ? { lines: [d.kw + (d.br ? ' {' + n + '}' : ' ' + n)] } : null; }
    if (d.dyn === 'domWalk') { const l = BASICS.filter(t => G.players[q].z.battlefield.some(z => !z.faceDown && typeIs(typeOf(z), 'land') && isSub(z, t))); return l.length ? { lines: l.map(t => t + 'walk') } : null; }
    if (d.dyn === 'mvEquip') { const n = +(x.base || x.card).cmc || 0; return { lines: ['Equip {' + n + '}', 'Equipped creature gets +' + n + '/+0.'] }; }
    if (d.dyn === 'dup') { const r = s1Held(s1X(y, q, x, q)).filter(z => typeIs(String((z.x.base || z.x.card).type || '').split(' // ')[0], 'creature')).slice(-1)[0]; if (!r) return null; const cd = r.x.base || r.x.card, sb = String(cd.type).split(' // ')[0].split(' — ')[1] || ''; return { ptSet: String(cd.pt || '0/0').split('/').map(v => parseInt(v, 10) || 0).join('/'), sub: [...new Set([...sb.split(' ').filter(Boolean), 'Shapeshifter'])], subSet: 'creature' }; }
    if (d.dyn === 'cpCh') { const cd = y.s1cp; if (!cd || !cd.type) return null; return { tg: 1, all: 1, ty: String(cd.type).split(' // ')[0].replace(rx('^Token '), ''), ptSet: cd.pt || '0/0', noText: 1, lines: faceText(cd, false).split('\n').filter(Boolean), name: String(cd.name).split(' // ')[0], col: [...colorsOf(cd)].join('') }; }
    if (d.dyn === 'terr') { const c2 = y.chosen2; if (!Array.isArray(c2) || !new RegExp('\\b' + String(c2[0]).replace(rx('[^a-z]', 'g'), '') + '\\b').test(String((x.base || x.card).type || ''))) return null; return { sub: [c2[1]], subSet: 'land' }; }
    if (d.dyn === 'walk') return y.chosen ? { lines: [s1Cap(String(y.chosen).toLowerCase()) + 'walk'] } : null;
    if (d.dyn === 'chosenAb') { const l = Array.isArray(y.chosenAbs) ? y.chosenAbs.filter(k => KEYWORDS.includes(k)) : []; return l.length ? { lines: l.map(s1Cap) } : null; }
    if (d.dyn === 'topgy') { const t = G.players[q].z.graveyard.slice(-1)[0], cd = t && (t.base || t.card); if (!cd || !typeIs(String(cd.type || '').split(' // ')[0], 'creature')) return null; return { tg: 1, all: 1, ty: String(cd.type).split(' // ')[0], ptSet: cd.pt || '0/0', noText: 1, lines: faceText(cd, false).split('\n').filter(Boolean), name: cd.name.split(' // ')[0], col: [...colorsOf(cd)].join('') }; }
    if (d.dyn === 'type') { const t = y.chosen; if (!t) return null; const w = s1Cap(String(t)); return OV_TYPES.includes(w) ? { add: [w] } : LAND_COLOR[w] ? (d.keep ? { sub: [w] } : { sub: [w], subSet: 'land' }) : d.keep ? { sub: [w] } : { sub: [w], subSet: 'creature' }; }
    if (d.lines && y !== x) return { ...d, lines: byGiver(d.lines, y.card.name) };
    return d;
  };
  const S1Z = ['hand', 'graveyard', 'exile', 'library', 'command', 'stack'];
  // "• Temur — Creatures you control get +1/+0 …": a lasting line of the chosen kind counts as a line of the card itself
  const s1Mode = x => { const c = bandCardNow(x, 'plain'), h = String(x.chosenMode).toLowerCase(); for (const l of trigLines(c)) { const m = l.match(rx('^•\\s*([a-z\' ]+?) — (.+)$')); if (m && m[1].toLowerCase() === h && !isTrigLine(m[2]) && !rx('^[^:."]+: ').test(m[2]) && (s1Line(m[2], c) || (!staticRead0(m[2], c) && staticRead(m[2], c)))) return m[2]; } return ''; };
  /* ----- "As this enters, choose …": the choices the page only asked for in words (typed, unchecked) are picked from a list ----- */
  const S1PWT = 'Ajani,Aminatou,Angrath,Arlinn,Ashiok,Bahamut,Basri,Bolas,Calix,Chandra,Comet,Dack,Dakkon,Daretti,Davriel,Dihada,Domri,Dovin,Ellywick,Elminster,Elspeth,Estrid,Freyalise,Garruk,Gideon,Grist,Guff,Huatli,Jace,Jared,Jaya,Jeska,Kaito,Karn,Kasmina,Kaya,Kiora,Koth,Liliana,Lolth,Lukka,Minsc,Mordenkainen,Nahiri,Narset,Niko,Nissa,Nixilis,Oko,Quintorius,Ral,Rowan,Saheeli,Samut,Sarkhan,Serra,Sivitri,Sorin,Szat,Tamiyo,Tasha,Teferi,Teyo,Tezzeret,Tibalt,Tyvar,Ugin,Urza,Venser,Vivien,Vraska,Vronos,Will,Windgrace,Wrenn,Xenagos,Yanggu,Yanling,Zariel'.split(',');
  const S1CTY = ['Creature', 'Artifact', 'Enchantment', 'Instant', 'Sorcery', 'Land', 'Planeswalker', 'Battle', 'Kindred'], S1BAS = ['Plains', 'Island', 'Swamp', 'Mountain', 'Forest'];
  const S1NRACE = rx("\\bAs [^.\\n]{1,60}? enters, pay any amount of life\\. The amount you pay can't be more than the total number of white nontoken permanents your opponents control plus the total number of white cards in their graveyards\\.");
  // "… creatures … have 'This creature enters with an additional +1/+1 counter on it'": the one entering has it as it enters (Master Chef)
  const S1ENTC = rx('^this creature enters with an additional \\+1/\\+1 counter on it\\.?$'), s1Enter = (x, p) => { if (!G || !G.rules || x.faceDown || !isCreature(x)) return; G.players.forEach((pl, q) => { for (const y of pl.z.battlefield) if (y !== x && !y.faceDown) for (const g of cardGrants(y.card).team) if (g.be && g.group) { const n = g.be.filter(d => d.lines && d.lines.some(l => S1ENTC.test(l))).length; if (n && !(g.cond && !grantOn(g.cond, x, p, y, q)) && inGroupX(g.group.gid ? { ...g.group, gid: null } : g.group, x, p, y, q)) { x.counters = { ...(x.counters || {}) }; putCounters(x, p, '+1/+1', n, p); log(x.card.name + ' enters with an additional +1/+1 counter (' + y.card.name + ')', 't'); } } }); };
  EXP.s1choose = (x, p, t, human) => {
    s1Enter(x, p);
    if (rx('(?:^|\\n)As [^.\\n]{1,60}? enters, each player chooses war or peace\\.').test(String(t))) { x.s1wp = {}; G.players.forEach((q, i) => { if (!q.lost) x.s1wp[i] = 'war'; }); (async () => { const X = s1X(x, p, x, p); for (let k = 0; k < G.players.length; k++) { const i = (G.active + k) % G.players.length; if (G.players[i].lost) continue; const v = ['war', 'peace'][await ask.option(X, i, 'war (your creatures get +3/+0) or peace (+0/+3)?', ['war', 'peace'], 0)] || 'war', f = findInst(x.uid); if (!f) return; f.x.s1wp = { ...(f.x.s1wp || {}), [i]: v }; log(x.card.name + ': ' + G.players[i].name + ' chooses ' + v, 't'); G.seq++; } checkState(); render(); })(); return true; }
    if (S1NRACE.test(String(t))) { const o = opponentsOf(p), wh = y => colorsOf(y.card).has('W'), mx = Math.max(0, Math.min(G.players[p].life, o.reduce((n, i) => n + G.players[i].z.battlefield.filter(y => !y.token && !y.faceDown && wh(y)).length + G.players[i].z.graveyard.filter(wh).length, 0))); x.entPaid = Math.min(mx, Math.max(0, G.players[p].life - 5)); const X = s1X(x, p, x, p), done = n => { const f = findInst(x.uid); if (n > 0) { G.players[p].life -= n; log(x.card.name + ': ' + G.players[p].name + ' pays ' + n + ' life (life → ' + G.players[p].life + ')', 't'); } else log(x.card.name + ': ' + G.players[p].name + ' pays no life', 't'); if (f) f.x.entPaid = n; G.seq++; checkState(); render(); }; if (!mx) { done(0); return true; } ask.number(X, p, 'pay how much life? (at most ' + mx + ')', 0, mx, x.entPaid).then(n => done(Math.max(0, Math.min(mx, +n || 0)))); return true; }
    const m = String(t).match(rx("\\b[Aa]s (?:~|this \\w+|[^.\\n]{1,60}?) enters(?: the battlefield)?, (you may )?choose ([^.\\n]+)\\.", '')); if (!m) return false;
    const may = !!m[1], what = m[2].trim(), lw = what.toLowerCase(), c = x.card.name, who = G.players[p]; let q;
    const cur = () => { const f = findInst(x.uid); return f ? f.x : null; }, tell = v => { log(c + ': ' + who.name + ' chooses ' + v, 't'); G.seq++; };
    const one = (l, set, best = 0, ttl = what) => { set(x, l[best]); if (human && l.length > 1) Promise.resolve(pickOption(c + ': choose ' + ttl, l.map(esc))).then(i => { const y = cur(); if (!y) return; const v = l[i == null || l[i] == null ? best : i]; set(y, v); tell(v); checkState(); render(); }); else tell(l[best]); return true; };
    const any = (y, v) => { y.chosenAny = v; };
    if ((q = lw.match(rx('^two abilities from among (.+)$')))) {
      const l = q[1].split(rx(',? and |, ')).map(w => w.trim()).filter(Boolean); if (l.length < 3 || !l.every(w => KEYWORDS.includes(w))) return false;
      x.chosenAbs = l.slice(0, 2); if (!human) { tell(x.chosenAbs.join(' and ')); return true; }
      (async () => { const i = await pickOption(c + ': the first ability', l.map(esc)), a = l[i == null ? 0 : i], r = l.filter(w => w !== a), j = await pickOption(c + ': the second ability', r.map(esc)), b = r[j == null ? 0 : j], y = cur(); if (!y) return; y.chosenAbs = [a, b]; tell(a + ' and ' + b); checkState(); render(); })(); return true;
    }
    if (rx('^two basic land types$').test(lw)) {
      const cnt = S1BAS.map(w => opponentsOf(p).reduce((n, o) => n + G.players[o].z.battlefield.filter(y => isSub(y, w)).length, 0)), a0 = S1BAS[cnt.indexOf(Math.max(...cnt))], b0 = S1BAS.find(w => w !== a0); x.chosen2 = [a0, b0]; x.chosenAny = a0 + ' and ' + b0; if (!human) { tell(x.chosenAny); return true; }
      (async () => { const i = await pickOption(c + ': the first basic land type (the lands that change)', S1BAS), a = S1BAS[i == null ? 0 : i], r = S1BAS.filter(w => w !== a), j = await pickOption(c + ': the second basic land type (what they become)', r), b = r[j == null ? 0 : j], y = cur(); if (!y) return; y.chosen2 = [a, b]; y.chosenAny = a + ' and ' + b; tell(y.chosenAny); checkState(); render(); })(); return true;
    }
    if ((q = lw.match(rx('^((?:\\d+, )+)or (\\d+) at random$')))) { const l = [...q[1].match(rx('\\d+', 'g')), q[2]], v = l[Math.floor(Math.random() * l.length)]; x.chosenAny = v; log(c + ': ' + v + ' is chosen at random', 't'); G.seq++; return true; }
    if ((q = lw.match(rx('^a number between (\\d+) and (\\d+)$')))) { const l = []; for (let i = +q[1]; i <= +q[2]; i++) l.push(String(i)); return one(l, any, Math.min(l.length - 1, 3 - Math.min(3, +q[1]))); }
    if (lw === 'a number') { x.chosenAny = '2'; if (!human) { tell('2'); return true; } (async () => { let v = ''; for (let i = 0; i < 5; i++) { v = String(await askText(c + ': choose a number', '2') || '').trim(); if (rx('^\\d{1,6}$').test(v)) break; } const y = cur(); if (!y) return; y.chosenAny = rx('^\\d{1,6}$').test(v) ? String(+v) : '2'; tell(y.chosenAny); checkState(); render(); })(); return true; }
    if (lw === 'a land type') { const l = [...S1BAS, 'Desert', 'Gate', 'Cave', 'Lair', 'Locus', 'Mine', 'Power-Plant', 'Sphere', 'Tower', 'Town', 'Urza’s', 'Planet'].map(w => w.replace('’', "'")), n = l.map(w => opponentsOf(p).reduce((k, o) => k + G.players[o].z.battlefield.filter(y => typeIs(typeOf(y), 'land') && isSub(y, w)).length, 0)); return one(l, (y, v) => { y.chosen = v; y.chosenAny = v; }, n.indexOf(Math.max(...n))); }
    if (lw === 'a planeswalker type') { const n = S1PWT.map(w => ['battlefield', 'hand', 'library', 'command'].reduce((k, z) => k + (who.z[z] || []).filter(y => typeIs(typeOf(y), 'planeswalker') && isSub(y, w)).length, 0)); const l = S1PWT.map((w, i) => [n[i], w]).sort((a, b) => b[0] - a[0] || (a[1] < b[1] ? -1 : 1)).map(r => r[1]); return one(l, (y, v) => { y.chosen = v; }); }
    if ((q = lw.match(rx('^a card type other than ([a-z ,]+)$')))) { const no = q[1].split(rx(' or |, ')).map(w => w.trim()), l = S1CTY.filter(w => !no.includes(w.toLowerCase())); return one(l, any); }
    if (rx('^[a-z]+(?:, [a-z]+)+,? or [a-z]+$', '').test(what)) { const l = what.split(rx(',? or |, ')).map(w => w.trim()).filter(Boolean); if (l.every(w => S1CTY.some(k => k.toLowerCase() === w))) { const n = l.map(w => who.z.library.concat(who.z.hand).filter(y => typeIs(typeOf(y), w)).length); return one(l.map(s1Cap), any, rx('^you ', '').test('') ? 0 : n.indexOf(Math.max(...n))); } }
    if (rx('^[a-z]+ [A-Z][a-z]+(?:, [a-z]+ [A-Z][a-z]+)+,? or [a-z]+ [A-Z][a-z]+$', '').test(what)) return one(what.split(rx(',? or |, ')).map(w => w.trim()).filter(Boolean), any);
    if (rx('^[A-Z][a-z]+(?:, [A-Z][a-z]+)+,? or [A-Z][a-z]+$', '').test(what)) { const l = what.split(rx(',? or |, ')).map(w => w.trim()).filter(Boolean), n = l.map(w => ['battlefield', 'hand', 'library'].reduce((k, z) => k + who.z[z].filter(y => y !== x && isSub(y, w)).length, 0)); return one(l, (y, v) => { y.chosen = v; }, n.indexOf(Math.max(...n))); }
    // an object: "another creature you control", "a creature", "a nonland permanent"
    if ((q = what.match(rx('^(another|an?) (.+)$'))) && !rx('\\b(?:type|name|color|colors|card|opponent|player|number|word)\\b').test(q[2]) && !rx('could be attached').test(q[2])) {
      const f = FILT(q[2].replace(rx(' on the battlefield$'), '')); if (!f) return false; const X = s1X(x, p, x, p), l = [];
      G.players.forEach((pl, o) => pl.z.battlefield.forEach(y => { if (y.uid !== x.uid && !y.phasedOut) { const r = { uid: y.uid, x: y, p: o, zone: 'battlefield' }; if (headOK(X, f.h, r) && f.mods.every(k => modOK(X, k, r))) l.push(r); } }));
      const foe = may || rx('activated abilities of the chosen').test(t); l.sort((a, b) => ((foe ? a.p === p : a.p !== p) ? 1 : 0) - ((foe ? b.p === p : b.p !== p) ? 1 : 0) || cmcOf(b.x) - cmcOf(a.x));
      if (!l.length) { log(c + ': there is nothing to choose', 't'); return true; }
      const cpy = rx('is a copy of the chosen creature').test(t), set = (y, r) => { y.oxCh = r ? [r.uid] : []; y.chosenAny = r ? r.x.card.name : ''; if (cpy) { if (r) y.s1cp = slimC(bandCardNow(r.x, 'copy')); else delete y.s1cp; } }; set(x, l[0]);
      if (!human || (l.length < 2 && !may)) { tell(l[0].x.card.name); return true; }
      Promise.resolve(pickOption(c + ': choose ' + what, l.map(r => esc(r.x.card.name) + (r.p !== p ? ' <span class="dim">(' + esc(G.players[r.p].name) + ')</span>' : '')).concat(may ? ['nothing'] : []))).then(i => { const y = cur(); if (!y) return; const r = may && i === l.length ? null : l[i == null || !l[i] ? 0 : i]; set(y, r); tell(r ? r.x.card.name : 'nothing'); checkState(); render(); }); return true;
    }
    // "a color and a creature type": the page asks for the colour
    if (lw === 'a color and a creature type') { const n = new Map(); for (const z of ['battlefield', 'hand', 'library', 'command']) for (const y of who.z[z] || []) for (const w of typeIs(typeOf(y), 'creature') ? (typeOf(y).split('—')[1] || '').trim().split(rx('\\s+')) : []) if (w) n.set(w, (n.get(w) || 0) + 1); const b = [...n].sort((a, k) => k[1] - a[1])[0]; x.chosen = b ? b[0] : 'Human'; if (human) Promise.resolve(askText(c + ': choose a creature type', x.chosen)).then(v => { const y = cur(); v = String(v || '').trim(); if (y && v) { y.chosen = s1Cap(v); tell(y.chosen); checkState(); render(); } }); else tell(x.chosen); return false; }
    return false;
  };
  // "• Dragons — Spells your opponents cast …" that nobody reads
  EXP.s1dot = (l, card) => { const m = l.match(rx('^•\\s*([a-z\' ]+?) — (.+)$')); if (!m || isTrigLine(m[2]) || isKwLine(m[2]) || rx('^[^:."]+: ').test(m[2]) || !trigLines(card).some(t => rx('^as .+ enters.*, choose ').test(t))) return false; return !s1Line(m[2], card) && !staticRead(m[2], card); };
  EXP.s1onIt = (t, x) => { const m = String(t).trim().match(rx('^(?:([a-z0-9+/-]+) )?counters? on (?:it|them)$')); if (!m) return null; const c = x.counters || {}; return m[1] ? Object.keys(c).filter(k => k.toLowerCase() === m[1].toLowerCase()).reduce((n, k) => n + Math.max(0, c[k] || 0), 0) : Object.values(c).reduce((n, v) => n + Math.max(0, +v || 0), 0); };
  EXP.s1abok = q => s1AbOK(q);
  EXP.s1cumP = (l, more) => { if (!rx('^cumulative upkeep—').test(l)) return false; const e = EXP.s1cumLine(l); if (e) more.push(e); return !!e; };
  /* ----- "Equipped creature has "{T}: Put an aim counter on Hankyu."": the permanent named in an ability is the one that gave it ----- */
  const S1GV = [], S1GVI = new Map();
  EXP.s1gvReg = nm => { nm = String(nm || ''); if (nm.length < 3 || S1GVI.has(nm)) return; S1GVI.set(nm, S1GV.length); S1GV.push(nm); };
  const s1GvRef = (src, i, me, lk) => { const nm = S1GV[i], l = []; if (nm == null) return l; G.players.forEach((pl, q) => pl.z.battlefield.forEach(y => { if (!y.faceDown && y.uid !== src && String(y.card.name || '').split(' // ')[0] === nm) l.push([y.att === src ? 0 : y.s1un === src ? 1 : q === me ? 2 : 3, -(y.ts || 0), y.uid]); })); l.sort((a, b) => a[0] - b[0] || a[1] - b[1]); if (!l.length && lk) G.players.forEach(pl => ['graveyard', 'exile', 'hand', 'command'].forEach(z => (pl.z[z] || []).forEach(y => { if (String(y.card.name || '').split(' // ')[0] === nm) l.push([y.owner === me ? 0 : 1, -(y.ts || 0), y.uid]); })));      // sacrificed as a cost: it still is what deals the damage
    return l.slice(0, 1).map(r => r[2]); };
  // the effect of such an ability, read with "¤gv3" in place of the name; null when the text names no giver
  EXP.s1gv = text => { const s1x = s1Txt(text); if (s1x) return s1x; if (!S1GV.length || !text) return null; let t = String(text), hit = false; for (let i = 0; i < S1GV.length; i++) { const nm = S1GV[i]; if (!t.includes(nm)) continue; t = t.split(nm).map((s, k, a) => { if (!k) return s; const pre = a[k - 1]; if (rx("(?:named |[a-z'-])$").test(pre) && !rx('\\s$').test(pre) || rx('\\bnamed $').test(pre) || rx('^[a-z]').test(s)) return nm + s; hit = i; return (rx('^ deals? ').test(s) ? '¤gl' : '¤gv') + i + s; }).join(''); } if (hit === false) return null; t = t.replace(rx("^(¤g[vl]\\d+'s controller) ([^.]+?) and ([a-z]+s [^.]+)(?:\\.|$)"), '$1 $2. $1 $3.'); const r = oxProgram(t); if (r && rx('\\battach').test(t)) r.steps[0].l = [{ a: 's1hold', i: hit, s: { a: 'seq', l: r.steps[0].l } }]; return r; };
  // "Sacrifice this permanent and attach ~ to a creature or land you control": the Aura is not put into the graveyard in between (it is one ability)
  const S1HELD = new Set(); EXP.s1held = x => S1HELD.has(x.uid);
  A.s1hold = async (X, n) => { const u = s1GvRef(X.src, n.i, X.me)[0]; if (u == null) return doit(X, n.s); S1HELD.add(u); try { await doit(X, n.s); } finally { S1HELD.delete(u); G.seq++; checkState(); } };
  EXP.s1eqI = p => G.rules && G.players[p].z.battlefield.some(y => !y.faceDown && says(y, p, rx('^you may activate equip abilities any time you could cast an instant$')));
  // the lines of a permanent that change what spells cost, with what was chosen filled in: "Spells you cast of the chosen type cost {1} less to cast."
  EXP.s1cl = y => {
    const l = trigLines(y.card); if (!y.chosen && !y.chosenMode && y.chosenAny == null) return l;
    const t = y.chosen || (rx('^(?:artifact|creature|enchantment|instant|sorcery|land|planeswalker|battle|kindred)$').test(String(y.chosenAny)) ? y.chosenAny : '');
    return l.map(s => { const m = y.chosenMode && s.match(rx('^•\\s*([a-z\' ]+?) — (.+)$')); if (m) s = m[1].toLowerCase() === String(y.chosenMode).toLowerCase() ? m[2] : ''; return t ? s.replace(rx('^spells (you|your opponents) cast of the chosen type '), (q, w) => s1Cap(String(t)) + ' spells ' + w + ' cast ') : s; }).filter(Boolean);
  };
  EXP.typeSync = () => {
    EXP.s1stamp();
    for (let pass = 0; pass < 3; pass++) {
      const src = [], goads = new Map(); let zones = null;
      G.players.forEach((pl, q) => { for (const y of pl.z.battlefield) {
        if (y.faceDown) continue;
        const c0 = y.ovS && y.ovS.includes('"tg":1') ? bandCardNow(y, 'plain') : y.card, gr = cardGrants(c0);      // one with another card's text keeps the line that gives it that text
        if (!memoize(c0, 'hasBe', () => [...gr.team, ...gr.host, ...gr.self].some(g => (g.be && g.be.length) || g.goad)) || lostAll(y)) continue;
        for (const [k, l] of [['s', gr.self], ['h', gr.host], ['t', gr.team]]) for (const g of l) if ((g.be && g.be.length) || (g.goad && k !== 't')) { if (k === 'h' && y.att == null) continue; src.push({ ts: y.ts || 0, y, q, g, k }); if (k === 't' && g.group.z) for (const z of g.group.z.split('|')) if (z !== 'battlefield') (zones = zones || new Set()).add(z); }
      } });
      src.sort((a, b) => a.ts - b.ts);
      let changed = false;
      const lay = (x, p, zone) => {
        const l = [], gs = [], left = src.filter(e => (e.k === 's' ? e.y === x : e.k === 'h' ? e.y.att === x.uid : zone === 'battlefield' || (e.g.group.z && s1Zin(e.g.group.z, { zone, p, uid: x.uid })))); let cur = x;
        if (zone === 'stack') for (const d of s1Old(x)) if (d.fz) l.push(d);
        if (x.chosenMode && zone === 'battlefield') { const t = s1Mode(x); if (t) l.push({ lines: [t] }); }
        if (left.length && x.ovS) cur = Object.assign(Object.create(x), { card: bandCardNow(x, 'plain') });
        for (let again = left.length > 0, k = 0; again && k < 5; k++) {
          again = false;
          for (let i = 0; i < left.length; i++) {
            const e = left[i];
            if (e.k === 't' && !(zone === 'battlefield' ? inGroupX(e.g.group.gid ? { ...e.g.group, gid: null } : e.g.group, cur, p, e.y, e.q) : s1Fit(e.g.group, { uid: x.uid, x: cur, p, zone }, e.y, e.q))) continue;
            if (e.g.cond && !grantOn(e.g.cond, x, p, e.y, e.q)) continue;
            left.splice(i--, 1);
            if (e.g.group && e.g.group.gid) gs.push(e.y.uid + ':' + e.g.group.gid);
            if (e.g.goad) goads.set(x.uid, { by: e.q, st: e.y.uid });
            const rs = (e.g.be || []).map(d => s1Rec(d, e.y, e.q, x)).filter(Boolean); if (!rs.length) continue;
            l.push(...rs); if (left.some(o => o.k === 't')) { cur = Object.assign(Object.create(x), { card: overCard(bandCardNow(x, 'plain'), JSON.stringify(l)) }); if (k || i < left.length - 1) again = true; }
          }
        }
        { const a = gs.join(' '), b = (x.ovG || []).join(' '); if (a !== b) { if (a) x.ovG = gs; else delete x.ovG; changed = true; } }      // whom it applies to is settled once, for all layers (rule 613.6)
        if (l.some(d => d.costAny)) l.sort((a, b) => !!a.costAny - !!b.costAny);
        const k = l.length ? JSON.stringify(l) : '';
        if ((x.ovS || '') !== k) { if (k) x.ovS = k; else delete x.ovS; changed = true; bandSync(x); }
      };
      G.players.forEach((pl, p) => { for (const x of pl.z.battlefield) {
        if (!x.faceDown) lay(x, p, 'battlefield'); else if (x.ovS) { delete x.ovS; bandSync(x); }
        const gd = goads.get(x.uid);
        if (gd) { if (!x.goad || x.goad.st != null) x.goad = { by: gd.by, until: G.turn + 99, st: gd.st }; }
        else if (x.goad && x.goad.st != null) delete x.goad;
      } });
      if (zones || G.s1z) {
        G.players.forEach((pl, p) => { for (const z of S1Z) if (G.s1z || zones.has(z) || (z === 'library' && zones.has('libtop'))) for (const x of pl.z[z]) if ((z !== 'library' || x.ovS || (zones && (zones.has('library') || x === pl.z.library[0]))) && !x.abil && !x.casting && !x.faceDown && (x.ovS || (zones && (zones.has(z) || z === 'library')))) lay(x, p, z); });
        if (zones) G.s1z = 1; else delete G.s1z;
      }
      if (!changed) break;
      SAYS.map.clear(); GIVEN.seq = -2; BON.map.clear(); CRULE.seq = -2;
    }
  };
  const s1Old = x => { try { const v = JSON.parse(x.ovS || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } };
  // a card changes zones: what was laid on it in the old zone ends; a spell keeps what it was given as it was cast
  EXP.s1move = (x, to) => { if (!x.ovS) return; if (to === 'stack' && !x.faceDown) return; delete x.ovS; if (x.base && !x.view && !x.faceDown && !x.cl) { x.card = x.base; delete x.base; } };
  EXP.s1moved = (x, to) => { if (to === 'stack' && x.ovS && !x.faceDown) bandSync(x); };
  // more fields of a record of overCard: a = [types, subtypes, supertypes, 'p/t', text, colours, name]
  EXP.over = (d, a, c) => {
    let [types, subs, sup, pt, text, col, nm] = a; const arr = v => (Array.isArray(v) ? v.map(String) : []);
    if (d.rmType) types = types.filter(t => !arr(d.rmType).includes(t)); if (d.rmType && arr(d.rmType).includes('Creature')) subs = subs.filter(w => OV_LAND_SUBS.test(w) || OV_OBJ_SUBS.test(w));
    if (d.rmSup) sup = sup.filter(t => !arr(d.rmSup).includes(t));
    if (d.supA) for (const w of arr(d.supA)) if (['Basic', 'Snow', 'Legendary', 'World'].includes(w) && !sup.includes(w)) sup = [w, ...sup];
    if (d.all) { const m = String(d.ty || '').split(rx(' [—-] ')); sup = m[0].split(' ').filter(w => ['Basic', 'Snow', 'Legendary', 'World'].includes(w)); types = m[0].split(' ').filter(w => w && !sup.includes(w)); subs = (m[1] || '').split(' ').filter(Boolean); }
    if (d.subSet0 === 'land') subs = subs.filter(w => !OV_LAND_SUBS.test(w));
    if (d.ptSet) pt = Array.isArray(d.ptSet) ? d.ptSet.map(Number).join('/') : String(d.ptSet);
    if (d.ptAdd && pt) pt = String(pt).split('/').map((v, i) => (rx('^-?\\d+$').test(v) ? String(+v + (+d.ptAdd[i] || 0)) : v)).join('/');
    if (d.subSet0 === 'creature') subs = subs.filter(w => OV_LAND_SUBS.test(w) || OV_OBJ_SUBS.test(w));
    if (d.manaOnly) text = text.split('\n').filter(l => rx('^[^:."]+: add ').test(l.replace(rx('\\([^)]*\\)', 'g'), '').trim())).join('\n');
    if (typeof d.colw === 'string' && COLOR_WORD[d.colw]) text = text.replace(rx('\\b(?:white|blue|black|red|green)\\b', 'g'), w => (w[0] === w[0].toUpperCase() ? s1Cap(d.colw) : d.colw));
    if (d.noText) text = '';
    if (d.lines) for (const l of arr(d.lines)) text = (text ? text + '\n' : '') + l;
    if (d.costAny) text = text.split('\n').map(l => (rx('^[^:."]+: ').test(l) && !isTrigLine(l) ? l.replace(rx('^[^:]+'), c => c.replace(rx('\\{([WUBRG])\\}', 'g'), (t, k) => (d.costAny === 1 ? '{1}' : k === d.costAny ? t : '{' + k + '/' + d.costAny + '}'))) : l)).join('\n');      // "… as though it were mana of any color to activate …"
    if (typeof d.name === 'string' && d.name) nm = d.name;
    return [types, subs, sup, pt, text, col, nm];
  };

  EXP.s1set = (k, v) => { EXP[k] = v; }; EXP.s1x = (...a) => s1X(...a); EXP.s1dbg = { NP, num, s1Group: o => s1Group(o), s1Fit: (...a) => s1Fit(...a), s1Is: (...a) => s1Is(...a),  s1Be: (...a) => s1Be(...a), s1AbOK: q => s1AbOK(q), s1Part: (p, st) => { const g = s1New(), R = []; return [s1Part(p, g, R, { qs: [], sj: ['~'], ...st }), g, R]; }, s1Cond: t => s1Cond(t), s1Subj: t => s1Subj(t), s1Sent: (s, st) => s1Sent(s, { qs: [], ...st }), s1Q: t => s1Q(t), TEXTN: t => TEXTN(t), tryRules: (h, s) => tryRules(h, s), byHead: h => (byHead.get(h) || []).map(r => r.t), s1Each: t => s1Each(t) };
  EXP.s1read = (line, card) => s1Line(line, card || { id: 's1t', name: 'x', type: 'Creature', text: line });

  /* ----- attacking, blocking and the like: the rules s1Combat reads ----- */
  const s1Rules = (x, p, k) => combatOn(x, p).filter(r => r.k === k && ruleOn(r, x, p, null));
  EXP.s1rule = (x, p, k) => { if (!G || !G.rules || !x) return ''; if (p == null) { const f = findInst(x.uid); if (!f || f.zone !== 'battlefield') return ''; p = f.p; } const r = s1Rules(x, p, k)[0]; return r ? (r.y === x ? x.card.name : r.y.card.name) : ''; };
  EXP.s1see = (b, bp, w) => combatOn(b, bp).some(r => r.k === 'seeWalk' && r.w === w);
  EXP.s1of = (r, a, ap) => !r.of || inGroupX(r.of, a, ap, r.y, r.q, true);
  // "can't attack unless you pay {2}", "… unless you sacrifice a land": asked for and paid as it is sent; a bot only pays mana
  EXP.s1fee = async (x, p, kind, what) => {
    const pl = G.players[p];
    for (const r of s1Rules(x, p, kind)) {
      const f = r.fee, nm = r.y.card.name; if (f.sac || f.ret) {
        const X = s1X(r.y, p, x, p), n = f.sac || f.ret, c = pl.z.battlefield.filter(y => y.uid !== x.uid && !(f.sac && EXP.s1rule(y, p, 'noSac')) && headOK(X, f.f.h, { uid: y.uid, x: y, p, zone: 'battlefield' }));
        if (c.length < n || pl.bot) { if (!pl.bot) toast(x.card.name + " can't " + what + ': you have nothing to pay for it with (' + nm + ')', 3600); return false; }
        const got = await pickCards(nm + ': ' + (f.sac ? 'sacrifice ' : 'return to hand ') + (n === 1 ? 'one' : n) + ' so ' + x.card.name + ' can ' + what, c.map(y => ({ uid: y.uid, card: y.card })), { need: n, max: n, cancel: true }); if (!got || got.length < n) return false;
        for (const u of got) { const g = findInst(u); if (!g || g.zone !== 'battlefield') continue; log(pl.name + (f.sac ? ' sacrifices ' : ' returns ') + g.x.card.name + ' so ' + x.card.name + ' can ' + what + ' (' + nm + ')', 't'); if (f.sac) { watchSac(g.x, g.p); toGrave(g.x); } else moveInst(u, g.x.owner, 'hand'); }
      } else {
        const n = f.n * (f.each != null ? num(s1X(r.y, r.q, x, p), f.each) || 0 : 1); if (!(n > 0)) continue;
        const plan = planPayment(p, { colored: [], generic: n, xs: 0 }); if (!plan) { if (!pl.bot) toast(x.card.name + " can't " + what + ': you would have to pay {' + n + '} (' + nm + ')', 3600); return false; }
        log(pl.name + ' pays {' + n + '} so ' + x.card.name + ' can ' + what + ' (' + nm + '): ' + (applyPlan(p, plan) || 'mana from the pool'), 't');
      }
    }
    return true;
  };
  EXP.s1blkNeeds = (b, bp, a, ap) => !!G.rules && b.feeOK !== turnKey() + ':' + a.uid && (s1Rules(b, bp, 'feeBlk').some(r => EXP.s1of(r, a, ap)) || s1Rules(a, ap, 'feeBlkMe').length > 0);
  EXP.s1blkPay = async (b, bp, a, ap) => { const n = s1Rules(a, ap, 'feeBlkMe').reduce((s, r) => s + r.fee.n, 0); if (n) { const plan = planPayment(bp, { colored: [], generic: n, xs: 0 }); if (!plan) { toast(b.card.name + " can't block " + a.card.name + ': you would have to pay {' + n + '}', 3600); return false; } if (!(await EXP.s1fee(b, bp, 'feeBlk', 'block'))) return false; const p2 = planPayment(bp, { colored: [], generic: n, xs: 0 }); if (!p2) return false; log(G.players[bp].name + ' pays {' + n + '} so ' + b.card.name + ' can block ' + a.card.name + ': ' + (applyPlan(bp, p2) || 'mana from the pool'), 't'); } else if (!(await EXP.s1fee(b, bp, 'feeBlk', 'block'))) return false; b.feeOK = turnKey() + ':' + a.uid; return true; };
  // attackers (or blockers) that need others beside them, or none: what is wrong with the ones chosen → { x, p, why } or null
  const s1SetBad = (l, kW, only) => { for (const a of l) for (const r of combatOn(a.x, a.p)) { if (only && r.k === 'onlyAlone' && l.length > 1) return { ...a, why: a.x.card.name + ' can only attack alone' }; if (r.k === kW && ruleOn(r, a.x, a.p, null)) { const o = l.filter(b => b.x !== a.x && (!r.g || inGroupX(r.g, b.x, b.p, r.y, r.q, true)) && (!r.pw || pt(b.x, b.p)[0] > pt(a.x, a.p)[0])); if (o.length < r.n) return { ...a, why: a.x.card.name + " can't " + (kW === 'withAtk' ? 'attack' : 'block') + ' unless ' + (r.pw ? 'a creature with greater power' : r.g ? 'a fitting creature' : r.n + ' other creatures') + (kW === 'withAtk' ? ' also attack' : ' also block') }; } } return null; };
  EXP.s1atkSet = () => s1SetBad(attackers(), 'withAtk', true);
  const s1Blockers = d => G.players[d].z.battlefield.filter(x => x.blk != null).map(x => ({ x, p: d }));
  const s1AllBad = d => attackers().find(a => a.x.atkP === d && blockersOf(a.x.uid).length && s1Rules(a.x, a.p, 'allBlk').length && G.players[d].z.battlefield.some(b => isCreature(b) && b.blk !== a.x.uid && !(b.blkX || []).includes(a.x.uid)));
  EXP.s1blkFault = d => { const w = s1AllBad(d); if (w) return w.x.card.name + " can't be blocked unless all your creatures block it"; const b = s1SetBad(s1Blockers(d), 'withBlk', false); return b ? b.why : ''; };
  EXP.s1blkDrop = d => { for (let a = s1AllBad(d), i = 0; a && i < 20; a = s1AllBad(d), i++) for (const b of blockersOf(a.x.uid)) unblock(b.x, a.x.uid); for (let i = 0; i < 20; i++) { const b = s1SetBad(s1Blockers(d), 'withBlk', false); if (!b) return; delete b.x.blk; delete b.x.blkX; } };
  // "must be blocked by a Dalek if able"
  const s1Mbb = d => attackers().filter(a => d == null || a.x.atkP === d).flatMap(a => s1Rules(a.x, a.p, 'mbbBy').filter(r => !blockersOf(a.x.uid).some(b => inGroupX(r.g, b.x, b.p, r.y, r.q, true))).map(r => ({ a, r })));
  const s1MbbAble = (e, d) => G.players[d].z.battlefield.find(b => isCreature(b) && !b.tapped && b.blk == null && inGroupX(e.r.g, b, d, e.r.y, e.r.q, true) && !cantBlock(b, d, e.a.x, e.a.p));
  EXP.s1mbb = only => { for (const e of s1Mbb(only)) { const d = e.a.x.atkP, pl = G.players[d]; if (!pl || pl.bot || pl.lost) continue; const b = s1MbbAble(e, d); if (b) return e.a.x.card.name + ' must be blocked by ' + b.card.name + ' if able'; } return ''; };
  EXP.s1mbbBot = (d, assign) => { for (const e of s1Mbb(d)) { const b = s1MbbAble(e, d); if (b) assign(b, e.a); } };
  EXP.s1cast = (x, p, fr) => { const l = turnList(G.players[p], 'castL'); if (l.length < 60) l.push({ uid: x.uid, nm: x.card.name, ty: String(x.card.type || '').split(' // ')[0], col: [...colorsOf(x.card)].join(''), tk: 0, fr }); G.seq++; };

  EXP.s1noEnch = (x, p, src) => combatOn(x, p).some(r => r.k === 'noEnch' && r.y !== src);
  EXP.s1owns = (card, re) => { const g = cardGrants(card), l = trigLines(card).filter(t => re.test(t)); return l.length > 0 && l.every(t => g.status.get(t) === 'ok' && !rx("can't (?:attack or )?(?:attack|block)$").test(t.replace(rx('\\.$'), ''))) && g.combat.some(c => c.rules.some(r => rx('attack|block|fee|alone', '').test(r.k) || rx('^no(?:Attack|Block)$').test(r.k))); };
  EXP.s1stay = (x, p) => { const r = s1Rules(x, p, 'noUntapS').find(r => !r.mine || r.q === p); return r ? r.y.card.name : ''; };
  EXP.s1kn = memo(c => !!grantCondKnown0(c)); EXP.s1knC = memo(c => !!combatCondKnown0(c));

  /* ----- single lines that have a place of their own in the page ----- */
  const S1ST = ['^as (?:~|this creature) enters, each player chooses war or peace$', "^as (?:~|this creature) enters, pay any amount of life\\. the amount you pay can't be more than the total number of white nontoken permanents your opponents control plus the total number of white cards in their graveyards$", '^(?:as long as .+?, )?your maximum hand size is equal to (?!seven).+$', "^the chosen player's maximum hand size is [a-z]+$", "^as long as there are four or more card types among cards in your graveyard, each opponent's maximum hand size is equal to seven minus the number of those card types$",
    '^if a (?:land|basic land you control) is tapped for (?:mana|two or more mana), it produces (?:\\{[WUBRGC]\\}|colorless mana|mana of a color of your choice) instead of any other type(?: and amount)?$',
    '^lethal damage dealt to creatures you control is determined by their power rather than their toughness$', "^(?:as long as you're the monarch, )?damage doesn't cause you to lose life$",
    '^while an opponent is choosing targets as part of casting a spell they control or activating an ability they control, that player must choose at least one flagbearer on the battlefield if able$',
    '^skip your upkeep step if you have no cards in hand$', '^players skip their upkeep steps$', '^your devotion to each color and each combination of colors is increased by one$',
    '^if there are exactly two permanents named (?:~|.+) on the battlefield, the "legend rule" doesn\'t apply to them$', '^a player losing unspent mana causes that player to lose that much life$',
    '^if this card is in a graveyard, effects from spells named .+ count it as a card named .+$', '^the "legend rule" doesn\'t apply to (?:(?:creature )?tokens|permanents|(?:creature |artifact )?creatures|creatures|[A-Z][a-z]+s) you control$', "^ward—pay life equal to (?:this creature's|~'s) power$"].map(t => rx(t));
  const S1DECK = [rx('^a deck with this commander can have (.+?)(?: of any color identity)?(?:,? and any basic land cards)?$'), rx("^if (?:~|.+) is your commander, the color identity of (.+?) cards in your deck can include one color of your choice not in your commander's color identity, and your deck can have any basic land cards$"), rx('^a deck with this commander has no maximum deck size$')];
  // lines that are carried out together with another part: they count as read only when that part is there
  const S1DEP = [[rx('^collect evidence \\d+: this vehicle becomes an artifact creature until end of turn\\.?$'), () => true], [S1RAIN, () => !!EXP.e1Phr], [S1SHAD, () => !!EXP.e1Phr], [rx('^while voting, you (?:may vote an additional time|get an additional vote)\\.?$'), () => !!EXP.e4TurnBegins]];
  EXP.s1stat = l0 => { const s = String(l0); if (S1CASX.test(s)) return true; if (s.startsWith(S1MASTER)) return !!EXP.S2; if (S1MAS.test(s)) return true; const d = S1DEP.find(e => e[0].test(s)); return d ? d[1]() : EXP.s1stat0(l0); }; EXP.s1stat0 = memo(l0 => { const l = String(l0).trim().replace(rx('\\.$'), ''); let m; if (EXP.s1cumLine(l)) return true; if (S1ST.some(r => r.test(l))) return (m = l.match(rx('^your maximum hand size is equal to (.+)$'))) ? s1Q(m[1]) != null : true; if (S1DECK[1].test(l) || S1DECK[2].test(l)) return true; return !!(m = l.match(S1DECK[0])) && !!s1DeckKind(m[1]); });
  // the most cards a player keeps: what a sentence says for player p → a number, or null
  EXP.s1hand = (s, y, q, p) => { let m; if ((m = s.match(rx('^your maximum hand size is equal to (.+)$'))) && q === p) { const k = s1Q(m[1]); return k == null ? null : num(s1X(y, q, y, q), k); } if ((m = s.match(rx("^the chosen player's maximum hand size is ([a-z]+)$"))) && y.chosenP === p) return num1(m[1]); if (rx("^each opponent's maximum hand size is equal to seven minus the number of those card types$").test(s) && opponentsOf(q).includes(p)) { const t = new Set(); for (const x of G.players[q].z.graveyard) for (const w of ['Artifact', 'Battle', 'Creature', 'Enchantment', 'Instant', 'Kindred', 'Land', 'Planeswalker', 'Sorcery']) if (typeIs(typeOf(x), w.toLowerCase())) t.add(w); return Math.max(0, 7 - t.size); } return null; };
  // lands that make other mana than they say (Contamination, Damping Sphere)
  let s1MR = { seq: -1, g: null, l: [] };
  EXP.s1mana = (x, abs) => {
    if (!abs.length || !G || !G.rules || !typeIs(typeOf(x), 'land')) return abs;
    if (s1MR.seq !== G.seq || s1MR.g !== G) { const l = []; s1MR = { seq: G.seq, g: G, l }; eachSaying((t, y, q) => { const m = t.match(rx('^if a (land|basic land you control) is tapped for (mana|two or more mana), it produces (\\{([WUBRGC])\\}|colorless mana|mana of a color of your choice) instead of any other type( and amount)?$')); if (m) l.push({ q, mine: rx('you control').test(m[1]), two: rx('two').test(m[2]), col: m[4] || (rx('^colorless').test(m[3]) ? 'C' : '*'), one: !!m[5] }); }); }
    if (!s1MR.l.length) return abs; const f = findInst(x.uid); if (!f || f.zone !== 'battlefield') return abs;
    for (const r of s1MR.l) { if (r.mine && (r.q !== f.p || !typeIs(typeOf(x), 'basic'))) continue;
      abs = abs.map(a => { const n = o => o.length * (a.vary ? Math.max(0, amountOf(a.vary, f.p, x, null) || 0) : 1); if (r.two && !a.opts.some(o => n(o) >= 2)) return a; if (r.two && !a.vary) return { ...a, opts: [...new Set(a.opts.map(o => (o.length >= 2 ? r.col : o)))] }; if (r.one) return { ...a, vary: undefined, opts: a.opts.length ? [r.col] : [] }; if (r.col === '*') return { ...a, opts: [...new Set(a.opts.flatMap(o => ['W', 'U', 'B', 'R', 'G'].map(c => c.repeat(o.length))))] }; return { ...a, opts: [...new Set(a.opts.map(o => r.col.repeat(o.length)))] }; }); }
    return abs;
  };
  const s1SayBy = (p, re) => { for (const y of G.players[p].z.battlefield) for (const t of staticSents(y, p)) if (re.test(t)) return y; return null; };
  const S1LETH = rx('^lethal damage dealt to creatures you control is determined by their power rather than their toughness$'), S1ARCH = rx("^damage doesn't cause you to lose life$"), S1FLAG = rx('^while an opponent is choosing targets as part of casting a spell'), S1UPK = rx('^skip your upkeep step if you have no cards in hand$'), S1UPA = rx('^players skip their upkeep steps$'), S1DEV = rx('^your devotion to each color and each combination of colors is increased by one$'), S1YUR = rx('^a player losing unspent mana causes that player to lose that much life$');
  EXP.s1leth = (x, p) => { const t = pt(x, p); return G.rules && s1SayBy(p, S1LETH) ? Math.max(1, t[0]) : t[1]; };
  EXP.s1dmgLife = (p, n, src) => { if (!G.rules || !(n > 0)) return; const y = s1SayBy(p, S1ARCH); if (!y) return; const f = src && src.uid != null ? findInst(src.uid) : null; if (src && src.card && (f && f.zone === 'battlefield' ? kws(f.x, f.p).has('infect') : kwHas(src.card, 'infect'))) return; lifeQuiet = true; G.players[p].life += n; lifeQuiet = false; log(y.card.name + ': the damage doesn\'t cause ' + G.players[p].name + ' to lose life (life → ' + G.players[p].life + ')', 't'); };
  // Flagbearers: an opponent's spell or activated ability has to target one, if it can
  EXP.s1flag = (p, src, out, casting) => { let on = null; const fl = c => c && c.k === 'perm' && (() => { const f = findInst(c.uid); return !!f && isSub(f.x, 'Flagbearer'); })(); return (c, i, arr) => { if (on == null) on = !!casting && !!G.rules && opponentsOf(p).some(o => !G.players[o].lost && s1SayBy(o, S1FLAG)) && !out.some(fl) && arr.some(fl); return !on || fl(c); }; };
  EXP.s1skipUpk = p => { let y = G.players[p].z.hand.length ? null : s1SayBy(p, S1UPK); if (!y) for (let q = 0; q < G.players.length && !y; q++) y = s1SayBy(q, S1UPA); if (y) log(G.players[p].name + ' skips their upkeep step (' + y.card.name + ')', 't'); return !!y; };
  EXP.s1devo = p => { let n = 0; for (const y of G.players[p].z.battlefield) if (rx('your devotion to each color').test(cardNow(y).text || '')) for (const t of staticSents(y, p)) if (S1DEV.test(t)) n++; return n; };      // (only the card that says it is asked: the conditions of others ask for the devotion themselves)
  // the "legend rule" that some permanents are free of: "… doesn't apply to Slivers you control", two Brothers Yamazaki
  EXP.s1noLeg = (x, p) => { for (let q = 0; q < G.players.length; q++) for (const y of G.players[q].z.battlefield) { if (y.faceDown || !rx('legend rule').test(y.card.text || '') || lostAll(y)) continue; for (const l of linesOf(y)) { const m = l.match(rx("^the \"legend rule\" doesn't apply to (.+?)\\.?$")); if (m) { const g = groupSpec(m[1]); if (g ? inGroupX(g, x, p, y, q, true) : q === p) return true; } if (rx('^if there are exactly two permanents named').test(l) && y.card.name === x.card.name && G.players.reduce((n, pl) => n + pl.z.battlefield.filter(z => !z.faceDown && z.card.name === x.card.name).length, 0) === 2) return true; } } return false; };
  // Yurlok: unspent mana that is lost costs life
  const s1Pools = () => G.players.map(pl => Object.values(pl.pool || {}).reduce((a, b) => a + (+b || 0), 0) + (pl.rpool || []).length);
  EXP.s1pool = () => (G && G.rules && G.players.some((pl, p) => s1SayBy(p, S1YUR)) ? s1Pools() : null);
  EXP.s1poolGone = a => { if (!a) return; const b = s1Pools(); a.forEach((n, i) => { const d = n - b[i], pl = G.players[i]; if (d > 0 && !pl.lost) { pl.life -= d; log(pl.name + ' loses ' + d + ' life for the unspent mana (life → ' + pl.life + ')', 't'); } }); };
  // Diligent Farmhand counts as a Muscle Burst for spells of that name
  EXP.s1alias = (X, r, n) => r.zone === 'graveyard' && String(X.c.name || '').toLowerCase() === n && String(r.x.card.text || '').split('\n').some(l => rx('^if this card is in a graveyard, effects from spells named .+ count it as').test(l) && l.toLowerCase().includes('named ' + n + ' count'));
  // what a commander lets its deck have beyond its colours
  const s1DeckKind = memo(t => { const l = t.replace(rx('^any '), '').split(rx(' and ')).map(k => { let m; k = k.replace(rx(' cards?$'), ''); if ((m = k.match(rx('^(.*?) ?cards with mana value (\\d+) or greater$')))) return { w: m[1].split(' '), mv: +m[2] }; if (rx('^basic land$').test(k)) return { w: ['Basic', 'Land'] }; return rx('^(?:[A-Za-z]+)(?: [a-z]+)?$').test(k) ? { w: k.split(' ') } : null; }); return l.length && l.every(Boolean) ? l : null; });
  const s1Lines0 = c => String(c.text || '').split('\n').map(l => l.replace(rx('\\s*\\([^()]*\\)', 'g'), '').trim().replace(rx('^[A-Z][A-Za-z\' -]+ — '), '').replace(rx('\\.$'), ''));
  EXP.s1deckOK = (d, di, c) => { for (const c0 of di.cmd) for (const l of s1Lines0(c0)) { let m; const ty = String(c.type || '');
    if (rx('^a deck with this commander can have ').test(l) && (m = l.match(S1DECK[0]))) { if (rx('any basic land cards$').test(l) && rx('\\bBasic\\b').test(ty)) return true; const k = s1DeckKind(m[1]); if (k && k.some(q => (q.mv == null || (+c.cmc || 0) >= q.mv) && q.w.every(w => rx('\\b' + w + '\\b').test(ty)))) return true; }
    if ((m = l.match(S1DECK[1]))) { if (rx('\\bBasic\\b').test(ty)) return true; const ks = m[1].split(rx(' and ')), fit = k => ks.some(w => rx('\\b' + w + '\\b').test(String(k.type || ''))); if (!fit(c)) continue; const off = d.cards.filter(e => !e.cmdr).map(e => Cards.byId.get(e.id)).filter(k => k && fit(k)).map(k => [...colorIdentity(k)].filter(w => !di.id.has(w))).filter(w => w.length === 1).map(w => w[0]), n = {}; off.forEach(w => { n[w] = (n[w] || 0) + 1; }); const best = Object.keys(n).sort((a, b) => n[b] - n[a])[0]; if ([...colorIdentity(c)].filter(w => !di.id.has(w)).every(w => w === best)) return true; } } return false; };
  EXP.s1deckBig = di => !!di && di.cmd.some(c => s1Lines0(c).some(l => S1DECK[2].test(l)));
  // cumulative upkeep that isn't mana or life: once for each age counter, all of it or none
  const s1CumCan = (X, n, k) => { const pl = G.players[X.me]; for (const s of n.l) { if (!canDo(X, s)) return false; if (s.a === 'pay') { if (s.life != null && pl.life < num(X, s.life) * k) return false; if (s.mana && !planPayment(X.me, parseCost(s.mana.repeat(k)))) return false; } if (s.o && s.o.q === 'choose' && ['sac', 'discard'].includes(s.a)) { const l = pool(X, s.o.f, s.a === 'sac' ? 'battlefield' : 'hand').filter(r => r.p === X.me); if (l.length < k) return false; } } if (n.need) { const l = pool(X, n.need); if (l.length < (n.each ? k : 1)) return false; } if (n.gy2 && G.players.reduce((s, q) => s + Math.floor(q.z.graveyard.length / 2), 0) < k) return false; if (n.lib && pl.z.library.length < k) return false; if (n.hand && pl.z.hand.length < k) return false; return true; };
  EXP.s1cumLine = l => { const m = String(l).match(rx('^cumulative upkeep—(?!pay \\d+ life\\.?$)(.+?)\\.?$')); if (!m) return null; const t = m[1].replace(rx('\\bthis (?:creature|permanent|artifact|enchantment)\\b', 'g'), '~'); return !effectProgram('Pay its cumulative upkeep, which is to ' + t[0].toLowerCase() + t.slice(1) + '.').manual.length ? 'At the beginning of your upkeep, put an age counter on ~. Pay its cumulative upkeep, which is to ' + t[0].toLowerCase() + t.slice(1) + '.' : null; };
  A.s1gy2 = async X => { const c = G.players.map((pl, i) => i).filter(i => G.players[i].z.graveyard.length >= 2); if (!c.length) return; const p = c.length > 1 ? await ask.player(X, X.by, 'put two cards from whose graveyard on the bottom of their library?', c) : c[0]; for (let i = 0; i < 2; i++) { const l = G.players[p].z.graveyard; if (!l.length) return; const k = await ask.option(X, X.by, 'put which card on the bottom?', l.map(y => y.card.name), 0); const y = l[k] || l[0]; moveInst(y.uid, y.owner, 'library', 'bottom'); } };
  A.s1cum = async (X, n) => { const s = ref(X.src); if (!s || s.zone !== 'battlefield') return; const k = (s.x.counters || {}).age || 0; X.by = X.me; const no = async () => { await doit(X, n.sac); }; if (!k) return; if (!s1CumCan(X, n, k)) { say(X, nm(X.me) + " can't pay the cumulative upkeep"); return no(); } if (!(await ask.yes(X, X.me, 'pay the cumulative upkeep (' + n.t + (k > 1 ? ', ' + k + ' times' : '') + ')? Otherwise it is sacrificed.', k <= (n.gift ? 1 : 2)))) return no(); for (let i = 0; i < k; i++) for (const q of n.l) await doit(X, q); };
  EXP.s1ward = (t, x, p) => t.replace(rx("^pay life equal to (?:this creature's|its|~'s|" + x.card.name.split(' // ')[0].split(rx('[ ,]'))[0].replace(rx('[^A-Za-z]', 'g'), '.') + "'s) power\\.?$"), () => 'pay ' + Math.max(0, pt(x, p)[0]) + ' life');
  EXP.s1leave = x => { for (const l of trigLines(x.card)) if (rx('if this enchantment leaves the battlefield, this effect continues until end of turn\\.?$').test(l)) { const f = findInst(x.uid), p = f ? f.p : x.owner, y = inst(emblemCard(x.card.name, l.replace(rx(' If this enchantment leaves .+$'), '')), p, true); y.emblem = true; y.sick = false; y.ts = x.ts; y.oxTill = { d: 'eot', p, k: turnKey() }; G.players[p].z.battlefield.push(y); } };

  /* ----- lines the page only seems to read -----
     staticRead0() takes a line for done when some pattern in the page fits it. A few of those patterns only spot a phrase or cut a sentence up,
     others are asked in one place only, or know just some of the words that may stand in their gap. A line without anybody behind it is
     not claimed any more: the readers above, or a neighbour's, take it, or the game says honestly that it can't do it. */
  const S1SPOT = ['^(.+?) you control( but don', '^(?:(?:~|this [a-z]+) (?:has|is|isn', '^during (your turn|turns other', '^(?:you )?(?:draw|gain|create|search', '^(?:search|reveal the top|look', '^(?:it|the token|that token) has', '^(when|whenever|at the beginning|at end) ', ',? in addition to (?:its|their', 'protection from (', '\\b((?:creature |permanent )?cards?|creatures?|perm'], S1SPOTX = ["isn't a creature", '\\byou control enchanted\\b', 'is the chosen type in addition to its other types', '^you may cast (?:this card|~) from your graveyard'];
  EXP.s1spot = b => S1SPOT.some(w => b.startsWith(w)) || S1SPOTX.includes(b);
  const s1Kind1 = w => !w || !w.trim() || spellAny(w.trim(), 'Creature|W') != null, s1Kinds = w => spellKinds(w).every(k => spellMatches(k, 'Creature|W') != null);
  const s1Dry = c => { try { return condAll(c, 0, null, true) != null; } catch (e) { return false; } };
  const S1CTL = rx('^(?:other |another )?(?:(?:white|blue|black|red|green|colorless|multicolored|tokens?|nontoken|permanents?|basic|legendary|snow|(?:non-?)?(?:creatures?|artifacts?|enchantments?|lands?|planeswalkers?|battles?)|[A-Z][a-z]+)(?: |$))+$', '');
  const s1Ctl = w => S1CTL.test(w.replace(rx('^([a-z]+)$'), (t, a) => (s1Is1(a) ? a[0].toUpperCase() + a.slice(1) : a))), s1Is1 = a => { const k = a.replace(rx('s$'), ''); return SUBTYPE_WORDS.has(k) || SUBTYPE_WORDS.has(a); };
  const s1Truth = c => rx('^(?:an opponent|a player|you) controls? (?:an?|one|two|three|four|five|six|seven|eight|nine|ten|\\d+) or more ').test(c) ? s1Ctl(c.replace(rx('^.*? or more '), '')) : rx('^(?:an opponent|a player|you) ha(?:s|ve) (?:an?|one|two|three|four|five|six|seven|eight|nine|ten|\\d+) or more cards in (?:their|your) (?:graveyard|hand)$').test(c) || rx('^it targets a tapped creature$').test(c);
  const S1COSTX = rx('^(?:the total power of creatures you control(?: with [a-z]+)?|the greatest power among creatures you control|the number of (.+?) (?:you control|on the battlefield)|the number of (?:cards|\\w+ cards) in your (?:graveyard|hand))$');
  const S1F = [                                                // [wording, (match, stands it on a line of its own, card) => is the page really behind it?]
    ['^(as long as ~ is in the command zone or on the battlefield, )?(other )?(.*?) ?spells(?: with ([a-z]+))? (?:you cast |your opponents cast |)(?:during your turn )?cost \\{\\d+\\} (?:less|more) to cast$', (m, raw) => raw && s1Kinds(m[3]) && (!m[4] || KEYWORDS.includes(m[4].toLowerCase()))],
    ['^(?:this spell|~) costs \\{\\d+\\} less to cast if (.+)$', m => s1Truth(m[1])],
    ['^if (.+), (?:this spell|~) costs \\{\\d+\\} less to cast$', m => s1Truth(m[1])],
    ['^(?:this spell|~) costs \\{\\d+\\} less to cast for each (.+?)(?: on the battlefield| you control)?$', m => s1Ctl(m[1]) && rx(' (?:on the battlefield|you control)$').test(m[0])],
    ['^(?:this spell|~) costs \\{x\\} less to cast, where x is (.+)$', m => { const q = m[1].match(S1COSTX); return !!q && (!q[1] || s1Ctl(q[1])); }],
    ['^(?:you|any player) may cast (.*?) ?spells as though they had flash$', m => s1Kind1(m[1])],
    ['^(?:if (.+?), |as long as (.+?), )?you may cast (?:this spell|~) as though it had flash(?: if (.+?))?$', m => { const c = m[1] || m[2] || m[3]; return !c || (!rx('\\bpay\\b|\\bcast\\b|\\bx is\\b').test(c) && s1Dry(c)); }],
    ["^(?:each player|you|your opponents|each opponent|enchanted player|enchanted opponent) can't cast more than one (.*?) ?spell each turn$", m => s1Kind1(m[1])],
    ["^players can't cast (.*?) ?spells from graveyards or (?:libraries|exile)$", m => s1Kind1(m[1])],
    ["^(?:you|your opponents|players) can't cast (.+?) spells$", m => s1Kind1(m[1]) && !rx(' (?:and|or) ').test(m[1])],
    ["^(.*?) ?spells(?: you control| you cast)?(?: with power \\d+ or greater| with mana value \\d+ or greater)?(?: cost \\{\\d+\\} less to cast and)? can't be countered$", m => s1Kind1(m[1])],
    ['^cast (?:this spell|~) only (.+)$', m => String(m[1]).split(rx(',? and only ')).every(q => castOnlyPart(q, 0, true, null) === true)],
    ['^if ([^.]+?), you may cast (?:this spell|~) without paying its mana cost$', m => rx('^you control a commander$').test(m[1]) || s1Dry(m[1])],
    ['^the first (.*?) ?spell you cast each turn costs \\{\\d+\\} less to cast$', (m, raw) => raw && s1Kinds(m[1])],
    ['^(?:the second spell you cast each turn costs|spells you cast from .+? cost|each spell you cast that\'s .+? costs|each creature spell you cast costs|each spell costs|creature spells you cast of the chosen type cost) \\{\\d+\\} ', (m, raw) => raw],
    ['^spells your opponents cast that target (?:~|this creature|this permanent) cost \\{\\d+\\} more to cast$', (m, raw) => raw],
    ['^you may look at the top card of your library any time(.*)$', (m, raw) => raw && !m[1]], ['^play with the top card of your library revealed(.*)$', (m, raw) => raw && !m[1]],
    ['^you may play lands (?:and cast spells )?from the top of your library(.*)$', (m, raw) => raw && !m[1]],
    ['^you may cast (.+?) spells from the top of your library(.*)$', (m, raw) => raw && !m[2] && !rx(',| and | or ').test(m[1]) && s1Kind1(m[1])],
    ['^you may cast (?:this card|~) from your graveyard(.*)$', (m, raw) => { if (!raw) return false; const q = m[1].match(rx('^(?: (?:as long as|if) ([^.]+))?(?:\\. (.*))?$')); return (!!q && (!q[1] || s1Dry(q[1])) && (!q[2] || rx("^if you (?:cast it this way and it would be put into your graveyard, exile it instead|do, this (?:creature|permanent) enters with an? \\+1/\\+1 counter on it)$").test(q[2]))) || rx('^ using its mutate ability$').test(m[1]); }],
    ['^(.+?) your opponents control enter(?: the battlefield)? tapped$', (m, raw) => raw && m[1].toLowerCase().split(rx(',\\s*(?:and\\s+)?|\\s+and\\s+', 'g')).every(w => rx('^(?:creatures?|artifacts?|(?:nonbasic |snow )?lands?|permanents?)$').test(w.trim()))],
    ['^(.+? you control(?: of the chosen type)?) enters? with (?:an|one|two|three|\\d+|a number of) additional [a-z0-9+/-]+ counters? on (?:it|them)(?: equal to (.+))?$', m => !m[2] || amountOf(m[2], 0, null, null, true) != null],
    ['^(?:~|this [a-z]+) (?:is|becomes) the chosen (?:creature )?type(?: in addition to its other types)?$', () => false],
  ].map(e => [rx(e[0]), e[1]]);
  const s1FM = new Map();
  EXP.s1false = (line, card) => {
    const nm = String(card.name || '').split(' // ')[0], k = (card.id || nm) + '|' + String(card.text || '').length + '|' + line; let v = s1FM.get(k); if (v !== undefined) return v;
    const l = String(line).trim().replace(rx('\\.$'), '').split(nm).join('~'); v = false;
    for (const [re, ok] of S1F) { const m = l.match(re); if (!m) continue; let r = false; try { r = !!ok(m, trigLines(card).some(t => t.replace(rx('\\.$'), '') === l), card); } catch (e) { if (EXP.s1debug) throw e; } if (!r) v = true; break; }
    if (!v && s1EntBad(l)) v = true;
    s1FM.set(k, v); return v;
  };
  // does a card in a graveyard, hand or library answer to one of these words (all of the "non…" ones)?
  EXP.s1gyw = (words, x) => {
    if (!words.length) return true; const ty = String(x.card.type || '').split(' // ')[0];
    const has = w => (w === 'permanent' ? !rx('\\b(?:Instant|Sorcery)\\b').test(ty) : w === 'historic' ? rx('\\b(?:Legendary|Artifact|Saga)\\b').test(ty) : COLOR_WORD[w] ? colorsOf(x.card).has(COLOR_WORD[w]) : w === 'multicolored' ? colorsOf(x.card).size > 1 : w === 'colorless' ? !colorsOf(x.card).size : rx('^non[a-z]').test(w) ? !has(w.slice(3)) : typeIs(ty, w)), no = words.filter(w => rx('^non[a-z]').test(w)), yes = words.filter(w => !no.includes(w));
    return no.every(has) && (!yes.length || yes.some(has));
  };
  // "enters tapped unless …", "enters with a counter on it for each …": the conditions and amounts the page has no word for
  EXP.s1enterIf = (c, x, p) => { let m; if ((m = String(c).match(rx('^x is (\\d+) or (less|more|greater)$')))) { const v = +((x.ent || {}).xv != null ? x.ent.xv : x.xv) || 0; return rx('less').test(m[2]) ? v <= +m[1] : v >= +m[1]; } return EXP.s1cc(c, x, p); };
  const S1EN = {
    'creature that died under your control this turn': (x, p) => turnList(G, 'diedL').filter(e => e.p === p && rx('Creature').test(e.ty || e.type || 'Creature')).length,
    'creature that convoked it': x => +x.convN || 0,
    'other spell cast this turn': () => (G.casts && G.casts.key === turnKey() ? Math.max(0, Object.values(G.casts.by).reduce((a, l) => a + l.length, 0) - 1) : 0),
    'instant and sorcery card exiled with it': x => (x.delved || []).filter(u => { const f = findInst(u); return f && f.zone === 'exile' && rx('\\b(?:Instant|Sorcery)\\b').test(f.x.card.type); }).length,
    '{G}{G} spent to cast it': x => Math.floor((((x.ent || {}).cf || {}).cn || {}).G / 2) || 0,
    'different mana cost among nonland cards in your graveyard': (x, p) => new Set(G.players[p].z.graveyard.filter(y => !rx('\\bLand\\b').test(y.card.type)).map(y => String(y.card.mana || '').split(' // ')[0])).size,
    'mana spent to cast it': x => +x.spent || 0, 'the amount of mana spent to cast it': x => +x.spent || 0,
    'time (?:he|she|it|~) was kicked': x => { const k = (x.ent || {}).kicked; return k === true ? 1 : +k || 0; },
    'the greatest number of cards an opponent has drawn this turn': (x, p) => (G.draws && G.draws.key === turnKey() ? Math.max(0, ...opponentsOf(p).map(i => +G.draws.by[i] || 0)) : 0),
    'the total life lost by your opponents this turn': (x, p) => opponentsOf(p).reduce((a, i) => a + lifeLostThisTurn(i), 0),
  }, S1ENL = Object.entries(S1EN).map(([k, f]) => [rx('^' + k.replace(rx('([{}])', 'g'), '\\$1') + '$'), f]);
  const s1EnQ = (t, each) => { const e = S1ENL.find(q => q[0].test(t)); return e ? { f: e[1] } : (() => { const q = each ? s1Each(t) : s1Q(t); return q == null ? null : { q }; })(); };
  const s1EnP = m => { const each = !!m[6]; return (m[5] || m[6] || m[8] || '').split(rx(' and an? \\+1/\\+1 counter on (?:it|him|her|them) for each ')).map(t => s1EnQ(t.trim(), each)); };
  EXP.s1enterN = (m, sent, x, p) => { const l = s1EnP(m); if (!l.length || l.some(e => !e)) return null; const X = s1X(x, p, x, p); X.x = +((x.ent || {}).xv) || 0; if (x.chosenP != null) X.thatP = x.chosenP; const n = l.reduce((a, e) => a + (+(e.f ? e.f(x, p) : num(X, e.q)) || 0), 0); return Math.max(0, m[6] ? n * (rx('^an?$').test(m[2]) ? 1 : amt(m[2])) : n); };
  const S1ENR = rx('^(?:~|it|this [a-z]+) enters(?: the battlefield)?(?: tapped(?: and)?)? with (?:(an?|x|one|two|three|four|five|six|seven|eight|nine|ten|\\d+)|(a number of)) ([a-z+/1-]+) counters? on (?:it|him|her|them)(?: equal to (.+?)| for each (.+?))?( if you cast it(?: from your hand)?)?(?:, where x is (.+))?$');
  const s1EntBad = l => { const m = l.match(S1ENR); if (!m || rx('^additional$').test(m[3])) return false; const t = m[4] || m[7], e = m[5]; if (!t && !e) return !!m[2]; if (t && amountOf(t, 0, null, null, true) != null) return false; if (e && countPhrase(e, 0, null, true) != null) return false; return s1EnP([0, 0, 0, 0, 0, m[4], m[5], 0, m[7]]).some(q => !q); };
