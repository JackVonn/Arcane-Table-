
const { load } = require('./env.js'); const t0 = Date.now();
const g = load(process.argv[2], '', process.argv[3]);
console.log('loaded', Date.now() - t0, 'cards', g.__real.length);
console.log(g.__run("JSON.stringify(effectProgram('Destroy target creature. Its controller loses 2 life.')).slice(0,400)"));
