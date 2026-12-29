// tiny edits of the core reader: [file, old, new]
module.exports = [
  // "defending player" of a spell: everybody who is being attacked (an empty "it" used to mean the first seat)
  ['p5', "X.it.length && ref(X.it[0]) && ref(X.it[0]).x.atkP; l = a != null ? [a] : opponentsOf(X.me).filter(alive).slice(0, 1); break; }", "X.it.length && ref(X.it[0]) ? ref(X.it[0]).x.atkP : null; l = a != null ? [a] : e2defs(X.me); break; }"],
  // a creature that left while an effect of the older reader ran: its size and counters as it last was, not 0/0
  ['p6', "z: e.from, pw: 0, th: 0, mv: (e.card || {}).cmc || 0, ctr: {},", "z: e.from, pw: e2lk(e.uid, 'pw'), th: e2lk(e.uid, 'th'), mv: (e.card || {}).cmc || 0, ctr: e2lk(e.uid, 'ct'),"],
  // a line that orders something is not a rule that stays: "gain control of …", "draw a card and …"
  ['p4', "|until your next turn)$')); if (!m) return null;", "|until your next turn)$')); if (!m || rx('^(?:draw|gain|put|add|destroy|exile|return|create|sacrifice|discard|tap|untap|search|reveal|look|mill|choose|deal|cast|pay|remove|attach|shuffle|copy|exchange|turn) ').test(m[1])) return null;"],
  // a cost with a choice can be paid when one of the choices can; nobody discards from an empty hand
  ['p6', "if (n.a === 'as') return canDo(X, n.s);", "if (n.a === 'as') return canDo(X, n.s); if (n.a === 'e2or') return n.l.some(q => canDo(X, q)); if (n.a === 'eng' && n.prog && n.prog.steps.length === 1 && n.prog.steps[0].op === 'discard' && (n.prog.steps[0].who || {}).w === 'you') return pl.z.hand.length > 0;"],
  ['p4', "const top = []; let ok", "if (E2TXT) text = E2TXT(text); const top = []; let ok"],
  // the whole text of an effect is looked at before it is cut into lines
  ['p4', "line = line.replace(rx('\\\\s*\\\\([^()\"]*\\\\)', 'g'), '').trim(); if (!line) continue;", "line = line.replace(rx('\\\\s*\\\\([^()\"]*\\\\)', 'g'), '').trim(); if (!line) continue; if (E2ROW) line = E2ROW(line);"],
  // the counters it had as it left are kept with the trigger (the card itself has forgotten them by then)
  ['p5', "    { const s = c.src && c.src.oxSac; if (Array.isArray(s) && s.length)", "    if (c.lk && c.lk.ctr && X.snap[c.lk.uid]) X.snap[c.lk.uid].ctr = { ...c.lk.ctr };\n    { const s = c.src && c.src.oxSac; if (Array.isArray(s) && s.length)"],
  // "put into a graveyard this turn", "from the battlefield this turn"
  ['p5', "        case 'atkT': v = x.attackedT === turnKey()", "        case 'gyT': v = x.e2gy ? x.e2gy.k === turnKey() : x.gyT === turnKey(); break; case 'gyBfT': v = x.e2gy ? x.e2gy.k === turnKey() && x.e2gy.b === 1 : x.gyT === turnKey() && x.gyBf === 1; break;\n        case 'atkT': v = x.attackedT === turnKey()"],
  // sentences that finish the one before: "If damage is prevented this way, …"
  ['p4', "const post = (pv, r, setPv) => { if (r.k === 'np')", "const post = (pv, r, setPv) => { if (r.k === 'e2') return e2post(pv, r, setPv); if (r.k === 'np')"],
  // "When you do, …": the text may be one that only this reader knows
  ['p4', "if (pv && (m = s.match(rx(\"^when you (?:do|pay this cost one or more times), (.+)$|", "if (pv && (m = s.match(rx(\"^when (?:you|that player|they|a player) (?:do|does|pay this cost one or more times), (.+)$\"))) && !effReads(m[1]) && (m = e2reads(m[1]))) { const w = { a: 'when', t: m }; if (pv.a === 'may' || pv.a === 'try') pv.then = pv.then ? seq(pv.then, w) : w; else setPv({ a: 'try', s: pv, then: w }); continue; }\n        if (pv && (m = s.match(rx(\"^when you (?:do|pay this cost one or more times), (.+)$|"],
  // whose side a bot takes with the targets of the actions added here
  ['p9', "    if (n.a === 'eng') return i >= n.off", "    if (n.pol2) { const r = e2pol(n, i); if (r) return r; }\n    if (n.a === 'eng') return i >= n.off"],
  ['p9', "  const tick = () => { ", "  const tick = () => { e2tick(); "],
  // blocked and unblocked attackers, as the rules count them (blocked stays blocked when the blocker is gone)
  ['p5', "      case 'legendary': case 'basic': case 'snow': v = typeIs(ty, q.v); break;", "      case 'legendary': case 'basic': case 'snow': v = typeIs(ty, q.v); break;\n      case 'unblocked': v = x.atkP != null && (!!x.unbl || e2unb(x)); break; case 'blocked': v = x.atkP != null && (isBlocked(x.uid) || G.players.some(pl => pl.z.battlefield.some(y => blocksOf(y).includes(x.uid)))); break;"],
  // more kinds of "it", amounts and conditions, carried out in e2/runtime.js
  ['p5', "      case 'self': return R([src]);", "      case 'self': return R([src]);\n      case 'e2': return e2refs(X, o, R);\n      case 'it': if (X.e2none && !X.it.length && !X.those.length) return R([]);"],
  ['p5', "      case 'x': return X.x; case 'that': return X.n; case 'mul':", "      case 'e2': return e2num(X, q, r);\n      case 'x': return X.x; case 'that': return X.n; case 'mul':"],
  ['p5', "      case 'did': return X.did; case 'didnt': return !X.did;", "      case 'e2': return inv(e2cond(X, c));\n      case 'did': return X.did; case 'didnt': return !X.did;"],
  ['p5', "    switch (m.m) {\n      case 'ctrl': v = seatsOf(X, m.w)", "    switch (m.m) {\n      case 'e2': v = e2mod(X, m, r); break;\n      case 'ctrl': v = seatsOf(X, m.w)"],
  ['p5', "      case 'you': l = [X.me]; break;", "      case 'e2': l = e2seats(X, p); break;\n      case 'you': l = [X.me]; break;"],
  // sentences that go on speaking about what a waiting trigger did
  ['p4', "const pr = PAIR(s, s2); if (pr)", "if (pv && (e2tail(pv, s) || e2more(pv, s, setPv, out, top))) continue; const pr = PAIR(s, s2); if (pr)"],
  ['p4', "const ss = splitSents(line);", "const ss = splitSents(e2line(line));"],
  // the list of modes must be a new one each time ("choose up to five {P} worth of modes" is said by several cards)
  ['p4', "{ md.l.push({ t, cost:", "{ const mo = md.e2o ? md : (top[top.length - 1] = { ...clone(md), e2o: 1 }); mo.l.push({ t, cost:"],
  // "any target that isn't a Dinosaur", "any target that was dealt damage this turn"
  ['p4', "const add = (n, spec) => {\n", "const add = (n, spec) => {\n      if (n.xf || n.xm) spec.ox = { ...spec.ox, xf: n.xf, xm: n.xm };\n"],
  ['p9', "if (o.any) seat(false);", "if (o.any) seat(false); if (o.xm) out.splice(0, out.length, ...out.filter(c => e2evs('dmg').some(e => e.tu == null && e.tp === c.p)));"],
  ['p9', "      if (o.other && r.uid === srcUid) continue; if (r.x.emblem) continue;", "      if (o.other && r.uid === srcUid) continue; if (r.x.emblem) continue; if (o.xf && fit(X, o.xf, r)) continue; if (o.xm && !e2evs('dmg').some(e => e.tu === r.uid)) continue;"],
  // "hexproof from that color": the colour chosen
  ['p6', "kw = kw.map(k => (rx('^protection from (?:the chosen|that) color$').test(k) && X.col ? 'protection from ' + X.col : k));", "kw = kw.map(k => (rx('^protection from (?:the chosen|that) color$').test(k) && X.col ? 'protection from ' + X.col : k)).map(k => (rx('^hexproof from (?:the chosen|that) color$').test(k) && X.col ? 'hexproof from ' + X.col : k));"],
  // a thing that can't be sacrificed is not among the choices
  ['p5', "if (opt.mine) l = l.filter(r => r.p === X.by); if (opt.only)", "if (opt.mine) l = l.filter(r => r.p === X.by); if (opt.verb === 'sacrifice') l = l.filter(r => !e2f(r.x, 'nosac')); if (opt.only)"],
  // "each opponent loses 4 life unless they discard a card": each of them is asked and pays or loses alone
  ['p4', "    if ((m = s.match(rx('^(.+?),? unless (.+)$')))) { const r =", "    { const q = e2unl(s); if (q) return q; }\n    if ((m = s.match(rx('^(.+?),? unless (.+)$')))) { const r ="],
  // counters removed as a cost ("for each elixir counter removed this way")
  ['p5', "lost: 0, gained: 0, rem: 0, col: null", "lost: 0, gained: 0, rem: null, col: null"],
  ['p5', "case 'rem': return X.rem;", "case 'rem': return X.rem != null ? X.rem : X.x || 0;"],
  // "hexproof from that color until end of turn": the time is not part of the colour
  ['p2', "hexproof from [a-z ]+|ward", "hexproof from (?!.* until )[a-z ]+|ward"],
  // "controlled by different players", "controlled by the same opponent"; "for as long as you control ~ and ~ remains tapped"
  ['p5', "(L.d.of === 'name' ? nameOf(r)", "(L.d.of === 'p' ? 'p' + r.p : L.d.of === 'name' ? nameOf(r)"],
  ['p5', "l.every(r => shareOK(X, L.s.of === 'name'", "l.every(r => L.s.of === 'p' ? r.p === l[0].p : shareOK(X, L.s.of === 'name'"],
  ['p9', "if (e.d === 'srcTap') return !!f.x.tapped;", "if (e.d === 'srcTap') return !!f.x.tapped; if (e.d === 'srcTapC') return !!f.x.tapped && f.p === e.p;"],
  ['p9', "const L = sp.ox && sp.ox.f ? limits(sp.ox.f) : null; if (!L) return true;", "if (sp.ox && sp.ox.f && sp.ox.f.mods.some(m => m.m === 'e2' && m.k === 'shT') && !e2oneOf(prog, i, out, c)) return false; const L = sp.ox && sp.ox.f ? limits(sp.ox.f) : null; if (!L) return true;"],
  // "a creature card put into a graveyard this way"
  ['p5', "const tag = (X, k, us) => { ", "const tag = (X, k, us) => { if (['sacrificed', 'destroyed', 'died', 'discarded', 'milled'].includes(k)) tag(X, 'put into a graveyard', us); "],
  // "at the beginning of each combat this turn"
  ['p9', "const moment = kind => {", "const moment = kind => { if (kind === 'combatMine') for (const w of e2wait('combat')) e2go(w, {});"],
];
