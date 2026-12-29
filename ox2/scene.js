// Helpers for scenes with real cards, run inside the page after setup.js. Everything goes through the game's own functions.
module.exports = String.raw`
var S = {};
// S.table({ 0: { battlefield: ['Forest', ['Grizzly Bears', { tapped: true }]], hand: [...], graveyard: [...], library: [...] }, 1: {...} }, { players: 3, bare: true })
//   bare (the default): only what you name, 30 Wastes in each library, 20 mana of each colour in every pool. → S.x('Grizzly Bears') finds it again
S.table = (o = {}, opt = {}) => {
  const F = n => { const c = typeof n === 'string' ? REAL[n] : n; if (!c) throw new Error('no card ' + n); return { ...c, img: '', sm: '', back: '' }; }, N = opt.players || 3;
  G = buildGame(Array.from({ length: N }, (_, i) => ({ name: 'P' + i, bot: false, entries: [{ card: F('Wastes'), n: 40, cmdr: false }] })), 40, false);
  G.rules = true; G.active = 0; G.phase = 'main1'; G.passed = []; ASK = []; LOGS = []; ANSWERS = []; __errs.length = 0; resolving = false; POLNOW = 0;
  G.players.forEach((pl, p) => { for (const z of ['hand', 'library', 'graveyard', 'exile', 'battlefield', 'stack', 'command']) pl.z[z] = []; pl.life = 40; pl.pool = { W: 20, U: 20, B: 20, R: 20, G: 20, C: 20 }; for (let i = 0; i < 30; i++) S.put('Wastes', p, 'library'); });
  for (const p in o) for (const z in o[p]) for (const e of o[p][z].slice().reverse()) { const [n, more] = Array.isArray(e) ? e : [e]; S.put(n, +p, z, more, z === 'library'); if (z !== 'library') { const Z = G.players[p].z[z]; Z.unshift(Z.pop()); } }
  G.seq = (G.seq || 0) + 1; checkState(); return G;
};
// puts a card (name, or a card object) straight into a zone, without anything triggering. A permanent is not summoning sick.
S.put = (n, p = 0, z = 'battlefield', more, top) => { const c = typeof n === 'string' ? REAL[n] : n; if (!c) throw new Error('no card ' + n); const x = inst({ ...c, img: '', sm: '', back: '' }, p); delete x.sick; Object.assign(x, more || {}); if (/Planeswalker/.test(c.type) && z === 'battlefield' && !x.counters) x.counters = { loyalty: +c.loy || 3 }; if (top) G.players[p].z[z].unshift(x); else G.players[p].z[z].push(x); G.seq = (G.seq || 0) + 1; return x; };
S.x = (n, p, z) => { for (const pl of G.players) for (const k in pl.z) for (const x of pl.z[k]) if (!x.abil && x.card.name.startsWith(n) && (p == null || pl === G.players[p]) && (z == null || k === z)) return x; return null; };
S.at = n => { const x = typeof n === 'string' ? S.x(n) : n, f = x && findInst(x.uid); return f ? 'P' + f.p + ' ' + f.zone + (f.zone === 'battlefield' && isCreature(f.x) ? ' ' + pt(f.x, f.p).join('/') : '') + (f.x.tapped ? ' tapped' : '') : 'gone'; };
S.zone = (z, p = 0) => G.players[p].z[z].filter(x => !x.abil).map(x => x.card.name).join(', ');
S.kw = n => { const x = typeof n === 'string' ? S.x(n) : n, f = findInst(x.uid); return [...kws(f.x, f.p)].join(', '); };
S.life = () => G.players.map(p => p.life).join('/');
// Answers: every question the game asks is noted in ASK. S.say('Hill Giant', 'no', 2, 'P1') answers the next ones in order; a question nobody answered gets the usual one
//   (yes / the first option / the first fitting target, a friend for good things and a foe for bad ones).
var ANSWERS = []; S.say = (...l) => { ANSWERS.push(...l); };
{
  const next = () => ANSWERS.length ? ANSWERS.shift() : undefined, strip = x => String(x).replace(/<[^>]*>/g, '');
  const cb = confirmBox, at = askText, po = pickOption, pm = pickMany, pp = pickPlayer, pc = pickCards, pt0 = pickTarget;
  confirmBox = async (t, ...r) => { const a = next(); if (a === undefined) return cb(t, ...r); const v = !(a === false || a === 'no' || a === 0); ASK.push('? ' + t + ' → ' + (v ? 'yes' : 'no')); return v; };
  askText = async (t, d, ...r) => { const a = next(); if (a === undefined) return at(t, d, ...r); ASK.push('text? ' + t + ' → ' + a); return a === null ? null : String(a); };
  pickOption = async (t, l, ...r) => { const a = next(); if (a === undefined) return po(t, l, ...r); const i = a === null ? null : typeof a === 'number' ? a : l.findIndex(q => strip(q).toLowerCase().includes(String(a).toLowerCase())); ASK.push('option? ' + t + ' [' + l.map(strip).join(' | ').slice(0, 300) + '] → ' + i); return i === -1 ? 0 : i; };
  pickMany = async (t, l, ...r) => { const a = next(); if (a === undefined) return pm(t, l, ...r); const v = [].concat(a).map(q => typeof q === 'number' ? q : l.findIndex(w => strip(w).toLowerCase().includes(String(q).toLowerCase()))).filter(i => i >= 0); ASK.push('many? ' + t + ' → ' + v); return v; };
  pickPlayer = async (t, c, ...r) => { const a = next(); if (a === undefined) return pp(t, c, ...r); const v = typeof a === 'number' ? a : +String(a).replace(/\D/g, ''); ASK.push('player? ' + t + ' → P' + v); return v; };
  pickCards = async (t, items, o, ...r) => { const a = next(); if (a === undefined) return pc(t, items, o, ...r); const used = new Set(), v = [].concat(a === null ? [] : a).map(n => { const i = items.find(q => !used.has(q.uid) && (q.uid === n || (q.card && q.card.name.startsWith(String(n))))); if (i) used.add(i.uid); return i; }).filter(Boolean); ASK.push('cards? ' + t + ' of ' + items.length + ' → ' + (v.map(i => i.card.name).join(', ') || 'none')); return v.map(i => i.uid); };
  pickTarget = async (t, cs, ...r) => { const a = next(); if (a === undefined) return pt0(t, cs, ...r); if (a === null) return null; const c = cs.find(q => q.k === 'player' ? a === 'P' + q.p : q.uid === a || (typeof a === 'string' && tgName(q).startsWith(a))); ASK.push('target? ' + t.replace(/^.*?: /, '') + ' (' + cs.length + ') → ' + (c ? c.k === 'player' ? 'P' + c.p : tgName(c) : 'NOT THERE: ' + a)); return c || null; };
}
const idle = async () => { for (let i = 0; i < 25; i++) await new Promise(r => setTimeout(r, 0)); };
S.idle = idle;
// everything on the stack resolves, and what triggers from it
S.settle = async (n = 40) => { await idle(); for (let i = 0; i < n && stackItems().length; i++) { await resolveTop(); checkState(); await idle(); } return stackItems().length; };
S.stack = () => stackItems().map(f => (f.x.abil ? f.x.card.name + ': ' + f.x.abil.text : f.x.card.name));
// casts a card (its name, or the card itself) the way a double-click does. Targets are answered with S.say(…) beforehand. It stays on the stack: await S.settle()
S.mana = true;      // S.mana = false: nobody gets free mana, costs have to be paid from lands
const fill = p => { if (S.mana) G.players[p].pool = { W: 20, U: 20, B: 20, R: 20, G: 20, C: 20 }; };
S.cast = async (n, opt) => { const x = typeof n === 'string' ? S.x(n, G.active, 'hand') || S.x(n, null, 'hand') || S.x(n, null, 'command') || S.x(n, null, 'exile') || S.x(n, null, 'graveyard') || S.put(n, G.active, 'hand') : n; const f = findInst(x.uid); fill(f.p); await playCard(f, opt || {}); await idle(); return x; };
S.castGy = async n => { const x = typeof n === 'string' ? S.x(n, null, 'graveyard') : n; fill(findInst(x.uid).p); await castFromGy(findInst(x.uid)); await idle(); return x; };
S.play = async (n, opt) => { const x = await S.cast(n, opt); await S.settle(); return x; };
// uses an activated ability: S.act('Llanowar Elves', 0) or S.act(x, 'draw a card'). It stays on the stack: await S.settle()
S.act = async (n, which = 0, by) => { const x = typeof n === 'string' ? S.x(n, null, 'battlefield') || S.x(n) : n, f = findInst(x.uid); fill(by != null ? by : f.p); const l = usableAbilities(f.x, f.p), ab = typeof which === 'number' ? l[which] : l.find(a => String(a.label + ' ' + a.effect).toLowerCase().includes(which.toLowerCase())); if (!ab) { LOGS.push('NO ABILITY ' + which + ' on ' + x.card.name + ' of [' + l.map(a => a.label).join(' | ') + ']'); return false; } fill(by != null ? by : f.p); await activate(f, ab, by); await idle(); return true; };
// the other players sit at other computers: what they must choose is asked over the room (page.js of r2) and answered here, in the order of S.say. FARQ = every question that was sent
var FARQ = []; S.online = () => { FARQ.length = 0; G.online = true; G.players.forEach((q, i) => { q.cid = 'c' + i; q.bot = false; }); NET = { room: 'TEST', cid: 'c0', me: 0, v: 1, data: { far: { c1: 1, c2: 1, c3: 1 }, lobby: { host: 'c0', seats: [] }, gv: 0, game: {} }, gvSeen: 0, busy: false, dirty: false, lastSent: '', fails: 0 }; roomPut = async (r, b, d) => { for (const a of Object.values(d.asks || {})) if (!('a' in a)) { FARQ.push(a.to + ': ' + a.q.t); JSON.stringify(a.q); const v = await farShow(a.q); a.a = v === undefined ? null : v; } return { ok: true, v: b + 1 }; }; };
// goes on to a step ('upkeep' 'draw' 'main1' 'attack' 'block' 'damage' 'main2' 'end'), settling the stack at each one. S.to('upkeep') = the next player's upkeep
S.to = async (ph, max = 24) => { await S.settle(); for (let i = 0; i < max; i++) { const was = G.phase + G.turn; if (G.phase === 'end') endTurn(); else nextPhase(); await idle(); await S.settle(); if (G.phase + G.turn === was) { nextPhase(); await idle(); await S.settle(); } if (phase() === ph) return true; } return false; };
S.turn = async (who, ph = 'main1') => { for (let i = 0; i < 8; i++) { await S.to('upkeep'); if (who == null || G.active === who) { if (ph !== 'upkeep') await S.to(ph); return true; } } return false; };
// S.attack([['Grizzly Bears', 1]], [['Hill Giant', 'Grizzly Bears']]) : attackers with the player they attack, then blockers with what they block, then damage; ends in main2.  { stop: 'block' } stops earlier, { stop: 'first' } after the damage (before another combat phase)
S.attack = async (atk, blk = [], opt = {}) => {
  if (phase() !== 'attack') await S.to('attack'); const X = n => typeof n === 'string' ? S.x(n, null, 'battlefield') : n;
  for (const [n, d] of atk) { const x = X(n); await toggleAttack(x, findInst(x.uid).p, d); if (x.atkP == null) LOGS.push('CANNOT ATTACK: ' + x.card.name + ' ' + (attackWhyNot(x, findInst(x.uid).p, d) || '')); }
  await idle(); if (opt.stop === 'attack') return; nextPhase(); await idle(); await S.settle();
  for (const [b, a] of blk) { const bx = X(b), ax = X(a), fb = findInst(bx.uid), fa = findInst(ax.uid), why = cantBlock(bx, fb.p, ax, fa.p); if (why) LOGS.push('CANNOT BLOCK: ' + bx.card.name + ' → ' + ax.card.name + ' (' + why + ')'); else if (bx.blk == null) bx.blk = ax.uid; else (bx.blkX = bx.blkX || []).push(ax.uid); }
  G.seq++; await idle(); if (opt.stop === 'block') return; if (opt.stop === 'first') { await S.to('damage', 3); return; } await S.to('main2', 8);
};
S.kill = async n => { const x = typeof n === 'string' ? S.x(n, null, 'battlefield') : n; toGrave(x); checkState(); await idle(); };
S.said = re => LOGS.filter(l => re.test(l));                  // lines of the log
S.byHand = () => LOGS.filter(l => /by hand|yourselves|Not done by the game|Only partly done/i.test(l));
var CHECKS = []; S.ok = (name, cond, extra) => { CHECKS.push((cond ? 'PASS ' : 'FAIL ') + name + (extra != null && !cond ? ' :: ' + extra : '')); };
S.eq = (name, got, want) => S.ok(name, String(got) === String(want), 'got ' + got + ', wanted ' + want);
`;
