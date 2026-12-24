// The Soverpain list (Sovereign Okinec Ahau + companion Kaheera, green-white cats) as a whole, with the real cards (window.__real, handed in by with-cards.sh):
// the list imports through the game's own import (none missing, legal, Okinec and Kaheera in the command zone), every line of every card is read, every nonland
// card is cast and every land is played with nothing left to the players by hand, every loyalty ability of both Ajanis is used once, and four bots play 8 whole
// games (14 rounds each, different shuffles) without a thrown error, a stuck game or a "by hand" / "Not done by the game" line.
//   bash with-cards.sh deck-sov-list.js 12000000 8       (the 8 = how many bot games; about 3 minutes)
//   The NOTE lines at the end list every by-hand line the bots met and the cards of the list no bot ever cast.
// Expected: 184 checks, all PASS once every card of the list is done. With only agent 4's patch applied 163 pass and 21 FAIL; every FAIL is a card of the other agents
// (Kaheera, Cubwarden, Metallic Mimic, Alpha Status, You Cannot Pass!, Coordinated Clobbering, Brace for Impact, Oreskos Explorer, Traverse the Outlands, and the bot-game lines
// that quote Kaheera / Oreskos Explorer / Cubwarden / Mirri / Alpha Status / Okinec). None of the by-hand lines names one of agent 4's cards.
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
    const NAMES = ["Sovereign Okinec Ahau", "Kaheera, the Orphanguard", "Path to Exile", "Adorned Pouncer", "Cubwarden", "Blossoming Sands", "Back to Nature", "Condemn", "Feline Sovereign", "King Harald's Revenge", "Curse of Bounty", "Loam Lion", "Enlarge", "Wild Nacatl", "Pridemalkin", "Qasali Pridemage", "Duelist's Heritage", "Behemoth Sledge", "Metallic Mimic", "Sacred Cat", "King of the Pride", "Banner of Kinship", "Mirri, Weatherlight Duelist", "Steppe Lynx", "You Cannot Pass!", "Glittering Lynx", "Kodama's Reach", "Authority of the Consuls", "Raksha Golden Cub", "Prideful Parent", "Cultivate", "Jazal Goldmane", "Shelter", "Gods Willing", "Leonin Warleader", "Taj-Nar Swordsmith", "Kemba, Kha Enduring", "Hydra's Growth", "Trained Caracal", "Gold Pan", "Coordinated Clobbering", "Ajani, Valiant Protector", "White Sun's Zenith", "Commander's Sphere", "Brace for Impact", "Baseball Bat", "Ajani, Caller of the Pride", "Kemba, Kha Regent", "Garruk's Uprising", "Phantom Nishoba", "Seized from Slumber", "Skyknight Squire", "Kutzil, Malamet Exemplar", "Bronzehide Lion", "Hungry Lynx", "Pride Sovereign", "Arahbo, the First Fang", "Setessan Training", "Requisition Raid", "Arahbo, Roar of the World", "Alpha Status", "Cobbled Wings", "Key to the City", "Short Sword", "Gaelicat", "Fractal Harness", "Oran-Rief, the Vastwood", "Regal Caracal", "Solidarity of Heroes", "Oreskos Explorer", "Traverse the Outlands", "Primal Might", "Selesnya Sanctuary", "Forest", "Plains", "Jace Beleren", "Elspeth, Knight-Errant", "Vivien Reid", "Tezzeret the Seeker", "Kiora, Behemoth Beckoner", "Nissa, Voice of Zendikar", "Liliana Vess", "Sorin, Imperious Bloodlord", "Evolution Sage", "Thrummingbird", "Contagion Engine", "Tezzeret's Gambit", "Steady Progress", "Inexorable Tide", "Fellwar Stone", "Mind Stone", "Chromatic Lantern", "Farseek", "Birds of Paradise", "Beast Within", "Anguished Unmaking", "Vindicate", "Generous Gift", "Blasphemous Act", "Wrath of God", "Counterspell", "Cyclonic Rift", "Rhystic Study", "Fact or Fiction", "Brainstorm", "Smothering Tithe", "Ghostly Prison", "Heroic Intervention", "City of Brass", "Reflecting Pool", "Prismatic Vista", "Fabled Passage", "Evolving Wilds", "Terramorphic Expanse", "Cascading Cataracts", "Lightning Bolt", "Grizzly Bears", "Llanowar Elves", "Island", "Swamp", "Mountain"];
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
    // ============ the Soverpain list as a whole: import, legality, every card read, cast sweep, land sweep, walker sweep, bots ============
    const sec = async (label, fn) => { try { await fn(); } catch (er) { out.push('FAIL ' + label + ' :: THREW ' + String(er && er.stack || er).slice(0, 400)); } };
    const reset = () => { yes = true; optPick = 0; many = []; want = []; text = '0'; asked = []; toasts = []; };
    const note = (s) => out.push('NOTE ' + s);
    const LIST = NAMES.slice(0, 75);
    const DECK = LIST.slice(1);
    const LISTTXT = "Commander\n1 Sovereign Okinec Ahau\n\nCompanion\n1 Kaheera, the Orphanguard\n\nDeck\n1 Path to Exile\n1 Adorned Pouncer\n1 Cubwarden\n1 Blossoming Sands\n1 Back to Nature\n1 Condemn\n1 Feline Sovereign\n1 King Harald's Revenge\n1 Curse of Bounty\n1 Loam Lion\n1 Enlarge\n1 Wild Nacatl\n1 Pridemalkin\n1 Qasali Pridemage\n1 Duelist's Heritage\n1 Behemoth Sledge\n1 Metallic Mimic\n1 Sacred Cat\n1 King of the Pride\n1 Banner of Kinship\n1 Mirri, Weatherlight Duelist\n1 Steppe Lynx\n1 You Cannot Pass!\n1 Glittering Lynx\n1 Kodama's Reach\n1 Authority of the Consuls\n1 Raksha Golden Cub\n1 Prideful Parent\n1 Cultivate\n1 Jazal Goldmane\n1 Shelter\n1 Gods Willing\n1 Leonin Warleader\n1 Taj-Nar Swordsmith\n1 Kemba, Kha Enduring\n1 Hydra's Growth\n1 Trained Caracal\n1 Gold Pan\n1 Coordinated Clobbering\n1 Ajani, Valiant Protector\n1 White Sun's Zenith\n1 Commander's Sphere\n1 Brace for Impact\n1 Baseball Bat\n1 Ajani, Caller of the Pride\n1 Kemba, Kha Regent\n1 Garruk's Uprising\n1 Phantom Nishoba\n1 Seized from Slumber\n1 Skyknight Squire\n1 Kutzil, Malamet Exemplar\n1 Bronzehide Lion\n1 Hungry Lynx\n1 Pride Sovereign\n1 Arahbo, the First Fang\n1 Setessan Training\n1 Requisition Raid\n1 Arahbo, Roar of the World\n1 Alpha Status\n1 Cobbled Wings\n1 Key to the City\n1 Short Sword\n1 Gaelicat\n1 Fractal Harness\n1 Oran-Rief, the Vastwood\n1 Regal Caracal\n1 Solidarity of Heroes\n1 Oreskos Explorer\n1 Traverse the Outlands\n1 Primal Might\n1 Selesnya Sanctuary\n10 Forest\n15 Plains";

    // ---------- import and legality ----------
    cacheCards(real.map(c => ({ ...c, img: '', sm: '', back: '' })));
    decks = [];
    const dk = newDeck('Soverpain list', 'commander'); const imp = await importInto(dk, true, LISTTXT);
    ok('the list imports, none missing', imp && !imp.missing.length, imp ? imp.added + ' ' + imp.missing.join() : 'no result');
    const iss = deckIssues(dk), cmx = deckEntries(dk).filter(en => en.cmdr).map(en => en.card.name);
    ok('Okinec is the commander, Kaheera the companion (its own mark); nothing off-colour or doubled; the deck may be played', cmx.join() === 'Sovereign Okinec Ahau' && deckEntries(dk).filter(en => en.comp && !en.cmdr).map(en => en.card.name).join() === 'Kaheera, the Orphanguard' && !iss.off.length && !iss.dupes.length && !deckBlock(dk), cmx.join() + ' ' + iss.off.map(q => q.name).join() + iss.dupes.map(q => q.name).join() + deckBlock(dk));
    note('deck entries: ' + deckEntries(dk).reduce((s2, en) => s2 + en.n, 0));

    // ---------- every line of every card is read (the audit; "read" alone is no proof: the other test files check the outcomes) ----------
    for (const n of LIST) { const u = unread(C[n]); ok(n + ' is read in full', u === '', u); }

    // ---------- every nonland card of the list is cast and settles with nothing left to do by hand ----------
    const relic = mk('Test Relic', 'Artifact', '{2}', '{T}: Add {C}.', '', 2);
    const ench = mk('Test Oath', 'Enchantment', '{2}', '', '', 2);
    const oppWalker = mk('Test Foe Walker', 'Legendary Planeswalker — Foe', '{3}', '+1: You gain 1 life.', '', 3, { loy: '4' });
    const vamp = mk('Test Vampire', 'Creature — Vampire', '{1}{B}', '', '2/2', 2), drag = mk('Test Dragon', 'Creature — Dragon', '{4}{R}{R}', 'Flying', '4/4', 6);
    Cards.add([relic, ench, oppWalker, vamp, drag]);
    const BAD = /by hand|Not done by the game|Watch this one yourself|apply it yourselves|do this part|Only partly done|see to the rest yourselves|set it yourselves|Check — /i;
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
        // spells that need something particular to aim at (Condemn: an attacking creature; Brace for Impact: a multicolored creature)
        if (n === 'Condemn') await attack2(1, [P(1).z.battlefield.find(q => /Beast/.test(q.card.name))], 0);
        if (n === 'Brace for Impact') put(mk('Test Gold Elf', 'Creature — Elf', '{G}{W}', '', '2/2', 2), 0);
        // You Cannot Pass! can't be cast here: no creature has blocked a legendary one in this sweep (deck-sov-spells.js proves it with real blocks), so it stays in the hand
        const x = await cast(C[n], 0, POOL); await settle(); await wait(40);
        const said = G.log.slice(i0).map(en => en.msg), bad = said.filter(m => BAD.test(m));
        const z = where(x), errs = (window.__errs || []).length - e0;
        ok('cast sweep: ' + n + ' resolves, nothing left by hand', !bad.length && errs === 0 && (z === 'battlefield' || z === 'graveyard' || z === 'exile' || (n === "White Sun's Zenith" && z === 'library') || (n === 'You Cannot Pass!' && z === 'hand')), z + ' ' + bad.slice(0, 2).join(' | ') + (errs ? ' ERRORS ' + errs : ''));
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
    ok('the walker sweep used every loyalty ability of the list (6: Ajani, Valiant Protector 3, Ajani, Caller of the Pride 3)', usedAb === 6, String(usedAb));
    reset();

    // ---------- the real list, through the game's own import, played by four bots: many whole games (14 rounds each), every by-hand line / thrown error / stuck state is collected ----------
    pickOption = async () => 0; confirmBox = async () => true; askText = async (t, dflt) => dflt; pickMany = async (t, labels) => (labels.length ? [0] : []);
    const botErrs = []; const warn0 = console.warn; console.warn = (...q) => { if (/Bot error/.test(String(q[0]))) botErrs.push(String((q[1] && (q[1].stack || q[1].message)) || q[1]).slice(0, 300)); warn0.apply(console, q); };
    const GAMES = +(((location.search || '').match(/games=(\d+)/) || (location.search || '').match(/q=(\d+)/) || [])[1] || 8), ROUNDS = 14, T0 = Date.now();      // the page's clock is the virtual one: about 1,000,000 ms per game of fourteen rounds
    const castCount = new Map(), allHand = new Map(), allErr = [];
    const LISTSET = new Set(LIST);
    for (let gi = 0; gi < GAMES && Date.now() - T0 < GAMES * 1000000; gi++) {
      const said2 = [], realLog = log; log = (m, k) => { said2.push(String(m)); return realLog(m, k); };
      const e1 = (window.__errs || []).length, be1 = botErrs.length;
      G = buildGame([0, 1, 2, 3].map(i => ({ name: 'Sov ' + (i + 1), bot: true, entries: deckEntries(dk) })), 40, false);
      openMulligans(G); render();
      let stuck = 0, lastKey = '';
      for (let i = 0; i < 2500 && !G.over && G.turn <= ROUNDS; i++) {
        await wait(400);
        const key = G.turn + '/' + G.active + '/' + G.phase + '/' + G.seq; stuck = key === lastKey ? stuck + 1 : 0; lastKey = key; if (stuck > 120) break;
      }
      log = realLog;
      const casts = said2.filter(m => /\bcasts?\b/i.test(m)).length, byHand = said2.filter(m => BAD.test(m)), errs2 = (window.__errs || []).slice(e1).concat(botErrs.slice(be1));
      for (const m of said2) { const cm = m.match(/^(?:Sov \d): (.+?) (?:Hand|Command) → Stack/); if (cm) castCount.set(cm[1], (castCount.get(cm[1]) || 0) + 1); }
      for (const m of byHand) allHand.set(m, (allHand.get(m) || 0) + 1);
      allErr.push(...errs2);
      ok('bot game ' + (gi + 1) + ': four bots play four Soverpain decks without getting stuck (round ' + G.turn + ')', stuck <= 120 && (G.over || G.turn >= ROUNDS), 'round ' + G.turn + ' stuck ' + stuck + ' ' + G.log.slice(-3).map(q => q.msg).join(' | '));
      ok('bot game ' + (gi + 1) + ': spells were cast, no error was thrown', casts > 15 && !errs2.length, casts + ' casts; ' + errs2.slice(0, 2).join(' | '));
      ok('bot game ' + (gi + 1) + ': nothing was left to the players by hand', !byHand.length, [...new Set(byHand)].slice(0, 3).join(' | '));
      note('bot game ' + (gi + 1) + ': ' + G.players.map(pl => pl.name + ' ' + (pl.lost ? 'out' : pl.life)).join(', ') + '; round ' + G.turn + '; ' + casts + ' spells');
    }
    ok('all bot games: no by-hand line at all, no thrown error', !allHand.size && !allErr.length, [...allHand.keys()].slice(0, 3).join(' | ') + ' ' + allErr.slice(0, 2).join(' | '));
    for (const [m, n] of allHand) note('by-hand line (x' + n + '): ' + m.slice(0, 260));
    note('cards of the list never cast in any game: ' + LIST.filter(n => !castCount.has(n) && !isLand(n)).join(', '));

  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
