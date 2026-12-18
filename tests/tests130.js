// Boneyard Scourge, Mirror of the Forebears, Scion of the Ur-Dragon
//   bash run.sh tests130.js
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
    const bone = mk('Test Boneyard Scourge', 'Creature — Zombie Dragon', '{2}{B}{B}', "Flying\nWhenever a Dragon you control dies while this card is in your graveyard, you may pay {1}{B}. If you do, return this card from your graveyard to the battlefield.", '4/3', 4);
    const dragon = mk('Test Small Dragon', 'Creature — Dragon', '{2}{R}', 'Flying', '2/2', 3);
    const swamp = mk('Test Swamp', 'Basic Land — Swamp', '', '{T}: Add {B}.');
    const mirror = mk('Test Mirror of the Forebears', 'Artifact', '{2}', "{1}: Until end of turn, this artifact becomes a copy of target Elf creature you control, except it's an artifact in addition to its other types.", '', 2);
    const elf = mk('Test Elf Warrior', 'Creature — Elf Warrior', '{2}{G}', 'Reach', '3/3', 3);
    const scion = mk('Test Scion of the Ur-Dragon', 'Legendary Creature — Dragon Avatar', '{W}{U}{B}{R}{G}', "Flying\n{2}: Search your library for a Dragon permanent card and put it into your graveyard. If you do, Test Scion of the Ur-Dragon becomes a copy of that card until end of turn. Then shuffle.", '4/4', 5);
    const big = mk('Test Big Dragon', 'Creature — Dragon', '{4}{R}{R}', 'Flying, trample', '6/6', 6);
    const mirror2 = mk('Test Real Mirror', 'Artifact', '{2}', "As this artifact enters, choose a creature type.\n{1}: Until end of turn, this artifact becomes a copy of target creature you control of the chosen type, except it's an artifact in addition to its other types.", '', 2);
    const all = [land, bear, beast, relic, shock, bone, dragon, swamp, mirror, mirror2, elf, scion, big];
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
    let g;
    for (const c of [bone, mirror, scion]) ok(`${c.name}: nothing is left to the players`, !unread(c), unread(c));

    // ---------- Boneyard Scourge ----------
    start(); lib(0, 8); lib(1, 8); b = give(bone, 0, 'graveyard'); y = put(dragon, 0); put(swamp, 0); put(swamp, 0); yes = true; g = G.log.length;
    moveInst(y.uid, 0, 'graveyard'); await settle(); await wait(60); await settle();
    ok('Boneyard Scourge: a Dragon you control died, {1}{B} was paid, and it is back on the battlefield', where(b) === 'battlefield', `zone ${where(b)}`);
    ok('…nothing is left by hand', !byHand(g), byHand(g));
    start(); lib(0, 8); lib(1, 8); b = give(bone, 0, 'graveyard'); y = put(dragon, 0); yes = true;
    moveInst(y.uid, 0, 'graveyard'); await settle(); await wait(60); await settle();
    ok('with nothing to pay it with, it stays in the graveyard', where(b) === 'graveyard', `zone ${where(b)}`);
    start(); lib(0, 8); lib(1, 8); b = give(bone, 0, 'graveyard'); y = put(bear, 0); put(swamp, 0); put(swamp, 0); yes = true;
    moveInst(y.uid, 0, 'graveyard'); await settle(); await wait(60); await settle();
    ok('a creature that is not a Dragon dying does nothing', where(b) === 'graveyard', `zone ${where(b)}`);
    start(); lib(0, 8); lib(1, 8); b = give(bone, 0, 'graveyard'); y = put(dragon, 1); put(swamp, 0); put(swamp, 0); yes = true;
    moveInst(y.uid, 1, 'graveyard'); await settle(); await wait(60); await settle();
    ok('…nor does a Dragon the other player controls', where(b) === 'graveyard', `zone ${where(b)}`);

    // ---------- Mirror of the Forebears ----------
    start(); lib(0, 8); lib(1, 8); x = put(mirror, 0); e = put(elf, 0); want = [{ uid: e.uid }]; g = G.log.length;
    r = await use(x, /becomes a copy of target Elf/, 'C');
    const ty = () => typeOf(findInst(x.uid).x);
    ok('Mirror of the Forebears: it is a 3/3 creature copy of the Elf, and still an artifact', /Creature/.test(ty()) && /Artifact/.test(ty()) && pt(x, 0)[0] === 3 && pt(x, 0)[1] === 3, `${ty()} ${pt(x, 0)} ${r}`);
    ok('…it has the Elf\'s reach', kws(x, 0).has('reach'), [...kws(x, 0)].join(','));
    ok('…nothing is left by hand', !byHand(g), byHand(g));
    await turn();
    ok('…and at the end of the turn it is the Mirror again', findInst(x.uid).x.card.name === mirror.name && !/Creature/.test(typeOf(findInst(x.uid).x)), `${findInst(x.uid).x.card.name} ${typeOf(findInst(x.uid).x)}`);

    // ---------- Scion of the Ur-Dragon ----------
    start(); lib(0, 8); lib(1, 8); x = put(scion, 0); give(big, 0, 'library'); optPick = 0; g = G.log.length;
    r = await use(x, /Search your library for a Dragon permanent card/, 'CC');
    ok('Scion of the Ur-Dragon: the Dragon went to the graveyard', P(0).z.graveyard.some(y => y.card.name === big.name), `${P(0).z.graveyard.map(y => y.card.name)} ${r}`);
    ok('…and Scion is a copy of it until end of turn: a 6/6 with trample', findInst(x.uid).x.card.name === big.name && pt(x, 0)[0] === 6 && kws(x, 0).has('trample'), `${findInst(x.uid).x.card.name} ${pt(x, 0)} ${[...kws(x, 0)]}`);
    ok('…nothing is left by hand', !byHand(g), byHand(g));
    await turn();
    ok('…and at the end of the turn it is Scion again', findInst(x.uid).x.card.name === scion.name && pt(x, 0)[0] === 4, `${findInst(x.uid).x.card.name} ${pt(x, 0)}`);

    // ---------- Mirror of the Forebears, with the creature type it was given as it came in ----------
    start(); lib(0, 8); lib(1, 8); x = put(mirror2, 0, { chosen: 'Elf' }); e = put(elf, 0); b = put(bear, 0); want = [{ uid: e.uid }]; g = G.log.length;
    r = await use(x, /becomes a copy of target/, 'C');
    ok('the real Mirror text: the Elf is copied (the chosen type)', findInst(x.uid).x.card.name === elf.name && pt(x, 0)[0] === 3, `${findInst(x.uid).x.card.name} ${pt(x, 0)} ${r}`);
    ok('…nothing is left by hand', !byHand(g), byHand(g));
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
