// Both decks (Soverpain and Tam, the Possibility), every line of every card read by the game's own parser, with the real cards (window.__real, handed in by with-cards.sh):
// no ability, trigger, spell text or loyalty ability may leave a part "by hand" (effectProgram(...).manual), no ability cost may be one the game does not pay itself,
// no trigger may be one the game does not watch, and no static line may be unread. This reads, it does not play: the other deck-*.js files play the cards.
//   bash with-cards.sh deck-parse-sweep.js 900000
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const note = m => out.push('NOTE ' + m);
  try {
    const real = window.__real || [];
    const SOV = ["Sovereign Okinec Ahau", "Kaheera, the Orphanguard", "Path to Exile", "Adorned Pouncer", "Cubwarden", "Blossoming Sands", "Back to Nature", "Condemn", "Feline Sovereign", "King Harald's Revenge", "Curse of Bounty", "Loam Lion", "Enlarge", "Wild Nacatl", "Pridemalkin", "Qasali Pridemage", "Duelist's Heritage", "Behemoth Sledge", "Metallic Mimic", "Sacred Cat", "King of the Pride", "Banner of Kinship", "Mirri, Weatherlight Duelist", "Steppe Lynx", "You Cannot Pass!", "Glittering Lynx", "Kodama's Reach", "Authority of the Consuls", "Raksha Golden Cub", "Prideful Parent", "Cultivate", "Jazal Goldmane", "Shelter", "Gods Willing", "Leonin Warleader", "Taj-Nar Swordsmith", "Kemba, Kha Enduring", "Hydra's Growth", "Trained Caracal", "Gold Pan", "Coordinated Clobbering", "Ajani, Valiant Protector", "White Sun's Zenith", "Commander's Sphere", "Brace for Impact", "Baseball Bat", "Ajani, Caller of the Pride", "Kemba, Kha Regent", "Garruk's Uprising", "Phantom Nishoba", "Seized from Slumber", "Skyknight Squire", "Kutzil, Malamet Exemplar", "Bronzehide Lion", "Hungry Lynx", "Pride Sovereign", "Arahbo, the First Fang", "Setessan Training", "Requisition Raid", "Arahbo, Roar of the World", "Alpha Status", "Cobbled Wings", "Key to the City", "Short Sword", "Gaelicat", "Fractal Harness", "Oran-Rief, the Vastwood", "Regal Caracal", "Solidarity of Heroes", "Oreskos Explorer", "Traverse the Outlands", "Primal Might", "Selesnya Sanctuary", "Forest", "Plains"], TAM = ["Tam, the Possibility", "Way of the Necromancer", "Way of the Pyromancer", "Way of the Mentor", "Way of the Cryomancer", "Way of the Mind Sculptor", "Way of the Paradox", "Way of the Warlord", "Oath of Jace", "Oath of Ajani", "Oath of Teferi", "Oath of Nissa", "Elspeth, Storm Slayer", "The Aetherspark", "Elspeth, Sun's Champion", "The Wandering Emperor", "Gideon, Ally of Zendikar", "Ajani Steadfast", "Ajani, the Greathearted", "The Wanderer", "Teferi, Hero of Dominaria", "Teferi, Who Slows the Sunset", "Sorin, Vengeful Bloodlord", "Narset of the Ancient Way", "Oko, Thief of Crowns", "Kasmina, Enigma Sage", "Vraska, Golgari Queen", "Professor Dellian Fel", "Liliana, Dreadhorde General", "Garruk Wildspeaker", "Vivien, Monsters' Advocate", "Chandra, Torch of Defiance", "Chandra, Acolyte of Flame", "Sarkhan the Masterless", "Ral, Crackling Wit", "Sarkhan Unbroken", "Saheeli, Sublime Artificer", "Jace, the Mind Sculptor", "Sol Ring", "Arcane Signet", "Mox Amber", "Gideon's Memorial", "Esika, God of the Tree // The Prismatic Bridge", "Ichormoon Gauntlet", "Doubling Season", "Brokers Ascendancy", "Sanctum Lurker", "Carth the Lion", "The Chain Veil", "Lae'zel, Vlaakith's Champion", "Pir, Imaginative Rascal", "Deepglow Skate", "Spark Double", "Atraxa, Praetors' Voice", "Tekuthal, Inquiry Dominus", "Flux Channeler", "Sphere of Safety", "Shalai, Voice of Plenty", "Tomik, Orzhov Lawmage", "Mutational Advantage", "Settle the Wreckage", "Swords to Plowshares", "Path to Exile", "Call the Gatewatch", "Ignite the Beacon", "Liliana the Faultless", "Tundra", "Underground Sea", "Badlands", "Taiga", "Savannah", "Scrubland", "Volcanic Island", "Bayou", "Plateau", "Tropical Island", "Hallowed Fountain", "Watery Grave", "Blood Crypt", "Stomping Ground", "Temple Garden", "Godless Shrine", "Steam Vents", "Overgrown Tomb", "Sacred Foundry", "Breeding Pool", "Indatha Triome", "Ketria Triome", "Raugrin Triome", "Savai Triome", "Zagoth Triome", "Interplanar Beacon", "Karn's Bastion", "Command Tower", "Exotic Orchard", "Mana Confluence", "Misty Rainforest", "Windswept Heath", "Flooded Strand", "Bloodstained Mire"];
    const find = n => real.find(x => x.name === n);
    const clean = t => String(t).replace(/\bthat (much|many)\b/gi, '2');
    const check = (card) => {
      const bad = [], lines = trigLines(card);
      for (const u of unreadLines(card, lines)) bad.push((u.part ? 'only partly read: ' : 'unread: ') + (u.text || u.line || u));
      for (const l of lines) {
        if (!isTrigLine(l)) continue;
        if (!trigWatched(l)) { bad.push('trigger not watched: ' + l); continue; }
        const eff = trigEffectOf(l); if (/ for mana, /i.test(l)) continue;
        const pr = effectProgram(clean(eff)); if (pr.manual.length) bad.push('trigger left by hand: ' + l + ' => ' + pr.manual.map(m => m.text || m).join(' | '));
      }
      for (const ab of abilitiesOf(card)) {
        if ((ab.cost || {}).other && ab.cost.other.length) bad.push('cost the game does not pay: ' + ab.label + ' => ' + JSON.stringify(ab.cost.other));
        if (ab.effect) { const pr = effectProgram(clean(ab.effect)); if (pr.manual.length) bad.push('ability left by hand: ' + ab.label + ' => ' + pr.manual.map(m => m.text || m).join(' | ')); }
      }
      if (/\b(Instant|Sorcery)\b/.test((card.type || '').split(' // ')[0])) {
        const st = spellText(card);
        for (const t of [...st.pre, ...(st.modes || [])]) { const pr = effectProgram(clean(t)); if (pr.manual.length) bad.push('spell left by hand: ' + t + ' => ' + pr.manual.map(m => m.text || m).join(' | ')); }
      }
      return bad;
    };
    // These two are not understood by the general parser but done by code written for the card; what they do is checked card by card in the file named here.
    const HANDLED = { 'Curse of Bounty': ['trigger left by hand'], 'Settle the Wreckage': ['spell left by hand'] };      // deck-sov-artifacts.js ('Curse of Bounty', both sentences), deck-tam-white-blue.js ('Settle the Wreckage', the land search)
    let n = 0;
    for (const [deck, names] of [['Soverpain', SOV], ['Tam', TAM]]) {
      for (const nm of names) {
        const card = find(nm); if (!card) { ok(deck + ': ' + nm + ' exists in the card list', false, 'missing'); continue; }
        let bad; try { bad = check({ ...card, img: '', sm: '', back: card.back || '' }); } catch (e) { bad = ['THREW ' + (e && e.stack || e)]; }
        const exp = HANDLED[nm] || [], rest = bad.filter(b => !exp.some(e => b.startsWith(e)));
        ok(deck + ': ' + nm + ' — nothing left by hand', !rest.length, rest.join(' ## ').slice(0, 900)); n++;
        if (bad.length > rest.length) note(nm + ': the parser alone leaves a part, special code does it (checked in its own test file)');
      }
    }
    note('cards read: ' + n);
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
