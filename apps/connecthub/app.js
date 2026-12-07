(() => {
  const $=id=>document.getElementById(id); const $$=(s,el=document)=>Array.from(el.querySelectorAll(s));
  $$('.tab').forEach(t=>t.addEventListener('click',()=>{$$('.tab').forEach(x=>x.classList.remove('active'));t.classList.add('active');$$('.panel').forEach(p=>p.classList.toggle('active',p.id==='tab-'+t.dataset.tab));}));
  function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,7);}
  function esc(s){return String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));}
  const CK='connect.contacts.v1', LK='connect.links.v1';
  let contacts=JSON.parse(localStorage.getItem(CK)||'[]'); let links=JSON.parse(localStorage.getItem(LK)||'[]');
  function saveC(){localStorage.setItem(CK,JSON.stringify(contacts));} function saveL(){localStorage.setItem(LK,JSON.stringify(links));}
  function renderC(){ const el=$('contacts'); el.innerHTML=''; if(!contacts.length){el.innerHTML='<div class="hint">No contacts yet.</div>';return;} contacts.forEach((c,i)=>{ const d=document.createElement('div'); d.className='item'; d.innerHTML=`<div><strong>${esc(c.name)}</strong><div class="hint">${esc(c.handle)}</div></div><button class="secondary">Remove</button>`; d.querySelector('button').onclick=()=>{contacts.splice(i,1);saveC();renderC();}; el.appendChild(d); }); }
  $('addC').addEventListener('click', ()=>{ const name=$('cName').value.trim(), handle=$('cHandle').value.trim(); if(!name) return; contacts.push({id:uid(),name,handle}); saveC(); renderC(); $('cName').value=''; $('cHandle').value=''; });
  renderC();
  $('exportVcf').addEventListener('click', ()=>{
    const v=contacts.map(c=>`BEGIN:VCARD\nVERSION:3.0\nFN:${c.name}\nNOTE:${c.handle||''}\nEND:VCARD`).join('\n');
    const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([v],{type:'text/vcard'})); a.download='contacts.vcf'; a.click();
  });
  $('importVcfBtn').addEventListener('click', ()=>$('importVcf').click());
  $('importVcf').addEventListener('change', async e=>{ const f=e.target.files[0]; if(!f) return; const t=await f.text(); const cards=t.split('BEGIN:VCARD'); for(const card of cards){ const m=card.match(/FN:(.*)/); if(m){ contacts.push({id:uid(),name:m[1].trim(),handle:''}); } } saveC(); renderC(); e.target.value=''; });
  function renderTpl(){ const t=$('tpl').value; $('outMsg').value=t.replace('{name}',$('tName').value||'').replace('{link}',$('tLink').value||'').replace('{message}',$('tMsg').value||''); }
  ['tpl','tName','tLink','tMsg'].forEach(id=>$(id).addEventListener('input',renderTpl)); renderTpl();
  $('copyMsg').addEventListener('click', async ()=>{ await navigator.clipboard.writeText($('outMsg').value); alert('Copied.'); });
  $('shareMsg').addEventListener('click', async ()=>{ const text=$('outMsg').value; if(navigator.share){ try{await navigator.share({text});}catch{} } else { await navigator.clipboard.writeText(text); alert('Share not available; copied instead.'); } });
  $('makeMail').addEventListener('click', ()=>{ const sub=encodeURIComponent($('sSub').value); const body=encodeURIComponent($('sBody').value); location.href=`mailto:?subject=${sub}&body=${body}`; });
  $('copyBody').addEventListener('click', async ()=>{ await navigator.clipboard.writeText($('sBody').value); alert('Copied.'); });
  // quick link generators
  const extra=document.createElement('div'); extra.className='card'; extra.style.marginTop='20px'; extra.innerHTML=`<h3>Quick Links</h3><label class="stack">Phone (international, no +) <input id="qlPhone" class="inp" placeholder="15551234567"></label><label class="stack">Message <input id="qlMsg" class="inp" placeholder="Hello"></label><div class="row wrap"><button id="waLink" class="secondary">Open WhatsApp link</button><button id="smsLink" class="secondary">Open SMS link</button><button id="tgLink" class="secondary">Open Telegram link</button></div>`;
  document.querySelector('#tab-compose .grid').appendChild(extra);
  $('waLink').onclick=()=>{ const p=$('qlPhone').value.replace(/\D/g,''); const m=encodeURIComponent($('qlMsg').value); window.open(`https://wa.me/${p}?text=${m}`,'_blank'); };
  $('smsLink').onclick=()=>{ const p=$('qlPhone').value.replace(/\D/g,''); const m=encodeURIComponent($('qlMsg').value); location.href=`sms:${p}?body=${m}`; };
  $('tgLink').onclick=()=>{ const p=$('qlPhone').value.replace(/\D/g,''); window.open(`https://t.me/+${p}`,'_blank'); };
  function renderL(){ const el=$('links'); el.innerHTML=''; if(!links.length){el.innerHTML='<div class="hint">No links yet.</div>';return;} links.forEach((l,i)=>{ const d=document.createElement('div'); d.className='item'; d.innerHTML=`<div><strong>${esc(l.name)}</strong><div class="hint"><a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.url)}</a></div></div><button class="secondary">Remove</button>`; d.querySelector('button').onclick=()=>{links.splice(i,1);saveL();renderL();}; el.appendChild(d); }); }
  $('addL').addEventListener('click', ()=>{ const name=$('lName').value.trim(), url=$('lUrl').value.trim(); if(!name||!url) return; links.push({id:uid(),name,url}); saveL(); renderL(); $('lName').value=''; $('lUrl').value=''; });
  renderL();
  if('serviceWorker' in navigator) window.addEventListener('load', ()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
})();
