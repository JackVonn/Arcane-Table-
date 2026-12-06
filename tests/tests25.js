// Leftovers from the bot games: Trygon Predator, Kemba, Ruxa, Avenger of Zendikar, Forgotten Ancient, Hydra's Growth.
// Run with:  bash run.sh tests25.js 200000
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const settle = async () => { for (let i = 0; i < 80 && (stackItems().length || resolving || tickBusy); i++) await wait(250); await wait(100); };
  let picks = [], texts = [], offered = [];
  pickOption = async (title, labels) => { offered.push(labels.map(l => l.replace(/<[^>]+>/g, '')).join(' | ')); const want = picks.shift(); if (want == null) return 0; if (want === 'cancel') return null; if (typeof want === 'number') return want; const i = labels.findIndex(l => l.includes(want)); return i < 0 ? null : i; };
  confirmBox = async () => true; askText = async (t, d) => texts.length ? texts.shift() : d;
  try {
    const mk = (name, type, mana, text, pt) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '' });
    const forest = mk('Forest', 'Basic Land — Forest', '', '({T}: Add {G}.)');
    const put = (card, p, extra) => { const x = inst(card, p); delete x.sick; Object.assign(x, extra || {}); G.players[p].z.battlefield.push(x); return x; };
    const give = (card, p = 0) => { const x = inst(card, p); G.players[p].z.hand.push(x); return x; };
    const fresh = (lands = 6) => { G = buildGame([0, 1, 2].map(i => ({ name: 'P' + i, bot: false, entries: [{ card: forest, n: 30, cmdr: false }] })), 40, false); for (let i = 0; i < lands; i++) put(forest, 0); G.active = 0; G.phase = 'main1'; picks = []; texts = []; offered = []; render(); };
    const bf = (p, name) => G.players[p].z.battlefield.filter(x => x.card.name === name);
    const byHand = () => G.log.filter(l => /by hand/i.test(l.msg)).map(l => l.msg);

    // Trygon Predator: only the hit player's permanents can be chosen
    fresh();
    const tp = put(mk('Trygon Predator', 'Creature — Beast', '{1}{G}{U}', 'Flying\nWhenever this creature deals combat damage to a player, you may destroy target artifact or enchantment that player controls.', '2/3'), 0);
    const a1 = put(mk('Their Rock', 'Artifact', '{2}', ''), 1), a2 = put(mk('Other Rock', 'Artifact', '{2}', ''), 2), mineA = put(mk('My Rock', 'Artifact', '{2}', ''), 0);
    picks = ['Their Rock'];
    G.phase = 'attack'; await toggleAttack(tp, 0, 1); nextPhase(); nextPhase(); render(); await settle();
    ok('Trygon Predator destroys an artifact of the player it hit', !G.players[1].z.battlefield.includes(a1), byHand().join('|'));
    ok('…and only that player\'s permanents were offered', offered.some(o => /Their Rock/.test(o)) && !offered.some(o => /Other Rock|My Rock/.test(o)), offered.join(' || '));
    nextPhase();

    // Kemba, Kha Regent
    fresh();
    const kemba = put(mk('Kemba, Kha Regent', 'Legendary Creature — Cat Cleric', '{1}{W}{W}', 'At the beginning of your upkeep, create a 2/2 white Cat creature token for each Equipment attached to Kemba, Kha Regent.', '2/4'), 0);
    put(mk('Sword A', 'Artifact — Equipment', '{1}', 'Equip {1}'), 0, { att: kemba.uid }); put(mk('Sword B', 'Artifact — Equipment', '{1}', 'Equip {1}'), 0, { att: kemba.uid }); put(mk('Loose Sword', 'Artifact — Equipment', '{1}', 'Equip {1}'), 0);
    fire(kemba, 0, 'upkeepMine'); render(); await settle();
    ok('Kemba: one Cat token for each Equipment attached to her', bf(0, 'Cat').length === 2, `${bf(0, 'Cat').length} ${byHand().join('|')}`);

    // Ruxa
    fresh();
    const plain = inst(mk('Plain Bear', 'Creature — Bear', '{1}{G}', '', '2/2'), 0), fancy = inst(mk('Fancy Elf', 'Creature — Elf', '{G}', 'Flying', '1/1'), 0);
    G.players[0].z.graveyard.push(plain, fancy);
    const ruxa = put(mk('Ruxa, Patient Professor', 'Legendary Creature — Bear Druid', '{2}{G}{G}', 'Whenever Ruxa enters or attacks, return target creature card with no abilities from your graveyard to your hand.\nCreatures you control with no abilities get +1/+1.', '4/4'), 0);
    fire(ruxa, 0, 'etb'); render(); await settle();
    ok('Ruxa: returns the creature card with no abilities', G.players[0].z.hand.includes(plain) && G.players[0].z.graveyard.includes(fancy));
    ok('…a card with abilities was not offered', !offered.some(o => /Fancy Elf/.test(o)), offered.join(' || '));

    // Avenger of Zendikar
    fresh();
    const p1 = put(mk('Plant', 'Token Creature — Plant', '', '', '0/1'), 0), p2 = put(mk('Plant', 'Token Creature — Plant', '', '', '0/1'), 0), elf = put(mk('Elf', 'Creature — Elf', '{G}', '', '1/1'), 0);
    put(mk('Avenger of Zendikar', 'Creature — Elemental', '{5}{G}{G}', 'When this creature enters, create a 0/1 green Plant creature token for each land you control.\nLandfall — Whenever a land you control enters, you may put a +1/+1 counter on each Plant creature you control.', '5/5'), 0);
    G.players[0].z.hand.push(inst(forest, 0)); await playCard(findInst(G.players[0].z.hand[G.players[0].z.hand.length - 1].uid)); await wait(600); await settle();
    ok('Avenger of Zendikar landfall: a counter on each Plant, not on the Elf', p1.counters['+1/+1'] === 1 && p2.counters['+1/+1'] === 1 && !elf.counters['+1/+1'], byHand().join('|'));

    // Forgotten Ancient
    fresh();
    const anc = put(mk('Forgotten Ancient', 'Creature — Elemental', '{3}{G}', 'Whenever a player casts a spell, you may put a +1/+1 counter on this creature.\nAt the beginning of your upkeep, you may move any number of +1/+1 counters from this creature onto other creatures.', '0/3'), 0, { counters: { '+1/+1': 5 } });
    const pal = put(mk('Pal', 'Creature — Elf', '{G}', '', '1/1'), 0);
    picks = ['Pal', 'cancel']; texts = ['3'];
    fire(anc, 0, 'upkeepMine'); render(); await settle();
    ok('Forgotten Ancient: I move 3 of its 5 counters onto another creature', anc.counters['+1/+1'] === 2 && pal.counters['+1/+1'] === 3, `${anc.counters['+1/+1']} ${pal.counters['+1/+1']} ${byHand().join('|')}`);

    // Hydra's Growth
    fresh();
    const hyd = put(mk('Hydra', 'Creature — Hydra', '{G}', '', '0/0'), 0, { counters: { '+1/+1': 3 } });
    const growth = put(mk('Hydra\'s Growth', 'Enchantment — Aura', '{G}', 'Enchant creature\nWhen this Aura enters, put a +1/+1 counter on enchanted creature.\nAt the beginning of your upkeep, double the number of +1/+1 counters on enchanted creature.'), 0, { att: hyd.uid });
    fire(growth, 0, 'upkeepMine'); render(); await settle();
    ok('Hydra\'s Growth: doubles the counters on the enchanted creature', hyd.counters['+1/+1'] === 6, `${hyd.counters['+1/+1']} ${byHand().join('|')}`);

    // Kemba, Kha Enduring
    fresh();
    const eq = put(mk('Spare Sword', 'Artifact — Equipment', '{1}', 'Equipped creature gets +1/+1.\nEquip {1}'), 0);
    put(mk('Kemba, Kha Enduring', 'Legendary Creature — Cat Cleric', '{1}{W}', 'Whenever Kemba or another Cat you control enters, attach up to one target Equipment you control to that creature.\nEquipped creatures you control get +1/+1.', '2/2'), 0);
    picks = ['Spare Sword'];
    const kit = give(mk('Kitten', 'Creature — Cat', '{1}', '', '1/1')); await playCard(findInst(kit.uid)); await wait(700); await settle();
    ok('Kemba, Kha Enduring: a Cat entering gets an Equipment attached', eq.att === kit.uid, `${eq.att} ${kit.uid} ${byHand().join('|')}`);

    // the hints still follow the game state
    showTab('play'); $('#tableView').checked = false;
    fresh(2);
    const sp = give(mk('Two Drop', 'Creature — Elf', '{1}{G}', '', '2/2')); render();
    const el = () => document.querySelector(`#table .ci[data-uid="${sp.uid}"]`);
    ok('a playable card glows', el().classList.contains('playable'));
    G.players[0].z.battlefield.forEach(x => { x.tapped = true; }); render();
    ok('…and stops glowing once my lands are tapped', !el().classList.contains('playable'));
    G.players[0].z.battlefield.forEach(x => { x.tapped = false; }); render(); render();
    ok('…and glows again when they untap (also on repeated redraws)', el().classList.contains('playable'));
  } catch (e) { out.push('EXCEPTION ' + e.message + '\n' + (e.stack || '')); }
  document.body.insertAdjacentHTML('beforeend', '<pre id="testout">' + esc(out.concat(window.__errs.map(e => 'ERROR ' + e)).join('\n')) + '\nEND</pre>');
}, 1500));
