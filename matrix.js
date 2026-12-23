(()=>{
 const releases=window.INTUITION_WORKS.slice().sort((a,b)=>a.record_id.localeCompare(b.record_id));
 const channels=[
  ['AI破局者','B站','breaker','https://space.bilibili.com/270086306','1,399,154','17,543','27,229',[[31,'ChatGPT 订阅全流程'],[20,'Codex 额度用完怎么办？'],[26,'用 Codex 和 HyperFrames 剪视频']]],
  ['AI航海员','B站','navb','https://space.bilibili.com/3494378312042839','211,339','3,278','7,034',[[37,'Gemini 的五种使用方案'],[43,'让 Codex 整理办公文件'],[34,'从注册 X 到订阅 Premium']]],
  ['AI航海员','YouTube','navy','https://www.youtube.com/channel/UCoP3AJXVGpgvzUDH9WcfSEw','145,973','1,085','',[[71,'Codex 用户怎么选 ChatGPT Pro？'],[72,'Gemini 订阅与 Google AI 工具'],[79,'用 Codex 搭建个人网站']]]
 ];
 const ext=(url,txt)=>'<a target="_blank" rel="noopener noreferrer" href="'+url+'">'+txt+' ↗</a>';
 const clip=(i,title)=>ext(releases[i].url,title);
 const entries=i=>releases.filter(x=>x.account===channels[i][0]&&x.platform===channels[i][1]);
 const reduce=()=>matchMedia('(prefers-reduced-motion:reduce)').matches||document.body.classList.contains('paused');
 function switcher(host,change){
  const nav=document.createElement('div');nav.className='streamNav';nav.setAttribute('role','group');nav.setAttribute('aria-label','切换运营账号');host.append(nav);
  channels.forEach(([name,platform],i)=>{
   const b=document.createElement('button');b.innerHTML='<span>'+platform+'</span>'+name;
   nav.append(b);
   b.onclick=()=>{for(const el of nav.children)el.setAttribute('aria-pressed',el===b);change(i)};
   b.onkeydown=e=>{if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();const next=nav.children[(i+(e.key==='ArrowRight'?1:2))%3];next.focus();next.click()}}
  });
  nav.firstChild.click()
 }
 window.matrixCatalog=(host,draw,onSelect)=>{
  const slots=document.createElement('div'),out=document.createElement('div');host.append(slots,out);
  switcher(slots,i=>{out.replaceChildren();draw(entries(i),out);onSelect?.(channels[i][2]);host.closest('#inside').scrollTop=0})
 };
 function drawFlow(canvas){
  const ctx=canvas.getContext('2d');let raf=0,t=0,visible=false,prev=0,offset=0,target=0;
  const parent=canvas.parentElement;
  parent.onpointermove=e=>{const r=parent.getBoundingClientRect();target=(e.clientY-r.top)/r.height-.5};
  parent.onpointerleave=()=>target=0;
  function paint(now){
   raf=0;if(!visible||document.hidden)return;
   const dt=Math.min(48,now-prev);prev=now;
   if(!reduce()){t+=dt*.00045;offset+=(target-offset)*(1-Math.exp(-dt*.006))}
   const w=canvas.width,h=canvas.height;
   ctx.clearRect(0,0,w,h);ctx.save();ctx.scale(w/1000,h/600);
   ctx.globalCompositeOperation='lighter';
   for(let j=0;j<3;j++){
    const phase=t+j*1.93;
    ctx.strokeStyle=['#479aff','#a8dcff','#4bffe4'][j];
    for(let n=0;n<54;n++){
     const f=n/53-.5,dy=f*175;
     ctx.lineWidth=.82;ctx.globalAlpha=.19+.34*Math.pow(Math.cos(f*3.1),4);
     ctx.beginPath();ctx.moveTo(-20,470+dy+30*Math.sin(phase));
     ctx.bezierCurveTo(300,520+dy,390,70+Math.sin(phase)*280+dy*2,610,285+Math.cos(phase)*106+offset*152+dy*.48);
     ctx.bezierCurveTo(820,475+Math.sin(phase+f)*240-dy*3,845,50+dy*2,1050,215+Math.sin(phase+f)*130+dy*1.4);ctx.stroke()
    }
   }
   ctx.restore();if(!reduce())raf=requestAnimationFrame(paint)
  }
  const start=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(paint)};
  const obs=new IntersectionObserver(([e])=>{visible=e.isIntersecting;start()});obs.observe(canvas);
  document.addEventListener('visibilitychange',start);
  return ()=>{obs.disconnect();cancelAnimationFrame(raf);document.removeEventListener('visibilitychange',start)}
 }
 window.paintStreams=drawFlow;
 window.mountMatrix=(host,deep=false)=>{
  const box=document.createElement('article');box.className='wild';
  box.innerHTML=`
   <section class="wildHero"><canvas width="2100" height="1050" aria-hidden="true"></canvas>
   <div><small>新媒体运营　 /　 2026.04 — 2026.10</small>
   <h1>直觉向量</h1>
   <p>AI破局者 · AI航海员　 /　 B站与 YouTube</p>
   <button class="toChannels">看账号与作品　↓</button>${ext('https://bewild.ai/en/','WildAI 业务网站')}</div></section>
   <section class="business"><h2>WildAI</h2>
   <p>我把 ChatGPT、Gemini 订阅和 Codex 额度充值做成实测教程。</p></section>
   <section class="channels"><div class="channelSwitch"></div><div class="channelBody" aria-live="polite"></div></section>
   <section class="cutStudy"><div><small>一条教程，两次发布</small><h2>Claude Pro 订阅实测</h2>
   <p>录屏演示订阅流程，最后对照三种方案。</p>
   <div class="airDates">${clip(33,'04.07　B站 · AI破局者')}${clip(58,'04.08　YouTube · AI航海员')}</div></div>
   <div class="timeline"><img src="assets/edition1218/claude0.jpg" alt="设备与支付条件"><div></div></div></section>
`;
  host.append(box);
  if(!deep)box.querySelector('.airDates').insertAdjacentHTML('beforeend','<a class="readCase" href="intuition.html#portfolio-works" target="_blank" rel="noopener">制作与数据 ↗</a>');
  const slot=box.querySelector('.channelBody');
  switcher(box.querySelector('.channelSwitch'),i=>{
   const [name,platform,photo,url,views,likes,saves,picks]=channels[i];
   slot.innerHTML=`<div class="screenShot"><a target="_blank" rel="noopener" href="${url}"><img alt="${name} · ${platform}主页" src="assets/intuition/${photo}-clean.png"></a>${ext(url,'访问'+platform+'主页')}</div>
    <div><small>项目期账号累计播放</small><strong>${views}</strong>
    <p>点赞　${likes}${saves?'　　 收藏　'+saves:''}</p>
    <div class="picks">${picks.map(([idx,title])=>clip(idx,title)).join('')}</div>
    <details><summary>更多作品</summary></details></div>`;
   const d=slot.querySelector('details');
   for(const item of entries(i).filter(r=>!picks.some(([idx])=>releases[idx]===r))){
    const a=document.createElement('a');a.href=item.url;a.target='_blank';a.rel='noopener';a.textContent=item.title+' ↗';d.append(a)
   }
   if(!reduce()){
    slot.querySelector('img').animate([{transform:'scale(1.05)'},{transform:'none'}],{duration:530,easing:'cubic-bezier(.16,1,.3,1)'});
    slot.lastElementChild.animate([{opacity:.5,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:340,easing:'ease-out'})
   }
  });
  box.querySelector('.toChannels').onclick=()=>{
   box.querySelector('.channels').scrollIntoView({behavior:reduce()?'instant':'smooth'});
   box.querySelector('.streamNav button').focus({preventScroll:true})
  };
  const shot=box.querySelector('.timeline img'),track=box.querySelector('.timeline div');
  const steps=['设备条件','订阅入口','确认状态','方案对照'];
  let selected=0;
  const poster=document.createElement('img');
  poster.src='assets/frames/BV1agDeB3Ego.jpg';poster.alt='Claude 订阅教程封面';poster.className='coverArt';
  shot.after(poster);
  const reveal=()=>{poster.hidden=true};
  shot.onpointerenter=reveal;
  function select(i){
   reveal();if(i===selected)return;
   selected=i;
   [...track.children].forEach((el,n)=>el.setAttribute('aria-pressed',n===i));
   track.style.setProperty('--cut',i);
   shot.src='assets/edition1218/claude'+i+'.jpg';shot.alt=steps[i];
   if(!reduce())shot.animate([{opacity:.6},{opacity:1}],{duration:180,easing:'ease-out'});
  }
  steps.forEach((label,i)=>{
   const b=document.createElement('button');b.textContent=label;track.append(b);
   b.setAttribute('aria-pressed',i===0);b.onclick=()=>select(i);
   b.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();const to=(i+(e.key==='ArrowRight'?1:3))%4;
    select(to);track.children[to].focus({preventScroll:true})
   }
  });
  shot.draggable=false;
  shot.onpointermove=e=>{
   if(reduce()||e.pointerType!=='mouse')return;
   const r=shot.getBoundingClientRect();
   select(Math.max(0,Math.min(3,Math.floor(4*(e.clientX-r.left)/r.width))))
  };
  return drawFlow(box.querySelector('canvas'))
 };
 if(document.querySelector('#matrixPage'))mountMatrix(document.querySelector('#matrixPage'),true)
})();
