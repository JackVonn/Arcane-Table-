// Inexorable Tide and proliferate, with the real card wording.   Run with:  bash run.sh tests16.js
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const settle = async () => { for (let i = 0; i < 80 && (stackItems().length || resolving || tickBusy); i++) await wait(250); await wait(100); };
  let many = null, asked = [];
  pickOption = async () => 0; confirmBox = async () => true; askText = async (t, d) => d;
  pickMany = async (title, labels, checked) => { asked.push(labels.map((l, i) => (checked[i] ? '[x] ' : '[ ] ') + l.replace(/<[^>]+>/g, ''))); return many ? many(labels) : checked.map((c, i) => c ? i : -1).filter(i => i >= 0); };
  try {
    const mk = (name, type, mana, text, pt, loy) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: 0, type, text: text || '', pt: pt || '', loy: loy || '', img: '', sm: '', back: '' });
    const island = mk('Island', 'Basic Land — Island', '', '({T}: Add {U}.)');
    const put = (card, p, extra) => { const x = inst(card, p); delete x.sick; Object.assign(x, extra || {}); G.players[p].z.battlefield.push(x); return x; };
    const give = (card, p = 0) => { const x = inst(card, p); G.players[p].z.hand.push(x); return x; };
    const fresh = () => { G = buildGame([0, 1, 2].map(i => ({ name: 'P' + i, bot: false, entries: [{ card: island, n: 30, cmdr: false }] })), 40, false); for (let i = 0; i < 12; i++) put(island, 0); render(); };
    const cast = async x => { await playCard(findInst(x.uid)); await wait(700); await settle(); };
    const tideC = mk('Inexorable Tide', 'Enchantment', '{3}{U}{U}', 'Whenever you cast a spell, proliferate. (Choose any number of permanents and/or players, then give each another counter of each kind already there.)');
    const trinket = n => mk('Trinket ' + n, 'Artifact', '{1}', '');

    fresh();
    const tide = give(tideC);
    await cast(tide);
    ok('Inexorable Tide is cast and stays on the battlefield', G.players[0].z.battlefield.some(x => x.uid === tide.uid));
    const mine = put(mk('Counter Bear', 'Creature — Bear', '{1}{U}', '', '2/2'), 0, { counters: { '+1/+1': 1 } });
    const pw = put(mk('Test Walker', 'Legendary Planeswalker — Test', '{2}{U}', '', '', '3'), 0, { counters: { loyalty: 3 } });
    const weak = put(mk('Shrunk Ogre', 'Creature — Ogre', '{2}{U}', '', '4/4'), 1, { counters: { '-1/-1': 1 } });
    const theirs = put(mk('Their Bear', 'Creature — Bear', '{1}{U}', '', '2/2'), 1, { counters: { '+1/+1': 2 } });
    const plain = put(mk('Plain Bear', 'Creature — Bear', '{1}{U}', '', '2/2'), 0);
    G.players[1].poison = 2; G.players[0].poison = 1;
    render();
    const logAt = $('#log') ? $('#log').textContent.length : 0;
    await cast(give(trinket(1)));
    ok('1st noncreature spell: the trigger went on the stack and resolved by itself', asked.length === 1, asked.length);
    ok('…my +1/+1 counter creature got another', mine.counters['+1/+1'] === 2, JSON.stringify(mine.counters));
    ok('…my planeswalker got another loyalty', pw.counters.loyalty === 4, JSON.stringify(pw.counters));
    ok('…the opponent\'s -1/-1 creature got another -1/-1', weak.counters['-1/-1'] === 2, JSON.stringify(weak.counters));
    ok('…the opponent\'s +1/+1 creature was left alone', theirs.counters['+1/+1'] === 2, JSON.stringify(theirs.counters));
    ok('…the opponent\'s poison went up, mine did not', G.players[1].poison === 3 && G.players[0].poison === 1, `${G.players[1].poison}/${G.players[0].poison}`);
    ok('…a creature with no counters is not offered', !asked[0].some(l => l.includes('Plain Bear')), asked[0].join(' | '));
    ok('…the choices show what is ticked to start with', asked[0].some(l => l.startsWith('[x] Counter Bear')) && asked[0].some(l => l.startsWith('[ ] Their Bear')), asked[0].join(' | '));
    await cast(give(trinket(2)));
    ok('2nd noncreature spell: it proliferates again', asked.length === 2 && mine.counters['+1/+1'] === 3 && pw.counters.loyalty === 5, `${asked.length} ${mine.counters['+1/+1']} ${pw.counters.loyalty}`);
    many = () => [];
    await cast(give(trinket(3)));
    ok('choosing nothing changes nothing', mine.counters['+1/+1'] === 3 && G.players[1].poison === 4, `${mine.counters['+1/+1']} ${G.players[1].poison}`);
    many = labels => labels.map((l, i) => l.includes('Their Bear') ? i : -1).filter(i => i >= 0);
    await cast(give(mk('Test Bear', 'Creature — Bear', '{1}{U}', '', '2/2')));
    ok('a creature spell triggers it too, and I may pick an opponent\'s permanent', theirs.counters['+1/+1'] === 3 && mine.counters['+1/+1'] === 3, `${theirs.counters['+1/+1']} ${mine.counters['+1/+1']}`);
    ok('nothing is left "by hand" for proliferate', !/proliferate[^\n]*by hand|by hand: proliferate/i.test(G.log ? JSON.stringify(G.log) : ''));

    // an opponent casting does not trigger "you cast"
    many = null; const before = asked.length;
    for (let i = 0; i < 3; i++) put(island, 1);
    G.active = 1; G.phase = 'main1';
    await cast(give(trinket(4), 1));
    ok('an opponent\'s spell does not trigger my Tide', asked.length === before, asked.length - before);

    // with nothing to proliferate it still resolves cleanly
    fresh(); put(tideC, 0);
    await cast(give(trinket(5)));
    ok('no counters anywhere: the trigger resolves and the stack is empty', !stackItems().length);

    // proliferate on a spell, and a bot
    fresh();
    const b2 = put(mk('Counter Bear', 'Creature — Bear', '{1}{U}', '', '2/2'), 0, { counters: { '+1/+1': 1 } });
    asked = [];
    await cast(give(mk('Steady Progress-ish', 'Instant', '{2}{U}', 'Proliferate. (Choose any number of permanents and/or players, then give each another counter of each kind already there.)\nDraw a card.')));
    ok('a "Proliferate. Draw a card." instant does both', b2.counters['+1/+1'] === 2 && asked.length === 1, JSON.stringify(b2.counters));
    G.players[0].bot = true;
    await proliferate(0, 'Bot test');
    ok('a bot proliferates its own good counters without asking', b2.counters['+1/+1'] === 3 && asked.length === 1, JSON.stringify(b2.counters));
  } catch (e) { out.push('EXCEPTION ' + e.message + '\n' + (e.stack || '')); }
  document.body.insertAdjacentHTML('beforeend', '<pre id="testout">' + esc(out.concat(window.__errs.map(e => 'ERROR ' + e)).join('\n')) + '\nEND</pre>');
}, 1500));
