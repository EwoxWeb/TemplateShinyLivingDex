const GENS=[[1,151],[152,251],[252,386],[387,493],[494,649],[650,721],[722,809],[810,905],[906,1025]];
const MAX=1025, FILE='data/progress.json';
const $=id=>document.getElementById(id), ls=localStorage;
let rev=0, timer, saving=false, frOk=false, caught=new Set(), names={}, formIds=[], gen=0, dirty=false, sha=null;

const home=id=>`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/home/shiny/${id}.png`;
const basic=id=>`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/shiny/${id}.png`;
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const status=t=>$('status').textContent=t;

function repoInfo(){
  const s=ls.getItem('sld-repo');
  if(s&&s.includes('/'))return s.trim().split('/');
  const h=location.hostname;
  if(h.endsWith('.github.io'))return [h.split('.')[0],location.pathname.split('/')[1]||h];
  return null;
}
const apiUrl=r=>`https://api.github.com/repos/${r[0]}/${r[1]}/contents/${FILE}`;
const headers=()=>({Authorization:`Bearer ${ls.getItem('sld-token')}`,Accept:'application/vnd.github+json'});
const payload=()=>({version:1,caught:[...caught].sort((a,b)=>a-b)});

async function loadData(){
  const r=repoInfo(), t=ls.getItem('sld-token');
  try{
    if(r&&t){ // via l'API : toujours à jour + sha pour écrire sans écraser
      const res=await fetch(apiUrl(r),{headers:headers()});
      if(res.ok){const j=await res.json();sha=j.sha;return JSON.parse(atob(j.content.replace(/\n/g,'')))}
    }
    const res=await fetch(`${FILE}?t=${Date.now()}`);
    if(res.ok)return await res.json();
  }catch(e){status('Impossible de charger les données : '+e.message)}
  return {caught:[]};
}

async function loadNames(){
  try{names=JSON.parse(ls.getItem('sld-names')||'{}');formIds=JSON.parse(ls.getItem('sld-forms')||'[]')}catch{}
  try{
    if(!names[1]){
      const j=await (await fetch(`https://pokeapi.co/api/v2/pokemon-species?limit=${MAX}`)).json();
      j.results.forEach((p,i)=>names[i+1]=p.name.replace(/-/g,' '));
    }
    if(!formIds.length){ // formes régionales : Alola, Galar, Hisui, Paldea
      const j=await (await fetch('https://pokeapi.co/api/v2/pokemon?limit=2000&offset=1025')).json();
      const reg=['alola','galar','hisui','paldea'],bad=/cap|zen|totem|gmax|starter/,r=n=>reg.findIndex(x=>n.includes('-'+x));
      const f=j.results.map(p=>[+p.url.split('/').filter(Boolean).pop(),p.name]).filter(([,n])=>r(n)>-1&&!bad.test(n));
      f.sort((x,y)=>r(x[1])-r(y[1])||x[0]-y[0]);
      formIds=f.map(([id,n])=>(names[id]=n.replace(/-/g,' '),id));
    }
    ls.setItem('sld-names',JSON.stringify(names));ls.setItem('sld-forms',JSON.stringify(formIds));
  }catch{}
  if(window.NAMES_FR){Object.assign(names,window.NAMES_FR);frOk=true}
}

function setDirty(v){
  dirty=v;$('save').disabled=!v;$('save').classList.toggle('dirty',v);
  if(v){ls.setItem('sld-draft',JSON.stringify(payload()));rev++;schedule()}else ls.removeItem('sld-draft');
}

function counts(){
  const T=MAX+formIds.length;
  $('count').textContent=`${caught.size} / ${T}`;
  $('fill').style.width=caught.size/T*100+'%';
  document.querySelectorAll('.tab').forEach(t=>{
    const key=t.dataset.k;let n=0,tot;
    if(key==='all'){tot=T;n=caught.size}
    else if(key==='forms'){tot=formIds.length;n=formIds.filter(k=>caught.has(k)).length}
    else{const [a,b]=GENS[key];tot=b-a+1;for(let k=a;k<=b;k++)if(caught.has(k))n++}
    t.querySelector('small').textContent=`${n}/${tot}`;
  });
}

function renderTabs(){
  $('tabs').innerHTML='';
  ['all',...GENS.map((g,i)=>i),'forms'].forEach(k=>{
    const b=document.createElement('button');b.className='tab';b.setAttribute('role','tab');b.dataset.k=k;
    b.innerHTML=`${k==='all'?'Tous':k==='forms'?'Formes régionales':'Gén. '+(k+1)}<small></small>`;
    b.onclick=()=>{gen=k;$('q').value='';renderGrid()};
    $('tabs').append(b);
  });
}

function renderGrid(){
  document.querySelectorAll('.tab').forEach(t=>t.setAttribute('aria-selected',t.dataset.k===String(gen)&&!$('q').value));
  const q=norm($('q').value.trim());let ids=[];
  if(q){[...Array(MAX).keys()].map(k=>k+1).concat(formIds).forEach(i=>{if(String(i)===q||norm(names[i]||'').includes(q))ids.push(i)})}
  else if(gen==='forms')ids=formIds.slice();
  else if(gen==='all')ids=[...Array(MAX).keys()].map(k=>k+1).concat(formIds);
  else for(let i=GENS[gen][0];i<=GENS[gen][1];i++)ids.push(i);
  const grid=$('grid');grid.innerHTML='';
  if(!ids.length)status('Aucun Pokémon trouvé. Vérifie l’orthographe ou essaie le numéro.');else status(frOk?'':'Noms français indisponibles : vérifie que le fichier data/names-fr.js est bien dans ton repo.');
  ids.forEach(id=>{
    const b=document.createElement('button');b.className='cell';
    b.setAttribute('aria-pressed',caught.has(id));
    b.innerHTML=`<img loading="lazy" alt="" src="${home(id)}"><span>${names[id]||'#'+id}</span><em>${id>MAX?'&nbsp;':'#'+id}</em>`;
    b.querySelector('img').onerror=e=>{e.target.onerror=null;e.target.src=basic(id)};
    b.onclick=()=>{
      caught.has(id)?caught.delete(id):caught.add(id);
      b.setAttribute('aria-pressed',caught.has(id));setDirty(true);counts();
    };
    grid.append(b);
  });
}

const autoOn=()=>ls.getItem('sld-auto')!=='0'&&ls.getItem('sld-token');
function schedule(){ // sauvegarde auto 3 s après la dernière modification
  if(!autoOn())return;
  clearTimeout(timer);timer=setTimeout(save,3000);
}
async function save(){
  if(saving)return schedule();
  clearTimeout(timer);saving=true;
  try{await doSave()}finally{saving=false}
}
async function doSave(){
  const r=repoInfo(),my=rev,data=payload();
  if(!ls.getItem('sld-token')){$('tuto').showModal();return}
  if(!r)return status('Repo introuvable : indique « pseudo/repo » dans les réglages.');
  status('Sauvegarde en cours…');
  try{
    if(!sha){const c=await fetch(apiUrl(r),{headers:headers()});if(c.ok)sha=(await c.json()).sha}
    const res=await fetch(apiUrl(r),{method:'PUT',headers:headers(),body:JSON.stringify({
      message:'Mise à jour du shiny dex',content:btoa(JSON.stringify(data,null,1)),...(sha&&{sha})})});
    if(res.status===409||res.status===422)return status('Le fichier a changé depuis ailleurs. Recharge la page puis refais ta modification.');
    if(res.status===401||res.status===403||res.status===404)return status('Écriture refusée. Vérifie le token, ses droits et le nom du repo.');
    if(!res.ok)return status('Échec de la sauvegarde ('+res.status+').');
    sha=(await res.json()).content.sha;
    if(rev===my){setDirty(false);status('Sauvegardé. Le site se met à jour dans environ une minute.')}else if(autoOn())schedule();else status('Tu as modifié le dex pendant la sauvegarde : clique à nouveau sur Sauvegarder.');
  }catch(e){status('Erreur réseau : '+e.message)}
}

$('save').onclick=save;
$('q').oninput=renderGrid;
$('cfg').onclick=()=>{$('auto').checked=ls.getItem('sld-auto')!=='0';$('token').value=ls.getItem('sld-token')||'';$('repo').value=ls.getItem('sld-repo')||'';$('dlg').showModal()};
$('ok').onclick=()=>{
  ls.setItem('sld-token',$('token').value.trim());ls.setItem('sld-repo',$('repo').value.trim());ls.setItem('sld-auto',$('auto').checked?'1':'0');
  status('Réglages enregistrés. Recharge la page pour charger les données depuis GitHub.');
};
$('export').onclick=()=>{
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify(payload(),null,1)],{type:'application/json'}));
  a.download='progress.json';a.click();
};
$('import').onclick=()=>$('file').click();
$('file').onchange=async e=>{
  try{
    const j=JSON.parse(await e.target.files[0].text());
    const list=Array.isArray(j)?j:j.caught;
    caught=new Set(list.filter(n=>Number.isInteger(n)&&(n>=1&&n<=MAX)||(n>=10001&&n<=20000)));
    setDirty(true);renderGrid();counts();$('dlg').close();status('Import terminé. Pense à sauvegarder.');
  }catch{status('Fichier invalide : un JSON avec une liste « caught » est attendu.')}
};
addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}});
$('help').onclick=()=>$('tuto').showModal();
$('tutoCfg').onclick=()=>{$('tuto').close();$('cfg').click()};
$('tuto').addEventListener('close',()=>ls.setItem('sld-tuto','1'));

(async()=>{
  await loadNames();renderTabs();
  const draft=ls.getItem('sld-draft');
  const data=draft?JSON.parse(draft):await loadData();
  caught=new Set(data.caught||[]);
  if(draft){dirty=true;$('save').disabled=false;$('save').classList.add('dirty');status('Modifications locales non sauvegardées récupérées.')}
  renderGrid();counts();
  if(!ls.getItem('sld-tuto')&&!ls.getItem('sld-token'))$('tuto').showModal();
})();
