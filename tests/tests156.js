// @memory-storage
// Engine gaps found with the planeswalkers of the Tam, the Possibility deck (agent 3): every one of them used to be "done by hand" or done wrongly.
//   1. "Put your choice of a reach counter, a vigilance counter, or a trample counter on it" (Vivien, Monsters' Advocate +1)
//   2. "When you next cast a creature spell this turn, search your library for a creature card with lesser mana value, put it onto the battlefield, then shuffle." (Vivien -2)
//   3. "Each opponent chooses a permanent they control of each permanent type and sacrifices the rest." (Liliana, Dreadhorde General -9; same family as Cataclysm)
//   4. "…each Dragon you control deals 1 damage to that creature" (Sarkhan the Masterless static: every permanent deals the damage itself)
//   5. "They gain haste" gives haste to ALL the tokens just made (Chandra, Acolyte of Flame 0), and -2 can not be activated with no legal card in the graveyard
//   6. a planeswalker that is only a creature for a while (Sarkhan the Masterless +1) keeps its loyalty and its loyalty abilities; and "loses all abilities" (Oko +1)
//      also takes away what an EARLIER effect gave (the flying)
//   bash run.sh tests156.js 300000      (expected: 42 checks, all PASS)
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const sec = async (label, fn) => { try { await fn(); } catch (er) { out.push('FAIL ' + label + ' :: THREW ' + String(er && er.stack || er).slice(0, 500)); } };
  try {
    const mk = (name, type, mana, text, pt, cmc, more) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: cmc || 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '', ...(more || {}) });
    const land = mk('Wastes', 'Basic Land', '', '{T}: Add {C}.');
    const bear = mk('Grizzly Bears', 'Creature — Bear', '{1}{G}', '', '2/2', 2), beast = mk('Test Beast', 'Creature — Beast', '{3}{G}', '', '4/4', 4), whelp = mk('Test Whelp', 'Creature — Dragon', '{2}{R}', 'Flying', '2/2', 3);
    const dragon = mk('Test Dragon', 'Creature — Dragon', '{4}{R}{R}', 'Flying', '4/4', 6), elf = mk('Test Elf', 'Creature — Elf', '{G}', '', '1/1', 1);
    const relic = mk('Test Relic', 'Artifact', '{1}', '', '', 1), aura = mk('Test Aura Thing', 'Enchantment', '{1}', '', '', 1), golem = mk('Test Golem', 'Artifact Creature — Golem', '{3}', '', '3/3', 3);
    const bolt = mk('Lightning Bolt', 'Instant', '{R}', 'Lightning Bolt deals 3 damage to any target.', '', 1), wrath = mk('Test Wrath', 'Sorcery', '{3}{R}', 'Test Wrath deals 4 damage to each creature.', '', 4);
    const doubler = mk('Test Token Doubler', 'Enchantment', '{2}{G}', 'If one or more tokens would be created under your control, twice that many of those tokens are created instead.', '', 3);
    const cata = mk('Test Cataclysm', 'Sorcery', '{2}{W}{W}', 'Each player chooses from the permanents they control an artifact, a creature, an enchantment, and a land, then sacrifices the rest.', '', 4);
    const WALK = (name, mana, loy, text, cmc) => mk(name, 'Legendary Planeswalker — Test', mana, text, '', cmc, { loy: String(loy) });
    const wBeast = WALK('Test Beast Maker', '{3}{G}{G}', 3, '+1: Create a 3/3 green Beast creature token. Put your choice of a reach counter, a vigilance counter, or a trample counter on it.\n−2: When you next cast a creature spell this turn, search your library for a creature card with lesser mana value, put it onto the battlefield, then shuffle.', 5);
    const wCata = WALK('Test Cataclysmic', '{4}{B}{B}', 9, '+1: You gain 1 life.\n−9: Each opponent chooses a permanent they control of each permanent type and sacrifices the rest.', 6);
    const wMaster = WALK('Test Dragon Master', '{3}{R}{R}', 5, 'Whenever a creature attacks you or a planeswalker you control, each Dragon you control deals 1 damage to that creature.\n+1: Until end of turn, each planeswalker you control becomes a 4/4 red Dragon creature and gains flying.\n−3: Create a 4/4 red Dragon creature token with flying.', 5);
    const wSpark = WALK('Test Spark', '{1}{R}{R}', 4, '0: Create two 1/1 red Elemental creature tokens. They gain haste. Sacrifice them at the beginning of the next end step.\n−2: You may cast target instant or sorcery card with mana value 3 or less from your graveyard. If that spell would be put into your graveyard, exile it instead.', 3);
    const wPlain = WALK('Test Plain Walker', '{2}{G}', 4, '+1: Add {R}{R}.\n−3: Create a 3/3 green Beast creature token.', 3);
    const wThief = WALK('Test Thief', '{1}{G}{U}', 4, '+1: Target artifact or creature loses all abilities and becomes a green Elk creature with base power and toughness 3/3.', 3);
    const foe = WALK('Test Foe Walker', '{3}', 5, '', 3);
    const ALL = [land, bear, beast, whelp, dragon, elf, relic, aura, golem, bolt, wrath, doubler, cata, wBeast, wCata, wMaster, wSpark, wPlain, wThief, foe];
    Cards.add(ALL);
    showTab('play'); await wait(200);
    const P = i => G.players[i];
    const start = (n = 2) => {
      ACT = null;
      G = buildGame(['Ann', 'Bob', 'Cid'].slice(0, n).map(name => ({ name, bot: false, entries: [{ card: land, n: 60, cmdr: false }] })), 40, false);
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
    let want = [], yes = true, optPick = 0, many = [], asked = [], cardPick = null;
    pickTarget = async (t, cands) => { const w = want.shift(); return cands.find(c => w && (w.p != null && c.k === 'player' ? c.p === w.p : c.uid === w.uid)) || cands[0]; };
    confirmBox = async (msg) => typeof yes === 'function' ? yes(String(msg)) : yes;
    pickOption = async (t, opts) => { asked.push(String(t) + ' :: ' + opts.join(' | ')); return typeof optPick === 'function' ? optPick(String(t), opts) : optPick; };
    pickMany = async (t, labels) => labels.map((_, i) => i);
    pickPlayer = async (t, opts, d) => d != null ? d : opts[0];
    pickCards = async (t, items, o) => { const hit = cardPick ? items.filter(i => cardPick.test(i.card.name)) : []; const use2 = hit.length ? hit : items; return use2.slice(0, Math.max(1, (o && o.need) || 1)).map(i => i.uid); };
    askText = async () => '0';
    const reset = () => { yes = true; optPick = 0; many = []; want = []; asked = []; cardPick = null; };
    const POOL = 'WWWWUUUUBBBBRRRRGGGGCCCCCCCC';
    const play = async (x, pool = POOL) => { const f = findInst(x.uid); P(f.p).pool = null; mana(f.p, pool); await playAny(f); await wait(60); await settle(); P(f.p).pool = null; };
    const cast = async (c, p = 0, pool = POOL) => { const x = give(c, p); await play(x, pool); return x; };
    const use = async (x, re, pool = '') => { const f = findInst(x.uid), ab = abilitiesOf(f.zone === 'battlefield' ? cardNow(f.x) : f.x.card).find(a => a.zone === f.zone && re.test(a.label || a.effect || '')); if (!ab) return 'no such ability'; P(f.p).pool = null; if (pool) mana(f.p, pool); const r = await activate(f, ab); await wait(60); await settle(); P(f.p).pool = null; return r === false ? 'refused' : 'done'; };
    const life = i => P(i).life, tell = (n = 6) => G.log.slice(-n).map(e => e.msg).join(' | ');
    const pw = y => pt(findInst(y.uid).x, findInst(y.uid).p), kwOf = y => kws(findInst(y.uid).x, findInst(y.uid).p);
    const turn = async () => { endTurn(); await settle(); await wait(40); };
    const cur = y => findInst(y.uid), ctrs = y => JSON.stringify(cur(y).x.counters);
    const toks = (p, re) => P(p).z.battlefield.filter(y => y.token && re.test(y.card.name + ' ' + y.card.type)).length;
    const loyOf = y => y ? (cur(y).x.counters.loyalty || 0) : -1;
    const wk = (c, p = 0) => { const y = put(c, p); y.counters.loyalty = parseInt(c.loy, 10) || 3; checkState(); return y; };
    const names = (p, z) => P(p).z[z].map(y => y.card.name).sort().join(', ');
    const attack2 = async (ap, xs, def) => { G.active = ap; G.viewHand = 0; G.phase = 'attack'; delete G.batk; for (const x of xs) toggleAttack(x, ap, def); render(); nextPhase(); render(); await wait(60); };
    const finish = async () => { for (let k = 0; k < 8 && phase() === 'block'; k++) { await doAct('nextphase', G.active); await wait(80); await settle(); } };
    const lib = p => P(p).z.library;
    const choose = re => { cardPick = re; optPick = (t, opts) => { const i = opts.findIndex(q => re.test(q)); return i < 0 ? 0 : i; }; };
    let a, b, c, d, l;

    // ---- 1. your choice of a counter
    await sec('choice-counter', async () => {
      reset(); start(); b = wk(wBeast); optPick = 1; await use(b, /Create a 3\/3 green Beast/i); await settle(); a = P(0).z.battlefield.find(q => q.token && /Beast/.test(q.card.name));
      ok('"Put your choice of a reach counter, a vigilance counter, or a trample counter on it": the game asks, with all three choices', asked.length === 1 && /reach/i.test(asked[0]) && /vigilance/i.test(asked[0]) && /trample/i.test(asked[0]), asked.join(' / '));
      ok('…I chose the second (vigilance): the 3/3 Beast has exactly one vigilance counter and vigilance, no reach / trample', !!a && pw(a).join('/') === '3/3' && ctrs(a) === '{"vigilance":1}' && kwOf(a).has('vigilance') && !kwOf(a).has('reach') && !kwOf(a).has('trample'), a ? ctrs(a) : 'no token');
      reset(); start(); wk(wBeast); put(doubler, 0); b = P(0).z.battlefield.find(q => q.card.name === 'Test Beast Maker'); optPick = 2; await use(b, /Create a 3\/3 green Beast/i); await settle();
      const bs = P(0).z.battlefield.filter(q => q.token && /Beast/.test(q.card.name));
      ok('With a token doubler: two Beasts, EACH with its own trample counter (one counter each, not two on one)', bs.length === 2 && bs.every(q => ctrs(q) === '{"trample":1}' && kwOf(q).has('trample')), bs.map(ctrs).join(' '));
      reset(); start(); b = wk(wBeast); optPick = 0; await use(b, /Create a 3\/3 green Beast/i); await settle(); a = P(0).z.battlefield.find(q => q.token && /Beast/.test(q.card.name));
      ok('…and choice 1 is reach (reach counter, reach)', ctrs(a) === '{"reach":1}' && kwOf(a).has('reach'), ctrs(a));
    });

    // ---- 2. "When you next cast a creature spell this turn, search …"
    await sec('next-cast', async () => {
      const fill = () => { give(whelp, 0, 'library'); give(dragon, 0, 'library'); give(elf, 0, 'library'); give(beast, 0, 'library'); return [whelp, dragon, elf, beast].map(q => lib(0).find(y => y.card.name === q.name)); };
      reset(); start(); b = wk(wBeast); b.counters.loyalty = 5; const [w1, d1, e1, b1] = fill(); choose(/Test Whelp/); const n0 = lib(0).length;
      await use(b, /When you next cast a creature spell/i); await settle();
      ok('Beast Maker -2: loyalty 5 -> 3 and nothing has happened yet (the library is untouched)', loyOf(b) === 3 && lib(0).length === n0, loyOf(b) + ' ' + lib(0).length);
      await cast(beast, 0, 'CCCG'); await settle();
      ok('…when I cast Test Beast (mana value 4) I search for a creature with LESSER mana value and it goes onto the battlefield: the Whelp (3)', where(w1) === 'battlefield', where(w1) + ' ' + tell(5));
      ok('…the Dragon (6) and the Elf (1) stay in the library; the Beast spell resolved too', where(d1) === 'library' && where(e1) === 'library' && P(0).z.battlefield.filter(q => q.card.name === 'Test Beast').length === 1, where(d1) + ' ' + where(e1));
      await cast(bear, 0, 'CG'); await settle();
      ok('…only the NEXT creature spell: a second creature spell (Grizzly Bears) finds nothing more (the Elf is still in the library)', where(e1) === 'library', where(e1));
      reset(); start(); b = wk(wBeast); b.counters.loyalty = 5; const [w2, d2, e2] = fill(); choose(/Test Elf/);
      await use(b, /When you next cast a creature spell/i); await settle(); await cast(bolt, 0, 'R'); await settle(); await cast(relic, 0, 'C'); await settle();
      ok('A noncreature spell (Bolt, an artifact) does not use the trigger up', where(e2) === 'library' && where(w2) === 'library', where(e2));
      await cast(bear, 0, 'CG'); await settle();
      ok('…the first creature spell afterwards does: Bears (2) finds the Elf (1)', where(e2) === 'battlefield', where(e2) + ' ' + tell(4));
      reset(); start(); b = wk(wBeast); b.counters.loyalty = 5; const [w3, , e3] = fill(); choose(/Test Whelp|Test Elf/);
      await use(b, /When you next cast a creature spell/i); await settle(); await cast(elf, 1, 'G'); await settle();
      ok('An OPPONENT\'s creature spell does not trigger it (nothing found)', where(w3) === 'library' && where(e3) === 'library', where(w3));
      await turn(); await turn(); await cast(beast, 0, 'CCCG'); await settle();
      ok('…and it is gone at the end of the turn: casting a creature next turn finds nothing', where(w3) === 'library' && where(e3) === 'library', where(w3));
      reset(); start(); b = wk(wBeast); b.counters.loyalty = 5; give(dragon, 0, 'library'); give(beast, 0, 'library'); const e4 = give(elf, 0, 'library'); give(beast, 0, 'library');
      await use(b, /When you next cast a creature spell/i); await settle(); await cast(elf, 0, 'G'); await settle();
      ok('Casting a mana value 1 creature: nothing has a lesser mana value, so nothing is found (the Elf in the library stays)', where(e4) === 'library', where(e4));
    });

    // ---- 3. Liliana -9 and Cataclysm
    await sec('keep-types', async () => {
      reset(); start(); b = wk(wCata); b.counters.loyalty = 9; const keepB = put(beast, 1); put(bear, 1); put(elf, 1); put(relic, 1); put(relic, 1); put(aura, 1); put(aura, 1); put(land, 1); put(land, 1); put(foe, 1); const myBear = put(bear, 0), myLand = put(land, 0);
      choose(/Test Beast|Wastes|Relic|Aura|Foe/); await use(b, /Each opponent chooses a permanent they control of each permanent type/i); await settle();
      ok('Liliana -9 style: each opponent keeps ONE permanent of each type: 5 left (1 creature, 1 artifact, 1 enchantment, 1 land, the planeswalker)', P(1).z.battlefield.length === 5 && ['Creature', 'Artifact', 'Enchantment', 'Land', 'Planeswalker'].every(t => P(1).z.battlefield.filter(y => new RegExp('\\b' + t + '\\b').test(y.card.type)).length === 1), names(1, 'battlefield') + ' | asked ' + asked.join(' / '));
      ok('…the creature I chose (the Beast) stays; the other 5 permanents went to the GRAVEYARD (not exile)', where(keepB) === 'battlefield' && P(1).z.graveyard.length === 5 && P(1).z.exile.length === 0, names(1, 'graveyard'));
      ok('…my own permanents are untouched', where(myBear) === 'battlefield' && where(myLand) === 'battlefield', where(myBear) + ' ' + where(myLand));
      reset(); start(); b = wk(wCata); b.counters.loyalty = 9; const g1 = put(golem, 1), r1 = put(relic, 1), c1 = put(bear, 1); choose(/Golem/);
      await use(b, /Each opponent chooses a permanent they control of each permanent type/i); await settle();
      ok('With an artifact CREATURE: choosing the Golem for the artifact AND for the creature keeps it; the Relic and the Bear are sacrificed', where(g1) === 'battlefield' && where(r1) === 'graveyard' && where(c1) === 'graveyard', where(g1) + ' ' + where(r1) + ' ' + where(c1));
      reset(); start(); b = wk(wCata); b.counters.loyalty = 9; const g2 = put(golem, 1), r2 = put(relic, 1), c2 = put(bear, 1); choose(/Relic|Grizzly/);
      await use(b, /Each opponent chooses a permanent they control of each permanent type/i); await settle();
      ok('…choosing the Relic as the artifact and the Bear as the creature instead: the Golem is the one sacrificed', where(g2) === 'graveyard' && where(r2) === 'battlefield' && where(c2) === 'battlefield', where(g2) + ' ' + where(r2) + ' ' + where(c2));
      reset(); start(3); b = wk(wCata); b.counters.loyalty = 9; put(bear, 1); put(elf, 1); put(land, 2); put(land, 2); put(beast, 2); choose(/Grizzly|Test Beast|Wastes/);
      await use(b, /Each opponent chooses a permanent they control of each permanent type/i); await settle();
      ok('Three players: EACH opponent chooses for themselves: Bob keeps one creature, Cid keeps one creature and one land', P(1).z.battlefield.length === 1 && P(2).z.battlefield.length === 2 && P(1).z.graveyard.length === 1 && P(2).z.graveyard.length === 1, names(1, 'battlefield') + ' | ' + names(2, 'battlefield'));
      reset(); start(); b = wk(wCata); b.counters.loyalty = 9; const only = put(bear, 1); await use(b, /Each opponent chooses a permanent they control of each permanent type/i); await settle();
      ok('An opponent with just one permanent loses nothing (and is asked nothing)', where(only) === 'battlefield' && asked.length === 0, where(only) + ' ' + asked.length);
      // Cataclysm: the same words for every player
      reset(); start(); put(bear, 0); put(elf, 0); put(relic, 0); put(relic, 0); put(land, 0); put(land, 0); put(aura, 0); put(bear, 1); put(beast, 1); put(land, 1); put(land, 1); put(aura, 1);
      choose(/./); await cast(cata, 0, 'WWCC'); await settle();
      ok('A Cataclysm-style spell (each PLAYER chooses an artifact, a creature, an enchantment and a land): I keep 4 permanents, Bob keeps 3 (he has no artifact)', P(0).z.battlefield.length === 4 && P(1).z.battlefield.length === 3, P(0).z.battlefield.length + '/' + P(1).z.battlefield.length + ' ' + names(0, 'battlefield') + ' | ' + names(1, 'battlefield'));
    });

    // ---- 4. "each Dragon you control deals 1 damage to that creature"
    await sec('each-deals', async () => {
      reset(); start(); b = wk(wMaster); put(dragon, 0); put(whelp, 0); a = put(beast, 1); c = put(bear, 1); G.active = 1;
      await attack2(1, [a, c], 0); await settle(); await finish(); await settle();
      ok('Two Dragons: each deals 1 damage to each attacker: the Bear (2/2) dies, the Beast (4/4) survives with exactly 2 damage', where(c) === 'graveyard' && where(a) === 'battlefield' && (cur(a).x.dmg || 0) === 2, where(c) + ' ' + where(a) + ' ' + (cur(a).x.dmg || 0));
      ok('…the dead Bear dealt no combat damage: only the Beast hit me (40 -> 36)', life(0) === 36, 'life ' + life(0));
      reset(); start(3); b = wk(wMaster); put(dragon, 0); a = put(bear, 1); G.active = 1; await attack2(1, [a], 2); await settle(); await finish(); await settle();
      ok('…a creature attacking ANOTHER player is not touched', where(a) === 'battlefield' && (cur(a).x.dmg || 0) === 0, where(a) + ' ' + (cur(a).x.dmg || 0));
      reset(); start(); b = wk(wMaster); const w1 = wk(wPlain); put(dragon, 0); a = put(bear, 1); G.active = 1; await attack2(1, [a], 'pw:' + w1.uid); await settle(); await finish(); await settle();
      ok('…a creature attacking my PLANESWALKER takes 1 damage from my Dragon too (and then hits the walker for 2: 4 -> 2)', where(a) === 'battlefield' && (cur(a).x.dmg || 0) === 1 && loyOf(w1) === 2, where(a) + ' ' + (cur(a).x.dmg || 0) + ' loy ' + loyOf(w1));
      reset(); start(); b = wk(wMaster); put(dragon, 1); a = put(bear, 1); G.active = 1; await attack2(1, [a], 0); await settle(); await finish(); await settle();
      ok('…an OPPONENT\'s Dragon does not count ("each Dragon YOU control")', where(a) === 'battlefield' && (cur(a).x.dmg || 0) === 0, where(a) + ' ' + (cur(a).x.dmg || 0));
    });

    // ---- 5. "They gain haste" for every token; -2 needs a legal card
    await sec('haste-and-gycast', async () => {
      reset(); start(); b = wk(wSpark); await use(b, /Create two 1\/1 red Elemental/i); await settle(); const els = P(0).z.battlefield.filter(q => q.token && /Elemental/.test(q.card.name));
      ok('Spark 0: two 1/1 red Elementals and BOTH have haste (it used to be only the last token)', els.length === 2 && els.every(q => kwOf(q).has('haste') && pw(q).join('/') === '1/1') && loyOf(b) === 4, els.map(q => [...kwOf(q)].join()).join(' | '));
      await attack2(0, els, 1); await settle(); await finish(); await settle();
      ok('…both attack the turn they arrive: 2 damage (40 -> 38)', life(1) === 38, 'life ' + life(1));
      reset(); start(); b = wk(wSpark); put(doubler, 0); await use(b, /Create two 1\/1 red Elemental/i); await settle();
      ok('…with a token doubler: FOUR Elementals, all with haste', toks(0, /Elemental/) === 4 && P(0).z.battlefield.filter(q => q.token).every(q => kwOf(q).has('haste')), toks(0, /Elemental/) + '');
      reset(); start(); b = wk(wSpark); give(wrath, 0, 'graveyard'); give(beast, 0, 'graveyard'); l = await use(b, /You may cast target instant or sorcery card with mana value 3 or less/i);
      ok('−2 with no instant or sorcery of mana value 3 or less in my graveyard (a 4-drop sorcery and a creature only): it can not be activated, loyalty stays 4', l === 'refused' && loyOf(b) === 4, l + ' ' + loyOf(b));
      reset(); start(); b = wk(wSpark); a = give(bolt, 0, 'graveyard'); want = [{ uid: a.uid }, { p: 1 }]; await use(b, /You may cast target instant or sorcery card with mana value 3 or less/i, 'R'); await settle();
      ok('…with a Bolt in the graveyard it works: the Bolt is cast, 3 damage to Bob (37), and it is exiled afterwards; loyalty 4 -> 2', life(1) === 37 && where(a) === 'exile' && loyOf(b) === 2, life(1) + ' ' + where(a) + ' ' + loyOf(b) + ' ' + tell(4));
    });

    // ---- 6. a planeswalker that is a creature for a while; "loses all abilities"
    await sec('animated-walkers', async () => {
      reset(); start(); b = wk(wMaster); const e = wk(wPlain), f = wk(wSpark); const foeW = put(foe, 1); foeW.counters.loyalty = 5; e.sick = false;
      l = await use(b, /each planeswalker you control becomes a 4\/4/i); await settle();
      ok('Sarkhan-like +1: every walker of mine is a 4/4 red Dragon creature with flying; loyalty 5 -> 6', loyOf(b) === 6 && [b, e].every(q => isCreature(cur(q).x) && pw(q).join('/') === '4/4' && kwOf(q).has('flying') && colorsOf(cur(q).x.card).has('R') && /Creature — Dragon/.test(typeOf(cur(q).x))), [b, e].map(q => typeOf(cur(q).x) + ' ' + pw(q).join('/')).join(' | '));
      ok('…they are no longer planeswalkers but keep their loyalty counters; the opponent\'s walker is untouched', ![b, e].some(q => /Planeswalker/.test(typeOf(cur(q).x))) && loyOf(e) === 4 && /Planeswalker/.test(typeOf(cur(foeW).x)) && !isCreature(cur(foeW).x), loyOf(e) + ' ' + typeOf(cur(foeW).x));
      l = await use(e, /Add \{R\}\{R\}/i);
      ok('…an animated walker can still use a loyalty ability it has not used yet (+1: loyalty 4 -> 5)', l === 'done' && loyOf(e) === 5, l + ' ' + loyOf(e));
      l = await use(b, /Create a 4\/4 red Dragon creature token/i);
      ok('…but never a second one in the same turn (rule 606.3)', l === 'refused', l);
      await attack2(0, [f], 1); await settle(); await finish(); await settle();
      ok('…one I controlled since the turn began attacks as a Dragon: 4 damage (40 -> 36)', life(1) === 36, 'life ' + life(1));
      c = put(bolt, 0); want = [{ uid: e.uid }]; await cast(bolt, 0, 'R'); await settle();
      ok('A Bolt on an animated walker: 3 damage marked on her, her loyalty stays 5 (damage to a creature is not loyalty loss)', loyOf(e) === 5 && (cur(e).x.dmg || 0) === 3 && where(e) === 'battlefield', loyOf(e) + ' dmg ' + (cur(e).x.dmg || 0));
      await turn();
      ok('…at the end of the turn they are planeswalkers again with the same loyalty', [b, e, f].every(q => !isCreature(cur(q).x) && /Planeswalker/.test(typeOf(cur(q).x))) && loyOf(b) === 6 && loyOf(e) === 5, [b, e, f].map(q => typeOf(cur(q).x) + ' ' + loyOf(q)).join(' | '));
      reset(); start(); b = wk(wMaster); const g = wk(wPlain); g.counters.loyalty = 3; await use(b, /each planeswalker you control becomes a 4\/4/i); await settle(); await use(g, /Create a 3\/3 green Beast/i); await settle();
      ok('A walker that goes to 0 loyalty while it is a creature stays (it is not a planeswalker); at end of turn it dies', where(g) === 'battlefield' && loyOf(g) === 0, where(g) + ' ' + loyOf(g));
      await turn(); ok('…and at the end of the turn it goes to the graveyard', where(g) === 'graveyard', where(g));
      // Oko: an effect that started LATER wins
      reset(); start(); b = wk(wMaster); const th = wk(wThief), v = wk(wPlain); await use(b, /each planeswalker you control becomes a 4\/4/i); await settle(); want = [{ uid: v.uid }]; await use(th, /loses all abilities/i); await settle();
      ok('"Loses all abilities and becomes a green Elk creature 3/3" on a walker that Sarkhan made a Dragon: a 3/3 green Elk with NO flying (the later effect wins), no loyalty abilities', pw(v).join('/') === '3/3' && /^Legendary Creature — Elk$/.test(typeOf(cur(v).x)) && !colorsOf(cur(v).x.card).has('R') && kwOf(v).size === 0 && abilitiesOf(cardNow(cur(v).x)).length === 0, typeOf(cur(v).x) + ' ' + pw(v).join('/') + ' ' + [...kwOf(v)].join());
      reset(); start(); put(relic, 0); a = put(beast, 1); a.kwT = ['flying']; b = wk(wThief); want = [{ uid: a.uid }]; await use(b, /loses all abilities/i); await settle();
      ok('The same for a plain creature that had been given flying until end of turn: the Elk has no flying', pw(a).join('/') === '3/3' && !kwOf(a).has('flying'), [...kwOf(a)].join());
    });
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
