const $=id=>document.getElementById(id),ls=localStorage,P=Theme.DEF;
const PRESETS={
 'Pokédex':{bg:'#1a2240',panel:'#232e52',screen:'#0e1730',header:'#d63a45',accent:'#f4c84a',text:'#e8ecf7',mute:'#97a3c4'},
 'Clair':{bg:'#e9edf8',panel:'#ffffff',screen:'#d5dcf0',header:'#d63a45',accent:'#f4c84a',text:'#16203d',mute:'#53608a'},
 'Forêt':{bg:'#14261c',panel:'#1d3a2a',screen:'#0c1a12',header:'#2f8f5b',accent:'#e8d44d',text:'#e6f3ea',mute:'#8fb59e'},
 'Violet':{bg:'#231a3d',panel:'#2f2352',screen:'#150f2a',header:'#7a3fd1',accent:'#ff7ab8',text:'#efe8ff',mute:'#a99bcf'},
 'Océan':{bg:'#0f2a3a',panel:'#163a50',screen:'#0a1c28',header:'#1f7ab8',accent:'#ffd166',text:'#e3f1f8',mute:'#86aabe'}};
const LABELS=[['bg','Fond'],['panel','Panneaux'],['screen','Cases'],['header','Bandeau'],['accent','Accent'],['text','Texte'],['mute','Texte secondaire']];
const RANGES=[['fontScale','Taille du texte',80,140,5,'%'],['cellSize','Taille des cases',80,200,10,'px'],['radius','Arrondi des angles',0,24,2,'px']];
let cfg,dirty=false,timer,saving=false,rev=0;
const status=t=>$('status').textContent=t;
const autoOn=()=>ls.getItem('sld-auto')!=='0'&&ls.getItem('sld-token');

function change(){
  Theme.apply(cfg);ls.setItem('sld-config-draft',JSON.stringify(cfg));
  dirty=true;rev++;$('save').disabled=false;
  clearTimeout(timer);if(autoOn())timer=setTimeout(save,3000);
}
function fill(){
  document.querySelectorAll('[data-c]').forEach(i=>i.value=(cfg.colors||PRESETS['Pokédex'])[i.dataset.c]);
  RANGES.forEach(([k,,,,,u])=>{$('r-'+k).value=cfg[k];$('o-'+k).textContent=cfg[k]+u});
  $('font').value=cfg.font;$('hfont').value=cfg.headingFont;$('title-in').value=cfg.title;
  $('fav-emoji').value=cfg.favicon.type==='emoji'?cfg.favicon.value:'';
}
function build(){
  Object.keys(PRESETS).forEach(n=>{const b=document.createElement('button');b.type='button';b.className='ghost';b.textContent=n;
    b.onclick=()=>{cfg.colors={...PRESETS[n]};fill();change()};$('presets').append(b)});
  LABELS.forEach(([k,l])=>{const lb=document.createElement('label');lb.innerHTML=`${l}<input type="color" data-c="${k}">`;
    lb.firstElementChild.oninput=e=>{cfg.colors=cfg.colors||{...PRESETS['Pokédex']};cfg.colors[k]=e.target.value;change()};$('colors').append(lb)});
  RANGES.forEach(([k,l,a,b,s,u])=>{const lb=document.createElement('label');
    lb.innerHTML=`${l} : <output id="o-${k}"></output><input id="r-${k}" type="range" min="${a}" max="${b}" step="${s}">`;
    lb.querySelector('input').oninput=e=>{cfg[k]=+e.target.value;$('o-'+k).textContent=cfg[k]+u;change()};$('ranges').append(lb)});
  [['font','font'],['hfont','headingFont']].forEach(([id,k])=>{
    $(id).innerHTML=Theme.FONTS.map(f=>`<option>${f}</option>`).join('');$(id).onchange=e=>{cfg[k]=e.target.value;change()}});
  $('title-in').oninput=e=>{cfg.title=e.target.value||P.title;change()};
  $('fav-emoji').oninput=e=>{cfg.favicon={type:'emoji',value:e.target.value||'✨'};change()};
  $('fav-file').onchange=e=>{const f=e.target.files[0];if(!f)return;const img=new Image();
    img.onload=()=>{const c=document.createElement('canvas');c.width=c.height=64;c.getContext('2d').drawImage(img,0,0,64,64);
      cfg.favicon={type:'image',value:c.toDataURL('image/png')};URL.revokeObjectURL(img.src);fill();change()};
    img.src=URL.createObjectURL(f)};
  $('colors-reset').onclick=()=>{cfg.colors=null;fill();change()};
  $('reset').onclick=()=>{cfg=structuredClone(P);fill();change()};
  $('save').onclick=save;
}
async function save(){
  if(saving)return;
  if(!ls.getItem('sld-token'))return status('Ajoute ton token dans les Réglages de la page du dex pour pouvoir enregistrer.');
  saving=true;clearTimeout(timer);const my=rev;status('Enregistrement en cours…');
  try{
    await Theme.save(cfg);
    if(rev===my){ls.removeItem('sld-config-draft');dirty=false;$('save').disabled=true;status('Enregistré. Le site se met à jour dans environ une minute.')}
    else if(autoOn())timer=setTimeout(save,3000);
  }catch(e){
    const m=e.message;
    status(m==='repo'?'Repo introuvable : indique « pseudo/repo » dans les Réglages du dex.'
      :/^(401|403|404)$/.test(m)?'Écriture refusée. Vérifie le token, ses droits et le nom du repo.'
      :/^(409|422)$/.test(m)?'Le fichier a changé depuis ailleurs. Recharge la page puis refais ta modification.'
      :'Échec de l’enregistrement ('+m+').');
  }finally{saving=false}
}
addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}});
Theme.ready.then(({cfg:c,drafted})=>{
  cfg=structuredClone(c);cfg.favicon={...P.favicon,...cfg.favicon};build();fill();
  if(drafted){dirty=true;$('save').disabled=false;status('Modifications locales non enregistrées récupérées.')}
});
