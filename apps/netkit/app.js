(() => {
  const $=id=>document.getElementById(id); const $$=(s,el=document)=>Array.from(el.querySelectorAll(s));
  $$('.tab').forEach(t=>t.addEventListener('click',()=>{$$('.tab').forEach(x=>x.classList.remove('active'));t.classList.add('active');$$('.panel').forEach(p=>p.classList.toggle('active',p.id==='tab-'+t.dataset.tab)); if(t.dataset.tab==='info') showInfo();}));
  function esc(s){return String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));}
  const BK='netkit.bookmarks.v1'; let bookmarks=JSON.parse(localStorage.getItem(BK)||'[{"name":"OpenCode","url":"https://opencode.ai"},{"name":"GitHub","url":"https://github.com"}]');
  function saveB(){localStorage.setItem(BK,JSON.stringify(bookmarks));}
  function renderB(){ const el=$('bookmarks'); el.innerHTML=''; bookmarks.forEach((b,i)=>{ const d=document.createElement('div'); d.className='item'; d.innerHTML=`<div><strong>${esc(b.name)}</strong><div class="hint"><a href="${esc(b.url)}" target="_blank" rel="noopener">${esc(b.url)}</a></div></div><button class="secondary">Remove</button>`; d.querySelector('button').onclick=()=>{bookmarks.splice(i,1);saveB();renderB();}; el.appendChild(d); }); }
  $('addB').addEventListener('click', ()=>{ const name=$('bName').value.trim(), url=$('bUrl').value.trim(); if(!name||!url) return; bookmarks.push({name,url}); saveB(); renderB(); $('bName').value=''; $('bUrl').value=''; });
  renderB();
  $('enc').addEventListener('click', ()=>{ $('urlOut').textContent=encodeURIComponent($('urlIn').value); });
  $('dec').addEventListener('click', ()=>{ try{$('urlOut').textContent=decodeURIComponent($('urlIn').value);}catch(e){$('urlOut').textContent='Decode error: '+e.message;} });
  $('parseUrl').addEventListener('click', ()=>{ try{ const u=new URL($('urlIn').value); $('urlOut').textContent=JSON.stringify({href:u.href,origin:u.origin,protocol:u.protocol,host:u.host,pathname:u.pathname,search:u.search,hash:u.hash,params:Object.fromEntries(u.searchParams.entries())},null,2);}catch(e){$('urlOut').textContent='Parse error: '+e.message;} });
  $('runFetch').addEventListener('click', async ()=>{ const url=$('fUrl').value.trim(); $('fetchOut').textContent='Loading...'; try{ const r=await fetch(url); const text=await r.text(); $('fetchOut').textContent=`Status: ${r.status} ${r.statusText}\n\n`+text.slice(0,4000); }catch(e){ $('fetchOut').textContent='Fetch failed (likely CORS or network): '+e.message; } });
  function showInfo(){ const c=navigator.connection||navigator.mozConnection||navigator.webkitConnection; const info={userAgent:navigator.userAgent,language:navigator.language,platform:navigator.platform,online:navigator.onLine,cookiesEnabled:navigator.cookieEnabled,hardwareConcurrency:navigator.hardwareConcurrency,deviceMemory:navigator.deviceMemory||'n/a',screen:`${screen.width}x${screen.height}`,window:`${innerWidth}x${innerHeight}`,connection:c?{effectiveType:c.effectiveType,downlink:c.downlink,rtt:c.rtt,saveData:c.saveData}:'n/a',time:new Date().toString()}; $('netInfo').textContent=JSON.stringify(info,null,2); }
  $('refreshInfo').addEventListener('click', showInfo); showInfo();
  if('serviceWorker' in navigator) window.addEventListener('load', ()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
})();
