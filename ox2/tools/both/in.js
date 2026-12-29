var FORCE = 0, SEEN = {}; { const f = effectProgram; effectProgram = (t, ...r) => { if (!FORCE) return f(t, ...r); const o = oxProgram(t); return o || f(t, ...r); }; }
var HARM = 0; tgPolarity = () => (HARM ? -1 : 1);
const hasOx = P => P.ox || P.steps.some(s => s.op === 'ox');
function textsOf(nm) {
  const c = REAL[nm]; if (!c) return []; const L = new Set();
  if (/\b(?:Instant|Sorcery)\b/.test((c.type || '').split(' // ')[0])) { const p = [].concat(spellText(c).pre || []).join('\n'); if (p) L.add(p); }
  for (const a of abilitiesOf(c)) if (a.effect) L.add(a.effect); for (const l of trigLines(c)) { const e = trigEffectOf(l); if (e) L.add(e); }
  const o = []; for (const t of L) { if (SEEN[t]) continue; SEEN[t] = 1; let A, B; try { FORCE = 0; A = effectProgram(t); B = oxProgram(t); } catch (e) { continue; } if (!A || A.manual.length || !A.steps.length || hasOx(A) || !B || (B.manual || []).length) continue; o.push(t); } return o;
}
const nmz = x => (x.uid === SRC ? '~' : x.card.name) + (x.token ? '(token)' : '');
var SRC = -1, SHUF = false; { const f = pickCards; pickCards = async (t, items, o) => f(t, items.slice().sort((a, b) => (a.card.name < b.card.name ? -1 : a.card.name > b.card.name ? 1 : a.uid - b.uid)), o); }
function sem() {
  const o = []; const bfN = {}; 
  G.players.forEach((pl, p) => { o.push('P' + p + ' life ' + pl.life); for (const k of ['poison', 'energy', 'exp', 'rad', 'ticket']) if (pl[k]) o.push('P' + p + ' ' + k + ' ' + pl[k]); if (pl.lost) o.push('P' + p + ' LOST');
    for (const z of ['hand', 'graveyard', 'exile', 'command', 'stack']) { const m = {}; for (const x of pl.z[z]) { const k = nmz(x) + (z === 'exile' && x.counters && Object.values(x.counters).some(v => v) ? JSON.stringify(x.counters) : '') + (x.mp ? ' mayplay' : '') + (x.faceDown ? ' face-down' : ''); m[k] = (m[k] || 0) + 1; } for (const k in m) o.push('P' + p + ' ' + z + ' ' + k + ' x' + m[k]); }
    o.push('P' + p + ' library ' + pl.z.library.length); if (!SHUF) o.push('P' + p + ' top ' + pl.z.library.slice(0, 2).map(nmz).join(','));
    const m = {}; for (const x of pl.z.battlefield) { const c = Object.entries(x.counters || {}).filter(e => e[1]).map(e => e[0] + e[1]).sort().join(','), h = x.att != null ? findInst(x.att) : null; let kw = ''; try { kw = [...kws(x, p)].sort().join(','); } catch (e) { kw = 'KWEXC'; } const k = nmz(x) + ' ' + (isCreature(x) ? pt(x, p).join('/') : typeOf(x).split(' — ')[0]) + (x.tapped ? ' tapped' : '') + (c ? ' [' + c + ']' : '') + (kw ? ' {' + kw + '}' : '') + (x.dmg ? ' dmg' + x.dmg : '') + (h ? ' on ' + nmz(h.x) : '') + (x.goad ? ' goaded' : '') + (x.regen ? ' regen' : '') + (x.faceDown ? ' face-down' : '') + (x.suspected ? ' suspected' : '') + (isCreature(x) ? ' ' + [...colorsOf(cardNow(x))].join('') + ' ' + (typeOf(x).split(' — ')[1] || '') : ''); m[k] = (m[k] || 0) + 1; } for (const k in m) o.push('P' + p + ' bf ' + k + ' x' + m[k]);
    const po = pl.pool || {}; o.push('P' + p + ' mana ' + Object.entries(po).map(([k, v]) => (v % 20 ? k + (v - 20) : '')).join('') + (pl.rpool || []).map(q => q.c).join('')); });
  for (const k of ['monarch', 'initiative', 'day']) if (G[k] != null) o.push('G ' + k + ' ' + JSON.stringify(G[k])); o.push('turn ' + G.turn + ' active ' + G.active + ' extra ' + JSON.stringify((G.extra || []).length));
  return o;
}
const setl = async () => { for (let i = 0; i < 14 && stackItems().length; i++) { const n = stackItems().length; await resolveTop(); checkState(); await new Promise(z => setTimeout(z, 0)); } checkState(); };
async function stepOn(done) { for (let i = 0; i < 40; i++) { if (G.phase === 'end') endTurn(); else nextPhase(); for (let k = 0; k < 4; k++) await new Promise(z => setTimeout(z, 0)); await setl(); if (done()) return; } }
async function playBoth(nm, t, f) {
  FORCE = f; RICH = 0; SHUF = /shuffle|random/i.test(t); HARM = /\b(?:destroy|damage|exile|sacrifice|can't|loses|tap target|gets -|counter target|-\d+\/-|doesn't untap|gain control|owner's (?:hand|library))\b/i.test(t) ? 1 : 0; const uid0 = 0; let r;
  try { Math.random = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })(); r = await playOne(nm, t);
    if (r.st !== 'ok') return { st: r.st, log: (r.log || []).slice(0, 8) }; const src = G.players.flatMap(q => Object.values(q.z).flat()).find(x => x.oxTest); SRC = src ? src.uid : -1; const out = { st: 'ok', log: r.log.slice(0, 14), ask: r.ask.slice(0, 8), now: sem() };
    G.players.forEach(q => q.z.battlefield.forEach(x => { delete x.atkP; delete x.blk; })); if (!/^(main1|main2|end)$/.test(G.phase)) G.phase = 'main2'; const t0 = G.active; if (!/until|this turn|next|end step|end of|each turn|combat|upkeep|for as long|gain|have|has |becomes?/i.test(t)) return out; await stepOn(() => G.active !== t0 && phase() === 'main1'); out.next = sem(); if (!/next|your turn|upkeep|as long|untap/i.test(t)) return out; let left = false; await stepOn(() => { if (G.active !== t0) left = true; return G.active === t0 && phase() === 'main1'; }); out.round = sem(); return out;
  } finally { FORCE = 0; }
}
