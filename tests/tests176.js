// Looking a card up by name in the Cards tab.   bash run-server.sh tests176.js   (needs Scryfall)
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const until = async (fn, ms = 20000) => { for (let t = 0; t < ms; t += 150) { if (fn()) return true; await wait(150); } return false; };
  const report = () => { if (document.getElementById('testout')) return; const pre = document.createElement('pre'); pre.id = 'testout'; pre.textContent = out.concat((window.__errs || []).map(e => 'ERROR ' + e)).join('\n') + '\nEND'; document.body.appendChild(pre); };
  setTimeout(report, 110000);
  try {
    if (!LOCAL) { ok('this suite needs the server and Scryfall: bash run-server.sh tests176.js', true); throw 0; }
    const box = () => document.getElementById('qsug');
    const rows = () => [...document.querySelectorAll('#qsug [data-qsi]')];
    const names = () => rows().map(r => r.querySelector('.qn').textContent);
    const type = async (text, settle = 900) => {
      const q = document.getElementById('q');
      q.value = text; QS.text = text;
      q.dispatchEvent(new Event('input', { bubbles: true }));
      await wait(settle);
    };
    const key = k => document.getElementById('q').dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));
    showTab('cards'); await wait(300);

    // ---- names offered as you type ----
    ok('nothing is suggested before you have typed much', (await type('s', 400), box().hidden || !rows().length));
    await type('sol ri');
    ok('typing part of a name offers names', await until(() => rows().length > 0), 'no suggestions came up');
    ok('and Sol Ring is one of them', names().some(n => /^Sol Ring$/i.test(n)), names().join(', '));

    await type('hylda');
    ok('a name it has never seen is offered too', await until(() => names().some(n => /Hylda/i.test(n))), names().join(', '));

    // ---- the arrow keys and Enter ----
    await type('counterspel');
    ok('a name typed with a letter missing still offers the card', await until(() => names().some(n => /^Counterspell$/i.test(n))), names().join(', '));
    const first = names()[0];
    key('ArrowDown');
    const many = rows().length > 1;
    ok('the arrows move down the list', !many || QS.sel === 1, 'sel ' + QS.sel + ' of ' + rows().length);
    key('ArrowUp');
    ok('and back up again', QS.sel === 0 && names()[0] === first);
    key('Enter');
    ok('Enter takes the highlighted name', await until(() => document.getElementById('q').value === first), document.getElementById('q').value);
    ok('and the list closes', box().hidden);
    ok('and that name is searched for', await until(() => browseResults.length > 0 && browseResults.some(c => c.name === first), 25000),
      `${browseResults.length} results for ${document.getElementById('q').value}`);

    // ---- clicking a name ----
    await type('birds of para');
    ok('clicking a name works as well as Enter', await until(() => rows().length > 0));
    const want = names()[0];
    rows()[0].dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }));
    ok('the box takes the clicked name', await until(() => document.getElementById('q').value === want), document.getElementById('q').value);

    // ---- a misspelling finds the card anyway, instead of an empty screen ----
    for (const [typo, meant] of [['trainquil cove', 'Tranquil Cove'], ['ornithopter of paridise', 'Ornithopter of Paradise']]) {
      document.getElementById('q').value = typo; QS.text = typo; qsHide();
      await runSearch(false);
      await until(() => browseResults.length > 0, 25000);
      ok(`"${typo}" finds ${meant} rather than nothing`, browseResults.length === 1 && browseResults[0].name === meant,
        browseResults.length + ' results: ' + browseResults.map(c => c.name).join(', '));
      ok('and it says what it did', /nearest card is/i.test(document.getElementById('bstatus').textContent), document.getElementById('bstatus').textContent.slice(0, 90));
      ok('and leaves the real name in the box to search again', document.getElementById('q').value === meant, document.getElementById('q').value);
    }

    // ---- a real query is left alone ----
    await type('t:cat');
    ok('search syntax is not turned into name suggestions', box().hidden || !rows().length, names().join(', '));
    document.getElementById('q').value = 'cmc<3 t:dragon'; QS.text = 'cmc<3 t:dragon';
    await runSearch(false);
    ok('and still searches as a query', await until(() => browseResults.length > 1, 25000) && browseResults.every(c => /Dragon/.test(c.type || '')),
      `${browseResults.length} results`);
    // a query that genuinely has no matches is not "rescued" into some unrelated card
    document.getElementById('q').value = 't:cat cmc>400'; QS.text = 't:cat cmc>400';
    await runSearch(false); await wait(1200);
    ok('a query with no matches stays empty rather than guessing', browseResults.length === 0, browseResults.map(c => c.name).join(', '));
  } catch (e) { if (e !== 0) out.push('FAIL threw :: ' + (e && (e.stack || e.message))); }
  report();
}, 500));
