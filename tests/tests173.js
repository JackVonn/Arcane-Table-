// @memory-storage
// Soverpain deck: Bronzehide Lion ("when it dies return it to the battlefield as an Aura enchantment with enchant creature you control and a {G}{W} indestructible ability, it loses all other abilities")
// and Banner of Kinship (the creature type the player types counts for the fellowship counters). Real Oracle text. Expected: 17 checks (on the page before the fix 8 of them fail).
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const mk = (name, type, mana, text, pt, cmc, more) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: cmc || 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '', ...(more || {}) });
    const land = mk('Wastes', 'Basic Land', '', '{T}: Add {C}.');
    const bear = mk('Grizzly Bears', 'Creature — Bear', '{1}{G}', '', '2/2', 2), beast = mk('Test Beast', 'Creature — Beast', '{3}{G}', '', '4/4', 4);
    const bolt = mk('Lightning Bolt', 'Instant', '{R}', 'Lightning Bolt deals 3 damage to any target.', '', 1), shock = mk('Shock', 'Instant', '{R}', 'Shock deals 2 damage to any target.', '', 1);
    const rat = mk('Test Rat', 'Creature — Rat', '{1}', '', '1/1', 1);
    Cards.add([land, bear, beast, bolt, shock, rat]);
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
    let a, b, c, l;
    const life = i => P(i).life;

    const tell = (n = 6) => G.log.slice(-n).map(e => e.msg).join(' | ');
    const pw = y => pt(findInst(y.uid).x, findInst(y.uid).p);
    const kwOf = y => kws(findInst(y.uid).x, findInst(y.uid).p);
    const turn = async () => { endTurn(); await settle(); await wait(40); };
    let d, h, l2, g, w, t, k, n0;
    const walkR = (n, p, loyalty) => { const y = put(C[n], p); y.counters.loyalty = loyalty; checkState(); return y; };
    const loy = y => (findInst(y.uid) || { x: { counters: {} } }).x.counters.loyalty;
    const names = (p, z) => P(p).z[z].map(y => y.card.name).join(', ');
    const P2 = y => pw(y).join('/');
    const attack2 = async (ap, xs, def) => { G.active = ap; G.viewHand = 0; G.phase = 'attack'; delete G.batk; for (const x of xs) toggleAttack(x, ap, def); render(); nextPhase(); render(); await wait(60); };
    const block = async (bb, aa) => { await clickBlock(findInst(bb.uid)); await clickBlock(findInst(aa.uid)); };
    const finish = async () => { for (let k = 0; k < 8 && phase() === 'block'; k++) { await doAct('nextphase', G.active); await wait(80); await settle(); } };
    const cur = y => findInst(y.uid);
    const ctrs = y => JSON.stringify(cur(y).x.counters);
    const toks = (p, re) => P(p).z.battlefield.filter(y => y.token && re.test(y.card.name + ' ' + y.card.type)).length;
    const jace = p => P(p).z.battlefield.find(y => y.token && y.card.name === 'Jace');
    const loyOf = y => y ? (cur(y).x.counters.loyalty || 0) : -1;
    const dummy = mk('Test Wall', 'Creature — Wall', '{1}', '', '0/4', 1);
    const pwk = (n, p = 0) => { const y = put(C[n], p); y.counters.loyalty = parseInt(C[n].loy, 10) || 3; checkState(); return y; };
    Cards.add([dummy]);
    pickMany = async (t, labels) => labels.map((_, i) => i);      // proliferate: tick everything

    let y, e;
    const reset = () => { yes = true; optPick = 0; many = []; want = []; text = '0'; asked = []; toasts = []; };
    const kw = y => [...kwOf(y)].join(',');
    const tp = y => !!cur(y).x.tapped;
    const typ = y => typeOf(cur(y).x);
    const eq = y => (cur(y).x.att != null ? cur(y).x.att : null);
    // real Oracle text (Scryfall, as printed in the deck)
    const lion = mk('Bronzehide Lion', 'Creature — Cat', '{G}{W}', "{G}{W}: This creature gains indestructible until end of turn.\nWhen this creature dies, return it to the battlefield. It's an Aura enchantment with enchant creature you control and \"{G}{W}: Enchanted creature gains indestructible until end of turn,\" and it loses all other abilities.", '3/3', 2);
    const banner = mk('Banner of Kinship', 'Artifact', '{5}', "As this artifact enters, choose a creature type. This artifact enters with a fellowship counter on it for each creature you control of the chosen type.\nCreatures you control of the chosen type get +1/+1 for each fellowship counter on this artifact.", '', 5);
    Cards.add([lion, banner]);
    let b1, b2, b3, b4;

    // ---------- Bronzehide Lion ----------
    reset(); start(2); a = put(lion, 0); l = await use(a, /indestructible/i, 'GW');
    ok('Bronzehide Lion: {G}{W}: it gains indestructible until end of turn', l === 0 && kw(a) === 'indestructible', l + ' ' + kw(a));
    want = [{ uid: a.uid }]; await cast(bolt, 1, 'R');
    ok('…and a Lightning Bolt (3 damage on a 3/3) does not destroy it', where(a) === 'battlefield' && typ(a) === 'Creature — Cat', where(a) + ' ' + typ(a));
    reset(); start(2); a = put(lion, 0); b1 = put(bear, 0); want = [{ uid: a.uid }]; await cast(bolt, 1, 'R');
    { const f = findInst(a.uid);
      ok('Bronzehide Lion dies: it comes back to the battlefield (not left in the graveyard) as an Aura enchantment enchanting my Bear, no longer a creature', !!f && f.zone === 'battlefield' && f.p === 0 && typ(a) === 'Enchantment — Aura' && eq(a) === b1.uid && !isCreature(f.x), (f ? f.zone : 'gone') + ' ' + typ(a) + ' ' + eq(a));
      ok('…it loses all other abilities: its one activated ability is {G}{W}: Enchanted creature gains indestructible until end of turn (the old "this creature" ability is gone), and no dies-trigger is left', abilitiesOf(cardNow(f.x)).filter(q => q.zone === 'battlefield').map(q => q.label).join('|') === '{G}{W}: Enchanted creature gains indestructible until end of turn.' && !trigLines(cardNow(f.x)).some(q => /dies/i.test(q)), abilitiesOf(cardNow(f.x)).map(q => q.label).join('|'));
      ok('…the Bear is a plain 2/2 (the Lion is not a 3/3 creature any more)', P2(b1) === '2/2' && kw(b1) === '', P2(b1) + ' ' + kw(b1));
      l = await use(a, /indestructible/i, 'GW');
      ok('…its ability ({G}{W}) gives the enchanted Bear indestructible until end of turn', l === 0 && kw(b1) === 'indestructible', l + ' ' + kw(b1));
      want = [{ uid: b1.uid }]; await cast(shock, 1, 'R'); want = [{ uid: b1.uid }]; await cast(shock, 1, 'R');
      ok('…so two Shocks (4 damage on a 2/2) do not destroy the Bear', where(b1) === 'battlefield', where(b1));
      await turn(); want = [{ uid: b1.uid }]; await cast(bolt, 1, 'R');
      ok('…next turn the Bear can die; the Aura then goes to the graveyard and does not come back again', where(b1) === 'graveyard' && where(a) === 'graveyard', where(b1) + ' ' + where(a)); }
    reset(); start(2); a = put(lion, 0); want = [{ uid: a.uid }]; await cast(bolt, 1, 'R');
    ok('Bronzehide Lion with no other creature to enchant: it stays in the graveyard (an Aura needs something to enchant)', where(a) === 'graveyard', where(a));
    reset(); start(2); a = put(lion, 0); b1 = put(bear, 0); b2 = put(beast, 0); optPick = (t, o) => o.findIndex(s => /Test Beast/.test(s)); want = [{ uid: a.uid }]; await cast(bolt, 1, 'R');
    ok('Bronzehide Lion with two creatures to pick from: the player chooses (the Beast), the question is asked', eq(a) === b2.uid && asked.some(q => /which creature/i.test(q)), eq(a) + ' ' + b2.uid + ' ' + asked.join('#'));
    reset(); start(2); a = put(lion, 1); b1 = put(bear, 0); b2 = put(bear, 1); want = [{ uid: a.uid }]; await cast(bolt, 0, 'R');
    ok('Bronzehide Lion owned by the opponent dies: it returns for its owner and enchants a creature of its OWNER, not mine', findInst(a.uid).zone === 'battlefield' && findInst(a.uid).p === 1 && eq(a) === b2.uid, eq(a) + ' ' + b2.uid);

    // ---------- Banner of Kinship: the type the player chooses counts ----------
    reset(); text = 'Bear'; start(2);
    b1 = put(bear, 0); b2 = put(bear, 0); b3 = put(bear, 0); const bst = put(beast, 0), ob = put(bear, 1);
    a = await cast(banner, 0, 'CCCCC');
    ok('Banner of Kinship: Bear chosen: it enters with a fellowship counter for each of my three Bears', cur(a).x.chosen === 'Bear' && ctrs(a) === '{"fellowship":3}', cur(a).x.chosen + ' ' + ctrs(a));
    ok('…my Bears are 5/5; my Beast and the opponent\'s Bear are not changed', P2(b1) === '5/5' && P2(bst) === '4/4' && P2(ob) === '2/2', P2(b1) + ' ' + P2(bst) + ' ' + P2(ob));
    b4 = put(bear, 0); ok('…a Bear that comes later is 5/5 as well; the counters stay 3', P2(b4) === '5/5' && ctrs(a) === '{"fellowship":3}', P2(b4) + ' ' + ctrs(a));
    reset(); text = 'Beast'; start(2);
    b1 = put(bear, 0); b2 = put(bear, 0); b3 = put(bear, 0); const bs2 = put(beast, 0);
    a = await cast(banner, 0, 'CCCCC'); await wait(100);
    ok('Banner of Kinship: the player types Beast (the game would have guessed Bear): the counters are counted for the TYPE CHOSEN — one Beast, one counter (not three)', cur(a).x.chosen === 'Beast' && ctrs(a) === '{"fellowship":1}', cur(a).x.chosen + ' ' + ctrs(a));
    ok('…the Beast is 5/5, the Bears are plain 2/2', P2(bs2) === '5/5' && P2(b1) === '2/2', P2(bs2) + ' ' + P2(b1));
    reset(); text = 'Bear'; start(2); a = await cast(banner, 0, 'CCCCC');
    ok('Banner of Kinship with no creature of the chosen type: no counters and no bonus', where(a) === 'battlefield' && !(cur(a).x.counters.fellowship > 0), ctrs(a));

  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
