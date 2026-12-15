// Modes with names (Black Market Connections), Urza's Saga's chapters, Chrome Mox's imprint, Mox Diamond,
// and Academy Manufactor.
//   bash run.sh tests82.js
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
    const island = mk('Island', 'Basic Land — Island', '', '({T}: Add {U}.)');
    const elf = mk('Test Elf', 'Creature — Elf Druid', '{G}', '', '1/1', 1);
    const drake = mk('Test Drake', 'Creature — Drake', '{2}{U}', 'Flying', '2/2', 3);
    const gold = mk('Test Hybrid', 'Creature — Elf Wizard', '{G}{U}', '', '2/2', 2);
    const mox = mk('Test Mox', 'Artifact', '{0}', '{T}: Add {C}.', '', 0);
    const bolt = mk('Test Bolt', 'Instant', '{R}', 'Test Bolt deals 3 damage to any target.', '', 1);
    const market = mk('Test Market', 'Enchantment', '{2}{B}', 'At the beginning of your first main phase, choose one or more —\n• Sell Contraband — Create a Treasure token. You lose 1 life.\n• Buy Information — Draw a card. You lose 2 life.\n• Hire a Mercenary — Create a 3/2 colorless Shapeshifter creature token with changeling. You lose 3 life.', '', 3);
    const dnd = mk('Test Spellbook', 'Sorcery', '{1}{W}', 'Choose one —\n• Cure Wounds — You gain 4 life.\n• Dispel Magic — Destroy target enchantment.', '', 2);
    const SAGA = n => `(As this Saga enters and after your draw step, add a lore counter. Sacrifice after ${n}.)`;
    const usaga = mk("Test Saga", "Enchantment Land — Urza's Saga", '', `${SAGA('III')}\nI — This Saga gains "{T}: Add {C}."\nII — This Saga gains "{2}, {T}: Create a 0/0 colorless Construct artifact creature token with 'This token gets +1/+1 for each artifact you control.'"\nIII — Search your library for an artifact card with mana cost {0} or {1}, put it onto the battlefield, then shuffle.`);
    const chrome = mk('Test Chrome', 'Artifact', '{0}', "Imprint — When this artifact enters, you may exile a nonartifact, nonland card from your hand.\n{T}: Add one mana of any of the exiled card's colors.", '', 0);
    const diamond = mk('Test Diamond', 'Artifact', '{0}', "If this artifact would enter, you may discard a land card instead. If you do, put this artifact onto the battlefield. If you don't, put it into its owner's graveyard.\n{T}: Add one mana of any color.", '', 0);
    const manufactor = mk('Test Manufactor', 'Artifact Creature — Assembly-Worker', '{3}', 'If you would create a Clue, Food, or Treasure token, instead create one of each.', '1/3', 3);
    const trove = mk('Test Trove', 'Sorcery', '{R}', 'Create two Treasure tokens.', '', 1);
    const all = [land, bear, beast, relic, shock, island, elf, drake, gold, mox, bolt, market, dnd, usaga, chrome, diamond, manufactor, trove];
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
    const names = (p, zone) => P(p).z[zone].map(q => q.card.name);
    const man = t => effectProgram(t).steps.filter(st => st.op === 'manual').map(st => st.text).join(' | ');
    const said = re => G.log.some(e => re.test(e.msg));
    const tail = (n = 6) => G.log.slice(-n).map(e => e.msg).join(' | ');
    const choose = re => { optPick = (t2, opts) => { const i = opts.findIndex(o => re.test(o)); return i < 0 ? 0 : i; }; };
    const offered = re => asked.filter(q => re.test(q)).join(' ## ');
    const pool = p => { const po = poolOf(P(p)); return Object.keys(po).filter(k => po[k]).map(k => k + po[k]).join(''); };
    const can = (p, cost) => !!planPayment(p, parseCost(cost));
    const toks = (p, re) => P(p).z.battlefield.filter(q => q.token && re.test(q.card.name + ' ' + q.card.type));
    const drain = async () => { for (let i = 0; i < 8 && (stackItems().length || resolving); i++) { await settle(); await wait(40); } };
    let a, t, n0, g1, g2, g3, z;

    for (const c of [market, usaga, chrome, diamond, manufactor]) ok(`${c.name}: no line is left unread`, !unread(c), unread(c));
    ok('a named mode is read without its name', !man('Create a Treasure token. You lose 1 life.') && spellText(dnd).modes.join(' | ') === 'You gain 4 life. | Destroy target enchantment.', spellText(dnd).modes.join(' | '));

    // ---------- Black Market Connections ----------
    start(); lib(0); lib(1); a = put(market, 0); G.active = 1; { const pm0 = pickMany; let seen = ''; pickMany = async (t2, opts) => { seen = opts.join(' | '); return [0, 1]; }; l = P(0).life; n0 = hand(0);
      await turn(); await toMain(); await drain(); pickMany = pm0;
      ok('Black Market Connections: two modes chosen — a Treasure and a card, 3 life in all', G.active === 0 && toks(0, /Treasure/).length === 1 && P(0).life === l - 3 && hand(0) === n0 + 2 && !said(/by hand/i), `active ${G.active} treasures ${toks(0, /Treasure/).length} life ${P(0).life - l} hand ${hand(0) - n0} ${tail(8)}`);
      ok('…the player is shown the modes with their names', /Sell Contraband — Create a Treasure token/.test(seen) && /Hire a Mercenary/.test(seen), seen); }
    start(); a = put(bear, 1); x = give(dnd, 0); l = P(0).life; optPick = 0; many = [0]; await play(x, 'WC'); many = [];
    ok('a modal spell whose modes have names: the first one gains 4 life', P(0).life === l + 4 && !said(/by hand/i), `${P(0).life - l} ${tail()}`);

    // ---------- Urza's Saga ----------
    start(); lib(0); lib(1); x = give(usaga, 0); await playAny(findInst(x.uid)); await drain();
    ok('Urza\'s Saga, chapter I: it gains "{T}: Add {C}."', where(x) === 'battlefield' && (x.counters || {}).lore === 1 && manaNow(x).some(q => q.opts.includes('C')), `${where(x)} ${JSON.stringify(x.counters)} ${JSON.stringify(x.abP)} ${tail()}`);
    P(0).pool = null; await tapForMana(x, 0);
    ok('…and taps for colorless mana', pool(0) === 'C1' && x.tapped === true, `${pool(0)} ${x.tapped}`);
    P(0).pool = null; await round(); await drain();
    ok('…chapter II: it also gains the Construct ability', (x.counters || {}).lore === 2 && abilitiesOf(cardNow(x)).some(q => /Construct/.test(q.effect || '')), `${JSON.stringify(x.counters)} ${JSON.stringify(x.abP)}`);
    put(mox, 0); x.tapped = false; await use(x, /Construct/, 'CC'); t = toks(0, /Construct/)[0];
    ok('…which makes a Construct as big as the artifacts you control (the Mox and itself)', !!t && pt(t, 0).join('/') === '2/2', t ? `${pt(t, 0).join('/')} ${t.card.text}` : `no token ${tail()}`);
    g1 = give(mox, 0, 'library'); give(land, 0, 'library'); optPick = 0; P(0).pool = null; await round(); await drain();
    ok('…chapter III: an artifact that costs {0} is fetched, and the Saga is sacrificed', where(g1) === 'battlefield' && where(x) === 'graveyard', `${where(g1)} ${where(x)} ${tail(8)}`);

    // ---------- Chrome Mox ----------
    start(); x = give(chrome, 0); g1 = give(drake, 0); g2 = give(mox, 0); g3 = give(land, 0); yes = true; asked = []; choose(/Test Drake/); await play(x, ''); await drain(); optPick = 0;
    ok('Chrome Mox: a nonartifact, nonland card is exiled from hand as it enters', where(x) === 'battlefield' && where(g1) === 'exile' && where(g2) === 'hand' && where(g3) === 'hand' && !/Test Mox|Wastes/.test(offered(/exile which/)), `${where(x)} ${where(g1)} ${where(g2)} ${asked.join(' ## ')} ${tail()}`);
    P(0).pool = null;
    ok('…it makes mana of that card\'s color only', can(0, '{U}') && !can(0, '{R}'), `${can(0, '{U}')} ${can(0, '{R}')}`);
    await tapForMana(x, 0); ok('…blue, without asking', pool(0) === 'U1', pool(0));
    start(); x = give(chrome, 0); g1 = give(gold, 0); yes = true; await play(x, ''); await drain(); P(0).pool = null;
    ok('…a two-colored card: either of its colors', where(g1) === 'exile' && can(0, '{U}') && can(0, '{G}') && !can(0, '{B}'), `${where(g1)} ${can(0, '{U}')} ${can(0, '{G}')} ${can(0, '{B}')}`);
    start(); x = give(chrome, 0); g1 = give(drake, 0); yes = false; await play(x, ''); await drain(); yes = true; P(0).pool = null;
    ok('…with nothing exiled it makes no mana', where(x) === 'battlefield' && where(g1) === 'hand' && !can(0, '{U}') && !can(0, '{1}'), `${where(x)} ${where(g1)} ${can(0, '{U}')} ${can(0, '{1}')}`);

    // ---------- Mox Diamond ----------
    start(); x = give(diamond, 0); g1 = give(island, 0); g2 = give(bolt, 0); yes = true; await play(x, ''); await wait(80); await drain();
    ok('Mox Diamond: a land card is discarded and it stays', where(x) === 'battlefield' && where(g1) === 'graveyard' && where(g2) === 'hand', `${where(x)} ${where(g1)} ${where(g2)} ${tail()}`);
    start(); x = give(diamond, 0); g1 = give(island, 0); yes = false; await play(x, ''); await wait(80); await drain(); yes = true;
    ok('…no land card discarded: it goes to the graveyard', where(x) === 'graveyard' && where(g1) === 'hand', `${where(x)} ${where(g1)} ${tail()}`);
    start(); x = give(diamond, 0); g2 = give(bolt, 0); yes = true; await play(x, ''); await wait(80); await drain();
    ok('…no land card in hand: it goes to the graveyard', where(x) === 'graveyard' && where(g2) === 'hand', `${where(x)} ${where(g2)}`);

    // ---------- Academy Manufactor ----------
    start(); a = put(manufactor, 0); await cast(trove, 0, 'R');
    ok('Academy Manufactor: two Treasures become two each of Clue, Food and Treasure', toks(0, /Treasure/).length === 2 && toks(0, /Clue/).length === 2 && toks(0, /Food/).length === 2, `${toks(0, /Treasure/).length} ${toks(0, /Clue/).length} ${toks(0, /Food/).length} ${tail()}`);
    start(); a = put(manufactor, 0); put(manufactor, 0); await cast(trove, 0, 'R');
    ok('…with two of them, three times as many: six of each', toks(0, /Treasure/).length === 6 && toks(0, /Clue/).length === 6 && toks(0, /Food/).length === 6, `${toks(0, /Treasure/).length} ${toks(0, /Clue/).length} ${toks(0, /Food/).length}`);
    start(); a = put(manufactor, 1); await cast(trove, 0, 'R');
    ok('…an opponent\'s Manufactor changes nothing', toks(0, /Treasure/).length === 2 && toks(0, /Clue/).length === 0, `${toks(0, /Treasure/).length} ${toks(0, /Clue/).length}`);
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
