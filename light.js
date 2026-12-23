const $=s=>document.querySelector(s),motion=matchMedia('(prefers-reduced-motion: reduce)');
const dialog=$('dialog'),panel=$('#inside');
function node(tag,text){const el=document.createElement(tag);el.textContent=text;return el}
function link(item){const a=document.createElement('a');a.href=item.url;a.target='_blank';a.rel='noopener';return a}
const keys=['intuition','gaohan','bin'];
const covers=['assets/intuition/breaker-clean.png','research/gaohan/portrait/gaohan-user-selected.png','assets/creator-portraits/bin-upperbody-ai.png'];
const noMotion=()=>motion.matches||document.body.classList.contains('paused');
const artwork=['assets/travel-03.webp','research/gaohan/portrait/gaohan-user-selected.png','assets/creator-portraits/bin-upperbody-ai.png','assets/travel-01.webp','assets/edition1218/studio.png','assets/travel-02.webp','assets/travel-01.webp'];
const image=(src,alt='')=>Object.assign(new Image(),{src,alt});
// Keep the headline accessible as a phrase while animating each glyph.
for(const line of document.querySelectorAll('.blueLead h1 span')){
 const run=line.firstChild;
 run.replaceWith(...Array.from(run.data,letter=>node('i',letter)));
}
let intro,ready=false;
const openingPhase={value:2.4};
function complete(){
 openingPhase.value=2.4;
 document.body.classList.remove('boot','forming');
 $('#opening').hidden=true;$('#skip').hidden=true
}
function skip(){intro?.progress(1,true);complete()}
function playIntro(){
 if(noMotion()||location.hash&&location.hash!=='#home'||scrollY>8){complete();return}
 if(!ready)return;
 intro?.kill();
 window.dispatchEvent(new Event('yhl-replay'));
 document.body.classList.add('boot','forming');$('#opening').hidden=false;$('#skip').hidden=false;
 intro=gsap.timeline({onComplete:complete});
 intro.fromTo(openingPhase,{value:0},{value:2.4,duration:2.4,ease:'none'},0)
 .fromTo('.blueLead h1 i,.blueLead h1 em',{yPercent:108},{yPercent:0,duration:.72,stagger:.026,ease:'power3.out'},1.19)
 .fromTo('.blueLead .by,.blueLead p,.blueLead .role',{opacity:0,y:14},{opacity:1,y:0,duration:.58,stagger:.075,ease:'power3.out'},1.48)
 .fromTo('header,.downCue svg',{y:-10,opacity:0},{y:0,opacity:1,duration:.5,clearProps:'opacity,transform'},1.64)
 .call(()=>window.chime?.(293.66),[],.2).call(()=>window.chime?.(440),[],1.52)
}
$('#skip').onclick=skip;
function replayIntro(){history.replaceState(null,'','#home');window.scrollTo({top:0,behavior:'instant'});playIntro()};
addEventListener('wheel',()=>{if(document.body.classList.contains('boot'))skip()},{passive:true});
addEventListener('touchmove',()=>{if(document.body.classList.contains('boot'))skip()},{passive:true});
function beginIfVisible(){
 if(!document.hidden&&document.body.classList.contains('boot'))playIntro()
}
window.stageReady=()=>{ready=true;beginIfVisible()};
function still(){$('#scene').hidden=true;$('#pause').hidden=true;$('.openList').style.visibility='visible';$('#home').style.height='100svh';$('#experience').style.top='0';document.querySelectorAll('a[href="#experience"]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();openPanel('search')}));ready=true;complete()}
setTimeout(()=>{if(!ready&&!$('#scene').getContext('webgl2'))still()},4000);
if(document.hidden)document.addEventListener('visibilitychange',beginIfVisible,{once:true});
if(noMotion()||location.hash||scrollY>8)complete();
// Navigation stays available even on a slow connection.
setTimeout(()=>{if(!ready)complete()},3200);
const binPicks=[];
for(const [original,release] of window.binReleases){
 const work=library.find(w=>w.project==='bin'&&w.url===original);
 if(!work)continue;
 Object.assign(work,release);
 posters[release.url]=release.cover;
 if(release.label)binPicks.push(work)
}
const allFor=k=>library.filter(w=>w.project===k);
const feature={
 gaohan:[1,4,0].map(i=>allFor('gaohan')[i]),
 bin:binPicks
};
// Same releases, full-size art from their corresponding channel uploads.
const frames={gaohan:['BV1DgCCB2E5i','BV1vp2JBwES4','BV18R2uB8EUv']};
for(const key of Object.keys(frames))feature[key].forEach((work,i)=>posters[work.url]='assets/frames/'+frames[key][i]+'.jpg');
const bios=['AI 内容运营','美食现场','直播问答'];

function archive(items,host){
 const list=node('div','');list.className='allFilms';
 for(const w of items){
  const a=link(w);a.append(node('span',w.title.split('#')[0].trim()||w.title),node('small',w.platform+'　'+w.date+' ↗'));list.append(a)
 }
 host.append(list)
}
let handoff=null;
function nextScene(key){
 const jump=node('button','');jump.className='next to-'+key;
 const media=node('span','');media.className='panorama';
 const label=node('span','');label.className='jumpLabel';
 label.append(node('small','下一个项目'),node('strong',projects[key].name));
 jump.append(media,label,node('i','↗'));
 let stop=()=>{};
 if(key==='intuition'){
  const c=document.createElement('canvas');c.width=1350;c.height=540;media.append(c);stop=paintStreams(c)
 }else{
  media.append(image(key==='bin'?'reels/bin.jpg':covers[keys.indexOf(key)]));
  if(innerWidth>800&&!noMotion()){
   const film=document.createElement('video');
   film.muted=true;film.loop=true;film.playsInline=true;film.preload='metadata';
   film.src='reels/'+(key==='gaohan'?'noodles':'bin')+'.mp4';
   media.append(film);
   const play=()=>{if(!noMotion())film.play().then(()=>jump.classList.add('rolling')).catch(()=>{})};
   const rest=()=>{jump.classList.remove('rolling');if(media.contains(film))film.pause()};
   jump.onpointerenter=jump.onfocus=play;jump.onblur=rest;
   jump.addEventListener('pointerleave',rest);
   stop=rest
  }
 }
 const arrow=jump.lastChild;
 jump.onpointermove=e=>{
  if(noMotion())return;
  const r=jump.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
  gsap.to(arrow,{x:x*46,y:y*45,duration:.3,overwrite:true});
  gsap.to(media,{x:x*-14,y:y*-13,duration:.56,ease:'power3.out',overwrite:true})
 };
 jump.onpointerleave=()=>gsap.to([media,arrow],{x:0,y:0,duration:noMotion()?0:.5,overwrite:true});
 jump.onclick=()=>{
  if(noMotion()){openPanel(key);return}
  const rect=jump.getBoundingClientRect();
  const sheet=jump.cloneNode(true);
  sheet.classList.add('bridge');sheet.inert=true;sheet.setAttribute('aria-hidden','true');
  if(media.firstChild.tagName==='CANVAS')sheet.querySelector('canvas').getContext('2d').drawImage(media.firstChild,0,0);
  if(dialog.querySelector('.bridge'))return;
  const reel=media.querySelector('video');
  if(reel){
   sheet.querySelector('video').replaceWith(reel);
   reel.play().catch(()=>{});
   sheet.classList.add('rolling');
  }
  dialog.append(sheet);
  const h=rect.height;
  const bottom=Math.max(0,innerHeight-rect.bottom);
  gsap.set(sheet,{top:0,height:innerHeight,width:rect.width,left:rect.left,clipPath:'inset('+rect.top+'px 0px '+bottom+'px 0px)'});
  const desktop=innerWidth>800;
  const top=desktop?56:0,end=desktop?innerHeight*.09:0;
  const lift=rect.top+h/2-innerHeight/2;
  gsap.set(sheet.querySelectorAll('.jumpLabel,i'),{y:lift});
  gsap.set(sheet.firstChild,{top:rect.top-12,bottom:innerHeight-rect.bottom-12});
  if(reel){
   const frame=key==='gaohan'?{objectPosition:'55% 50%'}:{width:'min(32vw,45svh)',right:'13%',objectPosition:'50% 50%'};
   gsap.to(reel,{...frame,duration:.54,ease:'power3.inOut'})
  }
  gsap.timeline({onComplete:()=>sheet.remove()})
   .to(sheet,{clipPath:'inset(0px 0px 0px 0px)',duration:.54,ease:'power3.inOut'},0)
   .to(sheet.querySelectorAll('.jumpLabel,i'),{opacity:0,duration:.15},0)
   .to(sheet.firstChild,{top,bottom:end,x:0,y:0,duration:.54,ease:'power3.inOut'},0)
   .call(()=>{
    if(!sheet.isConnected||!dialog.open)return;
    if(reel){
     reel.removeAttribute('style');
     handoff=reel;
     sheet.style.visibility='hidden';
    }
    openPanel(key);handoff=null
   },[],.54)
   .to(sheet,{opacity:0,duration:.26,ease:'power1.inOut'},.54)
 };
 const dispose=cleanup;cleanup=()=>{stop();dispose()};
 return jump
}
function showProject(key){
 if(key==='intuition'){
  cleanup=mountMatrix(panel);
  panel.append(nextScene('gaohan'));
  return
 }
 const i=keys.indexOf(key),p=projects[key],next=keys[(i+1)%3];
 const grid=node('div','');grid.className='caseGrid '+key;
 const hero=node('div','');hero.className='caseHero';
 const v=handoff||document.createElement('video');v.muted=true;v.loop=true;v.playsInline=true;
 const reel=['aipo','noodles','bin'][i];
 if(!handoff){v.poster='reels/'+reel+'.jpg';v.src='reels/'+reel+'.mp4';v.preload='metadata'}
 const copy=node('section','');copy.className='story';
 const browse=node('button','精选作品　↓');browse.className='jump';
 const more=node('a','项目过程 ↗');more.href=key+'.html';more.target='_blank';more.rel='noopener';
 copy.append(node('small',p.role+'　/　'+p.dates),node('h2',p.name),browse,more);
 const still=node('button','暂停片段');still.className='freeze';
 still.onclick=()=>{if(v.paused)v.play().catch(()=>{});else v.pause()};
 // The transition can hand over a reel that already fired its play event.
 const syncPlayback=()=>still.textContent=v.paused?'播放片段':'暂停片段';
 v.onplay=v.onpause=syncPlayback;
 syncPlayback();
 let stopFlow=()=>{};
 if(key==='bin'&&innerWidth>800){
  const flow=node('canvas','');flow.width=1680;flow.height=580;flow.setAttribute('aria-hidden','true');
  hero.append(flow);stopFlow=paintStreams(flow)
 }
 hero.append(v,copy,still);
 const films=node('section','');films.className='films';
 const labels=key==='gaohan'?['煎鱼的 12 个细节','给 92 岁的师傅做小笼包','用边角料做 XO 酱']:binPicks.map(w=>w.label);
 feature[key].forEach((w,n)=>{
  const a=link(w);a.className='watch';
  const art=node('div','');art.className='still';
  const src=w.cover||posters[w.url];
  art.append(image(src,labels[n]));
  a.setAttribute('aria-label',labels[n]+'，在'+w.platform+'播放原片');a.title=w.title;const caption=node('div','');caption.className='caption';caption.append(node('strong',labels[n]),node('small',w.platform+' ↗'));a.append(art,caption);films.append(a)
 });
 const details=node('details','');details.append(node('summary','更多作品'));archive(allFor(key).filter(w=>!feature[key].includes(w)),details);
 details.ontoggle=()=>details.firstChild.textContent=details.open?'收起其余作品':'更多作品';

 const sequence=node('div','');sequence.className='sequence';
 sequence.append(films,details);grid.append(hero,sequence);panel.append(grid);
 browse.onclick=()=>{films.scrollIntoView({behavior:noMotion()?'instant':'smooth'});films.firstChild.focus({preventScroll:true})};
 let manual=noMotion();
 still.addEventListener('click',()=>manual=v.paused);
 const watch=new IntersectionObserver(([entry])=>{
  if(!hero.isConnected||!entry.isIntersecting||document.hidden)v.pause();
  else if(!manual)v.play().catch(()=>{})
 },{root:panel,threshold:.08});
 watch.observe(hero);
 function parallax(){if(!noMotion())hero.style.setProperty('--lift',Math.min(panel.scrollTop,innerHeight)*.21+'px')}
 function updateReel(){
  parallax();
  const progress=panel.scrollTop/Math.max(1,hero.clientHeight);
  v.style.opacity=noMotion()?1:Math.max(0,Math.min(1,(.97-progress)*2.6));
  hero.style.setProperty('--inkFade',noMotion()?1:Math.min(1,Math.max(0,(.73-progress)*4)));
  dialog.style.setProperty('--read',panel.scrollTop/Math.max(1,panel.scrollHeight-panel.clientHeight))
 }
 panel.onscroll=updateReel;
 dialog.style.setProperty('--read',0);
 cleanup=()=>{stopFlow();watch.disconnect();v.pause();panel.onscroll=null};
 sequence.append(nextScene(next));
}
let cleanup=()=>{};
function showIndex(){
 const rail=node('div','');rail.className='rail';
 const list=node('div','');list.className='catalog';
 const side=node('aside','');side.className='indexArt';
 const preview=image('assets/intuition/breaker-clean.png');side.append(preview);
 panel.append(rail,side,list);
 function display(src){
  if(!src||preview.getAttribute('src')===src)return;
  side.classList.toggle('wide',src.includes('intuition/'));
  preview.src=src;side.classList.toggle('original',src.includes('/frames/'));
  if(!noMotion())gsap.fromTo(preview,{scale:1.035},{scale:1,duration:.55,overwrite:true})
 }
 list.onpointerover=list.onfocusin=e=>{
  const a=e.target.closest('a');if(a)display(posters[a.href]||side.dataset.default)
 };
 keys.forEach(k=>{
  const btn=node('button',projects[k].name);rail.append(btn);
  btn.onclick=()=>{
   for(const item of rail.children)item.setAttribute('aria-pressed',item===btn);
   side.dataset.default=[covers[0],covers[1],covers[2]][keys.indexOf(k)];display(side.dataset.default);
   list.replaceChildren();if(k==="intuition")matrixCatalog(list,archive,photo=>{
    side.dataset.default='assets/intuition/'+photo+'-clean.png';
    display(side.dataset.default)
   });else archive(allFor(k),list);panel.scrollTop=0;
   if(!noMotion())gsap.fromTo(list,{opacity:.52,y:10},{opacity:1,y:0,duration:.3,overwrite:true,clearProps:'opacity,transform'})
  }
 });
 rail.firstChild.click()
}
function showTools(){
 const art=node('div','');art.className='toolPreview';
 const refs=['topic-radar','script-workbench','motion-library','creator-studio'];
 const rows=panel.querySelectorAll('.links a');
 rows.forEach((row,i)=>{
  const img=image('assets/toolbox/'+refs[i]+'.png');art.append(img);img.style.opacity=i===0?1:0;
  row.onfocus=row.onpointerenter=()=>{
   if(img.classList.contains('front'))return;
   for(const item of art.children){
    item.classList.toggle('front',item===img);
    gsap.to(item,{opacity:item===img?1:0,duration:noMotion()?0:.25,overwrite:true})
   }
   if(!noMotion())gsap.fromTo(img,{scale:1.035},{scale:1,duration:.53,ease:'power3.out'})
  }
 });
 panel.append(art)
}
let trigger;
function openPanel(key){
 if(document.body.classList.contains('boot'))skip();
 const first=!dialog.open;
 const continuing=!first&&dialog.classList.contains('caseView')&&keys.includes(key);
 const fromMenu=!first&&dialog.classList.contains('menu');
 if(first)trigger=document.activeElement;
 $('#backMenu').hidden=!fromMenu;
 cleanup();cleanup=()=>{};gsap.killTweensOf(dialog);dialog.style.clipPath='';dialog.style.opacity='';

 panel.replaceChildren();panel.scrollTop=0;
 const project=projects[key];
 dialog.style.setProperty('--read',0);
 dialog.className=project?'caseView':key;
 $('#title').textContent=project?project.name:({menu:'YHL',contact:'联系我',tools:'创作工具',film:'自我介绍',search:'全部作品'})[key];
 if(project){
  showProject(key);
  if(key==='intuition'){
   panel.onscroll=()=>dialog.style.setProperty('--read',panel.scrollTop/Math.max(1,panel.scrollHeight-panel.clientHeight));
   const dispose=cleanup;cleanup=()=>{panel.onscroll=null;dispose()}
  }
 }
 else if(key==='search')showIndex();
 else panel.append($('#'+(key==='menu'?'menuPage':key)).content.cloneNode(true));
 if(key==='tools')showTools();
 if(key==='menu'){
  const pics=$('.menuImages');
  panel.querySelector('[data-replay]').onclick=()=>{dialog.close();replayIntro()};
  const nav=[...document.querySelectorAll('.menuNav>*')];
  nav.forEach((a,i)=>{
   const photo=image(artwork[i]);pics.append(photo);photo.style.opacity=i?0:1;
   a.onpointerenter=a.onfocus=()=>{for(const im of pics.children)im.style.opacity=+(im===photo);if(!noMotion())gsap.fromTo(photo,{scale:1.09},{scale:1,duration:.72,ease:'power3.out',overwrite:true})};
   a.onclick=()=>{if(a.dataset.open)openPanel(a.dataset.open);else dialog.close()}
  })
 }
 if(first){dialog.showModal();document.documentElement.classList.add('locked')}
 $('#close').focus({preventScroll:true});panel.scrollTop=0;
 if(!noMotion()){
  if(first&&project){
   const zoom=window.zoomArtwork?.(key,true);
   gsap.fromTo(dialog,{opacity:0},{opacity:1,delay:zoom?.27:0,duration:zoom?.38:.3,ease:'power2.inOut',overwrite:true});
  }else if(first)gsap.fromTo(dialog,{clipPath:first?'inset(100% 0% 0% 0% round 50% 50% 0% 0%)':'inset(0% 0% 0% 0%)'},{clipPath:'inset(0% 0% 0% 0% round 0% 0% 0% 0%)',duration:.48,ease:'power3.inOut',overwrite:true});
  
  if(key==='intuition')gsap.from('.wildHero>div',{delay:first?.35:.08,y:32,opacity:0,duration:.8,ease:'power3.out'});
  else if(project&&!handoff)gsap.from('.caseHero video',{scale:1.055,duration:.86,ease:'power3.out'});
  const animate=panel.querySelectorAll('.story>*,.menuNav>*,.links a,.contactBody>*,.rail button');
  if(animate.length)gsap.from(animate,{opacity:.1,y:19,delay:continuing?.01:project?.35:.12,stagger:.032,duration:.45,ease:'power3.out',clearProps:'transform,opacity'})
 }
 if(key==='film')panel.querySelector('video').play().catch(()=>{});
}
document.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>openPanel(b.dataset.open));
function closeView(){
 dialog.querySelectorAll(".bridge").forEach(el=>el.remove());
 if(noMotion())dialog.close();
 else if(window.zoomArtwork?.(null,false)){
  gsap.killTweensOf(dialog);
  gsap.to(dialog,{opacity:0,duration:.42,ease:'power3.out',onComplete:()=>dialog.close()})
 }else gsap.to(dialog,{clipPath:'inset(0% 0% 100% 0%)',duration:.39,ease:'power3.inOut',overwrite:true,onComplete:()=>dialog.close()})
}
$('#backMenu').onclick=()=>openPanel('menu');
$('#close').onclick=closeView;
dialog.oncancel=e=>{e.preventDefault();closeView()};
dialog.addEventListener('close',()=>{
 dialog.querySelectorAll('.bridge').forEach(el=>el.remove());cleanup();cleanup=()=>{};document.documentElement.classList.remove('locked');panel.replaceChildren();gsap.killTweensOf(dialog);dialog.style.clipPath='';dialog.style.opacity='';
 trigger?.focus({preventScroll:true})
});
dialog.onclick=async e=>{
 if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeView()}
 if(e.target.closest('#wx')){try{await navigator.clipboard.writeText('alpha-deadpool');$('#wx u').textContent='已复制'}catch{const r=document.createRange();r.selectNodeContents($('#wx').firstChild);getSelection().removeAllRanges();getSelection().addRange(r);$('#wx u').textContent='请手动复制'}}
};
window.addEventListener('keydown',e=>{
 if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openPanel('search')}
 if(document.body.classList.contains('boot')&&(e.key==='Escape'||e.key==='Tab'))skip()
});
document.querySelector('.brand').addEventListener('click',e=>{if(scrollY<8){e.preventDefault();playIntro()}});
const ending=$('#about'),endShot=$('.endShot img');
function endScroll(){
 if(document.body.classList.contains('longTake'))return;
 const top=ending.getBoundingClientRect().top;
 if(top>innerHeight)return;
 const fraction=Math.max(0,Math.min(1,top/innerHeight));
 endShot.style.transform=noMotion()?'none':'translateY('+(-fraction*12)+'%) scale('+(1+fraction*.12)+')';
}
addEventListener('scroll',endScroll,{passive:true});endScroll();
const autograph=$('.signoff .autograph');
const outro=new IntersectionObserver(([entry])=>{
 if(entry.isIntersecting&&!noMotion()){
  gsap.fromTo(autograph.querySelectorAll('path'),{strokeDasharray:1,strokeDashoffset:1},{strokeDashoffset:0,stagger:.24,duration:.59,ease:'power2.inOut',overwrite:true});
 }
},{threshold:.96});
outro.observe($('#about'));
if(location.hash==='#archive')openPanel('search');
if(keys.includes(location.hash.slice(1)))openPanel(location.hash.slice(1));
if(location.hash==='#tools'||location.hash==='#work')openPanel('tools');

addEventListener('keydown',e=>{if(e.key==='Tab')document.body.classList.add('keysUsed')},true);
addEventListener('pointerdown',()=>document.body.classList.remove('keysUsed'),true);