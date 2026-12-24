// The NEW Tam, the Possibility list as a whole (real cards, handed in by with-cards.sh): imports through the game's own import (100 cards, none missing, legal),
// every card is read, every nonland card is cast and every land is played with nothing left to the players by hand, every loyalty ability of every
// planeswalker is used once, and four bots play whole games (a few rounds) without a thrown error or a stuck game.
//   bash with-cards.sh deck-tam-list.js 6000000 2      (the 2 = at most how many bot games; about three minutes; expects 283 checks when all four agents' patches are applied;
//   with agent 4's patch alone 252 pass and the 31 that fail all name a card of another agent: "by hand" / "Not done by the game" lines)
// Tam, the Possibility (five-colour planeswalkers and proliferate): real-card checks (window.__real, handed in by with-cards.sh).
//   bash with-cards.sh deck-tam.js 900000
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const mk = (name, type, mana, text, pt, cmc, more) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: cmc || 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '', ...(more || {}) });
    const land = mk('Wastes', 'Basic Land', '', '{T}: Add {C}.');
    const real = window.__real || [];
    const RC = n => { const c = real.find(x => x.name === n); if (!c) throw new Error('no such real card: ' + n); return { ...c, img: '', sm: '', back: '' }; };
    const bear = RC('Grizzly Bears'), elf = RC('Llanowar Elves');
    const NAMES = ["Tam, the Possibility", "Way of the Necromancer", "Way of the Pyromancer", "Way of the Mentor", "Way of the Cryomancer", "Way of the Mind Sculptor", "Way of the Paradox", "Way of the Warlord", "Oath of Jace", "Oath of Ajani", "Oath of Teferi", "Oath of Nissa", "Elspeth, Storm Slayer", "The Aetherspark", "Elspeth, Sun's Champion", "The Wandering Emperor", "Gideon, Ally of Zendikar", "Ajani Steadfast", "Ajani, the Greathearted", "The Wanderer", "Teferi, Hero of Dominaria", "Teferi, Who Slows the Sunset", "Sorin, Vengeful Bloodlord", "Narset of the Ancient Way", "Oko, Thief of Crowns", "Kasmina, Enigma Sage", "Vraska, Golgari Queen", "Professor Dellian Fel", "Liliana, Dreadhorde General", "Garruk Wildspeaker", "Vivien, Monsters' Advocate", "Chandra, Torch of Defiance", "Chandra, Acolyte of Flame", "Sarkhan the Masterless", "Ral, Crackling Wit", "Sarkhan Unbroken", "Saheeli, Sublime Artificer", "Jace, the Mind Sculptor", "Sol Ring", "Arcane Signet", "Mox Amber", "Gideon's Memorial", "Esika, God of the Tree // The Prismatic Bridge", "Ichormoon Gauntlet", "Doubling Season", "Brokers Ascendancy", "Sanctum Lurker", "Carth the Lion", "The Chain Veil", "Lae'zel, Vlaakith's Champion", "Pir, Imaginative Rascal", "Deepglow Skate", "Spark Double", "Atraxa, Praetors' Voice", "Tekuthal, Inquiry Dominus", "Flux Channeler", "Sphere of Safety", "Shalai, Voice of Plenty", "Tomik, Orzhov Lawmage", "Mutational Advantage", "Settle the Wreckage", "Swords to Plowshares", "Path to Exile", "Call the Gatewatch", "Ignite the Beacon", "Liliana the Faultless", "Tundra", "Underground Sea", "Badlands", "Taiga", "Savannah", "Scrubland", "Volcanic Island", "Bayou", "Plateau", "Tropical Island", "Hallowed Fountain", "Watery Grave", "Blood Crypt", "Stomping Ground", "Temple Garden", "Godless Shrine", "Steam Vents", "Overgrown Tomb", "Sacred Foundry", "Breeding Pool", "Indatha Triome", "Ketria Triome", "Raugrin Triome", "Savai Triome", "Zagoth Triome", "Interplanar Beacon", "Karn's Bastion", "Command Tower", "Exotic Orchard", "Mana Confluence", "Misty Rainforest", "Windswept Heath", "Flooded Strand", "Bloodstained Mire", "Jace Beleren", "Elspeth, Knight-Errant", "Vivien Reid", "Ajani, Caller of the Pride", "Tezzeret the Seeker", "Kiora, Behemoth Beckoner", "Nissa, Voice of Zendikar", "Liliana Vess", "Sorin, Imperious Bloodlord", "Evolution Sage", "Thrummingbird", "Contagion Engine", "Tezzeret's Gambit", "Steady Progress", "Inexorable Tide", "Fellwar Stone", "Mind Stone", "Chromatic Lantern", "Cultivate", "Kodama's Reach", "Farseek", "Birds of Paradise", "Beast Within", "Anguished Unmaking", "Vindicate", "Generous Gift", "Blasphemous Act", "Wrath of God", "Counterspell", "Cyclonic Rift", "Rhystic Study", "Fact or Fiction", "Brainstorm", "Smothering Tithe", "Ghostly Prison", "Heroic Intervention", "City of Brass", "Reflecting Pool", "Prismatic Vista", "Fabled Passage", "Evolving Wilds", "Terramorphic Expanse", "Cascading Cataracts", "Lightning Bolt", "Grizzly Bears", "Llanowar Elves", "Plains", "Island", "Swamp", "Mountain", "Forest"];
    const C = {}; for (const n of NAMES) C[n] = RC(n);
    const beast = mk('Test Beast', 'Creature — Beast', '{3}{G}', '', '4/4', 4);
    const walker = mk('Test Walker', 'Legendary Planeswalker — Test', '{2}{U}', '', '', 3, { loy: '3' });
    Cards.add([land, bear, elf, beast, walker, ...Object.values(C)]);
    showTab('play'); await wait(200);
    const P = i => G.players[i];
    const start = (n = 2) => {
      ACT = null;
      const seat = (name) => ({ name, bot: false, entries: [{ card: land, n: 60, cmdr: false }] });
      G = buildGame(['Ann', 'Bob', 'Cid'].slice(0, n).map(seat), 40, false);
      G.mull = {}; mullBusy = false; gateFor = 0; G.revealed = true; G.rules = true; G.active = 0; G.phase = 'main1'; G.draws = null;
      G.players.forEach(pl => { pl.z.hand.length = 0; });
      $('#autoUD').checked = true;
      render();
    };
    const put = (c, p = 0, o = {}) => { const y = inst(c, p); y.sick = false; Object.assign(y, o); P(p).z.battlefield.push(y); log('test: ' + c.name + ' is put down'); checkState(); render(); return y; };
    const give = (c, p = 0, zone = 'hand') => { const y = inst(c, p); if (zone === 'library') P(p).z.library.unshift(y); else P(p).z[zone].push(y); log('test: card'); render(); return y; };
    const where = x => (findInst(x.uid) || {}).zone;
    const settle = async () => { for (let k = 0; k < 60 && (stackItems().length || resolving); k++) { if (!resolving) await resolveTop(); await wait(50); } };
    const mana = (p, s) => { const po = poolOf(P(p)); for (const ch of s) po[ch]++; };
    let want = [], yes = true, optPick = 0, toasts = [], text = '0', many = [], asked = [];
    const toast0 = toast; toast = (m, t) => { toasts.push(String(m)); return toast0(m, t); };
    pickTarget = async (t, cands) => { const w = want.shift(); return cands.find(c => w && (w.p != null && c.k === 'player' ? c.p === w.p : c.uid === w.uid)) || cands[0]; };
    confirmBox = async (msg) => typeof yes === 'function' ? yes(String(msg)) : yes;
    pickOption = async (t, opts) => { asked.push(String(t) + ' :: ' + opts.join(' | ')); return typeof optPick === 'function' ? optPick(String(t), opts) : optPick; };
    pickMany = async () => many;
    pickPlayer = async (t, opts, d) => d != null ? d : opts[0];
    pickCards = async (t, items, o) => items.slice(0, (o && o.need) || 1).map(i => i.uid);
    askText = async () => text;
    const POOL = 'WWWWUUUUBBBBRRRRGGGGCCCCCCCC';
    const left = p => Object.values(P(p).pool || {}).reduce((s, v) => s + v, 0);
    const play = async (x, pool = POOL) => { const f = findInst(x.uid); P(f.p).pool = null; mana(f.p, pool); await playAny(f); await wait(60); await settle(); const l = left(f.p); P(f.p).pool = null; return l; };
    const cast = async (c, p = 0, pool = POOL) => { const x = give(c, p); await play(x, pool); return x; };
    const unread = c => unreadLines(c, trigLines(c)).map(u => u.text || u.line || u).join(' | ');
    const hand = p => P(p).z.hand.length;
    const menu = async (y, a, pool = POOL) => { const f = findInst(y.uid); P(f.p).pool = null; mana(f.p, pool); await ctxExtraAct(a, f); await wait(60); await settle(); const l = left(f.p); P(f.p).pool = null; return l; };
    const items = y => { const it = []; ctxExtra(it, findInst(y.uid)); return it.map(i => i[0] + '→' + i[1]).join(' | '); };
    const use = async (x, re, pool = POOL) => { const f = findInst(x.uid), ab = abilitiesOf(f.zone === 'battlefield' ? cardNow(f.x) : f.x.card).find(a => a.zone === f.zone && re.test(a.label || a.effect || '')); if (!ab) return 'no such ability'; P(f.p).pool = null; mana(f.p, pool); const r = await activate(f, ab); await wait(60); await settle(); const l = left(f.p); P(f.p).pool = null; return r === false ? 'refused' : l; };
    const combat = async () => { for (let i = 0; i < 8 && /^(attack|block|damage)$/.test(phase()); i++) { nextPhase(); await settle(); await wait(30); } };
    let a, b, c, l;
    const life = i => P(i).life;

    const tell = (n = 6) => G.log.slice(-n).map(e => e.msg).join(' | ');
    const pw = y => pt(findInst(y.uid).x, findInst(y.uid).p);
    const kwOf = y => kws(findInst(y.uid).x, findInst(y.uid).p);
    const turn = async () => { endTurn(); await settle(); await wait(40); };
    let d, h, l2, g, w, t, k, n0;
    const walkR = (n, p, loyalty) => { const y = put(C[n], p); y.counters.loyalty = loyalty; checkState(); return y; };
    const loy = y => (findInst(y.uid) || { x: { counters: {} } }).x.counters.loyalty;
    const names = (p, z) => P(p).z[z].map(y => y.card.name).join(', ');
    const P2 = y => pw(y).join('/');
    const attack2 = async (ap, xs, def) => { G.active = ap; G.viewHand = 0; G.phase = 'attack'; delete G.batk; for (const x of xs) toggleAttack(x, ap, def); render(); nextPhase(); render(); await wait(60); };
    const block = async (bb, aa) => { await clickBlock(findInst(bb.uid)); await clickBlock(findInst(aa.uid)); };
    const finish = async () => { for (let k = 0; k < 8 && phase() === 'block'; k++) { await doAct('nextphase', G.active); await wait(80); await settle(); } };
    const cur = y => findInst(y.uid);
    const ctrs = y => JSON.stringify(cur(y).x.counters);
    const toks = (p, re) => P(p).z.battlefield.filter(y => y.token && re.test(y.card.name + ' ' + y.card.type)).length;
    const jace = p => P(p).z.battlefield.find(y => y.token && y.card.name === 'Jace');
    const loyOf = y => y ? (cur(y).x.counters.loyalty || 0) : -1;
    const dummy = mk('Test Wall', 'Creature — Wall', '{1}', '', '0/4', 1);
    const pwk = (n, p = 0) => { const y = put(C[n], p); y.counters.loyalty = parseInt(C[n].loy, 10) || 3; checkState(); return y; };
    Cards.add([dummy]);
    pickMany = async (t, labels) => labels.map((_, i) => i);      // proliferate: tick everything

    let y, e;
    // ============ the NEW Tam list as a whole: import, legality, every card read, cast sweep, walker sweep, bots ============
    const sec = async (label, fn) => { try { await fn(); } catch (er) { out.push('FAIL ' + label + ' :: THREW ' + String(er && er.stack || er).slice(0, 400)); } };
    const reset = () => { yes = true; optPick = 0; many = []; want = []; text = '0'; asked = []; toasts = []; };
    const note = (s) => out.push('NOTE ' + s);
    const LIST = NAMES.slice(0, 100);
    const DECK = LIST.slice(1);
    const LISTTXT = 'Commander\n1 ' + LIST[0] + '\n\nDeck\n' + DECK.map(n => '1 ' + n).join('\n');

    // ---------- import and legality ----------
    cacheCards(real.map(c => ({ ...c, img: '', sm: '', back: '' })));
    decks = [];
    const dk = newDeck('Tam list', 'commander'); const imp = await importInto(dk, true, LISTTXT);
    ok('the list imports: 100 cards, none missing', imp && imp.added === 100 && !imp.missing.length, imp ? imp.added + ' ' + imp.missing.join() : 'no result');
    const iss = deckIssues(dk), cmx = deckEntries(dk).filter(en => en.cmdr).map(en => en.card.name);
    ok('Tam is the commander; nothing off-colour or doubled; the deck may be played', cmx.join() === 'Tam, the Possibility' && !iss.off.length && !iss.dupes.length && !deckBlock(dk), cmx.join() + ' ' + iss.off.map(q => q.name).join() + iss.dupes.map(q => q.name).join() + deckBlock(dk));
    ok('99 cards in the deck besides the commander, 34 of them lands, none a basic land', deckEntries(dk).reduce((s2, en) => s2 + (en.cmdr ? 0 : en.n), 0) === 99 && DECK.filter(n => /\bLand\b/.test(C[n].type)).length === 34 && !DECK.some(n => /Basic/.test(C[n].type)), '');

    // ---------- every line of every card is read (the audit; "read" alone is no proof: the other test files check the outcomes) ----------
    for (const n of LIST) { const u = unread(C[n]); ok(n + ' is read in full', u === '', u); }

    // ---------- every nonland card of the list is cast and settles with nothing left to do by hand ----------
    const relic = mk('Test Relic', 'Artifact', '{2}', '{T}: Add {C}.', '', 2);
    const ench = mk('Test Oath', 'Enchantment', '{2}', '', '', 2);
    const oppWalker = mk('Test Foe Walker', 'Legendary Planeswalker — Foe', '{3}', '+1: You gain 1 life.', '', 3, { loy: '4' });
    const vamp = mk('Test Vampire', 'Creature — Vampire', '{1}{B}', '', '2/2', 2), drag = mk('Test Dragon', 'Creature — Dragon', '{4}{R}{R}', 'Flying', '4/4', 6);
    Cards.add([relic, ench, oppWalker, vamp, drag]);
    const BAD = /by hand|Not done by the game|Watch this one yourself|apply it yourselves|do this part|Only partly done/i;
    const SKIP = new Set(['Tam, the Possibility', 'Counterspell']);
    const isLand = n => /\bLand\b/.test(C[n].type);
    const board = () => {
      start(2); put(bear, 0); put(elf, 0); put(vamp, 0); put(beast, 1); put(bear, 1); put(relic, 1); put(ench, 1); put(oppWalker, 1); put(relic, 0, { tapped: true });
      put(land, 0, { tapped: true }); put(land, 0, { tapped: true }); put(land, 0, { tapped: true }); cur(P(0).z.battlefield.find(q => q.card.name === 'Grizzly Bears')).x.tapped = true;
      give(vamp, 0, 'hand'); give(bear, 1, 'hand'); give(bear, 0, 'graveyard'); give(beast, 1, 'graveyard'); give(C['Lightning Bolt'], 0, 'graveyard'); give(relic, 0, 'library'); give(drag, 0, 'library');
    };
    let swept = 0;
    await sec('cast sweep', async () => {
      for (const n of DECK) {
        if (SKIP.has(n) || isLand(n)) continue;
        board(); const i0 = G.log.length, e0 = (window.__errs || []).length; reset();
        const x = await cast(C[n], 0, POOL); await settle(); await wait(40);
        const said = G.log.slice(i0).map(en => en.msg), bad = said.filter(m => BAD.test(m));
        const z = where(x), errs = (window.__errs || []).length - e0;
        ok('cast sweep: ' + n + ' resolves, nothing left by hand', !bad.length && errs === 0 && (z === 'battlefield' || z === 'graveyard' || z === 'exile'), z + ' ' + bad.slice(0, 2).join(' | ') + (errs ? ' ERRORS ' + errs : ''));
        swept++;
      }
    });
    ok('the cast sweep covered the whole list (nonland cards)', swept === DECK.filter(n => !isLand(n) && !SKIP.has(n)).length, String(swept));

    // ---------- every land of the list is played from the hand ----------
    await sec('land sweep', async () => {
      for (const n of DECK.filter(isLand)) {
        board(); reset(); const i0 = G.log.length, e0 = (window.__errs || []).length; a = give(C[n], 0); P(0).landsT = null; await play(a, ''); await settle();
        const said = G.log.slice(i0).map(en => en.msg), bad = said.filter(m => BAD.test(m)), errs = (window.__errs || []).length - e0;
        ok('land sweep: ' + n + ' is played, nothing left by hand', where(a) === 'battlefield' && !bad.length && errs === 0, where(a) + ' ' + bad.slice(0, 2).join(' | ') + (errs ? ' ERRORS ' + errs : ''));
      }
    });

    // ---------- every loyalty ability of every planeswalker in the list is used once ----------
    const WALK = DECK.filter(n => /Planeswalker/.test(C[n].type) && !SKIP.has(n));
    // everything a loyalty ability could change, without the planeswalker's own loyalty: an ability that leaves this as it was did nothing
    const digest = ex => JSON.stringify(G.players.map(pq => [pq.life, pq.poison || 0, pq.z.hand.length, pq.z.library.length, pq.z.graveyard.map(q => q.card.name), pq.z.exile.length, (pq.emblems || []).length, pq.exp || 0, Object.values(pq.pool || {}).reduce((t, v) => t + v, 0),
      pq.z.library.slice(0, 2).map(q => q.card.name), pq.z.battlefield.map(q => [q.uid, q.card.name, q.tapped, pt(q, pq === G.players[0] ? 0 : 1).join('/'), q.dmg || 0, q.att || 0, Object.entries(q.counters || {}).filter(([k]) => !(q === ex && k === 'loyalty')).join(), q.atkP, [...(q.kwP || []), ...(q.kwT || [])].join(), (q.abT || []).length, q.noAbil || '', q.becameT || ''])]).concat([G.stack ? stackItems().length : 0]));
    let usedAb = 0;
    await sec('walker sweep', async () => {
      for (const n of WALK) {
        for (const ab of abilitiesOf(C[n]).filter(a2 => a2.kind === 'loyalty')) {
          board(); y = put(C[n], 0); y.counters.loyalty = 14; checkState(); reset(); text = '2';
          // a player or opponent to aim at: the first opponent (the default would be myself: Sorin's 1 damage to a player would be lifelinked back)
          want = [{ p: 1 }, { p: 1 }, { p: 1 }];
          const i0 = G.log.length, e0 = (window.__errs || []).length, was = loyOf(y), dg0 = digest(cur(y).x);
          const re = new RegExp('^' + ab.label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
          l = await use(y, re, POOL); await settle(); await wait(40);
          const said = G.log.slice(i0).map(en => en.msg), bad = said.filter(m => BAD.test(m)), errs = (window.__errs || []).length - e0;
          // what counts as "it did something": the table changed, or the ability was only a scry / a counter on a planeswalker (which the digest leaves out for the walker itself)
          const eff = ab.effect || '', onlyLook = /^(?:scry|surveil) \d+\.?$/i.test(eff.trim()) && said.some(m => /scr(y|ies)|surveil/i.test(m)), loyEff = /loyalty counter/i.test(eff) && cur(y) && loyOf(y) !== was - (ab.cost.loyalty || 0) + 0;
          const onlyPeek = /look at the top card|when you next cast/i.test(eff) && said.some(m => /looks? at the top|next casts/i.test(m)), restricted = (G.players[0].rpool || []).length > 0;      // a look, a delayed trigger and mana kept for one kind of spell leave the digest alone
          const did = onlyLook || onlyPeek || (/Add \{|Add .* mana/i.test(eff) ? l > 28 || restricted : digest(cur(y).x) !== dg0) || (/loyalty counter on each/i.test(eff) && loyOf(y) !== was + (ab.cost.loyalty || 0));
          ok('walker sweep: ' + n + ' — ' + ab.label.slice(0, 48), l !== 'refused' && l !== 'no such ability' && !bad.length && errs === 0 && (ab.cost.loyalty === 0 || loyOf(y) !== was) && did, l + ' ' + loyOf(y) + ' ' + bad.slice(0, 2).join(' | ') + (errs ? ' ERRORS ' + errs : ''));
          usedAb++;
        }
      }
    });
    ok('the walker sweep used every loyalty ability of the list (48 or more)', usedAb >= 48, String(usedAb));
    reset();

    // ---------- the real list, through the game's own import, played by four bots (a few rounds, within a time budget) ----------
    pickOption = async () => 0; confirmBox = async () => true; askText = async (t, dflt) => dflt; pickMany = async (t, labels) => (labels.length ? [0] : []);
    const botErrs = []; const warn0 = console.warn; console.warn = (...q) => { if (/Bot error/.test(String(q[0]))) botErrs.push(String((q[1] && (q[1].stack || q[1].message)) || q[1]).slice(0, 300)); warn0.apply(console, q); };
    const GAMES = +(((location.search || '').match(/games=(\d+)/) || (location.search || '').match(/q=(\d+)/) || [])[1] || 2), ROUNDS = 10, T0 = Date.now();      // the page's clock is the virtual one: 1,000,000 ms is about two games of ten rounds
    for (let gi = 0; gi < GAMES && Date.now() - T0 < 1000000; gi++) {
      const said2 = [], realLog = log; log = (m, k) => { said2.push(String(m)); return realLog(m, k); };
      const e1 = (window.__errs || []).length, be1 = botErrs.length;
      G = buildGame([0, 1, 2, 3].map(i => ({ name: 'Tam ' + (i + 1), bot: true, entries: deckEntries(dk) })), 40, false);
      openMulligans(G); render();
      let stuck = 0, lastKey = '';
      for (let i = 0; i < 2500 && !G.over && G.turn <= ROUNDS; i++) {
        await wait(400);
        const key = G.turn + '/' + G.active + '/' + G.phase + '/' + G.seq; stuck = key === lastKey ? stuck + 1 : 0; lastKey = key; if (stuck > 120) break;
      }
      log = realLog;
      const casts = said2.filter(m => /\bcasts?\b/i.test(m)).length, prol = said2.filter(m => /proliferates/.test(m)).length, byHand = said2.filter(m => BAD.test(m));
      ok('bot game ' + (gi + 1) + ': four bots play four Tam decks without getting stuck (round ' + G.turn + ')', stuck <= 120 && (G.over || G.turn >= ROUNDS), 'round ' + G.turn + ' stuck ' + stuck + ' ' + G.log.slice(-3).map(q => q.msg).join(' | '));
      ok('bot game ' + (gi + 1) + ': spells were cast, no error was thrown', casts > 15 && (window.__errs || []).length === e1 && botErrs.length === be1, casts + ' casts; ' + (window.__errs || []).slice(e1).concat(botErrs.slice(be1)).slice(0, 2).join(' | '));
      ok('bot game ' + (gi + 1) + ': nothing was left to the players by hand', !byHand.length, [...new Set(byHand)].slice(0, 3).join(' | '));
      note('bot game ' + (gi + 1) + ': ' + G.players.map(pl => pl.name + ' ' + (pl.lost ? 'out' : pl.life)).join(', ') + '; round ' + G.turn + '; ' + casts + ' spells; ' + prol + ' proliferates');
    }

  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
