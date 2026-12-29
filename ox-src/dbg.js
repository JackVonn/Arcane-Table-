
const { load } = require('./env.js'); const [,, html, cards, js] = process.argv; const g = load(html, '', cards === '-' ? undefined : cards); g.require = require;
g.__errs = []; Promise.resolve(g.__run('(async()=>{' + require('fs').readFileSync(js, 'utf8') + '})()')).then(r => { console.log(typeof r === 'string' ? r : JSON.stringify(r, null, 1)); process.exit(0); }, e => { console.log('ERR', e && e.stack || e); process.exit(1); });
