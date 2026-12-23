'use strict';
(() => {
  document.documentElement.classList.remove('no-js');
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // ── Navigation ──
  const nav = $('#nav'), toggle = $('#navToggle'), links = $('#navLinks');
  const onScroll = () => nav && nav.classList.toggle('is-solid', window.scrollY > 40 || !$('.hero'));
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  if (toggle) {
    const setOpen = (open) => { links.classList.toggle('is-open', open); toggle.setAttribute('aria-expanded', String(open)); document.documentElement.classList.toggle('menu-open', open); };
    toggle.addEventListener('click', () => setOpen(!links.classList.contains('is-open')));
    links.addEventListener('click', (e) => e.target.closest('a') && setOpen(false));
    document.addEventListener('keydown', (e) => e.key === 'Escape' && setOpen(false));
  }
  const year = $('#year'); if (year) year.textContent = new Date().getFullYear();

  // ── Einblenden beim Scrollen ──
  const io = 'IntersectionObserver' in window ? new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }) : null;
  $$('.reveal').forEach((el, i) => {
    if (!io) return el.classList.add('is-in');
    el.style.transitionDelay = `${(i % 4) * 70}ms`;
    io.observe(el);
  });

  // ── Mach-1-Geschichte ──
  const steps = $$('#storySteps button');
  if (steps.length) {
    const img = $('#storyImg'), name = $('#storyName'), text = $('#storyText'), count = $('#storyStep');
    let current = 0, timer = null;
    const show = (i) => {
      current = i;
      const b = steps[i];
      steps.forEach((s) => s.classList.toggle('is-on', s === b));
      img.classList.add('is-swapping');
      const next = new Image();
      next.onload = next.onerror = () => {
        img.src = next.src; img.alt = `Mustang Mach 1 — ${b.dataset.name}`;
        name.textContent = b.dataset.name; text.textContent = b.dataset.text;
        count.textContent = `0${i + 1} / 0${steps.length}`;
        img.classList.remove('is-swapping');
      };
      next.src = `img/p${b.dataset.img}-${window.innerWidth <= 720 ? 's' : 'l'}.webp`;
      const bar = b.closest('ol'); // nur die Leiste seitlich bewegen, nie die ganze Seite
      if (bar.scrollWidth > bar.clientWidth) bar.scrollTo({ left: b.parentElement.offsetLeft - (bar.clientWidth - b.offsetWidth) / 2, behavior: 'smooth' });
    };
    const stop = () => { clearInterval(timer); timer = null; };
    steps.forEach((b, i) => b.addEventListener('click', () => { stop(); show(i); }));
    const stage = $('.story-stage');
    if (io && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      new IntersectionObserver(([e]) => {
        if (e.isIntersecting && !timer) timer = setInterval(() => show((current + 1) % steps.length), 4200);
        else if (!e.isIntersecting) stop();
      }, { threshold: 0.5 }).observe(stage);
      stage.addEventListener('pointerenter', stop);
    }
  }

  // ── Galerie: Filter und Lightbox ──
  const gallery = $('#gallery');
  if (gallery) {
    const shots = $$('.shot', gallery);
    const visible = () => shots.filter((s) => !s.hidden);
    const apply = (filter) => shots.forEach((s) => {
      s.hidden = filter === 'all' ? s.hasAttribute('data-more') : s.dataset.cat !== filter;
    });
    $$('.chip').forEach((c) => c.addEventListener('click', () => {
      $$('.chip').forEach((x) => x.classList.toggle('is-on', x === c));
      apply(c.dataset.filter);
    }));

    const lb = $('#lightbox'), lbImg = $('#lbImg'), lbCap = $('#lbCap');
    let list = [], at = 0;
    const open = (i) => {
      at = (i + list.length) % list.length;
      const cap = $('span', list[at]).textContent;
      lbImg.src = list[at].dataset.full; lbImg.alt = cap; lbCap.textContent = `${cap} · ${at + 1} / ${list.length}`;
      if (!lb.open) lb.showModal();
    };
    gallery.addEventListener('click', (e) => {
      const b = e.target.closest('.shot'); if (!b) return;
      list = visible(); open(list.indexOf(b));
    });
    $('#lbClose').addEventListener('click', () => lb.close());
    $('#lbPrev').addEventListener('click', () => open(at - 1));
    $('#lbNext').addEventListener('click', () => open(at + 1));
    lb.addEventListener('click', (e) => e.target === lb && lb.close());
    // Wischen auf Touch-Geräten
    let x0 = null;
    lb.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', (e) => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 50) open(at + (dx < 0 ? 1 : -1));
    }, { passive: true });
    lb.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') open(at - 1); if (e.key === 'ArrowRight') open(at + 1); });
  }

  const fab = $('.call-fab');
  if (fab && io) {
    const seen = new Set();
    const fo = new IntersectionObserver((es) => {
      es.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)));
      fab.classList.toggle('is-away', seen.size > 0);
    }, { threshold: 0.05 });
    [$('.hero-cta'), $('#contact'), $('.footer')].forEach((el) => el && fo.observe(el));
  }

  // ── Anfrage: bereitet eine E-Mail im Programm des Besuchers vor, es wird nichts an die Website gesendet ──
  const form = $('#quoteForm');
  if (form) {
    const status = $('#quoteStatus');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      const lines = $$('.field', form).map((f) => {
        const input = $('input, select, textarea', f);
        return input.value.trim() ? `${$('span', f).textContent}: ${input.value.trim()}` : null;
      }).filter(Boolean);
      const subject = `${form.dataset.subject}: ${form.elements.car.value.trim()}`;
      window.location.href = `mailto:sabaoldtimers@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`;
      status.textContent = form.dataset.ok; status.className = 'form-status ok';
    });
  }
})();
