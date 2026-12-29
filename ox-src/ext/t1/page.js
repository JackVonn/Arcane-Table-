
/* ---------- What triggers wait for: the page tells OX.emit what happens (see "What a trigger waits for has happened" in the reader) ---------- */
let OXPLAY = null, OXPLAYED = null, OXFROM = null, OXATK = null, OXUNT = null, OXTRIG = null;      // the land being played and from where; the card that is entering and from where
function oxEv(ev, d) { if (G && G.rules && !DEALING) OX.emit(ev, d); }
const oxRef = (x, p, zone) => ({ uid: x.uid, x, p, zone: zone || 'battlefield' });
const oxAt = u => { const f = u == null ? null : findInst(u); return f ? { uid: u, x: f.x, p: f.p, zone: f.zone } : null; };
const oxTargets = tg => (Array.isArray(tg) ? tg : []).filter(Boolean).map(t => (t.k === 'player' ? { pl: t.p } : { ob: oxAt(t.uid) })).filter(t => t.pl != null || t.ob);
// watched = the page's own code knows the wording, or the reader can take the condition apart and the page tells it when it happens
function trigWatched(line) { return trigWatched0(line) || !!OX.trigMine(line); }
// an ability is activated: a = what abilitiesOf() says of it, tg = its targets, sk = the ability on the stack
function oxActivated(x, p, a, tg, sk, mana) {
  const co = a.co || a.cost || {}, own = findInst(x.uid);
  oxEv('activate', { p, r: { uid: x.uid, x, p, zone: own ? own.zone : 'battlefield' }, kind: a.kind === 'act' || !a.kind ? '' : a.kind, tap: !!co.tap, cost: String(co.mana || ''), mana: !!(mana || a.mana), tg: oxTargets(tg), sk: sk ? sk.uid : null });
}
// damage that has been dealt: to = { pl: seat } or { ob: reference }
function oxHurt(src, sp, to, n, combat, xs) { if (n > 0) { const f = src && src.uid != null ? findInst(src.uid) : null; oxEv('damage', { r: src && src.card ? { uid: src.uid, x: src, p: sp != null ? sp : f ? f.p : src.owner, zone: f ? f.zone : 'battlefield' } : null, tgt: to, n, cmb: combat ? 1 : 0, xs: xs || 0, p: to.pl != null ? to.pl : null }); } }
// short names of legends that are not the beginning of the name: "Captain Kirk" on Captain James T. Kirk, "Dr. McCoy", "Éomer", "Shang-Chi"
function oxNick(l, short) {
  const w = short.split(' '), last = w[w.length - 1], cap = /^[^a-z\s"(]/, l2 = [];
  if (w.length > 2 && cap.test(last) && /^(?:Captain|Commander|Lieutenant|Ensign|Doctor|Dr\.|Admiral|Agent|General|Major|Colonel|Sergeant|Professor|Mr\.|Mrs\.|Ms\.)$/.test(w[0])) l2.push(w[0] + ' ' + last);
  if (w.length > 1 && /^[^\x00-\x7f]/.test(w[0])) l2.push(w[0]);
  if (/^[A-Z][a-z]+-[A-Z][a-z]+$/.test(w[0]) && w.length > 1) l2.push(w[0]);
  for (const n of l2) if (l.includes(n)) l = l.split(n).join('~');
  return l;
}

// a keyword action: k = its name, p = the player, xs = the things that did it or had it done to them ({ x, p } or found by their uid), y = the other thing
function oxKw(k, p, xs, y, more) {
  if (!G || !G.rules) return;
  const rf = f => (f && f.x ? oxRef(f.x, f.p, f.zone) : f && f.uid != null ? oxAt(f.uid) : null), l = (xs || []).map(rf).filter(Boolean);
  oxEv('kw', { k, p, ...(l.length ? { r: l[0], l } : {}), r2: y ? rf(y) : null, ...(more || {}) });
}
// a library is shuffled
function oxShuffled(a) { if (!G || !G.rules || !G.players || DEALING) return; const p = G.players.findIndex(q => q.z && q.z.library === a); if (p >= 0) oxEv('shuffle', { p }); }
// dice rolled together: l = their results, d = the number of sides
function oxRolled(p, l, d) { const pl = G.players[p]; if (pl && l.length) oxEv('roll', { p, l: l.map(v => ({ v, d })), nth: Math.max(1, turnList(pl, 'rollT').length - l.length + 1) }); }
// what an ability made from a keyword has just done: the counter of evolve, training and mentor, the sacrifice of exploit
function oxOfKeyword(kind, x, p) {
  const c = OX.T1.cause; if (!c || !c.ab || !c.txt) return; const s = findInst(c.u), sx = s ? s.x : null, t = c.txt;
  if (kind === 'ctr') {
    if (sx && sx.uid === x.uid && t.startsWith("if that creature's power is greater than ~'s power or")) oxKw('evolve', p, [s]);
    else if (sx && sx.uid === x.uid && t.startsWith('if another attacking creature has greater power, put a +1/+1')) oxKw('train', p, [s]);
    else if (sx && t.startsWith('put a +1/+1 counter on target attacking creature with lesser power')) oxKw('mentor', c.p, [s], { uid: x.uid });
  } else if (kind === 'sac' && sx && t.startsWith('you may sacrifice a creature') && hasKwLine(sx.base || sx.card, 'exploit')) oxKw('exploit', c.p, [s], { uid: x.uid });
}
// the lines of a card without those that the trigger reader carries out
function oxOld(l) { return l.some(t => OX.trigTaken(t)) ? l.filter(t => !OX.trigTaken(t)) : l; }
