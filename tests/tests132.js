// "…deals 1 damage to each opponent and each creature and planeswalker they control." (Goblin Chainwhirler, End the Festivities,
// Tectonic Hazard, Delayed Blast Fireball): damage to each opponent, to each creature they control and to each planeswalker they
// control, and nothing of mine. With Hawkeye, Young Avenger each of those damages is raised by his power.
//   bash run.sh tests132.js
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const mk = (name, type, mana, text, pt, cmc, more) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: cmc || 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '', ...(more || {}) });
    const land = mk('Wastes', 'Basic Land', '', '{T}: Add {C}.');
    const hawk = mk('Hawkeye, Young Avenger', 'Legendary Creature — Human Archer Hero', '{3}{R}', "Reach\nIf a source you control would deal noncombat damage to an opponent or a permanent an opponent controls, instead it deals that much damage plus X, where X is Hawkeye's power.", '2/4', 4);
    const bear = mk('Grizzly Bears', 'Creature — Bear', '{1}{G}', '', '2/2', 2);
    const beast = mk('Test Beast', 'Creature — Beast', '{3}{G}', '', '4/4', 4);
    const tiny = mk('Test Squire', 'Creature — Human', '{W}', '', '1/1', 1);
    const walker = mk('Test Walker', 'Legendary Planeswalker — Test', '{2}{U}', '', '', 3, { loy: '3' });
    const hazard = mk('Test Hazard', 'Sorcery', '{R}', 'Test Hazard deals 1 damage to each opponent and each creature they control.', '', 1);
    const fest = mk('Test Festivities', 'Sorcery', '{R}', 'Test Festivities deals 1 damage to each opponent and each creature and planeswalker they control.', '', 1);
    const whirler = mk('Test Whirler', 'Creature — Goblin Warrior', '{R}{R}{R}', 'First strike\nWhen this creature enters, it deals 1 damage to each opponent and each creature and planeswalker they control.', '3/3', 3);
    const blast = mk('Delayed Blast Fireball', 'Instant', '{1}{R}{R}', 'Delayed Blast Fireball deals 2 damage to each opponent and each creature they control. If this spell was cast from exile, it deals 5 damage to each opponent and each creature they control instead.\nForetell {4}{R}{R} (During your turn, you may pay {2} and exile this card from your hand face down. Cast it on a later turn for its foretell cost.)', '', 3);
    Cards.add([land, hawk, bear, beast, tiny, walker, hazard, fest, whirler, blast]);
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
    const turn = async () => { endTurn(); await settle(); await wait(40); };
    const lib = (p, n = 8) => { for (let i = 0; i < n; i++) give(land, p, 'library'); };
    const menuHas = (y, re) => { const items = []; ctxExtra(items, findInst(y.uid)); return items.some(i => re.test(String(i[0])) && i[1] !== 'x:none'); };

    let d, l2, l0, h;
    // ---- the sentences are read, not left to the players ----
    const fine = t => { try { return !effectProgram(t).manual.length; } catch (e) { return false; } };
    ok('"deals 1 damage to each opponent and each creature they control" is read', fine('~ deals 1 damage to each opponent and each creature they control.'));
    ok('…and "each creature and planeswalker they control"', fine('~ deals 1 damage to each opponent and each creature and planeswalker they control.'));
    ok('…and as an enters trigger (Goblin Chainwhirler: "it deals …")', fine('it deals 1 damage to each opponent and each creature and planeswalker they control.'));
    ok('…and with a bigger number (Delayed Blast Fireball)', fine('~ deals 2 damage to each opponent and each creature they control.'));
    ok('Delayed Blast Fireball: even "if this spell was cast from exile, it deals 5 damage … instead" is read', fine('~ deals 2 damage to each opponent and each creature they control. If this spell was cast from exile, it deals 5 damage to each opponent and each creature they control instead.'));
    ok('…but not what is not said: "each creature they control" alone is not an opponent', !fine('~ deals 1 damage to each opponent and each tapped land they control.'));

    // ---- one opponent: creatures only ----
    start(); a = put(bear, 0); b = put(beast, 1); c = put(bear, 1); d = put(tiny, 1); const w = put(walker, 1, { counters: { loyalty: 3 } });
    l = life(1); l0 = life(0); await cast(hazard, 0, 'R');
    ok('each opponent loses 1', life(1) === l - 1, life(1) - l);
    ok('each creature they control is dealt 1: the 1/1 dies, the 2/2 and the 4/4 live', where(d) === 'graveyard' && c.dmg === 1 && b.dmg === 1 && where(c) === 'battlefield', where(d) + ' ' + c.dmg + ' ' + b.dmg);
    ok('my creature and my life are untouched', !a.dmg && life(0) === l0, a.dmg + ' ' + (life(0) - l0));
    ok('"each creature" does not hit their planeswalker', w.counters.loyalty === 3, w.counters.loyalty);

    // ---- creatures and planeswalkers ----
    start(); a = put(bear, 0); const mw = put(walker, 0, { counters: { loyalty: 3 } }); b = put(beast, 1); d = put(tiny, 1); const tw = put(walker, 1, { counters: { loyalty: 3 } });
    l = life(1); await cast(fest, 0, 'R');
    ok('…and their planeswalker loses 1 loyalty', tw.counters.loyalty === 2, tw.counters.loyalty);
    ok('…their creatures and life too', where(d) === 'graveyard' && b.dmg === 1 && life(1) === l - 1, where(d) + ' ' + b.dmg + ' ' + (life(1) - l));
    ok('…mine are untouched: creature, planeswalker and life', !a.dmg && mw.counters.loyalty === 3 && life(0) === 40, a.dmg + ' ' + mw.counters.loyalty);

    // ---- every opponent, each separately ----
    start(3); a = put(bear, 0); b = put(bear, 1); c = put(beast, 2); d = put(tiny, 2); l = life(1); l2 = life(2);
    await cast(hazard, 0, 'R');
    ok('three players: both opponents lose 1', life(1) === l - 1 && life(2) === l2 - 1, (life(1) - l) + ' ' + (life(2) - l2));
    ok('…and the creatures of both are dealt 1', b.dmg === 1 && c.dmg === 1 && where(d) === 'graveyard' && !a.dmg, b.dmg + ' ' + c.dmg + ' ' + where(d) + ' ' + a.dmg);

    // ---- as an enters trigger ----
    start(); a = put(bear, 0); b = put(beast, 1); d = put(tiny, 1); const tw2 = put(walker, 1, { counters: { loyalty: 3 } }); l = life(1);
    const wh = await cast(whirler, 0, 'RRR');
    ok('Goblin Chainwhirler: they lose 1, their 1/1 dies, their 4/4 is dealt 1, their planeswalker loses 1', life(1) === l - 1 && where(d) === 'graveyard' && b.dmg === 1 && tw2.counters.loyalty === 2, (life(1) - l) + ' ' + where(d) + ' ' + b.dmg + ' ' + tw2.counters.loyalty);
    ok('…it and my other creature are not hurt', !wh.dmg && !a.dmg, wh.dmg + ' ' + a.dmg);

    // ---- Delayed Blast Fireball cast from the hand ----
    start(); b = put(beast, 1); d = put(bear, 1); l = life(1); await cast(blast, 0, 'RRR');
    ok('Delayed Blast Fireball from the hand: 2 damage to each opponent and each creature they control (not 5)', life(1) === l - 2 && where(d) === 'graveyard' && b.dmg === 2, (life(1) - l) + ' ' + where(d) + ' ' + b.dmg);

    // ---- Delayed Blast Fireball foretold and cast from exile: 5 instead of 2 ----
    start(); lib(0); lib(1); b = put(beast, 1); d = put(bear, 1); l = life(1); a = give(blast, 0); await menu(a, 'x:foretell', 'CC');
    ok('foretold: {2} paid, the card is in exile', where(a) === 'exile' && !!a.foretold, where(a));
    await turn(); await turn(); G.phase = 'main1'; await menu(a, 'x:forecast', 'RRRRRR');
    ok('…cast from exile for its foretell cost: 5 damage to each opponent and each creature they control (not 2)', life(1) === l - 5 && where(d) === 'graveyard' && where(b) === 'graveyard', (life(1) - l) + ' ' + where(d) + ' ' + where(b) + ' ' + b.dmg);

    // ---- with Hawkeye: each damage is raised by his power ----
    start(); put(hawk, 0); b = put(beast, 1); c = put(bear, 1); d = put(tiny, 1); const tw3 = put(walker, 1, { counters: { loyalty: 3 } }); l = life(1);
    await cast(fest, 0, 'R');
    ok('with Hawkeye 1 damage is 3 to each opponent', life(1) === l - 3, life(1) - l);
    ok('…to each creature they control: the 2/2 dies, the 4/4 lives with 3', where(c) === 'graveyard' && b.dmg === 3 && where(b) === 'battlefield', where(c) + ' ' + b.dmg);
    ok('…and to their planeswalker: loyalty 3 becomes 0 and it goes', where(tw3) === 'graveyard', where(tw3) + ' ' + tw3.counters.loyalty);
    start(3); put(hawk, 0); b = put(bear, 1); c = put(bear, 2); l = life(1); l2 = life(2); await cast(hazard, 0, 'R');
    ok('…each opponent separately: 3 each, and their creatures', life(1) === l - 3 && life(2) === l2 - 3 && where(b) === 'graveyard' && where(c) === 'graveyard', (life(1) - l) + ' ' + (life(2) - l2));
    start(); put(hawk, 0); a = put(bear, 0); l0 = life(0); await cast(hazard, 0, 'R');
    ok('…my own creature and life are not raised: not hit at all', !a.dmg && life(0) === l0, a.dmg + ' ' + (life(0) - l0));
    start(); put(hawk, 1); b = put(beast, 1); l = life(1); await cast(hazard, 0, 'R');
    ok("…an opponent's Hawkeye does not raise my damage: plain 1", life(1) === l - 1 && b.dmg === 1, (life(1) - l) + ' ' + b.dmg);
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
