(() => {
  const $=id=>document.getElementById(id); const $$=(s,el=document)=>Array.from(el.querySelectorAll(s));
  $$('.tab').forEach(t=>t.addEventListener('click',()=>{$$('.tab').forEach(x=>x.classList.remove('active'));t.classList.add('active');$$('.panel').forEach(p=>p.classList.toggle('active',p.id==='tab-'+t.dataset.tab)); if(t.dataset.tab==='library') renderList();}));

  const KEY='docuhub.docs.v1'; let docs=JSON.parse(localStorage.getItem(KEY)||'[]'); let activeId=null;
  function saveAll(){ localStorage.setItem(KEY, JSON.stringify(docs)); }
  function uid(){ return Date.now().toString(36)+Math.random().toString(36).slice(2,7); }
  function esc(s){return String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));}
  function md(s){
    let h=esc(s);
    h=h.replace(/^### (.*)$/gm,'<h3>$1</h3>').replace(/^## (.*)$/gm,'<h2>$1</h2>').replace(/^# (.*)$/gm,'<h1>$1</h1>');
    h=h.replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/\*(.+?)\*/g,'<em>$1</em>').replace(/`([^`]+)`/g,'<code>$1</code>');
    h=h.replace(/^- (.*)$/gm,'<li>$1</li>'); h=h.replace(/(<li>.*<\/li>)/gs,'<ul>$1</ul>');
    h=h.split(/\n\n+/).map(p=>/^\s*<h|^\s*<ul/.test(p)?p:`<p>${p.replace(/\n/g,'<br>')}</p>`).join('\n');
    return h;
  }
  function renderPreview(){
    const t=$('docBody').value; $('preview').innerHTML = md(t);
    const words=(t.trim().match(/\S+/g)||[]).length; $('stats').textContent=`${words} words · ${t.length} chars`;
  }
  $('docBody').addEventListener('input', renderPreview);
  function openDoc(id){ const d=docs.find(x=>x.id===id); if(!d) return; activeId=id; $('docTitle').value=d.title; $('docBody').value=d.body; renderPreview(); }
  function currentDoc(){ let d=docs.find(x=>x.id===activeId); if(!d){ d={id:uid(),title:'Untitled',body:'',updated:Date.now()}; docs.push(d); activeId=d.id; } d.title=$('docTitle').value.trim()||'Untitled'; d.body=$('docBody').value; d.updated=Date.now(); return d; }
  $('newDoc').addEventListener('click', ()=>{ activeId=null; $('docTitle').value=''; $('docBody').value=''; renderPreview(); });
  $('saveDoc').addEventListener('click', ()=>{ currentDoc(); saveAll(); renderList(); alert('Saved locally.'); });
  $('exportTxt').addEventListener('click', ()=>{ const d=currentDoc(); const a=document.createElement('a'); a.download=(d.title||'document')+'.txt'; a.href=URL.createObjectURL(new Blob([d.body],{type:'text/plain'})); a.click(); });
  $('printDoc').addEventListener('click', ()=>{ const d=currentDoc(); const w=window.open('','_blank'); w.document.write(`<!doctype html><html><head><title>${esc(d.title)}</title><style>body{font-family:Georgia,serif;max-width:800px;margin:40px auto;line-height:1.6;padding:0 20px}</style></head><body><h1>${esc(d.title)}</h1>${md(d.body)}</body></html>`); w.document.close(); w.print(); });
  function renderList(){
    const el=$('docList'); el.innerHTML=''; if(!docs.length){ el.innerHTML='<div class="hint">No saved documents.</div>'; return; }
    docs.slice().sort((a,b)=>b.updated-a.updated).forEach(d=>{
      const div=document.createElement('div'); div.className='item'; div.innerHTML=`<div>${esc(d.title)}</div><div class="m">${new Date(d.updated).toLocaleString()}</div>`;
      div.onclick=()=>{ openDoc(d.id); $$('.tab')[0].click(); };
      el.appendChild(div);
    });
  }
  // reference
  const RKEY='docuhub.refs.v1'; let refs=JSON.parse(localStorage.getItem(RKEY)||'[{"k":"Markdown","# H1 / ## H2 / **bold** / *italic* / - list / `code`"}]'.replace('"# H1','"v":"# H1'));
  // fix initial
  if(!Array.isArray(refs)||!refs[0]||!('v' in refs[0])) refs=[{k:'Markdown',v:'# H1 / ## H2 / **bold** / *italic* / - list / `code`'}];
  function saveRefs(){ localStorage.setItem(RKEY, JSON.stringify(refs)); }
  function renderRefs(){ const el=$('refList'); el.innerHTML=''; refs.forEach((r,i)=>{ const d=document.createElement('div'); d.className='item'; d.innerHTML=`<strong>${esc(r.k)}</strong><div class="m">${esc(r.v)}</div>`; d.title='Click to remove'; d.onclick=()=>{ refs.splice(i,1); saveRefs(); renderRefs(); }; el.appendChild(d); }); }
  $('addRef').addEventListener('click', ()=>{ const k=$('refKey').value.trim(), v=$('refVal').value.trim(); if(!k||!v) return; refs.unshift({k,v}); saveRefs(); renderRefs(); $('refKey').value=''; $('refVal').value=''; });
  renderRefs();
  $('readFile').addEventListener('change', async e=>{ const f=e.target.files[0]; if(!f) return; $('reader').textContent = await f.text(); e.target.value=''; });
  $('exportAllDocs').addEventListener('click', ()=>{ const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([JSON.stringify(docs,null,2)],{type:'application/json'})); a.download='docuhub-docs.json'; a.click(); });
  $('importDocs').addEventListener('change', async e=>{ const f=e.target.files[0]; if(!f) return; try{ const incoming=JSON.parse(await f.text()); if(Array.isArray(incoming)){ docs=incoming.concat(docs); saveAll(); renderList(); alert('Imported '+incoming.length+' docs.'); } }catch(err){ alert('Import failed: '+err.message);} e.target.value=''; });
  $('pdfFile').addEventListener('change', e=>{ const f=e.target.files[0]; if(!f) return; const url=URL.createObjectURL(f); $('pdfFrame').src=url; e.target.value=''; });
  renderPreview(); renderList();
  if('serviceWorker' in navigator) window.addEventListener('load', ()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
})();
