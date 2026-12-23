'use strict';
document.addEventListener('DOMContentLoaded',()=>{
 const template=document.getElementById('ga-analysis-template');
 if(!template||document.body.dataset.account!=='gaohan')return;
 const main=document.querySelector('main');if(!main)return;
 main.prepend(template.content.cloneNode(true));
 const side=document.querySelector('.side');
 [['ga-overview','专属账号分析'],['ga-position','定位与受众'],['ga-evidence','代表作品'],['ga-diagnosis','数据诊断'],['ga-bilibili','B站视频分析'],['ga-bili-audience','B站用户画像'],['ga-platforms','双平台分工'],['ga-plan','内容实验'],['ga-review','复盘方法']].reverse().forEach(([id,label])=>{const link=document.createElement('a');link.href='#'+id;link.textContent=label;side.prepend(link)});
 document.getElementById('ga-bili-filter').addEventListener('change',e=>{let count=0;document.querySelectorAll('.ga-bili-card').forEach(card=>{card.hidden=e.target.value!=='all'&&card.dataset.kind!==e.target.value;if(!card.hidden)count++});document.getElementById('ga-bili-count').textContent='显示'+count+'条'});
 const action=document.querySelector('.hero .actions');const link=document.createElement('a');link.className='btn primary';link.href='#ga-overview';link.textContent='阅读高寒专属分析 ↗';action.prepend(link);
 document.querySelector('.hero .note').textContent='抖音＋B站专属分析 · 2026.10.16更新';
});
