
const O = "C:/Christian/games/Arane table/.claude/worktrees/card-library/ox-src"; const g = require(O + '/env.js').load(process.argv[2], '', undefined);
for (const q of JSON.parse(require('fs').readFileSync(process.argv[3], 'utf8'))) { g.__q = q; console.log(q[0] + ' «' + q[1] + '» → ' + g.__run("(() => { OX_ON = true; try { return JSON.stringify(OX.rd[__q[0]](__q[1]), (k, v) => k === 'txt' ? undefined : v instanceof RegExp ? String(v) : v); } catch (e) { return String(e.stack).slice(0, 400); } finally { OX_ON = false; } })()")); }
