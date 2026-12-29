// Exact edits of the page: each old text occurs once in it
module.exports = [
 [
  "const g = { players: [], active: 0,",
  "const g = { life0: life, players: [], active: 0,"
 ],
 [
  "function watchDiscard(p, x) {\n",
  "function watchDiscard(p, x) {\n  e4NoteDisc(p);\n"
 ],
 [
  "    if (!pl.z.library.length) break;\n    const x = pl.z.library.shift();",
  "    if (G.rules && !DEALING && pl.e4Draw) { const r = e4DrawInstead(p, left - 1); if (r) { left = r === 'rest' ? 0 : left - 1; if (left) continue; break; } }\n    if (!pl.z.library.length) break;\n    const x = pl.z.library.shift();"
 ],
 [
  "function gyGlobal(x, fromP, fromZone) {\n",
  "function gyGlobal(x, fromP, fromZone) {\n  { const q = e4GyAll(x); if (q) return q; }\n"
 ],
 [
  "  if (x.faceDown) c = base.fd ? base :",
  "  if (x.faceDown) c = x.e4Fd ? e4FdCard(x) : base.fd ? base :"
 ],
 [
  "  if (b.noBlkU && b.noBlkU.t === turnKey()",
  "  if (b.e4NoB === turnKey()) return `${b.card.name} can't block this turn`;\n  if (a.e4NoBlk && a.e4NoBlk.t === turnKey() && a.e4NoBlk.p.includes(bp)) return `${an} can't be blocked by creatures ${G.players[bp].name} controls this turn`;\n  if (b.noBlkU && b.noBlkU.t === turnKey()"
 ],
 [
  "function attackWhyNot(x, p, def) {\n",
  "function attackWhyNot(x, p, def) {\n  { const w = e4DirWhy(p, def); if (w) return w; }\n  if (x.e4NoAtk && x.e4NoAtk.t === turnKey() + '/' + (G.batk || '') && x.e4NoAtk.p.includes(def)) return `it can't attack ${G.players[def].name} this combat`;\n"
 ],
 [
  "  if (typeof nv === 'number' && nv !== v && !lifeQuiet && lifeLocked(pl))",
  "      if (e4NoGain(pl, v, nv)) { log(`${pl.name} can't gain life`, 't'); return; }\n  if (typeof nv === 'number' && nv < v && G && G.rules && pl.e4NoLL === turnKey()) { log(`${pl.name} can't lose life this turn`, 't'); return; }\n  if (typeof nv === 'number' && nv !== v && !lifeQuiet && lifeLocked(pl))"
 ],
 [
  "'mustBlkU', 'noBlkU',",
  "'mustBlkU', 'noBlkU', 'e4NoBlk', 'e4NoAtk', 'e4Fd', 'e4Ab', 'e4NoPh', 'e4Life', 'e4Dealt', 'e4Dt', 'e4Crew', 'e4Borg', 'e4Txt', 'e4Act', 'e4Hits', 'e4NoB',"
 ],
 [
  "  for (const l of trigLines(x.card)) if (!/[.:]/.test(l)) for (const part of l.split(/\\s*[,;]\\s*/)) {\n    let k;",
  "  if (x.e4Loy1) { const k = x.e4Loy1; delete x.e4Loy1; plus('loyalty', k, 'Dark Intimations'); }\n  if (x.e4Sun) { delete x.e4Sun; plus(/\\bCreature\\b/.test((x.card.type || '').split(' // ')[0]) ? '+1/+1' : 'charge', ((ent.cf || {}).cols || []).length, 'sunburst: one for each colour of mana spent on it'); }\n  for (const l of trigLines(x.card)) if (!/[.:]/.test(l)) for (const part of l.split(/\\s*[,;]\\s*/)) {\n    let k;"
 ],
 [
  "  G.phase = 'end'; log('End step', 't');\n",
  "  G.phase = 'end'; log('End step', 't'); G.e4Ends = { k: turnKey(), n: (G.e4Ends && G.e4Ends.k === turnKey() ? G.e4Ends.n : 0) + 1 };\n"
 ],
 [
  "  emptyPools();\n  if (cur === 'upkeep' && G.rules && G.extraUpk",
  "  emptyPools();\n  if (e4Phases(cur)) { render(); return; }\n  if (cur === 'upkeep' && G.rules && G.extraUpk"
 ],
 [
  "    delete G.endGo;\n    // Cleanup step",
  "    delete G.endGo;\n    while (e4MoreEnd()) if (stackItems().length) { G.endGo = true; render(); return; }\n    // Cleanup step"
 ],
 [
  "  if (fromZone === 'battlefield') leaveBattlefield(x, toZone === 'battlefield');\n",
  "  if (fromZone === 'battlefield') leaveBattlefield(x, toZone === 'battlefield');\n  e4Moved(x, fromP, fromZone, toP, toZone);\n"
 ],
 [
  "function watchCycle(x, p, xv) {\n",
  "function watchCycle(x, p, xv) {\n  e4NoteCyc(x, p);\n"
 ],
 [
  "function watchHit(x, p, target, n) {\n",
  "function watchHit(x, p, target, n) {\n  e4NoteHit(x, p, target, n);\n"
 ],
 [
  "  noteDamage(p, target, src, combat);\n  const sub =",
  "  noteDamage(p, target, src, combat); e4NoteSrc(src, target);\n  const sub ="
 ],
 [
  "e.t === turnKey() && e.p === p && fits(e.what))) return true;",
  "e.t === turnKey() && e.p === p && e4Once(e) && fits(e.what))) return true;"
 ],
 [
  "function castLock(p, card, zone) {\n  if (!G.rules) return '';\n",
  "function castLock(p, card, zone) {\n  if (!G.rules) return '';\n  { const w = e4HandLock(p, zone); if (w) return w; }\n"
 ],
 [
  "const back = phz(pl).filter(x => x.phInd == null), out",
  "const back = phz(pl).filter(x => x.phInd == null && x.phSrc == null && !e4PhLocked(x)), out"
 ],
 [
  "  out.forEach(x => phaseOut(x, p, 'phasing'));\n",
  "  out.forEach(x => phaseOut(x, p, 'phasing')); e4PhaseDone(p);\n"
 ],
 [
  "  pl.z.battlefield.splice(i, 1); phz(pl).push(x);\n",
  "  if (e4NoPhase(x)) { log(x.card.name + \" can't phase out\", 't'); return false; }\n  pl.z.battlefield.splice(i, 1); phz(pl).push(x);\n"
 ],
 [
  "function entersWithCounters(x, p) {\n",
  "function entersWithCounters(x, p) {\n  e4Enters(x, p);\n"
 ],
 [
  "  targetsChosen(p, tg, false);\n  if (co.loyalty != null) watchLoyAct(",
  "  targetsChosen(p, tg, false); e4Activated(onStack, x0, p, co.loyalty != null);\n  if (co.loyalty != null) watchLoyAct("
 ],
 [
  "let n = 7, none = !!pl.noMaxHand, set = null;",
  "let n = 7 - (pl.e4Less || 0), none = !!pl.noMaxHand, set = null;"
 ],
 [
  "    if (!trigLines(x.card).some(l => /^if (?:~|this card) is in your opening hand,",
  "    if (await e4Opening(x, seat)) continue;\n    if (!trigLines(x.card).some(l => /^if (?:~|this card) is in your opening hand,"
 ],
 [
  "    x0.crewT = turnKey();\n",
  "    x0.crewT = turnKey(); x0.e4Crew = { k: turnKey(), us: crew.map(y => y.uid) };\n"
 ],
 [
  "if (sf) pushAbility(sf.x, d.p, d.text, { ctx: {}, kind: 'trig' });",
  "if (sf) pushAbility(sf.x, d.p, d.text, { ctx: d.e4 ? { ent: x.uid } : {}, kind: 'trig' });"
 ],
 [
  "case 'roll': { const r = 1 + Math.floor(Math.random() * n); rolled = r; noteRoll(c.p, r);",
  "case 'roll': { const r = await e4Roll1(c.p, n); rolled = r; noteRoll(c.p, r); e4Nat(c.p, r, n);"
 ],
 [
  "  if (mine === 'upkeepMine') { hostUpkeep();",
  "  if (mine === 'upkeepMine') { e4GyUpkeep(); hostUpkeep();"
 ],
 [
  "  if (printedKeywords(c).has('flash')) return true;\n",
  "  if (printedKeywords(c).has('flash') || e4Flash(c, p)) return true;\n"
 ],
 [
  "    if (v === 0 && /\\bx can't be 0\\b/i.test(c.text || ''))",
  "    { const w = e4XMax(c, v); if (w) { toast(w, 3200); return; } }\n    if (v === 0 && /\\bx can't be 0\\b/i.test(c.text || ''))"
 ],
 [
  "function abOnlyWhy(ab, x, q) {\n",
  "function abOnlyWhy(ab, x, q) {\n  { const w = e4OnlyWhy(ab, x, q); if (w) return w; }\n"
 ],
 [
  "  if (/\\bonce each turn\\b/i.test(ab.only || '')) { x0.onceT",
  "  e4CountAct(ab, x0);\n  if (/\\bonce each turn\\b/i.test(ab.only || '')) { x0.onceT"
 ],
 [
  "/(?:^|\\n)devoid\\b/i.test(card.text || '') ? new Set() : new Set(",
  "/(?:^|\\n)devoid\\b/i.test(card.text || '') || e4Own(card, 'colorless') ? new Set() : e4Own(card, 'all colors') ? new Set(['W', 'U', 'B', 'R', 'G']) : new Set("
 ],
 [
  "      else finish(away);\n    } else {\n",
  "      else { finish(away); e4Resolved(uid, f.p); }\n    } else {\n"
 ],
 [
  "  G.casts.by[p] = [...earlier, entry];\n",
  "  G.casts.by[p] = [...earlier, entry]; if (!f.x.copy) e4Cast(f.x, p);\n"
 ],
 [
  "  if (!t.card && t.protE) {",
  "  { const q = e4Prevent(t, n, name, src, combat); if (q != null) return q; }\n  if (!t.card && t.protE) {"
 ],
 [
  "const loyInstant = (x, p) => !!(G.rules",
  "const loyInstant = (x, p) => e4LoyOK(x, p) || !!(G.rules"
 ],
 [
  "  if (G.rules && co && co.loyalty != null) { const sun =",
  "  if (G.rules && co && (co.loyalty != null || co.loyX)) { const w = e4NoLoyal(p); if (w) return no(w); }\n  if (G.rules && co && co.loyalty != null) { const sun ="
 ],
 [
  "  const k = overKey(x, how); if (k) c = overCard(c, k);\n  return c;\n",
  "  const k = overKey(x, how); if (k) c = overCard(c, k);\n  return x.e4Txt && how !== 'copy' ? e4TxtCard(c, x.e4Txt) : c;\n"
 ],
 [
  "c.mana) : c.mana); cost.type = c.type;\n",
  "c.mana) : c.mana); cost.type = c.type; if (G.rules && f0.zone === 'exile' && f0.x.mp && f0.x.mp.e4m) cost.generic += f0.x.mp.e4m;\n"
 ],
 [
  "  if (crime) eachLine(",
  "  if (crime && G.players[p]) G.players[p].e4Crime = turnKey();\n  if (crime) eachLine("
 ],
 [
  "(loyalty → ${x.counters.loyalty})`); }\n          else if (!isCreature(x) && x.counters.defense",
  "(loyalty → ${x.counters.loyalty})`); e4NotePw(c.src, x); }\n          else if (!isCreature(x) && x.counters.defense"
 ],
 [
  "combat damage to ${f.x.card.name} (${ck} → ${f.x.counters[ck]})`, 't');\n",
  "combat damage to ${f.x.card.name} (${ck} → ${f.x.counters[ck]})`, 't'); e4NotePw(e.s.x, f.x); e4HitDo(e.s.x, en);\n"
 ],
 [
  "xv = paid && paid.x != null ? Math.max(0, Math.floor(+paid.x) || 0) : null;",
  "xvE = prog.T.some(t => t.needX || t.mvX) && OX.e4TgX ? OX.e4TgX(prog, p, src, paid) : null, xv = xvE != null ? xvE : paid && paid.x != null ? Math.max(0, Math.floor(+paid.x) || 0) : null;"
 ],
 [
  "const c = x.card, back = x.faceDown || hidden;",
  "const c = x.card, back = x.faceDown || hidden || (bp < 0 && x.hidBy != null && e4FdHidden(x));"
 ],
 [
  "  { const w = e4HandLock(p, zone); if (w) return w; }\n",
  "  { const w = e4HandLock(p, zone) || e4CardLock(p, card); if (w) return w; }\n"
 ],
 [
  "    if (cols.length) cf.cols = cols;\n",
  "    if (cols.length) cf.cols = cols; for (const ch of cols) (cf.e4sp = cf.e4sp || {})[ch] = (pool0[ch] || 0) + (made[ch] || 0) - (left[ch] || 0);\n"
 ],
 [
  "okR = e => !!cost.type && spendOK(e.only, cost.type);",
  "okR = e => (e.e4x ? !!cost.xs : (e.e4ab && !cost.type) || (!!cost.type && spendOK(e.only, cost.type)));"
 ],
 [
  "  if (!s.again) watchSearch(p);\n",
  "  if (e4NoSearch(p, name)) return;\n  if (!s.again) watchSearch(p);\n"
 ],
 [
  "return x.e4Txt && how !== 'copy' ? e4TxtCard(c, x.e4Txt) : c;",
  "return e4Last(x, c, how);"
 ],
 [
  "if (G.rules && cloneEnter(x, toP)) bandSync(x);",
  "if (G.rules && (e4MysEnter(x, fromZone) || cloneEnter(x, toP))) bandSync(x);"
 ],
 [
  "  if (G.rules) together(() => [...made, ...also].forEach(t => enterBattlefield(t)));",
  "  if (G.rules && G.e4Mys) [...made, ...also].forEach(t => { if (e4MysEnter(t, 'token')) bandSync(t); });\n  if (G.rules) together(() => [...made, ...also].forEach(t => enterBattlefield(t)));"
 ],
 [
  "if (!f.x.copy) e4Cast(f.x, p);",
  "if (!f.x.copy) { e4Cast(f.x, p); e4Cascade(f.x, p); if (fromZone === 'graveyard') e4Did(p, 'e4GyT', 1); }"
 ],
 [
  "  if (q.protE) return true;",
  "  if (q.protE || e4ProtFrom(i, me, src)) return true;"
 ],
 [
  "  if (x.protT) out.push(...x.protT);",
  "  if (x.protT) out.push(...x.protT); e4ProtPw(x, p, out);"
 ],
 [
  "function dealtDamage(x, p, n) {\n  if (!G.rules || !(n > 0)) return;",
  "function dealtDamage(x, p, n) {\n  if (!G.rules || !(n > 0)) return; e4NoteExc(x, p, n);"
 ],
 [
  "{ x.counters.loyalty = Math.max(0, x.counters.loyalty - n); say(",
  "{ if (n > x.counters.loyalty) e4Excess(f.p); x.counters.loyalty = Math.max(0, x.counters.loyalty - n); say("
 ],
 [
  "            f.x.counters[ck] = Math.max(0, (f.x.counters[ck] || 0) - en);",
  "            if (ck === 'loyalty' && en > (f.x.counters[ck] || 0)) e4Excess(f.p); f.x.counters[ck] = Math.max(0, (f.x.counters[ck] || 0) - en);"
 ],
 [
  "G.phase = 'attack'; log('Combat: declare attackers', 't');",
  "G.phase = 'attack'; e4NewCb(); log('Combat: declare attackers', 't');"
 ],
 [
  "log('Additional combat phase: declare attackers', 't');",
  "e4NewCb(); log('Additional combat phase: declare attackers', 't');"
 ],
 [
  "if (G.rules && f0.zone === 'exile' && f0.x.mp && f0.x.mp.e4m) cost.generic += f0.x.mp.e4m;",
  "if (G.rules && f0.zone === 'exile' && f0.x.mp && f0.x.mp.e4m) cost.generic += f0.x.mp.e4m; if (G.rules && f0.zone === 'exile' && f0.x.mp && f0.x.mp.e4aff) cost.generic = Math.max(0, cost.generic - G.players[f0.p].z.battlefield.filter(y => !y.faceDown && /\\bArtifact\\b/.test(typeOf(y))).length);"
 ],
 [
  "(cf.e4sp = cf.e4sp || {})[ch] = (pool0[ch] || 0) + (made[ch] || 0) - (left[ch] || 0);",
  "(cf.e4sp = cf.e4sp || {})[ch] = (pool0[ch] || 0) + (made[ch] || 0) - (left[ch] || 0); { const sn = G.rules ? e4Snow(pl, plan, pool0, spentMana) : 0; if (sn) cf.e4sn = sn; }"
 ],
 [
  "  return look || play ? { x, play } : null;",
  "  if (e4AperOK(p, x)) look = play = true;\n  return look || play ? { x, play } : null;"
 ],
 [
  "  if (G.rules && f0.zone === 'hand' && pl0.freeHandT",
  "  if (G.rules && f0.zone === 'library' && e4AperOK(f0.p, f0.x) && opt.alt == null && !opt.free && !/\\bLand\\b/.test(type)) opt = { ...opt, alt: '{0}', nocost: true };\n  if (G.rules && f0.zone === 'hand' && pl0.freeHandT"
 ],
 [
  "|one or both|one or more|one|two|three|any number)\\b.*(?:[—-]|\\.)$/i);",
  "|one or both|one or more|one|two|three|any number|(?:four|five|x)(?=\\s*(?:—|\\.)))\\b.*(?:[—-]|\\.)$/i);"
 ],
 [
  "w === 'three' ? [3, 3] : w === 'one or both'",
  "w === 'three' ? [3, 3] : w === 'four' ? [4, 4] : w === 'five' ? [5, 5] : w === 'x' ? [0, 0] : w === 'one or both'"
 ],
 [
  "return { pre, modes: pick && modes.length ? modes : null, pick, repeat,",
  "return { pre, modes: pick && modes.length ? modes : null, pick, pickX: !!pick && !pick[1], repeat,"
 ],
 [
  ", pick = [st.pick[0], both ? Math.max(2, st.pick[1]) : st.pick[1]];",
  ", pick = await e4Pick(c, f0.p, [st.pick[0], both ? Math.max(2, st.pick[1]) : st.pick[1]], st, opt); if (!pick) return;"
 ],
 [
  "    if (bot) return;\n    const v = parseInt(await askText(`${c.name}: what is X?`, '0'), 10);",
  "    if (bot) return;\n    const v = opt.e4x != null ? opt.e4x : parseInt(await askText(`${c.name}: what is X?`, '0'), 10);"
 ],
 [
  "  if (x.e4Loy1) {",
  "  if (x.e4Bt) { const k = x.e4Bt; delete x.e4Bt; if (opponentsOf(p).some(i => G.players[i].dmgT === turnKey())) plus('+1/+1', k, 'bloodthirst: an opponent was dealt damage this turn'); }\n  if (x.e4Loy1) {"
 ],
 [
  "'e4Hits', 'e4NoB',",
  "'e4Hits', 'e4NoB', 'e4Tk', 'e4Xp', 'e4Thaw', 'e4Harn', 'e4Garth', 'e4SecT', 'e4Nms', 'e4Toy', 'e4By', 'e4Cols',"
 ],
 [
  "const s = (st + k) % n; if (!G.players[s].lost && !passed",
  "const s = (G.e4Rev ? st - k + n : st + k) % n; if (!G.players[s].lost && !passed"
 ],
 [
  "do { G.active = (G.active + 1) % n; if (G.active === 0) G.turn++; }",
  "do { G.active = e4NextSeat(n); if (G.active === 0) G.turn++; }"
 ],
 [
  "e4GyUpkeep(); hostUpkeep();",
  "e4GyUpkeep(); e4BreachUpkeep(); hostUpkeep();"
 ],
 [
  ".filter(l => !/^Companion — /.test(l.trim())).map(chap)",
  ".filter(l => !/^Companion — /.test(l.trim())).map(l => l.replace(/^(?:∞|Descend \\d+) — /, '').replace(/^([1-6]) — (?=[A-Z])/, '$1 | ').replace(/, Reveal the creature type you chose:/, ':')).map(chap)"
 ],
 [
  "  if (mana.xs) { if (bot) return false; const v = parseInt(await askText(`${c.name}: what is X?`, '0'), 10);",
  "  if (mana.xs) { if (bot) return false; const v = /\\bX is the number of cards in an opponent's hand\\b/i.test(ab.effect) ? await e4OppHand(c, p) : parseInt(await askText(`${c.name}: what is X?`, '0'), 10);"
 ],
 [
  "let sp = prog.T[i];",
  "let sp = prog.T[i]; if (sp.ox && out.length) sp = OX.e4TgSp(sp, out);"
 ],
 [
  "if (!tm) { if (/can't attack you",
  "if (!tm) { if (!e4LifeTax(t) && /can't attack you"
 ],
 [
  "  if (tax) {\n    const plan = planPayment(",
  "  { const e = e4AtkLife(x, p, seat, pw); if (e.no) { if (!G.players[p].bot) toast(`${x.card.name} can't attack ${G.players[seat].name}: that costs ${e.n} life (${e.by})`, 3800); return; } if (e.n) { G.players[p].life -= e.n; log(`${G.players[p].name} pays ${e.n} life so ${x.card.name} can attack ${G.players[seat].name} (${e.by})`, 't'); } }\n  if (tax) {\n    const plan = planPayment("
 ],
 [
  "    if (f0.zone === 'exile' && f0.x.mp && f0.x.mp.cast) return toast(",
  "    if (G.rules) { const w = e4HandLock(f0.p, f0.zone); if (w) { if (!bot) toast(w, 3400); return; } }\n    if (f0.zone === 'exile' && f0.x.mp && f0.x.mp.cast) return toast("
 ],
 [
  "const lands = [...pl.z.hand, ",
  "const lands = [...(e4HandLock(p, 'hand') ? [] : pl.z.hand), "
 ],
 [
  "return (zone === 'hand' || (zone === 'exile'",
  "return ((zone === 'hand' && !e4HandLock(p, zone)) || (zone === 'exile'"
 ],
 ["pushAbility(y, q, m[3].replace(/\\bthat (much|many)\\b/gi, String(amount)), { ctx: { hitP: p }, kind: 'trig' });\n    }\n  }); });\n}","pushAbility(y, q, e4PerLost(m[3], amount).replace(/\\bthat (much|many)\\b/gi, String(amount)), { ctx: { hitP: p }, kind: 'trig' });\n    }\n  }); });\n}"],
 ["    trig(y, q, m[3], { hitP: ap });\n  });\n}","    trig(y, q, m[3].replace(/\\bthat (much|many)\\b/gi, String(fit.length)), { hitP: ap });\n  });\n}"],
 ["case 'draw': seats(s.who).forEach(i => draw(i, n)); break;","case 'draw': seats(s.who).forEach(i => draw(i, n)); await e4Drawn(); break;"],
 ["WAY = Array.isArray(c.way) ? c.way : []; try { return await runProgram0(prog, c); } finally { EVERY_P = was;","WAY = Array.isArray(c.way) ? c.way : []; const wasS = e4SrcN; e4SrcN = c.src ? c.src.uid : null; try { return await runProgram0(prog, c); } finally { e4SrcN = wasS; EVERY_P = was;"],
 ["  if (!(x.fbT === turnKey() || x.gyT === turnKey() ||","  if (!(e4GyMay(x, p) || x.fbT === turnKey() || x.gyT === turnKey() ||"],
 ["  if (zone === 'graveyard' && /\\bLand\\b/.test(type) && G.rules && gyLands(p)) add.push(","  if (zone === 'graveyard' && G.rules) e4GyItems(x, add);\n  if (zone === 'graveyard' && /\\bLand\\b/.test(type) && G.rules && gyLands(p)) add.push("],
 ["  if (a === 'x:gyc') {\n","  if (a === 'x:e4gy') return e4GyPlay(f);\n  if (a === 'x:gyc') {\n"],
 ["  const gy = pl.z.graveyard.map(x => [x, gyCasts(x, p)])","  const gy = pl.z.graveyard.concat(e4GyOthers(p)).map(x => [x, gyCasts(x, p)])"],
 ["  if (!canControl(f.p)) return notYours(f.p);\n  if (f.zone === 'companion')","  if (G.rules && f.zone === 'graveyard' && e4GyWho(f.x) >= 0 && (!canControl(f.p) || !gyCasts(f.x, f.p).length)) return e4GyPlay(f);\n  if (!canControl(f.p)) return notYours(f.p);\n  if (f.zone === 'companion')"],
 ["(/\\bLand\\b/.test(x.card.type || '') && gyLands(p)));","(/\\bLand\\b/.test(x.card.type || '') && gyLands(p)) || !!e4GyMay(x, p)) || e4GyOthers(p).length > 0;"],
 ["((f0.zone === 'exile' && f0.x.mp && f0.x.mp.any) || anyPwMana(f0.p, c))","((f0.zone === 'exile' && f0.x.mp && f0.x.mp.any) || opt.e4any || anyPwMana(f0.p, c))"],
 ["  const gm = (x.chosen || x.chosenCol || x.chosenMode) ? null","  const gm = (x.chosen || x.chosenCol || x.chosenMode || /enters, choose two colors\\b/i.test(t)) ? null"],
 ["pushAbility(y, q, m[3].replace(/\\bthat (much|many)\\b/gi, String(amount)), { ctx: {}, kind: 'trig' });","pushAbility(y, q, m[3].replace(/\\bthat (much|many)\\b/gi, String(amount)), { ctx: { hitP: p }, kind: 'trig' });"],
 ["function spellProgOf(x) { const st = spellText(x.card), says = [...st.pre, ...(x.modes || []).map(i => st.modes[i])].join('\\n')","function spellProgOf(x) { const st = spellText(x.card), says = e4Says(st, x).join('\\n')"],
 ["const st = spellText(c), says = [...st.pre, ...(x.modes || []).map(i => st.modes[i])].join('\\n')","const st = spellText(c), says = e4Says(st, x).join('\\n')"],
 ["return last ? [last.p] : [];","return last ? [last.p] : w.w === 'ctrl' && !w.that ? e4SrcSeat(c) : [];"],
 ["const pr = effectProgram(s.sub);\n        for (const q of seats(s.who)) {","const pr = e4SubEach(effectProgram(s.sub), s.each, () => cnt(s.each) || 0);\n        for (const q of seats(s.who)) {"],
 ["if (f && f.zone === 'exile') { log(`${f.x.card.name} returns to the battlefield (","if (f && f.zone === 'exile' && !e4HzBack(f, x)) { log(`${f.x.card.name} returns to the battlefield ("],
 ["s hand`); moveInst(x.uid, x.owner, 'exile'); }","s hand`); moveInst(x.uid, x.owner, 'exile'); e4HeldO(c, x.uid); }"],
 ["said.push(`exiled ${names} from hand`);","x0.e4ExC = xs.map(y => y.uid); said.push(`exiled ${names} from hand`);"],
 ["said.push(`exiled ${names} from the graveyard`); }\n    else if (part.k === 'handExile')","x0.e4ExC = xs.map(y => y.uid); said.push(`exiled ${names} from the graveyard`); }\n    else if (part.k === 'handExile')"],
 ["l.push({ ty: typeOf(x), col: [...colorsOf(cardNow(x))].join('') }); }","l.push({ ty: typeOf(x), col: [...colorsOf(cardNow(x))].join(''), ...(x.faceDown ? { fd: 1 } : {}) }); }"],
 ["e4Activated(onStack, x0, p, co.loyalty != null);","e4Activated(onStack, x0, p, co.loyalty != null); if (ab.zone === 'graveyard') e4Did(p, 'e4GyT', 1);"],
 ["  if (G.rules && kind === '+1/+1' && n > 0) x.ctrPutT = ","  if (G.rules && kind === '+1/+1' && n > 0 && isCreature(x) && (by == null ? p : by) === p) e4Did(p, 'e4PutT', n);\n  if (G.rules && kind === '+1/+1' && n > 0) x.ctrPutT = "],
 ["    const at = attackers();\n    for (const a of at) if (a.x.atkPend)","    const at = attackers();\n    for (const a of at) if (!a.x.atkPW) e4Did(a.p, 'e4AtkO', a.x.atkP);\n    for (const a of at) if (a.x.atkPend)"],
 ["  if (modes) f.x.modes = modes;","  if (modes) f.x.modes = modes; if (modes && modes.length && G.rules) e4Did(caster, 'e4DilT', 1);"],
 ["  watchLeaves(x, p, toZone);\n  if (toZone === 'graveyard' && !x.token","  watchLeaves(x, p, toZone); e4LeftT(x);\n  if (toZone === 'graveyard' && !x.token"],
 ["  if (!canControl(p)) return;\n  if (zone === 'companion')","  if (e4SeeFd(items, x, zone, p) || !canControl(p)) return;\n  if (zone === 'companion')"],
 ["      if (prog.T.length && tg.some(Boolean) && prog.T.every((sp, i) => !tg[i] || !tgAlive(tg[i], sp, f.p, x))) log(","      OX_TX = x.xv != null ? x.xv : null;\n      if (prog.T.length && tg.some(Boolean) && prog.T.every((sp, i) => !tg[i] || !tgAlive(tg[i], sp, f.p, x))) log("],
 ["x: a.x || (a.kind === 'trig' && src && src.wasX) || 0 }) : [];","x: a.x || (a.kind === 'trig' && src && src.wasX) || 0, e4c: a.ctx }) : [];"],
 ["  const fromZone = f.zone;\n","  const fromZone = f.zone, e4Ex = !!(G.rules && (f.zone === 'exile' || f.zone === 'graveyard') && f.x.mp && f.x.mp.ex && f.x.mp.p === caster);\n"],
 ["  if (opt.fb) f.x.fb = true;","  if (opt.fb || e4Ex) f.x.fb = true;"],
 ["const kickerCost = c => (","const kickerCost = c => e4AnyTimes(c) || ("],
 ["if (/(?:^|\\n)multikicker /i.test(c.text || '')) {","if (/(?:^|\\n)multikicker /i.test(c.text || '') || e4AnyTimes(c)) {"],
 ["else if (part.k === 'bounce') { for (const y of xs)","else if (part.k === 'bounce') { x0.e4RetC = xs.map(y => y.uid); for (const y of xs)"],
 ["say(`${q.name} sacrifices ${x.card.name}`); watchSac(x, i); toGrave(x); any = true;","say(`${q.name} sacrifices ${x.card.name}`); if (G.rules && s.may && i === c.p && c.src && /(?:^|\\n|, )exploit\\b/i.test(c.src.card.text || '')) c.src.e4Xp = x.uid; watchSac(x, i); toGrave(x); any = true;"],
 ["note += ' (a different cost, chosen by hand)';","note += opt.now ? (String(opt.alt) === String(c.mana || '').split(' // ')[0] ? '' : ' (the cost the effect names)') : ' (a different cost, chosen by hand)';"],
 ["o.uid === c.uid && o.p === c.p && c.k !== 'player'))","o.uid === c.uid && o.p === c.p && (c.k !== 'player' || e4SameT(prog, i, o, out))))"],
 ["case 'flip': { flipWon = Math.random() < 0.5; say(","case 'flip': { flipWon = Math.random() < 0.5; e4Flip = flipWon; say("],
 ["spell: a.ctx.spell, lk: lkClean(a.lk), oxf: a.ctx.oxf }","spell: a.ctx.spell, lk: lkClean(a.lk), oxf: a.ctx.oxf, dmgN: a.ctx.dmgN }"],
 ["oxf: a.ctx ? a.ctx.oxf : null });","oxf: a.ctx ? a.ctx.oxf : null, dmgN: a.ctx ? a.ctx.dmgN : null });"]
];
