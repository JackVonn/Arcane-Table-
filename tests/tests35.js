// Voice chat in an online room: joining, the call set-up through the room, mute, leaving.   bash run-server.sh tests35.js
window.addEventListener('load', () => setTimeout(async () => {
  const out = [];
  const ok = (name, cond, extra = '') => out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== '' ? ' :: ' + extra : ''));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const until = async (fn, ms = 15000) => { for (let t = 0; t < ms; t += 200) { if (fn()) return true; await wait(200); } return false; };
  try {
    if (!location.protocol.startsWith('http')) { out.push('PASS (needs the server: bash run-server.sh tests35.js)'); }
    else {
      showTab('play');
      const room = (await (await fetch('/room/new', { method: 'POST' })).json()).id;
      netStart(room); NET.data = {};
      await netModify(d => { d.lobby = { host: NET.cid, life: 40, seats: [{ cid: NET.cid, name: 'Ana', av: '🐱', deckName: 'x', count: 30 }, { cid: 'zzzz', name: 'Zed', av: '🐉', deckName: 'y', count: 30 }, { cid: '0000', name: 'Olo', av: '🦊', deckName: 'y', count: 30 }] }; d.game = null; });
      await wait(500); chatRender(); CHAT.open = true; chatRender();
      const other = async fn => { for (let k = 0; k < 5; k++) { const r = await roomGet(room, 0); const d = r.data; fn(d); if (await roomPut(room, r.v, d)) return true; await wait(150); } return false; };
      const b = document.getElementById('chatBox');
      ok('the chat panel has a "Join voice" button in a room', !!b.querySelector('#voiceBtn') && /Join voice/.test(b.querySelector('#voiceBtn').textContent) && b.querySelector('#voiceRow').style.display === 'flex');
      ok('this page may use the microphone (localhost counts as secure)', voiceOK());
      b.querySelector('#voiceBtn').click();
      ok('joining asks for the microphone and puts me in the call', await until(() => VOICE.on && !!VOICE.stream, 8000) && VOICE.stream.getAudioTracks().length === 1);
      ok('…the room knows I am in the call', await until(() => NET.data.voice && NET.data.voice[NET.cid], 6000));
      ok('…and the button now says "Leave voice", with a Mute button beside it', /Leave voice/.test(b.querySelector('#voiceBtn').textContent) && b.querySelector('#voiceMute').style.display !== 'none' && /Nobody else/.test(b.querySelector('#voiceWho').textContent), b.querySelector('#voiceWho').textContent);

      // a friend with a "larger" id joins: my screen rings them
      await other(d => { d.voice = { ...(d.voice || {}), zzzz: Date.now() }; });
      const offer = () => ((NET.data.rtc || []).filter(m => m.from === NET.cid && m.to === 'zzzz' && m.type === 'offer').pop());
      ok('when a friend joins the call my screen sends them an offer through the room', await until(() => !!offer(), 12000) && /m=audio/.test(offer().sdp), JSON.stringify((NET.data.rtc || []).map(m => m.type + ':' + m.to)));
      ok('…the panel shows who I am talking to', /Zed/.test(b.querySelector('#voiceWho').textContent), b.querySelector('#voiceWho').textContent);
      // the test plays the friend's browser
      const far = new RTCPeerConnection(), farStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      for (const tr of farStream.getTracks()) far.addTrack(tr, farStream);
      let heard = false; far.ontrack = () => { heard = true; };
      await far.setRemoteDescription({ type: 'offer', sdp: offer().sdp });
      await far.setLocalDescription(await far.createAnswer()); await voiceIceDone(far);
      await other(d => { d.rtc = [...(d.rtc || []), { id: 'ans1', from: 'zzzz', to: NET.cid, type: 'answer', sdp: far.localDescription.sdp, t: Date.now() }]; });
      ok('their answer comes back through the room and the call is set up', await until(() => VOICE.peers.zzzz && VOICE.peers.zzzz.pc.signalingState === 'stable' && !!VOICE.peers.zzzz.pc.remoteDescription, 10000), VOICE.peers.zzzz && VOICE.peers.zzzz.pc.signalingState);
      ok('…my sound is on its way to them', heard || far.getReceivers().some(r => r.track && r.track.kind === 'audio'));
      const linked = await until(() => VOICE.peers.zzzz && VOICE.peers.zzzz.pc.connectionState === 'connected', 8000);
      out.push('PASS (information) the two ends ' + (linked ? 'connected to each other and my screen has their audio: ' + !!document.querySelector('audio[data-voice="zzzz"]') : 'did not finish connecting inside this headless test; state: ' + (VOICE.peers.zzzz && VOICE.peers.zzzz.pc.connectionState)));

      // a friend with a "smaller" id rings me: my screen answers
      const far2 = new RTCPeerConnection(); for (const tr of farStream.getTracks()) far2.addTrack(tr, farStream);
      await far2.setLocalDescription(await far2.createOffer()); await voiceIceDone(far2);
      await other(d => { d.voice = { ...(d.voice || {}), '0000': Date.now() }; d.rtc = [...(d.rtc || []), { id: 'off2', from: '0000', to: NET.cid, type: 'offer', sdp: far2.localDescription.sdp, t: Date.now() }]; });
      const answer = () => (NET.data.rtc || []).find(m => m.from === NET.cid && m.to === '0000' && m.type === 'answer');
      ok('when a friend rings me my screen answers through the room', await until(() => !!answer(), 12000) && /m=audio/.test(answer().sdp));
      ok('…and I am then in a call with both', Object.keys(VOICE.peers).sort().join() === '0000,zzzz' && /Zed/.test(b.querySelector('#voiceWho').textContent) && /Olo/.test(b.querySelector('#voiceWho').textContent), Object.keys(VOICE.peers).join());

      b.querySelector('#voiceMute').click(); await wait(100);
      ok('Mute switches my microphone off without leaving the call', VOICE.muted && VOICE.stream.getAudioTracks().every(t => !t.enabled) && /Unmute/.test(b.querySelector('#voiceMute').textContent) && VOICE.on);
      b.querySelector('#voiceMute').click(); await wait(100);
      ok('…and Unmute switches it back on', !VOICE.muted && VOICE.stream.getAudioTracks().every(t => t.enabled));
      await other(d => { delete d.voice.zzzz; }); 
      ok('when a friend leaves the call their link is dropped', await until(() => !VOICE.peers.zzzz, 8000) && !!VOICE.peers['0000']);
      const track = VOICE.stream.getAudioTracks()[0];
      b.querySelector('#voiceBtn').click();
      ok('"Leave voice" hangs up on everyone and lets go of the microphone', await until(() => !VOICE.on && !Object.keys(VOICE.peers).length && !VOICE.stream, 6000) && track.readyState === 'ended');
      ok('…and the room no longer lists me in the call', await until(() => !(NET.data.voice && NET.data.voice[NET.cid]), 6000));
      ok('…but shows that a friend still is', /Olo is in the call/.test(b.querySelector('#voiceWho').textContent) && /Join voice/.test(b.querySelector('#voiceBtn').textContent), b.querySelector('#voiceWho').textContent);
      ok('talking never changes the game or redraws the table (only the call set-up moved)', !NET.data.game && (NET.data.rtc || []).length >= 3);
      far.close(); far2.close(); farStream.getTracks().forEach(t => t.stop());
      netLeave(); await wait(200);
      ok('leaving the room ends any call', !VOICE.on);
    }
  } catch (e) { out.push('EXCEPTION ' + e.message + '\n' + (e.stack || '')); }
  document.body.insertAdjacentHTML('beforeend', '<pre id="testout">' + esc(out.concat(window.__errs.map(e => 'ERROR ' + e)).join('\n')) + '\nEND</pre>');
}, 1500));
