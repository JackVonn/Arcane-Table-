
/* ====================== u1 ====================== */
{
  /* ----- prices of abilities ----- */
  const part0 = S2.part, num0 = w => { const n = num1(String(w).trim()); return typeof n === 'number' ? n : null; };
  const u1Part = (t, cost) => {
    const own = o => { (cost.parts = cost.parts || []).push({ k: 's2', n: 0, t: t[0].toLowerCase() + t.slice(1), ...o }); return true; }; let m;
    if (rx('^put a card from your hand on top of your library$').test(t)) return own({ v: 'u1top', z: 'hand', n: 1 });
    if ((m = t.match(rx('^put (\\w+) cards from your graveyard on the bottom of your library$'))) && num0(m[1])) return own({ v: 'u1bot', z: 'graveyard', n: num0(m[1]) });
    if (rx('^reveal your hand$').test(t)) return own({ v: 'u1hand' });
    if (rx('^reveal the player you chose$').test(t)) return own({ v: 'u1who' });
    if (rx('^unattach an equipment from (?:~|this creature)$').test(t)) return own({ v: 'u1off', n: 1, onMe: 1, allP: 1, f: FILT('Equipment') });
    return false;
  };
  S2.part = (t0, cost) => u1Part(t0.trim(), cost) || part0(t0, cost);
}


// ----- rewordings: the same thing in words that are already read -----
{
  const RW = (a, b) => E1RW.push([rx(a, 'g'), b]);
  RW('^unless you pay \\{R\\}, whenever this creature blocks or becomes blocked by a creature this combat, that creature gains first strike until end of turn', 'you may pay {R}. If you don\'t, ~ gains "Whenever ~ blocks or becomes blocked by a creature, that creature gains first strike until end of turn." until end of combat');
  RW("\\bto that creature's or spell's controller\\b", "to that source's controller");
  RW('\\bfor each of them, you may reselect which player or permanent that creature is attacking\\b', 'you may reselect which player or permanent those creatures are attacking');
  RW('^for each attacking creature, you may reselect which player or permanent that creature is attacking\\b', 'you may reselect which player or permanent each attacking creature is attacking');
  RW('\\bup to one other target creature from the battlefield or creature card from a graveyard\\b', 'up to one other target creatures from the battlefield and/or creature cards from graveyards');
  RW("\\bif it's not a kree, ", "if it isn't a Kree, ");
  RW('\\bthat attacking creature\\b', 'that creature');
  RW('\\byou may draw cards equal to the number of opponents dealt damage this way\\. if you do, discard that many cards\\b', 'you may draw X cards, where X is the number of opponents dealt damage this way. If you do, discard a number of cards equal to the number of opponents dealt damage this way');
  RW('^you create a treasure token for each opponent dealt damage\\b', 'you create X Treasure tokens, where X is the number of opponents dealt damage this way');
  RW('\\bcreate a junk token for each opponent you attacked(?: this turn)?(?=\\.|$)', 'create X Junk tokens, where X is the number of opponents you attacked this turn');
  RW('\\bgets \\+1/\\+0 until end of turn for each \\{B\\} or \\{R\\} spent this way\\b', 'gets +X/+0 until end of turn, where X is the amount of {B} and {R} spent this way');
  RW('\\bif you rolled 6 or higher, instead create that token and a treasure token\\b', 'If you rolled 6 or higher, create a Treasure token');
  RW('\\bdeals damage equal to the excess to any target other than that permanent\\b', 'deals that much damage to any target other than that permanent');
  RW('^they may pay \\{2\\}\\. if they don\'t, creatures they control', 'that player may pay {2}. If they don\'t, creatures they control');
  RW('\\bif it was crewed by exactly two creatures, it gains\\b', 'if ~ was crewed by exactly two creatures, ~ gains');
}
// ----- general wordings -----
{
  const same = (o, f) => { const n = clone(o); return n ? f(n) : null; };
  S(['the game is a draw'], () => ({ a: 'u1draw' }));
  S(['after this combat phase, there is an additional combat phase'], () => ({ a: 'e3ph', l: ['attack'] }));
  S(['reselect which player or permanent {O} (is|are) attacking', 'you may reselect which player or permanent {O} (is|are) attacking'], e => ({ a: 'u1reat', o: e.O }));
  S(['discover again for the same value', 'discover that many'], () => ({ a: 'u1disc' }));
  S(['exile that many cards from the bottom of your library'], () => ({ a: 'u1bot', n: { q: 'that' } }));
  S(['exile {N} cards from the bottom of your library'], e => ({ a: 'u1bot', n: e.N }));
  S(['exile all but the bottom card of {P} library'], e => ({ a: 'u1allbut', p: e.P }));
  S(['put one of each of those kinds of counters on {O}'], e => ({ a: 'u1ctr', o: e.O, one: 1 }));
  S(['put the same number and kind of counters on {O}'], e => ({ a: 'u1ctr', o: e.O }));
  S(['copy {O}, except the copy is <x:[^.]+>', "copy {O}, except it's <x:an? \\d+/\\d+ [^.]+>"], e => { const ex = e1Exc("it's " + e.x); return ex ? { a: 'seq', l: [{ a: 'copy', o: e.O, n: 1 }, { a: 'u1exc', ex }] } : null; });
  S(["creatures they control can't attack <w:[A-Za-z]+> you control this turn"], e => ({ a: 'u1noJ', w: e.w.replace(rx('s$'), '') }));
  S(['gain control of that permanent for as long as that aura is attached to it'], () => ({ a: 'u1ctlA' }));
  S(['put a card you put into your graveyard this way into your hand'], () => ({ a: 'u1dread' }));
  S(['have the value of X become {N}', 'the value of X becomes {N}'], e => ({ a: 'u1xv', n: e.N }));
  S(['you get an additional upkeep step after this step'], () => ({ a: 'u1upk' }));
  S(['{O} is sacrificed by its controller'], e => ({ a: 'u1sac', o: e.O }));
  S(['roll {N} six-sided dice and store those results on (it|~|this creature)'], e => ({ a: 'u1store', n: e.N }));
  S(["you may reroll any number of (this creature|~)'s stored results"], () => ({ a: 'u1reroll' }));
  S(['each {A} in your graveyard gains <k:unearth \\{[^.]+\\}> until end of turn'], e => (FILT(e.A) ? { a: 'u1gyab', f: FILT(e.A), k: e.k } : null));
  S(['add an additional one mana of any color', '(that player|its controller) adds one mana of any type that land produced', 'add an additional one mana of any type that land produced for each other land you control with the same name as it', 'add an additional \\{C\\}'], () => ({ a: 'u1mana' }));
  CX(['(~|it|this vehicle|this permanent) was crewed by exactly {N} creatures?'], e => ({ c: 'u1crew', n: e.N }));
  CX(['(they|that player) were attacked this turn by {A} you controlled', '(they|that player) was attacked this turn by {A} you controlled'], e => { const f = FILT(e.A.replace(rx('^(?:an?|one or more) '), '')); return f ? { c: 'u1atkd', f } : null; });
  CX(['an? <a:[a-z]+>, <b:[a-z]+>, or spell you controlled dealt damage to it this turn'], e => ({ c: 'u1hurt', l: [e.a, e.b] }));
  CX(['mana from a treasure was spent to cast it or activate it'], () => ({ c: 'u1trea' }));
  CX(['none of them were cast or no mana was spent to cast them'], () => ({ c: 'u1free' }));
  CX(['at least one permanent or player was dealt exactly {N} of that damage'], e => ({ c: 'u1exact', n: e.N }));
  CX(['(you rolled|the roll was|the result was|the result is) {N} or higher'], e => ({ c: 'u1roll', n: e.N }));
  CX(['any of those results was {N} or higher'], e => ({ c: 'u1roll', n: e.N, any: 1 }));
  CX(['it has the same name as one of the cards exiled with (this artifact|~)'], () => ({ c: 'u1helix' }));
  QX(['the number of opponents dealt damage this way'], () => ({ q: 'u1opp' }));
  QX(['the number of opponents you attacked this turn'], () => ({ q: 'u1oatk' }));
  QX(['the amount of \\{B\\} and \\{R\\} spent this way'], () => ({ q: 'u1paid', c: 'BR' }));
  QX(['the amount of \\{E\\} you have'], () => ({ q: 'u1en' }));
  QX(['the greatest number of stored results on it of the same value'], () => ({ q: 'u1dice' }));
  QX(["that player's life total as the turn began"], () => ({ q: 'u1life0' }));
  QX(['the number of instant and sorcery spells cast before that spell this turn'], () => ({ q: 'u1isb' }));
  NX(['each creature it blocked this combat'], () => ({ q: 'u1blk' }));
  NX(['each battle they protect'], () => ({ q: 'u1bat' }));
  NX(['all creatures banded with it'], () => ({ q: 'u1band' }));
  NX(['each blocked creature'], () => ({ q: 'u1blkd' }));
  NX(["any target of an opponent's choice"], () => same(NP('any target'), o => { o.e3c = 'opp'; return o; }));
  NX(['any target other than that permanent'], () => same(NP('any target'), o => { o.e1t = 'u1else'; return o; }));
  PX(['the controller of those creatures'], () => ({ p: 'u1ctl' }));
  PX(["each of those opponents'", 'each of those opponents'], () => ({ p: 'u1hit' }));
  TT(['{%} taps? {@} for \\{C\\}'], e => ({ ev: 'mana', by: e['%'], o: e['@'], col: 'C' }));
}
// ----- whole texts that are one card's own business -----
{
  const L1 = e1_L1, D = e1_D1, un = (l, k) => l.filter(r => !k.some(q => q.uid === r.uid));
  L1('choose target player and any number of target attacking creatures their opponents control\\. those creatures are now attacking that player', { t: ['any number of target attacking creatures'], p: ['target player'], pat: () => ['u1opp'], pol: [1] }, async (X, n) => { const p = seatsOf(X, n.p[0])[0]; let k = 0; if (p != null && alive(p)) for (const r of e1_T1(X, n)) if (onBF(r) && r.x.atkP != null && r.p !== p) { u1SetAtk(r, p, null); k++; say(X, cn(r) + ' is attacking ' + nm(p) + ' now'); } X.did = k > 0; });
  L1('choose another target creature you control and target creature an opponent controls\\. you may have the chosen creatures fight each other\\. whenever a creature that fought this way dies this turn, you draw a card', { t: ['another target creature you control', 'target creature an opponent controls'], pol: [1, -1] }, async (X, n) => {
    const a = e1_T1(X, n, 0)[0], b = e1_T1(X, n, 1)[0]; X.did = false; if (!onBF(a) || !onBF(b)) return; const pa = pt(a.x, a.p), pb = pt(b.x, b.p);
    if (!(await ask.yes(X, X.me, 'have ' + cn(a) + ' and ' + cn(b) + ' fight each other?', pa[0] >= pb[1] - (b.x.dmg || 0) || pa[1] - (a.x.dmg || 0) > pb[0]))) return;
    for (const r of [a, b]) { e1_me1(X, r); await D(X, 'When that creature dies this turn, draw a card.'); } await A.fight(X, { s: e2us([a.uid]), b: e2us([b.uid]) }); X.did = true; });
  L1('separate all creatures that player controls into two piles\\. only creatures in the pile of their choice can attack this turn', {}, async X => {
    const p = X.thatP != null ? X.thatP : G.active, l = G.players[p].z.battlefield.filter(x => isCreature(x) && !x.emblem).map(x => ref(x.uid)); if (!l.length) return;
    const w = r => Math.max(0, pt(r.x, r.p)[0]); let half = []; { let a = 0, b = 0; for (const r of l.slice().sort((q, v) => w(v) - w(q))) if (a <= b) { half.push(r); a += w(r) + 0.1; } else b += w(r) + 0.1; }
    const one = G.players[X.me].bot ? half : await ask.objs(X, X.me, l, 0, l.length, 'tick the creatures of the first pile (the others are the second pile)', 'low'), two = un(l, one), t = q => q.map(cn).join(', ') || 'an empty pile', sum = q => q.reduce((s, r) => s + w(r), 0);
    say(X, 'the piles are [' + t(one) + '] and [' + t(two) + ']'); const i = await ask.option(X, p, 'which pile can attack this turn?', [t(one), t(two)], sum(one) >= sum(two) ? 0 : 1), no = (i ? one : two).map(r => ref(r.uid)).filter(onBF);
    say(X, nm(p) + ' chooses [' + t(i ? two : one) + ']'); if (no.length) { e1_me1(X, no); await D(X, "Those creatures can't attack this turn."); } });
  L1('you may cast an artifact spell from your hand or graveyard by paying life equal to its mana value rather than paying its mana cost', {}, async X => { const pl = G.players[X.me]; await e1CastSome(X, [...pl.z.hand, ...pl.z.graveyard].filter(x => typeIs(String(x.card.type || '').split(' // ')[0], 'artifact')).map(x => ref(x.uid)), { life: 1, hi: 1 }); });
  L1('you may pay \\{1\\}\\{R/W\\}\\. if you do, copy that ability for each other creature you control that ability could target\\. each copy targets a different one of those creatures', {}, async X => {
    const a = X.c.spell != null ? ref(X.c.spell) : null; X.did = false; if (!a || a.zone !== 'stack' || !a.x.abil) return; const ab = a.x.abil, prog = effectProgram(ab.text), tg = ab.tg || [], sr = findInst(ab.src), sx = sr ? sr.x : { uid: ab.src, card: { id: a.x.card.id, name: ab.srcName } };
    const could = r => { const to = { k: 'perm', uid: r.uid, p: r.p }; OX_TX = ab.x; return tg.some(Boolean) && tg.every((t, i) => !t || !prog.T[i] || candidates(prog.T[i], X.me, sx).some(c => c.k !== 'player' && c.uid === to.uid)); };
    const l = G.players[X.me].z.battlefield.filter(x => isCreature(x) && x.uid !== X.src && !x.emblem).map(x => ref(x.uid)).filter(could); if (!l.length) { say(X, 'there is no other creature that ability could target'); return; }
    if (!planPayment(X.me, parseCost('{1}{R/W}')) || !(await ask.yes(X, X.me, 'pay {1}{R/W} to copy that ability for ' + l.map(cn).join(', ') + '?', a.p === X.me))) return; await doit(X, { a: 'pay', mana: '{1}{R/W}' }); if (!X.did) return;
    for (const r of l) { const c2 = pushAbility(sx, X.me, ab.text, { ...JSON.parse(JSON.stringify(ab)), again: true, src: undefined, srcName: undefined, text: undefined }); if (!c2) continue; c2.abil.src = ab.src; c2.abil.srcName = ab.srcName; c2.abil.text = ab.text; c2.abil.tg = tg.map(t => (t ? { k: 'perm', uid: r.uid, p: r.p } : t)); say(X, 'a copy of that ability targets ' + cn(r)); } X.did = true; });
  L1('choose creatures you control one at a time until each creature you control has been chosen\\. each of those creatures gets \\+1/\\+1 until end of turn for each creature chosen before it', {}, async X => { let l = G.players[X.me].z.battlefield.filter(x => isCreature(x) && !x.emblem).map(x => ref(x.uid)); const row = []; while (l.length) { const r = (await ask.objs(X, X.me, l, 1, 1, 'who is next in the parade? (+' + row.length + '/+' + row.length + ' for it)', 'low'))[0] || l[0]; row.push(r); l = un(l, [r]); } for (let i = 1; i < row.length; i++) await A.pump(X, { s: e2us([row[i].uid]), m: [i, i], dur: 'eot' }); if (row.length) say(X, 'the parade: ' + row.map(cn).join(', ')); });
  L1('you may reveal the top card of your library\\. do this only once each turn\\. whenever you reveal a card with mana value less than the result this way, you may exile it\\. if you do, you may play it this turn', {}, async X => {
    const s = ref(X.src), r = e1_topX(X.me, 1)[0]; if (!r || (s && s.x.u1once === turnKey()) || !(await ask.yes(X, X.me, 'reveal the top card of your library? (you rolled ' + X.roll + ')', true))) return; if (s) s.x.u1once = turnKey(); say(X, nm(X.me) + ' reveals ' + cn(r));
    if (!(cmcOf(r.x) < X.roll) || !(await ask.yes(X, X.me, 'exile ' + cn(r) + '? You may play it this turn', true))) return; const l = await e1_exTop(X, X.me, 1); e1Perm(X, l, { land: 1 }); });
  const wear = async (X, r, c) => { const s = ref(X.src); if (!onBF(r) || !onBF(s) || s.x.att !== r.uid || !c) { X.did = false; return; } const x = r.x, own = x.base || x.card; x.cl = cloneCard(own, exCard(X, c, {}, r), { mods: [], line: 'copy:' + r.uid }, own.id); delete x.clT; delete x.clCtr; x.e1till = { att: X.src }; bandSync(x); G.seq++; X.did = true; say(X, String(own.name).split(' // ')[0] + ' is a copy of ' + String(c.name).split(' // ')[0] + ' for as long as ' + cn(s) + ' is attached to it'); };
  const host = X => { const s = ref(X.src), u = X.it[0] != null ? X.it[0] : s && s.x.att; return u != null ? ref(u) : null; };
  L1('for as long as this equipment remains attached to (?:it|~), that creature becomes a copy of a creature card exiled with this equipment', {}, async X => { const r = host(X), l = heldBy(X).map(ref).filter(q => q && typeIs(String(q.x.card.type || '').split(' // ')[0], 'creature')); if (!r || !l.length) return; const c = l.length > 1 ? await e1_pick1(X, X.me, l, 1, 'become a copy of which exiled card?', 'high') : l[0]; if (c) await wear(X, r, c.x.card); });
  L1('for as long as this equipment remains attached to (?:it|~), you may have that creature become a copy of (another target creature you control)', { t: ['$1'], at: ['u1host'], pol: [1] }, async (X, n) => { const r = host(X), t = e1_T1(X, n)[0]; if (!onBF(r) || !onBF(t) || r.uid === t.uid || !(await ask.yes(X, X.me, 'have ' + cn(r) + ' become a copy of ' + cn(t) + ' while it is equipped?', worth(t) > worth(r)))) return; await wear(X, r, bandCardNow(t.x, 'copy')); });
  L1("create a legendary black aura curse enchantment token named selenia's curse attached to (target opponent)\\. the token has enchant player and \"if enchanted player would lose life, they lose twice that much life instead\\.?\"", { p: ['$1'] }, async (X, n) => { const p = seatsOf(X, n.p[0])[0]; if (p == null || !alive(p)) return; const made = makeTok(X.me, { id: 'tok-u1-selenias-curse', name: "Selenia's Curse", type: 'Token Legendary Enchantment — Aura Curse', mana: '', cmc: 0, col: 'B', ci: 'B', pt: '', loy: '', img: '', sm: '', back: '', text: 'Enchant player\nIf enchanted player would lose life, they lose twice that much life instead.' }, 1); const us = []; for (const pl of G.players) for (const x of pl.z.battlefield) if (x.token && x.card.id === 'tok-u1-selenias-curse' && x.attP == null) { x.attP = p; delete x.orphan; us.push(x.uid); } tag(X, 'created', us); if (us.length) mention(X, us); X.did = us.length > 0; say(X, "Selenia's Curse is attached to " + nm(p)); });
  L1("you may exile a card from your hand with a number of time counters on it equal to its mana value\\. if it doesn't have suspend, it gains suspend", {}, async X => { X.did = false; const r = await e1_pick1(X, X.me, G.players[X.me].z.hand.map(x => ref(x.uid)).filter(r => !e1_landX(r) || !G.players[X.me].bot), 0, 'exile which card from your hand with time counters equal to its mana value?', 'high'); if (!r) return; const v = cmcOf(r.x); await moveTo(X, [r], { z: 'exile' }); const f = findInst(r.uid); if (!f || f.zone !== 'exile') return; if (v > 0) { f.x.counters = { ...(f.x.counters || {}), time: v }; if (!e1_landX(ref(r.uid))) f.x.susp = true; } G.seq++; X.did = true; say(X, cn(ref(r.uid)) + ' has ' + v + ' time counter' + (v === 1 ? '' : 's') + (v > 0 ? ' and is suspended' : '')); });
  L1('each player reveals the top card of their library\\. the player who reveals the card with the greatest mana value may change the target or targets\\. if two or more cards are tied for greatest, the target or targets remain unchanged\\. changing targets this way doesn\'t trigger abilities of permanents named (?:~|psychic battle)', {}, async X => {
    const l = []; for (const p of seatsOf(X, { p: 'all' })) { const r = e1_topX(p, 1)[0]; if (r) { l.push([p, cmcOf(r.x)]); say(X, nm(p) + ' reveals ' + cn(r) + ' (mana value ' + cmcOf(r.x) + ')'); } } if (!l.length) return; const m = Math.max(...l.map(q => q[1])), t = l.filter(q => q[1] === m), s = X.c.spell != null ? ref(X.c.spell) : null;
    if (t.length > 1) { say(X, 'the greatest mana value is tied, so the targets stay as they are'); return; } if (!s || s.zone !== 'stack') { say(X, 'that spell or ability is not on the stack any more'); return; } EXP.u1pb = 1; try { await e1Retarget(X, s, t[0][0], null, 0); } finally { EXP.u1pb = 0; } });
  L1("(?:if you've cast a noncreature spell this turn, )?reveal the top five cards of your library\\. for each card type among noncreature spells you've cast this turn, you may put a card of that type from among the revealed cards into your hand\\. put the rest on the bottom of your library in a random order", {}, async X => {
    const ty = w => String(w || '').split(' // ')[0], L = ['Artifact', 'Battle', 'Creature', 'Enchantment', 'Instant', 'Kindred', 'Land', 'Planeswalker', 'Sorcery'], cast = s2T().cast.filter(c => c.p === X.me && !c.fd && !typeIs(ty(c.card.type), 'creature')), ts = L.filter(w => cast.some(c => typeIs(ty(c.card.type).replace('Tribal', 'Kindred'), w.toLowerCase()))); if (!cast.length) return;
    let l = e1_topX(X.me, 5); if (!l.length) return; say(X, nm(X.me) + ' reveals ' + l.map(cn).join(', ')); const got = []; for (const w of ts) { const c = l.filter(r => typeIs(ty(r.x.card.type).replace('Tribal', 'Kindred'), w.toLowerCase())), r = c.length ? await e1_pick1(X, X.me, c, 0, 'put ' + (rx('^[AEIOU]').test(w) ? 'an ' : 'a ') + w.toLowerCase() + ' card into your hand', 'high') : null; if (r) { got.push(r); l = un(l, [r]); } }
    if (got.length) await moveTo(X, got, { z: 'hand' }); if (l.length) { e1_me1(X, l); await D(X, 'Put those cards on the bottom of your library in a random order.'); } });
  L1('if it has the same name as one of the cards exiled with (?:this artifact|~), you may copy the other\\. if you do, you may cast the copy without paying its mana cost', {}, async X => { const s = X.c.spell != null ? ref(X.c.spell) || ghost(X, X.c.spell) : null, h = heldBy(X).map(ref).filter(Boolean), nm1 = s ? nameOf(s) : '', a = h.find(r => nameOf(r) === nm1), o = a && h.find(r => r.uid !== a.uid); X.did = false; if (!o || !(await ask.yes(X, X.me, 'copy ' + cn(o) + ' and cast the copy without paying its mana cost?', true))) return; X.copyOf = [o.uid]; mention(X, [o.uid]); await A.cast(X, { a: 'cast', o: { q: 'those' }, free: 1 }, 1); X.copyOf = []; });
  L1('that player exiles it\\. if the player does, they may cast a spell from among other cards exiled with this artifact without paying its mana cost', {}, async X => { const s = X.c.spell != null ? ref(X.c.spell) : null, p = s ? s.p : null; X.did = false; if (!s || s.zone !== 'stack') return; const l = heldBy(X).filter(u => u !== s.uid); await A.exile(X, { a: 'exile', o: e2us([s.uid]) }); const f = findInst(s.uid), me = ref(X.src); if (f && f.zone !== 'exile' && !s.x.copy) { X.did = false; return; } if (me && f && !(me.x.oxEx || []).includes(s.uid)) me.x.oxEx = [...(me.x.oxEx || []), s.uid]; await e1CastSome(X, l.map(ref).filter(Boolean), { free: 1, hi: 1, p }); });
  L1("you may have an opponent gain control of it\\. if you do, it's goaded for as long as they control it", {}, async X => { const s = ref(X.src), l = e1_opp1(X); X.did = false; if (!onBF(s) || s.p !== X.me || !l.length || !(await ask.yes(X, X.me, 'have an opponent gain control of ' + cn(s) + '?', true))) return; const p = await ask.player(X, X.me, 'which opponent gains control of ' + cn(s) + '?', l); if (p == null) return; moveInst(s.uid, p, 'battlefield'); const f = findInst(s.uid); if (!f || f.p !== p) return; f.x.u1goad = { by: X.me, p }; X.did = true; G.seq++; say(X, nm(p) + ' gains control of ' + cn(s) + '; it is goaded for as long as they control it'); });
  L1("exile the top card of each of those opponents' libraries\\. you may play those cards this turn, and you may spend mana as though it were mana of any color to cast those spells", {}, async X => { const l = []; for (const p of E3P.u1hit(X)) l.push(...await e1_exTop(X, p, 1)); if (l.length) e1Perm(X, l, { land: 1, any: 1 }); X.did = l.length > 0; });
  L1('you may exile one of them from your graveyard\\. if you do, you may cast it this turn', {}, async X => { const r = await e1_pick1(X, X.me, X.those.map(ref).filter(q => q && q.zone === 'graveyard' && q.p === X.me && !e1_landX(q)), 0, 'exile which discarded card? You may cast it this turn', 'high'); X.did = false; if (!r) return; await moveTo(X, [r], { z: 'exile' }); const f = ref(r.uid); if (f && f.zone === 'exile') { e1Perm(X, [f], {}); X.did = true; } });
  L1("you may put one of those cards with that name into its owner's hand\\. then if there are no cards exiled with (?:this enchantment|~), sacrifice it\\. if you do, take an extra turn after this one", {}, async X => { const u = X.c.spell != null ? X.c.spell : X.it[0], s = u != null ? ref(u) || ghost(X, u) : null, w = s ? nameOf(s) : '', l = heldBy(X).map(ref).filter(r => r && r.uid !== u && nameOf(r) === w); if (l.length && await ask.yes(X, X.me, 'put ' + cn(l[0]) + " into its owner's hand?", true)) { await moveTo(X, [l[0]], { z: 'hand' }); } if (heldBy(X).length) return; const m = ref(X.src); if (!onBF(m) || m.p !== X.me) return; await D(X, 'Sacrifice ~.'); if (!onBF(ref(X.src))) await D(X, 'Take an extra turn after this one.'); });
}

// ----- second half: one card at a time, and what they share -----
{
  const RW = (a, b) => E1RW.push([rx(a, 'g'), b]), L1 = e1_L1, D = e1_D1, un1 = X => ref(X.src), num0 = t => num1(t);
  const same = (o, f) => { const n = clone(o); return n ? f(n) : null; };

  // names first printed in an old set (rules 206.3a to c): City in a Bottle, Golgothian Sylex, Apocalypse Chime
  e2SUF('with a name originally printed in the (antiquities|homelands|arabian nights) expansion$', m => [{ m: 'u1set', v: String(m[1]).toLowerCase() }]);
  RW('^each nontoken permanent with a name originally printed in the ([a-z ]+) expansion is sacrificed by its controller$', s => s.replace(rx('^each nontoken permanent (.+) is sacrificed by its controller$'), 'each player sacrifices all nontoken permanents $1'));
  S(['each player sacrifices all <x:(?:other )?nontoken permanents with a name originally printed in the [a-z ]+ expansion>', 'each player sacrifices all <x:(?:other )?nontoken permanents with a name originally printed in the [a-z ]+ expansion> on the battlefield'], e => { const f = FILT(e.x.replace(rx('^other '), '')); return f ? { a: 'u1sac', o: { q: 'all', f, ...(rx('^other ').test(e.x) ? { other: 1 } : {}) } } : null; });
  TT(['there are one or more other nontoken permanents with a name originally printed in the <x:[a-z ]+> expansion on the battlefield'], e => ({ ev: 'state', c: { c: 'u1set', v: e.x.toLowerCase() } }));

  // Cycle of Life
  NX(['target creature you cast this turn'], () => same(NP('target creature'), o => { o.f.mods = [...(o.f.mods || []), { m: 'u1cast' }]; return o; }));

  // loyalty: "Activate only if there are twenty-five or more loyalty counters among Jaces you control."  "… two more times this turn"
  CX(['there are {N} or more loyalty counters among <w:[a-z]+?>s you control'], e => ({ c: 'u1loyn', n: e.N, w: e.w }));
  S(["you may activate (~|this planeswalker)'s loyalty ability <n:one|two|three> more times? this turn"], e => ({ a: 'u1loy', n: num0(e.n) }));

  S(['~ deals {N} damage to a creature or player', '~ deals damage equal to {Q} to a creature or player', 'this creature deals {N} damage to a creature or player', 'it deals {N} damage to a creature or player'], e => ({ a: 'u1cp', n: e.N != null ? e.N : e.Q }));

  // what stands in the text of an instant or sorcery but works from the graveyard, or while it is on the stack
  L1("at the beginning of your upkeep, if this card is in your graveyard.+", {}, async () => { });
  L1("whenever [^.]+?, if this card is in your graveyard, .+", {}, async () => { });
  L1("as long as (?:~|this spell) is on the stack, each creature has .+", {}, async () => { });

  // events: coins, bending, the end of a vote, choices made at random
  TT(['{%} flips? (a coin|one or more coins)'], e => ({ ev: 'coin', by: e['%'], u1any: 1 }));
  TT(['{%} <k:earthbends?|airbends?|firebends?>'], e => ({ ev: 'kw', k: e.k.replace(rx('s$'), ''), by: e['%'] }));
  TT(['you do something at random'], () => ({ ev: 'kw', k: 'u1rnd', by: { p: { p: 'you' } } }));
  CX(["you've done all four this turn"], () => ({ c: 'u1bend' }));
  S(['each opponent who voted for a choice you voted for creates a treasure token'], () => ({ a: 'u1voteT' }));
  PX(['each opponent who voted for a choice you voted for'], () => ({ p: 'u1vot', y: 1 })); PX(["each opponent who voted for a choice you didn't vote for"], () => ({ p: 'u1vot', y: 0 })); PX(['you and each opponent who voted for a choice you voted for'], () => ({ p: 'u1vot', y: 1, me: 1 }));
  QX(["the number of opponents who voted for a choice you didn't vote for"], () => ({ q: 'u1voteN' }));
  L1('if that spell or ability has a single target, reselect its target at random', {}, async X => { const s = X.c.spell != null ? ref(X.c.spell) : null; X.did = false; if (s && s.zone === 'stack') X.did = await A.u1any(X, s); });

  // two chosen players (Sower of Discord)
  TT(['damage is dealt to one of the chosen players'], () => ({ ev: 'damage', to: { l: [{ pl: { p: { p: 'u1two' } } }] }, got: 1 }));
  L1('the other chosen player also loses (that much|\\d+) life', {}, async (X, n, m) => { const s = ref(X.src) || srcObj(X), l = ((s && (s.x || s).chosenPs) || []), o = l.find(p => p !== X.thatP), k = Math.max(0, +m[0] || X.n || 0); X.did = false; if (o == null || !alive(o) || !k) return; const by = X.by; X.by = o; await A.life(X, { a: 'life', sg: -1, n: k }); X.by = by; });

  // the player who has a contract (Miss Highwater)
  CX(['that player has no contract counter'], () => ({ c: 'u1contr' }));
  L1("(?:if that player has no contract counter, )?that player may discard their hand\\. if they do, they draw seven cards and get a contract counter\\. for as long as they have a contract counter, when they lose the game, for each artifact and creature they controlled, create a token that's a copy of it", {}, async X => {
    const p = X.c.hitP != null ? X.c.hitP : X.thatP; X.did = false; if (p == null || !alive(p) || G.players[p].u1contr) return; const h = G.players[p].z.hand;
    if (!(await ask.yes(X, p, 'discard your hand (' + h.length + ' card' + (h.length === 1 ? '' : 's') + '), draw seven cards and get a contract counter? If you lose the game, ' + nm(X.me) + ' gets a copy of each artifact and creature you controlled', h.length < 4))) return;
    X.thatP = p; const l = h.map(x => ref(x.uid)); if (l.length) { e1_me1(X, l); BATCH = newBatch(); for (const r of l) { log(nm(p) + ' discards ' + r.x.card.name); moveInst(r.uid, r.x.owner, 'graveyard'); } BATCH = null; } draw(p, 7); G.players[p].u1contr = { by: X.me, src: X.src, name: X.c.name }; G.seq++; X.did = true; say(X, nm(p) + ' has a contract counter'); });
  L1("create a token that's a copy of each artifact and creature that player controlled", {}, async X => { const l = (X.u1 && X.u1.cards) || []; for (const c of l) { makeTok(X.me, { ...c, id: 'tokcopy-' + c.id, type: rx('^Token ').test(c.type || '') ? c.type : 'Token ' + (c.type || '') }, 1); } X.did = l.length > 0; say(X, l.length ? nm(X.me) + ' creates a copy of ' + l.map(c => String(c.name).split(' // ')[0]).join(', ') : 'there was nothing to copy'); });

  // Snowfall: carried out while the Island is tapped (runtime.js); no use of the stack
  L1('its controller gets an additional \\{u\\}, or \\{u\\}\\{u\\} if that island is snow, kept for cumulative upkeep costs', {}, async () => { });

  // Ice Cauldron
  L1('you may exile a nonland card from your hand\\. you may cast that card for as long as it remains exiled\\. put a charge counter on (?:this artifact|~) and note the type and amount of mana spent to pay this activation cost', {}, async X => {
    const s = ref(X.src), m = { ...EXP.u1mana(X) }, l = G.players[X.me].z.hand.map(x => ref(x.uid)).filter(r => !e1_landX(r)), r = l.length ? await e1_pick1(X, X.me, l, 0, 'exile a nonland card from your hand? You may cast it for as long as it stays in exile', 'high') : null;
    if (r) { e1_me1(X, r); await D(X, 'Exile that card. You may cast that card for as long as it remains exiled.'); }
    if (!onBF(s)) return; const f = r && findInst(r.uid); putCounters(s.x, s.p, 'charge', 1, X.me); s.x.u1ice = { mana: m, u: f && f.zone === 'exile' ? r.uid : (s.x.u1ice || {}).u }; G.seq++; const t = Object.entries(m).map(([c, n]) => ('{' + c + '}').repeat(n)).join(''); say(X, 'noted: ' + (t || 'no mana')); X.did = true; });
  L1("add (?:this artifact|~)'s last noted type and amount of mana\\. spend this mana only to cast the last card exiled with (?:this artifact|~)", {}, async X => {
    const s = ref(X.src) || srcObj(X), I = ((s && (s.x || s).u1ice) || {}), m = I.mana || {}, pl = G.players[X.me], f = I.u != null ? findInst(I.u) : null; let k = 0; X.did = false;
    for (const c in m) for (let i = 0; i < m[c]; i++) { (pl.rpool = pl.rpool || []).push({ c, only: 'to cast the card numbered ' + (I.u != null ? I.u : -1) }); k++; } G.seq++; X.did = k > 0; say(X, k ? 'adds ' + Object.entries(m).map(([c, n]) => ('{' + c + '}').repeat(n)).join('') + ', only to cast ' + (f ? f.x.card.name : 'the card exiled with it') : 'no mana was noted'); });

  // Noctis: he comes back once the attackers of his owner's next turn have been declared
  L1("exile ~\\. return it to the battlefield under its owner's control tapped and attacking at the beginning of that player's next declare attackers step\\. it can't be blocked that combat", {}, async X => {
    const s = ref(X.src); X.did = false; if (!onBF(s)) return; const o = s.x.owner; await A.exile(X, { a: 'exile', o: { q: 'self' } }); const f = findInst(s.uid); if (!f || f.zone !== 'exile') return; (G.u1Nc = G.u1Nc || []).push({ u: s.uid, p: o, name: X.c.name }); X.did = true; say(X, 'it returns tapped and attacking in ' + nm(o) + "'s next declare attackers step"); });
  L1("return the exiled card numbered (\\d+) to the battlefield tapped and attacking\\. it can't be blocked this combat", {}, async (X, n, m) => {
    const f = findInst(+m[0]), p = X.me; X.did = false; if (!f || f.zone !== 'exile') { say(X, 'the card is not in exile any more'); return; } const l = e1_opp1(X); if (!l.length) return;
    const d = l.length > 1 ? await ask.player(X, p, String(f.x.card.name).split(' // ')[0] + ' comes back attacking: which player?', l) : l[0]; await putOntoA(f.x, p, true, false); const g = findInst(f.x.uid); if (!onBF(g) || !isCreature(g.x)) return;
    joinAttack(g.x, d, null); g.x.tapped = true; e1_me1(X, ref(g.x.uid)); await D(X, "It can't be blocked this turn."); G.seq++; X.did = true; say(X, cn(ref(g.x.uid)) + ' is attacking ' + nm(d)); if (phase() === 'attack') EXP.u1step(); });

  // Magar: the card lies on the battlefield as a 3/3 creature without a name of its own
  L1('note the name of target instant or sorcery card in your graveyard and put it onto the battlefield face down\\. it\'s a 3/3 creature with .+', { t: ['target instant or sorcery card in your graveyard'] }, async (X, n) => {
    const r = e1_T1(X, n)[0]; X.did = false; if (!r || r.zone !== 'graveyard') return; const x = r.x, own = x.base || x.card; note(X, r.uid);
    const f0 = findInst(x.uid); f0.x.u1mg = { c: JSON.parse(JSON.stringify(own)) }; EXP.u1put(f0, X.me, { id: 'u1magar', name: 'Face-down creature', mana: '', cmc: 0, col: '', type: 'Creature', pt: '3/3', text: 'Whenever this creature deals combat damage to a player, you may create a copy of the card with the noted name. You may cast the copy without paying its mana cost.' });
    const g = ref(x.uid); if (!onBF(g)) return; g.x.exLv = true; e1_me1(X, g); X.did = true; G.seq++; say(X, String(own.name).split(' // ')[0] + ' is a face-down 3/3 creature'); });
  L1('you may create a copy of the card with the noted name\\. you may cast the copy without paying its mana cost', {}, async X => { const s = ref(X.src) || srcObj(X), c = s && (s.x || s).u1mg && (s.x || s).u1mg.c; X.did = false; if (!c || !(await ask.yes(X, X.me, 'create a copy of ' + String(c.name).split(' // ')[0] + ' and cast it without paying its mana cost?', true))) return;
    const y = inst(c, X.me); y.u1gone = 1; G.players[X.me].z.exile.push(y); X.copyOf = [y.uid]; mention(X, [y.uid]); try { await A.cast(X, { a: 'cast', o: { q: 'those' }, free: 1 }, 1); } finally { X.copyOf = []; for (const pl of G.players) pl.z.exile = pl.z.exile.filter(q => q !== y); G.seq++; } });

  // Blood of the Martyr, Guardian Angel, Shaman's Trance: what may be done for the rest of the turn is a line of its own that works at once
  L1('until end of turn, if damage would be dealt to any creature, you may have that damage dealt to you instead', {}, async X => { EXP.u1emb(X, '{0}: Choose the creatures whose damage is dealt to you this turn.'); await EXP.u1blood(X); X.did = true; });
  L1('choose the creatures whose damage is dealt to you this turn', {}, async X => { await EXP.u1blood(X); });
  L1('prevent the next x damage that would be dealt to any target this turn\\. until end of turn, you may pay \\{1\\} any time you could cast an instant\\. if you do, prevent the next 1 damage that would be dealt to that permanent or player this turn', { t: ['any target'], pol: [1] }, async (X, n) => {
    const t = (X.c.tg || [])[n.ti || 0]; X.did = false; if (!t) return; const to = t.k === 'player' ? { s: [t.p] } : { u: [t.uid] }; EXP.u1prev(X, to, Math.max(0, X.x || 0)); const y = EXP.u1emb(X, '{1}: Prevent the next 1 damage that would be dealt to the noted target this turn.'); y.u1ga = to; X.did = true; });
  L1('prevent the next 1 damage that would be dealt to the noted target this turn', {}, async X => { const s = ref(X.src); X.did = false; if (s && s.x.u1ga) { EXP.u1prev(X, s.x.u1ga, 1); X.did = true; } });
  L1("other players can't play lands or cast spells from their graveyards this turn\\. you may play lands and cast spells from other players' graveyards this turn as though those cards were in your graveyard", {}, async X => { (G.u1gy = (G.u1gy || []).filter(e => e.k === turnKey())).push({ k: turnKey(), p: X.me, name: X.c.name }); EXP.u1emb(X, "Your opponents can't play land cards from graveyards.\n{0}: Play a card from another player's graveyard as though it were in yours."); X.did = true; say(X, 'only ' + nm(X.me) + ' may play cards from graveyards this turn'); if (G.players[X.me].bot) await EXP.u1gyPlay(X); });
  L1("play a card from another player's graveyard as though it were in yours", {}, async X => { await EXP.u1gyPlay(X); });

  // Minamo's Meddling
  L1("counter target spell\\. that spell's controller reveals their hand, then discards each card with the same name as a card spliced onto that spell", { t: ['target spell'], pol: [-1] }, async (X, n) => {
    const r = e1_T1(X, n)[0]; X.did = false; if (!r) return; const p = r.p, ns = (r.x.u1spl || []).map(n => String(n).split(' // ')[0].toLowerCase()); e1_me1(X, r); await D(X, 'Counter that spell.'); const h = G.players[p].z.hand.map(x => ref(x.uid)); if (h.length) await show(X, h, 'the hand of ' + nm(p)); say(X, nm(p) + ' reveals their hand');
    const l = h.filter(q => ns.includes(nameOf(q))); for (const q of l) { log(nm(p) + ' discards ' + cn(q), 't'); moveInst(q.uid, q.x.owner, 'graveyard'); } X.did = true; });

  // Cruel Entertainment
  L1("choose target player and another target player\\. the first player controls the second player during the second player's next turn, and the second player controls the first player during the first player's next turn", { p: ['target player', 'another target player'], pol: [0, 0] }, async (X, n) => {
    const a = seatsOf(X, n.p[0])[0], b = seatsOf(X, n.p[1])[0]; X.did = false; if (a == null || b == null || a === b) return; (G.e3CQ = G.e3CQ || []).push({ p: b, by: a, name: X.c.name }, { p: a, by: b, name: X.c.name }); X.did = true; say(X, nm(a) + ' will control ' + nm(b) + ' during ' + nm(b) + "'s next turn, and the other way round"); });

  // Pure Intentions, Peace Talks: a line that holds for a while
  L1('whenever a spell or ability an opponent controls causes you to discard cards this turn, return those cards from your graveyard to your hand', {}, async X => { EXP.u1emb(X, 'Whenever a spell or ability an opponent controls causes you to discard a card, return that card from your graveyard to your hand.'); X.did = true; });
  L1("this turn and next turn, creatures can't attack, and players and permanents can't be the targets of spells or activated abilities", {}, async X => { const y = EXP.u1emb(X, "Creatures can't attack.\nPlayers and permanents can't be the targets of spells or activated abilities."); delete y.oxTill; y.u1exp = { n: 2, k: turnKey() }; X.did = true; });

  // Torrent of Lava
  L1('prevent the next 1 damage that would be dealt to (?:this creature|~) by ([^.]+) this turn', {}, async (X, n, m) => { const s = stackItems().filter(f => !f.x.abil && String(f.x.card.name).split(' // ')[0].toLowerCase() === m[0].toLowerCase()), t = ref(X.src); X.did = false; if (!s.length || !onBF(t)) return; EXP.u1prev(X, { u: [t.uid] }, 1, { u: s.map(f => f.x.uid) }); X.did = true; });

  // Word of Command
  L1('look at target opponent\'s hand and choose a card from it\\. you control that player until (?:~|word of command) finishes resolving\\. the player plays that card if able\\. while doing so, .+', { p: ['target opponent'], pol: [-1] }, async (X, n) => {
    const p = seatsOf(X, n.p[0])[0]; X.did = false; if (p == null) return; const h = G.players[p].z.hand.map(x => ref(x.uid)); if (!h.length) { say(X, nm(p) + ' has no cards in hand'); return; }
    const r = await e1_pick1(X, X.me, h, 1, 'which card does ' + nm(p) + ' have to play?', 'low'); if (!r) return; say(X, nm(X.me) + ' chooses ' + cn(r)); let ok = false; const land = e1_landX(r); EXP.u1ctlOn(X.me, p, X.c.name); G.u1wc = p;
    try { if (land && !(p === G.active && EXP.u1land1(p))) ok = false; else ok = await e1CastNow(X, r.uid, p, { land: 1 }); } finally { delete G.u1wc; EXP.u1ctlOff(); }
    const f = findInst(r.uid); if (ok && G.players[X.me].bot && f && f.zone === 'stack') EXP.u1turnAround(X.me, p, f.x); if (ok && f && f.zone === 'stack') f.x.u1ctl = { by: X.me, name: X.c.name }; X.did = !!ok; say(X, ok ? nm(p) + ' plays ' + cn(r) : cn(r) + " can't be played"); });

  // Illusionary Mask
  L1("you may choose a creature card in your hand whose mana cost could be paid by some amount of, or all of, the mana you spent on \\{x\\}\\. if you do, you may cast that card face down as a 2/2 creature spell without paying its mana cost\\. if the creature that spell becomes as it resolves .+", {}, async X => {
    const m = EXP.u1mana(X), l = G.players[X.me].z.hand.map(x => ref(x.uid)).filter(r => e1_typX(r, 'creature') && EXP.u1can(m, String(r.x.card.mana || '').split(' // ')[0])); X.did = false; if (!l.length) { say(X, 'no creature card in hand could be paid with that mana'); return; }
    const r = await e1_pick1(X, X.me, l, 0, 'cast which creature card face down as a 2/2?', 'high'); if (!r) return; const x = r.x; x.faceDown = true; x.fdK = 'u1mask'; bandSync(x);
    try { await playCard(findInst(x.uid), { alt: '{0}', free: true, kw: 'face down', now: true }); } finally { const g = findInst(x.uid); if (g && g.zone !== 'stack' && g.zone !== 'battlefield' && x.faceDown) { faceUpNow(x); delete x.fdK; } } X.did = (findInst(x.uid) || {}).zone === 'stack'; });

  // Karn Liberated
  L1('restart the game, leaving in exile all non-aura permanent cards exiled with (?:karn|~)\\. then put those cards onto the battlefield under your control', {}, async X => { await A.u1restart(X); });
}
