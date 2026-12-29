
/* u2: always-on lines, batch 1: what things cost and what may be played */
const u2SP = t => String(t).trim().replace(rx('\\s+', 'g'), ' ').replace(rx('\\.$'), ''), u2R = (re, f) => { const r = rx('^(?:' + re + ')$'); S2.R.push(s => { const m = u2SP(s).match(r); return m ? f(m) || null : null; }); };
{
  const YOU = { p: 'you' }, M = '((?:\\{[^}]+\\})+)', ALL = { p: 'all' };
  u2R('the first kicked spell you cast each turn costs ' + M + ' less to cast', m => { const a = S2.amt(m[1]); return a && { k: 'cost', who: YOU, nth: 1, per: 1, kick: 1, up: 0, ...a }; });
  u2R('you may pay \\{0\\} rather than pay the echo cost for permanents you control', () => ({ k: 'u2echo' }));
  u2R('you may cast (?:this spell|~) as though it had flash if you pay ' + M + ' more to cast it', () => ({ k: 'u2flash', self: 1, zone: 'self' }));
  u2R("as long as you've discarded a card this turn, you may pay " + M + ' to cast this spell', m => ({ k: 'alt', self: 1, zone: 'self', mana: m[1], if: [{ c: 's2', f: 'discN' }] }));
  u2R("rather than pay \\{2\\} for each previous time you've cast this spell from the command zone this game, pay (\\d+) life that many times", m => ({ k: 'u2tax', self: 1, zone: 'self', life: +m[1] }));
  u2R("(this spell costs .+ less to cast for each .+)\\. this effect can't reduce the amount of mana this spell costs by more than \\{(\\d+)\\}", m => { const n = S2.cost1(m[1]); return n && !Array.isArray(n) && n.self ? { ...n, zone: 'self', max: +m[2] } : null; });
  u2R('spend only colored mana on x\\. no more than one mana of each color may be spent this way', () => ({ k: 'u2kickX', self: 1, zone: 'self' }));
  u2R("during your turn, as long as you haven't activated an exhaust ability this turn, you may activate exhaust abilities as though they haven't been activated", () => ({ k: 'u2refuel' }));
  u2R("you may spend mana as though it were mana of any color to cast spells you don't own or to activate abilities of permanents you control but don't own", () => ({ k: 'anyM', who: YOU, any: 'c', nown: 1 }));
  u2R('(you may cast spells from among cards in exile your opponents own with [a-z]+ counters on them), and you may spend mana from snow sources as though it were mana of any color to cast those spells', m => { const n = S2.line(m[1]); return n && n.k === 'may' ? { ...n, snow: 1 } : null; });
  u2R('you may cast the exiled card, and mana of any type can be spent to cast (?:it|that spell)', () => ({ k: 'may', who: YOU, z: 'exile', held: 1, cast: 1, any: 1 }));
  u2R('(.+ from the top of your library)\\. when you do, (create an? [a-z]+ token)', m => { const n = S2.line(m[1]); return n && n.k === 'may' ? { ...n, then: m[2][0].toUpperCase() + m[2].slice(1) + '.' } : null; });
  u2R('once during each of your turns, you may play a permanent card you own from outside the game or from your graveyard', () => { const f = S2.F('permanent spells'); return f && { k: 'may', who: YOU, yt: 1, lim: 'yt', z: 'graveyard', land: 1, cast: f }; });
  u2R('each player may look at cards they exiled with (?:~|this [a-z]+), and they may play lands and cast spells from among those cards', () => ({ k: 'may', who: ALL, z: 'exile', held: 1, by: 1, land: 1, cast: 1 }));
  u2R('(creature|artifact|enchantment|permanent) cards in your graveyard have sneak ' + M, m => { const f = S2.F(m[1] + ' cards'); return f && { k: 'u2sneak', f, mana: m[2] }; });
  u2R('you may cast (creature spells) from your graveyard using their sneak abilities', m => { const f = S2.F(m[1]); return f && { k: 'may', who: YOU, z: 'graveyard', cast: f, u2: 'sneak' }; });
  u2R('the top card of your library has plot\\. the plot cost is equal to its mana cost', () => ({ k: 'u2plot' }));
  u2R('you may plot nonland cards from the top of your library', () => ({ k: 'may', who: YOU, z: 'library', cast: 1, u2: 'plot' }));
  u2R("during your main phase, each card in your graveyard has beam me up\\. the beam me up cost is equal to that spell's mana cost\\. ~ can't be beamed up to cast a spell this way", () => { const f = S2.F('instant and sorcery spells'); return f && { k: 'may', who: YOU, z: 'graveyard', cast: f, u2: 'beam' }; });
  u2R('the first spell you cast during each of your turns has assist\\. when you cast that spell, if another player spent mana to cast it, you and that player each draw a card', () => ({ k: 'u2assist' }));
  u2R('as you cascade, you may put a land card from among the exiled cards onto the battlefield tapped', () => ({ k: 'u2casc' }));
  u2R("(enchanted permanent doesn't untap during its controller's untap step) and can't be beamed up", m => { const n = S2.line(m[1]); return n && { k: 'many', l: [].concat(n.k === 'many' ? n.l : n, { k: 'u2noBeam' }) }; });
}


/* u2: batch 2: combat and damage */
{
  const S = { self: 1 };
  u2R('if this creature is unblocked, you may have it assign its combat damage to a creature defending player controls', () => ({ k: 'u2unb', ...S }));
  u2R("you may assign (?:this creature|~)'s combat damage divided as you choose among defending player and/or any number of creatures they control", () => ({ k: 'u2div', ...S }));
  u2R("if ~'s power is negative, (?:he|she|it|they) assigns? combat damage as though (?:his|her|its|their) power were positive", () => ({ k: 'u2neg', ...S }));
  u2R('tapped creatures you control can block as though they were untapped', () => ({ k: 'u2tapBlk' }));
  u2R('(?:~|[A-Z][a-z]+) must be blocked if able, and (?:~|[A-Z][a-z]+) must be blocked by two or more creatures if able', () => ({ k: 'u2two', ...S }));
  u2R('the attacking player chooses how each creature blocks each combat', () => ({ k: 'u2plans' }));
  u2R('["“]?bands with other (.+?)[."”]*', m => { const f = FILT(m[1]); return f && { k: 'u2bwo', f, t: m[1], ...S }; });
  u2R('if a creature would deal combat damage to you and/or one or more creatures you control, prevent x of that damage, where x is (.+)', m => { const q = QTY(m[1]); return q != null ? { k: 'u2cover', q } : null; });
  u2R('for each 1 damage that would be dealt to (?:this creature|~), if it has a \\+1/\\+1 counter on it, remove a \\+1/\\+1 counter from it and prevent that 1 damage', () => ({ k: 'u2hydra', ...S }));
  u2R('if damage would be dealt to you, prevent that damage\\. exile a card from your graveyard for each 1 damage prevented this way', () => s3Dmg('If damage would be dealt to you, prevent that damage. Exile that many cards from your graveyard'));
  u2R('(?:as long as (you control an? [a-z]+), )?if damage dealt to an? [A-Z][A-Za-z-]+ planeswalker you control would result in all loyalty counters on it being removed, instead all but one of those counters are removed', m => { const c = m[1] ? COND(m[1]) : null; return m[1] && !c ? null : { k: 'pwFloor', ...(c ? { if: [c] } : {}) }; });
  u2R("(?:this creature|~) can't be destroyed by lethal damage unless lethal damage dealt by a single source is marked on it", () => ({ k: 'u2single', ...S }));
  u2R('(white|blue|black|red|green) and/or (white|blue|black|red|green) permanents and spells are colorless sources of damage', m => ({ k: 'u2flame', c: [m[1], m[2]].map(w => ({ white: 'W', blue: 'U', black: 'B', red: 'R', green: 'G' })[w.toLowerCase()]) }));
  u2R('each creature you control with toughness greater than its power stations permanents using its toughness rather than its power', () => ({ k: 'u2stT' }));
}


/* u2: batch 3: entering and becoming */
{
  const S = { self: 1 }, ME = '(?:this creature|~)';
  u2R("spells with the chosen names can't be cast and lands with the chosen names can't be played", () => ({ k: 'u2ban', names: 1 }));
  u2R('as ' + ME + " enters, exile x creature cards from your graveyard\\. if you can't, put " + ME + " into its owner's graveyard instead of onto the battlefield\\. for each creature card exiled this way, " + ME + ' enters with a \\+2/\\+0, \\+1/\\+1, or \\+0/\\+2 counter on it', () => ({ k: 'ent', l: [{ a: 'u2frank' }] }));
  u2R('as ' + ME + ' enters, flip a coin\\. if the coin comes up heads, ' + ME + ' enters as an? (\\d+/\\d+) creature with ([a-z ]+)\\. if it comes up tails, (?:it|' + ME + ') enters as an? (\\d+/\\d+) creature with ([a-z ]+)', m => ({ k: 'ent', l: [{ a: 'u2coin', f: [[m[1], m[2]], [m[3], m[4]]].map(([pt, kw]) => ({ pt, kw: kw.toLowerCase(), ty: '', add: 0, txt: 'a ' + pt + ' creature with ' + kw.toLowerCase() })) }] }));
  u2R('as this equipment becomes attached to a creature, choose a creature card name and a creature type', () => ({ k: 'u2attin', what: 'np' }));
  u2R('as this equipment becomes attached to a creature, choose an exiled creature card used to craft this equipment', () => ({ k: 'u2attin', what: 'craft' }));
  u2R("equipped creature's name and creature type are the last chosen name and creature type", () => ({ k: 'u2np' }));
  u2R('equipped creature is a copy of the last chosen card', () => ({ k: 'u2copyH' }));
  u2R('as this creature transforms into ~, it becomes a copy of a creature card exiled with it, except (.+?)\\. put a number of \\+1/\\+1 counters on ~ equal to the number of creature cards exiled with it', m => { const ex = EXC(m[1]); return ex && { k: 'u2olag', ex, ...S }; });
  u2R('as ' + ME + ' enters or is turned face up, you may choose another creature on the battlefield\\. if you do, until ' + ME + ' is turned face down, it becomes a copy of that creature, except (.+)', m => { const ex = EXC(m[1]); return ex && { k: 'ent', l: [], cl: { f: FILT('creature'), ex }, u2up: 1 }; });
  u2R('if ~ is your commander, choose a color before the game begins\\. ~ is the chosen color', () => ({ k: 'u2col', ...S }));
  u2R("as long as ~ isn't attacking, its power and toughness are each equal to the number of forests you control\\. as long as ~ is attacking, its power and toughness are each equal to the number of forests defending player controls", () => ({ k: 'u2liege', ...S }));
  u2R("suspend x—((?:\\{[^}]+\\})+)\\. x can't be 0", m => ({ k: 'u2susX', ...S, zone: 'self', mana: m[1] }));
}


/* u2: batch 4: the rest */
{
  const S1 = { self: 1 }, ME = '(?:this creature|~)';
  u2R(ME + " can't be the target of spells that can target only walls or of abilities that can target only walls", () => ({ k: 'u2wall', ...S1 }));
  u2R("noncreature artifacts you control can't come under another player's control", () => ({ k: 'u2noCtl', f: FILT('noncreature artifact') }));
  u2R("a player who controls more permanents than each other player can't play lands or cast artifact, creature, or enchantment spells\\. that player may sacrifice a permanent of their choice for that player to ignore this effect until end of turn", () => ({ k: 'u2ban', damp: 1 }));
  u2R("players can't cast spells or play lands with a name originally printed in the arabian nights expansion", () => ({ k: 'u2ban', arab: 1 }));
  u2R('nontoken permanents with a name from arabian nights are sacrificed by their controllers', () => ({ k: 'u2city' }));
  S(['their controllers sacrifice the permanents with a name from Arabian Nights'], () => ({ a: 'u2arab' }));
  u2R('if a spell or ability an opponent controls causes you to discard a card, you may reveal that card and put it on top of your library instead of putting it anywhere else', () => ({ k: 'u2neph' }));
  u2R('you may reveal the first card you draw each turn as you draw it\\. whenever you reveal an instant or sorcery card this way, copy that card and you may cast the copy\\. that copy costs \\{2\\} less to cast', () => ({ k: 'u2kef' }));
  V('copy', 'copy the revealed card and you may cast the copy for \\{2\\} less', () => ({ a: 'u2kef' }));
  u2R('you may look at cards exiled with ' + ME, () => ({ k: 'u2lookEx', ...S1 }));
  u2R("while you're searching your library, you may cast this card from your library", () => ({ k: 'u2pang', ...S1 }));
  u2R('any time you could mulligan and this card is in your hand, you may exile all the cards from your hand, then draw that many cards', () => ({ k: 'u2pow', ...S1 }));
  u2R('if a modular triggered ability would put one or more \\+1/\\+1 counters on a creature you control, that many plus one \\+1/\\+1 counters are put on it instead', () => ({ k: 'u2modu' }));
  u2R('if you would pay life while your library has at least that many cards in it, exile that many cards from the top of your library instead', () => ({ k: 'u2ash' }));
  u2R("you may look at face-down creatures (?:you don't control|your opponents control) any time", () => ({ k: 'u2fd' }));
  u2R("you may look at the top card of your library and at face-down creatures you don't control any time", () => ({ k: 'many', l: [{ k: 'lookTop' }, { k: 'u2fd' }] }));
  u2R('you may discard this card any time you could cast an instant', () => ({ k: 'u2disc', ...S1 }));
  u2R('if an opponent who controls at least as many lands as you do would put a land onto the battlefield, that player instead puts that land onto the battlefield then sacrifices a land of their choice', () => ({ k: 'u2leq' }));
  u2R("if you would roll one or more six-sided dice, instead roll them and you may exchange one result with this creature's base power or base toughness", () => ({ k: 'u2die', ex: 1 }));
  u2R('after you roll a die, you may remove a \\+1/\\+1 counter from this creature\\. if you do, increase or decrease the result by 1', () => ({ k: 'u2die', ctr: 1 }));
  u2R('after you roll a die, you may pay 1 life\\. if you do, increase or decrease the result by 1\\. do this only once each turn', () => ({ k: 'u2die', life: 1 }));
  u2R('once each turn, you may pay \\{1\\} to reroll one or more dice you rolled', () => ({ k: 'u2die', re: 1 }));
  u2R('you may look at an additional two cards each time you surveil', () => ({ k: 'u2sur' }));
  u2R('you gain life rather than lose life from radiation', () => ({ k: 'u2rad' }));
  S(['mill a card for each of your rad counters; for each nonland card milled this way, you lose 1 life and a rad counter'], () => ({ a: 'u2radi' }));
  u2R("if a player would draw a card, they reveal it instead\\. then any other player may pay 2 life\\. if a player does, put that card into its owner's graveyard\\. otherwise, that player draws a card", () => ({ k: 'draw', who: PP('each player'), d: { l: [{ a: 'u2zur' }] }, t: 'reveal the card, and any other player may pay 2 life' }));
  u2R('the controller of enchanted creature may exile three cards from their graveyard to ignore this until end of turn', () => ({ k: 'u2ign', gy: 3 }));
  u2R('the controller of enchanted creature may sacrifice a permanent to ignore this until end of turn', () => ({ k: 'u2ign', sac: 1 }));
  u2R('enchanted creature untaps during its untap step only if a \\+1/\\+1 counter is removed from it', () => ({ k: 'u2leech' }));
  u2R("slivers that would be put into a graveyard may go on top of their owners' libraries instead", () => ({ k: 'gone', bf: 1, f: FILT('Sliver'), to: 'library', pos: 'top', u2may: 1 }));
  S(['counter {O} if it would destroy a land you control'], e => ({ a: 'u2equi', o: e.O }));
  S(['copy the activated ability'], () => ({ a: 'u2cpa' }));
  S(['roll five six-sided dice and store those results on (?:it|~)'], () => ({ a: 'u2store' }));
  S(["reroll any number of (?:its|~'s|this creature's) stored results", "you may reroll any number of (?:its|~'s|this creature's) stored results"], () => ({ a: 'u2rest' }));
  QX(['the greatest number of stored results on (?:it|~) of the same value'], () => ({ q: 's3v', w: 'u2sto' }));
}
