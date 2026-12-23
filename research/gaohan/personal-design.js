"use strict";
document.addEventListener('DOMContentLoaded',()=>{
 if(document.body.dataset.account!=='gaohan')return;
 document.title='鞑厨高寒 · 厨房笔记';
 const hero=document.querySelector('.hero');
 document.querySelector('header')?.remove();
 const profile=hero.querySelector('.profile-card');
 const random=document.getElementById('random');
 const account=document.getElementById('account');
 if(profile&&account)account.append(profile);
 hero.innerHTML=`<div class="ga-masthead"><a href="#" class="ga-signature">高寒<span>GAOHAN / 厨房笔记</span></a><nav aria-label="首页导航"><a href="#timeline">作品</a><a href="#ga-overview">关于他的表达</a><a href="#xingtu-evidence">研究档案 ↗</a></nav></div><div class="ga-intro"><p class="ga-kicker"><span></span> 食材 · 技法 · 风味</p><h1>鞑厨高寒<span>在厨房里，<br>把「为什么」<br><em>讲明白。</em></span></h1><p class="ga-hero-description">从一道菜的来处，到一次火候的判断。<br>走进高寒的厨房，读懂作品背后的思考。</p><div class="actions"><a class="ga-text-link" href="benchmarks.html">75个账号对标与排序 ↗</a><a class="btn primary" href="#timeline">翻阅作品 <span aria-hidden="true">↗</span></a><a class="ga-text-link" href="#ga-overview">阅读个人分析 <span aria-hidden="true">↗</span></a></div><div class="ga-hero-bottom"><span>抖音 × BILIBILI</span><span>个人账号研究 / 非官方</span></div></div><figure class="ga-visual"><div class="ga-photo-window"><img class="ga-portrait" src="portrait/gaohan-user-selected.png" width="772" height="780" alt="基于课程照片修整背景与留白的高寒，穿黑色上衣在厨房里自然微笑，双手轻握于身前" fetchpriority="high" decoding="async"></div><figcaption><span>在他的厨房里</span><span>人物与技法，都是表达的一部分。</span></figcaption><div class="ga-photo-tab" aria-hidden="true">厨房现场 / 01</div></figure>`;
 const moments=document.createElement('section');moments.className='ga-kitchen-story';moments.setAttribute('aria-label','厨房里的观察');moments.innerHTML=`<div class="ga-story-heading"><span>从食材，到判断。</span><p>看见一道菜，也看见它如何成为一道菜。</p></div><div class="ga-story-grid"><a href="#ga-position" class="ga-story-note"><span class="ga-story-number">01 / 食材</span><h2>先理解它，<br>再动手。</h2><p>食材的来处、结构与特性，<br>构成他解释一道菜的起点。</p><span class="ga-story-link">理解内容定位 ↗</span></a><a href="#ga-evidence" class="ga-story-photo"><img src="portrait/gaohan-pan-original.png" width="1920" height="1080" loading="lazy" alt="原课程画面：平底锅中煎制食材，勺子浇淋热油"><span><i>02 / 火候</i>在变化里，做判断。 ↗</span></a><a href="#ga-bilibili" class="ga-story-photo"><img src="portrait/gaohan-flavour-original.png" width="1920" height="1080" loading="lazy" alt="原课程画面：料理成品的摆盘与酱汁细节"><span><i>03 / 风味</i>让想法，落在盘子里。 ↗</span></a></div>`;hero.after(moments);
 if(random){random.classList.add('ga-random');random.textContent='随机看一道 ↗';hero.querySelector('.actions').append(random)}
 const strip=document.createElement('div');strip.className='ga-index-strip';strip.innerHTML='<span>一个厨师，多种表达。</span><a href="#timeline"><b>77</b> 条抖音作品 ↗</a><a href="#ga-bilibili"><b>15</b> 条B站窗口样本 ↗</a><a href="#xingtu-evidence"><b>51</b> 张星图存档 ↗</a>';moments.after(strip);
 const main=document.querySelector('main');main.prepend(document.getElementById('timeline'));
 const nav=document.querySelector('.side');nav.setAttribute('aria-label','本页目录');nav.innerHTML='<span class="ga-nav-title">CONTENTS / 目录</span>'+[['timeline','作品档案'],['ga-overview','个人分析'],['ga-evidence','代表作品'],['ga-diagnosis','数据诊断'],['ga-bilibili','B站研究'],['ga-bili-audience','用户画像'],['ga-plan','内容实验'],['xingtu-evidence','星图原图']].map(([id,label],i)=>`<a href="#${id}"><span>${String(i+1).padStart(2,'0')}</span>${label}</a>`).join('')+'<a class="ga-back-top" href="#">返回顶部 ↑</a>';
 const cases=document.querySelectorAll('#ga-evidence .ga-case');if(cases.length){const grid=document.createElement('div');grid.className='ga-case-grid';cases[0].before(grid);cases.forEach(x=>grid.append(x))}
 const scope=document.querySelector('.ga-scope');if(scope){const details=document.createElement('details');details.className='ga-scope-details';const summary=document.createElement('summary');summary.textContent='阅读前：资料范围与统计口径';details.append(summary);scope.before(details);details.append(scope)}
 document.querySelectorAll('#sources tr').forEach(row=>{if(row.textContent.includes('资料更新时间')){row.lastElementChild.textContent='分析与B站：2026-10-16；抖音与星图快照：2026-10-14'}});
 document.querySelector('footer').innerHTML='<span>鞑厨高寒 / 个人账号研究</span><span>独立研究档案 · 非官方主页 · 2026.10.16更新</span>';
 const progress=document.createElement('div');progress.className='ga-reading-progress';progress.setAttribute('aria-hidden','true');document.body.prepend(progress);
 const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
 let motionFrame=0;
 const updateProgress=()=>{motionFrame=0;const extent=document.documentElement.scrollHeight-innerHeight;progress.style.transform='scaleX('+(extent>0?scrollY/extent:0)+')'};
 addEventListener('scroll',()=>{if(!motionFrame)motionFrame=requestAnimationFrame(updateProgress)},{passive:true});updateProgress();
 const revealObserver='IntersectionObserver' in window&&!reduceMotion.matches?new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('ga-in-view');revealObserver.unobserve(e.target)}})},{threshold:.07}):null;
 if(revealObserver)document.querySelectorAll('.ga-grid article,.ga-case,.ga-metrics,.ga-bili-card').forEach(el=>{el.classList.add('ga-reveal');revealObserver.observe(el)});
 const targets=[...nav.querySelectorAll('a[href^="#"]')].filter(a=>a.hash).map(a=>({link:a,node:document.querySelector(a.hash)})).filter(x=>x.node);
 if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>{entries.filter(e=>e.isIntersecting).forEach(e=>{targets.forEach(x=>{if(x.node===e.target)x.link.setAttribute('aria-current','location');else x.link.removeAttribute('aria-current')})})},{rootMargin:'-12% 0px -62% 0px'});targets.forEach(x=>observer.observe(x.node))}
});
