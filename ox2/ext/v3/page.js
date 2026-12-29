/* v3 */

/* ====================== v3: what mana abilities do besides ====================== */
const v3Rx = (s, f) => new RegExp(s, f || 'i');
// "two mana in any combination of colors", "… of {U}, {B}, and/or {R}": every mix. Above three it is asked for one by one (v3Mix)
function v3Combo(s) {
  const m = String(s).match(v3Rx('^(' + NW + '|\\d+) mana in any combination of (colors|\\{[WUBRGC]\\}.*)$')); if (!m) return null;
  const n = WORDN[m[1].toLowerCase()] || parseInt(m[1], 10); if (!(n > 1)) return null;
  const cols = v3Rx('^colors').test(m[m.length - 1]) ? ['W', 'U', 'B', 'R', 'G'] : [...new Set((m[m.length - 1].match(v3Rx('\\{[WUBRGC]\\}', 'g')) || []).map(q => q[1]))]; if (!cols.length) return null;
  if (n > 3) return cols.map(c => c.repeat(n));
  let l = ['']; for (let i = 0; i < n; i++) l = l.flatMap(o => cols.filter(c => !o || cols.indexOf(c) >= cols.indexOf(o[o.length - 1])).map(c => o + c));
  return l;
}
// The sentences after "Add …": { v3do: what else happens, v3alt: { c: condition, … } what it makes instead, v3mix: colours to be mixed }
function v3After(after, card, what) {
  const out = {}, nm = String(card.name || '').split(' // ')[0]; let m, s = String(after || '').replace(v3Rx('\\([^()]*\\)', 'g'), '').replace(v3Rx('^[\\s.)]+'), '').split('"')[0].trim();
  if ((m = String(what).match(v3Rx('^(X|\\S+) mana in any combination of (colors|\\{.*)')))) { const l = v3Combo(what); if (/^x$/i.test(m[1]) || (l && l[0].length > 3)) out.v3mix = v3Rx('^colors').test(m[2]) ? 'WUBRG' : [...new Set((m[2].match(v3Rx('\\{[WUBRGC]\\}', 'g')) || []).map(q => q[1]))].join(''); }
  if (!s) return out;
  s = s.split(nm).join('~'); if (nm.includes(',')) s = s.split(nm.split(',')[0]).join('~');
  s = s.replace(v3Rx('\\bthis (?:land|artifact|creature|permanent|enchantment)\\b', 'g'), '~');
  const l = s.split(v3Rx('(?<=\\.)\\s+')).filter(Boolean), keep = [];
  for (let i = 0; i < l.length; i++) {
    const t = l[i];
    if (v3Rx('^(?:activate (?:only|no more)|spend this mana only|this mana can\'t be spent)\\b').test(t)) continue;
    if (v3Rx('\\bdeals \\d+ damage to you\\.$').test(t) && i === 0) continue;                      // pain lands: taken with the mana
    if (v3Rx('^if there are no [a-z-]+ counters on ~, sacrifice it').test(t)) continue;             // Gemstone Mine
    if (v3Rx('^you get (?:a|two|three) rad counters?\\.$', 'i').test(t)) continue;                    // Harold and Bob: given with the mana already (e1rad)
    if (v3Rx('^(?:when|if) (?:you spend this mana|(?:that|this|any of that) mana is spent)\\b|^when that mana is spent\\b').test(t) || v3Rx('^when you next (?:cast|activate)\\b').test(t)) break;      // rules on the mana, and on the next spell: carried out elsewhere
    if ((m = t.match(v3Rx('^if (.+?), (?:instead add (.+?)|add (.+?) instead)\\.$')))) {
      const w = m[2] || m[3], q = w.match(v3Rx('^(\\S+) mana of that type$')), r = w.match(v3Rx('^(\\S+) (\\{[WUBRGC]\\})$'));
      const o = q ? { rep: WORDN[q[1].toLowerCase()] || 1 } : r && WORDN[r[1].toLowerCase()] ? { opts: [r[2][1].repeat(WORDN[r[1].toLowerCase()])] } : { opts: parseAdd(w) };
      if (o.rep || (o.opts && o.opts.length)) { out.v3alt = { c: m[1], ...o }; continue; }
    }
    keep.push(t);
  }
  if (keep.length) out.v3do = keep.join(' ');
  return out;
}
const v3If = (c, x) => { const f = findInst(x.uid), p = f ? f.p : x.owner; if (v3Rx('^a card is exiled with ~$').test(c)) return [...(Array.isArray(x.imprint) ? x.imprint : []), ...(x.oxEx || [])].some(u => { const g = findInst(u); return !!g && g.zone === 'exile'; }); c = c.replace(v3Rx('^you played '), "you've played "); const v = condCheck(c, p, x, null); return v == null ? !!OX.e1Now(c, p, x) : !!v; };
manaNow0 = ((f) => function (x) { const l = f(x); return G && G.rules && l.some(a => a.v3alt) ? l.map(a => (a.v3alt && v3If(a.v3alt.c, x) ? { ...a, opts: a.v3alt.rep ? a.opts.map(o => o[0].repeat(a.v3alt.rep)) : a.v3alt.opts } : a)) : l; })(manaNow0);
// "X mana in any combination of colors": the first colour is chosen with the ability, the others one after another
async function v3Mix(cols, first, times, x) {
  const n = first.length * times, C = [...cols]; let o = first[0].repeat(Math.min(1, n)); if (C.length < 2) return first.repeat(times);
  x.tapped = true;
  while (o.length < n) {
    const left = n - o.length, all = left > 1 ? C.map(c => 'All ' + left + ' that are left: ' + manaStr(c)) : [];
    const i = await pickOption(esc(x.card.name) + ': mana ' + (o.length + 1) + ' of ' + n + ' (so far ' + manaStr(o) + ')', [...C.map(manaStr), ...all].map(esc), { must: true });
    if (i == null || i < 0) { o += first[0].repeat(left); break; } o += i < C.length ? C[i] : C[i - C.length].repeat(left);
  }
  return o;
}
// Carries out what a mana ability says besides the mana. It does not use the stack (rule 605.3b); "When you do, …" does, and so does what needs a target
async function v3Rider(x, p, text) {
  const m = String(text).match(v3Rx('^when you do, (.+)$')); if (m) { pushAbility(x, p, m[1][0].toUpperCase() + m[1].slice(1), { kind: 'trig', ctx: {} }); return; }
  const prog = effectProgram(text); if (prog.T.length) { pushAbility(x, p, text, { kind: 'trig', ctx: {} }); return; }
  await runProgram(prog, { p, src: x, srcUid: x.uid, name: x.card.name, x: 0, tg: [] }); G.seq++;
}
// The same when the game itself tapped it to pay for something
function v3Paid(use, p) {
  for (const u of use) {
    let b = null; for (const a of manaNow(u.x)) if (!a.extra && !a.vary && !(a.only && abOnlyWhy(a, u.x, p)) && (a.spend || '') === (u.sp || '') && a.opts.includes(u.o1) && (!b || a.pain < b.pain)) b = a;
    if (b && b.v3do) Promise.resolve(v3Rider(u.x, p, b.v3do)).then(() => { checkState(); render(); });
  }
}

/* ----- "an additional one mana of any color" (Fertile Ground, Market Festival): * stands for one mana of a colour still to be chosen ----- */
function v3Any(t) { const m = String(t).match(v3Rx('^(?:an additional )?(\\S+) mana (?:of any(?: one)? color|in any combination of colors)\\.?$')); return m ? '*'.repeat(WORDN[m[1].toLowerCase()] || 1) : ''; }
function v3Stars(s) { let l = [[s, 0]]; const C = ['W', 'U', 'B', 'R', 'G']; while (l[0][0].includes('*')) l = l.flatMap(([q, i]) => C.slice(i).map((c, j) => [q.replace('*', c), i + j])); return l.map(q => q[0]); }
async function v3Star(x, s) { while (s.includes('*')) { const C = ['W', 'U', 'B', 'R', 'G'], i = await pickOption(esc(x.card.name) + ': the additional mana — which colour?', C.map(c => esc(manaStr(c))), { must: true }); s = s.replace('*', C[i] || 'G'); } return s; }
// "Whenever …, if …, …. This ability triggers only once each turn": when the condition is false it did not trigger, so the turn is not used up (Tataru Taru)
ifFalseNow = (f => function (src, q, text, ctx) { if (f(src, q, text, ctx)) return true; const m = v3Rx('\\bonly once each turn\\b').test(text) && String(text).match(v3Rx('^if ([^,]+), ')); return m ? OX.v3No(src, q, m[1].trim(), ctx) : false; })(ifFalseNow);

// is the line of the card in which this sentence stands applied by the game?
function v3Read(s, card) { try { const l = String(faceText(card, false) || '').split('\n').map(q => q.replace(v3Rx(' ?\\([^)]*\\)', 'g'), '').trim()).find(q => q.includes(s.trim())); return !!l && !!staticRead(l, card); } catch (e) { return false; } }

// its total toxic value (rule 702.164): all its toxic abilities together
function v3Tox(x, k) { let n = 0; if (!x.faceDown) for (const l of linesOf(x)) { const m = l.length < 90 && l.match(v3Rx('^[^.":]*\\btoxic (\\d+)')); if (m) n += +m[1]; } return n || (k.has('toxic') ? 1 : 0); }

var V3ENT = null;      // the permanent that enters while a "one or more … enter" trigger counts it
// "each creature that player controls": the player named before in the sentence, or the one the trigger is about
function v3That(s, last, c) { let o = null; const q = last && last.k === 'player' ? last.p : c.hitP; if (q == null) return s; for (const k of ['spec', 'all', 'pick']) if (s[k] && s[k].ctrl === 'that' && s[k].onlyP == null) o = { ...(o || s), [k]: { ...s[k], onlyP: q } }; return o || s; }
var V3HOLD = false;      // while it is true everything belongs to the same event
// "… as long as it's blocking or blocked by a Goblin or Orc" (Sting, the Glinting Dagger)
var V3BOB = v3Rx("^it's (blocking or blocked by|blocking|blocked by) (?:an? )?(.+)$");
grantOn = (f => function (c, x, p, y, yp) {
  const m = String(c).match(V3BOB); if (!m) return f(c, x, p, y, yp);
  const w = m[1].toLowerCase(), hit = (a, b) => a.blk === b.uid || (a.blkX || []).includes(b.uid);
  return !!G && G.players.some((pl, q) => pl.z.battlefield.some(z => z.uid !== x.uid && ((w !== 'blocked by' && hit(x, z)) || (w !== 'blocking' && hit(z, x))) && fitsPhrase('a', m[2], z, q, x, p)));
})(grantOn);
// "until your next end step": in your own turn, before its end step, that is this turn's
function v3Nx(s, p) { if (!s.es) return s.next ? { next: 1 } : {}; const mine = G.active === p; return mine && phase() !== 'end' ? { es: 1 } : { next: 1, es: 1, ...(mine ? { ie: 1 } : {}) }; }
function v3EsOver(m) { return G.active === m.p && phase() === 'end' && !(m.ie && m.k === turnKey()); }
/* ====================== v3: what can be cast ====================== */
const v3NoMana = c => !String(c.mana || '').split(' // ')[0].trim() && !v3Rx('\\bLand\\b').test(String(c.type || '').split(' // ')[0]);      // rule 118.6: no mana cost, a cost that can't be paid
// rule 205.4e: a legendary instant or sorcery only while you control a legendary creature or planeswalker
castLock = (f => (p, card, zone) => f(p, card, zone) || (G && G.rules && card && v3Rx('^legendary (?:instant|sorcery)\\b').test(String(card.type || '').split(' // ')[0]) && !G.players[p].z.battlefield.some(y => !y.faceDown && v3Rx('\\blegendary\\b').test(typeOf(y)) && v3Rx('\\b(?:creature|planeswalker)\\b').test(typeOf(y))) ? 'a legendary sorcery or instant needs a legendary creature or planeswalker you control' : ''))(castLock);
// "… equal to the number of fire counters on this enchantment" → how many, or null when the words are something else
const v3CtrOn = (t, y) => { const m = String(t).match(v3Rx('^an amount of damage equal to the number of ([a-z]+) counters on ')); return m ? +((y.counters || {})[m[1].toLowerCase()]) || 0 : null; };
var V3ATK = null;      // { u, d }: the card that ninjutsu is putting onto the battlefield attacking player d
/* ====================== v3: an Aura that is put onto the battlefield ====================== */
// rule 303.4f: whoever puts it there chooses what it enchants. → { u } | { pl } | null (nothing: it stays where it is) | undefined (no Aura)
async function v3Aura(x, p) {
  if (!v3Rx('\\bAura\\b', '').test(String(x.card.type || '').split(' // ')[0])) return undefined; const f = findInst(x.uid); if (!f || f.zone === 'battlefield' || f.zone === 'stack') return undefined;
  const h = await OX.v3Host(x, p); if (h === null) log(x.card.name + ': there is nothing it can enchant, so it stays where it is', 't'); return h;
}
function v3AuraOn(x, h) { const g = findInst(x.uid); if (!g || g.zone !== 'battlefield') return; if (h.pl != null) g.x.attP = h.pl; else g.x.att = h.u; delete g.x.orphan; G.seq++; const o = h.u != null ? findInst(h.u) : null; log(x.card.name + ' is attached to ' + (h.pl != null ? G.players[h.pl].name : o ? o.x.card.name : '?'), 't'); }
// a token that is a copy of an Aura: its controller chooses what it enchants; with nothing to enchant it goes to the graveyard
async function v3AuraTok(l) { if (!G.rules) return; for (const t of l || []) { if (t.att != null || t.attP != null || !v3Rx('\\bAura\\b', '').test(String(t.card.type || '').split(' // ')[0])) continue; const f = findInst(t.uid); if (!f || f.zone !== 'battlefield') continue; const h = await OX.v3Host(t, f.p); if (h) v3AuraOn(t, h); else if (h === null) { t.orphan = true; G.seq++; } } }
