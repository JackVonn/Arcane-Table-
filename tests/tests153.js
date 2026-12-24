// @memory-storage
// Tam deck, white/blue part 1 (offline copy of the real-card checks): Gideon, Ally of Zendikar; Ajani Steadfast; Ajani, the Greathearted; The Wanderer.
// Real Oracle text of the cards (embedded below, nothing is downloaded); every check names the exact outcome it expects.
// Expected: 36 checks.   bash run.sh tests153.js 300000
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const mk = (name, type, mana, text, pt, cmc, more) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: cmc || 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '', ...(more || {}) });
    const land = mk('Wastes', 'Basic Land', '', '{T}: Add {C}.');
    const real = [{"id": "51825d35-cdb2-40fa-ab89-1625161b04af", "name": "Ajani Steadfast", "type": "Legendary Planeswalker — Ajani", "mana": "{3}{W}", "cmc": 4, "text": "+1: Until end of turn, up to one target creature gets +1/+1 and gains first strike, vigilance, and lifelink.\n−2: Put a +1/+1 counter on each creature you control and a loyalty counter on each other planeswalker you control.\n−7: You get an emblem with \"If a source would deal damage to you or a planeswalker you control, prevent all but 1 of that damage.\"", "pt": "", "loy": "4", "ci": "W"}, {"id": "6cc78151-8cb0-4521-9674-fb0c67e24a17", "name": "Ajani, the Greathearted", "type": "Legendary Planeswalker — Ajani", "mana": "{2}{G}{W}", "cmc": 4, "text": "Creatures you control have vigilance.\n+1: You gain 3 life.\n−2: Put a +1/+1 counter on each creature you control and a loyalty counter on each other planeswalker you control.", "pt": "", "loy": "5", "ci": "GW"}, {"id": "73a065e3-b530-4e62-ab3c-4f6f908184ec", "name": "Elspeth, Storm Slayer", "type": "Legendary Planeswalker — Elspeth", "mana": "{3}{W}{W}", "cmc": 5, "text": "If one or more tokens would be created under your control, twice that many of those tokens are created instead.\n+1: Create a 1/1 white Soldier creature token.\n0: Put a +1/+1 counter on each creature you control. Those creatures gain flying until your next turn.\n−3: Destroy target creature an opponent controls with mana value 3 or greater.", "pt": "", "loy": "5", "ci": "W"}, {"id": "187e887c-c39d-4d25-a506-cdc95fc70316", "name": "Gideon, Ally of Zendikar", "type": "Legendary Planeswalker — Gideon", "mana": "{2}{W}{W}", "cmc": 4, "text": "+1: Until end of turn, Gideon becomes a 5/5 Human Soldier Ally creature with indestructible that's still a planeswalker. Prevent all damage that would be dealt to him this turn.\n0: Create a 2/2 white Knight Ally creature token.\n−4: You get an emblem with \"Creatures you control get +1/+1.\"", "pt": "", "loy": "4", "ci": "W"}, {"id": "409f9b88-f03e-40b6-9883-68c14c37c0de", "name": "Grizzly Bears", "type": "Creature — Bear", "mana": "{1}{G}", "cmc": 2, "text": "", "pt": "2/2", "loy": "", "ci": "G"}, {"id": "1335d293-3dd2-4f13-bd2c-22181f4528ee", "name": "Island", "type": "Basic Land — Island", "mana": "", "cmc": 0, "text": "({T}: Add {U}.)", "pt": "", "loy": "", "ci": "U"}, {"id": "7673784e-db4b-43a1-8d55-1bb9fc1e284f", "name": "Lightning Bolt", "type": "Instant", "mana": "{R}", "cmc": 1, "text": "Lightning Bolt deals 3 damage to any target.", "pt": "", "loy": "", "ci": "R"}, {"id": "6a0b230b-d391-4998-a3f7-7b158a0ec2cd", "name": "Llanowar Elves", "type": "Creature — Elf Druid", "mana": "{G}", "cmc": 1, "text": "{T}: Add {G}.", "pt": "1/1", "loy": "", "ci": "G"}, {"id": "09ac862f-0a51-44dd-b86f-9412b8218b13", "name": "Plains", "type": "Basic Land — Plains", "mana": "", "cmc": 0, "text": "({T}: Add {W}.)", "pt": "", "loy": "", "ci": "W"}, {"id": "c6ec3686-cecd-4dee-8a68-c3e4baec25ca", "name": "The Wanderer", "type": "Legendary Planeswalker", "mana": "{3}{W}", "cmc": 4, "text": "Prevent all noncombat damage that would be dealt to you and other permanents you control.\n−2: Exile target creature with power 4 or greater.", "pt": "", "loy": "5", "ci": "W"}, {"id": "1eac116d-bc78-4585-8b97-2775c3d0bdb4", "name": "Wrath of God", "type": "Sorcery", "mana": "{2}{W}{W}", "cmc": 4, "text": "Destroy all creatures. They can't be regenerated.", "pt": "", "loy": "", "ci": "W"}];
    const RC = n => { const c = real.find(x => x.name === n); if (!c) throw new Error('no such real card: ' + n); return { ...c, img: '', sm: '', back: '' }; };
    const bear = RC('Grizzly Bears'), elf = RC('Llanowar Elves');
    const NAMES = ["Ajani Steadfast", "Ajani, the Greathearted", "Elspeth, Storm Slayer", "Gideon, Ally of Zendikar", "The Wanderer", "Wrath of God"];
    const C = {}; for (const n of NAMES.concat(['Island'])) C[n] = RC(n);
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



    // ---------------- my own checks: what each card DOES, with exact expected results ----------------
    let y, e;
    const sec = async (label, fn) => { try { await fn(); } catch (e) { out.push('FAIL ' + label + ' :: THREW ' + String(e && e.stack || e).slice(0, 400)); } };
    const reset = () => { yes = true; optPick = 0; many = []; want = []; text = '0'; asked = []; toasts = []; cardPick = null; noCards = false; };
    const soldier = mk('Test Soldier', 'Creature — Soldier', '{1}{W}', '', '1/1', 2);
    const ow = mk('Test Foe Walker', 'Legendary Planeswalker — Foe', '{3}', '', '', 3, { loy: '5' });
    const relic = mk('Test Relic', 'Artifact', '{1}', '', '', 1), ench = mk('Test Aura Thing', 'Enchantment', '{1}', '', '', 1);
    const vamp = mk('Test Vampire', 'Creature — Vampire', '{1}{B}', '', '2/2', 2);
    const bolt = RC('Lightning Bolt');
    Cards.add([soldier, ow, vamp, relic, ench]);
    const bf = (p, n) => P(p).z.battlefield.filter(y => y.card.name === n);
    const lib = p => P(p).z.library;
    const gyN = p => P(p).z.graveyard.length;
    let cardPick = null;
    let noCards = false;
    pickCards = async (t, items, o) => { if (noCards) return []; const hit = cardPick ? items.filter(i => cardPick.test(i.card.name)) : []; const use2 = hit.length ? hit : items; const cnt = (o && o.need) || (o && o.max) || 1; return use2.slice(0, Math.max(1, cnt)).map(i => i.uid); };
    // "up to one target …": a queue entry 'none' leaves it out
    pickTarget = async (t, cands, noneLabel) => { const w = want.shift(); if (w === 'none') return null; return cands.find(c => w && (w.p != null && c.k === 'player' ? c.p === w.p : c.uid === w.uid)) || cands[0]; };
    const oppBeast = () => put(beast, 1);
    const main = async () => { for (let i = 0; i < 8 && phase() !== 'main1'; i++) { nextPhase(); await settle(); await wait(30); } };
    const typ = y => typeOf(cur(y).x);

    // ---------- Gideon, Ally of Zendikar ----------
    await sec('gideon', async () => {
      reset(); start(); b = pwk('Gideon, Ally of Zendikar'); l = await use(b, /becomes a 5\/5/i, ''); await settle();
      ok('Gideon +1: a 5/5 Human Soldier Ally creature that is still a planeswalker, indestructible, loyalty 5', pw(b).join('/') === '5/5' && kwOf(b).has('indestructible') && /Creature/.test(typ(b)) && /Planeswalker/.test(typ(b)) && /Human/.test(typ(b)) && /Soldier/.test(typ(b)) && /Ally/.test(typ(b)) && loyOf(b) === 5, pw(b).join('/') + ' ' + [...kwOf(b)].join() + ' ' + typ(b) + ' loy ' + loyOf(b) + ' ' + tell(3));
      want = [{ uid: b.uid }]; await cast(bolt, 0, 'R'); await settle();
      ok('…all damage that would be dealt to him this turn is prevented (Lightning Bolt: loyalty stays 5, no damage marked)', loyOf(b) === 5 && !(cur(b).x.dmg > 0) && where(b) === 'battlefield', 'loyalty ' + loyOf(b) + ' dmg ' + cur(b).x.dmg + ' ' + tell(3));
      await attack2(0, [b], 1); await finish(); await settle();
      ok('…and he can attack as a 5/5: an unblocked Gideon deals 5 (40 -> 35)', life(1) === 35, 'life ' + life(1) + ' ' + tell(4));
      G.active = 1; await cast(RC('Wrath of God'), 1, 'CCWW'); await settle(); G.active = 0;
      ok('…indestructible: Wrath of God does not destroy him', where(b) === 'battlefield', where(b) + ' ' + tell(3));
      await turn(); await turn(); await main();
      ok('…at the end of the turn he is only a planeswalker again (no longer a creature), loyalty 5', !/Creature/.test(typ(b)) && loyOf(b) === 5, typ(b) + ' loy ' + loyOf(b));
      want = [{ uid: b.uid }]; await cast(bolt, 0, 'R'); await settle();
      ok('…and the prevention is over: Lightning Bolt now takes 3 loyalty (5 -> 2)', loyOf(b) === 2, 'loyalty ' + loyOf(b));
      reset(); start(); b = pwk('Gideon, Ally of Zendikar'); await use(b, /becomes a 5\/5/i, ''); await settle(); c = oppBeast(); G.active = 0;
      await attack2(0, [b], 1); await block(c, b); await finish(); await settle();
      ok('Gideon 5/5 blocked by a 4/4 Beast: the Beast dies, Gideon takes no damage and keeps loyalty 5', where(c) === 'graveyard' && where(b) === 'battlefield' && loyOf(b) === 5 && !(cur(b).x.dmg > 0), where(c) + ' ' + where(b) + ' loy ' + loyOf(b) + ' dmg ' + cur(b).x.dmg + ' ' + tell(4));
      reset(); start(); b = pwk('Gideon, Ally of Zendikar'); want = [{ uid: b.uid }]; await cast(bolt, 0, 'R'); await settle();
      ok('(control) without the +1 a Lightning Bolt does take 3 loyalty (4 -> 1)', loyOf(b) === 1, 'loyalty ' + loyOf(b));
      reset(); start(); b = pwk('Gideon, Ally of Zendikar'); await use(b, /Create a 2\/2 white Knight Ally/i, ''); await settle(); a = P(0).z.battlefield.find(q => q.token && /Knight/.test(q.card.name));
      ok('Gideon 0: a 2/2 white Knight Ally creature token; loyalty stays 4', !!a && pw(a).join('/') === '2/2' && /Knight/.test(typ(a)) && /Ally/.test(typ(a)) && /Creature/.test(typ(a)) && colorsOf(cur(a).x.card).has('W') && loyOf(b) === 4, a ? pw(a).join('/') + ' ' + typ(a) + ' loy ' + loyOf(b) : 'no token ' + tell(3));
      reset(); start(); b = pwk('Gideon, Ally of Zendikar'); a = put(bear, 0); c = put(bear, 1); await use(b, /emblem/i, ''); await settle(); d = put(bear, 0);
      ok('Gideon -4: emblem "Creatures you control get +1/+1": my Bears 3/3 (also one that comes later), theirs 2/2; Gideon (0 loyalty) is gone', pw(a).join('/') === '3/3' && pw(d).join('/') === '3/3' && pw(c).join('/') === '2/2' && where(b) === 'graveyard', pw(a).join('/') + ' ' + pw(d).join('/') + ' ' + pw(c).join('/') + ' ' + where(b));
    });

    // ---------- Ajani Steadfast ----------
    await sec('ajani-steadfast', async () => {
      reset(); start(); b = pwk('Ajani Steadfast'); a = put(bear, 0); want = [{ uid: a.uid }]; await use(b, /up to one target creature gets/i, ''); await settle();
      ok('Ajani Steadfast +1: Bear 3/3 with first strike, vigilance and lifelink; loyalty 5', pw(a).join('/') === '3/3' && kwOf(a).has('first strike') && kwOf(a).has('vigilance') && kwOf(a).has('lifelink') && loyOf(b) === 5, pw(a).join('/') + ' ' + [...kwOf(a)].join() + ' loy ' + loyOf(b) + ' ' + tell(3));
      const l0 = life(0); await attack2(0, [a], 1); await finish(); await settle();
      ok('…the Bear hits for 3 (40 -> 37), I gain 3 (lifelink) and it stays untapped (vigilance)', life(1) === 37 && life(0) === l0 + 3 && !cur(a).x.tapped, life(1) + ' ' + (life(0) - l0) + ' tapped ' + cur(a).x.tapped + ' ' + tell(4));
      await turn(); await turn();
      ok('…only until end of turn: Bear back to 2/2 without the keywords', pw(a).join('/') === '2/2' && !kwOf(a).has('first strike') && !kwOf(a).has('lifelink'), pw(a).join('/') + ' ' + [...kwOf(a)].join());
      reset(); start(); b = pwk('Ajani Steadfast'); a = put(bear, 0); want = ['none']; await use(b, /up to one target creature gets/i, ''); await settle();
      ok('Ajani Steadfast +1 with no target ("up to one"): allowed, loyalty 5, Bear untouched', loyOf(b) === 5 && pw(a).join('/') === '2/2', 'loy ' + loyOf(b) + ' ' + pw(a).join('/') + ' ' + tell(3));
      reset(); start(); b = pwk('Ajani Steadfast'); a = put(bear, 0); c = put(elf, 0); d = put(bear, 1); e = pwk('Elspeth, Storm Slayer'); y = put(ow, 1); y.counters.loyalty = 5; await use(b, /Put a \+1\/\+1 counter on each creature you control/i, ''); await settle();
      ok('Ajani Steadfast -2: +1/+1 counter on each of my creatures (Bear 3/3, Elf 2/2), none on theirs (2/2)', pw(a).join('/') === '3/3' && pw(c).join('/') === '2/2' && pw(d).join('/') === '2/2', pw(a).join('/') + ' ' + pw(c).join('/') + ' ' + pw(d).join('/') + ' ' + tell(3));
      ok('…and a loyalty counter on each OTHER planeswalker I control (Elspeth 5 -> 6), not on Ajani himself (4 - 2 = 2), not on theirs (5)', loyOf(e) === 6 && loyOf(b) === 2 && loyOf(y) === 5, loyOf(e) + ' ' + loyOf(b) + ' ' + loyOf(y));
      reset(); start(); b = pwk('Ajani Steadfast'); b.counters.loyalty = 7; e = pwk('Elspeth, Storm Slayer'); a = put(bear, 0); await use(b, /emblem/i, ''); await settle();
      ok('Ajani Steadfast -7: the emblem is made (Ajani is gone with 0 loyalty)', where(b) === 'graveyard', where(b) + ' ' + tell(3));
      const l1 = life(0); want = [{ p: 0 }]; await cast(bolt, 0, 'R'); await settle();
      ok('…a Lightning Bolt at me deals only 1 (40 -> 39): all but 1 is prevented', life(0) === l1 - 1, 'life ' + (life(0) - l1) + ' ' + tell(4));
      want = [{ uid: e.uid }]; await cast(bolt, 0, 'R'); await settle();
      ok('…at my planeswalker: only 1 loyalty is lost (5 -> 4)', loyOf(e) === 4, 'loyalty ' + loyOf(e) + ' ' + tell(3));
      want = [{ uid: a.uid }]; await cast(bolt, 0, 'R'); await settle();
      ok('…at my creature: not covered by the emblem, the Bear dies', where(a) === 'graveyard', where(a));
      y = put(ow, 1); y.counters.loyalty = 5; want = [{ uid: y.uid }]; await cast(bolt, 0, 'R'); await settle(); c = put(bear, 1); want = [{ uid: c.uid }]; await cast(bolt, 0, 'R'); await settle();
      ok('…their planeswalker takes the full 3 (5 -> 2) and their Bear dies', loyOf(y) === 2 && where(c) === 'graveyard', loyOf(y) + ' ' + where(c));
      c = oppBeast(); const l2 = life(0); G.active = 1; await attack2(1, [c], 0); await finish(); await settle(); G.active = 0;
      ok('…combat damage to me is cut down as well: an unblocked 4/4 deals 1 (not 4)', life(0) === l2 - 1, 'life ' + (life(0) - l2) + ' ' + tell(4));
      a = put(bear, 1); const l3 = life(0); G.active = 1; await attack2(1, [a], 0); await finish(); await settle(); G.active = 0; a = null;
    });

    // ---------- Ajani, the Greathearted ----------
    await sec('ajani-greathearted', async () => {
      reset(); start(); b = pwk('Ajani, the Greathearted'); a = put(bear, 0); c = put(bear, 1);
      ok('Ajani, the Greathearted: my creatures have vigilance, theirs do not', kwOf(a).has('vigilance') && !kwOf(c).has('vigilance'), [...kwOf(a)].join() + ' / ' + [...kwOf(c)].join());
      await attack2(0, [a], 1); await finish(); await settle();
      ok('…an attacking Bear of mine stays untapped', !cur(a).x.tapped && life(1) === 38, 'tapped ' + cur(a).x.tapped + ' life ' + life(1));
      reset(); start(); b = pwk('Ajani, the Greathearted'); const l0 = life(0); await use(b, /You gain 3 life/i, ''); await settle();
      ok('Ajani, the Greathearted +1: I gain 3 life, loyalty 6', life(0) === l0 + 3 && loyOf(b) === 6, (life(0) - l0) + ' loy ' + loyOf(b));
      reset(); start(); b = pwk('Ajani, the Greathearted'); a = put(bear, 0); c = put(elf, 0); d = put(bear, 1); e = pwk('Elspeth, Storm Slayer'); y = put(ow, 1); y.counters.loyalty = 5; await use(b, /Put a \+1\/\+1 counter on each creature you control/i, ''); await settle();
      ok('Ajani, the Greathearted -2: counters on my creatures (3/3, 2/2), none on theirs; Elspeth 5 -> 6; Ajani 5 -> 3; their walker 5', pw(a).join('/') === '3/3' && pw(c).join('/') === '2/2' && pw(d).join('/') === '2/2' && loyOf(e) === 6 && loyOf(b) === 3 && loyOf(y) === 5, pw(a).join('/') + ' ' + pw(c).join('/') + ' ' + pw(d).join('/') + ' ' + loyOf(e) + '/' + loyOf(b) + '/' + loyOf(y) + ' ' + tell(3));
    });

    // ---------- The Wanderer ----------
    await sec('wanderer', async () => {
      reset(); start(); b = pwk('The Wanderer'); e = pwk('Elspeth, Storm Slayer'); a = put(bear, 0); c = put(bear, 1); const l0 = life(0);
      want = [{ p: 0 }]; await cast(bolt, 0, 'R'); await settle();
      ok('The Wanderer: a Lightning Bolt at me deals no damage', life(0) === l0, 'life ' + (life(0) - l0) + ' ' + tell(3));
      want = [{ uid: a.uid }]; await cast(bolt, 0, 'R'); await settle();
      ok('…at my Bear (another permanent I control): prevented, the Bear lives with no damage', where(a) === 'battlefield' && !(cur(a).x.dmg > 0), where(a) + ' dmg ' + cur(a).x.dmg);
      want = [{ uid: e.uid }]; await cast(bolt, 0, 'R'); await settle();
      ok('…at my other planeswalker: prevented (loyalty stays 5)', loyOf(e) === 5, 'loyalty ' + loyOf(e));
      want = [{ uid: b.uid }]; await cast(bolt, 0, 'R'); await settle();
      ok('…but The Wanderer herself is not protected ("other permanents"): 5 -> 2', loyOf(b) === 2, 'loyalty ' + loyOf(b));
      want = [{ uid: c.uid }]; await cast(bolt, 0, 'R'); await settle();
      ok('…and their Bear is not protected: it dies', where(c) === 'graveyard', where(c));
      G.active = 1; want = [{ p: 0 }]; await cast(bolt, 1, 'R'); await settle(); G.active = 0;
      ok('…an opponent\'s Lightning Bolt at me is prevented as well', life(0) === l0, 'life ' + (life(0) - l0));
      c = oppBeast(); G.active = 1; await attack2(1, [c], 0); await finish(); await settle(); G.active = 0;
      ok('…combat damage is NOT noncombat damage: an unblocked 4/4 deals 4 (40 -> 36)', life(0) === l0 - 4, 'life ' + (life(0) - l0) + ' ' + tell(4));
      reset(); start(); b = pwk('The Wanderer'); a = put(bear, 0); c = oppBeast(); want = [{ uid: a.uid }]; l = await use(b, /Exile target creature with power 4 or greater/i, ''); await settle();
      ok('The Wanderer -2: only a creature with power 4 or more can be chosen (the Bear is not, the Beast is exiled); loyalty 3', where(c) === 'exile' && where(a) === 'battlefield' && loyOf(b) === 3, where(c) + ' ' + where(a) + ' loy ' + loyOf(b) + ' ' + tell(3));
      reset(); start(); a = put(bear, 0); want = [{ uid: a.uid }]; await cast(bolt, 0, 'R'); await settle(); put(C['The Wanderer'], 1);
      ok('(control) with no Wanderer a Bolt kills my Bear; an opposing Wanderer does not protect me', where(a) === 'graveyard', where(a));
      reset(); start(); put(C['The Wanderer'], 1); a = put(bear, 0); want = [{ uid: a.uid }]; await cast(bolt, 0, 'R'); await settle();
      ok('The Wanderer on THEIR side does not protect my Bear', where(a) === 'graveyard', where(a));
    });

  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
