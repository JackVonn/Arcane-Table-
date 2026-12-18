// Four things the Hawkeye deck's cards needed from the game:
//   - "Equipped creature gets +X/+0, where X is the number of rev counters on this Equipment." (Chainsaw)
//   - "…has protection from each color that's not in your commander's color identity." (Commander's Plate)
//   - "Equip {4}. This ability costs {1} less to activate for each color of the creature it targets." (Dragonfire Blade)
//   - "Choose three. You may choose the same mode more than once." (Fiery Confluence)
//   bash run.sh tests133.js
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const mk = (name, type, mana, text, pt, cmc, more) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: cmc || 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '', ...(more || {}) });
    const land = mk('Wastes', 'Basic Land', '', '{T}: Add {C}.');
    const hero = mk('Test Hero', 'Legendary Creature — Human', '{2}{R}', '', '2/4', 3);
    const redGuy = mk('Test Redcap', 'Creature — Goblin', '{1}{R}', '', '2/2', 2);
    const goldGuy = mk('Test Gold Knight', 'Creature — Human Knight', '{R}{W}', '', '2/2', 2);
    const grey = mk('Test Golem', 'Artifact Creature — Golem', '{2}', '', '2/2', 2);
    const bear = mk('Grizzly Bears', 'Creature — Bear', '{1}{G}', '', '2/2', 2);
    const beast = mk('Test Beast', 'Creature — Beast', '{3}{G}', '', '3/3', 4);
    const shock = mk('Test Shock', 'Instant', '{R}', 'Test Shock deals 2 damage to any target.', '', 1);
    const saw = mk('Test Saw', 'Artifact — Equipment', '{1}{R}', 'Whenever one or more creatures die, put a rev counter on this Equipment.\nEquipped creature gets +X/+0, where X is the number of rev counters on this Equipment.\nEquip {3}', '', 2);
    const plate = mk('Test Plate', 'Artifact — Equipment', '{1}', "Equipped creature gets +3/+3 and has protection from each color that's not in your commander's color identity.\nEquip commander {3}\nEquip {5}", '', 1);
    const blade = mk('Test Blade', 'Artifact — Equipment', '{1}', 'Equipped creature gets +2/+2.\nEquip {4}. This ability costs {1} less to activate for each color of the creature it targets.', '', 1);
    const confl = mk('Test Confluence', 'Sorcery', '{2}{R}{R}', 'Choose three. You may choose the same mode more than once.\n• Test Confluence deals 1 damage to each creature.\n• Test Confluence deals 2 damage to each opponent.\n• Destroy target artifact.', '', 4);
    const two = mk('Test Charm', 'Sorcery', '{1}{R}', 'Choose two —\n• Test Charm deals 1 damage to each opponent.\n• Test Charm deals 2 damage to each creature.\n• Draw a card.', '', 2);
    const wBolt = mk('Test White Bolt', 'Instant', '{W}', 'Test White Bolt deals 1 damage to any target.', '', 1);
    const uBolt = mk('Test Blue Bolt', 'Instant', '{U}', 'Test Blue Bolt deals 1 damage to any target.', '', 1);
    const bBolt = mk('Test Black Bolt', 'Instant', '{B}', 'Test Black Bolt deals 1 damage to any target.', '', 1);
    const gBolt = mk('Test Green Bolt', 'Instant', '{G}', 'Test Green Bolt deals 1 damage to any target.', '', 1);
    const rBolt = mk('Test Red Bolt', 'Instant', '{R}', 'Test Red Bolt deals 1 damage to any target.', '', 1);
    Cards.add([land, hero, redGuy, goldGuy, grey, bear, beast, shock, saw, plate, blade, confl, two, wBolt, uBolt, bBolt, gBolt, rBolt]);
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

    let d, h, g, l0;
    const pw = y => pt(findInst(y.uid).x, findInst(y.uid).p);

    // ---- "+X/+0, where X is the number of rev counters on this Equipment" ----
    start(); h = put(hero, 0); g = put(saw, 0, { counters: { rev: 2 }, att: h.uid });
    ok('two rev counters on the Equipment: +2/+0', pw(h)[0] === 4 && pw(h)[1] === 4, pw(h).join('/'));
    start(); h = put(hero, 0); g = put(saw, 0); want = [{ uid: h.uid }]; await use(g, /equip/i, 'CCC'); a = put(bear, 1); want = [{ uid: a.uid }]; await cast(shock, 0, 'R');
    ok('a creature dies: a rev counter, and the power follows (2/4 becomes 3/4)', where(a) === 'graveyard' && (findInst(g.uid).x.counters.rev || 0) === 1 && pw(h)[0] === 3, where(a) + ' ' + JSON.stringify(findInst(g.uid).x.counters) + ' ' + pw(h).join('/'));
    start(); h = put(hero, 0); g = put(saw, 0, { counters: { rev: 3 } });
    ok('not attached: no bonus', pw(h)[0] === 2, pw(h).join('/'));

    // ---- protection from the colours outside the commander's colour identity ----
    {
      const srcs = [['white', wBolt], ['blue', uBolt], ['black', bBolt], ['green', gBolt], ['red', rBolt]].map(([n, c]) => [n, inst(c, 1)]);
      start(); h = put(hero, 0, { cmdr: true }); g = put(plate, 0); want = [{ uid: h.uid }]; l = await use(g, /equip commander/i, 'CCC');
      const pf = s => protectedFrom(findInst(h.uid).x, 0, s);
      ok('equip commander {3} on the commander: +3/+3', findInst(g.uid).x.att === h.uid && pw(h)[0] === 5 && pw(h)[1] === 7 && l === 0, pw(h).join('/') + ' left ' + l);
      ok('red commander: protection from white, blue, black and green', srcs.filter(([n]) => n !== 'red').every(([n, s]) => !!pf(s)), srcs.map(([n, s]) => n + ':' + pf(s)).join(' '));
      ok('…but not from red', !pf(srcs[4][1]), '[' + pf(srcs[4][1]) + ']');
      start(); h = put(hero, 0); g = put(plate, 0); want = [{ uid: h.uid }]; await use(g, /equip commander/i, 'CCC');
      ok('"Equip commander" only for a commander: the plain {5} equip is the one for any other creature', findInst(g.uid).x.att !== h.uid, String(findInst(g.uid).x.att));
      start(); h = put(hero, 0); g = put(plate, 0); want = [{ uid: h.uid }]; l = await use(g, /^equip \{5\}/i, 'CCCCC');
      const pf2 = s => protectedFrom(findInst(h.uid).x, 0, s);
      ok('with no commander the colour identity is empty: protection from every colour, red too', findInst(g.uid).x.att === h.uid && srcs.every(([n, s]) => !!pf2(s)), srcs.map(([n, s]) => n + ':' + pf2(s)).join(' ') + ' att ' + findInst(g.uid).x.att);
      start(2); h = put(hero, 0, { cmdr: true }); put(hero, 1, { cmdr: true }); g = put(plate, 0, { att: h.uid });
      ok("…and it is the Equipment's controller's commander that counts: nothing is changed by an opponent's commander", srcs.filter(([n]) => n !== 'red').every(([n, s]) => !!protectedFrom(findInst(h.uid).x, 0, s)), '');
    }

    // ---- an equip cost that is less for each colour of its target ----
    start(); h = put(redGuy, 0); g = put(blade, 0); want = [{ uid: h.uid }]; l = await use(g, /equip/i, 'CCCC');
    ok('Equip {4}, less {1} for each colour of its target: a one-colour creature costs {3}', findInst(g.uid).x.att === h.uid && l === 1, 'left ' + l + ' att ' + findInst(g.uid).x.att);
    start(); h = put(goldGuy, 0); g = put(blade, 0); want = [{ uid: h.uid }]; l = await use(g, /equip/i, 'CCCC');
    ok('…a two-colour creature costs {2}', findInst(g.uid).x.att === h.uid && l === 2, 'left ' + l);
    start(); h = put(grey, 0); g = put(blade, 0); want = [{ uid: h.uid }]; l = await use(g, /equip/i, 'CCCC');
    ok('…a colourless one the whole {4}', findInst(g.uid).x.att === h.uid && l === 0, 'left ' + l);
    start(); h = put(redGuy, 0); g = put(blade, 0); want = [{ uid: h.uid }]; l = await use(g, /equip/i, 'CC');
    ok('…and two mana are not enough for a one-colour creature', findInst(g.uid).x.att !== h.uid, 'att ' + findInst(g.uid).x.att);

    // ---- "You may choose the same mode more than once" ----
    start(); put(hero, 0); l0 = life(1); optPick = 1; asked.length = 0; await cast(confl, 0, 'RRRR'); optPick = 0;
    ok('the same mode three times: 2 damage to each opponent, three times', life(1) === l0 - 6, life(1) - l0);
    ok('…every mode is offered each time', asked.length === 3 && asked.every(q => /Destroy target artifact/.test(q) && /to each opponent/.test(q) && /to each creature/.test(q)), asked.map(q => q.length).join());
    start(); a = put(beast, 1); b = put(bear, 1); optPick = 0; await cast(confl, 0, 'RRRR');
    ok('"1 damage to each creature" three times kills a 3/3 and the 2/2', where(a) === 'graveyard' && where(b) === 'graveyard', where(a) + ' ' + where(b));
    start(); l0 = life(1); asked.length = 0; const seq = [1, 0, 1]; optPick = () => seq.shift(); a = put(bear, 1); await cast(confl, 0, 'RRRR'); optPick = 0;
    ok('different modes still work: 2 to each opponent, 1 to each creature, 2 to each opponent', life(1) === l0 - 4 && a.dmg === 1, (life(1) - l0) + ' ' + a.dmg);
    start(); asked.length = 0; optPick = 0; await cast(two, 0, 'RR'); optPick = 0;
    ok('a card that does not say so offers each mode once: the second question has one mode fewer', asked.length === 2 && (asked[0].match(/ \| /g) || []).length === 2 && (asked[1].match(/ \| /g) || []).length === 1, asked.map(q => (q.match(/ \| /g) || []).length).join());
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
