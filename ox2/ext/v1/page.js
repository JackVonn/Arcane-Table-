
// Which of a land's kinds of mana make the spell uncounterable (Cavern of Souls, Delighted Halfling): those are used first for a spell they may pay
const v1Unc = opts => (opts.some(o => o.sp && /that spell can't be countered/i.test(o.sp)) ? 1 : 0);
function v1UncPay(p, cost) { return G.rules && ((cost.e1p || {}).k === 'cast' || !!cost.type) && G.players[p].z.battlefield.some(x => !x.tapped && /that spell can't be countered/i.test(x.card.text || '')); }
// "If this card is in your opening hand and you're not the starting player, you may begin the game with it on the battlefield with a luck counter on it. If you do, exile a card from your hand." (Gemstone Caverns)
{ const v1o = e4Opening; e4Opening = async (x, seat) => { let m = null; for (const l of trigLines(x.card)) m = m || l.match(/^if (?:~|this card) is in your opening hand and you're not the starting player, you may begin the game with (?:~|it) on the battlefield with an? ([a-z]+) counter on it\. if you do, exile a card from your hand\.?$/i); if (!m) return v1o(x, seat);
  const pl = G.players[seat]; if (seat === G.active || !findInst(x.uid)) return true;
  if (!pl.bot && !(await confirmBox(x.card.name + ' is in your opening hand: begin the game with it on the battlefield, with a ' + m[1] + ' counter on it? You then exile a card from your hand.'))) return true;
  log(pl.name + ' begins the game with ' + x.card.name + ' on the battlefield', 't'); await putOntoA(x, seat, false); const f = findInst(x.uid); if (!f || f.zone !== 'battlefield') return true;
  putCounters(f.x, seat, m[1], 1); G.seq++; await OX.e4Say(seat, f.x, 'Exile a card from your hand.'); return true; }; }

// What a permanent was as it left the battlefield, for "whenever an attacking / modified / enchanted … creature dies" (rule 603.10a), and what "modified" means (rule 700.9)
const v1Mod = (x, p) => x.v1lk ? x.v1lk.modified : Object.values(x.counters || {}).some(v => v > 0) || G.players.some(pl => pl.z.battlefield.some(y => y.att === x.uid && (/\bEquipment\b/.test(typeOf(y)) || (/\bAura\b/.test(typeOf(y)) && (p != null ? pl === G.players[p] : pl.z.battlefield.some(z => z.uid === x.uid))))));
function v1Lk(x, p) { delete x.v1lk; const on = w => G.players.some(pl => pl.z.battlefield.some(y => y.att === x.uid && typeIs(typeOf(y), w))); return { attacking: x.atkP != null, blocking: x.blk != null, tapped: !!x.tapped, untapped: !x.tapped, goaded: !!x.goad, equipped: on('equipment'), enchanted: on('aura'), modified: v1Mod(x, p) }; }

// What an Aura spell targets, as a program of its own: "Enchant creature you control" → one target (null for other spells)
function v1Enc(x) { const c = x.card; if (!/\bAura\b/.test((c.type || '').split(' // ')[0])) return null; const m = faceText(c, false).match(/(?:^|\n)Enchant ([^\n(]+)/i); return m && !/\bin a graveyard\b/i.test(m[1]) ? { T: [{ ...parseSpec(m[1].trim()), opt: false }], steps: [], manual: [] } : null; }

// "During your turn, your opponents can't cast spells or activate abilities of artifacts, creatures, or enchantments." : the name of what says so about this permanent, mana abilities included
function v1Abol(x, p) { if (p === G.active || !G.players[G.active] || !/\b(?:Artifact|Creature|Enchantment)\b/.test(typeOf(x))) return ''; const y = G.players[G.active].z.battlefield.find(y => /activate abilities of artifacts, creatures, or enchantments/i.test(y.card.text || '') && says(y, G.active, /^(?:during your turn, )?your opponents can't cast spells or activate abilities of artifacts, creatures, or enchantments$/i)); return y ? y.card.name : ''; }

// "Whenever you cast … using mana produced by ~": which of the mana waiting in the pool that permanent made, and whether a payment used it
let V1BY = [];
{ const f = tapForMana; tapForMana = async (x, p) => { const pl = G && G.rules && G.players[p]; if (!pl || !/using mana produced by/i.test(x.card.text || '')) return f(x, p); const a = { ...(pl.pool || {}) }, r = await f(x, p), k = turnKey() + phase(), t = pl.v1bm && pl.v1bm.k === k ? pl.v1bm : { k, l: [] }; for (const c of MANA) { const n = ((pl.pool || {})[c] || 0) - (a[c] || 0); if (n > 0) t.l.push({ u: x.uid, c, n }); } pl.v1bm = t; return r; }; }
{ const f = applyPlan; applyPlan = (p, plan) => { const pl = G.players[p], a = { ...(pl.pool || {}) }, r = f(p, plan), t = pl.v1bm; V1BY = []; if (t) { if (t.k === turnKey() + phase()) for (const e of t.l) { const k = Math.min(e.n, Math.max(0, (a[e.c] || 0) - ((pl.pool || {})[e.c] || 0))); if (k > 0) { V1BY.push(e.u); e.n -= k; } } else delete pl.v1bm; } return r; }; }

// A card without a mana cost can't be cast by paying it (rule 118.6): for nothing, for another cost, or suspended
function v1NoCost(f, opt) { const c = f.x.card; return !!(G.rules && !(opt.alt) && !opt.free && !opt.nocost && !f.x.copy && !String(c.mana || '').split(' // ')[0] && !/\b(?:Land|Attraction|Contraption|Stickers|Token)\b/.test(String(c.type || '').split(' // ')[0])); }
async function v1Suspend(f) {
  const c = f.x.card, pl = G.players[f.p], s = f.zone === 'hand' ? suspendOf(c) : null; if (pl.bot) return;
  if (s && await confirmBox(c.name + ' has no mana cost. Suspend it for ' + s.mana + '? It waits in exile with ' + s.n + ' time counter' + (s.n === 1 ? '' : 's') + '.')) { const g = findInst(f.x.uid); if (g) return setAside(g, 'suspend'); }
  else if (!s) toast(c.name + " has no mana cost, so it can't be cast by paying it (rule 118.6)", 3600);
}
function v1Glow(x, p, zone, myMain) {
  const c = x.card; if (/^(?:Attraction|Stickers)\b/.test(c.type || '') || castLock(p, c, zone)) return false;
  const fast = /\bInstant\b/.test(String(c.type || '').split(' // ')[0]) || hasFlash(c, p); if (fast ? !hasPrio(p) : !myMain) return false;
  if (zone === 'exile' && x.mp && x.mp.free) return true;
  const s = zone === 'hand' ? suspendOf(c) : null; if (s && planPayment(p, parseCost(s.mana))) return true;
  return altCosts(c, p, zone).some(a => !!planPayment(p, castCost(c, p, zone, a.mana)) && (!a.co || (extraCostOK(a.co, x, p) && (!a.co.life || G.players[p].life >= a.co.life))));
}

// "Buyback—Sacrifice a land.": asked as the spell is cast; false = the cast was given up
async function v1Buyback(c, f, pays, cf) {
  const m = kwText(c).match(/(?:^|\n)buyback\s*—\s*([^\n(]+)/i), co = m && altCostOf(m[1].trim()), pl = G.players[f.p]; if (!co || co.mana) return;
  if ((co.life && pl.life < co.life) || !extraCostOK(co, f.x, f.p)) return;
  const w = m[1].trim().replace(/\.$/, ''); if (!(await confirmBox(c.name + ': ' + w[0].toLowerCase() + w.slice(1) + ' as well (buyback)? The card goes back to your hand as it resolves.'))) return;
  const picked = (co.parts || []).length ? await extraCostChoose(co, f.x, f.p, false, c.name) : []; if (!picked) return false;
  cf.bought = true;
  pays.push(() => { if (co.life) pl.life -= co.life; const said = extraCostPay(picked, f.x, f.p); log(pl.name + ' pays the buyback of ' + c.name + ': ' + [co.life ? co.life + ' life' : '', said].filter(Boolean).join(', '), 't'); });
}

// a prepared creature of a bot whose copied spell it wants to cast and can pay for
function v1BotPrep(p, pl) {
  return pl.z.battlefield.find(x => { if (!x.prep || x.faceDown || botSkip.has(x.uid) || layoutOf(x.base || x.card) !== 'prepare') return false; const c = faceCard(x.base || x.card, 1); return !parseCost(c.mana).xs && botWants({ ...inst(c, p, false), uid: x.uid }, p) && !!planPayment(p, castCost(c, p, 'hand')); });
}

// "Arcanis the Omnipotent" is called "Arcanis" in its own text, "Rosie Cotton of South Lane" is "Rosie Cotton"
function v1Nick(l, short) {
  const m = String(short).match(/^(.+?) (?:the|of) /), pre = m ? m[1] : String(short).includes(' ') ? String(short).split(' ')[0] : ''; if (pre.length < 3 || !/^[A-ZÀ-Þ]/.test(pre) || /^(?:The|Lord|Lady|King|Queen|Captain|Sir|Avatar|Sword|Heart|Book)$/.test(pre) || !l.includes(pre)) return l;
  const re0 = pre.replace(/[.*+?^$()|[\]{}\\]/g, q => '\\' + q); if (!m) return l.replace(new RegExp('(?<=\\bcounters? on )' + re0 + '(?=[.,]| (?:equal|and)\\b)', 'g'), '~');      // "put a +1/+1 counter on Legolas"
  return l.replace(new RegExp('(?<!\\b(?:a|an|another|target|each|that|other|more|non|token|named|or|and|(?<!control )of) )(?<![A-Za-z’\'-])' + pre.replace(/[.*+?^$()|[\]{}\\]/g, '\\$&') + "(?![\\w-]|['’]| (?:the|of) )", 'g'), '~');
}

// The quotation marks of an ability inside an ability are single: once the outer one is on its own, its inner one is a quoted ability like any other (Nesting Dragon, Reef Worm)
function v1Quote(t, tok) { const s = String(t || ''); return s.includes('"') || !s.includes("'") ? t : s.replace(/(\b(?:and|with|has|have|gains?) )'((?:\{|[A-Z~])[^"]*?[.!])'(?=[\s.,;]|$)/g, (m, a, b) => a + '"' + (tok ? b.replace(/~/g, 'this token') : b) + '"'); }

// "Whenever a +1/+1 counter is put on …" triggers for each one, "whenever one or more … are put on …" once
const v1Each = (line, n) => ['whenever a ', 'whenever an'].includes(String(line).slice(0, 11).toLowerCase()) ? Math.min(n, 40) : 1;      // no pattern here: one that begins with "^whenever" makes the page believe that it watches such lines itself

// "the greatest number of creatures you control that have a creature type in common", for mana too (White Lotus Tile)
amountOf = (f => (t, p, src, last, dry, ...r) => {
  if (!/^the greatest number of creatures you control that have a creature type in common\.?$/i.test(String(t).trim())) return f(t, p, src, last, dry, ...r);
  if (dry || !G) return 0;
  const by = {}; let every = 0; for (const x of G.players[p].z.battlefield) if (isCreature(x)) { if (!x.faceDown && (kws(x, p).has('changeling') || hasKwLine(x.card, 'changeling'))) every++; else for (const w of new Set(typeOf(x).split(' // ')[0].split(' — ').slice(1).join(' ').split(' ').filter(Boolean))) by[w] = (by[w] || 0) + 1; }
  return Math.max(0, ...Object.values(by)) + every;
})(amountOf);

// "for each hatchling counter on it", asked when it is gone: what it had as it left (Eumidian Hatchery)
const v1Gone = (t, X) => {
  const m = !X.c.src && X.c.lk && X.c.lk.ctr && String(t).match(/^the (?:total )?number of (?:([a-z0-9+\/-]+) )?counters? on (?:it|~|this [a-z]+)\.?$/i); if (!m) return null;
  return Object.entries(X.c.lk.ctr).reduce((n, [k, v]) => n + (!m[1] || k.toLowerCase() === m[1].toLowerCase() ? Math.max(0, +v || 0) : 0), 0);
};

// dredge on a land (Dakmor Salvage, "Land cards in your graveyard have dredge 2"): the menu had it only for cards that are cast
const v1Dredge = (add, f, c) => {
  const pl = G.players[f.p], n = +((kwText(c).match(/(?:^|\n|, )dredge (\d+)/i) || [])[1] || 0); if (!G.rules || !n || !/\bLand\b/.test(String(c.type || '').split(' // ')[0])) return;
  add.push(pl.dredge === f.x.uid ? ['Dredge ' + n + ': chosen for your next draw (click to undo)', 'x:dredge'] : pl.z.library.length >= n ? ['Dredge ' + n + ': instead of your next draw, mill ' + n + ' and return this to your hand', 'x:dredge'] : ['Dredge ' + n + ': not with fewer than ' + n + ' cards in your library', 'x:none']);
};

// "you may cast it if it's a creature spell", asked of a card that isn't on the stack: would it be one? (Vivien, Champion of the Wilds)
const v1Spell = t => (t && t.m === 'filt' && t.f && t.f.z === 'stack' && t.f.h ? { ...t, f: (({ z, ...f }) => ({ ...f, h: { ...f.h, spell: false, alts: (f.h.alts || []).map(a => a.filter(w => w.k !== 'spell')) } }))(t.f) } : null);
// "for as long as it remains exiled, you may play it if you control a Kavu": the condition counts whenever it would be played
const v1Later = n => !!n.post && !n.els && !!n.c && n.c.c === 'ctl' && !!n.s && n.s.a === 'may' && !!n.s.s && n.s.s.a === 'cast' && !!n.s.s.dur;
