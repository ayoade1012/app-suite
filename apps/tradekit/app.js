(() => {
  const $=id=>document.getElementById(id); const $$=(s,el=document)=>Array.from(el.querySelectorAll(s));
  $$('.tab').forEach(t=>t.addEventListener('click',()=>{$$('.tab').forEach(x=>x.classList.remove('active'));t.classList.add('active');$$('.panel').forEach(p=>p.classList.toggle('active',p.id==='tab-'+t.dataset.tab));}));
  const n=id=>Number($(id).value);
  function pos(){ const acct=n('acct'),risk=n('risk')/100,entry=n('entry'),stop=n('stop'); const riskAmt=acct*risk; const dist=Math.abs(entry-stop); if(!dist){$('posOut').textContent='Entry and stop must differ.';return;} const size=riskAmt/dist; $('posOut').innerHTML=`Risk amount: <strong>${riskAmt.toFixed(2)}</strong><br>Stop distance: <strong>${dist.toFixed(6)}</strong><br>Position size: <strong>${size.toFixed(4)}</strong> units<br>Position value: <strong>${(size*entry).toFixed(2)}</strong>`; }
  ['acct','risk','entry','stop'].forEach(id=>$(id).addEventListener('input',pos)); pos();
  function rr(){ const e=n('rrEntry'),s=n('rrStop'),t=n('rrTarget'); const risk=Math.abs(e-s), reward=Math.abs(t-e); if(!risk){$('rrOut').textContent='Invalid stop.';return;} const r=(reward/risk); $('rrOut').innerHTML=`Risk: <strong>${risk.toFixed(4)}</strong><br>Reward: <strong>${reward.toFixed(4)}</strong><br>R:R: <strong>1 : ${r.toFixed(2)}</strong>`; }
  ['rrEntry','rrStop','rrTarget'].forEach(id=>$(id).addEventListener('input',rr)); rr();
  function pnl(){ const buy=n('pnlBuy'),sell=n('pnlSell'),qty=n('pnlQty'),fee=n('pnlFee'); const gross=(sell-buy)*qty; const net=gross-fee; const pct=buy?((sell-buy)/buy*100):0; $('pnlOut').innerHTML=`Gross PnL: <strong class="${gross>=0?'good':'bad'}">${gross.toFixed(2)}</strong><br>Net PnL: <strong class="${net>=0?'good':'bad'}">${net.toFixed(2)}</strong><br>Return: <strong class="${pct>=0?'good':'bad'}">${pct.toFixed(2)}%</strong>`; }
  ['pnlBuy','pnlSell','pnlQty','pnlFee'].forEach(id=>$(id).addEventListener('input',pnl)); pnl();
  function ci(){ const P=n('ciP'), M=n('ciM'), r=n('ciR')/100/12, y=n('ciY'); const months=Math.round(y*12); let bal=P; for(let i=0;i<months;i++){ bal = bal*(1+r)+M; } const contrib=P+M*months; const interest=bal-contrib; $('ciOut').innerHTML=`Final balance: <strong>${bal.toFixed(2)}</strong><br>Contributions: <strong>${contrib.toFixed(2)}</strong><br>Interest: <strong class="good">${interest.toFixed(2)}</strong>`; }
  ['ciP','ciM','ciR','ciY'].forEach(id=>$(id).addEventListener('input',ci)); ci();
  function margin(){ const v=n('mVal'), l=n('mLev')||1; $('mOut').innerHTML=`Required margin: <strong>${(v/l).toFixed(2)}</strong><br>Exposure: <strong>${v.toFixed(2)}</strong><br>Leverage: <strong>${l}x</strong>`; }
  ['mVal','mLev'].forEach(id=>$(id).addEventListener('input',margin)); margin();

  const JKEY='tradekit.journal.v1'; let journal=JSON.parse(localStorage.getItem(JKEY)||'[]');
  function saveJ(){ localStorage.setItem(JKEY,JSON.stringify(journal)); }
  function renderJ(){ const el=$('journalList'); el.innerHTML=''; if(!journal.length){el.innerHTML='<div class="hint">No entries yet.</div>';return;} journal.slice().reverse().forEach((j,idx)=>{
    const i=journal.length-1-idx; const p=j.exit&&j.entry?((j.side==='Long'?(j.exit-j.entry):(j.entry-j.exit))/j.entry*100):null;
    const d=document.createElement('div'); d.className='item'; d.innerHTML=`<div><strong>${j.pair}</strong> <span class="hint">${j.side}</span> <span class="hint">entry ${j.entry} → exit ${j.exit||'-'}</span><div class="hint">${j.notes||''}</div></div><div class="${p==null?'':(p>=0?'good':'bad')}">${p==null?'open':p.toFixed(2)+'%'} <button class="secondary" data-i="${i}">✕</button></div>`;
    d.querySelector('button').onclick=()=>{ journal.splice(i,1); saveJ(); renderJ(); }; el.appendChild(d);
  }); }
  $('addTrade').addEventListener('click', ()=>{ const pair=$('jPair').value.trim(); if(!pair) return; journal.push({pair,side:$('jSide').value,entry:Number($('jEntry').value),exit:Number($('jExit').value)||null,notes:$('jNotes').value.trim(),ts:Date.now()}); saveJ(); renderJ(); ['jPair','jEntry','jExit','jNotes'].forEach(id=>$(id).value=''); });
  const exportBtn=document.createElement('button'); exportBtn.className='secondary'; exportBtn.textContent='Export CSV'; exportBtn.style.marginTop='10px'; exportBtn.onclick=()=>{ const rows=[['pair','side','entry','exit','notes','time'], ...journal.map(j=>[j.pair,j.side,j.entry,j.exit||'',(j.notes||'').replace(/,/g,';'),new Date(j.ts).toISOString()])]; const csv=rows.map(r=>r.join(',')).join('\n'); const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'})); a.download='trade-journal.csv'; a.click(); }; $('journalList').after(exportBtn);
  renderJ();

  const WKEY='tradekit.watch.v1'; let watch=JSON.parse(localStorage.getItem(WKEY)||'["BTCUSD","ETHUSD","EURUSD","XAUUSD"]');
  function saveW(){ localStorage.setItem(WKEY,JSON.stringify(watch)); }
  function renderW(){ const el=$('watchList'); el.innerHTML=''; watch.forEach((s,i)=>{ const d=document.createElement('div'); d.className='item'; d.innerHTML=`<div><strong>${s}</strong> <span class="hint">watching</span></div><button class="secondary">Remove</button>`; d.querySelector('button').onclick=()=>{ watch.splice(i,1); saveW(); renderW(); }; el.appendChild(d); }); }
  $('addW').addEventListener('click', ()=>{ const s=$('wSym').value.trim().toUpperCase(); if(!s) return; if(!watch.includes(s)) watch.push(s); saveW(); renderW(); $('wSym').value=''; });
  renderW();
  if('serviceWorker' in navigator) window.addEventListener('load', ()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
})();
