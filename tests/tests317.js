// Choosing targets, as Arena does it: the button beside the stack is lit and says what a press does ("Cancel" while a set
// number of targets is still short, "Done" for "up to" targets), a chosen target stays marked and a click on it takes it
// back, and the spell or ability is shown on the stack with arrows to what is chosen, from the first click until it has
// resolved. A trigger whose target is chosen as it resolves stays for a moment, so the arrow is seen.
// Run with:  bash run.sh tests317.js 150000
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const until = async (fn, ms = 4000) => { for (let t = 0; t < ms; t += 50) { if (fn()) return true; await wait(50); } return !!fn(); };
  try {
    const mk = (name, type, mana, text, pt, loy) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: 0, type, text: text || '', pt: pt || '', loy: loy || '', img: '', sm: '', back: '' });
    const forest = mk('Forest', 'Basic Land — Forest', '', '({T}: Add {G}.)');
    const bear = mk('Test Bear', 'Creature — Bear', '{1}{G}', '', '2/2');
    const trinket = mk('Test Trinket', 'Artifact', '{1}', '');
    const twin = mk('Test Twin Doom', 'Sorcery', '{G}', 'Destroy two target creatures.');
    const kind = mk('Test Kindness', 'Instant', '{G}', 'Up to two target creatures each get +1/+1 until end of turn.');
    const doom = mk('Test Doom', 'Instant', '{G}', 'Destroy target creature.');
    const smash = mk('Test Smash', 'Sorcery', '{G}', 'Destroy target artifact and target creature.');
    const pinger = mk('Test Pinger', 'Creature — Wizard', '{1}{R}', '{T}: Test Pinger deals 1 damage to any target.', '1/1');
    const shocker = mk('Test Shocker', 'Creature — Wizard', '{G}', 'When this creature enters, it deals 2 damage to any target.', '1/1');
    const helper = mk('Test Helper', 'Creature — Cleric', '{G}', 'When this creature enters, up to one target creature gets +1/+1 until end of turn.', '1/1');
    const tapper2 = mk('Test Twin Tapper', 'Creature — Wizard', '{G}', 'When this creature enters, tap two target creatures.', '1/1');
    const longKind = mk('Test Kindness of the Elder Grove', 'Instant', '{G}', 'Up to two target creatures each get +1/+1 until end of turn.');
    Cards.add([forest, bear, trinket, twin, kind, doom, smash, pinger, shocker, helper, tapper2, longKind]);
    showTab('play'); await wait(200);
    const P = i => G.players[i];
    const start = (n = 2, bots = []) => {
      ACT = null;
      G = buildGame(['P0', 'P1', 'P2', 'P3'].slice(0, n).map((name, i) => ({ name, bot: bots.includes(i), entries: [{ card: forest, n: 60, cmdr: false }] })), 20, false);
      G.mull = {}; mullBusy = false; gateFor = 0; G.revealed = true; G.rules = true; G.active = 0; G.phase = 'main1'; G.draws = null; G.online = false; NET = null; G.viewHand = 0;
      G.players.forEach(pl => { pl.z.hand.length = 0; });
      $('#autoStep').checked = false; $('#autoPass').checked = false; $('#byHand').checked = false;
      render();
    };
    const put = (c, p = 0, o = {}) => { const y = inst(c, p); y.sick = false; Object.assign(y, o); P(p).z.battlefield.push(y); return y; };
    const give = (c, p = 0, zone = 'hand') => { const y = inst(c, p); P(p).z[zone].push(y); return y; };
    window.__listTargets = false;                              // targets are chosen on the table here, the way a player does it
    document.documentElement.style.width = '1600px'; document.documentElement.style.height = '900px';
    const el = x => document.querySelector('#boards .ci[data-uid="' + x.uid + '"]');
    const nb = () => $('#nextBtn');
    const lit = () => { const b = nb(), c = getComputedStyle(b); return !b.disabled && !b.classList.contains('waiting') && c.display !== 'none' && c.backgroundColor !== 'rgb(43, 48, 59)'; };
    const says = () => nb().textContent;
    const arrows = () => { drawArrows(); return document.querySelectorAll('#arrowLayer polygon').length; };
    const pend = () => document.querySelector('#stackBox .stkc.pend');
    const chosen = x => !!el(x) && el(x).classList.contains('tgsel');
    const bar = () => $('#tgBar') ? $('#tgBar').textContent : '';
    const open = () => $('#overlay').style.display === 'flex';
    const tgOf = () => { const s = stackItems(); return s.length ? (s[s.length - 1].x.tg || (s[s.length - 1].x.abil && s[s.length - 1].x.abil.tg) || []).map(t => (t ? t.uid : null)) : null; };
    const inHand = s => P(0).z.hand.some(x => x.uid === s.uid);
    const tidy = async () => { for (let i = 0; i < 8 && (TGT || open()); i++) { if (TGT) { if (TGT.must) TGT.pick(TGT.cands[0]); else TGT.cancel(); } else closeOverlay(); await wait(150); } await wait(900); };
    const table = () => { start(2); const o = {}; for (let i = 0; i < 3; i++) put(forest, 0); o.mine = put(bear, 0); o.a = put(bear, 1); o.b = put(bear, 1); o.c = put(bear, 1); o.art = put(trinket, 1); render(); return o; };
    const cast = async c => { const s = give(c, 0); render(); const pr = playCard(findInst(s.uid)); await wait(400); return { s, pr }; };
    const toTrigger = async () => { for (let i = 0; i < 14 && !TGT; i++) { if (stackItems().length && prioSeat() >= 0) passPriority(prioSeat()); await wait(300); } };

    // ---------- a set number of targets: "Destroy two target creatures." ----------
    let t = table(), c = await cast(twin);
    ok('two targets: the button is lit and says Cancel', lit() && /Cancel/.test(says()), says() + ' / disabled ' + nb().disabled);
    ok('…the spell is shown on the stack while its targets are chosen', !!pend() && $('#stackBox').classList.contains('on') && /Test Twin Doom/.test($('#stackBox').textContent) && !stackItems().length, $('#stackBox').textContent.slice(0, 90));
    ok('…and it is not dimmed like the cards that cannot be chosen', !!pend() && getComputedStyle(pend().querySelector('.ci')).filter === 'none', pend() ? getComputedStyle(pend().querySelector('.ci')).filter : 'no card');
    el(t.a).click(); await wait(150);
    ok('after the first target the game still asks', !!TGT && !stackItems().length);
    ok('…the creature chosen stays marked', chosen(t.a) && !chosen(t.b));
    ok('…an arrow goes from the spell to it', arrows() === 1, arrows());
    ok('…the bar counts them', /1 of 2 chosen/.test(bar()), bar());
    ok('…and the button still says Cancel: one more is needed', lit() && /Cancel/.test(says()), says());
    render(); await wait(60);
    ok('…a redraw of the table keeps the mark, the card and the arrow', chosen(t.a) && !!pend() && arrows() === 1);
    el(t.a).click(); await wait(150);
    ok('a click on the chosen creature takes it back', !!TGT && !chosen(t.a) && arrows() === 0 && /0 of 2 chosen/.test(bar()), bar());
    el(t.b).click(); await wait(150); el(t.a).click(); await wait(450);
    ok('with both chosen it waits for the button, which now says Done', !!TGT && !stackItems().length && /Done: 2 targets ▶/.test(says()) && lit() && chosen(t.a) && chosen(t.b) && arrows() === 2, says() + ' / TGT ' + !!TGT + ' / stack ' + stackItems().length);
    ok('…the bar counts two of two and keeps Cancel', /2 of 2 chosen/.test(bar()) && !!$('#tgNo') && !$('#tgList'), bar());
    $('#toast').textContent = ''; el(t.c).click(); await wait(150);
    ok('…a third creature cannot be added, and the game says why', !!TGT && !chosen(t.c) && arrows() === 2 && /as many as/.test($('#toast').textContent), $('#toast').textContent);
    el(t.b).click(); await wait(150);
    ok('…a chosen one can still be taken back: Cancel again, one more is needed', !!TGT && !chosen(t.b) && chosen(t.a) && /Cancel/.test(says()) && /1 of 2 chosen/.test(bar()), says() + ' | ' + bar());
    el(t.c).click(); await wait(150); nb().click(); await wait(450);
    ok('Done casts it with the two that are chosen', !TGT && stackItems().length === 1 && JSON.stringify(tgOf()) === JSON.stringify([t.a.uid, t.c.uid]), JSON.stringify(tgOf()) + ' want ' + JSON.stringify([t.a.uid, t.c.uid]));
    ok('…the card on the stack is the spell itself now', !pend() && document.querySelectorAll('#stackBox .stkc').length === 1);
    ok('…with an arrow to each target', arrows() === 2, arrows());
    ok('…and no mark is left behind', !document.querySelector('.tgsel'));
    await tidy();
    t = table(); c = await cast(twin); el(t.a).click(); await wait(150);
    nb().click(); await wait(350);
    ok('a press on Cancel: the spell is not cast', !TGT && !stackItems().length && inHand(c.s) && phase() === 'main1', 'TGT ' + !!TGT + ' stack ' + stackItems().length + ' phase ' + phase());
    ok('…and its card, mark and arrow are gone', !pend() && !document.querySelector('.tgsel') && arrows() === 0 && !$('#stackBox').classList.contains('on'));
    ok('…and the button is the step button again', /Go to combat/.test(says()), says());
    await tidy();

    // ---------- "up to two target creatures" ----------
    t = table(); c = await cast(kind);
    ok('"up to two": the button is lit and goes on without a target', lit() && /No target/.test(says()), says());
    ok('…Cancel (do not cast it) is in the bar', !!$('#tgNo') && /Cancel/.test($('#tgNo').textContent));
    ok('…and the bar has no second "No target"', !$('#tgNone'));
    el(t.a).click(); await wait(150);
    ok('with one chosen the button says so', /Done: 1 target ▶/.test(says()) && lit() && chosen(t.a) && !!TGT, says());
    nb().click(); await wait(450);
    ok('a press goes on with that one, without asking again', !TGT && !open() && stackItems().length === 1 && JSON.stringify(tgOf()) === JSON.stringify([t.a.uid, null]), JSON.stringify(tgOf()) + ' TGT ' + !!TGT);
    await tidy();
    t = table(); c = await cast(kind); el(t.a).click(); await wait(150); el(t.b).click(); await wait(450);
    ok('with as many chosen as it can take it still waits: the button says Done: 2 targets', !!TGT && !stackItems().length && /Done: 2 targets ▶/.test(says()) && lit() && chosen(t.a) && chosen(t.b), says() + ' / TGT ' + !!TGT);
    $('#toast').textContent = ''; el(t.c).click(); await wait(150);
    ok('…one more than it allows cannot be chosen', !!TGT && !chosen(t.c) && /as many as/.test($('#toast').textContent), $('#toast').textContent);
    nb().click(); await wait(450);
    ok('…and a press casts it with both', !TGT && stackItems().length === 1 && JSON.stringify(tgOf()) === JSON.stringify([t.a.uid, t.b.uid]), JSON.stringify(tgOf()));
    await tidy();
    start(2); for (let i = 0; i < 3; i++) put(forest, 0); const only = put(bear, 1); render(); c = await cast(kind); el(only).click(); await wait(450);
    ok('"up to two" with one creature on the table: nothing more could be chosen, so the click casts it', !TGT && stackItems().length === 1 && JSON.stringify(tgOf()) === JSON.stringify([only.uid, null]), JSON.stringify(tgOf()) + ' TGT ' + !!TGT);
    await tidy();
    t = table(); c = await cast(kind); nb().click(); await wait(450);
    ok('"No target" at once: it is cast with none, and the question does not come a second time', !TGT && !open() && stackItems().length === 1 && tgOf().every(u => u == null), JSON.stringify(tgOf()) + ' TGT ' + !!TGT);
    await tidy();
    t = table(); c = await cast(kind); el(t.a).click(); await wait(150); el(t.a).click(); await wait(150);
    ok('a chosen one can be taken back here too: the button says "No target" again', !!TGT && !chosen(t.a) && /No target/.test(says()), says());
    el(t.b).click(); await wait(150); if ($('#tgNo')) $('#tgNo').click(); await wait(350);
    ok('Cancel in the bar: the spell is not cast', !TGT && !stackItems().length && inHand(c.s));
    await tidy();

    // ---------- one target ----------
    t = table(); c = await cast(doom);
    ok('one target: the button is lit and says Cancel, and the spell is shown', lit() && /Cancel/.test(says()) && !!pend(), says());
    ok('…the bar has no second Cancel', !$('#tgNo') && !!$('#tgList'));
    el(t.a).click(); await wait(450);
    ok('…a click on the creature casts it at once, as before', !TGT && stackItems().length === 1 && JSON.stringify(tgOf()) === JSON.stringify([t.a.uid]) && arrows() === 1);
    await tidy();
    t = table(); c = await cast(doom); document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); await wait(350);
    ok('Escape still cancels', !TGT && !stackItems().length && inHand(c.s) && !pend());
    await tidy();

    // ---------- two different targets: taking the first one back ----------
    t = table(); c = await cast(smash);
    ok('"target artifact and target creature" asks for the artifact first', /target artifact/.test(bar()), bar());
    el(t.art).click(); await wait(150);
    ok('…then for the creature, with the artifact marked', /target creature/.test(bar()) && chosen(t.art), bar());
    el(t.art).click(); await wait(150);
    ok('…a click on the artifact takes it back, and it is asked for again', !!TGT && /target artifact/.test(bar()) && !chosen(t.art), bar());
    el(t.art).click(); await wait(150); el(t.a).click(); await wait(450);
    ok('…with both chosen the button says Done', !!TGT && /Done: 2 targets ▶/.test(says()) && chosen(t.art) && chosen(t.a), says());
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); await wait(350);
    ok('…Escape there still calls it off', !TGT && !stackItems().length && inHand(c.s) && !pend());
    await tidy();
    t = table(); c = await cast(smash); el(t.art).click(); await wait(150); el(t.a).click(); await wait(300); nb().click(); await wait(450);
    ok('…and Done casts it', !TGT && stackItems().length === 1 && JSON.stringify(tgOf()) === JSON.stringify([t.art.uid, t.a.uid]), JSON.stringify(tgOf()));
    await tidy();

    // ---------- an activated ability ----------
    t = table(); const pg = put(pinger, 0); render();
    activate(findInst(pg.uid), abilitiesOf(pg.card)[0]); await wait(400);
    ok('an ability: the button says Cancel and the ability is shown on the stack', lit() && /Cancel/.test(says()) && !!pend() && /Test Pinger \(ability\)/.test($('#stackBox').textContent), says() + ' | ' + $('#stackBox').textContent.slice(0, 80));
    el(t.a).click(); await wait(450);
    ok('…chosen: it is on the stack with its arrow', !TGT && stackItems().length === 1 && arrows() === 1 && !pend());
    await tidy();

    // ---------- a trigger: its target is chosen as it resolves ----------
    t = table(); c = await cast(shocker); await toTrigger();
    ok('a trigger that needs a target: the button is lit and says to choose one', lit() && /Choose a target/.test(says()), says() + ' / disabled ' + nb().disabled);
    ok('…there is no Cancel for it', !$('#tgNo'));
    ok('…its card is on the stack and not dimmed', !!document.querySelector('#stackBox .stkc.tgsrc') && getComputedStyle(document.querySelector('#stackBox .stkc.tgsrc .ci')).filter === 'none');
    nb().click(); await wait(150);
    ok('…a press on the button changes nothing', !!TGT && stackItems().length === 1);
    el(t.a).click(); await wait(150);
    ok('after the click the trigger is still shown, with an arrow to its target', stackItems().length === 1 && document.querySelectorAll('#stackBox .stkc').length === 1 && arrows() === 1 && chosen(t.a), 'stack ' + stackItems().length + ' arrows ' + arrows());
    ok('…and nothing else moves meanwhile', asking());
    await until(() => !stackItems().length, 3000);
    ok('…then it resolves', !stackItems().length && findInst(t.a.uid).zone === 'graveyard', findInst(t.a.uid).zone);
    ok('…and the mark and the arrow go', !document.querySelector('.tgsel') && arrows() === 0 && !asking());
    await tidy();
    t = table(); c = await cast(helper); await toTrigger();
    ok('a trigger with "up to one target": the button is lit and says "No target"', lit() && /No target/.test(says()) && !!TGT, says());
    ok('…and the bar has no Cancel that would mean the same', !$('#tgNo') && !$('#tgNone'));
    nb().click(); await until(() => !stackItems().length, 3000);
    ok('…a press lets it resolve without one', !TGT && !open() && !stackItems().length);
    await tidy();

    t = table(); c = await cast(tapper2); await toTrigger();
    ok('a trigger with two targets asks for the first', !!TGT && /Choose a target/.test(says()) && lit(), says());
    el(t.a).click(); await wait(150); el(t.b).click(); await wait(450);
    ok('…with both chosen it waits: Done on the button, and no Cancel anywhere', !!TGT && /Done: 2 targets ▶/.test(says()) && !$('#tgNo') && stackItems().length === 1 && arrows() === 2, says());
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); await wait(200);
    ok('…Escape does nothing to a trigger', !!TGT && stackItems().length === 1);
    nb().click(); await until(() => !stackItems().length, 3000);
    ok('…Done lets it resolve: both are tapped', !stackItems().length && !!findInst(t.a.uid).x.tapped && !!findInst(t.b.uid).x.tapped && !findInst(t.c.uid).x.tapped);
    await tidy();

    // ---------- the bar leaves the button free in a smaller window ----------
    for (const [w, h, fits] of [[1366, 650, true], [1280, 600, true], [1024, 560, false]]) {
      document.documentElement.style.width = w + 'px'; document.documentElement.style.height = h + 'px';
      t = table(); c = await cast(longKind); el(t.a).click(); await wait(300);
      const R = q => $(q).getBoundingClientRect(), b = R('#tgBar'), g = R('#goBox'), tm = R('#tmain'), sb = R('#stackBox');
      ok(`${w} by ${h}: the bar is under the button and its neighbours, inside the table`, !!TGT && b.top >= g.bottom - 1 && b.bottom <= tm.bottom && b.height > 40, 'bar ' + Math.round(b.top) + '-' + Math.round(b.bottom) + ' button box ends ' + Math.round(g.bottom) + ' table ' + Math.round(tm.bottom));
      ok(`${w} by ${h}: the stack does not reach the button`, sb.bottom <= R('#nextBtn').top + 1, Math.round(sb.bottom) + ' / ' + Math.round(R('#nextBtn').top));
      if (fits) ok(`${w} by ${h}: everything in the bar shows without scrolling`, $('#tgBar').scrollHeight <= $('#tgBar').clientHeight + 1 && [...document.querySelectorAll('#tgBar button')].every(x => x.getBoundingClientRect().bottom <= b.bottom + 1), $('#tgBar').scrollHeight + ' / ' + $('#tgBar').clientHeight);
      await tidy();
    }
    document.documentElement.style.width = '1600px'; document.documentElement.style.height = '900px';

    // ---------- a question that comes from another computer (one target at a time) ----------
    t = table();
    const cands = [{ k: 'perm', uid: t.a.uid, p: 1 }, { k: 'perm', uid: t.b.uid, p: 1 }];
    let got = 'waiting'; farShow({ k: 'tgt', t: 'Far: choose up to one target creature', l: cands.map(x => ({ ...x, t: 'Test Bear' })), none: '', must: false, s: { opt: 1, cast: 0 } }).then(v => got = v); await wait(150);
    ok('asked from another computer, optional: the button says "No target"', lit() && /No target/.test(says()), says());
    nb().click(); await wait(150);
    ok('…and a press answers "none"', got === null, JSON.stringify(got));
    got = 'waiting'; farShow({ k: 'tgt', t: 'Far: choose target creature', l: cands.map(x => ({ ...x, t: 'Test Bear' })), none: '', must: true, s: { opt: 0, cast: 0 } }).then(v => got = v); await wait(150);
    ok('asked from another computer, needed: the button says to choose', lit() && /Choose a target/.test(says()), says());
    el(t.b).click(); await wait(150);
    ok('…and a click answers', got === 1, JSON.stringify(got));
    got = 'waiting'; farShow({ k: 'tgt', t: 'Far: choose target creature', l: cands.map(x => ({ ...x, t: 'Test Bear' })), none: '', must: false, s: { opt: 0, cast: 1 } }).then(v => got = v); await wait(150);
    ok('asked from another computer while casting: the button says Cancel', lit() && /Cancel/.test(says()), says());
    nb().click(); await wait(150);
    ok('…and a press backs out', got === null, JSON.stringify(got));
    got = 'waiting'; farShow({ k: 'tgt', t: 'Far: old page', l: cands.map(x => ({ ...x, t: 'Test Bear' })), none: 'No target', must: false }).then(v => got = v); await wait(150);
    ok('a question from a page that says nothing more: "No target" on the button, Cancel in the bar', /No target/.test(says()) && !!$('#tgNo') && !$('#tgNone'), says());
    await tidy();
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
