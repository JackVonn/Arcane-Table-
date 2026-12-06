// Bonuses for groups of creatures, conditional self bonuses, free commander spells, "choose both", goad and friends.
// Run with:  bash run.sh tests26.js 250000
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const settle = async () => { for (let i = 0; i < 80 && (stackItems().length || resolving || tickBusy); i++) await wait(250); await wait(100); };
  let picks = [], yes = true, n = 0;
  pickOption = async (title, labels) => { const want = picks.shift(); if (want == null) return 0; if (want === 'cancel') return null; if (typeof want === 'number') return want; const i = labels.findIndex(l => l.includes(want)); return i < 0 ? null : i; };
  confirmBox = async () => yes; askText = async (t, d) => d;
  try {
    const mk = (name, type, mana, text, pt) => ({ id: 'tst-' + (n++) + '-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '' });
    const island = mk('Island', 'Basic Land — Island', '', '({T}: Add {U}.)');
    const put = (card, p, extra) => { const x = inst(card, p); delete x.sick; Object.assign(x, extra || {}); G.players[p].z.battlefield.push(x); return x; };
    const give = (card, p = 0) => { const x = inst(card, p); G.players[p].z.hand.push(x); return x; };
    const fresh = (lands = 6) => { G = buildGame([0, 1, 2].map(i => ({ name: 'P' + i, bot: false, entries: [{ card: island, n: 30, cmdr: false }] })), 40, false); for (let i = 0; i < lands; i++) put(island, 0); G.active = 0; G.phase = 'main1'; picks = []; yes = true; render(); };
    const cast = async (x, ...p) => { picks = p; await playCard(findInst(x.uid)); await wait(700); await settle(); };
    const s = (x, p = 0) => pt(x, p).join('/') + '[' + [...kws(x, p)].sort().join(',') + ']';
    const team = () => ({ cat: put(mk('Cat', 'Creature — Cat Ally', '{1}', '', '1/1'), 0), dog: put(mk('Dog', 'Creature — Dog', '{1}', 'Flying', '1/1'), 0), boss: put(mk('Boss', 'Legendary Creature — Human', '{1}', '', '3/3'), 0, { cmdr: true }) });
    const byHand = () => G.log.filter(l => /by hand/i.test(l.msg)).map(l => l.msg);

    // ---- groups
    fresh(); let t = team();
    const lord = put(mk('Cat Lord', 'Creature — Cat', '{2}', 'Other Cats you control get +1/+1.', '2/2'), 0); render();
    ok('"Other Cats you control get +1/+1": the Cat grows, the Dog and the lord itself do not', s(t.cat) === '2/2[]' && s(t.dog) === '1/1[flying]' && s(lord) === '2/2[]', `${s(t.cat)} ${s(t.dog)} ${s(lord)}`);
    fresh(); t = team();
    put(mk('Banner', 'Enchantment', '{2}', 'Commander creatures you control get +2/+2 and have indestructible.'), 0); render();
    ok('"Commander creatures you control get +2/+2 and have indestructible"', s(t.boss) === '5/5[indestructible]' && s(t.cat) === '1/1[]', `${s(t.boss)} ${s(t.cat)}`);
    fresh(); t = team();
    put(mk('Ally Captain', 'Creature — Human Ally', '{2}', 'Other Allies you control have menace and prowess.', '2/2'), 0); render();
    ok('"Other Allies you control have menace and prowess"', s(t.cat) === '1/1[menace,prowess]' && s(t.dog) === '1/1[flying]', `${s(t.cat)} ${s(t.dog)}`);
    fresh(); t = team();
    put(mk('Ruxa-ish', 'Enchantment', '{2}', 'Creatures you control with no abilities get +1/+1.'), 0); render();
    ok('"Creatures you control with no abilities get +1/+1"', s(t.cat) === '2/2[]' && s(t.dog) === '1/1[flying]', `${s(t.cat)} ${s(t.dog)}`);
    fresh(); t = team();
    put(mk('Kemba-ish', 'Enchantment', '{2}', 'Equipped creatures you control get +1/+1.'), 0);
    put(mk('Sword', 'Artifact — Equipment', '{1}', 'Equip {1}'), 0, { att: t.cat.uid }); render();
    ok('"Equipped creatures you control get +1/+1": only the one carrying Equipment', s(t.cat) === '2/2[]' && s(t.dog) === '1/1[flying]', `${s(t.cat)} ${s(t.dog)}`);
    fresh(); t = team();
    put(mk('Zombie Flag', 'Enchantment', '{2}', 'Dog creatures you control get +2/+0.\nCreatures you control have vigilance.'), 0); render();
    ok('"Dog creatures you control get +2/+0" next to a bonus for everyone', s(t.dog) === '3/1[flying,vigilance]' && s(t.cat) === '1/1[vigilance]', `${s(t.dog)} ${s(t.cat)}`);
    ok('a bonus for everyone is not counted twice', (() => { fresh(); const c = put(mk('Solo', 'Creature — Elf', '{1}', '', '1/1'), 0); put(mk('Anthem', 'Enchantment', '{2}', 'Creatures you control get +1/+1.'), 0); render(); return s(c) === '2/2[]'; })());

    // ---- self, with a condition
    fresh();
    const shy = put(mk('Shy Sphinx', 'Creature — Sphinx', '{3}', 'Flying\nThis creature has hexproof as long as it\'s untapped.', '3/3'), 0); render();
    const a = s(shy); shy.tapped = true; render();
    ok('"has hexproof as long as it\'s untapped"', a === '3/3[flying,hexproof]' && s(shy) === '3/3[flying]', `${a} ${s(shy)}`);
    fresh();
    const smith = put(mk('Smith', 'Creature — Dwarf', '{1}', 'This creature gets +2/+2 as long as you control an artifact.', '1/1'), 0); render();
    const b0 = s(smith); put(mk('Trinket', 'Artifact', '{1}', ''), 0); render();
    ok('"gets +2/+2 as long as you control an artifact"', b0 === '1/1[]' && s(smith) === '3/3[]', `${b0} ${s(smith)}`);
    fresh(); t = team();
    put(mk('Lead Boots', 'Artifact — Equipment', '{1}', 'Equipped creature gets +2/+2 and loses flying.\nEquip {1}'), 0, { att: t.dog.uid }); render();
    ok('"Equipped creature gets +2/+2 and loses flying"', s(t.dog) === '3/3[]', s(t.dog));

    // ---- free commander spells
    fresh(0);
    put(mk('Boss', 'Legendary Creature — Human', '{1}', '', '3/3'), 0, { cmdr: true });
    const swat = give(mk('Free Draw', 'Instant', '{2}{U}', 'If you control a commander, you may cast this spell without paying its mana cost.\nDraw two cards.'));
    const h0 = G.players[0].z.hand.length;
    await cast(swat);
    ok('with a commander on the battlefield the spell is cast for free', G.players[0].z.hand.length === h0 - 1 + 2 && G.log.some(l => /free \(you control a commander\)/.test(l.msg)), G.log.slice(-3).map(l => l.msg).join('|'));
    fresh(0);
    const swat2 = give(mk('Free Draw', 'Instant', '{2}{U}', 'If you control a commander, you may cast this spell without paying its mana cost.\nDraw two cards.'));
    await cast(swat2);
    ok('without a commander it has to be paid for', G.players[0].z.hand.includes(swat2));

    // ---- choose one, or both with a commander
    const charm = () => mk('Commander Charm', 'Instant', '{U}', 'Choose one. If you control a commander as you cast this spell, you may choose both instead.\n• You gain 3 life.\n• Draw a card.');
    fresh(2);
    let hb = G.players[0].z.hand.length;
    picks = ['gain 3 life']; await playCard(findInst(give(charm()).uid)); await wait(700); await settle();
    ok('"Choose one." with a full stop is read as a modal spell', G.players[0].life === 43 && G.players[0].z.hand.length === hb, `${G.players[0].life} ${G.players[0].z.hand.length - hb} ${byHand().join('|')}`);
    fresh(2); put(mk('Boss', 'Legendary Creature — Human', '{1}', '', '3/3'), 0, { cmdr: true });
    hb = G.players[0].z.hand.length;
    picks = ['gain 3 life', 'Draw a card']; await playCard(findInst(give(charm()).uid)); await wait(700); await settle();
    ok('…with a commander I may choose both', G.players[0].life === 43 && G.players[0].z.hand.length === hb + 1, `${G.players[0].life} ${G.players[0].z.hand.length - hb}`);

    // ---- more sentences
    fresh();
    const runner = put(mk('Runner', 'Creature — Rogue', '{1}', '', '2/2'), 0), wall = put(mk('Wall', 'Creature — Wall', '{1}', '', '0/5'), 1);
    await cast(give(mk('Slip', 'Instant', '{U}', 'Target creature gains vigilance until end of turn and can\'t be blocked this turn.')), 'Runner');
    ok('"gains vigilance until end of turn and can\'t be blocked this turn"', kws(runner, 0).has('vigilance') && !!cantBlock(wall, 1, runner, 0), [...kws(runner, 0)].join());
    fresh();
    const r2 = put(mk('Runner', 'Creature — Rogue', '{1}', '', '2/2'), 0);
    await cast(give(mk('Rush', 'Instant', '{U}', 'Target creature gets +2/+2 until end of turn. That creature also gains trample until end of turn.')), 'Runner');
    ok('"That creature also gains trample"', s(r2) === '4/4[trample]', s(r2));
    fresh();
    await cast(give(mk('Clue Hunt', 'Sorcery', '{U}', 'Investigate.')));
    ok('"Investigate" makes a Clue', G.players[0].z.battlefield.some(x => x.card.name === 'Clue'));
    fresh();
    const fodder = put(mk('Fodder', 'Creature — Goat', '{1}', '', '0/1'), 0);
    await cast(give(mk('Offering', 'Sorcery', '{U}', 'Sacrifice a creature. Draw two cards.')));
    ok('"Sacrifice a creature. Draw two cards."', !G.players[0].z.battlefield.includes(fodder) && G.players[0].z.graveyard.includes(fodder));
    fresh();
    const dbl = put(mk('Brute', 'Creature — Ogre', '{1}', '', '4/4'), 0);
    await cast(give(mk('Double Up', 'Instant', '{U}', 'Double target creature\'s power until end of turn.')), 'Brute');
    ok('"Double target creature\'s power"', s(dbl) === '8/4[]', s(dbl));
    fresh();
    const gyc = inst(mk('Buried', 'Sorcery', '{U}', ''), 1); G.players[1].z.graveyard.push(gyc);
    await cast(give(mk('Dig Up', 'Instant', '{U}', 'Exile target card from a graveyard.')), 'Buried');
    ok('"Exile target card from a graveyard"', findInst(gyc.uid).zone === 'exile');
    ok('none of these was left by hand', !byHand().length, byHand().join(' | '));

    // ---- goad
    fresh();
    const angry = put(mk('Angry', 'Creature — Boar', '{1}', '', '3/3'), 0);
    G.active = 1; G.phase = 'main1'; for (let i = 0; i < 3; i++) put(island, 1);
    picks = ['Angry']; await playCard(findInst(give(mk('Taunt', 'Sorcery', '{U}', 'Goad target creature.'), 1).uid)); await wait(700); await settle();
    ok('Goad marks the creature', !!angry.goad && angry.goad.by === 1);
    G.active = 0; G.phase = 'attack';
    await toggleAttack(angry, 0, 1);
    ok('a goaded creature can\'t attack the player who goaded it while someone else can be attacked', angry.atkP == null);
    nextPhase();
    ok('…and its controller can\'t skip attacking with it', phase() === 'attack', phase());
    await toggleAttack(angry, 0, 2); nextPhase();
    ok('…attacking another player is fine', angry.atkP === 2 && phase() === 'block', `${angry.atkP} ${phase()}`);
  } catch (e) { out.push('EXCEPTION ' + e.message + '\n' + (e.stack || '')); }
  document.body.insertAdjacentHTML('beforeend', '<pre id="testout">' + esc(out.concat(window.__errs.map(e => 'ERROR ' + e)).join('\n')) + '\nEND</pre>');
}, 1500));
