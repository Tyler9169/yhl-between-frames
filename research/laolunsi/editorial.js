/* Page-only editorial layout. All research, filtering, CSV and dialog data remain in app.js. */
(() => {
  'use strict';
  function enhance() {
    if (document.body.dataset.account !== 'laolunsi') return;
    const hero = document.querySelector('.hero');
    const payload = document.getElementById('study-data');
    if (!hero || !payload) return;
    const account = JSON.parse(payload.textContent).accounts.find(item => item.slug === 'laolunsi');
    if (!account) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const copy = hero.firstElementChild;
    copy.classList.add('ll-hero-copy');
    [...copy.children].forEach((el, index) => el.style.setProperty('--ll-order', index));
    const snapshot = hero.querySelector('.profile-card');
    if (snapshot) hero.after(snapshot);
    const featured = account.works.find(work => work.key === '7670470887715392177') || account.works[0];
    if (featured && featured.cover) {
      const figure = document.createElement('figure');
      figure.className = 'll-hero-art';
      const link = document.createElement('a');
      link.className = 'll-image-link'; link.href = featured.url;
      link.target = '_blank'; link.rel = 'noopener';
      link.setAttribute('aria-label', `打开原作品：${featured.title}`);
      const img = document.createElement('img');
      img.src = featured.cover; img.alt = `劳伦斯原作品封面：${featured.title}`;
      img.width = 323; img.height = 430; img.fetchPriority = 'high';
      link.append(img);
      const side = document.createElement('span');
      side.className = 'll-image-side'; side.textContent = 'THE GROOMING EDIT / ORIGINAL COVER'; side.setAttribute('aria-hidden', 'true');
      const caption = document.createElement('figcaption');
      const title = document.createElement('span'); title.textContent = '长发日常打理 · 原作品封面';
      const date = document.createElement('span'); date.textContent = featured.published_at.slice(0, 10);
      caption.append(title, date); figure.append(link, side, caption); hero.append(figure);
    }
    const ribbon = document.createElement('div');
    ribbon.className = 'll-ribbon'; ribbon.setAttribute('aria-hidden', 'true');
    ribbon.innerHTML = '<div class="ll-ribbon-track"><span>The Grooming Edit</span><i>造型 / 日常 / 审美</i><span>Style in Detail</span><i>2025 — 2026</i><span>The Grooming Edit</span><i>造型 / 日常 / 审美</i></div>';
    hero.after(ribbon);
    const progress = document.createElement('div');
    progress.className = 'll-progress'; progress.setAttribute('aria-hidden', 'true');
    document.body.prepend(progress);
    const skip = document.createElement('a'); skip.className = 'll-skip'; skip.href = '#timeline'; skip.textContent = '跳转到作品时间线'; document.body.prepend(skip);
    const labels = {
      timeline:'01 / THE WORKS', performance:'02 / PERFORMANCE', account:'03 / PROFILE',
      business:'04 / COMMERCIAL', 'xingtu-evidence':'05 / SOURCE ARCHIVE', ledger:'06 / WORK INDEX', sources:'07 / RESEARCH NOTES'
    };
    const sections = [...document.querySelectorAll('main > section')];
    sections.forEach(section => { section.dataset.chapter = labels[section.id] || ''; });
    const nav = document.querySelector('.side');
    if (nav) {
      const archiveLink = nav.querySelector('[href="#xingtu-evidence"]');
      const businessLink = nav.querySelector('[href="#business"]');
      if (archiveLink && businessLink) businessLink.after(archiveLink);
      const navLabels = { timeline:'01　作品时间线', performance:'02　作品表现', account:'03　账号资料', business:'04　商业与传播', 'xingtu-evidence':'05　星图原图档案', ledger:'06　作品台账', sources:'07　来源与范围' };
      nav.querySelectorAll('a').forEach(link => { const id = link.hash.slice(1); if (navLabels[id]) link.textContent = navLabels[id]; });
    }
    document.getElementById('count')?.setAttribute('aria-live', 'polite');
    document.querySelectorAll('.bar').forEach((bar, index) => bar.style.setProperty('--bar-index', index));
    let revealObserver;
    const revealItems = [...document.querySelectorAll('main > section > h2, main > section > .section-head, .stats, .xt-callout, .profile-card')];
    function setMotion() {
      const enabled = !reduced.matches && 'IntersectionObserver' in window;
      document.body.classList.toggle('ll-motion', enabled);
      if (!enabled) {
        revealObserver?.disconnect();
        revealItems.forEach(el => el.classList.add('is-visible'));
        return;
      }
      revealObserver?.disconnect();
      revealObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) { entry.target.classList.add('is-visible'); revealObserver.unobserve(entry.target); }
        });
      }, { threshold:.08, rootMargin:'0px 0px -30px 0px' });
      revealItems.forEach(el => { el.classList.add('ll-reveal'); revealObserver.observe(el); });
    }
    setMotion();
    reduced.addEventListener?.('change', setMotion);
    if ('IntersectionObserver' in window) {
      const chart = document.querySelector('.bar-chart');
      if (chart) {
        const chartObserver = new IntersectionObserver(entries => {
          if (entries.some(entry => entry.isIntersecting)) { chart.classList.add('ll-chart-visible'); chartObserver.disconnect(); }
        }, { threshold:.2 });
        chartObserver.observe(chart);
      }
    }
    let scheduled = false;
    const navLinks = nav ? [...nav.querySelectorAll('a')] : [];
    function onFrame() {
      scheduled = false;
      const y = window.scrollY;
      const height = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      progress.style.transform = `scaleX(${Math.min(1, Math.max(0, y / height))})`;
      if (!reduced.matches && y < 1800) ribbon.style.setProperty('--ribbon-offset', `${-30 - y * .13}px`);
      const boundary = window.innerWidth <= 850 ? 195 : 145;
      const active = [...sections].reverse().find(section => section.getBoundingClientRect().top <= boundary) || sections[0];
      navLinks.forEach(link => {
        const current = active && link.hash === `#${active.id}`;
        link.classList.toggle('is-active', !!current);
        if (current) link.setAttribute('aria-current', 'location'); else link.removeAttribute('aria-current');
      });
    }
    function schedule() { if (!scheduled) { scheduled = true; requestAnimationFrame(onFrame); } }
    window.addEventListener('scroll', schedule, { passive:true });
    window.addEventListener('resize', schedule, { passive:true });
    document.querySelectorAll('.xt-group').forEach(group => group.addEventListener('toggle', schedule));
    ['prev-film', 'next-film'].forEach((id, index) => {
      const button = document.getElementById(id);
      if (button) button.onclick = () => {
        const track = document.querySelector('.film-track');
        track?.scrollBy({ left:(index ? 1 : -1) * Math.max(260, track.clientWidth * .8), behavior:reduced.matches ? 'auto' : 'smooth' });
      };
    });
    schedule();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', enhance, { once:true });
  else enhance();
})();
