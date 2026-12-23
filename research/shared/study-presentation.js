/* Presentation and navigation only: datasets stay with each original archive. */
(() => {
  'use strict';
  const run = () => {
    const id = document.body.dataset.account;
    if (!['xingyuan', 'laolunsi', 'gaohan'].includes(id)) return;
    if (document.body.dataset.studyPresentation === 'ready') return;
    document.body.dataset.studyPresentation = 'ready';
    const accounts = [['xingyuan', '行缘大姑婆'], ['laolunsi', '劳伦斯'], ['gaohan', '鞑厨高寒'], ['lujunyu', '卢俊宇']];
    const oldHeader = document.querySelector('header');
    const header = oldHeader || document.createElement('header');
    const motionControl = oldHeader?.querySelector('.motion-control');
    const progress = oldHeader?.querySelector('.travel-progress');
    header.className = 'study-site-header';
    header.innerHTML = `<div class="study-topbar"><a class="study-brand" href="../index.html" aria-label="叶昊霖的账号研究档案"><strong>YHL</strong><span>账号研究<br>CREATOR STUDIES</span></a><nav class="study-tabs" aria-label="四个账号研究">${accounts.map(([slug, name]) => `<a href="../${slug}/index.html"${slug === id ? ' aria-current="page"' : ''}>${name}</a>`).join('')}</nav><a class="study-back" href="../../portfolio.html#projects">返回作品集 <span aria-hidden="true">↗</span></a></div>`;
    if (!oldHeader) document.body.prepend(header);
    if (motionControl) header.firstElementChild.append(motionControl);
    if (progress) header.append(progress);
    if (!document.querySelector('.study-skip')) {
      const skip = document.createElement('a');
      skip.className = 'study-skip'; skip.href = '#timeline'; skip.textContent = '跳到作品与筛选';
      document.body.prepend(skip);
    }
    const measureHeader = () => document.documentElement.style.setProperty('--study-header', `${Math.ceil(header.getBoundingClientRect().height)}px`);
    measureHeader();
    if ('ResizeObserver' in window) new ResizeObserver(measureHeader).observe(header);
    else addEventListener('resize', measureHeader, {passive:true});

    const footer = document.querySelector('footer');
    if (footer) {
      const links = document.createElement('div');
      links.className = 'study-footer-links';
      links.innerHTML = `<p class="study-credit">研究整理 / 阿星　·　原作品归各位创作者所有<br>作品数据、原始来源与核验边界保留于本页研究档案</p><a href="../../portfolio.html#projects">返回叶昊霖作品集 ↗</a><a href="../index.html">全部账号研究 ↗</a>${accounts.filter(([slug]) => slug !== id).map(([slug,name]) => `<a href="../${slug}/index.html">${name} ↗</a>`).join('')}`;
      footer.append(links);
    }
    document.querySelectorAll('a[href]').forEach(link => {
      const href = link.getAttribute('href');
      const replacements = {
        'https://creator-studies-20261014.yefengtage614.chatgpt.site/': '../index.html',
        'https://gaohan-personal-study-20261017.yefengtage614.chatgpt.site/': '../gaohan/index.html',
        'https://lujunyu-account-study-20261014.yefengtage614.chatgpt.site/': '../lujunyu/index.html'
      };
      if (replacements[href]) link.setAttribute('href', replacements[href]);
    });
    document.querySelectorAll('.table-wrap,.xt-table-wrap').forEach((wrap, index) => {
      wrap.tabIndex = 0;
      wrap.setAttribute('role', 'region');
      if (!wrap.hasAttribute('aria-label')) wrap.setAttribute('aria-label', `研究资料表格 ${index + 1}，可左右滚动`);
    });
    document.getElementById('count')?.setAttribute('aria-live', 'polite');
    const toolbar = document.querySelector('.toolbar');
    if (toolbar && !toolbar.querySelector('.study-reset')) {
      const reset = document.createElement('button');
      reset.type = 'button'; reset.className = 'study-reset'; reset.textContent = '重置筛选';
      reset.addEventListener('click', () => {
        ['year','type','search'].forEach(key => { const field = document.getElementById(key); if (field) field.value = ''; });
        const sort = document.getElementById('sort'); if (sort) sort.value = 'asc';
        document.getElementById('year')?.dispatchEvent(new Event('change', {bubbles:true}));
        document.getElementById('search')?.focus({preventScroll:true});
      });
      toolbar.append(reset);
    }
    // Native dialogs retain focus containment and Escape. Restore the actual opener.
    document.querySelectorAll('dialog').forEach(dialog => {
      let opener;
      const originalShow = dialog.showModal.bind(dialog);
      dialog.showModal = function () {
        opener = document.activeElement;
        originalShow();
      };
      dialog.addEventListener('close', () => {
        if (opener?.isConnected && typeof opener.focus === 'function') opener.focus({preventScroll:true});
      });
    });
  };
  // Deferred scripts execute while readyState is "interactive", before the
  // original page's DOMContentLoaded decorators. Wait for those decorators:
  // Xingyuan still needs .brand/.top and Gaohan removes the old header there.
  if (document.readyState === 'complete') run();
  else document.addEventListener('DOMContentLoaded', run, {once:true});
})();
