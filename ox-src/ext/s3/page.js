
/* ---------- s3: events that are replaced ---------- the reader's S3 (in OX) decides; these are the page's side of it */
// what replaces an event is being carried out: the table waits for it. Returns what has to be given back afterwards.
function s3Busy() { if (resolving || !G) return null; resolving = gameKey(G); return resolving; }
function s3Idle(g) { if (g != null && resolving === g) resolving = false; if (G && gameKey(G) === g) { checkState(); render(); } else if (G) render(); }
// a card's lines as the rest of the game likes them: flavour words of any shape in front of an ability are dropped ("Do You Like Squirrels? — "), the rows of a
// die table and the modes of "choose up to X —" belong to the ability above them
const s3Rx = s => new RegExp(s);
function s3Flav(l, card) {
  if (s3Rx('^[A-Z][A-Za-z ]+:$').test(l)) return '';                                          // "Alexander:" on the back of Crystal Fragments: only its name
  const n = String(card.name || '').split(' // ')[0], side = n.startsWith('Sidequest: ') ? n.slice(11) + ': ' : '';
  if (side && l.startsWith(side)) return l.slice(side.length);
  if (s3Rx('^(?:[IVX]+(?:, [IVX]+)*|To solve|Solved|Max speed|Companion|Station) — ').test(l)) return l;
  return l.replace(s3Rx('^[A-Z.][^"—{}:();]{0,60}? — (?=[A-Z~{][^—]*)'), '');
}
function s3Lines(lines, card) {
  const out = [], sh = String(card.name || '').split(' // ')[0].split(',')[0].split(' '), s3Would = l => { if (!l.includes(' would ')) return l; for (let k = sh.length; k > 0; k--) { const n = sh.slice(0, k).join(' '); if (n.length > 2 && s3Rx('^[A-Z]').test(n) && l.includes(n + ' would ')) return l.split(n + ' would ').join('~ would '); } return l; };
  for (const l0 of lines) {
    const l = s3Would(s3Flav(l0, card)), last = out.length - 1, row = l.match(s3Rx('^(\\d+)(?:[-–—](\\d+)|( or less))? \\| (?:[A-Z][A-Za-z! ]+ — )?(.+)$'));
    if (!l) continue;
    if (row && last >= 0 && s3Rx('\\b(?:[Rr]oll|rolls) (?:a|an|one) (?:d\\d+|[a-z]+-sided die|\\d+-sided die)|[.] \\d+—\\d+ \\| ').test(out[last])) { const only = (out[last].match(s3Rx(' Activate only [^.]+[.]$')) || [''])[0]; out[last] = out[last].slice(0, out[last].length - only.length) + ' ' + (row[3] ? '1—' + row[1] : row[1] + (row[2] ? '—' + row[2] : '')) + ' | ' + row[4] + only; continue; }
    if (s3Rx('^•').test(l) && last >= 0 && s3Rx('^(?:When|Whenever|At) .+(?:, choose up to X\\b.* —|, choose up to that many —|roll two six-sided dice[.].+ it gains the indicated ability)').test(out[last])) { out[last] += ' ' + l; continue; }
    out.push(l);
  }
  return out.flatMap(l => (l.startsWith('•') ? [l] : OX.s3.kwText(l)));
}
// the rows of a die table each on a line of their own, as the readers of effects want them
const s3Rows = t => (String(t).includes(' | ') ? String(t).replace(new RegExp(' (?=\\d+(?:—\\d+)? \\| )', 'g'), '\n') : t);
// functions of the page with something added in front or behind (put here rather than into the page's text, where several parts would want the same place)
const s3Wrap = (f, g) => (...a) => g(f, ...a);
prevLeft = s3Wrap(prevLeft, (f, t, n, name, src, ...r) => OX.s3.got(t, f(t, n, name, src, ...r), src));
copySpell = s3Wrap(copySpell, (f, uid, p, name, times = 1, ...r) => f(uid, p, name, G.rules ? OX.s3.copies(p, times) : times, ...r));
makeTok = s3Wrap(makeTok, (f, p, card, n, tapped, ...r) => { if (G.rules && n > 0) { const q = OX.s3.tok(p, card, n, tapped); if (q) return q; } return f(p, card, n, tapped, ...r); });
untapOne = s3Wrap(untapOne, (f, x, p, ...r) => { if (G.rules && x.tapped && !OX.s3.mxOn && OX.s3.noUntap(x, p, () => untapOne(x, p, ...r))) return; const was = x.tapped, v = f(x, p, ...r); if (G.rules && was && !x.tapped && OX.s3.untap(x, p)) x.tapped = true; return v; });
OX.turnBegins = s3Wrap(OX.turnBegins, (f, ...a) => { OX.s3.turn(); return f(...a); });
// is a lasting line carried out? The older code answers for itself (its parts must not count what only the reader can do: nobody would apply the line then); a line of
// several sentences may be shared between the two, and "• Khans — …" is the line of a permanent that chose Khans as it entered
let s3In = 0;
staticRead0 = s3Wrap(staticRead0, (f, line, card) => { s3In++; try { return f(line, card); } finally { s3In--; } });
staticRead = s3Wrap(staticRead, (f, line, card, ...r) => (s3In ? staticRead0(line, card) : f(line, card, ...r) || OX.s3Mode(line, card) || OX.s3Kw(line) || !!OX.stMix(line, card)));
OX.s3.atOnce = together;
kickCostOf = s3Wrap(kickCostOf, (f, t) => f(String(t).trim()));
// costs written in words (Blitz, Escape, Bestow, Squad, Equip, Cycling, Ward …): a part the page does not know is chosen and paid by the reader's S3
extraCostParse = s3Wrap(extraCostParse, (f, t, co) => OX.s3.costParse(t, co) || f(t, co));
gateCostOf = s3Wrap(gateCostOf, (f, t) => OX.s3.costWhole(t) || f(t));
extraCostPools = s3Wrap(extraCostPools, (f, co, x0, q) => { const l = f(co, x0, q); for (const e of l) if (e.part.k === 's3c') Object.assign(e, OX.s3.costPool(e.part, x0, q)); return l; });
extraCostChoose = s3Wrap(extraCostChoose, async (f, co, x0, q, bot, name) => {
  const mine = (co.parts || []).filter(t => t.k === 's3c'); if (!mine.length) return f(co, x0, q, bot, name);
  const out = await f({ ...co, parts: co.parts.filter(t => t.k !== 's3c') }, x0, q, bot, name); if (!out) return null;
  for (const t of mine) { const o = await OX.s3.costPick(t, x0, q, bot, name, new Set(out.flatMap(e => e.xs.map(y => y.uid)))); if (!o) { if (!bot) toast(name + ": you can't " + t.t + ' right now', 3400); return null; } if (o.co && o.co.mana) co.mana = o.co.mana; out.push(o); }
  return out;
});
extraCostPay = s3Wrap(extraCostPay, (f, picked, x0, q) => (picked.some(o => o.part.k === 's3c') ? picked.map(o => (o.part.k === 's3c' ? OX.s3.costDo(o, x0, q) : f([o], x0, q))).filter(Boolean).join(', ') : f(picked, x0, q)));
altCosts = s3Wrap(altCosts, (f, c, p, zone) => { const l = f(c, p, zone); return G && G.rules ? OX.s3.alts(l, c, p, zone) : l; });
playCard = s3Wrap(playCard, (f, f0, opt, ...r) => f(f0, opt && opt.kw && !opt.co && G && G.rules ? OX.s3.kwOpt(f0, opt) : opt, ...r));
ctxExtra = s3Wrap(ctxExtra, (f, items, o) => { f(items, o); if (G && G.rules) OX.s3.casts(o).forEach((q, i) => items.push([q[0], 'x:s3:' + i])); });
ctxExtraAct = s3Wrap(ctxExtraAct, (f, a, o) => (String(a).startsWith('x:s3:') ? OX.s3.castGo(+a.slice(5), o) : f(a, o)));
abilitiesOf = s3Wrap(abilitiesOf, (f, card) => { const l = f(card), m = OX.s3.kwAbs(card), gy = a => a.zone === 'battlefield' && s3Rx('^if this card is in your graveyard').test(a.only || ''); return m.length || l.some(gy) ? memoize(card, 's3abil', () => [...l.map(a => (gy(a) ? { ...a, zone: 'graveyard', only: a.only.replace(s3Rx('^if this card is in your graveyard(?: and (only )?)?'), (q, o) => o || '') } : a)), ...m]) : l; });
activate = s3Wrap(activate, async (f, f0, ab, ...r) => {
  if (ab && ab.s3co && (ab.s3co.parts || []).length) {       // "Eternalize—{3}{U}{U}, Discard a card.": the rest of the cost, chosen before and paid with the mana
    const got = await extraCostChoose(ab.s3co, f0.x, f0.p, !!G.players[f0.p].bot, f0.x.card.name); if (!got) return false;
    const ok = await f(f0, { ...ab, s3co: null }, ...r); if (ok) log(G.players[f0.p].name + ' ' + extraCostPay(got, f0.x, f0.p) + ' (' + f0.x.card.name + ')', 't'); return ok;
  }
  if (ab && ab.kind === 'faceup' && OX.s3.upHost(f0.x)) await OX.s3.upAsk(f0.x, f0.p);
  return f(f0, ab, ...r);
});
turnFaceUp = s3Wrap(turnFaceUp, (f, x, p, ...r) => { if (OX.s3.upHost(x) && x.faceDown) OX.s3.upAtt(x, p); return f(x, p, ...r); });

/* ---- keywords ---- (what they do is worked out in the reader's S3) */
for (const [re, fn] of [
  ['^artifact landcycling ((?:\\{[^}]+\\})+)$', m => m[1] + ', Discard this card: Search your library for an artifact land card, reveal it, put it into your hand, then shuffle.'],
  ['^reinforce X\\s*[—-]\\s*((?:\\{[^}]+\\})+)$', m => m[1] + ', Discard this card: Put X +1/+1 counters on target creature.'],
  ['^transfigure ((?:\\{[^}]+\\})+)$', (m, l, card) => m[1] + ', Sacrifice ~: Search your library for a creature card with mana value ' + ((card && card.cmc) || 0) + ', put that card onto the battlefield, then shuffle. Activate only as a sorcery.'],
  ['^aura swap ((?:\\{[^}]+\\})+)$', m => m[1] + ': Exchange ~ with an Aura card in your hand.'],
  ['^cumulative upkeep \\{([WUBRG])\\} or \\{([WUBRG])\\}$', m => 'At the beginning of your upkeep, put an age counter on ~, then sacrifice ~ unless you pay {' + m[1] + '/' + m[2] + '} for each age counter on it.'],
  ['^modular—sunburst$', () => ['As ~ enters, s3sunburst.', 'When ~ dies, you may put its +1/+1 counters on target artifact creature.']],
  ['^champion an? (.+)$', m => ['When ~ enters, exile s3champion ' + m[1] + '.', "When ~ leaves the battlefield, return the exiled card to the battlefield under its owner's control."]],
  ['^modular \\d+$', () => 'When ~ dies, you may put its +1/+1 counters on target artifact creature.'],
  ['^graft \\d+$', () => 'Whenever another creature enters, if ~ has a +1/+1 counter on it, you may move a +1/+1 counter from ~ onto that creature.'],
  ['^haunt$', (m, l, card) => (new RegExp('\\bCreature\\b').test((card && card.type) || '') ? 'When ~ dies, exile it s3haunting target creature.' : [])],
]) KW_EXPAND.push([new RegExp(re, 'i'), fn]);
KEYWORDS.push('banding');
trigWatched = s3Wrap(trigWatched, (f, line) => f(line) || OX.s3.trigMine(line));
cantBlock = s3Wrap(cantBlock, (f, b, bp, a, ap) => f(b, bp, a, ap) || (G.rules ? OX.s3.walk(a, ap, bp) : ''));
hasFlash = s3Wrap(hasFlash, (f, c, p) => f(c, p) || OX.s3.offerFlash(c, p));
giveGift = s3Wrap(giveGift, (f, to, what, name) => {
  const pl = G.players[to]; if (!pl || pl.lost || (what !== 'an octopus' && what !== 'an extra turn')) return f(to, what, name);
  if (what === 'an octopus') { makeTok(to, { id: 'tok-gift-octopus', name: 'Octopus', mana: '', cmc: 0, type: 'Token Creature — Octopus', text: '', pt: '8/8', col: 'U', loy: '', img: '', sm: '', back: '' }, 1); log(name + ': ' + pl.name + ' is given the promised gift, an 8/8 blue Octopus', 't'); }
  else OX.s3.giftTurn(to, name);
});
spellText = s3Wrap(spellText, (f, card) => { const st = f(card); return String(card.text || '').includes('An opponent chooses one —') ? OX.s3.oppSpell(card, st) || st : st; });
let s3Craft = null;      // what has been chosen to craft with, while the page's own code pays with it
craftNeed = s3Wrap(craftNeed, (f, what) => (s3Craft ? { n: s3Craft.length, more: false, word: '' } : f(what) || OX.s3.craftNeed(what)));
craftPool = s3Wrap(craftPool, (f, x, p, need) => s3Craft || (need.s3 ? OX.s3.craftPool(x, p, need) : f(x, p, need)));
activate = s3Wrap(activate, async (f, f0, ab, ...r) => {
  const need = ab && ab.kind === 'craft' ? craftNeed(ab.what) : null; if (!need || !need.s3) return f(f0, ab, ...r);
  const got = await OX.s3.craftPick(f0.x, f0.p, need, ab.what, !!G.players[f0.p].bot); if (!got) return false; s3Craft = got; try { return await f(f0, ab, ...r); } finally { s3Craft = null; }
});
viewCard = s3Wrap(viewCard, (f, base, view) => (String(view).startsWith('spl|') ? memoize(base, 'spl' + strHash(view), () => OX.s3.splView(base, view)) : f(base, view)));
playCard = s3Wrap(playCard, async (f, f0, opt, ...r) => {
  if (G && G.rules && f0 && f0.x && !(opt && opt.s3ns) && !G.players[f0.p].bot && canControl(f0.p) && OX.s3.splices(f0).length && (s3Rx('\\bInstant\\b').test(f0.x.card.type) || (f0.p === G.active && !stackItems().length))) { const v = await OX.s3.splice(f0); if (v) return castView(findInst(f0.x.uid), v, { ...(opt || {}), s3ns: 1 }); }
  return f(f0, opt, ...r);
});
leftTriggers0 = s3Wrap(leftTriggers0, (f, x, p, to) => { f(x, p, to); if (G.rules && to === 'graveyard') OX.s3.haunted(x.uid); });
runProgram = s3Wrap(runProgram, async (f, prog, c, ...r) => { if (G && G.rules && c && c.src && prog && prog.steps && new RegExp('\\blearn\\b', 'i').test((c.src.card || {}).text || '')) prog = await s3Learn(prog, c.p); if (c && c.src) OX.s3.ran = c.src.uid; return OX.s3.prog(() => f(prog, c, ...r), c ? c.p : G.active); });
if (typeof e4Roll1 === 'function') e4Roll1 = s3Wrap(e4Roll1, (f, p, n) => (((G.players[p] || {}).e4Dice || []).length ? f(p, n) : OX.s3.roll(p, 1, n)[0]));
resolveTop = s3Wrap(resolveTop, async (f, ...a) => { const was = G && G.rules ? stackItems().map(q => q.x) : []; const top = was[was.length - 1]; OX.s3.ran = null; OX.s3.top = top && top.abil ? top.abil : null; const v = await f(...a); OX.s3.top = null; const x = was.find(y => y.uid === OX.s3.ran && !y.abil); if (x && G && (findInst(x.uid) || {}).zone === 'graveyard') OX.s3.spellDone(x); return v; });
srcDamagePlayer = s3Wrap(srcDamagePlayer, (f, p, target, n, ...r) => { if (G.rules && n > 0) OX.s3.hurtP(target, n); return f(p, target, n, ...r); });
noteBlocked = s3Wrap(noteBlocked, (f, d) => { if (G.rules) OX.s3.bandBlocks(d); return f(d); });
askAssign = s3Wrap(askAssign, async (f, list) => { await f(list.filter(a => !OX.s3.bandTakes(a.x.uid))); await OX.s3.bandAsk(); });
endCombat = s3Wrap(endCombat, (f, ...a) => { const v = f(...a); if (G) OX.s3.bandEnd(); return v; });

/* ---- the rest ---- (S3 in the reader decides) */
staysTapped = s3Wrap(staysTapped, (f, x, p) => f(x, p) || OX.s3.stays(x, p));
topCard = s3Wrap(topCard, (f, p) => f(p) || (G.rules && G.players[p] && OX.s3.openTop(p) ? { x: G.players[p].z.library[0], play: false } : null));
oppTopHTML = s3Wrap(oppTopHTML, (f, i) => {      // a hand played revealed shows its cards, and a revealed top card hangs beside it
  let h = f(i); if (!G.rules) return h; const pl = G.players[i], show = (x, t) => '<div class="ci" style="pointer-events:auto" data-prev="' + esc(x.card.id) + '" title="' + esc(x.card.name + ' — ' + t) + '">' + faceHTML(x.card, false) + '</div>';
  if (OX.s3.openHand(i)) { const back = '<div class="cback"></div>', l = h.split(back); h = l[0]; for (let k = 1; k < l.length; k++) h += (pl.z.hand[k - 1] ? '<div style="pointer-events:auto" data-prev="' + esc(pl.z.hand[k - 1].card.id) + '" title="' + esc(pl.z.hand[k - 1].card.name + ' — in the revealed hand of ' + pl.name) + '">' + faceHTML(pl.z.hand[k - 1].card, false) + '</div>' : back) + l[k]; }
  if (OX.s3.openTop(i)) h = h.replace('</div><div class="oppLife', () => show(pl.z.library[0], 'revealed on top of the library of ' + pl.name) + '</div><div class="oppLife');
  return h;
});
draw = s3Wrap(draw, (f, p, ...r) => { if (!G || !G.rules || DEALING || !G.players[p]) return f(p, ...r); const was = new Set(G.players[p].z.hand.map(x => x.uid)), n = G.draws && G.draws.key === turnKey() ? G.draws.by[p] || 0 : 0, v = f(p, ...r); OX.s3.drew(p, G.players[p].z.hand.filter(x => !was.has(x.uid)), n === 0); return v; });
moveInst = s3Wrap(moveInst, (f, uid, toP, toZone, ...r) => { const g = G && G.rules ? findInst(uid) : null, was = g && OX.s3.keepC(g.x, toZone) ? { ...g.x.counters } : null, v = f(uid, toP, toZone, ...r); if (was) OX.s3.putC(uid, was, toZone); if (g && toZone === 'exile' && g.zone !== 'exile') OX.s3.exiled(g.x); if (g && toZone === 'battlefield') OX.s3.circleAsk(g.x); return v; });
manaAbilities = s3Wrap(manaAbilities, (f, card) => (String(card.text || '').includes('either of the circled colors') ? memoize(card, 's3circ', () => f({ ...card, id: card.id + '~circ', text: String(card.text).replace('one mana of either of the circled colors', '{W}, {U}, {B}, {R}, or {G}') }).map(a => ({ ...a, s3circ: 1 }))) : f(card)));
manaNow = s3Wrap(manaNow, (f, x) => OX.s3.mana(x, f(x)));
planPayment = s3Wrap(planPayment, (f, p, cost) => (G && G.rules ? OX.s3.pay(f, p, cost) : f(p, cost)));
combatOn = s3Wrap(combatOn, (f, x, p) => { const l = f(x, p), e = G.rules ? OX.s3.mustAtk(x, p) : null; return e ? [...l, { k: 'mustAttack', y: e.x, q: e.p }] : l; });
attackWhyNot = s3Wrap(attackWhyNot, (f, x, p, def) => f(x, p, def) || (G.rules ? OX.s3.notAtk(x, p, def, d => !!f(x, p, d)) : ''));
lureOn = s3Wrap(lureOn, (f, a, ap) => f(a, ap) || OX.s3.lure(a));
blockReqMissing = s3Wrap(blockReqMissing, (f, only) => f(only) || (G.rules ? OX.s3.lureMiss(only) : ''));
botBlocks = s3Wrap(botBlocks, (f, ...a) => { if (G.rules) OX.s3.lureBots(); return f(...a); });
setAside = s3Wrap(setAside, (f, f0, kind) => {
  const p = f0.p, why = G.rules ? OX.s3.ownT(p) : '', card = f0.x.card.name, by = kind === 'foretell' && G.rules ? OX.s3.fore(p) : ''; OX.s3.free = !!by; let v; try { v = f(f0, kind); } finally { OX.s3.free = false; }
  if (kind === 'foretell' && f0.x.foretold === turnKey()) { G.players[p].s3Fore = turnKey(); if (by) log(by + ': foretelling ' + card + ' cost {0}', 't'); } return v;
});
abOnlyWhy = s3Wrap(abOnlyWhy, (f, ab, x, q) => { const r = f(ab, x, q); return r && OX.s3.boastOK(ab, x, q) ? '' : r; });
playableNow = s3Wrap(playableNow, (f, x, p, ...r) => (G.rules && (OX.s3.ownT(p) || x.s3Hold) ? false : f(x, p, ...r)));
usableNow = s3Wrap(usableNow, (f, x, p) => (G.rules && OX.s3.ownT(p) ? false : f(x, p)));
playCard = s3Wrap(playCard, (f, f0, opt, ...r) => { if (G && G.rules && f0 && f0.x) { const why = OX.s3.hold(f0.x) || (opt && (opt.now || opt.free) ? '' : OX.s3.ownT(f0.p)); if (why) { if (!G.players[f0.p].bot) toast(why, 3400); return Promise.resolve(); } } return f(f0, opt, ...r); });
activate = s3Wrap(activate, async (f, f0, ab, ...r) => {
  if (!G || !G.rules || !ab || !f0 || !f0.x) return f(f0, ab, ...r); const p = f0.p, why = OX.s3.ownT(p); if (why) { if (!G.players[p].bot) toast(why, 3400); return false; }
  const cr = ab.kind === 'crew' || ab.kind === 'saddle' ? OX.s3.crewers(p, ab.kind === 'saddle') : []; for (const q of cr) q.x.bonT = [(q.was ? q.was[0] : 0) + q.d, q.was ? q.was[1] : 0]; if (cr.length) G.seq++;      // it crews with its toughness: for this one question its power counts as that
  try { const ok = await f(f0, ab, ...r); if (ok) OX.s3.boasted(ab, f0.x); return ok; } finally { for (const q of cr) { if (q.was) q.x.bonT = q.was; else delete q.x.bonT; } if (cr.length) { G.seq++; render(); } }
});
endTurn = s3Wrap(endTurn, (f, ...a) => { const l = G && G.rules ? OX.s3.scars() : [], k = l.length ? turnKey() : '', v = f(...a); if (l.length && turnKey() !== k) { for (const [x, n] of l) if (!(x.dmg > 0) && (findInst(x.uid) || {}).zone === 'battlefield') x.dmg = n; G.seq++; } return v; });
condCheck = s3Wrap(condCheck, (f, raw, p, src, ...r) => (new RegExp('^~ is harnessed$', 'i').test(String(raw).trim()) ? (src ? !!src.s3harn : r[1] ? true : null) : f(raw, p, src, ...r)));
// "learn" with a card in the graveyard that would rather come back: the part of the effect that is the learning is left out
async function s3Learn(prog, p) {
  const L = effectProgram('Learn.').steps.map(s => JSON.stringify(s)), S = prog.steps, i = S.findIndex((s, k) => L.every((t, j) => S[k + j] && JSON.stringify(S[k + j]) === t)); if (i < 0 || !(await OX.s3.learn(p))) return prog; return { ...prog, steps: S.filter((s, k) => k < i || k >= i + L.length) };
}
OX.turnBegins = s3Wrap(OX.turnBegins, (f, ...a) => { const pl = G && G.players[G.active]; if (pl) for (const x of pl.z.hand) if (x.s3Hold && x.s3Hold.t !== turnKey()) delete x.s3Hold; return f(...a); });
noteRoll = s3Wrap(noteRoll, (f, p, r) => { OX.s3.rolled(r); return f(p, r); });
extraCostPay = s3Wrap(extraCostPay, (f, picked, x0, q) => { const d = (picked || []).filter(z => z.part && z.part.k === 'discard'); if (d.length && x0) x0.s3disc = d.flatMap(z => z.xs).reduce((a, y) => a + cmcOf(y), 0); return f(picked, x0, q); });
// "for each noncreature, nonland card in your graveyard" was always 0
countPhrase = s3Wrap(countPhrase, (f, ph, p, ...a) => { const m = String(ph).trim().match(s3Rx('^non([a-z]+), non([a-z]+) cards? in your graveyard$')); if (!m) return f(ph, p, ...a); return a[1] ? 0 : G.players[p].z.graveyard.filter(x => !typeIs(typeOf(x), m[1]) && !typeIs(typeOf(x), m[2])).length; });
// "As this enchantment enters, choose a color and an opponent.": the opponent is asked as well (Call to Arms)
chooseOnEnter = s3Wrap(chooseOnEnter, (f, x, p, t) => {
  const r = f(x, p, t); if (!s3Rx('enters, choose a color and an opponent\\.').test(t)) return r;
  const l = opponentsOf(p).filter(i => !G.players[i].lost); if (!l.length) return r; x.chosenP = l[0]; const done = i => { const c = findInst(x.uid); if (!c) return; if (l.includes(i)) c.x.chosenP = i; G.seq++; log(x.card.name + ': ' + G.players[p].name + ' chooses ' + G.players[c.x.chosenP].name, 't'); render(); };
  if (l.length > 1 && canControl(p) && !G.players[p].bot) Promise.resolve(pickPlayer(x.card.name + ': choose an opponent', l, l[0])).then(done); else done(l[0]); return r; });
// "a land of the chosen type" with Island or Swamp chosen (Roots of Life)
linesOf = s3Wrap(linesOf, (f, y) => { const l = f(y); return y.chosenMode && !y.chosen && l.some(q => s3Rx('\\ba land of the chosen type\\b').test(q)) ? l.map(q => q.replace(s3Rx('\\ba land of the chosen type\\b'), () => (s3Rx('^[AEIOU]').test(y.chosenMode) ? 'an ' : 'a ') + y.chosenMode)) : l; });
// entering as a copy, or in another form that was chosen before
cloneEnter = s3Wrap(cloneEnter, (f, x, p) => f(x, p) || OX.s3.form(x, p));
// "You draw cards from the bottom of your library rather than the top." (River Song): the cards to be drawn are laid on top for the moment; what was not drawn goes back
draw = s3Wrap(draw, (f, p, n = 1, ...r) => { if (!G || !G.rules || DEALING || !G.players[p] || !(n > 0) || !OX.s3.bottom(p)) return f(p, n, ...r); const z = G.players[p].z, l = z.library, m = l.splice(Math.max(0, l.length - n)); l.unshift(...m.slice().reverse()); const v = f(p, n, ...r), left = m.filter(x => z.library.includes(x)); if (left.length) { z.library = z.library.filter(x => !left.includes(x)); z.library.push(...left); } return v; });
// "As this land enters, choose a basic land type.": the older code noted the word where "is the chosen type" does not look (Thran Portal, Convincing Mirage)
chooseOnEnter = s3Wrap(chooseOnEnter, (f, x, p, t) => {
  const r0 = s3Rx('(enters(?: the battlefield)?), choose a basic land type\\.', 'i'); if (!r0.test(t)) return f(x, p, t);
  const v = f(x, p, String(t).replace(r0, '$1.')), L = ['Plains', 'Island', 'Swamp', 'Mountain', 'Forest'], have = L.map(q => G.players[p].z.battlefield.filter(y => y !== x && isSub(y, q)).length), d = have.indexOf(Math.min(...have));
  const put = i => { const c = findInst(x.uid); if (!c) return; c.x.chosen = c.x.chosenAny = L[i == null || !L[i] ? d : i]; G.seq++; log(x.card.name + ': ' + G.players[p].name + ' chooses ' + c.x.chosen, 't'); render(); };
  x.chosen = x.chosenAny = L[d]; if (canControl(p) && !G.players[p].bot) Promise.resolve(pickOption(esc(x.card.name) + ': choose a basic land type', L)).then(put); else put(d); return v; });
// "This creature has protection from each mana value of the chosen quality." (Lavabrink Venturer). Zero is even.
protectedFrom = s3Wrap(protectedFrom, (f, x, p, src, ...r) => { const v = f(x, p, src, ...r); if (v || !G || !G.rules || !x || x.faceDown || !src || !src.card) return v; const q = String(x.chosenAny || x.chosen || '').toLowerCase(); return (q === 'odd' || q === 'even') && s3Rx('has protection from each mana value of the chosen quality').test(x.card.text || '') && (cmcOf(src) % 2 === 1) === (q === 'odd') ? q + ' mana values' : v; });
// "Until your next turn, you may cast creature spells as though they had flash, and each creature you control enters with an additional …" (Arlinn, the Pack's Hope)
OX.turnBegins = s3Wrap(OX.turnBegins, (f, ...a) => { OX.s3.entOver(); return f(...a); });
hasFlash = s3Wrap(hasFlash, (f, c, p) => f(c, p) || (!!G && !!G.rules && OX.s3.flashU(c, p)));
// "Hexproof from black" is not hexproof: only black spells and abilities cannot target it
printedKeywords = s3Wrap(printedKeywords, (f, c, b) => { const s = f(c, b); return s.has('hexproof') ? OX.s3.hexWords(s, c, b) : s; });
candidates = s3Wrap(candidates, (f, sp, me, src) => { const l = f(sp, me, src); return G && G.rules && src && src.card && l.length ? OX.s3.hexF(l, me, src) : l; });
playCard = s3Wrap(playCard, async (f, f0, ...r) => { const was = OX.s3.castU; OX.s3.castU = f0 && f0.x ? f0.x.uid : null; try { return await f(f0, ...r); } finally { OX.s3.castU = was; } });
activate = s3Wrap(activate, async (f, f0, ...r) => { const was = OX.s3.actU; OX.s3.actU = f0 && f0.x ? f0.x.uid : null; try { return await f(f0, ...r); } finally { OX.s3.actU = was; } });
// "Fortified land has indestructible." is said of the land it is attached to, like "Enchanted land has …"
cardGrants = s3Wrap(cardGrants, (f, c, ...r) => (s3Rx('(?:^|\\n)Fortified land (?:has|gets) ').test((c && c.text) || '') ? memoize(c, 's3fort', () => f({ ...c, text: c.text.replace(s3Rx('(^|\\n)Fortified land (has|gets) '), (_, a, b) => a + 'Enchanted land ' + b + ' ') }, ...r)) : f(c, ...r)));
condCheck = s3Wrap(condCheck, (f, t, ...r) => { const v = G && G.rules ? OX.s3.xIs(t) : null; return v == null ? f(t, ...r) : v; });
function s3NextUid() { return U; }
// "Whenever ~ deals combat damage to a player, …, where X is the amount of damage dealt." (Kotis): the number is known the moment it triggers
pushAbility = s3Wrap(pushAbility, (f, x, p, text, o, ...r) => f(x, p, o && o.ctx && o.ctx.dmgN != null && typeof text === 'string' ? text.replace(s3Rx('\\bthe amount of damage dealt(?=[.,])', 'g'), String(Math.max(0, Math.floor(+o.ctx.dmgN) || 0))) : text, o, ...r));
tapBonus = s3Wrap(tapBonus, (f, x, p, o, dry) => { if (!dry && G && G.rules) OX.s3.rider(x, p, o); return f(x, p, o, dry); });
