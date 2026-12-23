document.addEventListener('DOMContentLoaded',()=>{
  'use strict';
  const archive=document.getElementById('xingtu-evidence');
  const business=document.getElementById('business');
  if(business&&archive)business.after(archive);
  const dialog=document.getElementById('xt-dialog');
  const images=[...document.querySelectorAll('.xt-open')];
  const previous=document.getElementById('xt-prev');
  const next=document.getElementById('xt-next');
  let current=0;
  function show(index){
    current=Math.max(0,Math.min(images.length-1,index));
    const item=images[current];
    const image=document.getElementById('xt-large');
    image.src=item.dataset.src;image.alt=item.dataset.caption;
    document.getElementById('xt-caption').textContent=item.dataset.caption;
    document.getElementById('xt-original').href=item.dataset.src;
    document.getElementById('xt-position').textContent=`${current+1} / ${images.length}`;
    previous.disabled=current===0;next.disabled=current===images.length-1;
    if(!dialog.open)dialog.showModal();
    dialog.scrollTop=0;
    document.getElementById('xt-close').focus({preventScroll:true});
  }
  images.forEach((button,index)=>button.addEventListener('click',()=>show(index)));
  document.getElementById('xt-close').onclick=()=>dialog.close();
  previous.onclick=()=>show(current-1);next.onclick=()=>show(current+1);
  dialog.addEventListener('keydown',event=>{
    if(event.altKey||event.ctrlKey||event.metaKey||/INPUT|TEXTAREA|SELECT/.test(event.target.tagName))return;
    if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
      event.preventDefault();const target=current+(event.key==='ArrowLeft'?-1:1);
      if(target>=0&&target<images.length)show(target);
    }
  });
  document.getElementById('xt-expand').onclick=()=>document.querySelectorAll('.xt-group').forEach(group=>group.open=true);
  document.getElementById('xt-collapse').onclick=()=>document.querySelectorAll('.xt-group').forEach(group=>group.open=false);
});
