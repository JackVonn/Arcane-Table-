// @memory-storage
// Soverpain deck, agent 1: MUTATE (rule 702.140 and 729), for every mutate card, with Cubwarden as the example.
//   - cast for the mutate cost (menu entry and the 'cast it for which cost?' question), target = a non-Human creature you own, over / under question, one merged permanent, characteristics of the top card, abilities of all
//   - the 'mutates' trigger (Cubwarden's two Cat tokens), 'the number of times this creature has mutated', Essence Symbiote, Pollywog Symbiote, Brokkos from the graveyard
//   - same permanent (counters, Aura, tapped, summoning sick), target gone -> plain creature spell, tokens, dying / bounce / exile / library puts every card there, a Clone of it, the picture, saving
//   bash run.sh tests164.js 300000   (expects 75 checks; 17 of them pass on the page before the patch)
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const mk = (name, type, mana, text, pt, cmc, more) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: cmc || 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '', ...(more || {}) });
    const land = mk('Wastes', 'Basic Land', '', '{T}: Add {C}.');
    const EMB = [{"id": "409f9b88-f03e-40b6-9883-68c14c37c0de", "name": "Grizzly Bears", "type": "Creature — Bear", "mana": "{1}{G}", "cmc": 2, "text": "", "pt": "2/2", "loy": "", "ci": "G"}, {"id": "6a0b230b-d391-4998-a3f7-7b158a0ec2cd", "name": "Llanowar Elves", "type": "Creature — Elf Druid", "mana": "{G}", "cmc": 1, "text": "{T}: Add {G}.", "pt": "1/1", "loy": "", "ci": "G"}, {"id": "cc322744-5d8f-448d-b868-381bb86b68f9", "name": "Cubwarden", "type": "Creature — Cat", "mana": "{3}{W}", "cmc": 4, "text": "Mutate {2}{W}{W} (If you cast this spell for its mutate cost, put it over or under target non-Human creature you own. They mutate into the creature on top plus all abilities from under it.)\nLifelink\nWhenever this creature mutates, create two 1/1 white Cat creature tokens with lifelink.", "pt": "3/5", "loy": "", "ci": "W"}, {"id": "70419590-2e0d-4232-b596-a5359b284647", "name": "Insatiable Hemophage", "type": "Creature — Nightmare", "mana": "{3}{B}", "cmc": 4, "text": "Mutate {2}{B} (If you cast this spell for its mutate cost, put it over or under target non-Human creature you own. They mutate into the creature on top plus all abilities from under it.)\nDeathtouch\nWhenever this creature mutates, each opponent loses X life and you gain X life, where X is the number of times this creature has mutated.", "pt": "3/3", "loy": "", "ci": "B"}, {"id": "06a9698d-400c-4c31-82cd-28d0897fe28c", "name": "Glowstone Recluse", "type": "Creature — Spider", "mana": "{2}{G}", "cmc": 3, "text": "Mutate {3}{G} (If you cast this spell for its mutate cost, put it over or under target non-Human creature you own. They mutate into the creature on top plus all abilities from under it.)\nReach\nWhenever this creature mutates, put two +1/+1 counters on it.", "pt": "2/3", "loy": "", "ci": "G"}, {"id": "07bce816-3d18-4ca1-b88f-7307ec7c345d", "name": "Vulpikeet", "type": "Creature — Fox Bird", "mana": "{3}{W}", "cmc": 4, "text": "Mutate {2}{W} (If you cast this spell for its mutate cost, put it over or under target non-Human creature you own. They mutate into the creature on top plus all abilities from under it.)\nFlying\nWhenever this creature mutates, put a +1/+1 counter on it.", "pt": "2/3", "loy": "", "ci": "W"}, {"id": "8d09ddf0-91f0-4e76-809f-c39ca7418ed5", "name": "Essence Symbiote", "type": "Creature — Beast", "mana": "{1}{G}", "cmc": 2, "text": "Whenever a creature you control mutates, put a +1/+1 counter on that creature and you gain 2 life.", "pt": "2/2", "loy": "", "ci": "G"}, {"id": "0095245c-a30e-4e2a-88c9-632c678e9f03", "name": "Gemrazer", "type": "Creature — Beast", "mana": "{3}{G}", "cmc": 4, "text": "Mutate {1}{G}{G} (If you cast this spell for its mutate cost, put it over or under target non-Human creature you own. They mutate into the creature on top plus all abilities from under it.)\nReach, trample\nWhenever this creature mutates, destroy target artifact or enchantment an opponent controls.", "pt": "4/4", "loy": "", "ci": "G"}, {"id": "c9f07625-fbd8-4581-8568-eb3cfb2a4c1e", "name": "Brokkos, Apex of Forever", "type": "Legendary Creature — Nightmare Beast Elemental", "mana": "{2}{B}{G}{U}", "cmc": 5, "text": "Mutate {2}{U/B}{G}{G} (If you cast this spell for its mutate cost, put it over or under target non-Human creature you own. They mutate into the creature on top plus all abilities from under it.)\nTrample\nYou may cast this card from your graveyard using its mutate ability.", "pt": "6/6", "loy": "", "ci": "BGU"}, {"id": "cdfac3c3-7f38-49d6-bd88-dc0f5001116f", "name": "Mysterious Egg", "type": "Creature — Egg", "mana": "{1}", "cmc": 1, "text": "Whenever this creature mutates, put a +1/+1 counter on it.", "pt": "0/2", "loy": "", "ci": ""}, {"id": "ce945f7e-ded9-4819-9313-d50d3aad40fa", "name": "Zagoth Mamba", "type": "Creature — Nightmare Snake", "mana": "{B}", "cmc": 1, "text": "Whenever this creature mutates, target creature an opponent controls gets -2/-2 until end of turn.", "pt": "1/1", "loy": "", "ci": "B"}, {"id": "77adf375-e7d7-4ebd-8c86-ad7e822a5483", "name": "Pollywog Symbiote", "type": "Creature — Frog", "mana": "{1}{U}", "cmc": 2, "text": "Each creature spell you cast costs {1} less to cast if it has mutate.\nWhenever you cast a creature spell, if it has mutate, draw a card, then discard a card.", "pt": "1/3", "loy": "", "ci": "U"}, {"id": "fd210c45-57f3-4d7d-93ba-81fe4298ade3", "name": "Alpha Status", "type": "Enchantment — Aura", "mana": "{2}{G}", "cmc": 3, "text": "Enchant creature\nEnchanted creature gets +2/+2 for each other creature on the battlefield that shares a creature type with it.", "pt": "", "loy": "", "ci": "G"}, {"id": "28a5c350-2ed1-4a25-9626-0f8da5d1aef7", "name": "Elite Vanguard", "type": "Creature — Human Soldier", "mana": "{W}", "cmc": 1, "text": "", "pt": "2/1", "loy": "", "ci": "W"}, {"id": "5e648262-3b9b-4c58-8e29-48356e3cb064", "name": "Clone", "type": "Creature — Shapeshifter", "mana": "{3}{U}", "cmc": 4, "text": "You may have this creature enter as a copy of any creature on the battlefield.", "pt": "0/0", "loy": "", "ci": "U"}, {"id": "09ac862f-0a51-44dd-b86f-9412b8218b13", "name": "Plains", "type": "Basic Land — Plains", "mana": "", "cmc": 0, "text": "({T}: Add {W}.)", "pt": "", "loy": "", "ci": "W"}, {"id": "2e781bfd-f8cb-4d20-b977-4359f3a21311", "name": "Forest", "type": "Basic Land — Forest", "mana": "", "cmc": 0, "text": "({T}: Add {G}.)", "pt": "", "loy": "", "ci": "G"}];
    const real = EMB;
    const RC = n => { const c = real.find(x => x.name === n); if (!c) throw new Error('no such real card: ' + n); return { ...c, img: '', sm: '', back: '' }; };
    const bear = RC('Grizzly Bears'), elf = RC('Llanowar Elves');
    const NAMES = ["Grizzly Bears", "Llanowar Elves", "Cubwarden", "Insatiable Hemophage", "Glowstone Recluse", "Vulpikeet", "Essence Symbiote", "Gemrazer", "Brokkos, Apex of Forever", "Mysterious Egg", "Zagoth Mamba", "Pollywog Symbiote", "Alpha Status", "Elite Vanguard", "Clone", "Plains", "Forest"];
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
    const sec = async (label, fn) => { try { await fn(); } catch (er) { out.push('FAIL ' + label + ' :: THREW ' + String(er && er.stack || er).slice(0, 500)); } };
    const sizes = (...ys) => ys.map(y => P2(y)).join(' ');
    const has = (y, k) => kwOf(y).has(k);
    const cn = y => Object.entries(cur(y).x.counters || {}).filter(([k, v]) => v).map(([k, v]) => k + ':' + v).join(',');
    const nm = y => cur(y).x.card.name;
    const gy = p => names(p, 'graveyard'), bf = p => names(p, 'battlefield');
    // cast `c` for its mutate cost (right-click menu entry) with `pool`; over = optPick 0, under = 1; target = the creature in want
    const mut = async (c, host, pool, under = false) => { reset(); want = [{ uid: host.uid }]; optPick = under ? 1 : 0; const y = give(c, 0); const l = await menu(y, 'x:mutate', pool); await wait(80); await settle(); return { y, l }; };
    const castOnly = async (c, host, pool) => { reset(); want = [{ uid: host.uid }]; const y = give(c, 0); P(0).pool = null; mana(0, pool); await ctxExtraAct('x:mutate', findInst(y.uid)); await wait(80); return y; };
    const tokl = p => P(p).z.battlefield.filter(y => y.token).map(y => y.card.name + ' ' + P2(y));
    const white = y => colorsOf(cur(y).x.card).has('W');

    // =============== Cubwarden: "Mutate {2}{W}{W}", "Lifelink", "Whenever this creature mutates, create two 1/1 white Cat creature tokens with lifelink." ===============
    await sec('Cubwarden read', async () => {
      reset(); start(2);
      ok('Cubwarden is read in full: the keyword and the "mutates" trigger (nothing left to the players)', unread(C['Cubwarden']) === '', unread(C['Cubwarden']));
    });
    await sec('Cubwarden over', async () => {
      reset(); start(2);
      const b1 = put(bear, 0);
      const cw0 = give(C['Cubwarden'], 0);
      ok('with a Bear to mutate onto, the menu has "Cast with mutate {2}{W}{W}"', /Cast with mutate \{2\}\{W\}\{W\}/.test(items(cw0)), items(cw0));
      P(0).z.hand.length = 0;
      const r = await mut(C['Cubwarden'], b1, 'WWWW');
      ok('cast for {2}{W}{W}: four mana paid, nothing left in the pool', r.l === 0, 'left ' + r.l);
      ok('the player was asked: over or under', asked.length === 1 && /over or under/.test(asked[0]) && /Over/.test(asked[0]) && /Under/.test(asked[0]), asked.join(' // '));
      ok('over: the Bear\'s permanent is now Cubwarden, 3/5 with lifelink', nm(b1) === 'Cubwarden' && P2(b1) === '3/5' && has(b1, 'lifelink') && where(b1) === 'battlefield', `${nm(b1)} ${P2(b1)} ${[...kwOf(b1)]}`);
      ok('…it is ONE creature: the battlefield holds the merged permanent and two Cat tokens, not Cubwarden and a Bear', bf(0) === 'Cubwarden, Cat, Cat', bf(0));
      ok('…the Cubwarden card is not anywhere else (not in hand, graveyard or on the stack)', where(r.y) === undefined && gy(0) === '' && names(0, 'hand') === '' && !stackItems().length, `${where(r.y)} gy[${gy(0)}] hand[${names(0, 'hand')}]`);
      ok('the "mutates" trigger made two 1/1 white Cat tokens with lifelink', tokl(0).join() === 'Cat 1/1,Cat 1/1' && P(0).z.battlefield.filter(y => y.token).every(y => has(y, 'lifelink') && white(y)), tokl(0).join());
      ok('it merges, it does not enter: the Bear was not summoning sick and still is not (it can attack)', cur(b1).x.sick === false || cur(b1).x.sick === undefined, String(cur(b1).x.sick));
      ok('the permanent has mutated once', cur(b1).x.mutN === 1 && cur(b1).x.mut.length === 2, `mutN ${cur(b1).x.mutN} mut ${cur(b1).x.mut && cur(b1).x.mut.length}`);
      // the merged permanent dies: both cards are put into the graveyard
      toGrave(cur(b1).x); await settle();
      ok('it dies: Cubwarden AND the Grizzly Bears are in the graveyard, two separate cards', gy(0) === 'Grizzly Bears, Cubwarden' || gy(0) === 'Cubwarden, Grizzly Bears', gy(0));
      ok('…and the battlefield keeps the two tokens only', bf(0) === 'Cat, Cat', bf(0));
      ok('…both are ordinary cards again (the Bear is a 2/2 Bear, Cubwarden a 3/5)', P(0).z.graveyard.every(y => !y.mut && !y.base && (y.card.name === 'Cubwarden' ? y.card.pt === '3/5' : y.card.pt === '2/2')), JSON.stringify(P(0).z.graveyard.map(y => [y.card.name, y.card.pt, !!y.mut])));
    });
    await sec('Cubwarden under', async () => {
      reset(); start(2);
      const b1 = put(bear, 0);
      const r = await mut(C['Cubwarden'], b1, 'WWWW', true);
      ok('under: still a Grizzly Bears 2/2, with the abilities of Cubwarden (lifelink)', nm(b1) === 'Grizzly Bears' && P2(b1) === '2/2' && has(b1, 'lifelink'), `${nm(b1)} ${P2(b1)} ${[...kwOf(b1)]}`);
      ok('…and the trigger still happens: two 1/1 lifelink Cat tokens', tokl(0).join() === 'Cat 1/1,Cat 1/1', tokl(0).join());
      ok('…the log says it mutated under', G.log.some(e => /Cubwarden mutates under Grizzly Bears/.test(e.msg)), tell(8));
      moveInst(b1.uid, 0, 'hand');
      ok('it is returned to its owner\'s hand: both cards come back to the hand, as two cards', names(0, 'hand') === 'Grizzly Bears, Cubwarden' || names(0, 'hand') === 'Cubwarden, Grizzly Bears', names(0, 'hand'));
      ok('…no merged leftover on the battlefield', bf(0) === 'Cat, Cat', bf(0));
    });
    await sec('Cubwarden on a permanent with counters, an Aura, a tapped one, a summoning-sick one', async () => {
      reset(); start(2);
      const b1 = put(bear, 0, { sick: true, tapped: true }); cur(b1).x.counters['+1/+1'] = 2; checkState();
      const r = await mut(C['Cubwarden'], b1, 'WWWW');
      ok('counters stay on the permanent: Cubwarden 3/5 with two +1/+1 counters is 5/7', cn(b1) === '+1/+1:2' && P2(b1) === '5/7', cn(b1) + ' ' + P2(b1));
      ok('it stays tapped and summoning sick (it did not enter): sick, tapped', cur(b1).x.sick === true && cur(b1).x.tapped === true, `sick ${cur(b1).x.sick} tapped ${cur(b1).x.tapped}`);
      ok('the uid is the same permanent', findInst(b1.uid) && findInst(b1.uid).zone === 'battlefield', where(b1));
    });
    await sec('Cubwarden Aura stays', async () => {
      reset(); start(2);
      const b1 = put(bear, 0); want = [{ uid: b1.uid }]; await cast(C['Alpha Status'], 0, 'GGG');
      const al = P(0).z.battlefield.find(y => y.card.name === 'Alpha Status');
      const b2 = put(bear, 0);
      ok('(setup) the Aura is on the first Bear: Bear 4/4 with one other Bear', !!al && al.att === b1.uid && P2(b1) === '4/4', P2(b1));
      await mut(C['Cubwarden'], b1, 'WWWW');
      ok('the Aura is still attached after the mutate, to the same permanent', !!findInst(al.uid) && findInst(al.uid).zone === 'battlefield' && cur(al).x.att === b1.uid, String(cur(al).x.att));
      ok('…and it counts the creatures that share a type with the NEW top card (Cubwarden is a Cat): its two Cat tokens share the type, +2/+2 each: 7/9', P2(b1) === '7/9', P2(b1));
    });
    await sec('who may be mutated onto', async () => {
      reset(); start(2);
      const hu = put(C['Elite Vanguard'], 0), foe = put(bear, 1);
      const cw = give(C['Cubwarden'], 0);
      ok('a Human and an opponent\'s Bear are no legal choice: no mutate entry in the menu', !/mutate/.test(items(cw)), items(cw));
      const stolen = put(bear, 0); cur(stolen).x.owner = 1;
      ok('a creature you control but do not own is not either (same owner as the spell)', !/mutate/.test(items(cw)), items(cw));
      const own = put(bear, 0);
      ok('a non-Human creature you own is: the entry is there', /Cast with mutate/.test(items(cw)), items(cw));
      ok('…and the choice is only the one you own (the Human, the opponent\'s and the stolen one are not offered)', mutHosts(C['Cubwarden'], 0).map(y => y.uid).join() === String(own.uid), mutHosts(C['Cubwarden'], 0).map(y => y.uid).join() + ' vs ' + own.uid);
      const art = put(mk('Test Rock', 'Artifact', '{1}', '{T}: Add {C}.', '', 1), 0);
      ok('a non-creature is no choice', mutHosts(C['Cubwarden'], 0).every(y => isCreature(findInst(y.uid).x)), '');
    });
    await sec('cast as a plain creature', async () => {
      reset(); start(2);
      const b1 = put(bear, 0);
      const cw = await cast(C['Cubwarden'], 0, 'WWWWW');
      ok('cast normally ({3}{W}) it is a creature on the battlefield next to the Bear; no mutate, no tokens', where(cw) === 'battlefield' && nm(cw) === 'Cubwarden' && nm(b1) === 'Grizzly Bears' && tokl(0).length === 0, `${where(cw)} bf[${bf(0)}]`);
    });
    await sec('target gone on resolution', async () => {
      reset(); start(2);
      const b1 = put(bear, 0);
      const y = await castOnly(C['Cubwarden'], b1, 'WWWW');
      ok('(setup) the mutating spell is on the stack, targeting the Bear', where(y) === 'stack' && stackItems().length === 1, where(y));
      moveInst(b1.uid, 0, 'graveyard');
      await settle();
      ok('the Bear is gone: it resolves as a plain creature spell, Cubwarden on the battlefield 3/5, no tokens', where(y) === 'battlefield' && P2(y) === '3/5' && tokl(0).length === 0, `${where(y)} ${P2(y)} tokens[${tokl(0)}]`);
      ok('…and it is a new object that entered (summoning sick)', cur(y).x.sick === true, String(cur(y).x.sick));
      ok('…the Bear stays in the graveyard', gy(0) === 'Grizzly Bears', gy(0));
      // the target turns into something that is no longer legal: a Human
      reset(); start(2);
      const b2 = put(bear, 0);
      const y2 = await castOnly(C['Cubwarden'], b2, 'WWWW');
      b2.card = { ...b2.card, id: b2.card.id + '-h', type: 'Creature — Human Bear', band: b2.card.id };
      await settle();
      ok('the target became a Human before it resolved: not legal any more, a plain creature spell: Cubwarden alongside the Bear', where(y2) === 'battlefield' && nm(y2) === 'Cubwarden' && cur(b2).x.card.name === 'Grizzly Bears' && tokl(0).length === 0, `${where(y2)} bf[${bf(0)}]`);
    });
    await sec('tokens', async () => {
      reset(); start(2);
      const t1 = put(mk('Test Cat Token', 'Token Creature — Cat', '', '', '1/1', 0), 0, { token: true });
      ok('(setup) a token Cat creature we control', cur(t1).x.token === true, '');
      await mut(C['Cubwarden'], t1, 'WWWW');
      ok('Cubwarden over a token: the permanent is Cubwarden 3/5 and not a token (the top card is not)', nm(t1) === 'Cubwarden' && P2(t1) === '3/5' && cur(t1).x.token === false, `${nm(t1)} ${P2(t1)} token ${cur(t1).x.token}`);
      toGrave(cur(t1).x); await settle();
      ok('it dies: the token is gone, only the Cubwarden card is in the graveyard', gy(0) === 'Cubwarden', gy(0));
      reset(); start(2);
      const t2 = put(mk('Test Cat Token', 'Token Creature — Cat', '', '', '1/1', 0), 0, { token: true });
      await mut(C['Cubwarden'], t2, 'WWWW', true);
      ok('Cubwarden under a token: the permanent is the token (1/1), a token, with all the abilities (lifelink)', nm(t2) === 'Test Cat Token' && P2(t2) === '1/1' && cur(t2).x.token === true && has(t2, 'lifelink'), `${nm(t2)} ${P2(t2)} token ${cur(t2).x.token} ${[...kwOf(t2)]}`);
      toGrave(cur(t2).x); await settle();
      ok('it dies: the token is gone and the Cubwarden card is in the graveyard', gy(0) === 'Cubwarden' && !P(0).z.graveyard.some(y => y.token), gy(0));
    });
    await sec('exile and library', async () => {
      reset(); start(2);
      const b1 = put(bear, 0); await mut(C['Cubwarden'], b1, 'WWWW');
      moveInst(b1.uid, 0, 'exile');
      ok('exiled: both cards are in exile', ['Grizzly Bears, Cubwarden', 'Cubwarden, Grizzly Bears'].includes(names(0, 'exile')), names(0, 'exile'));
      reset(); start(2);
      const b2 = put(bear, 0); await mut(C['Cubwarden'], b2, 'WWWW');
      const n0 = P(0).z.library.length; moveInst(b2.uid, 0, 'library');
      ok('put into the library: both cards are in the library', P(0).z.library.length === n0 + 2, `library ${n0} → ${P(0).z.library.length}`);
    });

    // =============== the same for every mutate card ===============
    await sec('abilities of all cards', async () => {
      reset(); start(2);
      const el = put(elf, 0);
      await mut(C['Cubwarden'], el, 'WWWW');
      ok('the Elf\'s own ability stays: the merged permanent still taps for {G}', manaAbilities(cardNow(cur(el).x)).length === 1 && /Cubwarden/.test(nm(el)), nm(el));
      ok('…and it has the lifelink of Cubwarden and the top card\'s name, type, size: Cubwarden, Creature — Cat, 3/5', has(el, 'lifelink') && /Cat/.test(cur(el).x.card.type) && P2(el) === '3/5', `${cur(el).x.card.type} ${P2(el)}`);
      ok('a copy of the merged permanent copies all of it (the copiable values): the Cat with lifelink and the mana ability', (() => { const cc = bandCardNow(cur(el).x, 'copy'); return cc.name === 'Cubwarden' && /Lifelink/i.test(cc.text) && /\{T\}: Add \{G\}/.test(cc.text); })(), JSON.stringify(bandCardNow(cur(el).x, 'copy').text));
    });
    await sec('number of times mutated', async () => {
      reset(); start(2);
      const b1 = put(bear, 0);
      const life0 = P(0).life, opp0 = P(1).life;
      await mut(C['Insatiable Hemophage'], b1, 'BBBB');
      ok('Insatiable Hemophage (over): "each opponent loses X life and you gain X life, X = the number of times this creature has mutated": X = 1', P(1).life === opp0 - 1 && P(0).life === life0 + 1 && nm(b1) === 'Insatiable Hemophage' && has(b1, 'deathtouch'), `opp ${P(1).life} (was ${opp0}), you ${P(0).life} (was ${life0})`);
      await mut(C['Cubwarden'], b1, 'WWWW');
      ok('mutated a second time (Cubwarden over it): the Hemophage trigger is still there, X = 2: opponent loses 2 more, you gain 2 more (+ lifelink does not matter here)', P(1).life === opp0 - 3 && P(0).life === life0 + 3 && cur(b1).x.mutN === 2, `opp ${P(1).life}, you ${P(0).life}, mutN ${cur(b1).x.mutN}`);
      ok('…and Cubwarden\'s own trigger made its two tokens (the Hemophage has none)', tokl(0).join() === 'Cat 1/1,Cat 1/1', tokl(0).join());
      ok('…three cards in one permanent, top Cubwarden (a 3/5 with deathtouch and lifelink)', cur(b1).x.mut.length === 3 && nm(b1) === 'Cubwarden' && P2(b1) === '3/5' && has(b1, 'deathtouch') && has(b1, 'lifelink'), `${cur(b1).x.mut.length} ${nm(b1)} ${P2(b1)} ${[...kwOf(b1)]}`);
      toGrave(cur(b1).x); await settle();
      ok('it dies: three cards in the graveyard', P(0).z.graveyard.length === 3 && ['Cubwarden', 'Grizzly Bears', 'Insatiable Hemophage'].every(n => gy(0).includes(n)), gy(0));
    });
    await sec('counters from its own trigger', async () => {
      reset(); start(2);
      const b1 = put(bear, 0);
      await mut(C['Glowstone Recluse'], b1, 'GGGGG');
      ok('Glowstone Recluse: "put two +1/+1 counters on it" lands on the merged permanent: Recluse 2/3 + two counters = 4/5 with reach', cn(b1) === '+1/+1:2' && P2(b1) === '4/5' && has(b1, 'reach'), `${cn(b1)} ${P2(b1)} ${[...kwOf(b1)]}`);
      reset(); start(2);
      const b2 = put(bear, 0);
      await mut(C['Vulpikeet'], b2, 'WWWW');
      ok('Vulpikeet: one +1/+1 counter, a flying 2/3 + 1 = 3/4', cn(b2) === '+1/+1:1' && P2(b2) === '3/4' && has(b2, 'flying'), `${cn(b2)} ${P2(b2)}`);
    });
    await sec('Essence Symbiote', async () => {
      reset(); start(2);
      const sym = put(C['Essence Symbiote'], 0), b1 = put(bear, 0);
      const life0 = P(0).life;
      await mut(C['Gemrazer'], b1, 'GGGG', true);
      ok('"Whenever a creature you control mutates, put a +1/+1 counter on that creature and you gain 2 life": the merged creature has a counter, +2 life', cn(b1) === '+1/+1:1' && P(0).life === life0 + 2 && cn(sym) === '', `${cn(b1)} life ${P(0).life} (was ${life0}) symbiote ${cn(sym)}`);
      reset(); start(2);
      const symF = put(C['Essence Symbiote'], 1), b2 = put(bear, 0), f0 = P(1).life;
      await mut(C['Gemrazer'], b2, 'GGGG', true);
      ok('an opponent\'s Essence Symbiote does not trigger for my creature', cn(b2) === '' && cn(symF) === '' && P(1).life === f0, `${cn(b2)} ${P(1).life}`);
    });
    await sec('Gemrazer target', async () => {
      reset(); start(2);
      const b1 = put(bear, 0), ench = put(mk('Test Enchantment', 'Enchantment', '{1}', '', '', 1), 1);
      want = [{ uid: b1.uid }, { uid: ench.uid }]; optPick = 0;
      const y = give(C['Gemrazer'], 0); P(0).pool = null; mana(0, 'GGGG'); await ctxExtraAct('x:mutate', findInst(y.uid)); await wait(80); await settle();
      ok('Gemrazer\'s trigger is aimed and carried out: the opponent\'s enchantment is destroyed, Gemrazer 4/4 reach, trample', where(ench) === 'graveyard' && nm(b1) === 'Gemrazer' && P2(b1) === '4/4' && has(b1, 'trample') && has(b1, 'reach'), `${where(ench)} ${nm(b1)} ${P2(b1)} ${tell(4)}`);
    });
    await sec('Brokkos from the graveyard', async () => {
      reset(); start(2);
      const b1 = put(bear, 0); const bro = give(C['Brokkos, Apex of Forever'], 0, 'graveyard');
      ok('"You may cast this card from your graveyard using its mutate ability" is a menu entry from the graveyard', /mutate/.test(items(bro)), items(bro));
      reset(); want = [{ uid: b1.uid }]; optPick = 0; await menu(bro, 'x:mutate', 'UGGCC'); await wait(80); await settle();
      ok('cast from the graveyard with mutate: the Bear is Brokkos 6/6 with trample, the graveyard is empty', nm(b1) === 'Brokkos, Apex of Forever' && P2(b1) === '6/6' && gy(0) === '' , `${nm(b1)} ${P2(b1)} gy[${gy(0)}]`);
    });
    await sec('other cards say "mutates"', async () => {
      reset(); start(2);
      const m1 = put(C['Mysterious Egg'], 0);
      ok('Mysterious Egg / Zagoth Mamba (no mutate cost, they just care about mutating) are read', unread(C['Mysterious Egg']) === '' && unread(C['Zagoth Mamba']) === '', unread(C['Mysterious Egg']) + ' | ' + unread(C['Zagoth Mamba']));
      await mut(C['Cubwarden'], m1, 'WWWW');
      ok('Mysterious Egg (0/2) mutated under Cubwarden: it is a Cat... the permanent is Cubwarden, and the Egg\'s own "mutates" trigger fires: one +1/+1 counter (3/5 → 4/6)', cn(m1) === '+1/+1:1' && P2(m1) === '4/6', `${cn(m1)} ${P2(m1)}`);
    });
    await sec('Pollywog Symbiote', async () => {
      reset(); start(2);
      ok('Pollywog Symbiote is read in full', unread(C['Pollywog Symbiote']) === '', unread(C['Pollywog Symbiote']));
      const poll = put(C['Pollywog Symbiote'], 0), b1 = put(bear, 0);
      const r = await mut(C['Cubwarden'], b1, 'WWW');
      ok('"costs {1} less if it has mutate": Cubwarden\'s mutate cost {2}{W}{W} is paid with three mana, nothing left', r.l === 0 && nm(b1) === 'Cubwarden', `left ${r.l} ${nm(b1)}`);
      reset(); start(2); put(C['Pollywog Symbiote'], 0);
      const cw = await cast(C['Cubwarden'], 0, 'WWW');
      ok('…and also when it is cast for its mana cost {3}{W}: three mana is enough', where(cw) === 'battlefield', where(cw));
      const bearC = await cast(bear, 0, 'G');
      ok('a creature without mutate costs the same as always: Grizzly Bears {1}{G} is not cast for one mana', where(bearC) !== 'battlefield', where(bearC));
    });
    await sec('the double-click path and bots', async () => {
      reset(); start(2);
      const b1 = put(bear, 0); want = [{ uid: b1.uid }];
      optPick = (t, opts) => /for which cost/.test(t) ? opts.findIndex(o => /Mutate/.test(o)) : 0;
      const cw = give(C['Cubwarden'], 0); const l = await play(cw, 'WWWW');
      ok('double-click on Cubwarden with a Bear in play: asked "cast it for which cost?", the mutate entry is there; picking it merges', nm(b1) === 'Cubwarden' && where(cw) === undefined && l === 0 && asked.some(a => /for which cost/.test(a) && /Mutate \{2\}\{W\}\{W\}/.test(a)), `${nm(b1)} ${where(cw)} left ${l} ${asked.map(a => a.slice(0, 60)).join(' // ')}`);
      reset(); start(2);
      const b2 = put(bear, 0); P(0).bot = true;
      const cw2 = give(C['Cubwarden'], 0); await play(cw2, 'WWWW'); P(0).bot = false;
      ok('a bot never mutates: with the same cards it casts Cubwarden as a plain creature (Bear and Cubwarden side by side, no tokens)', where(cw2) === 'battlefield' && nm(b2) === 'Grizzly Bears' && tokl(0).length === 0, `${where(cw2)} ${nm(b2)} bf[${bf(0)}]`);
    });
    await sec('a Clone of a merged permanent', async () => {
      reset(); start(2);
      const el = put(elf, 0);
      await mut(C['Cubwarden'], el, 'WWWW');
      const tokensBefore = tokl(0).length;
      reset(); optPick = (t, opts) => { const i = opts.findIndex(o => /Cubwarden/.test(o)); return i >= 0 ? i : 0; };
      const cl = await cast(C['Clone'], 0, 'UUUU');
      ok('Clone offered the merged permanent by its top card and copied it: a Cubwarden 3/5 with lifelink', where(cl) === 'battlefield' && nm(cl) === 'Cubwarden' && P2(cl) === '3/5' && has(cl, 'lifelink'), `${where(cl)} ${nm(cl)} ${P2(cl)} ${[...kwOf(cl)]} asked ${asked.join(' // ').slice(0, 200)}`);
      ok('…it copies all the abilities of the merged permanent (the Elf\'s mana ability too) but it did not mutate: no new tokens, not "mutated" itself', manaAbilities(cardNow(cur(cl).x)).length === 1 && tokl(0).length === tokensBefore && !cur(cl).x.mut && !cur(cl).x.mutN, `mana ${manaAbilities(cardNow(cur(cl).x)).length} tokens ${tokl(0).length}/${tokensBefore} mut ${!!cur(cl).x.mut}`);
      moveInst(cl.uid, 0, 'graveyard');
      ok('when the copy dies it is a Clone again, one card (the merged permanent is untouched)', gy(0) === 'Clone' && nm(el) === 'Cubwarden' && cur(el).x.mut.length === 2, gy(0) + ' ' + nm(el));
    });
    await sec('the picture', async () => {
      reset(); start(2);
      const b1 = put(bear, 0), b2 = put(bear, 0);
      await mut(C['Cubwarden'], b1, 'WWWW');
      const html = ciHTML(cur(b1).x, false, 0);
      ok('the card on the table shows the top card and a "2 cards" badge that names the others', /2 cards/.test(html) && /Grizzly Bears/.test(html) && /Cubwarden/.test(html), html.slice(0, 200));
      ok('a plain permanent has no such badge', !/2 cards/.test(ciHTML(cur(b2).x, false, 0)), '');
      ok('the merged permanent is not piled with plain ones (a plain Bear has a pile signature, the merged one has none)', stackSigOf(cur(b1).x, 0, new Map()) === null && stackSigOf(cur(b2).x, 0, new Map()) !== null, String(stackSigOf(cur(b1).x, 0, new Map())) + ' / ' + String(stackSigOf(cur(b2).x, 0, new Map())));
    });
    await sec('saving and loading', async () => {
      reset(); start(2);
      const b1 = put(bear, 0);
      await mut(C['Cubwarden'], b1, 'WWWW');
      const snap = JSON.parse(JSON.stringify(packGame(G)));
      const g2 = unpackGame(snap);
      const h = g2.players[0].z.battlefield.find(y => y.uid === b1.uid);
      ok('sent to another browser and back: still one permanent of two cards, Cubwarden on top', !!h && h.mut && h.mut.length === 2 && h.card.name === 'Cubwarden' && h.mutN === 1, h ? JSON.stringify([h.mut && h.mut.length, h.card && h.card.name, h.mutN]) : 'missing');
      const keep = G; G = g2; let sz, kw; try { sz = P2(h); kw = [...kwOf(h)]; } finally { G = keep; }
      ok('…with its size and lifelink', sz === '3/5' && kw.includes('lifelink'), sz + ' ' + kw);
    });

    // =============== security: what another browser can put into the merged permanent, and card names in the over/under question, never become page elements ===============
    await sec('mutate: nothing is injected', async () => {
      window.__pwn = 0; const EVIL = '"><img src=x onerror=window.__pwn=1>';
      start(2); const b1 = put(bear, 0); await mut(C['Cubwarden'], b1, 'WWWW');
      cur(b1).x.mutN = EVIL; render(); await wait(100);
      const bad = [...document.querySelectorAll('img')].filter(i => i.getAttribute('src') === 'x');
      const badge = [...document.querySelectorAll('.atkb.att')].find(e => /Mutated/.test(e.getAttribute('title') || ''));
      ok('a mutate count sent as text can not break out of the badge\'s title', !bad.length && window.__pwn === 0 && !!badge && /Mutated 0 times\./.test(badge.getAttribute('title')), badge ? badge.getAttribute('title').slice(-60) : 'no badge');
      start(2); const b2 = put(bear, 0); let seen = null;
      const evilCard = { ...C['Cubwarden'], id: 'tst-evil-cub', name: 'Cub<img src=x onerror=window.__pwn=2>' }; Cards.add([evilCard]);
      optPick = async (t, opts) => { seen = opts.slice(); return 0; };
      pickOption = async (t, opts) => { seen = opts.slice(); return 0; };
      reset(); want = [{ uid: b2.uid }]; const y = give(evilCard, 0); await menu(y, 'x:mutate', 'WWWW'); await wait(80);
      ok('the over/under question escapes the card name', !!seen && seen.length === 2 && seen.every(l => !/<img/i.test(l) && /&lt;img/.test(l)), JSON.stringify(seen));
    });

  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
