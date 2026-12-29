
  // s3: amounts that replacement effects speak of
  QX(['the number of 1 damage prevented this way', 'the number of damage prevented this way'], () => ({ q: 'prevd' }));
  // what a permanent remembers from the moment it entered, and what was just discarded or returned
  QX(['the life paid as (~|it|this [a-z]+) entered', 'the amount of life paid as (~|it|this [a-z]+) entered', 'the number of forests sacrificed as (~|it|this [a-z]+) entered', 'the last noted life total for (~|it|this [a-z]+)', 'the last noted life total'], () => ({ q: 's3v' }));
  QX(['s3 the mana spent'], () => ({ q: 's3v', w: 'spent' })); QX(['s3 the discarded mana value'], () => ({ q: 's3v', w: 'disc' })); QX(['s3 the returned mana value'], () => ({ q: 's3v', w: 'ret' }));
  CX(['your life total is greater than or equal to {Q}'], e => ({ c: 'cmp', a: { q: 'life', who: { p: 'you' } }, op: '>=', n: e.Q }));
  V('note', 'note your life total', () => ({ a: 's3note' }));
  V('put', 'put your choice of <l:[a-z0-9 ,+/-]+?> counter on {O}', e => { const k = e.l.toLowerCase().split(rx(',? or |, ')).map(q => q.trim().replace(rx('^an? '), '').replace(rx(' counter$'), '')); return k.length > 1 && k.every(q => rx('^(?:[a-z]+|first strike|double strike|\\+1/\\+1)$').test(q)) ? { a: 's3ch', o: e.O, k } : null; });
  QX(['the greatest number noted for (it|~|this creature) this turn'], () => ({ q: 's3v', w: 'bb' }));
  CX(['<x:an? .+ you control is attacking>'], e => { const f = FILT('attacking ' + e.x.replace(rx('^an? '), '').replace(rx(' is attacking$'), '')); return f ? { c: 'cnt', o: { q: 'all', f }, op: '>=', n: 1 } : null; });
  CX(["the chosen color isn't the most common color among nontoken permanents the chosen player controls or is tied for most common"], () => ({ c: 'cmp', a: { q: 's3v', w: 'mostc' }, op: '<=', n: 0 }));
  CX(['you control a permanent of each color'], () => { const l = ['white', 'blue', 'black', 'red', 'green'].map(c => FILT(c + ' permanent you control')); return l.every(Boolean) ? { c: 'and', l: l.map(f => ({ c: 'cnt', o: { q: 'all', f }, op: '>=', n: 1 })) } : null; });
