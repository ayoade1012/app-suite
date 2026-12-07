(() => {
  // ---------- helpers ----------
  const $ = (id) => document.getElementById(id);
  const $$ = (sel, el=document) => Array.from(el.querySelectorAll(sel));
  let audioCtx = null;
  function ctx() {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }

  // ---------- navigation ----------
  const titles = {
    tone: ['Tone Generator', 'Create pure tones, sweeps, and test frequencies.'],
    metronome: ['Metronome', 'Keep time with a precise tempo and accent.'],
    sequencer: ['Drum Sequencer', 'Build simple beats with a 16-step grid.'],
    recorder: ['Recorder', 'Record microphone audio locally and download it.'],
    piano: ['Piano / Notes', 'Play notes and see frequencies.'],
    lab: ['Lab / Trainer', 'Noise, binaural beats, tap tempo, and interval training.'],
  };
  $$('#nav .nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      $$('#nav .nav-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const tab = btn.dataset.tab;
      $$('.panel').forEach(p => p.classList.toggle('active', p.id === 'tab-' + tab));
      $('pageTitle').textContent = titles[tab][0];
      $('pageSub').textContent = titles[tab][1];
    });
  });

  // ---------- Tone Generator ----------
  let osc = null, oscGain = null;
  const freq = $('freq'), freqNum = $('freqNum'), freqVal = $('freqVal');
  const gain = $('gain'), gainVal = $('gainVal'), wave = $('wave');

  function setFreq(v) {
    v = Math.max(20, Math.min(20000, Number(v) || 440));
    freq.value = v; freqNum.value = v; freqVal.textContent = v + ' Hz';
    if (osc) osc.frequency.setValueAtTime(v, ctx().currentTime);
  }
  function setGain(v) {
    v = Math.max(0, Math.min(100, Number(v)));
    gain.value = v; gainVal.textContent = v + '%';
    if (oscGain) oscGain.gain.setValueAtTime(v / 100 * 0.6, ctx().currentTime);
  }
  freq.addEventListener('input', e => setFreq(e.target.value));
  freqNum.addEventListener('input', e => setFreq(e.target.value));
  gain.addEventListener('input', e => setGain(e.target.value));
  wave.addEventListener('change', () => { if (osc) osc.type = wave.value; });

  function startTone(frequency = Number(freq.value), duration = null) {
    stopTone();
    const c = ctx();
    osc = c.createOscillator();
    oscGain = c.createGain();
    osc.type = wave.value;
    osc.frequency.setValueAtTime(frequency, c.currentTime);
    oscGain.gain.setValueAtTime(Number(gain.value) / 100 * 0.6, c.currentTime);
    osc.connect(oscGain).connect(c.destination);
    osc.start();
    if (duration) {
      osc.stop(c.currentTime + duration);
      osc.onended = () => { if (osc) { try{osc.disconnect();}catch{} try{oscGain.disconnect();}catch{} } osc=null; oscGain=null; };
    }
  }
  function stopTone() {
    if (osc) { try { osc.stop(); } catch {} try{osc.disconnect();}catch{} }
    if (oscGain) { try{oscGain.disconnect();}catch{} }
    osc = null; oscGain = null;
  }
  $('toneStart').addEventListener('click', () => startTone());
  $('toneStop').addEventListener('click', stopTone);
  $$('#presets button').forEach(b => b.addEventListener('click', () => { setFreq(b.dataset.f); startTone(Number(b.dataset.f)); }));

  $('sweepStart').addEventListener('click', () => {
    stopTone();
    const from = Math.max(20, Number($('sweepFrom').value) || 200);
    const to = Math.max(20, Number($('sweepTo').value) || 2000);
    const dur = Math.max(1, Number($('sweepDur').value) || 5);
    const c = ctx();
    osc = c.createOscillator();
    oscGain = c.createGain();
    osc.type = wave.value;
    osc.frequency.setValueAtTime(from, c.currentTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20,to), c.currentTime + dur);
    oscGain.gain.setValueAtTime(Number(gain.value) / 100 * 0.6, c.currentTime);
    osc.connect(oscGain).connect(c.destination);
    osc.start();
    osc.stop(c.currentTime + dur);
    osc.onended = () => { osc=null; oscGain=null; };
  });

  // ---------- Metronome ----------
  let metroRunning = false, metroTimer = null, nextNoteTime = 0, currentBeat = 0;
  const bpm = $('bpm'), bpmVal = $('bpmVal'), dotsEl = $('dots');
  function renderDots() {
    const n = Number($('beatsPerBar').value);
    dotsEl.innerHTML = '';
    for (let i=0;i<n;i++){ const d=document.createElement('div'); d.className='dot'+(i===0?' accent':''); dotsEl.appendChild(d); }
  }
  function setBpm(v){ v=Math.max(30,Math.min(260,Number(v)||120)); bpm.value=v; bpmVal.textContent=v; }
  bpm.addEventListener('input', e=>setBpm(e.target.value));
  $('bpmDown').addEventListener('click', ()=>setBpm(Number(bpm.value)-1));
  $('bpmUp').addEventListener('click', ()=>setBpm(Number(bpm.value)+1));
  $('beatsPerBar').addEventListener('change', ()=>{ currentBeat=0; renderDots(); });
  renderDots();

  function scheduleClick(time, accent) {
    const c = ctx();
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(accent ? 1400 : 900, time);
    g.gain.setValueAtTime(0.0001, time);
    g.gain.exponentialRampToValueAtTime(accent ? 0.5 : 0.25, time + 0.001);
    g.gain.exponentialRampToValueAtTime(0.0001, time + 0.04);
    o.connect(g).connect(c.destination);
    o.start(time); o.stop(time + 0.05);
  }
  function metroTick() {
    const c = ctx();
    const secondsPerBeat = 60 / Number(bpm.value);
    while (nextNoteTime < c.currentTime + 0.1) {
      const beatsPerBar = Number($('beatsPerBar').value);
      const accent = $('accentOn').value === '1' && currentBeat === 0;
      scheduleClick(nextNoteTime, accent);
      const beat = currentBeat;
      const t = nextNoteTime;
      const delay = Math.max(0, (t - c.currentTime) * 1000);
      setTimeout(() => {
        $$('.dot', dotsEl).forEach((d,i)=>d.classList.toggle('on', i===beat));
      }, delay);
      nextNoteTime += secondsPerBeat;
      currentBeat = (currentBeat + 1) % beatsPerBar;
    }
  }
  function startMetro() {
    const c = ctx();
    nextNoteTime = c.currentTime + 0.05;
    currentBeat = 0;
    metroTimer = setInterval(metroTick, 25);
    metroRunning = true;
    $('metroToggle').textContent = 'Stop';
  }
  function stopMetro() {
    clearInterval(metroTimer); metroTimer=null; metroRunning=false;
    $('metroToggle').textContent = 'Start';
    $$('.dot', dotsEl).forEach(d=>d.classList.remove('on'));
  }
  $('metroToggle').addEventListener('click', () => metroRunning ? stopMetro() : startMetro());

  // ---------- Sequencer ----------
  const tracks = ['Kick','Snare','Hi-hat','Clap'];
  const steps = 16;
  const seq = tracks.map(()=>Array(steps).fill(false));
  // a nice default pattern
  [0,4,8,12].forEach(i=>seq[0][i]=true);
  [4,12].forEach(i=>seq[1][i]=true);
  [0,2,4,6,8,10,12,14].forEach(i=>seq[2][i]=true);
  [12].forEach(i=>seq[3][i]=true);

  const grid = $('seqGrid');
  function renderSeq() {
    grid.innerHTML = '';
    tracks.forEach((_, r) => {
      const row = document.createElement('div'); row.className='seq-row';
      for (let c=0;c<steps;c++) {
        const b = document.createElement('button');
        b.className = 'step' + (seq[r][c] ? ' on' : '');
        b.dataset.r=r; b.dataset.c=c;
        b.addEventListener('click', ()=>{ seq[r][c]=!seq[r][c]; b.classList.toggle('on', seq[r][c]); });
        row.appendChild(b);
      }
      grid.appendChild(row);
    });
  }
  renderSeq();

  function drumKick(time) {
    const c=ctx(); const o=c.createOscillator(); const g=c.createGain();
    o.type='sine'; o.frequency.setValueAtTime(150,time); o.frequency.exponentialRampToValueAtTime(40,time+0.08);
    g.gain.setValueAtTime(0.8,time); g.gain.exponentialRampToValueAtTime(0.0001,time+0.35);
    o.connect(g).connect(c.destination); o.start(time); o.stop(time+0.36);
  }
  function drumSnare(time) {
    const c=ctx(); const bufferSize=c.sampleRate*0.2; const buffer=c.createBuffer(1,bufferSize,c.sampleRate);
    const data=buffer.getChannelData(0); for(let i=0;i<bufferSize;i++) data[i]=Math.random()*2-1;
    const noise=c.createBufferSource(); noise.buffer=buffer;
    const hp=c.createBiquadFilter(); hp.type='highpass'; hp.frequency.value=1200;
    const g=c.createGain(); g.gain.setValueAtTime(0.5,time); g.gain.exponentialRampToValueAtTime(0.0001,time+0.18);
    noise.connect(hp).connect(g).connect(c.destination);
    const o=c.createOscillator(); const og=c.createGain(); o.type='triangle'; o.frequency.setValueAtTime(220,time);
    og.gain.setValueAtTime(0.35,time); og.gain.exponentialRampToValueAtTime(0.0001,time+0.1);
    o.connect(og).connect(c.destination);
    noise.start(time); noise.stop(time+0.2); o.start(time); o.stop(time+0.12);
  }
  function drumHat(time) {
    const c=ctx(); const bufferSize=c.sampleRate*0.05; const buffer=c.createBuffer(1,bufferSize,c.sampleRate);
    const data=buffer.getChannelData(0); for(let i=0;i<bufferSize;i++) data[i]=Math.random()*2-1;
    const noise=c.createBufferSource(); noise.buffer=buffer;
    const hp=c.createBiquadFilter(); hp.type='highpass'; hp.frequency.value=6000;
    const g=c.createGain(); g.gain.setValueAtTime(0.25,time); g.gain.exponentialRampToValueAtTime(0.0001,time+0.04);
    noise.connect(hp).connect(g).connect(c.destination); noise.start(time); noise.stop(time+0.05);
  }
  function drumClap(time) {
    const c=ctx(); const bufferSize=c.sampleRate*0.2; const buffer=c.createBuffer(1,bufferSize,c.sampleRate);
    const data=buffer.getChannelData(0); for(let i=0;i<bufferSize;i++) data[i]=Math.random()*2-1;
    const noise=c.createBufferSource(); noise.buffer=buffer;
    const bp=c.createBiquadFilter(); bp.type='bandpass'; bp.frequency.value=1800;
    const g=c.createGain(); g.gain.setValueAtTime(0.0001,time);
    g.gain.exponentialRampToValueAtTime(0.5,time+0.01); g.gain.exponentialRampToValueAtTime(0.0001,time+0.15);
    noise.connect(bp).connect(g).connect(c.destination); noise.start(time); noise.stop(time+0.2);
  }
  const drumFns = [drumKick, drumSnare, drumHat, drumClap];

  let seqRunning=false, seqTimer=null, seqStep=0, seqNext=0;
  function seqTick() {
    const c=ctx();
    const spb = 60 / Number($('seqBpm').value) / 4; // 16th notes
    while (seqNext < c.currentTime + 0.1) {
      const s = seqStep;
      for (let r=0;r<tracks.length;r++) if (seq[r][s]) drumFns[r](seqNext);
      const delay = Math.max(0,(seqNext-c.currentTime)*1000);
      setTimeout(()=>{
        $$('.seq-row').forEach((row,ri)=>{
          $$('.step', row).forEach((cell,ci)=>cell.classList.toggle('playhead', ci===s));
        });
      }, delay);
      seqNext += spb;
      seqStep = (seqStep + 1) % steps;
    }
  }
  $('seqPlay').addEventListener('click', () => {
    if (seqRunning) {
      clearInterval(seqTimer); seqTimer=null; seqRunning=false; $('seqPlay').textContent='Play';
      $$('.step', grid).forEach(c=>c.classList.remove('playhead'));
      return;
    }
    const c=ctx(); seqNext=c.currentTime+0.05; seqStep=0; seqRunning=true; $('seqPlay').textContent='Stop';
    seqTimer=setInterval(seqTick,25);
  });
  $('seqClear').addEventListener('click', () => {
    for(let r=0;r<tracks.length;r++) for(let c=0;c<steps;c++) seq[r][c]=false;
    renderSeq();
  });

  // ---------- Recorder ----------
  let mediaRecorder=null, chunks=[], recStream=null, analyser=null, meterAnim=null;
  function setRecStatus(s){ $('recStatus').textContent = 'Status: ' + s; }
  async function startRec() {
    try {
      recStream = await navigator.mediaDevices.getUserMedia({audio:true});
      chunks = [];
      mediaRecorder = new MediaRecorder(recStream);
      mediaRecorder.ondataavailable = e => { if (e.data.size>0) chunks.push(e.data); };
      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, {type: mediaRecorder.mimeType || 'audio/webm'});
        addRecording(blob);
        cleanupRec();
      };
      mediaRecorder.start();
      $('recStart').disabled = true; $('recStop').disabled = false;
      setRecStatus('recording...');
      startMeter(recStream);
    } catch (e) {
      setRecStatus('microphone error: ' + e.message);
    }
  }
  function stopRec() {
    if (mediaRecorder && mediaRecorder.state !== 'inactive') mediaRecorder.stop();
    $('recStart').disabled=false; $('recStop').disabled=true;
  }
  function cleanupRec() {
    stopMeter();
    if (recStream) { recStream.getTracks().forEach(t=>t.stop()); recStream=null; }
    setRecStatus('idle');
  }
  function startMeter(stream) {
    const c=ctx(); const src=c.createMediaStreamSource(stream);
    analyser=c.createAnalyser(); analyser.fftSize=256; src.connect(analyser);
    const data=new Uint8Array(analyser.frequencyBinCount);
    const loop=()=>{ analyser.getByteTimeDomainData(data); let sum=0; for(let i=0;i<data.length;i++){ const v=(data[i]-128)/128; sum+=v*v; }
      const rms=Math.sqrt(sum/data.length); $('meterBar').style.width=Math.min(100, rms*300)+'%'; meterAnim=requestAnimationFrame(loop); };
    loop();
  }
  function stopMeter(){ if(meterAnim) cancelAnimationFrame(meterAnim); meterAnim=null; $('meterBar').style.width='0%'; }
  function addRecording(blob) {
    const wrap=$('recordings'); if (wrap.classList.contains('empty')) { wrap.classList.remove('empty'); wrap.innerHTML=''; }
    const url=URL.createObjectURL(blob);
    const item=document.createElement('div'); item.className='rec-item';
    const name='recording-' + new Date().toISOString().replace(/[:.]/g,'-') + '.webm';
    item.innerHTML = `<div class="rec-meta"><span>${name}</span><a href="${url}" download="${name}">Download</a></div>`;
    const audio=document.createElement('audio'); audio.controls=true; audio.src=url; item.appendChild(audio);
    wrap.prepend(item);
  }
  $('recStart').addEventListener('click', startRec);
  $('recStop').addEventListener('click', stopRec);

  // ---------- Piano ----------
  const pianoEl = $('piano');
  const noteNames = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
  function midiToFreq(m){ return 440 * Math.pow(2,(m-69)/12); }
  function buildPiano(){
    pianoEl.innerHTML='';
    const oct = Number($('pOct').value);
    const start = 12*(oct+1); // C of octave
    for(let i=0;i<13;i++){
      const midi = start+i;
      const name = noteNames[midi%12];
      const isBlack = name.includes('#');
      const k=document.createElement('div');
      k.className='key'+(isBlack?' black':'');
      k.dataset.midi=midi;
      k.textContent=name.replace('#','♯');
      k.addEventListener('pointerdown', (e)=>{ e.preventDefault(); playNote(midi); k.classList.add('on'); });
      k.addEventListener('pointerup', ()=>k.classList.remove('on'));
      k.addEventListener('pointerleave', ()=>k.classList.remove('on'));
      pianoEl.appendChild(k);
    }
  }
  const activeNotes={};
  function playNote(midi){
    const c=ctx(); const o=c.createOscillator(); const g=c.createGain();
    o.type=$('pWave').value; o.frequency.setValueAtTime(midiToFreq(midi), c.currentTime);
    g.gain.setValueAtTime(0.0001,c.currentTime); g.gain.exponentialRampToValueAtTime(0.35,c.currentTime+0.01); g.gain.exponentialRampToValueAtTime(0.0001,c.currentTime+0.6);
    o.connect(g).connect(c.destination); o.start(); o.stop(c.currentTime+0.65);
    const name = noteNames[midi%12] + (Math.floor(midi/12)-1);
    $('noteReadout').textContent = `Note: ${name} (${midiToFreq(midi).toFixed(2)} Hz)`;
  }
  $('pOct').addEventListener('change', buildPiano);
  buildPiano();
  const keyMap = {a:0,w:1,s:2,e:3,d:4,f:5,t:6,g:7,y:8,h:9,u:10,j:11,k:12};
  window.addEventListener('keydown', (e)=>{
    if(e.repeat) return; const tag=(e.target.tagName||'').toLowerCase(); if(tag==='input'||tag==='textarea'||tag==='select') return;
    const k=e.key.toLowerCase(); if(!(k in keyMap)) return;
    const midi = 12*(Number($('pOct').value)+1) + keyMap[k];
    playNote(midi);
    const el=pianoEl.querySelector(`[data-midi="${midi}"]`); if(el){ el.classList.add('on'); setTimeout(()=>el.classList.remove('on'),150); }
  });

  // ---------- Lab / Trainer ----------
  let noiseNode=null, noiseGain=null;
  function startNoise(){
    stopNoise(); const c=ctx();
    const type=$('noiseType').value;
    const bufferSize = 2*c.sampleRate;
    const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
    const data = buffer.getChannelData(0);
    if(type==='white'){ for(let i=0;i<bufferSize;i++) data[i]=Math.random()*2-1; }
    else if(type==='pink'){ let b0=0,b1=0,b2=0,b3=0,b4=0,b5=0,b6=0; for(let i=0;i<bufferSize;i++){ const white=Math.random()*2-1; b0=0.99886*b0+white*0.0555179; b1=0.99332*b1+white*0.0750759; b2=0.96900*b2+white*0.1538520; b3=0.86650*b3+white*0.3104856; b4=0.55000*b4+white*0.5329522; b5=-0.7616*b5-white*0.0168980; data[i]=b0+b1+b2+b3+b4+b5+b6+white*0.5362; data[i]*=0.11; b6=white*0.115926; } }
    else { let last=0; for(let i=0;i<bufferSize;i++){ const white=Math.random()*2-1; data[i]=(last + (0.02*white))/1.02; last=data[i]; data[i]*=3.5; } }
    noiseNode = c.createBufferSource(); noiseNode.buffer=buffer; noiseNode.loop=true;
    noiseGain = c.createGain(); noiseGain.gain.value = Number($('noiseVol').value)/100*0.5;
    noiseNode.connect(noiseGain).connect(c.destination); noiseNode.start();
  }
  function stopNoise(){ if(noiseNode){try{noiseNode.stop();}catch{} try{noiseNode.disconnect();}catch{} } if(noiseGain){try{noiseGain.disconnect();}catch{}} noiseNode=null; noiseGain=null; }
  $('noiseStart').addEventListener('click', startNoise);
  $('noiseStop').addEventListener('click', stopNoise);
  $('noiseVol').addEventListener('input', ()=>{ if(noiseGain) noiseGain.gain.value = Number($('noiseVol').value)/100*0.5; });

  let binL=null, binR=null, binG=null;
  function startBinaural(){
    stopBinaural(); const c=ctx();
    const base=Number($('binBase').value)||200, beat=Number($('binBeat').value)||10;
    const merger=c.createChannelMerger(2); binG=c.createGain(); binG.gain.value=0.2; merger.connect(binG).connect(c.destination);
    binL=c.createOscillator(); binR=c.createOscillator(); binL.type='sine'; binR.type='sine';
    binL.frequency.value=base; binR.frequency.value=base+beat;
    const gL=c.createGain(), gR=c.createGain(); gL.gain.value=1; gR.gain.value=1;
    binL.connect(gL).connect(merger,0,0); binR.connect(gR).connect(merger,0,1);
    binL.start(); binR.start();
  }
  function stopBinaural(){ [binL,binR].forEach(n=>{ if(n){try{n.stop();}catch{} try{n.disconnect();}catch{}} }); if(binG){try{binG.disconnect();}catch{}} binL=binR=binG=null; }
  $('binStart').addEventListener('click', startBinaural);
  $('binStop').addEventListener('click', stopBinaural);

  // tap tempo
  let taps=[];
  $('tapBtn').addEventListener('click', ()=>{ const now=performance.now(); taps.push(now); if(taps.length>6) taps.shift(); if(taps.length>=2){ const diffs=[]; for(let i=1;i<taps.length;i++) diffs.push(taps[i]-taps[i-1]); const avg=diffs.reduce((a,b)=>a+b,0)/diffs.length; const bpm=Math.round(60000/avg); $('tapBpm').textContent=bpm; setBpm(bpm); } });
  $('tapReset').addEventListener('click', ()=>{ taps=[]; $('tapBpm').textContent='—'; });

  // interval trainer
  const intervals=[{name:'Minor 2nd',s:1},{name:'Major 2nd',s:2},{name:'Minor 3rd',s:3},{name:'Major 3rd',s:4},{name:'Perfect 4th',s:5},{name:'Tritone',s:6},{name:'Perfect 5th',s:7},{name:'Octave',s:12}];
  let currentInterval=null;
  function playInterval(){
    const base=60 + Math.floor(Math.random()*12); // MIDI
    currentInterval = intervals[Math.floor(Math.random()*intervals.length)];
    const c=ctx();
    [base, base+currentInterval.s].forEach((m,i)=>{
      const o=c.createOscillator(), g=c.createGain(); o.type='sine'; o.frequency.value=440*Math.pow(2,(m-69)/12);
      const t=c.currentTime + i*0.7; g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(0.3,t+0.02); g.gain.exponentialRampToValueAtTime(0.0001,t+0.5);
      o.connect(g).connect(c.destination); o.start(t); o.stop(t+0.55);
    });
    $('intResult').textContent='Which interval was it?';
  }
  function renderIntervalChoices(){
    const el=$('intChoices'); el.innerHTML='';
    intervals.forEach(iv=>{ const b=document.createElement('button'); b.textContent=iv.name; b.onclick=()=>{ if(!currentInterval){ $('intResult').textContent='Press Play interval first.'; return;} if(iv.name===currentInterval.name){ $('intResult').textContent='Correct! '+iv.name; $('intResult').style.color='#4ee6a0'; } else { $('intResult').textContent='Not quite — it was '+currentInterval.name+'. Try again.'; $('intResult').style.color='#ffb4b4'; } }; el.appendChild(b); });
  }
  renderIntervalChoices();
  $('intPlay').addEventListener('click', playInterval);

  // ---------- PWA ----------
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(()=>{}));
  }
  let deferredPrompt=null;
  window.addEventListener('beforeinstallprompt', (e)=>{ e.preventDefault(); deferredPrompt=e; $('installBtn').classList.remove('hidden'); });
  $('installBtn').addEventListener('click', async ()=>{ if(!deferredPrompt) return; deferredPrompt.prompt(); await deferredPrompt.userChoice; deferredPrompt=null; $('installBtn').classList.add('hidden'); });
})();
