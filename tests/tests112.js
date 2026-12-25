// Flashback from the graveyard (beside the hand, costs in words), targets that glow only when chosen, scry by arranging the cards
//   bash run.sh tests112.js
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
    const think = mk('Test Twice', 'Instant', '{1}{U}', 'Draw a card.\nFlashback {2}{U}', '', 2);
    const dread = mk('Test Dread', 'Sorcery', '{2}{B}{B}', 'Return target creature card from your graveyard to the battlefield.\nFlashback—Sacrifice three creatures. (You may cast this card from your graveyard for its flashback cost. Then exile it.)', '', 4);
    const deep = mk('Test Analysis', 'Sorcery', '{3}{U}', 'Draw two cards.\nFlashback—{1}{U}, Pay 3 life. (You may cast this card from your graveyard for its flashback cost. Then exile it.)', '', 4);
    const plain = mk('Test Murk', 'Sorcery', '{U}', 'Draw a card.', '', 1);
    const seer = mk('Test Seer', 'Creature — Human Wizard', '{1}{U}', 'When this creature enters, scry 3.', '1/1', 2);
    const c1 = mk('Card One', 'Creature — Bear', '{G}', '', '1/1', 1), c2 = mk('Card Two', 'Creature — Bear', '{G}', '', '1/1', 1), c3 = mk('Card Three', 'Creature — Bear', '{G}', '', '1/1', 1), c4 = mk('Card Four', 'Creature — Bear', '{G}', '', '1/1', 1);
    const all = [think, dread, deep, plain, seer, c1, c2, c3, c4];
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
    const gyEl = y => document.querySelector(`#handbar .gyplay[data-uid="${y.uid}"], .hand .gyplay[data-uid="${y.uid}"]`);
    const dbl = async el => { el.dispatchEvent(new MouseEvent('dblclick', { bubbles: true })); await wait(120); await settle(); };
    // ---------- flashback ----------
    start(); lib(0); let t = give(think, 0, 'graveyard'), m = give(plain, 0, 'graveyard');
    ok('a flashback card in the graveyard is shown beside the hand', !!gyEl(t) && /flashback/.test(gyEl(t).dataset.mp), gyEl(t) ? gyEl(t).dataset.mp : 'not shown');
    ok('…a card with no way to be cast from there is not', !gyEl(m));
    mana(0, 'UUU'); let hn = hand(0); if (gyEl(t)) await dbl(gyEl(t));
    ok('double-click casts it with flashback: draws, then is exiled', hand(0) === hn + 1 && where(t) === 'exile', `${hand(0) - hn} ${where(t)} ${toasts.slice(-1)}`);
    ok('…and {2}{U} was paid', left(0) === 0, left(0));
    start(); lib(0); t = give(think, 0, 'graveyard'); openViewer(0, 'graveyard'); await wait(80);
    let v = document.querySelector(`#viewer .ci[data-uid="${t.uid}"]`); mana(0, 'UUU'); hn = hand(0); if (v) await dbl(v);
    ok('double-click in the graveyard window casts it too, and closes the window', hand(0) === hn + 1 && where(t) === 'exile' && $('#viewer').style.display === 'none', `${where(t)} ${$('#viewer').style.display}`);
    start(); lib(0); t = give(deep, 0, 'graveyard'); hn = hand(0);
    ok('"Flashback—{1}{U}, Pay 3 life" is offered', /x:fbw/.test(items(t)), items(t));
    mana(0, 'UU'); await ctxExtraAct('x:fbw', findInst(t.uid)); await wait(80); await settle();
    ok('…it takes {1}{U} and 3 life', hand(0) === hn + 2 && P(0).life === 37 && left(0) === 0 && where(t) === 'exile', `${hand(0) - hn} ${P(0).life} ${left(0)} ${where(t)} ${toasts.slice(-1)}`);
    start(); const dead = give(beast, 0, 'graveyard'); t = give(dread, 0, 'graveyard');
    const s1 = put(bear), s2 = put(bear);
    want = [{ uid: dead.uid }]; await menu(t, 'x:fbw', '');
    ok('"Flashback—Sacrifice three creatures" is refused with only two', where(t) === 'graveyard' && where(s1) === 'battlefield' && where(dead) === 'graveyard', `${where(t)} ${where(s1)} ${toasts.slice(-1)}`);
    const s3 = put(bear); want = [{ uid: dead.uid }]; await menu(t, 'x:fbw', '');
    ok('…with three it sacrifices them, returns the creature and is exiled', [s1, s2, s3].every(y => where(y) === 'graveyard') && where(dead) === 'battlefield' && where(t) === 'exile', `${[s1, s2, s3].map(where)} ${where(dead)} ${where(t)} ${toasts.slice(-1)}`);
    ok('…and no mana was asked for', !/not enough|mana/i.test(toasts.slice(-2).join(' ')), toasts.slice(-2));

    {
    // ---------- targets glow only when chosen ----------
    window.__listTargets = false;
    start(); const a = put(bear), b = put(beast, 1), r = put(relic);
    const el = y => document.querySelector(`#table .ci[data-uid="${y.uid}"]`);
    let got = null; const q = boardTarget('Pick one', [{ k: 'perm', uid: a.uid, p: 0 }, { k: 'perm', uid: b.uid, p: 1 }, { k: 'player', p: 1 }], null, false).then(x => got = x);
    await wait(80);
    const st = y => getComputedStyle(el(y));
    ok('nothing glows while a target is being asked for: what may be chosen has a thin ring, no glow', [a, b].every(y => st(y).outlineStyle === 'solid' && st(y).outlineWidth === '2px') && st(r).outlineStyle === 'none' && st(a).boxShadow === st(r).boxShadow, `${st(a).outlineStyle} ${st(a).outlineWidth} ${st(a).boxShadow} / ${st(r).outlineStyle}`);
    ok('…what may be chosen stays lit and the rest dims', st(a).filter === 'none' && /brightness/.test(st(r).filter), `${st(a).filter} / ${st(r).filter}`);
    el(b).click(); await q; await wait(60);
    ok('clicking a card chooses it', got && got.uid === b.uid, JSON.stringify(got));
    ok('…and that one glows', el(b).classList.contains('tgchosen') && !el(a).classList.contains('tgchosen'), el(b).className);
    render(); await wait(60);
    ok('…still after the table is redrawn', el(b).classList.contains('tgchosen'), el(b).className);
    await wait(1800);
    ok('…then stops', !el(b).classList.contains('tgchosen'), el(b).className);

    }
    {
    // ---------- scry: all the cards, arranged ----------
    const top = () => P(0).z.library.slice(0, 3).map(y => y.card.name).join(',');
    const stack4 = () => { for (const c of [c4, c3, c2, c1]) give(c, 0, 'library'); };
    const row = r => [...document.querySelectorAll(`#ovBox .arrCards[data-r="${r}"] .arc`)];
    const names = r => row(r).map(e => e.title).join(',');
    const drag = (from, to, before) => { const dt = new DataTransfer(), ev = (type, t, x) => t.dispatchEvent(new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer: dt, clientX: x || 0 }));
      const b = before ? before.getBoundingClientRect() : null, x = b ? b.left + 2 : 5000; ev('dragstart', from); ev('dragover', to, x); ev('drop', to, x); ev('dragend', document.querySelector('#ovBox')); };
    start(); P(0).z.library.length = 0; stack4();
    let sc = doScry(0, 3, 'scry', 'Test'); await wait(120);
    ok('scry 3 shows all three cards at once, in order', names(0) === 'Card One,Card Two,Card Three' && names(1) === '', `${names(0)} / ${names(1)}`);
    row(0)[1].click(); await wait(40);
    ok('clicking a card sends it to the bottom row', names(0) === 'Card One,Card Three' && names(1) === 'Card Two', `${names(0)} / ${names(1)}`);
    drag(row(0)[1], document.querySelector('#ovBox .arrCards[data-r="0"]'), row(0)[0]); await wait(40);
    ok('dragging reorders a row', names(0) === 'Card Three,Card One', names(0));
    ok('…without moving anything on the table', P(0).z.battlefield.length === 0 && P(0).z.hand.length === 0);
    $('#arrOk').click(); await sc; await wait(60);
    ok('Done puts them as arranged: kept on top, the rest underneath', P(0).z.library.map(y => y.card.name).join(',') === 'Card Three,Card One,Card Four,Card Two', P(0).z.library.map(y => y.card.name).join(','));
    start(); P(0).z.library.length = 0; stack4();
    sc = doScry(0, 3, 'surveil', 'Test'); await wait(120);
    drag(row(0)[0], document.querySelector('#ovBox .arrCards[data-r="1"]')); await wait(40);
    row(0)[0].querySelector('button[data-mv="1"]').click(); await wait(40);
    ok('surveil: drag to the graveyard row, arrows move along the row', names(1) === 'Card One' && names(0) === 'Card Three,Card Two', `${names(0)} / ${names(1)}`);
    drag(row(1)[0], document.querySelector('#ovBox .arrCards[data-r="0"]'), row(0)[1]); await wait(40);
    ok('…and a card can be dragged back between two others', names(0) === 'Card Three,Card One,Card Two' && names(1) === '', `${names(0)} / ${names(1)}`);
    row(0)[2].click(); await wait(40); $('#arrOk').click(); await sc; await wait(60);
    ok('…the graveyard gets the one sent there', P(0).z.graveyard.map(y => y.card.name).join(',') === 'Card Two' && top() === 'Card Three,Card One,Card Four', `${P(0).z.graveyard.map(y => y.card.name)} / ${top()}`);
    ok('…and the window closes', $('#overlay').style.display !== 'flex', $('#overlay').style.display);
    start(); P(0).z.library.length = 0; stack4();
    const sr = give(seer); mana(0, 'UU'); const pl = playAny(findInst(sr.uid)); await wait(250);
    for (let k = 0; k < 15 && !row(0).length; k++) { if (stackItems().length && !resolving) resolveTop(); await wait(150); }
    ok('a real "scry 3" opens the same window', row(0).length === 3, row(0).length + ' ' + asked.slice(-1));
    if ($('#arrOk')) $('#arrOk').click(); await wait(200); await settle();
    }
    window.__listTargets = true;
    {
    start(); const t2 = give(think, 0, 'graveyard'); const dt = new DataTransfer(); dt.setData('text/plain', String(t2.uid));
    const zone = document.querySelector('.hand[data-zone="hand"]');
    zone.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: dt })); await wait(80);
    ok('a graveyard card let go over the hand stays in the graveyard', where(t2) === 'graveyard', where(t2));
    start(); lib(0); const t3 = give(think, 0, 'graveyard'); const dt3 = new DataTransfer(); dt3.setData('text/plain', String(t3.uid)); mana(0, 'UUU'); const hn3 = hand(0);
    [...document.querySelectorAll('.drop[data-zone="battlefield"]')].find(e => e.closest('[data-p]').dataset.p === '0').dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: dt3 })); await wait(150); await settle();
    ok('dragging it onto the battlefield casts it with flashback', where(t3) === 'exile' && hand(0) === hn3 + 1, `${where(t3)} ${hand(0) - hn3} ${toasts.slice(-1)}`);
    }
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
