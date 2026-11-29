(() => {
  const root = document.documentElement;

  // theme toggle (remembers choice; defaults to OS preference)
  const btn = document.getElementById('theme-btn');
  const sun = btn.querySelector('.sun'), moon = btn.querySelector('.moon');
  const sync = () => {
    const dark = root.dataset.theme === 'dark';
    sun.toggleAttribute("hidden", !dark); moon.toggleAttribute("hidden", dark);
    btn.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
  };
  btn.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {}
    sync();
  });
  sync();

  // highlight the nav link of the section in view
  const links = [...document.querySelectorAll('.nav-links a')];
  const byId = new Map(links.map(a => [a.getAttribute('href').slice(1), a]));
  const spy = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      links.forEach(a => a.classList.remove('current'));
      const a = byId.get(e.target.id);
      if (a) a.classList.add('current');
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  byId.forEach((_, id) => { const s = document.getElementById(id); if (s) spy.observe(s); });

  // fade-in on scroll
  const rev = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rev.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.reveal').forEach(el => rev.observe(el));

  // click-to-enlarge figures
  const lb = document.getElementById('lightbox');
  const lbImg = lb.querySelector('img');
  document.querySelectorAll('img.zoomable').forEach(img => {
    img.addEventListener('click', () => { lbImg.src = img.dataset.full || img.src; lbImg.alt = img.alt; lb.classList.add('open'); });
  });
  const close = () => lb.classList.remove('open');
  lb.addEventListener('click', close);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });

  // copy BibTeX
  const copy = document.getElementById('copy-bib');
  copy.addEventListener('click', async () => {
    const text = document.getElementById('bibtex').innerText;
    try { await navigator.clipboard.writeText(text); copy.textContent = 'Copied!'; }
    catch (e) { copy.textContent = 'Select & copy'; }
    setTimeout(() => (copy.textContent = 'Copy'), 1600);
  });
})();

// Teaser video: autoplay (muted) while on screen, custom play / seek controls.
(() => {
  const box = document.getElementById('teaser');
  if (!box) return;
  const v = box.querySelector('video'), btn = box.querySelector('.vp-btn'), seek = box.querySelector('.vp-seek'), time = box.querySelector('.vp-time');
  const iPlay = btn.querySelector('.i-play'), iPause = btn.querySelector('.i-pause');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let userPaused = reduce;
  const fmtT = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const sync = () => {
    const p = v.paused;
    iPlay.toggleAttribute('hidden', !p); iPause.toggleAttribute('hidden', p);
    btn.setAttribute('aria-label', p ? 'Play' : 'Pause');
    box.classList.toggle('paused', p);
  };
  v.addEventListener('play', sync); v.addEventListener('pause', sync);
  v.addEventListener('timeupdate', () => {
    if (v.duration) seek.value = Math.round(v.currentTime / v.duration * 1000);
    time.textContent = fmtT(v.currentTime);
  });
  seek.addEventListener('input', () => { if (v.duration) v.currentTime = seek.value / 1000 * v.duration; });
  btn.addEventListener('click', () => { if (v.paused) { userPaused = false; v.play(); } else { userPaused = true; v.pause(); } });
  v.addEventListener('click', () => btn.click());
  new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting && !userPaused) v.play().catch(() => {});
    else if (!e.isIntersecting) v.pause();
  }), { threshold: 0.35 }).observe(box);
  sync();
})();

// Explainer clips: load lazily, play only while on screen, click to pause/resume.
(() => {
  const vids = [...document.querySelectorAll('.clip video[data-src]')];
  if (!vids.length) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const io = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.isIntersecting) {
      if (!v.src) v.src = v.dataset.src;
      if (!reduce && !v.dataset.userPaused) v.play().catch(() => {});
    } else v.pause();
  }), { threshold: 0.4 });
  vids.forEach(v => {
    io.observe(v);
    v.addEventListener('click', () => {
      if (v.paused) { delete v.dataset.userPaused; v.play(); } else { v.dataset.userPaused = '1'; v.pause(); }
    });
  });
})();
