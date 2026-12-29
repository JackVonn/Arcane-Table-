
/* ====================== v2: mana abilities that do not begin with "Add" ====================== */
const v2Rx = (s, f) => new RegExp(s, f || 'i');
// "{T}: For each color among permanents you control, add one mana of that color." (Bloom Tender, Faeburrow Elder)
var v2EachRx = v2Rx('(?:^|\\n)(?:[^\\n"{:]* — )?\\{T\\}: For each color among permanents you control, add one mana of that color\\.');
function v2Each(p) { const cs = new Set(); for (const y of G.players[p].z.battlefield) if (!y.faceDown) colorsOf(cardNow(y)).forEach(c => cs.add(c)); const o = MANA.filter(c => c !== 'C' && cs.has(c)).join(''); return o ? [o] : []; }
// an activated ability without a target that could add mana as it resolves is a mana ability (rule 605.1a), whatever its text begins with
function v2ManaAb(t) { const s = String(t || '').replace(/"[^"]*"/g, '').replace(/\([^()]*\)/g, ''); return !v2Rx('\\btarget').test(s) && v2Rx('(?:^|[.,] |\\bthen |\\bplayer |\\bchoice |\\band |\\bthey |\\byou )adds? (?:\\{[WUBRGC]\\}|(?:one|two|three|four|five|six|X|that much) mana\\b|an amount of )').test(s); }
// "choose one that hasn't been chosen [this turn] —": what this permanent has chosen before is not offered again (x.v2Mo: head → { t: turn or '', l: [texts] })
const v2MoRe = v2Rx("that (?:hasn't|haven't) been chosen( this turn)?");
const v2ModesLeft = (x, head, l) => { const m = x && String(head).match(v2MoRe), k = m && x.v2Mo && x.v2Mo[head]; return !k || (m[1] && k.t !== turnKey()) ? l : l.filter(t => !k.l.includes(t)); };
const v2ModesDone = (x, head, l) => { const m = x && String(head).match(v2MoRe); if (!m || !l.length) return; const k = x.v2Mo && x.v2Mo[head], t = m[1] ? turnKey() : ''; x.v2Mo = { ...x.v2Mo, [head]: { t, l: [...(k && k.t === t ? k.l : []), ...l] } }; };
const v2ModesAlso = head => { const m = String(head).match(v2Rx("been chosen(?: this turn)? and (you .+?)\\s*(?:—|$)", 'i')); return m ? m[1][0].toUpperCase() + m[1].slice(1) + '.\n' : ''; };
const v2SorcRe = v2Rx('activate (?:this ability )?only [^.]*\\bas a sorcery|activate only as a sorcery|may activate this ability and only as a sorcery');
// "When/Whenever/At …, if <condition>, …": the condition belongs to the whole ability (rule 603.4). When it is false no later sentence is carried out either (Ocelot Pride)
const v2IfRe = v2Rx("^if (?!(?:you|they|that player|he or she|it) (?:do|does|don't|doesn't)\\b)[^,.]+, ");
const v2IfAll = (a, e) => a.kind === 'trig' && v2IfRe.test(e) && !v2Rx('\\botherwise\\b').test(e);
// "At the beginning of your end step, if you gained life this turn, …": nothing goes on the stack when it is false. Only for triggers that nothing but the step sets off
ifFalseNow = (f => function (src, q, text, ctx) {
  if (f(src, q, text, ctx)) return true;
  { const e = String(text).match(v2Rx("^if that creature's power is greater than (?:~|this creature)'s(?: power)?( or (?:that creature's|its) toughness is greater than (?:~|this creature)'s toughness)?, ")), a = e && ctx && ctx.ent != null ? findInst(ctx.ent) : null, b = a && findInst(src.uid); if (b && a.zone === 'battlefield' && b.zone === 'battlefield') { const u = pt(a.x, a.p), v = pt(b.x, b.p); return !(u[0] > v[0] || (e[1] && u[1] > v[1])); } }      // evolve: nothing goes on the stack for a creature that is not bigger
  { const s = v2Rx('^if the amount of mana spent to cast (?:it|that spell) was (less|greater) than its mana value, ').exec(String(text)), t = s && ctx && ctx.spell != null ? findInst(ctx.spell) : null; if (t && t.zone === 'stack') { const n = +t.x.spent || 0, v = cmcOf(t.x); return !(s[1].toLowerCase() === 'less' ? n < v : n > v); } }      // Ancient Cellarspawn: nothing goes on the stack for a spell that was paid in full
  { const k = String(text).match(v2Rx('^if (?:it|~|this [a-z]+) was (kicked|bargained), ')); if (k && (!ctx || ctx.ent == null || ctx.ent === src.uid)) return v2Rx('^k').test(k[1]) ? !(src.kicked || src.wasKicked || src.kickN || (src.ent && src.ent.kicked)) : !(src.wasCf || (src.ent && src.ent.cf) || src.cf || {}).barg; }      // Thieving Skydiver cast without its kicker: no trigger, no target asked for
  const m = String(text).match(v2Rx('^if ([^,.]+ this turn), ')); if (!m || Object.keys(ctx || {}).some(k => k !== 'hitP' && ctx[k] != null)) return false;
  if (v2Rx("\\b(?:it|its|that|those|them|they|their|this way|paid)\\b").test(m[1])) return false;
  const g = findInst(src.uid); if (!g || (g.zone !== 'battlefield' && g.zone !== 'command')) return false;
  try { const v = condCheck(m[1].trim(), q, src, null); return v != null ? v === false : OX.v2No(src, q, m[1].trim(), String(text)); } catch (e) { return false; }
})(ifFalseNow);
// while it leaves the battlefield a creature has the keywords it had there (rule 603.10a)
const v2HasKw = (x, p, k) => (x.lkKw ? x.lkKw.includes(k) : kws(x, p).has(k));
// the "world rule" (704.5k): of several world permanents only the one that has been a world permanent for the shortest time stays; with a tie all go
const v2World = () => {
  const l = G.players.flatMap((pl, p) => pl.z.battlefield.filter(x => !x.faceDown && v2Rx('^[^—]*\\bWorld\\b').test(typeOf(x))).map(x => ({ x, p })));
  if (!l.length) return false; const fresh = l.filter(r => r.x.v2W == null); if (fresh.length) { G.v2Ws = (G.v2Ws || 0) + 1; for (const r of fresh) r.x.v2W = G.v2Ws; }
  if (l.length < 2) return false; const top = Math.max(...l.map(r => r.x.v2W)), best = l.filter(r => r.x.v2W === top), out = best.length > 1 ? l : l.filter(r => r.x.v2W !== top);
  together(() => { for (const r of out) { log(r.x.card.name + ' is put into the graveyard: there is ' + (best.length > 1 ? 'another' : 'a newer') + ' world permanent (rule 704.5k)', 't'); toGrave(r.x); } }); return true;
};
checkState = (f => (...a) => { const r = f(...a); if (G && G.rules && !sbaBusy && !e4SbaHold && v2World()) f(...a); return r; })(checkState);
// "Whenever this / enchanted / equipped creature deals damage to a player, an opponent or a creature" (without "combat") also sees damage that is not combat damage (Curiosity, Snake Umbra, Hypnotic Specter)
const v2Dealt = (src, to, n) => {
  if (!G || !G.rules || !(n > 0) || !src || src.uid == null || !to) return; const h = findInst(src.uid); if (!h || h.zone !== 'battlefield' || h.x.faceDown) return;
  if (to.pl == null) {
    const g = to.ob && findInst(to.ob.uid); if (!g || g.zone !== 'battlefield' || !isCreature(g.x)) return;
    for (const l of oxOld(linesOf(h.x))) { const m = !v2Rx('deals combat damage').test(l) && l.match(TRIG.hitCreature); if (m) trig(h.x, h.p, m[1].replace(v2Rx('\\bthat (?:much|many)\\b', 'gi'), String(n)), { ent: g.x.uid, hitP: g.p }); }
    return;
  }
  const fits = (l, p) => !v2Rx('deals combat damage').test(l) && (to.pl !== p || v2Rx('deals damage to a player').test(l));
  fire(h.x, h.p, 'hit', { hitP: to.pl, dmgN: n }, undefined, l => fits(l, h.p));
  eachLine((y, q, l) => { const m = l.match(v2Rx('^whenever (?:equipped|enchanted) creature deals damage to (?:a player|an opponent)(?: or (?:a )?(?:planeswalker|battle))?, (.+)$', 'i')); if (m && y.att === h.x.uid && fits(l, q)) pushAbility(y, q, m[1].replace(v2Rx('\\bthat (?:much|many)\\b', 'gi'), String(n)), { ctx: { ent: h.x.uid, hitP: to.pl }, kind: 'trig' }); });
};
oxHurt = (f => (src, sp, to, n, combat, ...r) => { const o = f(src, sp, to, n, combat, ...r); if (!combat) v2Dealt(src, to, n); return o; })(oxHurt);
// how often a card has cascade ("Cascade, cascade": rule 702.85c, each triggers on its own)
const v2Casc = t => String(t).replace(v2Rx('\\([^)]*\\)', 'g'), '').split('\n').reduce((k, l) => k + (v2Rx('^cascade\\b').test(l.trim()) ? l.split(',').filter(w => v2Rx('^cascade[.]?$').test(w.trim())).length || 1 : 0), 0);
// "Any number of target opponents each sacrifice a creature with the greatest power … and lose 3 life." (Will of the Abzan): when the sentence is read in two pieces, the second is that player's, too
function v2EachV(one, T) {
  const i = one.search(v2Rx(' and (?:loses|gains|draws|discards|mills|sacrifices|creates) ')); if (i < 0) return null;
  const t0 = T.length, a = parseSentence(one.slice(0, i), T), n = T.length, b = a && a.length && n === t0 + 1 ? parseSentence('that player' + one.slice(i + 4), T) : null;
  if (!b || !b.length || T.length !== n || b.some(s => s.op === 'manual' || !s.who || !s.who.that)) { T.length = t0; return null; }
  return [...a, ...b.map(s => ({ ...s, who: { w: 'tg', tg: t0 } }))];
}
const v2MaxP = (head, modes, q) => (v2Rx('each mode must target a different player').test(head) ? G.players.filter((p, i) => !p.lost && !(i === q && modes.every(t => v2Rx('target opponent').test(t)))).length : 99);

// "Whenever one or more … deal combat damage to a player": "that damage" is what all of them dealt together (used by num of the reader, fix.js)
function v2OneHit(X) { const f = X && X.c && X.c.hitP != null ? findInst(X.src) : null, x = f ? f.x : X && X.c && X.c.src; return !!(x && x.card) && /one or more [^.\n]+? deals? combat damage/i.test(x.card.text || ''); }
// what is written down of a card that entered, died or was cast: a changeling is every creature type
function v2Chl(x) { return x && x.card && !x.faceDown && /(?:^|\n)changeling\b/i.test(x.card.text || '') ? { ch: 1 } : {}; }
// "As long as this creature is on the battlefield, it's a land in addition to its other types." (Awakened Skyclave)
{ const e0 = enterBattlefield; enterBattlefield = function (x, ...r) {
  const m = x && x.card && !x.faceDown && String(x.card.text || '').match(/(?:^|\n)As long as (?:this creature|this permanent|~) is on the battlefield, it's an? (land|artifact|enchantment|creature) in addition to its other types\./i);
  if (m) { const w = m[1][0].toUpperCase() + m[1].slice(1).toLowerCase(); if (!new RegExp('\\b' + w + '\\b').test(typeOf(x))) { x.be = [...(Array.isArray(x.be) ? x.be : []), { t: '', d: { add: [w] } }]; bandSync(x); G.seq++; } }
  return e0(x, ...r);
}; }
// Life won or lost in the resolution that is still going on: it is written down only at the next look at the table.
function v2LifeNow(p, k) { const pl = G.players[p]; if (!pl || pl.lost || pl.lifeSeen == null) return 0; const d = pl.life - pl.lifeSeen; return k === 'lostT' ? Math.max(0, -d) : d > 0 && !noLifeGain(p) ? d : 0; }
// what "you may …" asks: the printed words when the engine only has a mark of its own
function v2MayQ(c, s) { const t = String(s.text || ''); if (t[0] !== '§') return t; const m = (String(c.text || '') + '\n' + String(c.src && c.src.card && c.src.card.text || '')).match(/\byou may ([^.\n§]+)/i); return m ? m[1] : 'do this'; }
// "that creature" in "Whenever you cast a spell that targets a creature, …": what the spell targets (null = the spell itself is meant, or something else)
function v2SpellTg(X, o) {
  const T = ['creature', 'artifact', 'permanent', 'land', 'enchantment', 'planeswalker'], l = String(o.ty || '').toLowerCase().split(' or ').map(t => t.trim()); if (!l.length || !l.every(t => T.includes(t))) return null;
  const u = X.c.spell != null ? X.c.spell : X.it[0]; if (u == null || (X.it.length && X.it[0] !== u) || X.hist.some(h => (Array.isArray(h) ? h : [h]).some(v => v !== u))) return null;
  const f = findInst(u); if (!f || f.zone !== 'stack' || !f.x.card || f.x.abil) return null;
  const fits = (ty, perm) => l.some(t => (t === 'permanent' ? perm : new RegExp('\\b' + t + '\\b', 'i').test(ty))), own = String(f.x.card.type || '').split(' // ')[0]; if (fits(own, !/\b(?:Instant|Sorcery)\b/i.test(own))) return null;
  for (const t of Array.isArray(f.x.tg) ? f.x.tg : []) if (t && t.k === 'perm') { const g = findInst(t.uid); if (g && g.zone === 'battlefield' && fits(typeOf(g.x), true)) return t.uid; }
  return null;
}
// a question shows the card's name, not the reader's "~" ("Search for Azcanta: transform ~?")
const v2Tilde = t => { if (typeof t !== 'string' || !t.includes('~')) return t; const m = t.match(/^([^:]{2,80}): /); return m ? t.replace(/~/g, () => m[1].split(' // ')[0]) : t; };
{ const a = confirmBox, b = pickOption, c = pickCards, d = pickMany; confirmBox = function (t, ...r) { return a.call(this, v2Tilde(t), ...r); }; pickOption = function (t, ...r) { return b.call(this, v2Tilde(t), ...r); }; pickCards = function (t, ...r) { return c.call(this, v2Tilde(t), ...r); }; pickMany = function (t, ...r) { return d.call(this, v2Tilde(t), ...r); }; }
