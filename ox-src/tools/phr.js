
const fs = require('fs'), OXD = process.env.OXD, { load } = require(OXD + '/env.js');
const [,, page, cards, outF] = process.argv, g = load(page, '', cards);
g.__errs = []; g.setTimeout = (f, ms) => { setTimeout(() => { try { f(); } catch (e) { g.__errs.push(String(e.stack)); } }, 0); return 1; }; g.console = { log() {}, warn() {}, info() {}, debug() {}, error() {}, tail: () => '' };
g.__run(require(OXD + '/setup.js'), 'setup'); g.__run(require(OXD + '/scene.js'), 'scene');
const r = g.__run(String.raw`(() => {
  const B = ['Forest', 'Island', 'Swamp', 'Mountain', 'Plains', 'Wastes', 'Mutavault', 'Snow-Covered Forest', 'Serra Angel', 'Hill Giant', 'Llanowar Elves', 'Woodland Changeling', 'Sol Ring', 'Bonesplitter', "Smuggler's Copter", 'Glorious Anthem', 'Holy Strength', 'Craw Wurm', 'Vampire Nighthawk', 'Ornithopter', 'Isamaru, Hound of Konda', 'Jace Beleren'];
  const Gy = ['Opt', 'Divination', 'Lightning Bolt', 'Sol Ring', 'Wastes', 'Pacifism', 'Craw Wurm', 'Woodland Changeling', 'Liliana Vess', 'Bonesplitter', 'Forest', 'Serra Angel', 'Dread Return'];
  S.table({ 0: { battlefield: B, graveyard: Gy, hand: ['Opt', 'Forest', 'Serra Angel', 'Hill Giant'], exile: Gy, library: Gy }, 1: { battlefield: [...B, ...B], graveyard: Gy, hand: ['Opt', 'Forest'], exile: Gy, library: Gy }, 2: { battlefield: B, graveyard: Gy, hand: ['Opt'], library: Gy } });
  for (const pl of G.players) { for (const x of pl.z.battlefield) { x.counters = { ...(x.counters || {}), '+1/+1': 2, '-1/-1': 0, charge: 2, loyalty: /Planeswalker/.test(x.card.type) ? 4 : undefined }; if (!x.counters.loyalty) delete x.counters.loyalty; } }
  const w = S.x('Serra Angel', 0, 'battlefield'), w1 = S.x('Hill Giant', 1, 'battlefield'); S.x('Bonesplitter', 0, 'battlefield').att = w.uid; S.x('Holy Strength', 0, 'battlefield').att = w.uid; S.x('Bonesplitter', 1, 'battlefield').att = w1.uid; S.x('Holy Strength', 1, 'battlefield').att = w1.uid;
  for (const p of [0, 1]) { const t = inst({ ...REAL['Goblin Piker'], name: 'Goblin', text: '' }, p); t.token = true; G.players[p].z.battlefield.push(t); G.players[p].z.battlefield.find(x => x.card.name === 'Llanowar Elves').tapped = true; }
  G.seq++; checkState();
  const texts = new Map(), add = (t, n) => { t = String(t || '').trim(); if (t && !texts.has(t)) texts.set(t, n); };
  for (const c of Object.values(REAL)) { const nm = c.name; try { if (/Instant|Sorcery/.test(c.type || '')) { const st = spellText(c); if (st) { add(st.pre, nm); for (const m of st.modes || []) add(m, nm); add(st.text, nm); } } } catch (e) {} try { for (const a of abilitiesOf(c)) add(a.effect, nm); } catch (e) {} try { for (const l of trigLines(c)) { const m = l.match(/^(?:when|whenever|at) .*?, (.+)$/i); if (m) add(m[1], nm); let k = 0; for (const [kk, re] of Object.entries(TRIG)) { if (!(re instanceof RegExp)) continue; const q = l.match(re); if (q && q[1]) { add(q[1], nm); if (++k > 2) break; } } } } catch (e) {} }
  const ph = new Map(), cd = new Map(), put = (M, k, n, t) => { if (k == null || typeof k !== 'string') return; const v = M.get(k); if (v) v[0]++; else M.set(k, [1, n, t.slice(0, 200)]); }; let err = 0;
  for (const [t, n] of texts) { let p; try { p = effectProgram(t); } catch (e) { err++; continue; } for (const s of p.steps || []) { put(ph, s.xq ? 'q:' + s.xq : null, n, t); put(ph, s.each ? 'q:' + s.each : null, n, t); put(ph, s.xa ? 'a:' + s.xa : null, n, t); put(cd, s.iff, n, t); put(cd, s.unless, n, t); } }
  const src = w, last = { k: 'perm', uid: w1.uid, p: 1, pw: [3, 3], mv: 4 };
  const P = [...ph].map(([k, v]) => { let d, r0; const q = k.slice(2); try { d = k[0] === 'q' ? countPhrase(q, 0, src, true) : amountOf(q, 0, src, last, true); } catch (e) { d = 'ERR ' + e; } try { r0 = k[0] === 'q' ? countPhrase(q, 0, src) : amountOf(q, 0, src, last); } catch (e) { r0 = 'ERR ' + e; } return [k, v[0], v[1], v[2], d === undefined ? 'undef' : d, r0 === undefined ? 'undef' : r0]; });
  const C = [...cd].map(([k, v]) => { let r0; try { r0 = condCheck(k, 0, src, last); } catch (e) { r0 = 'ERR ' + e; } return [k, v[0], v[1], v[2], r0 === undefined ? 'undef' : r0]; });
  return JSON.stringify({ texts: texts.size, err, P, C });
})()`, 'phr');
fs.writeFileSync(outF, r); process.exit(0);
