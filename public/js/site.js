'use strict';
(() => {
  document.documentElement.classList.remove('no-js');
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // ── Navigation ──
  const root = document.documentElement;
  const nav = $('#nav'), toggle = $('#navToggle'), links = $('#navLinks');
  const mobile = window.matchMedia('(max-width: 860px)');
  const onScroll = () => nav && nav.classList.toggle('is-solid', window.scrollY > 40 || !$('.hero'));
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  if (toggle && links) {
    const isOpen = () => root.classList.contains('menu-open');
    const setOpen = (open, focus = true) => {
      if (open === isOpen()) return;
      root.classList.toggle('menu-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? toggle.dataset.close : toggle.dataset.open);
      if (open) links.scrollTop = 0;
      if (focus) (open ? $('a', links) : toggle).focus({ preventScroll: true });
    };
    toggle.addEventListener('click', () => setOpen(!isOpen()));
    // Ein Tipp auf einen Menüpunkt schließt das Menü; der Sprung zum Abschnitt folgt danach
    links.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false, false); });
    document.addEventListener('keydown', (e) => {
      if (!isOpen()) return;
      if (e.key === 'Escape') return setOpen(false);
      if (e.key !== 'Tab') return;
      // Tastaturfokus bleibt im geöffneten Menü
      const items = [...$$('.nav-tools a, .nav-tools button', nav), ...$$('a', links)];
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    // Beim Wechsel auf breite Ansicht oder bei „Zurück“ nie ein offenes Menü stehen lassen
    mobile.addEventListener('change', () => setOpen(false, false));
    window.addEventListener('pageshow', () => setOpen(false, false));
  }

  // Aktuellen Abschnitt im Menü markieren
  const navTargets = links ? $$('a[href^="#"], a[data-spy]', links).map((a) => [a, $(a.dataset.spy || a.getAttribute('href'))]).filter(([, el]) => el) : [];
  if (navTargets.length && 'IntersectionObserver' in window) {
    const spy = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        navTargets.forEach(([a, el]) => (el === e.target ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
      }
    }, { rootMargin: '-45% 0px -50% 0px' });
    navTargets.forEach(([, el]) => spy.observe(el));
  }

  // Sprachwechsel: an derselben Stelle der Seite bleiben
  $$('.lang a').forEach((a) => a.addEventListener('click', () => {
    const mid = window.innerHeight / 2;
    const here = $$('main section[id]').filter((el) => el.getBoundingClientRect().top <= mid).pop();
    if (here && window.scrollY > 200) a.href = `${a.getAttribute('href').split('#')[0]}#${here.id}`;
  }));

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

  // ── Projektliste: nach Marke filtern ──
  const pgrid = $('#pgrid');
  if (pgrid) {
    const cards = $$('.pcard', pgrid);
    $$('.chip').forEach((c) => c.addEventListener('click', () => {
      $$('.chip').forEach((x) => x.classList.toggle('is-on', x === c));
      cards.forEach((k) => { k.hidden = c.dataset.filter !== 'all' && k.dataset.make !== c.dataset.filter; });
    }));
  }

  // ── Großansicht: alle Fotos der Seite, in Reihenfolge ──
  const lb = $('#lightbox');
  const shots = $$('.shot');
  if (lb && shots.length) {
    const lbImg = $('#lbImg'), lbCap = $('#lbCap');
    let at = 0;
    const open = (i) => {
      at = (i + shots.length) % shots.length;
      const s = shots[at];
      lbImg.src = s.dataset.full; lbImg.alt = $('img', s).alt;
      lbCap.textContent = `${s.dataset.cap || ''} · ${at + 1} / ${shots.length}`;
      if (!lb.open) lb.showModal();
      // Nachbarbild vorladen, damit das Blättern nicht stockt
      const next = shots[(at + 1) % shots.length]; if (next) { const im = new Image(); im.src = next.dataset.full; }
    };
    document.addEventListener('click', (e) => { const b = e.target.closest('.shot'); if (b) open(shots.indexOf(b)); });
    $('#lbClose').addEventListener('click', () => lb.close());
    $('#lbPrev').addEventListener('click', () => open(at - 1));
    $('#lbNext').addEventListener('click', () => open(at + 1));
    lb.addEventListener('click', (e) => e.target === lb && lb.close());
    lb.addEventListener('close', () => shots[at] && shots[at].focus({ preventScroll: true }));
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
    [$('.hero-cta'), ...document.querySelectorAll('.engine'), $('#contact'), $('.footer')].forEach((el) => el && fo.observe(el));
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
