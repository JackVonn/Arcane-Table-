
function scanCard(nm, c) { const r = []; for (const t of textsAll(c)) { let A; try { A = effectProgram(t); } catch (e) { r.push(['exc', nm, t, String(e.message)]); continue; } if (!A) continue;
  if (!A.steps.length && !(A.manual || []).length) r.push(['empty', nm, t]); if ((A.manual || []).length) r.push(['manual', nm, t, A.manual[0]]);
  const js = JSON.stringify(A.steps); for (const m of js.matchAll(/"sub":\[([^\]]*)\]/g)) for (const q of m[1].split(',')) { const w = q.replace(/"/g, ''); if (/s$/.test(w) && !SUBTYPE_WORDS.has(w.toLowerCase())) r.push(['sub', nm, w, t]); }
  A.steps.forEach((s, i) => { if (i && s.it === true && s.op !== 'ox') { const v = A.steps.slice(0, i).reverse().find(q => q.op !== 'note'); if (v && v.op !== 'ox' && (v.to === 'each' || v.all || v.each || (v.spec && v.tg == null && v.it == null))) r.push(['pron', nm, v.op + ' [' + String(v.text).slice(0, 120) + '] → ' + s.op + ' [' + String(s.text).slice(0, 100) + ']']); } }); } return r; }
