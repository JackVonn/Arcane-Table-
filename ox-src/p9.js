
  /* ----- targets: what may be chosen, and whose side a bot takes ----- */
  const tX = (me, src, sp, x) => { const c = sp && sp.oxc || {}, X = newX({ p: me, src: src || null, srcUid: src ? src.uid : -1, name: src && src.card ? src.card.name : '', x: 0, hitP: c.hitP, spell: c.spell, it: c.it, lk: c.lk, oxf: c.oxf, tg: [] }, { T: [] }); X.x = x != null ? x : OX_TX != null ? OX_TX : src && src.xv != null ? src.xv : null; return X; };
  const cands = (sp, me, src) => {
    const o = sp.ox, out = [], X = tX(me, src, sp), srcUid = src ? src.uid : -1;
    const seat = opp => G.players.forEach((pl, i) => { if (pl.lost || (opp && i === me) || (o.other && i === me && !opp) || playerShield(i, me, src)) return; if (o.if) { X.thatP = i; if (!cond(X, o.if)) return; } out.push({ k: 'player', p: i }); });
    if (o.seat) { const q = seatsOf(X, o.seat.p)[o.seat.k]; if (q == null) return out; X.thatP = q; }
    if (o.pl) { seat(o.opp); return out; }
    if (o.any) seat(false); if (o.orP) seat(o.orP === 'opponent');
    const l = o.any ? everyone('battlefield').filter(r => isCreature(r.x) || typeIs(typeOf(r.x), 'planeswalker') || typeIs(typeOf(r.x), 'battle')) : pool(X, o.f, 'battlefield');
    for (const r of l) {
      if (o.other && r.uid === srcUid) continue; if (r.x.emblem) continue;
      if (r.zone === 'stack') { if (r.uid !== srcUid) out.push({ k: 'spell', uid: r.uid, p: r.p }); continue; }
      if (r.zone !== 'battlefield') { if (r.uid !== srcUid || !src || r.zone !== 'stack') out.push({ k: 'card', uid: r.uid, p: r.p, z: r.zone }); continue; }
      if (candidates({ types: ['permanent'], non: [], adj: [], groups: [['permanent']], adjAny: [], ctrl: '', withs: '', oxSet: [r.uid] }, me, src).length) out.push({ k: 'perm', uid: r.uid, p: r.p });
    }
    return out;
  };
  const together = (prog, i, out, c, me, src) => {              // "two target creatures controlled by different players", "…that share a creature type"
    const sp = prog.T[i]; if (c.k === 'player' && sp.ox && out.some((t, j) => t && t.k === 'player' && t.p === c.p && prog.T[j].ox === sp.ox)) return false;      // "two target players": two different ones
    const L = sp.ox && sp.ox.f ? limits(sp.ox.f) : null; if (!L) return true;
    const X = tX(me, src, sp), g = out.filter((t, j) => t && t.uid != null && prog.T[j].ox && prog.T[j].ox.f === sp.ox.f).concat([c]).map(t => ref(t.uid)).filter(Boolean);
    return (!L.t || L.t.op === '>=' || OPS[L.t.op](g.reduce((a, r) => a + statOf(X, r, L.t.st), 0), num(X, L.t.n))) && limOK(X, { d: L.d, s: L.s })(g);
  };
  const GOODOP = ['pump', 'ctr', 'untap', 'regen', 'flicker', 'populate', 'attach'], pol1 = (n, i) => {      // 1 = something good happens to target i, -1 = something bad
    const mine = o => o && ((o.q === 'target' || o.p === 'target') && i >= o.ti && i < o.ti + o.tn), deep = o => o && typeof o === 'object' && (mine(o) || Object.values(o).some(v => v && typeof v === 'object' && deep(v)));
    if (!n || typeof n !== 'object') return 0; if (Array.isArray(n)) { for (const q of n) { const r = pol1(q, i); if (r) return r; } return 0; }
    if (n.a === 'eng') return i >= n.off && i < n.off + n.prog.T.length ? tgPolarity(n.prog, i - n.off) : 0;
    const good = v => { switch (n.a) {
      case 'engO': { const s = n.prog.steps[0]; return s.op === 'pump' ? (String(s.a)[0] === '-' && String(s.a) !== '-0' || String(s.b)[0] === '-' && String(s.b) !== '-0' ? -1 : 1) : s.op === 'ctr' ? (s.kind === '-1/-1' || s.kind === 'stun' ? -1 : 1) : GOODOP.includes(s.op) ? 1 : -1; }
      case 'pump': return n.m && n.m.some(q => (typeof q === 'number' ? q < 0 : q.q === 'neg')) ? -1 : 1;
      case 'ctr': return n.k.some(k => k.kind === '-1/-1' || k.kind === 'stun') ? -1 : 1;
      case 'dmg': case 'exile': case 'counter': case 'control': case 'loseKw': case 'mill': case 'discard': case 'sac': case 'lose': case 'ctrOff': case 'opO': return -1;
      case 'move': return n.to.z === 'battlefield' ? 1 : n.to.z === 'hand' && n.o.f && n.o.f.z === 'graveyard' ? 1 : -1;
      case 'copytok': case 'become': case 'copy': case 'cast': case 'draw': case 'plKw': case 'xturn': return 1; case 'life': return n.sg; default: return 0; } };
    if (n.a === 'by' && mine(n.p)) { const s = n.s && n.s.a === 'as' ? n.s.s : n.s, r = s ? pol2(s) : 0; return r || 1; }
    if (n.a === 'dmg') { if (n.to.some(t => mine(t.ob) || mine(t.pl)) || (n.more || []).some(q => q.to.some(t => mine(t.ob) || mine(t.pl)))) return -1; return n.s && mine(n.s) ? 1 : deep(n) ? 1 : 0; }
    if (n.a === 'fight') return mine(n.s) ? (n.s.hi > 1 ? 1 : 1) : mine(n.b) ? -1 : 0;
    if (n.a && ['s', 'o', 'who', 'p', 'of', 'to'].some(k => mine(n[k]) || (n[k] && n[k].q === 'list' && n[k].list.some(mine)))) { if (n.a === 'attach' && mine(n.to)) return 1; const g = good(); if (g) return g; }
    for (const k in n) if (k !== 'prog' && k !== 'st' && n[k] && typeof n[k] === 'object') { const r = pol1(n[k], i); if (r) return r; }
    return 0;
  };
  const pol2 = s => (['discard', 'sac', 'mill', 'lose', 'exile', 'chooseO', 'reveal'].includes(s.a) || (s.a === 'life' && s.sg < 0) ? -1 : s.a === 'seq' ? pol2(s.l[0]) : 1);

  /* ----- what lasts: "for as long as…", "until your next turn", "at the beginning of the next…" ----- */
  const tick = () => {                                         // called whenever the state of the game is looked at
    for (const pl of G.players) for (const x of pl.z.battlefield.slice()) {
      if (x.oxW) { const keep = x.oxW.filter(e => holds(e)); if (keep.length !== x.oxW.length) { const gone = x.oxW.filter(e => !keep.includes(e)); for (const e of gone) if (x.bonP) { x.bonP = [x.bonP[0] - e.a, x.bonP[1] - e.b]; if (!x.bonP[0] && !x.bonP[1]) delete x.bonP; } if (keep.length) x.oxW = keep; else delete x.oxW; } }
      if (x.oxCtl && !holds(x.oxCtl)) { const to = x.oxCtl.to; delete x.oxCtl; if (G.players[to] && alive(to)) { log(x.card.name + ' goes back to ' + nm(to), 't'); moveInst(x.uid, to, 'battlefield'); } }
    }
  };
  const holds = e => { const f = findInst(e.src); if (e.d === 'eot' || e.d === 'next') return true; if (!f || f.zone !== 'battlefield') return false; if (e.d === 'srcTap') return !!f.x.tapped; if (e.p != null && f.p !== e.p) return false; return true; };
  const cleanup = () => {                                      // "this turn" is over
    for (const pl of G.players) { pl.z.battlefield = pl.z.battlefield.filter(x => !(x.oxTill && x.oxTill.d === 'eot')); }
  };
  const turnBegins = () => {
    const p = G.active; for (const pl of G.players) { pl.z.battlefield = pl.z.battlefield.filter(x => !(x.oxTill && x.oxTill.d !== 'eot' && x.oxTill.p === p && x.oxTill.k !== turnKey())); for (const x of pl.z.battlefield) if (x.oxAb) { for (const e of x.oxAb.filter(e => e.p === p)) for (const t of e.ab) { const i = (x.abP || []).indexOf(t); if (i >= 0) x.abP.splice(i, 1); } if (x.abP && !x.abP.length) delete x.abP; x.oxAb = x.oxAb.filter(e => e.p !== p); if (!x.oxAb.length) delete x.oxAb; } }
  };
  const KIND = at => (rx('end of combat').test(at) ? 'eoc' : rx('end step|end of turn|cleanup').test(at) ? 'endMine' : rx('draw step').test(at) ? 'drawMine' : rx('main phase').test(at) ? 'mainMine' : rx('combat').test(at) ? 'combatMine' : 'upkeepMine');
  const moment = kind => {
    const l = G.delayed || []; if (!l.some(d => d.k === 'ox')) return;
    const due = l.filter(d => d.k === 'ox' && (KIND(d.at) === kind || (KIND(d.at) === 'mainMine' && kind === 'main2Mine')) && (d.on == null || d.on === G.active) && !(rx("next turn's").test(d.at) && d.t === turnKey())); if (!due.length) return;
    G.delayed = l.filter(d => !due.includes(d));
    for (const d of due) { if (!alive(d.p)) continue; const f = findInst(d.src), s = f ? f.x : { uid: d.src != null ? d.src : -1, card: { id: 'ox', name: d.name } }; pushAbility(s, d.p, d.text, { kind: 'trig', ctx: { oxf: d.fr } }); }
  };
  const sacs = (x0, xs) => { x0.oxSac = xs.slice(0, 12).map(y => { const f = findInst(y.uid); return f ? { u: y.uid, s: snapOf(f) } : null; }).filter(Boolean); };
  TEST.A = A; return { ...EXP, statics, lineSt, stX, stLine, TEST, sacs, parse, exec, cands, together, pol: (prog, i) => pol1(prog.steps[0].l, i), tick, cleanup, turnBegins, moment, newX, fit, seatsOf, refsOf, num, cond, pool, objs, NP, PP, QTY, COND, FILT, SEQ, DUR, DEST, TEXTN, VP, SV, DELEG };
})();
let OX_TX = null, OX_ON = false;                             // the X a target was chosen for; whether the reader below is asking the reader above
// The whole effect once more, for texts the reader above left a part of undone. Same shape as effectProgram's answer.
function oxProgram(text) {
  if (OX_ON) return null; let r = null; OX_ON = true;
  try { r = OX.parse(String(text || '')); } catch (e) { r = null; console.error('OX', text, e); } finally { OX_ON = false; }
  return r && r.l ? { T: r.T, steps: [{ op: 'ox', l: r.l, may: false, cond: '', text: String(text) }], manual: [], ox: true } : null;
}
