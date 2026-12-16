// Mana and other ability costs across the library: quoted abilities belong to what they're given to, ability words are labels, mana and counter costs on mana abilities,
// Activate only if on mana abilities, costs with commas in them, energy in words, mill, counters from this or from a creature you control
//   bash run.sh tests109.js
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const mk = (name, type, mana, text, pt, cmc, more) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: cmc || 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '', ...(more || {}) });
    const two = (lay, b) => ({ layout: lay, bmana: '', bpt: '', bloy: '', bcol: '', ...(b || {}) });
    const land = mk('Wastes', 'Basic Land', '', '{T}: Add {C}.');
    const bear = mk('Grizzly Bears', 'Creature — Bear', '{1}{G}', '', '2/2', 2);
    const beast = mk('Test Beast', 'Creature — Beast', '{3}{G}', '', '4/4', 4);
    const relic = mk('Test Relic', 'Artifact', '{1}', '', '', 1);
    const shock = mk('Test Shock', 'Instant', '{R}', 'Test Shock deals 2 damage to any target.', '', 1);
    const rite = mk('Test Rite', 'Enchantment', '{1}{G}', 'Creatures you control have "{T}: Add one mana of any color."');
    const badger = mk('Test Badger', 'Creature — Badger', '{3}{G}', 'Whenever you discard a card, create a Treasure token. (It\'s an artifact with "{T}, Sacrifice this token: Add one mana of any color.")', '3/3');
    const arbor = mk('Test Arbor', 'Land Creature — Forest Dryad', '', '(This land isn\'t a spell, it\'s affected by summoning sickness, and it has "{T}: Add {G}.")', '1/1');
    const opal = mk('Test Opal', 'Legendary Artifact', '{0}', 'Metalcraft — {T}: Add one mana of any color. Activate only if you control three or more artifacts.');
    const rock = mk('Test Rock', 'Artifact', '{1}', '');
    const filt = mk('Test Filter', 'Land', '', '{1}, {T}: Add {C}{C}.');
    const vivid = mk('Test Vivid', 'Land', '', 'This land enters tapped with two charge counters on it.\n{T}: Add {B}.\n{T}, Remove a charge counter from this land: Add one mana of any color.');
    const wood = mk('Test Woodlot', 'Land', '', 'This land enters tapped with two depletion counters on it.\n{T}, Remove a depletion counter from this land: Add {G}{G}. If there are no depletion counters on this land, sacrifice it.');
    const garg = mk('Test Gargadon', 'Creature — Beast', '{9}{R}', 'Sacrifice an artifact, creature, or land: You gain 1 life.', '9/7');
    const powr = mk('Test Power', 'Creature — Human Hero', '{2}{G}', 'Power-up — {2}{G}: Put two +1/+1 counters on this creature.', '2/2');
    const milly = mk('Test Miller', 'Creature — Zombie', '{1}{B}', '{1}, Mill a card: You gain 1 life.', '1/1');
    const loch = mk('Test Mare', 'Creature — Horse', '{1}{U}', 'This creature enters with three -1/-1 counters on it.\n{1}{U}, Remove a counter from this creature: Draw a card.', '4/5');
    const spike = mk('Test Spike', 'Creature — Spike', '{1}{G}', '{2}, Remove a +1/+1 counter from a creature you control: You gain 2 life.', '1/1');
    const eng = mk('Test Engine', 'Artifact', '{2}', 'Pay six {E}: Draw a card.');
    const all = [rite, badger, arbor, opal, rock, filt, vivid, wood, garg, powr, milly, loch, spike, eng];
    Cards.add(all);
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
    const turn = async () => { endTurn(); await wait(60); await settle(); await wait(60); };
    const lib = (p, n = 6) => { for (let i = 0; i < n; i++) give(land, p, 'library'); };
    let x, y, b, h, l, lf, r;
    const toMain = async () => { for (let i = 0; i < 4 && phase() !== 'main1'; i++) { nextPhase(); await settle(); await wait(30); } await settle(); await wait(30); };      // the game may have walked through upkeep and draw by itself
    const round = async () => { await turn(); await toMain(); await turn(); await toMain(); };      // the other player's turn, then back to this one's main phase
    const pool = q => JSON.stringify(Object.fromEntries(Object.entries(poolOf(P(q))).filter(([k, v]) => v)));
    const useAb = async (x, re, m = '') => { const f = findInst(x.uid), ab = abilitiesOf(cardNow(f.x)).find(a => re.test(a.label || a.effect || '')); if (!ab) return 'no such ability'; P(f.p).pool = null; if (m) mana(f.p, m); const r = await activate(f, ab); await wait(60); await settle(); return r === false ? 'refused' : 'ok'; };
    // quoted abilities belong to what they are given to
    start(); let r1 = put(rite, 0), b1 = put(bear, 0);
    ok('a card that gives creatures a mana ability has no mana ability of its own', manaNow(r1).length === 0, JSON.stringify(manaNow(r1)));
    ok('…the creature it gives it to has it', manaNow(b1).length > 0);
    start(); let bd = put(badger, 0);
    ok('a creature that makes Treasures cannot itself be tapped for mana', manaNow(bd).length === 0, JSON.stringify(manaNow(bd)));
    let ar = put(arbor, 0); ar.sick = false;
    ok('a land whose own mana ability is in quotes (Dryad Arbor) still makes mana', manaNow(ar).some(a => a.opts.includes('G') && !a.extra), JSON.stringify(manaNow(ar)));
    // ability words and "Activate only if"
    start(); let op = put(opal, 0); optPick = 0;
    ok('"Metalcraft —" is a label, not a cost', manaNow(op).length && !manaNow(op)[0].extra, JSON.stringify(manaNow(op)));
    await tapForMana(op, 0);
    ok('…without three artifacts it can\'t be tapped for mana', !op.tapped && !Object.values(poolOf(P(0))).some(v => v), `${op.tapped} ${pool(0)} ${toasts.slice(-1)}`);
    ok('…and paying for a spell does not count on it', !planPayment(0, parseCost('{1}')));
    put(rock, 0); put(rock, 0);
    await tapForMana(op, 0);
    ok('…with three artifacts it makes mana', op.tapped && Object.values(poolOf(P(0))).reduce((a, b) => a + b, 0) === 1, pool(0));
    // a mana ability that costs mana
    start(); let fl = put(filt, 0), ld = put(land, 0);
    await tapForMana(fl, 0);
    ok('"{1}, {T}: Add {C}{C}": another land is tapped to pay the {1}', fl.tapped && ld.tapped && poolOf(P(0)).C === 2, `${fl.tapped} ${ld.tapped} ${pool(0)}`);
    start(); fl = put(filt, 0); mana(0, 'R');
    await tapForMana(fl, 0);
    ok('…mana already in the pool pays it first', fl.tapped && poolOf(P(0)).C === 2 && !poolOf(P(0)).R, pool(0));
    start(); fl = put(filt, 0);
    await tapForMana(fl, 0);
    ok('…with nothing to pay it with, nothing happens', !fl.tapped && !poolOf(P(0)).C, `${fl.tapped} ${pool(0)}`);
    // counters on the land itself
    start(); let vv = put(vivid, 0); vv.counters.charge = 1;
    optPick = (t, o) => /tap for/.test(t) ? o.findIndex(l => />G<|\{G\}/.test(l)) : 0;
    await tapForMana(vv, 0);
    ok('a Vivid land: the charge counter is removed for the mana of any color', vv.tapped && poolOf(P(0)).G === 1 && !vv.counters.charge, `${pool(0)} ${JSON.stringify(vv.counters)}`);
    vv.tapped = false; P(0).pool = null;
    await tapForMana(vv, 0);
    ok('…with no counter left, the any-color ability can\'t be used', !poolOf(P(0)).G, pool(0));
    optPick = 0;
    start(); let wd = put(wood, 0); wd.counters.depletion = 2;
    await tapForMana(wd, 0);
    ok('a depletion land: a counter comes off', poolOf(P(0)).G === 2 && wd.counters.depletion === 1 && where(wd) === 'battlefield', `${pool(0)} ${JSON.stringify(wd.counters)}`);
    wd.tapped = false; await tapForMana(wd, 0);
    ok('…and with the last one gone it is sacrificed', where(wd) === 'graveyard' && poolOf(P(0)).G === 4, `${where(wd)} ${pool(0)}`);
    // costs of other abilities
    const pc = s => parseAbilityCost(s);
    ok('"Sacrifice an artifact, creature, or land" is one cost the game pays', (c => c.other.length === 0 && c.parts && c.parts[0].k === 'sac')(pc('Sacrifice an artifact, creature, or land')), JSON.stringify(pc('Sacrifice an artifact, creature, or land')));
    ok('"Power-up — {2}{G}": the mana is paid, the ability word is a label', (c => c.mana === '{2}{G}' && !c.other.length)(pc('Power-up — {2}{G}')), JSON.stringify(pc('Power-up — {2}{G}')));
    ok('"Pay six {E}" is paid with energy', (c => !c.other.length && c.parts[0].k === 'energy' && c.parts[0].n === 6)(pc('Pay six {E}')));
    start(); let gg = put(garg, 0), rk = put(rock, 0); optPick = (t, o) => /which one/.test(t) ? o.findIndex(l => /Test Rock/.test(l)) : 0;
    ok('Greater Gargadon-style: sacrificing an artifact works', await useAb(gg, /gain 1 life/i) === 'ok' && where(rk) === 'graveyard' && P(0).life === 41, `${where(rk)} ${P(0).life}`);
    optPick = 0;
    start(); let pw = put(powr, 0);
    ok('Power-up: the mana is paid and the counters go on', await useAb(pw, /\+1\/\+1/, 'GGG') === 'ok' && pw.counters['+1/+1'] === 2, JSON.stringify(pw.counters));
    start(); let ml = put(milly, 0); const lib0 = P(0).z.library.length;
    ok('"Mill a card" as a cost: a card is milled', await useAb(ml, /gain 1 life/i, 'C') === 'ok' && P(0).z.library.length === lib0 - 1 && P(0).life === 41, `${P(0).z.library.length}/${lib0} ${P(0).life}`);
    start(); let lm = put(loch, 0); lm.counters['-1/-1'] = 3; const hand0 = P(0).z.hand.length;
    ok('"Remove a counter from this creature": a counter comes off and the card is drawn', await useAb(lm, /draw a card/i, 'UU') === 'ok' && lm.counters['-1/-1'] === 2 && P(0).z.hand.length === hand0 + 1, `${JSON.stringify(lm.counters)} ${P(0).z.hand.length}`);
    start(); let sp = put(spike, 0), b3 = put(bear, 0); b3.counters['+1/+1'] = 1; sp.counters['+1/+1'] = 2;
    optPick = (t, o) => /which one/.test(t) ? o.findIndex(l => /Grizzly Bears/.test(l)) : 0;
    ok('"Remove a +1/+1 counter from a creature you control": the chosen creature loses one', await useAb(sp, /gain 2 life/i, 'CC') === 'ok' && !b3.counters['+1/+1'] && sp.counters['+1/+1'] === 2 && P(0).life === 42, `${JSON.stringify(b3.counters)} ${JSON.stringify(sp.counters)} ${P(0).life}`);
    optPick = 0;
    start(); let en = put(eng, 0); P(0).energy = 5;
    ok('"Pay six {E}" with five energy is refused', await useAb(en, /draw a card/i) === 'refused' && P(0).energy === 5);
    P(0).energy = 7; const h2 = P(0).z.hand.length;
    ok('…with seven it is paid', await useAb(en, /draw a card/i) === 'ok' && P(0).energy === 1 && P(0).z.hand.length === h2 + 1, `${P(0).energy} ${P(0).z.hand.length}`);
    // "{1}, {T}, Sacrifice this artifact: Add one mana of any color."
    const sph = mk('Test Sphere', 'Artifact', '{1}', '{1}, {T}, Sacrifice this artifact: Add one mana of any color. Draw a card.');
    start(); let sh = put(sph, 0), l2 = put(land, 0); optPick = (t, o) => /tap for/.test(t) ? o.findIndex(l => /\{U\}|>U</.test(l)) : 0;
    await tapForMana(sh, 0); await settle();
    ok('"{1}, {T}, Sacrifice this artifact": the {1} is paid and it is sacrificed', l2.tapped && where(sh) === 'graveyard' && poolOf(P(0)).U === 1, `${l2.tapped} ${where(sh)} ${pool(0)}`);
    optPick = 0;
    // "Each creature you control with a counter on it has "{T}: …"": the card itself doesn't have it
    const rish = mk('Test Rishkar', 'Legendary Creature — Elf Druid', '{2}{G}', 'Each creature you control with a counter on it has "{T}: Add {G}."', '2/2');
    start(); let rs = put(rish, 0); rs.sick = false;
    ok('"Each creature you control with a counter on it has …": without a counter the card itself has no mana ability', !manaNow(rs).some(a => a.opts.includes('G')), JSON.stringify(manaNow(rs)));
    // "Tap another untapped creature you control"
    const hawk = mk('Test Hawk', 'Creature — Bird', '{W}', '{W}, Tap another untapped creature you control: You gain 3 life.', '1/1');
    start(); let hk = put(hawk, 0), b5 = put(bear, 0);
    ok('"Tap another untapped creature you control": the other creature is tapped', await useAb(hk, /gain 3 life/i, 'W') === 'ok' && b5.tapped && !hk.tapped && P(0).life === 43, `${b5.tapped} ${hk.tapped} ${P(0).life}`);
    start(); hk = put(hawk, 0);
    ok('…with no other creature it is refused', await useAb(hk, /gain 3 life/i, 'W') === 'refused' && P(0).life === 40);
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
