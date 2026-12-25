// Everything that changes what a spell costs, cast in a game: other costs (Fist of Suns, Omniscience,
// evoke, overload), costs pushed up (Thalia, Sphere of Resistance) and costs brought down.
//   bash run.sh tests43.js
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const until = async (fn, ms = 5000) => { for (let t = 0; t < ms; t += 100) { if (fn()) return true; await wait(100); } return false; };
  try {
    const mk = (name, type, mana, text, pt) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '' });
    const L = { W: mk('Plains', 'Basic Land — Plains', '', '({T}: Add {W}.)'), U: mk('Island', 'Basic Land — Island', '', '({T}: Add {U}.)'), B: mk('Swamp', 'Basic Land — Swamp', '', '({T}: Add {B}.)'),
                R: mk('Mountain', 'Basic Land — Mountain', '', '({T}: Add {R}.)'), G: mk('Forest', 'Basic Land — Forest', '', '({T}: Add {G}.)') };
    const fist = mk('Fist of Suns', 'Artifact', '{3}', 'You may pay {W}{U}{B}{R}{G} rather than pay the mana cost for spells you cast.');
    const omni = mk('Omniscience', 'Enchantment', '{7}{U}{U}{U}', 'You may cast spells from your hand without paying their mana costs.');
    const thalia = mk('Thalia, Guardian of Thraben', 'Legendary Creature — Human Soldier', '{1}{W}', 'First strike\nNoncreature spells cost {1} more to cast.', '2/1');
    const sphere = mk('Sphere of Resistance', 'Artifact', '{2}', 'Spells cost {1} more to cast.');
    const arbiter = mk('Grand Arbiter Augustin IV', 'Legendary Creature — Human Advisor', '{2}{W}{U}', 'White spells you cast cost {1} less to cast.\nBlue spells you cast cost {1} less to cast.\nSpells your opponents cast cost {1} more to cast.', '2/3');
    const mancer = mk('Goblin Electromancer', 'Creature — Goblin Wizard', '{U}{R}', 'Instant and sorcery spells you cast cost {1} less to cast.', '2/2');
    const helm = mk('Helm of Awakening', 'Artifact', '{2}', 'Spells cost {1} less to cast.');
    const ghalta = mk('Ghalta, Primal Hunger', 'Legendary Creature — Elder Dinosaur', '{10}{G}{G}', 'This spell costs {X} less to cast, where X is the total power of creatures you control.\nTrample', '12/12');
    const daunt = mk('Sublime Exhalation', 'Sorcery', '{6}{W}', 'Undaunted\nDestroy all creatures.');
    const drifter = mk('Mulldrifter', 'Creature — Elemental', '{4}{U}', 'Flying\nWhen Mulldrifter enters, draw two cards.\nEvoke {2}{U}', '2/2');
    const blast = mk('Vandalblast', 'Sorcery', '{R}', "Destroy target artifact you don't control.\nOverload {4}{R}");
    const bringer = mk('Bringer of the Test Dawn', 'Creature — Bringer', '{7}{U}{U}', "You may pay {W}{U}{B}{R}{G} rather than pay this spell's mana cost.\nTrample", '5/5');
    const giant = mk('Colossal Test', 'Artifact Creature — Golem', '{8}', '', '8/8');
    const bolt = mk('Test Shock', 'Instant', '{1}{R}', 'Test Shock deals 2 damage to any target.');
    const bear = mk('Grizzly Bears', 'Creature — Bear', '{1}{G}', '', '2/2');
    const big = mk('Big Test Beast', 'Creature — Beast', '{4}{G}', '', '5/5');
    const rock = mk('Test Relic', 'Artifact', '{1}', '');
    const wspell = mk('White Test Knight', 'Creature — Human Knight', '{2}{W}', '', '2/2');
    const cmdr = mk('Test Commander', 'Legendary Creature — Human', '{2}{G}', '', '3/3');
    Cards.add([...Object.values(L), fist, omni, thalia, sphere, arbiter, mancer, helm, ghalta, daunt, drifter, blast, bringer, giant, bolt, bear, big, rock, wspell, cmdr]);
    const ovOpen = () => $('#overlay').style.display === 'flex';
    const opts = () => $$('#ovBox [data-i]');
    const me0 = () => G.players[0];
    const tapped = () => me0().z.battlefield.filter(x => x.tapped && /Land/.test(x.card.type)).length;
    const said = re => G.log.some(e => re.test(e.msg));
    showTab('play'); await wait(200);

    // one human against a bot; `lands` is a string of colours, one land each
    const start = (lands, mine = [], theirs = [], entries) => {
      ACT = null;
      G = buildGame([{ name: 'Mike', bot: false, entries: entries || [{ card: L.G, n: 40, cmdr: false }] }, { name: 'Botty', bot: true, entries: [{ card: L.G, n: 40, cmdr: false }] }], 40, false);
      G.mull = {}; mullBusy = false; gateFor = 0; G.revealed = true; G.rules = true; G.active = 0; G.phase = 'main1';
      me0().z.hand.length = 0;
      const put = (c, p) => { const y = inst(c, p); y.sick = false; G.players[p].z.battlefield.push(y); return y; };
      for (const ch of lands) put(L[ch], 0);
      mine.forEach(c => put(c, 0)); theirs.forEach(c => put(c, 1));
      render();
    };
    const hold = c => { const x = inst(c, 0); me0().z.hand.push(x); render(); return x; };
    const settle = async () => { for (let k = 0; k < 30 && (stackItems().length || resolving); k++) { if (!resolving) await resolveTop(); await wait(60); } };
    // casts a card from hand; `pick` answers "cast it for which cost?" (index, or 'cancel'); returns the instance
    const cast = async (c, pick, zone) => {
      const x = zone === 'command' ? me0().z.command.find(y => y.card === c) : hold(c);
      playCard(findInst(x.uid));
      if (pick !== undefined) {
        if (!(await until(() => ovOpen() && /which cost/.test($('#ovBox').textContent), 3000))) return x;
        if (pick === 'cancel') $('#poNo').click(); else opts()[pick].click();
      }
      await wait(350);
      return x;
    };
    const where = x => (findInst(x.uid) || {}).zone;

    // ---- Fist of Suns ----
    start('WUBRG', [fist]);
    let x = hold(giant);
    ok('with Fist of Suns out, an {8} spell is castable on five lands', playableNow(x, 0, 'hand'));
    playCard(findInst(x.uid));
    ok('casting it asks which cost to pay', await until(() => ovOpen() && /which cost/.test($('#ovBox').textContent)), 'no question');
    ok('offering the mana cost and {W}{U}{B}{R}{G}', opts().length === 2 && /\{W\}\{U\}\{B\}\{R\}\{G\}/.test(opts()[1].textContent) && /Fist of Suns/.test(opts()[1].textContent), opts().map(o => o.textContent).join(' | '));
    ok('and saying the mana cost is out of reach', /cannot pay/.test(opts()[0].textContent) && !/cannot pay/.test(opts()[1].textContent));
    opts()[1].click(); await wait(350);
    ok('paying {W}{U}{B}{R}{G} casts it', where(x) === 'stack', String(where(x)));
    ok('with all five lands tapped', tapped() === 5, String(tapped()));
    await settle();
    ok('and it resolves onto the battlefield', where(x) === 'battlefield');
    ok('the log says how it was paid for', said(/casts Colossal Test for \{W\}\{U\}\{B\}\{R\}\{G\}.*Fist of Suns/), G.log.filter(e => /casts/.test(e.msg)).map(e => e.msg).join(' // '));
    start('WUBRG', [fist]);
    x = await cast(giant, 'cancel');
    ok('cancelling the question does not cast it or tap anything', where(x) === 'hand' && tapped() === 0 && !stackItems().length);
    start('WUBR', [fist]);
    x = await cast(giant, 1);
    ok('without all five colours the Fist cost cannot be paid', where(x) === 'hand' && tapped() === 0, where(x) + '/' + tapped());
    start('WUBRGGGG', [fist]);
    x = await cast(giant, 0);
    ok('the mana cost can still be chosen instead', where(x) === 'stack' && tapped() === 8, where(x) + '/' + tapped());
    start('WUBRG', [], [fist]);
    x = hold(giant);
    ok('an opponent\'s Fist of Suns does nothing for you', !playableNow(x, 0, 'hand') && altCosts(giant, 0, 'hand').length === 0);
    start('WUBRG', [fist]);
    x = hold(L.G);
    playCard(findInst(x.uid)); await wait(200);
    ok('lands are played as ever, with no question', where(x) === 'battlefield' && !ovOpen());

    // ---- Omniscience ----
    start('', [omni]);
    x = await cast(giant, 1);
    ok('Omniscience casts a card from hand for nothing', where(x) === 'stack' && said(/for nothing/), where(x));
    await settle();
    start('', [omni], [], [{ card: cmdr, n: 1, cmdr: true }, { card: L.G, n: 40, cmdr: false }]);
    ok('but not a commander from the command zone', altCosts(cmdr, 0, 'command').length === 0 && !playableNow(me0().z.command[0], 0, 'command'));
    start('G', [omni], [thalia]);
    x = await cast(rock, 1);
    ok('a tax is still owed on a spell cast for nothing (Thalia)', where(x) === 'stack' && tapped() === 1, where(x) + '/' + tapped());

    // ---- the card's own "you may pay … rather than" ----
    start('WUBRG');
    x = await cast(bringer, 1);
    ok('"You may pay {W}{U}{B}{R}{G} rather than pay this spell\'s mana cost" works', where(x) === 'stack' && tapped() === 5, where(x) + '/' + tapped());

    // ---- evoke ----
    start('UUU');
    const hand0 = me0().z.hand.length;
    x = await cast(drifter, 1);
    ok('evoke casts it for the evoke cost', where(x) === 'stack' && tapped() === 3, where(x) + '/' + tapped());
    await settle();
    ok('it draws its two cards', me0().z.hand.length === hand0 + 2, me0().z.hand.length + ' vs ' + hand0);
    ok('and is sacrificed', where(x) === 'graveyard', String(where(x)));
    start('UUUUU');
    x = await cast(drifter, 0); await settle();
    ok('cast for its mana cost it stays', where(x) === 'battlefield' && tapped() === 5, where(x) + '/' + tapped());

    // ---- overload ----
    start('RRRRR', [], [rock, rock, rock]);
    x = await cast(blast, 1);
    ok('overload is cast with no target', where(x) === 'stack' && tapped() === 5 && !$('#overlay').style.display.includes('flex'), where(x) + '/' + tapped());
    await settle();
    ok('and destroys every artifact you don\'t control', G.players[1].z.battlefield.filter(y => y.card === rock).length === 0, 'left: ' + G.players[1].z.battlefield.filter(y => y.card === rock).length);

    // ---- costs pushed up ----
    start('RR', [], [thalia]);
    x = hold(bolt);
    ok('Thalia makes a noncreature spell cost {1} more', costCut(bolt, 0, [], true).more === 1 && !playableNow(x, 0, 'hand'));
    ok('the card in hand shows the dearer cost', (() => { const b = document.querySelector('#handbar .ci.dearer[data-cost]'); return !!b && b.dataset.cost === '{2}{R}'; })(), (document.querySelector('#handbar .ci[data-cost]') || { dataset: {} }).dataset.cost);
    playCard(findInst(x.uid)); await wait(300);
    ok('so two lands are not enough', where(x) === 'hand');
    start('RRR', [], [thalia]);
    x = hold(bolt); playCard(findInst(x.uid)); await wait(100);      // the question of the cast before this one is replaced first
    await until(() => ovOpen() || where(x) === 'stack', 2500);
    if (ovOpen()) { const t = $$('#ovBox [data-i], #ovBox [data-tg], #ovBox button').find(b => /Botty/.test(b.textContent)); if (t) t.click(); else $$('#ovBox button')[0].click(); await wait(300); }
    await until(() => where(x) === 'stack', 2500);
    ok('three lands are, and all three are tapped', where(x) === 'stack' && tapped() === 3, where(x) + '/' + tapped());
    await settle();
    start('GG', [], [thalia]);
    x = await cast(bear);
    ok('Thalia leaves creature spells alone', where(x) === 'stack' && tapped() === 2 && costShown(bear, 0) === null, where(x) + '/' + tapped());
    start('GGG', [sphere]);
    x = await cast(bear);
    ok('Sphere of Resistance taxes everything, its controller included', where(x) === 'stack' && tapped() === 3, where(x) + '/' + tapped());
    start('GGG', [], [arbiter]);
    x = await cast(bear);
    ok('an opponent\'s Grand Arbiter makes your spells cost {1} more', where(x) === 'stack' && tapped() === 3, where(x) + '/' + tapped());

    // ---- costs brought down ----
    start('WW', [arbiter]);
    x = await cast(wspell);
    ok('your own Grand Arbiter makes white spells cost {1} less, and does not tax you', where(x) === 'stack' && tapped() === 2 && costCut(wspell, 0, [], true).more === 0, where(x) + '/' + tapped());
    start('R', [mancer]);
    ok('"Instant and sorcery spells you cast cost {1} less" is understood', costCut(bolt, 0, [], true).cut === 1 && costCut(bear, 0, [], true).cut === 0, JSON.stringify(costCut(bolt, 0, [], true)));
    start('G', [], [helm]);
    x = await cast(bear);
    ok('"Spells cost {1} less to cast" helps everyone, whoever controls it', where(x) === 'stack' && tapped() === 1, where(x) + '/' + tapped());
    start('GG', [big, big]);
    x = await cast(ghalta);
    ok('Ghalta costs less by the total power you control', where(x) === 'stack' && tapped() === 2 && costCut(ghalta, 0, [], true).cut === 10, where(x) + '/' + tapped() + ' cut ' + costCut(ghalta, 0, [], true).cut);
    start('WWWWWWW');
    ok('undaunted takes {1} off for each opponent', costCut(daunt, 0, [], true).cut === 1);
    start('GGG', [helm], [thalia, sphere]);
    ok('increases and reductions add up: +1 (Sphere) −1 (Helm) on a creature', costShown(bear, 0) === null && castCost(bear, 0, 'hand').generic === 1);
    ok('and +2 −1 on a noncreature', castCost(bolt, 0, 'hand').generic === 2, String(castCost(bolt, 0, 'hand').generic));

    // ---- the older ways of paying less, and that taxes reach them too ----
    const chorus = mk('Test Chorus', 'Creature — Elf', '{4}{G}', 'Convoke', '4/4');
    const engine = mk('Test Engine', 'Artifact', '{4}', 'Improvise');
    const dig = mk('Test Dig', 'Sorcery', '{4}{U}', 'Delve\nDraw two cards.');
    const kick = mk('Test Kick', 'Creature — Elf', '{1}{G}', 'Kicker {2}', '2/2');
    const recall = mk('Test Recall', 'Sorcery', '{U}', 'Draw a card.\nFlashback {2}{U}');
    Cards.add([chorus, engine, dig, kick, recall]);
    const answer = async v => { if (await until(() => ovOpen() && !!$('#askIn'), 3000)) { $('#askIn').value = String(v); $('#askOk').click(); await wait(350); return true; } return false; };
    start('GGG', [bear, bear]);
    x = hold(chorus); playCard(findInst(x.uid));
    ok('convoke asks how many creatures to tap', await answer(2), 'no question');
    ok('two creatures and three lands pay for a five-mana spell', where(x) === 'stack' && tapped() === 3 && me0().z.battlefield.filter(y => y.card === bear && y.tapped).length === 2, where(x) + '/' + tapped());
    start('GG', [rock, rock]);
    x = hold(engine); playCard(findInst(x.uid));
    ok('improvise asks how many artifacts to tap', await answer(2), 'no question');
    ok('two artifacts and two lands pay for {4}', where(x) === 'stack' && tapped() === 2 && me0().z.battlefield.filter(y => y.card === rock && y.tapped).length === 2, where(x) + '/' + tapped());
    start('UU');
    for (let i = 0; i < 3; i++) me0().z.graveyard.push(inst(bear, 0));
    x = hold(dig); playCard(findInst(x.uid));
    ok('delve asks how many cards to exile', await answer(3), 'no question');
    ok('three cards exiled and two lands pay for {4}{U}', where(x) === 'stack' && tapped() === 2 && me0().z.graveyard.length === 0 && me0().z.exile.length === 3, where(x) + '/' + tapped() + ' gy ' + me0().z.graveyard.length);
    await settle();
    start('GGGGG', [sphere]);
    x = hold(kick); playCard(findInst(x.uid));
    ok('kicker is still offered', await until(() => ovOpen() && !!$('#cOk') && /kicker/i.test($('#ovBox').textContent), 3000));
    $('#cOk').click(); await wait(350);
    ok('kicked under a Sphere of Resistance it costs 2 + 2 + 1', where(x) === 'stack' && tapped() === 5 && findInst(x.uid).x.kicked === true, where(x) + '/' + tapped());
    start('UUUU', [], [thalia]);
    x = inst(recall, 0); me0().z.graveyard.push(x); render();
    await playCard(findInst(x.uid), { alt: flashbackCost(recall), fb: true }); await wait(300);
    ok('flashback under Thalia costs {2}{U} and {1} more', where(x) === 'stack' && tapped() === 4, where(x) + '/' + tapped());
    await settle();
    ok('and the flashed-back card is exiled afterwards', where(x) === 'exile', String(where(x)));

    // ---- commander tax still stacks on top of another cost ----
    start('WUBRGGG', [fist], [], [{ card: cmdr, n: 1, cmdr: true }, { card: L.G, n: 40, cmdr: false }]);
    me0().tax = { [cmdr.name]: 1 };
    x = await cast(cmdr, 1, 'command');
    ok('commander tax is added to the Fist of Suns cost', where(x) === 'stack' && tapped() === 7, where(x) + '/' + tapped());
  } catch (e) { ok('threw', false, (e && (e.stack || e.message)) || String(e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 400));
