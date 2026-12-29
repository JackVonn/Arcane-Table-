{
  Z(['if you casting or copying an instant or sorcery spell' + s3TT], () => ({ k: 'xtrig', ev: 'r2', w: 'cast' }));
  Z(['if turning a face-down permanent face up' + s3TT], () => ({ k: 'xtrig', ev: 'r2', w: 'face' }));
  Z(['as long as ~ is equipped, if a triggered ability of ~ or an equipment attached to it triggers, that ability triggers an additional time'], () => ({ k: 'xtrig', ev: 'r2', w: 'equ' }));
  Z(["you control your opponents while they're searching their libraries"], () => ({ k: 'r2ctl' }));
  Z(['while an opponent is searching their library, they exile each card they find. you may play those cards for as long as they remain exiled, and you may spend mana as though it were mana of any color to cast them'], () => ({ k: 'r2ex' }));
  const ab = X => { const s = X.c.spell != null ? ref(X.c.spell) : null; return s && s.x.abil ? s.x.abil : null; };
  E3C.r2x = X => { const s = X.c.spell != null ? ref(X.c.spell) : null; return !!s && rx('\\{X\\}').test(s.x.abil ? s.x.abil.aCost || '' : String(s.x.card.mana || '')); };
  E3C.r2life = X => { const a = ab(X); return !!a && a.aLife > 0; };
  E3C.r2sac = X => { const a = ab(X); return !!a && !!a.aSac; };
  E3C.r2nx = X => { const s = ref(X.src); return !!s && s.x.exT !== turnKey(); };
  E3C.r2na = X => { const p = X.thatP != null ? X.thatP : X.c.hitP; return p != null && !G.players[p].z.battlefield.some(x => x.atkP === X.me && x.atkPW == null); };
  EXP.r2src = (p, n) => { const s = {}; for (const e of e2evs('dmg')) if (e.p === p) s[e.u] = (s[e.u] || 0) + e.n; return Object.values(s).some(v => v >= n); };
  // who dealt the combat damage that the opponents of p were just dealt
  EXP.r2give = (X, r, ab) => { ab = ab.map(t => t.replace('remove a refine counter from it', 'take a refine counter off it')); const c = r.x.r2card || r.x.card; if (!r.x.r2card) r.x.r2card = c; r.x.card = { ...c, id: c.id + '~x' + strHash(ab.join('|')), text: c.text + '\n' + ab.join('\n') }; G.seq++; say(X, cn(r) + ' has "' + ab.join(' ') + '"'); };
  E3C.r2atkopp = X => { const r = refsOf(X, { q: 'it' })[0]; return !!r && typeof r.x.atkP === 'number' && opponentsOf(X.me).includes(r.x.atkP) && r.x.atkPw == null; };
  EXP.r2hurt = (u, w, p) => e2evs('dmg').some(e => e.tu === u && e.p === p && e.c && rx('\\b' + w + '\\b').test(String(e.c.t)));
  EXP.r2dmgBy = (p, w) => { const l = e2evs('dmg').filter(e => e.cb && !e.tc && e.tp != null && e.tp !== p), b = l.length ? l[l.length - 1].b : null; return l.some(e => e.b === b && e.c && (rx('\\b' + w + '\\b').test(String(e.c.t)) || /changeling/i.test(JSON.stringify(e.c.k || '')))); };
  E3N.r2kinds = X => new Set(everyone('battlefield').filter(r => r.p === X.me).flatMap(r => Object.keys(r.x.counters || {}).filter(k => r.x.counters[k] > 0))).size;
  E3C.r2nodie = X => { const u = X.it.length ? X.it[0] : X.c.it, r = u != null ? ref(u) : null; return !(r && r.zone === 'graveyard'); };
  E3N.r2life = X => { const a = ab(X); return a ? +a.aLife || 0 : 0; };
  A.r2dblx = async X => { const s = X.c.spell != null ? ref(X.c.spell) : null; X.did = false; if (!s || s.zone !== 'stack' || !(+s.x.xv > 0)) return; s.x.xv = 2 * +s.x.xv; X.did = true; say(X, 'X of ' + cn(s) + ' is doubled (' + s.x.xv + ')'); };
  Z(['if you would planeswalk, instead look at the top two cards of your planar deck, put one on the bottom of your planar deck and the other on top, then planeswalk'], () => ({ k: 'r2none' }));      // there is no planar deck in this game
  A.r2un = async (X, n) => { const l = (await objs(X, n.o, { z: 'battlefield', want: 'foe' })).filter(r => r.zone === 'battlefield'); X.did = l.length > 0; for (const r of l) { const ty = typeOf(r.x).split(' // ')[0].split(' — ')[0].split(' ').filter(w => ['Artifact', 'Creature', 'Enchantment', 'Land', 'Planeswalker', 'Battle', 'Kindred'].includes(w) && w !== n.ty); r.x.be = [...(Array.isArray(r.x.be) ? r.x.be : []), { t: turnKey(), d: { ...(ty.length ? { only: ty } : {}), col: n.col } }]; bandSync(r.x); G.seq++; say(X, cn(r) + ' is now ' + typeOf(r.x) + ' until end of turn'); } mention(X, l.map(r => r.uid)); };
  EXP.r2xt = (s, e, src, q, on, head, ctx) => {
    if (s.w === 'equ') { const eq = G.players.some(pl => pl.z.battlefield.some(y => y.att === e.x.uid && rx('\\bEquipment\\b').test(typeOf(y)))); return eq && (src.uid === e.x.uid || (src.att === e.x.uid && rx('\\bEquipment\\b').test(typeOf(src)))); }
    if (!on) return false; const t = head();
    if (s.w === 'face') return rx('\\bturn(?:s|ed)?\\b.*\\bface up\\b').test(t);
    const f = ctx.spell != null ? ref(ctx.spell) : null; if (!f || f.p !== q || f.x.abil || !rx('\\b(?:Instant|Sorcery)\\b').test(String(f.x.card.type).split(' // ')[0])) return false;
    return !t || rx('\\b(?:cast|casts|copy|copies)\\b').test(t);
  };
  EXP.r2agent = p => { if (!G || !G.rules) return null; const e = S3.st('r2ctl').find(e => opponentsOf(e.p).includes(p)); return e ? e.p : null; };
  EXP.r2take = async (p, us) => {                               // what this player found is exiled, and the Agent's controller may play it
    if (!G || !G.rules) return false; const e = S3.st('r2ex').find(e => opponentsOf(e.p).includes(p)); if (!e || !us.length) return false;
    const X = newX({ p: e.p, src: e.x, srcUid: e.x.uid, name: e.x.card.name, x: 0, tg: [] }, { T: [] });
    for (const u of us) moveInst(u, p, 'exile'); X.those = us.slice(); say(X, G.players[p].name + ' exiles ' + us.map(u => cn(ref(u))).join(', ') + '; ' + G.players[e.p].name + ' may play ' + (us.length > 1 ? 'them' : 'it'));
    await doit(X, { a: 'seq', l: [{ a: 'cast', o: { q: 'those' }, dur: 'exiled', free: 0, land: 1 }, { a: 'anymana' }] }); return true;
  };
  // ----- found by playing the cards the sweep called silent -----
  EXP.r2b = x => (x.blk != null || !x.r2cb || x.r2cb.k !== turnKey() || ['attack', 'block', 'damage'].includes(phase()) ? x : x.r2cb);
  EXP.r2hist = (X, h) => {
    const evs = h.evs || [h.ev], out = []; if (h.per === 'last' || !evs.some(v => v === 'crime' || v === 'scry' || v === 'warp')) return out;
    const by = h.by ? seatsOf(X, h.by) : G.players.map((_, i) => i);
    for (const v of evs) { if (v === 'crime') out.push(...by.filter(p => G.players[p].crimeT === turnKey()).map(() => ({}))); if (v === 'scry') out.push(...s2T().scry.filter(p => by.includes(p)).map(() => ({}))); if (v === 'warp') out.push(...s2T().cast.filter(q => q.alt === 'warp').map(() => ({}))); }
    return out;
  };
  EXP.r2letP = (X, n) => {
    if (!JSON.stringify(n.x).includes('"p":"that"')) return; const f = n.s.a === 'seq' ? n.s.l[0] : n.s, e = f.a === 'eng' && f.prog.steps.find(z => z.tg != null), T = e && f.prog.T[e.tg];
    if (!T || !(T.types || []).some(t => t === 'player' || t === 'opponent')) return; const t = tgLive(X, (f.off || 0) + e.tg); if (t && t.k === 'player') X.thatP = t.p;
  };
  // who deals the damage when "it" is a token that no longer exists: what is remembered of it
  // "for each opponent, tap up to one …. When you do, …": one trigger for each of them (Nihiloor)
  { const try0 = A.try; A.try = async (X, n) => (n.s && n.s.a === 'eachP' && n.then && n.then.a === 'when' && !n.els ? A.eachP(X, { ...n.s, s: { a: 'r2each', s: n.s.s, then: n.then } }) : try0.call(A, X, n)); }
  A.r2each = async (X, n) => { const p = X.thatP; X.tags.tapped = []; X.did = true; await doit(X, n.s); if (X.did) { X.thatP = p; await doit(X, n.then); } };
  // "defending player loses 1 life for each card they own in exile": they = the player attacked
  { const eng0 = A.eng; A.eng = async (X, n) => { if (n.mul && n.prog && n.prog.steps[0] && n.prog.steps[0].who && n.prog.steps[0].who.w === 'def' && rx('"p":"that"').test(JSON.stringify(n.mul))) { const d = seatsOf(X, { p: 'def' })[0]; if (d != null) X.thatP = d; } return eng0.call(A, X, n); }; }
  // Forger's Foundry: the spell its mana went into may be exiled with it as it resolves
  E1RID.push([rx("^you may exile that spell instead of putting it into its owner's graveyard as it resolves$"), () => 'You may have the foundry keep that spell.']);
  A.r2foundry = async X => { const sp = X.c.spell != null ? ref(X.c.spell) : null, l = G.players[X.me].z.battlefield.filter(y => rx('you may exile that spell instead of putting it into its owner').test(y.card.text || '')), y = l.find(q => q.tapped) || l[0]; X.did = false; if (!sp || sp.zone !== 'stack' || sp.x.copy || !y || !(await ask.yes(X, X.me, 'exile ' + cn(sp) + ' with ' + y.card.name + ' as it resolves, instead of putting it into the graveyard?', true))) return; sp.x.cf = { ...(sp.x.cf || {}), e1fate: 'held', e1by: y.uid }; X.did = true; };

  // stickers, tickets, Attractions, drafting: nothing of the kind is in this game
  A.r2none = async (X, n) => { X.did = false; say(X, n.k === 's' ? nm(X.me) + ' has no sticker sheets, so no sticker is put on anything' : n.k === 'a' ? nm(X.me) + ' has no Attraction deck, so nothing is opened or visited' : 'the cards of this game were not drafted, so nothing was noted for it'); };
  A.r2tk = async (X, n) => { const pl = G.players[X.me]; pl.tickets = (+pl.tickets || 0) + n.n; say(X, nm(X.me) + ' gets ' + n.n + ' ticket counter' + (n.n > 1 ? 's' : '') + ' (→ ' + pl.tickets + ')'); };
  { const f = S3.noGame; S3.noGame = l => f(l) || rx("^creature spells you cast have sticker kicker |^before you shuffle your deck to start the game, you may reveal this card from your deck|^immediately after the draft, |^instead of drafting a card from a booster pack|^during the draft, |^as you draft a card, |^~ enters with X \\+1/\\+1 counters on it, where X is the highest number you noted|^this creature enters with X \\+1/\\+1 counters on it, where X is the highest number you noted|has all abilities of ability stickers on |^you may cast this spell as though it had flash if it's cast using teamwork|^if (?:~|this card) is in your opening hand and you're not the starting player, you may begin the game with ").test(l); }
  { const f = S3.kwPart; S3.kwPart = t => rx('^space sculptor$').test(String(t).trim()) || f(t); }
  // Space Beleren
  A.r2secB = async X => { await r2secAll(X); G.r2secB = turnKey(); G.seq++; say(X, 'this turn creatures can be blocked only by creatures of their own sector'); };
  const r2secAll = async X => { const me = r2secOf(); for (const p of [...opponentsOf(me == null ? X.me : me), me == null ? X.me : me]) for (const x of r2secNo(p)) r2secPut(x, G.players[p].bot ? r2secBot(p) : await ask.option(X, p, 'which sector is ' + x.card.name + ' in?', [0, 1, 2].map(r2secT), 0)); };
  A.r2secDo = async (X, n) => { await r2secAll(X); const c = [0, 1, 2].map(s => G.players.reduce((a, pl, p) => a + (p === X.me ? 1 : -1) * (n.k === 'plus' ? 1 : -1) * pl.z.battlefield.filter(x => isCreature(x) && r2sec(x) === s).length, 0)), s = await ask.option(X, X.me, 'which sector?', [0, 1, 2].map(r2secT), c.indexOf(Math.max(...c)));
    const l = G.players.flatMap(pl => pl.z.battlefield.filter(x => isCreature(x) && r2sec(x) === s).map(x => ref(x.uid))); say(X, nm(X.me) + ' chooses the ' + R2SEC[s] + ' sector'); X.did = l.length > 0; if (!l.length) return; e1_me1(X, l); await e1_D1(X, n.k === 'plus' ? 'Put a +1/+1 counter on each of them.' : 'Destroy them.'); };
  EXP.r2half = s => rx('"q":"half","a":\\{"q":"that"').test(JSON.stringify(s));
  EXP.r2src = (X, s) => { const l = refsOf(X, s); if (l.length || !rx('^(it|that)$').test(s.q)) return l; const u = X.it.find(v => !ref(v) && X.snap[v]), z = u != null ? X.snap[u] : null; return z ? [{ uid: u, p: z.p, zone: 'gone', x: { uid: u, card: z.cd || { id: 'gone-' + u, name: String(z.ty || '').split('— ')[1] || 'That token', mana: '', cmc: z.mv || 0, type: z.ty || '', text: (z.kw || []).join(', '), pt: z.pw + '/' + z.th, loy: '' }, counters: z.ctr || {}, token: true, owner: z.o } }] : l; };
  { const if0 = A.if; A.if = async (X, n) => { if (n.c && JSON.stringify(n.c).includes('"q":"host"')) { const h = refsOf(X, { q: 'host' })[0]; if (h) mention(X, [h.uid]); } else if (n.c && n.c.c === 'is' && n.c.o && n.c.o.q === 'all' && !X.it.length && !X.those.length && !(X.c.tg || []).length) mention(X, refsOf(X, n.c.o).map(r => r.uid)); else if (n.c && n.c.o && n.c.o.q === 'self' && !X.it.length && !(X.c.tg || []).length && ref(X.src)) mention(X, [X.src]); return if0.call(A, X, n); }; }      // "if enchanted creature is red, tap it"
  { const pu0 = A.pump; A.pump = async (X, n) => {
    const my = ((n.kw && n.kw.ab) || []).map(t => String(t).match(rx('^You may (play|cast) this card from (?:your graveyard|exile)( as long as you control an? ([A-Za-z]+|~) planeswalker)?\\.?$'))).find(Boolean);
    if (my) {      // cards in a graveyard or in exile are given "You may play this card from your graveyard"
      const l = refsOf(X, n.s).filter(r => r.zone === 'graveyard' || r.zone === 'exile'); X.did = l.length > 0; if (!l.length) return;
      if (my[2]) for (const r of l) r.x.r2pw = { p: X.me, ty: my[3] !== '~' ? my[3] : ((X.c.src && String(X.c.src.card.type || '').split('—')[1]) || '').trim().split(' ')[0] || 'Lukka' };
      if (my[2]) { for (const r of l) { r.x.mp = { p: X.me, k: turnKey(), keep: 1, cast: 1, r2pw: r.x.r2pw.ty }; delete r.x.r2pw; } G.seq++; say(X, nm(X.me) + ' may cast ' + l.map(cn).join(', ') + ' as long as they control a ' + l[0].x.mp.r2pw + ' planeswalker'); mention(X, l.map(r => r.uid)); return; }
      return A.cast(X, { a: 'cast', o: { q: 'e2', k: 'uids', u: l.map(r => r.uid) }, dur: my[2] ? 'exiled' : 'eot', free: 0, land: my[1] === 'play' ? 1 : 0 });
    }
    const e = ((n.kw && n.kw.ab) || []).map(t => String(t).match(rx('^Escape[—-]((?:\\{[^}]+\\})+), Exile (\\w+) other cards? from your graveyard'))).find(Boolean); if (!e) return pu0.call(A, X, n);
    const l = refsOf(X, n.s).filter(r => r.zone === 'graveyard'), k = NUM(e[2]); X.did = l.length > 0; for (const r of l) r.x.e1esc = { t: turnKey(), n: k, by: X.c.name, m: e[1] }; G.seq++; say(X, l.length + ' card' + (l.length === 1 ? ' has' : 's have') + ' escape until end of turn');
  }; }
  A.r2kal = async X => { const t = X.it.map(ref).find(r => r && onBF(r) && r.x.token); X.did = false; if (!t) return; for (const nm1 of ['Helm of Kaldra', 'Sword of Kaldra', 'Shield of Kaldra']) { const q = G.players[X.me].z.battlefield.find(x => x.card.name === nm1); if (q) await A.attach(X, { o: { q: 'e2', k: 'uids', u: [q.uid] }, to: { q: 'e2', k: 'uids', u: [t.uid] } }); } e1_me1(X, t); X.did = true; };
  A.r2five = async X => {
    const got = new Set(); for (const [c, w] of [['W', 'white'], ['U', 'blue'], ['B', 'black'], ['R', 'red'], ['G', 'green']]) {
      const l = G.players[X.me].z.battlefield.filter(x => isSub(x, 'Dragon') && colorsOf(cardNow(x)).has(c)).map(x => ref(x.uid)); if (!l.length) continue;
      const r = l.length > 1 ? (await e1_pick1(X, X.me, l, 1, 'which ' + w + ' Dragon gets a +1/+1 counter?', 'high')) : l[0], q = Array.isArray(r) ? r[0] : r; if (!q) continue; putCounters(q.x, q.p, '+1/+1', 1, X.me); got.add(q.uid); say(X, 'a +1/+1 counter on ' + cn(q) + ' (' + w + ')');
    }
    X.did = got.size > 0; G.seq++; if (got.size >= 5) await e1_D1(X, 'you win the game.');
  };
  A.r2men = async X => {
    const us = []; for (const v of [1, 2, 3]) { const l = G.players[X.me].z.graveyard.filter(x => rx('\\bCreature\\b').test(String(x.card.type).split(' // ')[0]) && cmcOf(x) === v).map(x => ref(x.uid)); if (!l.length) continue; const r = l.length > 1 ? await e1_pick1(X, X.me, l, 1, 'which creature card with mana value ' + v + '?', 'high') : l[0], q = Array.isArray(r) ? r[0] : r; if (q) us.push(q.uid); }
    X.did = us.length > 0; if (us.length) await A.move(X, { o: { q: 'e2', k: 'uids', u: us }, to: { z: 'battlefield' }, ret: 1 });
  };
}

  // tokens are there at once: what they may have as they enter is asked for right after (Dragon Broodmother's Dragons, a token copy of a creature with unleash)
  EXP.r2tok = (x, p) => { if (!x || !x.card || !rx('(?:^|\\n|, )(?:devour|unleash|tribute|amplify)\\b').test(x.card.text || '')) return; S3.later(async () => { const h = findInst(x.uid); if (!h || h.zone !== 'battlefield') return; const X = s3EntX(h.x, h.p); for (const { s } of s3EntL(h.x)) { if (!(s.l || []).some(n => n.a === 'r2ent' || n.a === 's3dev') || !s3EntOK(X, s)) continue; X.did = true; for (const n of s.l) await doit(X, n); } const E = X.s3ent, g = findInst(x.uid); if (!E || !g || g.zone !== 'battlefield') return; g.x.counters = g.x.counters || {}; for (const k in E.ctr) g.x.counters[k] = (g.x.counters[k] || 0) + E.ctr[k]; Object.assign(g.x, E.set); G.seq++; checkState(); }); };
  // "If a … card was … this way, … that card": the one that fits
  EXP.r2way = (X, c) => { const l = wayL(X, c.v).filter(u => !c.oth || u !== X.src).map(u => ref(u) || ghost(X, u)).filter(Boolean).filter(r => headOK(X, c.f.h, { ...r, past: 1 }) && c.f.mods.every(m => m.m === 'way' || CHOICE.includes(m.m) || modOK(X, m, { ...r, past: 1 }))); if (l.length && OPS[c.op](l.length, num(X, c.n)) && (!X.it.length || (l.length < X.it.length && l.every(r => X.it.includes(r.uid))))) mention(X, l.map(r => r.uid)); };
  // --- exchanging control: a permanent for a spell (Perplexing Chimera, Sudden Substitution); "those permanents" = the one that entered and the one just chosen (Confusion in the Ranks)
  EXP.r2swap = (X, s, b) => { X.did = false; if (!s || !b || s.zone !== 'stack' || b.zone !== 'battlefield') { say(X, 'no exchange: both have to be there'); return false; } const ps = s.p, pb = b.p; if (ps === pb) { say(X, 'both have the same controller: nothing changes'); return false; } moveInst(b.uid, ps, 'battlefield'); e1CtrlSpell(X, s, pb); X.did = true; mention(X, [b.uid, s.uid]); say(X, nm(ps) + ' and ' + nm(pb) + ' exchange control of ' + cn(s) + ' and ' + cn(b)); return true; };
  { const f = A.exchange; A.exchange = async (X, n) => {
    if (n.o.q === 'list' && n.o.list.some(o => o.ty === 'spell')) { const l = n.o.list.flatMap(o => refsOf(X, o)); EXP.r2swap(X, l.find(r => r.zone === 'stack'), l.find(r => r.zone === 'battlefield')); return; }
    if (n.o.q === 'those') { const l = refsOf(X, n.o); if (l.length === 1) { const h = X.hist.slice(0, -1).reverse().find(g => g.length === 1 && g[0] !== l[0].uid && (r => r && r.zone === 'battlefield')(ref(g[0]))); if (h) X.those = [h[0], l[0].uid]; } }
    return f(X, n); }; }
  E2M.r2has = (X, m, r) => everyone('battlefield').some(q => q.x.att === r.uid && fit(X, m.f, q));
  // --- as it enters: unleash, tribute N, amplify N (devour N is s3devour)
  A.r2ent = async (X, n) => {
    const e = X.s3ent, by = X.by; if (!e) return;
    if (n.k === 'unleash') { if (await ask.yes(X, by, "unleash it: have it enter with a +1/+1 counter? It can't block as long as it has a +1/+1 counter on it", true)) { s3Add(e, '+1/+1', 1); say(X, "is unleashed: it enters with a +1/+1 counter and can't block while it has one"); } return; }
    if (n.k === 'tribute') { const l = opponentsOf(by).filter(i => !G.players[i].lost); if (!l.length) return; const o = l.length > 1 ? await ask.player(X, by, 'which opponent decides about the tribute?', l) : l[0]; if (o == null) return; const paid = await ask.yes(X, o, 'pay tribute? ' + X.c.name + ' gets ' + n.n + ' +1/+1 counter' + (n.n === 1 ? '' : 's') + ". If you don't, its other ability happens", n.n <= 2); e.set.tribute = !!paid; if (paid) s3Add(e, '+1/+1', n.n); say(X, G.players[o].name + (paid ? ' pays tribute' : " doesn't pay tribute")); return; }
    const me = X.c.src, ty = String((me && me.card && me.card.type) || '').split(' // ')[0], subs = (ty.split('—')[1] || '').trim().split(rx(' +')).filter(Boolean), l = everyone('hand').filter(r => r.p === by && r.uid !== X.src && rx('\\bCreature\\b').test(String(r.x.card.type || '').split(' // ')[0]) && (subs.some(w => isSub(r.x, w)) || rx('(?:^|\\n)changeling\\b').test(r.x.card.text || '')));
    if (!l.length) return; const got = await ask.objs(X, by, l, 0, l.length, 'amplify ' + n.n + ': reveal which cards from your hand? ' + n.n + ' +1/+1 counter' + (n.n === 1 ? '' : 's') + ' for each', 'high'); if (!got.length) return; s3Add(e, '+1/+1', got.length * n.n); say(X, G.players[by].name + ' reveals ' + got.map(r => r.x.card.name).join(', ') + ': ' + got.length * n.n + ' +1/+1 counter' + (got.length * n.n === 1 ? '' : 's'));
  };
