// Additional costs of every kind (also the ones you may pay); the enchanted creature blocks / is targeted / is dealt damage;
// "whenever you're dealt damage", expend, state triggers ("when you control no Islands"), "…instead" after a kicker.
//   bash run.sh tests69.js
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
    const island = mk('Island', 'Basic Land — Island', '', '{T}: Add {U}.');
    const bargain = mk('Test Bargain', 'Instant', '{2}{B}', 'As an additional cost to cast this spell, sacrifice an artifact or creature.\nDraw two cards.', '', 3);
    const harvest = mk('Test Harvest', 'Sorcery', '{1}{B}', 'As an additional cost to cast this spell, sacrifice a creature or pay {3}.\nYou gain 2 life.', '', 2);
    const mauler = mk('Test Mauler', 'Creature — Zombie Horror', '{1}{U}', 'As an additional cost to cast this spell, exile a creature card from your graveyard.', '4/5', 2);
    const deprive = mk('Test Deprive', 'Instant', '{U}{U}', "As an additional cost to cast this spell, return a land you control to its owner's hand.\nYou gain 1 life.", '', 2);
    const swallow = mk('Test Swallow', 'Sorcery', '{W}', 'As an additional cost to cast this spell, tap an untapped creature you control.\nYou gain 3 life.', '', 1);
    const spirit = mk('Test Spirit', 'Creature — Spirit', '{U}', 'As an additional cost to cast this spell, waterbend {5}.', '4/5', 1);
    const bankrupt = mk('Test Bankrupt', 'Sorcery', '{1}{B}', 'As an additional cost to cast this spell, sacrifice two creatures.\nDraw three cards.', '', 2);
    const bombard = mk('Test Bombard', 'Sorcery', '{R}', 'As an additional cost to cast this spell, discard a card or pay {2}.\nTest Bombard deals 3 damage to any target.', '', 1);
    const sonic = mk('Test Sonic', 'Instant', '{1}{R}', 'As an additional cost to cast this spell, discard a card at random.\nTest Sonic deals 4 damage to any target.', '', 2);
    const skaab = mk('Test Skaab', 'Creature — Zombie', '{1}{U}', 'As an additional cost to cast this spell, exile two creature cards from your graveyard.', '6/9', 2);
    const glare = mk('Test Glare', 'Sorcery', '{B}', 'As an additional cost to cast this spell, pay {4} or sacrifice an artifact or creature.\nYou gain 5 life.', '', 1);
    const ferocity = mk('Test Ferocity', 'Enchantment — Aura', '{1}{G}', 'Enchant creature\nWhenever enchanted creature blocks or becomes blocked, you may put a +1/+1 counter on it.', '', 2);
    const favor = mk('Test Favor', 'Enchantment — Aura', '{2}{G}', 'Enchant creature\nWhenever enchanted creature blocks, you gain 3 life.', '', 3);
    const stake = mk('Test Stake', 'Artifact — Equipment', '{2}', 'Equipped creature gets +1/+0.\nWhenever equipped creature blocks or becomes blocked by a Bear, destroy that creature.\nEquip {1}', '', 2);
    const potion = mk('Test Potion', 'Enchantment — Aura', '{1}{U}', 'Enchant creature\nWhen enchanted creature becomes the target of a spell or ability, sacrifice this Aura.', '', 2);
    const crystal = mk('Test Crystal', 'Enchantment — Aura', '{1}{W}', 'Enchant creature\nWhen enchanted creature becomes the target of a spell or ability, exile that creature.', '', 2);
    const skull = mk('Test Skull', 'Enchantment — Aura', '{1}{B}', 'Enchant creature\nWhen enchanted creature is dealt damage, destroy it.', '', 2);
    const droplet = mk('Test Droplet', 'Artifact', '{2}', "Whenever you're dealt damage, put that many charge counters on this artifact.", '', 2);
    const wildfire = mk('Test Wildfire', 'Creature — Elemental', '{2}{R}{R}', 'Whenever an opponent is dealt noncombat damage, creatures you control get +1/+0 until end of turn.', '3/3', 4);
    const muerra = mk('Test Muerra', 'Creature — Raccoon Druid', '{1}{R}{G}', 'Whenever you expend 4, you gain 3 life.\nWhenever you expend 8, draw a card.', '2/4', 3);
    const seasinger = mk('Test Seasinger', 'Creature — Merfolk', '{1}{U}{U}', 'When you control no Islands, sacrifice this creature.', '0/1', 3);
    const croc = mk('Test Crocodile', 'Creature — Crocodile', '{3}{G}', 'When you control no other creatures, sacrifice this creature.', '5/5', 4);
    const assembly = mk('Test Assembly', 'Enchantment', '{2}{R}', 'When there are no creatures on the battlefield, sacrifice this enchantment.', '', 3);
    const dragon = mk('Test Dragon', 'Creature — Dragon', '{4}{R}{R}', 'Flying', '5/5', 6);
    const elemental = mk('Test Elemental', 'Creature — Elemental', '{2}{R}', '', '3/1', 3);
    const pollen = mk('Test Pollen', 'Sorcery', '{G}', 'As an additional cost to cast this spell, you may collect evidence 8.\nYou gain 1 life. If evidence was collected, draw a card.', '', 1);
    const confess = mk('Test Confession', 'Sorcery', '{1}{B}', 'As an additional cost to cast this spell, you may collect evidence 6.\nEach opponent loses 1 life. If evidence was collected, instead each opponent loses 5 life.', '', 2);
    const revival = mk('Test Revival', 'Sorcery', '{1}{U}{U}', "As an additional cost to cast this spell, you may waterbend {6}.\nDraw two cards. If this spell's additional cost was paid, instead draw four cards.", '', 3);
    const hex = mk('Test Hex', 'Instant', '{B}', "As an additional cost to cast this spell, you may blight 1.\nDestroy target creature with mana value 2 or less. If this spell's additional cost was paid, you gain 2 life.", '', 1);
    const exhale = mk('Test Exhale', 'Instant', '{1}{G}', 'As an additional cost to cast this spell, you may behold a Dragon.\nYou gain 1 life. If a Dragon was beheld, you gain 3 life.', '', 2);
    const scorn = mk('Test Scorn', 'Instant', '{U}{U}', 'As an additional cost to cast this spell, you may reveal a Dragon card from your hand.\nYou gain 1 life. If you revealed a Dragon card or controlled a Dragon as you cast this spell, draw a card.', '', 2);
    const orator = mk('Test Orator', 'Creature — Bird Monk', '{1}{W}', 'As an additional cost to cast this spell, you may reveal a Dragon card from your hand.\nDefender, flying\nWhen this creature enters, if you revealed a Dragon card or controlled a Dragon as you cast this spell, draw a card.', '0/4', 2);
    const burst = mk('Test Burst', 'Instant', '{R}', 'Kicker {4}\nTest Burst deals 2 damage to any target. If this spell was kicked, it deals 4 damage instead.', '', 1);
    const stomp = mk('Test Stomp', 'Instant', '{B}', 'Kicker {2}\nTarget creature gets -2/-2 until end of turn. If this spell was kicked, that creature gets -6/-6 until end of turn instead.', '', 1);
    const cloud = mk('Test Cloud', 'Sorcery', '{1}{B}', 'Kicker {4}\nTarget player discards a card. If this spell was kicked, that player discards three cards instead.', '', 2);
    const growth = mk('Test Growth', 'Instant', '{G}', 'Kicker {2}\nTarget creature gets +3/+3 until end of turn. If this spell was kicked, instead that creature gets +4/+4 and gains trample until end of turn.', '', 1);
    const wear = mk('Test Wear', 'Sorcery', '{1}{G}', 'Kicker {2}\nDestroy target artifact. If this spell was kicked, instead destroy two target artifacts.', '', 2);
    const embrace = mk('Test Embrace', 'Sorcery', '{1}{B}', 'As an additional cost to cast this spell, blight 1 or pay {3}.\nYou gain 2 life.', '', 2);
    const seeker = mk('Test Seeker', 'Creature — Elemental', '{R}', 'As an additional cost to cast this spell, behold an Elemental or pay {2}.', '2/1', 1);
    const asunder = mk('Test Asunder', 'Instant', '{1}{G}', 'Kicker {1}{B}\nExile target artifact. If this spell was kicked, exile target creature instead.', '', 2);
    const smash = mk('Test Smash', 'Instant', '{1}{R}', 'Kicker {2}\nTest Smash deals 2 damage to target player. If this spell was kicked, destroy target artifact.', '', 2);
    const maw = mk('Test Maw', 'Instant', '{U}', "Gift a tapped Fish\nReturn target creature an opponent controls to its owner's hand. If the gift was promised, instead return target artifact an opponent controls to its owner's hand.", '', 1);
    const all = [asunder, smash, maw, dragon, elemental, pollen, confess, revival, hex, exhale, scorn, orator, burst, stomp, cloud, growth, wear, embrace, seeker, land, island, bear, beast, relic, shock, bargain, harvest, mauler, deprive, swallow, spirit, bankrupt, bombard, sonic, skaab, glare, ferocity, favor, stake, potion, crystal, skull, droplet, wildfire, muerra, seasinger, croc, assembly];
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
    const manual = t => effectProgram(t).steps.filter(s => s.op === 'manual').map(s => s.text).join(' | ');
    const trigMan = c => trigLines(c).filter(isTrigLine).map(l => manual(trigEffectOf(l).replace(/\bthat (much|many)\b/gi, '2'))).filter(Boolean).join(' | ');      // the number is known when it triggers
    const unwatched = c => trigLines(c).filter(l => isTrigLine(l) && !trigWatched(l)).join(' | ');
    const toks = p => P(p).z.battlefield.filter(y => y.token);
    const ctr = (y, k = '+1/+1') => (y.counters || {})[k] || 0;
    let t, a, n0, k;

    ok(`${spirit.name}: its additional cost is read (by the rules reader, where artifacts and creatures can be tapped for it)`, !unread(spirit), unread(spirit));
    for (const c of [bargain, harvest, mauler, deprive, swallow, bankrupt, bombard, sonic, skaab, glare]) ok(`${c.name}: its additional cost is read`, !!addlCost(c) && !unread(c) && !manual(c.text.replace(new RegExp(c.name, 'g'), '~')), JSON.stringify(addlCost(c)) + ' / ' + unread(c) + ' / ' + manual(c.text.replace(new RegExp(c.name, 'g'), '~')));
    for (const c of [ferocity, favor, stake, potion, crystal, skull, droplet, wildfire, muerra, seasinger, croc, assembly]) ok(`${c.name}: its trigger is watched and nothing is left to the players`, !unwatched(c) && !unread(c) && !trigMan(c), unwatched(c) + ' / ' + unread(c) + ' / ' + trigMan(c));
    ok('a "you may" additional cost is not read as a must', addlParse('As an additional cost to cast this spell, you may collect evidence 6.') === null);
    ok('…nor one the game cannot pay for you', addlParse('As an additional cost to cast this spell, sacrifice a creature that dealt damage this turn.') === null);

    // ---------- additional costs ----------
    start(); lib(0); a = put(relic, 0); h = hand(0); x = await cast(bargain, 0, 'BCC');
    ok('"Sacrifice an artifact or creature": an artifact pays', where(a) === 'graveyard' && hand(0) === h + 2 && where(x) === 'graveyard', `${where(a)} ${hand(0) - h} ${where(x)}`);
    start(); lib(0); a = put(bear, 0); h = hand(0); x = await cast(bargain, 0, 'BCC');
    ok('…and so does a creature', where(a) === 'graveyard' && hand(0) === h + 2, `${where(a)} ${hand(0) - h}`);
    start(); lib(0); put(land, 0); h = hand(0); x = await cast(bargain, 0, 'BCC');
    ok('…with neither, the spell can\'t be cast', where(x) === 'hand' && hand(0) === h + 1, `${where(x)} ${hand(0) - h}`);

    start(); a = put(bear, 0); l = P(0).life; asked = []; optPick = 0; x = give(harvest, 0); lf = await play(x, 'BCCCC');
    ok('"Sacrifice a creature or pay {3}": asked which', asked.some(q => /additional cost/.test(q) && /Pay \{3\}/.test(q)), asked.join(' ## '));
    ok('…sacrificing: the creature goes, the spell costs {1}{B}', where(a) === 'graveyard' && P(0).life === l + 2 && lf === 3, `${where(a)} ${P(0).life - l} left ${lf}`);
    start(); a = put(bear, 0); l = P(0).life; optPick = 1; x = give(harvest, 0); lf = await play(x, 'BCCCC'); optPick = 0;
    ok('…paying: the creature stays, the spell costs {1}{B} and {3}', where(a) === 'battlefield' && P(0).life === l + 2 && lf === 0, `${where(a)} ${P(0).life - l} left ${lf}`);
    start(); l = P(0).life; asked = []; x = give(harvest, 0); lf = await play(x, 'BCCCC');
    ok('…with no creature the mana is paid without asking', P(0).life === l + 2 && lf === 0 && !asked.some(q => /additional cost/.test(q)), `${P(0).life - l} left ${lf} ${asked.join(' ## ')}`);
    start(); a = put(bear, 0); l = P(0).life; asked = []; x = give(harvest, 0); lf = await play(x, 'BC');
    ok('…with too little mana the creature is sacrificed without asking', where(a) === 'graveyard' && P(0).life === l + 2 && lf === 0 && !asked.some(q => /additional cost — which/.test(q)), `${where(a)} ${P(0).life - l} left ${lf}`);
    start(); l = P(0).life; x = give(harvest, 0); lf = await play(x, 'BC');
    ok('…with neither, it can\'t be cast', where(x) === 'hand' && P(0).life === l, `${where(x)} ${P(0).life - l}`);
    start(); a = put(relic, 0); l = P(0).life; optPick = 0; x = give(glare, 0); lf = await play(x, 'BCCCC'); optPick = 0;
    ok('"Pay {4} or sacrifice an artifact or creature": sacrificing', where(a) === 'graveyard' && P(0).life === l + 5 && lf === 4, `${where(a)} ${P(0).life - l} left ${lf}`);
    start(); a = put(relic, 0); l = P(0).life; optPick = 1; x = give(glare, 0); lf = await play(x, 'BCCCC'); optPick = 0;
    ok('…paying {4}', where(a) === 'battlefield' && P(0).life === l + 5 && lf === 0, `${where(a)} ${P(0).life - l} left ${lf}`);

    start(); a = give(bear, 0, 'graveyard'); b = give(land, 0, 'graveyard'); x = await cast(mauler, 0, 'UC');
    ok('"Exile a creature card from your graveyard"', where(a) === 'exile' && where(b) === 'graveyard' && where(x) === 'battlefield', `${where(a)} ${where(b)} ${where(x)}`);
    start(); give(land, 0, 'graveyard'); x = await cast(mauler, 0, 'UC');
    ok('…without one it can\'t be cast', where(x) === 'hand', where(x));
    start(); a = give(bear, 0, 'graveyard'); b = give(beast, 0, 'graveyard'); x = await cast(skaab, 0, 'UC');
    ok('"Exile two creature cards from your graveyard"', where(a) === 'exile' && where(b) === 'exile' && where(x) === 'battlefield', `${where(a)} ${where(b)} ${where(x)}`);
    start(); a = give(bear, 0, 'graveyard'); x = await cast(skaab, 0, 'UC');
    ok('…one is not enough', where(a) === 'graveyard' && where(x) === 'hand', `${where(a)} ${where(x)}`);

    start(); a = put(island, 0); l = P(0).life; x = await cast(deprive, 0, 'UU');
    ok('"Return a land you control to its owner\'s hand"', where(a) === 'hand' && P(0).life === l + 1, `${where(a)} ${P(0).life - l}`);
    start(); l = P(0).life; x = await cast(deprive, 0, 'UU');
    ok('…with no land it can\'t be cast', where(x) === 'hand' && P(0).life === l, `${where(x)}`);

    start(); a = put(bear, 0); l = P(0).life; x = await cast(swallow, 0, 'W');
    ok('"Tap an untapped creature you control"', a.tapped === true && P(0).life === l + 3, `${a.tapped} ${P(0).life - l}`);
    start(); a = put(bear, 0, { tapped: true }); l = P(0).life; x = await cast(swallow, 0, 'W');
    ok('…a tapped one can\'t pay', where(x) === 'hand' && P(0).life === l, `${where(x)}`);

    start(); x = give(spirit, 0); lf = await play(x, 'UCCCCCC');
    ok('"Waterbend {5}": five more mana', where(x) === 'battlefield' && lf === 1, `${where(x)} left ${lf}`);
    start(); x = give(spirit, 0); lf = await play(x, 'UCCCC');
    ok('…without it the spell can\'t be cast', where(x) === 'hand', `${where(x)}`);

    start(); lib(0); a = put(bear, 0); b = put(beast, 0); h = hand(0); x = await cast(bankrupt, 0, 'BC');
    ok('"Sacrifice two creatures"', where(a) === 'graveyard' && where(b) === 'graveyard' && hand(0) === h + 3, `${where(a)} ${where(b)} ${hand(0) - h}`);
    start(); lib(0); a = put(bear, 0); h = hand(0); x = await cast(bankrupt, 0, 'BC');
    ok('…one creature is not enough', where(a) === 'battlefield' && where(x) === 'hand', `${where(a)} ${where(x)}`);

    start(); a = give(land, 0); l = P(1).life; optPick = 0; want = [{ p: 1 }]; x = give(bombard, 0); lf = await play(x, 'RCC'); optPick = 0;
    ok('"Discard a card or pay {2}": discarding', where(a) === 'graveyard' && P(1).life === l - 3 && lf === 2, `${where(a)} ${P(1).life - l} left ${lf}`);
    start(); a = give(land, 0); l = P(1).life; optPick = 1; want = [{ p: 1 }]; x = give(bombard, 0); lf = await play(x, 'RCC'); optPick = 0;
    ok('…paying {2}', where(a) === 'hand' && P(1).life === l - 3 && lf === 0, `${where(a)} ${P(1).life - l} left ${lf}`);
    start(); l = P(1).life; want = [{ p: 1 }]; x = give(bombard, 0); lf = await play(x, 'RCC');
    ok('…with an empty hand the mana is paid', P(1).life === l - 3 && lf === 0, `${P(1).life - l} left ${lf}`);
    start(); a = give(land, 0); l = P(1).life; want = [{ p: 1 }]; x = await cast(sonic, 0, 'RC');
    ok('"Discard a card at random"', where(a) === 'graveyard' && P(1).life === l - 4, `${where(a)} ${P(1).life - l}`);
    start(); l = P(1).life; want = [{ p: 1 }]; x = await cast(sonic, 0, 'RC');
    ok('…with no other card it can\'t be cast', where(x) === 'hand' && P(1).life === l, `${where(x)} ${P(1).life - l}`);

    // ---------- the enchanted or equipped creature blocks, becomes blocked, becomes a target, is dealt damage ----------
    start(); a = put(bear, 0); a.atkP = 1; G.phase = 'block'; b = put(beast, 1); put(ferocity, 0, { att: a.uid }); yes = true; b.blk = a.uid; log('t'); blockTriggers(); await settle();
    ok('"Whenever enchanted creature … becomes blocked, put a +1/+1 counter on it": the enchanted attacker', ctr(a) === 1 && ctr(b) === 0, `${ctr(a)} ${ctr(b)}`);
    start(); a = put(bear, 0); a.atkP = 1; G.phase = 'block'; b = put(beast, 1); put(ferocity, 1, { att: b.uid }); yes = true; b.blk = a.uid; log('t'); blockTriggers(); await settle();
    ok('"…blocks…": the enchanted blocker', ctr(b) === 1 && ctr(a) === 0, `${ctr(a)} ${ctr(b)}`);
    start(); a = put(bear, 0); a.atkP = 1; G.phase = 'block'; b = put(beast, 1); put(favor, 1, { att: b.uid }); put(favor, 0, { att: a.uid }); l = P(1).life; n0 = P(0).life; b.blk = a.uid; log('t'); blockTriggers(); await settle();
    ok('"Whenever enchanted creature blocks, you gain 3 life": only the blocker\'s', P(1).life === l + 3 && P(0).life === n0, `${P(1).life - l} ${P(0).life - n0}`);
    start(); a = put(beast, 0); a.atkP = 1; G.phase = 'block'; b = put(bear, 1); put(stake, 0, { att: a.uid }); b.blk = a.uid; log('t'); blockTriggers(); await settle();
    ok('"…becomes blocked by a Bear, destroy that creature": the Bear', where(b) === 'graveyard' && where(a) === 'battlefield', `${where(b)} ${where(a)}`);
    start(); a = put(bear, 0); a.atkP = 1; G.phase = 'block'; b = put(beast, 1); put(stake, 1, { att: b.uid }); b.blk = a.uid; log('t'); blockTriggers(); await settle();
    ok('"…blocks … a Bear, destroy that creature"', where(a) === 'graveyard' && where(b) === 'battlefield', `${where(a)} ${where(b)}`);
    start(); a = put(beast, 0); a.atkP = 1; G.phase = 'block'; b = put(beast, 1); put(stake, 0, { att: a.uid }); b.blk = a.uid; log('t'); blockTriggers(); await settle();
    ok('…a Beast is no Bear', where(b) === 'battlefield' && where(a) === 'battlefield', `${where(b)} ${where(a)}`);

    start(); a = put(beast, 1); t = put(potion, 0, { att: a.uid }); want = [{ uid: a.uid }]; await cast(shock, 0, 'R');
    ok('"When enchanted creature becomes the target of a spell or ability, sacrifice this Aura"', where(t) === 'graveyard' && where(a) === 'battlefield', `${where(t)} ${where(a)}`);
    start(); a = put(beast, 1); t = put(crystal, 0, { att: a.uid }); want = [{ uid: a.uid }]; await cast(shock, 0, 'R');
    ok('"…exile that creature"', where(a) === 'exile', `${where(a)}`);
    start(); a = put(beast, 1); b = put(bear, 1); t = put(crystal, 0, { att: a.uid }); want = [{ uid: b.uid }]; await cast(shock, 0, 'R');
    ok('…another creature being the target does nothing', where(a) === 'battlefield' && where(t) === 'battlefield', `${where(a)} ${where(t)}`);
    start(); a = put(beast, 1); t = put(skull, 0, { att: a.uid }); want = [{ uid: a.uid }]; await cast(shock, 0, 'R');
    ok('"When enchanted creature is dealt damage, destroy it"', where(a) === 'graveyard', `${where(a)}`);

    // ---------- "Whenever you're dealt damage" ----------
    start(); a = put(droplet, 1); want = [{ p: 1 }]; await cast(shock, 0, 'R');
    ok('"Whenever you\'re dealt damage, put that many charge counters on this artifact"', ctr(a, 'charge') === 2, JSON.stringify(a.counters));
    want = [{ p: 0 }]; await cast(shock, 0, 'R');
    ok('…another player being dealt damage does nothing', ctr(a, 'charge') === 2, JSON.stringify(a.counters));
    start(); a = put(droplet, 1); b = put(bear, 0); G.phase = 'attack'; await toggleAttack(b, 0, 1); await combat();
    ok('…combat damage counts too', ctr(a, 'charge') === 2 && P(1).life === 38, `${JSON.stringify(a.counters)} ${P(1).life}`);
    start(); a = put(wildfire, 0); b = put(bear, 0); want = [{ p: 1 }]; await cast(shock, 0, 'R');
    ok('"Whenever an opponent is dealt noncombat damage, creatures you control get +1/+0"', pt(b, 0)[0] === 3 && pt(a, 0)[0] === 4, `${pt(b, 0)} ${pt(a, 0)}`);
    start(); a = put(wildfire, 0); b = put(bear, 0); want = [{ p: 0 }]; await cast(shock, 0, 'R');
    ok('…you being dealt it does nothing', pt(b, 0)[0] === 2, `${pt(b, 0)}`);
    start(); a = put(wildfire, 0); b = put(bear, 0); G.phase = 'attack'; await toggleAttack(b, 0, 1); await combat();
    ok('…and neither does combat damage', P(1).life === 38 && pt(a, 0)[0] === 3, `${P(1).life} ${pt(a, 0)}`);

    // ---------- expend ----------
    start(); lib(0); a = put(muerra, 0); l = P(0).life; h = hand(0); await cast(beast, 0, 'GCCC');
    ok('"Whenever you expend 4": the fourth mana spent in a turn', P(0).life === l + 3 && hand(0) === h, `${P(0).life - l} ${hand(0) - h}`);
    await cast(bear, 0, 'GC');
    ok('…not again at six', P(0).life === l + 3 && hand(0) === h, `${P(0).life - l} ${hand(0) - h}`);
    await cast(bear, 0, 'GC');
    ok('"Whenever you expend 8": at the eighth', P(0).life === l + 3 && hand(0) === h + 1, `${P(0).life - l} ${hand(0) - h}`);
    start(); lib(0); a = put(muerra, 0); l = P(0).life; await cast(bear, 0, 'GC'); await cast(relic, 0, 'C');
    ok('…three is not four', P(0).life === l, `${P(0).life - l}`);
    await cast(relic, 0, 'C');
    ok('…mana spent on several spells adds up', P(0).life === l + 3, `${P(0).life - l}`);
    start(); lib(0); lib(1); a = put(muerra, 0); l = P(0).life; await cast(bear, 0, 'GC'); await round(); await cast(bear, 0, 'GC');
    ok('…and starts again each turn', P(0).life === l, `${P(0).life - l}`);

    // ---------- state triggers ----------
    start(); b = put(island, 0); a = put(seasinger, 0); await settle();
    ok('"When you control no Islands, sacrifice this creature": with an Island it stays', where(a) === 'battlefield', where(a));
    moveInst(b.uid, 0, 'graveyard'); checkState(); await settle();
    ok('…when the Island goes, it is sacrificed', where(a) === 'graveyard', where(a));
    start(); a = put(seasinger, 0); await settle();
    ok('…put down with no Island: sacrificed at once', where(a) === 'graveyard', where(a));
    start(); b = put(bear, 0); a = put(croc, 0); await settle();
    ok('"When you control no other creatures": with another creature it stays', where(a) === 'battlefield', where(a));
    moveInst(b.uid, 0, 'graveyard'); checkState(); await settle();
    ok('…alone, it is sacrificed', where(a) === 'graveyard', where(a));
    start(); b = put(bear, 1); a = put(assembly, 0); await settle();
    ok('"When there are no creatures on the battlefield": any player\'s creature keeps it', where(a) === 'battlefield', where(a));
    moveInst(b.uid, 1, 'graveyard'); checkState(); await settle();
    ok('…none left: sacrificed', where(a) === 'graveyard', where(a));
    start(); b = put(island, 0); a = put(seasinger, 0); await settle(); n0 = stackItems().length; checkState(); checkState();
    ok('…no trigger while the state is not true', n0 === 0 && stackItems().length === 0, `${n0} ${stackItems().length}`);
    moveInst(b.uid, 0, 'graveyard'); checkState(); checkState(); checkState();
    ok('…and only one while it waits', stackItems().length === 1, stackItems().length);
    await settle();

    // ---------- additional costs you may pay ----------
    let msgs = [];
    const spellMan = c => /Instant|Sorcery/.test(c.type) ? manual(c.text.split('\n').filter(l => !/^(Kicker|Gift) /.test(l)).join('\n').replace(new RegExp(c.name, 'g'), '~')) : '';      // what the spell says to do, without its keyword lines
    const sayYes = v => { msgs = []; yes = m => { msgs.push(m); return v; }; };
    for (const c of [pollen, confess, revival, hex, exhale, scorn, orator, burst, stomp, cloud, growth, embrace, seeker]) ok(`${c.name}: nothing is left to the players`, !unread(c) && !spellMan(c) && !trigMan(c), unread(c) + ' / ' + spellMan(c) + ' / ' + trigMan(c));

    start(); lib(0); a = give(beast, 0, 'graveyard'); b = give(beast, 0, 'graveyard'); l = P(0).life; h = hand(0); sayYes(true); many = [0, 1]; await cast(pollen, 0, 'G');
    ok('"You may collect evidence 8": asked', msgs.some(q => /collect evidence 8/.test(q)), msgs.join(' ## '));
    ok('…paid: the cards are exiled and "if evidence was collected" is true', where(a) === 'exile' && where(b) === 'exile' && P(0).life === l + 1 && hand(0) === h + 1, `${where(a)} ${where(b)} ${P(0).life - l} ${hand(0) - h}`);
    start(); lib(0); a = give(beast, 0, 'graveyard'); b = give(beast, 0, 'graveyard'); l = P(0).life; h = hand(0); sayYes(false); await cast(pollen, 0, 'G');
    ok('…declined: the spell still resolves, without the extra', where(a) === 'graveyard' && P(0).life === l + 1 && hand(0) === h, `${where(a)} ${P(0).life - l} ${hand(0) - h}`);
    start(); lib(0); a = give(bear, 0, 'graveyard'); l = P(0).life; h = hand(0); sayYes(true); await cast(pollen, 0, 'G');
    ok('…when it can\'t be paid, it is not asked', !msgs.some(q => /collect evidence/.test(q)) && P(0).life === l + 1 && hand(0) === h, `${msgs.join(' ## ')} ${P(0).life - l} ${hand(0) - h}`);

    start(); a = give(beast, 0, 'graveyard'); b = give(beast, 0, 'graveyard'); l = P(1).life; sayYes(true); many = [0, 1]; await cast(confess, 0, 'BC');
    ok('"If evidence was collected, instead each opponent loses 5 life": 5, not 6', P(1).life === l - 5, P(1).life - l);
    start(); a = give(beast, 0, 'graveyard'); b = give(beast, 0, 'graveyard'); l = P(1).life; sayYes(false); await cast(confess, 0, 'BC');
    ok('…not collected: 1', P(1).life === l - 1, P(1).life - l);

    start(); lib(0, 8); h = hand(0); sayYes(true); x = give(revival, 0); lf = await play(x, 'UUCCCCCCC');
    ok('"You may waterbend {6}" paid: "instead draw four cards"', hand(0) === h + 4 && lf === 0, `${hand(0) - h} left ${lf}`);
    start(); lib(0, 8); h = hand(0); sayYes(false); x = give(revival, 0); lf = await play(x, 'UUCCCCCCC');
    ok('…not paid: two cards, and the mana is kept', hand(0) === h + 2 && lf === 6, `${hand(0) - h} left ${lf}`);
    start(); lib(0, 8); h = hand(0); sayYes(true); x = give(revival, 0); lf = await play(x, 'UUCCC');
    ok('…too little mana: not asked', hand(0) === h + 2 && !msgs.some(q => /waterbend/.test(q)), `${hand(0) - h} ${msgs.join(' ## ')}`);

    start(); a = put(beast, 0); b = put(bear, 1); l = P(0).life; sayYes(true); want = [{ uid: b.uid }]; await cast(hex, 0, 'B');
    ok('"You may blight 1": a -1/-1 counter on your creature, and "if this spell\'s additional cost was paid"', ctr(a, '-1/-1') === 1 && where(b) === 'graveyard' && P(0).life === l + 2, `${ctr(a, '-1/-1')} ${where(b)} ${P(0).life - l}`);
    start(); a = put(beast, 0); b = put(bear, 1); l = P(0).life; sayYes(false); want = [{ uid: b.uid }]; await cast(hex, 0, 'B');
    ok('…declined', ctr(a, '-1/-1') === 0 && where(b) === 'graveyard' && P(0).life === l, `${ctr(a, '-1/-1')} ${where(b)} ${P(0).life - l}`);

    start(); a = put(dragon, 0); l = P(0).life; sayYes(true); await cast(exhale, 0, 'GC');
    ok('"You may behold a Dragon": one you control', P(0).life === l + 4 && where(a) === 'battlefield', P(0).life - l);
    start(); a = give(dragon, 0); l = P(0).life; sayYes(true); await cast(exhale, 0, 'GC');
    ok('…or one in your hand, which stays there', P(0).life === l + 4 && where(a) === 'hand', `${P(0).life - l} ${where(a)}`);
    start(); l = P(0).life; sayYes(true); await cast(exhale, 0, 'GC');
    ok('…with no Dragon it is not asked', P(0).life === l + 1 && !msgs.some(q => /behold/.test(q)), `${P(0).life - l} ${msgs.join(' ## ')}`);

    start(); lib(0); a = give(dragon, 0); h = hand(0); sayYes(true); await cast(scorn, 0, 'UU');
    ok('"You may reveal a Dragon card from your hand": revealed', hand(0) === h + 1 && where(a) === 'hand', `${hand(0) - h} ${where(a)}`);
    start(); lib(0); a = put(dragon, 0); h = hand(0); sayYes(true); await cast(scorn, 0, 'UU');
    ok('"…or controlled a Dragon as you cast this spell": no question needed', hand(0) === h + 1 && !msgs.some(q => /reveal/.test(q)), `${hand(0) - h} ${msgs.join(' ## ')}`);
    start(); lib(0); h = hand(0); sayYes(true); await cast(scorn, 0, 'UU');
    ok('…neither: no card', hand(0) === h, hand(0) - h);
    start(); lib(0); a = give(dragon, 0); h = hand(0); sayYes(true); x = await cast(orator, 0, 'WC');
    ok('a creature: "When this creature enters, if you revealed a Dragon card…, draw a card"', where(x) === 'battlefield' && hand(0) === h + 1, `${where(x)} ${hand(0) - h}`);
    start(); lib(0); h = hand(0); sayYes(true); x = await cast(orator, 0, 'WC');
    ok('…not revealed: no card', where(x) === 'battlefield' && hand(0) === h, `${where(x)} ${hand(0) - h}`);

    start(); l = P(1).life; sayYes(true); want = [{ p: 1 }]; await cast(burst, 0, 'RCCCC');
    ok('"If this spell was kicked, it deals 4 damage instead": 4, not 6', P(1).life === l - 4, P(1).life - l);
    start(); l = P(1).life; sayYes(false); want = [{ p: 1 }]; await cast(burst, 0, 'RCCCC');
    ok('…not kicked: 2', P(1).life === l - 2, P(1).life - l);
    start(); a = put(beast, 1); sayYes(true); want = [{ uid: a.uid }]; await cast(burst, 0, 'RCCCC');
    ok('…kicked at a creature: 4 damage kills a 4/4', where(a) === 'graveyard', where(a));
    start(); a = put(beast, 1); sayYes(true); want = [{ uid: a.uid }]; await cast(stomp, 0, 'BCC');
    ok('"If this spell was kicked, that creature gets -6/-6 until end of turn instead"', where(a) === 'graveyard', where(a));
    start(); a = put(beast, 1); sayYes(false); want = [{ uid: a.uid }]; await cast(stomp, 0, 'BCC');
    ok('…not kicked: -2/-2', where(a) === 'battlefield' && pt(a, 1).join('/') === '2/2', `${where(a)} ${pt(a, 1)}`);
    start(); for (k = 0; k < 4; k++) give(land, 1); sayYes(true); want = [{ p: 1 }]; await cast(cloud, 0, 'BCCCCC');
    ok('"If this spell was kicked, that player discards three cards instead": three, not four', hand(1) === 1, hand(1));
    start(); for (k = 0; k < 4; k++) give(land, 1); sayYes(false); want = [{ p: 1 }]; await cast(cloud, 0, 'BCCCCC');
    ok('…not kicked: one', hand(1) === 3, hand(1));
    start(); a = put(bear, 0); sayYes(true); want = [{ uid: a.uid }]; await cast(growth, 0, 'GCC');
    ok('"If this spell was kicked, instead that creature gets +4/+4 and gains trample"', pt(a, 0).join('/') === '6/6' && kws(a, 0).has('trample'), `${pt(a, 0)} ${[...kws(a, 0)]}`);
    start(); a = put(bear, 0); sayYes(false); want = [{ uid: a.uid }]; await cast(growth, 0, 'GCC');
    ok('…not kicked: +3/+3, no trample', pt(a, 0).join('/') === '5/5' && !kws(a, 0).has('trample'), `${pt(a, 0)} ${[...kws(a, 0)]}`);
    yes = true;

    start(); a = put(beast, 0); l = P(0).life; optPick = 0; x = give(embrace, 0); lf = await play(x, 'BCCCC'); optPick = 0;
    ok('"Blight 1 or pay {3}": blighting', ctr(a, '-1/-1') === 1 && P(0).life === l + 2 && lf === 3, `${ctr(a, '-1/-1')} ${P(0).life - l} left ${lf}`);
    start(); a = put(beast, 0); l = P(0).life; optPick = 1; x = give(embrace, 0); lf = await play(x, 'BCCCC'); optPick = 0;
    ok('…paying {3}', ctr(a, '-1/-1') === 0 && P(0).life === l + 2 && lf === 0, `${ctr(a, '-1/-1')} ${P(0).life - l} left ${lf}`);
    start(); a = give(elemental, 0); optPick = 0; x = give(seeker, 0); lf = await play(x, 'RCC'); optPick = 0;
    ok('"Behold an Elemental or pay {2}": beholding one in hand', where(x) === 'battlefield' && where(a) === 'hand' && lf === 2, `${where(x)} ${where(a)} left ${lf}`);
    start(); x = give(seeker, 0); lf = await play(x, 'RCC');
    ok('…with none: {2} more', where(x) === 'battlefield' && lf === 0, `${where(x)} left ${lf}`);
    start(); x = give(seeker, 0); lf = await play(x, 'R');
    ok('…with neither: it can\'t be cast', where(x) === 'hand', where(x));

    // ---------- a target that depends on what was paid ----------
    const tgAsked = () => asked.length;
    let picks = [];
    const pt0 = pickTarget; pickTarget = async (t, cands) => { picks.push(String(t)); return pt0(t, cands); };
    for (const c of [wear, asunder, smash, maw]) ok(`${c.name}: nothing is left to the players`, !unread(c) && !spellMan(c), unread(c) + ' / ' + spellMan(c));
    start(); a = put(relic, 1); b = put(bear, 1); sayYes(false); picks = []; want = [{ uid: a.uid }]; await cast(asunder, 0, 'GCBC');
    ok('"Exile target artifact. If this spell was kicked, exile target creature instead": not kicked — one target, the artifact', picks.length === 1 && /artifact/.test(picks[0]) && where(a) === 'exile' && where(b) === 'battlefield', `${picks.join(' ## ')} ${where(a)} ${where(b)}`);
    start(); a = put(relic, 1); b = put(bear, 1); sayYes(true); picks = []; want = [{ uid: b.uid }]; await cast(asunder, 0, 'GCBC');
    ok('…kicked — one target, the creature', picks.length === 1 && /creature/.test(picks[0]) && where(a) === 'battlefield' && where(b) === 'exile', `${picks.join(' ## ')} ${where(a)} ${where(b)}`);
    start(); b = put(bear, 1); sayYes(false); x = await cast(asunder, 0, 'GCBC');
    ok('…not kicked with no artifact around: it can\'t be cast', where(x) === 'hand' && where(b) === 'battlefield', `${where(x)} ${where(b)}`);
    start(); b = put(bear, 1); sayYes(true); want = [{ uid: b.uid }]; x = await cast(asunder, 0, 'GCBC');
    ok('…kicked with no artifact around: it can', where(x) === 'graveyard' && where(b) === 'exile', `${where(x)} ${where(b)}`);
    start(); a = put(relic, 1); b = put(relic, 1); sayYes(false); picks = []; want = [{ uid: a.uid }]; await cast(wear, 0, 'GCCC');
    ok('"Destroy target artifact. If this spell was kicked, instead destroy two target artifacts": not kicked — one', picks.length === 1 && where(a) === 'graveyard' && where(b) === 'battlefield', `${picks.length} ${where(a)} ${where(b)}`);
    start(); a = put(relic, 1); b = put(relic, 1); sayYes(true); picks = []; want = [{ uid: a.uid }, { uid: b.uid }]; await cast(wear, 0, 'GCCC');
    ok('…kicked — two', picks.length === 2 && where(a) === 'graveyard' && where(b) === 'graveyard', `${picks.length} ${where(a)} ${where(b)}`);
    start(); l = P(1).life; sayYes(false); picks = []; want = [{ p: 1 }]; x = await cast(smash, 0, 'RCCC');
    ok('"If this spell was kicked, destroy target artifact": not kicked — no artifact is needed', picks.length === 1 && P(1).life === l - 2 && where(x) === 'graveyard', `${picks.length} ${P(1).life - l} ${where(x)}`);
    start(); a = put(relic, 1); l = P(1).life; sayYes(true); picks = []; want = [{ p: 1 }, { uid: a.uid }]; x = await cast(smash, 0, 'RCCC');
    ok('…kicked — the artifact too', picks.length === 2 && P(1).life === l - 2 && where(a) === 'graveyard', `${picks.length} ${P(1).life - l} ${where(a)}`);
    start(); a = put(relic, 1); b = put(bear, 1); sayYes(false); picks = []; want = [{ uid: b.uid }]; await cast(maw, 0, 'U');
    ok('a gift: not promised — the creature', picks.length === 1 && where(b) === 'hand' && where(a) === 'battlefield' && !toks(1).length, `${picks.length} ${where(b)} ${where(a)} ${toks(1).length}`);
    start(); a = put(relic, 1); b = put(bear, 1); sayYes(true); picks = []; want = [{ uid: a.uid }]; await cast(maw, 0, 'U');
    ok('…promised — the artifact, and the opponent gets a Fish', picks.length === 1 && where(a) === 'hand' && where(b) === 'battlefield' && toks(1).length === 1, `${picks.length} ${where(b)} ${where(a)} ${toks(1).length}`);
    pickTarget = pt0; yes = true;
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
