
/* ---------- s2: what lines on cards do to costs, what they allow and what they forbid ----------
   S2.line(sentence) reads such a line. Kinds: cost (a spell, an ability or a keyword cost is cheaper or dearer), alt (another way to pay), addl (something
   more has to be paid), may (a card may be played from somewhere), flash, cant / must / only (what is forbidden or required), as (as though …). */
const S2 = { R: [] };                                          // S2.R: [head regex, reader] tried in order on a whole line
{
  const cp = o => JSON.parse(JSON.stringify(o));
  const ORDN = { first: 1, second: 2, third: 3 };
  // the spells or cards a few words mean: FILT, and the wordings it does not know
  const OWNF = [[" (?:that have|that has|with) a cycling ability()", 'cyc'], [' with enchant creature()', 'encCr'], [' with even mana values?()', 'even'], [' with odd mana values?()', 'odd'], [' with landwalk abilities()', 'walk'], [" that (?:don't|doesn't) have a name()", 'noname'], [' with abilities()', 'abil'], [' that share a color with the spell most recently cast this turn()', 'lastCol'], [' with power or toughness (\\d+) or less', 'ptOr']].map(([w, k]) => [rx('^(.+?)' + w + '( .+)?$'), k]);
  const F2 = S2.F = memo(t0 => {
    let t = t0.trim().replace(rx('\\s+', 'g'), ' '), m, adv = 0, pip = 0, f = null, a, b;
    for (const [re, k] of OWNF) if ((m = t.match(re))) { a = F2(m[1] + (m[3] || '')); if (!a) return null; f = cp(a); f.own = [...(f.own || []), { k, n: +m[2] || 0 }]; f.txt = t0; return f; }
    t = t.replace(rx(' (?:that has|that have|with) an adventure$'), () => { adv = 1; return ''; }).replace(rx(' with \\{x\\} in (?:its|their) mana costs?$'), () => { pip = 1; return ''; }).replace(rx('greater than their power$'), 'greater than its power');
    if ((m = t.match(rx('^(.*?(?:spells?|cards?)) with mana value (less than or equal to|equal to) (.+)$'))) && (a = F2(m[1])) && (b = QTY(m[3])) != null) { f = cp(a); f.mods.push({ m: 'cmp', st: 'mv', op: m[2][0] === 'l' ? '<=' : '==', n: b }); f.txt = t0; return f; }
    if ((m = t.match(rx('^(non[a-z]+) or ([a-z]+) (spells?|cards?)$')))) { a = F2(m[1] + ' ' + m[3]); b = F2(m[2] + ' ' + m[3]); if (a && b && !a.mods.length && !b.mods.length) { f = cp(a); f.h.alts.push(...cp(b.h.alts)); } } else f = FILT(t);
    if (!f) return null; f = cp(f); if (pip) f.mods.push({ m: 'pip', v: 'X' }); if (adv) f.adv = 1;
    for (const q of f.mods) if (q.m === 'nameOf' && q.o && q.o.q === 'choose') q.o = { q: 'all', f: q.o.f };      // "with the same name as a nontoken permanent": as any of them
    for (const q of f.mods) if (q.m === 'cmp' && q.n && q.n.q === 'stat' && q.n.o && q.n.o.q === 'it') q.n.o = { q: 'each' };
    f.txt = t0; return f;
  });
  const P2 = t => { const p = PP(t.trim()); return !p ? null : p.p === 'one' ? { p: p.opp ? 'opps' : 'all' } : p; };
  // "that target …": players and objects
  const T2 = S2.T = memo(t0 => {
    const t = t0.trim().replace(rx('^one or more (.+?)s( you control| your opponents control|)$'), 'a $1$2'); let m, o, p;
    if ((m = t.match(rx('^(you|enchanted player|that player|a player|an opponent) or (.+)$')))) { const a = T2(m[1]), b = T2(m[2]); return a && b ? { l: [...a.l, ...b.l] } : null; }
    if ((m = t.match(rx('^(.+) whose controller has (.+)$')))) { const a = T2(m[1]), c = COND('that player has ' + m[2]) || COND('an opponent has ' + m[2]); return a && c && a.l.length === 1 && a.l[0].o ? { l: [{ ...a.l[0], cc: c }] } : null; }
    if (rx('^(?:you|enchanted player|that player|an? player|an? opponent|an opponent of yours|your opponents)$').test(t) && (p = P2(t))) return { l: [{ p }] };
    if ((o = NP(t)) && (o.q === 'self' || o.q === 'host' || o.f)) return { l: [{ o }] };
    return null;
  });
  // where a spell is cast from: '' = anywhere
  const FROM = { 'your graveyard': 'graveyard', graveyards: 'graveyard', 'a graveyard': 'graveyard', 'their graveyard': 'graveyard', 'their graveyards': 'graveyard', exile: 'exile', 'your hand': 'hand', 'their hand': 'hand', 'their hands': 'hand', 'the top of your library': 'library', 'your library': 'library', 'the command zone': 'command', 'among cards exiled with ~': 'exile' };
  const from2 = S2.from = t => { const l = t.toLowerCase().trim(); if (rx('^anywhere other than (?:your|their) hands?$').test(l)) return 'command|graveyard|exile|library'; const out = l.split(rx(',? (?:or|and/or|and) (?:from )?|, (?:from )?')).map(q => FROM[q.trim()]); return out.every(Boolean) ? out.join('|') : null; };
  const FR = '(?:anywhere other than (?:your|their) hands?|(?:(?:your|their|a) )?(?:graveyards?|hands?|exile|the top of your library|library|the command zone|the top of your library)(?:(?:,? (?:or|and) (?:from )?)(?:(?:your|their|a) )?(?:graveyards?|hands?|exile|the top of your library|library|the command zone))*)';
  const WHO = "you cast but don't own|you cast|your opponents cast|an opponent casts|each opponent casts|enchanted player casts|that player casts|a player casts|each player casts|the chosen player casts|players cast";
  // "The first creature spell you cast each turn", "Spells your opponents cast that target a Merfolk you control", "Each spell you cast that's a Demon, Horror, or Nightmare"
  const subj = S2.subj = memo(t0 => {
    let t = t0.trim(), m, bad = 0; const n = {};
    t = t.replace(rx('^(?:each|all|every|an?) (?=.*\\bspells?\\b)'), '');
    if ((m = t.match(rx('^the (first|second|third) (.+)$')))) { n.nth = ORDN[m[1].toLowerCase()]; t = m[2]; }
    t = t.replace(rx(' (each turn|(?:during )?each of (?:your|their) turns)(?= that | with |$)'), (_, w) => { n.per = 1; if (rx('of').test(w)) n.yt = 1; return ''; });
    if (!!n.nth !== !!n.per) return null;
    t = t.replace(rx(' during your turn(?= that | with |$)'), () => { n.myT = 1; return ''; });
    if (rx('^your commander$').test(t)) return { ...n, who: { p: 'you' }, cmdr: 1 };
    t = t.replace(rx(' that targets? (.+)$'), (_, w) => { const g = T2(w); if (g) n.tgt = g; else bad = 1; return ''; });
    t = t.replace(rx(' from (' + FR + ')(?= with | that |$)'), (_, w) => { const g = from2(w); if (g) n.from = g; else bad = 1; return ''; });
    if (bad) return null;
    if ((m = t.match(rx('^(.*?\\bspells?|spells?) you control(?: (.+))?$')))) { n.who = { p: 'you' }; t = m[1] + (m[2] ? ' ' + m[2] : ''); }
    else if ((m = t.match(rx('^(.*?\\bspells?|spells?)( (?:with|of|that) .+?)??(?: that)? (' + WHO + ')(?: (.+))?$')))) {
      const w = m[3].toLowerCase(); if (w === "you cast but don't own") n.notown = 1;
      n.who = P2(w.replace(rx(' casts?\\b.*$| control$'), '')); if (!n.who) return null; t = m[1] + (m[2] || '') + (m[4] ? ' ' + m[4] : '');
    }
    if ((m = t.match(rx("^(.*?)\\bspells? that(?:'s| is| are)( an?)? (.+)$")))) t = (m[1] + ' ' + m[3] + ' spells').trim();
    t = t.replace(rx('\\bspell\\b'), 'spells').trim(); if (!rx('\\bspells\\b').test(t)) return null;
    if ((m = t.match(rx('^spells with the chosen name$')))) { n.f = F2(t); return n; }
    if (t.toLowerCase() !== 'spells') { n.f = F2(t); if (!n.f || n.f.z !== 'stack') return null; }
    return n;
  });
  // amounts: "for each …", "where X is …"
  const plural = w => (rx('^(?:elf|wolf|dwarf|half)$').test(w) ? w.replace(rx('f$'), 'ves') : rx('(?:s|x|ch|sh)$').test(w) ? w + 'es' : rx('[^aeiou]y$').test(w) ? w.replace(rx('y$'), 'ies') : w + 's');
  // conditions nobody could check: noted turn by turn by the page part (s2T), or counted here. S2.C: [words, reader]
  S2.C = []; const C2 = (re, fn) => S2.C.push([re, fn]), ctlN = t => F2(t) || F2(t.replace(rx('^(\\S+)'), w => plural(w)));
  CX('<x:.+>', (e, s) => { for (const [re, fn] of S2.C) { const m = s.match(rx('^(?:' + re + ')$')); if (!m) continue; const r = fn(m); if (r) return r.c ? r : { c: 's2', ...r }; } return null; });
  C2('(?:~|this [a-z]+) is attached to an? (.+)', m => { const f = ctlN(m[1]); return f && { f: 'attTo', flt: f }; });
  C2('(?:a creature is|one or more creatures are) attacking you', () => ({ f: 'atkMe' }));
  C2('(?:an?|one or more) (.+) cards? (?:was|were) put into your graveyard from anywhere this turn', m => { const f = F2(m[1] + ' cards'); return f && { f: 'gyIn', flt: f }; });
  C2('(?:one or more cards|a card) left your graveyard this turn', () => ({ f: 'gyOut' }));
  C2('a nonland permanent left the battlefield this turn or a spell was warped this turn', () => ({ f: 'void' }));
  C2('a creature left the battlefield under your control this turn', () => ({ f: 'crLeft' }));
  C2("(?:you've|you have|you) sacrificed (an?|two or more|three or more) ([a-z ]+?) this turn", m => { const f = F2(plural(m[2])) || F2(m[2]); return f && { f: 'sac', flt: f, n: rx('^two').test(m[1]) ? 2 : rx('^three').test(m[1]) ? 3 : 1 }; });
  C2("(?:you've|you have|you) committed a crime this turn", () => ({ f: 'crime' }));
  C2('(?:a player|an opponent) attacked you during their last turn', () => ({ f: 'atkLast' }));
  C2("a player's life total is less than or equal to half their starting life total", () => ({ f: 'half' }));
  C2('your life total is less than your starting life total', () => ({ f: 'below' }));
  C2('an opponent controls at least (\\w+) more ([a-z ]+?) than you(?: do)?', m => { const f = F2(m[2]), n = NUM(m[1]); return f && n != null && { f: 'moreThan', n, flt: f }; });
  C2('creatures you control have total toughness (\\w+) or greater', m => ({ f: 'totTh', n: NUM(m[1]) }));
  C2('your life total is (\\w+) or (?:less|lower)|you have (\\w+) or less life', m => ({ f: 'lifeLe', n: NUM(m[1] || m[2]) }));
  C2('there are (\\w+) or more (.+?) cards total in all graveyards', m => { const f = F2(m[2] + ' cards'), n = NUM(m[1]); return f && n != null && { c: 'cmp', a: { q: 's2', f: 'allGy', flt: f }, op: '>=', n }; });
  C2('(?:you have|there are) (\\w+) or more ((?:.+ )?)cards in your graveyard', m => { const n = NUM(m[1]), t = m[2].replace(rx('and/or'), 'and').trim(); if (n == null) return null; if (!t) return { c: 'cmp', a: { q: 'count', o: allCards('graveyard', { p: 'you' }) }, op: '>=', n }; const f = F2(t + ' cards'); return f && { c: 'cmp', a: { q: 's2', f: 'myGy', flt: f }, op: '>=', n }; });
  C2('you control (an? .+?) (and|or) (an? .+)', m => { const a = COND('you control ' + m[1]), b = COND('you control ' + m[3]); return a && b ? { c: m[2].toLowerCase(), l: [a, b] } : null; });
  const castQ = t => { let m; if ((m = t.match(rx("^(other )?(.*?) ?spells? (?:that )?(you've|you have|that player has|your opponents have|its controller has|)(?: )?cast( before it)? this turn$")))) { const f = m[2] ? F2(m[2] + ' spells') : null; if (m[2] && !f) return null; const w = m[3].toLowerCase(); return { q: 's2', f: 'cast', w: w.startsWith('you') && !w.startsWith('your') ? 'you' : w.startsWith('your') ? 'opps' : w ? 'by' : 'all', flt: f }; } return null; };
  const EACH = S2.each = memo(t0 => {
    const t = t0.trim().replace(rx('\\s+', 'g'), ' '); let m, q;
    if (rx('^target$').test(t)) return { q: 's2', f: 'tgN' };
    if (rx('^creature (?:it|that spell) targets$').test(t)) return { q: 's2', f: 'tgCr' };
    if (rx('^of the chosen colors it is$').test(t)) return { q: 's2', f: 'colCs' };
    if (rx('^card with the same name as that spell in your graveyard$').test(t)) return { q: 's2', f: 'same' };
    if (rx('^card type (?:they|it) shares? with cards exiled with (?:~|this creature|this permanent)$').test(t)) return { q: 's2', f: 'exTy' };
    if (rx("^time (?:you've|you have) cast (?:your commander|a commander) from the command zone this game$").test(t)) return { q: 's2', f: 'cmdr' };
    if (rx("^time it's been cast from the command zone this game$").test(t)) return { q: 's2', f: 'cmdr1' };
    if ((m = t.match(rx('^(.+) its controller controls$')))) { const f = FILT(plural(m[1])) || FILT(m[1]); return f ? { q: 's2', f: 'ctrlBy', flt: f } : null; }
    if ((m = t.match(rx('^(?:1 )?life (.+) this turn$')))) return QTY('the amount of life ' + m[1] + ' this turn');
    if ((m = t.match(rx("^opponent (you attacked this turn|you're attacking|who was dealt damage this turn)$")))) return { q: 's2', f: 'opp', w: rx('attacked').test(m[1]) ? 'atkT' : rx('attacking').test(m[1]) ? 'atk' : 'hurt' };
    if (rx('^creature attacking you$').test(t)) return { q: 's2', f: 'atkMe' };
    if (rx('^creature you attacked with this turn$').test(t)) return { q: 's2', f: 'atkWith' };
    if (rx('^counter among players and permanents$').test(t)) return { q: 's2', f: 'allCtr' };
    if (rx("^\\{e\\} ?you've paid or lost this turn$").test(t)) return { q: 's2', f: 'nrg' };
    if (rx('^land your opponents control that could produce \\{c\\}$').test(t)) return { q: 's2', f: 'colorless' };
    if (rx("^card you own in exile and in your graveyard that's an instant card, a sorcery card, or a card that has an adventure$").test(t)) return { q: 's2', f: 'advs', z: ['graveyard', 'exile'] };
    if ((m = castQ(t))) return m;
    if ((m = t.match(rx("^(other )?(.+?) (?:you've |)sacrificed this turn$")))) { const all = !rx("you've").test(t); if (rx('^card type among permanents$').test(m[2])) return { q: 's2', f: 'sacTy' }; const f = F2(m[2] + 's') || F2(m[2]); return f ? { q: 's2', f: 'sac', flt: f, all: all ? 1 : 0 } : null; }
    if (rx("^card you've (?:cycled or )?discarded this turn$").test(t)) return { q: 's2', f: 'disc' };
    if ((m = t.match(rx('^(.+) and each (.+)$')))) { const a = EACH(m[1]), b = EACH(m[2]); return a != null && b != null ? { q: 'add', a, b } : null; }
    if ((m = t.match(rx('^(.+? card)s? you own in exile and in your graveyard(?: that\'s (.+))?$')))) return own2(m[1], m[2]);
    const ws = t.split(' ');
    const at = ws.map((w, i) => i).slice(0, 8).filter(i => rx('^[a-z-]+$').test(ws[i]) && !rx('^(?:or|and|with|that|you|your|in|on|of|the|from|among|other|another)$').test(ws[i])), noun = i => rx('^(?:counter|card|creature|land|permanent|artifact|enchantment|planeswalker|opponent|player|spell|type|color|value|token|time|equipment|aura|instant|sorcery)$').test(ws[i]);
    for (const i of [...at.filter(noun), ...at.filter(i => !noun(i))]) { const l = ws.slice(); l[i] = plural(ws[i]); if ((q = QTY('the number of ' + l.join(' '))) != null) return q; }
    return null;
  });
  const own2 = (a, b) => { let f = F2(a.replace(rx('card$'), 'cards')); if (b) { const l = b.split(rx(', (?:or )?| or ')).map(q => F2(q.replace(rx('^an? '), '').replace(rx('card\\b'), 'cards'))); if (!l.every(Boolean)) return null; f = { any: l }; } return f ? { q: 's2', f: 'own', flt: f } : null; };
  const WX = S2.where = t0 => { const t = t0.replace(rx('^the total amount of life '), 'the amount of life '); if (rx('^the number of cards in your graveyard that are instant cards, sorcery cards, and/or have an adventure$').test(t)) return { q: 's2', f: 'advs', z: ['graveyard'] }; if (rx('^the difference$').test(t)) return { q: 's2', f: 'lifeDef' }; const m = castQ(t.replace(rx('^the number of '), '')); let k; if (rx('^the number of ').test(t) && m) return m; if ((k = t.match(rx('^the greatest number of (.+) an opponent controls$')))) { const f = FILT(k[1]); return f ? { q: 's2', f: 'maxOpp', flt: f } : null; } if (rx('^the total amount of noncombat damage dealt to your opponents this turn$').test(t)) return { q: 's2', f: 'ncd' }; if (rx('^the greatest mana value of a commander you own on the battlefield or in the command zone$').test(t)) return { q: 's2', f: 'cmdMv' }; return QTY(t); };
  // {2}{U} → { g: 2, col: ['U'] };  {X} → { x: 1 }
  const AMT = S2.amt = t => { const n = { g: 0, col: [] }; for (const k of t.match(rx('\\{[^}]+\\}', 'g')) || []) { const s = k.slice(1, -1).toUpperCase(); if (rx('^\\d+$').test(s)) n.g += +s; else if (s === 'X') n.x = 1; else if (rx('^[WUBRG]$').test(s)) n.col.push(s); else return null; } if (!n.col.length) delete n.col; return n; };
  // what stands behind "… less to cast": how often, when, and what else is said about those spells
  const TAIL = (t, n) => {
    let m, q; t = t.trim(); if (!t) return n;
    if ((m = t.match(rx('^for each (.+)$')))) { q = EACH(m[1]); return q == null ? null : { ...n, each: q }; }
    if ((m = t.match(rx('^,? ?where x is (.+)$')))) { q = WX(m[1]); return q == null || !n.x ? null : { ...n, xq: q }; }
    if (rx("^and can't be countered$").test(t)) return { ...n, nc: 1 };
    if (rx('^and can be cast as though (?:it|they) had flash$').test(t)) return { ...n, flash: 1 };
    if (rx("^unless they're mana abilities$").test(t)) return { ...n, nomana: 1 };
    if (rx('^during your turn$').test(t)) return { ...n, myT: 1 };
    if (rx('^during your end step$').test(t)) return { ...n, myT: 1, step: 'end' };
    if (rx("^except during its controller's turn$").test(t)) return { ...n, notT: 1 };
    if ((m = t.match(rx('^(?:if|as long as) (?:it|that ability) targets? (.+)$')))) { q = S2.tgIf(m[1]); return q ? { ...n, tgt: q } : null; }
    if (rx("^if it's bargained$").test(t)) return { ...n, now: 'barg' };
    if (rx("^if evidence was collected$").test(t)) return { ...n, now: 'evid' };
    if (rx('^if it has mutate$').test(t)) return { ...n, haskw: 'mutate' };
    if ((m = t.match(rx('^(?:if|as long as) (.+)$'))) && (q = COND(m[1]))) return { ...n, if: [...(n.if || []), q] };
    return null;
  };
  // "if it targets a spell or ability that targets a creature you control with power 7 or greater"
  S2.tgIf = t => { let m; if ((m = t.match(rx('^a spell or ability that targets (.+)$')))) { const a = T2(m[1]); return a ? { l: [{ st: a }] } : null; } if ((m = t.match(rx('^(an? .*?(?:spell|card)\\b.*)$')))) { const f = F2(m[1].replace(rx('^an? '), '').replace(rx('\\b(spell|card)\\b'), '$1s')); return f ? { l: [{ o: { q: 'all', f } }] } : null; } return T2(t); };
  const ONLY = "\\. this effect reduces only the amount of (?:colou?red|white|blue|black|red|green) mana you pay", FLOOR = "\\. this effect can't reduce the mana in (?:that|that ability's|those) (?:activation )?costs? to less than one mana";
  const KWAB = 'equip|cycling|ninjutsu|loyalty|power-up|exhaust|boast|outlast|crew|reconfigure|level up|embalm|eternalize|scavenge|encore|unearth|mana|max speed|channel|forecast|fortify|transmute|station|saddle|craft|bloodrush|adapt|monstrosity';
  // "Equip abilities you activate that target ~", "Activated abilities of creatures you control", "The first activated ability of an artifact you activate each turn"
  const abSubj = S2.abSubj = memo(t0 => {
    let t = t0.trim(), m, bad = 0; const n = { ab: 1 };
    if ((m = t.match(rx("^(.+?)'s ((?:[a-z -]+ )?abilit(?:y|ies))$")))) t = m[2] + ' of ' + m[1];
    if ((m = t.match(rx('^the (first|second) (.+)$')))) { n.nth = ORDN[m[1].toLowerCase()]; t = m[2]; }
    t = t.replace(rx(' that targets? (.+)$'), (_, w) => { const g = T2(w); if (g) n.tgt = g; else bad = 1; return ''; });
    t = t.replace(rx(' (each turn|during each of your turns|during your turn)$'), (_, w) => { n.per = 1; if (!rx('^each turn').test(w)) n.yt = 1; return ''; });
    if (!!n.nth !== !!n.per) return null;
    if ((m = t.match(rx('^(.+) (you activate|your opponents activate)$')))) { n.who = rx('^you ').test(m[2]) ? { p: 'you' } : { p: 'opps' }; t = m[1]; }
    if (bad || !(m = t.match(rx('^(?:(activated|' + KWAB + ') )?abilit(?:y|ies)(?: of (.+))?$')))) return null;
    if (m[1] && !rx('^activated$').test(m[1])) n.kind = m[1].toLowerCase();
    if (m[2]) { n.of = OF2(m[2]); if (!n.of) return null; }
    return n;
  });
  // whose ability it is: this permanent, the one it is on, or everything some words fit ({ f, z, oth })
  const OF2 = S2.of = memo(t0 => {
    let t = t0.trim(), m, z = 'battlefield', w = null, oth = 0;
    if (rx('^sources with the chosen name$').test(t)) return { name: 1 };
    if ((m = t.match(rx('^(.+) in (your|their) graveyards?$')))) { z = 'graveyard'; w = { p: 'you' }; t = m[1]; } else if ((m = t.match(rx('^(.+) in your hand$')))) { z = 'hand'; w = { p: 'you' }; t = m[1]; }
    if (z !== 'battlefield') { const f = t.toLowerCase() === 'cards' ? { h: { alts: [[{ k: 'card' }]] }, mods: [] } : F2(t); return f ? { f, z, w } : null; }
    if (rx('^(?:other|another) ').test(t)) { oth = 1; t = t.replace(rx('^(?:other|another) '), ''); }
    const o = NP(t); if (!o) { const f = F2(t); return f && f.z === 'battlefield' ? { f, z, oth } : null; } if (o.q === 'self' || o.q === 'host') return { o: o.q };
    return o.f && !(o.f.z && o.f.z !== 'battlefield') ? { f: o.f, z, oth: oth || o.other ? 1 : 0 } : null;
  });
  const WORDK = 'plot|unlock|dash|blitz|foretell|flashback|buyback|morph|equip|kicker|madness|escape|warp|mutate|megamorph|disguise|cloak|evoke|bestow|suspend|overload|sneak|level up|cycling|ninjutsu';
  // one sentence that says what something costs → a node, or a list of nodes when it says two things
  const cost1 = s0 => {
    let s = s0.trim().replace(rx('\\.$'), ''), m, only = 0, floor = 0, n, a;
    s = s.replace(rx(ONLY + '$'), () => { only = 1; return ''; }).replace(rx(FLOOR + '$'), () => { floor = 1; return ''; });
    if ((m = s.match(rx("^(spells .+? cost \\{\\d+\\} (?:more|less) to cast) and (abilities .+)$")))) { a = cost1(m[1]); n = cost1(m[2]); return a && n ? [].concat(a, n) : null; }
    if ((m = s.match(rx('^each spell that would cost less than (three) mana to cast costs three mana to cast$')))) return { k: 'cost', min: 3 };
    // keyword costs: "Dash costs you pay cost {2} less", "Plotting cards from your hand costs {2} less", "All morph costs cost {2} more"
    if ((m = s.match(rx('^(?:all )?(' + WORDK + ') costs?(?: (you pay|your opponents pay))? costs? ((?:\\{[^}]+\\})+) (less|more)(.*)$')))) { a = AMT(m[3]); n = a && { k: 'cost', word: m[1].toLowerCase(), who: !m[2] ? null : rx('^you ').test(m[2]) ? { p: 'you' } : { p: 'opps' }, up: m[4].toLowerCase() === 'more' ? 1 : 0, ...a }; return n ? TAIL(m[5], n) : null; }
    if ((m = s.match(rx('^(plott|foretell)ing cards from your hand costs ((?:\\{[^}]+\\})+) less( and can be done on any player\'s turn)?$')))) { a = AMT(m[2]); return a && { k: 'cost', word: m[1].toLowerCase() === 'plott' ? 'plot' : 'foretell', who: { p: 'you' }, up: 0, ...a, ...(m[3] ? { anyT: 1 } : {}) }; }
    if ((m = s.match(rx('^(.+?) costs? ((?:\\{[^}]+\\})+) (less|more) to activate(.*)$')))) {
      a = AMT(m[2]); n = abSubj(m[1]); if (!a || !n) return null; n = { k: 'cost', ...n, up: m[3].toLowerCase() === 'more' ? 1 : 0, ...a }; if (floor) n.floor = 1; if (only) n.only = 1; return TAIL(m[4], n);
    }
    if ((m = s.match(rx('^mana abilities of (?:this land|~|this permanent) cost an additional (\\d+) life to activate$')))) return { k: 'cost', ab: 1, kind: 'mana', of: { o: 'self' }, life: +m[1], up: 1, g: 0 };
    if ((m = s.match(rx('^(?:this spell|~|it) costs? ((?:\\{[^}]+\\})+) (less|more) to cast(?: this way)?(.*)$')))) {
      if (rx('for each target beyond the first$|this way').test(m[3])) return null; const way = rx('to cast this way').test(s) ? { way: 1 } : {};      // "Flashback {8}{B}. This spell costs {X} less to cast this way"
      const two = m[3].match(rx('^(.*) and ((?:\\{[^}]+\\})+) (less|more) to cast(.*)$')); a = AMT(m[1]); if (!a) return null; n = TAIL(two ? two[1] : m[3], { k: 'cost', self: 1, ...way, up: m[2].toLowerCase() === 'more' ? 1 : 0, ...a }); if (!n) return null; if (only) n.only = 1; if (!two) return n;
      const b = cost1('This spell costs ' + two[2] + ' ' + two[3] + ' to cast' + two[4]); return b ? [n].concat(b) : null;
    }
    if ((m = s.match(rx('^(?:this spell|~) costs (\\d+) life more to cast(.*)$')))) return TAIL(m[2], { k: 'cost', self: 1, up: 1, g: 0, life: +m[1] });
    if ((m = s.match(rx('^if (.+), (?:this spell|~) costs ((?:\\{[^}]+\\})+) (less|more) to cast(, where x is .+)?$')))) { a = AMT(m[2]); const c = COND(m[1]); return a && c ? TAIL(m[4] || '', { k: 'cost', self: 1, up: m[3].toLowerCase() === 'more' ? 1 : 0, ...a, if: [c] }) : null; }
    if ((m = s.match(rx("^spells with flash you cast cost ((?:\\{[^}]+\\})+) less to cast and can't be countered$")))) { n = subj('spells with flash you cast'); a = AMT(m[1]); return n && a ? { k: 'cost', ...n, up: 0, ...a, nc: 1 } : null; }
    if ((m = s.match(rx('^(.+?) costs? ((?:\\{[^}]+\\})+) (less|more) to cast(.*)$')))) { a = AMT(m[2]); n = a && subj(m[1]); if (!n) return null; n = { k: 'cost', ...n, up: m[3].toLowerCase() === 'more' ? 1 : 0, ...a }; if (only) n.only = 1; return TAIL(m[4], n); }
    return null;
  };
  S2.cost1 = memo(cost1);
  // the whole line (or one sentence of it): which reader knows it. A line about the card itself is read where the card is cast (S2.cost1), not here
  S2.line = memo(s0 => { const s = String(s0).trim().replace(rx('\\.$'), ''); for (const r of S2.R) { const n = r(s); if (n) return n; } return null; });
  S2.R.push(s => { const n = rx(' costs? ').test(s) ? S2.cost1(s) : null; return !n ? null : Array.isArray(n) ? (n.some(q => q.self) ? { k: 'cost', zone: 'self' } : { k: 'many', l: n }) : n.self ? { ...n, zone: 'self' } : n; });

  /* ----- another way to pay: "You may pay {0} rather than pay the mana cost for Zombie creature spells you cast", "You may cast Dragon spells without paying their mana costs" ----- */
  // what is paid instead: { mana } , { nrg } energy, { life: amount } , { mv: 1 } mana equal to its mana value, { co: words } anything the game knows as a price, { same: 1 } a card that shares a color with it
  const PAYS = t0 => {
    const t = t0.trim(); let m;
    if (rx('^pay \\{x\\}$').test(t)) return { mvX: 1 }; if ((m = t.match(rx('^pay ((?:\\{[^}]+\\})+)$')))) { if (rx('^(?:\\{E\\})+$').test(m[1])) return { nrg: m[1].length / 3 }; return { mana: m[1] }; }
    if ((m = t.match(rx('^pay (\\w+) \\{E\\}$')))) { const n = NUM(m[1]); return n == null ? null : { nrg: n }; }
    if (rx('^pay life equal to its mana value$').test(t)) return { lifeMv: 1 };
    if (rx('^discard a card that shares a color with that spell$').test(t)) return { same: 1 };
    if ((m = t.match(rx('^collect evidence (\\d+)$')))) return { co: t };
    return null;
  };
  const LIM = '^(?:(once each turn|once during each of your turns|once per turn), )?', lim = w => (!w ? {} : rx('your').test(w) ? { lim: 'yt' } : { lim: 't' });
  const altS = t => { let x = t.trim(); if (!rx('\\bspells?\\b').test(x)) return null; let m, xq = null; if ((m = x.match(rx('^(.+), where x is (.+)$')))) { xq = QTY(m[2]); if (xq == null && !rx("^that spell's mana value$").test(m[2])) return null; x = m[1]; } const n = S2.subj(x); return n && !n.tgt ? { ...n, ...(xq != null ? { xq } : {}) } : null; };
  S2.R.push(s => {
    let m, n, c;
    if ((m = s.match(rx(LIM + 'you may (.+?) rather than pay the mana cost for (.+)$')))) { c = PAYS(m[2]); n = altS(m[3]); return c && n && n.who ? { k: 'alt', ...n, ...lim(m[1]), ...c } : null; }
    if ((m = s.match(rx('^rather than pay the mana cost for a spell, its controller may (.+)$')))) { c = PAYS(m[1]); return c && { k: 'alt', who: { p: 'all' }, ...c }; }
    if ((m = s.match(rx(LIM + '(you|any player) may cast (.+?) without paying (?:its|their) mana costs?( and as though (?:it|they) had flash)?$')))) { if (rx('\\b(?:this|that|those|it|them|copies|copy)\\b').test(m[3])) return null; n = altS(m[3]); return n && !n.who ? { k: 'alt', ...n, who: rx('^you').test(m[2]) ? { p: 'you' } : { p: 'all' }, ...lim(m[1]), free: 1, ...(n.from ? { perm: 1 } : {}), ...(m[4] ? { flash: 1 } : {}) } : null; }
    if (rx('^the first spell each player casts during each of their turns may be cast without paying its mana cost$').test(s)) return { k: 'alt', who: { p: 'all' }, nth: 1, per: 1, yt: 1, free: 1 };
    if ((m = s.match(rx(LIM + 'you may cast (.+?) by (paying .+?) rather than paying (?:its|their) mana costs?(?:\\. if you cast a spell this way, (.+))?$')))) {
      if (rx('\\b(?:this|that|those|it|them)\\b').test(m[2])) return null; c = PAYS(m[3].replace(rx('^paying'), 'pay')); n = altS(m[2]); if (!c || !n || n.who) return null; let q = {};
      if (m[4]) { if (rx('^you may cast it as though it had flash$').test(m[4])) q = { flash: 1 }; else return null; }
      return { k: 'alt', ...n, who: { p: 'you' }, ...lim(m[1]), ...c, ...q, ...(n.from ? { perm: 1 } : {}) };
    }
    // about the card itself
    if ((m = s.match(rx('^you may pay ((?:\\{[^}]+\\})+) rather than pay (?:this spell\'s|~\'s) mana cost\\. spend only mana produced by treasures to cast it this way$')))) return { k: 'alt', self: 1, zone: 'self', mana: m[1], tre: 1 };
    if ((m = s.match(rx('^(?:if (.+), )?rather than pay (?:this spell\'s|~\'s) mana cost, you may have (.+)$')))) { c = m[1] ? COND(m[1]) : 0; if (c === null || !rx('^each other player gain \\d+ life$').test(m[2])) return null; return { k: 'alt', self: 1, zone: 'self', gain: +m[2].match(rx('\\d+'))[0], ...(c ? { if: [c] } : {}), words: 'have ' + m[2] }; }
    if ((m = s.match(rx('^if (.+), you may cast (?:this creature|this spell|~) without paying its mana cost and as though it had flash$')))) { c = COND(m[1]) || andC(m[1]); return c && { k: 'alt', self: 1, zone: 'self', free: 1, flash: 1, if: [c] }; }
    if ((m = s.match(rx('^for each \\{([WUBRG])\\} in a cost, you may pay 2 life rather than pay that mana$')))) return { k: 'phy', col: m[1].toUpperCase() };
    // keyword prices: "You may pay {0} rather than pay the equip cost of the first equip ability you activate each turn"
    if ((m = s.match(rx('^you may pay ((?:\\{[^}]+\\})+) rather than pay the (equip|power-up|cycling) cost of the first (?:equip|power-up) ability you activate (each turn|during each of your turns)$')))) return { k: 'abAlt', kind: m[2].toLowerCase(), mana: m[1], nth: 1, ...(rx('your').test(m[3]) ? { yt: 1 } : {}) };
    if ((m = s.match(rx('^you may pay ((?:\\{[^}]+\\})+) rather than pay the cycling cost of the first card you cycle each turn$')))) return { k: 'abAlt', kind: 'cycling', mana: m[1], nth: 1 };
    if ((m = s.match(rx('^you may pay ((?:\\{[^}]+\\})+) rather than pay (cycling|equip) costs$')))) return { k: 'abAlt', kind: m[2].toLowerCase(), mana: m[1] };
    if (rx("^you may remove a loyalty counter from a planeswalker you control rather than pay (?:~'s|this vehicle's|its) crew cost$").test(s)) return { k: 'abAlt', kind: 'crew', of: { o: 'self' }, loy: 1 };
    return null;
  });
  const andC = t => { for (let i = t.indexOf(' and '); i > 0; i = t.indexOf(' and ', i + 1)) { const a = COND(t.slice(0, i)), b = COND(t.slice(i + 5)); if (a && b) return { c: 'and', l: [a, b] }; } return null; };

  /* ----- something more is paid ----- */
  const COLN = { white: 'W', blue: 'U', black: 'B', red: 'R', green: 'G' };
  S2.R.push(s => {
    let m, n, a;
    if ((m = s.match(rx('^as an additional cost to cast (.+? spells), you may pay (\\d+) life\\. those spells cost ((?:\\{[^}]+\\})+) less to cast if you paid life this way\\. this effect reduces only the amount of [a-z]+ mana you pay$')))) { n = S2.subj(m[1]); a = AMT(m[3]); return n && a && { k: 'addl', ...n, who: { p: 'you' }, opt: 1, life: +m[2], less: { ...a, only: 1 } }; }
    if ((m = s.match(rx('^spells cost an additional "([^"]+)" to cast for each (white|blue|black|red|green) mana symbol in their mana costs$')))) return { k: 'addl', who: { p: 'all' }, co: m[1].toLowerCase(), pip: COLN[m[2].toLowerCase()] };
    if ((m = s.match(rx('^(activated abilities(?: of .+?)?) cost an additional "([^"]+)" to activate(?: for each (white|blue|black|red|green) mana symbol in their activation costs)?$')))) { n = S2.abSubj(m[1]); return n && { k: 'cost', ...n, up: 1, g: 0, co: m[2].toLowerCase(), ...(m[3] ? { pip: COLN[m[3].toLowerCase()] } : {}) }; }
    if ((m = s.match(rx('^as an additional cost to cast this spell, you may (sacrifice|exile|tap|remove) any number of (.+?)\\. this spell costs \\{(\\d+)\\} less to cast for each (?:[a-z -]+) (?:sacrificed|exiled|tapped|removed) this way(?: and \\{(\\d+)\\} less to cast for each (.+))?$')))) {
      n = { k: 'addl', self: 1, zone: 'self', v: m[1].toLowerCase(), g: +m[3] }; let w = m[2];
      if (n.v === 'remove') { a = w.match(rx('^(\\+1/\\+1|[a-z]+) counters from among (.+)$')); if (!a) return null; n.ctr = a[1].toLowerCase(); w = a[2]; }
      if (n.v === 'exile') { a = w.match(rx('^(.+?) from your graveyard$')); if (!a) return null; n.z = 'graveyard'; w = a[1]; }
      n.f = F2(w); if (!n.f) return null;
      if (m[4]) { const q = S2.each(m[5]); if (q == null) return null; n.more = { k: 'cost', self: 1, up: 0, g: +m[4], each: q }; }
      return n;
    }
    return null;
  });
}

/* ---------- s2: what a line lets a player do: play a card from somewhere else, at another time, or with other mana ---------- */
{
  const F2 = S2.F, sp = t => t.trim().replace(rx('\\s+', 'g'), ' ');
  const ING = { sacrificing: 'sacrifice', paying: 'pay', exiling: 'exile', removing: 'remove', discarding: 'discard', tapping: 'tap', returning: 'return' };
  const verbs = t => t.replace(rx('\\b(' + Object.keys(ING).join('|') + ')\\b', 'g'), w => ING[w]);
  const ME = '(?:~|this (?:creature|permanent|enchantment|artifact|class|land|saga|planeswalker|card))';
  const ZON = [
    ['the top of your library', () => ({ z: 'library' })],
    ['your graveyard', () => ({ z: 'graveyard' })],
    ['among cards in your graveyard that were milled this turn', () => ({ z: 'graveyard', t: 'mill' })],
    ["among cards in your graveyard you've surveilled this turn", () => ({ z: 'graveyard', t: 'surv' })],
    ['among cards in your graveyard that were put there from your library this turn', () => ({ z: 'graveyard', t: 'lib' })],
    ['among cards in your graveyard that were put there from anywhere other than the battlefield this turn', () => ({ z: 'graveyard', t: 'nbf' })],
    ['among cards in graveyards that were put there from libraries this turn', () => ({ z: 'graveyard', t: 'lib', all: 1 })],
    ['among (?:the )?cards (you own |they don\'t own )?exiled with ' + ME + '( this turn)?', m => ({ z: 'exile', held: 1, ...(m[1] ? (rx('^you').test(m[1]) ? { own: 1 } : { nown: 1 }) : {}), ...(m[2] ? { t: 'any' } : {}) })],
    ['among cards they exiled with ' + ME + ' this turn', () => ({ z: 'exile', held: 1, own: 1, t: 'any' })],
    ['among cards you own in exile with ([a-z]+) counters on them', m => ({ z: 'exile', ctr: m[1].toLowerCase(), own: 1 })],
    ['among cards you exiled that have ([a-z]+) counters on them', m => ({ z: 'exile', ctr: m[1].toLowerCase() })],
    ['among cards in exile your opponents own with ([a-z]+) counters on them', m => ({ z: 'exile', ctr: m[1].toLowerCase(), nown: 1 })],
    ['exile with an? ([a-z]+) counter on it if it was exiled by an ability you controlled', m => ({ z: 'exile', ctr: m[1].toLowerCase() })],
  ].map(([w, f]) => [rx('^(.*) from ' + w + '$'), f]);
  const landF = w => (!w ? 1 : F2(w + ' land cards') || (rx('^[A-Z][a-z]+s$').test(w) ? F2(w.slice(0, -1) + ' cards') : null));
  const castF = w0 => { const w = w0.trim().replace(rx('^an? '), '').replace(rx('\\bspell\\b'), 'spells'); if (w.toLowerCase() === 'spells') return 1; const f = F2(w); return f && f.z === 'stack' ? f : null; };
  const OBJ = t => {                                           // "lands and cast Bird spells", "a land or cast a permanent spell": what may be played
    let m, a, b;
    if (rx('^play (?:cards|a card)$').test(t)) return { land: 1, cast: 1, ...(rx('a card$').test(t) ? { one: 1 } : {}) };
    if (rx('^play a land and cast a permanent spell of each permanent type$').test(t)) { b = castF('permanent spells'); return b && { land: 1, cast: b, sep: 'type' }; }
    if ((m = t.match(rx('^play a (?:(.+) )?land (and|or) cast (an? .*\\bspell\\b.*)$')))) { a = landF(m[1]); b = castF(m[3]); return a && b ? { land: a, cast: b, one: 1, ...(m[2].toLowerCase() === 'and' ? { sep: 'kind' } : {}) } : null; }
    if ((m = t.match(rx('^play (?:(.+) )?lands and cast (.*\\bspells\\b.*)$')))) { a = landF(m[1]); b = castF(m[2]); return a && b ? { land: a, cast: b } : null; }
    if ((m = t.match(rx('^play (?:(.+) )?lands$')))) { a = landF(m[1]); return a && { land: a }; }
    if ((m = t.match(rx('^play ([A-Z][a-z]+s)$')))) { a = landF(m[1]); return a && { land: a }; }
    if ((m = t.match(rx('^cast (.*\\bspells?\\b.*)$')))) { b = castF(m[1]); return b && { cast: b, ...(rx('^an? ').test(m[1]) ? { one: 1 } : {}) }; }
    return null;
  };
  // what is said about the card afterwards
  const AFT = (s, n) => {
    let m;
    if (rx("^if you cast a spell this way,(?: you)? pay life equal to its mana value rather than pay(?:ing)? its mana cost$").test(s)) return { ...n, lifeMv: 1 };
    if (rx('^if you cast a (?:creature )?spell this way, that [a-z ]+ enters with a finality counter on it$').test(s)) return { ...n, fin: 1 };
    if (rx('^if you cast a creature spell this way, it gains haste until end of turn$').test(s)) return { ...n, haste: 1 };
    if (rx('^if you cast a creature spell this way, that creature enters with an additional \\+1/\\+1 counter on it$').test(s)) return { ...n, plus: 1 };
    if (rx('^if you cast a spell this way, that [a-z ]+ enters tapped$').test(s)) return { ...n, tap: 1 };
    if (rx('^if a spell cast this way would be put into your graveyard, exile it instead$').test(s)) return { ...n, ex: 1 };
    if (rx('^if you cast a spell this way, you may spend mana as though it were mana of any color to cast it$').test(s)) return { ...n, any: 1 };
    if ((m = s.match(rx('^if you do, it gains "(.+)"$')))) return { ...n, gain: m[1].replace(rx(', exile it and '), ', exile this card and ') };
    if (rx('^when they do, exile the top card of their library$').test(s)) return { ...n, top: 1 };
    if (rx("^you can't cast more than one spell this way each turn$").test(s)) return { ...n, limS: 1 };
    if (rx('^if you cast a spell this way, you may cast it as though it had flash$').test(s)) return { ...n, fl: 1 };
    if ((m = s.match(rx('^when you cast an equipment spell this way, it gains "(.+)"$')))) return { ...n, gain: m[1], gainEq: 1 };
    return null;
  };
  S2.R.push(s0 => {
    let s = sp(s0), m, n = { k: 'may', who: { p: 'you' } }, w;
    s = s.replace(rx('(\\bfrom .+) and you may cast them as though they had flash\\b|(\\bexiled with \\S+) and you may cast them as though they had flash\\b'), (_, a, b) => { n.fl = 1; return a || b; }).replace(rx('\\. mana of any type can be spent to cast (?:it|them|that spell|those spells)$'), () => { n.any = 1; return ''; });
    if (!rx('\\bmay (?:look at|play|cast)\\b').test(s) || rx('\\bas though (?:they had|it had) flash\\b').test(s.replace(rx('this way, you may cast it as though it had flash$'), ''))) return null;
    // about the card itself: "You may cast this card from exile"
    if ((m = s.match(rx('^you may cast (?:this card|this creature|~) from (exile|your graveyard)( .+)?$')))) {
      const z = m[1].toLowerCase() === 'exile' ? 'exile' : 'graveyard'; n = { ...n, z, zone: z, self: 1, cast: 1 }; if (!m[2]) return z === 'exile' ? n : null;
      if ((w = m[2].match(rx('^ by paying ((?:\\{[^}]+\\})+) and (.+) rather than paying its mana cost$')))) return { ...n, mana: w[1], co: verbs(w[2]) };
      if ((w = m[2].match(rx('^ if you pay \\{(\\d+)\\} more to cast it for each (.+)$')))) { const q = S2.each(w[2]); return q == null ? null : { ...n, more: { g: +w[1], q } }; }
      return null;
    }
    const ss = s.split(rx('\\. (?=(?:If|When|You)\\b)')); s = ss[0];
    if ((m = s.match(rx("^(once during each of your turns|once each turn|during each of your turns|during each player's turn), (?:you|that player) may (.+)$")))) { const l = m[1].toLowerCase(); if (rx('player').test(l)) { n.who = { p: 'act' }; n.lim = 't'; } else if (rx('^once each').test(l)) n.lim = 't'; else { n.yt = 1; if (rx('^once').test(l)) n.lim = 'yt'; } s = m[2]; }
    else if ((m = s.match(rx('^(you|each player|any player) may (.+)$')))) { if (!rx('^you').test(m[1])) n.who = { p: 'all' }; s = m[2]; } else return null;
    if ((m = s.match(rx('^look at (?:the )?cards exiled with ' + ME + ',? and (?:you|they) may (.+) from among those cards$')))) { if (n.who.p !== 'you') return null; s = m[1] + ' from among cards exiled with ~'; }
    s = s.replace(rx(',? and (?:you|they) may spend mana as though it were mana of any color to cast (?:it|them|that spell|those spells)$|,? and mana of any type can be spent to cast (?:it|them|that spell|those spells)$'), () => { n.any = 1; return ''; });
    if ((m = s.match(rx('^(.+) without paying (?:its|their) mana costs?$')))) { n.free = 1; s = m[1]; }
    else if ((m = s.match(rx('^(.+) by paying life equal to its mana value rather than paying its mana cost$')))) { n.lifeMv = 1; s = m[1]; }
    else if ((m = s.match(rx('^(.+) by (.+) in addition to (?:paying )?(?:its|their) other costs$')))) { n.co = verbs(m[2]); s = m[1]; }
    if ((m = s.match(rx('^play the top card of your library$')))) s = 'play cards from the top of your library';
    if ((m = s.match(rx('^(play|cast) cards exiled with ' + ME + '$')))) s = (rx('^play').test(m[1]) ? 'play cards' : 'cast spells') + ' from among cards exiled with ~';
    if ((m = s.match(rx("^play cards you don't own with ([a-z]+) counters on them from exile$")))) return { ...n, z: 'exile', ctr: m[1].toLowerCase(), nown: 1, land: 1, cast: 1 };
    if ((m = s.match(rx('^(cast .+) from your graveyard (with mana value .+)$')))) s = m[1] + ' ' + m[2] + ' from your graveyard';
    let z = null; for (const [re, f] of ZON) if ((m = s.match(re))) { z = f([m[0], ...m.slice(2)]); s = m[1]; break; }
    if (!z) return null; s = s.replace(rx(' from your graveyard (?=or cast )'), ' ');
    const o = OBJ(s); if (!o) return null; n = { ...n, ...z, ...o }; if (n.one && !n.lim && !n.yt) return null; if (n.yt && !n.lim && !n.sep) return null; delete n.one;
    for (const a of ss.slice(1)) { n = AFT(a, n); if (!n) return null; }
    return n;
  });
  // the card itself, from the graveyard: for its cost and more, for another cost, with one of its keywords, or with something added
  S2.R.push(s0 => {
    let s = sp(s0), m, w; const n = { k: 'may', who: { p: 'you' }, z: 'graveyard', zone: 'graveyard', self: 1, cast: 1 };
    if (!rx('^you may cast (?:this card|~) from your graveyard').test(s)) return null;
    if ((m = s.match(rx('^(.+?)\\. if you do, (?:it|this [a-z]+|~) enters with (\\w+) (\\+1/\\+1|finality) counters? on it$')))) { const c = rx('^an?$').test(m[2]) ? 1 : NUM(m[2]); if (c == null) return null; n[m[3].toLowerCase() === 'finality' ? 'fin' : 'plus'] = c; s = m[1]; }
    m = s.match(rx('^you may cast (?:this card|~) from your graveyard(.*)$')); const t = m[1].trim(); if (!t) return n;
    if (rx('^or from exile$').test(t)) return { k: 'many', l: [n, { ...n, z: 'exile', zone: 'exile' }] };
    if (rx('^, but not from anywhere else$').test(t)) return { k: 'many', l: [n, { k: 'noCast', self: 1, zone: 'self', only: 'graveyard' }] };
    if ((w = t.match(rx('^by paying ((?:\\{[^}]+\\})+) rather than paying its mana cost$')))) return { ...n, mana: w[1] };
    if ((w = t.match(rx('^by (.+) in addition to paying its other costs$')))) return { ...n, co: verbs(w[1]) };
    if ((w = t.match(rx('^using its (warp|bestow|blitz) ability$')))) return { ...n, kw: w[1].toLowerCase() };
    return null;
  });
  // "Each instant and sorcery card in your graveyard has flashback", "… cards in your graveyard have retrace", "Each Dinosaur card in your graveyard has escape"
  S2.R.push(s0 => {
    const s = sp(s0); let m, w; if (!rx(' in your graveyard ha(?:s|ve) ').test(s)) return null; const n = { k: 'may', who: { p: 'you' }, z: 'graveyard' };
    if ((m = s.match(rx("^(?:each )?(.+?) cards? in your graveyard ha(?:s|ve) flashback(?: ((?:\\{[^}]+\\})+)|\\. (?:its|the) flashback cost is equal to (?:its|that card's) mana cost)$")))) { w = castF(m[1] + ' spells'); return w && { ...n, cast: w, ex: 1, w: 'flashback', ...(m[2] ? { mana: m[2] } : {}) }; }
    if ((m = s.match(rx('^(?:each )?(.+?) cards? in your graveyard ha(?:s|ve) retrace$')))) { w = castF(m[1].replace(rx('\\bnonland '), '') + ' spells'); return w && { ...n, cast: w, co: 'discard a land card', w: 'retrace' }; }
    if ((m = s.match(rx("^each (.+?) card in your graveyard has escape\\. the escape cost is equal to the card's mana cost plus exile (\\w+) other cards from your graveyard$")))) { if (rx('^nonland$').test(m[1])) return null; w = castF(m[1] + ' spells'); const k = NUM(m[2]); return w && k != null ? { ...n, cast: w, esc: k, w: 'escape' } : null; }
    return null;
  });
  // "Spells you cast from your hand with mana value 4 or less have cascade"
  S2.R.push(s0 => {
    const s = sp(s0), m = s.match(rx('^(.+?)( from (?:exile|your hand))?( with mana value .+?)? have (convoke|improvise|cascade|storm|rebound)(, where x is .+)?$')); if (!m || !rx('\\bspells you cast$').test(m[1]) || !(m[3] || rx('^commander ').test(m[1]))) return null;
    const x = m[5] ? S2.where(m[5].replace(rx('^, where x is '), '')) : null; if (m[5] && x == null) return null; const w = castF(m[1].replace(rx(' you cast$'), '') + (m[3] || '')); return w && { k: 'spKw', kw: m[4].toLowerCase(), cast: w, ...(m[2] ? { from: rx('exile').test(m[2]) ? 'exile' : 'hand' } : {}), ...(x != null ? { xq: x } : {}) };
  });
  // "You may look at the top card of your library any time, and you may play lands from the top of your library"
  S2.R.push(s0 => {
    const m = sp(s0).match(rx('^you may look at the top card of your library any time, and (you may (?:play|cast) .+)$')); if (!m) return null;
    const n = S2.line(m[1]); return n && n.k === 'may' ? { k: 'many', l: [{ k: 'lookTop' }, n] } : null;
  });
  S2.R.push(s0 => (rx('^you may look at the top card of your library any time$').test(sp(s0)) ? { k: 'lookTop' } : null));
  // flash
  S2.R.push(s0 => {
    let s = sp(s0), m, n;
    if ((m = s.match(rx("^you may cast (?:this spell|~) as though it had flash\\. if you cast it any time a sorcery couldn't have been cast, the controller of the permanent it becomes sacrifices it at the beginning of the next cleanup step$")))) return { k: 'flash', self: 1, zone: 'self', sacC: 1 };
    let q = {}; if ((m = s.match(rx("^during each opponent's end step, (.+)$")))) { q = { step: 'end', oppT: 1 }; s = m[1]; }
    if ((m = s.match(rx('^you may cast (.+) as though (?:it|they) had flash$')))) { n = S2.subj(m[1]); return n && !n.tgt ? { k: 'flash', ...n, who: { p: 'you' }, ...q } : null; }
    return null;
  });
  // mana as though it were other mana. any: 'c' = of any colour, 't' = of any type
  const COLN = { white: 'W', blue: 'U', black: 'B', red: 'R', green: 'G' };
  S2.R.push(s0 => {
    const s = sp(s0); let m, f;
    if ((m = s.match(rx('^(you|players) may spend mana as though it were mana of any color$')))) return { k: 'anyM', who: { p: rx('^you').test(m[1]) ? 'you' : 'all' }, any: 'c' };
    if ((m = s.match(rx('^you may spend mana as though it were mana of any (color|type) to cast (.*spells)$')))) { f = castF(m[2]); return f && { k: 'anyM', who: { p: 'you' }, any: m[1][0], cast: f }; }
    if ((m = s.match(rx("^you may spend (?:(white|blue|black|red|green) )?mana as though it were mana of any color to pay the activation costs of (?:~'s|this [a-z]+'s) abilities$")))) return { k: 'anyM', who: { p: 'you' }, any: 'c', ab: 1, ...(m[1] ? { src: COLN[m[1].toLowerCase()] } : {}) };
    if (rx("^mana of any type can be spent to activate ~'s abilities$").test(s)) return { k: 'anyM', who: { p: 'all' }, any: 't', ab: 1 };
    if ((m = s.match(rx('^you may spend (white|blue|black|red|green) mana as though it were (white|blue|black|red|green) mana$')))) return { k: 'anyM', who: { p: 'you' }, src: COLN[m[1].toLowerCase()], as: COLN[m[2].toLowerCase()] };
    if ((m = s.match(rx('^you may spend (white|blue|black|red|green) mana as though it were mana of any color\\. you may spend other mana only as though it were colorless mana$')))) return { k: 'anyM', who: { p: 'you' }, any: 'c', src: COLN[m[1].toLowerCase()], only: 1 };
    return null;
  });
  // loyalty and power-up abilities more often, or at another time
  S2.R.push(s0 => {
    const s = sp(s0);
    if (rx("^you may activate loyalty abilities of ~ on any player's turn any time you could cast an instant$").test(s)) return { k: 'loyI' };
    if (rx('^you may activate the loyalty abilities of ~ twice each turn rather than only once$').test(s)) return { k: 'loyN', n: 1 };
    if (rx('^each power-up ability of permanents you control can be activated an additional time$').test(s)) return { k: 'exhN', n: 1 };
    return null;
  });
}

/* ---------- s2: what is forbidden, required, or done as though it were otherwise ---------- */
{
  const F2 = S2.F, SUB = t => S2.of(t.trim()), many = (...l) => (l.every(Boolean) ? { k: 'many', l } : null), sp = t => t.trim().replace(rx('\\s+', 'g'), ' ');
  const WHO = "(you|players|each player|your opponents|each opponent|enchanted player|enchanted creature's controller|defending player)";
  const who = t => ({ you: 'you', players: 'all', 'each player': 'all', 'your opponents': 'opps', 'each opponent': 'opps', 'enchanted player': 'ench', "enchanted creature's controller": 'hostc', 'defending player': 'def' }[t.toLowerCase()]);
  const castF = w0 => { const w = w0.trim().replace(rx('^an? '), ''); if (rx('^spells$').test(w)) return 1; const f = F2(w); return f && f.z === 'stack' ? f : null; }, landF = w => (!w ? 1 : F2(w + ' lands'));
  const CR = (r, s, more) => s && { k: 'cbt', r, s, ...(more || {}) }, ALLCR = () => SUB('creatures');
  const IT = [], P = (re, fn) => IT.push([rx('^(?:' + re + ')$'), fn]);
  /* ----- attacking and blocking ----- */
  P('except for creatures named ~ and artifact creatures, creatures you control can\'t attack', () => { const s = SUB('nonartifact creatures you control'); return s && CR('noAttack', { ...s, notMe: 1 }); });
  P("each creature with one or more counters on it can't attack you or planeswalkers you control unless its controller pays \\{x\\}, where x is the number of counters on that creature", () => ({ k: 'atkTax', s: SUB('creatures with one or more counters on them'), ctr: 1 }));
  P("(.+) can't attack a player it has already attacked this turn", m => { const s = SUB(m[1]); return s && { k: 'atkNot', s, w: 'again' }; });
  P("creatures can't attack a player unless that player cast a spell or put a nontoken permanent onto the battlefield during their last turn", () => ({ k: 'atkNot', s: ALLCR(), w: 'idle' }));
  P("creatures that attacked during their controller's last turn can't attack", () => ({ k: 'atkNot', s: ALLCR(), w: 'last' }));
  P("(.+) can't attack during extra turns", m => { const s = SUB(m[1]); return s && { k: 'atkNot', s, w: 'xt' }; });
  P("each opponent who cast a spell this turn can't attack with creatures", () => ({ k: 'atkNot', s: SUB('creatures your opponents control'), w: 'cast' }));
  P("(.+) can't block creatures with power equal to or greater than the enchanted creature's toughness", m => { const b = SUB(m[1]), a = ALLCR(); return b && a && { k: 'pair', a, b, cmp: 'pwTh' }; });
  P('no more than one creature can attack ~ each combat', () => ({ k: 'atkOne' }));
  P("(.+) can attack as though it didn't have defender and it can't be blocked", m => { const s = SUB(m[1]); return many(s && { k: 'defFree', s }, CR('unblockable', s)); });
  P('(.+) can only attack alone', m => { const s = SUB(m[1]); return s && { k: 'atkNot', s, w: 'alone' }; });
  P("(.+) can't attack or block, and (?:its|their) activated abilities with \\{t\\} in their costs can't be activated", m => { const s = SUB(m[1]); return many(CR('noAttack', s), CR('noBlock', s), s && { k: 'noAct', of: s, tap: 1 }); });
  P("(.+) can't attack or block", m => { const s = SUB(m[1]); return many(CR('noAttack', s), CR('noBlock', s)); });
  P("(.+) can't attack you(?: or planeswalkers you control)?", m => CR('noAttack', SUB(m[1]), { you: true }));
  P("(.+) can't attack", m => CR('noAttack', SUB(m[1])));
  P("your opponents can't block with creatures (with .+)", m => { const s = SUB('creatures your opponents control ' + m[1]) || SUB('creatures ' + m[1]); return s && CR('noBlock', { ...s, w: { p: 'opps' } }); });
  P("(.+) can't block or be blocked by (.+)", m => { const a = SUB(m[1]), b = SUB(m[2]); return a && b && many({ k: 'pair', b: a, a: b }, { k: 'pair', a, b }); });
  P("(.+) can't be blocked except by (\\w+) or more creatures", m => { const n = NUM(m[2]); return n == null ? null : CR('minBlk', SUB(m[1]), { n }); });
  P("(.+) can't be blocked except by (.+)", m => { const a = SUB(m[1]), bx = SUB(m[2]); return a && bx && { k: 'pair', a, bx }; });
  P("(.+) can't be blocked by (.+)", m => { const a = SUB(m[1]), b = SUB(m[2]); return a && b && { k: 'pair', a, b }; });
  P("(.+) can't be blocked", m => CR('unblockable', SUB(m[1])));
  P("(.+) can't block (?!or )(.+)", m => { const b = SUB(m[1]), a = SUB(rx('^it$').test(m[2]) ? '~' : m[2]); return a && b && { k: 'pair', a, b }; });
  P("(.+) can't block", m => CR('noBlock', SUB(m[1])));
  P('(.+) attacks? each (?:combat|turn) if able', m => CR('mustAttack', SUB(m[1])));
  P('(.+) blocks? each (?:combat|turn) if able', m => CR('mustBlock', SUB(m[1])));
  P('(.+) must be blocked by exactly one creature if able', m => { const s = SUB(m[1]); return many(CR('mustBeBlocked', s), CR('maxBlk', s, { n: 1 })); });
  P('(.+) must be blocked if able', m => CR('mustBeBlocked', SUB(m[1])));
  P('(.+) can block an additional (?:(\\w+) )?creatures? each combat(?: for each (.+))?', m => { const n = m[2] ? NUM(m[2]) : 1, q = m[3] ? S2.each(m[3]) : null; return n == null || (m[3] && q == null) ? null : CR('xBlk', SUB(m[1]), { n, ...(q != null ? { q } : {}) }); });
  P('each opponent must attack (you or a planeswalker you control )?with at least one creature each combat if able', m => ({ k: 'mustOne', ...(m[1] ? { you: 1 } : {}) }));
  P("(.+) can attack players who attacked you during their last turn as though (?:it|they) didn't have defender", m => { const s = SUB(m[1]); return s && { k: 'defFree', s, to: 'atkLast' }; });
  P("(.+) can attack as though (?:it|they) didn't have defender", m => { const s = SUB(rx('^it$').test(m[1]) ? '~' : m[1]); return s && { k: 'defFree', s }; });
  P('(.+) can attack as though (?:it|they) had haste( unless it entered this turn)?', m => { const s = SUB(m[1]); return s && { k: 'atkHaste', s, ...(m[2] ? { ent: 1 } : {}) }; });
  P('all creatures can attack your opponents and planeswalkers your opponents control as though those creatures had haste', () => ({ k: 'atkHaste', s: ALLCR(), to: 'opps' }));
  P("creatures with (\\w+walk) can be blocked as though they didn't have (\\w+walk)", m => (m[1].toLowerCase() === m[2].toLowerCase() ? { k: 'walkOff', kw: m[1].toLowerCase() } : null));
  P("creatures with landwalk abilities can be blocked as though they didn't have those abilities", () => ({ k: 'walkOff' }));
  P('(.+) can block (.+) as though it had reach', m => { const b = SUB(m[1]), a = SUB(m[2]); return a && b && { k: 'blkAs', a, b, kw: 'reach' }; });
  P("(.+) can block creatures with shadow as though (?:it had shadow|they didn't have shadow)", m => { const b = SUB(m[1]); return b && { k: 'blkAs', a: SUB('creatures with shadow'), b, kw: 'shadow' }; });
  P("you may have (?:~|this creature) assign (?:his|her|its|their) combat damage as though (?:he|she|it|they) weren't blocked", () => ({ k: 'thru', s: { o: 'self' } }));
  P("for each (.+?) you control( with .+)?, you may have that creature assign its combat damage as though it weren't blocked", m => { const s = SUB(m[1].replace(rx('creature$'), 'creatures') + ' you control' + (m[2] || '')); return s && { k: 'thru', s }; });
  P("(combat )?damage can't be prevented", m => ({ k: 'noPrev', ...(m[1] ? { cb: 1 } : {}) }));
  /* ----- casting spells, playing lands ----- */
  const CC = (w, rest) => {                                    // "cast creature spells from graveyards"
    let t = rest.trim(), from = null, m; if ((m = t.match(rx('^(.*spells) from (your hand|graveyards|exile|libraries)$')))) { from = { h: 'hand', g: 'graveyard', e: 'exile', l: 'library' }[(m[2].toLowerCase().replace('your ', ''))[0]]; t = m[1]; }
    const f = castF(t); return f && { k: 'noCast', who: w, f, ...(from ? { from } : {}) };
  };
  P("you can't cast (?:~|this spell) during your first, second, or third turns of the game", () => ({ k: 'noCast', self: 1, zone: 'self', turns: 3 }));
  P("you can't cast (?:~|this spell)", () => ({ k: 'noCast', self: 1, zone: 'self' }));
  P("(players|your opponents|you) can't cast spells of the chosen type", m => ({ k: 'noCast', who: who(m[1]), f: 1, chTy: 1 }));
  P("each player who has cast an? (.+) spell this turn can't cast additional (.+ spells)", m => { const f = castF(m[1] + ' spells'), g = castF(m[2]); return f && g && { k: 'noCast', who: 'all', f: g, pc: { t: 'cast', f } }; });
  P("each opponent who attacked with a creature this turn can't cast spells", () => ({ k: 'noCast', who: 'opps', f: 1, pc: { t: 'atk' } }));
  P("each opponent who attacked you or a planeswalker you control this turn can't cast spells", () => ({ k: 'noCast', who: 'opps', f: 1, pc: { t: 'atkYou' } }));
  P("a player who controls more permanents than each other player can't play lands or cast artifact, creature, or enchantment spells", () => { const f = castF('artifact, creature, or enchantment spells'), pc = { t: 'most' }; return f && many({ k: 'noCast', who: 'all', f, pc }, { k: 'noLand', who: 'all', f: 1, pc }); });
  P("each opponent who controls more creatures than you can't cast creature spells\\. the same is true for artifacts and enchantments", () => many(...['creature', 'artifact', 'enchantment'].map(t => ({ k: 'noCast', who: 'opps', f: castF(t + ' spells'), pc: { t: 'more', f: F2(t + 's') } }))));
  P("each opponent who controls more lands than you can't play lands", () => ({ k: 'noLand', who: 'opps', f: 1, pc: { t: 'more', f: F2('lands') } }));
  P("during combat, players can't cast (instant )?spells or activate abilities that aren't mana abilities", m => many({ k: 'noCast', who: 'all', f: m[1] ? castF('instant spells') : 1, when: 'combat' }, { k: 'noAct', who: 'all', nomana: 1, when: 'combat' }));
  P("players can't cast spells from graveyards or activate abilities of cards in graveyards", () => many(CC('all', 'spells from graveyards'), { k: 'noAct', who: 'all', gy: 1 }));
  P("you can't play lands or cast spells from your hand", () => many({ k: 'noLand', who: 'you', f: 1, from: 'hand' }, CC('you', 'spells from your hand')));
  P('you can cast spells only during your turn and you can cast no more than two spells each turn', () => many({ k: 'noCast', who: 'you', f: 1, when: 'notMine' }, { k: 'noCast', who: 'you', f: 1, pc: { t: 'castN', n: 2 } }));
  P("you can't spend mana to cast (?:~|this spell)", () => ({ k: 'noMana', self: 1, zone: 'self' }));
  P(WHO + " can't play lands", m => ({ k: 'noLand', who: who(m[1]), f: 1 }));
  P(WHO + " can't play land cards from graveyards", m => ({ k: 'noLand', who: who(m[1]), f: 1, from: 'graveyard' }));
  P(WHO + " can't play (.+ lands(?: with .+)?)", m => { const f = F2(m[2]); return f && { k: 'noLand', who: who(m[1]), f }; });
  P("lands can't be played", () => ({ k: 'noLand', who: 'all', f: 1 }));
  P(WHO + " can't cast (.+)", m => CC(who(m[1]), m[2]));
  P("(.*\\bspells\\b.*) can't be cast", m => CC('all', m[1]));
  /* ----- abilities ----- */
  P("activated abilities of (.+?) can't be activated( unless they're mana abilities)?", m => { const of = SUB(m[1]); return of && { k: 'noAct', of, ...(m[2] ? { nomana: 1 } : {}) }; });
  P("(.+?)'s activated abilities can't be activated( unless they're mana abilities)?", m => { const of = SUB(m[1]); return of && { k: 'noAct', of, ...(m[2] ? { nomana: 1 } : {}) }; });
  P(WHO + " can't activate abilities that aren't mana abilities( or loyalty abilities)?", m => ({ k: 'noAct', who: who(m[1]), nomana: 1, ...(m[2] ? { noloy: 1 } : {}) }));
  P("players can't cycle cards", () => ({ k: 'noAct', who: 'all', kind: 'cycling' }));
  /* ----- searching, drawing, gaining, entering, untapping ----- */
  P("(players|your opponents) can't search libraries(\\. any player may pay \\{(\\d+)\\} for that player to ignore this effect until end of turn)?", m => ({ k: 'noSearch', who: who(m[1]), ...(m[2] ? { pay: +m[3] } : {}) }));
  P("spells and abilities your opponents control can't cause their controller to search their library", () => ({ k: 'noSearch', who: 'opps', own: 1 }));
  P("players can't draw cards( or gain life)?", m => many({ k: 'noDraw', who: 'all' }, ...(m[1] ? [{ k: 'noGain', who: 'all' }] : [])));
  P("(.+ cards) in (graveyards|libraries|graveyards and libraries) can't enter the battlefield", m => { const f = F2(m[1]); return f && { k: 'noEnter', f, from: rx('and').test(m[2]) ? 'graveyard|library' : rx('^g').test(m[2]) ? 'graveyard' : 'library' }; });
  P("lands can't enter the battlefield", () => ({ k: 'noEnter', f: F2('land cards') }));
  P("(players|you) can't untap more than (\\w+) (.+?) during (?:their|your) untap steps?", m => { const n = NUM(m[2]), f = F2(rx('s$').test(m[3]) ? m[3] : m[3].replace(rx('y$'), 'ie') + 's'); return n != null && f && { k: 'untapN', who: who(m[1]), n, f }; });
  P("(.+) can't attack you or block creatures you control", m => { const s = SUB(m[1]), a = SUB('creatures you control'); return many(CR('noAttack', s, { you: true }), s && a && { k: 'pair', a, b: s }); });
  P("(.+) can't block, and they can't attack you(?: or planeswalkers you control)?", m => { const s = SUB(m[1]); return many(CR('noBlock', s), CR('noAttack', s, { you: true })); });
  P("each creature that's enchanted by an aura you control can't attack you(?: or planeswalkers you control)?", () => { const f = F2('creatures'); return CR('noAttack', f && { f: { ...f, own: [{ k: 'myAura' }] }, z: 'battlefield', oth: 0 }, { you: true }); });
  P("creatures can't attack you(?: or planeswalkers you control)? unless their controller pays (\\{[wubrg]/p\\}) for each of those creatures", m => ({ k: 'atkTax', s: ALLCR(), sym: m[1].toUpperCase() }));
  P("(enchanted|equipped) (?:creature|permanent|artifact|land) doesn't untap during its controller's untap step( and its activated abilities can't be activated)?", m => many({ k: 'noUntap', s: { o: 'host' }, soft: 1 }, ...(m[2] ? [{ k: 'noAct', of: { o: 'host' } }] : [])));
  P("(this creature|~|enchanted creature) doesn't untap during (?:your|its controller's) untap step if it attacked during (?:your|its controller's) last turn", m => ({ k: 'noUntap', s: { o: rx('^enchanted').test(m[1]) ? 'host' : 'self' }, soft: 1, latk: 1 }));
  P("enchanted creature doesn't untap during your untap step if this aura has an? ([a-z]+) counter on it", m => ({ k: 'noUntap', s: { o: 'host' }, soft: 1, ctr: m[1].toLowerCase() }));
  P("enchanted creature can't become untapped and can't have counters put on it", () => many({ k: 'noUntap', s: { o: 'host' } }, { k: 'noCtr', s: { o: 'host' } }));
  /* ----- counters ----- */
  P("(.+) can't have (?:(\\S+) )?counters put on (?:it|them)", m => { const s = SUB(m[1]); return s && { k: 'noCtr', s, ...(m[2] ? { kind: m[2].toLowerCase() } : {}) }; });
  P("counters can't be put on artifacts, creatures, enchantments, or lands", () => ({ k: 'noCtr', s: SUB('artifacts, creatures, enchantments, and lands') || SUB('artifacts, creatures, enchantments, or lands') }));
  P("(players|you) can't get (?:(poison) )?counters", m => ({ k: 'noCtr', who: who(m[1]), ...(m[2] ? { kind: 'poison' } : {}) }));
  P("(?:~|this creature) can't have more than (\\w+) ([a-z]+) counters on it", m => { const n = NUM(m[1]); return n != null && { k: 'maxCtr', n, kind: m[2].toLowerCase() }; });
  /* ----- sacrificing, paying life ----- */
  P("players can't pay life or sacrifice (creatures|nonland permanents) to cast spells or activate abilities", m => ({ k: 'noPay', life: 1, sac: F2(m[1]) }));
  P("players can't pay life to cast spells or to activate abilities that aren't mana abilities", () => ({ k: 'noPay', life: 1 }));
  P("you can't sacrifice (.+)", m => { const s = SUB(m[1] + ' you control'); return s && { k: 'noSac', s }; });
  P("spells and abilities your opponents control can't cause you to (discard cards or )?sacrifice permanents", m => ({ k: 'noEdict', ...(m[1] ? { disc: 1 } : {}) }));
  P('during your end step, (.+) have "this token can\'t be sacrificed\\.?"', m => { const s = SUB(m[1]); return s && { k: 'noSac', s, endP: 1 }; });
  P("(.+) can't be sacrificed", m => { const s = SUB(m[1]); return s && { k: 'noSac', s }; });
  /* ----- targets ----- */
  const COLN = { white: 'W', blue: 'U', black: 'B', red: 'R', green: 'G' };
  const BY = t0 => {                                           // "black spells or abilities from black sources", "spells your opponents control"
    let t = t0.toLowerCase().trim(), m; const n = {}; if (rx(' your opponents control$').test(t)) { n.opp = 1; t = t.replace(rx(' your opponents control', 'g'), ''); }
    if (rx('^spells (?:or|and) abilities$').test(t)) return { ...n, sp: 1, ab: 1 }; if (t === 'spells') return { ...n, sp: 1 }; if (t === 'abilities') return { ...n, ab: 1 }; if (t === 'aura spells') return { ...n, sp: 1, aura: 1 };
    if (rx('^abilities from artifact sources$').test(t)) return { ...n, ab: 1, art: 1 };
    const C = '(non)?(white|blue|black|red|green)(?: or (white|blue|black|red|green))?'; if (!(m = t.match(rx('^' + C + ' spells(?: or abilities from ' + C + ' sources)?$')))) return null;
    if (m[4] !== undefined || m[5]) { if (m[1] !== m[4] || m[2] !== m[5] || m[3] !== m[6]) return null; n.ab = 1; } return { ...n, sp: 1, cols: [m[2], m[3]].filter(Boolean).map(c => COLN[c]), ...(m[1] ? { non: 1 } : {}) };
  };
  P("lands on the battlefield and land cards in graveyards can't be the targets of (.+)", m => { const by = BY(m[1]); return by && many({ k: 'noTgt', s: SUB('lands'), by }, { k: 'noTgt', gy: F2('land cards'), by }); });
  P("cards in graveyards can't be the targets of (.+)", m => { const by = BY(m[1]); return by && { k: 'noTgt', gy: 1, by }; });
  P("enchanted creature can't be the target of spells and can't be enchanted by other auras", () => ({ k: 'noTgt', s: { o: 'host' }, by: { sp: 1 } }));
  P("(.+) can't be the targets? of (.+)", m => { const s = SUB(m[1]), by = BY(m[2]); return s && by && { k: 'noTgt', s, by }; });
  P("(.+?) can be the targets of spells and abilities( you control)? as though they didn't have hexproof(\\. ward abilities of those creatures don't trigger)?", m => {
    const pl = rx('^your opponents and ').test(m[1]), s = SUB(m[1].replace(rx('^your opponents and '), '').replace(rx(' with hexproof$'), '')); return s && { k: 'hexOff', s, ...(m[2] ? { you: 1 } : {}), ...(pl ? { pl: 1 } : {}), ...(m[3] ? { ward: 1 } : {}) };
  });
  P("you can't choose an untapped (creature|permanent) as this spell's target as you cast it", () => ({ k: 'tgTapped', self: 1, zone: 'self' }));
  /* ----- attaching, turning, phasing, crewing ----- */
  P('(?:~|this equipment) can be attached only to an? (.+)', m => { const f = F2(m[1].replace(rx('^(.*?)creature'), '$1creatures')); return f && { k: 'attOnly', f }; });
  P("(.+) can't be equipped", m => { const s = SUB(m[1]); return s && { k: 'noEquip', s }; });
  P("permanents can't phase in", () => ({ k: 'noPhase' }));
  P("(.+) can't transform", m => { const s = SUB(m[1]); return s && { k: 'noFlip', s }; });
  P("as long as enchanted creature is face down, it can't be turned face up", () => ({ k: 'noFace', s: { o: 'host' } }));
  P('you may activate abilities of (.+) as though those creatures had haste', m => { const s = SUB(m[1]); return s && { k: 'abHaste', s }; });
  P("stun counters can't be removed from (.+)", m => { const s = SUB(m[1]); return s && { k: 'stunStay', s }; });
  P("each opponent can't venture into the dungeon more than once each turn", () => ({ k: 'ventN', who: 'opps', n: 1 }));
  P('all damage is dealt as though its source had wither', () => ({ k: 'dmgAs', kw: 'wither' }));
  P('all damage is dealt to you as though its source had infect', () => ({ k: 'dmgAs', kw: 'infect', you: 1 }));
  P('as (?:~|this artifact|this enchantment) enters, choose two colors', () => ({ k: 'enCols' }));
  P("permanents your opponents control can't be turned face up during your turn", () => ({ k: 'noFace', s: SUB('permanents your opponents control'), myT: 1 }));
  P('(?:~|this creature) (saddles mounts and )?crews vehicles as though its power were (\\d+) greater', m => ({ k: 'crewP', add: +m[2], ...(m[1] ? { sad: 1 } : {}) }));
  P('~ stations spacecraft and crews vehicles as though (?:his|her|its|their) power were tripled', () => ({ k: 'crewP', mul: 3, stat: 1 }));
  // "Prevent all combat damage that would be dealt to attacking creatures you control."
  S2.R.push(s0 => { const m = sp(s0).replace(rx('\\.$'), '').match(rx('^prevent all (combat )?damage that would be dealt to (other )?attacking (.+)$')); if (!m) return null; const s = SUB(m[3]); return s && s.f ? { k: 'prevS', s: { ...s, oth: m[2] ? 1 : 0 }, atk: 1, ...(m[1] ? { combat: 1 } : {}) } : null; });
  S2.R.push(s0 => { const s = sp(s0); if (!rx("\\b(?:can't|doesn't untap|if able|as though|can only|additional|can be attached|choose two colors|no more than|only during)\\b").test(s) || rx('\\b(?:this turn if able|have "|has ")').test(s) && !rx('^during your end step, ').test(s)) return null; const un = rx(' unless ').test(s), til = rx('\\buntil\\b').test(s); for (const [re, fn] of IT) { const m = s.match(re); if (!m || (un && !re.source.includes('unless')) || (til && !re.source.includes('until'))) continue; const n = fn(m); if (n) return n; } return null; });
  /* conditions these lines ask about */
  const C2 = (re, fn) => S2.C.push([re, fn]);
  C2("(?:you've|you have) cast an? (.+) spell this turn", m => { const f = castF(m[1] + ' spells'); return f && { f: 'castN', n: 1, flt: f }; });
  C2("(?:you've|you have) cast (\\w+) or more spells this turn", m => { const n = NUM(m[1]); return n != null && { f: 'castN', n }; });
  C2("(?:you've|you have) cast a spell this turn", () => ({ f: 'castN', n: 1 }));
  C2("an opponent has cast a spell this turn", () => ({ f: 'castO' }));
  C2('an opponent has been dealt damage this turn', () => ({ f: 'hurtO' }));
  C2('an artifact entered the battlefield under your control this turn', () => ({ f: 'entA' }));
  C2('you had another (.+) enter the battlefield under your control this turn', m => { const l = m[1].split(rx(', (?:or )?| or ')).map(t => F2(t + ' cards')); return l.every(Boolean) && { f: 'entL', l }; });
  C2("(?:you've|you have) scried or surveilled this turn", () => ({ f: 'scry' }));
  C2("(?:you've|you have) played a land this turn", () => ({ f: 'land' }));
  C2('(?:~|this creature) was cast this turn', () => ({ f: 'meCast' }));
  C2('(?:~|this creature) entered this turn', () => ({ f: 'meEnt' }));
  C2('a creature died under your control this turn', () => ({ f: 'crDied' }));
  C2('(?:~|this creature|it) attacked or blocked this turn', () => ({ f: 'meFought' }));
  C2("~'s power is (even|odd)", m => ({ f: 'parity', n: m[1].toLowerCase() === 'odd' ? 1 : 0 }));
}

/* ---------- s2: what activated abilities ask for ("Remove three quest counters from ~ and sacrifice it") and when they may be used ----------
   S2.part(words, cost) puts a price of our own making into cost.parts: { k: 's2', v: verb, n: how many, any / all / opp: as many as you like / all / one for each
   opponent, X: that number is the ability's X, mvX: the mana value of the one chosen is X, z: where, f: which, own: ~ itself too, set: how they belong together, t: the words }.
   S2.only(words) reads "Activate only …": [{ ph: phases, who }, { c: condition }, { u: words nobody understands }]. */
{
  const F2 = S2.F, NBIG = { fifty: 50, forty: 40, thirty: 30, twenty: 20 }, nu = w => { w = String(w).toLowerCase(); return w === 'a' || w === 'an' || w === 'another' ? 1 : NBIG[w] || (rx('^\\d+$').test(w) ? +w : NUM(w)); };
  const isMe = w => w === '~' || rx('^this (?:artifact|creature|enchantment|land|aura|vehicle|equipment|permanent|card|token|planeswalker|saga|spacecraft)$').test(w) || (w[0] !== w[0].toLowerCase() && !rx('^X ').test(w) && !rx('[^a-z\' -]').test(w) && w.split(' ').every(q => q[0] !== q[0].toLowerCase() || q === 'of' || q === 'the'));
  const plur = w => (rx('(?:s|x|ch|sh)$').test(w) ? w : rx('[^aeiou]y$').test(w) ? w.replace(rx('y$'), 'ies') : w + 's');
  // "white creature", "other non-Eldrazi creatures", "artifact creatures and/or Vehicles", "artifact, creature, or land"
  const fl = (t0, card) => {
    let t = t0.trim().replace(rx(' you control$'), '').replace(rx(' and/or '), ' or ').replace(rx('^(?:other|another) '), ''); if (card) t = t.replace(rx(' cards?$'), ''); t = t.trim(); if (!t || t === 'card') return { all: 1 };
    const w = card ? ' cards' : ''; let f = F2(t + w) || F2(plur(t) + w); if (f) return f;
    const l = t.split(rx(', (?:or )?| or ')).map(q => q.trim().replace(rx('^an? '), '').replace(rx(' cards?$'), '')); if (l.length < 2) return null; const fs = l.map(q => F2(q + w) || F2(plur(q) + w)); return fs.every(Boolean) ? { any: fs } : null;
  };
  // how many: "X", "any number of", "one or more", "up to three", "all", "three", "another"
  const many = w => { w = w.toLowerCase().trim(); let m; if (w === 'x') return { n: 0, any: 1, X: 1 }; if (w === 'any number of') return { n: 0, any: 1, X: 1 }; if (w === 'one or more') return { n: 1, any: 1, X: 1 }; if ((m = w.match(rx('^up to (\\w+)$')))) return { n: 0, any: 1, max: nu(m[1]), X: 1 }; if (w === 'all') return { n: 0, all: 1, X: 1 }; const n = nu(w); return n ? { n } : null; };
  const HOW = '(X|any number of|one or more|up to \\w+|all|an?|another|\\w+)', KIND = '([+-]\\d+/[+-]\\d+|[a-z]+)';
  const add = (cost, part) => { (cost.parts = cost.parts || []).push(part); return true; }, own = (cost, t, o) => add(cost, { k: 's2', n: 0, t: t[0].toLowerCase() + t.slice(1), ...o });
  // one thing of a list: "this artifact", "a creature", "any number of other non-Eldrazi creatures", "a creature named Festering Newt"
  const one = (w0, v, cost) => {
    let w = w0.trim(), m, nm = null; const say = { sac: 'sacrifice ', exile: 'exile ', tap: 'tap ' }[v];
    if (isMe(w)) { if (v === 'sac') cost.sac = true; else if (v === 'exile') add(cost, { k: 'selfExileBf' }); else return false; return true; }
    if ((m = w.match(rx('^(.+?) named (.+)$')))) { nm = m[2]; w = m[1]; }
    if (!(m = w.match(rx('^' + HOW + ' (other )?(.+)$')))) return false; const a = many(m[1]), f = fl(m[3]); if (!a || !f || f.z === 'hand' || f.z === 'graveyard') return false;
    return own(cost, say + w0.trim(), { v, ...a, ...(f.all ? {} : { f }), ...(m[2] || rx('^another$').test(m[1]) || rx('^(?:other|another) ').test(m[3]) ? {} : { own: 1 }), ...(nm ? { nm } : {}) });
  };
  const list = (t, v, cost) => { const parts = [], sac = cost.sac, l = t.split(rx(',\\s*(?:and )?(?=an? |another |this |any |one |two |three |four |~)| and (?=an? |another |this |any |one |two |three |four |thirteen |~)')); const c2 = {}; for (const w of l) if (!one(w, v, c2)) return false; if (c2.sac) cost.sac = true; if (c2.parts) (cost.parts = cost.parts || []).push(...c2.parts); return true; };
  S2.part = (t0, cost) => {
    const t = t0.trim(); let m, f, a;
    // counters
    if ((m = t.match(rx('^remove (all|any number of|one or more|X|\\w+) (?:' + KIND + ' )?counters? from (.+?)(?: and (sacrifice|exile|return) it(?: to its owner\'s hand)?)?$'))) && isMe(m[3])) {
      const w = m[1].toLowerCase(), kind = m[2] ? m[2].toLowerCase() : ''; if (!kind) return false;
      if (w === 'all' || w === 'any number of' || w === 'one or more') own(cost, t, { v: 'ctrSelf', kind, X: 1, ...(w === 'all' ? { all: 1 } : { any: 1, n: w[0] === 'o' ? 1 : 0 }) });
      else if (w === 'x') cost.ctr = { n: 0, kind, x: true }; else { a = nu(w); if (!a) return false; cost.ctr = { n: a, kind, x: false }; }
      if (m[4]) { if (m[4].toLowerCase() === 'sacrifice') cost.sac = true; else add(cost, { k: m[4].toLowerCase() === 'exile' ? 'selfExileBf' : 'selfHand' }); }
      return true;
    }
    if ((m = t.match(rx('^remove (X|one or more|\\w+) (?:' + KIND + ' )?counters? from (?:among )?(?:(an?|another) )?(.+?)( and sacrifice (?:~|this [a-z]+))?$'))) && !isMe(m[4])) {
      a = many(m[1]); let w = m[4], also = 0; const am = rx(' from among ').test(t);
      if (rx(' or suspended card you own$').test(w)) { also = 1; w = w.replace(rx(' or suspended card you own$'), ''); }
      if (!rx(' you control$').test(w) || (!am && !m[3])) return false; f = fl(w); if (!a || !f) return false; if (m[5]) cost.sac = true;
      return own(cost, t, { v: 'ctr', kind: m[2] ? [m[2].toLowerCase()] : [], ...a, ...(f.all ? {} : { f }), own: 1, ...(am ? {} : { one: 1 }), ...(also ? { susp: 1 } : {}) });
    }
    if ((m = t.match(rx('^remove an? ' + KIND + ' counter or an? ' + KIND + ' counter from an? (.+?) you control$'))) && (f = fl(m[3]))) return own(cost, t, { v: 'ctr', kind: [m[1].toLowerCase(), m[2].toLowerCase()], n: 1, ...(f.all ? {} : { f }), own: 1, one: 1 });
    if ((m = t.match(rx('^put an? ' + KIND + ' counter on (.+)$')))) {
      if (isMe(m[2])) return own(cost, t, { v: 'ctrPut', kind: m[1].toLowerCase(), self: 1, n: 1 });
      if ((a = m[2].match(rx('^an? (.+) you control$'))) && (f = fl(a[1]))) return own(cost, t, { v: 'ctrPut', kind: m[1].toLowerCase(), n: 1, f, own: 1 }); return false;
    }
    // ~ itself goes somewhere
    if ((m = t.match(rx('^return (.+) to its owner\'s hand$'))) && isMe(m[1])) return add(cost, { k: 'selfHand' });
    if ((m = t.match(rx('^put (.+) on the bottom of its owner\'s library$'))) && isMe(m[1])) return add(cost, { k: 'selfTuck' });
    if (rx('^put this card from your graveyard on the bottom of your library$').test(t)) return add(cost, { k: 'selfTuck', gy: 1 });
    if (rx('^reveal this [a-z]+ from your hand$').test(t)) return add(cost, { k: 'handReveal' });
    if (rx('^reveal the creature type you chose$').test(t)) return add(cost, { k: 's2', v: 'say', n: 0, t: 'reveal the creature type you chose' });
    if ((m = t.match(rx('^return an unblocked attacking (.+?) you control to its owner\'s hand$'))) && (f = fl(m[1] + ' creature') || fl(m[1]))) return own(cost, t, { v: 'hand', n: 1, f, unbl: 1, own: 1 });
    // mana, life, energy, dice, choices
    if (rx('^waterbend (?:\\{[^}]+\\})+$').test(t)) { cost.mana += t.slice(10).trim(); return true; }
    if ((m = t.match(rx('^pay (X|\\w+) \\{E\\}$')))) { a = many(m[1]); return !!a && (a.X ? own(cost, t, { v: 'nrg', any: 1, X: 1 }) : add(cost, { k: 'energy', n: a.n })); }
    if (rx('^pay X life$').test(t)) return own(cost, t, { v: 'life', any: 1, X: 1 }); if (rx('^pay half your life, rounded up$').test(t)) return own(cost, t, { v: 'life', half: 1 });
    if ((m = t.match(rx('^pay (\\d+) life for each ' + KIND + ' counter on (.+)$'))) && isMe(m[3])) return own(cost, t, { v: 'life', per: +m[1], kind: m[2].toLowerCase() });
    if ((m = t.match(rx('^pay \\{1\\} for each ' + KIND + ' counter on (.+)$'))) && isMe(m[2])) return own(cost, t, { v: 'mana', kind: m[1].toLowerCase() });
    if (rx('^pay enchanted creature\'s mana cost$').test(t)) return own(cost, t, { v: 'mana', host: 1 });
    if ((m = t.match(rx('^roll a d(\\d+)$')))) return own(cost, t, { v: 'roll', d: +m[1], X: 1 });
    if ((m = t.match(rx('^choose ([a-z ,]+), or ([a-z ]+)$')))) return own(cost, t, { v: 'choose', l: [...m[1].split(', '), m[2]].map(q => q.trim()) });
    // cards in hand
    if (rx('^discard a card with mana value X$').test(t)) return own(cost, t, { v: 'discard', z: 'hand', n: 1, mvX: 1 });
    if (rx('^discard another card named ~$').test(t)) return own(cost, t, { v: 'discard', z: 'hand', n: 1, nm: '~' }); if (rx('^discard the last card you drew this turn$').test(t)) return own(cost, t, { v: 'discard', z: 'hand', n: 1, last: 1 });
    if ((m = t.match(rx('^discard an? (.*?)cards? with the same name as an? (.+?) you control$'))) && (f = fl(m[1], 1)) && (a = fl(m[2]))) return own(cost, t, { v: 'discard', z: 'hand', n: 1, ...(f.all ? {} : { f }), sameAs: a });
    if ((m = t.match(rx('^discard (X|\\w+) (.*?)cards?( with different names| with the same name)?$'))) && (a = many(m[1])) && (f = fl(m[2], 1))) return own(cost, t, { v: 'discard', z: 'hand', ...a, ...(f.all ? {} : { f }), ...(m[3] ? { set: rx('different').test(m[3]) ? 'diff' : 'same' } : {}) });
    if ((m = t.match(rx('^discard an? (.+?) cards? or an? (.+?) card$'))) && (f = fl(m[1], 1)) && (a = fl(m[2], 1))) return own(cost, t, { v: 'discard', z: 'hand', n: 1, f: { any: [f, a] } });
    if (rx('^reveal two cards from your hand that share a color$').test(t)) return own(cost, t, { v: 'reveal', z: 'hand', n: 2, set: 'color' });
    // cards in graveyards and in exile
    if ((m = t.match(rx('^exile the top (.*?)card of your graveyard$'))) && (f = fl(m[1], 1))) return own(cost, t, { v: 'exile', z: 'graveyard', n: 1, top: 1, ...(f.all ? {} : { f }) });
    if (rx('^exile cards from your graveyard equal to the number of opponents you have$').test(t)) return own(cost, t, { v: 'exile', z: 'graveyard', opp: 1 });
    if (rx('^exile a creature card from your graveyard and pay its mana cost$').test(t) && (f = fl('creature', 1))) return own(cost, t, { v: 'exile', z: 'graveyard', n: 1, f, pay: 1 });
    if ((m = t.match(rx('^exile (.+?) cards? from your graveyard with total mana value (\\d+) or greater$'))) && (a = m[1].match(rx('^any number of (.+)$'))) && (f = fl(a[1], 1))) return own(cost, t, { v: 'exile', z: 'graveyard', any: 1, X: 1, f, sum: 'mv', min: +m[2] });
    if ((m = t.match(rx('^exile any number of (.+?) cards from your graveyard with (\\w+) or more black mana symbols among their mana costs$'))) && (f = fl(m[1], 1))) return own(cost, t, { v: 'exile', z: 'graveyard', any: 1, X: 1, f, sum: 'pipB', min: nu(m[2]) });
    if ((m = t.match(rx('^exile (an?) (.+?) card with mana value X from your graveyard$'))) && (f = fl(m[2], 1))) return own(cost, t, { v: 'exile', z: 'graveyard', n: 1, f, mvX: 1 });
    if ((m = t.match(rx('^exile (X|any number of|one or more|\\w+) (other |another )?(.*?)cards? from (your|a single|a) graveyard(?: and (.+))?$'))) && (a = many(m[1])) && (f = fl(m[3], 1))) {
      if (m[5]) { if (!isMe(m[5])) return false; add(cost, { k: 'selfExileBf' }); }
      return own(cost, t, { v: 'exile', z: 'graveyard', ...a, ...(f.all ? {} : { f }), ...(m[2] || rx('^another$').test(m[1]) ? {} : { own: 1 }), ...(m[4].toLowerCase() === 'your' ? {} : { allP: 1, ...(m[4].toLowerCase() === 'a single' ? { set: 'gy' } : {}) }) });
    }
    if ((m = t.match(rx('^exile this card and (\\w+) other cards named ~ from your graveyard$'))) && nu(m[1])) { add(cost, { k: 'selfExileGy' }); return own(cost, 'exile ' + m[1] + ' other cards with its name from your graveyard', { v: 'exile', z: 'graveyard', n: nu(m[1]), nm: '~' }); }
    if (rx('^put a card an opponent owns from exile into that player\'s graveyard$').test(t)) return own(cost, t, { v: 'gy', z: 'exile', n: 1, oppP: 1 });
    if ((m = t.match(rx('^put an? (.*?)card exiled with (.+?) into its owner\'s graveyard$'))) && isMe(m[2]) && (f = fl(m[1], 1))) return own(cost, t, { v: 'gy', z: 'exile', n: 1, allP: 1, held: 1, ...(f.all ? {} : { f }) });
    if ((m = t.match(rx('^exile an? (.*?)spell you control$')))) { f = m[1] ? F2(m[1].trim() + ' spells') : { all: 1 }; return !!f && own(cost, t, { v: 'exile', z: 'stack', n: 1, ...(f.all ? {} : { f }) }); }
    if (rx('^exile a face-down permanent you control face up$').test(t)) return own(cost, t, { v: 'exile', n: 1, fd: 1, own: 1 });
    // permanents
    if ((m = t.match(rx('^(tap|sacrifice) enchanted (creature|land|artifact|permanent)$')))) return own(cost, t, { v: m[1].toLowerCase() === 'tap' ? 'tap' : 'sac', n: 1, host: 1 });
    if ((m = t.match(rx('^sacrifice an? (aura|equipment) attached to (.+)$'))) && isMe(m[2])) return own(cost, t, { v: 'sac', n: 1, f: fl(m[1]), onMe: 1 });
    if ((m = t.match(rx('^sacrifice an? (.+?) you control with mana value X other than (.+)$'))) && isMe(m[2]) && (f = fl(m[1]))) return own(cost, t, { v: 'sac', n: 1, f, mvX: 1 });
    if ((m = t.match(rx('^sacrifice (\\w+) (.+?) with different names$'))) && (f = fl(m[2])) && (a = nu(m[1]))) return own(cost, t, { v: 'sac', n: a, f, set: 'diff', own: 1 });
    if ((m = t.match(rx('^sacrifice (\\w+) (.+?) named ~$'))) && (f = fl(m[2])) && (a = nu(m[1]))) return own(cost, t, { v: 'sac', n: a, f, nm: '~', own: 1 });
    if ((m = t.match(rx('^exile one or more other (.+?) you control with total mana value X$'))) && (f = fl(m[1]))) return own(cost, t, { v: 'exile', n: 1, any: 1, X: 1, f, xsum: 'mv' });
    if ((m = t.match(rx('^exile ~ and artifacts you control named (.+?) and (.+)$')))) { add(cost, { k: 'selfExileBf' }); return own(cost, 'exile an artifact named ' + m[1], { v: 'exile', n: 1, f: fl('artifact'), nm: m[1] }) && own(cost, 'exile an artifact named ' + m[2], { v: 'exile', n: 1, f: fl('artifact'), nm: m[2] }); }
    if ((m = t.match(rx('^(tap|untap) (X|any number of|an?|another|\\w+) (other )?(untapped|tapped) (.+?) you control( with [a-z]+)?( that share a creature type)?( named ~)?( other than (?:~|this creature))?(?: with total power (\\d+) or greater)?$'))) && (m[1].toLowerCase() === 'tap') === (m[4].toLowerCase() === 'untapped') && (a = many(m[2])) && (f = fl(m[5] + (m[6] || ''))))
      return own(cost, t, { v: m[1].toLowerCase(), ...a, f, ...(m[3] || m[9] || rx('^another$').test(m[2]) ? {} : { own: 1 }), ...(m[7] ? { set: 'type' } : {}), ...(m[8] ? { nm: '~' } : {}), ...(m[10] ? { sum: 'pow', min: +m[10] } : {}) });
    if ((m = t.match(rx('^sacrifice (.+)$')))) return list(m[1], 'sac', cost);
    if ((m = t.match(rx('^exile (.+)$'))) && rx('you control$').test(t) && !rx(' from ').test(t)) return list(m[1], 'exile', cost);
    return false;
  };
  /* more conditions such abilities hang on */
  const C2 = (re, fn) => S2.C.push([re, fn]), ofT = t => { const l = t.split(rx(',? or an? |, (?:or )?(?:an? )?| or ')).map(q => F2(q.trim().replace(rx('^an? '), '') + ' cards')); return l.every(Boolean) ? l : null; };
  C2('you own a card in exile', () => ({ f: 'ownEx' })); C2('you control a creature that fought this turn', () => ({ f: 'fought' })); C2("you've controlled this artifact continuously since the beginning of your most recent turn", () => ({ f: 'mine' }));
  C2('(\\w+) or more creatures died this turn', m => nu(m[1]) && { f: 'died', n: nu(m[1]) }); C2('there are (\\w+) or more permanent types among cards in your graveyard', m => nu(m[1]) && { f: 'gyTy', n: nu(m[1]) });
  C2('an opponent was dealt damage this turn', () => ({ f: 'hurtO' })); C2('an opponent (?:was|has been) dealt noncombat damage this turn', () => ({ f: 'hurtN' })); C2('an opponent was dealt combat damage by a legendary creature this turn', () => ({ f: 'hurtL' }));
  C2('(\\w+) or more creature cards are above this card', m => nu(m[1]) && { f: 'above', n: nu(m[1]) }); C2("you've cast (\\w+) or more instant and/or sorcery spells this turn", m => { const f = F2('instant and sorcery cards') || F2('instant or sorcery cards'); return f && nu(m[1]) && { f: 'castN', n: nu(m[1]), flt: { any: [F2('instant spells'), F2('sorcery spells')] } }; });
  C2('(an? .+?) entered the battlefield under your control this turn', m => { const l = ofT(m[1]); return l && { f: 'entN', l, n: 1 }; }); C2('you had (an? .+?) enter the battlefield under your control this turn', m => { const l = ofT(m[1]); return l && { f: 'entN', l, n: 1 }; }); C2('(\\w+) or more creatures entered the battlefield under your control this turn', m => nu(m[1]) && { f: 'entN', l: [F2('creature cards')], n: nu(m[1]) });
  C2("you've discarded a card this turn", () => ({ f: 'discN' })); C2("you've paid or lost (\\w+) or more \\{E\\} this turn", m => nu(m[1]) && { f: 'nrgN', n: nu(m[1]) }); C2('you attacked with (\\w+) or more creatures this turn', m => nu(m[1]) && { f: 'atkN', n: nu(m[1]) });
  C2("this creature doesn't have defender", () => ({ f: 'noDef' })); C2('you have exactly zero or seven cards in hand', () => ({ f: 'hand07' })); C2('you have (\\w+) or more cards in your hand', m => nu(m[1]) && { f: 'handN', n: nu(m[1]) });
  C2('an oil counter was removed from a permanent you controlled this turn or a permanent with an oil counter on it was put into a graveyard this turn', () => ({ f: 'oil' })); C2('you control (\\w+) or more differently named lands', m => nu(m[1]) && { f: 'landNm', n: nu(m[1]) }); C2('there are (\\w+) or more lands with different names among the basic, sphere, and locus lands you control', m => nu(m[1]) && { f: 'landNm', n: nu(m[1]), sph: 1 });
  C2("you're attacking two or more opponents", () => ({ f: 'atkTwo' })); C2('(\\w+) or more cards left your graveyard this turn(?: or (?:if )?(you\'ve sacrificed a .+))?', m => { const c = m[2] ? COND(m[2]) : 0; return nu(m[1]) && c !== null && { f: 'gyOutN', n: nu(m[1]), or: c }; }); C2('you created a token this turn', () => ({ f: 'tok' }));
  C2("you've been attacked this step", () => ({ f: 'atkMe' })); C2('at least one creature is blocking this creature', () => ({ f: 'blkMe' })); C2('you have at least (\\d+) life more than your starting life total', m => ({ f: 'lifeUp', n: +m[1] }));
  C2('a (non-[a-z]+ )?creature died under your control this turn', m => { const f = m[1] ? F2(m[1].trim() + ' creature cards') : 1; return f && { f: 'crDied', flt: f }; }); C2('this creature blocked or was blocked by a blue creature this turn', () => ({ f: 'blkCol', col: 'U' }));
  // "Activate only …"
  const PH = ['untap', 'upkeep', 'draw', 'main1', 'attack', 'block', 'damage', 'main2', 'end'], upTo = w => PH.slice(0, PH.indexOf(w));
  const when = [['during (your|an opponent\'s|any|each|their) (upkeep|draw step|end step|turn)(?: step)?', m => ({ ...(m[2] === 'turn' ? {} : { ph: [m[2] === 'upkeep' ? 'upkeep' : m[2] === 'draw step' ? 'draw' : 'end'] }), ...(m[1] === 'your' ? { who: 'me' } : m[1].startsWith('an opp') ? { who: 'opp' } : {}) })], ['during the declare attackers step', () => ({ ph: ['attack'] })], ['during the declare blockers step', () => ({ ph: ['block'] })], ['during the end of combat step', () => ({ ph: ['damage'] })], ['during combat', () => ({ ph: ['attack', 'block', 'damage'] })], ['during combat after blockers are declared', () => ({ ph: ['block', 'damage'] })], ['before attackers are declared|before combat', () => ({ ph: upTo('attack') })], ['before blockers are declared', () => ({ ph: upTo('block') })], ['before the combat damage step', () => ({ ph: upTo('damage') })], ['before the end of combat step', () => ({ ph: upTo('main2') })], ['if it\'s not your turn', () => ({ who: 'opp' })]];
  S2.only = memo(t0 => {
    const out = []; for (let w of String(t0).trim().split(rx(',? and only (?=once|if |as |during |before )|, only (?=if )| and (?=once|only |during |before |if ~ is |if you have max )|, (?=before )'))) {
      w = w.trim().replace(rx('^only '), ''); if (!w) continue; let m, hit = 0;
      if (rx('^(?:as a sorcery|as an instant|once each turn|once|during your turn|if this card is in your graveyard|if this card is suspended|if this creature attacked this turn|if you have max speed|if ~ is solved|if ~ is on the battlefield or in your graveyard)$').test(w)) { out.push({ o: w.toLowerCase() }); continue; }
      for (const [re, fn] of when) if ((m = w.toLowerCase().match(rx('^(?:' + re + ')$')))) { out.push(fn(m)); hit = 1; break; } if (hit) continue;
      const c = (m = w.match(rx('^if (.+)$'))) && (COND(m[1]) || COND(m[1].replace(rx(' or if '), ' or '))); out.push(c ? { c, t: m[1] } : { u: w });
    }
    return out;
  });
}
// Sword of the Ages
S(['exile this artifact and those creature cards'], () => ({ a: 'seq', l: [{ a: 'exile', o: { q: 'self' } }, { a: 'exile', o: { q: 'way', v: 'sacrificed' } }] }));
// Food Chain: "X is 1 plus the exiled creature's mana value"
QX(["the exiled <c:creature|card|permanent>'s <s:mana value|power|toughness>"], e => ({ q: 'stat', st: { m: 'mv', p: 'pw', t: 'th' }[e.s[0].toLowerCase()], o: { q: 'way', v: 'exiled' } }));
