/* ---------- What the wordings in ext/e3 need of the page ---------- */
const E3_LV = ['e3In', 'e3Act', 'e3Tr', 'e3B', 'e3Had', 'e3mk', 'e3sv', 'e3ST', 'e3Ph'];      // forgotten when a permanent leaves the battlefield
const e3Ev = (...a) => { if (G && G.rules) OX.e3Ev(...a); };
// an ability a permanent was given ("When this creature dies, draw a card" until end of turn) still triggers as it leaves
let e3Gone = null;
{ const f0 = leaveBattlefield; leaveBattlefield = function (x, stays, ...r) { if (!stays) { const own = G && G.rules && !x.abil && !x.faceDown && givenTo(x) ? new Set(trigLines(x.card)) : null; e3Gone = own ? { uid: x.uid, l: linesOf(x).filter(t => !own.has(t)) } : null; } return f0(x, stays, ...r); }; }
{ const f0 = linesOf; linesOf = function (y, ...r) { const l = f0(y, ...r); if (!e3Gone || !y || y.uid !== e3Gone.uid || !LEAVING || LEAVING.uid !== y.uid) return l; const more = e3Gone.l.filter(t => !l.includes(t)); return more.length ? [...l, ...more] : l; }; }
