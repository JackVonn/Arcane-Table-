// Using abilities by clicking (as Arena does), auto-pass through combat, abilities that work from the
// command zone, and the cost a card really has shown on the card.
//   bash run.sh tests40.js
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const until = async (fn, ms = 6000) => { for (let t = 0; t < ms; t += 100) { if (fn()) return true; await wait(100); } return false; };
  try {
    const mk = (name, type, mana, text, pt) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '' });
    const island = mk('Island', 'Basic Land — Island', '', '({T}: Add {U}.)');
    const bear = mk('Grizzly Bears', 'Creature — Bear', '{1}{G}', '', '2/2');
    const flyer = mk('Wind Drake', 'Creature — Drake', '{2}{U}', 'Flying', '2/2');
    const medic = mk('Field Medic', 'Creature — Human Cleric', '{1}{W}', '{T}: You gain 1 life.', '1/1');
    const twoWay = mk('Two Ways', 'Creature — Human Wizard', '{2}{U}', '{T}: You gain 1 life.\n{T}: Each opponent loses 1 life.', '1/1');
    const pricey = mk('Costly Golem', 'Artifact Creature — Golem', '{6}', '', '4/4');
    const redRed = mk('Twin Bolt Beast', 'Creature — Beast', '{R}{R}', '', '2/2');
    // real wording, from the three commanders people actually leave in the command zone
    const urDragon = mk('The Ur-Dragon', 'Legendary Creature — Dragon Avatar', '{4}{W}{U}{B}{R}{G}',
      'Eminence — As long as The Ur-Dragon is in the command zone or on the battlefield, other Dragon spells you cast cost {1} less to cast.\nFlying', '10/10');
    const dragon = mk('Shivan Dragon', 'Creature — Dragon', '{4}{R}{R}', 'Flying', '5/5');
    const edgar = mk('Edgar Markov', 'Legendary Creature — Vampire Knight', '{3}{R}{W}{B}',
      'Eminence — Whenever you cast another Vampire spell, if Edgar Markov is in the command zone or on the battlefield, create a 1/1 black Vampire creature token.\nFirst strike', '4/4');
    const vamp = mk('Vampire Nighthawk', 'Creature — Vampire Shaman', '{1}{B}{B}', 'Flying', '2/3');
    const oloro = mk('Oloro, Ageless Ascetic', 'Legendary Creature — Giant Soldier', '{2}{W}{U}{B}',
      'At the beginning of your upkeep, if Oloro, Ageless Ascetic is in the command zone, you gain 2 life.\nFlying', '4/5');
    Cards.add([island, bear, flyer, medic, twoWay, pricey, redRed, urDragon, dragon, edgar, vamp, oloro]);
    const ovOpen = () => document.getElementById('overlay').style.display === 'flex';
    showTab('play'); await wait(200);

    // one human and one bot, rules on, nothing waiting
    const start = (entries, opts = {}) => {
      G = buildGame([{ name: 'Mike', bot: false, entries }, { name: 'Botty', bot: true, entries: [{ card: island, n: 40, cmdr: false }] }], 40, false);
      G.mull = {}; mullBusy = false; gateFor = 0; G.revealed = true; G.rules = true; G.active = 0; G.phase = opts.phase || 'main1';
      G.players[0].z.hand.length = 0;
      render();
    };
    const put = (card, p = 0, how = {}) => { const y = inst(card, p); y.sick = false; Object.assign(y, how); G.players[p].z.battlefield.push(y); render(); return y; };
    const tileOf = uid => document.querySelector(`#play .ci[data-uid="${uid}"]`);

    // ---- using an ability the way Arena does: click the permanent ----
    start([{ card: island, n: 40, cmdr: false }]);
    const m1 = put(medic);
    ok('a permanent whose ability can be used is marked as such', usableNow(m1, 0) && HINT && true);
    const life0 = G.players[0].life, stack0 = stackItems().length;
    const t1 = tileOf(m1.uid);
    ok('the permanent is on the table to be clicked', !!t1, 'no tile');
    t1.click();
    ok('clicking it uses the ability — no right-click needed', await until(() => stackItems().length > stack0), 'nothing went on the stack');
    for (let k = 0; k < 20 && stackItems().length; k++) { await resolveTop(); await wait(60); }
    ok('and the ability does what it says', G.players[0].life === life0 + 1, `life ${life0} -> ${G.players[0].life}`);
    ok('the cost was paid: it is tapped', !!findInst(m1.uid) && findInst(m1.uid).x.tapped);

    // two abilities: it asks which
    start([{ card: island, n: 40, cmdr: false }]);
    const t2 = put(twoWay);
    ok('both abilities count as usable', usableAbilities(t2, 0).length === 2, 'usable: ' + usableAbilities(t2, 0).length);
    tileOf(t2.uid).click();
    ok('clicking a permanent with two abilities asks which', await until(() => ovOpen()), 'no question came up');
    const picks = [...document.querySelectorAll('#ovBox [data-i]')];
    ok('and offers both of them', picks.length === 2, 'choices: ' + picks.length);
    ok('each choice says what the ability does', /gain 1 life/i.test(document.getElementById('ovBox').textContent));
    picks[0].click();
    ok('choosing one puts it on the stack', await until(() => stackItems().length > 0));
    for (let k = 0; k < 20 && stackItems().length; k++) { await resolveTop(); await wait(60); }

    // an ability that cannot be paid for is not fired off by a click
    start([{ card: island, n: 40, cmdr: false }]);
    const tapped = put(medic, 0, { tapped: true });
    ok('a tapped permanent cannot use its {T} ability', !usableNow(tapped, 0));
    const s0 = stackItems().length;
    tileOf(tapped.uid).click(); await wait(250);
    ok('so clicking it does not use the ability', stackItems().length === s0 && !ovOpen());

    // ---- auto-pass carries on through combat ----
    const box = document.getElementById('autoStep'); box.checked = true;
    // Two people at one screen, so the defender is a person who would have to be asked
    const twoUp = () => {
      const ent = [{ card: island, n: 40, cmdr: false }];
      G = buildGame([{ name: 'Mike', bot: false, entries: ent }, { name: 'Christian', bot: false, entries: ent }], 40, false);
      G.mull = {}; mullBusy = false; gateFor = 0; G.revealed = true; G.rules = true; G.active = 0; G.phase = 'attack';
      render();
    };
    const combat = async (attacker, defenderHas, label, shouldMoveOn) => {
      twoUp();
      const a = put(attacker, 0);
      for (const [c, how] of defenderHas) put(c, 1, how);
      render(); toggleAttack(a, 0, 1); nextPhase();
      const moved = await until(() => phase() === 'damage' || phase() === 'main2', 2000);
      ok(label, moved === shouldMoveOn, `ended at ${phase()}`);
    };
    // a defending person with no creature that could block, and nothing to cast, is not asked: the combat goes on by itself, as in Arena
    await combat(bear, [], 'the block step does not wait for a defender with nothing to block with', true);
    await combat(bear, [[island, {}]], 'nor when the defender has only a land', true);
    await combat(bear, [[bear, { tapped: true }]], 'nor when their only creature is tapped', true);
    await combat(flyer, [[bear, {}]], 'nor when a flyer attacks into ground creatures (no legal block)', true);
    await combat(bear, [[bear, {}]], 'but it waits when the defender really could block', false);
    blockDone(1); await until(() => phase() === 'damage' || phase() === 'main2', 2000);
    ok('…once that defender is done blocking, with nobody able to cast anything, it moves on by itself', phase() === 'damage' || phase() === 'main2', phase());
    await combat(flyer, [[flyer, {}]], 'and waits when the blocker can reach it', false);
    // against a bot there is nobody at this screen to ask: the bot driver does the blocking
    start([{ card: island, n: 40, cmdr: false }], { phase: 'attack' });
    const ab = put(bear, 0); put(bear, 1); render(); toggleAttack(ab, 0, 1); nextPhase();
    ok('a bot defender never holds the step up', await until(() => phase() !== 'block', 2000), `ended at ${phase()}`);
    box.checked = false;

    // ---- abilities that say they work from the command zone (rule 113.6) ----
    const withCmdr = (cmdr, deck) => {
      G = buildGame([{ name: 'Mike', bot: false, entries: [{ card: cmdr, n: 1, cmdr: true }, { card: deck, n: 20, cmdr: false }, { card: island, n: 20, cmdr: false }] },
                     { name: 'Botty', bot: true, entries: [{ card: island, n: 40, cmdr: false }] }], 40, false);
      G.mull = {}; mullBusy = false; gateFor = 0; G.revealed = true; G.rules = true; G.active = 0; G.phase = 'main1';
      render();
    };
    withCmdr(urDragon, dragon);
    ok('the commander is waiting in the command zone', G.players[0].z.command.length === 1);
    ok('The Ur-Dragon makes other Dragons cost {1} less from the command zone', costCut(dragon, 0, [], true).cut === 1, 'cut: ' + costCut(dragon, 0, [], true).cut);
    G.players[0].z.command.length = 0;
    ok('and it stops once it is no longer there', costCut(dragon, 0, [], true).cut === 0);

    withCmdr(edgar, vamp);
    const v = inst(vamp, 0); G.players[0].z.hand.push(v);
    await castTriggers(v.uid, 0, 'hand'); await wait(300);
    for (let k = 0; k < 30 && stackItems().length; k++) { await resolveTop(); await wait(60); }
    const toks = G.players[0].z.battlefield.filter(x => /Vampire/.test(x.card.name)).length;
    ok('Edgar Markov makes a Vampire token from the command zone', toks === 1, 'tokens: ' + toks);

    withCmdr(oloro, island);
    const ol0 = G.players[0].life;
    stepTriggers('upkeepMine', 'upkeepAny'); await wait(300);
    for (let k = 0; k < 30 && stackItems().length; k++) { await resolveTop(); await wait(60); }
    ok('Oloro gains 2 life from the command zone', G.players[0].life === ol0 + 2, `life ${ol0} -> ${G.players[0].life}`);
    // the same ability must do nothing from a zone it does not name
    withCmdr(oloro, island);
    const oc = G.players[0].z.command.pop(); G.players[0].z.graveyard.push(oc);
    const og = G.players[0].life;
    stepTriggers('upkeepMine', 'upkeepAny'); await wait(300);
    for (let k = 0; k < 30 && stackItems().length; k++) { await resolveTop(); await wait(60); }
    ok('but not from the graveyard, which it does not name', G.players[0].life === og, `life ${og} -> ${G.players[0].life}`);
    // "another X spell" was being read as a spell type called "another X" and dropped
    ok('"whenever you cast another Vampire spell" is understood',
      CAST_RE.test('whenever you cast another Vampire spell, create a 1/1 black Vampire creature token'));
    const mm = 'whenever you cast another Vampire spell, create a token'.match(CAST_RE);
    ok('and the spell it wants is read as "Vampire", not "another Vampire"', mm && mm[3] === 'Vampire', mm && mm[3]);

    // ---- what a card costs now, shown on the card ----
    withCmdr(urDragon, dragon);
    G.players[0].z.hand.length = 0;
    G.players[0].z.hand.push(inst(dragon, 0));
    render(); await wait(120);
    const cheap = document.querySelector('#handbar .ci.cheaper[data-cost]');
    ok('a card that costs less says so on the card', !!cheap, 'no badge');
    ok('and it shows the cost it really has now', cheap && cheap.dataset.cost === '{3}{R}{R}', cheap && cheap.dataset.cost);
    ok('the badge explains itself when hovered', cheap && /instead of \{4\}\{R\}\{R\}/.test(cheap.getAttribute('title') || ''), cheap && cheap.getAttribute('title'));
    const shown = costShown(dragon, 0);
    ok('the sums are right: {4}{R}{R} less {1} is {3}{R}{R}', shown && shown.now === '{3}{R}{R}' && shown.was === '{4}{R}{R}', JSON.stringify(shown));
    ok('only the generic part comes off, as rule 601.2f says', costShown(redRed, 0) === null, JSON.stringify(costShown(redRed, 0)));
    G.players[0].z.command.length = 0; render(); await wait(120);
    ok('with nothing reducing it, no card wears a cost badge', !document.querySelector('#handbar .ci.cheaper'));
    ok('and a plain card has nothing to show', costShown(pricey, 0) === null);
  } catch (e) { ok('threw', false, (e && (e.stack || e.message)) || String(e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 400));
