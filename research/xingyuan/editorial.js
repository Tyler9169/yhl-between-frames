/* A visual layer for the existing, source-preserving account archive. */
document.addEventListener('DOMContentLoaded', () => {
  'use strict';
  const q = (s, scope = document) => scope.querySelector(s);
  const qa = (s, scope = document) => [...scope.querySelectorAll(s)];
  const escape = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const data = JSON.parse(q('#study-data').textContent);
  const account = data.accounts.find(a => a.slug === 'xingyuan');
  const hero = q('.hero');
  if (!account || !hero) return;
  const reduceQuery = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = reduceQuery.matches;
  const snapshot = q('.profile-card');
  q('#account h2').after(snapshot);
  snapshot.classList.add('travel-snapshot');
  const copy = hero.firstElementChild;
  copy.classList.add('hero-copy', 't-stagger');
  q('.eyebrow', copy).textContent = 'FIELD NOTES / 旅行与生活';
  q('h1', copy).innerHTML = '<span>行缘</span><span>大姑婆<span class="name-dot" aria-hidden="true">.</span></span>';
  q('.en', copy).textContent = 'Travel & stories';
  q('.subtitle', copy).innerHTML = '旅行、美食<br>与沿途的生活记录';
  qa('.eyebrow,h1,.en,.subtitle,.actions', copy).forEach((el, i) => {
    el.classList.add('t-stagger-line');
    el.style.transitionDelay = `${i * 55}ms`;
  });
  const picks = ['7693447522509352107', '7690899857088037227'].map(key => account.works.find(w => w.key === key)).filter(Boolean);
  const gallery = document.createElement('div');
  gallery.className = 'travel-cover-gallery';
  gallery.innerHTML = `<div class="gallery-index"><span>01 / THE JOURNEY</span><span>从真实作品开始 ↘</span></div>${picks.map((w, i) => `<button class="travel-postcard postcard-${i + 1}" data-travel-work="${escape(w.key)}" aria-label="查看作品：${escape(w.title)}"><img src="${escape(w.cover)}" alt="${escape(w.title)}" width="323" height="430" ${i ? 'loading="lazy"' : 'fetchpriority="high"'}><span class="postcard-caption"><span>${i ? '大兴安岭 · 秋日' : '瑞士 · 旅行计划'}</span><time>${escape(w.published_at.slice(0, 10))}</time></span></button>`).join('')}<span class="gallery-footnote">原作品封面 / 点击翻阅</span>`;
  hero.append(gallery);
  const ribbon = document.createElement('div');
  ribbon.className = 'travel-ribbon';
  ribbon.setAttribute('aria-hidden', 'true');
  ribbon.innerHTML = '<div>TRAVEL & STORIES <span>沿途的生活</span> FIELD NOTES <span>把旅途留下来</span></div>';
  hero.after(ribbon);
  const intro = document.createElement('div');
  intro.className = 'archive-intro';
  intro.innerHTML = `<p>THE RESEARCH JOURNAL</p><h2>沿着时间，<br>再走一遍。</h2><div><p>从 ${account.works.length} 条已收录作品出发<br>查找选题、翻阅摘要、回到原始来源</p><span>公开资料归档 / 更新于 ${escape(data.updated)}</span></div>`;
  q('.layout').before(intro);
  const chapters = [
    ['timeline','01','作品时间线','THE JOURNEY'],
    ['performance','02','作品表现','BY THE NUMBERS'],
    ['account','03','认识这个账号','ACCOUNT NOTES'],
    ['business','04','商业与传播','THE CONTEXT'],
    ['xingtu-evidence','05','星图原图档案','SOURCE MATERIAL'],
    ['ledger','06','作品台账','THE INDEX'],
    ['sources','07','来源与研究范围','READING NOTES']
  ];
  q('nav.side').innerHTML = '<span class="contents-label">本册目录 / CONTENTS</span>' + chapters.map(([id,n,title]) => `<a href="#${id}"><small>${n}</small><span>${title}</span></a>`).join('');
  chapters.forEach(([id,n,title,en]) => {
    const section = q('#'+id);
    if (!section) return;
    section.classList.add('journal-chapter');
    const h = q('h2',section);
    h.textContent = title;
    const tag = document.createElement('div');
    tag.className = 'chapter-tag';
    tag.innerHTML = `<span>${n} / ${en}</span><span aria-hidden="true">↘</span>`;
    section.prepend(tag);
    h.classList.add('t-stagger-line');
    h.parentElement.classList.add('t-stagger');
  });
  const originalBrand = q('.brand');
  if (originalBrand) originalBrand.innerHTML = 'CREATOR STUDIES<span>独立账号研究</span>';
  const toggle = document.createElement('button');
  toggle.type = 'button'; toggle.className = 'motion-control'; toggle.setAttribute('aria-label','切换页面动效');
  (q('.top') || q('.study-topbar'))?.append(toggle);
  const progress = document.createElement('div');
  progress.className='travel-progress'; progress.setAttribute('aria-hidden','true'); q('header').append(progress);
  const showAll = () => qa('.t-stagger,.journal-chapter,.travel-cover-gallery,.archive-intro').forEach(el => el.classList.add('is-shown'));
  function applyMotion() {
    document.documentElement.classList.toggle('travel-motion-paused',paused);
    toggle.textContent=paused?'开启动效':'暂停动效'; toggle.setAttribute('aria-pressed',String(paused));
    if(paused) showAll();
  }
  toggle.addEventListener('click',()=>{paused=!paused;applyMotion();});
  reduceQuery.addEventListener('change',event=>{paused=event.matches;applyMotion();});
  document.documentElement.classList.add('travel-enhanced');
  applyMotion();
  if ('IntersectionObserver' in window) {
    const reveal = new IntersectionObserver(entries => entries.forEach(entry => {
      if(entry.isIntersecting){entry.target.classList.add('is-shown');reveal.unobserve(entry.target);}
    }),{threshold:0.08,rootMargin:'0px 0px -24px 0px'});
    qa('.t-stagger,.journal-chapter,.travel-cover-gallery,.archive-intro').forEach(el=>reveal.observe(el));
    const active = new IntersectionObserver(entries=>entries.forEach(entry=>{
      if(entry.isIntersecting){qa('nav.side a').forEach(a=>{const on=a.hash==='#'+entry.target.id;a.classList.toggle('is-current',on);if(on)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});}
    }),{rootMargin:'-20% 0px -65% 0px'});
    qa('main > section').forEach(s=>active.observe(s));
  } else showAll();
  const header = q('header');
  const headerSize = () => document.documentElement.style.setProperty('--travel-header',`${header.offsetHeight}px`);
  headerSize(); if('ResizeObserver' in window)new ResizeObserver(headerSize).observe(header);
  let frame = 0;
  function paintScroll(){
    frame=0;
    const max=Math.max(1,document.documentElement.scrollHeight-innerHeight);
    progress.style.transform=`scaleX(${Math.min(1,scrollY/max)})`;
    header.classList.toggle('has-scrolled',scrollY>20);
    if(!paused){
      const amount=Math.min(150,scrollY * .08);
      ribbon.firstElementChild.style.transform=`translateX(${-amount}px)`;
      gallery.style.setProperty('--travel-drift',`${Math.min(20,scrollY*.025)}px`);
    }
  }
  addEventListener('scroll',()=>{if(!frame)frame=requestAnimationFrame(paintScroll);},{passive:true});
  paintScroll();
  qa('[data-travel-work]').forEach(button=>button.addEventListener('click',()=>{
    const key=button.dataset.travelWork;
    let card=q(`.film-card[data-key="${key}"]`);
    if(!card){['year','type','search'].forEach(id=>q('#'+id).value='');q('#year').dispatchEvent(new Event('change'));card=q(`.film-card[data-key="${key}"]`);}
    if(card)card.click();
  }));
  const enhanceFilm=()=>{
    q('#count').setAttribute('aria-live','polite');
    qa('.film-card').forEach((card,i)=>{card.style.setProperty('--card-delay',`${Math.min(i,7)*35}ms`);});
  };
  new MutationObserver(enhanceFilm).observe(q('#film'),{childList:true}); enhanceFilm();
  ['prev-film','next-film'].forEach((id,i)=>q('#'+id).onclick=()=>q('.film-track')?.scrollBy({left:(i?1:-1)*Math.max(250,q('.film-track').clientWidth*.8),behavior:paused?'auto':'smooth'}));
  qa('dialog').forEach(dialog=>{
    dialog.classList.add('t-modal');
    const nativeShow=dialog.showModal.bind(dialog),nativeClose=dialog.close.bind(dialog);
    let timer;
    dialog.showModal=function(){clearTimeout(timer);dialog.classList.remove('is-closing');nativeShow();void dialog.offsetHeight;dialog.classList.add('is-open');};
    dialog.close=function(value){
      if(!dialog.open)return;
      dialog.classList.remove('is-open');dialog.classList.add('is-closing');
      const delay=paused?0:parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--modal-close-dur'))||150;
      clearTimeout(timer);timer=setTimeout(()=>{nativeClose(value);dialog.classList.remove('is-closing');},delay);
    };
    dialog.addEventListener('cancel',event=>{event.preventDefault();dialog.close();});
    dialog.addEventListener('click',event=>{if(event.target===dialog){const box=dialog.getBoundingClientRect();if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)dialog.close();}});
  });
  q('footer').innerHTML = '<span>行缘大姑婆<span class="footer-en">TRAVEL & STORIES</span></span><div>独立账号研究 · 2026.10.14<br><a href="#top">回到页首 ↑</a></div>';
  hero.id='top';
});
