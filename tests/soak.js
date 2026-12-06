// Self-play: four bots play whole games against each other with real cards, to find crashes, stuck games and
// the card text the game most often can't carry out. It needs a card list in window.__real (see soak.sh, which
// builds one from the cards saved in cache/api). Add ?games=3&turns=40&seed=7 to the address to change the run.
window.addEventListener('load', () => setTimeout(async () => {
  const out = [], q = new URLSearchParams(location.search);
  const GAMES = +(q.get('games') || 3), TURNS = +(q.get('turns') || 36);
  let seed = +(q.get('seed') || 12345); const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const warns = []; const cw = console.warn; console.warn = (...a) => { warns.push(a.map(x => (x && x.stack) || (x && x.message) || String(x)).join(' ').slice(0, 300)); cw.apply(console, a); };
  try {
    const real = window.__real.map(c => ({ ...c, img: '', sm: '', back: '' })).filter(c => !/\bLand\b/.test((c.type || '').split(' // ')[0]) && !/^(Token|Card|Emblem)/.test(c.type || ''));
    const rainbow = { id: 'soak-land', name: 'Rainbow Land', mana: '', cmc: 0, type: 'Basic Land — Plains Island Swamp Mountain Forest', text: '{T}: Add one mana of any color.', pt: '', loy: '', img: '', sm: '', back: '', ci: '' };
    const tally = (map, k) => map.set(k, (map.get(k) || 0) + 1);
    const byHand = new Map(), checks = new Map(), cast = new Map(), stuck = [], notes = [];
    let blocks = 0, totalTurns = 0, casts = 0, resolved = 0, trig = 0, combats = 0, deaths = 0, wins = 0;
    for (let g = 0; g < GAMES; g++) {
      const seats = [0, 1, 2, 3].map(i => {
        const pool = real.slice().sort(() => rnd() - .5).slice(0, 60);
        return { name: 'Bot' + (i + 1), bot: true, entries: [{ card: rainbow, n: 38, cmdr: false }, ...pool.map(card => ({ card, n: 1, cmdr: false }))] };
      });
      G = buildGame(seats, 40, false); showTab('play'); render();
      let lastKey = '', same = 0, seen = 0;
      const t0 = G.log.length;
      for (let step = 0; step < 6000 && !G.over && G.turn <= TURNS; step++) {
        await wait(300);
        const key = G.turn + '/' + G.active + '/' + G.phase + '/' + stackItems().length + '/' + G.players.map(p => p.z.hand.length + ':' + p.z.battlefield.length + ':' + p.life).join(',');
        if (key === lastKey) same++; else { same = 0; lastKey = key; }
        if (same > 40) {          // nothing has changed for 12 seconds of game time
          stuck.push(`game ${g + 1} turn ${G.turn} ${G.players[G.active].name} phase ${G.phase} stack ${stackItems().map(f => f.x.card.name).join(' > ') || 'empty'} prio ${prioSeat()} overlay ${$('#overlay').style.display} last log: ${G.log.slice(-3).map(l => l.msg).join(' | ').slice(0, 260)}`);
          if ($('#overlay').style.display === 'flex') closeOverlay();
          G.stk = []; G.players.forEach(p => { p.z.stack = []; }); G.passed = []; endTurn(); same = 0;
        }
        const news = G.log.slice(G.log.length - Math.min(G.log.length, (G.seq || 0) - seen)); seen = G.seq || 0;      // the log keeps only its last 400 lines
        for (const entry of news) {
          const m = entry.msg; let k;
          if ((k = m.match(/^(.+?): do this part by hand: (.+)$/))) tally(byHand, k[1] + ' :: ' + k[2].slice(0, 110));
          else if ((k = m.match(/^Trigger check[^:]*: (.+)$/))) tally(checks, k[1].slice(0, 120));
          else if ((k = m.match(/^Check[^:]*: (.+)$/))) tally(checks, k[1].slice(0, 120));
          else if ((k = m.match(/casts (.+?)(?:, targeting| for )/))) { casts++; tally(cast, k[1]); }
          else if (/ resolves$/.test(m)) resolved++;
          else if (/goes on the stack/.test(m)) trig++;
          else if (/^Combat damage|combat damage$/.test(m)) combats++;
          else if (/ blocks /.test(m)) blocks = (typeof blocks === "number" ? blocks : 0) + 1;
          else if (/Battlefield → Graveyard/.test(m)) deaths++;
        }
      }
      totalTurns += G.turn; if (G.over) wins++;
      notes.push(`game ${g + 1}: reached turn ${G.turn}${G.over ? ', finished: ' + (G.log.find(l => /wins the game/.test(l.msg)) || {}).msg : ''}; life ${G.players.map(p => p.life + (p.lost ? '†' : '')).join('/')}; permanents ${G.players.map(p => p.z.battlefield.length).join('/')}`);
    }
    const top = (map, n) => [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => `${v}× ${k}`);
    out.push(`SOAK games=${GAMES} turns=${totalTurns} casts=${casts} distinctCardsCast=${cast.size} resolved=${resolved} abilitiesOnStack=${trig} combats=${combats} blocks=${blocks} toGraveyard=${deaths} finished=${wins}`);
    out.push(...notes);
    out.push(`STUCK ${stuck.length}`, ...stuck);
    out.push(`WARNINGS ${warns.length}`, ...[...new Set(warns)].slice(0, 12));
    out.push(`BYHAND distinct=${byHand.size} total=${[...byHand.values()].reduce((a, b) => a + b, 0)}`, ...top(byHand, 45));
    out.push(`CHECKS distinct=${checks.size}`, ...top(checks, 25));
  } catch (e) { out.push('EXCEPTION ' + e.message + '\n' + (e.stack || '')); }
  document.body.insertAdjacentHTML('beforeend', '<pre id="testout">' + esc(out.concat(window.__errs.map(e => 'ERROR ' + e)).join('\n')) + '\nEND</pre>');
}, 1500));
