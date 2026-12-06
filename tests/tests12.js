// Job select, Living weapon and For Mirrodin!: the Equipment enters, makes its token and attaches to it.
// Run with:  bash run.sh tests12.js
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const settle = async () => { for (let i = 0; i < 60 && (stackItems().length || resolving || tickBusy); i++) await wait(250); await wait(100); };
  try {
    const mk = (name, type, mana, text, pt) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '' });
    const plains = mk('Plains', 'Basic Land — Plains', '', '({T}: Add {W}.)');
    G = buildGame([0, 1, 2].map(i => ({ name: 'P' + i, bot: false, entries: [{ card: plains, n: 30, cmdr: false }] })), 40, false);
    for (let i = 0; i < 8; i++) { const x = inst(plains, 0); delete x.sick; G.players[0].z.battlefield.push(x); }
    render();
    const give = card => { const x = inst(card, 0); G.players[0].z.hand.push(x); return x; };
    const untap = () => G.players[0].z.battlefield.forEach(x => { x.tapped = false; });
    const tokenOf = eq => G.players[0].z.battlefield.find(x => x.uid === eq.att);

    // the real wording of a Job select card (Final Fantasy): the effect is only in the reminder text
    const staff = give(mk("White Mage's Staff", 'Artifact — Equipment', '{1}{W}', "Job select (When this Equipment enters, create a 1/1 colorless Hero creature token, then attach this to it.)\nEquipped creature gets +1/+1, has \"Whenever this creature attacks, you gain 1 life,\" and is a Cleric in addition to its other types.\nEquip {3}"));
    await playCard(findInst(staff.uid));
    await wait(700);
    await settle();
    ok('Job select goes on the stack when the Equipment enters', G.log.some(l => /trigger goes on the stack — Create a 1\/1 colorless Hero/.test(l.msg)), G.log.slice(-6).map(l => l.msg).join(' | '));
    const hero = tokenOf(staff);
    ok('a Hero token is created', !!hero && hero.token && hero.card.name === 'Hero' && /Creature/.test(hero.card.type), hero ? hero.card.name : 'no token');
    ok('the Equipment is attached to it', !!hero && staff.att === hero.uid);
    ok('the Hero is 1/1 colourless, 2/2 with the Staff on', !!hero && hero.card.pt === '1/1' && colorsOf(hero.card).size === 0 && pt(hero, 0).join('/') === '2/2', hero ? pt(hero, 0).join('/') : '');
    ok('nothing is left for the player to do by hand', !G.log.some(l => /by hand/.test(l.msg)), G.log.filter(l => /by hand/.test(l.msg)).map(l => l.msg).join(' | '));

    // Living weapon: the Germ is 0/0 and lives only because the Equipment is on it
    untap();
    const bat = give(mk('Batterskull-ish', 'Artifact — Equipment', '{3}', 'Living weapon (When this Equipment enters, create a 0/0 black Phyrexian Germ creature token, then attach this to it.)\nEquipped creature gets +4/+4 and has vigilance and lifelink.\nEquip {5}'));
    await playCard(findInst(bat.uid)); await wait(700); await settle();
    const germ = tokenOf(bat);
    ok('Living weapon: a black 0/0 Germ wearing it survives as a 4/4', !!germ && germ.card.pt === '0/0' && colorsOf(germ.card).has('B') && pt(germ, 0).join('/') === '4/4' && findInst(germ.uid).zone === 'battlefield', germ ? pt(germ, 0).join('/') : 'no germ');
    // moving the equipment off kills the Germ (0 toughness)
    delete bat.att; render(); await wait(100);
    ok('…and dies when the Equipment comes off', !findInst(germ.uid));

    // For Mirrodin!
    untap();
    const blade = give(mk('Rebel Blade', 'Artifact — Equipment', '{2}', 'For Mirrodin! (When this Equipment enters, create a 2/2 red Rebel creature token, then attach this to it.)\nEquipped creature gets +1/+0.\nEquip {2}'));
    await playCard(findInst(blade.uid)); await wait(700); await settle();
    const rebel = tokenOf(blade);
    ok('For Mirrodin!: a red 2/2 Rebel with the Equipment on it', !!rebel && rebel.card.name === 'Rebel' && colorsOf(rebel.card).has('R') && pt(rebel, 0).join('/') === '3/2', rebel ? pt(rebel, 0).join('/') : 'no rebel');

    // an ordinary Equipment makes no token
    untap();
    const before = G.players[0].z.battlefield.length;
    const sword = give(mk('Plain Sword', 'Artifact — Equipment', '{1}', 'Equipped creature gets +1/+1.\nEquip {1}'));
    await playCard(findInst(sword.uid)); await wait(700); await settle();
    ok('an Equipment without the keyword makes no token', G.players[0].z.battlefield.length === before + 1 && sword.att == null);
    ok('the rulebook button knows Job select', ruleWords(staff.card).includes('Job Select'), ruleWords(staff.card).join());
  } catch (e) { out.push('EXCEPTION ' + e.message + '\n' + (e.stack || '')); }
  document.body.insertAdjacentHTML('beforeend', '<pre id="testout">' + esc(out.concat(window.__errs.map(e => 'ERROR ' + e)).join('\n')) + '\nEND</pre>');
}, 1500));
