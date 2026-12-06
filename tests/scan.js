// Reads every real card saved on this PC and reports which lines of rules text the game does not act on.
window.addEventListener('load', () => setTimeout(() => {
  const out = [], tally = (m, k) => m.set(k, (m.get(k) || 0) + 1);
  try {
    const cards = (window.__real || []).map(c => ({ ...c, img: '', sm: '', back: '' }));
    G = buildGame([0, 1].map(i => ({ name: 'P' + i, bot: true, entries: [{ card: cards[0], n: 10, cmdr: false }] })), 40, false);
    const kwSeen = new Map(), unknown = new Map(), manual = new Map(); let lines = 0, okLines = 0, cardsFull = 0;
    const WATCH = [/^whenever (?:an?|another|one or more(?: other)?|(?:~|this creature) or another) .+? (?:enters?|attacks?|dies|die|deals? combat damage to (?:a player|an opponent|you))[^,]*, (.+)$/i, /^whenever (?:you|an opponent|a player) (?:draws? a card|discards? a card|loses? life|gains? life)[^,]*, (.+)$/i, /^whenever (?:equipped|enchanted) creature (?:attacks|deals combat damage to (?:a player|an opponent)), (.+)$/i, /^whenever (?:you draw your|an opponent draws their) second card each turn, (.+)$/i, /^whenever you (?:play a land from exile or )?cast a spell from exile, (.+)$/i];
    const KWORDS = /^(flying|reach|first strike|double strike|trample|deathtouch|lifelink|vigilance|haste|menace|defender|indestructible|hexproof|shroud|flash|infect|wither|toxic|ward|protection|prowess|myriad|partner|flashback|kicker|multikicker|convoke|cycling|equip|enchant|cascade|storm|delve|affinity|improvise|landfall|eminence|job select|living weapon|for mirrodin|bestow|crew|exalted|annihilator|undying|persist|evoke|emerge|suspend|rebound|dredge|unearth|morph|megamorph|disguise|ninjutsu|changeling|devoid|afterlife|fabricate|riot|mentor|training|backup|encore|escape|foretell|boast|adapt|amass|explore|investigate|connive|blitz|casualty|squad|prototype|toxic|corrupted|battle cry|modular|graft|evolve|extort|overload|scavenge|bloodthirst|bushido|flanking|banding|rampage|soulbond|miracle|madness|buyback|echo|fading|vanishing|cumulative upkeep|phasing|horsemanship|shadow|skulk|fear|intimidate|landwalk|\w+walk|outlast|dash|exploit|renown|awaken|ingest|surge|emerge|escalate|melee|crew|fabricate|partner with|embalm|eternalize|afflict|ascend|assist|jump-start|spectacle|riot|companion|mutate|daybreak|nightbound|disturb|decayed|cleave|training|compleated|reconfigure|read ahead|enlist|ravenous|unleash|living metal|more than meets the eye|for mirrodin!|backup|bargain|craft|offspring|impending|gift|saddle|spree|plot|freerunning|harmonize|warp|station|mobilize|start your engines|exhaust|max speed|tiered|double team|friends forever|choose a background|doctor's companion|haunt|hideaway|champion|changeling|totem armor|umbra armor|level up|retrace|replicate|splice|entwine|sunburst|vanguard|transmute|forecast|recover|ripple|split second|absorb|aura swap|fortify|frenzy|gravestorm|poisonous|transfigure|conspire|devour|prowl|reinforce|wither|unearth|rebound|undaunted|improvise|aftermath|web-slinging|sneak)\b/i;
    for (const c of cards) {
      if (/\bLand\b/.test(c.type || '') && !/Creature/.test(c.type || '')) continue;
      let all = true;
      const isSpell = /\b(Instant|Sorcery)\b/.test((c.type || '').split(' // ')[0]);
      if (isSpell) {
        const st = spellText(c), prog = effectProgram([...st.pre, ...(st.modes || [])].join('\n'));
        lines += prog.steps.length; okLines += prog.steps.length - prog.manual.length;
        prog.manual.forEach(s => { tally(manual, s.replace(/\d+/g, 'N').slice(0, 90)); all = false; });
      } else for (const line of trigLines(c)) {
        lines++;
        const kwOnly = line.split(/[,;]\s*/).every(part => KWORDS.test(part.trim()));
        if (kwOnly) { okLines++; line.split(/[,;]\s*/).forEach(part => { const k = (part.trim().match(KWORDS) || [''])[0].toLowerCase(); if (!KEYWORDS.includes(k) && !/^(equip|enchant|flashback|kicker|multikicker|convoke|cycling|partner|landfall|eminence|job select|living weapon|for mirrodin|cascade|changeling|affinity|improvise|exalted|eternalize|embalm|crew|graft|modular)/.test(k)) tally(kwSeen, k); }); continue; }
        let eff = null, m;
        for (const k in TRIG) if ((m = line.match(TRIG[k]))) { eff = m[1]; break; }
        if (eff == null && (m = line.match(CAST_RE))) eff = m[5];
        if (eff == null) for (const re of WATCH) if ((m = line.match(re))) { eff = m[1]; break; }
        if (eff == null && (m = line.match(/^whenever you gain life[^,]*, (.+)$/i))) eff = m[1];
        if (eff == null && (m = line.match(/^whenever (?:you cast your|an opponent casts their) (?:second|third) spell each turn, (.+)$/i))) eff = m[1];
        if (eff == null) { const ab = abilitiesOf(c).find(a => line.includes(': ') && a.effect && line.replace(/~/g, '').includes(a.effect.replace(/~/g, '').slice(0, 20))); if (ab) eff = ab.effect; }
        if (eff != null) {
          const e2 = eff.includes(' •') ? eff.split(/\s*•\s*/).slice(1).join('\n') : eff.replace(/ unless that player pays \{\d+\}.*$/i, '');
          const prog = effectProgram(e2);
          if (prog.manual.length) { all = false; prog.manual.forEach(s => tally(manual, s.replace(/\d+/g, 'N').slice(0, 90))); } else okLines++;
          continue;
        }
        if (manaAbilities(c).length && /: add /i.test(line)) { okLines++; continue; }
        if (cardGrants(c).length && /\b(get|gets|have|has|gain|gains)\b/i.test(line) && !/^(when|whenever|at) /i.test(line)) { okLines++; continue; }
        if (/enters(?: the battlefield)? tapped|enters with|costs? \{\d+\} less|can't attack you|can't be blocked|can't block|doesn't untap|you may play an additional land|no maximum hand size|^as (?:~|this [a-z]+) enters, choose (?:a color|a creature type)|^as (?:~|this [a-z]+) enters, choose (?:a creature type|[A-Z][a-z]+ or [A-Z][a-z]+)|is the chosen type in addition|^this spell can't be countered|you may play lands from your graveyard|from the top of your library|top card of your library (?:any time|revealed)|spells you control can.t be countered|your opponents control enter tapped|you gain twice that much life|counters would be put on a creature you control|would put one or more counters on a permanent you control|as though they had flash|can't cast spells during your turn|tokens would be created under your control|^equipped creature (?:gets|has)|^enchanted creature (?:gets|has)/i.test(line)) { okLines++; continue; }
        all = false;
        const shape = /^(when|whenever|at the beginning) /i.test(line) ? 'TRIGGER: ' + line.split(',')[0].replace(/~/g, 'this').slice(0, 80) : 'STATIC: ' + line.replace(/\d+/g, 'N').slice(0, 80);
        tally(unknown, shape);
      }
      if (all) cardsFull++;
    }
    const nonland = cards.filter(c => !(/\bLand\b/.test(c.type || '') && !/Creature/.test(c.type || ''))).length;
    const top = (map, n) => [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => `${v}× ${k}`);
    out.push(`SCAN cards=${nonland} fullyHandled=${cardsFull} (${Math.round(100 * cardsFull / nonland)}%) lines=${lines} handledLines=${okLines} (${Math.round(100 * okLines / lines)}%)`);
    out.push('KEYWORDS the game only shows, not plays:', ...top(kwSeen, 40));
    out.push('TRIGGERS / STATIC lines nothing acts on:', ...top(unknown, 45));
    out.push('EFFECT sentences left by hand:', ...top(manual, 45));
  } catch (e) { out.push('EXCEPTION ' + e.message + '\n' + e.stack); }
  document.body.insertAdjacentHTML('beforeend', '<pre id="testout">' + esc(out.join('\n')) + '\nEND</pre>');
}, 1500));
