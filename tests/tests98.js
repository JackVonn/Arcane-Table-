// Cards turned over until one of a kind shows up: reveal or exile until, that card, the rest;
// tokens with quoted abilities; and quoted abilities that name the card they come from
//   bash run.sh tests98.js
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
    const hunt = mk('Test Hunt', 'Sorcery', '{1}{U}', 'Reveal cards from the top of your library until you reveal an instant or sorcery card. Put that card into your hand and the rest on the bottom of your library in a random order.', '', 2);
    const twoLands = mk('Test Open Way', 'Sorcery', '{2}{G}', 'Reveal cards from the top of your library until you reveal two land cards. Put those land cards onto the battlefield tapped and the rest on the bottom of your library in a random order.', '', 3);
    const wild = mk('Test Wild Magic', 'Sorcery', '{2}{R}', 'Exile cards from the top of your library until you exile a nonland card. You may cast that card without paying its mana cost. Put the exiled cards not cast this way on the bottom of your library in a random order.', '', 3);
    const burn = mk('Test Erratic Burn', 'Instant', '{2}{R}', "Exile cards from the top of your library until you exile a nonland card. Test Erratic Burn deals damage to any target equal to that card's mana value.", '', 3);
    const call = mk('Test Call', 'Sorcery', '{3}{G}', "Reveal cards from the top of your library until you reveal a creature card. You may put that card onto the battlefield. If you don't, put it into your hand. Put the rest on the bottom of your library in a random order.", '', 4);
    const mayLand = mk('Test Scout', 'Creature — Scout', '{1}{G}', 'When this creature enters, you may reveal cards from the top of your library until you reveal a land card. If you do, put that card onto the battlefield and put all other cards revealed this way into your graveyard.', '1/1', 2);
    const old = mk('Test Old Form', 'Sorcery', '{1}{G}', 'Reveal cards from the top of your library until you reveal a creature card. Put that card onto the battlefield and the rest on the bottom of your library in a random order. You gain 2 life.', '', 2);
    const merc = mk('Test Tycoon', 'Sorcery', '{R}', 'Create a 1/1 red Mercenary creature token with "{T}: Target creature you control gets +1/+0 until end of turn. Activate only as a sorcery."', '', 1);
    const planet = mk('Test Explorer', 'Sorcery', '{G}', 'Create a tapped Planet land token named New Planet with "{T}: Add one mana of any color."', '', 1);
    const grove = mk('Test Grove Call', 'Sorcery', '{G}', 'Create a green Treefolk Warrior creature token with "This token\'s power and toughness are each equal to the number of Forests you control."', '', 1);
    const forest = mk('Forest', 'Basic Land — Forest', '', '{T}: Add {G}.');
    const tribbles = mk('Test Tribble Host', 'Creature — Alien', '{2}{W}', 'When this creature enters, create X 1/1 white Tribble creature tokens with "This token can\'t block," where X is this creature\'s power.', '3/3', 3);
    const rats = mk('Test Rat Pack', 'Sorcery', '{B}', 'Create two 1/1 black Rat creature tokens with "This token can\'t block." You gain 1 life.', '', 1);
    const sword = mk('Test Armory', 'Sorcery', '{W}', 'Create a colorless Equipment artifact token named Sword with "Equipped creature gets +1/+1" and equip {2}.', '', 1);
    const torch = mk('Test Torch', 'Artifact — Equipment', '{1}', 'Equipped creature has "{T}, Sacrifice Test Torch: Test Torch deals 2 damage to any target."\nEquip {1}', '', 1);
    const seeker = mk('Test Seeker', 'Artifact — Equipment', '{4}', 'Equipped creature gets +2/+1 and has "{T}, Unattach Test Seeker: Destroy target creature."\nEquip {5}', '', 4);
    const viper = mk('Test Viper', 'Creature — Snake', '{G}', 'Deathtouch, lifelink', '1/1', 1);
    const landform = mk('Test Awakening', 'Sorcery', '{2}{G}', 'Target land you control becomes a creature with haste and "This creature\'s power and toughness are each equal to the number of lands you control." It\'s still a land.', '', 3);
    const phoenix = mk('Test Phoenix', 'Creature — Phoenix', '{2}{R}{R}', 'Flying\nWhen this creature dies, create a 0/1 red Elemental creature token with "At the beginning of your upkeep, sacrifice this token and return target card named Test Phoenix from your graveyard to the battlefield. It gains haste until end of turn."', '4/3', 4);
    const kill = mk('Test Kill', 'Instant', '{B}', 'Destroy target creature.', '', 1);
    const mutation = mk('Test Mutation', 'Instant', '{2}{U}', "Choose target creature. Reveal cards from the top of your library until you reveal a nonland card. That creature gets +X/-X until end of turn, where X is that card's mana value. Put all cards revealed this way on the bottom of your library in any order.", '', 3);
    const summons = mk('Test Summons', 'Sorcery', '{3}{G}', 'Reveal the top four cards of your library. You may put a creature card from among them onto the battlefield. It gains "At the beginning of your end step, return this creature to its owner\'s hand." Then put the rest of the cards revealed this way on the bottom of your library in any order.', '', 4);
    const all = [land, bear, beast, relic, shock, hunt, twoLands, wild, burn, call, mayLand, old, merc, planet, grove, forest, tribbles, rats, sword, torch, seeker, viper, landform, phoenix, kill, mutation, summons];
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
    const said = re => G.log.some(e => re.test(e.msg));
    const tail = (n = 6) => G.log.slice(-n).map(e => e.msg).join(' | ');
    const drain = async () => { for (let i = 0; i < 8 && (stackItems().length || resolving); i++) { await settle(); await wait(40); } };
    const man = t => effectProgram(t).manual.join(' | ');
    const top = (p, ...cs) => cs.slice().reverse().map(c => give(c, p, 'library')).reverse();      // the first named ends on top
    const L = p => P(p).z.library, ops = t => effectProgram(t).steps.map(q => q.op).join(' ');
    let a, g, c1, c2, c3, c4, c5, n0;

    for (const c of [hunt, twoLands, wild, burn, call, old]) ok(`${c.name}: every sentence is understood`, !man(spellText(c).pre.join('\n')), man(spellText(c).pre.join('\n')));
    ok('Test Scout: the trigger is carried out in full', trigLines(mayLand).filter(isTrigLine).every(ln => trigWatched(ln) && !effectProgram(trigEffectOf(ln)).manual.length), trigLines(mayLand).filter(isTrigLine).map(ln => man(trigEffectOf(ln))).join(' ## '));
    ok('a kind of card the game cannot test leaves the whole search to the players, once', effectProgram('Reveal cards from the top of your library until you reveal a creature card with greater mana value. Put that card onto the battlefield and the rest on the bottom of your library in a random order.').manual.length === 2, man('Reveal cards from the top of your library until you reveal a creature card with greater mana value. Put that card onto the battlefield and the rest on the bottom of your library in a random order.'));

    // ---------- reveal until, into the hand ----------
    start(); n0 = L(0).length; [c1, c2, c3, c4] = top(0, bear, land, shock, beast); await cast(hunt, 0, 'UC'); await drain();
    ok('"…until you reveal an instant or sorcery card. Put that card into your hand…"', where(c3) === 'hand' && L(0)[0] === c4, `${where(c3)} ${L(0).indexOf(c4)} ${tail()}`);
    ok('…and the rest on the bottom', L(0).length === n0 + 3 && L(0).slice(-2).includes(c1) && L(0).slice(-2).includes(c2), `${L(0).length - n0} ${L(0).indexOf(c1)} ${L(0).indexOf(c2)}`);
    ok('…the cards turned over are named', said(/reveals Grizzly Bears, Wastes, Test Shock from the top/), tail());
    start(); n0 = L(0).length; h = hand(0); await cast(hunt, 0, 'UC'); await drain();
    ok('…with no such card the whole library is shown and nothing is taken', hand(0) === h && L(0).length === n0 && said(/no instant or sorcery card/), `${hand(0)} ${L(0).length} ${n0} ${tail(3).slice(-200)}`);

    // ---------- two of a kind ----------
    start(); [c1, c2, c3, c4, c5] = top(0, bear, land, beast, land, shock); await cast(twoLands, 0, 'GCC'); await drain();
    ok('"…until you reveal two land cards. Put those land cards onto the battlefield tapped…"', where(c2) === 'battlefield' && where(c4) === 'battlefield' && c2.tapped && c4.tapped, `${where(c2)} ${where(c4)} ${c2.tapped} ${tail()}`);
    ok('…the rest go on the bottom and the next card stays on top', L(0)[0] === c5 && L(0).slice(-2).includes(c1) && L(0).slice(-2).includes(c3), `${L(0).indexOf(c5)} ${L(0).indexOf(c1)} ${L(0).indexOf(c3)} ${L(0).length}`);

    // ---------- exile until, and cast it ----------
    start(); [c1, c2] = top(0, land, bear); optPick = 0; await cast(wild, 0, 'RCC'); await drain();
    ok('"Exile cards … until you exile a nonland card. You may cast that card without paying its mana cost."', where(c2) === 'battlefield', `${where(c2)} ${tail(8)}`);
    ok('…"Put the exiled cards not cast this way on the bottom of your library"', where(c1) === 'library' && L(0)[L(0).length - 1] === c1, `${where(c1)} ${L(0).indexOf(c1)} ${L(0).length}`);
    start(); [c1, c2] = top(0, land, bear); optPick = (t, o) => o.length - 1; await cast(wild, 0, 'RCC'); await drain(); optPick = 0;
    ok('…not cast: it goes to the bottom with the others', where(c2) === 'library' && where(c1) === 'library' && L(0).slice(-2).includes(c1) && L(0).slice(-2).includes(c2), `${where(c2)} ${where(c1)} ${tail()}`);

    // ---------- that card's mana value ----------
    start(); [c1, c2] = top(0, land, beast); want = [{ p: 1 }]; await cast(burn, 0, 'RCC'); await drain();
    ok('"…deals damage to any target equal to that card\'s mana value": the card found', P(1).life === 36 && where(c2) === 'exile' && where(c1) === 'exile', `${P(1).life} ${where(c2)} ${where(c1)} ${tail()}`);

    // ---------- you may put it onto the battlefield; if you don't, into your hand ----------
    start(); [c1, c2] = top(0, land, bear); yes = true; await cast(call, 0, 'GCCC'); await drain();
    ok('"You may put that card onto the battlefield.": yes', where(c2) === 'battlefield' && L(0)[L(0).length - 1] === c1, `${where(c2)} ${L(0).indexOf(c1)} ${tail()}`);
    start(); [c1, c2] = top(0, land, bear); yes = false; await cast(call, 0, 'GCCC'); await drain(); yes = true;
    ok('…"If you don\'t, put it into your hand."', where(c2) === 'hand' && L(0)[L(0).length - 1] === c1, `${where(c2)} ${L(0).indexOf(c1)} ${tail()}`);

    // ---------- you may reveal … if you do ----------
    start(); [c1, c2] = top(0, bear, land); yes = true; await cast(mayLand, 0, 'GC'); await drain();
    ok('"you may reveal cards … until you reveal a land card. If you do, put that card onto the battlefield and put all other cards revealed this way into your graveyard."', where(c2) === 'battlefield' && where(c1) === 'graveyard', `${where(c2)} ${where(c1)} ${tail()}`);
    start(); [c1, c2] = top(0, bear, land); yes = false; await cast(mayLand, 0, 'GC'); await drain(); yes = true;
    ok('…declined: nothing is turned over', where(c2) === 'library' && where(c1) === 'library' && L(0)[0] === c1, `${where(c2)} ${where(c1)} ${tail()}`);

    // ---------- the older whole form, and the sentence after it ----------
    ok('the plain wording is still one step, and what follows is read by itself', ops(spellText(old).pre.join('\n')) === 'revealUntil life', ops(spellText(old).pre.join('\n')));
    start(); [c1, c2] = top(0, land, bear); await cast(old, 0, 'GC'); await drain();
    ok('…it works: the creature enters, the rest go down, and you gain 2 life', where(c2) === 'battlefield' && L(0)[L(0).length - 1] === c1 && P(0).life === 42, `${where(c2)} ${L(0).indexOf(c1)} ${P(0).life} ${tail()}`);

    // ---------- tokens with quoted abilities ----------
    const toks = (p, re) => P(p).z.battlefield.filter(q => q.token && re.test(q.card.name + ' ' + q.card.type));
    for (const c of [merc, planet, grove, rats, sword]) ok(`${c.name}: every sentence is understood`, !man(spellText(c).pre.join('\n')), man(spellText(c).pre.join('\n')));
    ok('Test Tribble Host: the trigger is carried out in full', trigLines(tribbles).filter(isTrigLine).every(ln => trigWatched(ln) && !effectProgram(trigEffectOf(ln)).manual.length), trigLines(tribbles).filter(isTrigLine).map(ln => man(trigEffectOf(ln))).join(' ## '));
    start(); await cast(merc, 0, 'R'); await drain(); a = toks(0, /Mercenary/)[0];
    ok('a full stop inside a quoted ability does not cut the sentence: the token has the whole ability', !!a && abilitiesOf(a.card).length === 1 && /Activate only as a sorcery/.test(a.card.text), a ? a.card.text : tail());
    start(); await cast(planet, 0, 'G'); await drain(); a = toks(0, /New Planet/)[0];
    ok('a land token with a name and a mana ability', !!a && /\bLand\b/.test(a.card.type) && /Planet/.test(a.card.type) && a.tapped === true && manaAbilities(a.card).length === 1, a ? `${a.card.type} ${a.tapped} ${a.card.text} ${JSON.stringify(manaAbilities(a.card))}` : tail());
    if (a) { a.tapped = false; G.seq++; want = [{ p: 1 }]; await cast(shock, 0, ''); await drain(); }
    ok('…which pays for a red spell', !!a && a.tapped === true && P(1).life === 38, `${a && a.tapped} ${P(1).life} ${hand(0)} ${tail(4)}`);
    start(); put(forest, 0); put(forest, 0); await cast(grove, 0, 'G'); await drain(); a = toks(0, /Treefolk/)[0];
    ok('a token whose size is worked out: as big as the number of Forests you control', !!a && pt(a, 0).join('/') === '2/2', a ? `${pt(a, 0)} ${a.card.pt} ${a.card.text}` : tail());
    put(forest, 0); G.seq++; checkState();
    ok('…and it grows with them', !!a && pt(a, 0).join('/') === '3/3', a ? `${pt(a, 0)}` : '');
    start(); await cast(tribbles, 0, 'WCC'); await drain();
    ok('"…tokens with "This token can\'t block," where X is this creature\'s power": three of them', toks(0, /Tribble/).length === 3 && /can't block/.test(toks(0, /Tribble/)[0].card.text), `${toks(0, /Tribble/).length} ${tail()}`);
    start(); await cast(rats, 0, 'B'); await drain();
    ok('a quote that ends a sentence: the next sentence is read by itself', toks(0, /Rat/).length === 2 && P(0).life === 41, `${toks(0, /Rat/).length} ${P(0).life} ${tail()}`);
    start(); await cast(sword, 0, 'W'); await drain(); a = toks(0, /Sword/)[0];
    ok('an Equipment token with a name, an ability and equip', !!a && /Artifact — Equipment/.test(a.card.type) && /Equip \{2\}/.test(a.card.text) && /gets \+1\/\+1/.test(a.card.text), a ? `${a.card.type} :: ${a.card.text.replace(/\n/g, ' / ')}` : tail());

    // ---------- a quoted ability that names the card it comes from ----------
    const lands = p => P(p).z.battlefield.filter(q => /\bLand\b/.test(q.card.type)).length;
    start(); a = put(bear, 0); g = put(torch, 0, { att: a.uid }); G.seq++; checkState();
    ok('an ability handed out by an Equipment keeps the Equipment\'s name', /Sacrifice Test Torch: Test Torch deals 2 damage/.test(cardNow(a).text), cardNow(a).text);
    want = [{ p: 1 }]; await use(a, /Sacrifice Test Torch/, ''); await drain();
    ok('"{T}, Sacrifice Test Torch: …": the Equipment is sacrificed, not the creature that has the ability', where(g) === 'graveyard' && where(a) === 'battlefield' && a.tapped === true, `${where(g)} ${where(a)} ${a.tapped} ${tail()}`);
    ok('…"Test Torch deals 2 damage to any target."', P(1).life === 38 && said(/Test Torch: deals 2 damage/), `${P(1).life} ${tail()}`);
    start(); a = put(viper, 0); g = put(torch, 0, { att: a.uid }); c1 = put(beast, 1); G.seq++; checkState(); want = [c1]; await use(a, /Sacrifice Test Torch/, ''); await drain();
    ok('…the Equipment deals the damage: the creature\'s deathtouch and lifelink play no part', where(c1) === 'battlefield' && c1.dmg === 2 && P(0).life === 40, `${where(c1)} ${c1.dmg} ${P(0).life} ${tail()}`);
    start(); a = put(bear, 0); g = put(seeker, 0, { att: a.uid }); c1 = put(beast, 1); G.seq++; checkState();
    ok('…the Equipment\'s bonus is counted as before', pt(a, 0).join('/') === '4/3', `${pt(a, 0)}`);
    want = [c1]; await use(a, /Unattach Test Seeker/, ''); await drain();
    ok('"{T}, Unattach Test Seeker: Destroy target creature."', where(c1) === 'graveyard' && where(g) === 'battlefield' && g.att == null && pt(a, 0).join('/') === '2/2', `${where(c1)} ${where(g)} ${g.att} ${pt(a, 0)} ${tail()}`);
    ok('…with nothing of that name attached the cost can\'t be paid', !extraCostOK(abilitiesOf(cardNow(a)).length ? abilitiesOf(cardNow(a))[0].cost : parseAbilityCost('{T}, Unattach Test Seeker'), a, 0), JSON.stringify(parseAbilityCost('{T}, Unattach Test Seeker')));

    // ---------- power and toughness worked out by an ability it was given ----------
    start(); a = put(land, 0); put(land, 0); put(land, 0); want = [a]; await cast(landform, 0, 'GCC'); await drain();
    ok('"…becomes a creature with haste and "This creature\'s power and toughness are each equal to the number of lands you control."": it lives, as big as your lands', where(a) === 'battlefield' && isCreature(a) && pt(a, 0)[0] === lands(0) && pt(a, 0)[1] === lands(0) && lands(0) >= 3, `${where(a)} ${isCreature(a)} ${pt(a, 0)} ${lands(0)} ${tail()}`);

    // ---------- a token that speaks of the card that made it ----------
    start(); a = put(phoenix, 0); want = [a]; await cast(kill, 0, 'B'); await drain(); g = toks(0, /Elemental/)[0];
    ok('a token\'s ability names the card that made it, not the token', !!g && /return target card named Test Phoenix from your graveyard/.test(g.card.text) && /sacrifice ~ and/.test(g.card.text), g ? g.card.text : tail());

    // ---------- "that creature" stays the target while cards are turned over ----------
    start(); c1 = put(beast, 1); [c2, c3] = top(0, land, bear); want = [c1]; await cast(mutation, 0, 'UCC'); await drain();
    ok('"That creature gets +X/-X until end of turn, where X is that card\'s mana value."', pt(c1, 1).join('/') === '6/2' && L(0).slice(-2).includes(c2) && L(0).slice(-2).includes(c3), `${pt(c1, 1)} ${L(0).indexOf(c2)} ${L(0).indexOf(c3)} ${L(0).length} ${tail()}`);

    // ---------- "It gains "…"" after a card is put onto the battlefield from a pile ----------
    ok('Test Summons: every sentence is understood', !man(spellText(summons).pre.join('\n')), man(spellText(summons).pre.join('\n')));
    start(); [c1, c2] = top(0, land, bear, land, land); yes = true; optPick = 0; await cast(summons, 0, 'GCCC'); await drain();
    ok('"You may put a creature card from among them onto the battlefield. It gains "At the beginning of your end step, return this creature to its owner\'s hand.""', where(c2) === 'battlefield' && (c2.abP || []).some(t => /return this creature to its owner's hand/.test(t)), `${where(c2)} ${JSON.stringify(c2.abP)} ${tail()}`);
    ok('…and that ability is one the game carries out', where(c2) === 'battlefield' && trigLines(cardNow(c2)).filter(isTrigLine).every(ln => trigWatched(ln) && !effectProgram(trigEffectOf(ln)).manual.length), trigLines(cardNow(c2)).join(' ## '));
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
