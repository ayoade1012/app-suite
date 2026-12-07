(() => {
  const $=id=>document.getElementById(id); const $$=(s,el=document)=>Array.from(el.querySelectorAll(s));
  $$('.tab').forEach(t=>t.addEventListener('click',()=>{$$('.tab').forEach(x=>x.classList.remove('active'));t.classList.add('active');$$('.panel').forEach(p=>p.classList.toggle('active',p.id==='tab-'+t.dataset.tab));}));
  function esc(s){return String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));}
  function bytes(n){ if(n<1024) return n+' B'; if(n<1024*1024) return (n/1024).toFixed(1)+' KB'; return (n/1024/1024).toFixed(2)+' MB'; }
  $('filePick').addEventListener('change', e=>{ const el=$('fileList'); el.innerHTML=''; [...e.target.files].forEach(f=>{ const d=document.createElement('div'); d.className='item'; d.innerHTML=`<strong>${esc(f.name)}</strong><div class="hint">${bytes(f.size)} · ${f.type||'unknown type'} · ${new Date(f.lastModified).toLocaleString()}</div>`; el.appendChild(d); }); });
  let imgs=[];
  $('imgPick').addEventListener('change', e=>{ for(const f of e.target.files){ imgs.push({name:f.name,url:URL.createObjectURL(f)}); } renderImgs(); e.target.value=''; });
  function renderImgs(){ const el=$('imgList'); el.innerHTML=''; imgs.forEach((im,i)=>{ const d=document.createElement('div'); d.className='item'; d.innerHTML=`<div class="row between"><span>${esc(im.name)}</span><button class="secondary">Remove</button></div><img src="${im.url}" style="max-width:100%;max-height:160px;margin-top:8px;border-radius:6px">`; d.querySelector('button').onclick=()=>{URL.revokeObjectURL(im.url); imgs.splice(i,1); renderImgs();}; el.appendChild(d); }); }
  $('imgPrint').addEventListener('click', ()=>{ if(!imgs.length) return alert('Add images first.'); const w=window.open('','_blank'); const html=imgs.map(im=>`<div class="page"><img src="${im.url}"></div>`).join(''); w.document.write(`<!doctype html><html><head><title>Export</title><style>body{margin:0}.page{page-break-after:always;display:flex;align-items:center;justify-content:center;min-height:100vh;padding:10mm;box-sizing:border-box}.page:last-child{page-break-after:auto}img{max-width:100%;max-height:95vh;object-fit:contain}@page{margin:10mm}</style></head><body>${html}<script>window.onload=()=>window.print()<\/script></body></html>`); w.document.close(); });

  $$('[data-act]').forEach(btn=>btn.addEventListener('click', ()=>{
    const t=$('txtIn').value; const a=btn.dataset.act; let out=t;
    if(a==='upper') out=t.toUpperCase();
    if(a==='lower') out=t.toLowerCase();
    if(a==='title') out=t.toLowerCase().replace(/\b\w/g,c=>c.toUpperCase());
    if(a==='trim') out=t.split('\n').map(l=>l.trim()).join('\n');
    if(a==='dedupe'){ const seen=new Set(); out=t.split('\n').filter(l=>{if(seen.has(l)) return false; seen.add(l); return true;}).join('\n'); }
    if(a==='sort') out=t.split('\n').sort((a,b)=>a.localeCompare(b)).join('\n');
    if(a==='reverse') out=t.split('').reverse().join('');
    if(a==='count'){ const words=(t.trim().match(/\S+/g)||[]).length; const lines=t.split('\n').length; out=`Chars: ${t.length}\nWords: ${words}\nLines: ${lines}`; }
    $('txtOut').textContent=out;
  }));

  $('b64e').addEventListener('click', ()=>{ try{$('cOut').textContent=btoa(unescape(encodeURIComponent($('cIn').value)));}catch(e){$('cOut').textContent='Error: '+e.message;} });
  $('b64d').addEventListener('click', ()=>{ try{$('cOut').textContent=decodeURIComponent(escape(atob($('cIn').value)));}catch(e){$('cOut').textContent='Error: '+e.message;} });
  $('jsonf').addEventListener('click', ()=>{ try{$('cOut').textContent=JSON.stringify(JSON.parse($('cIn').value),null,2);}catch(e){$('cOut').textContent='JSON error: '+e.message;} });
  $('hash').addEventListener('click', async ()=>{ const buf=await crypto.subtle.digest('SHA-256', new TextEncoder().encode($('cIn').value)); const hex=[...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,'0')).join(''); $('cOut').textContent=hex; });
  $('uuid').addEventListener('click', ()=>{ $('cOut').textContent = crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>{const r=Math.random()*16|0; return (c==='x'?r:(r&0x3|0x8)).toString(16);}); });

  function showColor(){ const v=$('color').value; const r=parseInt(v.slice(1,3),16), g=parseInt(v.slice(3,5),16), b=parseInt(v.slice(5,7),16); $('colorOut').textContent=`HEX: ${v}\nRGB: rgb(${r}, ${g}, ${b})`; $('colorOut').style.borderLeft=`8px solid ${v}`; }
  $('color').addEventListener('input', showColor); showColor();
  $('tsConv').addEventListener('click', ()=>{ const v=$('tsIn').value.trim(); if(!v) return; let d; if(/^\d+$/.test(v)) d=new Date(Number(v)); else d=new Date(v); if(isNaN(d.getTime())){ $('tsOut').textContent='Invalid date.'; return;} $('tsOut').textContent=`ISO: ${d.toISOString()}\nLocal: ${d.toString()}\nUnix ms: ${d.getTime()}`; });
  $('pwGen').addEventListener('click', ()=>{ const n=Math.max(6,Math.min(64,Number($('pwLen').value)||16)); const chars='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*()-_=+'; let out=''; const a=new Uint32Array(n); crypto.getRandomValues(a); for(let i=0;i<n;i++) out+=chars[a[i]%chars.length]; $('pwOut').textContent=out; });
  $('reRun').addEventListener('click', ()=>{ try{ const re=new RegExp($('rePat').value, $('reFlags').value); const t=$('reText').value; const matches=[...t.matchAll(new RegExp(re.source, re.flags.includes('g')?re.flags:re.flags+'g'))]; $('reOut').textContent = matches.length ? matches.map((m,i)=>`${i+1}: "${m[0]}" @${m.index}`).join('\n') : 'No matches.'; }catch(e){ $('reOut').textContent='Regex error: '+e.message; } });

  if('serviceWorker' in navigator) window.addEventListener('load', ()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
})();
