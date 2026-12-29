
function scanNames() { return Object.keys(REAL); }
function textsAll(c) { const L = new Set(); try { if (/(?:Instant|Sorcery)/.test((c.type || '').split(' // ')[0])) { const p = [].concat(spellText(c).pre || []).join('\n'); if (p) L.add(p); for (const m of spellText(c).modes || []) L.add(m); } } catch (e) {} try { for (const a of abilitiesOf(c)) if (a.effect) L.add(a.effect); } catch (e) {} try { for (const l of trigLines(c)) { const e = trigEffectOf(l); if (e) L.add(e); } } catch (e) {} return [...L]; }
function scanOne(nm) { return scanCard(nm, REAL[nm]); }
