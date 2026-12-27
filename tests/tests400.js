// @memory-storage
// Cards found by playing the whole library: "Tap those creatures" after damage to each creature (Thundermaw Hellkite), "Those creatures are Vampires" (Shilgengar),
// a fused split card whose second half names itself (Toil // Trouble), a sorcery with nothing but keywords (Throes of Chaos), a flashback cost with X cards (Conflagrate), and a creature that takes a
// name (Tenth District Hero). Real Oracle text. Nothing may be left to do by hand. A picture address is escaped. So is the text of a "no target" choice. A bot can hit a planeswalker, and its triggers always take a legal target. Expected: 22 checks.
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const mk = (name, type, mana, text, pt, cmc, more) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: cmc || 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '', ...(more || {}) });
    const land = mk('Wastes', 'Basic Land', '', '{T}: Add {C}.');
    const bear = mk('Grizzly Bears', 'Creature — Bear', '{1}{G}', '', '2/2', 2), beast = mk('Test Beast', 'Creature — Beast', '{3}{G}', '', '4/4', 4);
    const bolt = mk('Lightning Bolt', 'Instant', '{R}', 'Lightning Bolt deals 3 damage to any target.', '', 1), shock = mk('Shock', 'Instant', '{R}', 'Shock deals 2 damage to any target.', '', 1);
    const rat = mk('Test Rat', 'Creature — Rat', '{1}', '', '1/1', 1);
    Cards.add([land, bear, beast, bolt, shock, rat]);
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

    const byHand = () => G.log.filter(e => /by hand|Not done by the game/i.test(e.msg)).map(e => e.msg).join(' | '), cur = y => findInst(y.uid), life = i => P(i).life;
    const typ = y => typeOf(cur(y).x), tk = (p, n) => P(p).z.battlefield.filter(y => y.card.name === n).length;
    const wurm = mk("Craw Wurm", "Creature — Wurm", "{4}{G}{G}", "", "6/4", 6), air = mk("Air Elemental", "Creature — Elemental", "{3}{U}{U}", "Flying", "4/4", 5);
    const thunder = mk("Thundermaw Hellkite", "Creature — Dragon", "{3}{R}{R}", "Flying\nHaste (This creature can attack and {T} as soon as it comes under your control.)\nWhen this creature enters, it deals 1 damage to each creature with flying your opponents control. Tap those creatures.", "5/5", 5);
    const shil = mk("Shilgengar, Sire of Famine", "Legendary Creature — Elder Demon", "{3}{B}{B}", "Flying\nSacrifice another creature: Create a Blood token. If you sacrificed an Angel this way, create a number of Blood tokens equal to its toughness instead.\n{W/B}{W/B}{W/B}, Sacrifice six Blood tokens: Return each creature card from your graveyard to the battlefield with a finality counter on it. Those creatures are Vampires in addition to their other types.", "6/6", 5);
    const toil = mk("Toil // Trouble", "Sorcery // Sorcery", "{2}{B} // {2}{R}", "Toil: Target player draws two cards and loses 2 life.\nFuse (You may cast one or both halves of this card from your hand.)\n\nTrouble: Trouble deals damage to target player equal to the number of cards in that player's hand.\nFuse (You may cast one or both halves of this card from your hand.)", "", 6, {"layout":"split","bmana":"{2}{R}"});
    const throes = mk("Throes of Chaos", "Sorcery", "{3}{R}", "Cascade (When you cast this spell, exile cards from the top of your library until you exile a nonland card that costs less. You may cast it without paying its mana cost. Put the exiled cards on the bottom in a random order.)\nRetrace (You may cast this card from your graveyard by discarding a land card in addition to paying its other costs.)", "", 4);
    const hero = mk("Tenth District Hero", "Creature — Human", "{1}{W}", "{1}{W}, Collect evidence 2: This creature becomes a Human Detective with base power and toughness 4/4 and gains vigilance.\n{2}{W}, Collect evidence 4: If this creature is a Detective, it becomes a legendary creature named Mileva, the Stalwart, it has base power and toughness 5/5, and it gains \"Other creatures you control have indestructible.\"", "2/3", 2);
    const conf = mk("Conflagrate", "Sorcery", "{X}{X}{R}", "Conflagrate deals X damage divided as you choose among any number of targets.\nFlashback—{R}{R}, Discard X cards. (You may cast this card from your graveyard for its flashback cost. Then exile it.)", "", 1);
    Cards.add([wurm, air, thunder, shil, toil, throes, hero, conf]);
    let a, b, c, x;

    start(); a = put(air, 1); b = put(bear, 1); x = await cast(thunder);
    ok('Thundermaw Hellkite deals 1 damage to the flier only', cur(a).x.dmg === 1 && !cur(b).x.dmg, cur(a).x.dmg + '/' + cur(b).x.dmg);
    ok('…and taps that flier, not itself nor the creature without flying', !!cur(a).x.tapped && !cur(b).x.tapped && !cur(x).x.tapped, [a, b, x].map(y => !!cur(y).x.tapped).join());

    start(); x = put(shil); a = give(wurm, 0, 'graveyard'); makeTok(0, tokenCardOf({ named: 'blood' }), 6); await use(x, /six Blood/);
    ok('Shilgengar: six Blood tokens bring the creature card back with a finality counter', where(a) === 'battlefield' && cur(a).x.counters.finality === 1 && tk(0, 'Blood') === 0, where(a) + ' ' + tk(0, 'Blood'));
    ok('…as a Vampire (one of them, not "Vampires")', /— Wurm Vampire$/.test(typ(a)), typ(a));

    start(); for (let k = 0; k < 3; k++) give(bolt, 1); x = give(toil); want = [{ p: 0 }, { p: 1 }]; { const i = partsOf(cur(x).x, 'hand').findIndex(q => q.view === 'fuse'); ok('Toil // Trouble can be cast with both halves together', i >= 0, String(i)); await menu(x, 'x:part:' + i); }
    ok('Toil: I drew two and lost 2 life', life(0) === 38 && hand(0) === 2, life(0) + ' ' + hand(0));
    ok('Trouble: damage equal to the number of cards in the other hand', life(1) === 37, String(life(1)));
    ok('…with nothing left to do by hand', !byHand(), byHand());

    start(); give(shock, 0, 'library'); want = [{ p: 1 }]; yes = true; await cast(throes);
    ok('Throes of Chaos cascades into Shock and leaves nothing to do by hand', life(1) === 38 && !byHand(), life(1) + ' ' + byHand());

    start(); x = give(conf, 0, 'graveyard'); for (let k = 0; k < 3; k++) give(bear); text = '3'; want = [{ p: 1 }]; { const it = []; ctxExtra(it, cur(x)); const q = it.find(i => /flashback/i.test(i[0])); ok('Conflagrate offers its flashback', !!q, it.map(i => i[0]).join(' | ')); many = P(0).z.hand.map(y => y.uid); if (q) await menu(x, q[1]); }
    ok('Conflagrate: the flashback cost is paid by the game, nothing by hand', !byHand() && where(x) === 'exile', where(x) + ' ' + byHand());

    start(); x = put(hero); const be = s => effectProgram(s), pr = be('it becomes a legendary creature named Mileva, the Stalwart, it has base power and toughness 5/5, and it gains "Other creatures you control have indestructible."');
    ok('Tenth District Hero: its second change is read in full', !!pr && pr.steps.length > 0 && !(pr.manual || []).length, JSON.stringify((pr || {}).manual));
    // a card's picture address can come from another player's browser: it must stay an address
    { const box = document.createElement('div'); box.innerHTML = frameHTML({ name: 'X', mana: '', type: '', text: '', pt: '', art: `x')"><img src=x onerror="window.__hacked=1"><i a="` }); await wait(100);
      ok('a picture address cannot add anything to the page', !window.__hacked && !box.querySelector('img, i') && box.querySelectorAll('.fa').length === 1, box.innerHTML.slice(0, 200));
      box.innerHTML = frameHTML({ name: 'X', mana: '', type: '', text: '', pt: '', art: 'https://example.com/a%20b.jpg?x=1&y=2' });
      ok('…and an ordinary one still shows', box.querySelector('.fa').style.backgroundImage === 'url("https://example.com/a%20b.jpg?x=1&y=2")', box.querySelector('.fa').style.backgroundImage); }
    // the words on the "no target" button can come from another player's browser as well
    start(); asked.length = 0; optPick = 0; await listTarget('Which one?', [{ k: 'player', p: 0 }], '<img src=x onerror="window.__hacked=1">');
    ok('the text of a "no target" choice is shown as text', asked.length === 1 && !/<img/.test(asked[0]) && /&lt;img/.test(asked[0]), asked.join(' / '));
    // a bot whose damage may only go to a planeswalker (Questing Beast) used to choose nothing at all
    { start(); const pw = mk('Test Walker', 'Legendary Planeswalker — Jace', '{3}', '+1: Draw a card.', '', 3, { loy: '5' }), w1 = put(pw, 1, { counters: { loyalty: 5 } }), pr2 = effectProgram('it deals 4 damage to target planeswalker an opponent controls.'), c2 = candidates(pr2.T[0], 0, null), t2 = botTarget(pr2, 0, c2, 0, 0);
      ok('a bot deals the damage to a planeswalker when only that can be hit', c2.length === 1 && !!t2 && t2.uid === w1.uid, c2.length + ' ' + JSON.stringify(t2)); }
    // a bot's trigger always takes a legal target (rule 603.3d), and what hurts is aimed at an opponent
    { start(); const w1 = put(beast, 1), mine = put(bear, 0), tgOf = (t, p = 0) => { const q = effectProgram(t), c = candidates(q.T[0], p, null); return botTarget(q, 0, c, p, 0) || botMust(q, 0, c, p); }, un = t => (tgOf(t) || {}).uid;
      ok('a bot exiles an opponent\'s permanent "until this leaves the battlefield"', un('exile target nonland permanent an opponent controls until this enchantment leaves the battlefield.') === w1.uid && un('exile another target nonland permanent until this enchantment leaves the battlefield.') === w1.uid);
      ok('a bot goads, and makes discard, an opponent and not itself', un('goad target creature.') === w1.uid && (tgOf('target player reveals their hand. You choose a nonland card from it. That player discards that card.') || {}).p === 1 && (tgOf('target player sacrifices a creature of their choice.') || {}).p === 1);
      ok('a bot takes the only legal target, also when it would rather not', un('put two -1/-1 counters on target creature you control.') === mine.uid && (tgOf('target opponent creates two 3/3 green Centaur creature tokens.') || {}).p === 1);
      ok('…but leaves out a "you may" that would only hurt', tgOf('you may return target creature you control to its owner\'s hand.') === null); }
    // "choose NCR or Legion": a side whose name is all capitals was not remembered, so neither side ever triggered
    { start(); const dam = mk('Battle of Hoover Dam', 'Enchantment', '{3}{W}', "As this enchantment enters, choose NCR or Legion.\n• NCR — At the beginning of your end step, return target creature card with mana value 3 or less from your graveyard to the battlefield with a finality counter on it.\n• Legion — Whenever a creature you control dies, put two +1/+1 counters on target creature you control.", '', 4); optPick = 0; const d1 = await cast(dam); await wait(100);
      ok('Battle of Hoover Dam remembers the side that was chosen', (cur(d1) || {}).chosenMode === 'NCR' || (findInst(d1.uid) || { x: {} }).x.chosenMode === 'NCR', JSON.stringify((findInst(d1.uid) || { x: {} }).x.chosenMode)); }
    ok('no error while all of this was played', !window.__errs.length, window.__errs.join(' | ').slice(0, 200));
  } catch (e) { out.push('EXCEPTION ' + e.message + '\n' + (e.stack || '')); }
  document.body.insertAdjacentHTML('beforeend', '<pre id="testout">' + esc(out.concat(window.__errs.map(e => 'ERROR ' + e)).join('\n')) + '\nEND</pre>');
}, 1500));
