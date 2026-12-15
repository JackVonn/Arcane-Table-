// When a card may be cast ("Cast this spell only during combat"), strive, "End the turn", discard X cards as a cost,
// and a card chosen from a hand that was shown
//   bash run.sh tests97.js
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
    const stand = mk('Test Stand', 'Instant', '{1}{W}', "Cast this spell only during the declare attackers step and only if you've been attacked this step.\nUntap all creatures you control.", '', 2);
    const favor = mk('Test Favor', 'Instant', '{W}', 'Cast this spell only during combat.\nTarget creature gets +3/+3 until end of turn.', '', 1);
    const chaotic = mk('Test Strike', 'Instant', '{R}', 'Cast this spell only during combat after blockers are declared.\nTarget creature gets +1/+1 until end of turn.', '', 1);
    const warcry = mk('Test War Cry', 'Instant', '{R}', 'Cast this spell only during combat before blockers are declared.\nTarget creature gets +1/+0 until end of turn.', '', 1);
    const seedtime = mk('Test Seedtime', 'Instant', '{G}', 'Cast this spell only during your turn.\nDraw a card.', '', 1);
    const feast = mk('Test Feast', 'Sorcery', '{1}{B}', 'Cast this spell only if you control two or more Vampires.\nYou gain 4 life.', '', 2);
    const vamp = mk('Test Vampire', 'Creature — Vampire', '{1}{B}', '', '2/2', 2);
    const rouse = mk('Test Rouse', 'Instant', '{R}', 'Strive — This spell costs {2}{R} more to cast for each target beyond the first.\nAny number of target creatures each get +2/+0 and gain trample until end of turn.', '', 1);
    const stop = mk('Test Stop', 'Instant', '{4}{U}{U}', 'End the turn.', '', 6);
    const shrine = mk('Test Shrine', 'Enchantment', '{W}', 'At the beginning of your end step, you gain 1 life.', '', 1);
    const dreams = mk('Test Dreams', 'Sorcery', '{R}{R}', 'As an additional cost to cast this spell, discard X cards.\nTest Dreams deals X damage to each opponent.', '', 2);
    const extract = mk('Test Extraction', 'Sorcery', '{B}', 'Target opponent reveals their hand. You choose a nonland card from it. Exile that card. You lose 1 life.', '', 1);
    const lapse = mk('Test Lapse', 'Sorcery', '{1}{B}', "Target player reveals their hand. You choose a card from it. Put that card on top of that player's library.", '', 2);
    const mind = mk('Test Mind Knives', 'Sorcery', '{2}{B}', 'Target opponent reveals their hand. You choose a card from it. That player discards that card, then discards a card at random.', '', 3);
    const probe = mk('Test Probing', 'Sorcery', '{B}', "Look at target opponent's hand. You may choose a nonland card from it. If you do, that player discards that card. If you don't, that player discards two cards.", '', 1);
    const duress = mk('Test Duress', 'Sorcery', '{B}', 'Target opponent reveals their hand. You choose a noncreature, nonland card from it. That player discards that card.', '', 1);
    const all = [land, bear, beast, relic, shock, stand, favor, chaotic, warcry, seedtime, feast, vamp, rouse, stop, shrine, dreams, extract, lapse, mind, probe, duress];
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
    const onStack = async (c, p, pool) => { const x0 = give(c, p); P(p).pool = null; mana(p, pool); await playAny(findInst(x0.uid)); await wait(60); return x0; };
    let a, g, c1, c2, n0, t0;

    for (const c of [stand, favor, chaotic, warcry, seedtime, feast, rouse, stop, dreams, extract, lapse, mind, probe, duress]) ok(`${c.name}: every sentence is understood`, !man(spellText(c).pre.join('\n')), man(spellText(c).pre.join('\n')));
    ok('the plain Duress wording is still one step', effectProgram(spellText(duress).pre.join('\n')).steps.map(q => q.op).join() === 'duress', effectProgram(spellText(duress).pre.join('\n')).steps.map(q => q.op).join());
    ok('a condition the game cannot check is still left to the players', /fewer creatures/.test(man('Cast this spell only if you control fewer creatures than each opponent.')), man('Cast this spell only if you control fewer creatures than each opponent.'));

    // ---------- "Cast this spell only during combat." ----------
    start(); a = put(bear, 0); want = [a]; g = await cast(favor, 0, 'W');
    ok('"Cast this spell only during combat": refused in a main phase', where(g) === 'hand' && toasts.some(q => /only during combat/.test(q)), `${where(g)} ${toasts.slice(-1)}`);
    G.phase = 'attack'; want = [a]; await play(g, 'W'); await drain();
    ok('…and cast during combat', where(g) === 'graveyard' && pt(a, 0).join('/') === '5/5', `${where(g)} ${pt(a, 0)} ${tail()}`);

    // ---------- declare attackers step, and only if you've been attacked ----------
    start(); b = put(bear, 1); a = put(bear, 0, { tapped: true }); g = await cast(stand, 0, 'WC');
    ok('"…only during the declare attackers step": refused in a main phase', where(g) === 'hand', where(g));
    await turn(); await toMain(); G.phase = 'attack'; await play(g, 'WC');
    ok('…refused while nobody attacks you', where(g) === 'hand', `${where(g)} ${phase()} ${G.active}`);
    await toggleAttack(b, 1, 0); await play(g, 'WC'); await drain();
    ok('…cast once you have been attacked', where(g) === 'graveyard' && a.tapped === false, `${where(g)} ${a.tapped} ${b.atkP} ${toasts.slice(-1)} ${tail()}`);

    // ---------- before / after blockers ----------
    start(); a = put(bear, 0); b = put(bear, 1); G.phase = 'attack'; await toggleAttack(a, 0, 1); want = [a]; g = await cast(chaotic, 0, 'R');
    ok('"…after blockers are declared": refused before the block', where(g) === 'hand', where(g));
    want = [a]; c1 = await cast(warcry, 0, 'R'); await drain();
    ok('"…before blockers are declared": cast before the block', where(c1) === 'graveyard', `${where(c1)} ${toasts.slice(-1)}`);
    G.phase = 'block'; b.blk = a.uid; want = [a]; c2 = await cast(warcry, 0, 'R');
    ok('…refused once a blocker is named', where(c2) === 'hand', where(c2));
    want = [a]; await play(g, 'R'); await drain();
    ok('…and the other one is cast now', where(g) === 'graveyard', `${where(g)} ${toasts.slice(-1)}`);

    // ---------- whose turn, and a condition ----------
    start(); lib(1, 3); g = await cast(seedtime, 1, 'G');
    ok('"Cast this spell only during your turn": refused in another player\'s turn', where(g) === 'hand', where(g));
    await turn(); await toMain(); h = hand(1); await play(g, 'G'); await drain();
    ok('…cast in your own', where(g) === 'graveyard' && hand(1) === h, `${where(g)} ${hand(1)} ${h}`);
    start(); put(vamp, 0); g = await cast(feast, 0, 'BC');
    ok('"Cast this spell only if you control two or more Vampires": refused with one', where(g) === 'hand' && P(0).life === 40, `${where(g)} ${P(0).life}`);
    put(vamp, 0); await play(g, 'BC'); await drain();
    ok('…cast with two', where(g) === 'graveyard' && P(0).life === 44, `${where(g)} ${P(0).life} ${toasts.slice(-1)}`);

    // ---------- strive ----------
    start(); a = put(bear, 0); g = await cast(rouse, 0, 'R'); await drain();
    ok('strive: one target costs the spell\'s own cost', where(g) === 'graveyard' && pt(a, 0).join('/') === '4/2', `${where(g)} ${pt(a, 0)} ${toasts.slice(-1)}`);
    start(); a = put(bear, 0); b = put(beast, 0); g = await cast(rouse, 0, 'RCC');
    ok('strive: a second target costs {2}{R} more — three mana are not enough', where(g) === 'hand', `${where(g)} ${pt(a, 0)} ${pt(b, 0)}`);
    await play(g, 'RRCC'); await drain();
    ok('…and four are', where(g) === 'graveyard' && pt(a, 0).join('/') === '4/2' && pt(b, 0).join('/') === '6/4', `${where(g)} ${pt(a, 0)} ${pt(b, 0)} ${toasts.slice(-1)}`);

    // ---------- "End the turn." ----------
    start(); put(shrine, 0); want = [{ p: 0 }]; c1 = await onStack(shock, 1, 'R'); g = await cast(stop, 0, 'UUCCCC'); await drain(); await wait(80);
    ok('"End the turn.": what was on the stack is exiled', where(c1) === 'exile' && where(g) === 'exile' && P(0).life === 40, `${where(c1)} ${where(g)} ${P(0).life} ${tail(8)}`);
    ok('…and the turn is over, without an end step', G.active === 1 && !said(/Test Shrine.*trigger/), `${G.active} ${phase()} ${tail(8)}`);

    // ---------- "As an additional cost to cast this spell, discard X cards." ----------
    start(); give(bear, 0); give(bear, 0); give(land, 0); text = '2'; n0 = P(0).z.graveyard.length; g = await cast(dreams, 0, 'RR'); await drain(); text = '0';
    ok('discard X cards: X is asked, that many are discarded, and the spell uses it', P(1).life === 38 && hand(0) === 1 && P(0).z.graveyard.length === n0 + 3, `${P(1).life} ${hand(0)} ${P(0).z.graveyard.length - n0} ${tail()}`);
    start(); give(bear, 0); text = '3'; g = await cast(dreams, 0, 'RR'); text = '0';
    ok('…more than the hand holds is refused', where(g) === 'hand' && P(1).life === 40, `${where(g)} ${P(1).life} ${toasts.slice(-1)}`);

    // ---------- a card chosen from a hand that was shown ----------
    start(); give(land, 1); a = give(bear, 1); want = [{ p: 1 }]; await cast(extract, 0, 'B'); await drain();
    ok('"You choose a nonland card from it. Exile that card. You lose 1 life."', where(a) === 'exile' && hand(1) === 1 && P(0).life === 39, `${where(a)} ${hand(1)} ${P(0).life} ${tail()}`);
    start(); lib(1, 4); a = give(beast, 1); give(land, 1); want = [{ p: 1 }]; await cast(lapse, 0, 'BC'); await drain();
    ok('"Put that card on top of that player\'s library."', P(1).z.library[0] === a && hand(1) === 1, `${where(a)} ${P(1).z.library.indexOf(a)} ${tail()}`);
    start(); give(beast, 1); give(land, 1); give(bear, 1); n0 = P(1).z.graveyard.length; want = [{ p: 1 }]; await cast(mind, 0, 'BCC'); await drain();
    ok('"That player discards that card, then discards a card at random.": two cards go', hand(1) === 1 && P(1).z.graveyard.length === n0 + 2, `${hand(1)} ${P(1).z.graveyard.length - n0} ${tail()}`);
    start(); a = give(beast, 1); give(land, 1); give(land, 1); want = [{ p: 1 }]; optPick = 0; await cast(probe, 0, 'B'); await drain();
    ok('"You may choose a nonland card from it. If you do, that player discards that card.": chosen', where(a) === 'graveyard' && hand(1) === 2, `${where(a)} ${hand(1)} ${tail()}`);
    start(); a = give(beast, 1); give(land, 1); give(land, 1); want = [{ p: 1 }]; optPick = (t, o) => /choose/.test(t) && /None/.test(o[o.length - 1]) ? o.length - 1 : 0; await cast(probe, 0, 'B'); await drain(); optPick = 0;
    ok('…"If you don\'t, that player discards two cards.": not chosen', hand(1) === 1, `${where(a)} ${hand(1)} ${tail()}`);
    start(); give(land, 1); give(land, 1); want = [{ p: 1 }]; await cast(probe, 0, 'B'); await drain();
    ok('…and with no such card in the hand it counts as not chosen', hand(1) === 0, `${hand(1)} ${tail()}`);
    start(); a = give(relic, 1); give(bear, 1); want = [{ p: 1 }]; await cast(duress, 0, 'B'); await drain();
    ok('the plain Duress wording still works', where(a) === 'graveyard' && hand(1) === 1, `${where(a)} ${hand(1)} ${tail()}`);
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
