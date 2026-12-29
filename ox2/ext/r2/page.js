
/* ---------- A question for a player at another computer ----------
   Whatever a player has to choose while somebody else's spell or ability resolves (what to discard, whether to pay, which
   creature to sacrifice) is asked on their own screen. The question goes through the room document beside the game, like the
   chat, so the game itself is not touched while they think. Everybody else waits: a move made meanwhile would be lost. */
const FAR = { n: 0, mine: new Set(), open: null, done: new Set(), seen: {}, skip: null, said: false };
const farTo = p => { const pl = G && G.players[p]; return pl && pl.e2ctl && G.players[pl.e2ctl.by] ? G.players[pl.e2ctl.by] : pl; };
const farOK = p => { if (!G || !G.online || !NET || !NET.data) return false; const q = farTo(p); return !!q && !q.bot && !!q.cid && q.cid !== NET.cid && !isAway(q.cid) && !!(NET.data.far || {})[q.cid]; };
// Can this player be asked: at this screen, or at their own?  (a bot, or somebody who is away, is not asked: the game chooses for them)
function canAsk(p) { return !!G && !!G.players[p] && !G.players[p].bot && (canControl(p) || farOK(p)); }
const farPlain = l => String(l).replace(/<[^>]*>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const farLab = l => ({ t: farPlain(l), c: (String(l).match(/data-prev="([^"]+)"/) || [])[1] || '' });
const farShowLab = l => (l && l.c && (Cards.byId.get(l.c) || findCardObj(l.c)) ? '<span data-prev="' + esc(l.c) + '">' + esc(l.t) + '</span>' : esc((l && l.t) || ''));
const farInt = (v, n) => (Number.isInteger(+v) && v !== null && +v >= 0 && +v < n ? +v : null);
function qYes(p, msg) { return canControl(p) ? confirmBox(msg) : farAsk(p, { k: 'yes', t: farPlain(msg) }).then(v => v === true); }
function qOpt(p, title, labels, opts = {}) { return canControl(p) ? pickOption(title, labels, opts) : farAsk(p, { k: 'opt', t: farPlain(title), l: labels.map(farLab), must: !!opts.must }).then(v => { const i = v == null ? null : farInt(v, labels.length); return i == null && opts.must ? 0 : i; }); }
function qMany(p, title, labels, checked) { return canControl(p) ? pickMany(title, labels, checked) : farAsk(p, { k: 'many', t: farPlain(title), l: labels.map(farLab), on: labels.map((l, i) => !!(checked && checked[i])) }).then(v => (Array.isArray(v) ? [...new Set(v.map(i => farInt(i, labels.length)).filter(i => i != null))] : labels.map((l, i) => i).filter(i => checked && checked[i]))); }
function qText(p, title, def = '') { return canControl(p) ? askText(title, def) : farAsk(p, { k: 'text', t: farPlain(title), d: String(def) }).then(v => (v == null ? def : String(v).slice(0, 80))); }
function qPlayer(p, title, choices, def) { return canControl(p) ? pickPlayer(title, choices, def) : farAsk(p, { k: 'opt', t: farPlain(title), l: choices.map(i => ({ t: G.players[i].name, c: '' })), must: true }).then(v => { const i = v == null ? null : farInt(v, choices.length); return i == null ? def : choices[i]; }); }
function qCards(p, title, items, opts = {}) {
  if (canControl(p)) return pickCards(title, items, opts);
  const need = opts.need || 0, max = opts.max != null ? opts.max : need || items.length;
  return farAsk(p, { k: 'cards', t: farPlain(title), us: items.map(it => it.uid), nt: items.map(it => String(it.note || '')), need, max }).then(v => { const l = Array.isArray(v) ? items.filter(it => v.includes(it.uid)).map(it => it.uid) : null; return l && l.length <= max && (!need || l.length === need) ? l : items.slice(0, need).map(it => it.uid); });
}
function qArrange(p, title, cards, rows, start) {
  if (canControl(p)) return arrangeCards(title, cards, rows, start);
  return farAsk(p, { k: 'arr', t: farPlain(title), us: cards.map(x => x.uid), rows: rows.map(r => ({ label: r.label, hint: r.hint, num: r.num })) }).then(v => { const same = [cards, ...rows.slice(1).map(() => [])]; if (!Array.isArray(v) || v.length !== rows.length) return same; const out = v.map(r => (Array.isArray(r) ? r : []).map(u => cards.find(x => x.uid === u)).filter(Boolean)), l = out.flat(); return l.length === cards.length && new Set(l).size === l.length ? out : same; });
}
function qTarget(p, title, cands, noneLabel, must) { return canControl(p) ? pickTarget(title, cands, noneLabel, must) : farAsk(p, { k: 'tgt', t: farPlain(title), l: cands.map(t => ({ k: t.k, uid: t.uid, p: t.p, t: tgName(t) })), none: noneLabel || '', must: !!must }).then(v => { const i = v == null ? null : farInt(v, cands.length); return i == null ? (must ? cands[0] : null) : cands[i]; }); }
// the reader's own questions (ask.* in OX): undefined = nobody can be asked there, the game chooses
function oxRemoteAsk(p, q) {
  if (!farOK(p)) return undefined;
  if (q.k === 'opt') return farAsk(p, { k: 'opt', t: q.t, l: q.l.map(t => ({ t: String(t), c: '' })), must: true });
  return farAsk(p, q.k === 'cards' ? { ...q, nt: [] } : q);
}
// asks, waits for the answer, and takes the question away again
async function farAsk(p, q) {
  if (!farOK(p)) return undefined;
  const to = farTo(p), room = NET.room, gid = G.gid, id = NET.cid + '-' + Date.now().toString(36) + '-' + (++FAR.n), wait = ms => new Promise(r => setTimeout(r, ms)), here = () => !!NET && NET.room === room && !!G && G.gid === gid;
  render();                                                  // what has happened so far goes out first, so they see what they are asked about
  for (let i = 0; i < 400 && here() && (NET.busy || NET.dirty); i++) { if (!NET.busy) netPush(); await wait(25); }
  if (!here()) return undefined;
  FAR.mine.add(id); let ans;
  try {
    await netModify(d => { d.asks = { ...(d.asks || {}), [id]: { to: to.cid, by: NET.cid, n: to.name, gid, q } }; });
    farPill();
    for (let t0 = Date.now(); ; ) {
      await wait(150); if (!here()) return undefined;
      const a = ((NET.data || {}).asks || {})[id]; if (!a) return undefined;
      if ('a' in a) { ans = a.a === null ? null : a.a; break; }
      if (FAR.skip === id || isAway(to.cid)) { log(to.name + ' did not answer, so the game chooses for them'); return undefined; }
      if (Date.now() - t0 > 40000 && !FAR.late) { FAR.late = id; farPill(); }
    }
    return ans;
  } catch (e) { return undefined; } finally {
    FAR.mine.delete(id); FAR.skip = null; FAR.late = null;
    if (here()) { try { await netModify(d => { if (!d.asks || !d.asks[id]) return false; delete d.asks[id]; }); } catch (e) { if (NET && NET.data && NET.data.asks) delete NET.data.asks[id]; } }
    farPill();
  }
}
// the questions that hold up this game now
function farList() {
  if (!NET || !NET.data || !NET.data.asks || !G || !G.online) return [];
  return Object.entries(NET.data.asks).filter(([id, a]) => { if (!a || a.gid !== G.gid) return false; if (!FAR.seen[id]) FAR.seen[id] = Date.now(); return a.by === NET.cid ? FAR.mine.has(id) : !isAway(a.by) && Date.now() - FAR.seen[id] < 900000; });
}
const farBusy = () => farList().length > 0;
function farPill() {
  let el = document.getElementById('farPill'); const l = farList().filter(([id, a]) => a.to !== NET.cid && !('a' in a));
  if (!l.length) { if (el) el.style.display = 'none'; return; }
  if (!el) { el = document.createElement('div'); el.id = 'farPill'; el.style.cssText = 'position:fixed;left:50%;top:44px;transform:translateX(-50%);z-index:940;background:#1b2a4aee;border:1px solid #7f9bff99;color:#dbe6ff;border-radius:16px;padding:6px 16px;font-size:14px;font-weight:600'; document.body.appendChild(el); }
  const [id, a] = l[0]; el.innerHTML = '⏳ Waiting for ' + esc(a.n || 'a player') + ' to choose' + (FAR.late === id ? ' <button id="farSkip" style="margin-left:10px">Let the game choose</button>' : ''); el.style.display = 'block';
  const b = document.getElementById('farSkip'); if (b) b.onclick = () => { FAR.skip = id; };
}
// a question that came for this screen
async function farShow(q) {
  const card = (u, i) => { const f = findInst(u); return f ? (f.x.faceDown && !canControl(f.p) ? { ...f.x.card, name: 'Face-down card', img: '', sm: '' } : f.x.card) : { id: '', name: '?', mana: '', type: '', text: '', pt: '', loy: '', img: '', sm: '', back: '' }; };
  if (q.k === 'yes') return !!(await confirmBox(q.t));
  if (q.k === 'opt') return pickOption(q.t, (q.l || []).map(farShowLab), { must: !!q.must });
  if (q.k === 'many') return pickMany(q.t, (q.l || []).map(farShowLab), q.on || []);
  if (q.k === 'text') return askText(q.t, String(q.d || ''));
  if (q.k === 'num') { const v = parseInt(await askText(q.t + ' (' + q.lo + ' to ' + q.hi + ')', String(q.hi)), 10); return isNaN(v) ? q.lo : v; }
  if (q.k === 'cards') return pickCards(q.t, (q.us || []).map((u, i) => ({ uid: u, card: card(u), note: (q.nt || [])[i] || '' })), q.need ? { need: q.need } : { max: q.max });
  if (q.k === 'arr') { const r = await arrangeCards(q.t, (q.us || []).map(u => (findInst(u) || {}).x).filter(Boolean), q.rows || []); return r.map(l => l.map(x => x.uid)); }
  if (q.k === 'tgt') { const l = q.l || [], t = await pickTarget(q.t, l.map(t => ({ ...t })), q.none || undefined, !!q.must); return !t || t === TG_ABORT ? null : l.findIndex(o => o.k === t.k && (t.k === 'player' ? o.p === t.p : o.uid === t.uid)); }
  return null;
}
async function farWatch() {
  if (!NET || !NET.data) return;
  const d = NET.data;
  if (!(d.far || {})[NET.cid] && !FAR.told && !NET.busy && !NET.dirty) { FAR.told = true; netModify(x => { if ((x.far || {})[NET.cid]) return false; x.far = { ...(x.far || {}), [NET.cid]: 1 }; }).catch(() => { }).finally(() => { FAR.told = false; }); }      // this version can be asked
  const left = Object.entries(d.asks || {}).filter(([id, a]) => a && a.by === NET.cid && !FAR.mine.has(id)).map(([id]) => id);
  if (left.length && !NET.busy && !NET.dirty && !FAR.sweep) { FAR.sweep = true; netModify(x => { for (const id of left) if (x.asks) delete x.asks[id]; }).catch(() => { }).finally(() => { FAR.sweep = false; }); }      // asked before this page was loaded again
  farPill();
  if (FAR.open) { if (!(d.asks || {})[FAR.open]) { FAR.open = null; closeOverlay(); if (TGT) { TGT = null; tgMark(); } } return; }
  const next = farList().find(([id, a]) => a.to === NET.cid && !('a' in a) && !FAR.done.has(id)); if (!next) return;
  if ($('#overlay').style.display === 'flex' || TGT) return;  // something else is open here: right after it
  const [id, a] = next; FAR.open = id; try { chime('turn'); } catch (e) { }
  let v = null; try { v = await farShow(a.q || {}); } catch (e) { v = null; }
  FAR.done.add(id); if (FAR.open !== id) return; FAR.open = null; if (v === undefined) v = null;
  for (let i = 0; i < 6; i++) { try { if (!NET || await netModify(x => { if (!x.asks || !x.asks[id]) return false; x.asks[id].a = v; }) || !((NET.data || {}).asks || {})[id]) break; } catch (e) { } await new Promise(r => setTimeout(r, 400)); }
}
setInterval(() => { try { farWatch(); } catch (e) { } }, 400);
// while somebody is thinking about a question, nobody else moves (and the one who is asked only answers)
for (const ev of ['click', 'dragstart', 'contextmenu']) document.addEventListener(ev, e => { if (!G || !G.online || !farBusy() || !e.target.closest || !e.target.closest('#table') || TGT) return; e.stopPropagation(); e.preventDefault(); if (ev === 'click') toast('One moment: a player is choosing something', 1600); }, true);

// Extra mana "of any color" from what watches a permanent tapped for mana (Fertile Ground, Dawn's Reflection): "*" is one mana whose colour is still open
function r2stars(b) { const n = (String(b).match(/\*/g) || []).length; if (!n) return [b]; const base = b.replace(/\*/g, ''); let l = ['']; for (let i = 0; i < Math.min(n, 3); i++) l = l.flatMap(s => MANA.filter(c => c !== 'C' && (!s || c >= s[s.length - 1])).map(c => s + c)); return l.map(s => base + s + (n > 3 ? 'G'.repeat(n - 3) : '')); }
async function r2pickStars(b, x, p) { let r = ''; const cs = ['W', 'U', 'B', 'R', 'G'], n = (b.match(/\*/g) || []).length; let k = 0; for (const ch of b) { if (ch !== '*') { r += ch; continue; } k++; const i = canControl(p) && !G.players[p].bot ? await pickOption(x.card.name + ': one more mana of any color' + (n > 1 ? ' (' + k + ' of ' + n + ')' : ''), cs.map(c => manaStr(c)), { must: true }) : 4; r += cs[i] || 'G'; } return r; }

// "… token with flying and '{R}: This token gets +1/+0 until end of turn.'": what stands in single quotes outside of double ones is a quoted ability like any other
function r2tok(t0) { return String(r2q(String(t0))).split('"').map((s, i) => (i % 2 ? s : s.replace(/\bthis token\b/gi, '~'))).join('"'); }
function r2q(t0) {
  const R2Q = r2q.m || (r2q.m = new Map());
  const t = String(t0 == null ? '' : t0); if (!/(?:^|[\s(])'(?=[A-Z{+−\d~])/.test(t)) return t0; const had = R2Q.get(t); if (had != null) return had;
  let out = '', dbl = false, i = 0;
  while (i < t.length) {
    const ch = t[i];
    if (ch === '"') { dbl = !dbl; out += ch; i++; continue; }
    if (ch === "'" && !dbl && (i === 0 || /[\s(]/.test(t[i - 1])) && /[A-Z{+−\d~]/.test(t[i + 1] || '')) {
      let e = -1, any = -1; for (let j = i + 2; j < t.length && t[j] !== '\n' && t[j] !== '"'; j++) if (t[j] === "'" && !/[A-Za-z0-9]/.test(t[j + 1] || ' ')) { if (/[.!?)]/.test(t[j - 1])) { e = j; break; } if (/^'(?: and |[.,;]|$|\n)/.test(t.slice(j)) || any < 0) any = j; }
      if (e < 0) e = any; const body = e > 0 ? t.slice(i + 1, e) : ''; if (body && /[:.,]|^(?:Whenever|When|At|This|Equipped|Enchanted) /.test(body)) { out += '"' + body + '"'; i = e + 1; continue; }
    }
    out += ch; i++;
  }
  if (R2Q.size > 3000) R2Q.clear(); R2Q.set(t, out); return out;
}

// a card that was given an ability in exile is itself again when it goes elsewhere
{ const f = moveInst; moveInst = function (uid, ...a) { const e = findInst(uid), c = e && e.x.r2card; if (c && e.zone === 'exile') { e.x.card = c; delete e.x.r2card; } return f(uid, ...a); }; }
// Sentences the general reader takes for something else: put into other words before anybody reads them
const R2PRE = [
  [/*detect*//^exchange control of (target noncreature spell and target creature)\. then the spell's controller may choose new targets for it\.?$/i, 'Swap control of $1, new targets.'],
  [/^exile it\. then that player copies each instant or sorcery card exiled with (?:~|this enchantment)\. for each copy, the player may cast the copy without paying its mana cost\.?$/i, 'All that the storm holds is cast again.'],
  [/^(if you control equipment named [^.]+\.) attach those equipment to it\.?$/i, '$1 Attach the three named equipment to it.'],
  [/*detect*//^(if this card is in your graveyard and it's your turn, you may cast )it( from your graveyard this turn\.?)$/i, '$1~$2'],
  [/^(choose target creature, planeswalker, or vehicle\. mill two cards, then destroy the chosen permanent if )its (mana value)/i, "$1the chosen permanent's $2"],
  [/^(put an? [a-z]+ counter on it or remove one from it\. when you remove a counter this way, choose one —)\s*\n\s*(•[^\n]*)\n\s*(•[^\n]*)$/i, '$1 $2 $3'],
  [/^for each color, put a \+1\/\+1 counter on a dragon you control of that color\. if you put \+1\/\+1 counters on five dragons this way, you win the game\.?$/i, 'The five spirit dragons are called.'],
  [/^choose a creature card with mana value 1 in your graveyard, then do the same for creature cards with mana value 2 and 3\. return those cards to the battlefield\.?$/i, 'The gruesome menagerie returns.'],
  [/\bif it's a creature, put a \+0\/\+1 counter on it for each 1 damage prevented this way at the beginning of the next end step\b/i, 'At the beginning of the next end step, put a +0/+1 counter on that creature for each 1 damage prevented this way'],
];
R2PRE.push(
  [/(prevent that damage\. )This creature's controller and that player each /i, '$1You and that player each '],
  [/^(if this creature is a detective, it becomes a legendary creature named Mileva, the Stalwart), it has base power and toughness 5\/5, and it gains /i, '$1. If this creature is legendary, it has base power and toughness 5/5 and gains '],
);
function r2exLv(x) { return (x.abP || x.abT || x.be || x.ovS || /would leave the battlefield, exile it instead/i.test(x.card.text || '')) && linesOf(x).some(t => /^if (?:~|this [a-z]+|it) would leave the battlefield, exile it instead/i.test(t)); }
// "that player" is not the player attacked but the one who owns the creature
const R2TRG = { 'Nihiloor': [/that player loses 2 life/i, "that creature's owner loses 2 life"] };
// "casts an instant or sorcery card": a copy that is cast is no card (Eye of the Storm would go on for ever)
const R2CARD = /^exile it\. Then that player copies each instant or sorcery card exiled with/i;
{ const f = pushAbility; pushAbility = function (src, q, text, extra) { if (R2CARD.test(text) && extra && extra.ctx && extra.ctx.spell != null) { const s = findInst(extra.ctx.spell); if (!s || s.x.copy) return; } const w = src && src.card && R2TRG[src.card.name]; return f(src, q, w ? String(text).replace(w[0], w[1]) : text, extra); }; }
function r2hasPw(p, ty) { return !!G.players[p] && G.players[p].z.battlefield.some(y => !y.faceDown && /\bPlaneswalker\b/.test(typeOf(y)) && new RegExp('\\b' + ty + '\\b').test(typeOf(y))); }
function r2noReg(x) { if (!x.oxHb || x.oxHb.k !== turnKey()) return false; for (const u of x.oxHb.l) { const f = findInst(u); if (f && f.x.abT && linesOf(f.x).some(t => /^creatures dealt damage by (?:~|this creature) this turn can't be regenerated this turn/i.test(t))) return true; } return false; }

/* ----- stickers, tickets, Attractions, drafting: a game here has no sticker sheets, no Attraction deck and was not drafted. By the rules a player without them can't do that part; the rest of the card is carried out ----- */
const R2STK = /*detect*//sticker|\{TK\}|\battractions?\b/i;
function r2stA(t) {                                            // what is counted or looked for: nothing here ever has a sticker on it
  if (!R2STK.test(t)) return t;
  return t.replace(/ (?:with|that has) an? (?:name |art |ability |power and toughness )?stickers? on (?:it|them)\b/gi, ' with a sticker counter on it')
    .replace(/*detect*//\ba stickered permanent\b/gi, 'a permanent with a sticker counter on it')
    .replace(/*detect*//\byou've visited an attraction this turn\b/gi, 'you control a permanent with an attraction counter on it')
    .replace(/*detect*//the number of permanents you control with an art sticker plus the number of cards in your graveyard with an art sticker/i, 'the number of permanents you control with a sticker counter on them')
    .replace(/*detect*//\bfor each name sticker on (?:this aura|~) with \w+ or (?:fewer|more) letters/i, 'for each sticker counter on ~')
    .replace(/ and has all abilities of ability stickers on [^.]+/i, '')
    .replace(/*detect*//\bif you control an employee, a performer, or a robot, you may get \{TK\} or create a treasure token\. if you control all three, you may put a sticker on a nonland permanent you own/i, 'if you control an Employee or Performer or Robot, you may create a Treasure token');
}
function r2stB(t0) {                                           // an effect, sentence by sentence
  if (!R2STK.test(t0)) return t0;
  return String(t0).split('\n').map(line => {
    const b = (line.match(/*detect*//^\s*•\s*/) || [''])[0]; let gone = false; const out = [];
    for (let s of line.slice(b.length).split(/*detect*//(?<=\.)\s+/)) {
      s = r2stA(s); if (gone && /*detect*//^(?:when you do|if you do|put one of those cards)\b/i.test(s)) continue;
      if (/*detect*//^destroy target creature and up to x other target creatures, where x is the number of attractions/i.test(s)) { out.push('Destroy target creature.'); continue; }
      if (/ and choose an attraction you control /i.test(s)) { out.push(s.replace(/ and choose an attraction you control .*$/i, '.')); gone = 'myra'; continue; }
      if (gone === 'myra') continue;
      s = s.replace(/*detect*//^you may put a name sticker on it, then (it becomes an aura with enchant creature)/i, 'This enchantment becomes an Aura with enchant creature');
      s = s.replace(/*detect*//^return a creature card from your graveyard to the battlefield and attach this aura to it/i, 'Return a creature card from your graveyard to the battlefield. Attach this enchantment to that creature');
      const parts = s.replace(/*detect*//\.$/, '').split(/*detect*//, then /i);
      for (const [i, q0] of parts.entries()) {
        const q = q0.trim(); let m; if (/*detect*//^(?:then )?no (?:sticker is put|attraction is opened)$/i.test(q)) { out.push(q + '.'); continue; }      // read a second time
        if ((m = q.match(/*detect*//^you get ((?:\{TK\})+)$/i))) { out.push(['One ticket is', 'Two tickets are', 'Three tickets are', 'Four tickets are'][m[1].length / 4 - 1] + ' counted.'); continue; }
        if (/*detect*//^(?:you may )?(?:put|distribute|place) .*\bstickers?\b/i.test(q)) { out.push('No sticker is put.'); gone = true; continue; }
        if (/*detect*//^(?:you may )?(?:open|roll to visit) .*\battractions?\b/i.test(q)) { out.push('No Attraction is opened.'); continue; }
        if (R2STK.test(q) || (gone && i && /*detect*//\bstickers?\b/i.test(s))) { gone = true; continue; }      // counted by the stickers there are: none
        out.push((i && !out.length ? q[0].toUpperCase() + q.slice(1) : i ? 'Then ' + q : q) + '.');
      }
    }
    return b + (out.join(' ') || 'No sticker is put.');
  }).join('\n');
}
const R2DRAFT = [
  [/*detect*//^you may search your hand and\/or library for a card with a name noted as you drafted.*$/i, 'Nothing was noted in a draft.'],
  [/*detect*//^you may search your library for a card with a name you noted for cards named.*$/i, 'Nothing was noted in a draft.'],
  [/*detect*//^if you guessed correctly for a card named [^,]+, draw a card\.?$/i, 'Nothing was noted in a draft.'],
  [/*detect*//^choose a card at random you exiled with cards named .*$/i, 'Nothing was noted in a draft.'],
  [/*detect*//power less than or equal to the highest number you noted for cards named [^.]+/i, 'power 0 or less']];
{ const f = trigLines, M = new WeakMap(); trigLines = function (card) { const l = f(card); if (!R2STK.test(card.text || '')) return l; let r = M.get(l); if (!r) { r = l.map(r2stA); M.set(l, r); M.set(r, r); } return r; }; }
// events that can't happen here, and lines with nothing to do in a game
const R2NEVER = /*detect*//^when(?:ever)? you (?:(?:place|put) an?(?: (?:name|art|ability))? sticker|roll to visit your attractions|visit an attraction|open an attraction|claim the prize of an attraction)\b/i;
{ const f = trigWatched; trigWatched = line => f(line) || R2NEVER.test(line); }
{ const f = trigWatched0; trigWatched0 = line => f(line) || R2NEVER.test(line); }
{ const f = illegalWhy; illegalWhy = c => f(c) || (/*detect*//^Stickers\b|\bAttraction\b/.test(String(c.type || '').split(' // ')[0]) ? 'a sticker sheet or an Attraction never goes into the deck itself' : ''); }

/* ----- teamwork, dilemmas ----- */
{ const f = e4Did; e4Did = function (p, k, v) { f(p, k, v); if (k === 'e4DilT' && G && G.rules) oxKw('dilemma', p); }; }
function r2teamTap(u) { return stackItems().some(i => i.x.cf && Array.isArray(i.x.cf.team) && i.x.cf.team.includes(u)); }
// "You may cast this spell as though it had flash if it's cast using teamwork."
function r2teamFl(c, p) { if (!/*detect*//as though it had flash if it's cast using teamwork/i.test(c.text || '')) return false; const n = +((String(c.text).match(/*detect*//(?:^|\n)teamwork (\d+)/i) || [])[1] || 0); return n > 0 && G.players[p].z.battlefield.filter(y => isCreature(y) && !y.tapped).reduce((a, y) => a + Math.max(0, pt(y, p)[0]), 0) >= n; }

/* ----- Gemstone Caverns: in the opening hand of somebody who does not start ----- */
{ const f = openingHandPlays; openingHandPlays = async function (seat) {
  const pl = G && G.players[seat];
  if (pl && G.active !== seat) for (const x of pl.z.hand.slice()) {
    if (!/*detect*//^if (?:~|this card) is in your opening hand and you're not the starting player, you may begin the game with/im.test(trigLines(x.card).join('\n'))) continue;
    if (!pl.bot && !(await confirmBox(x.card.name + ' is in your opening hand and somebody else starts: begin the game with it on the battlefield, with a luck counter on it? You then exile a card from your hand.'))) continue;
    log(pl.name + ' begins the game with ' + x.card.name + ' on the battlefield', 't'); await putOntoA(x, seat, false); x.counters = { ...x.counters, luck: 1 };
    const h = pl.z.hand; if (!h.length) continue;
    let i = 0; if (pl.bot) { let w = -1; h.forEach((y, k) => { const v = /*detect*//\bLand\b/.test(y.card.type || '') ? -1 : cmcOf(y); if (v > w) { w = v; i = k; } }); } else i = await pickOption(x.card.name + ': exile which card from your hand?', h.map(y => '<span data-prev="' + esc(y.card.id) + '">' + esc(y.card.name) + '</span>'), { must: true });
    const y = h[i == null || i < 0 ? 0 : i]; log(x.card.name + ': ' + pl.name + ' exiles ' + y.card.name + ' from their hand', 't'); moveInst(y.uid, seat, 'exile'); G.seq++;
  }
  return f(seat);
}; }

/* ----- Space Beleren: three sectors ----- */
const R2SEC = ['alpha', 'beta', 'gamma'];
const r2sec = x => (x.sector && x.sector.ts === x.ts ? x.sector.s : null);
const r2secOf = () => { for (const [p, pl] of G.players.entries()) for (const y of pl.z.battlefield) if (!y.faceDown && /*detect*//(?:^|\n)space sculptor\b/i.test(y.card.text || '')) return p; return null; };
const r2secNo = p => G.players[p].z.battlefield.filter(x => isCreature(x) && r2sec(x) == null);
const r2secT = s => R2SEC[s][0].toUpperCase() + R2SEC[s].slice(1) + ': ' + (G.players.flatMap(pl => pl.z.battlefield.filter(x => isCreature(x) && r2sec(x) === s).map(x => x.card.name)).join(', ') || 'nobody yet');
function r2secPut(x, s) { x.sector = { s, ts: x.ts }; const f = findInst(x.uid); log(x.card.name + ' (' + (f ? G.players[f.p].name : '') + ') is in the ' + R2SEC[s] + ' sector', 't'); G.seq++; }
const r2secBot = p => { const n = [0, 1, 2].map(s => G.players[p].z.battlefield.filter(x => isCreature(x) && r2sec(x) === s).length); return n.indexOf(Math.min(...n)); };
let r2secBusy = false;
async function r2sectors() {
  if (r2secBusy || !G || !G.rules || asking()) return; const me = r2secOf(); if (me == null) return; r2secBusy = true;
  try {
    for (const p of [...opponentsOf(me), me]) { if (G.players[p].lost) continue;      // opponents first
      for (const x of r2secNo(p)) {
        if (G.players[p].bot) { if (!botDriver()) break; r2secPut(x, r2secBot(p)); continue; }
        if (!canControl(p)) break;
        const i = await pickOption(G.players[p].name + ': which sector is ' + esc(x.card.name) + ' in?', [0, 1, 2].map(s => esc(r2secT(s))), { must: true }), f = findInst(x.uid);
        if (f && f.zone === 'battlefield' && r2sec(x) == null) r2secPut(x, i == null || i < 0 ? 0 : i);
      }
      if (r2secNo(p).length && !G.players[p].bot) break;      // the next one waits for these
    }
  } finally { r2secBusy = false; }
}
{ const f = checkState; checkState = (...a) => { const r = f(...a); if (G && G.rules && !G.over && !r2secBusy) { const me = r2secOf(); if (me != null && G.players.some((pl, p) => !pl.lost && r2secNo(p).length)) setTimeout(r2sectors, 0); } return r; }; }
{ const f = cantBlock; cantBlock = function (b, bp, a, ap) { if (G.r2secB === turnKey() && r2sec(a) != null && r2sec(a) !== r2sec(b)) return a.card.name + ' can only be blocked by creatures in the ' + R2SEC[r2sec(a)] + ' sector'; return f(b, bp, a, ap); }; }
// what was last done to a whole group, for "They gain …", "Those creatures …" in the sentence after it
function r2grpOf(c, s, l) { c.r2grp = { t: s.text, l: l.map(f => f.x.uid) }; return l; }
function r2tgs(prog, s) { const w = String(s.text || '').toLowerCase().split(' ')[0]; if (!['they', 'those', 'each'].includes(w)) return null; const i = prog.steps.findIndex(q => q.text === s.text && q.op === s.op), pv = i > 0 ? prog.steps[i - 1] : null; if (!pv || pv.tg == null || !pv.text) return null; const l = prog.steps.slice(0, i).filter(q => q.text === pv.text && q.tg != null).map(q => q.tg); return l.length > 1 ? l : null; }
function r2they(prog, s, c) { const i = prog.steps.findIndex(q => q.text === s.text && q.op === s.op), pv = i > 0 ? prog.steps[i - 1] : null, w = String(s.text || '').toLowerCase().split(' ')[0]; if (!pv || !['they', 'those', 'each'].includes(w)) return false; return pv.text === c.r2grp.t || (!!pv.it && r2they(prog, pv, c)); }
{ const f = makeTok; makeTok = function (p, ...r) { const l = f(p, ...r); if (G && G.rules && Array.isArray(l) && OX.r2tok) l.forEach(x => OX.r2tok(x, p)); return l; }; }
// "Add {B} or {G} for each …": how many of each
async function r2split(name, cols, n, human) {
  if (n <= 0) return ''; if (!human) return cols[0].repeat(n);
  if (cols.length === 2) { const l = Array.from({ length: n + 1 }, (_, i) => cols[0].repeat(n - i) + cols[1].repeat(i)), i = await pickOption(`${name}: add which mana?`, l.map(o => esc(manaStr(o)))); return l[i == null ? 0 : i]; }
  let got = ''; for (let j = 0; j < n; j++) { const i = await pickOption(`${name}: mana ${j + 1} of ${n}: which one?`, cols.map(ch => esc(manaStr(ch)))); got += cols[i == null ? 0 : i]; } return got;
}
// "the number of creatures you control that are Fungi and/or Saprolings" (The Mycotyrant)
{ const f = countPhrase, one = w => (/^fungi$/i.test(w) ? 'Fungus' : w[0].toUpperCase() + w.slice(1).toLowerCase().replace(/s$/, '')); countPhrase = function (raw, p, src, dry) { const m = String(raw).match(/^creatures? you control that are ([a-z]+) and\/or ([a-z]+)\.?$/i); if (!m) return f(raw, p, src, dry); return dry ? 0 : G.players[p].z.battlefield.filter(y => !y.faceDown && isCreature(y) && (isSub(y, one(m[1])) || isSub(y, one(m[2])))).length; }; }
// what an ability with a mark for the program says to people
function r2show(t) {
  t = String(t == null ? '' : t); if (!t.includes('§')) return t;
  return t.replace(/§keepCombat\.?/g, 'This mana lasts until end of combat.').replace(/§earthBack\.?/g, 'Return ~ to the battlefield tapped.').replace(/§pair\.?/g, 'You may pair ~ with another unpaired creature you control for as long as both remain creatures on the battlefield under your control.')
    .replace(/§defeated\.?/g, 'Exile ~, then you may cast it transformed without paying its mana cost.').replace(/§backup:(\d+)\.?/g, (q, n) => 'Put ' + n + ' +1/+1 counter' + (n === '1' ? '' : 's') + " on target creature. If that's another creature, it gains the other abilities of ~ until end of turn.").replace(/ *§[a-zA-Z]+(?::[^\s]*)?/g, '').trim();
}
// "the greatest mana value among your commanders": also those in the command zone (Tangleweave Armor, Cactus Preserve)
{ const f = amountOf, re = /*detect*//^the greatest mana value (?:among your commanders|of a commander you own on the battlefield or in the command zone)$/i; amountOf = function (raw, p, src, last, dry) { if (!re.test(String(raw).trim().replace(/\.$/, ''))) return f(raw, p, src, last, dry); let v = 0; if (!dry) for (const q of G.players) for (const x of [...q.z.battlefield, ...q.z.command]) if (x.cmdr && x.owner === p) v = Math.max(v, cmcOf(x)); return v; }; }
const r2pre = t0 => { let t = r2stB(String(t0 == null ? '' : t0)); for (const [a, b] of R2DRAFT) if (a.test(t)) t = t.replace(a, b); for (const [a, b] of R2PRE) if (a.test(t)) t = t.replace(a, b); return t; };
{ const f = effectProgram, g = oxProgram; effectProgram = t => f(r2pre(t)); oxProgram = t => g(r2pre(t)); }
