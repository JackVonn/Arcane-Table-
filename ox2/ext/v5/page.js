// "As this land enters, you may reveal an Island or Swamp card from your hand. If you don't, this land enters tapped.": the player is asked
function v5Reveal(x, p, has) {
  const pl = G.players[p], nm = x.card.name, up = () => log(`${nm} enters untapped (${pl.name} reveals ${has.card.name})`, 't');
  if (!G.rules || pl.bot || !canControl(p)) return up();
  x.tapped = true;
  Promise.resolve(confirmBox(`${nm}: reveal ${has.card.name} from your hand? If you don't, it enters tapped.`)).then(yes => { const cur = findInst(x.uid); if (yes && cur && cur.zone === 'battlefield') { cur.x.tapped = false; cur.x.tapSeen = false; up(); } else log(`${nm} enters tapped (${pl.name} doesn't reveal a card)`); render(); });
}
// A Class gains its levels one at a time, only in your own main phase with an empty stack (rule 716.2)
abOnlyWhy = (f => (ab, x, q) => {
  const r = f(ab, x, q), m = r || !G || !G.rules || !ab || ab.kind !== 'act' ? null : String(ab.effect || '').match(/^Level (\d+)$/); if (!m || !x || !x.card) return r;
  const lv = x.level || 1; if (+m[1] !== lv + 1) return x.card.name + ' is level ' + lv + (+m[1] > lv ? ': it becomes level ' + (lv + 1) + ' next' : ' already');
  return q === G.active && /^main/.test(phase()) && !stackItems().length ? r : 'A level is gained only in your own main phase while the stack is empty';
})(abOnlyWhy);
// "As long as Grist isn't on the battlefield, it's a 1/1 Insect creature in addition to its other types.": everywhere else the card itself is one (Raise Dead, Eldritch Evolution, creature spells)
let V5OFF = false;
const V5OFFT = /isn't on the battlefield, it's an? (\d+)\/(\d+) ([A-Z][a-z]+) creature in addition to its other types/, v5Off = x => {
  const m = !x || x.v5on || x.token || x.copy || x.abil || x.base || !x.card ? null : String(x.card.text || '').match(V5OFFT); if (!m) return x;
  V5OFF = true; x.v5on = x.card; const [a, b] = String(x.card.type).split(' — '); x.card = { ...x.card, type: a.replace(/(?=Planeswalker|Artifact|Enchantment|Land)/, 'Creature ') + ' — ' + (b ? b + ' ' : '') + m[3], pt: m[1] + '/' + m[2] }; return x;
}, v5On = x => { if (x && x.v5on) { x.card = x.v5on; delete x.v5on; } };
inst = (f => (c, o, t = false) => t ? f(c, o, t) : v5Off(f(c, o, t)))(inst);
moveInst = (f => (u, p, z, ...r) => { const g = findInst(u); if (g && z === 'battlefield') v5On(g.x); if (g && g.zone === 'stack' && z !== 'battlefield') delete g.x.abP; if (g && g.zone === 'battlefield' && z !== 'battlefield') { if (g.x.atkP != null) g.x.v5atk = g.x.atkP; else delete g.x.v5atk; }      // it was attacking as it left (Zurgo Stormrender)
  if (g && g.zone === 'battlefield' && z !== 'battlefield' && g.x.blk != null && G.rules) g.x.v5blk = { k: turnKey(), l: [g.x.blk, ...(g.x.blkX || [])] };      // what it was blocking as it left (Tinder Wall)
  const v = f(u, p, z, ...r), h = g && !g.x.v5on ? findInst(u) : null; if (h && h.zone !== 'battlefield') v5Off(h.x); return v; })(moveInst);
checkState = (f => (...a) => { if (V5OFF && G) for (const pl of G.players) for (const x of pl.z.battlefield) v5On(x); return f(...a); })(checkState);
// "…the number of slime counters on Gutter Grime", said by a token of the card that made it: that very permanent, or nothing once it is gone (Gutter Grime, Saproling Burst)
amountOf = (f => (t, p, src, x, dry, ...r) => {
  const m = String(t || '').match(/^the number of ([a-z0-9+\/-]+) counters on ((?:[A-Z]|~ )[^.]+)$/); if (m && src && src.card) m[2] = m[2].split('~').join(String(src.card.name)); if (!m) return f(t, p, src, x, dry, ...r);
  if (dry || !G) return 0;
  const l = G.players.flatMap(pl => pl.z.battlefield).filter(y => !y.faceDown && String(y.card.name).split(' // ')[0] === m[2]), y = l.find(q => src && q.uid === src.v5mk) || l.find(q => src && q.owner === src.owner) || l[0];
  return y ? +(y.counters || {})[m[1]] || 0 : 0;
})(amountOf);
// "You draw cards equal to the sacrificed creature's power, then you gain life equal to its toughness": "its" is that creature's (Momentous Fall, Felothar the Steadfast)
effectProgram = (f => (t, ...r) => f(typeof t === 'string' ? t.replace(/(\bthe sacrificed creature's (?:power|toughness)\b[^.]*?)\bits (power|toughness|mana value)\b/i, "$1the sacrificed creature's $2") : t, ...r))(effectProgram);
// "Each opponent loses 1 life for each creature card in that player's graveyard" = "in their graveyard" (One Ring to Rule Them All)
effectProgram = (f => (t, ...r) => f(typeof t === 'string' ? t.replace(/(\beach (?:other )?(?:player|opponent) (?:loses|gains|draws|discards|mills|creates|sacrifices|gets)\b[^."]*?)\bthat player's\b/gi, '$1their') : t, ...r))(effectProgram);
// Myriad (rule 702.116) triggers when the creature attacks: once for each time it has the keyword ("Myriad, myriad"; a card with myriad that carries Blade of Selves)
const v5MYR = "for each opponent other than defending player, you may create a token that's a copy of ~ that's tapped and attacking that player or a planeswalker they control, and exile the tokens at end of combat.";
const v5myrN = (x, p) => { if (!hasMyriad(x, p)) return 0; const own = String(cardNow(x).text || '').split('\n').reduce((a, l) => a + (/^[a-z ,]*\bmyriad\b/i.test(l) ? (l.replace(/\([^)]*\)/g, '').match(/\bmyriad\b/gi) || []).length : 0), 0), on = G.players.reduce((a, q) => a + q.z.battlefield.filter(y => y.att === x.uid && /\b(?:equipped|enchanted) creature has [^".\n]*\bmyriad\b/i.test(String(y.card.text || ''))).length, 0); return Math.max(1, own + on); };
watchAttack = (f => (x, p) => { let n = 0; if (G.rules && opponentsOf(p).filter(i => !G.players[i].lost).length > 1) for (let k = v5myrN(x, p); k > 0; k--) { pushAbility(x, p, v5MYR, { ctx: { hitP: x.atkP }, kind: 'trig' }); n++; } return n + f(x, p); })(watchAttack);
myriadAttack = (f => (x, p, def) => (G.rules ? toggleAttack(x, p, def) : f(x, p, def)))(myriadAttack);
// What an Aura may enchant, read once ("Enchant creature you control", "Enchant creature with another Aura attached to it")
const V5ENC = new Map(), v5enc = t => { const m = String(t || '').match(/(?:^|\n)Enchant ([^\n(]+)/); if (!m || /graveyard|player|opponent/i.test(m[1])) return null; const k = m[1].trim(); if (!V5ENC.has(k)) { const q = parseSpec(k); V5ENC.set(k, q.bad || q.loose ? null : q); } return V5ENC.get(k); };
// "Whenever this creature deals combat damage to a player or planeswalker, …": the planeswalker half (page: the combat damage step)
function v5HitPw(x, p, w, n) {
  if (!G.rules || !(n > 0)) return; const kind = typeIs(typeOf(w.x), 'battle') ? 'battle' : 'planeswalker', says = l => new RegExp('^when(?:ever)? [^,]*\\bdeals? combat damage to [^,]*\\b' + kind + '\\b[^,]*,', 'i').test(l), sub = t => t.replace(/\bthat (?:much|many)\b/gi, String(n));
  fire(x, p, 'hit', { hitP: w.p, dmgN: n }, undefined, says);
  G.players.forEach((pl, q) => pl.z.battlefield.forEach(y => { if (y.faceDown) return; for (const l of linesOf(y)) {
    if (!says(l) || OX.trigTaken(l)) continue; let m = l.match(/^whenever (?:equipped|enchanted) creature deals combat damage to [^,]*\b(?:planeswalker|battle)\b[^,]*, (.+)$/i);
    if (m) { if (y.att === x.uid) pushAbility(y, q, sub(m[1]), { ctx: { ent: x.uid, hitP: w.p }, kind: 'trig' }); continue; }
    m = l.match(/^whenever (an?|another|one or more(?: other)?) (.+?) deals? combat damage to [^,]*\b(?:planeswalker|battle)\b[^,]*, (.+)$/i); if (!m) continue;
    const many = /^one or more/i.test(m[1]), art = many ? (/other/i.test(m[1]) ? 'another' : 'a') : m[1]; if (!fitsPhrase(art, m[2].replace(/s you control\b/, ' you control').replace(/s$/, ''), x, p, y, q) && !fitsPhrase(art, m[2], x, p, y, q)) continue;
    if (many) { const b = G.batch || 0, k = 'w' + w.x.uid; if (!y.omHit || y.omHit.b !== b) y.omHit = { b, t: [] }; if (y.omHit.t.includes(k)) continue; y.omHit.t.push(k); }
    pushAbility(y, q, sub(m[3]), { ctx: { ent: x.uid, hitP: w.p }, kind: 'trig' });
  } }));
}
// A mana colour whose condition is false now ("Activate only if you control a Forest or an Island") is not offered (Willowrush Verge)
let V5TAP = null;
manaNow = (f => x => { const l = f(x); if (V5TAP !== x) return l; const h = findInst(x.uid), ok = l.filter(a => !a.only || !abOnlyWhy(a, x, h ? h.p : 0)); return ok.length ? ok : l; })(manaNow);
tapForMana = (f => (x, p) => { V5TAP = x; try { return f(x, p); } finally { V5TAP = null; } })(tapForMana);
