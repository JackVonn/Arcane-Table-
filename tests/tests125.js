// Cards from the saved games that were left by hand: Jace the Perfected Mind and Telepath Unbound, Pendelhaven, Ramos, Painful Truths, Deathbringer Regent, Battle-Axe, Spellbound Dragon, Rite of Replication, Crosis, Leonin Shikari, Undead Alchemist, Aetheric Amplifier, Steel Hellkite, Gisela, Fractured Identity, Tasha's Hideous Laughter, Backgrounds
//   bash run.sh tests125.js
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const mk = (name, type, mana, text, pt, cmc, more) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: cmc || 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '', ...(more || {}) });
    const two = (lay, b) => ({ layout: lay, bmana: '', bpt: '', bloy: '', bcol: '', ...(b || {}) });
    const land = mk('Wastes', 'Basic Land', '', '{T}: Add {C}.');
    const bear = mk('Grizzly Bears', 'Creature — Bear', '{1}{G}', '', '2/2', 2);
    const beast = mk('Test Beast', 'Creature — Beast', '{3}{G}', '', '4/4', 4);
    const relic = mk('Test Relic', 'Artifact', '{1}', '', '', 1);
    const shock = mk('Test Shock', 'Instant', '{R}', 'Test Shock deals 2 damage to any target.', '', 1);
    const jace2 = mk('Test Jace, the Perfected Mind', 'Legendary Planeswalker — Jace', '{2}{U}{U}', "+1: Until your next turn, up to one target creature gets -3/-0.\n−X: Target player mills three times X cards.", '', 4);
    const pendel = mk('Test Pendelhaven', 'Legendary Land', '', "{T}: Add {G}.\n{T}: Target 1/1 creature gets +1/+2 until end of turn.");
    const ramos = mk('Test Ramos, Dragon Engine', 'Legendary Artifact Creature — Dragon', '{6}', "Flying\nWhenever you cast a spell, put a +1/+1 counter on Test Ramos, Dragon Engine for each of that spell's colors.", '4/4', 6);
    const twoCol = mk('Test Two Colors', 'Sorcery', '{R}{W}', 'You gain 1 life.', '', 2);
    const oneCol = mk('Test One Color', 'Sorcery', '{G}', 'You gain 1 life.', '', 1);
    const painful = mk('Test Painful Truths', 'Sorcery', '{2}{B}', "Converge — You draw X cards and lose X life, where X is the number of colors of mana spent to cast this spell.", '', 3);
    const regent = mk('Test Deathbringer Regent', 'Creature — Dragon', '{5}{B}{B}', "Flying\nWhen this creature enters, if you cast it from your hand and there are five or more other creatures on the battlefield, destroy all other creatures.", '5/6', 7);
    const axe = mk('Test Bloodforged Battle-Axe', 'Artifact — Equipment', '{1}', "Equipped creature gets +2/+0.\nWhenever equipped creature deals combat damage to a player, create a token that's a copy of this Equipment.\nEquip {2}", '', 1);
    const sdrag = mk('Test Spellbound Dragon', 'Creature — Dragon', '{3}{U}{R}', "Flying\nWhenever this creature attacks, draw a card, then discard a card. This creature gets +X/+0 until end of turn, where X is the discarded card's mana value.", '3/5', 5);
    const rite = mk('Test Rite of Replication', 'Sorcery', '{2}{U}{U}', "Kicker {5}\nCreate a token that's a copy of target creature. If this spell was kicked, create five of those tokens instead.", '', 4);
    const crosis = mk('Test Crosis, the Purger', 'Legendary Creature — Dragon', '{3}{U}{B}{R}', "Flying\nWhenever Test Crosis, the Purger deals combat damage to a player, you may pay {2}{B}. If you do, choose a color, then that player reveals their hand and discards all cards of that color.", '6/6', 6);
    const shikari = mk('Test Leonin Shikari', 'Creature — Cat Soldier', '{1}{W}', 'You may activate equip abilities any time you could cast an instant.', '2/2', 2);
    const mouse = mk('Test Mouse', 'Creature — Mouse', '{W}', '', '1/1', 1);
    const swamp = mk('Test Swamp', 'Basic Land — Swamp', '', '({T}: Add {B}.)');
    const blueCard = mk('Test Blue Card', 'Sorcery', '{1}{U}', 'You gain 1 life.', '', 2);
    const jace3 = mk('Test Jace, Telepath Unbound', 'Legendary Planeswalker — Jace', '{1}{U}{U}', "+1: Up to one target creature gets -2/-0 until your next turn.\n−3: You may cast target instant or sorcery card from your graveyard this turn. If that spell would be put into your graveyard, exile it instead.", '', 3);
    const alch = mk('Test Undead Alchemist', 'Creature — Zombie', '{3}{U}', "If a Zombie you control would deal combat damage to a player, instead that player mills that many cards.\nWhenever a creature card is put into an opponent's graveyard from their library, exile that card and create a 2/2 black Zombie creature token.", '4/2', 4);
    const amp = mk('Test Aetheric Amplifier', 'Artifact', '{3}', "{4}, {T}: Choose one. Activate only as a sorcery.\n• Double the number of each kind of counter on target permanent.\n• Double the number of each kind of counter you have.", '', 3);
    const hk = mk('Test Steel Hellkite', 'Artifact Creature — Dragon', '{6}', "Flying\n{2}: Test Steel Hellkite gets +1/+0 until end of turn.\n{X}: Destroy each nonland permanent with mana value X whose controller was dealt combat damage by this creature this turn. Activate only once each turn.", '5/5', 6);
    const gis = mk('Test Gisela, Blade of Goldnight', 'Legendary Creature — Angel', '{4}{R}{W}{W}', "Flying, first strike\nIf a source would deal damage to an opponent or a permanent an opponent controls, that source deals double that damage instead.\nIf a source would deal damage to you or a permanent you control, prevent half that damage, rounded up.", '4/4', 7);
    const frac = mk('Test Fractured Identity', 'Sorcery', '{3}{W}{U}', "Exile target nonland permanent. Each player other than its controller creates a token that's a copy of it.", '', 5);
    const tasha = mk("Test Tasha's Hideous Laughter", 'Sorcery', '{1}{U}{U}', 'Each opponent exiles cards from the top of their library until that player has exiled cards with total mana value 20 or greater.', '', 3);
    const fist = mk('Test Flaming Fist', 'Legendary Enchantment — Background', '{2}{W}', 'Commander creatures you own have "Whenever this creature attacks, it gains double strike until end of turn."');
    const cultist = mk('Test Cultist of the Absolute', 'Legendary Enchantment — Background', '{B}', 'Commander creatures you own get +3/+3 and have flying, deathtouch, "Ward—Pay 3 life," and "At the beginning of your upkeep, sacrifice a creature."');
    const all = [fist, cultist, jace3, alch, amp, hk, gis, frac, tasha, jace2, pendel, ramos, twoCol, oneCol, painful, regent, axe, sdrag, rite, crosis, shikari, mouse, swamp, blueCard, bear, beast, relic, shock];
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
    let want = [], yes = true, optPick = 0, toasts = [], text = '0', many = [], asked = [];
    const toast0 = toast; toast = (m, t) => { toasts.push(String(m)); return toast0(m, t); };
    pickTarget = async (t, cands) => { const w = want.shift(); return cands.find(c => w && (w.p != null && c.k === 'player' ? c.p === w.p : c.uid === w.uid)) || cands[0]; };
    confirmBox = async (msg) => typeof yes === 'function' ? yes(String(msg)) : yes;
    pickOption = async (t, opts) => { asked.push(String(t) + ' :: ' + opts.join(' | ')); return typeof optPick === 'function' ? optPick(String(t), opts) : optPick; };
    pickMany = async () => many;
    pickPlayer = async (t, opts, d) => d != null ? d : opts[0];
    pickCards = async (t, items, o) => items.slice(0, (o && o.need) || 1).map(i => i.uid);
    askText = async () => text;
    const POOL = 'WWWWUUUUBBBBRRRRGGGGCCCCCCCC';
    const left = p => Object.values(P(p).pool || {}).reduce((s, v) => s + v, 0);
    const play = async (x, pool = POOL) => { const f = findInst(x.uid); P(f.p).pool = null; mana(f.p, pool); await playAny(f); await wait(60); await settle(); const l = left(f.p); P(f.p).pool = null; return l; };
    const cast = async (c, p = 0, pool = POOL) => { const x = give(c, p); await play(x, pool); return x; };
    const unread = c => unreadLines(c, trigLines(c)).map(u => u.text || u.line || u).join(' | ');
    const hand = p => P(p).z.hand.length;
    const menu = async (y, a, pool = POOL) => { const f = findInst(y.uid); P(f.p).pool = null; mana(f.p, pool); await ctxExtraAct(a, f); await wait(60); await settle(); const l = left(f.p); P(f.p).pool = null; return l; };
    const items = y => { const it = []; ctxExtra(it, findInst(y.uid)); return it.map(i => i[0] + '→' + i[1]).join(' | '); };
    const use = async (x, re, pool = POOL) => { const f = findInst(x.uid), ab = abilitiesOf(f.zone === 'battlefield' ? cardNow(f.x) : f.x.card).find(a => a.zone === f.zone && re.test(a.label || a.effect || '')); if (!ab) return 'no such ability'; P(f.p).pool = null; mana(f.p, pool); const r = await activate(f, ab); await wait(60); await settle(); const l = left(f.p); P(f.p).pool = null; return r === false ? 'refused' : l; };
    const combat = async () => { for (let i = 0; i < 8 && /^(attack|block|damage)$/.test(phase()); i++) { nextPhase(); await settle(); await wait(30); } };
    const turn = async () => { endTurn(); await wait(60); await settle(); await wait(60); };
    const lib = (p, n = 6) => { for (let i = 0; i < n; i++) give(land, p, 'library'); };
    let x, y, b, h, l, lf, r;
    const toMain = async () => { for (let i = 0; i < 4 && phase() !== 'main1'; i++) { nextPhase(); await settle(); await wait(30); } await settle(); await wait(30); };      // the game may have walked through upkeep and draw by itself
    const round = async () => { await turn(); await toMain(); await turn(); await toMain(); };      // the other player's turn, then back to this one's main phase
    const logHas = (re, from) => G.log.slice(from || 0).some(l => re.test(l.msg));
    const byHand = from => G.log.slice(from || 0).filter(l => /by hand|do this part|apply it yourselves/i.test(l.msg)).map(l => l.msg).join(' / ');
    const cnt = (p, name) => P(p).z.battlefield.filter(y => y.card.name === name).length;
    let g;
    for (const c of [jace2, pendel, ramos, painful, regent, axe, sdrag, rite, crosis, shikari]) ok(`${c.name}: nothing is left to the players`, !unread(c), unread(c));

    // ---------- Jace, the Perfected Mind ----------
    start(); lib(0, 8); lib(1, 20); x = put(jace2, 0, { counters: { loyalty: 5 } }); y = put(beast, 1); want = [{ uid: y.uid }]; g = G.log.length;
    r = await use(x, /Until your next turn, up to one target creature gets/, '');
    ok('Jace +1: a 4/4 becomes a 1/4 until his controller\'s next turn, loyalty 6', pt(y, 1)[0] === 1 && pt(y, 1)[1] === 4 && findInst(x.uid).x.counters.loyalty === 6, `${pt(y, 1)} loyalty ${findInst(x.uid).x.counters.loyalty} ${r}`);
    ok('…and nothing is left to do by hand', !byHand(g), byHand(g));
    await turn();
    ok('…it is still a 1/4 on the other player\'s turn', pt(y, 1)[0] === 1 && G.active === 1, `${pt(y, 1)} active ${G.active}`);
    await toMain(); await turn();
    ok('…and a 4/4 again when Jace\'s controller\'s turn begins', G.active === 0 && pt(y, 1)[0] === 4, `${pt(y, 1)} active ${G.active}`);
    start(); lib(0, 8); lib(1, 20); x = put(jace2, 0, { counters: { loyalty: 5 } }); text = '2'; want = [{ p: 1 }]; g = G.log.length; l = P(1).z.library.length;
    r = await use(x, /mills three times/, '');
    ok('Jace −X with X = 2: the target player mills six cards', P(1).z.library.length === l - 6 && P(1).z.graveyard.length === 6, `library ${l} → ${P(1).z.library.length}, graveyard ${P(1).z.graveyard.length} ${r}`);
    ok('…loyalty is 3 and nothing is left by hand', findInst(x.uid).x.counters.loyalty === 3 && !byHand(g), `${findInst(x.uid).x.counters.loyalty} ${byHand(g)}`);

    // ---------- Pendelhaven ----------
    start(); lib(0, 8); x = put(pendel, 0); y = put(mouse, 0); b = put(bear, 0); want = [{ uid: y.uid }]; g = G.log.length;
    r = await use(x, /Target 1\/1 creature gets/, '');
    ok('Pendelhaven: the 1/1 gets +1/+2 until end of turn (a 2/3)', pt(y, 0)[0] === 2 && pt(y, 0)[1] === 3 && findInst(x.uid).x.tapped, `${pt(y, 0)} tapped ${findInst(x.uid).x.tapped}`);
    ok('…the 2/2 was not touched, and nothing is left by hand', pt(b, 0)[0] === 2 && pt(b, 0)[1] === 2 && !byHand(g), `${pt(b, 0)} ${byHand(g)}`);
    start(); lib(0, 8); x = put(pendel, 0); put(bear, 0); put(beast, 1); r = await use(x, /Target 1\/1 creature gets/, '');
    ok('with no 1/1 creature there is nothing to aim at: the land is not tapped', !findInst(x.uid).x.tapped, `tapped ${findInst(x.uid).x.tapped}`);

    // ---------- Ramos, Dragon Engine ----------
    start(); lib(0, 12); x = put(ramos, 0); g = G.log.length;
    await cast(twoCol, 0, 'RW');
    ok('Ramos: a red and white spell puts two +1/+1 counters on it (6/6)', pt(x, 0)[0] === 6 && pt(x, 0)[1] === 6, `${pt(x, 0)}`);
    await cast(oneCol, 0, 'G');
    ok('…a green spell one more (7/7)', pt(x, 0)[0] === 7, `${pt(x, 0)}`);
    await cast(relic, 0, 'C');
    ok('…a colorless artifact none (still 7/7)', pt(x, 0)[0] === 7, `${pt(x, 0)}`);
    ok('…and nothing is left by hand', !byHand(g), byHand(g));

    // ---------- Painful Truths ----------
    start(); lib(0, 12); P(0).life = 40; g = G.log.length;
    await cast(painful, 0, 'BWU');
    ok('Painful Truths paid with three colors: draw three and lose three life', hand(0) === 3 && P(0).life === 37, `hand ${hand(0)} life ${P(0).life}`);
    ok('…and nothing is left by hand', !byHand(g), byHand(g));
    start(); lib(0, 12); P(0).life = 40;
    await cast(painful, 0, 'BBB');
    ok('…paid with one color: draw one and lose one', hand(0) === 1 && P(0).life === 39, `hand ${hand(0)} life ${P(0).life}`);

    // ---------- Deathbringer Regent ----------
    start(); lib(0, 12); for (let i = 0; i < 3; i++) put(bear, 0); for (let i = 0; i < 2; i++) put(bear, 1); g = G.log.length;
    x = await cast(regent, 0, 'BBBBBBB');
    ok('Deathbringer Regent cast with five other creatures: they are all destroyed', cnt(0, 'Grizzly Bears') === 0 && cnt(1, 'Grizzly Bears') === 0 && where(x) === 'battlefield', `${cnt(0, 'Grizzly Bears')} ${cnt(1, 'Grizzly Bears')} ${where(x)}`);
    ok('…and nothing is left by hand', !byHand(g), byHand(g));
    start(); lib(0, 12); for (let i = 0; i < 2; i++) put(bear, 0); for (let i = 0; i < 2; i++) put(bear, 1);
    x = await cast(regent, 0, 'BBBBBBB');
    ok('…with only four others nothing is destroyed', cnt(0, 'Grizzly Bears') === 2 && cnt(1, 'Grizzly Bears') === 2, `${cnt(0, 'Grizzly Bears')} ${cnt(1, 'Grizzly Bears')}`);
    start(); lib(0, 12); for (let i = 0; i < 3; i++) put(bear, 0); for (let i = 0; i < 3; i++) put(bear, 1);
    x = give(regent, 0); moveInst(x.uid, 0, 'battlefield'); await settle();
    ok('…and put onto the battlefield without casting it, nothing is destroyed either', cnt(0, 'Grizzly Bears') === 3 && cnt(1, 'Grizzly Bears') === 3, `${cnt(0, 'Grizzly Bears')} ${cnt(1, 'Grizzly Bears')}`);

    // ---------- Bloodforged Battle-Axe ----------
    start(); lib(0, 8); lib(1, 8); y = put(bear, 0); const ax = put(axe, 0); ax.att = y.uid; g = G.log.length;
    G.active = 0; G.phase = 'attack'; toggleAttack(y, 0, 1); await settle(); nextPhase(); await settle(); await combat(); await settle();
    ok('Battle-Axe: the equipped creature hits a player, so a token copy of the Equipment is created', cnt(0, 'Test Bloodforged Battle-Axe') === 2 && P(0).z.battlefield.some(q => q.token && q.card.name === 'Test Bloodforged Battle-Axe'), `${cnt(0, 'Test Bloodforged Battle-Axe')} ${P(1).life}`);
    ok('…nothing is left by hand', !byHand(g), byHand(g));

    // ---------- Spellbound Dragon ----------
    start(); lib(0, 8); lib(1, 8); y = put(sdrag, 0); give(beast, 0, 'library'); g = G.log.length;
    G.active = 0; G.phase = 'attack'; toggleAttack(y, 0, 1); await settle(); nextPhase(); await settle(); await wait(100); await settle();
    ok('Spellbound Dragon attacks: it draws, discards the 4-cost card and gets +4/+0 (a 7/5)', pt(y, 0)[0] === 7 && pt(y, 0)[1] === 5 && P(0).z.graveyard.some(q => q.card.name === 'Test Beast'), `${pt(y, 0)} gy ${P(0).z.graveyard.map(q => q.card.name)}`);
    ok('…nothing is left by hand', !byHand(g), byHand(g));

    // ---------- Rite of Replication ----------
    start(); lib(0, 8); y = put(beast, 1); want = [{ uid: y.uid }]; yes = false; g = G.log.length;
    await cast(rite, 0, 'UUUUCC');
    ok('Rite of Replication not kicked: one token copy of the creature', P(0).z.battlefield.filter(q => q.token && q.card.name === 'Test Beast').length === 1, `${P(0).z.battlefield.filter(q => q.token).length}`);
    ok('…and nothing is left by hand', !byHand(g), byHand(g));
    start(); lib(0, 8); y = put(beast, 1); want = [{ uid: y.uid }]; yes = true;
    await cast(rite, 0, 'UUUUCCCCCCC');
    ok('…kicked: five token copies', P(0).z.battlefield.filter(q => q.token && q.card.name === 'Test Beast').length === 5, `${P(0).z.battlefield.filter(q => q.token).length}`);

    // ---------- Crosis, the Purger ----------
    start(); lib(0, 8); lib(1, 8); y = put(crosis, 0); for (let i = 0; i < 3; i++) put(swamp, 0); give(shock, 1); give(shock, 1); give(blueCard, 1); yes = true; optPick = (t, o) => o.findIndex(q => /^Red/.test(q)); g = G.log.length;
    G.active = 0; G.phase = 'attack'; toggleAttack(y, 0, 1); await settle(); nextPhase(); await settle(); await combat(); await settle();
    ok('Crosis hits: pay {2}{B}, name red, and the opponent discards both red cards but keeps the blue one', P(1).z.graveyard.filter(q => q.card.name === 'Test Shock').length === 2 && P(1).z.hand.length === 1 && P(1).z.hand[0].card.name === 'Test Blue Card', `gy ${P(1).z.graveyard.map(q => q.card.name)} hand ${P(1).z.hand.map(q => q.card.name)}`);
    ok('…nothing is left by hand', !byHand(g), byHand(g)); optPick = 0;

    // ---------- Leonin Shikari ----------
    start(); lib(0, 8); lib(1, 8); y = put(bear, 0); const ax2 = put(axe, 0); G.active = 1; want = [{ uid: y.uid }];
    r = await use(ax2, /Equip/, 'CC');
    ok('without Shikari, equip can\'t be used on the other player\'s turn', findInst(ax2.uid).x.att == null, `att ${findInst(ax2.uid).x.att}`);
    put(shikari, 0); want = [{ uid: y.uid }]; r = await use(ax2, /Equip/, 'CC');
    ok('with Leonin Shikari it can: the Equipment is attached at instant speed', findInst(ax2.uid).x.att === y.uid, `att ${findInst(ax2.uid).x.att} ${y.uid}`);

    // ---------- Jace, Telepath Unbound: −3 ----------
    for (const c of [jace3, alch, amp, hk, gis, frac, tasha]) ok(`${c.name}: nothing is left to the players`, !unread(c), unread(c));
    start(); lib(0, 8); lib(1, 8); x = put(jace3, 0, { counters: { loyalty: 5 } }); const sk = give(shock, 0, 'graveyard'); g = G.log.length;
    r = await use(x, /You may cast target instant or sorcery card/, '');
    ok('Jace −3: loyalty 2, the Shock in the graveyard may be cast this turn', findInst(x.uid).x.counters.loyalty === 2 && /Cast from your graveyard/.test(items(sk)), `${findInst(x.uid).x.counters.loyalty} :: ${items(sk)}`);
    ok('…nothing is left by hand', !byHand(g), byHand(g));
    want = [{ p: 1 }]; await menu(sk, (items(sk).match(/Cast from your graveyard[^|]*→(x:\w+)/) || [])[1], 'R');
    ok('…cast from the graveyard, the Shock hits (38) and is exiled instead of going back', P(1).life === 38 && where(sk) === 'exile', `life ${P(1).life} ${where(sk)}`);
    start(); lib(0, 8); x = put(jace3, 0, { counters: { loyalty: 5 } }); const sk2 = give(shock, 0, 'graveyard');
    ok('(before Jace\'s ability the Shock in the graveyard has no cast option)', !/Cast from your graveyard/.test(items(sk2)), items(sk2));

    // ---------- Undead Alchemist ----------
    start(); lib(0, 8); lib(1, 8); x = put(alch, 0); give(beast, 1, 'library'); g = G.log.length;
    millCards(1, 1, 'Test'); await settle(); await wait(60); await settle();
    ok('Undead Alchemist: a creature card milled from the opponent\'s library is exiled and a 2/2 Zombie appears', P(1).z.exile.some(q => q.card.name === 'Test Beast') && P(0).z.battlefield.some(q => q.token && /Zombie/.test(q.card.type || '')), `exile ${P(1).z.exile.map(q => q.card.name)} bf ${P(0).z.battlefield.map(q => q.card.name)}`);
    ok('…nothing is left by hand', !byHand(g), byHand(g));
    start(); lib(0, 8); lib(1, 8); x = put(alch, 0); give(land, 1, 'library'); millCards(1, 1, 'Test'); await settle(); await wait(60); await settle();
    ok('…a land card is just milled', P(1).z.graveyard.length === 1 && !P(0).z.battlefield.some(q => q.token), `gy ${P(1).z.graveyard.length}`);

    // ---------- Aetheric Amplifier ----------
    start(); lib(0, 8); x = put(amp, 0); y = put(bear, 0, { counters: { '+1/+1': 2, charge: 3 } }); many = [0]; want = [{ uid: y.uid }]; g = G.log.length;
    r = await use(x, /Choose one|Double the number/, 'CCCC'); many = [];
    ok('Aetheric Amplifier, first mode: every kind of counter on the creature doubles', y.counters['+1/+1'] === 4 && y.counters.charge === 6, JSON.stringify(y.counters) + ' :: ' + G.log.slice(g).map(l => l.msg).join(' / '));
    ok('…and nothing is left by hand', !byHand(g), byHand(g));
    start(); lib(0, 8); x = put(amp, 0); P(0).energy = 3; P(0).poison = 2; many = [1]; optPick = 1; r = await use(x, /Choose one|Double the number/, 'CCCC'); many = []; optPick = 0;
    ok('…second mode: your own counters double (energy 6, poison 4)', P(0).energy === 6 && P(0).poison === 4, `${P(0).energy} ${P(0).poison}`);

    // ---------- Steel Hellkite ----------
    start(); lib(0, 8); lib(1, 8); const k1 = put(hk, 0); const b1 = put(bear, 1); const b2 = put(beast, 1); const mine1 = put(bear, 0); g = G.log.length;
    G.active = 0; G.phase = 'attack'; toggleAttack(k1, 0, 1); await settle(); nextPhase(); await settle(); await combat(); await settle();
    ok('(Steel Hellkite hit the opponent: 5 damage)', P(1).life === 35, `life ${P(1).life}`);
    text = '2'; r = await use(k1, /Destroy each nonland/, 'CC'); await settle();
    ok('{X}=2: the opponent\'s 2-cost permanent is destroyed, their 4-cost one and your own 2-cost one stay', where(b1) === 'graveyard' && where(b2) === 'battlefield' && where(mine1) === 'battlefield', `${where(b1)} ${where(b2)} ${where(mine1)}`);
    ok('…nothing is left by hand', !byHand(g), byHand(g));
    start(); lib(0, 8); lib(1, 8); const k2 = put(hk, 0); const b3 = put(bear, 1);
    text = '2'; r = await use(k2, /Destroy each nonland/, 'CC'); await settle();
    ok('…if it dealt no combat damage nothing is destroyed', where(b3) === 'battlefield', where(b3));

    // ---------- Gisela, Blade of Goldnight ----------
    start(); lib(0, 8); lib(1, 8); put(gis, 0); want = [{ p: 0 }]; P(0).life = 40;
    await cast(shock, 1, 'R');
    ok('Gisela: damage to you is halved, rounded up (2 damage → 1)', P(0).life === 39, `life ${P(0).life}`);
    want = [{ p: 1 }]; await cast(shock, 0, 'R');
    ok('…damage to an opponent is doubled (2 → 4)', P(1).life === 36, `life ${P(1).life}`);
    start(); lib(0, 8); lib(1, 8); put(gis, 0); y = put(bear, 0); want = [{ uid: y.uid }];
    await cast(shock, 1, 'R');
    ok('…and damage to your permanents is halved too (a 2/2 takes 1 and lives)', where(y) === 'battlefield', where(y));

    // ---------- Fractured Identity ----------
    start(3); lib(0, 8); lib(1, 8); lib(2, 8); y = put(beast, 1); want = [{ uid: y.uid }]; g = G.log.length;
    await cast(frac, 0, 'WWUUCCC');
    ok('Fractured Identity: the creature is exiled, and each other player creates a token copy', where(y) === 'exile' && cnt(0, 'Test Beast') === 1 && cnt(2, 'Test Beast') === 1 && cnt(1, 'Test Beast') === 0, `${where(y)} ${cnt(0, 'Test Beast')} ${cnt(1, 'Test Beast')} ${cnt(2, 'Test Beast')}`);
    ok('…and nothing is left by hand', !byHand(g), byHand(g));

    // ---------- Tasha's Hideous Laughter ----------
    start(); lib(0, 8); lib(1, 4); for (let i = 0; i < 6; i++) give(beast, 1, 'library'); l = P(1).z.library.length; g = G.log.length;
    await cast(tasha, 0, 'UUC');
    ok('Tasha\'s Hideous Laughter: the opponent exiles five 4-cost cards (total 20) and no more', P(1).z.exile.length === 5 && P(1).z.library.length === l - 5, `exile ${P(1).z.exile.length} library ${l} → ${P(1).z.library.length}`);
    ok('…nothing is left by hand', !byHand(g), byHand(g));

    // ---------- Backgrounds: "Commander creatures you own have …" ----------
    for (const c of [fist, cultist]) ok(`${c.name}: nothing is left to the players`, !unread(c), unread(c));
    start(); lib(0, 8); lib(1, 8); put(fist, 0); y = put(bear, 0, { cmdr: true }); b = put(bear, 0); g = G.log.length;
    G.active = 0; G.phase = 'attack'; toggleAttack(y, 0, 1); toggleAttack(b, 0, 1); await settle(); nextPhase(); await settle(); await wait(60); await settle();
    ok('Flaming Fist: the commander gains double strike when it attacks', kws(y, 0).has('double strike'), [...kws(y, 0)].join(','));
    ok('…the other creature does not', !kws(b, 0).has('double strike'), [...kws(b, 0)].join(','));
    ok('…and nothing is left by hand', !byHand(g), byHand(g));
    start(); lib(0, 8); put(cultist, 0); y = put(bear, 0, { cmdr: true }); b = put(bear, 0); const ob = put(bear, 1, { cmdr: true });
    ok('Cultist of the Absolute: your commander is a 5/5 with flying and deathtouch', pt(y, 0)[0] === 5 && pt(y, 0)[1] === 5 && kws(y, 0).has('flying') && kws(y, 0).has('deathtouch'), `${pt(y, 0)} ${[...kws(y, 0)]}`);
    ok('…your other creature and the other player\'s commander are not changed', pt(b, 0)[0] === 2 && pt(ob, 1)[0] === 2 && !kws(ob, 1).has('flying'), `${pt(b, 0)} ${pt(ob, 1)}`);
    const stolen = put(bear, 0, { cmdr: true, owner: 1 });
    ok('…a commander you control but do not own is not changed (you own it, not them)', pt(stolen, 0)[0] === 2, `${pt(stolen, 0)}`);
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
