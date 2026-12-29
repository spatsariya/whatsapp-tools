document.documentElement.classList.add('js');
const menu=document.getElementById('menu-toggle'),nav=document.getElementById('navigation');
if(menu&&nav){menu.addEventListener('click',()=>{const expanded=menu.getAttribute('aria-expanded')==='true';menu.setAttribute('aria-expanded',String(!expanded));nav.classList.toggle('open',!expanded)});nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{menu.setAttribute('aria-expanded','false');nav.classList.remove('open')}));document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){menu.setAttribute('aria-expanded','false');nav.classList.remove('open');menu.focus()}})}
const $=id=>document.getElementById(id);
const press=(buttons,on)=>buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===on)));

// Hero: bring the chosen account to the front.
const spaces=[...document.querySelectorAll('[data-space]')];
function showSpace(front){
  const rest=spaces.filter(s=>s!==front).sort((a,b)=>(a.dataset.pos||0)-(b.dataset.pos||0));
  [front,...rest].forEach((space,i)=>{space.dataset.pos=i;space.querySelector('button').setAttribute('aria-pressed',String(i===0))});
}
if(spaces.length){spaces.forEach(s=>s.querySelector('button').addEventListener('click',()=>showSpace(s)));showSpace(spaces.at(-1))}

const views={
  workspace:['assets/workspace.png','WhatsApp Tools with three example accounts in the sidebar and overview'],
  accounts:['assets/account-controls.png','Account settings with a name, tag and individual permissions'],
  broadcast:['assets/broadcast.png','Broadcast Studio with a message and its personalized preview']
};
const viewButtons=[...document.querySelectorAll('[data-view]')];
viewButtons.forEach(b=>b.addEventListener('click',()=>{const [src,alt]=views[b.dataset.view];$('product-screenshot').src=src;$('product-screenshot').alt=alt;press(viewButtons,b)}));

const people=[['Asha','framed print','Tuesday'],['Daniel','repaired watch','Friday'],['Mei','birthday cake','Saturday']];
const personButtons=[...document.querySelectorAll('[data-person]')];
personButtons.forEach(b=>b.addEventListener('click',()=>{const marks=document.querySelectorAll('.result mark');people[b.dataset.person].forEach((value,i)=>{marks[i].textContent=value});press(personButtons,b)}));

// Point the main button at this visitor's platform. Phones and Intel Macs can't be told apart reliably, so they get the full list.
const agent=navigator.userAgent,phone=/Android|iPhone|iPad|Mobile/.test(agent)||(/Mac/.test(agent)&&navigator.maxTouchPoints>1);
const os=phone?null:/Windows/.test(agent)?'windows':/Mac/.test(agent)?'mac':/Linux/.test(agent)?'linux':null;
const osLink=$({windows:'download-windows',linux:'download-linux-appimage'}[os]);
if(os)document.querySelector(`[data-os=${os}]`)?.classList.add('yours');
function updateHero(){const hero=$('hero-download');if(hero&&osLink){hero.href=osLink.href;hero.textContent=osLink.textContent}}
updateHero();

/**
 * Only promote a release once every advertised platform has a real public
 * asset. The static links in the page stay usable during network failures
 * or while a new build is still being published.
 */
async function loadLatestPublicRelease(){
  const endpoint='https://api.github.com/repos/spatsariya/whatsapp-tools/releases/latest';
  try{
    const response=await fetch(endpoint,{headers:{Accept:'application/vnd.github+json'}});
    if(!response.ok)return;
    const release=await response.json();
    if(!release||release.draft||release.prerelease)return;
    const version=String(release.tag_name||'').match(/^v(\d+\.\d+\.\d+)$/)?.[1];
    if(!version)return;
    const platforms={
      'download-windows':`WhatsApp-Tools-${version}-direct-unsigned-x64.exe`,
      'download-mac':`WhatsApp-Tools-${version}-direct-arm64.dmg`,
      'download-linux-appimage':`WhatsApp-Tools-${version}-direct-x86_64.AppImage`,
      'download-linux-deb':`WhatsApp-Tools-${version}-direct-amd64.deb`
    };
    const assets=Array.isArray(release.assets)?release.assets:[];
    const resolved={};
    for(const [id,name] of Object.entries(platforms)){
      const asset=assets.find(a=>a.name===name&&a.state==='uploaded'&&a.size>0);
      const url=asset?.browser_download_url;
      if(typeof url!=='string'||!url.startsWith('https://github.com/spatsariya/whatsapp-tools/releases/download/'))return;
      resolved[id]=url;
    }
    // Do not replace a newer, cached HTML link with an older API response.
    const current='1.0.16'.split('.').map(Number);
    const next=version.split('.').map(Number);
    for(let i=0;i<3;i++){
      if(next[i]<current[i])return;
      if(next[i]>current[i])break;
    }
    for(const [id,url] of Object.entries(resolved)){
      const link=document.getElementById(id);
      if(link)link.href=url;
    }
    updateHero();
    const footnote=document.getElementById('download-footnote-version');
    if(footnote)footnote.textContent='Version '+version;
    const notes=document.getElementById('release-notes-link');
    if(notes)notes.href='https://github.com/spatsariya/whatsapp-tools/releases/tag/'+encodeURIComponent(release.tag_name);
    // Everything in the "next version" section ships with the first release after 1.0.16.
    if(version!=='1.0.16'&&$('next-label'))$('next-label').textContent='New in WhatsApp Tools';
    const ld=document.getElementById('app-jsonld');
    if(ld){try{const data=JSON.parse(ld.textContent);const app=data['@graph']?.find(entry=>entry['@type']==='SoftwareApplication');if(app)app.softwareVersion=version;ld.textContent=JSON.stringify(data)}catch{}}
  }catch{
    // Offline or GitHub API unavailable: keep working static download links.
  }
}
loadLatestPublicRelease();
