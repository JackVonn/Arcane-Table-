
/* ---------- Dungeons and the initiative (rules 309, 701.46, 725) ---------- */
const DUNGEONS = {
  'Lost Mine of Phandelver': [['Cave Entrance', 'Scry 1.', [1, 2]], ['Goblin Lair', 'Create a 1/1 red Goblin creature token.', [3, 4]], ['Mine Tunnels', 'Create a Treasure token.', [4, 5]], ['Storeroom', 'Put a +1/+1 counter on target creature.', [6]], ['Dark Pool', 'Each opponent loses 1 life and you gain 1 life.', [6]], ['Fungi Cavern', 'Target creature gets -4/-0 until your next turn.', [6]], ['Temple of Dumathoin', 'Draw a card.', []]],
  'Dungeon of the Mad Mage': [['Yawning Portal', 'You gain 1 life.', [1]], ['Dungeon Level', 'Scry 1.', [2, 3]], ['Goblin Bazaar', 'Create a Treasure token.', [4]], ['Twisted Caverns', "Target creature can't attack until your next turn.", [4]], ['Lost Level', 'Scry 2.', [5, 6]], ['Runestone Caverns', 'Exile the top two cards of your library. You may play them.', [7]], ["Muiral's Graveyard", 'Create two 1/1 black Skeleton creature tokens.', [7]], ['Deep Mines', 'Scry 3.', [8]], ["Mad Wizard's Lair", 'Draw three cards and reveal them. You may cast one of them without paying its mana cost.', []]],
  'Tomb of Annihilation': [['Trapped Entry', 'Each player loses 1 life.', [1, 2]], ['Veils of Fear', 'Each player loses 2 life unless they discard a card.', [3]], ['Oubliette', 'Discard a card and sacrifice an artifact, a creature, and a land.', [4]], ['Sandfall Cell', 'Each player loses 2 life unless they sacrifice an artifact, a creature, or a land.', [4]], ['Cradle of the Death God', 'Create The Atropal, a legendary 4/4 black God Horror creature token with deathtouch.', []]],
  Undercity: [['Secret Entrance', 'Search your library for a basic land card, reveal it, put it into your hand, then shuffle.', [1, 2]], ['Forge', 'Put two +1/+1 counters on target creature.', [3, 4]], ['Lost Well', 'Scry 2.', [4, 5]], ['Trap!', 'Target player loses 5 life.', [6]], ['Arena', 'Goad target creature.', [6, 7]], ['Stash', 'Create a Treasure token.', [7]], ['Archives', 'Draw a card.', [8]], ['Catacombs', 'Create a 4/1 black Skeleton creature token with menace.', [8]], ['Throne of the Dead Three', 'Reveal the top ten cards of your library. Put a creature card from among them onto the battlefield with three +1/+1 counters on it. It gains hexproof until your next turn. Then shuffle.', []]],
};
async function venture(p, under, why) {
  const pl = G.players[p]; if (!pl || pl.lost) return; const human = !pl.bot && canControl(p);
  dungeonDone(p, true);
  if (!pl.dun || !DUNGEONS[pl.dun.d]) {
    const l = under ? ['Undercity'] : Object.keys(DUNGEONS).filter(d => d !== 'Undercity');
    const i = l.length > 1 && human ? await pickOption((why || 'Venture') + ': which dungeon?', l.map(d => esc(d) + ' (' + DUNGEONS[d].map(r => esc(r[0])).join(', ') + ')'), { must: true }) : 0;
    pl.dun = { d: l[i] || l[0], r: 0 };
  } else {
    const D = DUNGEONS[pl.dun.d], nx = D[pl.dun.r][2]; if (!nx.length) return;
    const i = nx.length > 1 && human ? await pickOption(pl.dun.d + ': which room next?', nx.map(k => esc(D[k][0] + ' — ' + D[k][1])), { must: true }) : 0;
    pl.dun = { d: pl.dun.d, r: nx[i] != null ? nx[i] : nx[0] };
  }
  const room = DUNGEONS[pl.dun.d][pl.dun.r]; G.seq++;
  log(pl.name + ' ventures into ' + room[0] + ' (' + pl.dun.d + '): ' + room[1], 't');
  pushAbility({ uid: -1, card: { id: 'dungeon', name: pl.dun.d } }, p, room[1], { kind: 'trig', ctx: {}, dun: p });
  eachLine((y, q, line) => { const m = line.match(/^whenever (you venture|an opponent ventures|a player ventures) into the dungeon, (.+)$/i); if (m && whoFits(m[1], q, p)) trig(y, q, m[2], { hitP: p }); });
}
// The last room's ability has left the stack: the dungeon is completed (rule 309.7)
function dungeonDone(p, now) {
  const pl = G.players[p], d = pl.dun; if (!d || !DUNGEONS[d.d] || DUNGEONS[d.d][d.r][2].length) return;
  if (!now && stackItems().some(f => f.x.abil && f.x.abil.dun === p)) return;
  delete pl.dun; pl.dunDone = [...(pl.dunDone || []), d.d]; pl.dunT = turnKey(); G.seq++; log(pl.name + ' has completed ' + d.d, 't');
  eachLine((y, q, line) => { const m = line.match(/^whenever (you complete|an opponent completes|a player completes) a dungeon, (.+)$/i); if (m && whoFits(m[1], q, p)) trig(y, q, m[2], { hitP: p }); });
}
function takeInitiative(p, why) {
  const pl = G.players[p]; if (!pl || pl.lost) return; const had = G.initiative === p; G.initiative = p; G.seq++;
  log(pl.name + ' takes the initiative' + (why ? ' (' + why + ')' : '') + ': they venture into Undercity now and in each of their upkeeps', 't');
  pushAbility({ uid: -1, card: { id: 'initiative', name: 'The Initiative' } }, p, 'Venture into Undercity.', { kind: 'trig', ctx: {} });
  eachLine((y, q, line) => { const m = line.match(/^whenever (you take|an opponent takes|a player takes) the initiative, (.+)$/i); if (m && whoFits(m[1], q, p)) trig(y, q, m[2], { hitP: p }); });
  return had;
}
function dungeonTick() {
  G.players.forEach((pl, i) => { if (pl.dun) dungeonDone(i); });
  if (G.initiative != null && G.players[G.initiative] && G.players[G.initiative].lost) { const n = G.players[G.active] && !G.players[G.active].lost ? G.active : G.players.findIndex(q => !q.lost); if (n >= 0 && G.players.filter(q => !q.lost).length > 1) takeInitiative(n, 'its holder left the game'); else delete G.initiative; }
}
const dungeonHTML = (pl, i) => { const d = pl.dun, D = d && Object.prototype.hasOwnProperty.call(DUNGEONS, d.d) ? DUNGEONS[d.d][+d.r] : null; return (G.initiative === i ? '<span class="mp" title="The initiative: ventures into Undercity in each of their upkeeps">⚔️</span>' : '') + (D ? '<span class="mp" title="' + esc(d.d + ', ' + D[0] + ': ' + D[1]) + '">🏰</span>' : ''); };
// The Ring's four abilities (rule 701.54c): the Ring-bearer has as many of them as times the Ring has tempted its controller
const RING_LINES = ["This creature can't be blocked by creatures with greater power.", 'Whenever this creature attacks, draw a card, then discard a card.', "Whenever this creature becomes blocked by a creature, that creature's controller sacrifices it at end of combat.", 'Whenever this creature deals combat damage to a player, each opponent loses 3 life.'];
const ringLines = x => { if (!x.ringBearer || !G) return []; const f = findInst(x.uid); return f && f.zone === 'battlefield' ? RING_LINES.slice(0, Math.max(0, Math.min(4, +G.players[f.p].ring || 0))) : []; };
// "Target player skips their next draw step / combat phase / untap step."
function skipStep(p, st) { const pl = G.players[p], n = G.rules && pl.skipSt ? +pl.skipSt[st] || 0 : 0; if (n <= 0) return false; pl.skipSt[st] = n - 1; log(pl.name + ' skips their ' + (st === 'combat' ? 'combat phase' : st + ' step'), 't'); return true; }
