
  /* ====================== v3 ====================== */
  // "Choose new targets for target spell or ability": for an ability on the stack, and when somebody at another computer chooses
  EXP.v3Retarget = async (c, uid, must) => {
    const r = ref(uid); if (!r || r.zone !== 'stack') return;
    const X = newX({ p: c.p, src: c.src || null, srcUid: c.srcUid != null ? c.srcUid : c.src ? c.src.uid : -1, name: c.name, x: 0, tg: [] }, { T: [] }), x = r.x, src = x.abil ? (findInst(x.abil.src) || {}).x || x : x, prog = e1ProgOf(x), tg = ((x.abil ? x.abil.tg : x.tg) || []).slice(); let done = 0;
    if (!tg.some(Boolean)) { say(X, cn(r) + ' has no targets'); return; }
    OX_TX = x.abil ? x.abil.x : x.xv;
    for (let i = 0; i < tg.length; i++) {
      if (!tg[i] || !prog.T[i]) continue;
      const cs = candidates(prog.T[i], r.p, src).filter(q => !e1Same(q, tg[i]) && !tg.some((t, j) => j !== i && q.k !== 'player' && e1Same(t, q))); if (!cs.length) { say(X, 'there is no other legal target for ' + cn(r)); continue; }
      const pol = OXpol(prog, i), good = q => (q.p === c.p ? 1 : -1) * (pol || -1), best = cs.slice().sort((a, b) => good(b) - good(a))[0], leave = must ? [] : ['Leave it'];
      const k = await ask.option(X, c.p, 'the target of ' + cn(r) + ' is ' + tgName(tg[i]) + ': the new one?', [...leave, ...cs.map(tgName)], !must && good(best) <= good(tg[i]) ? 0 : cs.indexOf(best) + leave.length) - leave.length; if (k < 0) continue;
      tg[i] = { ...cs[k] }; done++;
    }
    if (!done) return; if (x.abil) x.abil.tg = tg; else x.tg = tg; say(X, cn(r) + ' now targets ' + tg.filter(Boolean).map(tgName).join(' and ')); targetsChosen(r.p, tg, !x.abil); G.seq++; render();
  };
  EXP.v3No = (src, q, t, ctx) => { const c = COND(t); if (!c) return false; try { return !cond(newX({ ...(ctx || {}), p: q, src, srcUid: src.uid, name: src.card.name, x: 0, tg: [], ...(ctx && ctx.ent != null ? { it: ctx.ent } : {}) }, { T: [] }), c); } catch (e) { return false; } };
  // v3 col: "Choose a color. … gains hexproof from that color. It can't be blocked by creatures of that color this turn." (Skrelv, Defector Mite): in the ability it is given, the colour is the one chosen
  { const f = A.pump; A.pump = (X, n) => f(X, X.col && n.kw && (n.kw.ab || []).some(t => rx('\\b(?:that|the chosen) color\\b').test(t)) ? { ...n, kw: { ...n.kw, ab: n.kw.ab.map(t => t.replace(rx('\\bcreatures of (?:that|the chosen) color\\b', 'g'), String(X.col).toLowerCase() + ' creatures').replace(rx('\\b(?:that|the chosen) color\\b', 'g'), String(X.col).toLowerCase())) } } : n); }
  // "for each of them, create a token that's a copy of it": those tokens enter together
  { const f = A.eachO, cp = n => !!n && (n.a === 'copytok' || n.a === 'tok' || (n.a === 'e1gather' && cp(n.s))); if (f) A.eachO = async (X, n) => { if (V3HOLD || !cp(n.s)) return f(X, n); V3HOLD = true; try { await f(X, n); } finally { V3HOLD = false; } }; }
  // "Choose artifact or enchantment. Destroy all permanents of the chosen type." (Season of Gathering)
  { const f = A.choose, ty = rx('^(?:artifact|creature|enchantment|land|planeswalker|battle)$'); A.choose = async (X, n) => { await f(X, n); if (n.w === 'opt' && X.opt && (n.l || []).every(t => ty.test(t))) X.typ = X.opt; }; }
  EXP.v3Host = (x, p) => e4AuraHost(newX({ p, src: x, srcUid: x.uid, name: x.card.name, x: 0, tg: [] }, { T: [] }), x, p);
  // the opponents hit in the event that set this ability off
  E3P.v3hit = X => { const opp = opponentsOf(X.me), s = srcObj(X), m = faceText(s.card, false).match(rx('one or more (.+?) deal (?:combat )?damage')), f = m && FILT(m[1]), l = e3Of(X, { v: 'dmg' }).filter(e => e.p === X.me && opp.includes(e.tp) && (!f || e3Look(X, e, f))), last = l.filter(e => e.u === (X.it || [])[0]).slice(-1)[0] || l[l.length - 1]; return last ? opp.filter(p => alive(p) && l.some(e => e.bt === last.bt && e.tp === p)) : X.thatP != null ? [X.thatP] : []; };
  // "each opponent … that opponent": the one whose turn it is in the row, not the player the ability was set off by
  for (const k of ['by', 'eachP']) { const f = A[k]; A[k] = async (X, n) => { if (!n.p || !['opps', 'all', 'others'].includes(n.p.p)) return f.call(A, X, n); const w = X.v3E; X.v3E = 1; try { return await f.call(A, X, n); } finally { X.v3E = w; } }; }
