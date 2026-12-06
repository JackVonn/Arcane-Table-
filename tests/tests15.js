// Abilities that watch for other things: "whenever a creature enters", landfall, "whenever you gain life",
// and "whenever you cast a white spell". Wordings are those of real cards.   Run with:  bash run.sh tests15.js
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const settle = async () => { for (let i = 0; i < 80 && (stackItems().length || resolving || tickBusy); i++) await wait(250); await wait(100); };
  let picks = [];
  pickOption = async (title, labels) => { const want = picks.shift(); if (want == null) return 0; const i = labels.findIndex(l => l.includes(want)); return i < 0 ? null : i; };
  confirmBox = async () => true; askText = async (t, d) => d;
  try {
    const mk = (name, type, mana, text, pt) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '' });
    const plains = mk('Plains', 'Basic Land — Plains', '', '({T}: Add {W}.)');
    const put = (card, p, extra) => { const x = inst(card, p); delete x.sick; Object.assign(x, extra || {}); G.players[p].z.battlefield.push(x); return x; };
    const give = (card, p = 0) => { const x = inst(card, p); G.players[p].z.hand.push(x); return x; };
    const fresh = () => { G = buildGame([0, 1, 2].map(i => ({ name: 'P' + i, bot: false, entries: [{ card: plains, n: 30, cmdr: false }] })), 40, false); for (let i = 0; i < 9; i++) put(plains, 0); render(); };
    const cast = async (x, ...p) => { picks = p; await playCard(findInst(x.uid)); await wait(700); await settle(); };
    const untap = () => G.players[0].z.battlefield.forEach(x => { x.tapped = false; });
    const bearC = mk('Bear', 'Creature — Bear', '{1}{W}', '', '2/2');

    // ---- whenever a creature enters
    fresh();
    put(mk('Soul Warden', 'Creature — Human Cleric', '{W}', 'Whenever another creature enters, you gain 1 life.', '1/1'), 0);
    await cast(give(bearC));
    ok('Soul Warden: my creature entering gains me 1 life', G.players[0].life === 41, G.players[0].life);
    put(plains, 1); put(plains, 1); G.active = 1; G.phase = 'main1';
    await (async () => { const b = give(bearC, 1); picks = []; await playCard(findInst(b.uid)); await wait(700); await settle(); })();
    ok('Soul Warden: an opponent\'s creature entering does too', G.players[0].life === 42, G.players[0].life);
    G.active = 0; untap();
    const pride = put(mk("Ajani's Pridemate", 'Creature — Cat Soldier', '{1}{W}', "Whenever you gain life, put a +1/+1 counter on Ajani's Pridemate.", '2/2'), 0);
    await cast(give(bearC));
    ok("Ajani's Pridemate: gaining life puts a +1/+1 counter on it", pride.counters['+1/+1'] === 1 && G.players[0].life === 43, JSON.stringify(pride.counters));
    // lifelink combat damage also counts as gaining life
    const linker = put(mk('Lifelinker', 'Creature — Cat', '{W}', 'Lifelink', '3/3'), 0);
    G.phase = 'attack'; await toggleAttack(linker, 0, 1); nextPhase(); nextPhase(); render(); await settle(); nextPhase();
    ok('lifelink damage sets off "whenever you gain life"', pride.counters['+1/+1'] === 2 && G.players[0].life === 46, `${pride.counters['+1/+1']} / ${G.players[0].life}`);
    // the Soul Warden itself entering does not count as "another"
    untap(); G.phase = 'main1';
    const l0 = G.players[0].life;
    await cast(give(mk('Soul Warden Two', 'Creature — Human Cleric', '{W}', 'Whenever another creature enters, you gain 1 life.', '1/1')));
    ok('"another creature": it does not see itself (the first Warden does)', G.players[0].life === l0 + 1, G.players[0].life - l0);

    // ---- Cathars' Crusade and tokens
    fresh();
    put(mk("Cathars' Crusade", 'Enchantment', '{3}{W}{W}', 'Whenever a creature you control enters, put a +1/+1 counter on each creature you control.'), 0);
    const old = put(bearC, 0);
    const maker = give(mk('Raise the Alarm', 'Instant', '{1}{W}', 'Create two 1/1 white Soldier creature tokens.'));
    await cast(maker);
    const soldiers = G.players[0].z.battlefield.filter(x => x.card.name === 'Soldier');
    ok("Cathars' Crusade: two tokens entering trigger it twice", soldiers.length === 2 && old.counters['+1/+1'] === 2 && soldiers.every(s => s.counters['+1/+1'] === 2), `${old.counters['+1/+1']} / ${soldiers.map(s => s.counters['+1/+1']).join()}`);
    ok('an opponent\'s creature entering does not trigger "a creature you control"', (() => { const before = old.counters['+1/+1']; put(bearC, 1); enterBattlefield(G.players[1].z.battlefield[G.players[1].z.battlefield.length - 1]); return !stackItems().length && old.counters['+1/+1'] === before; })());

    // ---- restrictions on what enters
    fresh();
    put(mk("Garruk's Uprising", 'Enchantment', '{2}{G}', "When Garruk's Uprising enters, if you control a creature with power 4 or greater, draw a card.\nCreatures you control have trample.\nWhenever a creature you control with power 4 or greater enters, draw a card."), 0);
    let h = G.players[0].z.hand.length;
    await cast(give(bearC));
    ok('"with power 4 or greater": a 2/2 entering draws nothing', G.players[0].z.hand.length === h, G.players[0].z.hand.length - h);
    untap(); h = G.players[0].z.hand.length;
    await cast(give(mk('Giant', 'Creature — Giant', '{3}{W}', '', '5/5')));
    ok('…a 5/5 entering draws a card', G.players[0].z.hand.length === h + 1, G.players[0].z.hand.length - h);
    put(mk('Dragon Tempest', 'Enchantment', '{1}{R}', 'Whenever a creature you control with flying enters, it gains haste until end of turn.\nWhenever a Dragon you control enters, it deals X damage to any target, where X is the number of Dragons you control.'), 0);
    untap();
    const drake = give(mk('Drake', 'Creature — Drake', '{2}{W}', 'Flying', '2/2'));
    await cast(drake);
    ok('Dragon Tempest: "it gains haste" means the creature that entered', kws(drake, 0).has('haste'), [...kws(drake, 0)].join());

    // ---- landfall and creature types
    fresh();
    const lynx = put(mk('Steppe Lynx', 'Creature — Cat', '{W}', 'Landfall — Whenever a land you control enters, Steppe Lynx gets +2/+2 until end of turn.', '0/1'), 0);
    G.players[0].z.hand.push(inst(plains, 0));
    await playCard(findInst(G.players[0].z.hand[G.players[0].z.hand.length - 1].uid)); await wait(700); await settle();
    ok('Landfall: playing a land pumps Steppe Lynx', pt(lynx, 0).join('/') === '2/3', pt(lynx, 0).join('/'));
    put(mk('Cat Lord', 'Creature — Cat', '{W}', 'Whenever another Cat you control enters, you gain 2 life.', '1/1'), 0);
    untap(); const l1 = G.players[0].life;
    await cast(give(bearC));
    ok('"another Cat": a Bear entering does nothing', G.players[0].life === l1);
    untap();
    await cast(give(mk('Kitten', 'Creature — Cat', '{W}', '', '1/1')));
    ok('…a Cat entering gains 2 life', G.players[0].life === l1 + 2, G.players[0].life - l1);

    // ---- gaining life: amounts, first time each turn
    fresh();
    const growing = put(mk('Growth Cat', 'Creature — Cat', '{W}', 'Whenever you gain life, put that many +1/+1 counters on Growth Cat.', '1/1'), 0);
    const once = put(mk('Once Cat', 'Creature — Cat', '{W}', 'Whenever you gain life for the first time each turn, draw a card.', '1/1'), 0);
    const h2 = G.players[0].z.hand.length;
    await cast(give(mk('Healing Salve-ish', 'Instant', '{W}', 'You gain 3 life.')));
    ok('"that many": 3 life puts 3 counters on', growing.counters['+1/+1'] === 3, JSON.stringify(growing.counters));
    untap();
    await cast(give(mk('Healing Salve Two', 'Instant', '{W}', 'You gain 3 life.')));
    ok('"for the first time each turn" only happens once a turn', G.players[0].z.hand.length === h2 + 1 && growing.counters['+1/+1'] === 6, `${G.players[0].z.hand.length - h2} / ${growing.counters['+1/+1']}`);
    ok('losing life does not count as gaining it', (() => { G.players[0].life -= 5; render(); return !stackItems().length; })());

    // ---- whenever you cast a <colour> spell
    fresh();
    const kyo = put(mk('White Watcher', 'Creature — Spirit', '{W}', 'Whenever you cast a white spell, you gain 1 life.\nWhenever you cast a black spell, you lose 1 life.', '1/1'), 0);
    await cast(give(bearC));
    ok('"whenever you cast a white spell" sees a white creature spell, not the black line', G.players[0].life === 41, G.players[0].life);
    untap();
    await cast(give(mk('Trinket', 'Artifact', '{1}', '')));
    ok('…and ignores a colourless one', G.players[0].life === 41, G.players[0].life);
  } catch (e) { out.push('EXCEPTION ' + e.message + '\n' + (e.stack || '')); }
  document.body.insertAdjacentHTML('beforeend', '<pre id="testout">' + esc(out.concat(window.__errs.map(e => 'ERROR ' + e)).join('\n')) + '\nEND</pre>');
}, 1500));
