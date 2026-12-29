// given abilities that work on others, not on the one that has them
const n = (z, p) => G.players[p].z[z].length, X = nm => S.x(nm), bh = t => S.eq(t + ': nothing by hand', S.byHand().join(' | '), ''), J = o => JSON.stringify(o), P = p => ({ ...G.players[p].pool }), D = (a, b) => Object.keys(b).filter(k => (b[k] || 0) !== (a[k] || 0)).map(k => k + ((b[k] || 0) - (a[k] || 0))).join(' ') || '-';
const at = (a, b) => { X(a).att = X(b).uid; G.seq++; }, hit = async (who, to = 1) => { X(who).atkP = to; X(who).tapped = false; await S.to('attack'); }, cnt = (p, re) => G.players[p].z.battlefield.filter(x => re.test(x.card.name)).length, act = async (nm, re) => { G.players[findInst(X(nm).uid).p].pool = { W: 20, U: 20, B: 20, R: 20, G: 20, C: 20 }; const l = usableAbilities(X(nm), findInst(X(nm).uid).p), i = l.findIndex(a => re.test((a.label || '') + ' ' + (a.effect || ''))); if (i < 0) { S.ok(nm + ' has the ability ' + re, false, l.map(a => a.label).join(' | ')); return false; } await S.act(X(nm), i); await S.settle(); return true; };
const atk = async (...who) => { const l = who.map(n => (Array.isArray(n) ? n : [n, 1])); await S.attack(l, [], { stop: 'block' }); await S.settle(); };
const C2 = nm => X(nm).counters || {}, T = async (nm, f) => { try { await f(); } catch (e) { S.ok(nm, false, String(e && e.stack || e).slice(0, 200)); } bh(nm); }, at2 = (a, b) => { at(a, b); G.seq++; render(); }, KW = nm => S.kw(nm).split(', ').filter(Boolean).sort().join();

// what was destroyed, sacrificed, exiled "this way": tokens count too; "It gains haste." without an end; emblems of double-faced cards
const gyL = p => S.zone('graveyard', p), toks = (p = 0) => G.players[p].z.battlefield.filter(x => x.token), tk = p => toks(p).map(x => x.card.name + (isCreature(x) ? ' ' + pt(x, p || 0).join('/') : '')).sort().join(), L = () => S.life();
const ox = async t => { const y = S.put('Wastes', 0, 'battlefield'); const P = oxProgram(t); if (!P) return 'unread'; await runProgram(P, { p: 0, src: y, srcUid: y.uid, name: 'Test', x: 0, tg: [] }); await S.settle(); return ''; };
const tab = hand => { ANSWERS.length = 0; S.table({ 0: { battlefield: ['Hill Giant', 'Memnite', 'Grizzly Bears'], hand: hand || [] }, 1: { battlefield: ['Craw Wurm', 'Sol Ring'] } }); makeTok(0, { ...X('Hill Giant').card, id: 'tokk1' }, 2); makeTok(1, { ...X('Memnite').card, id: 'tokk2' }, 1); checkState(); };
const HN = () => G.players[0].z.hand.length;
await T('way', async () => {
  tab(); await ox('Destroy all creatures. You gain 1 life for each creature destroyed this way.'); S.eq('destroyed: tokens count', L(), '47/40/40');
  tab(); await ox('Destroy all creatures. Draw a card for each creature destroyed this way.'); S.eq('drawn for tokens too', HN(), 7);
  tab(); await ox('Exile all creatures. You gain 1 life for each creature exiled this way.'); S.eq('exiled: tokens count', L(), '47/40/40');
  tab(); await ox("Return all creatures to their owners' hands. You gain 1 life for each creature returned this way."); S.eq('returned: tokens count', L(), '47/40/40');
  tab(); S.say(['Hill Giant', 'Memnite']); await ox('Sacrifice any number of creatures. You gain 1 life for each creature sacrificed this way.'); S.eq('sacrificed', L(), '42/40/40');
  tab(); await ox('Destroy all artifacts. You gain life equal to the number of permanents destroyed this way.'); S.eq('artifacts', L(), '43/40/40');
  tab(); await ox('Destroy all creatures. For each creature destroyed this way, its controller creates a 2/2 green Bear creature token.'); S.eq('a Bear for each', tk(0) + '/' + tk(1), 'Bear 2/2,Bear 2/2,Bear 2/2,Bear 2/2,Bear 2/2/Bear 2/2,Bear 2/2');
  tab(); await ox('Destroy all creatures. For each creature that died this way, you gain 1 life.'); S.eq('that died this way', L(), '47/40/40');
});
for (const [c, ans, f, w] of [
  ['Fumigate', [], () => L(), '47/40/40'], ['Decree of Pain', [], () => HN(), 7], ['Bane of Progress', [], () => S.at('Bane of Progress'), 'P0 battlefield 5/5'],
  ['Reign of Terror', [0], () => L() + tk(0), '36/40/40Hill Giant 3/3,Hill Giant 3/3'], ['Mogg Infestation', ['P1'], () => tk(1), 'Goblin 1/1,Goblin 1/1,Goblin 1/1,Goblin 1/1'], ['Hellfire', [], () => L(), '30/40/40'],
  ['Terastodon', ['Sol Ring'], () => tk(1), 'Elephant 3/3,Memnite 1/1'], ["Builder's Bane", ['2', 'Memnite', 'Sol Ring'], () => L(), '39/39/40'], ['Culling Ritual', [1], () => G.players[0].pool.B + ' ' + G.players[0].pool.G, '22 20'], ['Descend upon the Sinful', [], () => tk(0) + '/' + tk(1), '/'],
  ['Martial Coup', ['5'], () => tk(0) + S.zone('battlefield', 1), 'Soldier 1/1,Soldier 1/1,Soldier 1/1,Soldier 1/1,Soldier 1/1Sol Ring'], ['Hour of Revelation', [], () => L(), '40/40/40'], ["Ruinous Ultimatum", [], () => tk(1) + '|' + S.zone('battlefield', 1), '|'],
]) await T(c, async () => { tab([c]); S.say(...ans); await S.play(c, c === 'Martial Coup' ? { x: 5 } : undefined); S.eq(c, f() + (w === '' ? ' | ' + ASK.join(' / ').slice(0, 300) : ''), w); });
await T('Helm of the Host', async () => { S.table({ 0: { battlefield: ['Helm of the Host', 'Hill Giant'] } }); X('Helm of the Host').att = X('Hill Giant').uid; await S.to('combat'); await S.settle(); await S.turn(1); S.eq('Helm of the Host: keeps haste', tk() + ' ' + [...kws(toks()[0], 0)].join(), 'Hill Giant 3/3,Hill Giant 3/3,Hill Giant 3/3 haste'); });
await T('Emblem', async () => { const e = emblemCard('Arlinn Kord // Arlinn, Embraced by the Moon', 'Creatures you control have haste.'); S.eq('the name of an emblem', e.name + trigLines(e).length, 'Emblem (Arlinn Kord)1'); });
