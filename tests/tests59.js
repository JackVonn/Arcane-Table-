// Face-down cards: morph, megamorph, disguise, manifest, manifest dread, cloak, and being turned face up.
//   bash run.sh tests59.js
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const mk = (name, type, mana, text, pt, cmc) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: cmc || 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '' });
    const land = mk('Wastes', 'Basic Land', '', '{T}: Add {C}.');
    const bear = mk('Grizzly Bears', 'Creature — Bear', '{1}{G}', '', '2/2', 2);
    const morpher = mk('Test Morpher', 'Creature — Beast', '{4}{G}', 'When this creature enters, you gain 5 life.\nMorph {1}{G} (You may cast this card face down as a 2/2 creature for {3}. Turn it face up any time for its morph cost.)\nWhen this creature is turned face up, draw a card.\nWhen this creature dies, each opponent loses 3 life.', '4/4', 5);
    const mega = mk('Test Megamorpher', 'Creature — Dragon', '{5}{W}', 'Flying\nMegamorph {2}{W} (You may cast this card face down as a 2/2 creature for {3}. Turn it face up any time for its megamorph cost and put a +1/+1 counter on it.)', '3/3', 6);
    const spy = mk('Test Disguised', 'Creature — Human Detective', '{2}{U}', 'Flying\nDisguise {1}{U} (You may cast this card face down for {3} as a 2/2 creature with ward {2}. Turn it face up any time for its disguise cost.)', '2/3', 3);
    const raider = mk('Test Life Morph', 'Creature — Zombie', '{3}{B}', 'Morph—Pay 5 life. (You may cast this card face down as a 2/2 creature for {3}. Turn it face up any time for its morph cost.)', '5/5', 4);
    const hydra = mk('Test Hooded', 'Creature — Snake Hydra', '{X}{G}{G}', 'Morph {3}{G}{G}\nAs this creature is turned face up, put five +1/+1 counters on it.', '0/0', 2);
    const plans = mk('Test Plans', 'Enchantment', '{G}{U}', 'Face-down creatures you control get +0/+1.\nWhenever a permanent you control is turned face up, you gain 2 life.', '', 2);
    const mourner = mk('Test Mourner', 'Enchantment', '{B}', 'Whenever a creature you control dies, you gain 1 life.', '', 1);
    const greeter = mk('Test Greeter', 'Enchantment', '{G}', 'Whenever a creature you control enters, you gain 1 life.', '', 1);
    const summons = mk('Test Summons', 'Sorcery', '{1}{W}', 'Manifest the top card of your library. (Put it onto the battlefield face down as a 2/2 creature. Turn it face up any time for its mana cost if it\'s a creature card.)', '', 2);
    const invoke = mk('Test Invocation', 'Instant', '{4}{R}', 'Manifest the top card of your library, then put two +1/+1 counters on it.', '', 5);
    const grasp = mk('Test Dread', 'Sorcery', '{1}{G}', 'Manifest dread. (Look at the top two cards of your library. Put one onto the battlefield face down as a 2/2 creature and the other into your graveyard. Turn it face up any time for its mana cost if it\'s a creature card.)', '', 2);
    const note = mk('Test Cloak', 'Sorcery', '{1}{U}', 'Cloak the top card of your library. (Put it onto the battlefield face down as a 2/2 creature with ward {2}. Turn it face up any time for its mana cost if it\'s a creature card.)', '', 2);
    const open = mk('Test Break Open', 'Instant', '{1}{R}', 'Turn target face-down creature an opponent controls face up.', '', 2);
    const wall = mk('Test Deceit', 'Creature — Wall', '{1}{U}', 'Defender\n{3}: Turn this creature face down.\nMorph {U}', '0/5', 2);
    const tools = mk('Test Tools', 'Artifact — Equipment', '{2}', 'When this Equipment enters, manifest dread, then attach this Equipment to that creature.\nEquipped creature gets +1/+1.\nEquip {2}', '', 2);
    const bolt = mk('Test Bolt', 'Instant', '{R}', 'Test Bolt deals 3 damage to any target.', '', 1);
    const gust = mk('Test Gust', 'Instant', '{U}', 'Return target creature to its owner\'s hand.', '', 1);
    const shift = mk('Test Shift', 'Instant', '{1}{U}', 'Exile target creature. Its controller manifests the top card of their library.', '', 2);
    const all = [land, bear, morpher, mega, spy, raider, hydra, plans, mourner, greeter, summons, invoke, grasp, note, open, wall, tools, bolt, gust, shift];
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
    let want = [], yes = true, optPick = 0, toasts = [], text = '0';
    const toast0 = toast; toast = (m, t) => { toasts.push(String(m)); return toast0(m, t); };
    pickTarget = async (t, cands) => { const w = want.shift(); return cands.find(c => w && (w.p != null && c.k === 'player' ? c.p === w.p : c.uid === w.uid)) || cands[0]; };
    confirmBox = async (msg) => typeof yes === 'function' ? yes(String(msg)) : yes;
    pickOption = async (t, opts) => typeof optPick === 'function' ? optPick(String(t), opts) : optPick;
    pickMany = async () => [];
    pickPlayer = async (t, opts, d) => d != null ? d : opts[0];
    askText = async () => text;
    const POOL = 'WWWWUUUUBBBBRRRRGGGGCCCCCCCC';
    const hold = async (c, p = 0, pool = POOL) => { const x = give(c, p); P(p).pool = null; mana(p, pool); await playCard(findInst(x.uid)); await wait(60); return x; };
    const cast = async (c, p = 0, pool = POOL) => { const x = await hold(c, p, pool); await settle(); P(p).pool = null; return x; };
    const unread = c => unreadLines(c, trigLines(c)).map(u => u.text || u.line || u).join(' | ');
    const hand = p => P(p).z.hand.length;
    const menu = async (y, a, pool = POOL) => { const f = findInst(y.uid); P(f.p).pool = null; mana(f.p, pool); await ctxExtraAct(a, f); await wait(60); await settle(); P(f.p).pool = null; };
    const items = y => { const it = []; ctxExtra(it, findInst(y.uid)); return it.map(i => i[0] + '→' + i[1]).join(' | '); };
    const fdcast = async (c, p = 0, pool = 'CCC') => { const x = give(c, p); await menu(x, 'x:fdcast', pool); return x; };
    const poolLeft = p => Object.values(P(p).pool || {}).reduce((a, b) => a + b, 0);
    let x, y, b, h, l;

    for (const c of [morpher, mega, spy, raider, hydra, plans, summons, invoke, grasp, note, open, wall, tools, shift]) ok(`${c.name}: nothing is left to the players`, !unread(c), unread(c));

    // ---------- morph ----------
    start(); x = give(morpher, 0); l = P(0).life;
    ok('A morph card in hand offers to be cast face down', /x:fdcast/.test(items(x)), items(x));
    P(0).pool = null; mana(0, 'CCCC'); await ctxExtraAct('x:fdcast', findInst(x.uid)); await wait(60);
    ok('…it costs {3}, and on the stack it is a nameless creature spell', where(x) === 'stack' && x.faceDown && x.card.name === 'Face-down creature' && poolLeft(0) === 1 && x.base === morpher, `${where(x)} ${x.card.name} ${poolLeft(0)}`);
    await settle(); P(0).pool = null;
    ok('…it enters face down: a 2/2 creature with no abilities, and its own "enters" ability does not happen', where(x) === 'battlefield' && x.faceDown && isCreature(x) && pt(x, 0).join('/') === '2/2' && !abilitiesOf(x.card).length && P(0).life === l, `${where(x)} ${pt(x, 0).join('/')} ${P(0).life - l}`);
    ok('…its controller\'s menu says what it is and what turns it up', /It is Test Morpher/.test(items(x)) && /x:fu:0/.test(items(x)) && /\{1\}\{G\}/.test(items(x)), items(x));
    x.sick = false;
    ok('…it can attack like any creature', canAttackNow(x, 0) === true);
    for (let i = 0; i < 3; i++) give(land, 0, 'library');
    h = hand(0); toasts = []; await menu(x, 'x:fu:0', 'G');
    ok('…it can\'t be turned up without paying', x.faceDown === true, toasts.join('|'));
    await menu(x, 'x:fu:0', 'GG');
    ok('Paying the morph cost turns it face up: the real creature', !x.faceDown && x.card === morpher && !x.base && pt(x, 0).join('/') === '4/4', `${x.faceDown} ${x.card.name} ${pt(x, 0).join('/')}`);
    ok('…"When this creature is turned face up" happens, "enters" does not', hand(0) === h + 1 && P(0).life === l, `${hand(0) - h} ${P(0).life - l}`);
    start(); x = await fdcast(mega, 0); await menu(x, 'x:fu:0', 'WWW');
    ok('Megamorph: turned up with a +1/+1 counter', !x.faceDown && x.counters['+1/+1'] === 1 && pt(x, 0).join('/') === '4/4' && kws(x, 0).has('flying'), `${JSON.stringify(x.counters)} ${pt(x, 0).join('/')}`);
    start(); x = await fdcast(spy, 0);
    ok('Disguise: the face-down creature has ward {2}', x.faceDown && x.card.id === 'face-down-ward' && /ward/i.test([...kws(x, 0)].join(',') + x.card.text), [...kws(x, 0)].join(','));
    await menu(x, 'x:fu:0', 'UU');
    ok('…and is turned up for its disguise cost', !x.faceDown && x.card === spy && pt(x, 0).join('/') === '2/3');
    start(); x = await fdcast(raider, 0); l = P(0).life; await menu(x, 'x:fu:0', '');
    ok('"Morph—Pay 5 life" is paid with life', !x.faceDown && P(0).life === l - 5 && pt(x, 0).join('/') === '5/5', `${x.faceDown} ${P(0).life - l}`);
    start(); x = await fdcast(hydra, 0); await menu(x, 'x:fu:0', 'GGGGG');
    ok('"As this creature is turned face up, put five +1/+1 counters on it"', !x.faceDown && x.counters['+1/+1'] === 5 && where(x) === 'battlefield', `${JSON.stringify(x.counters)} ${where(x)}`);
    // a spell cast face down is a creature spell with no colour
    start(); put(greeter, 0); l = P(0).life; x = await fdcast(morpher, 0);
    ok('A face-down creature entering is seen by "whenever a creature you control enters"', P(0).life === l + 1, P(0).life - l);
    // not enough mana: the card is itself again
    start(); x = give(morpher, 0); await menu(x, 'x:fdcast', 'C');
    ok('A face-down cast that is not paid for leaves the card as it was', where(x) === 'hand' && !x.faceDown && x.card === morpher && !x.base, `${where(x)} ${x.faceDown} ${x.card.name}`);

    // ---------- those who watch ----------
    start(); put(plans, 0); x = await fdcast(morpher, 0); l = P(0).life;
    ok('"Face-down creatures you control get +0/+1"', pt(x, 0).join('/') === '2/3', pt(x, 0).join('/'));
    for (let i = 0; i < 3; i++) give(land, 0, 'library');
    await menu(x, 'x:fu:0', 'GG');
    ok('"Whenever a permanent you control is turned face up" happens, and the bonus ends', P(0).life === l + 2 && pt(x, 0).join('/') === '4/4', `${P(0).life - l} ${pt(x, 0).join('/')}`);
    start(); put(mourner, 0); x = await fdcast(morpher, 0); l = P(0).life; h = P(1).life;
    G.active = 1; want = [{ uid: x.uid }]; await cast(bolt, 1); G.active = 0;
    ok('A face-down creature that dies is seen as a creature dying', where(x) === 'graveyard' && P(0).life === l + 1, `${where(x)} ${P(0).life - l}`);
    ok('…its own "dies" ability does not happen, and the card is face up in the graveyard', P(1).life === h && !x.faceDown && x.card === morpher && !x.base, `${P(1).life - h} ${x.card.name}`);
    start(); x = await fdcast(morpher, 0); want = [{ uid: x.uid }]; await cast(gust, 0);
    ok('A face-down creature returned to hand is the real card again', where(x) === 'hand' && !x.faceDown && x.card === morpher, `${where(x)} ${x.card.name}`);
    start(); G.active = 1; x = await fdcast(morpher, 1, 'CCC'); G.active = 0;
    ok('"target face-down creature an opponent controls" finds it', candidates(parseSpec('face-down creature an opponent controls'), 0, null).some(c => c.uid === x.uid) && !candidates(parseSpec('face-down creature an opponent controls'), 1, null).length);
    for (let i = 0; i < 3; i++) give(land, 1, 'library');
    h = hand(1); want = [{ uid: x.uid }]; await cast(open, 0);
    ok('"Turn target face-down creature face up": it is turned up and its ability happens', !x.faceDown && x.card === morpher && hand(1) === h + 1, `${x.faceDown} ${hand(1) - h}`);
    start(); x = put(wall, 0); await menu(x, 'x:ab:0', 'CCC');
    ok('"{3}: Turn this creature face down"', x.faceDown && pt(x, 0).join('/') === '2/2' && !kws(x, 0).has('defender') && x.base === wall, `${x.faceDown} ${pt(x, 0).join('/')}`);
    await menu(x, 'x:fu:0', 'U');
    ok('…and up again for its morph cost', !x.faceDown && pt(x, 0).join('/') === '0/5' && kws(x, 0).has('defender'));

    // ---------- manifest ----------
    start(); b = give(bear, 0, 'library'); await cast(summons, 0);
    ok('Manifest: the top card of the library is a face-down 2/2 creature', where(b) === 'battlefield' && b.faceDown && b.fdK === 'manifest' && pt(b, 0).join('/') === '2/2' && b.card.name === 'Face-down creature', `${where(b)} ${b.faceDown} ${b.card.name}`);
    ok('…a creature card can be turned up for its mana cost', /x:fu:0/.test(items(b)) && /\{1\}\{G\}/.test(items(b)), items(b));
    await menu(b, 'x:fu:0', 'GG');
    ok('…and is', !b.faceDown && b.card === bear);
    start(); await cast(summons, 0); y = P(0).z.battlefield.find(t => t.faceDown);
    ok('A manifested land is a 2/2 creature, not a land, and nothing turns it up', !!y && isCreature(y) && y.base === land && !manaAbilities(cardNow(y)).length && !/x:fu/.test(items(y)), y && items(y));
    start(); b = give(bolt, 0, 'library'); await cast(summons, 0);
    ok('A manifested instant can\'t be turned face up', b.faceDown && /can't be turned face up/.test(items(b)), items(b));
    start(); b = give(bear, 0, 'library'); await cast(invoke, 0);
    ok('"Manifest the top card of your library, then put two +1/+1 counters on it"', b.faceDown && b.counters['+1/+1'] === 2 && pt(b, 0).join('/') === '4/4', `${JSON.stringify(b.counters)} ${pt(b, 0).join('/')}`);
    start(); b = give(bear, 0, 'library'); y = give(morpher, 0, 'library');      // the Morpher is on top, the Bears under it
    optPick = (t, opts) => opts.findIndex(o => /Grizzly Bears/.test(o)); await cast(grasp, 0); optPick = 0;
    ok('Manifest dread: one of the top two is manifested, the other goes to the graveyard', where(b) === 'battlefield' && b.faceDown && where(y) === 'graveyard', `${where(b)} ${where(y)}`);
    start(); b = give(bear, 0, 'library'); await cast(note, 0);
    ok('Cloak: a face-down 2/2 with ward {2}, turned up for its mana cost', b.faceDown && b.card.id === 'face-down-ward' && /x:fu:0/.test(items(b)), items(b));
    start(); b = give(bear, 0, 'library'); give(land, 0, 'library'); optPick = (t, opts) => opts.findIndex(o => /Grizzly Bears/.test(o)); x = await cast(tools, 0); optPick = 0;
    ok('"Manifest dread, then attach this Equipment to that creature"', b.faceDown && x.att === b.uid && pt(b, 0).join('/') === '3/3', `${b.faceDown} ${x.att === b.uid} ${pt(b, 0).join('/')}`);
    start(); x = put(bear, 1); b = give(bear, 1, 'library'); want = [{ uid: x.uid }]; await cast(shift, 0);
    ok('"Its controller manifests the top card of their library"', where(x) === 'exile' && where(b) === 'battlefield' && b.faceDown && findInst(b.uid).p === 1, `${where(x)} ${where(b)}`);

    // ---------- kept across a save ----------
    start(); x = await fdcast(morpher, 0);
    { const html = ciHTML(x, false, 0);
      ok('On the table it is drawn as a card back with its 2/2, and its name is nowhere on it', /cback/.test(html) && />2\/2</.test(html) && /face down/.test(html) && !/Morpher/.test(html));
      const logged = G.log.map(e => e.msg || '').join('\n');
      ok('…and the log of casting it never named it', !/Morpher/.test(logged.split('test: card').pop())); }
    { const g2 = unpackGame(JSON.parse(JSON.stringify(packGame(G)))), x2 = g2.players[0].z.battlefield.find(t => t.uid === x.uid);
      ok('A packed game keeps what a face-down card really is', !!x2 && x2.faceDown && x2.base && x2.base.id === morpher.id && x2.card.name === 'Face-down creature', x2 && x2.card.name); }
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
