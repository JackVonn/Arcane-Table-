
  /* ====================== s3: what replaces an event, and how things enter ======================
     "If … would …, … instead", "prevent …", "as ~ enters, …", "… triggers an additional time". Each is a static line (Z) of one of a few kinds; the page
     asks S3.… at the place where the event is about to happen. What a number alone changes is worked out on the spot. What takes more ("instead draw
     two cards", "you may … instead") waits in a queue and is carried out as soon as the step that set it off is over, before anybody can do anything else.
     S3.app holds the lines that have already been applied to the event being worked out: each changes an event only once (rule 614.5). */
  const S3 = EXP.s3 = { app: [], depth: 0 };
  let s3Q = [];
  const s3Ctl = [];      // whose spell or ability is being carried out
  const s3Key = e => e.x.uid + '|' + (e.s.id || e.line), s3Free = l => l.filter(e => !S3.app.includes(s3Key(e)));
  S3.st = k => (G && G.rules ? s3Free(statics(k)) : []);
  S3.more = () => s3Q.length > 0;
  S3.later = (f, app) => { s3Q.push({ g: gameKey(G), f, app: app || S3.app.slice() }); if (!S3.depth) s3Kick(); };
  S3.drain = async () => { const q = s3Q; while (q.length) { const j = q.shift(); if (j.g !== gameKey(G)) continue; const was = S3.app; s3Q = []; S3.app = j.app; S3.depth++; try { await j.f(); await S3.drain(); } catch (e) { console.warn('A replacement could not be carried out', e); if (typeof window !== 'undefined') (window.__s3err = window.__s3err || []).push(String(e && e.stack || e)); } finally { S3.depth--; S3.app = was; s3Q = q; } } };
  let s3Run = false; const s3Kick = () => { if (s3Run) return; s3Run = true; const g = s3Busy(); Promise.resolve().then(async () => { try { await S3.drain(); } finally { s3Run = false; s3Idle(g); } }); };
  S3.waiting = () => s3Run || s3Q.length > 0;
  // the program around a step: while it runs, what is set off waits for the end of the step
  S3.prog = async (f, p) => { S3.depth++; s3Ctl.push(p); try { const r = await f(); if (s3Q.length) await S3.drain(); return r; } finally { S3.depth--; s3Ctl.pop(); if (s3Q.length && !S3.depth) s3Kick(); } };
  const s3Say = (e, m) => log(e.x.card.name.split(' // ')[0] + ': ' + m, 't');
  // what a line does instead, as text the reader understands: checked when the line is read, carried out by s3Do. null = not understood
  const s3Cap = t => t.trim().replace(rx('^[a-z]', ''), c => c.toUpperCase()).replace(rx('\\.?$'), '.');
  const s3Txt = memo(t0 => { const t = s3Cap(t0), w = t.match(rx('^(.*?\\.)? ?When (?:damage is prevented|one or more counters are removed from (?:~|this [a-z]+)|you do)(?: this way)?, (.+)$')); if (w) { const a = w[1] ? s3Txt(w[1]) : { l: [] }, b = effReads(w[2]) || (parse(s3Cap(w[2])).l ? s3Cap(w[2]) : null); return a && b ? { l: [...a.l, { a: 'when', t: b }] } : null; } const p = parse(t); return p.l && !p.T.length ? { l: p.l } : null; });
  const s3Do = async (e, d, o = {}) => { const X = stX(e); X.steps = 0; X.reps = 0; X.n = o.n || 0; X.prevd = o.prevd != null ? o.prevd : o.n || 0; if (o.x != null) X.x = o.x; if (o.p != null) X.thatP = o.p; if (o.by != null) X.by = o.by; if (o.it && o.it.length) mention(X, o.it); if (o.chosenP != null) X.chosenP = o.chosenP; X.did = true; for (const n of d.l) { await doit(X, n); if (X.stop) break; } return X; };
  const s3Good = t => rx('\\+1/\\+1 counters? on|gains?\\b|draws?\\b|creates?\\b').test(t) && !rx('remove|lose|exile').test(t);

  /* ----- damage ----- */
  // who deals it: "a source you control", "creatures blocking it", "an instant or sorcery spell of the chosen color"
  const s3Of = w => w.replace(rx('^(.*?)\\bof ([A-Z][a-z]+)$', ''), '$2 $1').trim();      // "sources you control of Elf" (the chosen type)
  const s3Src = memo(w0 => {
    let w = String(w0 || '').trim().replace(rx('^(?:all |any )'), ''); if (!w || rx('^(?:a |any )?sources?$').test(w)) return { any: 1 };
    let m; if (rx('^(?:~|this creature|this permanent|it)$').test(w)) return { o: { q: 'self' } };
    if (rx('^(?:enchanted|equipped) creature$').test(w)) return { o: { q: 'host' } };
    if ((m = w.match(rx("^(.+?) (?:it's|this creature is|~ is) blocking$")))) { const a = s3Src(m[1]); return a && a.f ? { ...a, f: { ...a.f, mods: [...a.f.mods, { m: 'blkBy', o: { q: 'self' } }] } } : null; }
    if ((m = w.match(rx('^sources? (?:controlled by )?one of the chosen players$|^a source controlled by one of the chosen players$')))) return { two: 1 };
    { const ps = w.split(rx(' or (?=an? )')); if (ps.length > 1) { const l = ps.map(s3Src); return l.every(Boolean) ? { l } : null; } }
    const oth = rx('^(?:another|other) ').test(w); w = s3Of(w.replace(rx('^(?:an? |another |other )'), '')).replace(rx(' last chosen color$'), ' chosen color').replace(rx('\\bwith counters on them$'), 'with a counter on them');
    const f = FILT(w); return f ? { f, other: oth } : null;
  });
  const s3Ref = (x, p) => { const f = findInst(x.uid); return { uid: x.uid, x, p: p != null ? p : f ? f.p : x.owner, zone: f ? f.zone : 'gone' }; };
  const s3SrcFit = (X, s, sx, sp) => { if (!s || s.any) return true; if (!sx) return false; if (s.l) return s.l.some(q => s3SrcFit(X, q, sx, sp)); if (s.o) return refsOf(X, s.o).some(r => r.uid === sx.uid); if (s.two) return (X.c.src.chosenPs || []).includes(sp); if (s.other && sx.uid === X.src) return false; const r = s3Ref(sx, sp); return fit(X, s.f, r); };
  // whom it hits: "you or a permanent you control", "another Dinosaur you control", "a permanent or player"
  const s3Tgt = memo(w0 => {
    const w = String(w0 || '').trim(); if (!w || rx('^(?:a permanent or player|a player or permanent|that permanent or player|any target)$').test(w)) return { any: 1 };
    if (rx('^(?:~|this creature|this permanent|it|him|her)$').test(w)) return { o: { q: 'self' } }; if (rx('^(?:~|this creature) and to creatures banded with (?:~|this creature)$').test(w)) return { band: 1 }; if (rx('^(?:enchanted|equipped) (?:creature|permanent|planeswalker|land|artifact)$').test(w)) return { o: { q: 'host' } };
    if (rx('^the other chosen player or a permanent that player controls$').test(w)) return { two: 1 };
    const p = rx('^(?:an? |any )').test(w) && rx('permanent|creature|planeswalker').test(w) ? null : PP(w); if (p) return { p: p.p === 'one' ? { p: p.opp ? 'opps' : 'all' } : p };
    { const oth = rx('^(?:another|other) ').test(w), f = FILT(s3Of(w.replace(rx('^(?:an? |another |other |all |each )'), ''))); if (f && f.z === 'battlefield') return { f, other: oth }; }
    for (const sep of [' or ', ' and ']) for (let i = w.indexOf(sep); i > 0; i = w.indexOf(sep, i + 1)) { let b = w.slice(i + sep.length); const a = s3Tgt(w.slice(0, i)); if (a && a.p && a.p.p === 'chosen') b = b.replace(rx(' (?:they|that player) controls?$'), ' the chosen player controls'); const c = a && s3Tgt(b); if (a && c && !a.any && !c.any) return { l: [a, c] }; }
    return null;
  });
  const s3TgtFit = (X, s, t) => { if (!s || s.any) return true; if (s.l) return s.l.some(q => s3TgtFit(X, q, t)); if (s.p) return t.k === 'player' && seatsOf(X, s.p).includes(t.p); if (s.two) return (X.c.src.chosenPs || []).includes(t.p); if (t.k !== 'perm') return false; if (s.band) { const me = findInst(X.src); return !!me && (t.x.uid === X.src || (me.x.s3band != null && t.x.s3band === me.x.s3band)); } if (s.o) return refsOf(X, s.o).some(r => r.uid === t.x.uid); if (s.other && t.x.uid === X.src) return false; return fit(X, s.f, { uid: t.x.uid, x: t.x, p: t.p, zone: 'battlefield' }); };
  const s3DmgEff = t0 => {                                     // what becomes of the damage
    let t = t0.trim().replace(rx('\\.$'), ''), m; const to = '(?: to (?:you|~|it|(?:that|the|this) [a-z ]+|(?:equipped|enchanted) creature))?';
    if ((m = t.match(rx('^(?:instead )?(?:it|that source|that spell) deals (double|twice|triple|three times|half) that(?: much)? damage' + to + '(?: instead)?$')))) { const w = m[1].toLowerCase(); return w === 'half' ? { half: 1 } : { mul: rx('tri|three').test(w) ? 3 : 2 }; }
    if ((m = t.match(rx('^(?:instead )?(?:it|that source|that spell) deals that much damage (plus|minus) (\\d+)' + to + '(?: instead)?$')))) return { add: (m[1].toLowerCase() === 'plus' ? 1 : -1) * +m[2] };
    if ((m = t.match(rx('^(?:instead )?(?:it|that source|that spell) deals (\\d+) damage' + to + '(?: instead)?$')))) return { set: +m[1] };
    if ((m = t.match(rx('^prevent (\\d+) (?:of that damage|damage that (?:spell|source) would deal to that permanent or player)$')))) return { cut: +m[1] };
    if (rx('^prevent all but 1 of that damage$').test(t)) return { but: 1 };
    if ((m = t.match(rx('^(you may )?prevent x of that damage, where x is (.+)$')))) { const q = QTY(m[2]); return q != null ? { cutQ: q, ...(m[1] ? { mine: 1 } : {}) } : null; }
    if ((m = t.match(rx("^(?:it|that source) deals that damage to (.+?) instead$"))) && rx("^its controller$").test(m[1])) return { red: 'srcCtrl' };
    if (rx("^exile that many cards from your graveyard instead\\. if you can't, you lose the game$").test(t)) return { rep: 1, d: { l: [{ a: 's3gyOr' }] }, t: 'exile' };
    if (rx('^prevent that damage$').test(t)) return { all: 1 }; if (rx('^instead that damage is dealt, but all other damage already dealt to (?:him|her|it|~) is healed$').test(t)) return { heal1: 1 };
    if (rx('^prevent that damage, remove that many \\+1/\\+1 counters from (?:it|~|this creature), then give each player a rad counter for each \\+1/\\+1 counter removed this way$').test(t)) return { all: 1, d: { l: [{ a: 's3bloat' }] }, t: 'remove' };
    if ((m = t.match(rx('^prevent that damage(?:,? and |, |\\. )(.+)$')))) { let r = m[1].replace(rx('^then '), ''); const one = rx('^remove an? \\+1/\\+1 counter from (?:it|~|this creature)$').test(r), d = s3Txt(r.replace(rx('on him\\b', 'g'), 'on ~').replace(rx("^The source's controller"), 'That player').replace(rx("Put a -1/-1 counter on (~|this creature) for each 1 damage prevented this way"), 'Put that many -1/-1 counters on $1').replace(rx('for each 1 damage prevented this way'), 'for each 1 damage prevented this way')); return d ? { all: 1, d, t: r, ...(one ? { once: 1 } : {}) } : null; }
    if ((m = t.match(rx("^(.+) instead(\\..+)?$"))) || (m = t.match(rx('^instead (.+)$')))) { const r = m[1] + (m[2] || ''), d = s3Txt(r.replace(rx('^that player exiles that many cards from the top of their library$'), 'that player exiles the top that many cards of their library')); return d ? { rep: 1, d, t: r } : null; }
    return null;
  };
  const s3Amt = m => (m ? { op: rx('more').test(m[2]) ? '>=' : '<=', n: +m[1] } : null), s3Knd = k => (!k ? '' : rx('^non').test(k) ? 'n' : 'c');
  const s3Dmg = memo(s => {
    let m; const D = (src, to, kind, eff, more = {}) => { const a = s3Src(src), b = s3Tgt(to); return a && b && eff ? { k: 'dmg', src: a, to: b, kind: s3Knd(kind), ...eff, ...more } : null; };
    if ((m = s.match(rx('^if (.+)$')))) for (let i = s.indexOf(', '); i > 0; i = s.indexOf(', ', i + 1)) {
      let h = s.slice(3, i), wh = null; const eff = s3DmgEff(s.slice(i + 2)); if (!eff) continue;
      const w = h.match(rx('^(.+?) while (.+)$')); if (w && (wh = COND(w[2].replace(rx("^you're the monarch$"), "you're the monarch")))) h = w[1]; else if (w) continue;
      let r = null; const mo = wh ? { wh } : {};
      if ((m = h.match(rx('^(.+?) would deal (?:(\\d+) or (more|less) )?(combat |noncombat )?damage(?: to (.+))?$')))) r = D(m[1], m[5], m[4], eff, { ...mo, amt: m[2] ? s3Amt([0, m[2], m[3]]) : null });
      else if ((m = h.match(rx('^(combat |noncombat )?damage would be dealt to (.+)$')))) r = D('', m[2].replace(rx('^a player$'), 'each player'), m[1], eff, mo);
      else if ((m = h.match(rx('^(.+?) would be dealt (combat |noncombat )?damage$')))) r = D('', m[1], m[2], eff, mo);
      if (r) return r;
    }
    if ((m = s.match(rx('^all (combat |noncombat )?damage that would be dealt to (.+?)(?: by (.+?))? is dealt to (.+?) instead$')))) { const to = rx('^(?:~|this creature|it)$').test(m[4]) ? 'self' : rx('^(?:enchanted|equipped) creature$').test(m[4]) ? 'host' : rx('^its controller$').test(m[4]) ? 'tgtCtrl' : null, r = to && D(m[3], rx(' you control$').test(m[2]) && rx('^you and other').test(m[2]) ? m[2] : m[2], m[1], { red: to }); return r; }
    if ((m = s.match(rx("^prevent all (combat |noncombat )?damage that would be dealt to a creature by another creature if they share a color$")))) return D('a creature', 'a creature', m[1], { all: 1 }, { share: 1 });
    if ((m = s.match(rx('^prevent all (combat |noncombat )?damage that would be dealt to (.+?) by (.+)$')))) { const r = D(m[3], m[2], m[1], { all: 1 }); if (r) return r; }
    if ((m = s.match(rx('^prevent all (combat |noncombat )?damage that would be dealt by (.+)$')))) { const r = D(m[2], '', m[1], { all: 1 }); if (r) return r; }
    if ((m = s.match(rx('^prevent all (combat |noncombat )?damage that would be dealt to (.+?)( during your turn)?$')))) { const c = m[3] ? COND("it's your turn") : null, r = D('', m[2], m[1], { all: 1 }); if (r && (!m[3] || c)) return c ? { ...r, if: [c] } : r; }
    if ((m = s.match(rx('^prevent all (combat |noncombat )?damage (?:that )?(.+?) would deal(?: to (.+))?$')))) return D(m[2], m[3], m[1], { all: 1 });
    if ((m = s.match(rx('^double all (combat |noncombat )?damage (?:that )?(.+?) would deal$')))) return D(m[2], '', m[1], { mul: 2 });
    if ((m = s.match(rx("^if a red source you control would deal an amount of noncombat damage less than ~'s power to an opponent, that source deals damage equal to ~'s power instead$")))) return D('a red source you control', 'an opponent', 'noncombat', { min: { q: 'stat', st: 'pw', o: { q: 'self' } } });
    if ((m = s.match(rx("^damage that would be dealt by (.+) can't be prevented$")))) { const a = s3Src(m[1]); return a ? { k: 'noprev', src: a } : null; }
    if ((m = s.match(rx('^damage that would reduce your life total to less than (\\d+) reduces it to (\\d+) instead$'))) && m[1] === m[2]) return { k: 'floor', n: +m[1] };
    return null;
  });
  Z(['<x:if .+>', '<x:prevent .+>', '<x:all .+>', '<x:double .+>', '<x:damage .+>'], (e, s) => s3Dmg(s));
  const s3DmgFits = (e, n, sx, sp, t, combat) => {
    if (e.s.mine && t.p !== e.p && opponentsOf(e.p).includes(t.p)) return false;      // "you may prevent …": not for an opponent
    const s = e.s; if ((s.kind === 'c' && !combat) || (s.kind === 'n' && combat) || (s.amt && !OPS[s.amt.op](n, s.amt.n))) return false;
    const X = stX(e); if (t.k === 'perm') mention(X, [t.x.uid]);
    if (!s3SrcFit(X, s.src, sx, sp) || !s3TgtFit(X, s.to, t) || (s.wh && !cond(X, s.wh))) return false;
    if (s.src && s.src.two && t.p === sp) return false;
    if (s.share && (!sx || sx.uid === t.x.uid || ![...colorsOf(sx.card)].some(c => colorsOf(t.x.card).has(c)))) return false;
    if (s.red === 'self' && t.k === 'perm' && t.x === e.x) return false; if (s.red && !s3Red(e, sx, sp, t)) return false;
    return true;
  };
  const s3Red = (e, sx, sp, t) => { const r = e.s.red; if (r === 'srcCtrl') return alive(sp) ? { k: 'player', p: sp } : null; if (r === 'tgtCtrl') return t.k === 'perm' && alive(t.p) ? { k: 'player', p: t.p } : null; const x = r === 'self' ? e.x : e.x.att != null ? (findInst(e.x.att) || {}).x : null, f = x ? findInst(x.uid) : null; return f && f.zone === 'battlefield' && (isCreature(f.x) || (f.x.counters || {}).loyalty != null) ? { k: 'perm', p: f.p, x: f.x } : null; };
  const s3Num = (e, n) => { const s = e.s; if (s.amt && !OPS[s.amt.op](n, s.amt.n)) return n; if (s.min) return Math.max(n, num(stX(e), s.min)); return s.mul ? n * s.mul : s.half ? Math.floor(n / 2) : s.add ? Math.max(0, n + s.add) : s.set != null ? s.set : s.cutQ != null ? Math.max(0, n - Math.max(0, num(stX(e), s.cutQ))) : s.cut ? Math.max(0, n - s.cut) : s.but ? Math.min(n, 1) : n; };
  // every order the changes can be applied in: all values on the way, and the ones at the end (the player hit chooses: rule 616.1)
  const s3Orders = (n, fs) => { const mid = new Set([n]), end = new Set(); let lim = 800; const go = (v, l) => { mid.add(v); if (!l.length || v <= 0 || lim-- <= 0) { end.add(l.length && v > 0 ? l.reduce((a, f) => f(a), v) : v); return; } l.forEach((f, i) => go(f(v), l.filter((_, k) => k !== i))); }; go(n, fs); return { mid: [...mid], end: [...end] }; };
  const s3NoPrev = (sx, combat) => G.noPrev === turnKey() || unpreventable(sx, combat);
  const s3IsPrev = s => !!(s.all || s.cut || s.cutQ != null || s.but);
  S3.unprev = src => !!src && S3.st('noprev').some(e => s3SrcFit(stX(e), e.s.src, src, null));
  let s3Cmb = { b: null, m: {} };                              // combat damage that has already been sent to somebody else: which lines were applied to it
  const s3EvKey = (sx, t) => sx.uid + '>' + (t.k === 'player' ? 'p' + t.p : t.x.uid);
  // one line that takes the whole damage away (prevents it, replaces it, sends it to somebody else): the most useful one for the player it hits
  const s3Whole = (l, n, sx, sp, t, combat, np, base) => {
    const F = l.filter(e => (e.s.all || e.s.rep || e.s.red) && !(np && s3IsPrev(e.s) && !e.s.d)); if (!F.length) return null;
    const good = s => (s.d ? (s3Good(s.t) ? 3 : 0) : s.all ? 2 : 1); const e = F.sort((a, b) => good(b.s) - good(a.s))[0];
    const N = l.filter(q => !F.includes(q) && !(np && s3IsPrev(q.s))).map(q => v => s3Num(q, v)); if (base) N.push(base);
    const v = s3Orders(n, N).mid.filter(k => k > 0), amt = !v.length ? n : e.s.d && s3Good(e.s.t) ? Math.max(...v) : Math.min(...v); return { e, n: amt };
  };
  const s3Effect = (w, sx, sp, t, combat, prevented) => {      // what the line says happens as well
    const { e, n } = w, s = e.s; if (!s.d) return;
    if (s.once && combat) { if (e.x.phB != null && e.x.phB === G.batch) return; e.x.phB = G.batch; } else if (s.once) delete e.x.phB;
    S3.later(() => s3Do(e, s.d, { n, prevd: prevented ? n : 0, p: t.k === 'player' && !rx('^That player draws').test(s.t) ? t.p : sp, it: t.k === 'perm' ? [t.x.uid] : [] }), [...S3.app, s3Key(e)]);
  };
  const s3Who = t => (t.k === 'player' ? nm(t.p) : t.x.card.name);
  S3.dmg = (n, sx, sp, t, combat, base) => { const v = s3Dmg1(n, sx, sp, t, combat, base), c = t && t.k === 'perm' && G.rules && v > 0 ? (t.x.counters || {}).loyalty : null; if (c > 1 && v >= c) { const e = S3.st('pwFloor').find(e => e.p === t.p && (!e.x.chosen || rx('\\b' + e.x.chosen + '\\b').test(typeOf(t.x)))); if (e) { s3Say(e, t.x.card.name + ' keeps one loyalty counter'); return c - 1; } } return v; };
  const s3Dmg1 = (n, sx, sp, t, combat, base) => {
    const old = v => base(v, sx, sp, t, combat); if (!G.rules || !(n > 0) || !sx || !t) return old(n);
    const app = combat && s3Cmb.b === G.batch ? s3Cmb.m[s3EvKey(sx, t)] || [] : [], l = S3.st('dmg').filter(e => !app.includes(s3Key(e)) && s3DmgFits(e, n, sx, sp, t, combat)); if (!l.length) return old(n);
    for (const e of l) if (e.s.heal1 && t.k === 'perm' && t.x.dmg > 0 && !(combat && t.x.s3hb === G.batch)) { s3Say(e, 'the ' + t.x.dmg + ' damage already dealt to it is healed'); delete t.x.dmg; delete t.x.dt; G.seq++; }
    if (combat && t.k === 'perm' && l.some(e => e.s.heal1)) t.x.s3hb = G.batch;
    const np = s3NoPrev(sx, combat), w = s3Whole(l, n, sx, sp, t, combat, np, null);
    if (w && np && s3IsPrev(w.e.s)) { s3Effect(w, sx, sp, t, combat, false); return s3Plain(l.filter(e => e !== w.e), n, sx, sp, t, combat, np, old); }      // it can't be prevented: what else the line says still happens (rule 615.12)
    if (w) {
      if (w.e.s.red) { const to = s3Red(w.e, sx, sp, t); s3Say(w.e, 'the ' + w.n + ' damage to ' + s3Who(t) + ' is dealt to ' + s3Who(to) + ' instead'); const was = S3.app; S3.app = [...was, s3Key(w.e)]; try { s3Deal(sx, sp, to, w.n, combat); } finally { S3.app = was; } return 0; }
      s3Say(w.e, w.e.s.all ? 'the ' + w.n + ' damage to ' + s3Who(t) + ' is prevented' : 'the ' + w.n + ' damage to ' + s3Who(t) + ' is replaced'); s3Effect(w, sx, sp, t, combat, true); return 0;
    }
    return s3Plain(l, n, sx, sp, t, combat, np, old);
  };
  const s3Plain = (l, n, sx, sp, t, combat, np, old) => {
    const N = l.filter(e => !(e.s.all || e.s.rep || e.s.red) && !(np && s3IsPrev(e.s))); if (!N.length) return old(n);
    const v = Math.min(...s3Orders(n, [...N.map(e => k => s3Num(e, k)), old]).end); if (v !== n) log([...new Set(N.map(e => e.x.card.name))].join(', ') + ': ' + n + ' damage to ' + s3Who(t) + ' becomes ' + v, 't'); return v;
  };
  const s3Kws = (x, p) => { const f = findInst(x.uid); return f && f.zone === 'battlefield' ? kws(f.x, f.p) : printedKeywords(x.card); };
  const s3Deal = (sx, sp, t, n, combat) => {                   // damage from this source to that player or permanent, with everything that belongs to it
    const k = s3Kws(sx, sp);
    if (t.k === 'player') {
      const tp = G.players[t.p], v = prevLeft(tp, dmgChange(n, sx, sp, t, combat), tp.name, sx, combat); if (!v) return 0; if (dmgToMill(sp, t.p, v, sx.card.name)) return v;
      if (k.has('infect')) tp.poison += v; else tp.life -= v; log(sx.card.name + ' deals ' + v + ' damage to ' + tp.name + (k.has('infect') ? ' (poison → ' + tp.poison + ')' : ' (life → ' + tp.life + ')'), 't');
      if (k.has('lifelink')) { G.players[sp].life += v; lifelinkFx(sx.uid, sp); }
      srcDamagePlayer(sp, t.p, v, sx, combat); if (!combat) dealtAny(sx, sp, v); return v;
    }
    const f = findInst(t.x.uid); if (!f || f.zone !== 'battlefield') return 0;
    if (!f.x.faceDown && protectedFrom(f.x, f.p, sx)) { log(f.x.card.name + ' has protection from ' + protectedFrom(f.x, f.p, sx) + ': the damage is prevented', 't'); return 0; }
    if (isCreature(f.x)) { damageCreature(f, n, k, { x: sx, p: sp }, combat); return n; }
    const v = prevLeft(f.x, dmgChange(n, sx, sp, t, combat), f.x.card.name, sx, combat), c = f.x.counters.loyalty != null ? 'loyalty' : 'defense'; if (!v || f.x.counters[c] == null) return 0;
    f.x.counters[c] = Math.max(0, f.x.counters[c] - v); log(sx.card.name + ' deals ' + v + ' damage to ' + f.x.card.name + ' (' + c + ' → ' + f.x.counters[c] + ')', 't'); if (k.has('lifelink')) { G.players[sp].life += v; lifelinkFx(sx.uid, sp); } return v;
  };
  // combat damage about to be dealt, all of it together: what is prevented or replaced outright is taken out before anything that watches for combat damage looks
  S3.combat = ev => { S3.trOver(ev);
    s3BandDmg(ev);
    s3Cmb = { b: G.batch, m: {} }; if (!S3.st('dmg').length) return;
    const tgtOf = e => (e.to ? { k: 'perm', p: e.to.p, x: e.to.x } : e.pw != null ? (f => (f && f.zone === 'battlefield' ? { k: 'perm', p: f.p, x: f.x } : null))(findInst(e.pw)) : { k: 'player', p: e.player });
    for (let i = ev.length - 1; i >= 0; i--) {
      const app = []; for (let g = 0; g < 8; g++) {
        const e = ev[i], t = tgtOf(e); if (!t || (t.k === 'player' && !alive(t.p))) break; const sx = e.s.x, sp = e.s.p, l = S3.st('dmg').filter(q => !app.includes(s3Key(q)) && s3DmgFits(q, e.n, sx, sp, t, true)), np = s3NoPrev(sx, true), w = s3Whole(l, e.n, sx, sp, t, true, np, v => dmgChange0(v, sx, sp, t, true)); if (!w || (np && s3IsPrev(w.e.s))) break;
        if (t.k === 'perm' && protectedFrom(t.x, t.p, sx)) break;
        app.push(s3Key(w.e));
        if (w.e.s.red) { const to = s3Red(w.e, sx, sp, t); s3Say(w.e, 'the ' + e.n + ' combat damage ' + sx.card.name + ' would deal to ' + s3Who(t) + ' is dealt to ' + s3Who(to) + ' instead'); ev[i] = to.k === 'player' ? { s: e.s, player: to.p, n: e.n } : isCreature(to.x) ? { s: e.s, to: findInst(to.x.uid), n: e.n } : { s: e.s, pw: to.x.uid, n: e.n }; s3Cmb.m[s3EvKey(sx, to)] = app.slice(); continue; }
        s3Say(w.e, 'the ' + w.n + ' combat damage ' + sx.card.name + ' would deal to ' + s3Who(t) + (w.e.s.all ? ' is prevented' : ' is replaced')); s3Effect(w, sx, sp, t, true, true); ev.splice(i, 1); break;
      }
    }
  };
  // "Damage that would reduce your life total to less than 1 reduces it to 1 instead": the damage is dealt, only the life total stops there
  let s3Hit = null;
  S3.got = (t, n, src) => { if (n > 0 && src && src.uid && t && !t.z && G.rules) { const q = findInst(src.uid); S3.hurt(t, src, q ? q.p : src.owner); } s3Hit = n > 0 && t && t.z && G.rules && S3.st('floor').some(e => G.players[e.p] === t) ? { t, n } : null; return n; };
  S3.lifeSet = (pl, v, nv) => { if (nv > v) return S3.gain(pl, v, nv); nv = s3Floor(pl, v, nv); return nv <= 0 && v > 0 ? S3.zero(pl, v, nv) : nv; };
  const s3Floor = (pl, v, nv) => { const h = s3Hit; if (!h || h.t !== pl || v - nv !== h.n) return nv; s3Hit = null; const fl = S3.st('floor').filter(e => G.players[e.p] === pl).sort((a, b) => b.s.n - a.s.n).find(e => nv < e.s.n && v >= e.s.n); if (!fl) return nv; s3Say(fl, pl.name + "'s life total is reduced to " + fl.s.n + ' and no further'); return fl.s.n; };

  /* ----- what else can be replaced: drawing, life, milling, scrying, tokens, counters, dice, copies, dying, losing ----- */
  // "instead draw two cards", "you may draw two cards instead. …" → { may, t }: what happens instead, as text
  const s3Ins = memo(t0 => { const t = t0.trim().replace(rx('\\.$'), ''); let m;
    if ((m = t.match(rx('^(?:you may instead|instead,? you may) (.+)$')))) return { may: 1, t: m[1] };
    if ((m = t.match(rx('^you may ([^.]+?) instead(\\..*)?$')))) return { may: 1, t: m[1] + (m[2] || '') };
    if ((m = t.match(rx('^instead,? (.+)$')))) return { t: m[1] }; if ((m = t.match(rx('^([^.]+?) instead(\\..*)?$')))) return { t: m[1] + (m[2] || '') }; return null; });
  const s3Two = (a, b, names, txt) => { const x = s3Txt(a), y = s3Txt(b); return x && y ? { l: [{ a: 's3pick', l: [x.l, y.l], names, txt }] } : null; };
  // what happens instead of a draw. "That card" is the one that would have been drawn: the top one
  const s3DrawTxt = memo(t => { let m;
    if (rx('^(?:that player )?skips? that draw$').test(t)) return { l: [] };
    if ((m = t.match(rx('^that player skips that draw and (.+)$')))) return s3Txt(m[1]);
    if (rx('^skip that draw\\. If you do, until your next turn, you can\'t be attacked except by creatures with flying and/or islandwalk$').test(t)) return { l: [{ a: 's3isl' }] };
    if (rx('^that player exiles that card face up$').test(t)) return { l: [{ a: 's3ex' }] };
    if (rx("^that player exiles the top card of one of their opponents' libraries face down$").test(t)) return { l: [{ a: 's3ex', opp: 1, fd: 1 }] };
    if (rx('^put the top card of the pile you exiled into your hand$').test(t)) return { l: [{ a: 's3pile' }] };
    if (rx("^that player discards a card\\. If the player discards a card this way, they draw a card\\. If the player doesn't discard a card this way, they mill a card$").test(t)) return s3Txt('That player discards a card. If they do, that player draws a card. Otherwise, that player mills a card.');
    if ((m = t.match(rx('^choose land or nonland and (reveal cards from the top of your library until you reveal a )card of the chosen kind(\\..+)$')))) return s3Two(m[1] + 'land card' + m[2], m[1] + 'nonland card' + m[2], ['a land card', 'a nonland card'], 'look for');
    return s3Txt(t); });
  const s3Whom = memo(w => { w = w.replace(rx('^the '), ''); return rx('^(?:a player|you|an opponent)$').test(w) ? (rx('^you$').test(w) ? { p: 'you' } : rx('opponent').test(w) ? { p: 'opps' } : { p: 'all' }) : null; });
  const s3Tcard = memo(d0 => { let d = d0.trim().replace(rx('\\btokens\\b'), 'token').replace(rx('^(?:an?|an additional|that many|those tokens plus an additional) '), ''); if (!rx('\\btoken\\b').test(d)) return null; const pr = effectProgram('Create ' + (rx('^[aeiou8]').test(d) ? 'an ' : 'a ') + d + '.'), st = pr.steps.length === 1 && pr.steps[0].op === 'token' ? pr.steps[0] : null; return st ? tokenCardOf(st) : null; });
  const s3Tkind = k => { k = String(k || '').trim().toLowerCase(); return !k ? 'any' : k; };
  const s3TokEff = memo(t => { let m;
    if ((m = t.match(rx('^(?:create )?that many (?:tokens that are copies|copies) of (equipped creature|enchanted (?:permanent|creature))$')))) return { copy: 'host' };
    if (rx('^choose a creature other than ~ and create that many tokens that are copies of that creature$').test(t)) return { copy: 'choose' };
    if ((m = t.match(rx('^create that many (.+? tokens?(?: with [a-z, ]+?)?) or that many (.+? tokens?(?: with [a-z, ]+)?)$')))) { const a = s3Tcard(m[1]), b = s3Tcard(m[2]); return a && b ? { sub: [a, b] } : null; }
    if ((m = t.match(rx('^those tokens plus an additional (.+? token(?: with [a-z, ]+)?) are created$')))) { const a = s3Tcard(m[1]); return a ? { plus: [a] } : null; }
    if ((m = t.match(rx('^(?:create )?that many (.+? tokens?(?: with [a-z, ]+?)?)(?: are created)?$')))) { const a = s3Tcard(m[1]); return a ? { sub: [a] } : null; }
    if ((m = t.match(rx('^create an? (.+?) token and an? (.+?) token$')))) { const a = s3Tcard(m[1] + ' token'), b = s3Tcard(m[2] + ' token'); return a && b ? { same: a.name, plus: [b] } : null; }
    if ((m = t.match(rx('^create an? (.+? token(?: with [a-z, ]+)?)$')))) { const a = s3Tcard(m[1]); return a ? { sub: [a] } : null; }
    return null; });
  const s3Would = memo(s0 => {
    let s = s0.replace(rx('^as long as this Equipment is attached to a creature, '), ''), m, first = 0;
    if ((m = s.match(rx('^the first time (you would .+?) (each turn|during each of your turns)( except the first card you draw during each of your draw steps)?, (.+)$')))) { first = rx('your').test(m[2]) ? 2 : 1; s = 'If ' + m[1] + (m[3] ? ' except the first one you draw in each of your draw steps' : '') + ', ' + m[4]; }
    if ((m = s.match(rx('^if (one or more (artifact |creature |)tokens would be created under your control|you would create (?:(one or more) tokens|an? ([a-z]+) token)), (.+)$')))) {
      const i = s3Ins(m[5]), e = i && s3TokEff(i.t); return e ? { k: 'tok', kind: s3Tkind(m[2] || m[4]), ...e, may: i.may || 0, first } : null; }
    if ((m = s.match(rx("^if (.+?) would draw (a card|one or more cards|two or more cards)( except the first one (?:they|you) draw in each of (?:their|your) draw steps)?( during your draw step)?(?: while (.+?))?, (.+)$")))) {
      const w = s3Whom(m[1]), c = m[5] ? COND(m[5]) : null, i = s3Ins(m[6]); if (!w || (m[5] && !c)) return null;
      const o = { k: 'draw', who: w, ...(m[3] ? { ex1: 1 } : {}), ...(m[4] ? { step: 1 } : {}), ...(c ? { wh: c } : {}), ...(first ? { first } : {}) };
      if (rx('^a card$').test(m[2])) { const d = i && s3DrawTxt(i.t); return d ? { ...o, may: i.may || 0, d, t: i.t } : null; }
      const lo = rx('^two').test(m[2]) ? 2 : 1; if (i && rx('^you draw that many cards plus one$').test(i.t)) return { ...o, lo, add: 1 }; const d = i && s3DrawTxt(i.t); return d ? { ...o, lo, may: i.may || 0, d, t: i.t } : null; }
    if ((m = s.match(rx('^if (?:(.+?) would gain life|(a spell or ability would cause its controller to gain life))(?: while (.+?))?, (.+)$')))) {
      const w = m[2] ? { p: 'all' } : s3Whom(m[1]), c = m[3] ? COND(m[3]) : null, i = s3Ins(m[4]), o = w && i && (!m[3] || c) ? { k: 'gain', who: w, ...(c ? { wh: c } : {}), ...(m[2] ? { sp: 1 } : {}) } : null; if (!o) return null;
      if (rx('^that player gains no life$').test(i.t)) return { ...o, none: 1 }; if (rx('^(?:you gain|that player gains) twice that much life$').test(i.t)) return { ...o, mul: 2 }; if (rx('^that player loses that much life$').test(i.t)) return { ...o, lose: 1 };
      if (i.may) return null; const d = s3Txt(i.t); return d ? { ...o, d } : null; }
    if ((m = s.match(rx('^if (.+?) would mill one or more cards, they mill that many cards plus (' + NW1 + ') instead$')))) { const w = s3Whom(m[1]); return w ? { k: 'mill', who: w, add: num1(m[2]) } : null; }
    if ((m = s.match(rx('^if you would scry a number of cards, (.+)$')))) { const i = s3Ins(m[1]), a = i && i.t.match(rx('^scry that many cards plus (' + NW1 + ')$')); if (a) return { k: 'scry', add: num1(a[1]) }; const d = i && s3Txt(i.t); return d ? { k: 'scry', d } : null; }
    if (rx('^if a cycling ability of another nonland card would cause you to draw a card, instead exile cards from the top of your library until you exile a card that shares a card type with the cycled card\\. You may cast that card without paying its mana cost\\. Then put the exiled cards that weren\'t cast this way on the bottom of your library in a random order$').test(s)) return { k: 'draw', who: { p: 'you' }, cyc: 1, d: { l: [{ a: 's3cyc' }] }, t: 'cyclone' };
    if (rx('^if you would flip a coin, instead flip two coins and ignore one$').test(s)) return { k: 'coin', two: 1 };
    if (rx('^the first time you flip one or more coins each turn, those coins come up heads and you win those flips$').test(s)) return { k: 'coin', win: 1 };
    if (rx('^if you would roll one or more dice, instead roll that many dice plus one and ignore the lowest roll$').test(s)) return { k: 'dice', low: 1 };
    // planar dice and Contraptions are not part of this game: nothing in it ever rolls or assembles one
    if (rx('^if you would roll one or more planar dice, |^if a Rigger you control would assemble a Contraption, ').test(s)) return { k: 'never' };
    if (rx('^if you would copy a spell one or more times, instead copy it that many times plus an additional time\\. You may choose new targets for the additional copy$').test(s)) return { k: 'copies', add: 1 };
    if ((m = s.match(rx('^if (.+?) would begin an extra turn, that player skips that turn instead$')))) { const w = s3Whom(m[1]); return w ? { k: 'noextra', who: w } : null; }
    if (rx('^if a spell or ability you control would counter a spell, instead exile that spell and you may play that card without paying its mana cost$').test(s)) return { k: 'guile' };
    if (rx('^if one or more -1/-1 counters would be put on a creature you control, that many -1/-1 counters minus one are put on it instead$').test(s)) return { k: 'ctr', minus: 1 };
    if (rx('^if you would get one or more counters, you get that many plus one of each of those kinds of counters instead$').test(s)) return { k: 'plc', add: 1 };
    if ((m = s.match(rx('^if you would get one or more \\{E\\}, you get (that many plus one|twice that many) \\{E\\} instead$')))) return { k: 'plc', kind: 'energy', ...(rx('twice').test(m[1]) ? { mul: 2 } : { add: 1 }) };
    if (rx("^if you would get one or more poison counters, instead you get one poison counter and you can't get additional poison counters this turn$").test(s)) return { k: 'plc', kind: 'poison', one: 1 };
    if ((m = s.match(rx("^if (enchanted land|(?:another |a )?(?:creature|permanent).*?|~|this creature) would be destroyed, (.+)$")))) {
      const f = rx('^enchanted').test(m[1]) ? { o: { q: 'host' } } : rx('^(?:~|this creature)$').test(m[1]) ? { o: { q: 'self' } } : { f: FILT(m[1].replace(rx('^(?:another|an?) '), '')), other: rx('^another').test(m[1]) }; if (!f.o && !f.f) return null;
      if (rx('^regenerate it$').test(m[2])) return { k: 'destr', ...f, regen: 1 }; const i = s3Ins(m[2]); if (!i || i.may) return null;
      if (rx('^sacrifice this Aura and that land gains indestructible until end of turn$').test(i.t)) return { k: 'destr', ...f, d: s3Txt('Sacrifice ~. It gains indestructible until end of turn.') };
      if (rx('^remove all \\+1/\\+1 counters from it and all damage already dealt to it is healed$').test(i.t)) return { k: 'destr', ...f, heal: '+1/+1' }; return null; }
    if (rx('^if a permanent with a wind counter on it would untap during its controller\'s untap step, remove all wind counters from it instead$').test(s)) return { k: 'untap', ctr: 'wind' };
    if ((m = s.match(rx('^if a creature you control would explore, instead (?:(it explores, then it explores again)|you scry 1, then that creature explores)$')))) return { k: 'explore', ...(m[1] ? { twice: 1 } : { scry: 1 }) };
    if (rx('^if a creature you control would connive, instead you draw a card, then that creature connives$').test(s)) return { k: 'connive', draw: 1 };
    if ((m = s.match(rx('^if (.+?) would search a library, that player searches the top (' + NW1 + ') cards of that library instead$')))) { const w = s3Whom(m[1]); return w ? { k: 'seek', who: w, n: num1(m[2]) } : null; }
    if ((m = s.match(rx('^if you would lose the game, instead (.+?) and your life total becomes (your starting life total|equal to your starting life total|\\d+)$')))) { const t = m[1].replace(rx('^shuffle your hand, your graveyard, and all permanents you own into your library, then draw seven cards$'), ''), d = t ? s3Txt(t) : { l: [{ a: 's3mir' }] }; return d ? { k: 'lose', d, to: rx('start').test(m[2]) ? 0 : +m[2] } : null; }
    if (rx("^if your life total would be reduced to 0 or less, instead transform this creature and your life total becomes 3\\. Then if this creature didn't transform this way, you lose the game$").test(s)) return { k: 'zero', to: 3 };
    if (rx('^if you would begin your draw step, you may skip that step instead\\. If you do, you gain 2 life$').test(s)) return { k: 'dstep', d: s3Txt('You gain 2 life.') };
    return s3Gone(s);
  });
  // "If X would die / be put into a graveyard, … instead": where it goes, and what comes with it
  const s3Gone = memo(s => {
    let m = s.match(rx("^if (.+?) would (die|be put into (?:(an?|an opponent's|your|enchanted player's) graveyard)(?: from (anywhere|the battlefield))?)(?: and (it wasn't cycled))?, (.+)$")); if (!m) return null;
    let i = s3Ins(m[6]); if (!i || i.may) return null; let w = m[1], sub = null; const die = rx('^die$').test(m[2]), whose = String(m[3] || '').toLowerCase();
    if (rx('^(?:~|this creature|this permanent|this artifact)$').test(w)) sub = { o: { q: 'self' } }; else {
      let c = null; const r = {}; let q;
      if ((q = w.match(rx('^(?:a|an) creature dealt damage by (~|this creature|enchanted creature) this turn$')))) { r.by = rx('^ench').test(q[1]) ? 'host' : 'self'; w = 'a creature'; } else if (rx('^a creature dealt damage this turn by a source you controlled$').test(w)) { r.by = 'mine'; w = 'a creature'; }
      if (rx("^a card you didn't control$").test(w)) sub = { any: 1, card: 1, notMine: 1 }; else if (rx('^(?:a card|a card or token)$').test(w)) sub = { any: 1, card: rx('^a card$').test(w) ? 1 : 0 };
      else if (rx('^a card that has a cycling ability$').test(w)) sub = { any: 1, card: 1, cyc: 1 }; else if ((q = w.match(rx('^an? (.+?) permanent, spell, or card not on the battlefield$')))) { const f = FILT(q[1] + ' card'); if (!f) return null; sub = { f }; }
      else { const oth = rx('^another ').test(w), f = FILT(w.replace(rx('^(?:another|an?) '), '')); if (!f || (die && f.z !== 'battlefield')) return null; sub = { f, other: oth }; }
      sub = { ...sub, ...r }; }
    const o = { k: 'gone', ...sub, ...(die || rx('battlefield').test(m[4] || '') ? { bf: 1 } : {}), ...(die ? { cr: 1 } : {}), ...(rx('opponent').test(whose) ? { opp: 1 } : rx('^your$').test(whose) ? { my: 1 } : rx('enchanted player').test(whose) ? { host: 1 } : {}), ...(m[5] ? { nocyc: 1 } : {}) };
    let t = i.t; const it = '(?:it|that card|that creature|~)';
    if ((m = t.match(rx('^exile ' + it + '(?: with (an?|two|three|four|five) ([a-z0-9+/-]+) counters? on it)?$')))) return { ...o, to: 'exile', ...(m[1] ? { ctr: [m[2].toLowerCase(), num1(m[1])] } : {}) };
    if ((m = t.match(rx('^exile ' + it + ' and put an? ([a-z0-9+/-]+) counter on it$')))) return { ...o, to: 'exile', ctr: [m[1].toLowerCase(), 1] };
    if ((m = t.match(rx('^exile ' + it + '\\. When you do, (.+)$')))) { const x = effReads(m[1]) || (parse(s3Cap(m[1])).l ? s3Cap(m[1]) : null); return x ? { ...o, to: 'exile', d: { l: [{ a: 'when', t: x }] } } : null; }
    if ((m = t.match(rx('^exile ' + it + ' and (.+)$')))) { const x = m[1].replace(rx("equal to that creature's power on this creature"), 'equal to that much on ~').replace(rx('^put a number of (\\S+) counters equal to that much on ~$'), 'put that many $1 counters on ~'), d = s3Txt(x); return d ? { ...o, to: 'exile', d, pw: x !== m[1] ? 1 : 0 } : null; }
    if (rx('^return ' + it + " to its owner's hand$").test(t)) return { ...o, to: 'hand' };
    if (rx('^return ' + it + " to its owner's hand\\. Until that player's next turn, that player plays with that card revealed in their hand and can't play it$").test(t)) return { ...o, to: 'hand', hold: 1 };
    if ((m = t.match(rx('^put ' + it + " on (the bottom|top) of its owner's library$")))) return { ...o, to: 'library', pos: rx('^top').test(m[1]) ? 'top' : 'bottom' };
    if (rx("^that card is revealed and put on the bottom of that player's library$").test(t)) return { ...o, to: 'library', pos: 'bottom' };
    return null;
  });
  Z(['<x:if .+>', '<x:the first time .+>', '<x:as long as this Equipment is attached to a creature, .+>'], (e, s) => s3Would(s));

  // ----- draws
  const s3Fx = (e, p) => seatsOf(stX(e), e.s.who).includes(p), s3Wh = (e, it) => { if (!e.s.wh) return true; const X = stX(e); if (it) mention(X, it); return cond(X, e.s.wh); };
  const s3Put = async (e, f) => { const was = S3.app; S3.app = [...was, s3Key(e)]; try { return await f(); } finally { S3.app = was; } };
  // which of several applies first: the one it happens to says so
  const s3Which = async (p, l, what) => { const u = []; for (const e of l) if (!u.some(q => q.line === e.line && q.x.card.name === e.x.card.name)) u.push(e); if (u.length < 2) return u[0]; const i = await ask.option(stX(u[0], { p }), p, 'Several effects would change ' + what + '. Which one first?', u.map(e => e.x.card.name.split(' // ')[0] + ': ' + e.line.slice(0, 160)), Math.max(0, u.findIndex(e => e.p === p))); return u[i] || u[0]; };
  let s3Raw = false; const s3RawDraw = p => { s3Raw = true; try { draw(p, 1); } finally { s3Raw = false; } };
  const s3Dn = (p, pl) => ((G.draws && G.draws.key === turnKey() ? G.draws.by[p] || 0 : 0) - (pl.dsT === turnKey() ? 1 : 0));
  const s3DrawOK = (e, p) => { const s = e.s, pl = G.players[p]; if (s.lo || (s.cyc && !S3.cycNow(e))) return false; const st = phase() === 'draw' && G.active === p; return s3Fx(e, p) && !(s.ex1 && st && pl.dsT !== turnKey()) && !(s.step && !st) && !(s.first && (s3Dn(p, pl) > 0 || pl.s3D1 === turnKey())) && s3Wh(e); };
  const s3Draw1 = async p => {
    const pl = G.players[p]; if (pl.lost) return; const l = S3.st('draw').filter(e => s3DrawOK(e, p)); if (!l.length || (drawCapOn(p) && (G.draws && G.draws.key === turnKey() ? G.draws.by[p] || 0 : 0) >= 1)) return s3RawDraw(p);
    const e = await s3Which(p, l, 'this draw'); await s3Put(e, async () => {
      if (e.s.may && !(await ask.yes(stX(e, { p }), p, e.x.card.name.split(' // ')[0] + ': ' + e.s.t + ' instead of drawing a card?', !rx('^skip that draw$|study counter').test(e.s.t)))) return s3Draw1(p);
      if (e.s.first) pl.s3D1 = turnKey(); if (e.s.ex1 !== 1 && phase() === 'draw' && G.active === p && pl.dsT !== turnKey()) pl.dsT = turnKey(); s3Say(e, pl.name + "'s draw is replaced"); await s3Do(e, e.s.d, { p, n: 1 }); }); };
  const s3DrawN = async (p, n) => {
    for (const e of S3.st('draw').filter(e => e.s.lo && n >= e.s.lo && s3Fx(e, p) && s3Wh(e))) { if (S3.app.includes(s3Key(e))) continue; if (e.s.add) { S3.app = [...S3.app, s3Key(e)]; n += e.s.add; s3Say(e, G.players[p].name + ' draws ' + n + ' cards instead'); } else { s3Say(e, G.players[p].name + "'s draw is replaced"); return s3Put(e, () => s3Do(e, e.s.d, { p, n })); } }
    const app = S3.app; for (let i = 0; i < n; i++) { S3.app = app; await s3Draw1(p); if (S3.more()) await S3.drain(); } S3.app = app; };
  S3.draws = (p, n) => { if (s3Raw || !(n > 0) || G.players[p].lost || !S3.st('draw').some(e => s3Fx(e, p))) return false; S3.later(() => s3DrawN(p, n)); return true; };
  A.s3pick = async (X, n) => { const i = await ask.option(X, X.by, n.txt, n.names, G.players[X.by].z.battlefield.filter(x => rx('\\bLand\\b').test(typeOf(x))).length < 5 ? 0 : 1); for (const q of n.l[i] || n.l[0]) await doit(X, q); };
  A.s3isl = async X => { G.players[X.by].s3Isl = 1; say(X, 'until the next turn of ' + nm(X.by) + ', only creatures with flying or islandwalk can attack them'); };
  A.s3ex = async (X, n) => { const p = X.thatP; let from = p; if (n.opp) { const l = opponentsOf(p).filter(i => alive(i) && G.players[i].z.library.length); if (!l.length) return; from = await ask.player(X, p, 'exile the top card of whose library?', l); } const x = G.players[from].z.library[0]; if (!x) return; moveInst(x.uid, x.owner, 'exile'); const f = findInst(x.uid), s = ref(X.src); if (!f || f.zone !== 'exile') return; f.x.s3By = p; if (n.fd) { f.x.hidBy = X.src; f.x.oxFd = p; } if (s) s.x.oxEx = [...(s.x.oxEx || []), x.uid]; };
  A.s3pile = async X => { const s = ref(X.src), l = s ? (s.x.oxEx || []).map(ref).filter(r => r && r.zone === 'exile') : []; if (l.length) moveInst(l[0].uid, l[0].x.owner, 'hand'); };

  // ----- life
  S3.ctl = () => s3Ctl[s3Ctl.length - 1];
  S3.gain = (pl, v, nv) => {
    const p = G.players.indexOf(pl); if (p < 0 || pl.lost || lifeQuiet) return nv; let d = nv - v; const l = S3.st('gain').filter(e => s3Fx(e, p) && s3Wh(e) && (!e.s.sp || S3.ctl() === p)); if (!l.length || noLifeGain(p) || lifeLocked(pl)) return nv;
    const e = l.find(e => e.s.d) || l.find(e => e.s.none) || l.find(e => e.s.lose); for (const q of l) if (q.s.mul && !(e && (e.s.none || e.s.lose))) { d *= q.s.mul; s3Say(q, pl.name + ' gains ' + d + ' life instead'); }
    if (!e) return v + d; if (e.s.none) { s3Say(e, pl.name + ' gains no life'); return v; } if (e.s.lose) { s3Say(e, pl.name + ' loses ' + d + ' life instead of gaining it'); return v - d; }
    s3Say(e, pl.name + "'s " + d + ' life is replaced'); S3.later(() => s3Do(e, e.s.d, { n: d, p }), [...S3.app, s3Key(e)]); return v; };
  // "If you would lose the game, instead …": true when that happens instead
  S3.lose = p => { const pl = G.players[p]; if (pl.s3Lose) return true; const e = S3.st('lose').find(e => e.p === p); if (!e) return false; pl.s3Lose = 1; delete pl.drewEmpty; s3Say(e, pl.name + ' would lose the game: this happens instead'); S3.later(async () => { try { await s3Do(e, e.s.d, { p }); pl.life = e.s.to || G.life0 || 40; log(pl.name + "'s life total becomes " + pl.life, 't'); } finally { delete pl.s3Lose; } }, [...S3.app, s3Key(e)]); return true; };
  A.s3mir = async X => { const pl = G.players[X.by], us = [...pl.z.hand, ...pl.z.graveyard, ...G.players.flatMap(q => q.z.battlefield.filter(x => x.owner === X.by))].map(x => x.uid); for (const u of us) moveInst(u, X.by, 'library'); shuffle(pl.z.library); draw(X.by, 7); if (S3.more()) await S3.drain(); };
  S3.zero = (pl, v, nv) => { const p = G.players.indexOf(pl), e = p >= 0 && !pl.lost ? S3.st('zero').find(e => e.p === p && layoutOf(e.x.base || e.x.card) === 'transform' && !e.x.flipped) : null; if (!e) return nv; s3Say(e, 'it transforms, and the life total of ' + pl.name + ' becomes ' + e.s.to); S3.later(() => s3Do(e, s3Txt('Transform ~.'), { p })); return e.s.to; };

  S3.poiWatch = pl => { const d = Object.getOwnPropertyDescriptor(pl, 'poison'); if (d && d.set) return; let v = pl.poison || 0; Object.defineProperty(pl, 'poison', { enumerable: true, configurable: true, get: () => v, set: nv => { v = typeof nv === 'number' && nv > v && G && G.rules ? S3.poison(pl, v, nv) : nv; } }); };
  S3.turn = () => { const pl = G.players[G.active]; if (pl) delete pl.s3Isl; };
  // only creatures with flying or islandwalk (Island Sanctuary)
  S3.noAtk = (x, p, def) => { const pl = G.players[def]; if (!pl || !pl.s3Isl) return ''; const k = kws(x, p); return k.has('flying') || k.has('islandwalk') ? '' : 'only creatures with flying or islandwalk can attack ' + pl.name + ' now (Island Sanctuary)'; };
  S3.dstep = p => { const e = S3.st('dstep').find(e => e.p === p); if (!e) return false; S3.later(async () => { if (await ask.yes(stX(e, { p }), p, e.x.card.name + ': skip your draw step and gain 2 life?', G.players[p].life < 8 || !G.players[p].z.library.length)) { s3Say(e, nm(p) + ' skips the draw step'); await s3Do(e, e.s.d, { p }); } else draw(p, 1); }); return true; };

  // ----- numbers: mill, scry, dice, coins, copies, counters
  S3.mill = (p, n) => { for (const e of S3.st('mill')) if (s3Fx(e, p)) { n += e.s.add; s3Say(e, nm(p) + ' mills ' + n + ' cards instead'); } return n; };
  S3.scry = async (p, n) => { const l = S3.st('scry').filter(e => e.p === p); for (const e of l) if (e.s.add) { n += e.s.add; s3Say(e, 'scry ' + n + ' instead'); } const e = l.find(e => e.s.d); if (!e || !(n > 0)) return n; s3Say(e, nm(p) + ' draws instead of scrying'); await s3Put(e, async () => { await s3Do(e, e.s.d, { p, n }); if (S3.more()) await S3.drain(); }); return 0; };
  // a flip of a coin by p; same: one of several thrown together with the one before
  let s3Heads = false;
  S3.coin = (p, same) => { const pl = G.players[p], l = pl ? S3.st('coin').filter(e => e.p === p) : []; if (!same) { const e = pl && pl.s3cT !== turnKey() ? l.find(e => e.s.win) : null; s3Heads = !!e; if (e) s3Say(e, 'the coin comes up heads'); if (pl) pl.s3cT = turnKey(); } let w = Math.random() < 0.5; const k = 2 ** Math.min(6, l.filter(e => e.s.two).length); for (let i = 1; i < k; i++) { const q = Math.random() < 0.5; log(nm(p) + ' flips another coin and ignores one of them', 't'); w = w || q; } return s3Heads || w; };
  S3.roll = (p, k, d) => { const l = S3.st('dice').filter(e => e.p === p), r = []; for (let i = 0; i < k + l.length; i++) r.push(1 + Math.floor(Math.random() * d)); if (l.length) { log(l[0].x.card.name + ': ' + nm(p) + ' rolls ' + r.join(', ') + ' and ignores the lowest', 't'); for (const e of l) r.splice(r.indexOf(Math.min(...r)), 1); } return r; };
  S3.copies = (p, n) => { if (!(n > 0)) return n; for (const e of S3.st('copies')) if (e.p === p) { n += e.s.add; s3Say(e, 'one more copy'); } return n; };
  S3.noExtra = p => { const e = G.players[p] ? S3.st('noextra').find(e => s3Fx(e, p)) : null; if (e) s3Say(e, nm(p) + ' skips the extra turn'); return !!e; };
  S3.ctr = (x, p, n, kind) => { if (!(n > 0)) return n; if (x) { for (const e of S3.st('ctrUp').sort((a, b) => (a.s.mul || 0) - (b.s.mul || 0))) if ((!e.s.kind || e.s.kind === kind) && fit(stX(e), e.s.f, s3Rf(x, p))) n = e.s.mul ? n * e.s.mul : n + e.s.add; if (kind !== '-1/-1' || !isCreature(x)) return n; for (const e of S3.st('ctr')) if (e.p === p) { n -= e.s.minus; s3Say(e, 'one -1/-1 counter less'); } return Math.max(0, n); } if (kind === 'poison') return n; for (const e of S3.st('plc')) if (e.p === p && (!e.s.kind || e.s.kind === kind) && e.s.add) n += e.s.add; for (const e of S3.st('plc')) if (e.p === p && e.s.kind === kind && e.s.mul) n *= e.s.mul; return n; };
  S3.poison = (pl, v, nv) => { const p = G.players.indexOf(pl); if (p < 0 || pl.lost) return nv; const l = S3.st('plc').filter(e => e.p === p && (!e.s.kind || e.s.kind === 'poison')); if (pl.s3Poi === turnKey()) return v; let n = nv - v; const o = l.find(e => e.s.one); if (o) { pl.s3Poi = turnKey(); s3Say(o, pl.name + ' gets one poison counter'); return v + 1; } for (const e of l) n += e.s.add || 0; return v + n; };
  S3.guile = f => { const p = S3.ctl(); if (p == null || f.x.abil) return false; const e = S3.st('guile').find(e => e.p === p); if (!e) return false; for (const k of ['spent', 'tg', 'xv', 'kicked', 'modes', 'fb', 'cf']) delete f.x[k]; s3Say(e, f.x.card.name + ' is exiled instead of being countered'); moveInst(f.x.uid, f.x.owner, f.x.cmdr ? 'command' : 'exile'); const u = f.x.uid; if (!f.x.token) S3.later(() => s3Do(e, s3Txt('You may play that card without paying its mana cost.'), { it: [u] })); return true; };
  S3.untap = (x, p) => { for (const e of S3.st('untap')) if ((x.counters || {})[e.s.ctr] > 0) { delete x.counters[e.s.ctr]; s3Say(e, x.card.name + ' stays tapped, and its ' + e.s.ctr + ' counters are removed'); return true; } return false; };
  S3.explore = async (l, p0) => { const out = []; for (const f of l) { let k = 1; for (const e of S3.st('explore')) if (e.p === f.p) { if (e.s.twice) k *= 2; else await doScry(f.p, 1, 'scry', e.x.card.name); } for (let i = 0; i < k; i++) out.push(f); } return out; };
  S3.connive = async l => { for (const f of l) for (const e of S3.st('connive')) if (e.p === f.p) { s3Say(e, nm(f.p) + ' draws a card first'); draw(f.p, 1); if (S3.more()) await S3.drain(); } return l; };
  S3.seekOK = (by, p, r) => r.zone !== 'library' || S3.seek(by, G.players[p].z.library).includes(r.x);      // only the top cards may be searched
  S3.seek = (p, lib) => { const e = S3.st('seek').find(e => s3Fx(e, p)); return e ? lib.slice(0, e.s.n) : lib; };

  // ----- destroyed, dying, put into a graveyard
  const s3Fit = (e, x, p, zone) => { const s = e.s, X = stX(e); if (s.o) return refsOf(X, s.o).some(r => r.uid === x.uid) || (s.o.q === 'self' && e.x.uid === x.uid); if (s.other && x.uid === e.x.uid) return false; return s.any || fit(X, s.f, { uid: x.uid, x, p, zone }); };
  S3.spared = (x, p, noRegen) => { for (const e of S3.st('destr')) { if (!s3Fit(e, x, p, 'battlefield')) continue; const s = e.s; if (s.regen) { if (noRegen || x.noRegenT === turnKey()) continue; regenerate(x, p); return true; } if (s.heal) { if (!((x.counters || {})[s.heal] > 0)) continue; delete x.counters[s.heal]; delete x.dmg; delete x.dt; s3Say(e, x.card.name + ' loses its ' + s.heal + ' counters instead of being destroyed, and its damage is healed'); G.seq++; return true; } x.kwP = x.kwP || undefined; s3Say(e, x.card.name + ' is not destroyed'); toGrave(e.x); x.kwT = [...(x.kwT || []), 'indestructible']; G.seq++; return true; } return false; };
  // a creature remembers this turn what dealt damage to it, and whose that was
  S3.hurt = (t, src, sp) => { if (!t || !src || t.z) return; const k = turnKey(); if (!t.s3H || t.s3H.k !== k) t.s3H = { k, u: [], p: [] }; if (!t.s3H.u.includes(src.uid)) t.s3H.u.push(src.uid); if (sp != null && !t.s3H.p.includes(sp)) t.s3H.p.push(sp); };
  const s3HurtBy = (e, x, by) => { const h = x.s3H; if (!h || h.k !== turnKey()) return false; return by === 'mine' ? h.p.includes(e.p) : h.u.includes(by === 'host' ? e.x.att : e.x.uid); };
  let s3Zone = null;      // the lines of cards that speak of themselves in any zone are read from the card
  const s3Self = x => { const out = []; if (x.faceDown || x.token && !x.card.text) return out; for (const line of trigLines(x.card)) { if (!rx('^if (?:~|this [a-z]+) would ').test(line)) continue; const s = stLine(line, x.card); if (s && s.k === 'gone' && s.o) out.push({ x, s, line }); } return out; };
  const s3Disc = x => { for (const line of trigLines(x.card)) { if (!rx('causes you to discard this card').test(line)) continue; const s = stLine(line, x.card); if (s && s.k === 'disc') return { s, line }; } return null; };
  S3.gone = (x, p, zone) => {
    if (zone === 'hand' && s3Ctl.length && s3Ctl[s3Ctl.length - 1] !== x.owner && x.s3Cy !== turnKey()) { const q = s3Disc(x); if (q) { if (q.s.ctr) x.s3e = { ctr: { '+1/+1': q.s.ctr }, kw: [], ab: [], set: {} }; return { e: { x, p, zone, ...q }, to: 'battlefield', pos: 'top', pw: 0 }; } }
    const bf = zone === 'battlefield', here = bf || zone === 'stack' ? p : x.owner; const ok = e => { const s = e.s; if (s.bf && !bf) return false; if (s.cr && !isCreature(x)) return false; if (s.card && x.token) return false; if (s.opp && x.owner === e.p) return false; if (s.my && x.owner !== e.p) return false; if (s.host && s3Host(e.x) !== x.owner) return false; if (s.notMine && here === e.p && (bf || zone === 'stack')) return false; if (s.by && !s3HurtBy(e, x, s.by)) return false; if (s.cyc && !rx('(?:^|\\n|, )[a-z ]*cycling\\b').test(String(x.card.text || ''))) return false; if (s.nocyc && x.s3Cy === turnKey()) return false; if (s.o && s.o.q === 'self') return e.x.uid === x.uid; return s3Fit(e, x, p, bf ? 'battlefield' : zone); };
    const l = S3.st('gone').filter(ok); if (!l.some(e => e.x.uid === x.uid)) for (const q of s3Self(x)) { const e = { x, p: here, zone, s: q.s, line: q.line }; if (ok(e)) l.push(e); }
    if (!l.length) return null; const mine = l.filter(e => e.p === here); const v = e => (e.s.to === 'hand' ? 4 : e.s.to === 'library' ? (e.s.pos === 'top' ? 3 : 2) : (e.s.ctr ? 1 : 0) + (e.p === here && e.s.d ? 1.5 : 0)); const e = (mine.length ? mine : l).sort((a, b) => v(b) - v(a))[0];
    return { e, to: x.cmdr && !x.token && e.s.to === 'exile' ? 'command' : e.s.to, pos: e.s.pos || 'top', pw: bf && isCreature(x) ? Math.max(0, pt(x, p)[0]) : 0 }; };
  S3.went = (x, r) => { const { e } = r, s = e.s; s3Say(e, x.card.name + (r.to === 'exile' ? ' is exiled' : r.to === 'battlefield' ? ' is put onto the battlefield' : r.to === 'hand' ? " goes to its owner's hand" : r.to === 'library' ? ' goes to the ' + (s.pos === 'top' ? 'top' : 'bottom') + " of its owner's library" : ' goes to the command zone') + ' instead'); const f = findInst(x.uid); if (f && f.zone === 'exile') { if (s.ctr) f.x.counters = { ...(f.x.counters || {}), [s.ctr[0]]: s.ctr[1] }; const h = findInst(e.x.uid); if (h && h.zone === 'battlefield') h.x.oxEx = [...(h.x.oxEx || []), x.uid]; } if (f && f.zone === 'hand' && s.hold) f.x.s3Hold = { t: turnKey(), p: f.x.owner }; if (s.d) S3.later(() => s3Do(e, s.d, { it: f ? [x.uid] : [], n: r.pw }), [...S3.app, s3Key(e)]); };
  const s3Host = x => (x.attP != null ? x.attP : -1);

  // ----- tokens
  let s3Yes = {};      // the answers to "you may instead create …", asked before the step that makes the tokens
  const s3TokT = (e, p, card) => { const s = e.s, pl = G.players[p]; if (e.p !== p) return false; if (s.first && pl.s3Tk === turnKey()) return false; if (s.first === 2 && G.active !== p) return false; if (!card || s.kind === 'any') return true; return s.kind === 'artifact' || s.kind === 'creature' ? rx('\\b' + s.kind + '\\b').test(card.type || '') : String(card.name || '').toLowerCase() === s.kind; };
  const s3Src1 = (e, u) => { const f = findInst(u); return f && f.zone === 'battlefield' ? bandCardNow(f.x, 'copy') : null; };
  S3.tokAsk = async p => {
    for (const e of S3.st('tok')) { if (!e.s.may || !s3TokT(e, p, null) || s3Yes[s3Key(e)] != null) continue; const X = stX(e, { p }), nmE = e.x.card.name.split(' // ')[0]; let v = 'no';
      if (e.s.copy === 'host') { const c = e.x.att != null && s3Src1(e, e.x.att); if (c && await ask.yes(X, p, nmE + ': create copies of ' + c.name + ' instead of the tokens?', worth({ x: findInst(e.x.att).x, p, uid: e.x.att, zone: 'battlefield' }) > 3)) v = e.x.att; }
      else if (e.s.copy) { const l = G.players.flatMap((q, i) => q.z.battlefield.filter(y => isCreature(y) && y.uid !== e.x.uid).map(y => ref(y.uid))); if (l.length) { const r = await ask.objs(X, p, l, 0, 1, nmE + ': create copies of which creature instead of the tokens?', 'high'); if (r.length) v = r[0].uid; } }
      else { const L = ['no: as it is', ...e.s.sub.map(c => 'yes: ' + c.name + (c.pt ? ' ' + c.pt : '') + ' tokens')], i = await ask.option(X, p, nmE + ': create other tokens instead?', L, e.s.sub.length > 1 ? 2 : 0); if (i) v = i - 1; }
      s3Yes[s3Key(e)] = v; } };
  S3.tokEnd = () => { s3Yes = {}; };
  S3.tok = (p, card, n, tapped) => {
    const e = S3.st('tok').find(e => s3TokT(e, p, card) && (!e.s.may || (s3Yes[s3Key(e)] != null && s3Yes[s3Key(e)] !== 'no')) && !(e.s.sub && e.s.sub.length === 1 && e.s.sub[0].id === card.id)); if (!e) { const pl = G.players[p]; if (!S3.app.length) pl.s3Tk = turnKey(); return null; }
    const s = e.s, was = S3.app, y = s3Yes[s3Key(e)]; S3.app = [...was, s3Key(e)];
    try {
      if (s.plus) { const a = makeTok(p, card, n, tapped); for (const c of s.plus) { const k = s.kind === 'any' || s.same == null ? 1 : n; s3Say(e, 'also ' + (k > 1 ? k + ' ' : 'a ') + c.name); a.push(...makeTok(p, c, k)); } return a; }
      let c = s.sub ? s.sub[s.may ? +y || 0 : 0] : s3Src1(e, y); if (!c) return null; if (s.copy) { c = { ...c, type: 'Token ' + String(c.type || '').replace(rx('^Token '), '') }; c.id = 'tokcopy-' + strHash(JSON.stringify([c.id, c.type, c.text, c.pt, c.name])); } s3Say(e, n + ' ' + c.name + ' instead'); return makeTok(p, c, n, tapped);
    } finally { S3.app = was; if (!was.length) G.players[p].s3Tk = turnKey(); } };
  // before a step that makes tokens
  const S3TOK = { token: 1, incubate: 1, amass: 1, role: 1, endure: 1, jace: 1, tokOpt: 1 };
  S3.step = async (st, c) => { S3.curC = c; if (c.s3u0 == null) c.s3u0 = s3NextUid(); if (st.op === 'exile' && c.src && c.src.card && (c.tg || []).length && rx('\\bexiled with\\b').test(c.src.card.text || '')) S3PEX.push({ s: c.src.uid, l: c.tg.filter(t => t && t.uid && (findInst(t.uid) || {}).zone !== 'exile').map(t => t.uid) }); if (!G.rules || !st) return; S3.tokEnd(); if (S3TOK[st.op] || rx('tok').test(st.op || '')) { if (S3.st('tok').some(e => e.s.may)) for (let i = 0; i < G.players.length; i++) if (i === c.p || st.who) await S3.tokAsk(i); } };

  /* ----- entering the battlefield ----- */
  // What a permanent does "as it enters" is asked and done just before it is there (entAsk); what comes of it (counters, tapped, keywords, a chosen name, …) waits in
  // x.s3e and is applied the moment it enters (S3.enter). Put there without a chance to ask, it takes the plain part of it on the spot.
  const S3ME = '(?:~|it|this [a-z]+|he|she)';
  const s3EntS = s0 => {      // one sentence → { t: as an effect on ~, more: nodes } | null when it says nothing about entering
    let s = s0.trim().replace(rx('\\.$'), ''), pre = '', m; if ((m = s.match(rx('^((?:if|then|otherwise),? .*?, |then |if you don\'t, )(' + S3ME + ' enters\\b.*)$')))) { pre = m[1]; s = m[2]; }
    if (rx('^' + S3ME + ' enters tapped$').test(s)) return { t: pre + 'tap ~' };
    if ((m = s.match(rx('^' + S3ME + ' enters with an? (?:additional )?([^ ]+) counter on (?:it|him|her|them) for each (.+ this turn)$')))) return { t: pre + 'put a number of ' + m[1] + ' counters on ~ equal to the number of ' + m[2] };
    if ((m = s.match(rx('^' + S3ME + ' enters with your choice of two different counters on (?:it|him|her|them) from among (.+)$')))) return { t: '', more: [{ a: 's3ctrc', n: 2, l: m[1].split(rx(',? and |, ')).map(q => q.trim()) }] };
    if ((m = s.match(rx('^' + S3ME + ' enters with your choice of an? ([^ ]+(?: strike)?(?:, [^ ,]+(?: strike)?)*,? or [^ ]+(?: strike)?) counter on (?:it|him|her|them)$')))) return { t: '', more: [{ a: 's3ctrc', l: m[1].split(rx(',? or |, ')).map(q => q.trim()) }] };
    if ((m = s.match(rx('^' + S3ME + ' enters with (an?|x|two|three|four|five) ([^ ]+) counters? on (?:it|him|her|them) for each (color of mana|mana) spent to cast (?:it|him|her|them|this spell)$')))) return { t: '', more: [{ a: 'ctr', o: { q: 'self' }, k: [{ kind: m[2].toLowerCase(), n: { q: 'mul', a: { q: 's3v', w: rx('^c').test(m[3]) ? 'cols' : 'spent' }, k: rx('^an?$').test(m[1]) ? 1 : num1(m[1]) } }] }] };
    if ((m = s.match(rx('^' + S3ME + ' enters with your choice of (.+?) on (?:it|him|her|them)$')))) return { t: pre + 'put your choice of ' + m[1] + ' on ~' };
    if (!(m = s.match(rx('^' + S3ME + ' enters (tapped )?(?:and )?with (.+)$')))) return null;
    const more = []; let t = m[2], q; if (m[1]) more.push({ a: 's3ent', tap: 1 });
    t = t.replace(rx(' and with "([^"]+)"$'), (a, b) => { more.push({ a: 's3ent', ab: [b] }); return ''; }).replace(rx(' and with (flying|fear|first strike|trample|haste|vigilance|lifelink|deathtouch|reach|menace)$'), (a, b) => { more.push({ a: 's3ent', kw: [b.toLowerCase()] }); return ''; }).replace(rx('^(flying|fear|haste|trample) and with '), (a, b) => { more.push({ a: 's3ent', kw: [b.toLowerCase()] }); return ''; });
    if (!(q = t.match(rx('^(.+?) on (?:it|him|her|them)( .+|, where .+)?$')))) return null;
    let c = q[1].replace(rx('\\badditional ', 'g'), '').replace(rx('^an (X|two|three|\\d+) '), '$1 ').replace(rx('^an (\\+1|-1|loyalty|time|charge)'), 'a $1').replace(rx('^(two \\+1/\\+1 counters) and an? '), '$1 and a ');
    return { t: pre + 'put ' + c + ' on ~' + (q[2] || ''), more };
  };
  const s3EntCache = memo(line => s3Ent0(line)); const s3Ent = line => s3EntCache(line);
  const s3Ent0 = line => {
    const l0 = line.trim().replace(rx('\\.$'), ''); let m, cs = [], body = l0;
    if (rx('^' + S3ME + ' enters under the control of an opponent of your choice$').test(l0)) return { k: 'ent', opp: 1, l: [] };
    if ((m = l0.match(rx('^if this land would enter, sacrifice (.+?) instead\\. If you do, put this land onto the battlefield\\. If you don\'t, put it into its owner\'s graveyard$')))) { const p = parse('Sacrifice ' + m[1] + '.'); return p.l && !p.T.length && p.l.length === 1 && p.l[0].a === 'sac' ? { k: 'ent', land: 1, l: [], sac: p.l[0] } : null; }
    if (rx('^if this land would enter, instead sacrifice each other permanent named ~ you control, then put this land onto the battlefield$').test(l0)) { const p = parse('Sacrifice each other permanent you control named ~.'); return p.l ? { k: 'ent', l: p.l } : null; }
    if (rx('^you may have this land enter tapped\\. If you do, you get two rad counters$').test(l0)) { const p = parse('You may tap ~. If you do, you get two rad counters.'); return p.l ? { k: 'ent', l: p.l } : null; }
    if ((m = l0.match(rx('^as (?:~|this [a-z]+) enters(?: or is turned face up)?, (.+)$')))) { body = m[1]; const f = s3EntBody(body); if (f) return { k: 'ent', ...f }; if (f === false) return null; }
    else if (!rx('^(?:if .+?, )?' + S3ME + ' enters (?:tapped )?(?:and )?with ').test(l0)) return null;
    if ((m = body.match(rx('^(if (?:at least three (white|blue|black|red|green) mana was|at least three mana of the same color was) spent to cast this spell, )(.+)$')))) { cs.push({ c: 's3adm', col: m[2] ? COLW[m[2].toLowerCase()] : '' }); body = m[3]; }
    else if ((m = body.match(rx('^if ' + S3ME + ' was kicked with its ((?:\\{[^}]+\\})+) kicker, (.+)$')))) { cs.push({ c: 's3kick', m: m[1].toUpperCase() }); body = m[2]; }
    else if ((m = body.match(rx('^if ' + S3ME + ' was kicked, (.+)$')))) { cs.push({ c: 's3kick' }); body = m[1]; }
    else if ((m = body.match(rx('^if ' + S3ME + ' escaped, (.+)$')))) { cs.push({ c: 's3esc' }); body = m[1]; }
    else if ((m = body.match(rx('^if ' + S3ME + ' was cast using web-slinging, (.+)$')))) { cs.push({ c: 's3web' }); body = m[1]; }
    const ifs = []; body = body.replace(rx('( on (?:it|him|her|them)) plus an additional '), '$1. It enters with an additional ');
    if ((m = body.match(rx('^(' + S3ME + ' enters .+? on (?:it|him|her|them)) (if|unless) ([^.]+)$'))) && !rx('^(?:you cast it(?: from your hand)?)$').test(m[3])) {
      const c = m[3], no = rx('^u').test(m[2]);
      if (!no && rx('^you revealed an? [a-z]+ card or controlled an? [a-z]+ as you cast this spell$').test(c)) cs.push({ c: 's3kick' });
      else if (!no && rx("^it wasn't cast or no mana was spent to cast it$").test(c)) cs.push({ c: 's3free' });
      else if (!no && rx("^you didn't cast it from your hand$").test(c)) cs.push({ c: 's3nohand' });
      else if (no && rx('^two or more colors of mana were spent to cast it$').test(c)) cs.push({ c: 's3mono' });
      else if (rx("^you've cast another .*spell this turn$").test(c)) cs.push({ c: 's3anoth', no: no ? 1 : 0, k: (c.match(rx("^you've cast another (.*?) ?spell this turn$")) || [])[1] || '' });
      else { const k = COND(c); if (!k) return null; ifs.push(no ? { c: 'not', x: k } : k); }
      body = m[1];
    }
    let first = null; if (rx('\\bthat player\\b').test(body) && (m = body.match(rx('^choose an opponent\\. (.+)$')))) { first = { a: 's3opp', n: 1, open: 1 }; body = m[1]; }
    const ss = splitSents(body), out = [], more = []; for (const s of ss) { const e = s3EntS(s); if (!e) { if (rx(' enters?\\b').test(s) && !rx('\\bgraveyard').test(s)) return null; out.push(s.trim().replace(rx('\\.$'), '')); continue; } if (e.t) out.push(e.t); more.push(...e.more || []); if (ss.length > 1 && (e.more || []).length) return null; }
    const txt = out.map(s3Cap).join(' ').replace(rx("the discarded card's mana value"), 's3 the discarded mana value').replace(rx('the mana value of the returned creature'), 's3 the returned mana value').replace(rx('the total of those results'), 'the result').replace(rx('the amount of mana spent to cast (?:it|him|her|this spell)'), 's3 the mana spent').replace(rx('^Put an? ([^ ]+) counter on ~ for each loyalty counter on planeswalkers you control'), 'Put a number of $1 counters on ~ equal to the number of loyalty counters on planeswalkers you control'), p = txt.trim() ? s3Parse(txt) : { l: [], T: [] }; if (!p.l || p.T.length || p.l.some(q => q.a === 'rule')) return null;
    return { k: 'ent', l: [...(first ? [first] : []), ...p.l, ...more], ...(cs.length ? { cs } : {}), ...(ifs.length ? { if: ifs } : {}) };
  };
  const s3Parse = t => { const m = t.match(rx('^Sacrifice any number of (land|creature|artifact|enchantment|permanent)s\\.\\s*(.*)$')); if (!m) return parse(t); const q = m[2] ? parse(m[2]) : { l: [], T: [] }; return q.l ? { ...q, l: [{ a: 'sac', o: { q: 'choose', f: FILT(m[1].toLowerCase()), lo: 0, hi: 999 } }, ...q.l] } : q; };
  const s3Forms = t => {      // "a 3/3 creature with flying, a 2/5 creature with vigilance, or a 0/12 creature with defender" → what each of them makes of it
    const add = rx(' in addition to its other types$').test(t); t = t.replace(rx(' in addition to its other types$'), ''); const out = [];
    for (const p0 of t.split(rx(',? or (?=an? |\\d)|, (?=an? |\\d)'))) { const m = p0.trim().match(rx('^(?:an? )?(\\d+/\\d+)(?: ([A-Za-z ]+?))?(?: with ([a-z, ]+))?$')); if (!m) return null; out.push({ pt: m[1], ty: (m[2] || '').trim(), kw: (m[3] || '').trim(), txt: p0.trim() }); }
    return out.length > 1 ? { l: [{ a: 's3form', f: out, add: add ? 1 : 0 }] } : null; };
  const s3EntBody = b => {      // wordings of their own; false: known, and not carried out; null: read it as an effect
    let m; const N = (...l) => ({ l });
    if ((m = b.match(rx('^(?:it|~|this creature) becomes your choice of (.+)$')))) return s3Forms(m[1]) || false;
    if ((m = b.match(rx("^(look at an opponent's hand, then )?choose (?:any|a|an) (?:(nonland|creature|noncreature, nonland|nonbasic land|artifact|instant or sorcery) )?card name(?: other than a basic land card name)?$")))) return N({ a: 's3name', look: m[1] ? 1 : 0, ty: (m[2] || '').toLowerCase() });
    if (rx('^each opponent reveals their hand\\. You choose the name of a nonland card revealed this way$').test(b)) return N({ a: 's3name', look: 2, ty: 'nonland', seen: 1 });
    if (rx("^look at an opponent's hand, then choose a card type other than creature$").test(b)) return N({ a: 's3name', look: 1, type: 1 });
    if (rx('^you and an opponent each choose a card name other than a basic land card name$').test(b)) return N({ a: 's3name', both: 1, ty: '' });
    if (rx('^an opponent chooses a creature type$').test(b)) return N({ a: 's3ctype', by: 'opp' });
    if ((m = b.match(rx('^each player chooses ([a-z]+) or ([a-z]+)$')))) return N({ a: 's3side', o: [m[1], m[2]] });
    if (rx('^secretly choose an opponent$').test(b)) return N({ a: 's3opp', n: 1 }); if (rx('^choose two players$').test(b)) return N({ a: 's3opp', n: 2 });
    if (rx('^note your life total$').test(b)) return N({ a: 's3note' }); if (rx('^s3bloodthirst$').test(b)) return N({ a: 's3bt' }); if (rx('^s3sunburst$').test(b)) return N({ a: 's3bt', sun: 1 });
    if ((m = b.match(rx('^s3devour ([a-z]+) (\\d+|x)$')))) { const f = FILT(m[1]); return f ? N({ a: 'sac', o: { q: 'choose', f, lo: 0, hi: 999 } }, { a: 's3dev', n: rx('^x$').test(m[2]) ? 'x' : +m[2] }) : false; }
    if (rx("^choose a basic land type\\. Then you may pay 2 life\\. If you don't, it enters tapped$").test(b)) return N({ a: 's3btype' }, { a: 's3payt', n: 2 });
    if ((m = b.match(rx("^you may behold an? ([a-z]+)\\. If you don't, (?:it|this [a-z]+) enters tapped$")))) return N({ a: 's3beh', sub: m[1] });
    if ((m = b.match(rx('^you may reveal an? ([a-z]+) card from your hand\\. If you do or if you control an? ([a-z]+), ' + S3ME + ' enters with a \\+1/\\+1 counter on it$'))) && m[1] === m[2]) return N({ a: 's3beh', sub: m[1], ctr: 1 });
    if (rx('^turn all other nontoken creatures face down$').test(b)) return N({ a: 's3down' });
    if (rx('^roll a six-sided die twice\\. Its base power becomes the first result and its base toughness becomes the second result$').test(b)) return N({ a: 's3d6' });
    if (rx("^sacrifice any number of creatures\\. This creature's power becomes the total power of those creatures and its toughness becomes their total toughness$").test(b)) { const p = s3Parse('Sacrifice any number of creatures.'); return p.l ? { l: [...p.l, { a: 's3sum' }] } : false; }
    if (rx('^remove all counters from all permanents\\. This creature enters with a \\+1/\\+1 counter on it for each counter removed this way$').test(b)) return N({ a: 's3strip' });
    if (rx('^discard any number of creature cards\\. It enters with a flying counter on it if a card discarded this way has flying\\. The same is true for (.+)$').test(b)) { const p = parse('Discard any number of creature cards.'); return p.l ? { l: [...p.l, { a: 's3kwc', kw: ['flying', ...b.match(rx('The same is true for (.+)$'))[1].split(rx(',? and |, ')).map(k => k.trim())] }] } : false; }
    if (rx('^you may exile two creature cards from graveyards\\. If you do, it enters as a copy of one of those cards with a number of additional \\+1/\\+1 counters on it equal to the power of the other card$').test(b)) return N({ a: 's3mime' });
    if (rx('^you lose life equal to your life total$').test(b)) return N({ a: 's3lose' });
    return null;
  };
  S3.entRead = s3Ent;
  // the older code takes these lines for done although it only knows the plain ones: a fixed number or X, amounts and conditions it can count
  const S3ENR = rx('^' + S3ME + ' enters(?: the battlefield)?(?: tapped(?: and)?)? with (?:(an?|x|one|two|three|four|five|six|seven|eight|nine|ten|\\d+)|(a number of)) ([a-z+/1-]+) counters? on (?:it|him|her|them)(?: equal to (.+?)| for each (.+?))?( if you cast it(?: from your hand)?)?(?:, where x is (.+))?$');
  S3.entMine = (line, card) => {
    if (isTrigLine(line) || rx('^•|^[^:."]+: ').test(line) || !rx('\\benters?\\b').test(line)) return null; const l = line.trim().split(card.name.split(' // ')[0]).join('~').replace(rx('\\.$'), ''); let m;
    if (rx('^as this equipment enters, choose a creature you control it could be attached to\\. if you do, it enters attached to that creature$').test(l)) return { k: 'ent', l: [{ a: 's3attE' }] };
    if (rx('^' + S3ME + " enters tapped (?:if|unless) it's (?:not )?your turn$").test(l)) return { k: 'ent', l: [{ a: 's3ent', tap: 1 }], if: [COND(rx("tapped if it's not|tapped unless it's your").test(l) ? "it's not your turn" : "it's your turn")] };
    if (rx('^as (?:~|this [a-z]+) enters(?: or is turned face up)?, ').test(l)) return rx('^as (?:~|this [a-z]+) enters(?: or is turned face up)?, (?:choose an opponent\\. [^.]*\\bthat player\\b|(?:put|discard|you lose|turn|remove|exile|sacrifice all) )').test(l) ? s3Ent(l) : null;
    if (rx('^if ' + S3ME + ' was cast using web-slinging, ' + S3ME + ' enters with ').test(l)) { const r = s3Ent(l); return r && r.k === 'ent' ? r : null; }
    if (!rx('^(?:if ' + S3ME + ' was kicked, )?' + S3ME + ' enters (?:tapped )?(?:and )?with ').test(l)) return null;
    const r = s3Ent(l); if (!r || r.k !== 'ent') return null; if (rx('additional').test(l) && !rx('plus an additional').test(l)) return null;
    if ((m = l.replace(rx('^if ' + S3ME + ' was kicked, '), '').match(S3ENR))) { const t = m[4] || m[7], e = m[5], spent = rx('mana spent to cast'); if (!t && !e) return null; if (t && !spent.test(t) && amountOf(t, 0, null, null, true) != null) return null; if (e && !spent.test(e) && countPhrase(e, 0, null, true) != null) return null; }
    return r; };
  // the same for damage: the older code knows a short list of who is protected and who deals it; everything else that sounds alike it only took for done
  S3.dmgMine = (line, card) => {
    if (isTrigLine(line) || rx('^•|^[^:."]+: ').test(line) || !rx('\\bdamage\\b').test(line) || !rx('\\bwould\\b').test(line)) return null; const l = line.trim().split(card.name.split(' // ')[0]).join('~').replace(rx('\\.$'), '');
    const l0 = l.replace(rx('^(?:as long as|during) [^,]+, '), '');
    if (!rx('^(?:prevent all |if )').test(l0) || rx('\\beach opponent mills that many cards$|^if damage would be dealt to this creature, prevent that damage\\. ').test(l) || PREV_ALL.test(l0)) return null;
    const m = l0.match(DMG_MOD); if (m && dmgSrcTest(m[1]) && dmgTgtTest(m[3])) return null;
    const r = lineSt(line) || lineSt(l + '.'); return r && (r.k === 'dmg' || (r.k === 'many' && r.l.every(q => q.k === 'dmg'))) ? r : null; };
  S3.mine = (line, card) => S3.entMine(line, card) || S3.dmgMine(line, card) || S3.mine2(line, card);
  Z("you draw cards from the bottom of your library rather than the top", () => ({ k: 'drawBot' }));
  S3.mine2 = (line, card) => {
    if (rx(' enters? with a number of additional .+ and as an? [a-z]+ in addition to its other types\\.?$').test(line) && !isTrigLine(line)) { const r = lineSt(line); if (r && r.k === 'entC') return r; }
    if (rx('^you draw cards from the bottom of your library rather than the top\\.?$').test(line)) return { k: 'drawBot' };
    if (rx('^the chosen player reveals each card they draw\\.?$').test(line)) return { k: 'revC' };
    // more than two kinds of permanents in one list: "… would be put on an Army, Goblin, or Orc you control, that many plus one …"
    const m = line.match(rx('^if one or more (\\+1/\\+1 |charge )?counters would be put on an? ([^,]+, .+? or .+?) you control, (twice that many|that many plus one) ')), f = m && FILT(m[2] + ' you control'); return f ? { k: 'ctrUp', kind: (m[1] || '').trim(), f, ...(rx('^twice').test(m[3]) ? { mul: 2 } : { add: 1 }) } : null; };
  S3.bottom = p => S3.st('drawBot').some(e => e.p === p);
  Z(['<x:(?:as|if) .+>', '<x:' + S3ME + ' enters .+>', '<x:you may have this land .+>'], (e, s) => s3Ent(s));
  // the lines about entering of the card itself. A name or two players: the older code only asks for a word, so those are asked here as well
  const s3EntL = x => { const out = []; if (x.faceDown) return out; for (const line of trigLines(x.card)) { let s = null; if (rx('^riot$').test(line)) { out.push({ s: { k: 'ent', l: [{ a: 's3riot' }] }, line }); continue; } if (!rx(' enters?\\b').test(line)) continue; if (rx('^as (?:~|this [a-z]+) enters, choose (?:(?:a|an|any) [a-z, ]*card name\\b|two players\\.?$)').test(line)) s = s3Ent(line); else { const r = stLine(line, x.card); if (r) { for (const q of r.k === 'many' ? r.l : [r]) if (q.k === 'ent') out.push({ s: q, line }); continue; } } if (s) out.push({ s, line }); } return out; };
  const s3EntX = (x, p) => { const en = x.ent || {}; const X = newX({ p, src: x, srcUid: x.uid, name: x.card.name, x: en.xv || 0, cf: en.cf || {}, kicked: en.kicked ? en.kickN || 1 : 0, tg: [] }, { T: [] }); X.steps = 0; X.reps = 0; X.did = true; X.s3ent = { ctr: {}, kw: [], ab: [], set: {} }; X.s3en = en; return X; };
  const s3Cols = cf => (cf.cols && cf.cols.length ? cf.cols.length : Object.keys(cf.s3c || {}).filter(k => k !== 'C').length);
  const s3EntOK = (X, s) => (!s.if || s.if.every(c => cond(X, c))) && (s.cs || []).every(c => { const en = X.s3en, cf = en.cf || {}; if (c.c === 's3esc') return !!cf.escaped; if (c.c === 's3free') return !en.cast || !(cf.s3n > 0); if (c.c === 's3nohand') return !(en.cast && en.from === 'hand'); if (c.c === 's3mono') return s3Cols(cf) < 2; if (c.c === 's3anoth') { const ks = c.k ? spellKinds(c.k) : [], fits = e => !ks.length || ks.some(w => spellMatches(w, e) === true), l = (G.casts && G.casts.key === turnKey() && G.casts.by[X.by]) || [], n = l.filter(fits).length, me = en.cast && l.some(e => fits(e)) && fits(String(X.c.src ? (X.c.src.card.type || '').split(' // ')[0] : '') + '|' + [...colorsOf(X.c.src ? X.c.src.card : {})].join('')) ? 1 : 0; return (n - me > 0) !== !!c.no; } if (c.c === 's3kick') return c.m ? (cf.kick || []).includes(c.m) : !!en.kicked; if (c.c === 's3web') return cf.kw === 'web-slinging' || !!cf.web || !!cf.sling || (cf.alt && rx('web').test(JSON.stringify(cf.alt))); const n = cf.colN || cf.s3c || {}; return c.col ? (n[c.col] || 0) >= 3 : ['W', 'U', 'B', 'R', 'G'].some(k => (n[k] || 0) >= 3); });
  // the parts that speak of the entering permanent itself: noted, not done. true = noted
  // Riot: a +1/+1 counter or haste, once for each time it has riot (its own, and "Nontoken creatures you control have riot")
  const s3Riots = (x, p) => { let k = 0; if (!x.faceDown && rx('\\bCreature\\b').test(typeOf(x))) for (const y of G.players[p].z.battlefield) if (y.uid !== x.uid) for (const t of staticSents(y, p)) { const m = t.match(rx('^(.+?) have riot$')), g = m && groupSpec(m[1]); if (g && inGroupX(g, x, p, y, p, true)) k++; } return k; };
  const s3RiotL = (x, p) => Array.from({ length: s3Riots(x, p) }, () => ({ s: { k: 'ent', l: [{ a: 's3riot' }] }, line: 'Riot' }));
  A.s3riot = async (X, n) => { if (!X.s3ent) return; const i = await ask.option(X, X.by, 'riot: a +1/+1 counter or haste?', ['a +1/+1 counter', 'haste'], s3RiotH(X) ? 1 : 0); if (i === 1) X.s3ent.kw.push('haste'); else s3Add(X.s3ent, '+1/+1', 1); };
  const s3RiotH = X => G.active === X.by && ['upkeep', 'draw', 'main1'].includes(G.phase || 'main1') && !X.s3ent.kw.includes('haste');
  const s3Add = (E, kind, n) => { if (n > 0) E.ctr[kind] = (E.ctr[kind] || 0) + n; };
  S3.entNode = (X, n) => {
    const E = X.s3ent; if (n.a === 's3ent') { if (n.tap) E.tap = 1; E.kw.push(...n.kw || []); E.ab.push(...n.ab || []); return true; }
    if (n.a === 's3bt') { s3Add(E, '+1/+1', n.sun ? (((X.s3en || {}).cf || {}).cols || []).length : s3Hurt(X.by)); return true; }
    if (n.a === 'ctr' && n.o && n.o.q === 'self') { for (const k of n.k) s3Add(E, k.kind, num(X, k.n)); return true; }
    if (n.a === 'engO' && n.o && n.o.q === 'self' && n.prog.steps.every(s => s.op === 'tap')) { E.tap = 1; X.did = true; return true; }
    if (n.a === 'eng' && n.prog.steps.every(s => (s.op === 'ctr' || s.op === 'tap') && s.self)) { const k = n.mul ? num(X, n.mul) : 1; for (const s of n.prog.steps) { if (s.op === 'tap') { E.tap = 1; continue; } let v = (rx('^x$').test(String(s.n)) ? X.x : amt(s.n, { x: X.x })) * k; if (s.each) { const h = findInst(X.src), c = countPhrase(s.each, X.by, h ? h.x : null); v *= c == null ? 0 : c; } s3Add(E, s.kind, v); } X.did = true; return true; }
    return false; };
  const s3Sync = (X, n) => { if (!n) return; if (n.a === 'seq') return n.l.forEach(q => s3Sync(X, q)); if (n.a === 'let') { const w = X.x; X.x = num(X, n.x); s3Sync(X, n.s); X.x = w || X.x; return; } if (n.a === 'if') return s3Sync(X, cond(X, n.c) ? n.s : n.els); S3.entNode(X, n); };
  S3.entAsk = async (x, p) => {
    delete x.s3e; if (!G.rules || x.faceDown) return; const cp = x.clPick && findInst(x.clPick.uid), l = [...s3EntL(cp ? { ...x, card: bandCardNow(cp.x, 'copy') } : x), ...s3RiotL(x, p)]; if (!l.length) return; const X = s3EntX(x, p);
    for (const { s } of l) {
      if (!s3EntOK(X, s)) continue;
      if (s.cl) { const c = s3ClPool(X, s.cl); if (!c.length) continue; const r = (await ask.objs(X, p, c, 0, 1, s.cl.eot ? 'become a copy of which creature?' : 'enter as a copy of which one?', 'high'))[0]; if (!r) continue; s3ClDo(X, x, s.cl, r); l.push(...s3EntL({ ...x, card: X.s3ent.cl })); continue; }
      if (s.opp) { const o = opponentsOf(p).filter(alive); if (o.length) X.s3ent.to = await ask.player(X, p, 'under whose control does it enter?', o); continue; }
      if (s.sac) { X.did = false; await doit(X, s.sac); if (!X.did || (typeof s.sac.o.lo === 'number' && (X.n || 0) < s.sac.o.lo)) X.s3ent.gy = 1; continue; }
      X.did = true; for (const n of s.l) { await doit(X, n); if (S3.more()) await S3.drain(); if ((n.a === 'pay' && n.any) || n.a === 'sac') X.s3ent.set.s3n = X.n || 0; if (X.stop) break; } }
    const E = X.s3ent, ex = X.tags.exiled || []; if (ex.length) E.ex = ex.slice(); if (X.nam) { E.set.chosenName = E.set.chosenName || X.nam; } if (X.chosenP != null && E.set.chosenP == null) E.set.chosenP = X.chosenP; x.s3e = E; };
  const s3EntAuto = (x, p) => { const E = s3EntX(x, p); for (const { s } of [...s3EntL(x), ...s3RiotL(x, p)]) if (s3EntOK(E, s)) for (const n of s.l) s3Sync(E, n); return E.s3ent; };
  const s3ClAuto = (x, p) => { for (const { s } of s3EntL(x)) { if (!s.cl) continue; const X = s3EntX(x, p); if (!s3EntOK(X, s)) continue; const r = s3ClPool(X, s.cl).filter(q => !(q.zone === 'battlefield' && q.p === p && rx('\\bLegendary\\b').test(String(q.x.card.type)))).sort((a, b) => cmcOf(b.x) - cmcOf(a.x))[0]; if (r) { s3ClDo(X, x, s.cl, r); return X.s3ent; } } return null; };
  // "You may have this creature enter as a copy of …, except … . If you do, …" in the wordings the older code leaves
  const s3Ex = t0 => { const o = {}; let t = t0.trim(); const cut = (r, f) => { const m = t.match(rx(r)); if (m) { f(m); t = (t.slice(0, m.index) + t.slice(m.index + m[0].length)).trim().replace(rx('^(?:,|and) '), '').replace(rx('(?:,| and)$'), ''); } };
    cut("^if this creature was embalmed, the token has no mana cost, it's white, and it's a Zombie in addition to its other types$", () => { o.emb = 1; });
    cut("^it's legendary and snow in addition to its other types and, if it's a creature, it enters with two additional \\+1/\\+1 counters on it and has changeling$", () => { o.sup = ['Legendary', 'Snow']; o.crC = 2; o.crK = 'Changeling'; });
    cut('it enters with an? ([a-z]+) counter on it if you control that creature$', m => { o.ctl = m[1].toLowerCase(); });
    cut("it has vanishing (\\d+) if that creature doesn't have vanishing$", m => { o.van = +m[1]; });
    cut("^it doesn't copy that creature's color", () => { o.noCol = 1; });
    cut(",? and its power and toughness are equal to this creature's power and toughness$", () => { o.ownPt = 1; });
    cut("^it's a Vehicle artifact with crew (\\d+) and it loses all other card types$", m => { o.veh = +m[1]; });
    t = t.replace(rx('^(?:his|her) name is '), 'its name is ').replace(rx(" and (?:he|she)'s "), " and it's ").replace(rx(' in addition to (?:his|her) other types'), ' in addition to its other types').replace(rx("^it's a legendary "), "it's a legendary ");
    let lg = 0; t = t.replace(rx("^((?:its name is ~ and )?it's a) legendary "), (a, b) => { lg = 1; return b + ' '; }); if (lg) o.sup = ['Legendary'];
    if (t) { const e = EXC(t); if (!e) return null; o.ex = e; } return o; };
  const s3Cl = s => { const m = s.match(rx('^(?:if (.+?), )?you may have (?:~|this [a-z]+|[A-Z][a-z]+) enter( tapped)? as a copy of (.+?)(?:, except ((?:"[^"]*"|[^."])+))?(?:\\. (.+?))?\\.?$')); if (!m) return null; const o = { k: 'ent', l: [] }, cl = { tap: m[2] ? 1 : 0 };
    if (m[1]) { const c = COND(m[1]); if (!c) return null; o.if = [c]; } const f = FILT(m[3].replace(rx('^(?:any|another|an?) '), '').replace(rx(' in a graveyard( that was)?'), ' in graveyards$1').replace(rx('^creature an opponent controls$'), 'creature your opponents control')); if (!f) return null; cl.f = f;
    if (m[4]) { const e = s3Ex(m[4]); if (!e) return null; Object.assign(cl, e); }
    if (m[5]) { const t = m[5].replace(rx('\\.$'), ''); let q; if ((q = t.match(rx('^if you do, it (gains haste until end of turn)$')))) cl.then = '~ ' + q[1] + '.'; else if (rx('^(?:when|if) you do, exile (?:that|the copied) card$').test(t)) cl.exile = 1; else if (rx("^when you do, tap the copied creature and it doesn't untap during its controller's untap step for as long as you control this creature$").test(t)) cl.pin = 1; else if (rx('^if you do, it enters with additional counters on it equal to the same number and kinds of counters the copied permanent has on it$').test(t)) cl.ctrs = 1; else return null; }
    o.cl = cl; return o; };
  Z(['<x:(?:if .+?, )?you may have (?:~|this [a-z]+|[A-Z][a-z]+) enter (?:tapped )?as a copy of .+>'], (e, s) => s3Cl(s));
  Z('as this artifact enters, you may have it become a copy of any creature on the battlefield until end of turn, except it has haste', () => ({ k: 'ent', l: [], cl: { f: FILT('creature'), ex: { kw: ['haste'], ab: [] }, eot: 1 } }));
  Z("as ~ enters, you may exchange (his|her|its) text box and another creature's", () => ({ k: 'ent', l: [{ a: 's3swap' }] }));
  const s3ClPool = (X, cl) => pool(X, cl.f, 'battlefield').filter(r => r.uid !== X.src && !r.x.faceDown);
  const s3ClDo = (X, x, cl, r) => {      // what it will be
    const E = X.s3ent, own = x.base || x.card, src = r.zone === 'battlefield' ? bandCardNow(r.x, 'copy') : r.x.card, one = rx(' // ').test(src.name || '') ? faceCard(src, 0) : src; let c = exCard(X, one, cl.ex || {}, { x });
    if (cl.ex && cl.ex.name === '~') c.name = String(own.name).split(' // ')[0]; if (cl.sup) c.type = cloneTypes(String(c.type).split(' // ')[0], cl.sup.map(w => w.toLowerCase())); const cr = rx('\\bCreature\\b').test(String(c.type)); if (cl.crC && cr) { s3Add(E, '+1/+1', cl.crC); c.text = [c.text, cl.crK].filter(Boolean).join('\n'); }
    if (cl.emb && x.token && !String(own.mana || '') && rx('\\bZombie\\b').test(own.type || '')) { c.mana = ''; c.colSet = 'W'; c.type = cloneTypes(String(c.type).split(' // ')[0], ['zombie']); } if (cl.van && !hasKwLine(one, 'vanishing')) c.text = [c.text, 'Vanishing ' + cl.van].filter(Boolean).join('\n');
    if (cl.noCol) c.colSet = [...colorsOf(own)].join(''); if (cl.ownPt) c.pt = own.pt; if (cl.veh) { const [m, s] = String(c.type).split(' — '); c.type = (rx('\\bLegendary\\b').test(m) ? 'Legendary ' : '') + 'Artifact — ' + [...String(s || '').split(' ').filter(q => OV_OBJ_SUBS.test(q) && q !== 'Vehicle'), 'Vehicle'].join(' '); c.text = [c.text, 'Crew ' + cl.veh].filter(Boolean).join('\n'); }
    c.id = 's3c-' + strHash(JSON.stringify([one.id, c.type, c.text, c.pt, c.name, c.colSet])); E.cl = cloneCard(x.card, c, { mods: [], line: 's3:' + r.uid }, own.id); if (cl.eot) E.clT = turnKey(); if (cl.tap) E.tap = 1;
    if (cl.ctl && r.p === X.by) s3Add(E, cl.ctl, 1); if (cl.ctrs) for (const k in r.x.counters || {}) s3Add(E, k, r.x.counters[k]); if (cl.then || cl.exile || cl.pin) E.after = { u: r.uid, t: cl.then || '', ex: cl.exile || 0, pin: cl.pin || 0 }; };
  const s3After = (x, p, a) => { const X = s3EntX(x, p); delete X.s3ent; const r = findInst(a.u); if (a.ex && r) { say(X, r.x.card.name + ' is exiled'); moveInst(a.u, r.x.owner, 'exile'); } if (a.pin && r && r.zone === 'battlefield') { if (!r.x.tapped) { r.x.tapped = true; say(X, r.x.card.name + ' becomes tapped'); } r.x.pin = { src: x.uid, p, mode: 'ctrl' }; } if (a.t) S3.later(async () => { const h = findInst(x.uid); if (!h || h.zone !== 'battlefield') return; const Y = s3EntX(h.x, h.p); delete Y.s3ent; for (const n of parse(a.t).l) await doit(Y, n); }); };
  A.s3swap = async X => { const l = everyone('battlefield').filter(r => r.uid !== X.src && isCreature(r.x) && !r.x.faceDown); if (!l.length || !(await ask.yes(X, X.by, "exchange its text box and another creature's?", true))) return; const r = (await ask.objs(X, X.by, l, 1, 1, 'whose text box?', 'high'))[0]; if (!r) return; const x = ref(X.src).x, own = x.base || x.card, a = x.card, b = bandCardNow(r.x, 'copy'), sh = c => String(c.name).split(' // ')[0], re = (t, f, g) => String(t || '').split(sh(f)).join(sh(g)).split(sh(f).split(',')[0]).join(sh(g).split(',')[0]);
    const mk = (c, t, o) => ({ ...c, id: 's3t-' + strHash(JSON.stringify([c.id, t])), text: t, band: o }); X.s3ent.cl = mk(a, re(b.text, b, a), own.id); X.s3ent.clQ = 1; r.x.cl = mk(b, re(a.text, a, b), (r.x.base || r.x.card).id); bandSync(r.x); G.seq++; say(X, 'its text box and that of ' + cn(r) + ' change places'); };
  // "As a historic permanent you control enters, it becomes a 7/7 Dinosaur creature in addition to its other types."
  Z(['as an? <x:.+? you control> enters, it becomes an? <y:\\d+/\\d+> <z:[A-Z][a-z]+> creature in addition to its other types'], e => { const f = FILT(e.x); return f ? { k: 'entbe', f, pt: e.y, sub: e.z } : null; });
  // "As this creature transforms into ~, choose an opponent." / "…, attach it to a player." / "…, you get an emblem with …"
  Z(['as this (creature|permanent|artifact|enchantment) transforms into ~, <x:.+>'], e => { const t = e.x.replace(rx('\\.$'), ''); if (rx('^choose an opponent$').test(t)) return { k: 'flipin', opp: 1 }; if (rx('^attach it to a player$').test(t)) return { k: 'flipin', att: 1 }; if (!rx('^you get an emblem with ').test(t)) return null; return { k: 'flipin', t: s3Cap(t) + '.' }; });
  S3.flip = (x, p) => { if (!G.rules) return; for (const line of trigLines(x.card)) { if (!rx('^as .* transforms into ').test(line)) continue; const s = stLine(line, x.card); if (!s || s.k !== 'flipin') continue; const e = { x, p, s, line }, os = (s.att ? G.players.map((_, i) => i) : opponentsOf(p)).filter(alive).sort((a, b) => (a === p) - (b === p) || G.players[b].life - G.players[a].life); if (s.t) { runProgram(effectProgram(s.t), { p, src: x, srcUid: x.uid, name: x.card.name.split(' // ')[0], tg: [] }); continue; } if (!os.length) continue; const k = s.att ? 'attP' : 'chosenP'; x[k] = os[0]; if (s.att) delete x.att; const w = s.att ? 'attach it to which player?' : 'choose an opponent';
      S3.later(async () => { const h = findInst(x.uid); if (!h || h.zone !== 'battlefield') return; const o = await ask.player(stX(e), p, w, os); if (o != null) h.x[k] = o; if (k === 'chosenP') h.x.chosenAny = G.players[h.x[k]].name; log(h.x.card.name + (s.att ? ' is attached to ' : ': the chosen player is ') + G.players[h.x[k]].name, 't'); G.seq++; }); } };
  // "As this Equipment becomes attached to a creature, choose a color."
  Z(['as this (Equipment|Aura) becomes attached to a creature, choose a color'], () => ({ k: 'attin' }));
  // "each card exiled with it": what an effect of the older code has exiled is linked to the permanent once it is there (Fear of Abduction)
  const S3PEX = [];
  S3.linkEx = () => { for (const q of S3PEX.splice(0)) { const f = findInst(q.s); if (!f || f.zone !== 'battlefield') continue; const l = q.l.filter(u => (findInst(u) || {}).zone === 'exile' && !(f.x.oxEx || []).includes(u)); if (l.length) f.x.oxEx = [...(f.x.oxEx || []), ...l]; } };
  S3.look = () => { if (S3PEX.length) S3.linkEx(); S3.monarchs(); S3.ascend(); for (const e of S3.st('attin')) { const x = e.x; if (x.att == null) { delete x.s3at; continue; } if (x.s3at === x.att) continue; x.s3at = x.att; const h = findInst(x.att), foe = G.players.filter((_, i) => i !== e.p).flatMap(q => q.z.battlefield).filter(isCreature), ks = Object.keys(OV_COL).filter(k => OV_COL[k]), by = {}; foe.forEach(y => colorsOf(y.card).forEach(c => { by[c] = (by[c] || 0) + 1; })); ks.sort((a, b) => (by[OV_COL[b]] || 0) - (by[OV_COL[a]] || 0)); x.chosenCol = ks[0]; if (!h) continue;
    S3.later(async () => { const i = await ask.option(stX(e), e.p, 'choose a color', ks.map(k => k[0].toUpperCase() + k.slice(1)), 0); const f = findInst(x.uid); if (!f) return; f.x.chosenCol = ks[i] || ks[0]; log(f.x.card.name + ': ' + G.players[f.p].name + ' chooses ' + f.x.chosenCol, 't'); G.seq++; }); } };
  // "As an additional cost to cast creature spells, you may pay any amount of mana. If you do, that creature enters with that many additional +1/+1 counters on it."
  Z('as an additional cost to cast creature spells, you may pay any amount of mana. If you do, that creature enters with that many additional +1/+1 counters on it', () => ({ k: 'payctr' }));
  S3.castPay = async (p, c, cost, cf, o) => { const a = await S3.castMore(p, c, cost, cf, o); return a == null ? null : a + (await s3PayCtr(p, c, cost, cf)); };
  const s3PayCtr = async (p, c, cost, cf) => { if (!rx('\\bCreature\\b').test(String(c.type || '').split(' // ')[0]) || !S3.st('payctr').some(e => e.p === p)) return ''; let k = 0; const can = n => !!planPayment(p, { ...cost, colored: [...cost.colored], generic: cost.generic + n }); while (k < 60 && can(k + 1)) k++; if (!k) return ''; const e = S3.st('payctr').find(q => q.p === p), n = Math.max(0, Math.min(k, await ask.number(stX(e), p, 'pay how much more mana for ' + c.name + '? It enters with that many additional +1/+1 counters.', 0, k, G.players[p].bot ? k : 0) || 0)); if (n) { cost.generic += n; cf.s3pay = n; return ' + ' + n + ' (' + e.x.card.name + ')'; } return ''; };

  // which of its lines are carried out here: the older code leaves those alone
  S3.entL = x => s3EntL(x);
  S3.own = (line, card) => { const r = stLine(line, card); return !!r && (r.k === 'many' ? r.l : [r]).some(q => q.k === 'ent'); };
  const s3OwnCl = new WeakMap(); S3.ownCl = card => { let v = s3OwnCl.get(card); if (v === undefined) { v = trigLines(card).some(l => rx('as a copy of').test(l) && S3.own(l, card)); s3OwnCl.set(card, v); } return v; };
  S3.entTxt = (x, t) => s3EntL(x).some(q => rx('^as ').test(q.line)) ? t.split('\n').filter(l => !rx('^(?:[a-z\' -]+ — )?as [^,.]+ enters(?: or is turned face up)?, ').test(l)).join('\n') : t;
  // where it goes and under whose control, asked by moveInst just before it moves
  S3.giftTurn = (to, name) => { (G.extra = G.extra || []).push(to); log(name + ': ' + G.players[to].name + ' is given the promised gift, an extra turn after this one', 't'); };
  S3.entTo = (x, p, from) => { if (from === 'exile') delete x.s3ha;
    let to = p; const E = x.s3e; if (E && E.to != null && alive(E.to)) to = E.to; else if (!E && !x.faceDown && rx('enters? (?:the battlefield )?under the control of an opponent of your choice').test(String(x.card.text || ''))) { const o = opponentsOf(p).filter(alive); if (o.length) to = o.sort((a, b) => G.players[b].life - G.players[a].life)[0]; }
    if (E && E.gy) { log(x.card.name + ": what it asks for was not sacrificed, so it is put into its owner's graveyard", 't'); delete x.s3e; return { to: 'graveyard', p: x.owner }; }
    if (!E && !x.faceDown && rx('(?:^|\\n)if this land would enter, sacrifice').test(String(x.card.text || ''))) { const q = s3EntL(x).find(q => q.s.sac); if (q) { const X = s3EntX(x, p), o = q.s.sac.o, k = num(X, o.lo), l = pool(X, o.f, 'battlefield').filter(r => r.p === p && r.uid !== x.uid); if (l.length < k) return { to: 'graveyard', p: x.owner }; for (const r of l.sort((a, b) => worth(a) - worth(b)).slice(0, k)) { log(G.players[p].name + ' sacrifices ' + r.x.card.name + ' for ' + x.card.name, 't'); toGrave(r.x); } } }
    if (x.token || x.abil) return to !== p ? { p: to } : null;
    const cast = !!(x.ent && x.ent.cast); for (const e of S3.st('entx')) { if (cast && !e.s.paid) continue; const X = stX(e); if (!fit(X, e.s.f, { uid: x.uid, x, p: to, zone: 'battlefield' })) continue; s3Say(e, x.card.name + ' is exiled instead of entering'); return { to: 'exile', p: x.owner }; }
    if (!x.faceDown && rx("would enter and it wasn't cast or no mana was spent to cast it, exile it instead").test(String(x.card.text || '')) && !(cast && s3Mana(x.ent.cf) > 0)) { log(x.card.name + ' is exiled: no mana was spent to cast it', 't'); return { to: 'exile', p: x.owner }; }
    return to !== p ? { p: to } : null; };
  // how much mana was spent on the spell being cast, and of which colours; how many creatures died under whose control
  S3.spent = (cf, pool, made, left, n, plan) => { const c = {}, w = {}; for (const u of (plan && plan.use) || []) { const k = String(u.opt || '').length; for (const [t, y] of [['art', u.x && k && typeIs(typeOf(u.x), 'artifact')], ['tr', u.x && k && isSub(u.x, 'Treasure')]]) if (y) for (const q of String(u.opt)) (w[t] = w[t] || {})[q] = (w[t][q] || 0) + 1; } for (const k of ['W', 'U', 'B', 'R', 'G', 'C']) { const v = (pool[k] || 0) + (made[k] || 0) - (left[k] || 0); if (v > 0) c[k] = v; } if (w.art || w.tr) { cf.s3s = {}; for (const t in w) cf.s3s[t] = Object.keys(w[t]).reduce((a, q) => a + Math.min(w[t][q], c[q] || 0), 0); } if (Object.keys(c).length) cf.s3c = c; if (n > 0) cf.s3n = n; if (plan && plan.life) cf.s3phy = plan.life / 2; };
  S3.died = p => { const k = turnKey(), d = G.s3died && G.s3died.k === k ? G.s3died : (G.s3died = { k, n: {} }); d.n[p] = (d.n[p] || 0) + 1; };
  const s3Mana = cf => (cf && cf.spentN != null ? cf.spentN : (cf && cf.s3n) || 0);
  Z(['if this creature would enter and it wasn\'t cast or no mana was spent to cast it, exile it instead', 'if a nontoken creature would enter and it wasn\'t cast, exile it instead'], (e, s) => (rx('^if this').test(s) ? { k: 'entself' } : { k: 'entx', f: FILT('nontoken creature') }));
  Z(['if a creature you control would enter while you control an attacking creature, instead it enters tapped and attacking'], () => ({ k: 'entatk' }));
  // "Artifacts and lands enter tapped", "Other permanents enter untapped", "Creatures played by your opponents enter tapped"
  Z(['<x:(?:each |other )?[a-z, -]+?(?: enchanted player controls| played by your opponents| without mana value of the chosen quality)? enters? (?:un)?tapped>'], (e, s) => {
    const m = s.match(rx('^(each |other )?(.+?)( enchanted player controls| played by your opponents| without mana value of the chosen quality)? enters? (un)?tapped$')); if (!m || rx('^(?:~|it|this|he|she)\\b').test(m[2]) || rx(' control$').test(m[2])) return null;
    const f = FILT(m[2]); return f && f.z === 'battlefield' ? { k: 'entT', f, un: m[4] ? 1 : 0, other: rx('^other').test(m[1] || '') ? 1 : 0, ...(m[3] ? { w: rx('enchanted').test(m[3]) ? 'ench' : rx('played').test(m[3]) ? 'opp' : 'odd' } : {}) } : null; });
  // "Each other creature you control enters with an additional +1/+1 counter on it for each …"
  Z(['as long as (~|this creature|this card) is in your graveyard, <x:.+ enters? with .+ on (?:it|them)>'], e => { const r = s3EntC(e, e.x); return r ? { ...r, zone: 'graveyard' } : null; });
  Z(['<x:.+ enters? with .+ on (?:it|them)\\b.*>'], (e, s) => (rx('^as long as [^,]+ in your graveyard,').test(s) ? null : s3EntC(e, s)));
  const s3EntC = (e, s0) => {
    let sub = null; const s = s0.replace(rx(' and as an? ([A-Z][a-z]+) in addition to its other types$', ''), (_, t) => { sub = t; return ''; }).replace(rx(' with a number of additional (\\S+) counters on (it|them) equal to (.+)$'), ' with X additional $1 counters on $2, where X is $3');
    const r = s3EntC0(e, s); return r && sub ? { ...r, sub } : r; };
  const s3EntC0 = (e, s) => {
    let m = s.match(rx('^for each kind of counter on ~, (.+?) enters with a counter of that kind on it$')); const kinds = !!m; if (!m) m = s.match(rx('^(.+?) enters? with (an additional|(?:an additional )?(X|' + NW1 + ')(?: additional)?|a) ([a-z0-9+/-]+) counters? on (?:it|them)(?: for each (.+?))?(?: if (its mana value is \\d+ or less)\\. Otherwise, it enters with ([a-z]+) additional \\+1/\\+1 counters on it)?(?:, where X is (.+))?$')); if (!m || rx('^(?:if |as |~|it\\b|this |he\\b|she\\b)').test(m[1])) return null;
    const oth = rx('^(?:each )?other ').test(m[1]); let w = m[1].replace(rx("^each creature you control that's an? ([A-Z][a-z]+) or an? ([A-Z][a-z]+)$"), '$1 or $2 creature you control').replace(rx('^(?:each )?(?:other )?'), ''), cast = 0, adv = 0; if (rx(" that wasn't cast from your hand$").test(w)) { cast = 1; w = w.replace(rx(" that wasn't cast from your hand$"), ''); } if (rx(' that has an Adventure$').test(w)) { adv = 1; w = w.replace(rx(' that has an Adventure$'), ''); }
    if (rx('^each$|^$').test(w) || !rx('you control').test(w)) return null; const f = FILT(w); if (!f || f.z !== 'battlefield') return null; const o = { k: 'entC', f, other: oth ? 1 : 0, ...(cast ? { cast } : {}), ...(adv ? { adv } : {}) }; if (kinds) return { ...o, kinds: 1 };
    let n = m[8] ? QTY(m[8]) : m[3] && !rx('^x$').test(m[3]) ? num1(m[3]) : 1; if (n == null || (rx('^x$').test(m[3] || '') && !m[8])) return null; const out = { ...o, ctr: m[4].toLowerCase(), n };
    if (m[5]) { const a = m[5].match(rx('^mana from an? (artifact source|Treasure) spent to cast (?:it|them)$')); if (a) out.src = rx('^art').test(a[1]) ? 'art' : 'tr'; else { const w5 = m[5].replace(rx(' you already control$'), ' you control'), q = rx('^creature that died under your control this turn$').test(w5) ? QTY('the number of creatures that died under your control this turn') || { q: 's3v', w: 'died' } : QTY('the number of ' + w5.replace(rx('^creature type among'), 'creature types among')); if (q == null) return null; out.per = q; } }
    if (m[6]) { out.mv = +m[6].match(rx('\\d+'))[0]; out.els = num1(m[7]); } return out; };
  Z(['<x:.+? you control enter as a copy of (?:this creature|enchanted creature)>'], (e, s) => { const m = s.match(rx('^(.+? you control) enter as a copy of (this|enchanted) creature$')), f = m && FILT(m[1]); return f ? { k: 'entcopy', f, of: m[2].toLowerCase() } : null; });
  A.s3entT = async (X, n) => { (G.s3entT = (G.s3entT || []).filter(q => q.u || q.t === turnKey())).push({ p: X.by, t: turnKey(), line: n.line, name: X.c.name, ...(n.u ? { u: 1 } : {}), ...(n.once ? { once: 1 } : {}) }); if (n.fl) (G.s3flU = G.s3flU || []).push({ p: X.by, t: turnKey() }); X.did = true; say(X, (n.fl ? 'creature spells of ' + nm(X.by) + ' have flash, and ' : '') + n.line.replace(rx('\\.$'), '').toLowerCase() + (n.u ? ' (until the next turn of ' + nm(X.by) + ')' : ' (this turn)')); };
  // over at the start of the next turn of that player
  S3.entOver = () => { if (G.s3entT) G.s3entT = G.s3entT.filter(q => q.u ? !(G.active === q.p && turnKey() !== q.t) : q.t === turnKey()); if (G.s3flU) G.s3flU = G.s3flU.filter(q => !(G.active === q.p && turnKey() !== q.t)); };
  // "Draw X cards, where X is …. ~ deals X damage …": X keeps its value for the sentences after it (the reader forgot it, and X was 0 there); a spell with {X} in its cost keeps its own
  A.let = async (X, n) => { const was = X.x, v = Math.max(0, num(X, n.x)); X.x = v; await doit(X, n.s); X.x = was || v; };
  /* ----- Ascend: with ten or more permanents you get the city's blessing for the rest of the game ----- (the game only ever asked whether you have it) */
  S3.bless = (p, why) => { const pl = G.players[p]; if (!pl || pl.blessing || pl.lost || pl.z.battlefield.length < 10) return false; pl.blessing = true; G.seq = (G.seq || 0) + 1; log(pl.name + " gets the city's blessing for the rest of the game (ascend: " + why + ')', 't'); return true; };
  S3.ascend = () => { G.players.forEach((pl, p) => { if (pl.blessing || pl.lost || pl.z.battlefield.length < 10) return; const x = pl.z.battlefield.find(y => !y.faceDown && kws(y, p).has('ascend')); if (x) S3.bless(p, x.card.name); }); };
  S3.spellGo = f => { if (f && f.x && !f.x.abil && !f.x.faceDown && rx('(?:^|\\n)Ascend\\b').test(kwText(f.x.card))) S3.bless(f.p, f.x.card.name); };
  S3.hid = y => { const f = findInst(y.hidBy); if (f && f.x) { f.x.oxEx = [...(f.x.oxEx || []), y.uid]; f.x.heldO = [...(f.x.heldO || []), y.uid]; } };
  // "If X is 6 or more, …" after "…, where X is …" (The Destruction of Praxis)
  S3.xIs = t => { const m = S3.curC && S3.curC.s3k && String(t).match(rx('^x is (\\S+) or (more|greater|less|fewer)$')); if (!m) return null; const v = num1(m[1]); return v == null ? null : rx('^(?:more|greater)$').test(m[2]) ? S3.curC.x >= v : S3.curC.x <= v; };
  S3.justMade = (f, c) => !!f.x.token && c.s3u0 != null && f.x.uid >= c.s3u0;
  // "{T}: Add {G}. When you next cast a Bird creature spell this turn, it enters with …": the second sentence was forgotten when the mana was made. It is read like any other sentence, and noted at once, because the mana may pay for that very spell
  S3.rider = (x, p, o) => { if (x.faceDown || !rx('\\bAdd [^\\n]*\\. When you next cast\\b').test(x.card.text || '')) return; for (const l of linesOf(x)) { const m = l.match(rx('^[^"]*?\\{T\\}[^":]*: Add ([^.]+)\\. (When you next cast .+)$')); if (!m) continue; const r = parse(m[2]); if (!r || r.bad || !r.l || r.T.length || !r.l.every(n => rx('^e1w$').test(n.a) && A[n.a])) continue; const X = newX({ p, src: x, srcUid: x.uid, name: x.card.name, x: 0, tg: [] }, { T: [] }); r.l.forEach(n => A[n.a](X, n)); return; } };
  S3.flashU = (c, p) => (G.s3flU || []).some(q => q.p === p) && rx('\\bCreature\\b').test(String(c.type || '').split(' // ')[0]);
  { const T = (s, r, more) => { const m = s.match(rx(r)); if (!m) return null; const line = (m[1][0].toUpperCase() + m[1].slice(1)).replace(rx('\\.$'), '') + '.', k = lineSt(line); return k && k.k === 'entC' && !k.per && !k.src && !k.sub ? { a: 's3entT', line, ...more } : null; };
    S(['this turn, <x:each .+ enters? with .+ additional .+ on (?:it|them)>'], (e, s) => T(s, '^this turn, (.+)$'));
    S(['until your next turn, <x:each .+ enters? with .+ additional .+ on (?:it|them)>'], (e, s) => T(s, '^until your next turn, (.+)$', { u: 1 }));
    S(['until your next turn, <x:you may cast creature spells as though they had flash, and each .+ enters? with .+ additional .+ on (?:it|them)>'], (e, s) => T(s, '^until your next turn, you may cast creature spells as though they had flash, and (.+)$', { u: 1, fl: 1 }));
    S(['the next time one or more <x:.+ you control enter this turn, each enters with .+ additional .+ on (?:it|them)>'], (e, s) => { const m = s.match(rx('^the next time one or more (.+? you control) enter this turn, each enters with (.+) on it$')); return m ? T(m[1] + ' enter with ' + m[2] + ' on them', '^(.+)$', { once: 1 }) : null; }); }
  // the older code has done this one already, a few lines before (it also reads "As long as an opponent lost life this turn, each other Vampire you control enters with …")
  const s3EntPg = e => staticSents(e.x, e.p).some(t => { const m = t.match(rx('^(.+? you control(?: of the chosen type)?) enters? with (?:an|one|two|three|\\d+|a number of) additional [a-z0-9+/-]+ counters? on (?:it|them)(?: equal to .+)?$')); return !!m && !!groupSpec(m[1]) && e.line.toLowerCase().includes(t.toLowerCase()); });
  /* ----- "Hexproof from black", "hexproof from planeswalkers": only what comes from there cannot target it ----- (the older code took any of it for plain hexproof) */
  S3.hexWords = (s, card, back) => memoize(card, 's3hexw' + (back ? 'b' : ''), () => { const out = new Set(s); let full = false; for (const l0 of faceText(card, back).replace(rx('\\([^)]*\\)', 'g'), '').split('\n')) { const l = l0.trim().toLowerCase(); if (l.length > 90 || rx('[.:]').test(l)) continue; const m = l.match(rx('(?:^|, )hexproof from (.+)$')); if (!m) { if (l.split(rx('[,;]\\s*')).includes('hexproof')) full = true; continue; } if (rx('(?:^|, )hexproof(?:,|$)').test(l)) full = true; for (const w of m[1].split(rx(',? and from | from |, and |, '))) if (w) out.add('hexproof from ' + w.trim()); } if (!full) out.delete('hexproof'); return out; });
  // what the source is: a spell, or an ability of something
  const s3Abil = src => { if (src.abil) return true; const f = findInst(src.uid); if (!f || f.zone === 'battlefield') return true; if (f.zone === 'stack' || S3.castU === src.uid) return false; return f.zone === 'hand' ? S3.actU === src.uid : true; };
  const S3HX = { planeswalkers: 'Planeswalker', artifacts: 'Artifact', creatures: 'Creature', enchantments: 'Enchantment', instants: 'Instant', sorceries: 'Sorcery', lands: 'Land' };
  S3.hexFrom = (x, src) => [...kws(x, (findInst(x.uid) || {}).p)].some(k => { const m = String(k).match(rx('^hexproof from (.+)$')); if (!m) return false; const w = m[1]; if (w === 'each color') return colorsOf(src.card).size > 0; if (w === 'activated and triggered abilities') return s3Abil(src); return !!S3HX[w] && rx('\\b' + S3HX[w] + '\\b').test(typeOf(src)); });
  S3.hexF = (l, me, src) => l.filter(t => { if (t.k !== 'perm' || t.p === me) return true; const f = findInst(t.uid); return !f || f.x.faceDown || !S3.hexFrom(f.x, src); });
  // "Trample over planeswalkers": what is more than its loyalty goes to its controller
  S3.trOver = ev => { for (const e of ev.slice()) { if (e.pw == null || !(e.n > 0) || e.s.x.faceDown || !linesOf(e.s.x).some(l => rx('(?:^|, )trample over planeswalkers(?:,|$)').test(l))) continue; const f = findInst(e.pw); if (!f || f.zone !== 'battlefield' || f.x.counters.loyalty == null) continue; const oth = ev.reduce((a, q) => a + (q !== e && q.pw === e.pw ? q.n : 0), 0), need = Math.max(0, f.x.counters.loyalty - oth), more = e.n - need; if (more <= 0) continue; e.n = need; ev.push({ s: e.s, player: f.p, n: more }); if (!need) ev.splice(ev.indexOf(e), 1); log(e.s.x.card.name + ' tramples over ' + f.x.card.name + ': ' + more + ' damage goes to ' + G.players[f.p].name, 't'); } };
  const s3Rf = (x, p) => ({ uid: x.uid, x, p, zone: 'battlefield' });
  S3.enter = (x, p) => {      // it is on the battlefield now, and nothing has triggered yet
    if (!G.rules) return; const en = x.ent || {}, nmx = x.card.name; if (x.s3cx) { x.oxEx = [...(x.oxEx || []), ...x.s3cx]; x.heldO = x.s3cx; delete x.s3cx; } if (x.faceDown) delete x.s3e; const E = x.faceDown ? null : x.s3e || s3EntAuto(x, p); delete x.s3e;
    const put = (kind, n, why) => { if (!(n > 0)) return; const v = enterCtr(x, p, kind, n); if (!(v > 0)) return; x.counters = x.counters || {}; x.counters[kind] = (x.counters[kind] || 0) + v; log(nmx + ' enters with ' + v + ' ' + kind + ' counter' + (v > 1 ? 's' : '') + (why ? ' (' + why + ')' : ''), 't'); };
    if (E) { for (const k in E.ctr) put(k, E.ctr[k]); if (E.tap && !x.tapped) { x.tapped = true; log(nmx + ' enters tapped', 't'); } if (E.kw.length) x.kwP = [...new Set([...(x.kwP || []), ...E.kw])]; if (E.ab.length) x.abP = [...(x.abP || []), ...E.ab]; if (E.ex) x.oxEx = [...(x.oxEx || []), ...E.ex]; Object.assign(x, E.set); if (E.clT) x.clT = E.clT; if (E.after) s3After(x, p, E.after); }
    // Compleated: two loyalty counters fewer for each Phyrexian mana symbol of its cost that was paid with life
    if (en.cast && en.cf && en.cf.s3phy && !x.faceDown && (x.counters || {}).loyalty > 0 && trigLines(x.card).some(l => rx('^compleated$').test(l))) { const v = Math.min(x.counters.loyalty, 2 * Math.min(en.cf.s3phy, (String(x.card.mana || '').match(rx('/P\\}', 'g')) || []).length)); if (v > 0) { x.counters.loyalty -= v; log(nmx + ' enters with ' + v + ' loyalty counters fewer: life was paid for Phyrexian mana (loyalty → ' + x.counters.loyalty + ')', 't'); } }
    if (en.cast && en.cf && en.cf.s3pay) put('+1/+1', +en.cf.s3pay, 'paid for as it was cast');
    for (const e of S3.st('entbe')) if (fit(stX(e), e.s.f, s3Rf(x, p))) { x.be = [...(Array.isArray(x.be) ? x.be : []), { t: '', d: { add: ['Creature'], sub: [e.s.sub], pt: e.s.pt } }]; bandSync(x); G.seq = (G.seq || 0) + 1; log(nmx + ' becomes a ' + e.s.pt + ' ' + e.s.sub + ' creature as well (' + e.x.card.name + ')', 't'); }
    for (const e of S3.st('entT')) { const s = e.s; if (!!x.tapped === !s.un || (s.other && e.x.uid === x.uid) || e.x.uid === x.uid) continue; const X = stX(e); if (s.w === 'ench' && e.x.attP !== p) continue; if (s.w === 'opp' && !(en.cast && p !== e.p)) continue; if (s.w === 'odd') { const c = String(e.x.chosenAny || e.x.chosenMode || e.x.chosen || '').toLowerCase(); if (!c || (cmcOf(x) % 2 === 1) === (c === 'odd')) continue; } if (!fit(X, s.f, s3Rf(x, p))) continue; x.tapped = !s.un; log(nmx + ' enters ' + (s.un ? 'un' : '') + 'tapped (' + e.x.card.name + ')', 't'); }
    for (const e of S3.st('entC')) { const s = e.s; if (e.x.uid === x.uid) continue; const X = stX(e); if (!fit(X, s.f, s3Rf(x, p)) || (e.zone !== 'graveyard' && !s.sub && s3EntPg(e)) || (s.cast && en.cast && en.from === 'hand') || (s.adv && !rx('\\bAdventure\\b').test(String((x.base || x.card).type || '')))) continue; if (s.kinds) { for (const k in e.x.counters || {}) if (e.x.counters[k] > 0) put(k, 1, e.x.card.name); continue; } mention(X, [x.uid]); let n = num(X, s.mv != null && cmcOf(x) > s.mv ? s.els : s.n); if (s.per != null) n *= s3Not(x, () => num(X, s.per)); if (s.src) n *= (((en.cf || {}).srcN || (en.cf || {}).s3s || {})[s.src]) || 0; put(s.ctr, n, e.x.card.name);
      if (s.sub && !isSub(x, s.sub)) { x.be = [...(Array.isArray(x.be) ? x.be : []), { t: '', d: { sub: [s.sub] } }]; bandSync(x); G.seq = (G.seq || 0) + 1; log(nmx + ' is a ' + s.sub + ' as well (' + e.x.card.name + ')', 't'); } }
    // the same for a while: "This turn, each creature you control enters with an additional …", "The next time one or more … enter this turn, each enters with …"
    for (const q of G.s3entT || []) { if (!q.u && q.t !== turnKey()) continue; const s = lineSt(q.line), X = newX({ p: q.p, src: null, srcUid: -1, name: q.name, x: 0, tg: [] }, { T: [] }); if (!s || s.k !== 'entC' || !fit(X, s.f, s3Rf(x, p))) continue; put(s.ctr, num(X, s.n), q.name); if (q.once && !q.used) { q.used = 1; S3.later(() => { G.s3entT = (G.s3entT || []).filter(o => !o.used); }, []); } }
    if (!S3.st('entatk').some(e => e.p === p) || !isCreature(x) || x.atkP != null) return; const at = G.players[p].z.battlefield.filter(y => y.atkP != null && y.uid !== x.uid); if (!at.length || !rx('^(?:attack|block|damage)').test(phase())) return;
    x.tapped = true; joinAttack(x, at[0].atkP, { x: at[0], p }); log(nmx + ' enters tapped and attacking', 't'); };
  // "for each creature you already control": the entering one is not counted
  const s3Not = (x, f) => { const h = findInst(x.uid), z = h && G.players[h.p].z.battlefield; if (!z) return f(); const i = z.indexOf(x); z.splice(i, 1); try { return f(); } finally { z.splice(i, 0, x); } };
  // what it becomes as it enters: a chosen form, or a copy it has no say in (Essence of the Wild). true = x.cl is set
  S3.form = (x, p) => {
    if (!G.rules || x.faceDown) return false; const E = x.s3e, own = x.card; let f = E && E.form; if (!E) { const q = s3EntL(x).flatMap(q => q.s.l).find(n => n.a === 's3form'); if (q) f = { ...q.f[0], add: q.add }; }
    if (f) { const ty = f.ty ? s3FormT(own.type, f.ty, f.add) : own.type; x.cl = { ...own, id: own.id + '~f' + strHash(JSON.stringify(f)), band: (x.base || x.card).id, pt: f.pt, type: ty, text: (own.text || '') + (f.kw ? '\n' + f.kw[0].toUpperCase() + f.kw.slice(1) : '') }; log(own.name + ' enters as ' + (f.txt || f.pt), 't'); return true; }
    if (!E && !f) { const q = s3ClAuto(x, p); if (q) { x.s3e = q; x.cl = q.cl; const w = s3EntAuto({ ...x, card: q.cl }, p); for (const k in w.ctr) s3Add(q, k, w.ctr[k]); if (w.tap) q.tap = 1; log(own.name + ' enters as a copy of ' + q.cl.name, 't'); return true; } }
    if (E && E.cl) { x.cl = E.cl; if (!E.clQ) log(own.name + ' enters as a copy of ' + E.cl.name, 't'); return true; }
    for (const e of S3.st('entcopy')) { const src = e.s.of === 'this' ? e.x : e.x.att != null ? (findInst(e.x.att) || {}).x : null; if (!src || src.uid === x.uid || !fit(stX(e), e.s.f, s3Rf(x, p))) continue; x.cl = cloneCard(own, bandCardNow(src, 'copy'), { mods: [], line: e.line }, (x.base || x.card).id); log(own.name + ' enters as a copy of ' + src.card.name + ' (' + e.x.card.name + ')', 't'); return true; }
    return false; };
  const s3FormT = (type, ty, add) => { const [a, b] = String(type || '').split(' — '), w = ty.split(' ').filter(q => !rx('^creature$').test(q)), main = w.filter(q => rx('^(?:artifact|enchantment)$').test(q)).map(q => q[0].toUpperCase() + q.slice(1).toLowerCase()), sub = w.filter(q => !rx('^(?:artifact|enchantment)$').test(q)); const A = a.split(' '); for (const m of main) if (!A.includes(m)) A.splice(A.indexOf('Creature') >= 0 ? A.indexOf('Creature') : A.length, 0, m); return A.join(' ') + ' — ' + [b || '', ...sub].filter(Boolean).join(' '); };
  // ----- what is asked and done as it enters, in wordings of its own
  A.s3form = async (X, n) => { const i = await ask.option(X, X.by, 'it enters as', n.f.map(f => f.txt), 0); const f = { ...(n.f[i] || n.f[0]), add: n.add }; if (X.s3ent) X.s3ent.form = f; else { const r = ref(X.src); if (r) { r.x.s3e = { form: f }; S3.form(r.x, r.p); delete r.x.s3e; bandSync(r.x); G.seq++; } } };
  A.s3name = async (X, n) => {
    const E = X.s3ent, by = X.by, os = opponentsOf(by).filter(alive); let hand = [], lk = [];
    if (n.look === 1 && os.length) { const o = await ask.player(X, by, "look at whose hand?", os); lk = G.players[o].z.hand.map(x => ref(x.uid)); say(X, nm(by) + ' looks at the hand of ' + nm(o)); if (human(by) && lk.length) await show(X, lk, 'the hand of ' + nm(o)); hand = lk; }
    if (n.look === 2) { hand = os.flatMap(o => G.players[o].z.hand.map(x => ref(x.uid))).filter(r => !rx('\\bLand\\b').test(typeOf(r.x))); for (const o of os) say(X, nm(o) + ' reveals ' + (G.players[o].z.hand.map(x => x.card.name).join(', ') || 'an empty hand')); }
    const best = hand.filter(r => !rx('\\bLand\\b').test(typeOf(r.x))).sort((a, b) => cmcOf(b.x) - cmcOf(a.x))[0], opp = os.flatMap(o => G.players[o].z.battlefield).filter(x => !x.token && !rx('\\bLand\\b').test(typeOf(x)) && (n.ty !== 'creature' || isCreature(x))).sort((a, b) => cmcOf(b) - cmcOf(a))[0], com = os.flatMap(o => G.players[o].z.command)[0], def = String((best ? best.x : opp || com || { card: { name: 'Sol Ring' } }).card.name).split(' // ')[0];
    if (n.type) { const l = ['Artifact', 'Enchantment', 'Instant', 'Sorcery', 'Land', 'Planeswalker', 'Battle', 'Kindred'], i = await ask.option(X, by, 'choose a card type', l, best ? Math.max(0, l.findIndex(t => typeIs(typeOf(best.x), t.toLowerCase()))) : 0); E.set.chosenAny = l[i]; E.set.chosen = l[i]; say(X, nm(by) + ' chooses ' + l[i]); return; }
    let v = def; if (n.seen) { if (!hand.length) return; const u = [...new Set(hand.map(r => String(r.x.card.name).split(' // ')[0]))]; v = u[await ask.option(X, by, 'choose a name', u, Math.max(0, u.indexOf(def)))]; } else v = String(await ask.text(X, by, 'choose a ' + (n.ty ? n.ty + ' ' : '') + 'card name', def) || def).trim();
    E.set.chosenName = v; E.set.chosenAny = v; say(X, nm(by) + ' chooses ' + v); if (n.both && os.length) { const o = await ask.player(X, by, 'who also chooses a name?', os), m = G.players[by].z.command[0] || G.players[by].z.battlefield.find(x => !rx('\\bLand\\b').test(typeOf(x))), w = String(await ask.text(X, o, 'choose a card name', m ? String(m.card.name).split(' // ')[0] : 'Sol Ring')).trim(); E.set.chosenNames = [v, w]; say(X, nm(o) + ' chooses ' + w); } };
  A.s3ctype = async (X, n) => { const o = await ask.player(X, X.by, 'which opponent chooses the creature type?', opponentsOf(X.by).filter(alive)); const own = {}; if (o == null) return; for (const x of G.players[o].z.battlefield) if (isCreature(x)) subsIn(typeOf(x)).forEach(t => { own[t] = (own[t] || 0) + 1; }); const d = Object.entries(own).sort((a, b) => b[1] - a[1])[0], t = String(await ask.text(X, o, 'choose a creature type', d ? d[0] : 'Human')).trim(), v = rx("^[A-Za-z][A-Za-z'-]{0,24}$").test(t) ? t[0].toUpperCase() + t.slice(1).toLowerCase() : 'Human'; X.s3ent.set.chosen = v; say(X, nm(o) + ' chooses ' + v); };
  A.s3side = async (X, n) => { const m = {}; for (let i = 0; i < G.players.length; i++) if (alive(i)) { m[i] = n.o[await ask.option(X, i, 'choose', n.o, 0)]; say(X, nm(i) + ' chooses ' + m[i]); } X.s3ent.set.s3side = m; };
  A.s3gyOr = async X => { const g = G.players[X.by].z.graveyard, n = num(X, { q: 'that' }); if (g.length < n) { log(X.c.name + ': ' + nm(X.by) + ' has only ' + g.length + ' card' + (g.length === 1 ? '' : 's') + ' in the graveyard and loses the game', 't'); await doit(X, { a: 'lose' }); return; } const l = await ask.objs(X, X.by, g.map(x => ref(x.uid)), n, n, 'exile which cards?', 'low'); for (const r of l) moveInst(r.uid, r.x.owner, 'exile'); };
  A.s3attE = async X => { const l = G.players[X.by].z.battlefield.filter(y => isCreature(y)).map(y => ref(y.uid)).filter(Boolean), r = l.length ? (await ask.objs(X, X.by, l, 0, 1, 'enter attached to which creature?', 'high'))[0] : null; if (r) X.s3ent.set.att = r.uid; };
  A.s3opp = async (X, n) => { if (n.n === 1) { const o = opponentsOf(X.by).filter(alive); if (o.length) { const v = await ask.player(X, X.by, n.open ? 'choose an opponent' : 'choose an opponent (secretly)', o); X.s3ent.set.chosenP = v; if (n.open) { X.thatP = v; X.s3ent.set.chosenAny = nm(v); } say(X, nm(X.by) + (n.open ? ' chooses ' + nm(v) : ' has chosen an opponent')); } return; } const l = G.players.map((_, i) => i).filter(alive), os = l.filter(i => i !== X.by), a = await ask.player(X, X.by, 'choose the first player', os.length > 1 ? os : l), b = await ask.player(X, X.by, 'choose the second player', l.filter(i => i !== a).sort((q, r) => (q === X.by) - (r === X.by))); X.s3ent.set.chosenPs = [a, b]; X.s3ent.set.chosenAny = nm(a) + ' and ' + nm(b); say(X, 'the chosen players are ' + nm(a) + ' and ' + nm(b)); };
  A.s3note = async X => { const v = G.players[X.by].life, r = ref(X.src); if (X.s3ent) X.s3ent.set.s3n = v; else if (r) r.x.s3n = v; say(X, 'notes a life total of ' + v); };
  A.s3btype = async X => { const l = ['Plains', 'Island', 'Swamp', 'Mountain', 'Forest'], c = G.players[X.by].z.battlefield, i = await ask.option(X, X.by, 'choose a basic land type', l, l.map((t, i) => [c.filter(x => isSub(x, t)).length, i]).sort((a, b) => a[0] - b[0])[0][1]); X.s3ent.set.chosen = l[i]; X.s3ent.set.chosenAny = l[i]; say(X, nm(X.by) + ' chooses ' + l[i]); };
  A.s3payt = async (X, n) => { const pl = G.players[X.by]; if (pl.life >= n.n && await ask.yes(X, X.by, 'pay ' + n.n + ' life? If you don\'t, it enters tapped.', pl.life > 10)) { pl.life -= n.n; say(X, pl.name + ' pays ' + n.n + ' life'); } else X.s3ent.tap = 1; };
  A.s3beh = async (X, n) => { const p = X.by, bf = G.players[p].z.battlefield.filter(x => !x.faceDown && x.uid !== X.src && isSub(x, n.sub)).map(x => ref(x.uid)), hd = G.players[p].z.hand.filter(x => x.uid !== X.src && isSub(x, n.sub)).map(x => ref(x.uid)); let ok = false; if (n.ctr && bf.length) ok = true; else { const r = await ask.objs(X, p, n.ctr ? hd : [...bf, ...hd], 0, 1, n.ctr ? 'reveal a ' + n.sub + ' card?' : 'behold a ' + n.sub + '?', 'high'); if (r.length) { ok = true; say(X, nm(p) + (r[0].zone === 'hand' ? ' reveals ' : ' beholds ') + r[0].x.card.name); } } if (ok && n.ctr) s3Add(X.s3ent, '+1/+1', 1); if (!ok && !n.ctr) X.s3ent.tap = 1; };
  A.s3down = async X => { for (const r of everyone('battlefield')) if (isCreature(r.x) && !r.x.token && r.uid !== X.src && !r.x.faceDown) { r.x.faceDown = true; say(X, r.x.card.name + ' is turned face down'); } G.seq++; checkState(); };
  A.s3d6 = async X => { const r = S3.roll(X.by, 1, 6)[0], q = S3.roll(X.by, 1, 6)[0]; noteRoll(X.by, r); noteRoll(X.by, q); say(X, nm(X.by) + ' rolls ' + r + ' and ' + q); X.s3ent.form = { pt: r + '/' + q, ty: '', kw: '' }; };
  A.s3sum = async X => { let a = 0, b = 0; for (const u of X.tags.sacrificed || X.it || []) { const c = X.snap[u], r = findInst(u), v = r && r.x.lkPT ? r.x.lkPT : c ? [c.pw, c.th] : [0, 0]; a += Math.max(0, +v[0] || 0); b += Math.max(0, +v[1] || 0); } X.s3ent.form = { pt: a + '/' + b, ty: '', kw: '' }; };
  A.s3strip = async X => { let k = 0; for (const r of everyone('battlefield')) for (const c in r.x.counters || {}) { k += r.x.counters[c]; delete r.x.counters[c]; } G.seq++; say(X, k + ' counters are removed from all permanents'); s3Add(X.s3ent, '+1/+1', k); };
  A.s3kwc = async (X, n) => { const l = (X.tags.discarded || []).map(u => findInst(u)).filter(Boolean); for (const k of n.kw) if (l.some(f => printedKeywords(f.x.card).has(k.toLowerCase()))) s3Add(X.s3ent, k.toLowerCase(), 1); };
  A.s3lose = async X => { const pl = G.players[X.by]; const n = pl.life; if (n > 0) { pl.life = 0; say(X, pl.name + ' loses ' + n + ' life'); } };
  A.s3mime = async X => { const l = everyone('graveyard').filter(r => rx('\\bCreature\\b').test(typeOf(r.x)) && r.uid !== X.src); if (l.length < 2 || !(await ask.yes(X, X.by, 'exile two creature cards from graveyards and enter as a copy of one of them?', true))) return; const a = (await ask.objs(X, X.by, l, 1, 1, 'which card does it become a copy of?', 'high'))[0]; if (!a) return; const b = (await ask.objs(X, X.by, l.filter(r => r.uid !== a.uid), 1, 1, "the power of which card gives it counters?", 'high'))[0]; if (!b) return; const E = X.s3ent, x = ref(X.src).x; E.cl = cloneCard(x.card, bandCardNow(a.x, 'copy'), { mods: [], line: 'mime' }, (x.base || x.card).id); s3Add(E, '+1/+1', Math.max(0, parseInt(b.x.card.pt, 10) || 0)); for (const r of [a, b]) moveInst(r.uid, r.x.owner, 'exile'); };
  // how much was paid, sacrificed or noted as it entered
  S3.val = (X, q) => { if (q.w === 'mostc') { const r0 = ref(X.src), y = r0 ? r0.x : null, k = y && COLOR_WORD[y.chosenCol], n = {}; if (!k || y.chosenP == null || !G.players[y.chosenP]) return 1; for (const x of G.players[y.chosenP].z.battlefield) if (!x.token && !x.faceDown) for (const c of colorsOf(x.card)) n[c] = (n[c] || 0) + 1; return n[k] > 0 && Object.keys(n).every(c => c === k || n[c] < n[k]) ? 1 : 0; } if (q.w === 'cols' || q.w === 'spent') { const r0 = ref(X.src), cf = (X.s3en || (r0 && r0.x.ent) || {}).cf || {}; return q.w === 'cols' ? s3Cols(cf) : cf.s3n || 0; } if (q.w === 'bb') { const r = ref(X.src); return r ? S3.bbP(r.x) : 0; } if (q.w === 'died') return G.s3died && G.s3died.k === turnKey() ? G.s3died.n[X.by] || 0 : 0; if (q.w === 'disc') { const r1 = ref(X.src); if (r1 && r1.x.s3disc != null) return r1.x.s3disc; } if (q.w === 'ret' && X.s3en && X.s3en.cf && X.s3en.cf.s3ret != null) return X.s3en.cf.s3ret; if (q.w === 'disc' || q.w === 'ret') { const u = (X.tags[q.w === 'disc' ? 'discarded' : 'returned'] || X.it || []).slice(-1)[0], f = u != null && findInst(u); return f ? cmcOf(f.x) : 0; } const r = ref(X.src); return r && r.x.s3n != null ? r.x.s3n : 0; };
  A.s3ch = async (X, n) => { const i = await ask.option(X, X.by, 'which counter?', n.k, 0); await doit(X, { a: 'ctr', o: n.o, k: [{ kind: n.k[i] || n.k[0], n: 1 }] }); };

  /* ----- abilities that trigger not at all, or once more ----- */
  // "Creatures entering or dying don't cause abilities to trigger." The page tells what is happening while triggers are put on the stack (CAUSE)
  Z(["<x:[a-z, ]+ entering(?: the battlefield| or dying)? don't cause abilities(?: of permanents your opponents control)? to trigger>"], (e, s) => { const m = s.match(rx("^(.+?) entering( the battlefield| or dying)? don't cause abilities( of permanents your opponents control)? to trigger")), fs = m[1].split(rx(' and ')).map(w => FILT(w)); return fs.every(Boolean) ? { k: 'noTrig', fs, die: rx('dying').test(m[2] || '') ? 1 : 0, opp: m[3] ? 1 : 0 } : null; });
  S3.noTrig = (src, q) => { const c = CAUSE; if (!c || !c.x || !(c.k === 'enter' || c.k === 'die')) return false; const l = S3.st('noTrig'); if (!l.length) return false; const h = findInst(src.uid);
    for (const e of l) { const s = e.s; if (c.k === 'die' && !s.die) continue; if (s.opp && (q === e.p || !h || (h.zone !== 'battlefield' && h.x !== c.x))) continue; const X = stX(e), r = { uid: c.x.uid, x: c.x, p: c.p, zone: 'battlefield' }; if (c.k === 'die' ? c.x.lkPT || rx('\\bCreature\\b').test(typeOf(c.x)) : s.fs.some(f => fit(X, f, r))) { s3Say(e, src.card.name.split(' // ')[0] + "'s ability doesn't trigger"); return true; } }
    return false; };
  // "If … causes a triggered ability of a permanent you control to trigger, that ability triggers an additional time." What set it off is read from the ability's own condition
  const s3TT = ' causes a triggered ability of a permanent you control to trigger, that ability triggers an additional time';
  Z(['if (you gaining life|a player drawing a card|a creature you control being dealt damage|a creature you control dealing combat damage to a player)' + s3TT], (e, s) => ({ k: 'xtrig', ev: rx('gaining').test(s) ? 'gain' : rx('drawing').test(s) ? 'draw' : rx('being dealt').test(s) ? 'hurt' : 'hit' }));
  Z(['<x:if .+ or .+ entering or leaving the battlefield' + s3TT + '>'], (e, s) => { const m = s.match(rx('^if (.+?) entering or leaving the battlefield causes ')), fs = m[1].split(rx(' or ')).map(w => FILT(w.replace(rx('^an? '), ''))); return fs.length > 1 && fs.every(Boolean) ? { k: 'xtrig', ev: 'move', fs } : null; });
  Z(['<x:if a triggered ability of (?:an|a|another) [a-z]+ you control triggers while .+, that ability triggers an additional time>'], (e, s) => { const m = s.match(rx('^if a triggered ability of (an|a|another) ([a-z]+) you control triggers while (.+), that ability')), f = FILT(m[2] + ' you control'), c = COND(m[3]); return f && c ? { k: 'xtrig', ev: 'of', f, c, oth: rx('^another$').test(m[1]) ? 1 : 0 } : null; });
  Z(['room abilities of dungeons you own trigger an additional time'], () => ({ k: 'xtrig', ev: 'room' }));
  const s3Head = (src, text) => {      // the condition of the ability that has just triggered
    const n = t => t.toLowerCase().replace(rx('\\d+|\\bthat (?:much|many)\\b', 'g'), '#').replace(rx("\\b(?:it|he|she|its|his|her|~'s|~|this [a-z]+)\\b|[^a-z#]", 'g'), ''), w = n(text); let best = null;
    for (const l of linesOf(src)) { const m = l.match(rx('^(when(?:ever)?|at) (.+?), (.+)$')); if (!m) continue; for (let i = l.indexOf(', '); i > 0; i = l.indexOf(', ', i + 1)) if (n(l.slice(i + 2)) === w) return l.slice(0, i); if (!best && n(m[3]).endsWith(w)) best = m[1] + ' ' + m[2]; }
    return best || ''; };
  S3.xtrig = (src, q, text, extra) => {
    const l = S3.st('xtrig').filter(e => e.p === q); if (!l.length) return []; const h = findInst(src.uid), on = !!h && h.zone === 'battlefield' && h.p === q, out = [], ctx = extra.ctx || {}; let hd = null; const head = () => (hd == null ? (hd = s3Head(src, text)) : hd);
    for (const e of l) { const s = e.s, X = stX(e); let v = false;
      if (s.ev === 'room') v = extra.dun === q || (extra.ctx && extra.ctx.dun === q); else if (s.ev === 'of') v = on && fit(X, s.f, { uid: src.uid, x: src, p: q, zone: 'battlefield' }) && !(s.oth && src.uid === e.x.uid) && cond(X, s.c);
      else if (s.ev === 'move') v = !!CAUSE && CAUSE.k !== 'attack' && (on || CAUSE.x === src) && s.fs.some(f => fit(X, f, { uid: CAUSE.x.uid, x: CAUSE.x, p: CAUSE.p, zone: 'battlefield' }));
      else if (on) { const t = head(), who = ctx.ent != null ? findInst(ctx.ent) : null, own = who ? who.p === q && isCreature(who.x) : h.p === q && isCreature(src);
        if (s.ev === 'draw') v = rx('\\bdraws?\\b').test(t) && !rx('\\bcast\\b').test(t); else if (s.ev === 'gain') v = rx('\\bgains? (?:or loses? )?life\\b|\\bgain (?:or lose )?life\\b').test(t) && (rx('\\byou\\b').test(t) || ctx.hitP === q);
        else if (s.ev === 'hurt') v = rx('\\b(?:is|are) dealt (?:combat |excess |noncombat )?damage\\b|\\bdeals? damage to ').test(t) && !rx('\\byou(?:\'re| are) dealt\\b|\\b(?:player|opponent|planeswalker)s?(?: you control)? (?:is|are) dealt\\b').test(t) && own; else if (s.ev === 'hit') v = rx('\\bdeals? combat damage\\b|\\bdeals? damage\\b').test(t) && ctx.hitP != null && (rx('combat damage').test(t) || phase() === 'damage') && (rx('^whenever (?:one or more|a|an|another|equipped|enchanted) ').test(t) && ctx.ent == null ? rx('you control|equipped|enchanted').test(t) : own); }
      if (v) out.push(e.x.card.name.split(' // ')[0]); }
    return out; };
  // "If a spell or ability an opponent controls causes you to discard this card, put it onto the battlefield instead of putting it into your graveyard."
  Z(['if a spell or ability an opponent controls causes you to discard this card, put it onto the battlefield instead of putting it into your graveyard', 'if a spell or ability an opponent controls causes you to discard this card, put it onto the battlefield with <n:[a-z]+> +1/+1 counters on it instead of putting it into your graveyard'], e => ({ k: 'disc', zone: 'hand', ctr: e.n ? num1(e.n) : 0 }));
  S3.act = (f, n) => { if (!f) return f; if ((n.a === 'e4Vill' || n.a === 'e3vil') && !n.s3tw) return (X, m) => S3.villain(X, m); return async (X, m) => { if (n.a === 'copytok') await S3.tokAsk(X.by); await f(X, m); if (S3.more()) await S3.drain(); }; };

  /* ----- keyword costs in words: "Blitz—{2}{B}{B}, Pay 2 life.", "Equip—Pay {3} or discard a card." -----
     The cost is taken apart into what the page's own cost code pays (mana, life, parts). A few parts it does not know are paid here (k: 's3c'). */
  const s3Many = w => (w === 'a' || w === 'an' ? 1 : num1(w) || +w || 0);
  S3.costParse = (t0, cost) => {
    const t = String(t0).trim(), add = q => { (cost.parts = cost.parts || []).push(q); return true; }; let m;
    if ((m = t.match(rx('^exile ([a-z]+) (.+?) you control$'))) && s3Many(m[1]) && costThing(m[2])) return add({ k: 's3c', v: 'ex', n: s3Many(m[1]), what: m[2], t });
    if ((m = t.match(rx('^behold an? ([a-z]+) and exile it$')))) return add({ k: 's3c', v: 'beh', n: 1, sub: s3Cap(m[1]).slice(0, -1), t });
    if (rx('^sacrifice half the lands you control, rounded up$').test(t)) return add({ k: 's3c', v: 'half', n: 1, t });
    if (rx('^exile any number of other cards from your graveyard with four or more card types among them$').test(t)) return add({ k: 's3c', v: 'types', n: 4, t });
    if ((m = t.match(rx('^exile ([a-z]+) other cards? from your graveyard$'))) && s3Many(m[1])) return add({ k: 'gyExile', n: s3Many(m[1]), filter: cardFilter(''), what: 'other' });
    return false;
  };
  // a cost that is one part although it has an "and" or a comma in it, or a choice between two costs (only a ward asks for one of these as a whole)
  S3.costWhole = txt => {
    const t = String(txt).trim().replace(rx('\\.$'), ''), co = { mana: '', other: [] }; if (rx('^behold an? [a-z]+ and exile it$|^exile [a-z]+ .+ you control$|^sacrifice half the lands you control, rounded up$').test(t) && S3.costParse(t, co)) return co;
    const m = t.match(rx('^(discard .+?|sacrifice .+?|pay .+?) or (pay .+)$')), l = m ? [m[1], m[2]].map(s3Co) : []; return l.length === 2 && l.every(Boolean) ? { mana: '', other: [], parts: [{ k: 's3c', v: 'or', l, w: [m[1], m[2]], t }] } : null;
  };
  const s3Co = w0 => { const w = String(w0).trim().replace(rx('\\.$'), '').replace(rx('^pay ([a-z]+) (\\{[WUBRGC]\\})$'), (q, n, c) => (num1(n) ? c.repeat(num1(n)) : q)), a = gateCostOf(w); return a && !a.discard && !a.sac ? a : altCostOf(w); };
  const s3Can = (co, x, p) => extraCostOK(co, x, p) && (!co.life || G.players[p].life >= co.life) && (!co.ctr || (x.counters[co.ctr.kind] || 0) >= co.ctr.n) && (!co.mana || !!planPayment(p, parseCost(co.mana)));
  const s3Types = l => new Set(l.flatMap(y => String(y.card.type || '').split('—')[0].match(rx('\\b(?:Artifact|Battle|Creature|Enchantment|Instant|Kindred|Land|Planeswalker|Sorcery|Tribal)\\b', 'g')) || []));
  S3.costPool = (part, x0, q) => {
    const pl = G.players[q];
    if (part.v === 'or') return { ok: part.l.some(c => s3Can(c, x0, q)) };
    if (part.v === 'one') { const pool = pl.z.battlefield.filter(y => y.uid === part.uid); return { pool, ok: pool.length > 0 }; }
    if (part.v === 'half') { const pool = pl.z.battlefield.filter(y => !y.faceDown && rx('\\bLand\\b').test(typeOf(y))); return { pool, ok: true, n: Math.ceil(pool.length / 2) }; }
    if (part.v === 'types') { const pool = pl.z.graveyard.filter(y => y.uid !== x0.uid); return { pool, ok: s3Types(pool).size >= part.n }; }
    if (part.v === 'beh') { const pool = [...pl.z.battlefield.filter(y => !y.faceDown && isSub(y, part.sub)), ...pl.z.hand.filter(y => y.uid !== x0.uid && isSub(y, part.sub))]; return { pool, ok: pool.length >= 1 }; }
    const fits = costThing(part.what), pool = pl.z.battlefield.filter(y => y.uid !== x0.uid && fits(y, q)); return { pool, ok: pool.length >= part.n };
  };
  const s3Wt = y => { const r = ref(y.uid); return r ? worth(r) : 0; };
  const s3Pick = async (title, pool, lo, hi) => { const us = await pickCards(title, pool.map(y => ({ uid: y.uid, card: y.card })), { need: lo, max: hi, cancel: true }); return us && us.length >= lo ? pool.filter(y => us.includes(y.uid)) : null; };
  S3.costPick = async (part, x0, q, bot, name, taken) => {
    const e = S3.costPool(part, x0, q);
    if (part.v === 'or') { const l = part.l.map((c, i) => [c, part.w[i]]).filter(c => s3Can(c[0], x0, q)); if (!l.length) return null; const i = l.length < 2 ? 0 : bot ? Math.max(0, l.findIndex(c => c[0].mana)) : await pickOption(name + ': pay which?', l.map(c => esc(s3Cap(c[1])))), c = i == null ? null : l[i]; if (!c) return null; const xs = (c[0].parts || []).length ? await extraCostChoose(c[0], x0, q, bot, name) : []; return xs ? { part, xs: [], sub: xs, co: c[0] } : null; }
    const pool = (e.pool || []).filter(y => !taken.has(y.uid)), n = e.n != null ? e.n : part.n, cheap = pool.slice().sort((a, b) => s3Wt(a) - s3Wt(b)); if (!e.ok || pool.length < n && part.v !== 'types') return null; if (!n) return { part, xs: [] };
    if (part.v === 'types') { const pick = []; for (const y of cheap) if (s3Types(pick).size < part.n && s3Types([...pick, y]).size > s3Types(pick).size) pick.push(y); if (bot) return s3Types(pick).size >= part.n ? { part, xs: pick } : null; const got = await s3Pick(name + ': exile cards from your graveyard with four or more card types among them', pool, 1, pool.length); if (!got) return null; if (s3Types(got).size >= part.n) return { part, xs: got }; toast('Those have only ' + s3Types(got).size + ' card types among them: four or more are needed', 3400); return null; }
    const got = pool.length === n ? pool : bot ? cheap.slice(0, n) : await s3Pick(name + ': ' + part.t, pool, n, n); return got && got.length === n ? { part, xs: got } : null;
  };
  S3.costDo = (o, x0, q) => {
    const { part, xs } = o, names = xs.map(y => y.card.name).join(', ');
    if (part.v === 'or') { const c = o.co; if (c.life) G.players[q].life -= c.life; const said = o.sub.length ? extraCostPay(o.sub, x0, q) : ''; return [c.life ? 'paid ' + c.life + ' life' : '', said].filter(Boolean).join(', '); }
    if (part.v === 'half' || part.v === 'one') { S3.atOnce(() => { for (const y of xs) { watchSac(y, q); toGrave(y); } }); return xs.length ? 'sacrificed ' + names : ''; }
    for (const y of xs) moveInst(y.uid, y.owner, 'exile'); if (part.v !== 'types') x0.s3cx = xs.map(y => y.uid); return 'exiled ' + names;
  };
  // the words of a keyword on this card, and the cost they are
  const s3KwW = (c, kw) => { const m = kwText(c).match(rx('(?:^|\\n)' + kw + '—([^\\n]+)')); if (!m) return null; const words = m[1].trim().replace(rx('\\.$'), ''), co = s3Co(words); return co ? { co, words } : null; };
  const s3KwAny = (c, kw) => { const w = s3KwW(c, kw); if (w) return w; const k = kwCost(c, kw); return k ? { co: { mana: k, other: [] }, words: k } : null; };
  S3.kwc = (c, kw) => { if (kw !== 'madness') return ''; const w = s3KwW(c, kw); return w ? w.co.mana || '{0}' : ''; };
  // casting it for that cost: what goes with the mana is paid as well
  S3.kwOpt = (f, opt) => { const w = f && f.x && !(opt.exileGy > 0) ? s3KwW(f.x.base || f.x.card, opt.kw) : null; return w && (w.co.life || (w.co.parts || []).length) ? { ...opt, alt: w.co.mana || '{0}', co: w.co, coWords: w.words[0].toLowerCase() + w.words.slice(1) } : opt; };
  const s3What = { blitz: 'it gains haste and "When this creature dies, draw a card", and is sacrificed at the beginning of the next end step', warp: 'it is exiled at the beginning of the next end step, and may be cast from exile on a later turn' };
  S3.alts = (l, c, p, zone) => { if (s3Offer(c)) l = [...l, ...S3.offers(c, p)]; if (zone !== 'hand') return l; for (const kw of ['blitz', 'warp']) { const w = s3KwW(c, kw); if (w) l = [...l, { mana: w.co.mana || '', kind: kw, co: w.co, words: w.words, label: s3Cap(kw).slice(0, -1) + ' — ' + w.words + ': ' + s3What[kw] }]; } return l; };
  // what else a card may be cast for, in its menu
  S3.casts = f => {
    const { x, zone, p } = f, c = x.base || x.card, out = []; if (zone === 'battlefield' && !x.faceDown && [...S3.st('openH'), ...S3.st('openT')].some(e => e.x === x)) return [['👁 Look at the revealed ' + (S3.st('openT').some(e => e.x === x) ? 'cards on top of the libraries' : 'hands'), 'look', null]]; if (x.faceDown || !['hand', 'command', 'graveyard'].includes(zone)) return out; let w;
    const own = zone !== 'graveyard', from = kw => !own && trigLines(c).some(l => rx('^you may cast (?:this card|~) from your graveyard using its ' + kw + ' ability\\.?$').test(l));
    if ((own ? s3KwW(c, 'bestow') : from('bestow') && s3KwAny(c, 'bestow')) && (w = s3KwAny(c, 'bestow'))) out.push(['Cast with bestow — ' + w.words + ': as an Aura on a creature', 'bestow', w]);
    for (const kw of ['blitz', 'warp']) if (from(kw) && (w = s3KwAny(c, kw))) out.push(['Cast from your graveyard with ' + kw + ' — ' + w.words, kw, w]);
    if (!own && (w = s3KwW(c, 'escape')) && !escapeOf(c)) out.push(['Cast with escape — ' + w.words, 'escape', w]);
    if (own && (w = kwText(c).match(rx('(?:^|\\n)Emerge from artifact ((?:\\{[^}]+\\})+)')))) out.push(['Cast with emerge ' + w[1] + ': sacrifice an artifact, and pay less by its mana value', 'emerge', { co: { mana: w[1] } }]);
    if (!own && rx('\\bLand\\b').test(c.type || '') && hasKwLine(c, 'mayhem') && x.discT === turnKey()) out.push(['▶ Play this land from your graveyard (mayhem: it was discarded this turn)', 'land', null]);
    return out;
  };
  S3.castGo = (i, f) => { const q = S3.casts(f)[i]; if (!q) return null; if (q[1] === 'look') return S3.look1(f.x); if (q[1] === 'land') return playCard(f); if (q[1] === 'emerge') return playCard(f, { alt: q[2].co.mana, kw: 'emerge', s3em: 1 }); const opt = { alt: q[2].co.mana || '{0}', kw: q[1] }; return q[1] === 'bestow' ? castView(f, 'bestow', opt) : playCard(f, opt); };
  // the abilities a keyword with words gives a card
  const s3AbOf = (co, more) => ({ zone: 'battlefield', kind: 'equip', cost: co, sorcery: true, effect: 'Attach ~ to target creature you control.', ...more });
  const s3Or = w => { const m = w.match(rx('^(.+?) or (.+)$')), l = m ? [m[1], rx('^pay |^\\{').test(m[1]) && rx('^\\{').test(m[2]) && rx('^pay ').test(m[1]) ? 'Pay ' + m[2] : m[2]] : [w]; const a = l.map(s3Co); return a.every(Boolean) ? l.map((t, i) => [s3Cap(t).slice(0, -1), a[i]]) : null; };
  const s3KwLine = memo(l0 => {
    const l = String(l0).trim(); let m, w;
    if ((m = l.match(rx('^Equip—(.+?)\\.?(?: Activate only (once each turn)\\.)?$'))) && (w = s3Or(m[1].replace(rx('\\bthis Equipment\\b'), 'this permanent')))) return w.map(([t, co]) => s3AbOf(co, { label: 'Equip — ' + t, ...(m[2] ? { only: m[2] } : {}) }));
    if ((m = l.match(rx('^Equip ((?:\\{[^}]+\\})+) or ((?:\\{[^}]+\\})+)$')))) return [s3AbOf({ mana: m[2], other: [] }, { label: 'Equip ' + m[2] })];
    if ((m = l.match(rx('^Equip (creature token|[A-Z][a-z]+(?:, [A-Z][a-z]+)*,? or [A-Z][a-z]+) ((?:\\{[^}]+\\})+)$')))) return [s3AbOf({ mana: m[2], other: [] }, { label: 'Equip ' + m[1] + ' ' + m[2], effect: 'Attach ~ to target ' + m[1] + ' you control.' })];
    if ((m = l.match(rx('^Reconfigure—(.+?)\\.?$'))) && (w = s3Or(m[1]))) return w.flatMap(([t, co]) => [s3AbOf(co, { effect: 'Attach ~ to another target creature you control.', label: 'Reconfigure — ' + t + ': attach it to a creature (while attached it is not a creature)' }), s3AbOf(co, { kind: 'act', only: '', effect: 'Unattach ~.', label: 'Reconfigure — ' + t + ': unattach it (it is a creature again)' })]);
    if ((m = l.match(rx('^Cycling—(.+?)\\.?$'))) && (w = s3Co(m[1]))) return [{ zone: 'hand', kind: 'cycling', cost: w, sorcery: false, effect: 'Draw a card.', label: 'Cycling — ' + m[1] + ': discard this and draw a card' }];
    if ((m = l.match(rx('^Eternalize—(.+?)\\.?$'))) && (w = s3Co(m[1]))) return [{ zone: 'graveyard', kind: 'eternalize', cost: { mana: w.mana, other: [] }, s3co: w, sorcery: true, effect: '', label: 'Eternalize — ' + m[1] + ': exile this from your graveyard and create a token copy that is a 4/4 black Zombie' }];
    return null;
  });
  S3.kwAbs = card => memoize(card, 's3kwa', () => trigLines(card).flatMap(l => s3KwLine(l) || []));
  // echo and unearth paid with words are lines of their own
  S3.kwLines = l => { let m; if ((m = l.match(rx('^Echo—(.+?)\\.?$')))) return 'At the beginning of your upkeep, if its echo is still due, sacrifice ~ unless you ' + m[1][0].toLowerCase() + m[1].slice(1) + '.'; if ((m = l.match(rx('^Unearth—(.+?)\\.?$')))) return kwExpand('unearth {0}', [], null)[0].replace('{0}', () => m[1]); return l; };
  // is a line of this kind carried out?
  EXP.s3Kw = line => { const l = String(line).trim(); if (s3KwLine(l) || S3.noGame(l)) return true; let m; if ((m = l.match(rx('^(?:Blitz|Warp|Bestow|Escape|Madness|Squad|Kicker)—(.+?)\\.?$')))) return !!s3Co(m[1]); if ((m = l.match(rx('^Ward—(.+?)\\.?$')))) return !!gateCostOf(m[1]); return false; };
  // added to the price of a spell once it is known how it is cast; pays: what is paid together with the mana
  S3.castMore = async (p, c, cost, cf, o) => {
    const { opt, pays, x, bot } = o, X = newX({ p, src: x, srcUid: x.uid, name: c.name, x: 0, tg: [] }, { T: [] }); let note = '', w; const b = x.base || c;
    if (opt && (opt.kw === 'blitz' || opt.kw === 'warp') && !cf.alt) cf.alt = opt.kw;
    if (!bot && (w = s3KwW(b, 'squad'))) {                    // "Squad—{1}, Discard a card.": as often as it can be paid
      const times = k => ({ ...w.co, mana: '', life: (w.co.life || 0) * k, parts: (w.co.parts || []).map(q => ({ ...q, n: q.n * k })) }), e = parseCost(w.co.mana || ''), can = k => extraCostOK(times(k), x, p) && G.players[p].life >= (w.co.life || 0) * k && !!planPayment(p, { ...cost, colored: [...cost.colored, ...Array(k).fill(e.colored).flat()], generic: cost.generic + k * e.generic }); let most = 0; while (most < 20 && can(most + 1)) most++;
      const k = most ? Math.max(0, Math.min(most, await ask.number(X, p, c.name + ': pay the squad cost (' + w.words + ') how many times? When it enters, you create a token copy of it for each time', 0, most, 0) || 0)) : 0, co = times(k), got = k ? await extraCostChoose(co, x, p, false, c.name) : null;
      if (got) { for (let i = 0; i < k; i++) { cost.colored.push(...e.colored); cost.generic += e.generic; } cf.squad = k; note += ' + squad ×' + k; pays.push(() => { if (co.life) G.players[p].life -= co.life; const said = extraCostPay(got, x, p); log(G.players[p].name + ' pays the squad cost: ' + said, 't'); }); }
    }
    if (String(x.view || '').startsWith('spl|')) for (const s of x.s3spc || []) {      // what is spliced onto it is paid for as well
      const e = parseCost(s.co.mana || ''), got = (s.co.parts || []).length ? await extraCostChoose(s.co, x, p, false, s.n + ' (splice)') : []; if (!got || (s.co.life && G.players[p].life < s.co.life)) return null; cost.colored.push(...e.colored); cost.generic += e.generic; note += ' + ' + (s.co.mana || 'the splice cost') + ' (' + s.n + ' spliced onto it)'; if (got.length || s.co.life) pays.push(() => { if (s.co.life) G.players[p].life -= s.co.life; const said = got.length ? extraCostPay(got, x, p) : ''; log(G.players[p].name + ' pays for splicing ' + s.n + (said ? ': ' + said : ''), 't'); });
    }
    delete x.s3spc;
    { const so = trigLines(b).map(l => l.match(rx('^spend only mana produced by (creatures|basic lands) to cast this spell'))).find(Boolean); if (so) cost.s3src = rx('^cre').test(so[1]) ? 'creature' : 'basic'; }
    if (s3Offer(b) && !(o.altSel && o.altSel.kind === 'offer') && !(opt && (opt.now || opt.free)) && !(p === G.active && rx('^main').test(phase()) && !stackItems().length)) { S3.offOff = 1; const fl = hasFlash(c, p); S3.offOff = 0; if (!fl) { if (!bot) toast(c.name + ' can be cast now only for its offering cost', 3400); return null; } }
    if (opt && opt.s3em) {                                     // emerge from artifact: sacrifice an artifact, its mana value comes off the cost
      const l = G.players[p].z.battlefield.filter(y => !y.faceDown && rx('\\bArtifact\\b').test(typeOf(y))).sort((q, r) => cmcOf(r) - cmcOf(q)), got = l.length > 1 && !bot ? await s3Pick(c.name + ': sacrifice which artifact? (emerge: its mana value comes off the cost)', l, 1, 1) : l.slice(0, 1); if (!got || !got.length) { if (!bot && !l.length) toast(c.name + " can't be cast with emerge: you have no artifact to sacrifice", 3400); return null; }
      const y = got[0], off = Math.min(cost.generic, cmcOf(y)); cost.generic -= off; note += ' − ' + off + ' (' + y.card.name + ' sacrificed)'; pays.push(() => { const f = findInst(y.uid); if (f && f.zone === 'battlefield') { watchSac(f.x, f.p); toGrave(f.x); } });
    }
    if (rx('(?:^|\\n)As an additional cost to cast this spell, choose a creature type\\.').test(b.text || '')) { const n = {}; everyone('battlefield').forEach(r => { if (isCreature(r.x)) subsIn(typeOf(r.x)).forEach(t => { n[t] = (n[t] || 0) + (r.p === p ? 1.1 : 1); }); }); const d = Object.entries(n).sort((q, r) => r[1] - q[1])[0]; x.chosen = s3Cap(String(await ask.text(X, p, 'choose a creature type', d ? d[0] : 'Human'))).slice(0, -1); log(c.name + ': the creature type chosen is ' + x.chosen, 't'); }
    return note;
  };
  // "As this Aura is turned face up, you may attach it to a creature." The creature is chosen just before
  S3.upHost = x => { const b = x.base || x.card; return !!(G && G.rules && rx('(?:^|\\n)As this Aura is turned face up, you may attach it to a creature\\.').test(b.text || '')); };
  S3.upAsk = async (x, p) => { const l = everyone('battlefield').map(r => r.x).filter(y => y.uid !== x.uid && isCreature(y)), own = G.players[p].z.battlefield.filter(y => y.uid !== x.uid && isCreature(y)).sort((a, b) => s3Wt(b) - s3Wt(a)); const got = !l.length ? [] : G.players[p].bot ? own.slice(0, 1) : await s3Pick((x.base || x.card).name + ': attach it to which creature? (Cancel: to none)', l, 1, 1); x.s3up = got && got[0] ? got[0].uid : -1; };
  S3.upAtt = (x, p) => { let u = x.s3up; delete x.s3up; if (u == null) { const l = G.players[p].z.battlefield.filter(y => y.uid !== x.uid && isCreature(y)).sort((a, b) => s3Wt(b) - s3Wt(a)); u = l[0] ? l[0].uid : -1; } const r = u >= 0 ? ref(u) : null; if (r && r.zone === 'battlefield') x.att = u; };

  /* ----- keywords the game had no rules for ----- */
  // a keyword line that has a comma in it is cut into pieces by whoever looks at it piece by piece: once the whole line is understood, so are its pieces
  const S3PART = new Set(), s3PartRx = ['^banding$', '^haunt$', '^champion an? [a-z]+(?: or [a-z]+)?$', '^splice onto (?:arcane|instant or sorcery)(?: \\{|—)', '^(?:[a-z]+) offering$', '^devour (?:artifact|land|food|creature) \\d+$', '^gift an? (?:octopus|extra turn)$', '^gift an extra turn$', '^bloodthirst x$', '^emerge from artifact \\{', '^modular—sunburst$', '^mayhem$', '^an opponent chooses one —$', '^(?:snow |legendary |nonbasic |artifact )?(?:land|island|swamp|mountain|forest|plains|desert)walk$'].map(t => rx(t));
  S3.kwPart = t => S3PART.has(t) || s3PartRx.some(r => r.test(t)) || !!s3KwLine(t);
  const s3Seen = new Set();
  S3.kwSeen = l => {
    if (!l.includes(',') || s3Seen.has(l)) return; s3Seen.add(l); if (rx('[.:]').test(l)) return; let m, ok = false;
    if (rx('^Partner with [^.]+$').test(l)) ok = true;
    else if ((m = l.match(rx('^Enchant (.+)$')))) { const q = parseSpec(m[1]); ok = !q.bad && !q.loose; }
    else if (rx('^(?:Protection|Hexproof) from [a-z ]+(?:, (?:and )?from [a-z ]+)+$|^Hexproof from [a-z]+(?:, (?:and )?[a-z]+)+$').test(l)) ok = true;
    else if ((m = l.match(rx('^Craft with (.+?) (?:\\{[^}]+\\})+$')))) ok = !!craftNeed(m[1]);
    else if (s3KwLine(l) || rx('^Devour X, where X is the number of creatures devoured this way$|^Backup \\d+(?:, backup \\d+)+$').test(l)) ok = true;
    if (ok) for (const q of l.split(rx('[,;]\\s*'))) S3PART.add(q.trim());
  };
  // lines a keyword stands for, one or several
  S3.kwText = l => {
    S3.kwSeen(l); let m; if ((m = l.match(rx('^Devour (artifact|land|creature|Food) (\\d+)$')))) return [l, 'As ~ enters, s3devour ' + m[1] + ' ' + m[2] + '.'];
    if (rx('^Devour X, where X is the number of creatures devoured this way$').test(l)) return [l, 'As ~ enters, s3devour creature X.']; if (rx('^Bloodthirst X$').test(l)) return [l, 'As ~ enters, s3bloodthirst.'];
    if ((m = l.match(rx('^Backup \\d+(?:, backup \\d+)+$')))) return l.split(rx(', ')).map(s3Cap).map(q => q.slice(0, -1));
    if ((m = l.match(rx('^When (this creature|~) enters or the creature it haunts dies, (.+)$')))) return ['When this creature enters, ' + m[2], 'When the creature it haunts dies, ' + m[2]];
    if ((m = l.match(rx('^(?:~|This creature) escapes with your choice of (.+)$')))) return ['If ~ escaped, it enters with your choice of ' + m[1]];
    if ((m = l.match(rx('^((?:When|Whenever|At) .+?), you may pay ((?:\\{[^}]+\\})+) up to (two|three|four) times\\. When you (?:do|pay this cost one or more times), choose up to that many — (• .+)$')))) return [m[1] + ', note s3pay ' + m[2] + ' ' + num1(m[3]) + ' ' + m[4].split('•').map(q => q.trim().split('. ').join(' ;; ').replace(rx('\\.$'), ';;')).filter(Boolean).join(' ¦ ')];
    if ((m = l.match(rx('^(At .+?), roll two six-sided dice\\. For each result of 1, this creature gets \\+1/\\+1 until end of turn\\. For each other result, it gains the indicated ability until end of turn\\. If you rolled doubles, .+? • 2 — menace')))) return [m[1] + ', note s3celebr.'];
    if ((m = l.match(rx('^∞ — (.+)$')))) { const q = m[1].match(rx('^((?:When|Whenever|At) [^,]+), (.+)$')); return [q ? q[1] + ', if ~ is harnessed, ' + q[2] : l]; }
    return [S3.kwLines(l)];
  };
  S3.trigMine = l => rx('^When the creature (?:it|this card) haunts dies, |^When an? [A-Za-z ]+ is championed with (?:~|this creature), ').test(l);
  // --- champion, haunt, aura swap
  V('exile', ['exile s3champion <f:.+>'], e => { const f = FILT(e.f + ' you control'); return f ? { a: 's3champ', f } : null; });
  A.s3champ = async (X, n) => {
    const me = ref(X.src), l = everyone('battlefield').filter(r => r.p === X.by && r.uid !== X.src && fit(X, n.f, r)); if (!me || me.zone !== 'battlefield') return;
    const low = l.slice().sort((a, b) => worth(a) - worth(b))[0], go = l.length && await ask.yes(X, X.by, 'exile another ' + n.f.txt.replace(rx(' you control$'), '') + ' you control? If you don\'t, ' + me.x.card.name + ' is sacrificed. (champion)', worth(low) <= worth(me) + 2);
    if (!go) { watchSac(me.x, me.p); toGrave(me.x); say(X, 'nothing is championed, so it is sacrificed'); return; }
    const r = (await ask.objs(X, X.by, l, 1, 1, 'champion which one?', 'low'))[0]; if (!r) return; me.x.oxEx = [...(me.x.oxEx || []), r.uid]; me.x.heldO = [r.uid]; moveInst(r.uid, r.x.owner, 'exile'); say(X, r.x.card.name + ' is exiled (championed) until it leaves the battlefield');
    for (const t of trigLines(me.x.card)) { const m = t.match(rx('^When an? ([A-Za-z ]+) is championed with (?:~|this creature), (.+)$')); if (m) pushAbility(me.x, X.by, m[2], { ctx: {}, kind: 'trig' }); }
  };
  V('exile', ['exile (~|it|this card) s3haunting {O}'], e => ({ a: 's3haunt', o: e.O }));
  A.s3haunt = async (X, n) => { const me = ref(X.src), t = refsOf(X, n.o).filter(r => r.zone === 'battlefield')[0]; if (!me || !t || me.zone !== 'graveyard') return; moveInst(me.uid, me.x.owner, 'exile'); const f = findInst(me.uid); if (f && f.zone === 'exile') { f.x.s3ha = t.uid; say(X, f.x.card.name + ' is exiled haunting ' + cn(t)); } };
  S3.haunted = uid => { for (const pl of G.players) for (const x of pl.z.exile.slice()) if (x.s3ha === uid) { delete x.s3ha; for (const l of trigLines(x.card)) { const m = l.match(rx('^When the creature (?:it|this card) haunts dies, (.+)$')); if (m) pushAbility(x, x.owner, m[1], { ctx: {}, kind: 'trig' }); } } };
  S3.spellDone = x => { if (!A.e4Haunt && !x.copy && hasKwLine(x.card, 'haunt')) S3.later(async () => { if ((findInst(x.uid) || {}).zone === 'graveyard') pushAbility(x, x.owner, 'Exile ~ s3haunting target creature.', { ctx: {}, kind: 'trig' }); }); };
  V('exchange', ['exchange ~ with an aura card in your hand'], () => ({ a: 's3swapA' }));
  A.s3swapA = async X => {
    const me = ref(X.src); if (!me || me.zone !== 'battlefield' || me.x.att == null || me.p !== me.x.owner) return; const host = ref(me.x.att), aura = r => rx('\\bAura\\b').test(String(r.x.card.type)) && (m => { if (!m) return false; const q = parseSpec(m[1].trim()); return !q.bad && specMatch({ ...q, ctrl: '' }, host.x, host.p, X.by, -1); })(faceText(r.x.card, false).match(rx('(?:^|\\n)Enchant ([^\\n(]+)')));
    const l = everyone('hand').filter(r => r.p === X.by && aura(r)); if (!host || !l.length) { say(X, 'there is no Aura card in hand that could be attached there'); return; }
    const r = (await ask.objs(X, X.by, l, 1, 1, 'exchange it with which Aura card from your hand?', 'high'))[0]; if (!r) return; const u = me.x.att; moveInst(me.uid, me.x.owner, 'hand'); r.x.att = u; moveInst(r.uid, X.by, 'battlefield'); const f = findInst(r.uid); if (f && f.zone === 'battlefield') f.x.att = u; say(X, r.x.card.name + ' takes its place'); checkState();
  };
  // --- devour of something else than creatures, bloodthirst X
  A.s3dev = async (X, n) => { const k = (X.tags.sacrificed || []).length, v = k * (n.n === 'x' ? k : n.n); s3Add(X.s3ent, '+1/+1', v); X.s3ent.set.devoured = k; if (k) say(X, 'it devours ' + k); };
  S3.hurtP = (t, n) => { const k = turnKey(); if (!G.s3hurt || G.s3hurt.k !== k) G.s3hurt = { k, n: {} }; G.s3hurt.n[t] = (G.s3hurt.n[t] || 0) + n; };
  const s3Hurt = p => (G.s3hurt && G.s3hurt.k === turnKey() ? opponentsOf(p).reduce((s, i) => s + (G.s3hurt.n[i] || 0), 0) : 0);
  // --- modular: when it dies its +1/+1 counters may go to an artifact creature
  V('put', ['put its \\+1/\\+1 counters on {O}'], e => ({ a: 's3modu', o: e.O }));
  A.s3modu = async (X, n) => { const k = ((X.c.lk && X.c.lk.ctr) || {})['+1/+1'] || 0, t = refsOf(X, n.o).filter(r => r.zone === 'battlefield')[0]; if (k > 0 && t) await doit(X, { a: 'ctr', o: n.o, k: [{ kind: '+1/+1', n: k }] }); };
  // --- landwalk of other kinds
  const s3WalkRx = rx('(?:^|[,;] )(snow |legendary |nonbasic |artifact )?(land|island|swamp|mountain|forest|plains|desert)walk(?=,|$)', 'g');
  S3.walk = (a, ap, bp) => { for (const l of linesOf(a)) { if (l.length > 90 || !l.toLowerCase().includes('walk') || rx('[.:]').test(l)) continue; for (const m of l.matchAll(s3WalkRx)) { const w = (m[1] || '').trim().toLowerCase(), t = m[2].toLowerCase(); if (!w && t !== 'desert') continue; const hit = G.players[bp].z.battlefield.find(y => !y.faceDown && (ty => rx('\\bLand\\b').test(ty) && (t === 'land' || rx('\\b' + t + '\\b').test(ty)) && (w === 'nonbasic' ? !rx('\\bBasic\\b').test(ty) : !w || rx('\\b' + w + '\\b').test(ty)))(typeOf(y))); if (hit) return a.card.name + ' has ' + m[0].replace(rx('^[,;] '), '').toLowerCase() + ' and ' + G.players[bp].name + ' controls ' + hit.card.name + ": it can't be blocked (rule 702.14)"; } } return ''; };
  // --- offering: cast it at any time by sacrificing a permanent of that kind and paying the difference between the mana costs
  const s3Offer = c => { const m = kwText(c).match(rx('(?:^|\\n)([A-Z][a-z]+) offering *(?=\\n|$)')); return m ? m[1] : ''; };
  const s3Diff = (a, b) => { const x = parseCost(a), y = parseCost(b), left = x.colored.slice(); let g = y.generic; for (const c of y.colored) { const i = left.findIndex(d => String(d) === String(c)); if (i >= 0) left.splice(i, 1); else g++; } g = Math.max(0, x.generic - g); return (g || !left.length ? '{' + g + '}' : '') + left.map(d => (Array.isArray(d) ? '{' + d.join('/') + '}' : rx('^\\{').test(d) ? d : '{' + d + '}')).join(''); };
  S3.offers = (c, p) => { const w = s3Offer(c); if (!w) return []; const art = rx('^artifact$').test(w); return G.players[p].z.battlefield.filter(y => !y.faceDown && (art ? rx('\\bArtifact\\b').test(typeOf(y)) : isSub(y, w))).map(y => { const mc = String((y.card.token || y.token ? '' : (y.base || y.card).mana) || '').split(' // ')[0], mana = s3Diff(String(c.mana || ''), mc); return { mana, kind: 'offer', co: { mana, other: [], parts: [{ k: 's3c', v: 'one', uid: y.uid, n: 1, t: 'sacrifice ' + y.card.name }] }, words: 'sacrifice ' + y.card.name + ' and pay ' + mana, label: w + ' offering: sacrifice ' + y.card.name + ' and pay ' + mana + ' (at any time you could cast an instant)' }; }); };
  S3.offerFlash = (c, p) => !S3.offOff && !!G && !!G.players[p] && !G.players[p].bot && !!s3Offer(c) && S3.offers(c, p).some(o => !!planPayment(p, parseCost(o.mana)));
  // --- splice: the text of a card in your hand is added to the spell, which is cast as a card with both texts (view 'spl|…')
  const s3Spl = (c, arc) => { const m = kwText(c).match(rx('(?:^|\\n)Splice onto (Arcane|instant or sorcery)(?: ((?:\\{[^}]+\\})+)|—([^\\n]+))')); if (!m || (rx('^arcane$').test(m[1]) && !arc)) return null; const co = m[2] ? { mana: m[2], other: [] } : s3Co(m[3]); return co ? { co, w: m[2] || m[3] } : null; };
  S3.splices = f => { const c = f.x.card, ty = String(c.type || '').split(' // ')[0]; if (f.x.view || f.x.faceDown || !rx('\\b(?:Instant|Sorcery)\\b').test(ty)) return []; const arc = rx('\\bArcane\\b').test(ty); return G.players[f.p].z.hand.filter(y => y.uid !== f.x.uid).map(y => ({ y, s: s3Spl(y.card, arc) })).filter(q => q.s); };
  S3.splice = async f => {      // which cards are spliced onto it (rule 702.47): revealed, and paid for with the spell
    const l = S3.splices(f); if (!l.length || G.players[f.p].bot) return null; const got = await s3Pick(f.x.card.name + ': splice which cards from your hand onto it? Their text is added and they stay in your hand (' + l.map(q => q.y.card.name + ' ' + q.s.w).join(', ') + '). Cancel: none', l.map(q => q.y), 1, l.length); if (!got || !got.length) return null;
    const me = f.x.card.name.split(' // ')[0], t = got.map(y => faceText(y.card, false).replace(rx('\\([^)]*\\)', 'g'), '').split('\n').filter(q => q.trim() && !rx('^Splice onto ').test(q)).join('\n').split(y.card.name.split(' // ')[0]).join(me)); f.x.s3spc = l.filter(q => got.includes(q.y)).map(q => ({ co: q.s.co, n: q.y.card.name })); return 'spl|' + t.join('\n');
  };
  S3.splView = (base, v) => { const t = v.slice(4); return { ...base, id: base.id + '~spl' + strHash(t), text: faceText(base, false) + '\n' + t, band: base.id }; };
  // --- an opponent chooses the mode
  const S3OPP = new Map();
  V('note', ['note s3opp <n:\\d+>'], e => { const l = S3OPP.get(+e.n); return l ? { a: 's3opm', l } : null; });
  A.s3opm = async (X, n) => { const l = opponentsOf(X.by).filter(alive); if (!l.length) return; const o = l.length > 1 ? await ask.player(X, X.by, 'which opponent chooses?', l) : l[0]; X.thatP = o; const good = n.l.map((q, i) => i), i = await ask.option(X, o, 'choose one for ' + nm(X.by), n.l.map(q => q.t), good[good.length - 1]), q = n.l[i] || n.l[0]; say(X, nm(o) + ' chooses: ' + q.t); for (const s of q.l) { await doit(X, s); if (X.stop) break; } };
  S3.oppSpell = (card, st) => memoize(card, 's3opp', () => {
    const ls = trigLines(card), i = ls.findIndex(l => rx('^An opponent chooses one —$').test(l)); if (i < 0) return null; const ms = []; for (let j = i + 1; j < ls.length && rx('^•').test(ls[j]); j++) ms.push(ls[j].replace(rx('^•\\s*'), ''));
    const l = ms.map(t => { const r = parse(s3Cap(t.replace(rx('\\btarget creatures that player controls'), 'creatures that player controls'))); return r.l && !r.T.length ? { t, l: r.l } : null; }); if (!l.length || !l.every(Boolean)) return null; const k = strHash(ms.join('|')), n = typeof k === 'number' ? Math.abs(k) : [...String(k)].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) % 1e9, 7); S3OPP.set(n, l);
    const pre = [...st.pre.filter(q => !rx('^An opponent chooses one —$').test(q)), 'Note s3opp ' + n + '.']; return { ...st, pre, modes: null, pick: null, s3m: ms };
  });
  // --- crafting with more than a word can say
  const s3Mat = (x, p) => [...G.players[p].z.battlefield.filter(y => y.uid !== x.uid && !y.faceDown), ...G.players[p].z.graveyard], s3Ty = y => ((findInst(y.uid) || {}).zone === 'battlefield' ? typeOf(y) : String(y.card.type || '').split(' // ')[0]);
  S3.craftNeed = w0 => {
    const w = String(w0).trim().toLowerCase(); let m;
    if (w === 'two that share a card type') return { n: 2, more: false, s3: 'share' }; if (w === 'one or more') return { n: 1, more: true, s3: 'any' };
    if ((m = w.match(rx('^([a-z]+) or more nonlands with activated abilities$')))) return { n: num1(m[1]), more: true, s3: 'act' }; if ((m = w.match(rx('^([a-z]+) or more red instant and/or sorcery cards$')))) return { n: num1(m[1]), more: true, s3: 'redis' };
    if (rx('^an? [a-z]+(?:, an? [a-z]+)*,? and an? [a-z]+$').test(w)) { const l = w.split(rx(',? and |, ')).map(q => s3Cap(q.replace(rx('^an? '), '')).slice(0, -1)); return { n: l.length, more: false, s3: 'each', l }; }
    return null;
  };
  const s3Each = (l, ys) => { const go = (i, used) => i === l.length || ys.some((y, j) => !used.has(j) && isSub(y, l[i]) && go(i + 1, new Set([...used, j]))); return go(0, new Set()); };
  const s3CTypes = y => (s3Ty(y).split('—')[0].match(rx('\\b(?:Artifact|Battle|Creature|Enchantment|Instant|Kindred|Land|Planeswalker|Sorcery)\\b', 'g')) || []);
  S3.craftPool = (x, p, need) => s3Mat(x, p).filter(y => (need.s3 === 'any' || need.s3 === 'share' ? s3CTypes(y).length > 0 : need.s3 === 'act' ? !rx('\\bLand\\b').test(s3Ty(y)) && (abilitiesOf(y.card).length > 0 || manaAbilities(y.card).length > 0) : need.s3 === 'redis' ? (findInst(y.uid) || {}).zone === 'graveyard' && rx('\\b(?:Instant|Sorcery)\\b').test(s3Ty(y)) && colorsOf(y.card).has('R') : need.l.some(w => isSub(y, w))));
  const s3CraftOK = (need, ys) => ys.length >= need.n && (need.more || ys.length === need.n) && (need.s3 === 'share' ? s3CTypes(ys[0]).some(t => s3CTypes(ys[1]).includes(t)) : need.s3 === 'each' ? s3Each(need.l, ys) : true);
  S3.craftPick = async (x, p, need, what, bot) => {      // null: no way to pay
    const pool = S3.craftPool(x, p, need), cheap = pool.slice().sort((a, b) => ((findInst(a.uid) || {}).zone === 'graveyard' ? 0 : 1) - ((findInst(b.uid) || {}).zone === 'graveyard' ? 0 : 1) || cmcOf(a) - cmcOf(b)); let dflt = null;
    if (need.s3 === 'share') { for (let i = 0; i < cheap.length && !dflt; i++) for (let j = i + 1; j < cheap.length; j++) if (s3CraftOK(need, [cheap[i], cheap[j]])) { dflt = [cheap[i], cheap[j]]; break; } }
    else if (need.s3 === 'each') { const pick = (i, used) => { if (i === need.l.length) return []; for (const y of cheap) if (!used.includes(y) && isSub(y, need.l[i])) { const r = pick(i + 1, [...used, y]); if (r) return [y, ...r]; } return null; }; dflt = pick(0, []); }
    else if (cheap.length >= need.n) dflt = cheap.slice(0, need.n);
    if (!dflt) { if (!bot) toast(x.card.name + ': you need ' + what + ' among your permanents and the cards in your graveyard to craft it', 3400); return null; } if (bot || (pool.length === need.n && !need.more)) return dflt;
    const got = await s3Pick(x.card.name + ': craft with ' + what + ' — choose from your permanents and your graveyard', pool, need.n, need.more ? pool.length : need.n); if (!got) return null; if (!s3CraftOK(need, got)) { toast('Those are not ' + what, 3200); return null; } return got;
  };
  // --- banding (rule 702.22): attackers with banding, and up to one without, attack as a band; a blocker of one blocks them all; whoever has a creature with
  //     banding in the fight says how the damage dealt to that side is divided
  const s3Band = (x, p) => !x.faceDown && (kws(x, p).has('banding') || linesOf(x).some(l => l.length < 90 && !rx('[.:"]').test(l) && l.toLowerCase().split(rx('[,;]\\s*')).includes('banding')));
  const s3BandKey = () => turnKey() + '/' + (G.batk || '') + '/' + (G.cbtX || '');
  S3.bandWait = () => {      // the attack is declared: does its player form bands? true = a question is open and the step waits
    const at = attackers(); if (G.s3bk === s3BandKey()) return false; for (const a of at) delete a.x.s3band; G.s3bk = s3BandKey(); const p = G.active, grp = a => a.x.atkP + '|' + (a.x.atkPW == null ? '' : a.x.atkPW); if (G.players[p].bot || !at.some(a => s3Band(a.x, a.p) && at.some(b => b !== a && grp(b) === grp(a)))) return false;
    const g = s3Busy(); (async () => { try { const X = newX({ p, src: at[0].x, srcUid: at[0].x.uid, name: 'Banding', x: 0, tg: [] }, { T: [] }); let id = 1; for (const k of [...new Set(at.map(grp))]) for (;;) {
      const l = at.filter(a => grp(a) === k && a.x.s3band == null).map(a => ref(a.x.uid)).filter(Boolean); if (l.length < 2 || !l.some(r => s3Band(r.x, r.p))) break;
      const got = await ask.objs(X, p, l, 0, l.length, 'attack as a band? Choose any number of attackers with banding and up to one without. A creature that blocks one of them blocks them all, and you say how it deals its damage among them.', 'low', s => !s.length || (s.length > 1 && s.filter(r => !s3Band(r.x, r.p)).length <= 1)); if (got.length < 2) break; for (const r of got) r.x.s3band = id; id++; log(got.map(r => r.x.card.name).join(', ') + ' attack as a band', 't'); } } finally { s3Idle(g); nextPhase(); } })(); return true; };
  S3.bandBlocks = d => { const at = attackers().filter(a => a.x.s3band != null && (d == null || a.x.atkP === d)); for (const a of at) for (const b of blockersOf(a.x.uid)) for (const o of at) if (o.x !== a.x && o.x.s3band === a.x.s3band && !blocksOf(b.x).includes(o.x.uid)) b.x.blkX = [...(b.x.blkX || []), o.x.uid]; };
  // who divides whose damage: { s: the source, by: the player who says so, to: among which creatures }
  const s3BandSplit = () => { const at = attackers(), out = []; for (const a of at) { const bl = blockersOf(a.x.uid); if (bl.length > 1 && (bl.some(b => s3Band(b.x, b.p)) || S3.st('deform').some(e => e.p === a.x.atkP))) out.push({ s: a, by: bl[0].p, to: bl }); } const seen = new Set(); for (const a of at) for (const b of blockersOf(a.x.uid)) { if (seen.has(b.x.uid)) continue; seen.add(b.x.uid); const to = blocksOf(b.x).map(u => at.find(q => q.x.uid === u)).filter(Boolean); if (to.length > 1 && to.some(q => s3Band(q.x, q.p))) out.push({ s: b, by: a.p, to }); } return out; };
  S3.bandAsks = () => (G.rules ? s3BandSplit().filter(q => !G.players[q.by].bot && strikeOf(q.s.x, q.s.p) > 0) : []);
  S3.bandAsk = async () => { G.s3bd = {}; for (const q of S3.bandAsks()) { const X = newX({ p: q.by, src: q.s.x, srcUid: q.s.x.uid, name: 'Banding', x: 0, tg: [] }, { T: [] }); let left = strikeOf(q.s.x, q.s.p); const o = {}; for (const [i, t] of q.to.entries()) { if (left <= 0) break; const v = i === q.to.length - 1 ? left : await ask.number(X, q.by, 'how much of the ' + strikeOf(q.s.x, q.s.p) + ' damage from ' + q.s.x.card.name + ' is dealt to ' + t.x.card.name + ' (' + pt(t.x, t.p).join('/') + ')? ' + (q.to.length - i > 1 ? 'The rest goes to ' + q.to.slice(i + 1).map(w => w.x.card.name).join(', ') + '.' : ''), 0, left, i ? 0 : left); if (v > 0) o[t.x.uid] = v; left -= v; } G.s3bd[q.s.x.uid] = o; } };
  const s3BandDmg = ev => { for (const q of s3BandSplit()) { const mine = ev.filter(e => e.s.x.uid === q.s.x.uid), n = mine.reduce((s, e) => s + e.n, 0); if (!n) continue; const to = q.to.map(t => findInst(t.x.uid)).filter(f => f && f.zone === 'battlefield'); if (!to.length) continue; const plan = (G.s3bd || {})[q.s.x.uid], tough = f => pt(f.x, f.p)[1] - (f.x.dmg || 0); for (const e of mine) ev.splice(ev.indexOf(e), 1);
    const sum = plan ? to.reduce((s, f) => s + (plan[f.x.uid] || 0), 0) : 0; if (plan && sum === n) { for (const f of to) if (plan[f.x.uid]) ev.push({ s: q.s, to: { x: f.x, p: f.p }, n: plan[f.x.uid] }); continue; }
    const f = to.slice().sort((a, b) => (plan ? (plan[b.x.uid] || 0) - (plan[a.x.uid] || 0) : 0) || (tough(b) > n) - (tough(a) > n) || cmcOf(a.x) - cmcOf(b.x))[0]; ev.push({ s: q.s, to: { x: f.x, p: f.p }, n }); } };
  S3.bandTakes = uid => s3BandSplit().some(q => q.s.x.uid === uid);
  S3.bandEnd = () => { delete G.s3bd; for (const pl of G.players) for (const x of pl.z.battlefield) delete x.s3band; };

  /* ----- the rest: untap steps, revealed hands, mana, who has to attack whom, blocks, and single cards ----- */
  Z(['players skip their untap steps', 'each player skips their untap step'], () => ({ k: 'skipU' }));
  Z('<x:each player chooses artifact, creature, or land during their untap step\\. that player can untap only .*?permanents.* this step>', () => ({ k: 's3mx' }));
  Z("each land with an activated ability that isn't a mana ability doesn't untap during its controller's untap step", () => ({ k: 'tsabo' }));
  let s3Mx = null;      // Storage Matrix: what would untap waits for the answer
  S3.noUntap = (x, p, go) => {
    const e = S3.st('skipU')[0]; if (e) { if (G.s3skU !== turnKey()) { G.s3skU = turnKey(); s3Say(e, nm(p) + ' skips the untap step'); } return true; }
    const m = S3.st('s3mx')[0]; if (!m) return false; const k = turnKey();
    if (!s3Mx || s3Mx.k !== k || s3Mx.g !== G) { const j = s3Mx = { k, g: G, l: [] }; S3.later(async () => {
      const T = ['Artifact', 'Creature', 'Land'], is = (y, t) => rx('\\b' + t + '\\b').test(typeOf(y)), n = T.map(t => j.l.filter(q => is(q.x, t)).length), i = await ask.option(stX(m, { p }), p, m.x.card.name + ': untap only permanents of which type this step?', T.map((t, q) => t.toLowerCase() + ' (' + n[q] + ' tapped)'), n.indexOf(Math.max(...n)));
      s3Say(m, nm(p) + ' untaps only ' + T[i].toLowerCase() + 's'); const l = j.l; s3Mx = null; S3.mxOn = 1; try { for (const q of l) if (is(q.x, T[i]) && onBF(ref(q.x.uid))) q.go(); } finally { S3.mxOn = 0; } G.seq++; }); }
    s3Mx.l.push({ x, go }); return true; };
  S3.stays = (x, p) => { if (!rx('\\bLand\\b').test(typeOf(x))) return ''; const e = S3.st('tsabo')[0]; return e && abilitiesOf(cardNow(x)).some(a => a.zone === 'battlefield') ? e.x.card.name : ''; };
  // --- hands and library tops everybody sees
  Z(['players play with their hands revealed'], () => ({ k: 'openH', w: 'all' })); Z('your opponents play with their hands revealed', () => ({ k: 'openH', w: 'opp' })); Z('play with your hand revealed', () => ({ k: 'openH', w: 'you' })); Z('players play with the top card of their libraries revealed', () => ({ k: 'openT' }));
  const s3Open = (e, p) => (e.s.k === 'openT' || e.s.w === 'all' || (e.s.w === 'opp') === (e.p !== p));
  S3.openHand = p => { const e = S3.st('openH').find(e => s3Open(e, p)); return e ? e.x.card.name : ''; };
  S3.openTop = p => { const e = S3.st('openT')[0]; return e && G.players[p].z.library[0] ? e.x.card.name : ''; };
  S3.look1 = async x => { const l = []; G.players.forEach((pl, i) => { if (pl.lost) return; if (S3.st('openH').some(e => e.x === x && s3Open(e, i))) for (const y of pl.z.hand) l.push([pl.name + "'s hand", y]); if (S3.st('openT').some(e => e.x === x) && pl.z.library[0]) l.push(['top of ' + pl.name + "'s library", pl.z.library[0]]); }); if (!l.length) return toast('There is nothing to see', 2400); await pickOption(x.card.name + ': what everybody can see', l.map(([w, y]) => '<span data-prev="' + esc(y.card.id) + '">' + esc(y.card.name) + ' (' + esc(w) + ')</span>')); };
  // --- the first card drawn each turn is shown
  Z('<x:reveal the first card you draw (?:each turn|on each of your turns)\\. whenever you reveal .+>', (e, s) => { const m = s.match(rx('^reveal the first card you draw (each turn|on each of your turns)\\. (.+)$')), l = []; if (!m) return null; for (const q of m[2].split(rx('(?<=\\.) (?=whenever you reveal )'))) { const w = q.match(rx('^whenever you reveal an? (basic land|nonland|land|creature) card this way, (.+?)\\.?$')); if (!w || !effReads(s3Cap(w[2]))) return null; l.push({ w: w[1].toLowerCase(), t: s3Cap(w[2]) }); } return l.length ? { k: 'rev1', own: rx('^on').test(m[1]) ? 1 : 0, l } : null; });
  Z('the chosen player reveals each card they draw', () => ({ k: 'revC' }));
  S3.drew = (p, xs, first) => {
    if (!xs.length) return; for (const e of S3.st('revC')) if (e.x.chosenP === p) for (const x of xs) s3Say(e, nm(p) + ' reveals ' + x.card.name);
    if (first) for (const e of S3.st('rev1')) { if (e.p !== p || (e.s.own && G.active !== p)) continue; const x = xs[0], ty = String(x.card.type || '').split(' // ')[0], land = rx('\\bLand\\b').test(ty); s3Say(e, nm(p) + ' reveals ' + x.card.name + ' (the first card drawn this turn)'); for (const q of e.s.l) if (q.w === 'land' ? land : q.w === 'nonland' ? !land : q.w === 'basic land' ? land && rx('\\bBasic\\b').test(ty) : rx('\\bCreature\\b').test(ty)) pushAbility(e.x, p, q.t, { ctx: {}, kind: 'trig' }); } };
  // --- counters that stay on it wherever it goes
  Z("counters remain on ~ as it moves to any zone other than a player's hand or library", () => ({ k: 'keepC' }));
  S3.keepC = (x, z) => z !== 'hand' && z !== 'library' && String(x.card.text || '').includes('Counters remain on ') && Object.values(x.counters || {}).some(v => v > 0);
  S3.putC = (uid, was, z) => { const f = findInst(uid); if (!f || f.zone !== z) return; const now = z === 'battlefield' ? f.x.counters || {} : {}; f.x.counters = { ...now }; for (const k in was) if (was[k] > (f.x.counters[k] || 0)) f.x.counters[k] = z === 'battlefield' ? was[k] + (f.x.counters[k] || 0) : was[k]; G.seq++; };
  // --- mana
  const s3MC = { w: 'W', u: 'U', b: 'B', r: 'R', g: 'G' };
  Z('<x:if tapped for mana, plains produce .+ instead of any other type>', (e, s) => { const map = {}; for (const m of s.matchAll(rx('(Plains|Islands|Swamps|Mountains|Forests) produce \\{([wubrg])\\}', 'g'))) map[m[1].toLowerCase().replace(rx('(?<!plain)s$'), '')] = s3MC[m[2].toLowerCase()]; return Object.keys(map).length > 3 ? { k: 'landMana', map } : null; });
  S3.mana = (x, l) => {
    if (S3.only && !(S3.only === 'creature' ? isCreature(x) : rx('\\bBasic\\b').test(typeOf(x)) && rx('\\bLand\\b').test(typeOf(x)))) return [];
    if (l.some(a => a.s3circ)) l = l.map(a => (a.s3circ ? { ...a, opts: S3.circle(x) } : a));
    const e = G && G.rules && rx('\\bLand\\b').test(typeOf(x)) ? S3.st('landMana') : []; for (const q of e) { const ty = typeOf(x), to = Object.keys(q.s.map).filter(t => rx('\\b' + t + '\\b').test(ty)).map(t => q.s.map[t]); if (to.length) l = l.map(a => ({ ...a, opts: [...new Set(a.opts.flatMap(o => to.map(c => o.replace(rx('.', 'g'), c))))] })); } return l; };
  // "circle two of the colors below" (Cryptic Spires): chosen the first time the land comes into play, among the colours of its owner's commander
  Z('as you create your deck, circle two of the colors below', () => ({ k: 'circ' }));
  const s3Ident = p => { const l = [...cmdrIdentity(p)].filter(c => MANA.includes(c) && c !== 'C'); return l.length >= 2 ? l : [...l, ...['W', 'U', 'B', 'R', 'G'].filter(c => !l.includes(c))]; };
  S3.circle = x => (x.s3circ && x.s3circ.length === 2 ? x.s3circ : s3Ident(x.owner).slice(0, 2));
  S3.circleAsk = x => { if (x.s3circ || !String(x.card.text || '').includes('circle two of the colors below')) return; const p = x.owner, id = s3Ident(p), nmC = { W: 'white', U: 'blue', B: 'black', R: 'red', G: 'green' }; x.s3circ = id.slice(0, 2); if (id.length < 3) return; S3.later(async () => { const X = newX({ p, src: x, srcUid: x.uid, name: x.card.name, x: 0, tg: [] }, { T: [] }), pr = []; for (let i = 0; i < id.length; i++) for (let j = i + 1; j < id.length; j++) pr.push([id[i], id[j]]); const i = await ask.option(X, p, 'which two colors are circled on it (as you made your deck)?', pr.map(q => q.map(c => nmC[c]).join(' and ')), 0); x.s3circ = pr[i] || pr[0]; log(x.card.name + ': ' + x.s3circ.map(c => nmC[c]).join(' and ') + ' are circled', 't'); }); };
  Z('spend only mana produced by (creatures|basic lands) to cast this spell', () => ({ k: 'srcOnly' })); Z('you can spend mana of any type to cast creature spells', () => ({ k: 'anyMana' }));
  S3.only = null;
  S3.pay = (f, p, cost) => {
    if (S3.free) return f(p, { ...cost, colored: [], generic: 0 }); if (cost.type && rx('\\bCreature\\b').test(cost.type) && S3.st('anyMana').some(e => e.p === p)) cost = { ...cost, colored: cost.colored.map(c => (c.phy ? c : ['W', 'U', 'B', 'R', 'G', 'C'])) };
    if (!cost.s3src) return f(p, cost); const pl = G.players[p], was = pl.pool, wr = pl.rpool; pl.pool = null; pl.rpool = null; S3.only = cost.s3src; let v = null; try { v = f(p, cost); } finally { S3.only = null; pl.pool = was; pl.rpool = wr; } if (v) { v.pool = { ...v.pool }; for (const c in was || {}) v.pool[c] = (v.pool[c] || 0) + was[c]; v.rpool = wr || []; } return v; };
  // --- turns, foretelling, boasting, damage that stays
  Z('players can cast spells and activate abilities only during their own turns', () => ({ k: 'ownT' })); S3.ownT = p => { if (p === G.active) return ''; const e = S3.st('ownT')[0]; return e ? e.x.card.name + ' says spells can be cast and abilities activated only during your own turn' : ''; };
  Z('<x:the first card you foretell each turn costs .0. to foretell>', () => ({ k: 'fore0' })); S3.fore = p => { const e = S3.st('fore0').find(e => e.p === p); return e && G.players[p].s3Fore !== turnKey() ? e.x.card.name : ''; };
  Z('creatures you control can boast twice during each of your turns rather than once', () => ({ k: 'boast2' })); const s3Bo = ab => rx('\\bif this creature attacked this turn\\b').test(ab.only || '') && rx('\\bonce each turn\\b').test(ab.only || '');
  S3.boastOK = (ab, x, q) => s3Bo(ab) && q === G.active && x.attackedT === turnKey() && S3.st('boast2').some(e => e.p === q) && ((x.s3bst || {}).k !== turnKey() || x.s3bst.n < 2); S3.boasted = (ab, x) => { if (s3Bo(ab)) x.s3bst = { k: turnKey(), n: ((x.s3bst || {}).k === turnKey() ? x.s3bst.n : 0) + 1 }; };
  Z("damage isn't removed from (~|this creature) during cleanup steps", () => ({ k: 'keepD' })); S3.scars = () => S3.st('keepD').filter(e => e.x.dmg > 0).map(e => [e.x, e.x.dmg]);
  // --- crewing with toughness
  Z(['(~|this creature) crews vehicles using its toughness rather than its power'], () => ({ k: 'crewT' })); Z(['(~|this creature) saddles mounts and crews vehicles using its toughness rather than its power'], () => ({ k: 'crewT', sad: 1 }));
  S3.crewers = (p, sad) => S3.st('crewT').filter(e => e.p === p && (!sad || e.s.sad) && !e.x.tapped).map(e => ({ x: e.x, d: pt(e.x, p)[1] - pt(e.x, p)[0], was: e.x.bonT }));
  // --- who has to attack, and whom
  Z('if a creature you control attacks, (~|this creature) also attacks if able', () => ({ k: 'atkAlso', w: 'mine' })); Z('if a creature an opponent controls attacks, all creatures that opponent controls attack if able', () => ({ k: 'atkAlso', w: 'opp' })); Z('if a creature with a magnet counter on it attacks, all creatures with magnet counters on them attack if able', () => ({ k: 'atkAlso', w: 'web' })); Z('if (~|this creature) attacks, all creatures you control attack if able', () => ({ k: 'atkAlso', w: 'bey' }));
  Z("all creatures attack enchanted creature's controller each combat if able", () => ({ k: 'atkTo', w: 'host' })); Z('<x:(?:~|this creature) attacks an opponent with the most life among your opponents each combat if able unless you control a creature named .+>', (e, s) => ({ k: 'atkTo', w: 'most', nm: s.match(rx(' named ([^,~]+)'))[1].trim() }));
  Z(['each player may attack only the nearest opponent in the (last chosen|chosen) direction and planeswalkers controlled by that opponent'], () => ({ k: 'atkDir' }));
  const s3Toward = (e, x, p) => { if (e.s.w === 'host') { const h = e.x.att != null ? findInst(e.x.att) : null; return h && h.zone === 'battlefield' && h.p !== p && alive(h.p) ? [h.p] : []; } if (e.x !== x || G.players[p].z.battlefield.some(y => !y.faceDown && isCreature(y) && y.card.name.toLowerCase().startsWith(e.s.nm.toLowerCase()))) return []; const o = opponentsOf(p).filter(alive), top = Math.max(...o.map(i => G.players[i].life)); return o.filter(i => G.players[i].life === top); };
  S3.mustAtk = (x, p) => {
    if (phase() !== 'attack' || p !== G.active) return null; for (const e of S3.st('atkTo')) if (s3Toward(e, x, p).length) return e;
    const l = S3.st('atkAlso'); if (!l.length) return null; const at = attackers().filter(a => a.x !== x); for (const e of l) { const w = e.s.w; if (w === 'mine' ? e.x === x && at.length : w === 'opp' ? e.p !== p && at.length : w === 'web' ? (x.counters || {}).magnet > 0 && at.some(a => (a.x.counters || {}).magnet > 0) : e.p === p && at.some(a => a.x === e.x)) return e; } return null; };
  S3.notAtk = (x, p, def, can) => {
    if (S3.st('def').some(e => e.x === x)) return x.card.name + ' has defender';
    for (const e of S3.st('atkDir')) { const d = String(e.x.chosenMode || e.x.chosenAny || e.x.chosen || '').toLowerCase(), N = G.players.length; if (d !== 'left' && d !== 'right') continue; let near = null; for (let i = 1; i < N && near == null; i++) { const q = (p + (d === 'left' ? i : N - i)) % N; if (alive(q)) near = q; } if (near != null && def !== near) return e.x.card.name + ': only the nearest opponent to the ' + d + ' (' + nm(near) + ') can be attacked'; }
    for (const e of S3.st('atkTo')) { const l = s3Toward(e, x, p); if (l.length && !l.includes(def) && l.some(i => !can(i))) return e.x.card.name + ': ' + x.card.name + ' has to attack ' + l.map(nm).join(' or ') + ' if able'; } return ''; };
  // --- blocks that are asked for
  Z('all walls able to block (~|this creature) do so', () => ({ k: 'lure', f: 'Wall' })); Z('all creatures with flying able to block (~|this creature) do so', () => ({ k: 'lure', f: 'flying' })); Z('all creatures able to block (~|this creature) or enchanted creature do so', () => ({ k: 'lure', all: 1 }));
  S3.lure = a => S3.st('lure').some(e => e.s.all && (e.x === a || (e.x.att != null && e.x.att === a.uid)));
  const s3Lured = (b, d, a) => S3.st('lure').some(e => !e.s.all && e.x === a.x && (e.s.f === 'Wall' ? isSub(b, 'Wall') : kws(b, d).has('flying'))) && isCreature(b) && !b.tapped && !cantBlock(b, d, a.x, a.p);
  S3.lureMiss = only => { if (!S3.st('lure').some(e => !e.s.all)) return ''; for (const a of attackers()) { const d = a.x.atkP, pl = G.players[d]; if (!pl || pl.bot || pl.lost || (only != null && d !== only)) continue; const b = pl.z.battlefield.find(b => s3Lured(b, d, a) && !blocksOf(b).includes(a.x.uid) && (blocksOf(b).length < blockCap(b, d) || !blocksOf(b).some(u => { const o = attackers().find(q => q.x.uid === u); return o && s3Lured(b, d, o); }))); if (b) return b.card.name + ' has to block ' + a.x.card.name + ' if able'; } return ''; };
  S3.lureBots = () => { if (!S3.st('lure').some(e => !e.s.all)) return; for (const a of attackers()) { const d = a.x.atkP, pl = G.players[d]; if (!pl || !pl.bot || pl.lost) continue; for (const b of pl.z.battlefield) if (b.blk == null && s3Lured(b, d, a)) { b.blk = a.x.uid; log(b.card.name + ' blocks ' + a.x.card.name + ' (it has to)', 't'); } } };
  Z("<x:rather than the attacking player, you assign the combat damage of each creature attacking you\\. you can divide that creature's combat damage as you choose among any of the creatures blocking it>", () => ({ k: 'deform' }));
  // --- control
  Z('the monarch controls enchanted creature', () => ({ k: 'monC' }));
  S3.monarchs = () => { const l = S3.st('monC'); if (!l.length && !G.s3mon) return; G.s3mon = l.length ? 1 : 0; const held = new Map(); if (G.monarch != null && alive(G.monarch)) for (const e of l) if (e.x.att != null) held.set(e.x.att, e); G.players.forEach((pl, i) => { for (const x of pl.z.battlefield.slice()) { const e = held.get(x.uid); if (e) { if (i !== G.monarch) { if (x.s3cw == null) x.s3cw = i; s3Say(e, nm(G.monarch) + ' is the monarch and controls ' + x.card.name); moveInst(x.uid, G.monarch, 'battlefield'); } } else if (x.s3cw != null) { const b = x.s3cw; delete x.s3cw; if (b !== i && alive(b)) { log(x.card.name + ' goes back to ' + nm(b), 't'); moveInst(x.uid, b, 'battlefield'); } } } }); };
  // --- Infinity Stones
  V('harness', ['harness (~|this artifact)'], () => ({ a: 's3harn' })); A.s3harn = async X => { const r = ref(X.src); if (r && r.zone === 'battlefield' && !r.x.s3harn) { r.x.s3harn = 1; G.seq++; say(X, 'it is harnessed: its ∞ ability is active'); } };
  // --- "you may pay {1} up to three times. When you do, choose up to that many —"
  V('note', ['note s3pay <x:.+>'], (e, s) => { const m = s.match(rx('^note s3pay (\\S+) (\\d) (.+)$')); if (!m) return null; const l = m[3].split('¦').map(q => s3Cap(q.trim().split(' ;; ').join('. ').split(';;').join('.').replace(rx('^[a-z ]+ — ', 'i'), ''))).filter(q => q.length > 2); return l.length > 1 && l.every(effReads) ? { a: 's3pay', c: m[1].toUpperCase(), n: +m[2], l } : null; });
  A.s3pay = async (X, n) => {
    const p = X.by, cost = k => parseCost(n.c.repeat(k)); let hi = 0; while (hi < n.n && planPayment(p, cost(hi + 1))) hi++; if (!hi) { say(X, nm(p) + " can't pay " + n.c); return; } const k = await ask.number(X, p, 'pay ' + n.c + ' how many times? You then choose up to that many of its modes.', 0, hi, hi); if (!(k > 0)) return; const plan = planPayment(p, cost(k)); if (!plan) return; log(nm(p) + ' pays ' + n.c + (k > 1 ? ' ' + k + ' times' : '') + ' (' + (applyPlan(p, plan) || 'mana from the pool') + ')', 't');
    const l = n.l.map((t, i) => i), got = []; for (let i = 0; i < k && l.length; i++) { const L = [...l.map(j => n.l[j].split('~').join(X.c.name || 'it')), 'no more'], v = await ask.option(X, p, 'choose up to ' + k + ' (' + (i + 1) + ')', L, 0); if (v >= l.length) break; got.push(l.splice(v, 1)[0]); } const src = X.c.src || (ref(X.src) || {}).x; if (got.length && src) pushAbility(src, p, got.sort((a, b) => a - b).map(j => n.l[j]).join(' '), { ctx: {}, kind: 'trig' }); };
  // a die rolled by one of the game's own steps: the rows of the table under it look at that number
  { const eng0 = A.eng; let rolled = null; S3.rolled = r => { rolled = r; }; A.eng = async (X, n) => { rolled = null; const me = n.prog && n.prog.steps.some(s => s.op === 'exile') ? ref(X.src) : null, tg = me && me.zone === 'battlefield' && rx('\\bexiled with\\b').test(me.x.card.text || '') ? (X.c.tg || []).filter(t => t && t.uid && (ref(t.uid) || {}).zone !== 'exile').map(t => t.uid) : []; const r = await eng0.call(A, X, n); if (tg.length) { const l = tg.filter(u => (ref(u) || {}).zone === 'exile' && !(me.x.oxEx || []).includes(u)); if (l.length) me.x.oxEx = [...(me.x.oxEx || []), ...l]; } if (rolled != null && n.prog && n.prog.steps.some(s => s.op === 'roll')) { X.roll = rolled; if (!X.rolls || !X.rolls.length) X.rolls = [rolled]; } rolled = null; return r; }; }
  // "…enters with your choice of a +1/+1 counter or a flying counter on it"
  V('put', 'put your choice of <x:an? [^,]+ counter(?:,? (?:or )?an? [^,]+ counter)+> on ~', e => ({ a: 's3ctrc', l: e.x.split(rx(',? or an? |, an? ')).map(q => q.replace(rx('^an? '), '').replace(rx(' counter$'), '').trim()) }));
  A.s3ctrc = async (X, n) => { const l = n.l.slice(); for (let j = 0; j < (n.n || 1) && l.length; j++) { const i = await ask.option(X, X.by, 'which counter?', l.map(k => 'a ' + k + ' counter'), 0), k = l.splice(l[i] ? i : 0, 1)[0]; if (X.s3ent) { s3Add(X.s3ent, k, 1); continue; } for (const q of parse('Put a ' + k + ' counter on ~.').l || []) await doit(X, q); } };
  // --- Celebr-8000
  const S3CEL = { 2: 'menace', 3: 'vigilance', 4: 'lifelink', 5: 'flying', 6: 'indestructible' }; V('note', 'note s3celebr', () => ({ a: 's3cel' })); A.s3cel = async X => { const r = S3.roll(X.by, 2, 6), one = async t => { for (const q of parse(t).l || []) await doit(X, q); }; say(X, nm(X.by) + ' rolls ' + r.join(' and ')); for (const v of r) await one(v === 1 ? '~ gets +1/+1 until end of turn.' : '~ gains ' + S3CEL[v] + ' until end of turn.'); if (r[0] === r[1]) await one('~ gains double strike until end of turn.'); };
  // --- cycling that turns up another card (Unpredictable Cyclone), learning with the Phoenix, villainous choices
  A.s3cyc = async X => { const t = S3.top, c = t && findInst(t.src), ty = q => new Set((String(q.type || '').split(' // ')[0].split('—')[0].match(rx('\\b(?:Artifact|Battle|Creature|Enchantment|Instant|Kindred|Tribal|Land|Planeswalker|Sorcery)\\b', 'g')) || [])); if (!c) return; const w = ty(c.x.card), p = X.by, out = []; let hit = null; while (G.players[p].z.library.length && !hit) { const x = G.players[p].z.library[0]; moveInst(x.uid, x.owner, 'exile'); out.push(x.uid); if ([...ty(x.card)].some(q => w.has(q))) hit = x; if (out.length > 300) break; }
    say(X, 'exiles ' + out.length + ' card' + (out.length === 1 ? '' : 's') + (hit ? ', the last of them ' + hit.card.name : '')); if (hit) { mention(X, [hit.uid]); for (const q of (s3Txt('You may cast that card without paying its mana cost.') || { l: [] }).l) await doit(X, q); } const rest = out.filter(u => (findInst(u) || {}).zone === 'exile'); shuffle(rest); for (const u of rest) moveInst(u, p, 'library', 'bottom'); };
  S3.cycNow = e => { const t = S3.top; if (!t || t.kind === 'trig' || !rx('^draw a card\\.?$').test(String(t.text || ''))) return false; const f = findInst(t.src); return !!f && f.x.uid !== e.x.uid && f.x.s3cyd === turnKey() && !rx('\\bLand\\b').test(String(f.x.card.type || '').split(' // ')[0]); };
  Z(['<x:as long as this card is in your graveyard, if you would learn, you may instead return this card to the battlefield>'], () => ({ k: 'learn' }));
  S3.learn = async p => { const x = G.players[p].z.graveyard.find(y => String(y.card.text || '').includes('if you would learn, you may instead return this card')); if (!x) return false; const X = newX({ p, src: x, srcUid: x.uid, name: x.card.name, x: 0, tg: [] }, { T: [] }); if (!(await ask.yes(X, p, 'return it from your graveyard to the battlefield instead of learning?', true))) return false; log(nm(p) + ' returns ' + x.card.name + ' instead of learning', 't'); moveInst(x.uid, p, 'battlefield'); return true; };
  Z('if an opponent would face a villainous choice, they face that choice an additional time', () => ({ k: 'vil2' }));
  S3.villain = async (X, n) => { const l = S3.st('vil2'); await A[n.a](X, { ...n, s3tw: 1 }); if (!l.length) return; const w = X.thatP, ps = (await resolveSeats(X, n.p)).filter(p => alive(p)); for (const p of ps) for (const e of l) if (e.p !== p && !X.stop) { s3Say(e, nm(p) + ' faces the villainous choice once more'); X.thatP = p; await A[n.a](X, { ...n, p: { p: 'that' }, s3tw: 1 }); } X.thatP = w; };
  // --- noted as cards are exiled (Bell Borca)
  Z("note the mana value of each card as it's put into exile", () => ({ k: 'bb' })); S3.exiled = x => { if (x.token) return; for (const e of S3.st('bb')) { const k = turnKey(), n = cmcOf(x); if (!e.x.s3bb || e.x.s3bb.k !== k) e.x.s3bb = { k, n: 0 }; if (n > e.x.s3bb.n) { e.x.s3bb.n = n; G.seq++; } } };
  // --- lines about drafting, and choices made where they are paid or turned up
  const s3Draft = rx("^reveal this card as you draft it\\b|^draft this card face up\\b|^each player passes the last card from each booster pack to a player who drafted a card named |^this creature attacks a player you noted for cards named .+ each combat if able|^as an additional cost to cast this spell, choose a creature type\\.?$|^as this aura is turned face up, you may attach it to a creature\\.?$");
  S3.noGame = l => s3Draft.test(l);
  S3.hold = x => (x.s3Hold ? x.card.name + " can't be played until your next turn" : '');
  S3.bbP = x => ((x.s3bb || {}).k === turnKey() ? x.s3bb.n : 0);
  Z('<x:as long as this creature has an? [a-z]+ counter on it, prevent all combat damage it would deal and it has defender>', (e, s) => { const a = s3Dmg('prevent all combat damage that would be dealt by ~'), c = COND(s.match(rx('^as long as (.+?), '))[1]); return a && c ? { k: 'many', l: [{ ...a, if: [c] }, { k: 'def', if: [c] }] } : null; });
  Z('<x:if damage dealt to a planeswalker you control of .+ would result in all loyalty counters on .+ being removed, instead all but one of .+ removed>', () => ({ k: 'pwFloor' }));
  A.s3bloat = async X => { const r = ref(X.src), k = Math.min(X.n, r ? (r.x.counters || {})['+1/+1'] || 0 : 0); if (!(k > 0)) return; r.x.counters['+1/+1'] -= k; if (!r.x.counters['+1/+1']) delete r.x.counters['+1/+1']; G.seq++; say(X, k + ' +1/+1 counter' + (k > 1 ? 's come' : ' comes') + ' off it'); for (const q of parse('Each player gets ' + k + ' rad counters.').l || []) await doit(X, q); };

// "This creature can't block. If damage would be dealt to it, …": the older reader carries out one sentence, this one the other
EXP.stMix = (line, card) => {
  const l = line.split(rx('(?<=\\.)\\s+')); if (l.length < 2 || rx('"').test(line)) return null; const out = [];
  for (const [i, s] of l.entries()) { if (i && rx('\\b(?:this way|instead|(?:that|those) (?:damage|much|many|creatures?|players?|cards?|tokens?|counters?|spells?)|do so|do|does|doing so)\\b').test(s)) return null; if (staticRead0(s, card)) continue; const r = lineSt(s) || lineSt(s.split(card.name.split(' // ')[0]).join('~')); if (!r) return null; out.push(...(r.k === 'many' ? r.l : [r])); }
  return out.length ? { k: 'many', l: out } : null;
};

// "• Khans — At the beginning of …": read when the card lets its controller choose Khans as it enters and the ability behind the name is read
EXP.s3Mode = (line, card) => {
  const m = line.match(rx("^•\\s*([A-Z][A-Za-z' ]+?) — (.+)$")); if (!m || !rx('(?:^|\\n)As [^\\n]*\\benters, choose [^\\n]*\\b' + m[1] + '\\b').test(String(card.text || ''))) return false; const r = m[2];
  if (isTrigLine(r)) { const e = trigEffectOf(r); return trigWatched(r) && !!(effReads(e) || parse(s3Cap(e)).l); }
  return staticRead(r, card) || (cardGrants({ ...card, id: card.id + '~m' + strHash(r), text: r }).status.get(r) === 'ok');
};
