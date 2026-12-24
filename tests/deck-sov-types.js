// Soverpain deck, agent 1 (with real cards): the real list - Kaheera's companion condition checked against it (Metallic Mimic is the one creature card that breaks it), a game with it (both commanders start in the command zone, Kaheera cast from there, commander tax), Cubwarden / Metallic Mimic / Alpha Status / Kaheera read in full, and all 38 mutate cards of the card list read (the keyword, 'mutates', 'has mutated')
//   bash with-cards.sh deck-sov-types.js 900000   (expects 53 PASS lines and no FAIL; 6 PASS on the page before the patch)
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
    const NAMES = ["Sovereign Okinec Ahau", "Kaheera, the Orphanguard", "Cubwarden", "Metallic Mimic", "Alpha Status", "Grizzly Bears", "Llanowar Elves", "Wild Nacatl", "Raksha Golden Cub", "Island", "Swamp", "Mountain", "Forest", "Plains", "Lightning Bolt", "Path to Exile", "Pridemalkin", "Prideful Parent", "Adorned Pouncer", "Kodama's Reach", "Doubling Season", "Hardened Scales", "Changeling Outcast", "Realmwalker", "Shapesharer", "Gemrazer", "Vulpikeet", "Huntmaster Liger", "Essence Symbiote", "Mysterious Egg", "Zagoth Mamba", "Glowstone Recluse", "Insatiable Hemophage", "Migratory Greathorn", "Illuna, Apex of Wishes", "Brokkos, Apex of Forever", "Porcuparrot", "Majestic Auricorn", "Trumpeting Gnarr", "Dreamtail Heron", "Cloudpiercer", "Chittering Harvester", "Regal Leosaur", "Nethroi, Apex of Death", "Necropanther", "Sawtusk Demolisher", "Mindleecher", "Snapdax, Apex of the Hunt", "Cavern Whisperer", "Dirge Bat", "Sea-Dasher Octopus", "Souvenir Snatcher", "Parcelbeast", "Archipelagore", "Auspicious Starrix", "Boneyard Lurker", "Everquill Phoenix", "Lore Drakkis", "Otrimi, the Ever-Playful", "Pouncing Shoreshark", "Vadrok, Apex of Thunder", "Pollywog Symbiote", "Mystic Subdual", "Lurrus of the Dream-Den", "Gyruda, Doom of Depths", "Lutri, the Spellchaser", "Jegantha, the Wellspring", "Umori, the Collector", "Keruga, the Macrosage", "Obosh, the Preypiercer", "Zirda, the Dawnwaker", "Yorion, Sky Nomad"];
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
    const reset = () => { yes = true; optPick = 0; many = []; want = []; text = '0'; asked = []; toasts = []; };
    const sec = async (label, fn) => { try { await fn(); } catch (er) { out.push('FAIL ' + label + ' :: THREW ' + String(er && er.stack || er).slice(0, 400)); } };
    const note = s => out.push('NOTE ' + s);
    const has = (y, k) => kwOf(y).has(k);
    const LISTTXT = "Commander\n1 Sovereign Okinec Ahau\n\nCompanion\n1 Kaheera, the Orphanguard\n\nDeck\n1 Path to Exile\n1 Adorned Pouncer\n1 Cubwarden\n1 Blossoming Sands\n1 Back to Nature\n1 Condemn\n1 Feline Sovereign\n1 King Harald's Revenge\n1 Curse of Bounty\n1 Loam Lion\n1 Enlarge\n1 Wild Nacatl\n1 Pridemalkin\n1 Qasali Pridemage\n1 Duelist's Heritage\n1 Behemoth Sledge\n1 Metallic Mimic\n1 Sacred Cat\n1 King of the Pride\n1 Banner of Kinship\n1 Mirri, Weatherlight Duelist\n1 Steppe Lynx\n1 You Cannot Pass!\n1 Glittering Lynx\n1 Kodama's Reach\n1 Authority of the Consuls\n1 Raksha Golden Cub\n1 Prideful Parent\n1 Cultivate\n1 Jazal Goldmane\n1 Shelter\n1 Gods Willing\n1 Leonin Warleader\n1 Taj-Nar Swordsmith\n1 Kemba, Kha Enduring\n1 Hydra's Growth\n1 Trained Caracal\n1 Gold Pan\n1 Coordinated Clobbering\n1 Ajani, Valiant Protector\n1 White Sun's Zenith\n1 Commander's Sphere\n1 Brace for Impact\n1 Baseball Bat\n1 Ajani, Caller of the Pride\n1 Kemba, Kha Regent\n1 Garruk's Uprising\n1 Phantom Nishoba\n1 Seized from Slumber\n1 Skyknight Squire\n1 Kutzil, Malamet Exemplar\n1 Bronzehide Lion\n1 Hungry Lynx\n1 Pride Sovereign\n1 Arahbo, the First Fang\n1 Setessan Training\n1 Requisition Raid\n1 Arahbo, Roar of the World\n1 Alpha Status\n1 Cobbled Wings\n1 Key to the City\n1 Short Sword\n1 Gaelicat\n1 Fractal Harness\n1 Oran-Rief, the Vastwood\n1 Regal Caracal\n1 Solidarity of Heroes\n1 Oreskos Explorer\n1 Traverse the Outlands\n1 Primal Might\n1 Selesnya Sanctuary\n10 Forest\n15 Plains";
    // ---------- the real Soverpain list: import, companion check, my four cards read ----------
    await sec('the real list', async () => {
      cacheCards(real.map(c => ({ ...c, img: '', sm: '', back: '' }))); decks = [];
      const dk = newDeck('Soverpain', 'commander'); const imp = await importInto(dk, true, LISTTXT);
      ok('the list imports, none missing', imp && !imp.missing.length, imp ? imp.added + ' ' + imp.missing.join() : 'no result');
      const iss = deckIssues(dk), cmx = deckEntries(dk).filter(en => en.cmdr).map(en => en.card.name);
      ok('Okinec is the commander and Kaheera the companion (its own mark, not a commander); nothing off-colour or doubled; the deck may be played', cmx.join() === 'Sovereign Okinec Ahau' && deckEntries(dk).filter(en => en.comp && !en.cmdr).map(en => en.card.name).join() === 'Kaheera, the Orphanguard' && !iss.off.length && !iss.dupes.length && !deckBlock(dk), cmx.join() + ' ' + JSON.stringify(iss.notes));
      ok('Kaheera is seen as the companion of this deck and its condition is checked', !!iss.comp && iss.comp.c.name === 'Kaheera, the Orphanguard' && /Cat, Elemental, Nightmare, Dinosaur, or Beast/.test(iss.comp.text), JSON.stringify(iss.comp && iss.comp.text));
      ok('the only creature card that is not a Cat, Elemental, Nightmare, Dinosaur or Beast is Metallic Mimic (Artifact Creature — Shapeshifter); the game says so, and the deck can still be played', iss.comp.bad.map(b => b.c.name).join() === 'Metallic Mimic' && iss.notes.some(n => /Kaheera, the Orphanguard is the companion, but 1 card breaks its condition/.test(n) && /Metallic Mimic is not a Cat, Elemental, Nightmare, Dinosaur or Beast card/.test(n)) && !deckBlock(dk), JSON.stringify(iss.comp.bad.map(b => b.c.name)) + ' ' + JSON.stringify(iss.notes));
      const rv = deckReview(dk);
      ok('the room\'s review names the card too', !!rv && rv.cards.some(c => c.n === 'Metallic Mimic' && /companion/.test(c.w)), JSON.stringify(rv && rv.cards));
      for (const n of ['Kaheera, the Orphanguard', 'Cubwarden', 'Metallic Mimic', 'Alpha Status']) { const u = unread(C[n]); ok(n + ' is read in full', u === '', u); }
      // a game with this deck: both commanders start in the command zone, Kaheera is cast from there
      reset();
      G = buildGame([{ name: 'Ann', bot: false, entries: deckEntries(dk) }, { name: 'Bob', bot: false, entries: [{ card: land, n: 60, cmdr: false }] }], 40, false);
      const total0 = P(0).z.library.length + P(0).z.hand.length; G.mull = {}; mullBusy = false; gateFor = 0; G.revealed = true; G.rules = true; G.active = 0; G.phase = 'main1'; G.draws = null; G.players.forEach(pl => { pl.z.hand.length = 0; }); render();
      ok('Ann starts with Okinec in the command zone, Kaheera waiting outside the game as her companion, and the other 96 cards in the library and hand', names(0, 'command') === 'Sovereign Okinec Ahau' && P(0).z.companion.map(y => y.card.name).join() === 'Kaheera, the Orphanguard' && total0 === 96, names(0, 'command') + ' / ' + P(0).z.companion.map(y => y.card.name).join() + ' total ' + total0);
      const ky = P(0).z.companion[0];
      mana(0, 'CCC'); const took = await takeCompanion(findInst(ky.uid));
      ok('Kaheera comes into the hand for {3}', took === true && where(ky) === 'hand' && left(0) === 0, `${took} ${where(ky)} left ${left(0)}`);
      P(0).pool = null;
      const l = await play(ky, 'GWW');
      ok('and is cast from the hand for {1}{G/W}{G/W}, nothing left over', l === 0 && where(ky) === 'battlefield', `left ${l} ${where(ky)}`);
      const cat = put(C['Wild Nacatl'], 0);
      ok('its anthem is on at once: Wild Nacatl 2/2 with vigilance', P2(cat) === '2/2' && has(cat, 'vigilance'), P2(cat));
    });
    // ---------- every mutate card in the card list: the keyword and the "mutates" words are read ----------
    await sec('every mutate card', async () => {
      const MUTS = ["Illuna, Apex of Wishes", "Pollywog Symbiote", "Sea-Dasher Octopus", "Vulpikeet", "Dreamtail Heron", "Pouncing Shoreshark", "Huntmaster Liger", "Gemrazer", "Lore Drakkis", "Insatiable Hemophage", "Dirge Bat", "Mindleecher", "Migratory Greathorn", "Everquill Phoenix", "Nethroi, Apex of Death", "Trumpeting Gnarr", "Vadrok, Apex of Thunder", "Necropanther", "Sawtusk Demolisher", "Auspicious Starrix", "Boneyard Lurker", "Cubwarden", "Chittering Harvester", "Essence Symbiote", "Majestic Auricorn", "Zagoth Mamba", "Archipelagore", "Glowstone Recluse", "Snapdax, Apex of the Hunt", "Cavern Whisperer", "Otrimi, the Ever-Playful", "Mysterious Egg", "Parcelbeast", "Porcuparrot", "Brokkos, Apex of Forever", "Cloudpiercer", "Souvenir Snatcher", "Regal Leosaur"];
      let n = 0;
      for (const nmc of MUTS) {
        const c = real.find(q => q.name === nmc); if (!c) { ok(nmc + ': in the card list', false, 'missing'); continue; }
        const u = unread({ ...c, img: '', sm: '', back: '' });
        ok(nmc + ': the mutate words are read (the keyword, "mutates", "has mutated")', !/mutat/i.test(u), u);
        if (u) note(nmc + ' still has: ' + u);
        n++;
      }
      ok('all of them were looked at', n === MUTS.length, String(n));
    });

  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
