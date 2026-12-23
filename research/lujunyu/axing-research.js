(()=>{'use strict';
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const reveal=[...document.querySelectorAll('.hero-copy,.hero-gallery,.section-head,.analysis-case,.liked-card')];
let observer;
function setupReveal(){
  observer?.disconnect();
  if(reduced.matches||!('IntersectionObserver' in window)){
    document.documentElement.classList.remove('motion-ready');
    reveal.forEach(el=>el.classList.add('is-visible'));return;
  }
  observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target)}}),{rootMargin:'0px 0px -24px 0px',threshold:.08});
  reveal.forEach(el=>{el.classList.add('axing-reveal');if(el.getBoundingClientRect().top<innerHeight)el.classList.add('is-visible');else observer.observe(el)});
  document.documentElement.classList.add('motion-ready');
}
setupReveal();reduced.addEventListener('change',setupReveal);
// Native dialogs retain Escape, focus trapping and scroll locking from the study.
const evidenceDialog=document.querySelector('#xt-dialog');let evidenceTrigger;
document.querySelectorAll('.xt-open').forEach(button=>button.addEventListener('click',()=>{evidenceTrigger=button}));
evidenceDialog?.addEventListener('close',()=>evidenceTrigger?.focus({preventScroll:true}));
evidenceDialog?.addEventListener('click',e=>{if(e.target!==evidenceDialog)return;const r=evidenceDialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)evidenceDialog.close()});
// A reading index remains usable when the viewport is narrow.
document.querySelectorAll('.outline-link').forEach(link=>link.addEventListener('click',()=>{const target=document.getElementById(link.hash.slice(1));if(target){target.querySelectorAll('.axing-reveal').forEach(el=>el.classList.add('is-visible'))}}));
// Long source tables can be read and scrolled without a pointing device.
document.querySelectorAll('.table-scroll,.xt-table-wrap').forEach(table=>{
  table.tabIndex=0;table.setAttribute('role','region');
  const title=table.closest('section')?.querySelector('h2')?.textContent||'研究资料';
  table.setAttribute('aria-label',title+' 数据表 可横向滚动');
});
const motionButton=document.querySelector('#motion-toggle');
motionButton?.addEventListener('click',()=>{
  const paused=document.body.classList.toggle('pause-motion');
  motionButton.setAttribute('aria-pressed',String(paused));
  motionButton.textContent=paused?'开启动效':'暂停动效';
});
})();
