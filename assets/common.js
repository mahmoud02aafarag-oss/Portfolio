/* Shared engine for all pages. Content lives in data/site.json and data/projects.json
   (edited from the Pages CMS admin), NOT here. */
(function(){
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=t=>String(t??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const arrow='<svg class="arrow" viewBox="0 0 13 13" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M1 12 12 1M4 1h8v8"/></svg>';
const list=v=>Array.isArray(v)?v.filter(x=>x!==null&&x!==undefined&&x!==''):(v?[v]:[]);
// uploaded paths may start with "/" – make them relative so the site also works in a sub-folder (GitHub Pages)
const src=p=>{if(!p)return'';p=String(p).trim();if(/^(https?:|data:|blob:)/i.test(p))return p;return p.replace(/^\/+/,'')};
const slugify=t=>String(t||'').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g,'').replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-+|-+$/g,'')||'project';

/* ---------- data ---------- */
async function loadData(){
  const get=u=>fetch(u,{cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error(u+' '+r.status);return r.json()});
  try{
    const [S,P]=await Promise.all([get('data/site.json'),get('data/projects.json')]);
    const seen={};
    const projects=list(P).filter(p=>p&&p.title&&!p.hidden).map(p=>{
      let s=slugify(p.slug||p.title);if(seen[s])s+='-'+(++seen[s]);else seen[s]=1;
      return {...p,slug:s,categories:list(p.categories),gallery:list(p.gallery).map(src),videos:list(p.videos),links:list(p.links),files:list(p.files),cover:src(p.cover||list(p.gallery)[0])};
    });
    return {S,P:projects};
  }catch(e){
    finishLoad();
    const local=location.protocol==='file:';
    document.body.insertAdjacentHTML('afterbegin',`<div style="position:relative;z-index:99;margin:120px auto;max-width:640px;padding:28px;background:#2a1414;border:1px solid #b33;color:#fff;font:16px/1.7 Sora,sans-serif;border-radius:12px">
      <b>${local?'Open the live website to see this page.':'Could not load the content files.'}</b><br>
      ${local?'Browsers block reading data files when you double-click index.html. Open the GitHub Pages / Netlify link instead.<br><span dir="rtl">المتصفح مش بيقرا ملفات الداتا لو فتحت الملف بدبل كليك. افتح لينك الموقع اللايف.</span>'
             :'Check that data/site.json and data/projects.json exist. If you edited them by hand, a comma or quote may be missing. ('+esc(e.message)+')'}</div>`);
    throw e;
  }
}

/* ---------- chrome: loader, cursor, header, contact, footer ---------- */
function chrome(S,page){
  document.title=(page.title?page.title+' – ':'')+(S.title||S.name);
  const home=page.id==='home'?'':'index.html';
  const nav=[['Home',home+'#top'],['Services',home+'#services'],['Portfolio','portfolio.html'],['About',home+'#about'],['Experience',home+'#experience'],['Contact','#contact']];
  document.body.insertAdjacentHTML('afterbegin',`
  <div id="loader"><img class="mk" src="img/logo.png" alt=""><div class="lt"><span>${esc(S.name)}</span></div></div>
  <div class="cur"></div><div class="cur-f"></div><div class="cur-drag"><i>‹</i>DRAG<i>›</i></div>
  <header id="hdr"><div class="wrap">
    <a href="${home||'#top'}" class="logo"><img src="img/logo.png" alt="" width="29" height="38"><b>${esc(S.name)}<span>.</span></b></a>
    <nav id="nav"><ul>${nav.map(([t,h])=>`<li><a href="${h}"${(page.id==='portfolio'&&t==='Portfolio')?' class="cur-page"':''}><span data-t="${t}">${t}</span></a></li>`).join('')}</ul></nav>
    <button id="burger" aria-label="Menu"><i></i></button>
  </div></header>`);
  const ci={
   mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
   phone:'<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
   in:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7"/>',
   pin:'<path d="M12 22s7-7 7-12a7 7 0 0 0-14 0c0 5 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/>'};
  let n=0;const item=(ic,t,body)=>`<div class="c-item fl" style="--d:${(n++)*.15}s"><i><svg viewBox="0 0 24 24">${ci[ic]}</svg></i><div><h3>${t}</h3>${body}</div></div>`;
  let c='';
  if(S.email)c+=item('mail','Email',`<a href="mailto:${esc(S.email)}">${esc(S.email)}</a>`);
  if(S.phone)c+=item('phone','Phone & WhatsApp',`<a href="${S.whatsapp?'https://wa.me/'+esc(S.whatsapp):'tel:'+esc(S.phone)}" target="_blank" rel="noopener">${esc(S.phone)}</a>`);
  if(S.linkedin)c+=item('in','LinkedIn',`<a href="${esc(S.linkedin)}" target="_blank" rel="noopener">${esc(S.name)}</a>`);
  if(S.location)c+=item('pin','Location',`<p>${esc(S.location)}</p>`);
  document.body.insertAdjacentHTML('beforeend',`
  <section id="contact"><div class="wrap contact">${c}</div></section>
  <footer><div class="wrap"><span class="f-mk"><img src="img/logo.png" alt="">© ${new Date().getFullYear()} ${esc(S.name)}</span><a href="#top">Back to top ↑</a></div></footer>
  <a id="up" href="#top" aria-label="Back to top">UP</a>
  <div id="lb" role="dialog" aria-label="Image"><img alt=""></div>`);
  if(!document.getElementById('top'))document.body.id='top';
}

/* ---------- loader ---------- */
let loaded=false;const readyCbs=[];
function finishLoad(){if(loaded)return;loaded=true;document.body.classList.remove('loading');$('#loader')?.classList.add('done');setTimeout(()=>{document.documentElement.classList.add('ready');readyCbs.forEach(f=>f())},200)}
const t0=Date.now();
addEventListener('load',()=>setTimeout(finishLoad,Math.max(0,1300-(Date.now()-t0))));
setTimeout(finishLoad,6000);

/* ---------- split text ---------- */
function split(root=document){
  $$('.split:not([data-split])',root).forEach(el=>{
    el.dataset.split=1;let k=0;
    const walk=node=>{[...node.childNodes].forEach(ch=>{
      if(ch.nodeType===3){
        const frag=document.createDocumentFragment();
        ch.textContent.split(/(\s+)/).forEach(part=>{
          if(!part)return;
          if(/^\s+$/.test(part)){frag.appendChild(document.createTextNode(' '));return}
          const w=document.createElement('span');w.className='w';
          [...part].forEach(chr=>{const s=document.createElement('span');s.className='c';s.textContent=chr;s.style.transitionDelay=(k++*0.03)+'s';w.appendChild(s)});
          frag.appendChild(w)});
        ch.replaceWith(frag);
      }else if(ch.nodeType===1&&ch.tagName!=='BR'&&!ch.classList.contains('ln'))walk(ch);
    })};
    walk(el);
  });
}

/* ---------- reveal ---------- */
const countUp=b=>{const m=String(b.dataset.count).match(/^(\D*)(\d+)(.*)$/);if(!m||reduce)return;const end=+m[2];let s=null;
  const step=t=>{if(!s)s=t;const p=Math.min(1,(t-s)/1400);b.textContent=m[1]+Math.round(end*(1-Math.pow(1-p,3)))+m[3];if(p<1)requestAnimationFrame(step)};requestAnimationFrame(step)};
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const el=e.target;
  if(el.classList.contains('svc-swiper')){$$('.swiper-slide',el).sort((a,b)=>a.getBoundingClientRect().left-b.getBoundingClientRect().left).forEach((s,i)=>{const f=$('.fl',s);if(f){f.style.setProperty('--d',Math.min(i,4)*.15+'s');f.classList.add('in')}})}
  el.classList.add('in');$$('[data-count]',el).forEach(countUp);io.unobserve(el)}),{threshold:.12,rootMargin:'0px 0px -40px 0px'});
function reveal(root=document){
  $$('.fl,.fu,.split',root).forEach(el=>{if(!el.closest('.svc-swiper')&&!el.dataset.obs){el.dataset.obs=1;io.observe(el)}});
  const sv=$('.svc-swiper',root);if(sv&&!sv.dataset.obs){sv.dataset.obs=1;io.observe(sv)}
}

/* ---------- lightbox ---------- */
let downX=0;document.addEventListener('pointerdown',e=>downX=e.clientX);
function lightbox(){
  const lb=$('#lb');
  document.addEventListener('click',e=>{
    const t=e.target.closest('[data-zoom]');if(!t||Math.abs(e.clientX-downX)>6)return;
    e.preventDefault();$('img',lb).src=t.dataset.zoom;lb.classList.add('open')});
  document.addEventListener('keydown',e=>{if(e.key==='Enter'&&document.activeElement?.dataset?.zoom){$('img',lb).src=document.activeElement.dataset.zoom;lb.classList.add('open')}if(e.key==='Escape')lb.classList.remove('open')});
  lb.onclick=()=>lb.classList.remove('open');
}

/* ---------- header / up / parallax ---------- */
function scrolling(){
  const hdr=$('#hdr'),up=$('#up');let lastY=0;
  const px=$$('[data-parallax]'),pbg=$$('[data-parallax-bg]');
  const parallax=()=>{const vh=innerHeight;
    px.forEach(el=>{const r=el.getBoundingClientRect();const p=Math.max(-1,Math.min(1,(r.top+r.height/2-vh/2)/vh));el.style.translate=`0 ${(-p*(+el.dataset.parallax)).toFixed(1)}px`});
    pbg.forEach(el=>{const r=el.parentElement.getBoundingClientRect();const p=(r.top+r.height/2-vh/2)/(vh+r.height);el.style.transform=`translate3d(0,${(p*-30).toFixed(2)}%,0)`})};
  const onScroll=()=>{const y=scrollY;hdr.classList.toggle('solid',y>60);hdr.classList.toggle('hide',y>400&&y>lastY&&!hdr.classList.contains('open'));lastY=y;
    up.classList.toggle('show',y>500);if(!reduce)parallax()};
  addEventListener('scroll',()=>requestAnimationFrame(onScroll),{passive:true});onScroll();
  $('#burger').onclick=()=>hdr.classList.toggle('open');
  $('#nav').addEventListener('click',e=>{if(e.target.closest('a'))hdr.classList.remove('open')});
}

/* ---------- custom cursor ---------- */
function cursor(){
  if(!matchMedia('(hover:hover) and (pointer:fine)').matches||reduce)return;
  const dot=$('.cur'),ring=$('.cur-f'),drag=$('.cur-drag');
  let mx=-100,my=-100,rx=-100,ry=-100,dx=-100,dy=-100,shown=false;
  addEventListener('mousemove',e=>{mx=e.clientX;my=e.clientY;if(!shown){shown=true;document.body.classList.add('has-cursor');rx=dx=mx;ry=dy=my}});
  document.addEventListener('mouseleave',()=>{document.body.classList.remove('has-cursor');shown=false});
  const loop=()=>{rx+=(mx-rx)*.18;ry+=(my-ry)*.18;dx+=(mx-dx)*.35;dy+=(my-dy)*.35;
    dot.style.translate=`${mx}px ${my}px`;ring.style.translate=`${rx}px ${ry}px`;drag.style.translate=`${dx}px ${dy}px`;requestAnimationFrame(loop)};loop();
  document.addEventListener('mouseover',e=>{
    const inDrag=e.target.closest('.drag-area')&&!e.target.closest('a,button,[data-zoom]');
    const onLink=e.target.closest('a,button,[data-zoom],[tabindex]');
    drag.classList.toggle('on',!!inDrag);dot.classList.toggle('active',!!onLink||!!inDrag);
    ring.classList.toggle('active',!!onLink&&!inDrag);ring.style.opacity=inDrag?0:'';
  });
  addEventListener('mousedown',()=>drag.classList.add('down'));
  addEventListener('mouseup',()=>drag.classList.remove('down'));
  $$('.drag-area').forEach(d=>d.classList.add('cur-hide-native'));
}

/* ---------- shared card markup ---------- */
const card=(p,cls='')=>`<a class="proj${p.fit==='contain'?' contain':''} ${cls}" href="project.html?p=${encodeURIComponent(p.slug)}">
  <img src="${esc(p.cover)}" alt="${esc(p.title)}" loading="lazy">
  <span class="zoom">${arrow}</span>
  <span class="cap"><b>${esc(p.title)}</b><span>${esc(p.summary||p.categories.join(', '))}</span></span></a>`;

function start(){split();reveal();lightbox();scrolling();cursor()}

window.App={$,$$,esc,arrow,list,src,slugify,loadData,chrome,start,split,reveal,card,reduce,onReady:f=>loaded?f():readyCbs.push(f)};
})();
