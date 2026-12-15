// Brute force: every card handed in as window.__real is really played in a small game of its own.
// It is read, cast (or played, if a land), resolved, taken through every step of a turn, its mana and other abilities
// are used, things happen around it (draw, discard, life, another spell, a land, creatures dying, tokens), it attacks,
// it blocks, two turns pass, it leaves the battlefield, and the table is drawn. Anything that throws an error, never
// finishes, or leaves the game in a broken state is listed with the card's name.
//   ?from=0&to=4000  which cards of the list to do
window.addEventListener('load', () => setTimeout(async () => {
  const Q = new URLSearchParams(location.search), ALL = (window.__real || []).length, CH = /^c[0-9]+$/.test(Q.get('from') || '') ? +Q.get('from').slice(1) : -1, SIZE = Math.ceil(ALL / (+Q.get('to') || 1)), FROM = CH >= 0 ? CH * SIZE : +(Q.get('from') || 0), TO = CH >= 0 ? (CH + 1) * SIZE : +(Q.get('to') || 1e9);
  const rows = [], stat = { cards: 0, clean: 0, cast: 0, notCast: 0, exc: 0, stuck: 0, bad: 0, onTable: 0, resolved: 0, abilitiesUsed: 0, attacked: 0 };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  let cur = '', lastToast = '';
  const note = (kind, step, msg) => { rows.push([kind, step, String(msg).replace(/\s+/g, ' ').replace(/\d+/g, 'N').slice(0, 110), cur].join('\t')); stat[kind === 'EXC' ? 'exc' : kind === 'STUCK' ? 'stuck' : kind === 'BAD' ? 'bad' : 'notCast']++; };
  const show = done => { const el = document.getElementById('testout'); const txt = `STAT ${JSON.stringify(stat)} range=${FROM}-${TO}${done ? ' DONE' : ''}\n` + rows.join('\n') + '\nEND'; if (el) el.textContent = txt; else document.body.insertAdjacentHTML('beforeend', '<pre id="testout"></pre>'), document.getElementById('testout').textContent = txt; };
  try {
    // every question the game can ask is answered at once
    pickOption = async () => 0; confirmBox = async () => true; askText = async (t, d) => d; pickMany = async (t, labels, checked) => (checked && checked.some(Boolean) ? labels.map((l, i) => i).filter(i => checked[i]) : labels.length ? [0] : []);
    pickPlayer = async (t, choices, def) => (def != null ? def : choices[0]); pickCards = async (t, items, o) => items.slice(0, (o && o.need) || 1).map(i => i.uid); playersEffect = async () => null; askAssign = async () => { };
    toast = m => { lastToast = String(m); };
    const realRender = render; render = () => { };
    let seq = 0;
    const mk = (name, type, mana, text, pt, cmc) => ({ id: 'brute-' + (++seq), name, mana: mana || '', cmc: cmc || 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '' });
    const forest = mk('Forest', 'Basic Land — Forest', '', '({T}: Add {G}.)');
    const bear = () => mk('Bear', 'Creature — Bear', '{1}{G}', '', '2/2', 2);
    const put = (card, p) => { const x = inst(card, p); delete x.sick; G.players[p].z.battlefield.push(x); return x; };
    const give = (card, p, zone) => { const x = inst(card, p); G.players[p].z[zone || 'hand'].push(x); return x; };
    const rich = () => { for (const pl of G.players) pl.pool = { W: 40, U: 40, B: 40, R: 40, G: 40, C: 40 }; };
    // The table is not drawn here, and drawing it is what looks for creatures with lethal damage (rule 704), so that is
    // done by hand after each thing resolves: without it Apex Altisaur went on fighting a Bear that should have been dead.
    const drain = async () => { for (let i = 0; i < 40 && stackItems().length; i++) { rich(); stat.resolved++; await resolveTop(); if (G.rules) checkState(); } if (stackItems().length) throw new Error('the stack never empties'); };
    const main = () => { G.active = 0; G.phase = 'main1'; delete G.blkDone; delete G.blkGo; G.passed = []; rich(); G.players[0].landsPlayed = 0; G.players[0].energy = 9; };
    const errsSeen = () => window.__errs.length;
    const wasCast = new Set(), ct0 = castTriggers; castTriggers = function (uid) { wasCast.add(uid); return ct0.apply(this, arguments); };
    const step = async (name, fn) => {
      const e0 = errsSeen();
      try {
        const r = await Promise.race([Promise.resolve().then(fn), wait(4000).then(() => 'TIMEOUT')]);
        if (r === 'TIMEOUT') { note('STUCK', name, 'never finished'); resolving = false; tickBusy = false; try { closeOverlay(); } catch (e) { } G.stk = []; for (const pl of G.players) pl.z.stack = []; return false; }
      } catch (e) { note('EXC', name, e && e.message || e); resolving = false; tickBusy = false; G.stk = []; for (const pl of G.players) pl.z.stack = []; return false; }
      for (const m of window.__errs.slice(e0)) note('EXC', name, m);
      return true;
    };
    const sane = name => {
      for (const pl of G.players) {
        if (!Number.isFinite(pl.life) || !Number.isFinite(pl.poison || 0)) note('BAD', name, 'a life or poison total is not a number');
        for (const z in pl.z) for (const y of pl.z[z]) {
          if (!y || !y.card) { note('BAD', name, 'an empty slot in ' + z); continue; }
          if (z === 'battlefield') { for (const k in y.counters) if (!Number.isFinite(y.counters[k])) note('BAD', name, 'a counter that is not a number: ' + k); if (isCreature(y)) { const v = pt(y, G.players.indexOf(pl)); if (!Number.isFinite(v[0]) || !Number.isFinite(v[1])) note('BAD', name, 'power or toughness is not a number'); } }
        }
      }
    };
    const ONLY = Q.get('only') ? Q.get('only').split('|') : null;                // ?only=Name|Name : just these cards, with their text and the game log
    const cards = (ONLY ? (window.__real || []).filter(c => ONLY.includes(c.name)) : (window.__real || []).slice(FROM, TO)).map(c => ({ ...c, img: '', sm: '', back: '' }))
      .flatMap(c => { let o = null; try { o = layoutOf(c) ? faceCard(c, 1) : null; } catch (e) { } return o && o !== c ? [c, o] : [c]; });      // the second part of a two-part card is played as a card of its own as well
    showTab('play');
    for (const c of cards) {
      cur = c.name; stat.cards++; const before = rows.length; console.log("CARD " + (FROM + stat.cards - 1) + " " + cur);
      const type = (c.type || '').split(' // ')[0], isLand = /\bLand\b/.test(type), isSpell = /\b(Instant|Sorcery)\b/.test(type);
      // 1. read it
      await step('read', () => { trigLines(c); abilitiesOf(c); manaAbilities(c); cardGrants(c); printedKeywords(c); const st = spellText(c); effectProgram([...st.pre, ...(st.modes || [])].join('\n')); for (const l of trigLines(c)) { const m = l.match(/^(?:when|whenever|at) [^,]+, (.+)$/i); if (m) effectProgram(m[1]); } });
      // 2. a table to play it on
      G = buildGame([0, 1].map(i => ({ name: 'P' + i, bot: false, entries: [{ card: forest, n: 30, cmdr: false }] })), 40, false);
      G.rules = true; main();
      for (let i = 0; i < 4; i++) put(forest, 0);
      const mine = [put(bear(), 0), put(bear(), 0)], theirs = [put(bear(), 1), put(bear(), 1)];
      // something of every kind on both sides and in both graveyards, so that spells and abilities find targets
      for (const p of [0, 1]) {
        put(mk('Relic', 'Artifact', '{1}', ''), p); put(mk('Charm', 'Enchantment', '{1}', ''), p); put(mk('Hawk', 'Creature — Bird', '{1}{W}', 'Flying', '1/1', 2), p);
        put(mk('Golem', 'Artifact Creature — Golem', '{3}', '', '3/3', 3), p); put(mk('Old King', 'Legendary Creature — Human Noble', '{2}{W}', '', '2/2', 3), p).tapped = p === 1;
        const w = put(mk('Walker', 'Legendary Planeswalker — Test', '{3}', '', '', 3), p); w.counters = { loyalty: 4 };
        const host = put(mk('Ox', 'Creature — Ox', '{2}', '', '1/4', 2), p); put(mk('Blade', 'Artifact — Equipment', '{1}', 'Equipped creature gets +1/+1.\nEquip {1}'), p).att = host.uid; put(mk('Ward', 'Enchantment — Aura', '{W}', 'Enchant creature\nEnchanted creature gets +0/+1.'), p).att = host.uid;
        put(mk('Tower', 'Land', '', '{T}: Add {C}.'), p);
        for (const t of [['Bear', 'Creature — Bear', '2/2'], ['Shock', 'Instant'], ['Rite', 'Sorcery'], ['Forest', 'Basic Land — Forest'], ['Relic', 'Artifact'], ['Charm', 'Enchantment'], ['Walker', 'Legendary Planeswalker — Test']]) give(mk(t[0], t[1], '{1}', '', t[2] || '', 1), p, 'graveyard');
        give(bear(), p, 'exile');
      }
      const x = give(c, 0), here = () => findInst(x.uid), onTable = () => { const f = here(); return f && f.zone === 'battlefield' ? f : null; };
      // 3. cast or play it
      lastToast = '';
      wasCast.delete(x.uid);
      await step('cast', async () => { await playCard(here()); await drain(); });
      let f1 = here();
      if (f1 && f1.zone === 'hand' && /no legal target/.test(lastToast) && /\bInstant\b/.test(type)) {      // perhaps it wants a spell to aim at (a counterspell): the opponent casts one
        await step('cast in response', async () => { const s = inst(mk('Volley', 'Sorcery', '{1}{R}', 'Volley deals 1 damage to each opponent.', '', 2), 1); G.players[1].z.stack.push(s); (G.stk = G.stk || []).push(s.uid); lastToast = ''; await playCard(here()); await drain(); });
        f1 = here();
      }
      // back in the hand after it was cast (buyback, a creature that returns itself) is the card working, not the card failing
      if (f1 && f1.zone === 'hand' && !wasCast.has(x.uid)) note('NOCAST', 'cast', lastToast.replace(c.name.split(' // ')[0], '~') || 'stayed in hand, no reason given'); else { stat.cast++; if (f1 && f1.zone === 'hand') stat.backInHand = (stat.backInHand || 0) + 1; }
      sane('cast');
      if (onTable()) { stat.onTable++;
        // 4. every step of a turn
        await step('steps', async () => { for (const [a, b] of [['upkeepMine', 'upkeepAny'], ['drawMine', 'drawAny'], ['mainMine', 'mainAny'], ['combatMine', 'combatAny'], ['main2Mine', 'main2Any'], ['endMine', 'endAny']]) { rich(); stepTriggers(a, b); await drain(); } });
        // 5. its abilities
        if (onTable() && manaAbilities(c).length) await step('mana', async () => { main(); const f = onTable(); f.x.tapped = false; delete f.x.sick; await tapForMana(f.x, f.p); await drain(); const g = onTable(); if (g) { g.x.tapped = false; delete g.x.mt; } });
        const abs = abilitiesOf(c).filter(a => !a.zone || a.zone === 'battlefield');
        for (let i = 0; i < abs.length && i < 6 && onTable(); i++) await step('ability ' + (i + 1), async () => { main(); const f = onTable(); f.x.tapped = false; delete f.x.sick; delete f.x.loyT; if (await activate(f, abs[i])) stat.abilitiesUsed++; await drain(); });
        // 5b. abilities of the card in hand (channel, cycling) and in the graveyard, each on a copy of its own
        for (const zone of ['hand', 'graveyard']) { const zabs = abilitiesOf(c).filter(a => a.zone === zone); for (let i = 0; i < zabs.length && i < 3; i++) await step('ability in ' + zone + ' ' + (i + 1), async () => { main(); G.players[0].energy = 9; const y = give(c, 0, zone); if (await activate(findInst(y.uid), zabs[i])) stat.abilitiesUsed++; await drain(); }); }
        // 6. things happening around it
        await step('events', async () => {
          main(); draw(0, 1); await drain(); draw(1, 2); await drain();
          const d = G.players[0].z.hand[0]; if (d) { moveInst(d.uid, 0, 'graveyard'); await drain(); }
          const d1 = G.players[1].z.hand[0]; if (d1) { moveInst(d1.uid, 1, 'graveyard'); await drain(); }
          G.players[0].life += 2; gainedLife(0, 2); await drain(); G.players[0].life -= 1; lostLife(0, 1); await drain(); G.players[1].life -= 1; lostLife(1, 1); await drain();
          main(); const sp = give(bear(), 0); await playCard(findInst(sp.uid)); await drain();
          main(); const ld = give(forest, 0); await playCard(findInst(ld.uid)); await drain();
          main(); makeTok(0, mk('Soldier', 'Token Creature — Soldier', '', '', '1/1'), 1); await drain();
          const g0 = findInst(theirs[0].uid); if (g0 && g0.zone === 'battlefield') { moveInst(theirs[0].uid, 1, 'graveyard'); await drain(); }
          const g1 = findInst(mine[0].uid); if (g1 && g1.zone === 'battlefield') { watchSac(g1.x, 0); moveInst(mine[0].uid, 0, 'graveyard'); await drain(); }
          const gy = G.players[0].z.graveyard[0]; if (gy) { moveInst(gy.uid, 0, 'exile'); await drain(); }
        });
        sane('events');
        // 7. combat: it attacks, then it blocks
        if (onTable() && isCreature(onTable().x)) {
          await step('attack', async () => { main(); const f = onTable(); f.x.tapped = false; delete f.x.sick; G.phase = 'attack'; await toggleAttack(f.x, f.p, 1); if (f.x.atkP != null) stat.attacked++; for (let i = 0; i < 6 && /^(attack|block|damage)$/.test(phase()); i++) { nextPhase(); await drain(); } endCombat(); });
          await step('block', async () => {
            const f = onTable(), a = findInst(theirs[1].uid); if (!f || f.p !== 0 || !a || a.zone !== 'battlefield') return;
            G.active = 1; G.phase = 'attack'; delete G.blkDone; f.x.tapped = false; a.x.tapped = false; delete a.x.sick; rich();
            await toggleAttack(a.x, 1, 0); nextPhase(); await drain();
            if (phase() === 'block' && !cantBlock(f.x, 0, a.x, 1)) f.x.blk = a.x.uid;
            for (let i = 0; i < 6 && /^(attack|block|damage)$/.test(phase()); i++) { nextPhase(); await drain(); } endCombat();
          });
          sane('combat');
        }
        // 8. two turns go by
        await step('turns', async () => { main(); G.phase = 'end'; for (let t = 0; t < 2; t++) { endTurn(); await drain(); for (let i = 0; i < 12 && phase() !== 'end'; i++) { rich(); nextPhase(); await drain(); } } });
        sane('turns');
        // 9. it leaves
        if (onTable()) await step('leaves', async () => { const f = onTable(); moveInst(f.x.uid, f.x.owner, 'graveyard'); await drain(); });
      } else if (!isSpell && !isLand && f1 && f1.zone === 'stack') note('STUCK', 'cast', 'still on the stack');
      // 10. a card with two parts: each way of playing its other part, from the hand and from the graveyard; and turning over and back
      if (layoutOf(c)) {
        await step('other part', async () => {
          for (const zone of ['hand', 'graveyard']) {
            const n = partsOf(give(c, 0, zone), zone).length;
            for (let i = 0; i < n; i++) { main(); const y = give(c, 0, zone), pt = partsOf(y, zone)[i]; if (!pt || !pt.view) continue; await castView(findInst(y.uid), pt.view, pt.opt || {}); await drain(); }
          }
          if (twoSided(c)) {
            main(); const t = put(c, 0); checkState(); await drain();
            transformNow(t, 0, { force: true }); checkState(); await drain();
            for (const [a, b] of [['upkeepMine', 'upkeepAny'], ['endMine', 'endAny']]) { rich(); stepTriggers(a, b); await drain(); }
            const g = findInst(t.uid); if (g && g.zone === 'battlefield') { transformNow(g.x, g.p, { force: true }); checkState(); await drain(); }
            const g2 = findInst(t.uid); if (g2 && g2.zone === 'battlefield') { if (!g2.x.flipped) transformNow(g2.x, g2.p, { force: true }); moveInst(t.uid, 0, 'graveyard'); await drain(); }
          }
        });
        sane('other part');
      }
      sane('end');
      await step('draw the table', () => { realRender(); });
      if (rows.length === before) stat.clean++;
      if (ONLY) { rows.push('TEXT | ' + c.name + ' | ' + c.type + ' | ' + String(c.text).split('\n').join(' / ')); rows.push(...(G.log.length > 60 ? [...G.log.slice(0, 30), { msg: '…' }, ...G.log.slice(-30)] : G.log).map(l => 'LOG | ' + l.msg)); }
      if (stat.cards % 100 === 0) { show(false); await wait(1); }
    }
  } catch (e) { rows.push(['EXC', 'harness', (e.message + ' ' + (e.stack || '')).replace(/\s+/g, ' ').slice(0, 300), cur].join('\t')); }
  show(true);
  const top = setTimeout(() => { }, 0); for (let i = 0; i <= top; i++) { clearTimeout(i); clearInterval(i); }      // nothing left to wait for, so the browser can stop
}, 1500));
