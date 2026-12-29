// [what the page says now, what it says afterwards]
module.exports = [
  // what happened this turn and last turn is written down (OX.e3Ev): "if a creature died this turn", "for each card put into your graveyard from the battlefield this turn"
  ["  if (WAY && G.rules && !x.abil && fromZone !== toZone)", "  e3Ev('mv', x, fromP, fromZone, toZone, toP);\n  if (WAY && G.rules && !x.abil && fromZone !== toZone)"],
  ["  if (toZone === 'battlefield' && fromZone !== 'battlefield') { x.sick = true;", "  if (G.rules && toZone === 'battlefield' && fromZone !== 'battlefield') e3Ev('in', x, toP, fromZone);\n  if (toZone === 'battlefield' && fromZone !== 'battlefield') { x.sick = true;"],
  ["  if (G.rules) together(() => [...made, ...also]", "  if (G.rules) [...made, ...also].forEach(t => e3Ev('in', t, p, 'token'));\n  if (G.rules) together(() => [...made, ...also]"],
  ["function ctrPut(x, p, kind, n, by) {\n", "function ctrPut(x, p, kind, n, by) {\n  e3Ev('ctr', x, p, by == null ? p : by, kind, n);\n"],
  ["  if (!x.faceDown) for (const line of linesOf(x)) { const m = line.match(/^when(?:ever)? you sacrifice (?:~|it|", "  e3Ev('sac', x, p);\n  if (!x.faceDown) for (const line of linesOf(x)) { const m = line.match(/^when(?:ever)? you sacrifice (?:~|it|"],
  ["  const ap = at[0].p;\n  G.players[ap].atkT = turnKey();", "  const ap = at[0].p;\n  OX.e3Atk(at);\n  G.players[ap].atkT = turnKey();"],
  ["  for (const a of attackers()) {\n    const bl = blockersOf(a.x.uid); if (!bl.length) continue;\n", "  if (G.rules) OX.e3Blk();\n  for (const a of attackers()) {\n    const bl = blockersOf(a.x.uid); if (!bl.length) continue;\n"],
  ["function prevButOne(t, n, name, src, combat) {\n", "function prevButOne(t, n, name, src, combat) { return OX.e3Hurt(t, src, combat, e3PrevOne(t, n, name, src, combat)); }\nfunction e3PrevOne(t, n, name, src, combat) {\n"],

  ["async function castTriggers(uid, p, fromZone) {\n", "async function castTriggers(uid, p, fromZone) {\n  { const q = findInst(uid); if (q) e3Ev('cast', q.x, p, fromZone); }\n"],
  ["pushAbility(y, q, m[3], { ctx: { hitP: p, ...(x ? { disc: x.uid } : {}) }, kind: 'trig' });\n    }\n  }));\n", "pushAbility(y, q, m[3], { ctx: { hitP: p, ...(x ? { disc: x.uid } : {}) }, kind: 'trig' });\n    }\n  }));\n  e3Ev('disc', x, p);\n"],
  ["  faceUpNow(x); bandSync(x);\n", "  faceUpNow(x); bandSync(x); e3Ev('up', x, p);\n"],
  ["'exLv', 'stHad',", "'exLv', 'stHad', ...E3_LV,"],
  ["function watchLandPlay(p, uid) {", "function watchLandPlay(p, uid) { { const q = findInst(uid); if (q) e3Ev('e3land', q.x, p); }"],
  // damage: changed, dealt to something else instead, prevented (OX.e3Mod, OX.e3Redir, OX.e3Prev)
  ["function dmgChange(n, sx, sp, tgt, combat) {\n  if (!G.rules || !(n > 0) || !sx) return n;\n", "function dmgChange(n, sx, sp, tgt, combat) {\n  if (!G.rules || !(n > 0) || !sx) return n;\n  n = OX.e3Mod(n, sx, sp, tgt, combat);\n"],
  ["  if (!G.rules || !(n > 0) || !t) return n;\n  if (t.card && shieldTake(", "  if (!G.rules || !(n > 0) || !t) return n;\n  n = OX.e3Redir(t, n, name, src, !!combat); if (!(n > 0)) return 0;\n  if (t.card && shieldTake("],
  ["  if (G.noPrev === now || unpreventable(src, combat)) return n;\n  if (!t.card && t.protE)", "  if (G.noPrev === now || unpreventable(src, combat)) return n;\n  n = OX.e3Prev(t, n, name, src, !!combat); if (!(n > 0)) return 0;\n  if (!t.card && t.protE)"],
  // a permanent that becomes something else: what overCard does not know (OX.e3Over), and a */* card whose power and toughness were set
  ["if (col != null) out.colSet = col;\n      return out;", "if (col != null) out.colSet = col;\n      return OX.e3Over(c, out, list);"],
  ["const cda = x.faceDown ? null : cardGrants(x.card).cda", "const cda = x.faceDown || x.card.e3pt || x.card.e3dyn ? null : cardGrants(x.card).cda"],
  ["  if (cda && bonDepth < 2) {", "  if (x.card.e3dyn && !x.faceDown && !x.card.e3pt) out.star = OX.e3Star(x, p);\n  if (cda && bonDepth < 2) {"],
  // attacking and blocking: rules that effects have made (OX.e3Combat), somebody else choosing (OX.e3Blocks), more phases (OX.e3Next, OX.e3AfterC)
  ["  if (x.suspected) out.push({ k: 'noBlock', y: x, q: p });", "  if (x.e3B || G.e3G) OX.e3Combat(x, p, out);\n  if (x.suspected) out.push({ k: 'noBlock', y: x, q: p });"],
  ["function attackWhyNot(x, p, def) {\n", "function attackWhyNot(x, p, def) {\n  { const w = OX.e3NoAtk(x, p, def); if (w) return w; }\n"],
  ["  if (a.unbl && a.unbl === turnKey()) return", "  { const w = OX.e3NoBlk(b, bp, a, ap); if (w) return w; }\n  if (a.unbl && a.unbl === turnKey()) return"],
  ["function blockReqMissing(only) {\n", "function blockReqMissing(only) {\n  { const w = OX.e3BlkReq(only); if (w) return w; }\n"],
  ["    const single = a => !kws(a.x, a.p).has('menace');", "    OX.e3BotBlk(d);\n    const single = a => !kws(a.x, a.p).has('menace');"],
  ["      botBlocks();\n", "      if (!OX.e3Blocks()) botBlocks();\n"],
  ["function nextPhase() {\n  if (!G.rules) return;\n", "function nextPhase() {\n  if (!G.rules || OX.e3Wait()) return;\n"],
  ["  emptyPools();\n  if (cur === 'upkeep' && G.rules && G.extraUpk", "  emptyPools(); if (OX.e3Next(cur)) { render(); return; }\n  emptyPools();\n  if (cur === 'upkeep' && G.rules && G.extraUpk"],
  ["log('No attackers'); G.phase = 'main2'; stepTriggers('main2Mine', 'main2Any'); }", "log('No attackers'); if (!OX.e3AfterC()) { G.phase = 'main2'; stepTriggers('main2Mine', 'main2Any'); } }"],
  ["delete G.dmgOk; G.phase = 'main2'; stepTriggers('main2Mine', 'main2Any'); }\n", "delete G.dmgOk; if (!OX.e3AfterC()) { G.phase = 'main2'; stepTriggers('main2Mine', 'main2Any'); } }\n"],
  // a legend called by its first name in more places: "dealt to Vraska, ...", "if Rasputin started the turn untapped"
  ["\"\\\\b(?=(?:'s)? (?:enters|dies|attacks|blocks|deals|becomes|leaves|is |or another|gets|has|can't|and )|'s )\"", "\"\\\\b(?:(?=(?:'s)? (?:enters|dies|attacks|blocks|deals|becomes|leaves|is |or another|gets|has|can't|and |started )|'s )|(?<=\\\\b(?:to|from) [A-Z][^ ]*(?: [^ ]+){0,3})(?=[,:]| this turn))\""],
  // protection from creatures of certain players (Crypsis); a melded permanent (OX e3meld)
  ["    if (q === 'everything') return q;\n    if (/^player:", "    if (q === 'everything') return q;\n    if (q.startsWith('e3c:')) { const sf = findInst(s.uid); if (sf && isCreature(s) && q.slice(4).split(',').includes(String(sf.p))) return \"an opponent's creature\"; continue; }\n    if (/^player:"],
  ["if (x.mut && !x.faceDown) c = mutCard(x, c);", "if (x.mut && !x.faceDown) c = x.mut[0].mc || mutCard(x, c);"],
  // how a spell was paid for: how much of each colour, snow, Treasures (OX.e3Paid)
  ["- (left[ch] || 0) > 0);\n", "- (left[ch] || 0) > 0);\n    OX.e3Paid(cf, plan, pool0, made, left);\n"],
  // regenerating is written down; "the next time it would be destroyed this turn, remove all damage marked on it instead" (Pyramids)
  ["function regenerate(x, p) {\n", "function regenerate(x, p) {\n  e3Ev('reg', x, p);\n"],
  ["function spared(x, p, noRegen) {\n", "function spared(x, p, noRegen) {\n  if (OX.e3Spare(x)) return true;\n"],
  // "the next time you would lose the game this turn, instead ..." (Stunning Reversal)
  ["function cantLose(i) {\n  if (!G || !G.rules) return '';\n", "function cantLose(i) {\n  if (!G || !G.rules) return '';\n  { const w = OX.e3Stay(i); if (w) return w; }\n"],
  // phased out until something leaves the battlefield (Out of Time); under whose control a creature enters (Gather Specimens)
  ["  back.forEach(x => phaseIn(x, p));", "  back.filter(x => !OX.e3Held(x)).forEach(x => phaseIn(x, p));"],
  ["      // cards only go to their owner's hand/library/graveyard/exile\n", "      // cards only go to their owner's hand/library/graveyard/exile\n  if (G.rules && toZone === 'battlefield') toP = OX.e3Enters(x, toP, fromZone, toZone);\n"],
  ["function makeTok(p, card, n, tapped) {\n", "function makeTok(p, card, n, tapped) {\n  if (G.rules) p = OX.e3TokP(p, card);\n"],
  // retrace given to the cards in a graveyard (Wrenn and Six)
  ["(land && gyLands(p)))) return [];", "(land && gyLands(p)) || OX.e3Retr(x, p))) return [];"],
  ["      if (hasKwLine(c, 'retrace')) add.push(", "      if (hasKwLine(c, 'retrace') || OX.e3Retr(x, f.p)) add.push("],
  // a target that another player chooses (OX.e3Pick); how much life a "whenever you gain/lose life" ability is about
  ["    if (pl.bot) pick = botTarget(prog, i, cands, p, pol);\n", "    if (sp.ox && sp.ox.e3c) { pick = await OX.e3Pick(prog, i, cands, p, src, pol); if (!pick) return null; }\n    else if (pl.bot) pick = botTarget(prog, i, cands, p, pol);\n"],
  ["if (d > 0 && !pl.lost) gainedLife(i, d); else if (d < 0) lostLife(i, -d);", "OX.e3Life(Math.abs(d)); try { if (d > 0 && !pl.lost) gainedLife(i, d); else if (d < 0) lostLife(i, -d); } finally { OX.e3Life(null); }"],
  ["  if (DRAWTRIG && extra.kind === 'trig') a.abil.fromDraw = true;", "  OX.e3Amt(a.abil);\n  if (DRAWTRIG && extra.kind === 'trig') a.abil.fromDraw = true;"],
  // "The chosen creature" after bolster; a token whose power and toughness the game works out itself needs no note
  ["{ const k = putCounters(x, c.p, '+1/+1', n, c.p); say(`bolster", "{ last = { k: 'perm', uid: x.uid, p: c.p, pw: [0, 0] }; const k = putCounters(x, c.p, '+1/+1', n, c.p); say(`bolster"],
  ["      if (GY_KW.test(l.replace(/\\.$/, ''))) continue;", "      if (card.e3dyn && l.includes(' power')) continue;\n      if (GY_KW.test(l.replace(/\\.$/, ''))) continue;"],
  // one player plays another one's turn (Mindslaver, Worst Fears): whose seat this browser plays, who holds the screen; a computer player that controls somebody lets the turn go by
  ["&& !G.players[seat].bot && gateFor !== seat;", "&& !G.players[seat].bot && OX.e3Gate(gateFor) !== OX.e3Gate(seat);"],
  ["  const pl = G.players[seat], first = gateFor < 0, g = $('#passgate');\n", "  const pl = G.players[OX.e3Gate(seat)], first = gateFor < 0, g = $('#passgate');\n"],
  ["NET.me = G.players.findIndex(p => p.cid === NET.cid);", "NET.me = OX.e3Me(G.players.findIndex(p => p.cid === NET.cid));"],
  ["forfeit(NET.me)", "forfeit(OX.e3Own(NET.me))"],
  ["  if (ph === 'main1' || ph === 'main2') {\n    if ((pl.landsPlayed || 0) < landLimit(p)) {\n", "  if (OX.e3Idle(p) && ['main1', 'main2', 'attack'].includes(ph)) return nextPhase();\n  if (ph === 'main1' || ph === 'main2') {\n    if ((pl.landsPlayed || 0) < landLimit(p)) {\n"],
  // the result of a die rolled by the engine, for "where X is the result"
  ["rolls a d${n}: ${r}`); } break;", "rolls a d${n}: ${r}`); OX.e3Rolled(r); } break;"],
  // state-based actions wait until the whole effect has been carried out (rule 704.4)
  ["case 'ox': await OX.exec(s, prog, c); break;", "case 'ox': OX.e3In(1); try { await OX.exec(s, prog, c); } finally { OX.e3In(-1); } break;"],

  // a delayed trigger that waited for "attacks and is not blocked" or "becomes blocked" resolves before damage, like the printed ones
  ["nb += watchUnblocked(); if (nb) {", "nb += watchUnblocked(); if (nb || stackItems().length) {"],
  // who crewed a Vehicle this turn
  ["    log(`${pl.name} crews ${c.name} with", "    OX.e3Crew(x0, crew);\n    log(`${pl.name} crews ${c.name} with"],
  // what a creature devoured (Voracious Dragon counts the Goblins)
  ["if (g && g.zone === 'battlefield' && g.p === p) { watchSac(g.x, p); toGrave(g.x); k++; }", "if (g && g.zone === 'battlefield' && g.p === p) { OX.e3Dev(x, g.x); watchSac(g.x, p); toGrave(g.x); k++; }"],
  // how many cards were looked at while scrying
  ["const look = pl.z.library.slice(0, n); let keep = [], away = [];", "const look = pl.z.library.slice(0, n); let keep = [], away = []; if (!sv) G.e3sc = look.length;"],
  // Dovin Baan's emblem: no more than two permanents untap
  ["  if (!G.rules) { x.tapped = false; return; }\n  if (x.frozen)", "  if (!G.rules) { x.tapped = false; return; }\n  if (OX.e3NoUn(x, p)) return;\n  if (x.frozen)"],
  // a creature that becomes tapped: how often this turn
  ["      x.tapSeen = now;\n      if (!now) G.players", "      x.tapSeen = now; OX.e3Tapped(x, now);\n      if (!now) G.players"],
  // counters such as +1/+0 or -0/-1 count for power and toughness
  ["const bonNOf = x => Array.isArray(x.bonN)", "const bonNOf = x => { const a = bonN0(x), b = OX.e3Cp(x); return [a[0] + b[0], a[1] + b[1]]; };\nconst bonN0 = x => Array.isArray(x.bonN)"],
  // a changeling is every creature type, not a Room, a Curse or an Island
  ["|food|clue|saga)$/i;\nfunction isSub", "|food|clue|saga|room|curse|shrine|class|case|role|background|rune|cartouche|fortification|contraption|attraction|map|blood|powerstone|junk|bobblehead|gate|desert|cave|lair|locus|sphere|town|cloud|planet|spacecraft|island|swamp|mountain|forest|plains|incubator)$/i;\nfunction isSub"],
  // enters with counters such as +1/+0
  ["([a-z+/1-]+) counters? on (?:it|him|her|them)(?: equal to", "([a-z+/0-9-]+) counters? on (?:it|him|her|them)(?: equal to"],
  // what was sacrificed is known to "whenever you sacrifice a creature, exile it"
  ["several(y, 'omSac'))) trig(y, q, m[4], { hitP: p });", "several(y, 'omSac'))) trig(y, q, m[4], { hitP: p, ent: x.uid });"],
  // how an activated ability was paid for (Paragon of Modernity)
  ["  const paid = applyPlan(p, plan);\n  for (const fn of wardPays)", "  const e3p0 = { ...poolOf(pl) }, paid = applyPlan(p, plan); OX.e3Act(x0, plan, e3p0, pl.pool || {});\n  for (const fn of wardPays)"],
  // a turn without power-up abilities (Kang)
  ["  const o = (ab.only || '').toLowerCase(); if (!o) return '';", "  if (OX.e3NoAct(ab)) return \"Power-up abilities can't be activated this turn\";\n  const o = (ab.only || '').toLowerCase(); if (!o) return '';"],
  // escalate paid by tapping creatures (Collective Effort)
  ["    await teamAsk();\n    if (teamXs && teamXs.length)", "    if (modes && modes.length > 1 && String(c.text || '').includes('Escalate—Tap an untapped creature you control')) {\n      const n = modes.length - 1, opts = pl0.z.battlefield.filter(y => isCreature(y) && !y.tapped); if (opts.length < n) { toast(`${c.name}: tap ${n} untapped creature${n === 1 ? '' : 's'} for the extra modes (escalate) — you don't have that many`, 3600); return; }\n      let xs = opts.slice(0, n); if (opts.length > n) { const got = await pickMany(`${c.name}: escalate — tick ${n} creature${n === 1 ? '' : 's'} to tap.`, opts.map(y => `<span data-prev=\"${esc(y.card.id)}\">${esc(y.card.name)}</span>`), opts.map((y, i) => i < n)); if (!got || got.length !== n) return; xs = got.map(i => opts[i]); }\n      note += ', escalate'; pays.push(tapAll(xs, 'escalate'));\n    }\n    await teamAsk();\n    if (teamXs && teamXs.length)"],
  // …and its line has nothing to do when the spell resolves
  ["  if (/^as an additional cost to cast this spell, /i.test(s) && (addlParse(s)", "  if (s.startsWith('Escalate—Tap an untapped creature you control')) return one({ op: 'noop' });\n  if (/^as an additional cost to cast this spell, /i.test(s) && (addlParse(s)"],
  // "Whenever a player attacks with …, that player": the one who attacks
  ["if (!whoFits(m[1], q, ap)) return;", "if (!whoFits(m[1], q, ap)) return;\n      if (!m[1].toLowerCase().startsWith('you') && !line.includes(' attacks a player')) { const l = m[2] ? at.filter(a => m[3].toLowerCase() === 'creatures' || fitsPhrase('a', oneOf(m[3]), a.x, a.p, y, q)) : at; if (!m[2] || l.length >= num(m[2])) trig(y, q, m[4], { hitP: ap, cnt: l.length }); return; }"],
  // a token called like its own creature type ("each other Rat you control" on a Rat): that word is the type, not the token
  ["const n = card.name.split(' // ')[0], short = n.split(',')[0];", "const n0 = card.name.split(' // ')[0], sub0 = /*detect*//^Token\\b/.test(card.type || '') ? ' ' + (card.type.split('—')[1] || '').trim() + ' ' : '';\n    const n = /*detect*/new RegExp('becomes? an? ' + n0 + ' in addition to ').test(card.text || '') || sub0.includes(' ' + n0 + ' ') && new RegExp('(?:other |non-?|each |another |an? |of )' + n0 + '(?:s|\\\\b)').test(card.text || '') ? '(its name)' : n0, short = n.split(',')[0];"],
];
