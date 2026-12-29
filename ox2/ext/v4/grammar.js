/* ====================== v4 ====================== */
  // Snapcaster Mage, Flashback: the card is a target (the old reader let it be chosen as the ability resolves)
  S(['{O} gains flashback until end of turn'], e => (e.O && e.O.q === 'target' && e.O.f && e.O.f.z === 'graveyard' ? { a: 'v4fb', o: e.O } : null));
  S(["the flashback cost is equal to (?:its|the card's|that card's) mana cost"], () => ({ a: 'nop' }));
