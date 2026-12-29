// The reader's own dice, coins and energy tell what happens, too
module.exports = [
  ['p6', 'X.flips.push(win); if (win) w++;', "X.flips.push(win); oxEv('coin', { p: X.by, win }); if (win) w++;"],
  ['p6', 'r.push(v); noteRoll(X.by, v); }', 'r.push(v); noteRoll(X.by, v); } oxRolled(X.by, r, n.d);'],
  ['p6', "else pl[n.kind] = (pl[n.kind] || 0) + v; say(X,", "else pl[n.kind] = (pl[n.kind] || 0) + v; if (n.kind === 'energy') oxEv('energy', { p: X.by, n: v }); else oxEv('ctr', { p: X.me, tgt: { pl: X.by }, kind: n.kind, n: v, was: 0, now: v }); say(X,"],
  ['p5', 'if (f.x.lkCtr) s.ctr = { ...f.x.lkCtr };', 'if (c.lk.ctr || f.x.lkCtr) s.ctr = { ...(c.lk.ctr || f.x.lkCtr) };'],                  // the counters it had as it left: the card itself forgets them
];
