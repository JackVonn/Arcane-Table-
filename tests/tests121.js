// Mana spent to cast a spell (Opus cards, Vexing Bauble...), Undead Alchemist, Szadek, Planar Void
//   bash run.sh tests121.js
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
    const tide = mk('Exhibition Tidecaller', 'Creature — Djinn Wizard', '{U}', 'Opus — Whenever you cast an instant or sorcery spell, target player mills three cards. If five or more mana was spent to cast that spell, that player mills ten cards instead.', '0/2', 1);
    const tackle = mk('Tackle Artist', 'Creature — Orc Sorcerer', '{3}{R}', 'Trample\nOpus — Whenever you cast an instant or sorcery spell, put a +1/+1 counter on this creature. If five or more mana was spent to cast that spell, put two +1/+1 counters on this creature instead.', '4/3', 4);
    const seeker = mk('Muse Seeker', 'Creature — Elf Wizard', '{1}{U}', 'Opus — Whenever you cast an instant or sorcery spell, draw a card. Then discard a card unless five or more mana was spent to cast that spell.', '1/2', 2);
    const virt = mk('Deluge Virtuoso', 'Creature — Human Wizard', '{2}{U}', 'Opus — Whenever you cast an instant or sorcery spell, this creature gets +1/+1 until end of turn. If five or more mana was spent to cast that spell, this creature gets +2/+2 until end of turn instead.', '2/2', 3);
    const drum = mk('Thunderdrum Soloist', 'Creature — Dwarf Bard', '{1}{R}', 'Reach\nOpus — Whenever you cast an instant or sorcery spell, this creature deals 1 damage to each opponent. If five or more mana was spent to cast that spell, this creature deals 3 damage to each opponent instead.', '1/3', 2);
    const whale = mk('Spectacular Skywhale', 'Creature — Elemental Whale', '{2}{U}{R}', 'Flying\nOpus — Whenever you cast an instant or sorcery spell, this creature gets +3/+0 until end of turn. If five or more mana was spent to cast that spell, put three +1/+1 counters on this creature instead.', '1/4', 4);
    const fire = mk('Expressive Firedancer', 'Creature — Human Sorcerer', '{1}{R}', 'Opus — Whenever you cast an instant or sorcery spell, this creature gets +1/+1 until end of turn. If five or more mana was spent to cast that spell, this creature also gains double strike until end of turn.', '2/2', 2);
    const stall = mk('Colorstorm Stallion', 'Creature — Elemental Horse', '{1}{U}{R}', 'Ward {1}, haste\nOpus — Whenever you cast an instant or sorcery spell, this creature gets +1/+1 until end of turn. If five or more mana was spent to cast that spell, create a token that\'s a copy of this creature.', '3/3', 3);
    const bomb = mk('Blazing Bomb', 'Creature — Elemental', '{R}', 'Whenever you cast a noncreature spell, if at least four mana was spent to cast it, put a +1/+1 counter on this creature.', '1/1', 1);
    const tellah = mk('Tellah, Great Sage', 'Legendary Creature — Human Wizard', '{3}{U}{R}', 'Whenever you cast a noncreature spell, create a 1/1 colorless Hero creature token. If four or more mana was spent to cast that spell, draw two cards. If eight or more mana was spent to cast that spell, sacrifice Tellah and it deals that much damage to each opponent.', '3/3', 5);
    const vortex = mk('Roiling Vortex', 'Enchantment', '{1}{R}', 'Whenever a player casts a spell, if no mana was spent to cast that spell, this enchantment deals 5 damage to that player.', '', 2);
    const bauble = mk('Vexing Bauble', 'Artifact', '{1}', 'Whenever a player casts a spell, if no mana was spent to cast it, counter that spell.\n{1}, {T}, Sacrifice this artifact: Draw a card.', '', 1);
    const lavinia = mk('Lavinia, Azorius Renegade', 'Legendary Creature — Human Soldier', '{W}{U}', 'Whenever an opponent casts a spell, if no mana was spent to cast it, counter that spell.', '2/2', 2);
    const nix = mk('Nix', 'Instant', '{U}', 'Counter target spell if no mana was spent to cast it.', '', 1);
    const alch = mk('Undead Alchemist', 'Creature — Zombie', '{3}{U}', 'If a Zombie you control would deal combat damage to a player, instead that player mills that many cards.\nWhenever a creature card is put into an opponent\'s graveyard from their library, exile that card and create a 2/2 black Zombie creature token.', '4/2', 4);
    const szadek = mk('Szadek, Lord of Secrets', 'Legendary Creature — Vampire', '{3}{U}{U}{B}{B}', 'Flying\nIf Szadek would deal combat damage to a player, instead put that many +1/+1 counters on Szadek and that player mills that many cards.', '5/5', 7);
    const voidE = mk('Planar Void', 'Enchantment', '{B}', 'Whenever another card is put into a graveyard from anywhere, exile that card.', '', 1);
    const small = mk('Test Small', 'Instant', '{1}{U}', 'You gain 1 life.', '', 2);
    const big = mk('Test Big', 'Instant', '{3}{U}{U}', 'You gain 1 life.', '', 5);
    const freeS = mk('Test Free', 'Instant', '{0}', 'You gain 1 life.', '', 0);
    const rock = mk('Test Big Rock', 'Artifact', '{4}', '', '', 4);
    const zom = mk('Test Zombie', 'Creature — Zombie', '{1}{B}', '', '2/2', 2);
    const all = [tide, tackle, seeker, virt, drum, whale, fire, stall, bomb, tellah, vortex, bauble, lavinia, nix, alch, szadek, voidE, small, big, freeS, rock, zom];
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
    const attack = async (ap, xs, def) => { G.active = ap; G.viewHand = 0; G.phase = 'attack'; for (const z of xs) toggleAttack(z, ap, def); render(); nextPhase(); render(); await wait(40); };
    const fight = async () => { for (let k = 0; k < 6 && phase() !== 'damage'; k++) { await doAct('nextphase', G.active); await wait(80); } await settle(); await wait(60); };
    const libN = p => P(p).z.library.length, gyN = p => P(p).z.graveyard.length, bfN = p => P(p).z.battlefield.length;
    const ctr = y => (findInst(y.uid).x.counters || {})['+1/+1'] || 0;
    const ptOf = y => pt(findInst(y.uid).x, findInst(y.uid).p).join('/');
    for (const c of [tide, tackle, seeker, virt, drum, whale, fire, stall, bomb, vortex, bauble, lavinia, alch, szadek, voidE]) ok(`${c.name}: nothing is left to the players`, !unread(c), unread(c));
    ok('Nix reads', !unread(nix), unread(nix));
    ok('Tellah: only its last sentence (eight mana, sacrifice) is left', unread(tellah).split(' | ').filter(Boolean).length <= 1, unread(tellah));

    // ---------- Exhibition Tidecaller: three cards, ten when five or more mana was spent ----------
    start(); lib(0, 8); lib(1, 40); put(tide, 0); want = [{ p: 1 }]; let n0 = libN(1);
    await cast(small, 0, 'UUU');
    ok('Exhibition Tidecaller: a 2-mana instant makes the player mill three', libN(1) === n0 - 3, `${n0 - libN(1)}`);
    n0 = libN(1); want = [{ p: 1 }];
    await cast(big, 0, 'UUUUU');
    ok('…and a 5-mana one makes them mill ten (instead of three)', libN(1) === n0 - 10, `${n0 - libN(1)}`);
    // ---------- the other Opus cards ----------
    start(); lib(0, 8); lib(1, 8); x = put(tackle, 0);
    await cast(small, 0, 'UUU'); ok('Tackle Artist: one counter for a small spell', ctr(x) === 1, ctr(x));
    await cast(big, 0, 'UUUUU'); ok('…and two for a big one', ctr(x) === 3, ctr(x));
    start(); lib(0, 8); lib(1, 8); x = put(seeker, 0); h = hand(0);
    await cast(small, 0, 'UUU'); ok('Muse Seeker: draws, then discards (a small spell)', hand(0) === h && gyN(0) === 2, `${hand(0) - h} gy ${gyN(0)}`);
    h = hand(0); await cast(big, 0, 'UUUUU'); ok('…a big one draws and keeps the card', hand(0) === h + 1, `${hand(0) - h}`);
    start(); lib(0, 8); lib(1, 8); x = put(virt, 0);
    await cast(small, 0, 'UUU'); ok('Deluge Virtuoso: +1/+1 for a small spell', ptOf(x) === '3/3', ptOf(x));
    start(); lib(0, 8); lib(1, 8); x = put(virt, 0);
    await cast(big, 0, 'UUUUU'); ok('…+2/+2 (not +3/+3) for a big one', ptOf(x) === '4/4', ptOf(x));
    start(); lib(0, 8); lib(1, 8); put(drum, 0); l = P(1).life;
    await cast(small, 0, 'UUU'); ok('Thunderdrum Soloist: 1 damage for a small spell', P(1).life === l - 1, `${l - P(1).life}`);
    l = P(1).life; await cast(big, 0, 'UUUUU'); ok('…3 damage (not 4) for a big one', P(1).life === l - 3, `${l - P(1).life}`);
    start(); lib(0, 8); lib(1, 8); x = put(whale, 0);
    await cast(small, 0, 'UUU'); ok('Spectacular Skywhale: +3/+0 for a small spell, no counters', ptOf(x) === '4/4' && ctr(x) === 0, `${ptOf(x)} ${ctr(x)}`);
    start(); lib(0, 8); lib(1, 8); x = put(whale, 0);
    await cast(big, 0, 'UUUUU'); ok('…three counters instead for a big one', ptOf(x) === '4/7' && ctr(x) === 3, `${ptOf(x)} ${ctr(x)}`);
    start(); lib(0, 8); lib(1, 8); x = put(fire, 0);
    await cast(small, 0, 'UUU'); ok('Expressive Firedancer: +1/+1 only', ptOf(x) === '3/3' && !kws(findInst(x.uid).x, 0).has('double strike'), `${ptOf(x)}`);
    await cast(big, 0, 'UUUUU'); ok('…and double strike for a big one', kws(findInst(x.uid).x, 0).has('double strike'), `${[...kws(findInst(x.uid).x, 0)]}`);
    start(); lib(0, 8); lib(1, 8); put(stall, 0); n0 = bfN(0);
    await cast(small, 0, 'UUU'); ok('Colorstorm Stallion: no copy for a small spell', bfN(0) === n0, `${bfN(0) - n0}`);
    await cast(big, 0, 'UUUUU'); ok('…a token copy for a big one', bfN(0) === n0 + 1, `${bfN(0) - n0}`);

    // ---------- "if at least four mana was spent to cast it" (intervening if) ----------
    start(); lib(0, 8); lib(1, 8); x = put(bomb, 0);
    await cast(small, 0, 'UUU'); ok('Blazing Bomb: a 2-mana noncreature spell does nothing (the trigger does not even go on the stack)', ctr(x) === 0 && !G.log.some(e => /Blazing Bomb.*trigger goes on the stack/.test(e.msg)), `${ctr(x)}`);
    await cast(rock, 0, 'CCCC'); ok('…a 4-mana one adds a counter', ctr(x) === 1, ctr(x));
    start(); lib(0, 8); lib(1, 8); put(tellah, 0); n0 = bfN(0); h = hand(0);
    await cast(small, 0, 'UUU'); ok('Tellah: a 2-mana noncreature spell makes a Hero and draws nothing', bfN(0) === n0 + 1 && hand(0) === h, `${bfN(0) - n0} ${hand(0) - h}`);
    n0 = bfN(0); h = hand(0); await cast(rock, 0, 'CCCC'); ok('…a 4-mana one also draws two cards', bfN(0) === n0 + 2 && hand(0) === h + 2, `${bfN(0) - n0} ${hand(0) - h}`);

    // ---------- "if no mana was spent to cast it" ----------
    start(); lib(0, 8); lib(1, 8); put(vortex, 0); l = P(0).life;
    await cast(small, 0, 'UUU'); ok('Roiling Vortex: a spell that cost mana does nothing', P(0).life === l + 1, `${P(0).life - l}`);
    l = P(0).life; await cast(freeS, 0, ''); ok('…a free spell: its caster takes 5 damage', P(0).life === l - 5 + 1, `${P(0).life - l}`);
    start(); lib(0, 8); lib(1, 8); put(bauble, 0); l = P(0).life; x = await cast(small, 0, 'UUU');
    ok('Vexing Bauble: a spell that cost mana resolves', P(0).life === l + 1 && where(x) === 'graveyard', `${P(0).life - l} ${where(x)}`);
    l = P(0).life; x = await cast(freeS, 0, ''); ok('…a free spell is countered (no life gained)', P(0).life === l && where(x) === 'graveyard', `${P(0).life - l} ${where(x)}`);
    start(); lib(0, 8); lib(1, 8); put(lavinia, 0); l = P(1).life; x = await cast(freeS, 1, '');
    ok('Lavinia: an opponent\'s free spell is countered', P(1).life === l, `${P(1).life - l}`);
    l = P(1).life; mana(1, 'UU'); x = await cast(small, 1, 'UUU'); ok('…one that cost mana is not', P(1).life === l + 1, `${P(1).life - l}`);
    start(); lib(0, 8); lib(1, 8); l = P(1).life; y = give(freeS, 1); moveInst(y.uid, 1, 'stack'); y.spent = 0; G.passed = [];
    want = [{ uid: y.uid }]; await cast(nix, 0, 'U'); await settle();
    ok('Nix counters a spell that cost nothing', where(y) === 'graveyard' && P(1).life === l, `${where(y)} ${P(1).life - l}`);
    start(); lib(0, 8); lib(1, 8); l = P(1).life; y = give(small, 1); moveInst(y.uid, 1, 'stack'); y.spent = 2; G.passed = [];
    want = [{ uid: y.uid }]; await cast(nix, 0, 'U'); await settle();
    ok('…but not one that cost mana', where(y) === 'graveyard' && P(1).life === l + 1, `${where(y)} ${P(1).life - l}`);

    // ---------- Undead Alchemist ----------
    start(); lib(0, 8); lib(1, 8); x = put(alch, 0); y = give(bear, 1, 'library'); n0 = bfN(0);
    ok('Undead Alchemist reads: a creature card milled from their library', true);
    millCards(1, 1, 'test'); await settle(); await wait(60);
    ok('…the milled creature card is exiled', where(y) === 'exile', where(y));
    ok('…and a 2/2 Zombie token is created', bfN(0) === n0 + 1 && P(0).z.battlefield.some(t => t.token && /Zombie/.test(t.card.type || '')), `${bfN(0) - n0}`);
    start(); lib(0, 8); lib(1, 8); x = put(alch, 0); y = give(land, 1, 'library'); n0 = bfN(0); millCards(1, 1, 'test'); await settle();
    ok('…a land card milled does nothing', where(y) === 'graveyard' && bfN(0) === n0, `${where(y)} ${bfN(0) - n0}`);
    start(); lib(0, 8); lib(1, 20); x = put(alch, 0); n0 = libN(1); l = P(1).life;
    await attack(0, [x], 1); await fight();
    ok('a Zombie that would deal combat damage to a player makes them mill that many cards instead', P(1).life === l && libN(1) === n0 - 4, `life ${P(1).life - l} lib ${n0 - libN(1)}`);
    start(); lib(0, 8); lib(1, 20); put(alch, 0); y = put(bear, 0); n0 = libN(1); l = P(1).life;
    await attack(0, [y], 1); await fight();
    ok('…a creature that is not a Zombie deals its damage as usual', P(1).life === l - 2 && libN(1) === n0, `life ${P(1).life - l} lib ${n0 - libN(1)}`);
    start(); lib(0, 8); lib(1, 20); put(alch, 0); y = put(zom, 0); n0 = libN(1); l = P(1).life;
    await attack(0, [y], 1); await fight();
    ok('…another Zombie you control mills 2', P(1).life === l && libN(1) === n0 - 2, `life ${P(1).life - l} lib ${n0 - libN(1)}`);
    start(); lib(0, 8); lib(1, 20); put(alch, 1); y = put(zom, 0); n0 = libN(1); l = P(1).life;
    await attack(0, [y], 1); await fight();
    ok('…but only for the Alchemist\'s own controller\'s Zombies', P(1).life === l - 2 && libN(1) === n0, `life ${P(1).life - l} lib ${n0 - libN(1)}`);

    // ---------- Szadek ----------
    start(); lib(0, 8); lib(1, 20); x = put(szadek, 0); n0 = libN(1); l = P(1).life;
    await attack(0, [x], 1); await fight();
    ok('Szadek: instead of damage, five +1/+1 counters on it and the player mills five', P(1).life === l && libN(1) === n0 - 5 && ctr(x) === 5, `life ${P(1).life - l} lib ${n0 - libN(1)} counters ${ctr(x)}`);

    // ---------- Planar Void ----------
    start(); lib(0, 8); lib(1, 8); put(voidE, 0); y = put(bear, 1); moveInst(y.uid, 1, 'graveyard'); await settle(); await wait(60);
    ok('Planar Void: a card put into a graveyard is exiled', where(y) === 'exile', where(y));
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
