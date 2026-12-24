// @memory-storage
// Soverpain deck, agent 1: Kaheera, the Orphanguard.
//   - the anthem for 'a Cat, Elemental, Nightmare, Dinosaur, or Beast' (each of the five types, a changeling, a Metallic Mimic that chose Cat or Human, tokens, other creatures, the opponent's creatures, vigilance for real, leaving the battlefield)
//   - the companion line is a deck-building condition (rule 702.139): read, checked when the deck is checked (Decks tab note, room review), the other companion lines (Lurrus, Gyruda, Obosh, Keruga, Lutri, Jegantha, Umori)
//   - Kaheera cast from the command zone for its mana cost, then with commander tax
//   bash run.sh tests162.js 300000   (expects 34 checks; 13 of them pass on the page before the patch)
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const mk = (name, type, mana, text, pt, cmc, more) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: cmc || 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '', ...(more || {}) });
    const land = mk('Wastes', 'Basic Land', '', '{T}: Add {C}.');
    const EMB = [{"id": "409f9b88-f03e-40b6-9883-68c14c37c0de", "name": "Grizzly Bears", "type": "Creature — Bear", "mana": "{1}{G}", "cmc": 2, "text": "", "pt": "2/2", "loy": "", "ci": "G"}, {"id": "6a0b230b-d391-4998-a3f7-7b158a0ec2cd", "name": "Llanowar Elves", "type": "Creature — Elf Druid", "mana": "{G}", "cmc": 1, "text": "{T}: Add {G}.", "pt": "1/1", "loy": "", "ci": "G"}, {"id": "d4ebed0b-8060-4a7b-a060-5cfcd2172b16", "name": "Kaheera, the Orphanguard", "type": "Legendary Creature — Cat Beast", "mana": "{1}{G/W}{G/W}", "cmc": 3, "text": "Companion — Each creature card in your starting deck is a Cat, Elemental, Nightmare, Dinosaur, or Beast card. (If this card is your chosen companion, you may put it into your hand from outside the game for {3} as a sorcery.)\nVigilance\nEach other creature you control that's a Cat, Elemental, Nightmare, Dinosaur, or Beast gets +1/+1 and has vigilance.", "pt": "3/2", "loy": "", "ci": "GW"}, {"id": "70c75aa7-e2f9-4a69-8086-c982019ca714", "name": "Sovereign Okinec Ahau", "type": "Legendary Creature — Cat Noble", "mana": "{2}{G}{W}", "cmc": 4, "text": "Ward {2}\nWhenever Sovereign Okinec Ahau attacks, for each creature you control with power greater than that creature's base power, put a number of +1/+1 counters on that creature equal to the difference.", "pt": "3/4", "loy": "", "ci": "GW"}, {"id": "5a3bb291-11d1-45e0-a60a-e75c7dc94b94", "name": "Wild Nacatl", "type": "Creature — Cat Warrior", "mana": "{G}", "cmc": 1, "text": "This creature gets +1/+1 as long as you control a Mountain.\nThis creature gets +1/+1 as long as you control a Plains.", "pt": "1/1", "loy": "", "ci": "G"}, {"id": "0095245c-a30e-4e2a-88c9-632c678e9f03", "name": "Gemrazer", "type": "Creature — Beast", "mana": "{3}{G}", "cmc": 4, "text": "Mutate {1}{G}{G} (If you cast this spell for its mutate cost, put it over or under target non-Human creature you own. They mutate into the creature on top plus all abilities from under it.)\nReach, trample\nWhenever this creature mutates, destroy target artifact or enchantment an opponent controls.", "pt": "4/4", "loy": "", "ci": "G"}, {"id": "ca777d40-736a-4cd6-85c4-5afd52f2fadd", "name": "Dreamtail Heron", "type": "Creature — Elemental Bird", "mana": "{4}{U}", "cmc": 5, "text": "Mutate {3}{U} (If you cast this spell for its mutate cost, put it over or under target non-Human creature you own. They mutate into the creature on top plus all abilities from under it.)\nFlying\nWhenever this creature mutates, draw a card.", "pt": "3/4", "loy": "", "ci": "U"}, {"id": "d51a0700-d4d3-4b7e-bdb5-6cd913c948d9", "name": "Chittering Harvester", "type": "Creature — Nightmare", "mana": "{5}{B}", "cmc": 6, "text": "Mutate {4}{B} (If you cast this spell for its mutate cost, put it over or under target non-Human creature you own. They mutate into the creature on top plus all abilities from under it.)\nWhenever this creature mutates, each opponent sacrifices a creature of their choice.", "pt": "4/6", "loy": "", "ci": "B"}, {"id": "3ec5f005-d8fb-48b8-8ac5-74445cc83273", "name": "Cloudpiercer", "type": "Creature — Dinosaur", "mana": "{4}{R}", "cmc": 5, "text": "Mutate {3}{R} (If you cast this spell for its mutate cost, put it over or under target non-Human creature you own. They mutate into the creature on top plus all abilities from under it.)\nReach\nWhenever this creature mutates, you may discard a card. If you do, draw a card.", "pt": "5/4", "loy": "", "ci": "R"}, {"id": "ab499df5-ed76-43ad-81b3-70afd0487ccd", "name": "Changeling Outcast", "type": "Creature — Shapeshifter", "mana": "{B}", "cmc": 1, "text": "Changeling (This card is every creature type.)\nThis creature can't block and can't be blocked.", "pt": "1/1", "loy": "", "ci": "B"}, {"id": "b742117a-8a72-43b9-b05d-274829d138a2", "name": "Prideful Parent", "type": "Creature — Cat", "mana": "{2}{W}", "cmc": 3, "text": "Vigilance (Attacking doesn't cause this creature to tap.)\nWhen this creature enters, create a 1/1 white Cat creature token.", "pt": "2/2", "loy": "", "ci": "W"}, {"id": "2623640e-51bb-4aba-a31f-1b6d170f58f6", "name": "Metallic Mimic", "type": "Artifact Creature — Shapeshifter", "mana": "{2}", "cmc": 2, "text": "As this creature enters, choose a creature type.\nThis creature is the chosen type in addition to its other types.\nEach other creature you control of the chosen type enters with an additional +1/+1 counter on it.", "pt": "2/1", "loy": "", "ci": ""}, {"id": "cc322744-5d8f-448d-b868-381bb86b68f9", "name": "Cubwarden", "type": "Creature — Cat", "mana": "{3}{W}", "cmc": 4, "text": "Mutate {2}{W}{W} (If you cast this spell for its mutate cost, put it over or under target non-Human creature you own. They mutate into the creature on top plus all abilities from under it.)\nLifelink\nWhenever this creature mutates, create two 1/1 white Cat creature tokens with lifelink.", "pt": "3/5", "loy": "", "ci": "W"}, {"id": "cba7cf86-a9e7-4022-bb46-d9b0f136f3ca", "name": "Path to Exile", "type": "Instant", "mana": "{W}", "cmc": 1, "text": "Exile target creature. Its controller may search their library for a basic land card, put that card onto the battlefield tapped, then shuffle.", "pt": "", "loy": "", "ci": "W"}, {"id": "2e781bfd-f8cb-4d20-b977-4359f3a21311", "name": "Forest", "type": "Basic Land — Forest", "mana": "", "cmc": 0, "text": "({T}: Add {G}.)", "pt": "", "loy": "", "ci": "G"}, {"id": "09ac862f-0a51-44dd-b86f-9412b8218b13", "name": "Plains", "type": "Basic Land — Plains", "mana": "", "cmc": 0, "text": "({T}: Add {W}.)", "pt": "", "loy": "", "ci": "W"}, {"id": "5ad36fb2-c44e-4085-ba0d-54277841ad3a", "name": "Lurrus of the Dream-Den", "type": "Legendary Creature — Cat Nightmare", "mana": "{1}{W/B}{W/B}", "cmc": 3, "text": "Companion — Each permanent card in your starting deck has mana value 2 or less. (If this card is your chosen companion, you may put it into your hand from outside the game for {3} as a sorcery.)\nLifelink\nOnce during each of your turns, you may cast a permanent spell with mana value 2 or less from your graveyard.", "pt": "3/2", "loy": "", "ci": "BW"}, {"id": "97eb1804-6fd8-4917-af36-87fdfce39d3a", "name": "Gyruda, Doom of Depths", "type": "Legendary Creature — Demon Kraken", "mana": "{4}{U/B}{U/B}", "cmc": 6, "text": "Companion — Your starting deck contains only cards with even mana values. (If this card is your chosen companion, you may put it into your hand from outside the game for {3} as a sorcery.)\nWhen Gyruda enters, each player mills four cards. Put a creature card with an even mana value from among the milled cards onto the battlefield under your control.", "pt": "6/6", "loy": "", "ci": "BU"}, {"id": "451507de-9c42-43ee-b9ba-1f69e9aa29d2", "name": "Obosh, the Preypiercer", "type": "Legendary Creature — Hellion Horror", "mana": "{3}{B/R}{B/R}", "cmc": 5, "text": "Companion — Your starting deck contains only cards with odd mana values and land cards. (If this card is your chosen companion, you may put it into your hand from outside the game for {3} as a sorcery.)\nIf a source you control with an odd mana value would deal damage to a permanent or player, it deals double that damage to that permanent or player instead.", "pt": "3/5", "loy": "", "ci": "BR"}, {"id": "a90ee952-de7a-420f-993c-a38db89bc8ac", "name": "Keruga, the Macrosage", "type": "Legendary Creature — Dinosaur Hippo", "mana": "{3}{G/U}{G/U}", "cmc": 5, "text": "Companion — Your starting deck contains only cards with mana value 3 or greater and land cards. (If this card is your chosen companion, you may put it into your hand from outside the game for {3} as a sorcery.)\nWhen Keruga enters, draw a card for each other permanent you control with mana value 3 or greater.", "pt": "5/4", "loy": "", "ci": "GU"}, {"id": "fb1189c9-7842-466e-8238-1e02677d8494", "name": "Lutri, the Spellchaser", "type": "Legendary Creature — Elemental Otter", "mana": "{1}{U/R}{U/R}", "cmc": 3, "text": "Companion — Each nonland card in your starting deck has a different name. (If this card is your chosen companion, you may put it into your hand from outside the game for {3} as a sorcery.)\nFlash\nWhen Lutri enters, if you cast it, copy target instant or sorcery spell you control. You may choose new targets for the copy.", "pt": "3/2", "loy": "", "ci": "RU"}, {"id": "79ec30d9-daf7-4f1d-ac16-4d11e8160d97", "name": "Jegantha, the Wellspring", "type": "Legendary Creature — Elemental Elk", "mana": "{4}{R/G}", "cmc": 5, "text": "Companion — No card in your starting deck has more than one of the same mana symbol in its mana cost. (If this card is your chosen companion, you may put it into your hand from outside the game for {3} as a sorcery.)\n{T}: Add {W}{U}{B}{R}{G}. This mana can't be spent to pay generic mana costs.", "pt": "5/5", "loy": "", "ci": "BGRUW"}, {"id": "75ac31e0-ac70-4ee6-b2b1-cc445ffa1da9", "name": "Umori, the Collector", "type": "Legendary Creature — Ooze", "mana": "{2}{B/G}{B/G}", "cmc": 4, "text": "Companion — Each nonland card in your starting deck shares a card type. (If this card is your chosen companion, you may put it into your hand from outside the game for {3} as a sorcery.)\nAs Umori enters, choose a card type.\nSpells you cast of the chosen type cost {1} less to cast.", "pt": "4/5", "loy": "", "ci": "BG"}];
    const real = EMB;
    const RC = n => { const c = real.find(x => x.name === n); if (!c) throw new Error('no such real card: ' + n); return { ...c, img: '', sm: '', back: '' }; };
    const bear = RC('Grizzly Bears'), elf = RC('Llanowar Elves');
    const NAMES = ["Grizzly Bears", "Llanowar Elves", "Kaheera, the Orphanguard", "Sovereign Okinec Ahau", "Wild Nacatl", "Gemrazer", "Dreamtail Heron", "Chittering Harvester", "Cloudpiercer", "Changeling Outcast", "Prideful Parent", "Metallic Mimic", "Cubwarden", "Path to Exile", "Forest", "Plains", "Lurrus of the Dream-Den", "Gyruda, Doom of Depths", "Obosh, the Preypiercer", "Keruga, the Macrosage", "Lutri, the Spellchaser", "Jegantha, the Wellspring", "Umori, the Collector"];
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
    const sizes = (...ys) => ys.map(y => P2(y)).join(' ');
    const has = (y, k) => kwOf(y).has(k);

    // =============== Kaheera, the Orphanguard: "Each other creature you control that's a Cat, Elemental, Nightmare, Dinosaur, or Beast gets +1/+1 and has vigilance." ===============
    await sec('Kaheera anthem', async () => {
      reset(); start(2);
      ok('Kaheera is read in full (nothing left to the players)', unread(C['Kaheera, the Orphanguard']) === '', unread(C['Kaheera, the Orphanguard']));
      const nat = put(C['Wild Nacatl'], 0), gem = put(C['Gemrazer'], 0), her = put(C['Dreamtail Heron'], 0), har = put(C['Chittering Harvester'], 0), clo = put(C['Cloudpiercer'], 0);
      const brs = put(bear, 0), elv = put(elf, 0), foe = put(C['Wild Nacatl'], 1), foeG = put(C['Gemrazer'], 1);
      ok('before Kaheera: a Cat 1/1, a Beast 4/4, an Elemental 3/4, a Nightmare 4/6, a Dinosaur 5/4, no vigilance anywhere', sizes(nat, gem, her, har, clo) === '1/1 4/4 3/4 4/6 5/4' && ![nat, gem, her, har, clo, brs].some(y => has(y, 'vigilance')), sizes(nat, gem, her, har, clo));
      const k = put(C['Kaheera, the Orphanguard'], 0);
      ok('a Cat gets +1/+1 and vigilance: 1/1 → 2/2', P2(nat) === '2/2' && has(nat, 'vigilance'), P2(nat));
      ok('a Beast gets +1/+1 and vigilance: 4/4 → 5/5', P2(gem) === '5/5' && has(gem, 'vigilance'), P2(gem));
      ok('an Elemental gets +1/+1 and vigilance (and keeps flying): 3/4 → 4/5', P2(her) === '4/5' && has(her, 'vigilance') && has(her, 'flying'), P2(her));
      ok('a Nightmare gets +1/+1 and vigilance: 4/6 → 5/7', P2(har) === '5/7' && has(har, 'vigilance'), P2(har));
      ok('a Dinosaur gets +1/+1 and vigilance (and keeps reach): 5/4 → 6/5', P2(clo) === '6/5' && has(clo, 'vigilance') && has(clo, 'reach'), P2(clo));
      ok('a Bear and an Elf get nothing: 2/2 and 1/1, no vigilance', P2(brs) === '2/2' && P2(elv) === '1/1' && !has(brs, 'vigilance') && !has(elv, 'vigilance'), sizes(brs, elv));
      ok('"other": Kaheera itself stays 3/2 (its own vigilance is printed)', P2(k) === '3/2' && has(k, 'vigilance'), P2(k));
      ok('"you control": the opponent\'s Cat stays 1/1 and the opponent\'s Beast 4/4, no vigilance', sizes(foe, foeG) === '1/1 4/4' && !has(foe, 'vigilance') && !has(foeG, 'vigilance'), sizes(foe, foeG));
      // a creature that arrives later is counted at once, a token too
      text = '0'; const pp = await cast(C['Prideful Parent'], 0);
      const cat = P(0).z.battlefield.find(y => y.token && y.card.name === 'Cat');
      ok('a Cat that comes later (Prideful Parent 2/2) is 3/3 with vigilance; so is its 1/1 Cat token: 2/2', P2(pp) === '3/3' && has(pp, 'vigilance') && !!cat && P2(cat) === '2/2' && has(cat, 'vigilance'), P2(pp) + ' ' + (cat ? P2(cat) : 'no token'));
      // vigilance is real: an attacker with it does not tap, one without it does
      await attack2(0, [nat, brs], 1);
      ok('attacking: the Cat (vigilance from Kaheera) stays untapped, the Bear taps', !cur(nat).x.tapped && cur(brs).x.tapped && cur(nat).x.atkP === 1 && cur(brs).x.atkP === 1, `cat tapped ${cur(nat).x.tapped}, bear tapped ${cur(brs).x.tapped}`);
      // Kaheera leaves: everything goes back
      moveInst(k.uid, 0, 'hand');
      ok('Kaheera leaves: the bonuses and the vigilance are gone (Cat 1/1, Beast 4/4, Dinosaur 5/4)', sizes(nat, gem, clo) === '1/1 4/4 5/4' && !has(nat, 'vigilance') && !has(gem, 'vigilance') && !has(clo, 'vigilance'), sizes(nat, gem, clo));
    });
    await sec('Kaheera and a changeling', async () => {
      reset(); start(2);
      const oc = put(C['Changeling Outcast'], 0), k = put(C['Kaheera, the Orphanguard'], 0);
      ok('a changeling is every creature type: Changeling Outcast 1/1 → 2/2 with vigilance', P2(oc) === '2/2' && has(oc, 'vigilance'), P2(oc));
      const foeOc = put(C['Changeling Outcast'], 1);
      ok('…the opponent\'s changeling does not get it', P2(foeOc) === '1/1' && !has(foeOc, 'vigilance'), P2(foeOc));
    });
    // a Metallic Mimic that chose Cat is a Cat; one that chose Human is not
    await sec('Kaheera and the Mimic', async () => {
      reset(); start(2);
      put(C['Kaheera, the Orphanguard'], 0);
      text = 'Cat'; const m1 = await cast(C['Metallic Mimic'], 0);
      ok('a Metallic Mimic that chose Cat is a Cat: 2/1 → 3/2 with vigilance from Kaheera', cur(m1).x.chosen === 'Cat' && P2(m1) === '3/2' && has(m1, 'vigilance'), cur(m1).x.chosen + ' ' + P2(m1));
      start(2); put(C['Kaheera, the Orphanguard'], 0);
      text = 'Human'; const m2 = await cast(C['Metallic Mimic'], 0);
      ok('a Metallic Mimic that chose Human is not: 2/1, no vigilance', cur(m2).x.chosen === 'Human' && P2(m2) === '2/1' && !has(m2, 'vigilance'), cur(m2).x.chosen + ' ' + P2(m2));
    });

    // =============== Kaheera: the companion line is a condition on the deck (rule 702.139) ===============
    await sec('Kaheera companion condition', async () => {
      reset(); cacheCards(real.map(c => ({ ...c, img: '', sm: '', back: '' }))); decks = [];
      const mkDeck = async (name, txt) => { const d = newDeck(name, 'commander'); await importInto(d, true, txt); return d; };
      const head = 'Commander\n1 Sovereign Okinec Ahau\n\nCompanion\n1 Kaheera, the Orphanguard\n\nDeck\n';
      const dOK = await mkDeck('Cats only', head + '1 Cubwarden\n1 Wild Nacatl\n1 Gemrazer\n1 Changeling Outcast\n1 Path to Exile\n1 Forest\n1 Plains');
      const iOK = deckIssues(dOK);
      ok('a deck whose every creature card is a Cat, Beast… (a changeling counts; spells and lands are not creature cards): no companion trouble', !!iOK.comp && iOK.comp.c.name === 'Kaheera, the Orphanguard' && iOK.comp.bad.length === 0 && !iOK.notes.some(n => /companion/i.test(n)), JSON.stringify(iOK.notes));
      const dBad = await mkDeck('One Bear', head + '1 Cubwarden\n1 Grizzly Bears\n1 Llanowar Elves\n1 Gemrazer\n1 Path to Exile\n1 Forest');
      const iBad = deckIssues(dBad);
      ok('Grizzly Bears and Llanowar Elves break the condition; Gemrazer (a Beast), Cubwarden, the spell and the land do not', !!iBad.comp && iBad.comp.bad.map(b => b.c.name).sort().join() === 'Grizzly Bears,Llanowar Elves', iBad.comp ? iBad.comp.bad.map(b => b.c.name).join() : 'no comp');
      ok('…and the Decks tab note says so (companion, how many, which cards)', iBad.notes.some(n => /Kaheera, the Orphanguard is the companion, but 2 cards break its condition/.test(n) && /Grizzly Bears/.test(n) && /Llanowar Elves/.test(n) && /Cat, Elemental, Nightmare, Dinosaur, or Beast/.test(n)), JSON.stringify(iBad.notes));
      ok('…the deck can still be played (it is not a colour problem)', !deckBlock(dBad), deckBlock(dBad));
      const rv = deckReview(dBad);
      ok('…and a room\'s review names them', !!rv && rv.cards.some(c => c.n === 'Grizzly Bears' && /companion/.test(c.w)) && rv.cards.some(c => c.n === 'Llanowar Elves'), JSON.stringify(rv && rv.cards));
      const dLone = await mkDeck('Lone', 'Commander\n1 Kaheera, the Orphanguard\n\nDeck\n1 Grizzly Bears\n1 Forest');
      ok('a Kaheera that is the only commander is a commander, not a companion: nothing checked', !deckIssues(dLone).comp, JSON.stringify(deckIssues(dLone).comp));
    });
    await sec('other companions read', async () => {
      reset();
      const line = n => companionLineOf(C[n]);
      const es = (...ns) => ns.map(n => ({ c: C[n], n: 1 }));
      const run = (comp, ...ns) => { const cc = companionCond(line(comp)); return cc ? cc.check(es(...ns)).map(b => b.c.name).join() : 'UNREAD ' + line(comp); };
      ok('Lurrus (permanent cards with mana value 2 or less): Cubwarden (4) breaks it; Wild Nacatl (1), a Forest, Path to Exile (an instant) do not', run('Lurrus of the Dream-Den', 'Wild Nacatl', 'Cubwarden', 'Forest', 'Path to Exile') === 'Cubwarden', run('Lurrus of the Dream-Den', 'Wild Nacatl', 'Cubwarden', 'Forest', 'Path to Exile'));
      ok('Gyruda (only even mana values; a land is 0): Wild Nacatl (1) and Path to Exile (1) break it, Cubwarden (4) and a Forest do not', run('Gyruda, Doom of Depths', 'Wild Nacatl', 'Cubwarden', 'Forest', 'Path to Exile') === 'Wild Nacatl,Path to Exile', run('Gyruda, Doom of Depths', 'Wild Nacatl', 'Cubwarden', 'Forest', 'Path to Exile'));
      ok('Obosh (only odd mana values and lands): Cubwarden (4) breaks it, a Forest does not', run('Obosh, the Preypiercer', 'Wild Nacatl', 'Cubwarden', 'Forest') === 'Cubwarden', run('Obosh, the Preypiercer', 'Wild Nacatl', 'Cubwarden', 'Forest'));
      ok('Keruga (mana value 3 or greater, and lands): Wild Nacatl (1) breaks it, Cubwarden (4) and a Forest do not', run('Keruga, the Macrosage', 'Wild Nacatl', 'Cubwarden', 'Forest') === 'Wild Nacatl', run('Keruga, the Macrosage', 'Wild Nacatl', 'Cubwarden', 'Forest'));
      ok('Lutri (every nonland card has a different name): two Cubwardens break it, lands may repeat', companionCond(line('Lutri, the Spellchaser')).check([{ c: C['Cubwarden'], n: 2 }, { c: C['Wild Nacatl'], n: 1 }, { c: C['Forest'], n: 9 }]).map(b => b.c.name).join() === 'Cubwarden');
      ok('Jegantha (no card has the same mana symbol twice): Kaheera {1}{G/W}{G/W} breaks it, Cubwarden {3}{W} and Wild Nacatl {G} do not', run('Jegantha, the Wellspring', 'Cubwarden', 'Kaheera, the Orphanguard', 'Wild Nacatl') === 'Kaheera, the Orphanguard', run('Jegantha, the Wellspring', 'Cubwarden', 'Kaheera, the Orphanguard', 'Wild Nacatl'));
      ok('Umori (every nonland card shares a card type): a deck of creatures passes; with Path to Exile it is the instant that breaks it', run('Umori, the Collector', 'Cubwarden', 'Wild Nacatl', 'Forest') === '' && run('Umori, the Collector', 'Cubwarden', 'Wild Nacatl', 'Gemrazer', 'Path to Exile') === 'Path to Exile', run('Umori, the Collector', 'Cubwarden', 'Wild Nacatl', 'Gemrazer', 'Path to Exile'));
    });
    // Kaheera is cast from the command zone for its mana cost, and commander tax comes on for every cast after the first
    await sec('Kaheera from the command zone', async () => {
      reset(); start(2);
      const ky = give(C['Kaheera, the Orphanguard'], 0, 'command'); cur(ky).x.cmdr = true; render();
      let left = await play(ky, 'GWW');
      ok('cast from the command zone for {1}{G/W}{G/W}: three mana, nothing left over; it is on the battlefield', left === 0 && where(ky) === 'battlefield', `left ${left}, ${where(ky)}`);
      ok('…and one cast from the command zone is counted (tax {2} from now on)', ((P(0).tax || {})[taxName(C['Kaheera, the Orphanguard'])] || 0) === 1, JSON.stringify(P(0).tax));
      moveInst(ky.uid, 0, 'command');
      left = await play(ky, 'GWW');
      ok('next time three mana is not enough (it costs {2} more): it stays in the command zone', where(ky) === 'command', where(ky));
      left = await play(ky, 'GWWGG');
      ok('five mana is: {1}{G/W}{G/W} plus {2} tax, nothing left over', left === 0 && where(ky) === 'battlefield' && ((P(0).tax || {})[taxName(C['Kaheera, the Orphanguard'])] || 0) === 2, `left ${left}, ${where(ky)}`);
    });

  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
