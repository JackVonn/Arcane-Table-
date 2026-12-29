/* ====================== v4 ====================== */
// "As this land enters, you may reveal an Island or Swamp card from your hand. If you don't, this land enters tapped.": the player says so
function v4Reveal(x, p, has, kinds) {
  x.tapped = true; const nm = x.card.name, w = kinds.join(' or ');
  Promise.resolve(confirmBox(nm + ': reveal ' + has.card.name + ' from your hand so that it enters untapped? If you reveal no ' + w + ' card, it enters tapped.')).then(yes => {
    const cur = findInst(x.uid); if (!cur || cur.zone !== 'battlefield') return;
    if (yes) { cur.x.tapped = false; cur.x.tapSeen = false; log(nm + ' enters untapped (' + G.players[p].name + ' reveals ' + has.card.name + ')', 't'); } else log(nm + ' enters tapped (' + G.players[p].name + ' reveals no ' + w + ' card)'); G.seq++; render();
  });
}
// does the old reader leave a target to be chosen only as the spell or ability resolves?
function v4Late(steps) { return steps.some(s => /^gy(?:cast|May)$/.test(s.op) || /^gy(?:Exile)?$/.test(s.op) && /\btarget\b/i.test(String(s.text || '').replace(/"[^"]*"/g, ''))); }
// "any number of target … you control": one question with everything that could be chosen
function v4Many(name, sp, cands) { return pickMany(name + ': choose any number of target ' + sp.raw, cands.map(t => { const f = findInst(t.uid); return '<span data-prev="' + esc(f.x.card.id) + '">' + esc(f.x.card.name) + '</span> <span class="dim">(' + esc(G.players[f.p].name) + ')</span>'; }), cands.map(t => sp.ctrl === 'you')); }
// no loyalty left (rule 704.5i): a printed planeswalker whose last counter went, or something else that has become a planeswalker and never had any (Shifting Woodland)
function v4NoLoy(x) { const n = (x.counters || {}).loyalty; return n > 0 ? false : n != null || !!(x.base && !/\bPlaneswalker\b/.test(String(x.base.type || ''))); }
// Which sentence each target belongs to (null = cannot be told). Targets of different sentences are different instances of the word "target", so the same permanent may be chosen for both (rule 115.3), unless the text says "another"
function v4Inst(prog) {
  if (prog.v4i !== undefined) return prog.v4i; prog.v4i = null;
  const texts = [], tgN = s => (s.tg != null ? s.tg : s.who && s.who.tg); let q = null; for (const s of prog.steps || []) { const t = String(s.text || '').trim(); if (!t) continue; if (texts[texts.length - 1] !== t || (q && q.op === s.op && typeof tgN(s) === 'number' && typeof tgN(q) === 'number' && tgN(s) !== tgN(q) && effectProgram(t).T.length === 1)) texts.push(t); q = s; }      // the same mode chosen twice (Rootcast Apprenticeship)
  const l = []; let n = 0; for (const s of texts.join('\n').replace(/"[^"]*"/g, '').split(/\n|(?<=\.)\s+(?=[A-Z])/)) { if (!/\btargets?\b/i.test(s)) continue; let k = 0; try { k = effectProgram(s).T.length; } catch (e) { return null; } for (let i = 0; i < k; i++) l.push(n); n++; }
  return prog.v4i = l.length === prog.T.length && n > 1 ? l : null;
}
function v4Twice(prog, i, j, p) {
  if (G.players[p].bot) return false; const sp = prog.T[i], l = v4Inst(prog); if (!l || j < 0 || l[i] === l[j] || sp.grp != null) return false;
  return !(sp.adj || []).some(a => /^(?:an)?other$/.test(a)) && !/\b(?:an)?other\b/i.test(String(sp.raw || '')) && !(sp.ox && sp.ox.other);
}
// what is already chosen comes last in the list
function v4Last(l, out) { const had = c => c.k !== 'player' && out.some(o => o && o.k === c.k && o.uid === c.uid); return l.some(had) ? [...l.filter(c => !had(c)), ...l.filter(had)] : l; }
// Blocks are declared once everything that triggered from the attack has resolved
const V4_WAIT = 'What the attack has triggered resolves first, then blocks are declared';
function v4BotBlk() { delete G.v4bb; if (G.blkDone) return; if (!OX.e3Blocks()) botBlocks(); G.seq++; }
// "red instant or sorcery card" = a red instant card or a red sorcery card; "white or blue instant or sorcery" = four kinds
function v4Share(s) {
  const W = '(?:white|blue|black|red|green|multicolored|monocolored|colorless|legendary)';
  return s.replace(new RegExp('^(' + W + '(?:(?:,? or |, )' + W + ')*) (instants?) (?:or|and\\/or|and) (sorcery|sorceries)\\b', 'i'), (m, c, a, b) => c.split(/,? or |, /).flatMap(k => [k + ' ' + a, k + ' ' + b]).join(' or '));
}
// "non-Dinosaur creature": a changeling is a Dinosaur (and everything a Maskwood Nexus makes every type)
const V4_NOSUB = /^(?:historic|commander|attacking|blocking|enchanted|equipped|modified|suspected|saddled|permanent|spell|instant|sorcery|kindred|tribal|colorless|multicolored|monocolored|outlaw|creature|foil|unique)s?$/i;
function v4Is(x, w) { return !!x && !x.faceDown && !V4_NOSUB.test(w) && isSub(x, w); }
function v4IsCard(c, w) { return !V4_NOSUB.test(w) && !CARD_TYPE_WORDS.test(w) && !NOT_CREATURE_SUB.test(w) && new RegExp('\\bCreature\\b', 'i').test((c.type || '').split(' // ')[0]) && (new RegExp('(?:^|\\n)changeling\\b', 'i').test(c.text || '') || (EVERY_P != null && everyTypeSeats().has(EVERY_P))); }
/* ----- mana abilities whose cost the players had to count out: storage counters, "Tap X untapped tokens", "{X}, {T}, Sacrifice", exhaust, exert ----- */
const V4_AMT = {
  "the greatest mana value among commanders you control": p => G.players[p].z.battlefield.reduce((s, y) => (y.cmdr ? Math.max(s, cmcOf(y)) : s), 0),
  'the most creatures you control of one type': p => { const l = G.players[p].z.battlefield.filter(y => isCreature(y)), t = new Set(l.flatMap(y => (typeOf(y).split(' — ')[1] || '').split(/\s+/)).filter(Boolean)); return Math.max(l.filter(y => isSub(y, 'Zubera')).length, 0, ...[...t].map(w => l.filter(y => isSub(y, w)).length)); },
  'the life you gained this turn': p => { const o = G.players[p].gainT; return o && o.k === turnKey() ? o.n : 0; } };
amountOf = (f => function (raw, p, src, last, dry) { const g = V4_AMT[raw]; if (g) return dry ? 0 : g(p); const m = String(raw).match(/^the number of artifacts you control named (.+)$/); return m ? (dry ? 0 : G.players[p].z.battlefield.filter(y => !y.faceDown && typeIs(typeOf(y), 'artifact') && y.card.name === m[1]).length) : f(raw, p, src, last, dry); })(amountOf);
manaAbilities = (f => function (card) {
  const l = f(card); if (l.v4x || !l.some(a => a.extra)) return l; l.v4x = true;
  const nm = String(card.name || '').split(' // ')[0], own = s => s.split(nm).join('~').split(nm.split(',')[0]).join('~').replace(/\bthis (?:land|artifact|creature|permanent|enchantment)\b/g, '~');
  const adds = [...faceText(card, false).matchAll(/([^\n]*)\{T\}([^\n:]*): Add ([^\n]+)/g)].map(m => ({ c: m[1] + m[2], w: m[3] }));
  for (let i = l.length - 1; i >= 0; i--) {
    const a = l[i], e = own(a.extra || ''); if (!e) continue; let m, v = null;
    if (/"$/.test(e)) { l.splice(i, 1); continue; }                 // "As long as …, it has "{T}: Add …"": there only while that is true, and then the always-on reader gives it; "(It has "{T}: Add {G}.")" is said of a token
    const vr = /^the amount varies/.test(e), w = (adds.find(q => (vr ? /for each|equal to|\bX\b/.test(q.w) : q.c.includes(a.extra.split(',')[0]))) || {}).w || '';
    if (vr) { a.vary = (m = w.match(/^\{[WUBRGC]\} for each artifact you control named ([^.]+)\./)) ? 'the number of artifacts you control named ' + m[1] : /where X is the greatest mana value among commanders you control\./.test(w) ? 'the greatest mana value among commanders you control' : /where X is the greatest number of creatures you control that have a creature type in common\./.test(w) ? 'the most creatures you control of one type' : /where X is the amount of life you gained this turn\./.test(w) ? 'the life you gained this turn' : ''; if (a.vary) a.extra = ''; continue; }
    if (a.vary) continue;
    if ((m = e.match(/^remove (any number of|one or more|x) ([a-z0-9+\/-]+) counters from ~$/i))) v = { k: 'ctr', kind: m[2].toLowerCase(), min: /^one/i.test(m[1]) ? 1 : 0 };
    else if (/^\{X\}[\s,]+sacrifice ~$/i.test(e)) v = { k: 'mana', sac: true };
    else if ((m = e.match(/^[Ss]acrifice X ([A-Z][a-z]+?)s$/))) v = { k: 'sac', what: m[1] };
    else if ((m = e.match(/^(?:pay (\d+) life, )?tap X untapped tokens you control$/i))) v = { k: 'tok', life: +(m[1] || 0) };
    else if ((m = e.match(/^exhaust — ((?:\{[^}]+\})+)$/i))) v = { k: 'exh', mana: m[1] };
    else if (/^exert ~$/i.test(e)) v = { k: 'exert' };
    else if (/^untap a tapped land an opponent controls$/i.test(e)) v = { k: 'untap' };
    if (!v) continue;
    if (/equal to X plus one\b|, then add an additional \{[WUBRGC]\} for each/.test(w)) v.plus = 1;
    if (/^X mana in any combination of colors/.test(w)) v.mix = true;
    if (/\. You gain X life\./.test(w)) v.gain = true;
    if (v.k !== 'exh' && v.k !== 'exert') a.opts = [...new Set(a.opts.map(o => o[0]))];
    a.v4x = v; a.extra = a.extra.replace(/,\s*,/g, ',');
  }
  return l;
})(manaAbilities);
async function v4ManaX(a, x, p, o0) {
  const v = a.v4x, pl = G.players[p], nm = x.card.name, no = s => { toast(nm + ': ' + s, 3200); }, said = [];
  const many = async (t, lo, hi) => { if (lo >= hi) return lo; const i = await pickOption(nm + ': ' + t, Array.from({ length: hi - lo + 1 }, (q, j) => String(hi - j))); return i == null ? null : Math.max(lo, hi - i); };
  const tick = async (t, l) => { if (!l.length) return []; const r = await pickMany(nm + ': ' + t, l.map(y => '<span data-prev="' + esc(y.card.id) + '">' + esc(y.card.name) + '</span>'), l.map(() => true)); return r ? r.map(i => l[i]) : null; };
  const planOf = c => { x.tapped = true; try { return planPayment(p, parseCost(c)); } finally { x.tapped = false; } };
  let n = 1, xs = [], plan = null, cost = '', o = o0;
  if (v.k === 'ctr') { const h = x.counters[v.kind] || 0; if (h < v.min) return no('it has no ' + v.kind + ' counter to remove'); n = await many('remove how many ' + v.kind + ' counters?', v.min, h); }
  else if (v.k === 'mana') { let h = 0; while (h < 99 && planOf('{' + (h + 1) + '}')) h++; n = await many('X = how much mana?', 0, h); cost = n ? '{' + n + '}' : ''; }
  else if (v.k === 'sac') { xs = await tick('tick each ' + v.what + ' to sacrifice', pl.z.battlefield.filter(y => !y.faceDown && isSub(y, v.what) && !(y.e2G && OX.e2f(y, 'nosac')))); n = xs && xs.length; }
  else if (v.k === 'tok') { if (pl.life < v.life) return no("you don't have " + v.life + ' life to pay'); xs = await tick('tick the untapped tokens to tap', pl.z.battlefield.filter(y => y.token && !y.tapped && y.uid !== x.uid)); n = xs && xs.length; }
  else if (v.k === 'exh') { if (x.exh && x.exh.v4m) return no('that ability can be used only once (exhaust), and it has been'); cost = v.mana; if (!planOf(cost)) return no("you can't pay " + cost + ' for that'); }
  else if (v.k === 'untap') {
    const l = opponentsOf(p).flatMap(q => G.players[q].z.battlefield).filter(y => y.tapped && typeIs(typeOf(y), 'land')); if (!l.length) return no('no opponent controls a tapped land');
    const i = l.length > 1 ? await pickOption(nm + ': untap which land?', l.map(y => '<span data-prev="' + esc(y.card.id) + '">' + esc(y.card.name) + '</span> <span class="dim">' + esc(G.players[findInst(y.uid).p].name) + '</span>')) : 0; if (i == null) return; xs = [l[i]];
    const cs = [...new Set(manaNow(l[i]).flatMap(b => b.opts).join(''))]; if (cs.length > 1) { const j = await pickOption(nm + ': which mana?', cs.map(c => esc(manaStr(c)))); if (j == null) return; o = cs[j]; } else o = cs[0] || '';
  }
  if (n == null || xs == null) return;
  if (v.k !== 'exh' && v.k !== 'exert' && v.k !== 'untap') {
    const t = n + (v.plus || 0); o = o0[0].repeat(v.mix ? Math.min(1, t) : t);
    while (v.mix && o.length < t) { const left = t - o.length, i = await pickOption(nm + ': mana ' + (o.length + 1) + ' of ' + t + ' (so far ' + manaStr(o) + ')', [...MANA.filter(c => c !== 'C').map(c => esc(manaStr(c))), ...(left > 1 ? MANA.filter(c => c !== 'C').map(c => 'All ' + left + ' that are left: ' + esc(manaStr(c))) : [])], { must: true }), C = MANA.filter(c => c !== 'C'); if (i == null) { o += o0[0].repeat(left); break; } o += i < C.length ? C[i] : C[i - C.length].repeat(left); }
  }
  const me = findInst(x.uid); if (!me || me.zone !== 'battlefield' || me.x.tapped) return; x = me.x;
  if (cost) { plan = planOf(cost); if (!plan) return no("you can't pay " + cost + ' for that'); const how = applyPlan(p, plan); said.push('paid ' + cost + (how ? ' with ' + how : '')); }
  if (v.life) { pl.life -= v.life; oxEv('paylife', { p, n: v.life }); said.push('paid ' + v.life + ' life'); }
  if (v.k === 'ctr' && n) { x.counters[v.kind] -= n; if (!(x.counters[v.kind] > 0)) delete x.counters[v.kind]; said.push('removed ' + n + ' ' + v.kind + ' counter' + (n > 1 ? 's' : '')); }
  if (v.k === 'tok') { for (const y of xs) y.tapped = true; said.push('tapped ' + n + ' token' + (n === 1 ? '' : 's')); }
  if (v.k === 'untap') { xs[0].tapped = false; said.push('untapped ' + xs[0].card.name); }
  if (v.k === 'exh') { x.exh = x.exh || {}; x.exh.v4m = true; }
  x.tapped = true; delete x.mt; const more = tapBonus(x, p, o), po = poolOf(pl); e1Float(pl, x, o + more, a);
  if (a.spend) pl.rpool = [...(pl.rpool || []), ...[...o].map(c => ({ c, only: a.spend }))]; else for (const c of o) po[c]++;
  for (const c of more) po[c]++;
  if (v.k === 'exert') { x.frozen = true; oxKw('exert', p, [x]); said.push('exerted: it stays tapped in the next untap step'); }
  log(pl.name + ' taps ' + nm + ' for ' + (o + more ? manaStr(o + more) : 'no mana') + (said.length ? ' (' + said.join(', ') + ')' : ''));
  if (v.k === 'sac' && n) { together(() => { for (const y of xs) { watchSac(y, p); toGrave(y); } }); log(pl.name + ' sacrifices ' + n + ' ' + v.what + (n > 1 ? 's' : '')); }
  if (v.sac) { log(pl.name + ' sacrifices ' + nm); watchSac(x, p); toGrave(x); }
  if (v.gain && n) { pl.life += n; log(nm + ': ' + pl.name + ' gains ' + n + ' life (→ ' + pl.life + ')'); }
  render();
}
// "an amount of {B} equal to the sacrificed creature's mana value": known before the mana is made
function v4SacAmt(x, picked, p) { for (const o of picked) if (o.part.k === 'sac') { x.sacMv = o.xs.reduce((s, y) => s + cmcOf(y), 0); x.sacPw = o.xs.reduce((s, y) => s + (isCreature(y) ? Math.max(0, pt(y, p)[0]) : 0), 0); x.sacTh = o.xs.reduce((s, y) => s + (isCreature(y) ? Math.max(0, pt(y, p)[1]) : 0), 0); } }
// what the old engine's damage hit, for "a creature dealt damage this way" in the other reader
let V4_HIT = null;
oxHurt = (f => function (src, p, t, n, ...r) { if (V4_HIT && n > 0 && t && t.ob) V4_HIT.push(t.ob.uid); return f(src, p, t, n, ...r); })(oxHurt);
