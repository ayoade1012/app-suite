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

  // PWA
  if('serviceWorker' in navigator) window.addEventListener('load', ()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
  let deferred=null; window.addEventListener('beforeinstallprompt', e=>{e.preventDefault(); deferred=e; $('installBtn').classList.remove('hidden');});
  $('installBtn').addEventListener('click', async ()=>{ if(!deferred) return; deferred.prompt(); await deferred.userChoice; deferred=null; $('installBtn').classList.add('hidden'); });
})();
