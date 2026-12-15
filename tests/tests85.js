// Animate Dead, Dance of the Dead and Necromancy as they are worded now; Syr Konrad;
// cards put into a graveyard from anywhere, and cards leaving a graveyard.
//   bash run.sh tests85.js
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
    const animate = mk('Test Animate', 'Enchantment — Aura', '{1}{B}', 'Enchant creature card in a graveyard\nWhen this Aura enters, if it\'s on the battlefield, it loses "enchant creature card in a graveyard" and gains "enchant creature put onto the battlefield with this Aura." Return enchanted creature card to the battlefield under your control and attach this Aura to it. When this Aura leaves the battlefield, that creature\'s controller sacrifices it.\nEnchanted creature gets -1/-0.', '', 2);
    const dance = mk('Test Dance', 'Enchantment — Aura', '{1}{B}', 'Enchant creature card in a graveyard\nWhen this Aura enters, if it\'s on the battlefield, it loses "enchant creature card in a graveyard" and gains "enchant creature put onto the battlefield with this Aura." Put enchanted creature card onto the battlefield tapped under your control and attach this Aura to it. When this Aura leaves the battlefield, that creature\'s controller sacrifices it.\nEnchanted creature gets +1/+1 and doesn\'t untap during its controller\'s untap step.', '', 2);
    const necromancy = mk('Test Necromancy', 'Enchantment', '{2}{B}', 'When this enchantment enters, if it\'s on the battlefield, it becomes an Aura with "enchant creature put onto the battlefield with Test Necromancy." Put target creature card from a graveyard onto the battlefield under your control and attach this enchantment to it. When this enchantment leaves the battlefield, that creature\'s controller sacrifices it.', '', 3);
    const konrad = mk('Test Konrad', 'Legendary Creature — Human Knight', '{3}{B}{B}', 'Whenever another creature dies, or a creature card is put into a graveyard from anywhere other than the battlefield, or a creature card leaves your graveyard, Test Konrad deals 1 damage to each opponent.\n{1}{B}: Each player mills a card.', '5/4', 5);
    const vulture = mk('Test Vulture', 'Creature — Zombie Bird', '{3}{B}{G}', 'Flying\nWhenever a card is put into an opponent\'s graveyard from anywhere, put a +1/+1 counter on this creature.', '3/3', 5);
    const sower = mk('Test Sower', 'Creature — Elf Druid', '{2}{G}', 'Whenever one or more land cards are put into your graveyard from anywhere, create a 0/1 green Plant creature token.', '3/3', 3);
    const stalker = mk('Test Stalker', 'Creature — Horror', '{1}{U}', 'Whenever a card leaves your graveyard, you gain 1 life.', '1/1', 2);
    const mill = mk('Test Mill', 'Sorcery', '{U}', 'Target player mills three cards.', '', 1);
    const scoop = mk('Test Scoop', 'Instant', '{1}', 'Exile target card from a graveyard.', '', 1);
    const regrow = mk('Test Regrowth', 'Sorcery', '{G}', 'Return target card from your graveyard to your hand.', '', 1);
    const all = [land, bear, beast, relic, shock, animate, dance, necromancy, konrad, vulture, sower, stalker, mill, scoop, regrow];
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
    let a, t, n0, g, g2, z;

    for (const c of [animate, necromancy, konrad, vulture, sower, stalker]) ok(`${c.name}: no line is left unread`, !unread(c), unread(c));

    // ---------- Animate Dead as it is worded now ("this Aura") ----------
    start(); g = give(beast, 1, 'graveyard'); y = await cast(animate, 0, 'BB'); await drain();
    ok('Animate Dead ("this Aura"): the creature card returns under your control, enchanted, with -1/-0', where(g) === 'battlefield' && seat(g) === 0 && where(y) === 'battlefield' && y.att === g.uid && pt(g, 0).join('/') === '3/4', `${where(g)} ${seat(g)} ${where(y)} ${y.att === g.uid} ${where(g) === 'battlefield' ? pt(g, 0).join('/') : ''} ${tail()}`);
    toGrave(y); checkState(); await drain();
    ok('…when the Aura leaves, the creature is sacrificed', where(g) === 'graveyard' && seat(g) === 1, `${where(g)} ${seat(g)} ${tail()}`);
    start(); g = give(bear, 0, 'graveyard'); y = await cast(dance, 0, 'BB'); await drain();
    ok('Dance of the Dead: it comes back tapped, with +1/+1', where(g) === 'battlefield' && g.tapped === true && y.att === g.uid && pt(g, 0).join('/') === '3/3', `${where(g)} ${g.tapped} ${y.att === g.uid} ${where(g) === 'battlefield' ? pt(g, 0).join('/') : ''} ${tail()}`);
    start(); g = give(beast, 1, 'graveyard'); y = await cast(necromancy, 0, 'BBB'); await drain();
    ok('Necromancy ("this enchantment"): the same', where(g) === 'battlefield' && seat(g) === 0 && y.att === g.uid, `${where(g)} ${seat(g)} ${y.att === g.uid} ${tail()}`);

    // ---------- Syr Konrad ----------
    start(); lib(0); lib(1); a = put(konrad, 0); b = put(bear, 1); l = P(1).life; lf = P(0).life; want = [b]; await cast(shock, 0, 'R'); await drain();
    ok('Syr Konrad: another creature dies — 1 damage to each opponent, once', where(b) === 'graveyard' && P(1).life === l - 1 && P(0).life === lf && !said(/by hand/i), `${where(b)} ${P(1).life - l} ${P(0).life - lf} ${tail()}`);
    g = give(bear, 0, 'library'); g2 = give(beast, 1, 'library'); l = P(1).life; await use(a, /mills a card/, 'BB'); await drain();
    ok('…a creature card is milled into each graveyard: 1 damage for each', where(g) === 'graveyard' && where(g2) === 'graveyard' && P(1).life === l - 2, `${where(g)} ${where(g2)} ${P(1).life - l} ${tail()}`);
    l = P(1).life; await use(a, /mills a card/, 'BB'); await drain();
    ok('…land cards milled: nothing', P(1).life === l, `${P(1).life - l}`);
    l = P(1).life; want = [g]; choose(/Grizzly/); await cast(regrow, 0, 'G'); await drain();
    ok('…a creature card leaves your graveyard: 1 damage', where(g) === 'hand' && P(1).life === l - 1, `${where(g)} ${P(1).life - l} ${tail()}`);
    l = P(1).life; want = [g2]; choose(/Test Beast/); await cast(scoop, 0, 'C'); await drain(); optPick = 0;
    ok('…a creature card leaves an opponent\'s graveyard: nothing', where(g2) === 'exile' && P(1).life === l, `${where(g2)} ${P(1).life - l} ${tail()}`);

    // ---------- other graveyard watchers ----------
    start(); lib(0); lib(1); a = put(vulture, 0); want = [{ p: 1 }]; await cast(mill, 0, 'U'); await drain();
    ok('"Whenever a card is put into an opponent\'s graveyard from anywhere": three cards milled, three counters', (a.counters['+1/+1'] || 0) === 3, `${JSON.stringify(a.counters)} ${tail()}`);
    b = put(bear, 1); want = [b]; await cast(shock, 0, 'R'); await drain();
    ok('…a creature of theirs dying counts as well; your own spell going to your graveyard does not', (a.counters['+1/+1'] || 0) === 4, JSON.stringify(a.counters));
    start(); lib(0); lib(1); a = put(sower, 0); want = [{ p: 0 }]; await cast(mill, 0, 'U'); await drain();
    ok('"Whenever one or more land cards are put into your graveyard from anywhere": one Plant for three lands milled at once', toks(0, /Plant/).length === 1, `${toks(0, /Plant/).length} ${tail()}`);
    want = [{ p: 1 }]; await cast(mill, 0, 'U'); await drain();
    ok('…an opponent\'s lands: none', toks(0, /Plant/).length === 1, `${toks(0, /Plant/).length}`);
    start(); lib(0); a = put(stalker, 0); g = give(bear, 0, 'graveyard'); l = P(0).life; want = [g]; choose(/Grizzly/); await cast(regrow, 0, 'G'); await drain(); optPick = 0;
    ok('"Whenever a card leaves your graveyard"', where(g) === 'hand' && P(0).life === l + 1, `${where(g)} ${P(0).life - l} ${tail()}`);
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
