(() => {
  const accounts = [...document.querySelectorAll('.account')];
  const dialog = document.createElement('dialog');
  dialog.className = 'detail-dialog t-modal';
  dialog.setAttribute('aria-labelledby', 'detail-title');
  dialog.innerHTML = '<button class="modal-close" type="button" aria-label="关闭详情">关闭 ×</button><div class="detail-content"></div>';
  document.body.append(dialog);
  const content = dialog.querySelector('.detail-content');
  let trigger, timer;
  function open(account, button) {
    clearTimeout(timer);
    trigger = button;
    content.replaceChildren(account.querySelector('.account-body').cloneNode(true));
    content.querySelector('h3').id = 'detail-title';
    dialog.classList.remove('is-closing');
    dialog.showModal();
    document.body.classList.add('modal-active');
    void dialog.offsetWidth;
    dialog.classList.add('is-open');
    dialog.scrollTop = 0;
    dialog.querySelector('.modal-close').focus();
  }
  function close() {
    if (!dialog.open || dialog.classList.contains('is-closing')) return;
    dialog.classList.remove('is-open');
    dialog.classList.add('is-closing');
    const ms = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--modal-close-dur')) || 150;
    timer = setTimeout(() => {
      dialog.close();
      dialog.classList.remove('is-closing');
      document.body.classList.remove('modal-active');
      trigger?.focus({preventScroll:true});
    }, ms);
  }
  dialog.querySelector('.modal-close').addEventListener('click', close);
  dialog.addEventListener('cancel', e => { e.preventDefault(); close(); });
  dialog.addEventListener('click', e => { if(e.target === dialog) { const r=dialog.getBoundingClientRect(); if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) close(); } });
  accounts.forEach(account => {
    const body = account.querySelector('.account-body');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'account-card';
    button.setAttribute('aria-haspopup', 'dialog');
    button.setAttribute('aria-label', `查看${body.querySelector('h3').textContent}的对标详情`);
    button.innerHTML = `<span class="card-top"><span class="card-rank">${account.querySelector('.rank').textContent}</span>${body.querySelector('.star')?.outerHTML || '<span class="card-more">查看详情 ↗</span>'}</span><span class="card-name"></span><span class="card-meta"></span><span class="card-summary"></span>`;
    button.querySelector('.card-name').textContent = body.querySelector('h3').textContent;
    button.querySelector('.card-meta').textContent = body.querySelector('.meta').textContent;
    button.querySelector('.card-summary').textContent = body.querySelector('dd').textContent;
    button.addEventListener('click', () => open(account, button));
    account.append(button);
  });
  ['domestic','international'].forEach(id => {
    const section = document.getElementById(id);
    const grid = document.createElement('div'); grid.className = 'accounts-grid';
    section.querySelectorAll('.account').forEach(a => grid.append(a));
    section.append(grid);
  });
  document.querySelectorAll('.priority-grid a').forEach(link => link.addEventListener('click', e => {
    const account = document.querySelector(link.getAttribute('href'));
    if(account) { e.preventDefault(); open(account, account.querySelector('.account-card')); }
  }));
  document.querySelectorAll('.method').forEach(section => {
    const details=document.createElement('details'); details.className='method method-fold';
    const summary=document.createElement('summary'); summary.textContent=section.querySelector('h2').textContent+' · 展开';
    details.append(summary); [...section.children].filter(el=>el.tagName!=='H2').forEach(el=>details.append(el)); section.replaceWith(details);
  });
  const filters = document.createElement('section');
  filters.className = 'account-filters';
  filters.setAttribute('aria-label', '搜索和筛选博主');
  filters.innerHTML = `<div class="search-row"><label class="search-label" for="account-search">搜索博主</label><input id="account-search" type="search" placeholder="输入账号名、料理方向或学习关键词" autocomplete="off"><button type="button" class="filter-reset">清空筛选</button></div><div class="filter-row"><fieldset><legend>账号分档</legend><label><input type="radio" name="account-tier" value="" checked><span>全部</span></label><label><input type="radio" name="account-tier" value="头部"><span>头部</span></label><label><input type="radio" name="account-tier" value="中部"><span>中部</span></label><label><input type="radio" name="account-tier" value="黑马"><span>黑马</span></label></fieldset><label class="priority-filter"><input id="priority-only" type="checkbox">只看最值得对标的账号（12个）</label></div><p class="filter-status" role="status" aria-live="polite" aria-atomic="true"></p>`;
  document.querySelector('.jump').after(filters);
  const search = filters.querySelector('input[type="search"]');
  const priorityOnly = filters.querySelector('#priority-only');
  const indexed = accounts.map(account => ({
    account,
    tier: account.querySelector('.meta').textContent.match(/原分档\s*(头部|中部|黑马)/)?.[1] || '',
    priority: !!account.querySelector('.account-body .star'),
    text: account.querySelector('.account-body').textContent.normalize('NFKC').toLocaleLowerCase()
  }));
  const empty = document.createElement('p');
  empty.className = 'filter-empty'; empty.textContent = '没有找到匹配的博主，试试其他关键词或清空筛选。';
  document.getElementById('domestic').before(empty);
  function applyFilters() {
    const words = search.value.normalize('NFKC').trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
    const tier = filters.querySelector('input[name="account-tier"]:checked').value;
    const counts = { domestic: 0, international: 0 };
    indexed.forEach(item => {
      const show = (!tier || item.tier === tier) && (!priorityOnly.checked || item.priority) && words.every(word => item.text.includes(word));
      item.account.hidden = !show;
      if (show) counts[item.account.dataset.region]++;
    });
    Object.entries(counts).forEach(([region,count]) => {
      const section = document.getElementById(region);
      section.hidden = count === 0;
      section.querySelector('.section-head h2 span').textContent = `${count} / ${region === 'domestic' ? 45 : 30}个`;
    });
    const total = counts.domestic + counts.international;
    filters.querySelector('.filter-status').textContent = `找到 ${total} / 75 个账号 · 国内／华语 ${counts.domestic} 个 · 国外 ${counts.international} 个 · 保留原相似度排名`;
    empty.hidden = total !== 0;
    document.getElementById('priority').hidden = !!(words.length || tier || priorityOnly.checked);
  }
  document.querySelector('.jump a[href="#priority"]').addEventListener('click', e => {
    e.preventDefault();
    search.value = ''; priorityOnly.checked = true;
    filters.querySelector('input[name="account-tier"][value=""]').checked = true;
    applyFilters(); filters.scrollIntoView({block:'start'});
  });
  search.addEventListener('input', applyFilters);
  filters.addEventListener('change', applyFilters);
  filters.querySelector('.filter-reset').addEventListener('click', () => {
    search.value = ''; priorityOnly.checked = false;
    filters.querySelector('input[name="account-tier"][value=""]').checked = true;
    applyFilters(); search.focus();
  });
  applyFilters();
  document.documentElement.classList.add('compact-ready');
})();
