
// playing another player's turn
S.table({ 0: { battlefield: ['Swamp'], hand: ['Worst Fears'] }, 1: { hand: ['Forest', 'Grizzly Bears'] } });
G.players[1].bot = true; S.say('P1'); await S.play('Worst Fears'); await S.settle(); S.ok('waits', (G.e3CQ || []).length === 1, JSON.stringify(G.e3CQ));
await S.turn(1, 'main1'); S.ok('controlled', G.e3Ctl && G.e3Ctl.p === 1 && G.e3Ctl.by === 0, JSON.stringify(G.e3Ctl)); S.ok('the person plays the seat', canControl(1), String(G.players[1].bot)); S.ok('exiled', S.zone('exile', 0).includes('Worst Fears'), String(S.zone('exile', 0)));
await S.turn(0, 'main1'); S.ok('over', !G.e3Ctl && G.players[1].bot === true && !G.players[0].bot, JSON.stringify([G.e3Ctl, G.players[1].bot])); S.eq('nothing by hand', S.byHand(), []);
// a computer player controls a person's turn: nothing is done in it
S.table({ 0: { hand: ['Forest', 'Grizzly Bears'] }, 1: { battlefield: ['Mindslaver', 'Island', 'Island', 'Island', 'Island'] } }, { players: 3 });
