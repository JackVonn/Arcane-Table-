// Mana symbols: wherever the page writes {W} {U} {B} {R} {G} {C} {2} {X} {T} ... (the log, questions, menus, toasts, a card without a picture, deck lists)
// the round coloured symbol is shown instead of the braces; the text stays inside it, hidden, so copying, searching and code that reads the text still see {R}.
//   bash run.sh tests345.js 400000      (expects 30 checks)
window.__oppStop = true;
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  try {
    const mk = (name, type, mana, text, pt) => ({ id: 'tst-' + name.toLowerCase().replace(/\W+/g, '-'), name, mana: mana || '', cmc: 0, type, text: text || '', pt: pt || '', loy: '', img: '', sm: '', back: '' });
    const forest = mk('Forest', 'Basic Land — Forest', '', '({T}: Add {G}.)');
    const bear = mk('Test Bear', 'Creature — Bear', '{1}{G}', '', '2/2');
    const sage = mk('Test Sage', 'Creature — Elf Druid', '{R}{W}', '{2}{G}, {T}: Draw a card.\n{T}: Add {G}{G}.', '1/1');
    Cards.add([forest, bear, sage]);
    showTab('play'); await wait(200);
    const P = i => G.players[i];
    const box = async (html, tag = 'div') => { const d = document.createElement(tag); d.innerHTML = html; d.dataset.tbox = '1'; document.body.appendChild(d); await wait(40); return d; };      // the symbols are drawn a moment after the text is written
    const syms = d => [...d.querySelectorAll('.ms')];
    const cls = d => syms(d).map(e => e.className.replace(/^ms ?/, '')).join(',');

    // ---------- what is a symbol ----------
    const good = ['W', 'U', 'B', 'R', 'G', 'C', 'w', 'u', 'b', 'r', 'g', '0', '1', '2', '15', '20', 'X', 'T', 'Q', 'S', 'E', 'W/U', 'r/g', '2/W', 'R/P', 'W/U/P', 'C/W'];
    const bad = ['', 'Q2', '99', '21', 'zz', 'R/Z', 'P', 'P/R', 'W/2', 'W/U/R/G', 'RR', 'R/', '/R', 'A', 'N'];
    ok('every symbol of the game is known: ' + good.join(' '), good.every(t => !!symOf(t)), good.filter(t => !symOf(t)).join(' '));
    ok('things in braces that are not symbols are left alone: ' + bad.join(' '), bad.every(t => symOf(t) === null), bad.filter(t => symOf(t) !== null).join(' '));

    // ---------- text turned into symbols ----------
    let d = await box('<p>Pay {1}{G}, then {T}: Add {R}.</p>');
    ok('{1}{G} {T} {R}: four symbols, the words stay', syms(d).length === 4 && d.textContent === 'Pay {1}{G}, then {T}: Add {R}.', syms(d).length + ' ' + d.textContent);
    ok('the symbols are in order and of the right kinds', cls(d) === ',ms-G,ms-T,ms-R' || /^,?ms-G,ms-T,ms-R$/.test(cls(d)), cls(d));
    d = await box('<span>{w}{u}{b}{r}{g}</span>');
    ok('lower case: {w}{u}{b}{r}{g} are the five colours', cls(d) === 'ms-W,ms-U,ms-B,ms-R,ms-G' && d.textContent === '{w}{u}{b}{r}{g}', cls(d) + ' ' + d.textContent);
    ok('each colour has its own picture and its own colour', (() => { const cs = syms(d).map(e => getComputedStyle(e)); return new Set(cs.map(c => c.backgroundColor)).size === 5 && cs.every(c => /svg/.test(c.backgroundImage)); })(), syms(d).map(e => getComputedStyle(e).backgroundColor).join(' | '));
    ok('a symbol is drawn: it has a size and its braces are not visible', syms(d).every(e => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 6 && r.height > 6 && Math.abs(r.width - r.height) < 1 && (c.color === 'rgba(0, 0, 0, 0)' || c.color === 'transparent'); }), syms(d).map(e => { const r = e.getBoundingClientRect(); return r.width + 'x' + r.height; }).join(' '));
    d = await box('<span>{2}{10}{X}{W/U}{2/R}{R/P}{T}{Q}{S}{E}{C}</span>');
    ok('numbers, X, hybrids, Phyrexian, tap, snow, energy and colourless are symbols too', syms(d).length === 11 && d.textContent === '{2}{10}{X}{W/U}{2/R}{R/P}{T}{Q}{S}{E}{C}', syms(d).length);
    ok('a number shows its number (and the 10 is smaller)', syms(d)[0].dataset.v === '2' && syms(d)[1].dataset.v === '10' && /ms2/.test(syms(d)[1].className) && getComputedStyle(syms(d)[0], '::after').content === '"2"', getComputedStyle(syms(d)[0], '::after').content);
    ok('a two-colour hybrid is split in two colours', /linear-gradient/.test(syms(d)[3].style.background) && /linear-gradient/.test(getComputedStyle(syms(d)[3]).backgroundImage), syms(d)[3].style.background);
    ok('the title says what it is', syms(d)[0].title === '2 generic mana' && symOf('R').title === 'red mana' && symOf('W/U').title === 'white or blue mana' && symOf('R/P').title === 'red mana, or 2 life', symOf('W/U').title + ' / ' + symOf('R/P').title);
    d = await box('<span>Not {Q2} {} {99} {R/Z} {R</span>');
    ok('what is not a symbol stays as written', syms(d).length === 0 && d.textContent === 'Not {Q2} {} {99} {R/Z} {R', d.textContent);
    d = await box('<span>{R}{G} and {1}{W}{U}{B}{R}{G}</span>');
    { const k = d.firstChild.childNodes; ok('only the braces are replaced: text around and between them stays', k[1].textContent === '{G}' && /^ and $/.test(k[2].textContent) && k.length === 9, [...k].map(n => n.textContent).join('|')); }

    // ---------- text from other players is text ----------
    d = await box(''); d.textContent = '<img src=x onerror="window.__xss=1"> {R} <b>bold</b>'; await wait(60);
    ok('markup in a message stays text and the symbol next to it still works', !window.__xss && !d.querySelector('img,b') && syms(d).length === 1 && d.textContent === '<img src=x onerror="window.__xss=1"> {R} <b>bold</b>', d.innerHTML.slice(0, 120));
    d = await box(esc('<script>window.__xss=2<\/script>{G}')); await wait(60);
    ok('…also when it comes through esc()', !window.__xss && !d.querySelector('script') && syms(d).length === 1);

    // ---------- where it is not done ----------
    const ta = await box('', 'div'); const t1 = document.createElement('textarea'); t1.value = '{R}{G}'; ta.appendChild(t1);
    const sel = document.createElement('select'); sel.innerHTML = '<option>Pay {1}{G}</option>'; ta.appendChild(sel);
    const inp = document.createElement('input'); inp.value = '{W}'; ta.appendChild(inp);
    await wait(60);
    ok('a text box, a list of choices and an input keep their braces', t1.value === '{R}{G}' && sel.options[0].text === 'Pay {1}{G}' && inp.value === '{W}' && syms(ta).length === 0, syms(ta).length);
    const to = document.createElement('pre'); to.id = 'testout'; to.textContent = 'results: {R} {G}'; document.body.appendChild(to); await wait(60);
    ok('the test results box is never changed (the runner reads it as plain text)', to.textContent === 'results: {R} {G}' && !to.querySelector('*'), to.innerHTML);
    to.remove();

    // ---------- changes made later ----------
    d = await box('<span>text</span>'); const tn = d.firstChild.firstChild; tn.nodeValue = 'now {U}{U}'; await wait(60);
    ok('a text changed afterwards is converted too', syms(d).length === 2 && d.textContent === 'now {U}{U}', cls(d));
    const before = d.innerHTML; await wait(150);
    ok('…and it settles: nothing is rewritten again and again', d.innerHTML === before);
    d = await box('<span id="symT"></span>'); const sp = d.firstChild; sp.textContent = 'Add {G}'; await wait(40); sp.textContent = 'Add {R}{R}'; await wait(40);
    ok('textContent set twice: the last text is shown, as symbols', syms(sp).length === 2 && sp.textContent === 'Add {R}{R}' && cls(sp) === 'ms-R,ms-R', cls(sp));
    {
      const t0 = performance.now(); const big = await box(Array.from({ length: 400 }, (_, i) => `<div>line ${i} {1}{G} and {T}: Add {R}</div>`).join('')); await wait(0);
      const ms = performance.now() - t0; await wait(60);
      ok('400 lines with 1600 symbols are done at once, fast enough', syms(big).length === 1600 && ms < 1500, syms(big).length + ' symbols, ' + Math.round(ms) + ' ms');
      big.remove();
    }

    // ---------- the places of the game ----------
    const toastN = () => syms($('#toast')).length;
    toast('Add {G} or {2}{R}'); await wait(40);
    ok('a toast', toastN() === 3 && $('#toast').textContent === 'Add {G} or {2}{R}', toastN());
    // a question
    confirmBox('Pay {1}{G} for Test Bear?', 'Pay', 'Cancel'); await wait(60);
    ok('a question in the box', syms($('#ovBox')).length === 2 && /Pay \{1\}\{G\} for Test Bear\?/.test($('#ovBox').textContent), syms($('#ovBox')).length);
    closeOverlay(); await wait(20);
    // a game
    ACT = null;
    G = buildGame(['Ann', 'Bob'].map(name => ({ name, bot: false, entries: [{ card: forest, n: 60, cmdr: false }] })), 20, false);
    G.mull = {}; mullBusy = false; gateFor = 0; G.revealed = true; G.rules = true; G.active = 0; G.phase = 'main1'; G.draws = null; G.online = false; NET = null;
    G.players.forEach(pl => { pl.z.hand.length = 0; });
    $('#autoStep').checked = false; $('#autoPass').checked = true; render();
    const put = (c, p = 0) => { const y = inst(c, p); y.sick = false; P(p).z.battlefield.push(y); return y; };
    const give = (c, p = 0) => { const y = inst(c, p); P(p).z.hand.push(y); return y; };
    put(forest); put(forest); const sg = put(sage); const b1 = give(bear); render(); await wait(100);
    const frames = [...document.querySelectorAll('#table .frame')];
    ok('a card without a picture: its cost and its text', frames.length > 0 && frames.some(f => syms(f.querySelector('.fm') || f).length >= 1) && frames.some(f => (f.querySelector('.fx') || f).querySelectorAll('.ms').length >= 3), frames.length + ' frames');
    ok('…the card text is complete and readable by code', frames.some(f => /\{2\}\{G\}, \{T\}: Draw a card\./.test(f.textContent)));
    await playCard(findInst(b1.uid)); await wait(200);
    for (let k = 0; k < 20 && (stackItems().length || resolving); k++) { if (!resolving) await resolveTop(); await wait(50); }
    const lg = [...document.querySelectorAll('#log .t')].find(e => /casts Test Bear for/.test(e.textContent));
    ok('the log: what a spell cost and what it was paid with', !!lg && syms(lg).length >= 4 && /for \{1\}\{G\}\. Paid with: Forest \{G\}, Forest \{G\}/.test(lg.textContent), lg ? lg.textContent + ' / ' + syms(lg).length : 'no line');
    document.querySelector(`.ci[data-uid="${sg.uid}"]`).dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 60, clientY: 60 })); await wait(60);
    ok('the menu of a card: its ability, with its cost', syms($('#ctx')).length === 3 && /\{2\}\{G\}, \{T\}: Draw a card/.test($('#ctx').textContent), syms($('#ctx')).length + ' ' + $('#ctx').textContent.slice(0, 120));
    hideCtx();
    // the whole screen: nothing is left in braces that is a symbol
    const raw = []; { const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); while (tw.nextNode()) { const n = tw.currentNode; if (/\{(?:[WUBRGCXTQSE]|\d{1,2}|[WUBRGC2](?:\/[WUBRGCP])+)\}/i.test(n.nodeValue) && !n.parentElement.closest('.ms,textarea,option,script,style,#testout,[data-tbox]')) raw.push(n.parentElement.className + ': ' + n.nodeValue.slice(0, 60)); } }
    ok('nowhere on the screen is a symbol left as {…} text', raw.length === 0, raw.slice(0, 3).join(' || '));
    // decks: the list of a deck shows the cost of each card
    const dl = await box('<div class="dline"><span class="mc">{2}{U}{U}</span> Counterspell</div>');
    ok('a deck list line with a cost', syms(dl).length === 3 && /Counterspell/.test(dl.textContent), syms(dl).length);
    // nothing else got broken by the symbols
    ok('the text of a whole page is the same as without symbols (they only hide the braces, they do not remove them)', document.body.textContent.includes('{1}{G}') && !/\bundefined\b/.test($('#log').textContent), '');
  } catch (e) { out.push('THREW ' + (e && e.stack || e)); }
  const pre = document.createElement('pre'); pre.id = 'testout';
  pre.textContent = out.join('\n') + '\n' + (window.__errs || []).map(e => 'ERROR ' + e).join('\n') + '\nEND';
  document.body.appendChild(pre);
}, 300));
