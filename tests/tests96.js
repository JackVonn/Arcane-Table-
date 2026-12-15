// Simple sentences many cards share: can't attack or block, blocks this creature if able, the owner's choice of top
// or bottom, life total becomes N, damage to this and that, finality counters, a card by name; and what a permanent looked like as it left
//   bash run.sh tests96.js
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
    const riot = mk('Test Riot', 'Sorcery', '{2}{R}', 'Creatures target player controls get +2/+0 until end of turn.', '', 3);
    const offbal = mk('Test Off Balance', 'Instant', '{W}', "Target creature can't attack or block this turn.", '', 1);
    const hatch = mk('Test Hatchling', 'Creature — Elemental', '{3}{R}', "{R}: Target creature can't block this creature this turn.", '6/6', 4);
    const angler = mk('Test Angler', 'Creature — Horror', '{3}{G}', '{G}: Target creature blocks this creature this turn if able.', '1/5', 4);
    const zealot = mk('Test Zealot', 'Creature — Human', '{1}{W}', 'Whenever this creature attacks, you gain 2 life. This creature assigns no combat damage this turn.', '2/2', 2);
    const motes = mk('Test Motes', 'Instant', '{3}{U}', "Target creature's owner puts it on their choice of the top or bottom of their library.", '', 4);
    const sphinx = mk('Test Magister', 'Sorcery', '{4}{W}', "Target player's life total becomes 10.", '', 5);
    const slinger = mk('Test Slinger', 'Sorcery', '{R}', 'Test Slinger deals 2 damage to any target and 3 damage to you.', '', 1);
    const quake = mk('Test Quake', 'Sorcery', '{3}{R}', 'Test Quake deals 4 damage to target creature and 2 damage to each other creature.', '', 4);
    const cold = mk('Test Cold', 'Instant', '{2}{U}', 'Tap up to two target creatures. Put a stun counter on each of them.', '', 3);
    const kayla = mk('Test Kayla', 'Sorcery', '{1}{R}', 'Discard all the cards in your hand, then draw that many cards.', '', 2);
    const hawk = mk('Test Seahawk', 'Creature — Bird', '{4}{U}', 'Flying\nWhen this creature enters, you may search your library for a card named Test Seahawk, reveal it, put it into your hand, then shuffle.', '2/2', 5);
    const wurm = mk('Test Wurm', 'Creature — Wurm', '{3}{G}', 'When this creature dies, return this card from your graveyard to the battlefield with a finality counter on it.', '5/5', 4);
    const walker = mk('Test Walker', 'Artifact Creature — Construct', '{X}{X}', 'When this creature dies, draw a card for each +1/+1 counter on it.', '1/1', 0);
    const bind = mk('Test Gravebind', 'Instant', '{B}', "Target creature can't be regenerated this turn.", '', 1);
    const murder = mk('Test Murder', 'Instant', '{1}{B}{B}', 'Destroy target creature.', '', 3);
    const dart = mk('Test Dart', 'Instant', '{1}{U}', "Target creature doesn't untap during its controller's next untap step.", '', 2);
    const giant = mk('Test Giant', 'Creature — Giant', '{4}{G}{G}', '', '6/6', 6);
    const troll = mk('Test Mentor', 'Creature — Centaur', '{G}{W}', 'When this creature dies, you gain life equal to its power.', '3/3', 2);
    const juri = mk('Test Juri', 'Creature — Human', '{B}{R}', 'When this creature dies, it deals damage equal to its power to any target.', '1/1', 2);
    const skulker = mk('Test Skulker', 'Creature — Horror', '{2}{U}', 'When this creature dies, create X 1/1 blue Squid creature tokens with islandwalk, where X is the number of +1/+1 counters on this creature.', '1/1', 3);
    const avatar = mk('Test Wind Avatar', 'Creature — Avatar', '{4}{W}', 'Whenever another creature you control dies, you gain life equal to its toughness.', '3/1', 5);
    const kresh = mk('Test Kresh', 'Legendary Creature — Human Warrior', '{2}{B}{R}{G}', "Whenever another creature dies, you may put X +1/+1 counters on Test Kresh, where X is that creature's power.", '3/3', 5);
    const vincent = mk('Test Vincent', 'Creature — Human', '{2}{B}', "Whenever a creature an opponent controls dies, put a number of +1/+1 counters on this creature equal to that creature's power.", '2/2', 3);
    const cleric = mk('Test Arrival', 'Creature — Cleric', '{2}{W}', 'When this creature enters, you gain life equal to its power.', '3/3', 3);
    const all = [land, bear, beast, relic, shock, riot, offbal, hatch, angler, zealot, motes, sphinx, slinger, quake, cold, kayla, hawk, wurm, walker, bind, murder, dart, giant, troll, juri, skulker, avatar, kresh, vincent, cleric];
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
    let a, t, g, n0, c1, c2, c3;

    for (const c of [riot, offbal, motes, sphinx, slinger, quake, cold, kayla, bind, dart]) ok(`${c.name}: every sentence is understood`, !man(spellText(c).pre.join('\n')), man(spellText(c).pre.join('\n')));
    for (const c of [hatch, angler]) ok(`${c.name}: the ability is understood`, abilitiesOf(c).length === 1 && !effectProgram(abilitiesOf(c)[0].effect).manual.length, abilitiesOf(c).map(q => man(q.effect)).join(' ## '));
    for (const c of [zealot, hawk, wurm, walker]) ok(`${c.name}: the trigger is carried out in full`, trigLines(c).filter(isTrigLine).every(ln => trigWatched(ln) && !effectProgram(trigEffectOf(ln)).manual.length), trigLines(c).filter(isTrigLine).map(ln => man(trigEffectOf(ln))).join(' ## '));

    // ---------- "Creatures target player controls get +2/+0 until end of turn." ----------
    start(); a = put(bear, 0); b = put(bear, 1); want = [{ p: 0 }]; await cast(riot, 0, 'RCC'); await drain();
    ok('creatures the targeted player controls get the bonus, the others do not', pt(a, 0).join('/') === '4/2' && pt(b, 1).join('/') === '2/2', `${pt(a, 0)} ${pt(b, 1)} ${tail()}`);

    // ---------- can't attack or block ----------
    start(); a = put(bear, 0); b = put(bear, 1); want = [a]; await cast(offbal, 0, 'W'); await drain(); G.phase = 'attack'; await toggleAttack(a, 0, 1);
    ok('"can\'t attack or block this turn": it can\'t be declared as an attacker', a.atkP == null && toasts.some(q => /can't attack/.test(q)), `${a.atkP} ${toasts.slice(-1)}`);
    ok('…and it can\'t block', !!cantBlock(a, 0, b, 1), String(cantBlock(a, 0, b, 1)));
    await turn(); await toMain(); await turn(); await toMain(); G.phase = 'attack'; await toggleAttack(a, 0, 1);
    ok('…only this turn', a.atkP === 1, `${a.atkP}`);

    // ---------- "Target creature can't block this creature this turn." ----------
    start(); a = put(hatch, 0); c1 = put(bear, 0); b = put(bear, 1); want = [b]; await use(a, /can't block/, 'R'); await drain();
    ok('it can\'t block the creature that said so, but may block another', !!cantBlock(b, 1, a, 0) && !cantBlock(b, 1, c1, 0), `${cantBlock(b, 1, a, 0)} / ${cantBlock(b, 1, c1, 0)} ${tail()}`);

    // ---------- "Target creature blocks this creature this turn if able." ----------
    start(); a = put(angler, 0); c1 = put(bear, 0); b = put(bear, 1); want = [b]; await use(a, /blocks this creature/, 'G'); await drain();
    G.phase = 'attack'; await toggleAttack(a, 0, 1); await toggleAttack(c1, 0, 1); G.phase = 'block';
    ok('it has to block that creature: no blocks at all is refused', /blocks Test Angler this turn if able/.test(String(blockReqMissing())), String(blockReqMissing()));
    b.blk = c1.uid;
    ok('…and so is blocking another attacker', /blocks Test Angler this turn if able/.test(String(blockReqMissing())), String(blockReqMissing()));
    b.blk = a.uid;
    ok('…blocking it is accepted', !blockReqMissing(), String(blockReqMissing()));

    // ---------- "This creature assigns no combat damage this turn." ----------
    start(); a = put(zealot, 0); l = P(0).life; G.phase = 'attack'; await toggleAttack(a, 0, 1); await combat(); await drain();
    ok('the trigger happens and the creature deals no combat damage', P(0).life === l + 2 && P(1).life === 40, `${P(0).life} ${P(1).life} ${tail(8)}`);

    // ---------- the owner's choice of top or bottom ----------
    start(); lib(1, 5); b = put(bear, 1); want = [b]; yes = true; await cast(motes, 0, 'UCCC'); await drain();
    ok('"…on their choice of the top or bottom of their library": the owner says top', P(1).z.library[0] === b, `${where(b)} ${P(1).z.library.indexOf(b)} ${tail()}`);
    start(); lib(1, 5); b = put(bear, 1); want = [b]; yes = false; await cast(motes, 0, 'UCCC'); await drain(); yes = true;
    ok('…the owner says bottom', P(1).z.library[P(1).z.library.length - 1] === b, `${where(b)} ${P(1).z.library.indexOf(b)} ${tail()}`);

    // ---------- numbers ----------
    start(); want = [{ p: 1 }]; await cast(sphinx, 0, 'WCCCC'); await drain();
    ok('"Target player\'s life total becomes 10."', P(1).life === 10 && P(0).life === 40, `${P(0).life} ${P(1).life}`);
    start(); want = [{ p: 1 }]; await cast(slinger, 0, 'R'); await drain();
    ok('"…deals 2 damage to any target and 3 damage to you."', P(1).life === 38 && P(0).life === 37, `${P(0).life} ${P(1).life} ${tail()}`);
    start(); a = put(giant, 1); c1 = put(giant, 0); c2 = put(bear, 1); want = [a]; await cast(quake, 0, 'RCCC'); await drain();
    ok('"…4 damage to target creature and 2 damage to each other creature": the target takes 4, not 6', a.dmg === 4 && c1.dmg === 2 && where(c2) === 'graveyard', `${a.dmg} ${c1.dmg} ${where(c2)} ${tail(8)}`);
    start(); a = put(bear, 1); b = put(beast, 1); want = [a, b]; await cast(cold, 0, 'UCC'); await drain();
    ok('"Tap up to two target creatures. Put a stun counter on each of them."', a.tapped && b.tapped && a.counters.stun === 1 && b.counters.stun === 1, `${a.tapped} ${b.tapped} ${JSON.stringify(a.counters)} ${JSON.stringify(b.counters)} ${tail()}`);
    start(); lib(0, 8); give(bear, 0); give(bear, 0); give(land, 0); h = hand(0); n0 = P(0).z.graveyard.length; await cast(kayla, 0, 'RC'); await drain();
    ok('"Discard all the cards in your hand, then draw that many cards."', hand(0) === h && P(0).z.graveyard.length === n0 + h + 1, `${hand(0)} ${h} ${P(0).z.graveyard.length - n0} ${tail()}`);

    // ---------- a card by name ----------
    start(); lib(0, 3); g = give(hawk, 0, 'library'); give(bear, 0, 'library'); await cast(hawk, 0, 'UCCCC'); await drain();
    ok('"search your library for a card named …": the card with that name', where(g) === 'hand', `${where(g)} ${tail()}`);

    // ---------- finality counters ----------
    start(); a = put(wurm, 0); want = [a]; await cast(murder, 1, 'BBC'); await drain();
    ok('"return this card … to the battlefield with a finality counter on it"', where(a) === 'battlefield' && a.counters.finality === 1, `${where(a)} ${JSON.stringify(a.counters)} ${tail()}`);
    want = [a]; await cast(murder, 1, 'BBC'); await drain();
    ok('a permanent with a finality counter that would die is exiled instead', where(a) === 'exile', `${where(a)} ${tail()}`);

    // ---------- "for each +1/+1 counter on it" ----------
    start(); lib(0, 6); a = put(walker, 0); a.counters['+1/+1'] = 3; G.seq++; checkState(); h = hand(0); want = [a]; await cast(murder, 1, 'BBC'); await drain();
    ok('"When this creature dies, draw a card for each +1/+1 counter on it."', hand(0) === h + 3, `${hand(0) - h} ${tail()}`);

    // ---------- regeneration ----------
    start(); a = put(bear, 0); a.regen = 1; want = [a]; await cast(murder, 1, 'BBC'); await drain();
    ok('a regeneration shield saves the creature', where(a) === 'battlefield' && a.tapped, `${where(a)} ${a.tapped} ${tail()}`);
    start(); a = put(bear, 0); a.regen = 1; want = [a]; await cast(bind, 1, 'B'); await drain(); want = [a]; await cast(murder, 1, 'BBC'); await drain();
    ok('"Target creature can\'t be regenerated this turn.": it is destroyed', where(a) === 'graveyard', `${where(a)} ${tail()}`);

    // ---------- "Target creature doesn't untap during its controller's next untap step." ----------
    start(); b = put(bear, 1); b.tapped = true; want = [b]; await cast(dart, 0, 'UC'); await drain(); await turn(); await toMain();
    ok('it stays tapped through its controller\'s next untap step', b.tapped === true, `${b.tapped} ${tail()}`);
    await turn(); await toMain(); await turn(); await toMain();
    ok('…and untaps the time after', b.tapped === false, `${b.tapped}`);

    // ---------- a permanent that has left: what it looked like as it left (rule 603.10a) ----------
    for (const c of [troll, juri, skulker, avatar, kresh, vincent, cleric]) ok(`${c.name}: the trigger is carried out in full`, trigLines(c).filter(isTrigLine).every(ln => trigWatched(ln) && !effectProgram(trigEffectOf(ln)).manual.length), trigLines(c).filter(isTrigLine).map(ln => man(trigEffectOf(ln))).join(' ## '));
    start(); a = put(troll, 0); a.counters['+1/+1'] = 2; G.seq++; checkState(); want = [a]; await cast(murder, 1, 'BBC'); await drain();
    ok('"When this creature dies, you gain life equal to its power": the power it had, counters and all', P(0).life === 45, `${P(0).life} ${tail()}`);
    start(); a = put(juri, 0); a.counters['+1/+1'] = 4; G.seq++; checkState(); want = [a, { p: 1 }]; await cast(murder, 1, 'BBC'); await drain();
    ok('"…it deals damage equal to its power to any target"', P(1).life === 35, `${P(1).life} ${tail()}`);
    start(); a = put(skulker, 0); a.counters['+1/+1'] = 3; G.seq++; checkState(); want = [a]; await cast(murder, 1, 'BBC'); await drain();
    ok('"…where X is the number of +1/+1 counters on this creature": the counters it had', P(0).z.battlefield.filter(q => q.token && /Squid/.test(q.card.name + q.card.type)).length === 3, `${P(0).z.battlefield.map(q => q.card.name)} ${tail()}`);
    start(); lib(0, 6); a = put(walker, 0); a.token = true; a.counters['+1/+1'] = 2; G.seq++; checkState(); h = hand(0); want = [a]; await cast(murder, 1, 'BBC'); await drain();
    ok('…also when what died was a token, which is nowhere afterwards', hand(0) === h + 2, `${hand(0) - h} ${tail()}`);
    start(); put(avatar, 0); a = put(beast, 0); want = [a]; await cast(murder, 1, 'BBC'); await drain();
    ok('"Whenever another creature you control dies, you gain life equal to its toughness": the dead creature\'s', P(0).life === 44, `${P(0).life} ${tail()}`);
    start(); c1 = put(kresh, 0); a = put(beast, 1); yes = true; want = [a]; await cast(murder, 0, 'BBC'); await drain();
    ok('"…X +1/+1 counters, where X is that creature\'s power"', c1.counters['+1/+1'] === 4, `${JSON.stringify(c1.counters)} ${tail()}`);
    start(); c1 = put(vincent, 0); a = put(giant, 1); want = [a]; await cast(murder, 0, 'BBC'); await drain();
    ok('"put a number of +1/+1 counters on this creature equal to that creature\'s power"', c1.counters['+1/+1'] === 6, `${JSON.stringify(c1.counters)} ${tail()}`);
    start(); l = P(0).life; await cast(cleric, 0, 'WCC'); await drain();
    ok('"When this creature enters, you gain life equal to its power": its own', P(0).life === l + 3, `${P(0).life} ${tail()}`);
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
