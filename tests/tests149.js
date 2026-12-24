// @memory-storage
// Mana that is limited by a second half the game used to ignore, and Fabled Passage (found with the Tam, the Possibility deck):
//   Exotic Orchard / Fellwar Stone: "any color that a land an opponent controls could produce"
//   Reflecting Pool: "any type that a land you control could produce"
//   Command Tower / Arcane Signet: "any color in your commander's color identity"
//   Fabled Passage: "…put it onto the battlefield tapped, then shuffle. Then if you control four or more lands, untap that land."
//   bash run.sh tests149.js 300000
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const mk = (name, type, mana, text, pt, cmc, more) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: cmc || 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '', ...(more || {}) });
    const wastes = mk('Wastes', 'Basic Land', '', '{T}: Add {C}.');
    const plains = mk('Plains', 'Basic Land — Plains', '', '({T}: Add {W}.)'), forest = mk('Forest', 'Basic Land — Forest', '', '({T}: Add {G}.)'), island = mk('Island', 'Basic Land — Island', '', '({T}: Add {U}.)');
    const orchard = mk('Exotic Orchard', 'Land', '', '{T}: Add one mana of any color that a land an opponent controls could produce.');
    const pool = mk('Reflecting Pool', 'Land', '', '{T}: Add one mana of any type that a land you control could produce.');
    const tower = mk('Command Tower', 'Land', '', "{T}: Add one mana of any color in your commander's color identity.");
    const signet = mk('Arcane Signet', 'Artifact', '{2}', "{T}: Add one mana of any color in your commander's color identity.", '', 2);
    const stone = mk('Fellwar Stone', 'Artifact', '{2}', '{T}: Add one mana of any color that a land an opponent controls could produce.', '', 2);
    const passage = mk('Fabled Passage', 'Land', '', '{T}, Sacrifice this land: Search your library for a basic land card, put it onto the battlefield tapped, then shuffle. Then if you control four or more lands, untap that land.');
    const vista = mk('Prismatic Vista', 'Land', '', '{T}, Pay 1 life, Sacrifice this land: Search your library for a basic land card, put it onto the battlefield, then shuffle.');
    const elf = mk('Test Elf Commander', 'Legendary Creature — Elf', '{G}', '', '1/1', 1), sphinx = mk('Test Sphinx Commander', 'Legendary Creature — Sphinx', '{3}{W}{U}', '', '4/4', 5);
    const spell = mk('Test Growth', 'Instant', '{G}', 'Target creature gets +1/+1 until end of turn.', '', 1);
    Cards.add([wastes, plains, forest, island, orchard, pool, tower, signet, stone, passage, vista, elf, sphinx, spell]);
    showTab('play'); await wait(200);
    const P = i => G.players[i];
    const start = (cmdr0) => {
      ACT = null;
      G = buildGame([{ name: 'Ann', bot: false, entries: [...(cmdr0 ? [{ card: cmdr0, n: 1, cmdr: true }] : []), { card: wastes, n: 40, cmdr: false }] }, { name: 'Bob', bot: false, entries: [{ card: wastes, n: 40, cmdr: false }] }], 40, false);
      G.mull = {}; mullBusy = false; gateFor = 0; G.revealed = true; G.rules = true; G.active = 0; G.phase = 'main1'; G.draws = null;
      G.players.forEach(pl => { pl.z.library.push(...pl.z.hand.splice(0)); });
      render();
    };
    const put = (c, p = 0, o = {}) => { const y = inst(c, p); y.sick = false; Object.assign(y, o); P(p).z.battlefield.push(y); checkState(); render(); return y; };
    const settle = async () => { for (let k = 0; k < 60 && (stackItems().length || resolving); k++) { if (!resolving) await resolveTop(); await wait(50); } };
    pickOption = async (t, o) => opt(t, o); confirmBox = async () => true; pickTarget = async (t, c) => c[0]; pickPlayer = async (t, o, d) => d != null ? d : o[0]; askText = async () => '0';
    let opt = () => 0;
    const cur = y => findInst(y.uid), tell = (n = 4) => G.log.slice(-n).map(e => e.msg).join(' | ');
    const opts = y => manaNow(cur(y).x).flatMap(a => a.opts).filter((v, i, r) => r.indexOf(v) === i).sort().join('');
    const lands = p => P(p).z.battlefield.filter(y => /\bLand\b/.test(y.card.type));
    const toLib = (c, p = 0) => { const y = inst(c, p); P(p).z.library.unshift(y); return y; };
    const sac = async (y) => { const f = cur(y), ab = abilitiesOf(f.x.card).find(a => /Search your library for a basic land/i.test(a.effect || a.label || '')); await activate(f, ab); await settle(); await wait(40); };

    // ---- Exotic Orchard: only what the OPPONENT's lands could make
    start(); const o1 = put(orchard, 0);
    ok('Exotic Orchard with no opposing land: no mana at all', opts(o1) === '', opts(o1));
    put(forest, 1); put(plains, 1);
    ok('…with an opposing Forest and Plains: {G} or {W}', opts(o1) === 'GW', opts(o1));
    put(wastes, 1);
    ok('…an opposing Wastes adds nothing (colourless is not a colour)', opts(o1) === 'GW', opts(o1));
    put(plains, 0);
    ok('…my own Plains does not count', opts(o1) === 'GW', opts(o1));
    cur(P(1).z.battlefield.find(y => y.card.name === 'Forest')).x.tapped = true;
    ok('…a TAPPED opposing land still counts ("could produce")', opts(o1) === 'GW', opts(o1));
    start(); const o2 = put(orchard, 0); put(orchard, 1); put(island, 1);
    ok('Two Exotic Orchards: each ignores the other, only the Island counts: {U}', opts(o2) === 'U', opts(o2));

    // ---- Fellwar Stone, and paying with it
    start(); const s1 = put(stone, 0);
    ok('Fellwar Stone with no opposing land: no mana', opts(s1) === '', opts(s1));
    ok('…so a {G} spell can not be paid for', !planPayment(0, parseCost('{G}')), 'plan');
    put(forest, 1);
    ok('…with an opposing Forest it makes {G}', opts(s1) === 'G', opts(s1));
    ok('…and now a {G} spell can be paid for, but not a {W} one', !!planPayment(0, parseCost('{G}')) && !planPayment(0, parseCost('{W}')), 'plan');
    await tapForMana(cur(s1).x, 0); await settle();
    ok('…tapping it adds {G}', poolOf(P(0)).G === 1 && cur(s1).x.tapped, JSON.stringify(poolOf(P(0))));

    // ---- Reflecting Pool: what MY other lands could make, colourless too ("any type")
    start(); const r1 = put(pool, 0);
    ok('Reflecting Pool alone: no mana', opts(r1) === '', opts(r1));
    put(plains, 0); put(island, 0);
    ok('…with Plains and Island: {W} or {U}', opts(r1) === 'UW', opts(r1));
    put(wastes, 0);
    ok('…a Wastes makes it able to make {C} as well ("any type")', opts(r1) === 'CUW', opts(r1));
    start(); const r2 = put(pool, 0); put(orchard, 0); put(plains, 0); put(forest, 1);
    ok('Reflecting Pool beside an Exotic Orchard: the Orchard does not count for it (only the Plains): {W}', opts(r2) === 'W', opts(r2));
    ok('…while the Orchard, on its own, sees the opposing Forest: {G}', opts(P(0).z.battlefield.find(y => y.card.name === 'Exotic Orchard')) === 'G');
    start(); const r3 = put(pool, 1); put(forest, 0);
    ok('Reflecting Pool only looks at ITS controller\'s lands', opts(r3) === '', opts(r3));

    // ---- Command Tower and Arcane Signet: the commander's colour identity
    start(elf); const t1 = put(tower, 0), g1 = put(signet, 0);
    ok('Command Tower with a green commander: {G} only', opts(t1) === 'G', opts(t1));
    ok('Arcane Signet with a green commander: {G} only', opts(g1) === 'G', opts(g1));
    ok('…so a {W} spell can not be paid with them', !planPayment(0, parseCost('{W}')) && !!planPayment(0, parseCost('{G}')), 'plan');
    start(sphinx); const t2 = put(tower, 0);
    ok('Command Tower with a white-blue commander: {W} or {U}', opts(t2) === 'UW', opts(t2));
    start(); const t3 = put(tower, 0);
    ok('Command Tower with no commander at all makes no mana (rule: no identity)', opts(t3) === '', opts(t3));

    // ---- Fabled Passage: "Then if you control four or more lands, untap that land."
    const fetch = async (others, card = passage) => { start(); for (let i = 0; i < others; i++) put(wastes, 0); const y = put(card, 0); toLib(forest); opt = (t, o) => Math.max(0, o.findIndex(q => /Forest/.test(q))); await sac(y); return lands(0).find(q => q.card.name === 'Forest'); };
    let f = await fetch(3);
    ok('Fabled Passage with three other lands (four after the fetch): the Forest is untapped', !!f && !f.tapped, f ? 'tapped=' + f.tapped + ' ' + tell(3) : 'no Forest ' + tell(3));
    f = await fetch(2);
    ok('…with only two other lands (three after): it stays tapped', !!f && f.tapped, f ? 'tapped=' + f.tapped + ' ' + tell(3) : 'no Forest');
    f = await fetch(6);
    ok('…with many lands: untapped', !!f && !f.tapped, f ? 'tapped=' + f.tapped : 'no Forest');
    f = await fetch(0);
    ok('…with no other land: tapped', !!f && f.tapped, f ? 'tapped=' + f.tapped : 'no Forest');
    f = await fetch(3, vista);
    ok('Prismatic Vista (no untap clause) with three other lands: the basic arrives untapped by itself', !!f && !f.tapped, f ? 'tapped=' + f.tapped : 'no Forest');
    start(); for (let i = 0; i < 3; i++) put(wastes, 0); const pp = put(passage, 0); const forestA = put(forest, 0, { tapped: true });
    toLib(plains); opt = (t, o) => Math.max(0, o.findIndex(q => /Plains/.test(q))); await sac(pp);
    ok('Only the fetched land untaps, not a tapped Forest that was already there', cur(forestA).x.tapped === true && lands(0).filter(y => y.card.name === 'Plains').every(y => !y.tapped), 'forest tapped ' + cur(forestA).x.tapped);
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
