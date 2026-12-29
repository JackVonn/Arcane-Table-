
  /* ---------- More things to do ---------- */
  XT = (h, s) => tryRules(h, s);
  Object.assign(A, {
    async shufS(X) { for (const p of X.mustShuffle || seatsOf(X, { p: 'last' })) { shuffle(G.players[p].z.library); say(X, nm(p) + ' shuffles their library'); } X.mustShuffle = []; },
    async engT(X, n) { const p = engC(n.sent.replace(rx('\\bX\\b', 'g'), String(Math.max(0, X.x)))); if (!p) return; if (n.o) await A.engO(X, { o: n.o, prog: p }); else await A.eng(X, { prog: p, off: 0 }); },
    async dieEx(X, n) { const l = refsOf(X, n.o).filter(onBF); for (const r of l) r.x.dieExile = turnKey(); if (l.length) say(X, 'if ' + l.map(cn).join(', ') + ' would die this turn, it is exiled instead'); },
    async flagO(X, n) { const v = n.v === 'turn' ? turnKey() : n.v; for (const r of refsOf(X, n.o)) { if (n.k === 'plotted' && r.zone !== 'exile') continue; r.x[n.k === 'exLeave' ? 'exLv' : n.k] = v; say(X, cn(r) + (n.k === 'plotted' ? ' is plotted: it can be cast on a later turn without paying its mana cost' : n.k === 'exLeave' ? ' is exiled if it would leave the battlefield' : '')); } },
    async flagP(X, n) { G.players[X.by][n.k] = n.v === 'turn' ? turnKey() : n.v; if (n.k === 'noLandT') say(X, nm(X.by) + " can't play lands this turn"); },
    async suspend(X, n) { const l = refsOf(X, n.o).filter(r => r.zone === 'exile' && !typeIs(String(r.x.card.type || ''), 'land')); for (const r of l) { if (!(r.x.counters || {}).time) continue; r.x.susp = true; say(X, cn(r) + ' is suspended with ' + r.x.counters.time + ' time counter' + (r.x.counters.time > 1 ? 's' : '')); } X.did = l.length > 0; },
    async skipSt(X, n) { if (!n.st) return; const pl = G.players[X.by], k = Math.max(0, num(X, n.n)); pl.skipSt = { ...(pl.skipSt || {}), [n.st]: ((pl.skipSt || {})[n.st] || 0) + k }; say(X, pl.name + ' skips their next ' + (k > 1 ? k + ' ' : '') + (n.st === 'combat' ? 'combat phase' : n.st + ' step') + (k > 1 ? 's' : '')); },
    async clash(X) { const r = await eng1(X, { op: 'clash', gateSet: true }); X.flips = [!!r.out.gate]; X.did = !!r.out.gate; },
    async venture(X, n) { await venture(X.by, !!n.under, X.c.name); },
    async pickPile(X) { const P = X.piles || []; if (!P.length) return; const lab = P.map((us, i) => 'Pile ' + (i + 1) + ': ' + (us.map(u => { const r = ref(u); return r ? (r.x.hidBy != null ? 'a face-down card' : cn(r)) : '?'; }).join(', ') || 'empty')), v = us => us.reduce((a, u) => { const r = ref(u); return a + (r ? worth(r) : 0); }, 0); X.pileC = await ask.option(X, X.by, 'choose a pile', lab, P.map((us, i) => [v(us), i]).sort((a, b) => (X.by === X.me ? b[0] - a[0] : a[0] - b[0]))[0][1]); say(X, nm(X.by) + ' chooses ' + lab[X.pileC]); mention(X, P[X.pileC]); },
    // "choose one or more —" in the middle of an effect: the modes are chosen now, and their targets with them
    async modes(X, n) {
      const by = (await resolveSeats(X, n.who))[0]; if (by == null) return; const l = n.l.map((m, i) => ({ ...m, i })), out = []; if (n.alt2 && cond(X, n.alt2.c)) n = { ...n, lo: n.alt2.lo, hi: n.alt2.hi }; let left = n.paw != null ? num(X, n.paw) : 0;
      const doable = m => { const p = effectProgram(m.t); return p.T.every(sp => sp.opt || candidates(sp, X.me, srcObj(X)).length); }, lab = m => (m.cost ? '{P}'.repeat(m.cost) + ' — ' : '') + nameText(X, m.t);
      for (let k = 0; k < 20 && (n.paw != null ? left > 0 : out.length < n.hi); k++) {
        const c = l.filter(m => (n.rep || !out.includes(m)) && (n.paw == null || m.cost <= left) && doable(m)); if (!c.length) break; const can0 = n.paw != null || out.length >= n.lo;
        let i; if (n.rand) i = Math.floor(Math.random() * c.length); else i = await ask.option(X, by, 'choose ' + (n.paw != null ? 'modes (' + left + ' left)' : 'one'), [...c.map(lab), ...(can0 ? ['No more'] : [])], 0);
        if (i >= c.length) break; out.push(c[i]); if (n.paw != null) left -= c[i].cost;
      }
      for (const m of n.rep ? out.slice().sort((a, b) => a.i - b.i) : out.sort((a, b) => a.i - b.i)) await runText(X, m.t);
      X.did = out.length > 0;
    },
    async runT(X, n) { await runText(X, n.t); },
  });
  // a text of its own, carried out at once: its targets are chosen now
  const runText = async (X, t) => {
    const s = srcObj(X), prog = oxProgram(t) || effectProgram(t); let tg = [];
    if (prog.T.length) { const T = prog.T.map(sp => (sp.ox ? { ...sp, oxc: { hitP: X.thatP, it: X.it[0], oxf: save(X) } } : sp)); const w = OX_TX; tg = await chooseTargets({ ...prog, T }, X.me, s, X.c.name, 0, { x: X.x }); OX_TX = w; if (tg === null) { say(X, 'no legal target for: ' + nameText(X, t)); return; } }
    await runProgram0(prog, { ...X.c, p: X.me, tg, x: X.x, hitP: X.thatP, it: X.it.length === 1 ? X.it[0] : null, oxf: save(X), oxOut: {} });
  };
  { const roll0 = A.roll; A.roll = async (X, n) => { await roll0(X, n); if (n.add != null) say(X, 'the total is ' + X.roll); }; }
