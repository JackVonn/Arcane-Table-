
const fs = require('fs'); const [,, page, inp, out] = process.argv; const O = "C:/Christian/games/Arane table/.claude/worktrees/card-library/ox-src";
const g = require(O + '/env.js').load(page, '', undefined);
const rows = JSON.parse(fs.readFileSync(inp, 'utf8')), res = [];
for (const r of rows) { g.__s = r[2]; let t; try { t = JSON.parse(g.__run("OX_ON = true; (() => { try { return JSON.stringify(OX.parse(__s), (k, v) => v instanceof RegExp ? String(v) : v); } catch (e) { return JSON.stringify({ bad: [String(e)] }); } finally { OX_ON = false; } })()")); } catch (e) { t = { bad: [String(e)] }; } res.push([r[0], r[1], r[2], t]); }
fs.writeFileSync(out, JSON.stringify(res)); console.log(res.filter(r => r[3].l).length + ' of ' + res.length);
