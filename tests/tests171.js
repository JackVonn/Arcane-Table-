// @memory-storage
// Soverpain deck: Kutzil, Malamet Exemplar ("whenever one or more creatures you control each with power greater than its base power deals combat damage to a player, draw a card"; opponents can't
// cast spells on my turn) and the generic static "As long as this creature has N or more +1/+1 counters on it, it has ..." (Skyknight Squire flying and Knight, Voice of the Blessed, Angelic Cub, Pelt Collector).
// Real Oracle text. Expected: 18 checks (on the page before the fix 8 of them fail: Kutzil draw x3, the counter lines x5).
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const mk = (name, type, mana, text, pt, cmc, more) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: cmc || 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '', ...(more || {}) });
    const land = mk('Wastes', 'Basic Land', '', '{T}: Add {C}.');
    const bear = mk('Grizzly Bears', 'Creature — Bear', '{1}{G}', '', '2/2', 2), beast = mk('Test Beast', 'Creature — Beast', '{3}{G}', '', '4/4', 4);
    const bolt = mk('Lightning Bolt', 'Instant', '{R}', 'Lightning Bolt deals 3 damage to any target.', '', 1), shock = mk('Shock', 'Instant', '{R}', 'Shock deals 2 damage to any target.', '', 1);
    const rat = mk('Test Rat', 'Creature — Rat', '{1}', '', '1/1', 1);
    Cards.add([land, bear, beast, bolt, shock, rat]);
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
    const kw = y => [...kwOf(y)].join(',');
    const typ = y => typeOf(cur(y).x);
    // real Oracle text (Scryfall, as printed in the deck)
    const kutzil = mk('Kutzil, Malamet Exemplar', 'Legendary Creature — Cat Warrior', '{1}{G}{W}', "Your opponents can't cast spells during your turn.\nWhenever one or more creatures you control each with power greater than its base power deals combat damage to a player, draw a card.", '3/3', 3);
    const squire = mk('Skyknight Squire', 'Creature — Cat Scout', '{1}{W}', 'Whenever another creature you control enters, put a +1/+1 counter on this creature.\nAs long as this creature has three or more +1/+1 counters on it, it has flying and is a Knight in addition to its other types.', '1/1', 2);
    const voice = mk('Voice of the Blessed', 'Creature — Spirit Cleric', '{W}{W}', 'Whenever you gain life, put a +1/+1 counter on this creature.\nAs long as this creature has four or more +1/+1 counters on it, it has flying and vigilance.\nAs long as this creature has ten or more +1/+1 counters on it, it has indestructible.', '2/2', 2);
    const cub = mk('Angelic Cub', 'Creature — Cat Angel', '{1}{W}', 'Whenever this creature becomes the target of a spell or ability for the first time each turn, put a +1/+1 counter on it.\nAs long as this creature has three or more +1/+1 counters on it, it has flying.', '1/1', 2);
    const pelt = mk('Pelt Collector', 'Creature — Elf Warrior', '{G}', "Whenever another creature you control enters or dies, if that creature's power is greater than this creature's, put a +1/+1 counter on this creature.\nAs long as this creature has three or more +1/+1 counters on it, it has trample.", '1/1', 1);
    const cat = mk('Test Cat', 'Creature — Cat', '{W}', '', '1/1', 1);
    const drain = mk('Test Drain', 'Sorcery', '{B}', 'You gain 2 life.', '', 1);
    Cards.add([kutzil, squire, voice, cub, pelt, cat, drain]);
    const fill = () => { P(0).z.library.length = 0; for (let i = 0; i < 6; i++) P(0).z.library.push(inst(land, 0)); };
    let b1, b2;

    // ---------- Kutzil: the second ability ----------
    reset(); start(2); fill(); a = put(kutzil, 0); b1 = put(bear, 0, { counters: { '+1/+1': 1 } }); h = P(0).z.hand.length; G.active = 0;
    await attack2(0, [b1], 1); await finish(); await settle(); await combat();
    ok('Kutzil: a bear with a +1/+1 counter (power 3, base power 2) deals combat damage to a player: its controller draws a card', P(0).z.hand.length === h + 1 && P(1).life === 37, h + '->' + P(0).z.hand.length + ' ' + P(1).life);
    reset(); start(2); fill(); a = put(kutzil, 0); b1 = put(bear, 0); h = P(0).z.hand.length; G.active = 0;
    await attack2(0, [a, b1], 1); await finish(); await settle(); await combat();
    ok('Kutzil: Kutzil himself (3/3, printed 3) and a plain bear deal combat damage: no card (neither is above its base power)', P(0).z.hand.length === h && P(1).life === 35, h + '->' + P(0).z.hand.length + ' ' + P(1).life);
    reset(); start(2); fill(); a = put(kutzil, 0); b1 = put(bear, 0, { counters: { '+1/+1': 1 } }); b2 = put(bear, 0, { counters: { '+1/+1': 2 } }); h = P(0).z.hand.length; G.active = 0;
    await attack2(0, [b1, b2], 1); await finish(); await settle(); await combat();
    ok('Kutzil: two bigger bears hit at the same time: "one or more", so ONE card', P(0).z.hand.length === h + 1, h + '->' + P(0).z.hand.length);
    reset(); start(2); fill(); a = put(kutzil, 0); b1 = put(bear, 0, { counters: { '+1/+1': 1 } }); b2 = put(bear, 0); h = P(0).z.hand.length; G.active = 0;
    await attack2(0, [b1, b2], 1); await finish(); await settle(); await combat();
    ok('Kutzil: one bigger bear and one plain bear hit together: one card', P(0).z.hand.length === h + 1, h + '->' + P(0).z.hand.length);
    reset(); start(2); fill(); a = put(kutzil, 0); b1 = put(bear, 0, { counters: { '+1/+1': 1 } }); const bl = put(beast, 1); h = P(0).z.hand.length; G.active = 0;
    await attack2(0, [b1], 1); await block(bl, b1); await finish(); await settle(); await combat();
    ok('Kutzil: a bigger bear that is blocked (damage to a creature, not to a player): no card', P(0).z.hand.length === h && P(1).life === 40, h + '->' + P(0).z.hand.length + ' ' + P(1).life);
    reset(); start(2); fill(); a = put(kutzil, 1); b1 = put(bear, 0, { counters: { '+1/+1': 1 } }); h = P(0).z.hand.length; G.active = 0;
    await attack2(0, [b1], 1); await finish(); await settle(); await combat();
    ok('Kutzil: only creatures of Kutzil\'s controller count (the opponent\'s Kutzil, my bigger bear: nobody draws)', P(0).z.hand.length === h && P(1).z.hand.length === 0, h + '->' + P(0).z.hand.length);
    // the first ability
    reset(); start(2); a = put(kutzil, 0); G.active = 0; const s1 = await cast(bolt, 1, 'R');
    ok('Kutzil: on my turn the opponent can not cast a Lightning Bolt (it stays in the hand)', where(s1) === 'hand', where(s1));
    G.active = 1; const s2 = await cast(bolt, 1, 'R');
    ok('…on their own turn they can', where(s2) === 'graveyard', where(s2));

    // ---------- "As long as this creature has N or more +1/+1 counters on it, it has …" (Skyknight Squire, Voice of the Blessed, Angelic Cub, Pelt Collector) ----------
    reset(); start(2); a = put(squire, 0);
    for (let i = 0; i < 2; i++) await cast(cat, 0, 'W');
    ok('Skyknight Squire: two other creatures entered under my control: 2 counters, 3/3, no flying, not a Knight', ctrs(a) === '{"+1/+1":2}' && P2(a) === '3/3' && kw(a) === '' && !/Knight/.test(typ(a)), ctrs(a) + ' ' + kw(a) + ' ' + typ(a));
    await cast(cat, 0, 'W');
    ok('…the third: 3 counters, 4/4, flying, and a Knight in addition to Cat Scout', ctrs(a) === '{"+1/+1":3}' && P2(a) === '4/4' && kw(a) === 'flying' && typ(a) === 'Creature — Cat Scout Knight', ctrs(a) + ' ' + P2(a) + ' ' + kw(a) + ' ' + typ(a));
    await cast(cat, 1, 'W');
    ok('…a creature entering under an opponent\'s control does not give it a counter', ctrs(a) === '{"+1/+1":3}', ctrs(a));
    cur(a).x.counters['+1/+1'] = 2; checkState();
    ok('…back to 2 counters: no flying, no Knight again', kw(a) === '' && !/Knight/.test(typ(a)), kw(a) + ' ' + typ(a));
    reset(); start(2); a = put(voice, 0, { counters: { '+1/+1': 3 } });
    ok('Voice of the Blessed with 3 counters: 5/5, no flying', P2(a) === '5/5' && kw(a) === '', P2(a) + ' ' + kw(a));
    cur(a).x.counters['+1/+1'] = 4; checkState();
    ok('…4 counters: flying and vigilance', kw(a) === 'flying,vigilance' && P2(a) === '6/6', kw(a) + ' ' + P2(a));
    cur(a).x.counters['+1/+1'] = 10; checkState();
    ok('…10 counters: also indestructible', kw(a) === 'flying,vigilance,indestructible', kw(a));
    reset(); start(2); a = put(cub, 0, { counters: { '+1/+1': 2 } }); b1 = put(pelt, 0, { counters: { '+1/+1': 2 } });
    ok('Angelic Cub / Pelt Collector with 2 counters: neither flies nor tramples', kw(a) === '' && kw(b1) === '', kw(a) + ' | ' + kw(b1));
    cur(a).x.counters['+1/+1'] = 3; cur(b1).x.counters['+1/+1'] = 3; checkState();
    ok('…with 3 counters: Angelic Cub has flying, Pelt Collector has trample', kw(a) === 'flying' && kw(b1) === 'trample', kw(a) + ' | ' + kw(b1));
    reset(); start(2); a = put(cub, 0, { counters: { '+1/+1': 3 } }); b1 = put(cub, 1);
    ok('…the other player\'s Angelic Cub (no counters) is not helped by mine', kw(b1) === '' && kw(a) === 'flying', kw(a) + ' | ' + kw(b1));

  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
