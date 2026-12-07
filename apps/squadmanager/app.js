(() => {
  const $=id=>document.getElementById(id); const $$=(s,el=document)=>Array.from(el.querySelectorAll(s));
  $$('.tab').forEach(t=>t.addEventListener('click',()=>{$$('.tab').forEach(x=>x.classList.remove('active'));t.classList.add('active');$$('.panel').forEach(p=>p.classList.toggle('active',p.id==='tab-'+t.dataset.tab)); if(t.dataset.tab==='formation') renderFormation();}));
  const PKEY='squad.players.v1', MKEY='squad.matches.v1';
  let players=JSON.parse(localStorage.getItem(PKEY)||'[]');
  let matches=JSON.parse(localStorage.getItem(MKEY)||'[]');
  let assignments={}; // spotIndex -> playerId
  function saveP(){localStorage.setItem(PKEY,JSON.stringify(players));}
  function saveM(){localStorage.setItem(MKEY,JSON.stringify(matches));}
  function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,7);}
  function esc(s){return String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));}
  function renderSquad(){ const el=$('squadList'); el.innerHTML=''; if(!players.length){el.innerHTML='<div class="hint">No players yet.</div>';return;} players.forEach((p,i)=>{ const d=document.createElement('div'); d.className='item'; d.innerHTML=`<div><strong>#${p.num||'-'} ${esc(p.name)}</strong> <span class="hint">${p.pos}</span> <span class="hint">rating: ${p.rating||'-'}</span></div><div class="row"><button class="secondary rate">Rate</button><button class="secondary del">Remove</button></div>`; d.querySelector('.rate').onclick=()=>{ const r=prompt('Rating 1-99', p.rating||75); if(r===null) return; p.rating=Math.max(1,Math.min(99,Number(r)||75)); saveP(); renderSquad(); }; d.querySelector('.del').onclick=()=>{players.splice(i,1);saveP();renderSquad();}; el.appendChild(d); }); }
  $('randTeam').addEventListener('click', ()=>{ if(players.length<11){ $('randOut').textContent='Need at least 11 players.'; return; } const pick=[...players].sort(()=>Math.random()-0.5).slice(0,11).map(p=>p.name); $('randOut').textContent='XI: '+pick.join(', '); });
  $('addP').addEventListener('click', ()=>{ const name=$('pName').value.trim(); if(!name) return; players.push({id:uid(),name,pos:$('pPos').value,num:$('pNum').value}); saveP(); renderSquad(); $('pName').value=''; $('pNum').value=''; });
  renderSquad();

  const formations={
    '4-4-2':[[50,90],[15,70],[38,72],[62,72],[85,70],[15,45],[38,45],[62,45],[85,45],[40,20],[60,20]],
    '4-3-3':[[50,90],[15,70],[38,72],[62,72],[85,70],[25,45],[50,48],[75,45],[20,22],[50,15],[80,22]],
    '3-5-2':[[50,90],[25,72],[50,75],[75,72],[10,48],[35,45],[50,50],[65,45],[90,48],[40,20],[60,20]],
    '5-3-2':[[50,90],[10,72],[30,74],[50,76],[70,74],[90,72],[30,45],[50,48],[70,45],[40,20],[60,20]],
    '4-2-3-1':[[50,90],[15,70],[38,72],[62,72],[85,70],[38,52],[62,52],[20,35],[50,32],[80,35],[50,15]]
  };
  function renderFormation(){
    const preset=$('formPreset').value; const spots=formations[preset]||formations['4-4-2'];
    const pitch=$('pitch'); pitch.innerHTML='<div class="center-line"></div><div class="center-circle"></div>';
    spots.forEach((pos,i)=>{
      const d=document.createElement('div'); d.className='spot'; d.style.left=pos[0]+'%'; d.style.top=pos[1]+'%';
      const p=players.find(x=>x.id===assignments[i]);
      d.innerHTML=p?`<strong>${esc(p.name.split(' ')[0])}</strong><span>${p.pos}</span>`:`<strong>+</strong><span>slot ${i+1}</span>`;
      d.onclick=()=>{
        const name=prompt('Enter player name to assign (or blank to clear):', p?p.name:'');
        if(name===null) return;
        if(!name.trim()){ delete assignments[i]; renderFormation(); return; }
        let pl=players.find(x=>x.name.toLowerCase()===name.trim().toLowerCase());
        if(!pl){ pl={id:uid(),name:name.trim(),pos:'MID',num:''}; players.push(pl); saveP(); renderSquad(); }
        assignments[i]=pl.id; renderFormation();
      };
      pitch.appendChild(d);
    });
    const al=$('assignList'); al.innerHTML=''; players.forEach(p=>{ const d=document.createElement('div'); d.className='item'; d.innerHTML=`<span><strong>${esc(p.name)}</strong> <span class="hint">${p.pos}</span></span>`; al.appendChild(d); });
  }
  $('formPreset').addEventListener('change', renderFormation);

  function renderMatches(){ const el=$('matchList'); el.innerHTML=''; if(!matches.length){el.innerHTML='<div class="hint">No matches yet.</div>';} matches.slice().reverse().forEach((m,idx)=>{ const i=matches.length-1-idx; const d=document.createElement('div'); d.className='item'; const res=m.gf>m.ga?'W':(m.gf<m.ga?'L':'D'); d.innerHTML=`<div><strong>${res}</strong> vs ${esc(m.opp)} <span class="hint">${m.gf}-${m.ga} · ${m.date||''}</span></div><button class="secondary">✕</button>`; d.querySelector('button').onclick=()=>{matches.splice(i,1);saveM();renderMatches();}; el.appendChild(d); });
    const w=matches.filter(m=>m.gf>m.ga).length,d=matches.filter(m=>m.gf===m.ga).length,l=matches.filter(m=>m.gf<m.ga).length; const gf=matches.reduce((a,m)=>a+m.gf,0), ga=matches.reduce((a,m)=>a+m.ga,0);
    $('stats').innerHTML=`Played: <strong>${matches.length}</strong> · W ${w} D ${d} L ${l} · Goals ${gf}-${ga} · Points ${w*3+d}`;
  }
  $('addM').addEventListener('click', ()=>{ const opp=$('mOpp').value.trim(); if(!opp) return; matches.push({opp,gf:Number($('mFor').value||0),ga:Number($('mAgainst').value||0),date:$('mDate').value}); saveM(); renderMatches(); ['mOpp','mFor','mAgainst','mDate'].forEach(id=>$(id).value=''); });
  renderMatches(); renderFormation();
  if('serviceWorker' in navigator) window.addEventListener('load', ()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
})();
