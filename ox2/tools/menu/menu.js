// node menu.js <ox2 dir> <page> <cards> <from> <to> <out.json> : every menu entry of every card in hand, graveyard, exile, command zone is used once
const fs = require('fs'), path = require('path'); const [,, D, html, cardsFile, from, to, outF] = process.argv; process.chdir(D);
const { load } = require(path.join(D, 'env.js')); const g = load(html, '', cardsFile);
process.on('unhandledRejection', e => { (g.__errs = g.__errs || []).push(String(e && e.stack || e)); });
g.setTimeout = (f, ms) => { setTimeout(() => { try { f(); } catch (e) { (g.__errs = g.__errs || []).push(String(e.stack)); } }, 0); return 1; };
g.__errs = []; g.console = { log() {}, warn() {}, info() {}, debug() {}, error: (...a) => g.__errs.push(a.map(x => x && x.stack || String(x)).join(' ').slice(0, 600)), tail: () => '' };
g.__run(require(path.join(D, 'setup.js')), 'setup.js'); g.__run(require(path.join(D, 'scene.js')), 'scene.js');
g.__at = n => { fs.writeFileSync(outF + '.at', n); };
g.__from = +from; g.__to = +to;
const tick = () => new Promise(r => setImmediate(r)); g.__tick = tick; g.__late = ms => new Promise(r => setTimeout(() => r('LATE'), ms));
g.__run(`(async () => { const out = []; window.__oxNoRetry = true;
  const base = z => ({ 0: { battlefield: ['Grizzly Bears', 'Air Elemental', 'Ornithopter', 'Serra Angel', 'Mountain', 'Forest', 'Island', 'Swamp', 'Plains', 'Bonesplitter', 'Chandra, Torch of Defiance', 'Honor of the Pure'], hand: ['Opt', 'Hill Giant', 'Fire Elemental', 'Forest'], graveyard: ['Shock', 'Craw Wurm', 'Counterspell', 'Mountain', 'Raise the Alarm', 'Runeclaw Bear'], library: ['Opt', 'Forest', 'Hill Giant', 'Shock', 'Island', 'Craw Wurm', 'Ornithopter', 'Swamp'] }, 1: { battlefield: ['Craw Wurm', 'Bonesplitter', 'Hill Giant', 'Forest'], hand: ['Opt', 'Forest'], graveyard: ['Runeclaw Bear', 'Shock'], library: ['Opt', 'Forest', 'Shock', 'Hill Giant'] } });
  for (let i = __from; i < Math.min(__to, __real.length); i++) { const c = __real[i]; __at(c.name);
    for (const z of ['hand', 'graveyard', 'exile', 'command']) {
      const mk = () => { S.table(base(z)); S.x('Chandra, Torch of Defiance').counters.loyalty = 4; const y = inst(c, 0); if (z === 'exile') y.mp = { p: 0, k: turnKey() }; if (z === 'command') y.commander = true; G.players[0].z[z].push(y); G.seq++; return findInst(y.uid); };
      let its = []; try { const f = mk(); if (!f) continue; ctxExtra(its, f); } catch (e) { out.push([c.name, z, 'MENU', 'EXC ' + String(e.stack).slice(0, 300)]); continue; }
      const acts = [...new Set(its.filter(q => q[1] && String(q[1]).startsWith('x:') && !['x:none', 'x:alt', 'x:dredge', 'x:play'].includes(q[1])).map(q => q[1]))];
      for (const a of acts) { let r = ''; try { const f = mk(), u = f.x.uid, lab = (its.find(q => q[1] === a) || [''])[0]; ANSWERS.length = 0; const n0 = LOGS.length; r = await Promise.race([(async () => { await ctxExtraAct(a, f); await S.settle(); return ''; })(), __late(20000)]); const L = LOGS.slice(n0), g1 = findInst(u), bad = L.filter(l => /by hand|yourselves|could not|can't read|Not done|not understood/i.test(l)), moved = !g1 || g1.zone !== z; const er = __errs.splice(0).filter(Boolean); if (r === 'LATE' || bad.length || er.length || (!moved && !L.length)) out.push([c.name, z, a, String(lab).slice(0, 120), r === 'LATE' ? 'LATE' : er.length ? 'ERR ' + er[0].slice(0, 300) : bad.length ? 'HAND ' + bad.join(' | ').slice(0, 300) : 'NOTHING ' + JSON.stringify(ASK.slice(-3)).slice(0, 400)]); } catch (e) { out.push([c.name, z, a, 'EXC ' + String(e.stack).slice(0, 400)]); __errs.length = 0; } }
    } }
  return out; })()`, 'menu').then(out => { fs.writeFileSync(outF, JSON.stringify(out)); process.exit(0); }, e => { fs.writeFileSync(outF, JSON.stringify([['CRASH', String(e.stack)]])); process.exit(1); });
