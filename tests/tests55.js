// Keywords about how a card is cast: another cost from the hand (dash, blitz, warp, spectacle, impending), costs that may
// be added (buyback, entwine, replicate, casualty, multikicker, offspring, squad, bargain, gift, spree), casting from the
// graveyard (jump-start, retrace, escape), setting a card aside to cast later (foretell, plot, suspend, rebound), and
// cards that are cast as something happens to them (madness, miracle).
//   bash run.sh tests55.js
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const mk = (name, type, mana, text, pt, cmc) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: cmc || 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '' });
    const land = mk('Wastes', 'Basic Land', '', '{T}: Add {C}.');
    const bear = mk('Grizzly Bears', 'Creature — Bear', '{1}{G}', '', '2/2', 2);
    const relic = mk('Test Relic', 'Artifact', '{1}', '', '', 1);
    const bolt = mk('Test Bolt', 'Instant', '{R}', 'Test Bolt deals 3 damage to any target.', '', 1);
    const mindrot = mk('Test Rot', 'Sorcery', '{B}', 'Target player discards a card.', '', 1);
    const dasher = mk('Test Dasher', 'Creature — Goblin', '{3}{R}', 'Dash {1}{R} (You may cast this spell for its dash cost. If you do, it gains haste, and it\'s returned from the battlefield to its owner\'s hand at the beginning of the next end step.)', '3/3', 4);
    const blitzer = mk('Test Blitzer', 'Creature — Human Rogue', '{2}{R}', 'Blitz {R} (If you cast this spell for its blitz cost, it gains haste and "When this creature dies, draw a card." Sacrifice it at the beginning of the next end step.)', '2/2', 3);
    const warper = mk('Test Warper', 'Creature — Angel', '{3}{W}{W}', 'Flying\nWarp {1}{W} (You may cast this card from your hand for its warp cost. Exile this creature at the beginning of the next end step, then you may cast it from exile on a later turn.)', '4/5', 5);
    const spectre = mk('Test Spectacle', 'Creature — Devil', '{3}{B}', 'Spectacle {B} (You may cast this spell for its spectacle cost rather than its mana cost if an opponent lost life this turn.)', '3/3', 4);
    const overlord = mk('Test Overlord', 'Enchantment Creature — Avatar Horror', '{3}{G}{G}', 'Impending 2—{1}{G} (If you cast this spell for its impending cost, it enters with two time counters and isn\'t a creature until the last is removed. At the beginning of your end step, remove a time counter from it.)\nWhenever this permanent enters or attacks, you gain 2 life.', '6/5', 5);
    const buyer = mk('Test Buyback', 'Instant', '{1}{U}', 'Buyback {3} (You may pay an additional {3} as you cast this spell. If you do, put this card into your hand as it resolves.)\nDraw a card.', '', 2);
    const twine = mk('Test Entwine', 'Sorcery', '{1}{G}', 'Choose one —\n• You gain 4 life.\n• Draw a card.\nEntwine {2} (Choose both if you pay the entwine cost.)', '', 2);
    const repl = mk('Test Replicate', 'Instant', '{R}', 'Replicate {1} (When you cast this spell, copy it for each time you paid its replicate cost. You may choose new targets for the copies.)\nTest Replicate deals 1 damage to any target.', '', 1);
    const casual = mk('Test Casualty', 'Sorcery', '{1}{U}', 'Casualty 1 (As you cast this spell, you may sacrifice a creature with power 1 or greater. When you do, copy this spell.)\nDraw a card.', '', 2);
    const chalice = mk('Test Chalice', 'Artifact', '{0}', 'Multikicker {2} (You may pay an additional {2} any number of times as you cast this spell.)\nThis artifact enters with a charge counter on it for each time it was kicked.', '', 0);
    const wolfbriar = mk('Test Wolfbriar', 'Creature — Elemental', '{2}{G}{G}', 'Multikicker {G}\nWhen this creature enters, create a 2/2 green Wolf creature token for each time it was kicked.', '4/4', 4);
    const mage = mk('Test Offspring', 'Creature — Otter Wizard', '{1}{R}', 'Offspring {2} (You may pay an additional {2} as you cast this spell. If you do, when this creature enters, create a 1/1 token copy of it.)', '2/2', 2);
    const brigade = mk('Test Squad', 'Creature — Elf Soldier', '{2}{G}', 'Squad {1}{G} (As an additional cost to cast this spell, you may pay {1}{G} any number of times. When this creature enters, create that many tokens that are copies of it.)', '2/2', 3);
    const bargainer = mk('Test Bargain', 'Sorcery', '{1}{B}', 'Bargain (You may sacrifice an artifact, enchantment, or token as you cast this spell.)\nYou gain 2 life. If this spell was bargained, draw two cards.', '', 2);
    const gifter = mk('Test Gift', 'Instant', '{1}{W}', 'Gift a card (You may promise an opponent a gift as you cast this spell. If you do, they draw a card before its other effects.)\nYou gain 2 life. If the gift was promised, you gain 3 life.', '', 2);
    const spree = mk('Test Spree', 'Instant', '{R}', 'Spree (Choose one or more additional costs.)\n+ {1} — Test Spree deals 2 damage to any target.\n+ {2} — Draw a card.', '', 1);
    const jumper = mk('Test Jump', 'Instant', '{1}{U}', 'Draw two cards.\nJump-start (You may cast this card from your graveyard by discarding a card in addition to paying its other costs. Then exile this card.)', '', 2);
    const jab = mk('Test Jab', 'Sorcery', '{R}', 'Test Jab deals 1 damage to any target.\nRetrace (You may cast this card from your graveyard by discarding a land card in addition to paying its other costs.)', '', 1);
    const titan = mk('Test Escaper', 'Creature — Zombie Giant', '{1}{B}', 'Escape—{2}{B}, Exile two other cards from your graveyard. (You may cast this card from your graveyard for its escape cost.)\nThis creature escapes with two +1/+1 counters on it.', '2/2', 2);
    const fore = mk('Test Foretell', 'Sorcery', '{3}{U}', 'Draw two cards.\nForetell {U} (During your turn, you may pay {2} and exile this card from your hand face down. Cast it on a later turn for its foretell cost.)', '', 4);
    const plotter = mk('Test Plotter', 'Creature — Human Rogue', '{3}{R}', 'Plot {1}{R} (You may pay {1}{R} and exile this card from your hand. Cast it as a sorcery on a later turn without paying its mana cost. Plot only as a sorcery.)', '4/3', 4);
    const visions = mk('Test Visions', 'Sorcery', '', 'Suspend 2—{U} (Rather than cast this card from your hand, pay {U} and exile it with two time counters on it. At the beginning of your upkeep, remove a time counter. When the last is removed, you may cast it without paying its mana cost.)\nDraw three cards.', '', 0);
    const errant = mk('Test Errant', 'Creature — Human Knight', '{3}{R}', 'Suspend 1—{R}', '4/4', 4);
    const staggers = mk('Test Rebound', 'Sorcery', '{R}', 'Test Rebound deals 2 damage to any target.\nRebound (If you cast this spell from your hand, exile it as it resolves. At the beginning of your next upkeep, you may cast this card from exile without paying its mana cost.)', '', 1);
    const madman = mk('Test Madman', 'Creature — Vampire', '{2}{B}', 'Madness {B} (If you discard this card, discard it into exile. When you do, cast it for its madness cost or put it into your graveyard.)', '3/1', 3);
    const miracle = mk('Test Miracle', 'Sorcery', '{5}{W}', 'You gain 10 life.\nMiracle {W} (You may cast this card for its miracle cost when you draw it if it\'s the first card you drew this turn.)', '', 6);
    const grapeshot = mk('Test Grapeshot', 'Sorcery', '{1}{R}', 'Test Grapeshot deals 1 damage to any target.\nStorm', '', 2);
    const all = [land, bear, relic, bolt, mindrot, dasher, blitzer, warper, spectre, overlord, buyer, twine, repl, casual, chalice, wolfbriar, mage, brigade, bargainer, gifter, spree, jumper, jab, titan, fore, plotter, visions, errant, staggers, madman, miracle, grapeshot];
    Cards.add(all);
    showTab('play'); await wait(200);
    const P = i => G.players[i];
    const start = (n = 2) => {
      ACT = null;
      const seat = (name) => ({ name, bot: false, entries: [{ card: land, n: 60, cmdr: false }] });
      G = buildGame(['Ann', 'Bob', 'Cid'].slice(0, n).map(seat), 40, false);
      G.mull = {}; mullBusy = false; gateFor = 0; G.revealed = true; G.rules = true; G.active = 0; G.phase = 'main1';
      G.players.forEach(pl => { pl.z.hand.length = 0; });
      $('#autoUD').checked = true;
      render();
    };
    const put = (c, p = 0, o = {}) => { const y = inst(c, p); y.sick = false; Object.assign(y, o); P(p).z.battlefield.push(y); log('test: ' + c.name + ' is put down'); render(); return y; };
    const give = (c, p = 0, zone = 'hand') => { const y = inst(c, p); P(p).z[zone].push(y); log('test: card'); render(); return y; };
    const where = x => (findInst(x.uid) || {}).zone;
    const settle = async () => { for (let k = 0; k < 60 && (stackItems().length || resolving); k++) { if (!resolving) await resolveTop(); await wait(50); } };
    const mana = (p, s) => { const po = poolOf(P(p)); for (const ch of s) po[ch]++; };
    let want = [], yes = true, optPick = 0, toasts = [], text = '0';
    const toast0 = toast; toast = (m, t) => { toasts.push(String(m)); return toast0(m, t); };
    pickTarget = async (t, cands) => { const w = want.shift(); return cands.find(c => w && (w.p != null && c.k === 'player' ? c.p === w.p : c.uid === w.uid)) || cands[0]; };
    confirmBox = async (msg) => typeof yes === 'function' ? yes(String(msg)) : yes;
    pickOption = async (t, opts) => typeof optPick === 'function' ? optPick(String(t), opts) : optPick;
    pickMany = async (t, items, o) => items.slice(0, (o && o.need) || 1).map(i => i.uid);
    pickCards = async (t, items, o) => items.slice(0, (o && o.need) || 1).map(i => i.uid);
    pickPlayer = async (t, opts, d) => d != null ? d : opts[0];
    askText = async () => text;
    const POOL = 'WWWWUUUUBBBBRRRRGGGGCCCCCCCC';
    const hold = async (c, p = 0, pool = POOL) => { const x = give(c, p); P(p).pool = null; mana(p, pool); await playCard(findInst(x.uid)); await wait(60); return x; };
    const cast = async (c, p = 0, pool = POOL) => { const x = await hold(c, p, pool); await settle(); P(p).pool = null; return x; };
    const menu = async (x, a, pool = POOL) => { const f = findInst(x.uid); P(f.p).pool = null; mana(f.p, pool); await ctxExtraAct(a, f); await wait(60); await settle(); P(f.p).pool = null; };
    const said = re => G.log.some(e => re.test(e.msg));
    const turn = async () => { endTurn(); await settle(); await wait(40); };
    const toks = (p, re) => P(p).z.battlefield.filter(x => x.token && (!re || re.test(x.card.name)));
    const unread = c => unreadLines(c, trigLines(c)).map(u => u.text || u.line || u).join(' | ');
    const hand = p => P(p).z.hand.length;
    const lib = (p, n = 8) => { for (let i = 0; i < n; i++) give(land, p, 'library'); };
    const menuHas = (y, re) => { const items = []; ctxExtra(items, findInst(y.uid)); return items.some(i => re.test(String(i[0])) && i[1] !== 'x:none'); };
    const altCost = (t) => /which cost/.test(t) ? 1 : 0;       // take the other cost when asked which

    for (const c of [dasher, blitzer, warper, spectre, overlord, buyer, twine, repl, casual, chalice, wolfbriar, mage, brigade, bargainer, gifter, spree, jumper, jab, titan, fore, plotter, visions, errant, staggers, madman, miracle])
      ok(`${c.name}: nothing is left to the players`, !unread(c), unread(c));

    // ---------- another cost from the hand ----------
    start(); optPick = altCost; let x = await cast(dasher, 0, 'RRC');
    ok('Dash: cast for {1}{R}, it has haste', where(x) === 'battlefield' && kws(x, 0).has('haste') && said(/casts Test Dasher for \{1\}\{R\} \(dash\)/), where(x));
    await turn();
    ok("…and returns to its owner's hand at the beginning of the next end step", where(x) === 'hand', where(x));
    start(); optPick = 0; x = await cast(dasher, 0); await turn();
    ok('…cast for its mana cost it stays, without haste', where(x) === 'battlefield' && !kws(x, 0).has('haste'), where(x));
    start(); lib(0); optPick = altCost; x = await cast(blitzer, 0, 'R'); let h0 = hand(0);
    ok('Blitz: haste', where(x) === 'battlefield' && kws(x, 0).has('haste'), where(x));
    await turn();
    ok('…sacrificed at the beginning of the next end step, and its controller draws a card', where(x) === 'graveyard' && hand(0) === h0 + 1, `${where(x)} ${hand(0) - h0}`);
    start(); optPick = altCost; x = await cast(warper, 0, 'WW');
    ok('Warp: cast for {1}{W}', where(x) === 'battlefield', where(x));
    await turn();
    ok('…exiled at the beginning of the next end step', where(x) === 'exile' && !!x.warpX, where(x));
    await turn(); G.phase = 'main1'; optPick = 0;
    ok('…on a later turn it can be cast from exile', G.active === 0 && menuHas(x, /Cast it from exile/), String(G.active));
    await menu(x, 'x:warpcast'); await turn();
    ok('…for its mana cost, and then it stays', where(x) === 'battlefield', where(x));
    start(); optPick = altCost; toasts = []; x = await cast(spectre, 0, 'B');
    ok('Spectacle: no opponent lost life this turn, so only its mana cost is offered', where(x) === 'hand', where(x));
    start(); want = [{ p: 1 }]; optPick = 0; await cast(bolt, 0); optPick = altCost; x = await cast(spectre, 0, 'B');
    ok('…after an opponent lost life it can be cast for {B}', where(x) === 'battlefield', where(x));
    start(); optPick = altCost; x = await cast(overlord, 0, 'GG');
    ok("Impending: it enters with two time counters and isn't a creature", where(x) === 'battlefield' && x.counters.time === 2 && !isCreature(x), `${where(x)} ${JSON.stringify(x.counters)} ${isCreature(x)}`);
    ok('…its "enters" ability still happens', P(0).life === 42, P(0).life);
    await turn(); await turn();
    ok('…a counter comes off in each of your end steps', x.counters.time === 1 && !isCreature(x), JSON.stringify(x.counters));
    await turn(); await turn();
    ok('…and with the last one gone it is a creature', !x.counters.time && isCreature(x), `${JSON.stringify(x.counters)} ${isCreature(x)}`);
    optPick = 0;

    // ---------- costs that may be added ----------
    start(); lib(0); yes = true; x = await cast(buyer, 0);
    ok('Buyback paid: the card returns to its hand as it resolves', where(x) === 'hand' && said(/\+ buyback \{3\}/), where(x));
    start(); lib(0); yes = false; x = await cast(buyer, 0); yes = true;
    ok('…not paid: it goes to the graveyard', where(x) === 'graveyard', where(x));
    start(); lib(0); yes = true; h0 = hand(0); x = await cast(twine, 0);
    ok('Entwine paid: both modes happen', P(0).life === 44 && hand(0) === h0 + 1, `${P(0).life} ${hand(0) - h0}`);
    start(); lib(0); yes = false; h0 = hand(0); optPick = 0; x = await cast(twine, 0); yes = true;
    ok('…not paid: one mode', P(0).life === 44 && hand(0) === h0, `${P(0).life} ${hand(0) - h0}`);
    start(); yes = false; text = '2'; want = [{ p: 1 }]; x = await cast(repl, 0); yes = true; text = '0';
    ok('Replicate paid twice: the spell and two copies (1 + 1 + 1)', P(1).life === 37 && said(/replicate \{1\} ×2/), P(1).life);
    start(); yes = false; text = '0'; want = [{ p: 1 }]; x = await cast(repl, 0); yes = true;
    ok('…not paid: just the spell', P(1).life === 39, P(1).life);
    start(); lib(0); let b = put(bear); yes = m => !/new targets/.test(m); h0 = hand(0); x = await cast(casual, 0); yes = true;
    ok('Casualty: a creature is sacrificed and the spell is copied (two cards drawn)', where(b) === 'graveyard' && hand(0) === h0 + 2, `${where(b)} ${hand(0) - h0}`);
    start(); lib(0); h0 = hand(0); x = await cast(casual, 0);
    ok('…with no creature to sacrifice it is just cast', hand(0) === h0 + 1, hand(0) - h0);
    start(); text = '3'; x = await cast(chalice, 0); text = '0';
    ok('Multikicker three times: three charge counters', where(x) === 'battlefield' && x.counters.charge === 3 && said(/multikicker \{2\} ×3/), JSON.stringify(x.counters));
    start(); text = '0'; x = await cast(chalice, 0);
    ok('…not kicked: none', where(x) === 'battlefield' && !x.counters.charge, JSON.stringify(x.counters));
    start(); text = '2'; x = await cast(wolfbriar, 0); text = '0';
    ok('"…for each time it was kicked" in an enters ability: two Wolves', toks(0, /Wolf/).length === 2, toks(0).length);
    start(); yes = true; x = await cast(mage, 0);
    ok('Offspring paid: a 1/1 token copy', toks(0).length === 1 && pt(toks(0)[0], 0).join('/') === '1/1' && /Otter/.test(toks(0)[0].card.type), toks(0).map(t => t.card.name + ' ' + t.card.pt).join());
    start(); yes = false; x = await cast(mage, 0); yes = true;
    ok('…not paid: no token', toks(0).length === 0 && where(x) === 'battlefield', toks(0).length);
    start(); text = '2'; x = await cast(brigade, 0); text = '0';
    ok('Squad paid twice: two token copies', toks(0, /Test Squad/).length === 2 && pt(toks(0)[0], 0).join('/') === '2/2', toks(0).length);
    start(); lib(0); b = put(relic); yes = true; h0 = hand(0); x = await cast(bargainer, 0);
    ok('Bargain: an artifact is sacrificed, and "if this spell was bargained" is true', where(b) === 'graveyard' && P(0).life === 42 && hand(0) === h0 + 2, `${where(b)} ${P(0).life} ${hand(0) - h0}`);
    start(); lib(0); h0 = hand(0); x = await cast(bargainer, 0);
    ok('…nothing to sacrifice: not bargained', P(0).life === 42 && hand(0) === h0, `${P(0).life} ${hand(0) - h0}`);
    start(); lib(1); yes = true; h0 = hand(1); x = await cast(gifter, 0);
    ok('Gift a card promised: the opponent draws, and "if the gift was promised" is true', hand(1) === h0 + 1 && P(0).life === 45, `${hand(1) - h0} ${P(0).life}`);
    start(); lib(1); yes = false; h0 = hand(1); x = await cast(gifter, 0); yes = true;
    ok('…not promised', hand(1) === h0 && P(0).life === 42, `${hand(1) - h0} ${P(0).life}`);
    start(); lib(0); optPick = 0; want = [{ p: 1 }]; h0 = hand(0); x = await cast(spree, 0, 'RCCC');
    ok('Spree with both modes: {R} + {1} + {2}, both happen', P(1).life === 38 && hand(0) === h0 + 1 && !poolOf(P(0)).C, `${P(1).life} ${hand(0) - h0}`);
    start(); lib(0); let nth = 0; optPick = (t) => /choose a mode/.test(t) ? (nth++ ? null : 1) : 0; h0 = hand(0); x = await cast(spree, 0, 'RCC'); optPick = 0;
    ok('…only the second mode: {R} + {2}', P(1).life === 40 && hand(0) === h0 + 1, `${P(1).life} ${hand(0) - h0}`);

    // ---------- from the graveyard ----------
    start(); lib(0); x = give(jumper, 0, 'graveyard'); b = give(bear, 0); h0 = hand(0);
    ok('Jump-start is offered in the graveyard', menuHas(x, /jump-start/i));
    await menu(x, 'x:js');
    ok('…cast for its mana cost and a discarded card; then it is exiled', where(x) === 'exile' && where(b) === 'graveyard' && hand(0) === h0 - 1 + 2, `${where(x)} ${where(b)} ${hand(0) - h0}`);
    start(); x = give(jumper, 0, 'graveyard'); toasts = []; await menu(x, 'x:js');
    ok('…with no card to discard it cannot be cast', where(x) === 'graveyard', where(x));
    start(); x = give(jab, 0, 'graveyard'); b = give(land, 0); want = [{ p: 1 }]; await menu(x, 'x:rt');
    ok('Retrace: a land card is discarded; afterwards the card is back in the graveyard', P(1).life === 39 && where(b) === 'graveyard' && where(x) === 'graveyard', `${P(1).life} ${where(b)} ${where(x)}`);
    start(); x = give(jab, 0, 'graveyard'); b = give(bear, 0); await menu(x, 'x:rt');
    ok('…a card that is not a land does not pay for it', P(1).life === 40 && where(b) === 'hand', `${P(1).life} ${where(b)}`);
    start(); x = give(titan, 0, 'graveyard'); let g1 = give(bear, 0, 'graveyard'), g2 = give(bolt, 0, 'graveyard'); await menu(x, 'x:esc');
    ok('Escape: two other cards are exiled from the graveyard, and it enters with two +1/+1 counters', where(x) === 'battlefield' && where(g1) === 'exile' && where(g2) === 'exile' && x.counters['+1/+1'] === 2, `${where(x)} ${where(g1)} ${JSON.stringify(x.counters)}`);
    start(); x = give(titan, 0, 'graveyard'); g1 = give(bear, 0, 'graveyard'); await menu(x, 'x:esc');
    ok('…with too few other cards it stays', where(x) === 'graveyard' && where(g1) === 'graveyard', where(x));
    start(); x = await cast(titan, 0);
    ok('…cast from the hand it has no counters', where(x) === 'battlefield' && !x.counters['+1/+1'], JSON.stringify(x.counters));

    // ---------- set aside, cast later ----------
    start(); lib(0); x = give(fore, 0); await menu(x, 'x:foretell', 'CC');
    ok('Foretell: {2} is paid and the card is exiled', where(x) === 'exile' && !!x.foretold && !poolOf(P(0)).C, where(x));
    ok("…it can't be cast the turn it was foretold", !menuHas(x, /foretell cost/));
    await turn(); await turn(); G.phase = 'main1'; h0 = hand(0);
    ok('…on a later turn it can', menuHas(x, /foretell cost/));
    await menu(x, 'x:forecast', 'U');
    ok('…for its foretell cost {U}', where(x) === 'graveyard' && hand(0) === h0 + 2, `${where(x)} ${hand(0) - h0}`);
    start(); G.active = 1; x = give(fore, 0); toasts = []; await menu(x, 'x:foretell', 'CC'); G.active = 0;
    ok("…a card can't be foretold in another player's turn", where(x) === 'hand', where(x));
    start(); x = give(plotter, 0); await menu(x, 'x:plot', 'RC');
    ok('Plot: the plot cost is paid and the card is exiled', where(x) === 'exile' && !!x.plotted, where(x));
    await turn(); await turn(); G.phase = 'main1';
    await menu(x, 'x:plotcast', '');
    ok('…on a later turn it is cast without paying its mana cost', where(x) === 'battlefield', where(x));
    start(); lib(0); x = give(visions, 0); await menu(x, 'x:suspend', 'U');
    ok('Suspend: exiled with two time counters', where(x) === 'exile' && x.counters.time === 2, `${where(x)} ${JSON.stringify(x.counters)}`);
    await turn(); await turn();
    ok('…one comes off in its owner\'s upkeep', where(x) === 'exile' && x.counters.time === 1, `${where(x)} ${JSON.stringify(x.counters)}`);
    h0 = hand(0); await turn(); await turn(); await settle();
    ok('…when the last is removed it is cast without paying its mana cost', where(x) === 'graveyard' && hand(0) >= h0 + 3, `${where(x)} ${hand(0) - h0}`);
    start(); x = give(errant, 0); await menu(x, 'x:suspend', 'R'); await turn(); await turn(); await settle();
    ok('…a suspended creature comes in with haste', where(x) === 'battlefield' && kws(x, 0).has('haste'), where(x));
    start(); want = [{ p: 1 }]; x = await cast(staggers, 0);
    ok('Rebound: cast from the hand, it is exiled as it resolves', where(x) === 'exile' && P(1).life === 38, `${where(x)} ${P(1).life}`);
    await turn(); want = [{ p: 1 }]; yes = true; await turn(); await settle();
    ok("…and cast again in its owner's next upkeep, then put into the graveyard", where(x) === 'graveyard' && P(1).life === 36, `${where(x)} ${P(1).life}`);
    start(); x = give(staggers, 0, 'graveyard'); x.fbT = turnKey(); want = [{ p: 1 }]; await menu(x, 'x:fbt');
    ok('…cast from somewhere else it does not rebound', where(x) === 'exile' && x.rebound == null && P(1).life === 38, `${where(x)} ${P(1).life}`);

    // ---------- cast as something happens ----------
    start(); x = give(madman, 0); yes = true; mana(0, 'B'); want = [{ p: 0 }]; { const r = give(mindrot, 0); mana(0, 'B'); optPick = (t, opts) => Math.max(0, opts.findIndex(o => /Madman/.test(o))); await playCard(findInst(r.uid)); await wait(60); await settle(); optPick = 0; }
    ok('Madness: discarded, it is cast for its madness cost', where(x) === 'battlefield' && said(/\(madness\)/), where(x));
    start(); x = give(madman, 0); yes = m => !/Madness/.test(m); want = [{ p: 0 }]; { const r = give(mindrot, 0); mana(0, 'BB'); optPick = (t, opts) => Math.max(0, opts.findIndex(o => /Madman/.test(o))); await playCard(findInst(r.uid)); await wait(60); await settle(); optPick = 0; } yes = true;
    ok('…declined: it goes to the graveyard', where(x) === 'graveyard', where(x));
    start(); x = give(madman, 0); P(0).pool = null; want = [{ p: 0 }]; { const r = give(mindrot, 0); mana(0, 'B'); await playCard(findInst(r.uid)); await wait(60); await settle(); }
    ok("…when its cost can't be paid it goes to the graveyard", where(x) === 'graveyard', where(x));
    start(); x = give(miracle, 0, 'library'); P(0).z.library.unshift(P(0).z.library.pop()); mana(0, 'W'); yes = true; draw(0, 1); await wait(60); await settle();
    ok('Miracle: the first card drawn in a turn is cast for its miracle cost', where(x) === 'graveyard' && P(0).life === 50, `${where(x)} ${P(0).life}`);
    start(); lib(0, 2); draw(0, 1); x = give(miracle, 0, 'library'); P(0).z.library.unshift(P(0).z.library.pop()); mana(0, 'W'); draw(0, 1); await wait(60); await settle();
    ok('…the second card drawn is not', where(x) === 'hand' && P(0).life === 40, `${where(x)} ${P(0).life}`);

    // ---------- ninjutsu, hideaway, firebending ----------
    const ninja = mk('Test Ninja', 'Creature — Human Ninja', '{3}{U}', 'Ninjutsu {1}{U} ({1}{U}, Return an unblocked attacker you control to hand: Put this card onto the battlefield from your hand tapped and attacking.)\nWhenever this creature deals combat damage to a player, draw a card.', '2/2', 4);
    const rigging = mk('Test Rigging', 'Enchantment', '{G}', 'Hideaway 3 (When this enchantment enters, look at the top three cards of your library, exile one face down, then put the rest on the bottom in a random order.)\n{1}: You may play the exiled card without paying its mana cost if you control a creature with power 4 or greater.', '', 1);
    const bender = mk('Test Bender', 'Creature — Human Soldier', '{1}{R}', 'Firebending 2 (Whenever this creature attacks, add {R}{R}. This mana lasts until end of combat.)', '2/2', 2);
    const big = mk('Test Big', 'Creature — Beast', '{3}{G}', '', '4/4', 4);
    Cards.add([ninja, rigging, bender, big]);
    for (const c of [ninja, rigging, bender]) ok(`${c.name}: nothing is left to the players`, !unread(c), unread(c));
    const attack = async (y, def = 1) => { G.phase = 'attack'; await toggleAttack(y, findInst(y.uid).p, def); };
    start(); lib(0); b = put(bear); x = give(ninja, 0); await attack(b); nextPhase(); await settle();
    ok('Ninjutsu is offered from the hand', abilitiesOf(ninja).some(a => a.kind === 'ninjutsu' && a.zone === 'hand'));
    P(0).pool = null; mana(0, 'UC'); h0 = hand(0); await activate(findInst(x.uid), abilitiesOf(ninja).find(a => a.kind === 'ninjutsu')); await wait(60);
    ok('Ninjutsu: the unblocked attacker returns to the hand, the Ninja comes in tapped and attacking', where(b) === 'hand' && where(x) === 'battlefield' && x.tapped && x.atkP === 1, `${where(b)} ${where(x)} ${x.tapped} ${x.atkP}`);
    nextPhase(); await settle();
    ok('…it deals its combat damage, and its ability happens', P(1).life === 38 && hand(0) === h0 + 1, `${P(1).life} ${hand(0) - h0}`);
    start(); b = put(bear); x = give(ninja, 0); toasts = []; P(0).pool = null; mana(0, 'UC'); await activate(findInst(x.uid), abilitiesOf(ninja).find(a => a.kind === 'ninjutsu'));
    ok('…outside the declare blockers step it cannot be used', where(x) === 'hand' && where(b) === 'battlefield', where(x));
    start(); lib(0, 4); const hid = give(big, 0, 'library'); P(0).z.library.unshift(P(0).z.library.pop()); optPick = 0; const L0 = P(0).z.library.length; x = await cast(rigging, 0);
    ok('Hideaway: one of the top three cards is exiled under it, the rest go to the bottom', where(hid) === 'exile' && hid.hidBy === x.uid && P(0).z.library.length === L0 - 1 && P(0).z.library[0].uid !== hid.uid, `${where(hid)} ${hid.hidBy} ${P(0).z.library.length} ${L0}`);
    P(0).pool = null; mana(0, 'C'); yes = true; await activate(findInst(x.uid), abilitiesOf(rigging).find(a => a.zone === 'battlefield')); await wait(60); await settle();
    ok('…"if you control a creature with power 4 or greater" is not true: the card stays hidden', where(hid) === 'exile', where(hid));
    put(big); P(0).pool = null; mana(0, 'C'); await activate(findInst(x.uid), abilitiesOf(rigging).find(a => a.zone === 'battlefield')); await wait(60); await settle();
    ok('…when it is true, the hidden card is played without paying its mana cost', where(hid) === 'battlefield', where(hid));
    start(); x = put(bender); P(0).pool = null; await attack(x); nextPhase(); await settle();
    ok('Firebending 2: attacking adds {R}{R}', poolOf(P(0)).R === 2, JSON.stringify(poolOf(P(0))));

    // ---------- storm's own line is not read again as the spell resolves ----------
    start(); yes = false; want = [{ p: 1 }]; await cast(grapeshot, 0); yes = true;
    ok('Storm: nothing is "left to do by hand" when the spell resolves', P(1).life === 39 && !said(/do this part by hand/i), P(1).life);
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
