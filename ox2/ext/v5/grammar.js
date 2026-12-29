  // "Shuffle this artifact and your graveyard into their owner's library." (Elixir of Immortality: the artifact stayed where it was)
  const v5RW = (a, f) => E1RW.push([rx(a, 'g'), f]);
  v5RW('\\b(shuffle (?:~|it|this [a-z]+) and )your graveyard into', (q, a) => a + 'all cards from your graveyard into');
  // Temple of Power; Master's Manufactory: "Activate only if …" that nobody checked, so the ability could be used at any time
  CX(['<c:white|blue|black|red|green> sources you controlled dealt {N} or more noncombat damage this turn'], e => ({ c: 'e2', k: 'v5nc', l: { white: 'W', blue: 'U', black: 'B', red: 'R', green: 'G' }[e.c], n: e.N }));
  CX(['this artifact or another artifact entered the battlefield under your control this turn'], () => COND('an artifact entered the battlefield under your control this turn'));
  // Saproling Burst: "Create a green Saproling creature token. It has "This token's power and toughness are …"": it died as a 0/0 before it had them
  v5RW('(creature token)\\. It has ("This token\'s power and toughness are each equal to )', (q, a, b) => a + ' with ' + b);
  // Myriad's own words (page.js says when it triggers)
  S(["for each opponent other than defending player, you may create a token that's a copy of ~ that's tapped and attacking that player or a planeswalker they control, and exile the tokens at end of combat"], () => ({ a: 'v5myr' }));
