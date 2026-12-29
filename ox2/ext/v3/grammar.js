  /* ====================== v3: more wordings ====================== */
  // "Whenever one or more Pirates you control deal damage to your opponents, you create a Treasure token for each opponent dealt damage." (Malcolm, Keen-Eyed Navigator)
  S(['<x:.+(?= for each opponent dealt damage$)> for each opponent dealt damage'], (e, s) => { const v = SEQ(s.replace(rx(' for each opponent dealt damage\\.?$'), '').replace(rx('^you (?=create|draw|put|gain)'), '')); return v && { a: 'eachP', p: { p: 'v3hit' }, s: v }; });
