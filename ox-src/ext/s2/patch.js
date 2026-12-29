module.exports = [
  // amounts and conditions that only the lines of s2 speak of
  ['p5', "case 'neg': return -N(q.a);", "case 'neg': return -N(q.a); case 's2': return EXP.s2num(X, q, r);"],
  ['p5', "case 'coins': return X.flips.length > 0", "case 's2': return inv(EXP.s2cond(X, c)); case 'not': return !cond(X, c.x); case 'coins': return X.flips.length > 0"],
  // a line of several sentences, some carried out by the game above and some only here: only the latter are at work here
  ['x4', "{ r = lineSt(line) || lineSt(line.split(card.name.split(' // ')[0]).join('~')); if (r && gs", "{ r = lineSt(line) || lineSt(line.split(card.name.split(' // ')[0]).join('~')) || EXP.parts(line, card); if (r && gs"],
  ['p6', "if ((pl.energy || 0) < e) return; pl.energy -= e; X.did = true;", "if ((pl.energy || 0) < e) return; EXP.nrgSpent(G.players.indexOf(pl), e); pl.energy -= e; X.did = true;"],
  // "Add X mana …. Spend this mana only to cast creature spells.": the second sentence knows which mana was added by the first
  ['p6', "disc: null, hurt: [], ...(opt.src ?", "disc: null, hurt: [], ...(X.addedMana ? { addedMana: X.addedMana } : {}), ...(opt.src ?"],
  // "can't be sacrificed", "can't cause you to sacrifice / discard", "can't search libraries"
  ['p6', "    async sac(X, n) {\n      let l = await objs(X, n.o, { verb: 'sacrifice', mine: true, want: 'low', z: 'battlefield' }); l = l.filter(r => onBF(r) && r.p === X.by);", "    async sac(X, n) {\n      if (EXP.noEdict(X.by, X.me)) { say(X, nm(X.by) + ' can\\'t be made to sacrifice that way'); X.n = 0; X.did = false; return; }\n      let l = await objs(X, n.o, { verb: 'sacrifice', mine: true, want: 'low', z: 'battlefield', only: r => !EXP.noSac(r.x, r.p) }); l = l.filter(r => onBF(r) && r.p === X.by && !EXP.noSac(r.x, r.p));"],
  ['p6', "    async discard(X, n) {\n", "    async discard(X, n) {\n      if (EXP.noEdict(X.by, X.me, 1)) { say(X, nm(X.by) + ' can\\'t be made to discard that way'); X.n = 0; X.did = false; return; }\n"],
  ['p6', "        if (n.z.includes('library')) watchSearch(X.by === p ? p : p);", "        X.s2lib = null; if (n.z.includes('library') && await EXP.noSearch(X.by, X.me, p)) { if (n.z.length < 2) continue; X.s2lib = p; } else if (n.z.includes('library')) watchSearch(X.by === p ? p : p);"],
  ['p6', "if (land) { if (p === G.active) { moveInst(", "if (land) { if (p === G.active && !EXP.landWhy(f0.x, p, z) && !EXP.noLands(p)) { moveInst("],
  ['p6', "const l = n.z.flatMap(z => G.players[p].z[z].map(x => ({ uid: x.uid, x, p, zone: z })))", "const l = n.z.filter(z => z !== 'library' || X.s2lib !== p).flatMap(z => G.players[p].z[z].map(x => ({ uid: x.uid, x, p, zone: z })))"],
  // "~ can't attack or block unless …": the condition belongs to each part of the line
  ['x4', "return q ? { ...q, if: [...(q.if || []), cd] } : null; };", "return q ? { ...q, if: [...(q.if || []), cd], ...(q.k === 'many' ? { l: q.l.map(e => ({ ...e, if: [...(e.if || []), cd] })) } : {}) } : null; };"],
  // what an ability was paid with: "the exiled card", "the creature tapped this way"
  ['p5', "if (c.spell != null) mention(X, [c.spell]);", "if (c.s2t) EXP.payTags(X, c); if (c.spell != null) mention(X, [c.spell]);"],
  // "Creature spells of the chosen type cost …": once a type is chosen the page fills it in ("Creature Elf spells cost …"); the printed words are the ones that were read
  ['x4', "for (const line of z === 'battlefield' ? linesOf(x) : trigLines(x.card)) {\n            const s = stLine(line, x.card); if (!s) continue;", "for (const line of z === 'battlefield' ? EXP.printed(x) : trigLines(x.card)) {\n            const s = stLine(line, x.card); if (!s) continue;"],
];
