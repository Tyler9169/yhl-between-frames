(()=>{'use strict';
const search=document.querySelector('#ledger-search'),filter=document.querySelector('#ledger-filter'),rows=[...document.querySelectorAll('#ledger tr')].slice(1),count=document.querySelector('#ledger-count'),empty=document.querySelector('#ledger-empty');
function update(){const term=search.value.trim().toLocaleLowerCase();let visible=0;rows.forEach(row=>{const category=row.cells[4]?.textContent.trim()||'';row.hidden=!row.textContent.toLocaleLowerCase().includes(term)||(filter.value&&category!==filter.value);if(!row.hidden)visible++;});count.textContent=`显示 ${visible} / ${rows.length} 条`;empty.hidden=visible!==0;}
search.addEventListener('input',update);filter.addEventListener('change',update);update();
})();
