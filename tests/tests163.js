// @memory-storage
// Soverpain deck, agent 1: Metallic Mimic and Alpha Status.
//   - Metallic Mimic: the chosen type, 'each other creature you control of the chosen type enters with an additional +1/+1 counter' (cast creatures, tokens, a changeling, only your own, only the chosen type, not the Mimic itself, not creatures already there, Hardened Scales, Doubling Season, Human)
//   - Alpha Status: +2/+2 for each other creature on the battlefield that shares a creature type (all players' creatures, a changeling, live update, one creature = +2/+2 however many types it shares, only enchants creatures)
//   bash run.sh tests163.js 300000   (expects 31 checks; 19 of them pass on the page before the patch)
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const mk = (name, type, mana, text, pt, cmc, more) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: cmc || 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '', ...(more || {}) });
    const land = mk('Wastes', 'Basic Land', '', '{T}: Add {C}.');
    const EMB = [{"id": "409f9b88-f03e-40b6-9883-68c14c37c0de", "name": "Grizzly Bears", "type": "Creature — Bear", "mana": "{1}{G}", "cmc": 2, "text": "", "pt": "2/2", "loy": "", "ci": "G"}, {"id": "6a0b230b-d391-4998-a3f7-7b158a0ec2cd", "name": "Llanowar Elves", "type": "Creature — Elf Druid", "mana": "{G}", "cmc": 1, "text": "{T}: Add {G}.", "pt": "1/1", "loy": "", "ci": "G"}, {"id": "2623640e-51bb-4aba-a31f-1b6d170f58f6", "name": "Metallic Mimic", "type": "Artifact Creature — Shapeshifter", "mana": "{2}", "cmc": 2, "text": "As this creature enters, choose a creature type.\nThis creature is the chosen type in addition to its other types.\nEach other creature you control of the chosen type enters with an additional +1/+1 counter on it.", "pt": "2/1", "loy": "", "ci": ""}, {"id": "fd210c45-57f3-4d7d-93ba-81fe4298ade3", "name": "Alpha Status", "type": "Enchantment — Aura", "mana": "{2}{G}", "cmc": 3, "text": "Enchant creature\nEnchanted creature gets +2/+2 for each other creature on the battlefield that shares a creature type with it.", "pt": "", "loy": "", "ci": "G"}, {"id": "5a3bb291-11d1-45e0-a60a-e75c7dc94b94", "name": "Wild Nacatl", "type": "Creature — Cat Warrior", "mana": "{G}", "cmc": 1, "text": "This creature gets +1/+1 as long as you control a Mountain.\nThis creature gets +1/+1 as long as you control a Plains.", "pt": "1/1", "loy": "", "ci": "G"}, {"id": "b742117a-8a72-43b9-b05d-274829d138a2", "name": "Prideful Parent", "type": "Creature — Cat", "mana": "{2}{W}", "cmc": 3, "text": "Vigilance (Attacking doesn't cause this creature to tap.)\nWhen this creature enters, create a 1/1 white Cat creature token.", "pt": "2/2", "loy": "", "ci": "W"}, {"id": "ab499df5-ed76-43ad-81b3-70afd0487ccd", "name": "Changeling Outcast", "type": "Creature — Shapeshifter", "mana": "{B}", "cmc": 1, "text": "Changeling (This card is every creature type.)\nThis creature can't block and can't be blocked.", "pt": "1/1", "loy": "", "ci": "B"}, {"id": "f2c4f80e-84a0-463b-82c3-5c6503809351", "name": "Doubling Season", "type": "Enchantment", "mana": "{4}{G}", "cmc": 5, "text": "If an effect would create one or more tokens under your control, it creates twice that many of those tokens instead.\nIf an effect would put one or more counters on a permanent you control, it puts twice that many of those counters on that permanent instead.", "pt": "", "loy": "", "ci": "G"}, {"id": "99cfd1a8-49fd-4cc0-96f2-f9f159ce5d55", "name": "Hardened Scales", "type": "Enchantment", "mana": "{G}", "cmc": 1, "text": "If one or more +1/+1 counters would be put on a creature you control, that many plus one +1/+1 counters are put on it instead.", "pt": "", "loy": "", "ci": "G"}, {"id": "cc322744-5d8f-448d-b868-381bb86b68f9", "name": "Cubwarden", "type": "Creature — Cat", "mana": "{3}{W}", "cmc": 4, "text": "Mutate {2}{W}{W} (If you cast this spell for its mutate cost, put it over or under target non-Human creature you own. They mutate into the creature on top plus all abilities from under it.)\nLifelink\nWhenever this creature mutates, create two 1/1 white Cat creature tokens with lifelink.", "pt": "3/5", "loy": "", "ci": "W"}, {"id": "09ac862f-0a51-44dd-b86f-9412b8218b13", "name": "Plains", "type": "Basic Land — Plains", "mana": "", "cmc": 0, "text": "({T}: Add {W}.)", "pt": "", "loy": "", "ci": "W"}, {"id": "2e781bfd-f8cb-4d20-b977-4359f3a21311", "name": "Forest", "type": "Basic Land — Forest", "mana": "", "cmc": 0, "text": "({T}: Add {G}.)", "pt": "", "loy": "", "ci": "G"}, {"id": "28a5c350-2ed1-4a25-9626-0f8da5d1aef7", "name": "Elite Vanguard", "type": "Creature — Human Soldier", "mana": "{W}", "cmc": 1, "text": "", "pt": "2/1", "loy": "", "ci": "W"}];
    const real = EMB;
    const RC = n => { const c = real.find(x => x.name === n); if (!c) throw new Error('no such real card: ' + n); return { ...c, img: '', sm: '', back: '' }; };
    const bear = RC('Grizzly Bears'), elf = RC('Llanowar Elves');
    const NAMES = ["Grizzly Bears", "Llanowar Elves", "Metallic Mimic", "Alpha Status", "Wild Nacatl", "Prideful Parent", "Changeling Outcast", "Doubling Season", "Hardened Scales", "Cubwarden", "Plains", "Forest", "Elite Vanguard"];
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
    const cn = y => Object.entries(cur(y).x.counters || {}).filter(([k, v]) => v).map(([k, v]) => k + ':' + v).join(',');
    // a creature of player p enters the battlefield from the hand (through the game's own enter code, so replacement effects count)
    const enter = (c, p) => { const y = give(c, p); moveInst(y.uid, p, 'battlefield'); return y; };

    // =============== Metallic Mimic: "As this creature enters, choose a creature type. … Each other creature you control of the chosen type enters with an additional +1/+1 counter on it." ===============
    await sec('Metallic Mimic', async () => {
      reset(); start(2);
      ok('the Mimic is read in full (nothing left to the players)', unread(C['Metallic Mimic']) === '', unread(C['Metallic Mimic']));
      const before = put(C['Wild Nacatl'], 0);
      text = 'Cat'; const mim = await cast(C['Metallic Mimic'], 0);
      ok('"As this creature enters, choose a creature type": the one typed in is the chosen type; the Mimic stays 2/1 and is a Cat too', cur(mim).x.chosen === 'Cat' && P2(mim) === '2/1' && isSub(cur(mim).x, 'Cat') && !isSub(cur(mim).x, 'Dog'), `${cur(mim).x.chosen} ${P2(mim)}`);
      ok('a creature that was already there gets no counter: Wild Nacatl 1/1', cn(before) === '' && P2(before) === '1/1', cn(before) + ' ' + P2(before));
      ok('the Mimic itself has no counter ("each other creature")', cn(mim) === '', cn(mim));
      const nat = await cast(C['Wild Nacatl'], 0);
      ok('a Cat that enters afterwards (cast): one +1/+1 counter, Wild Nacatl 2/2', cn(nat) === '+1/+1:1' && P2(nat) === '2/2', cn(nat) + ' ' + P2(nat));
      const brs = await cast(bear, 0);
      ok('a Bear is not the chosen type: no counter, 2/2', cn(brs) === '' && P2(brs) === '2/2', cn(brs));
      const opp = enter(C['Wild Nacatl'], 1);
      ok('an opponent\'s Cat does not get it ("you control"): 1/1, no counter', cn(opp) === '' && P2(opp) === '1/1', cn(opp));
      const pp = await cast(C['Prideful Parent'], 0);
      const tok = P(0).z.battlefield.find(y => y.token && y.card.name === 'Cat');
      ok('a token of the chosen type gets it too: Prideful Parent 3/3 (counter) and its Cat token 2/2 (counter)', cn(pp) === '+1/+1:1' && P2(pp) === '3/3' && !!tok && cn(tok) === '+1/+1:1' && P2(tok) === '2/2', cn(pp) + ' ' + P2(pp) + ' / ' + (tok ? cn(tok) + ' ' + P2(tok) : 'no token'));
      ok('the log says why the counter is there', G.log.some(e => /Metallic Mimic/.test(e.msg) && /\+1\/\+1 counter/.test(e.msg)), tell(12));
      // the Mimic leaves: nothing more
      moveInst(mim.uid, 0, 'graveyard');
      const nat2 = enter(C['Wild Nacatl'], 0);
      ok('once the Mimic is gone a Cat enters with no counter: Wild Nacatl 1/1', cn(nat2) === '' && P2(nat2) === '1/1', cn(nat2) + ' ' + P2(nat2));
    });
    await sec('Metallic Mimic and a changeling', async () => {
      reset(); start(2);
      text = 'Cat'; await cast(C['Metallic Mimic'], 0);
      const oc = enter(C['Changeling Outcast'], 0);
      ok('a changeling is every type, so it gets the counter: Changeling Outcast 2/2', cn(oc) === '+1/+1:1' && P2(oc) === '2/2', cn(oc) + ' ' + P2(oc));
    });
    await sec('Metallic Mimic with Hardened Scales and Doubling Season', async () => {
      reset(); start(2);
      put(C['Hardened Scales'], 0);
      text = 'Cat'; await cast(C['Metallic Mimic'], 0);
      const nat = await cast(C['Wild Nacatl'], 0);
      ok('with Hardened Scales the additional counter is one plus one more: two +1/+1 counters, Wild Nacatl 3/3', cn(nat) === '+1/+1:2' && P2(nat) === '3/3', cn(nat) + ' ' + P2(nat));
      start(2); put(C['Doubling Season'], 0);
      text = 'Cat'; await cast(C['Metallic Mimic'], 0);
      const nat2 = await cast(C['Wild Nacatl'], 0);
      ok('with Doubling Season it is twice as many: two +1/+1 counters, Wild Nacatl 3/3', cn(nat2) === '+1/+1:2' && P2(nat2) === '3/3', cn(nat2) + ' ' + P2(nat2));
    });
    await sec('Metallic Mimic choosing Human', async () => {
      reset(); start(2);
      text = 'Human'; const mim = await cast(C['Metallic Mimic'], 0);
      const eli = await cast(C['Elite Vanguard'], 0), brs = await cast(bear, 0), nat = await cast(C['Wild Nacatl'], 0);
      ok('a Human gets the counter (Elite Vanguard 2/1 → 3/2), a Bear and a Cat do not', cur(mim).x.chosen === 'Human' && cn(eli) === '+1/+1:1' && P2(eli) === '3/2' && cn(brs) === '' && cn(nat) === '', cur(mim).x.chosen + ' ' + cn(eli) + ' ' + P2(eli) + ' / ' + cn(brs) + ' / ' + cn(nat));
    });

    // =============== Alpha Status: "Enchant creature. Enchanted creature gets +2/+2 for each other creature on the battlefield that shares a creature type with it." ===============
    await sec('Alpha Status', async () => {
      reset(); start(2);
      ok('Alpha Status is read in full (nothing left to the players)', unread(C['Alpha Status']) === '', unread(C['Alpha Status']));
      const a = put(bear, 0), lone = put(elf, 0);
      want = [{ uid: a.uid }]; let l = await cast(C['Alpha Status'], 0, 'GGG');
      const al = P(0).z.battlefield.find(y => y.card.name === 'Alpha Status');
      ok('cast on a Bear: it is on the battlefield attached to that Bear', !!al && al.att === a.uid, al ? 'att ' + al.att : 'not on the battlefield; ' + tell(3));
      ok('no other creature shares a type with the Bear (an Elf does not): still 2/2', P2(a) === '2/2', P2(a));
      const b = put(bear, 0);
      ok('one other Bear: +2/+2, the Bear is 4/4', P2(a) === '4/4' && P2(b) === '2/2', sizes(a, b));
      const c = put(bear, 1);
      ok('an opponent\'s Bear counts too ("on the battlefield"): 6/6', P2(a) === '6/6', P2(a));
      const d = put(C['Changeling Outcast'], 1);
      ok('a changeling shares a type with everything: 8/8', P2(a) === '8/8', P2(a));
      moveInst(b.uid, 0, 'graveyard');
      ok('a Bear dies: the bonus shrinks at once, 6/6', P2(a) === '6/6', P2(a));
      ok('the Elf has no Aura, and an Elf shares nothing with the Bear: 1/1', P2(lone) === '1/1', P2(lone));
      moveInst(d.uid, 1, 'graveyard'); moveInst(c.uid, 1, 'graveyard');
      ok('both gone: back to 2/2, the Aura stays', P2(a) === '2/2' && where(al) === 'battlefield', P2(a) + ' ' + where(al));
      toGrave(cur(a).x);
      ok('the enchanted creature dies: the Aura goes to the graveyard', where(al) === 'graveyard' && where(a) === 'graveyard', where(al) + ' ' + where(a));
    });
    await sec('Alpha Status counts creatures, not types', async () => {
      reset(); start(2);
      const n1 = put(C['Wild Nacatl'], 0);      // Cat Warrior
      want = [{ uid: n1.uid }]; await cast(C['Alpha Status'], 0, 'GGG');
      const n2 = put(C['Wild Nacatl'], 0);
      ok('another Cat Warrior shares two types but is one creature: +2/+2 only, Wild Nacatl 3/3', P2(n1) === '3/3', P2(n1));
      const cw = put(C['Cubwarden'], 1);
      ok('a Cat shares one: +2/+2 more, 5/5', P2(n1) === '5/5', P2(n1));
      const brs = put(bear, 0);
      ok('a Bear shares nothing: 5/5', P2(n1) === '5/5', P2(n1));
      ok('Alpha Status gives nothing to the other creatures: Wild Nacatl 1/1, Cubwarden 3/5', P2(n2) === '1/1' && P2(cw) === '3/5', sizes(n2, cw));
      toGrave(cur(n2).x); toGrave(cur(cw).x);
      ok('the other Cats die: 1/1 again', P2(n1) === '1/1', P2(n1));
    });
    await sec('Alpha Status on a changeling', async () => {
      reset(); start(2);
      const oc = put(C['Changeling Outcast'], 0), b1 = put(bear, 0), e1 = put(elf, 1);
      want = [{ uid: oc.uid }]; await cast(C['Alpha Status'], 0, 'GGG');
      ok('a changeling shares a type with every other creature that has a type: a Bear and an Elf, +4/+4, 5/5', P2(oc) === '5/5', P2(oc));
    });
    await sec('Alpha Status only enchants creatures', async () => {
      reset(); start(2);
      const pl = put(C['Plains'], 0), a = put(bear, 0);
      want = [{ uid: pl.uid }]; await cast(C['Alpha Status'], 0, 'GGG');
      const al = P(0).z.battlefield.find(y => y.card.name === 'Alpha Status');
      ok('a Plains is not offered as a target: the Aura goes onto the creature', !!al && al.att === a.uid, al ? 'att ' + al.att : tell(3));
    });

  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
