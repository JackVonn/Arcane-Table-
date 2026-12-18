// Chain Lightning / Chain Stasis / String of Disappearances, Kaervek's Torch, Verity Circle (and: two bots never copy for ever)
//   bash run.sh tests119.js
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
    const chain = mk('Chain Lightning', 'Sorcery', '{R}', 'Chain Lightning deals 3 damage to any target. Then that player or that permanent\'s controller may pay {R}{R}. If the player does, they may copy this spell and may choose a new target for that copy.', '', 1);
    const stasis = mk('Chain Stasis', 'Instant', '{U}', "You may tap or untap target creature. Then that creature's controller may pay {2}{U}. If the player does, they may copy this spell and may choose a new target for that copy.", '', 1);
    const string = mk('String of Disappearances', 'Instant', '{U}', "Return target creature to its owner's hand. Then that creature's controller may pay {U}{U}. If the player does, they may copy this spell and may choose a new target for that copy.", '', 1);
    const torch = mk("Kaervek's Torch", 'Sorcery', '{X}{R}', "As long as Kaervek's Torch is on the stack, spells that target it cost {2} more to cast.\nKaervek's Torch deals X damage to any target.", '', 1);
    const negate = mk('Test Counter', 'Instant', '{U}{U}', 'Counter target spell.', '', 2);
    const circle = mk('Verity Circle', 'Enchantment', '{2}{U}', "Whenever a creature an opponent controls becomes tapped, if it isn't being declared as an attacker, you may draw a card.\n{4}{U}: Tap target creature without flying.", '', 3);
    const redA = mk('Test Red A', 'Creature — Goblin', '{1}{R}', '', '2/1', 2);
    const mtn = mk('Test Mountain', 'Basic Land — Mountain', '', '({T}: Add {R}.)', '', 0);
    const all = [chain, stasis, string, torch, negate, circle, redA, mtn];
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
    const logHas = (re, from) => G.log.slice(from || 0).some(l => re.test(l.msg));
    for (const c of [chain, stasis, string, torch, circle]) ok(`${c.name}: nothing is left to the players`, !unread(c), unread(c));

    // ---------- Chain Lightning ----------
    // 1. it kills the creature, its controller pays {R}{R} and copies it at the caster
    start(); y = put(bear, 1); want = [{ uid: y.uid }, { p: 0 }]; yes = true; mana(1, 'RR'); let g = G.log.length;
    await cast(chain, 0, 'R');
    ok('the 3 damage kills the 2/2', where(y) === 'graveyard', where(y));
    ok('its controller paid {R}{R}, copied the spell and sent it at the caster: 3 damage', P(0).life === 37 && left(1) === 0, `life ${P(0).life} pool ${left(1)} ${toasts.slice(-2)}`);
    ok('…and nothing was left to do by hand', !logHas(/by hand/i, g), G.log.slice(g).filter(l => /by hand/i.test(l.msg)).map(l => l.msg).join(' / '));
    // 2. said no
    start(); y = put(bear, 1); want = [{ uid: y.uid }, { p: 0 }]; yes = m => !/pay \{R\}\{R\}/.test(m); mana(1, 'RR');
    await cast(chain, 0, 'R');
    ok('if they say no, nothing is copied', where(y) === 'graveyard' && P(0).life === 40 && left(1) === 2, `life ${P(0).life} pool ${left(1)}`);
    // 3. no mana
    start(); y = put(bear, 1); want = [{ uid: y.uid }, { p: 0 }]; yes = true;
    await cast(chain, 0, 'R');
    ok('without {R}{R} they cannot pay, so nothing is copied', P(0).life === 40, `life ${P(0).life}`);
    // 4. aimed at a player
    start(); want = [{ p: 1 }, { p: 0 }]; yes = true; mana(1, 'RR');
    await cast(chain, 0, 'R');
    ok('aimed at a player: that player takes 3, then pays and copies it back: the caster takes 3', P(1).life === 37 && P(0).life === 37, `${P(0).life}/${P(1).life}`);
    // 5. the copy can be copied again
    start(); want = [{ p: 1 }, { p: 0 }, { p: 1 }]; yes = true; mana(1, 'RR');
    await cast(chain, 0, 'RRR');
    ok('…and the caster may pay {R}{R} to copy the copy: 3, 3 and 3 again', P(1).life === 34 && P(0).life === 37, `${P(0).life}/${P(1).life}`);
    // 6. a bot pays and sends it back
    start(); P(1).bot = true; y = put(bear, 1); want = [{ uid: y.uid }]; yes = true; mana(1, 'RR');
    await cast(chain, 0, 'R');
    ok('a bot that can pay {R}{R} copies it and aims it at the caster', P(0).life === 37 && where(y) === 'graveyard', `life ${P(0).life} ${where(y)}`);

    // 7. two bots with all the mana in the world do not copy for ever
    start(); P(0).bot = true; P(1).bot = true; for (let i = 0; i < 30; i++) { put(mtn, 0); put(mtn, 1); } g = G.log.length;
    await cast(chain, 0, 'R');
    const copies = G.log.slice(g).filter(l => / and copies Chain Lightning/.test(l.msg)).length;
    ok('two bots with plenty of mana stop copying after six copies, and the stack is empty', copies === 6 && !stackItems().length, `${copies} copies, stack ${stackItems().length}, life ${P(0).life}/${P(1).life}`);

    // ---------- Chain Stasis / String of Disappearances ----------
    start(); y = put(bear, 1); want = [{ uid: y.uid }]; yes = true; g = G.log.length;
    await cast(string, 0, 'U');
    ok('String of Disappearances returns the creature to its owner\'s hand (no mana to copy)', where(y) === 'hand', where(y));
    start(); y = put(bear, 1); b = put(redA, 1); want = [{ uid: y.uid }, { uid: b.uid }]; yes = true; mana(1, 'UU');
    await cast(string, 0, 'U');
    ok('…with {U}{U} its controller copies it and bounces another creature: two creatures in hand', where(y) === 'hand' && where(b) === 'hand' && left(1) === 0, `${where(y)} ${where(b)} pool ${left(1)}`);

    // ---------- Kaervek's Torch ----------
    start(); x = give(torch, 0); moveInst(x.uid, 0, 'stack');
    const withT = costCut(negate, 1, [{ k: 'spell', uid: x.uid, p: 0 }], true), noT = costCut(negate, 1, [], true);
    ok('a spell that targets Kaervek\'s Torch on the stack costs {2} more', withT.more === 2 && noT.more === 0, `${withT.more} ${noT.more}`);
    const other = give(bear, 0); moveInst(other.uid, 0, 'stack');
    ok('…but not a spell that targets another spell', costCut(negate, 1, [{ k: 'spell', uid: other.uid, p: 0 }], true).more === 0);
    moveInst(x.uid, 0, 'graveyard'); moveInst(other.uid, 0, 'graveyard');
    start(); y = put(bear, 1); want = [{ p: 1 }]; text = '2'; yes = true; await cast(torch, 0, 'RCC');
    ok('Kaervek\'s Torch still deals X damage (X = 2)', P(1).life === 38, `${P(1).life}`);

    // ---------- Verity Circle: the condition reads ----------
    start(); lib(0, 8); lib(1, 8); x = put(circle, 0); y = put(bear, 1); yes = true; const h0 = hand(0); y.tapped = true; render(); await settle();
    ok('Verity Circle: a creature that becomes tapped draws a card', hand(0) === h0 + 1, `${hand(0) - h0}`);
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
