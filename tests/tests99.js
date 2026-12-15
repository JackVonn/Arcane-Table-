// Auras and Equipment are drawn tucked behind the permanent they are attached to (as in Arena), in every table view
//   bash run.sh tests99.js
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
    const torch = mk('Test Torch', 'Artifact — Equipment', '{1}', 'Equipped creature gets +1/+0.\nEquip {1}', '', 1);
    const pacify = mk('Test Pacifism', 'Enchantment — Aura', '{1}{W}', "Enchant creature\nEnchanted creature can't attack or block.", '', 2);
    const sprawl = mk('Test Sprawl', 'Enchantment — Aura', '{G}', 'Enchant Forest\nWhenever enchanted land is tapped for mana, its controller adds an additional {G}.', '', 1);
    const forest = mk('Forest', 'Basic Land — Forest', '', '{T}: Add {G}.');
    const all = [land, bear, beast, relic, shock, torch, pacify, sprawl, forest];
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
    const el = x => document.querySelector(`#boards [data-uid="${x.uid}"]`);
    const grp = x => { const e = el(x); return e && e.parentElement && e.parentElement.classList.contains('attg') ? e.parentElement : null; };
    const views = [['full boards', () => { $('#tableView').checked = false; }], ['table picture', () => { $('#tableView').checked = true; $('#tvKind').value = 'pic'; }],
      ['look-around battlefield', () => { $('#tableView').checked = true; $('#tvKind').value = 'bf'; }], ['split table', () => { $('#tableView').checked = true; $('#tvKind').value = 'split'; }]];
    const tv0 = $('#tableView').checked, tk0 = $('#tvKind').value;
    let a, bb, e1, e2, f1, f2, s1;

    start(); a = put(bear, 0); e1 = put(torch, 0, { att: a.uid }); bb = put(beast, 1); e2 = put(pacify, 1, { att: a.uid }); s1 = put(sprawl, 0); f1 = put(forest, 0); s1.att = f1.uid; f2 = put(forest, 0); put(forest, 0); put(relic, 0);
    for (const [nm, set] of views) {
      set(); render(); await wait(30);
      const g = grp(a);
      ok(`${nm}: the creature and what is attached to it are drawn together`, !!g && g.contains(el(e1)) && g.contains(el(e2)), g ? g.outerHTML.slice(0, 160) : 'no group');
      ok(`${nm}: the Equipment and the Aura sit behind it, the creature on top`, !!g && g.lastElementChild === el(a) && el(e1).classList.contains('under') && el(e2).classList.contains('under'), g ? [...g.children].map(c => c.dataset.uid).join() : '');
      const cnt = x => document.querySelectorAll(`#boards [data-uid="${x.uid}"]`).length;
      ok(`${nm}: what is attached is drawn only with the creature (once in each place the creature is drawn)`, cnt(a) >= 1 && cnt(e1) === cnt(a) && cnt(e2) === cnt(a) && [...document.querySelectorAll(`#boards [data-uid="${e2.uid}"]`)].every(n => n.parentElement.classList.contains('attg')), `${cnt(a)} ${cnt(e1)} ${cnt(e2)}`);
      ok(`${nm}: an Aura an opponent controls sits with the creature it enchants, on its side`, !!el(e2) && el(e2).closest('[data-p]') && +el(e2).closest('[data-p]').dataset.p === 0, el(e2) && el(e2).closest('[data-p]') ? el(e2).closest('[data-p]').dataset.p : 'none');
      ok(`${nm}: a land with an Aura on it is not piled with the other Forests`, !!grp(f1) && grp(f1).contains(el(s1)) && !el(f1).closest('.lstack'), grp(f1) ? 'grouped' : 'not grouped');
      ok(`${nm}: unattached cards are drawn as before`, !grp(bb) && !!el(bb) && !grp(f2), `${!!grp(bb)} ${!!grp(f2)}`);
    }
    $('#tableView').checked = false; render(); await wait(20);
    const ra = el(a).getBoundingClientRect(), r1 = el(e1).getBoundingClientRect();
    ok('the tucked card peeks out above the creature by a strip', r1.top < ra.top && ra.top - r1.top > 4 && ra.top - r1.top < r1.height * .4 && Math.abs(r1.left - ra.left) < 2, `${r1.top} ${ra.top} ${r1.height} ${r1.left} ${ra.left}`);
    delete e1.att; G.seq++; render(); await wait(20);
    ok('unattached, the Equipment is back in the row on its own', !grp(e1) && !!el(e1) && !el(e1).classList.contains('under') && !!grp(a) && grp(a).contains(el(e2)), `${!!grp(e1)}`);
    $('#tableView').checked = tv0; $('#tvKind').value = tk0; render();
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
