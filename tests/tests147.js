// @memory-storage
// Identical permanents pile up (tokens, basic lands, two of the same card) in every table style; Arena's "All attack" button;
// "Zzz" on summoning-sick creatures; the creatures that can attack glow; a permanent with a mana ability and another ability asks which.
//   bash run.sh tests147.js 300000
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    document.head.insertAdjacentHTML('beforeend', '<style>.ci,.opp,.opp>*{transition:none!important}#handbar,#tside{transition:none!important}</style>');
    const mk = (name, type, mana, text, pt, id) => ({ id: id || 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: 2, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '' });
    const forest = mk('Forest', 'Basic Land — Forest', '', '({T}: Add {G}.)'), bear = mk('Bear', 'Creature — Bear', '{1}{G}', '', '2/2'), wolf = mk('Wolf', 'Creature — Wolf', '{1}{G}', '', '2/2'),
      hasty = mk('Dasher', 'Creature — Elf', '{1}{R}', 'Haste', '1/1'), rock = mk('Statue', 'Artifact', '{2}', 'Nothing.'),
      cave = mk('Hollow Cave', 'Land', '', '{T}: Add {C}.\n{1}: Hollow Cave becomes a 2/2 creature with haste until end of turn. It\'s still a land.'),
      goblin = n => mk('Goblin', 'Token Creature — Goblin', '', '', '1/1', 'tok-gob-' + n), aura = mk('Spiked Collar', 'Enchantment — Aura', '{1}', 'Enchant creature\nEnchanted creature gets +1/+1.');
    Cards.add([forest, bear, wolf, hasty, rock, cave, aura]);
    const entries = [{ card: forest, n: 40, cmdr: false }];
    const put = (card, p, extra, tok) => { const x = inst(card, p, !!tok); delete x.sick; Object.assign(x, extra || {}); G.players[p].z.battlefield.push(x); return x; };
    const game = (n, bots = true) => { G = buildGame(['Mike', 'Ana', 'Bo', 'Cy'].slice(0, n).map((name, i) => ({ name, bot: bots && i > 0, entries })), 40, false); G.active = 0; G.phase = 'main1'; SPLIT.hover = null; atkSel = null; atkTarget = null; showTab('play'); };
    const el = uid => document.querySelector(`#table .ci[data-uid="${uid}"]`), click = async node => { node.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })); await wait(120); };
    const piles = () => [...document.querySelectorAll('#table .lstack')].map(s => s.title);
    $('#autoStep').checked = false; $('#tableView').checked = true;
    const picks = []; let asked = [];
    pickOption = async (title, labels) => { asked.push({ title, labels }); const w = picks.shift(); return w == null ? 0 : w; };
    pickPlayer = async (title, choices, def) => { asked.push({ title, choices }); return choices[0]; };

    // --- what piles up ---
    $('#tvKind').value = 'split';
    game(3);
    const g = [0, 1, 2, 3, 4].map(k => put(goblin(k), 0, { inT: 't' + k }, true));         // five Goblin tokens, each made from its own token card
    const f = [0, 1, 2].map(k => put(forest, 0, { inT: 'turn ' + k }));                       // three Forests, played on different turns
    const b = [put(bear, 0), put(bear, 0)], w1 = put(wolf, 0);
    const tapped = put(forest, 0, { tapped: true }), counter = put(goblin(9), 0, { counters: { '+1/+1': 1 } }, true);
    const collared = put(bear, 0), au = put(aura, 0, { att: collared.uid });
    render(); await wait(100);
    const pl = piles();
    ok('five identical tokens are one pile ×5, even from separate token cards', pl.includes('5 × Goblin') && !!el(g[0].uid).closest('.lstack') && el(g[0].uid).closest('.lstack') === el(g[4].uid).closest('.lstack'), pl.join(' | '));
    ok('…with a count on it', /×5/.test(el(g[0].uid).closest('.lstack').querySelector('.lcount').textContent));
    ok('three Forests played on different turns are one pile', pl.includes('3 × Forest'), pl.join(' | '));
    ok('any two identical cards pile, not only lands: two Bears', pl.some(t => /^3? ?× ?Bear|^2 × Bear$/.test(t)) && el(b[0].uid).closest('.lstack') === el(b[1].uid).closest('.lstack'), pl.join(' | '));
    ok('a Bear with an Aura on it stands on its own', !el(collared.uid).closest('.lstack') && !!el(collared.uid).closest('.attg'));
    ok('a different card is not piled with them', !el(w1.uid).closest('.lstack'));
    ok('a token with a counter stands apart from the plain ones', !el(counter.uid).closest('.lstack'));
    ok('a tapped Forest is not piled with the untapped ones', !el(tapped.uid).closest('.lstack'));
    const pile5 = el(g[0].uid).closest('.lstack'), c5 = [...pile5.querySelectorAll('.ci')];
    ok('a pile overlaps its cards: five tokens take far less room than five side by side', pile5.getBoundingClientRect().width < c5[0].getBoundingClientRect().width * 3, `${pile5.getBoundingClientRect().width} vs ${c5[0].getBoundingClientRect().width}`);
    ok('every card in the pile keeps its own id (it can be clicked, dragged and right-clicked alone)', new Set(c5.map(c => c.dataset.uid)).size === 5);
    // an opponent's tokens pile too
    [0, 1, 2].forEach(k => put(goblin(20 + k), 1, {}, true)); render(); await wait(60);
    ok('an opponent\'s tokens pile too', !!document.querySelector('#boards .opp[data-opp="1"] .lstack'));

    // a state that shows (summoning sick) keeps a card out of the pile of those that are ready
    const sickB = put(bear, 0, { sick: true }); render(); await wait(60);
    ok('a creature that is summoning sick is not piled with the ready ones', !el(sickB.uid).closest('.lstack'));
    ok('…it wears Zzz', !!el(sickB.uid).querySelector('.zzz') && /Zzz/.test(el(sickB.uid).querySelector('.zzz').textContent));
    ok('…a ready one does not', !el(b[0].uid).querySelector('.zzz'));
    const sickH = put(hasty, 0, { sick: true }), sickR = put(rock, 0, { sick: true }); render(); await wait(60);
    ok('haste means no Zzz', !el(sickH.uid).querySelector('.zzz'));
    ok('a non-creature never wears Zzz', !el(sickR.uid).querySelector('.zzz'));

    // --- the other table styles pile too ---
    for (const kind of ['pic', 'bf']) {
      $('#tvKind').value = kind; render(); await wait(150);
      const t = piles();
      ok(`table style "${kind}": the tokens, Forests and Bears are piled`, t.includes('5 × Goblin') && t.includes('3 × Forest') && t.some(x => /× Bear$/.test(x)), t.join(' | '));
    }
    $('#tvKind').value = 'split'; render(); await wait(60);

    // --- blocks are secret from the other players until every defender is done: a blocker must not give itself away by leaving its pile ---
    {
      game(2, false); const mineA = put(bear, 0), t1 = put(bear, 1), t2 = put(bear, 1);
      G.phase = 'block'; mineA.atkP = 1; mineA.atk = 'Ana'; t1.blk = mineA.uid;
      const keepNet = NET, keepOnline = G.online; NET = { me: 0 }; G.online = true; render(); await wait(60);
      ok('while blocks are secret, a blocking creature is not set apart from its identical ones', blkSecret(1) && !!el(t1.uid).closest('.lstack') && el(t1.uid).closest('.lstack') === el(t2.uid).closest('.lstack'), `${blkSecret(1)} ${piles().join(' | ')}`);
      G.blkDone = true; render(); await wait(60);
      ok('…once the step is over it shows (it stands apart)', !blkSecret(1) && !el(t1.uid).closest('.lstack'), piles().join(' | '));
      delete G.blkDone; G.online = keepOnline; NET = keepNet; G.phase = 'main1'; render(); await wait(40);
    }

    // --- the attack step: glow, All attack, and a click on one card of a pile ---
    game(2); const ready = [0, 1, 2].map(() => put(bear, 0)), slept = put(wolf, 0, { sick: true }), twin = put(wolf, 0);
    G.phase = 'attack'; render(); hintPlayable(); await wait(100);
    ok('in my attack step the creatures that can attack glow', [...ready, twin].every(x => el(x.uid).classList.contains('canatk')));
    ok('…a summoning-sick one does not', !el(slept.uid).classList.contains('canatk'));
    ok('…and nothing glows in the main phase', (() => { G.phase = 'main1'; render(); hintPlayable(); const r = !document.querySelector('#table .canatk'); G.phase = 'attack'; render(); hintPlayable(); return r; })());
    const ab = $('#atkBox [data-act="atkall"]');
    ok('there is an "All attack" button, counting those that can', !!ab && /All attack \(4\)/.test(ab.textContent), ab ? ab.textContent : 'none');
    ok('the "click a creature, then who it attacks" helper text is gone', !/Click a creature, then who it attacks/.test($('#atkBox').textContent) && ab.parentElement === $('#atkBox'), $('#atkBox').textContent);
    // one card of a pile of three
    await click(el(ready[2].uid)); hintPlayable();
    ok('a click on one card of a pile sends just that one', ready[2].atkP === 1 && ready[0].atkP == null && ready[1].atkP == null);
    ok('…it leaves the pile, which is ×2 now', piles().some(t => /^2 × Bear$/.test(t)) && !el(ready[2].uid).closest('.lstack'), piles().join(' | '));
    $('#atkBox [data-act="atkall"]').click(); await wait(250);
    ok('All attack sends in every creature that can attack', [...ready, twin].every(x => x.atkP === 1) && x0(slept), [...ready, twin, slept].map(x => x.atkP).join());
    function x0(x) { return x.atkP == null; }
    ok('…the summoning-sick one stays home', slept.atkP == null);
    ok('…and the step button counts them', /Attack with 4/.test($('#nextBtn').textContent), $('#nextBtn').textContent);
    ok('…no "All attack" when nobody is left to send', !$('#atkBox [data-act="atkall"]'));
    ok('with one opponent All attack asks nobody', !asked.some(a => /All attack/.test(a.title || '')));
    endCombat(); G.phase = 'main1';

    // with two opponents it asks who
    game(3); const t3 = [put(bear, 0), put(wolf, 0)]; G.phase = 'attack'; render(); await wait(80);
    $('#atkBox [data-act="atkall"]').click(); await wait(250);
    ok('with two opponents All attack asks who', asked.some(a => /All attack/.test(a.title || '')) && t3.every(x => x.atkP === 1), t3.map(x => x.atkP).join());
    endCombat(); G.phase = 'main1';
    // an attack limit is kept
    game(2); const lim = [put(bear, 0), put(wolf, 0)]; put(mk('Ghostly Prison Jr', 'Enchantment', '{2}', 'No more than one creature can attack you each combat.'), 1); G.phase = 'attack'; render(); await wait(80);
    $('#atkBox [data-act="atkall"]').click(); await wait(250);
    ok('"no more than one creature can attack you" is kept by All attack', lim.filter(x => x.atkP != null).length === 1, lim.map(x => x.atkP).join());
    endCombat(); G.phase = 'main1';
    // outside the attack step there is no button
    game(2); put(bear, 0); render(); await wait(60);
    ok('no All attack button in the main phase', !$('#atkBox [data-act="atkall"]'));

    // --- a click on a permanent with a mana ability and another ability asks which ---
    game(2); const land = put(forest, 0), cv = put(cave, 0); G.phase = 'main1'; render(); await wait(80);
    asked = []; picks.length = 0; picks.push(0);
    await click(el(cv.uid)); await wait(100);
    ok('Hollow Cave: a click asks which ability', asked.length === 1 && /which ability/.test(asked[0].title) && asked[0].labels.length === 2 && /Tap for mana/.test(asked[0].labels[0]) && /becomes a 2\/2 creature/.test(asked[0].labels[1]), JSON.stringify(asked));
    ok('…choosing mana taps it for mana', cv.tapped && poolOf(G.players[0]).C === 1, `${cv.tapped} ${JSON.stringify(G.players[0].pool)}`);
    cv.tapped = false; G.players[0].pool = null; land.tapped = false; asked = []; picks.length = 0; picks.push(1);
    await click(el(cv.uid)); await settleStack();
    ok('…choosing the other ability uses it (and does not tap it for mana)', !cv.tapped && (cv.card.type + '').length > 0 && (cv.card.ovT || /Creature/.test(cv.card.type) || isCreature(cv)) && land.tapped, `${cv.tapped} ${cv.card.type} ${land.tapped}`);
    land.tapped = false; asked = [];
    await click(el(land.uid));
    ok('a plain Forest still taps straight away, with no question', asked.length === 0 && land.tapped && poolOf(G.players[0]).G === 1);
    async function settleStack() { for (let i = 0; i < 40 && (stackItems().length || resolving || tickBusy); i++) await wait(150); await wait(80); }
  } catch (e) { out.push('FAIL exception: ' + e.message + ' ' + (e.stack || '').split('\n').slice(0, 3).join(' | ')); }
  document.body.insertAdjacentHTML('beforeend', '<pre id="testout">' + esc(out.concat(window.__errs.map(e => 'ERROR ' + e)).join('\n')) + '\nEND</pre>');
}, 800));
