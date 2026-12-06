// With the rules on, nothing is tapped or given counters by hand: only abilities.   Run with:  bash run.sh tests20.js
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  pickOption = async () => 0; confirmBox = async () => true; askText = async (t, d) => d;
  try {
    const mk = (name, type, mana, text, pt) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '' });
    const forest = mk('Forest', 'Basic Land — Forest', '', '({T}: Add {G}.)');
    const put = (card, p, extra) => { const x = inst(card, p); delete x.sick; Object.assign(x, extra || {}); G.players[p].z.battlefield.push(x); return x; };
    showTab('play');
    $('#tableView').checked = false;
    G = buildGame([0, 1].map(i => ({ name: 'P' + i, bot: false, entries: [{ card: forest, n: 30, cmdr: false }] })), 40, false);
    const bear = put(mk('Bear', 'Creature — Bear', '{1}{G}', '', '2/2'), 0);
    const grower = put(mk('Grower', 'Creature — Elf', '{1}{G}', '{T}: Put a +1/+1 counter on target creature.', '1/1'), 0);
    const theirs = put(mk('Their Bear', 'Creature — Bear', '{1}{G}', '', '2/2'), 1);
    render();
    const menu = uid => { const el = document.querySelector(`#table .ci[data-uid="${uid}"]`); if (!el) return null; el.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 50, clientY: 50 })); return [...document.querySelectorAll('#ctx [data-a]')].map(d => d.textContent + '=' + d.dataset.a); };
    const has = (list, re) => !!list && list.some(t => re.test(t));

    ok('"Allow changes by hand" starts switched off', !!$('#byHand') && !$('#byHand').checked);
    let m = menu(bear.uid);
    ok('right-click on my creature: no "Tap / untap"', !!m && !has(m, /Tap \/ untap/), m && m.join(' | '));
    ok('…no +1/+1 or −1/−1 counter, no "Other counter"', !has(m, /counter/i), m && m.join(' | '));
    ok('…no moving it to another zone, no damage, no copies, no giving it away', !has(m, /=mv:|=dmg|=clone|=give:|=bonP|=bonT|=kw|=fd|=cdmg/), m && m.join(' | '));
    ok('…the rulings link is still there', has(m, /=rul$/));
    ok('…and the menu says why', /by hand are off/.test($('#ctx').textContent));
    m = menu(grower.uid);
    ok('a creature with an ability still offers the ability', has(m, /=x:/) && has(m, /\+1\/\+1 counter on target creature/i), m && m.join(' | '));
    ok('…but not a plain +1/+1 counter', !has(m, /=c:/));
    m = menu(theirs.uid);
    ok('an opponent\'s creature: nothing but pointing at it and the rulings', !!m && m.every(t => /=rul$|=point$|=$/.test(t)) && has(m, /=rul$/), m && m.join(' | '));
    hideCtx();
    // a plain click does not tap either
    document.querySelector(`#table .ci[data-uid="${bear.uid}"]`).click(); await wait(100);
    ok('clicking a creature does not tap it', !bear.tapped);

    // the ability itself works and is the only way to get the counter
    const ab = abilitiesOf(grower.card)[0];
    picksDone = 0;
    await activate(findInst(grower.uid), ab); await wait(600);
    for (let i = 0; i < 40 && (stackItems().length || resolving || tickBusy); i++) await wait(250);
    const got = [bear, grower, theirs].reduce((s, x) => s + (x.counters['+1/+1'] || 0), 0);
    ok('using the ability taps the creature and puts the counter on', grower.tapped === true && got === 1, `${grower.tapped} ${got}`);

    // switching it on brings the by-hand tools back, and they are logged
    $('#byHand').checked = true;
    m = menu(bear.uid);
    ok('with "Allow changes by hand" ticked, Tap / untap and counters are back', has(m, /Tap \/ untap=tap/) && has(m, /=c:\+1\/\+1:1/), m && m.join(' | '));
    [...document.querySelectorAll('#ctx [data-a]')].find(d => d.dataset.a === 'tap').click(); await wait(100);
    ok('…and using it is written in the log as BY HAND', bear.tapped === true && G.log.some(l => /taps Bear BY HAND/.test(l.msg)));
    m = menu(theirs.uid);
    ok('…an opponent\'s creature gets the effect tools back too', has(m, /=tap/) && has(m, /=mv:graveyard/));
    hideCtx();

    // rules engine off: fully by hand, as before
    $('#byHand').checked = false; G.rules = false; render();
    m = menu(bear.uid);
    ok('with the rules engine off everything is by hand, as before', has(m, /=tap/) && has(m, /=c:\+1\/\+1:1/) && has(m, /=mv:graveyard/), m && m.join(' | '));
    hideCtx();
  } catch (e) { out.push('EXCEPTION ' + e.message + '\n' + (e.stack || '')); }
  document.body.insertAdjacentHTML('beforeend', '<pre id="testout">' + esc(out.concat(window.__errs.map(e => 'ERROR ' + e)).join('\n')) + '\nEND</pre>');
}, 1500));
