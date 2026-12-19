// Applique la personnalisation (data/config.json) sur toutes les pages et gère sa sauvegarde dans le repo.
(()=>{
const ls=localStorage,FILE='data/config.json',root=document.documentElement.style;
const DEF={version:1,title:'Shiny Living Dex',favicon:{type:'emoji',value:'✨'},font:'Atkinson Hyperlegible',headingFont:'Bricolage Grotesque',fontScale:100,cellSize:110,radius:10,colors:null};
const FONTS=['Atkinson Hyperlegible','Bricolage Grotesque','Inter','Poppins','Nunito','Lora','Roboto Mono','Press Start 2P','system-ui'];
const MAP={bg:'--bg',panel:'--panel',screen:'--screen',header:'--red',accent:'--gold',text:'--text',mute:'--mute'};
let sha=null;
const lum=h=>{const n=parseInt(h.slice(1),16),f=c=>{c/=255;return c<=.03928?c/12.92:((c+.055)/1.055)**2.4};return .2126*f(n>>16)+.7152*f(n>>8&255)+.0722*f(n&255)};
const ink=h=>lum(h)>.4?'#1b1b1b':'#ffffff';
const ff=f=>f==='system-ui'?'system-ui,sans-serif':`"${f}",system-ui,sans-serif`;
function loadFont(f){
  if(!f||f==='system-ui'||f===DEF.font||f===DEF.headingFont||document.querySelector(`link[data-f="${f}"]`))return;
  const l=document.createElement('link');l.rel='stylesheet';l.dataset.f=f;
  l.href='https://fonts.googleapis.com/css2?family='+f.replace(/ /g,'+')+(f==='Press Start 2P'?'':':wght@400;700')+'&display=swap';
  document.head.append(l);
}
function setFavicon(f){
  let l=document.querySelector('link[rel=icon]');
  if(!l){l=document.createElement('link');l.rel='icon';document.head.append(l)}
  const e=((f&&f.value)||'✨').replace(/[&<>]/g,'');
  l.href=f&&f.type==='image'?f.value:'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">${e}</text></svg>`);
}
function apply(c){
  c={...DEF,...c};
  for(const k in MAP)c.colors?root.setProperty(MAP[k],c.colors[k]):root.removeProperty(MAP[k]);
  if(c.colors){root.setProperty('--on-red',ink(c.colors.header));root.setProperty('--on-gold',ink(c.colors.accent))}
  else{root.removeProperty('--on-red');root.removeProperty('--on-gold')}
  root.setProperty('--fs',c.fontScale/100);root.setProperty('--cell',c.cellSize+'px');root.setProperty('--radius',c.radius+'px');
  [c.font,c.headingFont].forEach(loadFont);
  root.setProperty('--font',ff(c.font));root.setProperty('--hfont',ff(c.headingFont));
  document.title=c.title;const t=document.getElementById('title');if(t)t.textContent=c.title;
  setFavicon(c.favicon);
}
function repo(){
  const s=ls.getItem('sld-repo');if(s&&s.includes('/'))return s.trim().split('/');
  const h=location.hostname;
  return h.endsWith('.github.io')?[h.split('.')[0],location.pathname.split('/')[1]||h]:null;
}
const api=r=>`https://api.github.com/repos/${r[0]}/${r[1]}/contents/${FILE}`;
const hdr=()=>({Authorization:`Bearer ${ls.getItem('sld-token')}`,Accept:'application/vnd.github+json'});
const enc=s=>btoa(unescape(encodeURIComponent(s))),dec=s=>decodeURIComponent(escape(atob(s.replace(/\n/g,''))));
const get=k=>{try{return JSON.parse(ls.getItem(k))}catch{return null}};
async function fetchRepo(){
  const r=repo();
  try{
    if(r&&ls.getItem('sld-token')){
      const res=await fetch(api(r),{headers:hdr()});
      if(res.ok){const j=await res.json();sha=j.sha;return JSON.parse(dec(j.content))}
    }
    const res=await fetch(`${FILE}?t=${Date.now()}`);
    if(res.ok)return await res.json();
  }catch{}
  return null;
}
async function save(cfg){
  const r=repo();
  if(!ls.getItem('sld-token'))throw new Error('token');
  if(!r)throw new Error('repo');
  if(!sha){const c=await fetch(api(r),{headers:hdr()});if(c.ok)sha=(await c.json()).sha}
  const res=await fetch(api(r),{method:'PUT',headers:hdr(),body:JSON.stringify({message:'Mise à jour de la personnalisation',content:enc(JSON.stringify(cfg,null,1)),...(sha&&{sha})})});
  if(!res.ok)throw new Error(String(res.status));
  sha=(await res.json()).content.sha;
  ls.setItem('sld-config-cache',JSON.stringify(cfg));
}
const first=get('sld-config-draft')||get('sld-config-cache');
apply(first||DEF);
const ready=fetchRepo().then(rc=>{
  if(rc)ls.setItem('sld-config-cache',JSON.stringify(rc));
  const d=get('sld-config-draft'),cfg={...DEF,...(d||rc||get('sld-config-cache')||{})};
  apply(cfg);return {cfg,drafted:!!d};
});
window.Theme={DEF,FONTS,apply,save,ready};
})();
