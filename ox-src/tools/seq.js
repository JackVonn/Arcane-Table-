
const O = "C:/Christian/games/Arane table/.claude/worktrees/card-library/ox-src"; const g = require(O + '/env.js').load(process.argv[2], '', undefined);
const L = JSON.parse(require('fs').readFileSync(process.argv[3], 'utf8'));
for (const s of L) { g.__s = s; const a = JSON.parse(g.__run("OX_ON = true; (() => { try { return JSON.stringify(OX.parse(__s), (k, v) => v instanceof RegExp ? String(v) : v); } finally { OX_ON = false; } })()")); console.log(s.slice(0, 60).replace(/\n/g, ' '), '=>', JSON.stringify(a.l || a).slice(0, 300)); }
