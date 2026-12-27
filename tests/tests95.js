// The top card of the library alone: looked at or revealed, asked about ("if it's a land card"), put somewhere,
// and the cards looked at together: mana value X or less, tapped and attacking, one back on top
//   bash run.sh tests95.js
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
    const delver = mk('Test Delver', 'Creature — Human Wizard', '{U}', 'When this creature enters, look at the top card of your library. You may reveal that card. If an instant or sorcery card is revealed this way, put a +1/+1 counter on this creature.', '1/1', 1);
    const kin = mk('Test Kin', 'Creature — Elf Druid', '{G}', 'Kinship — When this creature enters, you may look at the top card of your library. If it shares a creature type with this creature, you may reveal it. If you do, you gain 4 life.', '1/1', 1);
    const elf = mk('Test Elf', 'Creature — Elf Warrior', '{G}', '', '1/1', 1);
    const scout = mk('Test Scout', 'Creature — Human Scout', '{1}{G}', "When this creature enters, look at the top card of your library. You may put it onto the battlefield if it's a creature card. If you don't, put it into your hand.", '1/1', 2);
    const quest = mk('Test Quest', 'Enchantment', '{G}', "When this enchantment enters, look at the top card of your library. If it's a creature card, you may reveal it and put a quest counter on this enchantment.", '', 1);
    const gift = mk('Test Gift', 'Sorcery', '{2}{G}', "Reveal the top card of your library. If it's a creature card, you draw cards equal to its power and you gain life equal to its toughness.", '', 3);
    const blast = mk('Test Blast', 'Sorcery', '{2}{R}', "Reveal the top card of your library. Test Blast deals damage equal to that card's mana value to any target.", '', 3);
    const call = mk('Test Call', 'Sorcery', '{X}{G}', 'Look at the top X cards of your library. You may put a creature card with mana value X or less from among them onto the battlefield. Put the rest on the bottom of your library in a random order.', '', 1);
    const raider = mk('Test Raider', 'Creature — Human Warrior', '{3}{R}', 'Whenever this creature attacks, look at the top six cards of your library. You may put a creature card from among them onto the battlefield tapped and attacking. Put the rest on the bottom of your library in a random order.', '3/3', 4);
    const sift = mk('Test Sift', 'Sorcery', '{1}{B}', 'Look at the top three cards of your library. You may put one of those cards back on top of your library. Put the rest into your graveyard.', '', 2);
    const ramp = mk('Test Ramp', 'Sorcery', '{G}', 'Reveal the top card of your library. If a land card is revealed this way, put it onto the battlefield tapped.', '', 1);
    const seek = mk('Test Seek', 'Sorcery', '{1}{G}', "Reveal the top five cards of your library. Put a land card from among them into your hand and the rest on the bottom of your library in a random order. If you didn't put a card into your hand this way, draw a card.", '', 2);
    const peek = mk('Test Peek', 'Sorcery', '{U}', 'Look at the top card of your library. You may exile that card.', '', 1);
    const gamble = mk('Test Gamble', 'Sorcery', '{3}{R}', 'Look at the top card of your library. You may cast that card without paying its mana cost.', '', 4);
    const striker = mk('Test Striker', 'Creature — Human Soldier', '{1}{R}', "Whenever this creature deals combat damage to a player, reveal the top card of your library. If it's a land card, this creature deals 2 damage to that player.", '2/2', 2);
    const dance = mk('Test Dance', 'Sorcery', '{U}', 'Reveal the top card of your library. Do a little dance with it.', '', 1);
    const both = mk('Test Both', 'Creature — Human Cleric', '{1}{W}', 'When this creature enters, you may put a +1/+1 counter on this creature and draw a card.', '1/1', 2);
    const zap = mk('Test Zap', 'Instant', '{R}', 'Test Zap deals 1 damage to any target.', '', 1);
    const big = mk('Test Big', 'Creature — Giant', '{3}{G}{G}', '', '5/4', 5);
    const all = [land, bear, beast, relic, shock, delver, kin, elf, scout, quest, gift, blast, call, raider, sift, ramp, seek, peek, gamble, striker, dance, both, zap, big];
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
    const top = (p, ...cs) => cs.slice().reverse().map(c => give(c, p, 'library')).reverse();      // the first card named ends up on top
    const man = t => effectProgram(t).manual.join(' | '), ops = t => effectProgram(t).steps.map(st => st.op).join(' ');
    const onTop = (p, x) => P(p).z.library[0] === x;
    let a, t, g, n0, c1, c2, c3;

    for (const c of [delver, kin, scout, quest, striker, both]) ok(`${c.name}: the trigger is carried out in full`, trigLines(c).filter(isTrigLine).every(ln => trigWatched(ln) && !effectProgram(trigEffectOf(ln)).manual.length), trigLines(c).filter(isTrigLine).map(ln => effectProgram(trigEffectOf(ln)).manual.join(' ; ')).join(' ## '));
    for (const c of [gift, blast, call, sift, ramp, seek, peek, gamble]) ok(`${c.name}: every sentence is understood`, !man(spellText(c).pre.join('\n')), man(spellText(c).pre.join('\n')));

    // ---------- "You may reveal that card. If an instant or sorcery card is revealed this way, …" ----------
    start(); lib(0, 4); [t] = top(0, zap); yes = true; a = await cast(delver, 0, 'U'); await drain();
    ok('the top card is an instant and is revealed: the condition is true', (a.counters['+1/+1'] || 0) === 1 && onTop(0, t) && said(/reveals Test Zap/), `${JSON.stringify(a.counters)} ${onTop(0, t)} ${tail()}`);
    start(); lib(0, 4); [t] = top(0, zap); yes = false; a = await cast(delver, 0, 'U'); await drain(); yes = true;
    ok('…the player chooses not to reveal it: nothing was revealed, so nothing happens', !(a.counters['+1/+1'] > 0) && onTop(0, t) && !said(/reveals Test Zap/), `${JSON.stringify(a.counters)} ${tail()}`);
    start(); lib(0, 4); [t] = top(0, land); a = await cast(delver, 0, 'U'); await drain();
    ok('…a land is revealed: not an instant or sorcery', !(a.counters['+1/+1'] > 0) && onTop(0, t), `${JSON.stringify(a.counters)} ${tail()}`);

    // ---------- kinship ----------
    start(); lib(0, 4); [t] = top(0, elf); l = P(0).life; a = await cast(kin, 0, 'G'); await drain();
    ok('kinship: the top card shares a creature type and is revealed — the effect happens', P(0).life === l + 4 && onTop(0, t) && said(/reveals Test Elf/), `${P(0).life - l} ${tail()}`);
    start(); lib(0, 4); [t] = top(0, bear); l = P(0).life; a = await cast(kin, 0, 'G'); await drain();
    ok('…it shares no creature type: nothing', P(0).life === l && !said(/reveals Grizzly Bears/), `${P(0).life - l} ${tail()}`);
    start(); lib(0, 4); [t] = top(0, elf); l = P(0).life; yes = false; a = await cast(kin, 0, 'G'); await drain(); yes = true;
    ok('…the player keeps it hidden: nothing', P(0).life === l && !said(/reveals Test Elf/), `${P(0).life - l} ${tail()}`);

    // ---------- "You may put it onto the battlefield if it's a creature card. If you don't, put it into your hand." ----------
    start(); lib(0, 4); [t] = top(0, bear); a = await cast(scout, 0, 'GC'); await drain();
    ok('a creature card on top, taken: it is put onto the battlefield', where(t) === 'battlefield', `${where(t)} ${tail()}`);
    start(); lib(0, 4); [t] = top(0, bear); yes = false; a = await cast(scout, 0, 'GC'); await drain(); yes = true;
    ok('…declined: it goes to the hand', where(t) === 'hand', `${where(t)} ${tail()}`);
    start(); lib(0, 4); [t] = top(0, land); a = await cast(scout, 0, 'GC'); await drain();
    ok('…not a creature card: it goes to the hand', where(t) === 'hand', `${where(t)} ${tail()}`);

    // ---------- "you may reveal it and put a quest counter on this enchantment": one choice ----------
    start(); lib(0, 4); top(0, bear); a = await cast(quest, 0, 'G'); await drain();
    ok('a creature card, revealed: a quest counter', (a.counters.quest || 0) === 1, `${JSON.stringify(a.counters)} ${tail()}`);
    start(); lib(0, 4); top(0, bear); yes = false; a = await cast(quest, 0, 'G'); await drain(); yes = true;
    ok('…not revealed: no counter either', !(a.counters.quest > 0), `${JSON.stringify(a.counters)} ${tail()}`);
    start(); lib(0, 4); top(0, land); a = await cast(quest, 0, 'G'); await drain();
    ok('…a land: no counter', !(a.counters.quest > 0), `${JSON.stringify(a.counters)} ${tail()}`);
    start(); lib(0, 4); h = hand(0); a = await cast(both, 0, 'WC'); await drain();
    ok('"you may A and B", taken: both happen', (a.counters['+1/+1'] || 0) === 1 && hand(0) === h + 1, `${JSON.stringify(a.counters)} ${hand(0) - h} ${tail()}`);
    start(); lib(0, 4); h = hand(0); yes = false; a = await cast(both, 0, 'WC'); await drain(); yes = true;
    ok('…declined: neither happens', !(a.counters['+1/+1'] > 0) && hand(0) === h, `${JSON.stringify(a.counters)} ${hand(0) - h} ${tail()}`);

    // ---------- amounts taken from the card ----------
    start(); lib(0, 8); [t] = top(0, big); h = hand(0); l = P(0).life; await cast(gift, 0, 'GCC'); await drain();
    ok('"draw cards equal to its power and gain life equal to its toughness": the revealed creature card', hand(0) === h + 5 && P(0).life === l + 4, `${hand(0) - h} ${P(0).life - l} ${tail()}`);
    start(); lib(0, 8); [t] = top(0, land); h = hand(0); l = P(0).life; await cast(gift, 0, 'GCC'); await drain();
    ok('…a land: nothing', hand(0) === h && P(0).life === l, `${hand(0) - h} ${P(0).life - l} ${tail()}`);
    start(); lib(0, 4); [t] = top(0, big); want = [{ p: 1 }]; await cast(blast, 0, 'RCC'); await drain();
    ok('"damage equal to that card\'s mana value": 5 for a card that costs five', P(1).life === 35 && onTop(0, t), `${P(1).life} ${tail()}`);

    // ---------- several cards ----------
    start(); lib(0, 4); [c1, c2, c3] = top(0, big, bear, land); text = '3'; optPick = 0; await cast(call, 0, 'GCCC'); await drain(); text = '0';
    ok('"a creature card with mana value X or less from among them", X = 3: the Bears, not the five-drop', where(c2) === 'battlefield' && where(c1) === 'library' && P(0).z.library.indexOf(c1) >= 4 && asked.some(q => /Grizzly Bears/.test(q) && !/data-prev="[^"]*">Test Big/.test(q.split(' :: ')[1] || '')), `${where(c2)} ${where(c1)} ${P(0).z.library.indexOf(c1)} ${asked.slice(-1)}`);
    start(3); lib(0, 4); [c1, c2] = top(0, bear, land); a = put(raider, 0); G.phase = 'attack'; optPick = 0; await toggleAttack(a, 0, 2); await combat(); await drain();
    ok('"onto the battlefield tapped and attacking": it attacks the player the source attacks', where(c1) === 'battlefield' && c1.tapped && P(2).life === 35 && P(1).life === 40 && said(/Grizzly Bears deals 2 combat damage to Cid/), `${where(c1)} ${c1.tapped} ${P(1).life} ${P(2).life} ${tail(8)}`);
    start(); lib(0, 4); [c1, c2, c3] = top(0, big, bear, land); optPick = 1; await cast(sift, 0, 'BC'); await drain(); optPick = 0;
    ok('"You may put one of those cards back on top. Put the rest into your graveyard."', onTop(0, c2) && where(c1) === 'graveyard' && where(c3) === 'graveyard', `${onTop(0, c2)} ${where(c1)} ${where(c3)} ${tail()}`);
    start(); lib(0, 4); [t] = top(0, land); await cast(ramp, 0, 'G'); await drain();
    ok('"If a land card is revealed this way, put it onto the battlefield tapped."', where(t) === 'battlefield' && t.tapped, `${where(t)} ${t.tapped} ${tail()}`);
    start(); lib(0, 4); [t] = top(0, bear); await cast(ramp, 0, 'G'); await drain();
    ok('…not a land: it stays on top', onTop(0, t), `${where(t)} ${tail()}`);
    start(); lib(0, 2); top(0, bear, bear, bear, big, elf); g = give(land, 0, 'library'); P(0).z.library.splice(P(0).z.library.indexOf(g), 1); P(0).z.library.splice(5, 0, g); h = hand(0); await cast(seek, 0, 'GC'); await drain();
    ok('"If you didn\'t put a card into your hand this way, draw a card.": no land among the five', hand(0) === h + 1 && where(g) === 'hand', `${hand(0) - h} ${where(g)} ${tail()}`);
    start(); lib(0, 2); [c1, c2] = top(0, bear, land, bear, big, elf); h = hand(0); await cast(seek, 0, 'GC'); await drain();
    ok('…a land among them: it is taken and no card is drawn', hand(0) === h + 1 && where(c2) === 'hand', `${hand(0) - h} ${where(c2)} ${tail()}`);
    start(); lib(0, 4); [t] = top(0, bear); await cast(peek, 0, 'U'); await drain();
    ok('"You may exile that card."', where(t) === 'exile', `${where(t)} ${tail()}`);
    start(); lib(0, 4); [t] = top(0, bear); await cast(gamble, 0, 'RCCC'); await drain();
    ok('"You may cast that card without paying its mana cost."', where(t) === 'battlefield', `${where(t)} ${tail()}`);
    start(); lib(0, 4); [t] = top(0, land); await cast(gamble, 0, 'RCCC'); await drain();
    ok('…a land can\'t be cast: it stays', onTop(0, t), `${where(t)} ${tail()}`);

    // ---------- "that player" is still the player who was hit ----------
    start(); lib(0, 4); [t] = top(0, land); a = put(striker, 0); G.phase = 'attack'; await toggleAttack(a, 0, 1); await combat(); await drain(); await settle(); await drain();
    ok('a card is revealed and "that player" is still the player dealt damage', P(1).life === 36 && onTop(0, t), `${P(1).life} ${tail(8)}`);

    // ---------- what is not understood is said ----------
    ok('a sentence the game does not know after the top card is left to the players', /dance/.test(man(spellText(dance).pre.join('\n'))), man(spellText(dance).pre.join('\n')));
    ok('"put it into your hand" with no card looked at is not guessed at', await (async () => { start(); const y = mk('Test Nothing', 'Sorcery', '{U}', 'Put it into your hand.', '', 1), n1 = P(0).z.library.length; await cast(y, 0, 'U'); await drain(); return P(0).z.library.length === n1; })(), `${man('Put it into your hand.')} :: ${man('Reveal it. Draw a card.')}`);
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
