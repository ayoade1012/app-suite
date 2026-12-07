(() => {
  const $=id=>document.getElementById(id);
  const player=$('player'), audio=$('audio');
  let items=[], current=-1, activeEl=player;
  function isAudio(name,type){ return (type||'').startsWith('audio/') || /\.(mp3|wav|ogg|m4a|aac|flac)$/i.test(name); }
  function render(){
    const list=$('list'); list.innerHTML='';
    if(!items.length){ list.className='list empty'; list.textContent='Open video/audio files to build a playlist.'; return; }
    list.className='list';
    items.forEach((it,i)=>{ const d=document.createElement('div'); d.className='item'+(i===current?' active':''); d.innerHTML=`<div>${esc(it.name)}</div><small>${it.type||'media'}</small>`; d.onclick=()=>play(i); list.appendChild(d); });
  }
  function esc(s){return String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));}
  function use(el){ [player,audio].forEach(m=>{ if(m!==el){ m.pause(); m.style.display='none'; } }); el.style.display='block'; activeEl=el; el.playbackRate=Number($('speed').value); el.loop=$('loop').value==='1'; }
  function play(i){
    current=i; const it=items[i]; if(!it) return;
    const el = isAudio(it.name,it.type) ? audio : player;
    use(el); el.src=it.url; el.play().catch(()=>{});
    $('now').textContent='Now playing: '+it.name; render();
  }
  $('fileInput').addEventListener('change', e=>{
    for(const f of e.target.files){ items.push({name:f.name,type:f.type,url:URL.createObjectURL(f),file:f}); }
    if(current===-1 && items.length) play(0); else render();
    e.target.value='';
  });
  $('clear').addEventListener('click', ()=>{ player.pause(); audio.pause(); items.forEach(i=>URL.revokeObjectURL(i.url)); items=[]; current=-1; player.removeAttribute('src'); audio.removeAttribute('src'); $('now').textContent='No media loaded.'; render(); });
  $('speed').addEventListener('change', ()=>{ activeEl.playbackRate=Number($('speed').value); });
  $('loop').addEventListener('change', ()=>{ activeEl.loop=$('loop').value==='1'; });
  let aPoint=null,bPoint=null, audioCtx=null, analyser=null, srcNode=null;
  $('setA').addEventListener('click', ()=>{ aPoint=activeEl.currentTime; updateAB(); });
  $('setB').addEventListener('click', ()=>{ bPoint=activeEl.currentTime; updateAB(); });
  $('clearAB').addEventListener('click', ()=>{ aPoint=bPoint=null; updateAB(); });
  function updateAB(){ $('abInfo').textContent = (aPoint==null&&bPoint==null)?'A-B loop: off':`A-B loop: ${aPoint!=null?aPoint.toFixed(2):'-'}s → ${bPoint!=null?bPoint.toFixed(2):'-'}s`; }
  function checkAB(){ if(aPoint!=null && bPoint!=null && bPoint>aPoint && activeEl.currentTime>=bPoint){ activeEl.currentTime=aPoint; activeEl.play().catch(()=>{}); } requestAnimationFrame(checkAB); }
  requestAnimationFrame(checkAB);
  function setupViz(){
    try{
      if(!audioCtx) audioCtx=new (window.AudioContext||window.webkitAudioContext)();
      if(srcNode) return;
      srcNode = audioCtx.createMediaElementSource(player);
      analyser = audioCtx.createAnalyser(); analyser.fftSize=256;
      srcNode.connect(analyser); analyser.connect(audioCtx.destination);
      drawViz();
    }catch(e){ /* may fail if already connected */ }
  }
  function drawViz(){
    const c=$('viz'); const g=c.getContext('2d');
    const data=new Uint8Array(analyser?analyser.frequencyBinCount:0);
    function frame(){
      c.width=c.clientWidth||600; g.fillStyle='#120c10'; g.fillRect(0,0,c.width,c.height);
      if(analyser){ analyser.getByteFrequencyData(data); const w=c.width/data.length; for(let i=0;i<data.length;i++){ const h=(data[i]/255)*c.height; g.fillStyle=`hsl(${330-i},80%,65%)`; g.fillRect(i*w,c.height-h,w-1,h); } }
      requestAnimationFrame(frame);
    } frame();
  }
  player.addEventListener('play', ()=>{ if(audioCtx && audioCtx.state==='suspended') audioCtx.resume(); setupViz(); });
  $('pip').addEventListener('click', async ()=>{ try{ if(document.pictureInPictureElement) await document.exitPictureInPicture(); else if(activeEl===player) await player.requestPictureInPicture(); else alert('PiP works for video.'); }catch(e){ alert('PiP not available: '+e.message);} });
  $('shot').addEventListener('click', ()=>{
    if(activeEl!==player || !player.videoWidth) return alert('Play a video first.');
    const c=document.createElement('canvas'); c.width=player.videoWidth; c.height=player.videoHeight; c.getContext('2d').drawImage(player,0,0);
    const a=document.createElement('a'); a.download='snapshot.png'; a.href=c.toDataURL('image/png'); a.click();
  });
  $('subInput').addEventListener('change', e=>{
    const f=e.target.files[0]; if(!f) return;
    const url=URL.createObjectURL(f);
    const track=document.createElement('track'); track.kind='subtitles'; track.label='Subtitles'; track.srclang='en'; track.src=url; track.default=true;
    player.querySelectorAll('track').forEach(t=>t.remove()); player.appendChild(track); player.textTracks[0] && (player.textTracks[0].mode='showing');
    e.target.value='';
  });
  player.addEventListener('ended', ()=>{ if(!$('loop').value==='1' && current < items.length-1) play(current+1); });
  audio.addEventListener('ended', ()=>{ if(current < items.length-1) play(current+1); });
  if('serviceWorker' in navigator) window.addEventListener('load', ()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
})();
