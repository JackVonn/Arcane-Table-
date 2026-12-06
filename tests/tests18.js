// Lifelink you can see, and Kediss, Emberclaw Familiar's ability on the stack with fireballs.   Run with:  bash run.sh tests18.js
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const settle = async () => { for (let i = 0; i < 80 && (stackItems().length || resolving || tickBusy); i++) await wait(250); await wait(100); };
  pickOption = async () => 0; confirmBox = async () => true; askText = async (t, d) => d;
  try {
    const mk = (name, type, mana, text, pt) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '' });
    const mountain = mk('Mountain', 'Basic Land — Mountain', '', '({T}: Add {R}.)');
    const put = (card, p, extra) => { const x = inst(card, p); delete x.sick; Object.assign(x, extra || {}); G.players[p].z.battlefield.push(x); return x; };
    const fresh = (seats = 4) => { G = buildGame([...Array(seats).keys()].map(i => ({ name: 'P' + i, bot: false, entries: [{ card: mountain, n: 30, cmdr: false }] })), 40, false); G.active = 0; G.phase = 'main1'; render(); FXS.played.length = 0; };
    const swing = async (x, def) => { G.phase = 'attack'; await toggleAttack(x, 0, def); nextPhase(); nextPhase(); render(); };
    const kedissC = mk('Kediss, Emberclaw Familiar', 'Legendary Creature — Elemental Lizard', '{1}{R}', 'Whenever a commander you control deals combat damage to an opponent, it deals that much damage to each other opponent.\nPartner', '1/1');
    const played = t => FXS.played.filter(e => e.t === t);

    // ---- lifelink shows
    showTab('play');
    fresh(3);
    const linker = put(mk('Lifelinker', 'Creature — Cat', '{W}', 'Lifelink', '3/3'), 0);
    await swing(linker, 1);
    ok('lifelink: life went up by 3', G.players[0].life === 43 && G.players[1].life === 37, `${G.players[0].life}/${G.players[1].life}`);
    ok('lifelink: the creature glows', played('glow').some(e => e.uid === linker.uid && e.c === 'life'), JSON.stringify(FXS.played));
    ok('lifelink: a light flies from it to my life total', played('ball').some(e => e.uid === linker.uid && e.to === 0 && e.c === 'life'));
    const layer = document.getElementById('fxLayer');
    ok('the effects are really drawn on the screen', !!layer && layer.children.length >= 3, layer ? layer.children.length : 'no layer');
    ok('a "+3" floats up at my life and a "−3" at the opponent\'s', !!layer && [...layer.children].some(d => d.textContent === '+3') && [...layer.children].some(d => d.textContent === '−3'), layer ? [...layer.children].map(d => d.textContent).filter(Boolean).join() : '');
    ok('every player\'s life total can be found on screen', [0, 1, 2].every(i => !!fxLifeRect(i)), JSON.stringify([document.querySelectorAll('[data-life]').length, [...document.querySelectorAll('[data-life]')].map(e => { const r = e.getBoundingClientRect(); let p = e, hid = ''; while (p && p !== document.body) { if (getComputedStyle(p).display === 'none') hid = p.id || p.className; p = p.parentElement; } return Math.round(r.width) + 'x' + Math.round(r.height) + ' ' + hid; }), innerWidth]));
    await settle(); nextPhase();

    // ---- Kediss
    fresh(4);
    const kediss = put(kedissC, 0);
    const cmdr = put(mk('Test Commander', 'Legendary Creature — Dragon', '{3}{R}', 'Flying', '5/5'), 0, { cmdr: true });
    await swing(cmdr, 1);
    const st = stackItems();
    ok('Kediss: the ability goes on the stack', st.length === 1 && /Kediss/.test(st[0].x.card.name), st.map(f => f.x.card.name).join());
    ok('…nothing has hit the other players yet', G.players[1].life === 35 && G.players[2].life === 40 && G.players[3].life === 40, G.players.map(p => p.life).join());
    ok('…the stack shows what it will do', st.length === 1 && /Test Commander deals 5 damage to each other opponent/.test(st[0].x.card.text), st[0] && st[0].x.card.text);
    await settle();
    ok('…when it resolves, each OTHER opponent takes 5', G.players[2].life === 35 && G.players[3].life === 35, G.players.map(p => p.life).join());
    ok('…the player the commander hit is not hit again, and I take nothing', G.players[1].life === 35 && G.players[0].life === 40, G.players.map(p => p.life).join());
    const balls = played('ball').filter(e => e.c === 'fire');
    ok('…Kediss shoots one fireball at each of those players', balls.length === 2 && balls.every(e => e.uid === kediss.uid) && balls.map(e => e.to).sort().join() === '2,3', JSON.stringify(balls));
    ok('…and Kediss glows', played('glow').some(e => e.uid === kediss.uid && e.c === 'fire'));
    ok('…commander damage is only counted for the combat hit', (G.players[1].cmdDmg || {})['Test Commander'] === 5 && !(G.players[2].cmdDmg || {})['Test Commander']);
    nextPhase();

    // a creature that is not a commander does not set Kediss off
    fresh(4);
    put(kedissC, 0);
    const bear = put(mk('Bear', 'Creature — Bear', '{1}{G}', '', '2/2'), 0);
    await swing(bear, 1); await settle();
    ok('a non-commander hitting does not trigger Kediss', G.players[2].life === 40 && G.players[3].life === 40 && G.players[1].life === 38, G.players.map(p => p.life).join());
    nextPhase();

    // a player who is out gets no fireball; lifelink commander gains for the fireballs too
    fresh(4);
    const k2 = put(kedissC, 0);
    const lc = put(mk('Link Commander', 'Legendary Creature — Angel', '{3}{W}', 'Lifelink', '4/4'), 0, { cmdr: true });
    G.players[3].lost = true;
    await swing(lc, 1); await settle();
    ok('a player who is out is skipped', G.players[2].life === 36 && played('ball').filter(e => e.c === 'fire').length === 1 && played('ball').find(e => e.c === 'fire').to === 2, JSON.stringify(played('ball')));
    ok('a lifelink commander gains life for the fireball damage as well', G.players[0].life === 48, G.players[0].life);
    nextPhase();

    // two-player game: no other opponent, so nothing goes on the stack
    fresh(2);
    put(kedissC, 0);
    const c2 = put(mk('Test Commander', 'Legendary Creature — Dragon', '{3}{R}', 'Flying', '5/5'), 0, { cmdr: true });
    await swing(c2, 1);
    ok('with one opponent there is nobody else to hit: no ability on the stack', !stackItems().length && G.players[1].life === 35, `${stackItems().length} ${G.players[1].life}`);

    // a new game does not replay old effects or show a life jump
    fresh(3);
    const before = document.getElementById('fxLayer').children.length;
    render();
    ok('starting a new game shows no stray effects', FXS.played.length === 0 && document.getElementById('fxLayer').children.length === before);
  } catch (e) { out.push('EXCEPTION ' + e.message + '\n' + (e.stack || '')); }
  document.body.insertAdjacentHTML('beforeend', '<pre id="testout">' + esc(out.concat(window.__errs.map(e => 'ERROR ' + e)).join('\n')) + '\nEND</pre>');
}, 1500));
