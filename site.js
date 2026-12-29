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

// Phones get a readable close-up of the same screen.
const views={
  workspace:['workspace',612,740,'WhatsApp Tools with three example accounts in the sidebar and overview'],
  accounts:['account-controls',960,1450,'Account settings with a name, phone number, tag and individual permissions'],
  broadcast:['broadcast',808,1120,'Broadcast Studio with a contact list, a message and its personalized preview'],
  history:['campaign-history',680,588,'Campaign history with sent and skipped counts and follow-up buttons'],
  links:['link-window',880,924,'Choose an account dialog for a WhatsApp link, listing three example accounts'],
  backup:['backup',1186,700,'App preferences with update checks and buttons to save or restore a backup']
};
const viewButtons=[...document.querySelectorAll('[data-view]')];
viewButtons.forEach(b=>b.addEventListener('click',()=>{const [name,w,h,alt]=views[b.dataset.view],shot=$('product-screenshot'),small=$('product-small');small.width=w;small.height=h;small.srcset=`assets/${name}-small.webp`;shot.src=`assets/${name}.png`;shot.alt=alt;press(viewButtons,b)}));

// Motion loops: only the most visible one plays, and each can be paused.
const loops=[...document.querySelectorAll('.loop video')].map(video=>{
  const button=document.createElement('button');
  button.type='button';video.controls=false;video.nextElementSibling.append(button);
  return {video,button,seen:0,wanted:!matchMedia('(prefers-reduced-motion: reduce)').matches};
});
let chosen=null; // The loop a visitor started stays in front while it is on screen.
function playLoops(){
  if(chosen&&(!chosen.wanted||!chosen.seen))chosen=null;
  const front=chosen||loops.filter(l=>l.wanted&&l.seen>=.5).sort((a,b)=>b.seen-a.seen)[0];
  loops.forEach(l=>{
    if(l===front)l.video.play().catch(()=>{});else l.video.pause();
    l.button.textContent=l.wanted?'Pause':'Play';
    l.button.setAttribute('aria-label',(l.wanted?'Pause':'Play')+' animation');
  });
}
const loopView=new IntersectionObserver(entries=>{entries.forEach(e=>{loops.find(l=>l.video===e.target).seen=e.intersectionRatio});playLoops()},{threshold:[0,.25,.5,.75,1]});
loops.forEach(l=>{
  if(!l.wanted)l.video.poster=l.video.dataset.still;
  l.button.addEventListener('click',()=>{l.wanted=!l.wanted;chosen=l.wanted?l:null;playLoops()});
  loopView.observe(l.video);
});
playLoops();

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
    const current='1.0.17'.split('.').map(Number);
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
    const ld=document.getElementById('app-jsonld');
    if(ld){try{const data=JSON.parse(ld.textContent);const app=data['@graph']?.find(entry=>entry['@type']==='SoftwareApplication');if(app)app.softwareVersion=version;ld.textContent=JSON.stringify(data)}catch{}}
  }catch{
    // Offline or GitHub API unavailable: keep working static download links.
  }
}
loadLatestPublicRelease();
