// @memory-storage
// Play: the split table. Your board is the whole bottom; opponents share the top; the one under the mouse or on turn grows.   bash run.sh tests32.js
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    document.head.insertAdjacentHTML('beforeend', '<style>.ci,.opp,.opp>*{transition:none!important}</style>');
    const mk = (name, type, pt) => ({ id: 'tst-' + name.toLowerCase(), name, mana: '{1}', cmc: 1, type, text: '', pt: pt || '', loy: '', img: '', sm: '', back: '' });
    const forest = mk('Forest', 'Basic Land — Forest'), bear = mk('Bear', 'Creature — Bear', '2/2'), wolf = mk('Wolf', 'Creature — Wolf', '2/2');
    Cards.add([forest, bear]);
    const entries = [{ card: forest, n: 30, cmdr: false }, { card: bear, n: 30, cmdr: false }];
    const game = n => { G = buildGame(['Mike', 'Ana', 'Bo', 'Cy', 'Di'].slice(0, n).map((name, i) => ({ name, bot: i > 0, entries })), 40, false); G.players.forEach((pl, p) => { const x = inst(bear, p); delete x.sick; pl.z.battlefield.push(x); }); SPLIT.hover = null; showTab('play'); render(); };
    const W = el => el.getBoundingClientRect().width, opp = i => $(`#boards .opp[data-opp="${i}"]`), vis = el => { if (!el || !(el.getBoundingClientRect().width > 0) || getComputedStyle(el).display === 'none') return false; for (let n = el; n && n.id !== 'boards'; n = n.parentElement) if (getComputedStyle(n).opacity === '0') return false; return true; };
    const over = el => el.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));

    ok('the split table is the only table: there is no list of styles and no "Table view" box to choose from', !$('#tvKind') && !$('#tableView') && typeof stageHTML === 'undefined');
    game(4); await wait(200);
    const top = $('#boards .splitTop'), bot = $('#boards .splitBot'), bw = W($('#boards'));
    ok('the table is divided into your opponents\' side on top and your side below', $('#boards').classList.contains('split') && !!top && !!bot && top.getBoundingClientRect().bottom <= bot.getBoundingClientRect().top + 1);
    ok('the bottom is all your own board, the full width', bot.querySelectorAll('.pboard').length === 1 && bot.querySelector('.pboard').dataset.p === '0' && W(bot.querySelector('.pboard')) > bw - 20, `${W(bot.querySelector('.pboard'))} ${bw}`);
    ok('with nobody pointed at and on your own turn, three opponents get a third of the top each', [1, 2, 3].every(i => vis(opp(i).querySelector('.pboard')) && Math.abs(W(opp(i)) - W(opp(1))) < 2) && W(opp(1)) > bw / 3 - 12, [1, 2, 3].map(i => Math.round(W(opp(i)))).join());
    over(opp(2).querySelector('.pboard')); await wait(50);
    ok('pointing at an opponent makes their board take most of the top', opp(2).classList.contains('big') && W(opp(2)) > bw * 0.7 && vis(opp(2).querySelector('.pboard')), Math.round(W(opp(2))) + ' of ' + Math.round(bw));
    ok('…and the others shrink to their names at the sides', [1, 3].every(i => opp(i).classList.contains('mini') && W(opp(i)) < 60 && !vis(opp(i).querySelector('.pboard')) && vis(opp(i).querySelector('.oppTab')) && new RegExp(G.players[i].name).test(opp(i).querySelector('.oppTab').textContent)) && opp(1).getBoundingClientRect().left < opp(2).getBoundingClientRect().left && opp(3).getBoundingClientRect().left > opp(2).getBoundingClientRect().left);
    ok('…a name tab shows that player\'s life', /♥ 40/.test(opp(1).querySelector('.oppTab').textContent));
    over(opp(3).querySelector('.oppTab')); await wait(50);
    ok('pointing at one of those names switches the big board to that player', opp(3).classList.contains('big') && W(opp(3)) > bw * 0.7 && opp(2).classList.contains('mini'));
    render(); await wait(50);
    ok('it stays that way while the game redraws', opp(3).classList.contains('big') && opp(1).classList.contains('mini'));
    $('#boards').dispatchEvent(new MouseEvent('mouseleave')); await wait(50);
    ok('moving the mouse away goes back to equal shares', [1, 2, 3].every(i => !opp(i).classList.contains('big') && !opp(i).classList.contains('mini')));
    G.active = 2; G.phase = 'main1'; render(); await wait(50);
    ok('on an opponent\'s turn their board is the big one', opp(2).classList.contains('big') && opp(1).classList.contains('mini') && opp(3).classList.contains('mini') && /TURN/.test(opp(2).querySelector('.phead').textContent));
    over(opp(1).querySelector('.oppTab')); await wait(50);
    ok('…unless you point at another: the mouse wins', opp(1).classList.contains('big') && opp(2).classList.contains('mini') && /TURN/.test(opp(2).querySelector('.oppTab').textContent));
    $('#boards').dispatchEvent(new MouseEvent('mouseleave')); await wait(50);
    ok('…and it returns to the player on turn afterwards', opp(2).classList.contains('big'));
    ok('your own board never moves: still the whole bottom', $('#boards .splitBot .pboard').dataset.p === '0' && W($('#boards .splitBot .pboard')) > bw - 20);
    ok('cards on the big board can be used as usual (they carry their ids)', !!opp(2).querySelector('.pboard .ci[data-uid]') && !!$('#boards .splitBot .ci[data-uid]'));
    ok('the by-hand buttons are tucked away while changes by hand are off', !vis($('#boards .splitBot [data-act="shuffle"]')) && !vis($('#boards .splitBot [data-act="life"]')) && !vis($('#boards .splitBot [data-act="poison"]')) && vis($('#boards .splitBot .lv')));
    $('#byHand').checked = true; render(); await wait(50);
    ok('…and come back when "Allow changes by hand" is ticked', vis($('#boards .splitBot [data-act="shuffle"]')));
    $('#byHand').checked = false;


    // --- the hand lies over the table and tucks away; one table, no boxes; poison is automatic ---
    game(4); await wait(100);
    const hb = $('#handbar'), hcs = getComputedStyle(hb), tm = $('#tmain').getBoundingClientRect();
    ok('the hand lies over the bottom of the table instead of taking its own strip', hcs.position === 'absolute' && Math.abs($('#boards').getBoundingClientRect().bottom - tm.bottom) < 2, `${hcs.position} ${$('#boards').getBoundingClientRect().bottom} ${tm.bottom}`);
    const shift = () => new DOMMatrix(getComputedStyle(hb).transform).m42;
    document.head.insertAdjacentHTML('beforeend', '<style>#handbar{transition:none!important}</style>');
    const hcards = [...hb.querySelectorAll('.hand > .ci')], front = hcards[Math.floor(hcards.length / 2)].getBoundingClientRect(), seen = (tm.bottom - front.top) / front.height;
    ok('when the mouse is not on it, it slides down so about a third of the front card shows (the same strip is nearer half of the smaller cards of a narrow window)', shift() > 80 && seen > 0.28 && seen < (hb.getBoundingClientRect().width >= 770 ? 0.4 : 0.5), `${seen.toFixed(2)} of the card, moved ${shift()}, bar ${Math.round(hb.getBoundingClientRect().width)}`);
    hb.classList.add('open');
    ok('…and it comes all the way up when it is opened', shift() === 0);
    hb.classList.remove('open');
    ok('…which is what happens while the mouse is near it', typeof handRange === 'function' && [...document.styleSheets].flatMap(s => { try { return [...s.cssRules]; } catch (e) { return []; } }).some(r => (r.selectorText || '').includes('#handbar.open') && r.cssText.includes('transform: none')));
    ok('the battlefield runs all the way down, under the hand', parseFloat(getComputedStyle($('#boards')).paddingBottom) <= 6 && Math.abs($('#boards .splitBot').getBoundingClientRect().bottom - $('#tmain').getBoundingClientRect().bottom) < 8, getComputedStyle($('#boards')).paddingBottom);
    const pb = getComputedStyle($('#boards .splitBot .pboard')), ob = getComputedStyle(opp(1).querySelector('.pboard'));
    ok('the boards are one table, not separate boxes: no borders, no gaps', pb.borderTopWidth === '0px' && ob.borderTopWidth === '0px' && pb.borderRadius === '0px' && getComputedStyle($('#boards')).gap.startsWith('0') && getComputedStyle($('#boards .pile')).borderTopColor.replace(/\s/g, '') === 'rgba(0,0,0,0)', `${pb.borderTopWidth} ${getComputedStyle($('#boards')).gap} ${getComputedStyle($('#boards .pile')).borderTopColor}`);
    ok('poison is not shown while nobody has any', !vis($('#boards .splitBot .poison')));
    const pick0 = pickOption; pickOption = async () => 0;
    const src = inst(bear, 0); delete src.sick; G.players[0].z.battlefield.push(src);
    ok('"Each opponent gets a poison counter" and "target player gets two poison counters" are understood', ['Each opponent gets a poison counter.', 'Target player gets two poison counters.', 'That player gets a poison counter.'].every(t => !effectProgram(t).manual.length));
    await runTrigger(src, 0, 'Each opponent gets two poison counters.'); for (let i = 0; i < 40 && (stackItems().length || resolving || tickBusy); i++) await wait(250);
    render(); await wait(50);
    ok('a card effect gives the poison counters by itself', G.players[1].poison === 2 && G.players[2].poison === 2 && G.players[0].poison === 0, G.players.map(p => p.poison).join());
    ok('…and then the count shows on that player\'s board, with no buttons to change it', vis(opp(1).querySelector('.oppLife .mp')) && /2/.test(opp(1).querySelector('.oppLife .mp').textContent) && !vis(opp(1).querySelector('[data-act="poison"]')));
    G.players[3].poison = 10; checkState(); render(); await wait(50);
    ok('ten poison counters and that player is out', G.players[3].lost === true);
    pickOption = pick0;
    game(2); await wait(100);
    ok('with one opponent the whole top is theirs', W(opp(1)) > W($('#boards')) - 20 && vis(opp(1).querySelector('.pboard')) && !opp(1).classList.contains('mini'));
    G.active = 1; render(); await wait(50);
    ok('…on their turn too', vis(opp(1).querySelector('.pboard')) && W(opp(1)) > W($('#boards')) - 20);
    game(5); await wait(100);
    ok('the shape is the same with four opponents: a quarter each, you below', [1, 2, 3, 4].every(i => Math.abs(W(opp(i)) - W(opp(1))) < 2) && $('#boards .splitBot .pboard').dataset.p === '0' && !$('#bfRoot, #boards .stage'), [1, 2, 3, 4].map(i => Math.round(W(opp(i)))).join());
    G.viewHand = 2; render(); await wait(50);
    ok('whoever is looking has their own board at the bottom', $('#boards .splitBot .pboard').dataset.p === '2' && !opp(2) && !!opp(0));
    try { localStorage.setItem('at-tvk', 'bf'); localStorage.setItem('at-tv', '0'); } catch { }
    render(); await wait(100);
    ok('a choice of another table style, or of no table at all, saved by an older version changes nothing', $('#boards').classList.contains('split') && !$('#bfRoot, #boards .stage'));
    try { localStorage.removeItem('at-tvk'); localStorage.removeItem('at-tv'); } catch { }
    ok('…the split table stays', $('#boards').classList.contains('split') && !!$('#boards .splitBot'));


    // --- your life at the bottom middle; nothing else in the middle of the table ---
    game(4); await wait(100);
    const ml = $('#myLife'), mr = ml.getBoundingClientRect(), tb = $('#boards').getBoundingClientRect();      // the boards: the table without the column at the right
    ok('your life total is at the bottom middle of the boards, where the hand is', vis(ml) && ml.querySelector('.lv').textContent === '40' && Math.abs(mr.left + mr.width / 2 - (tb.left + tb.width / 2)) < 30 && tb.bottom - mr.bottom < 100 && tb.bottom - mr.bottom > 30, `${Math.round(mr.left + mr.width / 2)} of ${Math.round(tb.left + tb.width / 2)}, ${Math.round(tb.bottom - mr.bottom)} from the bottom`);
    ok('…the hand covers it when the hand comes up', +getComputedStyle($('#handbar')).zIndex > +getComputedStyle(ml).zIndex);
    ok('the row with your name, mana and hand count is gone from the middle', !vis($('#boards .splitBot .phead')) && !vis($('#boards .splitBot .phead b')) && !vis($('#boards .splitBot .cnt')));
    ok('opponents show their name and a round life total at the top, like yours at the bottom', vis(opp(1).querySelector('.oppLife')) && !vis(opp(1).querySelector('.phead')) && /Ana/.test(opp(1).querySelector('.oppLife .on').textContent) && opp(1).querySelector('.oppLife .lv').textContent === '40' && opp(1).querySelector('.oppLife .lv').dataset.life === '1');
    ok('poison and floating mana only show beside your life when you have any', !ml.querySelector('.mp') && !ml.querySelector('.pool'));
    G.players[0].poison = 2; G.players[0].pool = { G: 2 }; G.players[0].life = 4; render(); await wait(50);
    ok('…then they do, and a low life total turns red', /☠ 2/.test($('#myLife .mp').textContent) && !!$('#myLife .pool') && /G/.test($('#myLife .pool').textContent) && $('#myLife').classList.contains('low') && $('#myLife .lv').textContent === '4');
    ok('life-change effects still find your total', (() => { const r = fxLifeRect(0), lv = $('#myLife .lv').getBoundingClientRect(); return !!r && r.width > 20 && Math.abs(r.left - lv.left) < 2 && Math.abs(r.top - lv.top) < 2 && Math.abs(r.left + r.width / 2 - (tb.left + tb.width / 2)) < 160 && tb.bottom - r.bottom < 130; })(), (() => { const r = fxLifeRect(0); return r ? `${Math.round(r.left + r.width / 2)} of ${Math.round(tb.left + tb.width / 2)}, ${Math.round(tb.bottom - r.bottom)} from the bottom` : 'none'; })());
    $('#byHand').checked = true; render(); await wait(50);
    ok('with "Allow changes by hand" the row and its buttons come back', vis($('#boards .splitBot .phead')) && vis($('#boards .splitBot [data-act="life"]')));
    $('#byHand').checked = false; G.players[0].pool = null;


    // --- an opponent's board is yours turned around (cards still upright) ---
    game(3); await wait(100);
    for (let k = 0; k < 2; k++) for (const p of [0, 1]) { const x = inst(k ? forest : wolf, p); G.players[p].z.battlefield.push(x); }
    render(); await wait(50);
    const top1 = sel => opp(1).querySelector(sel).getBoundingClientRect(), mine1 = sel => $('#boards .splitBot ' + sel).getBoundingClientRect();
    ok('my lands are at the back (below my creatures); an opponent\'s lands are at their back (above their creatures)', mine1('.bfrow.land').top > mine1('.bfrow:not(.land)').top && top1('.bfrow.land').top < top1('.bfrow:not(.land)').top, `${top1('.bfrow.land').top} ${top1('.bfrow:not(.land)').top}`);
    ok('my piles are in my lower left corner; theirs in their upper right', mine1('.piles').left - $('#tmain').getBoundingClientRect().left < 14 && opp(1).getBoundingClientRect().right - top1('.piles').right < 14);
    const oc = [...opp(1).querySelectorAll('.bfrow:not(.land) .ci')].map(c => c.getBoundingClientRect().left), mc2 = [...document.querySelectorAll('#boards .splitBot .bfrow:not(.land) .ci')].map(c => c.getBoundingClientRect().left);
    ok('my rows fill from the left; theirs fill from the right', mc2[1] > mc2[0] && oc[1] < oc[0] && top1('.bfrow:not(.land)').right - (oc[0] + 40) < top1('.bfrow:not(.land)').width / 2, `${mc2.join()} | ${oc.join()}`);
    const ol1 = top1('.oppLife .lv'), ob1 = opp(1).getBoundingClientRect();
    ok('their life is at their far edge: in the middle as mine is at my edge, or at the left of a narrow share, clear of their hand', ol1.top - ob1.top < 60 && ol1.top - ob1.top > 20 && (ob1.width > 400 ? Math.abs((top1('.oppLife').left + top1('.oppLife').right) / 2 - (ob1.left + ob1.width / 2)) < 6 : top1('.oppLife').left - ob1.left < 12 && top1('.oppLife').right <= ob1.right), `${Math.round(ol1.top - ob1.top)} from the top, ${Math.round(top1('.oppLife').left - ob1.left)} from the left of ${Math.round(ob1.width)}`);
    const backs = i => [...opp(i).querySelectorAll('.oppHand .ci')], rotOf = el => { const m = new DOMMatrix(getComputedStyle(el).transform); return Math.atan2(m.b, m.a) * 180 / Math.PI; };
    ok('their hand is a curve of card backs hanging in from the top: one back for each card', backs(1).length === G.players[1].z.hand.length && backs(1).every(c => c.querySelector('.cback') && !c.dataset.uid && !c.dataset.prev) && backs(1)[0].getBoundingClientRect().top < ob1.top, backs(1).length);
    ok('…curved the other way round from mine, and only peeking in', rotOf(backs(1)[0]) > 4 && rotOf(backs(1)[backs(1).length - 1]) < -4 && backs(1)[3].getBoundingClientRect().bottom - ob1.top < 45 && backs(1)[3].getBoundingClientRect().bottom - ob1.top > 10, `${rotOf(backs(1)[0]).toFixed(1)} ${Math.round(backs(1)[3].getBoundingClientRect().bottom - ob1.top)}`);
    G.players[1].z.hand.length = 2; G.players[1].poison = 3; G.players[1].life = 3; G.active = 1; render(); await wait(50);
    ok('the backs follow the hand size; poison shows beside the life; low life is red; the player on turn is gold', backs(1).length === 2 && /☠ 3/.test(opp(1).querySelector('.oppLife .mp').textContent) && opp(1).querySelector('.oppLife').classList.contains('low') && opp(1).querySelector('.oppLife').classList.contains('turn'));
    over(opp(2).querySelector('.pboard')); await wait(50);
    ok('a player shrunk to a name tab shows neither', !vis(opp(1).querySelector('.oppLife')) && !vis(opp(1).querySelector('.oppHand')) && vis(opp(1).querySelector('.oppTab')));
    $('#boards').dispatchEvent(new MouseEvent('mouseleave')); G.active = 0; G.players[1].life = 40; G.players[1].poison = 0; render(); await wait(50);
    ok('life-change effects find an opponent\'s total', (() => { const r = fxLifeRect(1); return !!r && r.width > 20 && r.top - ob1.top < 70; })());
    ok('their cards are still the right way up', getComputedStyle(opp(1).querySelector('.pboard .ci')).transform === 'none' && getComputedStyle(opp(1).querySelector('.pboard')).transform === 'none');


    // --- the change of size is smooth ---
    { const rules = [...document.styleSheets].flatMap(s => { try { return [...s.cssRules]; } catch (e) { return []; } });
      const oppRule = rules.find(r => r.selectorText === '.opp' && /transition/.test(r.cssText));
      ok('an opponent\'s share of the top glides to its new size instead of jumping', !!oppRule && /flex-grow/.test(oppRule.style.transition) && parseFloat((oppRule.style.transition.match(/([\d.]+)s/) || [])[1]) >= 0.25, oppRule && oppRule.style.transition);
      ok('…the board fades out as it narrows and the name fades in', rules.some(r => /\.opp\s*>\s*\.pboard/.test(r.selectorText || '') && /opacity/.test(r.style.transition || '')) && getComputedStyle(opp(1).querySelector('.oppTab')).position === 'absolute');
      game(4); await wait(50); G.active = 0; render(); G.active = 2; let before = null; const orig = splitApply; splitApply = function () { before = [1, 2, 3].map(i => opp(i).className.replace(/\s+/g, ' ').trim()).join('|'); return orig.apply(this, arguments); };
      render(); splitApply = orig; await wait(50);
      ok('a change of turn is drawn first as it was, then moved, so it glides too', before === 'opp|opp|opp' && opp(2).classList.contains('big') && opp(1).classList.contains('mini'), before);
      G.active = 0; render(); await wait(50); }


    // --- the next-step button is grey when it is not yours, and says what is happening ---
    game(3); await wait(100);
    const nb2 = $('#nextBtn');
    ok('on my own turn the button is gold and can be pressed', !nb2.disabled && !nb2.classList.contains('waiting') && /Go to combat/.test(nb2.textContent));
    G.active = 1; G.phase = 'main1'; render(); await wait(50);
    ok('on an opponent\'s turn it is grey, can\'t be pressed, and says whose step it is', nb2.disabled && nb2.classList.contains('waiting') && /^Ana · Main phase$/.test(nb2.textContent) && getComputedStyle(nb2).cursor === 'default', nb2.textContent);
    const greyBg = getComputedStyle(nb2).backgroundColor;
    G.phase = 'attack'; render(); await wait(30); const t1 = nb2.textContent; G.phase = 'end'; render(); await wait(30);
    ok('…and it follows them from step to step', t1 === 'Ana · Attacking' && nb2.textContent === 'Ana · End step', `${t1} | ${nb2.textContent}`);
    const p0 = phase(); nb2.click(); await wait(100);
    ok('…pressing it does nothing', phase() === p0 && G.active === 1, `${p0} -> ${phase()} ${G.active} :: ${G.log.slice(-4).map(l => l.msg).join(' | ')}`);
    G.active = 0; G.phase = 'main1'; render(); await wait(50);
    ok('back on my turn it is gold again', !nb2.disabled && getComputedStyle(nb2).backgroundColor !== greyBg && /Go to combat/.test(nb2.textContent));
    const sp = inst(mk('Zap', 'Instant'), 0); G.players[0].z.stack.push(sp); (G.stk = G.stk || []).push(sp.uid); render(); await wait(50);
    const pr = prioSeat();
    ok('while something is on the stack it passes priority if it is mine, else it is grey and says who has priority', pr >= 0 && canControl(pr) ? !nb2.disabled && nb2.dataset.act === 'pass' && /Pass priority/.test(nb2.textContent) : nb2.disabled && /has priority|Resolving/.test(nb2.textContent), `${pr} ${nb2.textContent}`);
    removeFromStack(sp.uid); render(); await wait(50);

    // --- one button on the table; the rest is in the game menu; tabs are put away during a match ---
    game(3); await wait(100);
    const go = $('#goBox'), nb = $('#nextBtn'), side = $('#tside'), offX = () => new DOMMatrix(getComputedStyle(side).transform).m41;
    document.head.insertAdjacentHTML('beforeend', '<style>#tside{transition:none!important}</style>');
    ok('the side panel is gone from the table', offX() > 200 && !side.classList.contains('open') && $('#tmain').getBoundingClientRect().width > $('#table').getBoundingClientRect().width - 4, `${offX()} ${$('#tmain').getBoundingClientRect().width} ${$('#table').getBoundingClientRect().width}`);
    ok('one "go to" button sits on the table at the right', go.contains(nb) && vis(nb) && /Go to combat/.test(nb.textContent) && go.querySelectorAll('button.primary').length === 1 && nb.getBoundingClientRect().right > $('#tmain').getBoundingClientRect().right - 30, nb.textContent);
    ok('…with the turn and step in small print above it', /Turn 1 · Mike · Main 1/.test($('#goCap').textContent), $('#goCap').textContent);
    nb.click(); await wait(200);
    ok('pressing it goes to the next step, and its words change', phase() === 'attack' && /No attack|Attack/.test(nb.textContent), `${phase()} ${nb.textContent}`);
    ok('the attack box sits by the button, with All attack and no "click a creature, then who" helper text', go.contains($('#atkBox')) && !!$('#atkBox [data-act="atkall"]') && !/Click a creature, then who it attacks/.test($('#atkBox').textContent), $('#atkBox').textContent);
    G.phase = 'main1'; render();
    $('#sideBtn').click(); await wait(50);
    ok('the ☰ button opens the game menu with everything else', side.classList.contains('open') && offX() === 0 && ['#rulesOn', '#byHand', '#log', '[data-act="quit"]', '[data-act="endturn"]', '#phases'].every(s => side.querySelector(s)));
    $('#sideX').click(); await wait(50);
    ok('…and ✕ closes it', !side.classList.contains('open') && offX() > 200);
    const nav = document.querySelector('nav');
    ok('during a match the Cards, Decks, Play and Rules tabs are not shown', document.body.classList.contains('inmatch') && getComputedStyle(nav).display === 'none');
    showTab('decks'); await wait(50);
    ok('…and the other pages can\'t be opened', $('#play').classList.contains('on') && !$('#decks').classList.contains('on'));
    G.players[1].lost = true; G.players[2].lost = true; checkState(); render(); await wait(100);
    ok('when the game is won the tabs come back', G.over === true && !document.body.classList.contains('inmatch') && getComputedStyle(nav).display !== 'none');
    showTab('decks'); await wait(50);
    ok('…and work again', $('#decks').classList.contains('on'));
    showTab('play'); game(2); await wait(100);
    const cb0 = confirmBox; confirmBox = async () => true;
    ok('a new game hides them again', getComputedStyle(nav).display === 'none');
    $('#tside [data-act="quit"]').click(); await wait(300);
    ok('ending the game from the menu brings them back too', !G && !document.body.classList.contains('inmatch') && getComputedStyle(nav).display !== 'none', `${!!G} ${document.body.className}`);
    confirmBox = cb0;
  } catch (e) { out.push('EXCEPTION ' + e.message + '\n' + (e.stack || '')); }
  document.body.insertAdjacentHTML('beforeend', '<pre id="testout">' + esc(out.concat(window.__errs.map(e => 'ERROR ' + e)).join('\n')) + '\nEND</pre>');
}, 1500));
