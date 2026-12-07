(() => {
  const $ = id => document.getElementById(id);
  const $$ = (s,el=document)=>Array.from(el.querySelectorAll(s));
  // tabs
  $$('.tab').forEach(t=>t.addEventListener('click', ()=>{
    $$('.tab').forEach(x=>x.classList.remove('active')); t.classList.add('active');
    $$('.panel').forEach(p=>p.classList.toggle('active', p.id==='tab-'+t.dataset.tab));
  }));

  // ---------- Mandala ----------
  const canvas = $('mandala');
  const c = canvas.getContext('2d');
  let drawing=false, last=null, history=[];
  function saveHistory(){ history.push(c.getImageData(0,0,canvas.width,canvas.height)); if(history.length>30) history.shift(); }
  function restoreHistory(){ if(!history.length) return; c.putImageData(history.pop(),0,0); }
  function clearMandala(){ saveHistory(); c.save(); c.fillStyle=$('mBg').value; c.fillRect(0,0,canvas.width,canvas.height); c.restore(); drawGuide(); }
  function drawGuide(){
    const cx=canvas.width/2, cy=canvas.height/2;
    c.save(); c.strokeStyle='rgba(255,255,255,0.04)'; c.lineWidth=1;
    const seg=Number($('mSeg').value);
    for(let i=0;i<seg;i++){ const a=(Math.PI*2/seg)*i; c.beginPath(); c.moveTo(cx,cy); c.lineTo(cx+Math.cos(a)*cx, cy+Math.sin(a)*cy); c.stroke(); }
    c.beginPath(); c.arc(cx,cy,3,0,Math.PI*2); c.fillStyle='rgba(255,255,255,0.2)'; c.fill();
    c.restore();
  }
  function getPos(e){
    const r=canvas.getBoundingClientRect();
    const p = e.touches ? e.touches[0] : e;
    return {x:(p.clientX-r.left)*canvas.width/r.width, y:(p.clientY-r.top)*canvas.height/r.height};
  }
  function drawSegmented(from,to){
    const cx=canvas.width/2, cy=canvas.height/2;
    const seg=Number($('mSeg').value);
    const mirror=$('mMirror').checked;
    const color=$('mColor').value;
    const size=Number($('mSize').value);
    function drawLine(a, sx,sy,ex,ey){
      c.save(); c.translate(cx,cy); c.rotate(a); c.beginPath(); c.strokeStyle=color; c.lineWidth=size; c.lineCap='round'; c.lineJoin='round';
      c.moveTo(sx-cx, sy-cy); c.lineTo(ex-cx, ey-cy); c.stroke(); c.restore();
    }
    for(let i=0;i<seg;i++){
      const a=(Math.PI*2/seg)*i;
      drawLine(a, from.x, from.y, to.x, to.y);
      if(mirror){
        // mirror across segment axis
        const mxFrom = mirrorPoint(from.x,from.y,cx,cy,a);
        const mxTo = mirrorPoint(to.x,to.y,cx,cy,a);
        drawLine(a, mxFrom.x, mxFrom.y, mxTo.x, mxTo.y);
      }
    }
  }
  function mirrorPoint(x,y,cx,cy,angle){
    // reflect point across the radial line at angle in local space
    let dx=x-cx, dy=y-cy;
    // rotate by -angle
    let rx=dx*Math.cos(-angle)-dy*Math.sin(-angle);
    let ry=dx*Math.sin(-angle)+dy*Math.cos(-angle);
    // mirror across x-axis in local rotated space
    ry = -ry;
    // rotate back
    let fx=rx*Math.cos(angle)-ry*Math.sin(angle);
    let fy=rx*Math.sin(angle)+ry*Math.cos(angle);
    return {x:cx+fx, y:cy+fy};
  }
  canvas.addEventListener('pointerdown', e=>{ drawing=true; last=getPos(e); saveHistory(); canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e=>{ if(!drawing) return; const p=getPos(e); drawSegmented(last,p); last=p; });
  function endDraw(){ drawing=false; last=null; }
  canvas.addEventListener('pointerup', endDraw);
  canvas.addEventListener('pointerleave', endDraw);

  $('mSize').addEventListener('input', e=>$('mSizeVal').textContent=e.target.value);
  $('mSeg').addEventListener('input', e=>{ $('mSegVal').textContent=e.target.value; });
  $('mUndo').addEventListener('click', restoreHistory);
  $('mClear').addEventListener('click', clearMandala);
  $('mSave').addEventListener('click', ()=>{
    const a=document.createElement('a'); a.download='mandala.png'; a.href=canvas.toDataURL('image/png'); a.click();
  });
  $('mBg').addEventListener('change', ()=>{ /* background applies on clear */ });
  // init
  c.fillStyle='#0f1220'; c.fillRect(0,0,canvas.width,canvas.height); drawGuide();

  // ---------- Photo Editor ----------
  const pc=$('photoCanvas'); const pctx=pc.getContext('2d');
  let img=null;
  function drawPhoto(){
    pctx.save();
    pctx.clearRect(0,0,pc.width,pc.height);
    pctx.fillStyle='#0f1220'; pctx.fillRect(0,0,pc.width,pc.height);
    if(!img){ pctx.restore(); return; }
    const b=$('pB').value, cn=$('pC').value, s=$('pS').value, g=$('pG').value, bl=$('pBl').value, h=$('pH').value;
    pctx.filter = `brightness(${b}%) contrast(${cn}%) saturate(${s}%) grayscale(${g}%) blur(${bl}px) hue-rotate(${h}deg)`;
    // fit image
    const scale = Math.min(pc.width/img.width, pc.height/img.height);
    const w=img.width*scale, hh=img.height*scale;
    const x=(pc.width-w)/2, y=(pc.height-hh)/2;
    pctx.drawImage(img,x,y,w,hh);
    pctx.restore();
  }
  $('pFile').addEventListener('change', e=>{
    const f=e.target.files[0]; if(!f) return;
    const url=URL.createObjectURL(f);
    const im=new Image();
    im.onload=()=>{ img=im; $('photoEmpty').classList.add('hidden');
      // resize canvas to fit image nicely
      const maxW=1200,maxH=900; let w=img.width,h=img.height;
      const sc=Math.min(1, maxW/w, maxH/h); pc.width=Math.round(w*sc); pc.height=Math.round(h*sc);
      drawPhoto(); URL.revokeObjectURL(url);
    };
    im.src=url;
  });
  function syncLabels(){
    $('pBVal').textContent=$('pB').value; $('pCVal').textContent=$('pC').value; $('pSVal').textContent=$('pS').value;
    $('pGVal').textContent=$('pG').value; $('pBlVal').textContent=$('pBl').value; $('pHVal').textContent=$('pH').value;
  }
  ['pB','pC','pS','pG','pBl','pH'].forEach(id=>$(id).addEventListener('input', ()=>{ syncLabels(); drawPhoto(); }));
  $('pReset').addEventListener('click', ()=>{ $('pB').value=100;$('pC').value=100;$('pS').value=100;$('pG').value=0;$('pBl').value=0;$('pH').value=0; syncLabels(); drawPhoto(); });
  $('pSave').addEventListener('click', ()=>{
    if(!img) return alert('Open an image first.');
    // export at image's natural size
    const out=document.createElement('canvas'); out.width=img.width; out.height=img.height;
    const ox=out.getContext('2d');
    const b=$('pB').value, cn=$('pC').value, s=$('pS').value, g=$('pG').value, bl=$('pBl').value, h=$('pH').value;
    ox.filter=`brightness(${b}%) contrast(${cn}%) saturate(${s}%) grayscale(${g}%) blur(${bl}px) hue-rotate(${h}deg)`;
    ox.drawImage(img,0,0);
    const a=document.createElement('a'); a.download='edited-photo.png'; a.href=out.toDataURL('image/png'); a.click();
  });

  // ---------- Flipbook ----------
  const ac=$('anim'); const ax=ac.getContext('2d');
  let frames=[ax.createImageData(ac.width,ac.height)];
  let frameIndex=0, aDrawing=false, aLast=null, aPlaying=false, aTimer=null;
  function blankFrame(){ return new ImageData(ac.width,ac.height); }
  function showFrame(){
    ax.putImageData(frames[frameIndex],0,0);
    if($('onion').checked && frameIndex>0){
      ax.save(); ax.globalAlpha=0.2; ax.putImageData(frames[frameIndex-1],0,0); ax.restore();
      // redraw current on top
      const cur=frames[frameIndex]; ax.putImageData(cur,0,0);
      ax.save(); ax.globalAlpha=0.18; const prev=frames[frameIndex-1];
      // draw prev as overlay by putting pixels - simpler: draw prev to temp canvas
      const tmp=document.createElement('canvas'); tmp.width=ac.width; tmp.height=ac.height; tmp.getContext('2d').putImageData(prev,0,0);
      ax.drawImage(tmp,0,0); ax.globalAlpha=1; ax.drawImage(makeCanvasFromImageData(cur),0,0); ax.restore();
    }
    $('frameInfo').textContent=`Frame ${frameIndex+1} / ${frames.length}`;
  }
  function makeCanvasFromImageData(img){ const t=document.createElement('canvas'); t.width=img.width; t.height=img.height; t.getContext('2d').putImageData(img,0,0); return t; }
  function saveFrame(){ frames[frameIndex]=ax.getImageData(0,0,ac.width,ac.height); }
  function renderAnim(){ ax.putImageData(frames[frameIndex],0,0); if($('onion').checked && frameIndex>0){ ax.save(); ax.globalAlpha=0.2; const tmp=makeCanvasFromImageData(frames[frameIndex-1]); ax.drawImage(tmp,0,0); ax.restore(); } $('frameInfo').textContent=`Frame ${frameIndex+1} / ${frames.length}`; }
  function getApos(e){ const r=ac.getBoundingClientRect(); const p=e.touches?e.touches[0]:e; return {x:(p.clientX-r.left)*ac.width/r.width, y:(p.clientY-r.top)*ac.height/r.height}; }
  ac.addEventListener('pointerdown', e=>{ if(aPlaying) return; aDrawing=true; aLast=getApos(e); ac.setPointerCapture(e.pointerId); });
  ac.addEventListener('pointermove', e=>{ if(!aDrawing) return; const p=getApos(e); ax.strokeStyle=$('aColor').value; ax.lineWidth=Number($('aSize').value); ax.lineCap='round'; ax.lineJoin='round'; ax.beginPath(); ax.moveTo(aLast.x,aLast.y); ax.lineTo(p.x,p.y); ax.stroke(); aLast=p; });
  function endA(){ if(aDrawing){ aDrawing=false; saveFrame(); } }
  ac.addEventListener('pointerup', endA); ac.addEventListener('pointerleave', endA);
  $('aSize').addEventListener('input', e=>$('aSizeVal').textContent=e.target.value);
  $('aPrev').addEventListener('click', ()=>{ if(frameIndex>0){ saveFrame(); frameIndex--; renderAnim(); } });
  $('aNext').addEventListener('click', ()=>{ if(frameIndex<frames.length-1){ saveFrame(); frameIndex++; renderAnim(); } });
  $('aAdd').addEventListener('click', ()=>{ saveFrame(); frames.splice(frameIndex+1,0,blankFrame()); frameIndex++; renderAnim(); });
  $('aDup').addEventListener('click', ()=>{ saveFrame(); const copy=new ImageData(new Uint8ClampedArray(frames[frameIndex].data),ac.width,ac.height); frames.splice(frameIndex+1,0,copy); frameIndex++; renderAnim(); });
  $('aDel').addEventListener('click', ()=>{ if(frames.length<=1) return; frames.splice(frameIndex,1); frameIndex=Math.max(0,frameIndex-1); renderAnim(); });
  $('aClearFrame').addEventListener('click', ()=>{ frames[frameIndex]=blankFrame(); renderAnim(); });
  $('aPlay').addEventListener('click', ()=>{
    if(aPlaying){ clearInterval(aTimer); aTimer=null; aPlaying=false; $('aPlay').textContent='Play'; renderAnim(); return; }
    saveFrame(); aPlaying=true; $('aPlay').textContent='Stop';
    let i=0; aTimer=setInterval(()=>{ ax.putImageData(frames[i],0,0); $('frameInfo').textContent=`Frame ${i+1} / ${frames.length}`; i=(i+1)%frames.length; }, 1000/Math.max(1,Number($('fps').value)));
  });
  renderAnim();

  // PWA
  if('serviceWorker' in navigator) window.addEventListener('load', ()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
  let deferred=null; window.addEventListener('beforeinstallprompt', e=>{e.preventDefault(); deferred=e; $('installBtn').classList.remove('hidden');});
  $('installBtn').addEventListener('click', async ()=>{ if(!deferred) return; deferred.prompt(); await deferred.userChoice; deferred=null; $('installBtn').classList.add('hidden'); });
})();
