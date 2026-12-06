// "Enters tapped" lands and "costs {N} less to cast", with real card wordings.   Run with:  bash run.sh tests17.js
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const settle = async () => { for (let i = 0; i < 80 && (stackItems().length || resolving || tickBusy); i++) await wait(250); await wait(100); };
  let yes = true;
  pickOption = async () => 0; confirmBox = async () => yes; askText = async (t, d) => d;
  try {
    const mk = (name, type, mana, text, pt) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '' });
    const mountain = mk('Mountain', 'Basic Land — Mountain', '', '({T}: Add {R}.)');
    const swamp = mk('Swamp', 'Basic Land — Swamp', '', '({T}: Add {B}.)');
    const put = (card, p, extra) => { const x = inst(card, p); delete x.sick; Object.assign(x, extra || {}); G.players[p].z.battlefield.push(x); return x; };
    const give = (card, p = 0) => { const x = inst(card, p); G.players[p].z.hand.push(x); return x; };
    const fresh = (seats = 3, lands = 0) => { G = buildGame([...Array(seats).keys()].map(i => ({ name: 'P' + i, bot: false, entries: [{ card: mountain, n: 30, cmdr: false }] })), 40, false); for (let i = 0; i < lands; i++) put(mountain, 0); G.active = 0; G.phase = 'main1'; render(); };
    const land = async (name, text, type) => { const x = give(mk(name, type || 'Land', '', text)); G.players[0].landsPlayed = 0; await playCard(findInst(x.uid)); await wait(150); return x; };
    const cast = async x => { await playCard(findInst(x.uid)); await wait(700); await settle(); };

    // ---- plain "enters tapped"
    fresh();
    ok('"This land enters tapped." enters tapped', (await land('Tap Land', 'This land enters tapped.\n{T}: Add {R} or {G}.')).tapped === true);
    ok('old wording "enters the battlefield tapped" too', (await land('Old Tap Land', 'Old Tap Land enters the battlefield tapped.\n{T}: Add {R}.')).tapped === true);
    ok('a basic land enters untapped', !(await land('Mountain B', '({T}: Add {R}.)', 'Basic Land — Mountain')).tapped);
    const vivid = await land('Vivid Crag-ish', 'This land enters tapped with two charge counters on it.\n{T}: Add {R}.');
    ok('"enters tapped with two charge counters on it": tapped and 2 counters', vivid.tapped === true && vivid.counters.charge === 2, JSON.stringify(vivid.counters));

    // ---- unless you have two or more opponents
    const bond = 'This land enters tapped unless you have two or more opponents.\n{T}: Add {B} or {R}.';
    fresh(3);
    ok('3 players: "unless you have two or more opponents" enters untapped', !(await land('Luxury Suite', bond)).tapped);
    fresh(2);
    ok('2 players: it enters tapped', (await land('Luxury Suite', bond)).tapped === true);

    // ---- unless you control two or more basic lands / other lands / fewer
    const battle = 'This land enters tapped unless you control two or more basic lands.\n{T}: Add {B}.';
    fresh(3, 1);
    ok('1 basic land: "two or more basic lands" enters tapped', (await land('Smoldering Marsh', battle)).tapped === true);
    fresh(3, 2);
    ok('2 basic lands: it enters untapped', !(await land('Smoldering Marsh', battle)).tapped);
    fresh(3, 0); put(mk('Nonbasic', 'Land', '', '{T}: Add {C}.'), 0); put(mk('Nonbasic 2', 'Land', '', '{T}: Add {C}.'), 0);
    ok('2 nonbasic lands do not count as basic lands', (await land('Smoldering Marsh', battle)).tapped === true);
    const slow = 'This land enters tapped unless you control two or more other lands.\n{T}: Add {B} or {R}.';
    ok('"two or more other lands": 2 other lands, untapped', !(await land('Haunted Ridge', slow)).tapped);
    fresh(3, 1);
    ok('…1 other land, tapped (it does not count itself)', (await land('Haunted Ridge', slow)).tapped === true);
    const fastL = 'This land enters tapped unless you control two or fewer other lands.\n{T}: Add {B} or {R}.';
    fresh(3, 2);
    ok('"two or fewer other lands": 2 other lands, untapped', !(await land('Blackcleave Cliffs', fastL)).tapped);
    fresh(3, 3);
    ok('…3 other lands, tapped', (await land('Blackcleave Cliffs', fastL)).tapped === true);

    // ---- unless you control a Swamp or a Mountain
    const check = 'This land enters tapped unless you control a Swamp or a Mountain.\n{T}: Add {B} or {R}.';
    fresh(3, 1);
    ok('"a Swamp or a Mountain": with a Mountain, untapped', !(await land('Dragonskull Summit', check)).tapped);
    fresh(3, 0); put(mk('Forest', 'Basic Land — Forest', '', ''), 0);
    ok('…with only a Forest, tapped', (await land('Dragonskull Summit', check)).tapped === true);
    fresh(3, 0); put(swamp, 0);
    ok('…with a Swamp, untapped', !(await land('Dragonskull Summit', check)).tapped);
    const isl = 'This land enters tapped unless you control three or more other Islands.\n{T}: Add {U}.';
    fresh(3, 3);
    ok('"three or more other Islands": Mountains are not Islands, tapped', (await land('Mystic Sanctuary', isl, 'Land — Island')).tapped === true);

    // ---- pay 2 life or it enters tapped
    const shock = 'As this land enters, you may pay 2 life. If you don\'t, it enters tapped.';
    fresh(); yes = true;
    let s = await land('Blood Crypt', shock, 'Land — Swamp Mountain'); await wait(200);
    ok('pay-2-life land: paying makes it untapped and costs 2 life', !s.tapped && G.players[0].life === 38, `${s.tapped} ${G.players[0].life}`);
    yes = false;
    s = await land('Blood Crypt', shock, 'Land — Swamp Mountain'); await wait(200);
    ok('…not paying leaves it tapped and life alone', s.tapped === true && G.players[0].life === 38, `${s.tapped} ${G.players[0].life}`);
    yes = true;
    // unknown condition: tapped, with a note
    fresh();
    ok('a condition the game does not know enters tapped (with a note to check)', (await land('Odd Land', 'This land enters tapped unless a creature died this turn.')).tapped === true);

    // ---- Avatar of Fury
    const avatar = mk('Avatar of Fury', 'Creature — Avatar', '{6}{R}{R}', 'If an opponent controls seven or more lands, this spell costs {6} less to cast.\nFlying\n{R}: This creature gets +1/+0 until end of turn.', '6/6');
    fresh(3, 2);
    let a = give(avatar);
    await cast(a);
    ok('Avatar of Fury: with 2 lands and no opponent at 7 lands it cannot be cast', G.players[0].z.hand.some(x => x.uid === a.uid));
    for (let i = 0; i < 6; i++) put(mountain, 1);
    await cast(a);
    ok('…an opponent at 6 lands: still not', G.players[0].z.hand.some(x => x.uid === a.uid), JSON.stringify([G.players[0].z.battlefield.map(x => x.card.name + (x.tapped ? '*' : '')).join(), (G.log || []).slice(-6)]));
    put(mountain, 1);
    await cast(a);
    ok('…an opponent at 7 lands: it costs {R}{R} and is cast with 2 Mountains', G.players[0].z.battlefield.some(x => x.uid === a.uid) && G.players[0].z.battlefield.filter(x => x.tapped).length === 2, G.players[0].z.battlefield.filter(x => x.tapped).length);
    fresh(3, 9);
    a = give(avatar);
    await cast(a);
    ok('…me having 9 lands does not make it cheaper: all 8 mana is paid', G.players[0].z.battlefield.filter(x => x.tapped).length === 8, G.players[0].z.battlefield.filter(x => x.tapped).length);

    // ---- other ways to cost less
    fresh(3, 6);
    put(mk('Dragonspeaker Shaman', 'Creature — Human Barbarian Shaman', '{1}{R}{R}', 'Dragon spells you cast cost {2} less to cast.', '2/2'), 0);
    await cast(give(mk('Test Dragon', 'Creature — Dragon', '{4}{R}{R}', 'Flying', '5/5')));
    ok('"Dragon spells you cast cost {2} less": a 6-mana Dragon taps 4 lands', G.players[0].z.battlefield.filter(x => x.tapped).length === 4, G.players[0].z.battlefield.filter(x => x.tapped).length);
    G.players[0].z.battlefield.forEach(x => { x.tapped = false; });
    await cast(give(mk('Test Ogre', 'Creature — Ogre', '{2}{R}', '', '3/3')));
    ok('…an Ogre is not a Dragon: full price', G.players[0].z.battlefield.filter(x => x.tapped).length === 3, G.players[0].z.battlefield.filter(x => x.tapped).length);
    fresh(3, 6);
    put(mk('Bear A', 'Creature — Bear', '', '', '2/2'), 0); put(mk('Bear B', 'Creature — Bear', '', '', '2/2'), 1);
    await cast(give(mk('Blasphemous-ish', 'Sorcery', '{5}{R}', 'This spell costs {1} less to cast for each creature on the battlefield.\nYou gain 1 life.')));
    ok('"costs {1} less for each creature on the battlefield": 2 creatures, taps 4', G.players[0].z.battlefield.filter(x => x.tapped).length === 4, G.players[0].z.battlefield.filter(x => x.tapped).length);
    fresh(3, 3);
    put(mk('Cost Cutter', 'Artifact', '{2}', 'Noncreature spells you cast cost {1} less to cast.'), 0);
    await cast(give(mk('Cheap Thing', 'Artifact', '{1}', '')));
    ok('the cost never goes below zero, and coloured mana is not reduced', G.players[0].z.battlefield.filter(x => x.tapped).length === 0);
    await cast(give(mk('Red Thing', 'Instant', '{R}', 'You gain 1 life.')));
    ok('…a {R} spell still costs {R}', G.players[0].z.battlefield.filter(x => x.tapped).length === 1, G.players[0].z.battlefield.filter(x => x.tapped).length);
  } catch (e) { out.push('EXCEPTION ' + e.message + '\n' + (e.stack || '')); }
  document.body.insertAdjacentHTML('beforeend', '<pre id="testout">' + esc(out.concat(window.__errs.map(e => 'ERROR ' + e)).join('\n')) + '\nEND</pre>');
}, 1500));
