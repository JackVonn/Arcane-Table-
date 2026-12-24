// Every card in the library, read the way the game reads it. Each ability line is sorted into: a keyword, a triggered
// ability (is the moment watched? is the effect carried out in full?), an activated ability (cost and effect understood?),
// a spell's text, or a static ability (does any code look at it?). What the game does not fully understand is counted
// by pattern, most cards first, so the work can be done in the order that helps the most cards.
//   bash with-cards.sh lib-audit.js 600000 sum          the totals, and the top patterns of every kind
//   bash with-cards.sh lib-audit.js 600000 top-Sm-200   the top 200 patterns of one kind (K? T- Tm Am A- Ac Sm S? M?)
//   bash with-cards.sh lib-audit.js 600000 decks        every unread line of every card in the built-in decks
//   bash with-cards.sh lib-audit.js 600000 has-word_word  cards with an unread line containing those words
//   bash with-cards.sh lib-audit.js 600000 name-Card_One~Card_Two   those cards by name (_ is a space, ~ separates): what is unread, and which are fully read
window.addEventListener('load', () => setTimeout(() => {
  const out = [];
  try {
    const Q = (new URLSearchParams(location.search).get('q') || 'sum');
    const real = (window.__real || []);
    const src0 = [...document.scripts].map(s => s.textContent).join('\n'), src = src0.toLowerCase();
    G = buildGame([0, 1].map(i => ({ name: 'P' + i, bot: true, entries: [{ card: real[0], n: 10, cmdr: false }] })), 40, false);
    // which cards are in the built-in decks
    const inDeck = new Map();
    { const by = new Map(real.map(c => [c.name.toLowerCase(), c])); for (const c of real) if (c.name.includes(' // ')) { const k = c.name.split(' // ')[0].toLowerCase(); if (!by.has(k)) by.set(k, c); }
      for (const s of STARTERS) for (const it of parseList(s.list)) { const c = by.get(it.name.toLowerCase()); if (c && !/\bBasic\b/.test(c.type)) inDeck.set(c.name, (inDeck.get(c.name) || '') + (s.key.split('-')[1] || s.key)); } }
    // every regular expression written out in the game's code that looks like it reads rules text
    const READERS = [];
    for (const m of src0.matchAll(/\/((?:\\.|\[(?:\\.|[^\]\\\n])*\]|[^\/\\\n\[*])(?:\\.|\[(?:\\.|[^\]\\\n])*\]|[^\/\\\n\[])*)\/[gimsuy]{0,4}/g)) {
      const body = m[1]; if (body.length < 14 || body.length > 900) continue;
      const words = body.replace(/\\[a-zA-Z]/g, ' ').replace(/[^a-zA-Z' ]+/g, ' ').split(/\s+/).filter(w => w.length >= 4);
      if (words.length < 2) continue;
      let re; try { re = new RegExp(body, 'i'); } catch (e) { continue; }
      if (re.test('') || re.test('xyzzy plugh') || re.test('<div class="row">')) continue;
      READERS.push({ re, anchored: /^\^|\(\?:\^\|\\n\)/.test(body), body });
    }
    // The game takes the full stop off a sentence before it reads it, and reads a line sentence by sentence: so does this.
    const readBy = (line, name) => {
      const tryV = l => {
        const variants = [l, l + '.', l.replace(/~/g, name), l.replace(/~/g, 'this creature')];
        for (const r of READERS) for (const v of variants) { const m = v.match(r.re); if (m && (r.anchored || m[0].length >= v.length * 0.5)) return r.body; }
        return '';
      };
      const base = line.replace(/\.$/, ''), whole = tryV(base); if (whole) return whole;
      const sents = base.split(/\.\s+/);
      if (sents.length > 1) { const rs = sents.map(tryV); if (rs.every(Boolean)) return rs[0]; }
      return '';
    };
    const KNOWN_KW = /^(flying|reach|first strike|double strike|trample|deathtouch|lifelink|vigilance|haste|menace|defender|indestructible|hexproof|shroud|flash|infect|wither|toxic \d+|shadow|horsemanship|skulk|ward \{\d+\}|protection from .+|prowess|myriad|fear|intimidate|(island|swamp|mountain|forest|plains)walk)$/i;
    const kwName = p => p.replace(/\s*(\{[^}]+\})+.*$/, '').replace(/\s+\d+$/, '').replace(/\s*[—–-]\s*.*$/, '').replace(/\s+x$/i, '').trim().toLowerCase();
    const kwCache = new Map();
    const kwInCode = w => { if (!w) return true; if (!kwCache.has(w)) kwCache.set(w, new RegExp("[\\^/|(' \"`:]" + w.replace(/[^a-z' ]/g, '').replace(/ /g, '[ \\\\]+') + "\\b").test(src)); return kwCache.get(w); };
    const PARSED = new Map(); let curCard = '', curPop = false;
    const HEADS = new Map(); const STAT = new Map(); const CULP = new Map(), CSEEN = new Set();
    const progOf = e => { try { let pr = effectProgram(e); if (pr.manual.length && /\bthat (much|many)\b/i.test(e)) { const p2 = effectProgram(e.replace(/\bthat (much|many)\b/gi, '2')); if (p2.manual.length < pr.manual.length) pr = p2; } if (Q === 'culprit' && pr.manual.length && !CSEEN.has(curCard + '|' + e)) { CSEEN.add(curCard + '|' + e); const bad = [];
        const fineProg = t => { try { return !effectProgram(t).manual.length; } catch (x) { return false; } };
        const fineAlone = t => fineProg(t + '.');
        for (const ln of e.split('\n')) { const ss = ln.split(/(?<=\.)\s+/).map(q => q.trim().replace(/\.$/, '')).filter(Boolean);
          for (let i = 0; i < ss.length; i++) { const s1 = ss[i];
            if (fineAlone(s1)) continue;
            // a sentence that only means something beside its neighbour: "You may pay {2}. If you do, …"  "Otherwise, …"
            if (i + 1 < ss.length && fineProg(s1 + '. ' + ss[i + 1] + '.')) { i++; continue; }
            if (i > 0 && fineProg(ss[i - 1] + '. ' + s1 + '.')) continue;
            const core = s1.replace(/^(?:then )?(?:if|when) (?:you|they|that player|the player) (?:do|does|don't|doesn't|can't|cannot), /i, '').replace(/^otherwise, /i, '').replace(/^then /i, '');
            if (core !== s1 && fineAlone(core)) continue;
            if (/^(?:you|that player|they|its controller|any player) may (?:pay|sacrifice|discard|exile|return|remove|tap|reveal)\b/i.test(core) && i + 1 < ss.length && /^(?:if|when) /i.test(ss[i + 1])) continue;      // a price: what it buys is the sentence to look at
            bad.push(core);
          } }
        for (const k0 of (bad.length ? bad : ['(only as a chain) ' + pr.manual[0]])) { const k = norm(k0), v = CULP.get(k) || { n: 0, pop: 0, eg: curCard }; v.n++; if (curPop) v.pop++; CULP.set(k, v); } }
      if (Q === 'parsed') for (const st of pr.steps) { if (st.op === 'manual') continue; const { text, ...rest } = st; const k = st.op + '\t' + norm(text || ''); const v = PARSED.get(k) || { n: 0, pop: 0, eg: curCard, js: JSON.stringify(rest, (kk, vv) => vv instanceof RegExp ? String(vv) : vv).slice(0, 400), T: JSON.stringify((pr.T || []).map(t => t.raw || t)).slice(0, 160) }; v.n++; if (curPop) v.pop++; PARSED.set(k, v); } return pr; } catch (er) { return { manual: ['(error) ' + er.message], steps: [] }; } };

    // One card → [{ tag, line, why }]. Tags ending in a space or ~ are understood; the others are not.
    // A card with two parts is read only when both parts are: the other face, the other half, the adventure.
    // A card whose text comes in bands (a leveler, a Spacecraft, a Class) is read band by band.
    function auditCard(c) {
      const rows = auditOne(c), seen = new Set(rows.map(r => r.tag + '|' + r.line));
      const more = v => { for (const r of auditOne(v)) { const k = r.tag + '|' + r.line; if (!seen.has(k)) { seen.add(k); rows.push(r); } } };
      let other = null; try { other = layoutOf(c) ? faceCard(c, 1) : null; } catch (e) { other = null; }
      if (other && other !== c) rows.push(...auditOne(other));
      let bd = null; try { bd = bandsOf({ ...c, img: '', sm: '', back: '' }); } catch (e) { bd = null; }
      if (bd) for (const d of bd.bands) { try { more(bandCard({ ...c, img: '', sm: '', back: '' }, d.lo)); } catch (e) { rows.push({ tag: '!!', line: '(reading a band)', why: e.message }); } }
      return rows;
    }
    function auditOne(c) {
      const card = { ...c, img: '', sm: '', back: '' }, type = (card.type || '').split(' // ')[0], spell = /\b(Instant|Sorcery)\b/.test(type), rows = [];
      curCard = c.name; curPop = !!(c.rank && c.rank <= 3000);
      const add = (tag, line, why) => rows.push({ tag, line, why: why || '' });
      let lines; try { lines = linesOf({ card, chosen: /the chosen type/i.test(card.text || '') ? 'Elf' : undefined }); } catch (e) { add('!!', '(reading the card)', e.message); return rows; }
      let st = null, abs = [], mana = [], grants = { team: [], host: [], self: [], status: new Map() };
      try { st = spell ? spellText(card) : null; abs = abilitiesOf(card); mana = manaAbilities(card); grants = cardGrants(card); } catch (e) { add('!!', '(reading the card)', e.message); return rows; }
      const name = card.name.split(' // ')[0]; let g2 = null, whole = null;
      for (const l of lines) {
        if (!/[.:]/.test(l) && l.length <= 90 && !/^•/.test(l)) {                       // a keyword line
          if (/^choose (one|two|three|one or both|one or more|any number|up to \w+)\b/i.test(l)) { add('S ', l); continue; }
          const parts = l.split(/[,;]\s*/).map(s => s.trim()).filter(Boolean);
          const unk = parts.filter(p => !kwKnown(p));
          if (unk.length) unk.forEach(p => add('K?', p, kwName(p))); else add('K ', l);
          continue;
        }
        if (spell) {
          if (/^choose (one|two|three|one or both|one or more|any number|up to \w+)\b/i.test(l)) { add('S ', l); continue; }
          const body = l.replace(/^•\s*/, '');
          if (st.pre.includes(l) || (st.modes || []).includes(body)) {
            const pr = progOf(body);
            if (pr.manual.length && st.pre.includes(l) && st.pre.length > 1) { whole = whole || progOf(st.pre.join('\n')); const left = pr.manual.filter(mm => whole.manual.includes(mm)); if (!whole.manual.length || !left.length && whole.manual.every(mm => !l.includes(mm))) { add('S ', l); continue; } }
            if (pr.manual.length) pr.manual.forEach(mm => add('Sm', mm, l)); else add('S ', l); continue;
          }
          if (/^•/.test(l)) { add('Sm', body, 'a mode the spell does not offer'); continue; }
          add('S ', l); continue;
        }
        if (isTrigLine(l)) {
          if (!trigWatched(l)) { add('T-', l.split(/, /)[0], l); continue; }
          if (Q === 'heads') { const k = norm(l.split(/, /)[0]); const v = HEADS.get(k) || { n: 0, pop: 0, eg: c.name }; v.n++; if (curPop) v.pop++; HEADS.set(k, v); }
          if (/ (?:is tapped|taps? an? [a-z ]+) for mana, /i.test(l)) { add('T ', l); continue; }
          const eff = trigEffectOf(l), e2 = (eff.includes(' •') ? eff.split(/\s*•\s*/).slice(1).map(t => t.replace(MODE_NAME, '')).join('\n') : eff.replace(/ unless that player pays \{(?:\d+|X)\}.*$/i, ''));
          const pr = progOf(e2);
          if (pr.manual.length) pr.manual.forEach(mm => add('Tm', mm, l)); else add('T ', l);
          continue;
        }
        const am = l.match(/^([^:."]+): (.+)$/);
        if (am && (/\{|^sacrifice|^pay |^discard|^remove|^exile|^tap |^return|^put |^reveal/i.test(am[1]) || /^[+−–-]?(\d+|X)$/.test(am[1]))) {
          if (/^add /i.test(am[2])) { if (mana.length || abs.some(a => a.label.startsWith(am[1] + ': '))) add('M ', l); else add('M?', am[1].replace(/\{[^}]+\}/g, '{m}') + ': Add …', l); continue; }
          const ab = abs.find(a => a.label.startsWith(am[1] + ': ') || (a.kind === 'loyalty' && a.label.startsWith(am[1] + ':')));
          if (!ab) { add('A-', am[1].replace(/\{[^}]+\}/g, '{m}'), l); continue; }
          const co = ab.cost || {}; let ok = true;
          for (const o of (co.other || [])) { add('Ac', o, l); ok = false; }
          const pr = ab.effect ? progOf(ab.effect.includes(' •') ? ab.effect.split(/\s*•\s*/).slice(1).join('\n') : ab.effect) : { manual: [] };
          if (pr.manual.length) { pr.manual.forEach(mm => add('Am', mm, l)); ok = false; }
          if (ok) add('A ', l);
          continue;
        }
        if (abs.some(a => /^(Equip|Crew|Cycling|Eternalize|Embalm)/.test(a.label) && new RegExp('^' + a.kind, 'i').test(l))) { add('A ', l); continue; }
        { let gs = grants.status && grants.status.get(l);
          // "Creatures you control of the chosen type get +1/+1" reads as "Elf creatures you control get +1/+1" once a type is chosen: the game judges that line (unreadLines does the same)
          if (gs == null && /the chosen type/i.test(card.text || '')) { try { g2 = g2 || cardGrants({ ...card, id: card.id + '~audit', text: lines.join('\n') }); gs = g2.status.get(l); } catch (e) { gs = null; } }
          if (gs === 'ok') { add('G ', l); continue; } if (gs === 'part') { add('Gp', l); continue; } }
        if (staticRead(l, card)) {
          add('S~', l);
          if (Q === 'statics') {      // which pattern in the code is taken as reading this line
            const vs = [l, l.replace(/~/g, name), l.replace(/~/g, 'this creature')]; let by = '(names only: deck building or printedKeywords)';
            for (const r of staticReaders()) { let hit = false; for (const v of vs) { const mm = v.match(r.re); if (mm && (r.anchored || mm[0].length >= v.length * 0.5)) hit = true; } if (hit) { by = r.re.source.slice(0, 110); break; } }
            const k = norm(l) + '\t' + by, v = STAT.get(k) || { n: 0, pop: 0, eg: c.name }; v.n++; if (curPop) v.pop++; STAT.set(k, v);
          }
        } else add('S?', l);
      }
      return rows;
    }
    const BAD = t => !/^(K |S |T |A |M |G |S~)$/.test(t);
    const norm = s => String(s).toLowerCase().replace(/\{[^}]+\}/g, '{m}').replace(/\b\d+\b/g, 'N').replace(/\b(two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|twenty)\b/g, 'N').replace(/[+-]N\/[+-]N/g, '±N/±N').replace(/(\{m\})+/g, '{m}').slice(0, 120);
    const cards = real.filter(c => !/\bBasic\b/.test(c.type || '') || (c.text || '').length > 30);

    // pop-1-500 : every card ranked 1 to 500 that has something unread, most played first
    if (Q === 'decks' || /^has-/.test(Q) || /^name-/.test(Q) || /^deck-[urgbw]$/.test(Q) || /^pop-\d+-\d+$/.test(Q)) {
      const want = /^has-/.test(Q) ? Q.slice(4).replace(/_/g, ' ').toLowerCase() : null, dk = /^deck-/.test(Q) ? Q.slice(5) : '';
      const pop = Q.match(/^pop-(\d+)-(\d+)$/);
      const names = /^name-/.test(Q) ? new Map(Q.slice(5).split('~').map(x => [x.replace(/_/g, ' ').trim().toLowerCase(), 0])) : null;
      let n = 0, shown = 0;
      for (const c of pop ? cards.filter(c => c.rank >= +pop[1] && c.rank <= +pop[2]).sort((a, b) => a.rank - b.rank) : cards) {
        if (names) { if (!names.has(c.name.toLowerCase())) continue; names.set(c.name.toLowerCase(), 1); const rr = auditCard(c).filter(r => BAD(r.tag)); n++; if (!rr.length) out.push(`ok ${c.name} [${c.rank || ''}]`); else { shown++; out.push(`${c.name} [${c.rank || ''}] ${(c.type || '').split(' // ')[0]} ${c.mana || ''} ${c.pt || ''}`, ...rr.map(r => `  ${r.tag} ${r.line}${r.why && r.why !== r.line ? '   <= ' + r.why : ''}`)); } continue; }
        if (!want && !pop && !inDeck.has(c.name)) continue;
        if (dk && !inDeck.get(c.name).includes(dk)) continue;
        const rows = auditCard(c).filter(r => BAD(r.tag));
        if (want && !rows.some(r => (r.line + ' ' + r.why).toLowerCase().includes(want))) continue;
        n++; if (!rows.length) continue;
        if (++shown > (pop ? 4000 : 400)) break;
        out.push(`${c.name} [${inDeck.get(c.name) || (c.rank || '')}] ${(c.type || '').split(' // ')[0]} ${c.mana || ''} ${c.pt || ''}`, ...rows.map(r => `  ${r.tag} ${r.line}${r.why && r.why !== r.line ? '   <= ' + r.why : ''}`));
      }
      if (names) for (const [k, v] of names) if (!v) out.push('NOT FOUND ' + k);
      out.unshift(`cards looked at: ${n}, with something unread: ${shown}`);
    } else {
      const tallies = {}, tot = { cards: 0, clean: 0, pop: 0, popClean: 0, deck: 0, deckClean: 0, lines: 0, bad: 0 }, kinds = {};
      for (const c of cards) {
        const rows = auditCard(c), pop = c.rank && c.rank <= 3000, dk = inDeck.has(c.name);
        tot.cards++; if (pop) tot.pop++; if (dk) tot.deck++;
        let clean = true;
        for (const r of rows) {
          tot.lines++; kinds[r.tag] = (kinds[r.tag] || 0) + 1;
          if (!BAD(r.tag)) continue;
          clean = false; tot.bad++;
          const t = (tallies[r.tag] = tallies[r.tag] || new Map()), k = norm(r.tag === 'K?' ? r.why : r.line), e = t.get(k) || { n: 0, pop: 0, deck: 0, eg: c.name };
          e.n++; if (pop) e.pop++; if (dk) e.deck++; t.set(k, e);
        }
        if (clean) { tot.clean++; if (pop) tot.popClean++; if (dk) tot.deckClean++; }
      }
      const pc = (a, b) => b ? Math.round(1000 * a / b) / 10 + '%' : '-';
      out.push(`LIBRARY cards=${tot.cards} fullyRead=${tot.clean} (${pc(tot.clean, tot.cards)}) | popular(top 3000)=${tot.pop} fullyRead=${tot.popClean} (${pc(tot.popClean, tot.pop)}) | builtInDecks=${tot.deck} fullyRead=${tot.deckClean} (${pc(tot.deckClean, tot.deck)})`);
      out.push(`lines=${tot.lines} notFullyRead=${tot.bad} (${pc(tot.bad, tot.lines)})  by kind: ${Object.entries(kinds).sort().map(([k, v]) => k.trim() + '=' + v).join(' ')}`);
      out.push(`code patterns that read rules text: ${READERS.length}`);
      const NAMES = { 'Gp': 'LASTING BONUSES only partly applied', 'K?': 'KEYWORDS the game does not know', 'T-': 'TRIGGERS whose moment is not watched', 'Tm': 'TRIGGER EFFECTS left by hand', 'Am': 'ACTIVATED ABILITY EFFECTS left by hand', 'Ac': 'ABILITY COSTS left by hand', 'A-': 'ABILITIES not read at all', 'Sm': 'SPELL TEXT left by hand', 'S?': 'STATIC LINES no code looks at', 'M?': 'MANA ABILITIES not read', '!!': 'ERRORS while reading' };
      // shape-Tm-2 : the unread lines of one kind (or of Tm+Am+Sm together with "E") counted by their first words
      // like-E-create_a : the lines of that kind that start with those words
      const ms = Q.match(/^shape-(..?)-(\d)$/), ml = Q.match(/^like-(..?)-(.+)$/);
      if (ms || ml) {
        const tags = (ms || ml)[1] === 'E' ? ['Tm', 'Am', 'Sm'] : [(ms || ml)[1].replace('_', '?')];
        const head = (k, n) => k.replace(/^(you may |then |and )+/, '').split(' ').slice(0, n).join(' ');
        const m2 = new Map();
        for (const tag of tags) for (const [k, v] of (tallies[tag] || new Map())) {
          const key = ms ? head(k, +ms[2]) : k;
          if (ml && !k.replace(/^(you may |then |and )+/, '').startsWith(ml[2].replace(/_/g, ' '))) continue;
          const e = m2.get(key) || { n: 0, pop: 0, deck: 0, eg: v.eg }; e.n += v.n; e.pop += v.pop; e.deck += v.deck; m2.set(key, e);
        }
        const rows = [...m2.entries()].sort((a, b) => (b[1].pop * 4 + b[1].n) - (a[1].pop * 4 + a[1].n));
        out.push(`--- ${tags.join('+')} ${ms ? 'by first ' + ms[2] + ' words' : 'starting "' + ml[2] + '"'}: ${rows.reduce((s, r) => s + r[1].n, 0)} lines, ${rows.length} kinds ---`, ...rows.slice(0, 150).map(([k, v]) => `${v.n}× (${v.pop}p ${v.deck}d) ${k}   [${v.eg}]`));
        throw { done: true };
      }
      // dump : every unread line of every kind, one per row: kind, how many cards, popular, in decks, the line, an example card
      // culprit : among effects left by hand, the single sentences the game does not understand on their own, most cards first
      if (Q === 'culprit') { for (const [k, v] of [...CULP].sort((a, b) => (b[1].n + 4 * b[1].pop) - (a[1].n + 4 * a[1].pop))) out.push([v.n, v.pop, k, v.eg].join('\t')); throw { done: true }; }
      if (Q === 'heads') { for (const [k, v] of [...HEADS].sort((a, b) => (b[1].n + 4 * b[1].pop) - (a[1].n + 4 * a[1].pop))) out.push([v.n, v.pop, k, v.eg].join('\t')); throw { done: true }; }
      if (Q === 'statics') { for (const [k, v] of [...STAT].sort((a, b) => (b[1].n + 4 * b[1].pop) - (a[1].n + 4 * a[1].pop))) out.push([v.n, v.pop, k, v.eg].join('\t')); throw { done: true }; }
      if (Q === 'parsed') { for (const [k, v] of PARSED) out.push([k, v.n, v.pop, v.eg, v.js, v.T].join('\t')); throw { done: true }; }
      if (Q === 'dump') { for (const tag of Object.keys(tallies)) for (const [k, v] of tallies[tag]) out.push([tag, v.n, v.pop, v.deck, k, v.eg].join('\t')); throw { done: true }; }
      const mt = Q.match(/^n?top-(..)-(\d+)$/), N = mt ? +mt[2] : 40, byN = /^ntop/.test(Q);
      for (const tag of Object.keys(NAMES)) {
        if (mt && mt[1].replace('_', '?') !== tag) continue;
        const t = tallies[tag]; if (!t) continue;
        const W = v => byN ? v.pop * 4 + v.n : v.deck * 1000 + v.pop * 30 + v.n, rows = [...t.entries()].sort((a, b) => W(b[1]) - W(a[1]));
        const sum = rows.reduce((s, r) => s + r[1].n, 0);
        out.push(`--- ${NAMES[tag]}: ${sum} lines, ${t.size} kinds ---`, ...rows.slice(0, N).map(([k, v]) => `${v.n}× (${v.pop} popular, ${v.deck} in decks) ${k}   [${v.eg}]`));
      }
    }
  } catch (e) { if (!e.done) out.push('EXCEPTION ' + e.message + '\n' + e.stack); }
  document.body.insertAdjacentHTML('beforeend', '<pre id="testout">' + esc(out.join('\n')) + '\nEND</pre>');
}, 1500));
