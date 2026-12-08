(() => {
  const $ = id => document.getElementById(id);
  const $$ = (s,el=document)=>Array.from(el.querySelectorAll(s));
  $$('.tab').forEach(t=>t.addEventListener('click', ()=>{
    $$('.tab').forEach(x=>x.classList.remove('active')); t.classList.add('active');
    $$('.panel').forEach(p=>p.classList.toggle('active', p.id==='tab-'+t.dataset.tab));
  }));

  // ---------- Notes ----------
  const KEY='focuskit.notes.v1';
  let notes = JSON.parse(localStorage.getItem(KEY) || '[]');
  let activeId = null;
  function saveNotes(){ localStorage.setItem(KEY, JSON.stringify(notes)); }
  function uid(){ return Date.now().toString(36)+Math.random().toString(36).slice(2,8); }
  function renderNotes(){
    const list=$('notesList'); list.innerHTML='';
    if(!notes.length){ list.innerHTML='<div class="hint">No notes yet.</div>'; return; }
    notes.slice().sort((a,b)=>b.updated-a.updated).forEach(n=>{
      const d=document.createElement('div'); d.className='note-item'+(n.id===activeId?' active':'');
      d.innerHTML=`<div class="t">${esc(n.title||'Untitled')}</div><div class="m">${new Date(n.updated).toLocaleString()}</div>`;
      d.addEventListener('click', ()=>openNote(n.id));
      list.appendChild(d);
    });
  }
  function esc(s){ return String(s).replace(/[&<>"']/g, m=>({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[m])); }
  function openNote(id){
    const n=notes.find(x=>x.id===id); if(!n) return;
    activeId=id; $('noteTitle').value=n.title; $('noteBody').value=n.body;
    $('noteMeta').textContent='Updated ' + new Date(n.updated).toLocaleString();
    renderNotes();
  }
  $('newNote').addEventListener('click', ()=>{
    const n={id:uid(), title:'New note', body:'', updated:Date.now()};
    notes.push(n); saveNotes(); renderNotes(); openNote(n.id);
  });
  $('saveNote').addEventListener('click', ()=>{
    if(!activeId){ $('newNote').click(); }
    const n=notes.find(x=>x.id===activeId); if(!n) return;
    n.title=$('noteTitle').value.trim()||'Untitled'; n.body=$('noteBody').value; n.updated=Date.now();
    saveNotes(); renderNotes(); $('noteMeta').textContent='Saved ' + new Date(n.updated).toLocaleString();
  });
  $('exportNotes').addEventListener('click', ()=>{ const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([JSON.stringify(notes,null,2)],{type:'application/json'})); a.download='focuskit-notes.json'; a.click(); });
  $('deleteNote').addEventListener('click', ()=>{
    if(!activeId) return;
    notes = notes.filter(n=>n.id!==activeId); activeId=null;
    $('noteTitle').value=''; $('noteBody').value=''; $('noteMeta').textContent='No note selected.';
    saveNotes(); renderNotes();
  });
  renderNotes();
  if(notes[0]) openNote(notes.slice().sort((a,b)=>b.updated-a.updated)[0].id);

  // ---------- Scan to PDF ----------
  let pages=[]; // {id, url, name}
  function renderPages(){
    const el=$('scanList');
    if(!pages.length){ el.className='scan-list empty'; el.innerHTML='No pages yet. Add images to build a document.'; return; }
    el.className='scan-list'; el.innerHTML='';
    pages.forEach((p,i)=>{
      const d=document.createElement('div'); d.className='page-card';
      d.innerHTML=`<img src="${p.url}" alt="page ${i+1}"><div class="row"><span class="hint">Page ${i+1}</span><span></span></div>`;
      const row=d.querySelector('.row'); row.lastElementChild.style.display='flex'; row.lastElementChild.style.gap='6px';
      const up=document.createElement('button'); up.className='secondary'; up.textContent='↑'; up.onclick=()=>{ if(i>0){ [pages[i-1],pages[i]]=[pages[i],pages[i-1]]; renderPages(); } };
      const down=document.createElement('button'); down.className='secondary'; down.textContent='↓'; down.onclick=()=>{ if(i<pages.length-1){ [pages[i+1],pages[i]]=[pages[i],pages[i+1]]; renderPages(); } };
      const del=document.createElement('button'); del.className='secondary'; del.textContent='✕'; del.onclick=()=>{ URL.revokeObjectURL(p.url); pages.splice(i,1); renderPages(); };
      row.lastElementChild.append(up,down,del);
      el.appendChild(d);
    });
  }
  function addFiles(files){
    for(const f of files){ if(!f.type.startsWith('image/')) continue; pages.push({id:uid(), url:URL.createObjectURL(f), name:f.name}); }
    renderPages();
  }
  $('scanFiles').addEventListener('change', e=>{ addFiles(e.target.files); e.target.value=''; });
  $('scanCam').addEventListener('change', e=>{ addFiles(e.target.files); e.target.value=''; });
  $('scanClear').addEventListener('click', ()=>{ pages.forEach(p=>URL.revokeObjectURL(p.url)); pages=[]; renderPages(); });
  $('scanPrint').addEventListener('click', ()=>{
    if(!pages.length) return alert('Add at least one image.');
    const w=window.open('','_blank');
    const imgs = pages.map((p,i)=>`<div class="page"><img src="${p.url}"></div>`).join('');
    w.document.write(`<!doctype html><html><head><title>Scan Export</title><style>
      body{margin:0;font-family:sans-serif;background:#fff}
      .page{page-break-after:always;display:flex;align-items:center;justify-content:center;min-height:100vh;padding:10mm;box-sizing:border-box}
      .page:last-child{page-break-after:auto}
      img{max-width:100%;max-height:95vh;object-fit:contain}
      @page{margin:10mm}
    </style></head><body>${imgs}<script>window.onload=()=>{window.print();}<\/script></body></html>`);
    w.document.close();
  });

  // ---------- Tools ----------
  // converter
  const units = {
    length: {m:1, km:1000, cm:0.01, mm:0.001, mi:1609.344, ft:0.3048, in:0.0254},
    mass: {kg:1, g:0.001, mg:0.000001, lb:0.45359237, oz:0.028349523125},
    time: {s:1, min:60, hr:3600, day:86400}
  };
  const allUnits = [];
  for(const [group, map] of Object.entries(units)){ for(const u of Object.keys(map)) allUnits.push({group,u}); }
  const from=$('convFrom'), to=$('convTo');
  allUnits.forEach(({group,u})=>{ from.add(new Option(`${u} (${group})`, u)); to.add(new Option(`${u} (${group})`, u)); });
  from.value='m'; to.value='ft';
  function convert(){
    const v=Number($('convVal').value);
    const fu=from.value, tu=to.value;
    let gFrom=null,gTo=null;
    for(const [g,map] of Object.entries(units)){ if(map[fu]) gFrom={g,map}; if(map[tu]) gTo={g,map}; }
    if(!gFrom||!gTo||gFrom.g!==gTo.g){ $('convResult').textContent='Choose units from the same group.'; return; }
    const base = v * gFrom.map[fu];
    const out = base / gTo.map[tu];
    $('convResult').textContent = `${v} ${fu} = ${Number(out.toPrecision(10))} ${tu}`;
  }
  ['convVal','convFrom','convTo'].forEach(id=>$(id).addEventListener('input', convert));
  convert();

  // position size
  function calcPs(){
    const acct=Number($('psAcct').value), risk=Number($('psRisk').value)/100, entry=Number($('psEntry').value), stop=Number($('psStop').value);
    const riskAmt = acct*risk;
    const perUnit = Math.abs(entry-stop);
    if(!perUnit){ $('psResult').textContent='Entry and stop cannot be equal.'; return; }
    const size = riskAmt/perUnit;
    const total = size*entry;
    $('psResult').innerHTML = `Risk amount: <strong>${riskAmt.toFixed(2)}</strong><br>Position size: <strong>${size.toFixed(4)}</strong> units<br>Position value: <strong>${total.toFixed(2)}</strong>`;
  }
  ['psAcct','psRisk','psEntry','psStop'].forEach(id=>$(id).addEventListener('input', calcPs));
  calcPs();

  // timer
  let timerTotal=25*60, timerLeft=25*60, timerInt=null;
  function fmt(s){ s=Math.max(0,Math.floor(s)); return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0'); }
  function renderTimer(){ $('timerDisplay').textContent=fmt(timerLeft); }
  $('timerStart').addEventListener('click', ()=>{
    if(timerInt){ clearInterval(timerInt); timerInt=null; $('timerStart').textContent='Start'; return; }
    if(timerLeft<=0) { timerLeft = Math.max(1,Number($('timerMin').value))*60; }
    $('timerStart').textContent='Pause';
    timerInt=setInterval(()=>{ timerLeft--; renderTimer(); if(timerLeft<=0){ clearInterval(timerInt); timerInt=null; $('timerStart').textContent='Start'; try{navigator.vibrate&&navigator.vibrate([200,100,200]);}catch{} alert('Timer done!'); } },1000);
  });
  $('timerReset').addEventListener('click', ()=>{ clearInterval(timerInt); timerInt=null; timerLeft=Math.max(1,Number($('timerMin').value))*60; renderTimer(); $('timerStart').textContent='Start'; });
  $('timerMin').addEventListener('change', ()=>{ if(!timerInt){ timerLeft=Math.max(1,Number($('timerMin').value))*60; renderTimer(); } });

  // PWA
  if('serviceWorker' in navigator) window.addEventListener('load', ()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
})();
