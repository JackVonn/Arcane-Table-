// The Ozolith, Dauthi Voidwalker, ward given to other creatures, Terror of the Peaks, Maskwood Nexus,
// Underworld Breach, and "if you cast it" asked of the creature that entered (The Sibsig Ceremony).
//   bash run.sh tests86.js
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
    const sq = mk('Test Squelcher', 'Creature — Goblin Sorcerer', '{1}{R}', 'This spell can\'t be countered.\nWard—Pay 2 life.\nSpells you control can\'t be countered.\nOther creatures you control have "Ward—Pay 2 life."', '2/2', 2);
    const nexus = mk('Test Nexus', 'Artifact', '{4}', 'Creatures you control are every creature type. The same is true for creature spells you control and creature cards you own that aren\'t on the battlefield.\n{3}, {T}: Create a 2/2 blue Shapeshifter creature token with changeling.', '', 4);
    const terror = mk('Test Terror', 'Creature — Dragon', '{3}{R}{R}', 'Flying\nSpells your opponents cast that target this creature cost an additional 3 life to cast.\nWhenever another creature you control enters, this creature deals damage equal to that creature\'s power to any target.', '5/4', 5);
    const ozo = mk('Test Ozolith', 'Legendary Artifact', '{1}', 'Whenever a creature you control leaves the battlefield, if it had counters on it, put those counters on Test Ozolith.\nAt the beginning of combat on your turn, if Test Ozolith has counters on it, you may move all counters from Test Ozolith onto target creature.', '', 1);
    const voidw = mk('Test Voidwalker', 'Creature — Dauthi Rogue', '{B}{B}', 'Shadow\nIf a card would be put into an opponent\'s graveyard from anywhere, instead exile it with a void counter on it.\n{T}, Sacrifice this creature: Choose an exiled card an opponent owns with a void counter on it. You may play it this turn without paying its mana cost.', '3/2', 2);
    const breach = mk('Test Breach', 'Enchantment', '{1}{R}', 'Each nonland card in your graveyard has escape. The escape cost is equal to the card\'s mana cost plus exile three other cards from your graveyard.\nAt the beginning of the end step, sacrifice this enchantment.', '', 2);
    const sibsig = mk('Test Ceremony', 'Legendary Enchantment', '{B}{B}{B}', 'Creature spells you cast cost {2} less to cast.\nWhenever a creature you control enters, if you cast it, destroy that creature, then create a 2/2 black Zombie Druid creature token.', '', 3);
    const augment = mk('Test Augmenter', 'Creature — Otter', '{1}{U}{R}', 'Whenever another creature you control enters, if it wasn\'t cast, put a +1/+1 counter on Test Augmenter.', '2/2', 3);
    const elflord = mk('Test Elflord', 'Creature — Elf', '{1}{G}{G}', 'Other Elf creatures you control get +1/+1.\nWhenever you cast an Elf spell, you gain 1 life.', '2/2', 3);
    const dragoncall = mk('Test Dragoncall', 'Sorcery', '{R}', 'Search your library for a Dragon card, reveal it, put it into your hand, then shuffle.', '', 1);
    const murder = mk('Test Murder', 'Instant', '{B}', 'Destroy target creature.', '', 1);
    const all = [land, bear, beast, relic, shock, sq, nexus, terror, ozo, voidw, breach, sibsig, augment, elflord, dragoncall, murder];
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
    const toks = (p, re) => P(p).z.battlefield.filter(q => q.token && re.test(q.card.name + ' ' + q.card.type));
    const drain = async () => { for (let i = 0; i < 8 && (stackItems().length || resolving); i++) { await settle(); await wait(40); } };
    const seat = q => (findInst(q.uid) || {}).p;
    const choose = re => { optPick = (t2, opts) => { const i = opts.findIndex(o => re.test(o)); return i < 0 ? 0 : i; }; };
    let a, t, n0, g, g2, z, es;

    for (const c of [sq, nexus, terror, ozo, voidw, breach, sibsig, augment]) ok(`${c.name}: no line is left unread`, !unread(c), unread(c));

    // ---------- The Ozolith ----------
    start(); a = put(ozo, 0); b = put(bear, 0); b.counters = { '+1/+1': 2, shield: 1 }; toGrave(b); checkState(); await drain();
    ok('The Ozolith: a creature with counters leaves — its counters go onto The Ozolith', where(b) === 'graveyard' && a.counters['+1/+1'] === 2 && a.counters.shield === 1 && !said(/by hand/i), `${JSON.stringify(a.counters)} ${tail()}`);
    n0 = G.log.length; b = put(bear, 0); toGrave(b); checkState(); await drain();
    ok('…a creature with no counters: nothing happens', a.counters['+1/+1'] === 2 && !G.log.slice(n0).some(e => /Ozolith.*trigger/i.test(e.msg)), tail());
    b = put(beast, 0); await toMain(); yes = true; want = [b]; nextPhase(); await drain(); await wait(60); await drain();
    ok('…at the beginning of combat the counters may be moved onto a creature', (b.counters['+1/+1'] || 0) === 2 && (b.counters.shield || 0) === 1 && !(a.counters['+1/+1'] > 0) && !(a.counters.shield > 0), `${phase()} ${JSON.stringify(b.counters)} ${JSON.stringify(a.counters)} ${tail()}`);
    start(); a = put(ozo, 0); await toMain(); n0 = G.log.length; nextPhase(); await drain(); await wait(60); await drain();
    ok('…with no counters on it, nothing is asked at the beginning of combat', !G.log.slice(n0).some(e => /Ozolith/i.test(e.msg)), tail());

    // ---------- Dauthi Voidwalker ----------
    start(); a = put(voidw, 0); b = put(beast, 1); await toMain(); want = [b]; y = await cast(murder, 0, 'B'); await drain();
    ok('Dauthi Voidwalker: an opponent\'s creature dies — exiled with a void counter; your own spell goes to your graveyard', where(b) === 'exile' && (b.counters || {}).void === 1 && where(y) === 'graveyard', `${where(b)} ${JSON.stringify(b.counters)} ${where(y)} ${tail()}`);
    choose(/Test Beast/); await use(a, /Choose an exiled card/, ''); await drain(); optPick = 0;
    ok('…sacrificed: the exiled card may be played this turn', where(a) === 'graveyard' && mayPlay(b, 0) && playableNow(b, 0, 'exile') && !said(/by hand/i), `${where(a)} ${JSON.stringify(b.mp)} ${tail()}`);
    await playCard(findInst(b.uid)); await drain();
    ok('…and it is cast for nothing, under your control', where(b) === 'battlefield' && seat(b) === 0 && b.owner === 1 && said(/cast without paying its mana cost/), `${where(b)} ${seat(b)} ${tail()}`);
    start(); a = put(voidw, 0); b = put(beast, 1); await toMain(); want = [b]; await cast(murder, 0, 'B'); await drain(); choose(/Test Beast/); await use(a, /Choose an exiled card/, ''); await drain(); optPick = 0;
    await turn(); await drain();
    ok('…not played: at end of turn the chance is gone and the card stays exiled among its owner\'s cards', where(b) === 'exile' && !b.mp && seat(b) === 1, `${where(b)} ${JSON.stringify(b.mp)} ${seat(b)}`);

    // ---------- ward given to other creatures; a spell that costs life to aim at a creature ----------
    start(); a = put(sq, 1); b = put(bear, 1); await toMain(); l = P(0).life; want = [b]; yes = false; y = give(shock, 0, 'hand'); mana(0, 'R'); n0 = G.log.length; await playCard(findInst(y.uid)); await drain();
    ok('Hexing Squelcher: another creature of theirs has ward—pay 2 life; refused, the spell is not cast', where(y) === 'hand' && P(0).life === l && where(b) === 'battlefield' && wardOther([{ k: 'perm', uid: b.uid, p: 1 }], 0).length === 1 && !wardOther([{ k: 'perm', uid: b.uid, p: 1 }], 1).length, `${where(y)} ${P(0).life - l} ${JSON.stringify(wardOther([{ k: 'perm', uid: b.uid, p: 1 }], 0))}`);
    yes = true; want = [b]; await playCard(findInst(y.uid)); await drain();
    ok('…paid: 2 life and the spell resolves', where(b) === 'graveyard' && P(0).life === l - 2 && said(/pays for Grizzly Bears's ward: Pay 2 life/i), `${where(b)} ${P(0).life - l} ${tail()}`);
    b = put(bear, 0); l = P(1).life; want = [b]; yes = true; await cast(shock, 1, 'R'); await drain();
    ok('…a creature of yours is not warded by their Squelcher', P(1).life === l, `${P(1).life - l}`);
    start(); a = put(terror, 1); await toMain(); l = P(0).life; want = [a]; yes = true; await cast(shock, 0, 'R'); await drain();
    ok('Terror of the Peaks: an opponent\'s spell that targets it costs 3 life more', P(0).life === l - 3 && a.dmg === 2 && said(/Ann pays 3 life to aim Test Shock at Test Terror/), `${P(0).life - l} ${a.dmg} ${tail()}`);
    b = put(bear, 0); l = P(0).life; want = [b]; await cast(shock, 0, 'R'); await drain();
    ok('…a spell aimed elsewhere costs nothing more', P(0).life === l && where(b) === 'graveyard', `${P(0).life - l}`);

    // ---------- Maskwood Nexus ----------
    start(); a = put(elflord, 0); b = put(bear, 0); z = put(bear, 1);
    ok('without Maskwood Nexus a Bear is no Elf', pt(b, 0).join('/') === '2/2', pt(b, 0).join('/'));
    put(nexus, 0);
    ok('Maskwood Nexus: your creatures are every creature type (an Elf lord pumps your Bear, not theirs)', pt(b, 0).join('/') === '3/3' && pt(z, 1).join('/') === '2/2', `${pt(b, 0).join('/')} ${pt(z, 1).join('/')}`);
    await toMain(); l = P(0).life; await cast(bear, 0, 'GG'); await drain();
    ok('…a creature spell you cast is an Elf spell', P(0).life === l + 1, `${P(0).life - l} ${tail()}`);
    g = give(beast, 0, 'library'); pickCards = async (t2, items) => items.filter(i => i.uid === g.uid).map(i => i.uid); await cast(dragoncall, 0, 'R'); await drain();
    ok('…a creature card in your library is a Dragon card', where(g) === 'hand', `${where(g)} ${tail()}`);
    start(); g = give(beast, 0, 'library'); await toMain(); pickCards = async (t2, items) => items.filter(i => i.uid === g.uid).map(i => i.uid); await cast(dragoncall, 0, 'R'); await drain();
    ok('…without the Nexus it is not', where(g) === 'library', `${where(g)} ${tail()}`);
    pickCards = async (t2, items, o) => items.slice(0, (o && o.need) || 1).map(i => i.uid);

    // ---------- Underworld Breach ----------
    start(); await toMain(); g = give(shock, 0, 'graveyard'); const fill = [give(land, 0, 'graveyard'), give(land, 0, 'graveyard'), give(bear, 0, 'graveyard')];
    ok('without Underworld Breach a card in the graveyard has no escape', !escapeOf(shock, 0));
    a = put(breach, 0); es = escapeOf(shock, 0);
    ok('Underworld Breach: a nonland card in your graveyard has escape — its mana cost and three other cards', !!es && es.mana === '{R}' && es.n === 3 && !escapeOf(land, 0) && !escapeOf(shock, 1), JSON.stringify(es));
    b = put(bear, 1); want = [b]; mana(0, 'R'); await playCard(findInst(g.uid), { alt: es.mana, kw: 'escape', exileGy: es.n }); await drain();
    ok('…cast from the graveyard: three other cards exiled, the spell resolves and returns to the graveyard', where(b) === 'graveyard' && fill.every(q => where(q) === 'exile') && where(g) === 'graveyard', `${where(b)} ${fill.map(where)} ${where(g)} ${tail()}`);
    mana(0, 'R'); n0 = P(0).z.stack.length; await playCard(findInst(g.uid), { alt: es.mana, kw: 'escape', exileGy: es.n }); await drain();
    ok('…with fewer than three other cards it can\'t escape', where(g) === 'graveyard' && !stackItems().length && toasts.some(q => /can't escape/i.test(q)), `${where(g)} ${toasts.slice(-1)}`);
    await turn(); await drain();
    ok('…and it is sacrificed at the beginning of the end step', where(a) === 'graveyard', where(a));

    // ---------- "if you cast it" is asked of the creature that entered ----------
    start(); await toMain(); a = put(sibsig, 0); y = await cast(bear, 0, 'G'); await drain(); await wait(80); await drain();
    ok('The Sibsig Ceremony: a creature you cast is destroyed and you get one Zombie Druid — and that is the end of it', where(y) === 'graveyard' && toks(0, /Zombie/).length === 1 && !stackItems().length, `${where(y)} ${toks(0, /Zombie/).length} ${stackItems().length} ${tail()}`);
    g = give(beast, 0, 'hand'); n0 = G.log.length; moveInst(g.uid, 0, 'battlefield'); checkState(); await drain();
    ok('…a creature put onto the battlefield without being cast sets nothing off', where(g) === 'battlefield' && toks(0, /Zombie/).length === 1 && !G.log.slice(n0).some(e => /Ceremony.*trigger/i.test(e.msg)), tail());
    start(); await toMain(); a = put(augment, 0); g = give(bear, 0, 'hand'); moveInst(g.uid, 0, 'battlefield'); checkState(); await drain();
    ok('"if it wasn\'t cast": a creature put onto the battlefield counts', (a.counters['+1/+1'] || 0) === 1, `${JSON.stringify(a.counters)} ${tail()}`);
    await cast(bear, 0, 'GG'); await drain();
    ok('…a creature you cast does not', (a.counters['+1/+1'] || 0) === 1, `${JSON.stringify(a.counters)} ${tail()}`);
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
