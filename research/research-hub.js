(()=>{
'use strict';
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const entries=[...document.querySelectorAll('.archive-entry')];
const jumps=[...document.querySelectorAll('.archive-jumps a')];
const image=document.querySelector('#archive-preview');
const caption=document.querySelector('#preview-caption');
let active='';
function activate(entry){
 if(!entry||active===entry.id)return;
 active=entry.id;
 image.src=entry.dataset.preview;
 image.alt=entry.dataset.previewAlt;
 caption.textContent=entry.dataset.caption;
 jumps.forEach(link=>{
  if(link.hash==='#'+active)link.setAttribute('aria-current','location');
  else link.removeAttribute('aria-current');
 });
}
if('IntersectionObserver' in window){
 const reveal=new IntersectionObserver(items=>items.forEach(item=>{
  if(item.isIntersecting){item.target.classList.remove('is-before');reveal.unobserve(item.target)}
 }),{threshold:.12});
 if(!reduced.matches){document.documentElement.classList.add('hub-motion');entries.forEach(entry=>{if(entry.getBoundingClientRect().top>innerHeight){entry.classList.add('is-before');reveal.observe(entry)}})}
 const index=new IntersectionObserver(items=>{
  const visible=items.filter(item=>item.isIntersecting).sort((a,b)=>b.intersectionRatio-a.intersectionRatio);
  if(visible[0])activate(visible[0].target);
 },{rootMargin:'-18% 0px -40% 0px',threshold:[0,.15,.4]});
 entries.forEach(entry=>index.observe(entry));
}
jumps.forEach(link=>link.addEventListener('click',()=>activate(document.querySelector(link.hash))));
entries.forEach(entry=>entry.addEventListener('focusin',()=>activate(entry)));
reduced.addEventListener('change',()=>{
 if(reduced.matches){document.documentElement.classList.remove('hub-motion');entries.forEach(entry=>entry.classList.remove('is-before'))}
});
})();
