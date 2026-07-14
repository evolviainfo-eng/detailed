/* DETAILED. — main.js
   Lenis smooth scroll + GSAP ScrollTrigger (numeral drift only) +
   IntersectionObserver reveals with fail-to-visible safety. */
(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- nav scrolled state ---------- */
  var nav = document.getElementById('nav');
  var onScrollNav = function () {
    nav.classList.toggle('is-scrolled', window.scrollY > 24);
  };
  window.addEventListener('scroll', onScrollNav, { passive: true });
  onScrollNav();

  /* ---------- mobile call bar ---------- */
  var callbar = document.getElementById('callbar');
  var visit = document.getElementById('vizitas');
  var onScrollBar = function () {
    if (!callbar) return;
    var pastHero = window.scrollY > window.innerHeight * 0.85;
    var nearVisit = false;
    if (visit) {
      var r = visit.getBoundingClientRect();
      nearVisit = r.top < window.innerHeight * 0.75;
    }
    callbar.classList.toggle('is-visible', pastHero && !nearVisit);
  };
  window.addEventListener('scroll', onScrollBar, { passive: true });

  /* ---------- reveals (IO) ---------- */
  var revealables = document.querySelectorAll('[data-reveal], [data-plaque], [data-frame], [data-snap], .exhibit__note');
  var revealAll = function () {
    revealables.forEach(function (el) { el.classList.add('is-in'); });
  };
  /* fail-to-visible: reveal anything currently in (or above) the viewport */
  var revealInView = function () {
    revealables.forEach(function (el) {
      if (el.classList.contains('is-in')) return;
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight + 80) el.classList.add('is-in');
    });
  };

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0, rootMargin: '0px 0px -6% 0px' });
    revealables.forEach(function (el) { io.observe(el); });
  } else {
    revealAll();
  }

  /* Safety net so content can NEVER stay hidden if the observer lags,
     the tab is backgrounded, or the user scrolls faster than IO fires. */
  var ticking = false;
  var onScrollReveal = function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { revealInView(); ticking = false; });
  };
  window.addEventListener('scroll', onScrollReveal, { passive: true });
  window.addEventListener('load', revealInView);
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) revealInView();
  });
  revealInView();
  /* ultimate fallback: reveal everything after a moment, no matter what */
  setTimeout(revealAll, 2600);

  /* ---------- menu hover preview ---------- */
  var previewImg = document.getElementById('menuPreviewImg');
  if (previewImg) {
    document.querySelectorAll('.menu__row').forEach(function (row) {
      row.addEventListener('mouseenter', function () {
        var src = row.getAttribute('data-thumb');
        if (!src || previewImg.getAttribute('src') === src) return;
        previewImg.style.opacity = '0';
        setTimeout(function () {
          previewImg.src = src;
          previewImg.onload = function () { previewImg.style.opacity = '1'; };
        }, 180);
      });
    });
  }

  /* ---------- form → mailto ---------- */
  var form = document.getElementById('visitForm');
  if (form) {
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var name = form.name.value.trim();
      var tel = form.tel.value.trim();
      var msg = form.msg.value.trim();
      var ok = true;
      [form.name, form.tel].forEach(function (f) {
        f.classList.toggle('is-error', !f.value.trim());
        if (!f.value.trim()) ok = false;
      });
      if (!ok) return;
      var subject = encodeURIComponent('Registracija vizitui — ' + name);
      var body = encodeURIComponent(
        'Vardas: ' + name + '\nTelefonas: ' + tel + (msg ? '\n\n' + msg : '')
      );
      window.location.href = 'mailto:detailed.automobiliu.estetika@gmail.com?subject=' + subject + '&body=' + body;
      var okEl = document.getElementById('formOk');
      if (okEl) okEl.hidden = false;
    });
  }

  /* ---------- Lenis + GSAP (desktop, motion allowed) ---------- */
  var fine = window.matchMedia('(pointer: fine)').matches;
  if (reduced || !window.gsap || !window.ScrollTrigger) return;

  gsap.registerPlugin(ScrollTrigger);

  var lenis = null;
  if (window.Lenis && fine) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true, smoothTouch: false });
    window.__lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }

  /* smooth in-page anchors with nav offset */
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (ev) {
      var id = a.getAttribute('href');
      if (id.length < 2) return;
      var target = document.querySelector(id);
      if (!target) return;
      ev.preventDefault();
      if (lenis) lenis.scrollTo(target, { offset: -70 });
      else target.scrollIntoView({ behavior: 'smooth' });
    });
  });

  /* exhibit numerals — slow scrubbed drift (subtle depth) */
  document.querySelectorAll('[data-numeral]').forEach(function (el) {
    gsap.fromTo(el, { y: 60 }, {
      y: -60, ease: 'none', force3D: false,
      scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: 1.2 }
    });
  });

  /* hero plate — gentle parallax */
  var plate = document.querySelector('.hero__plate .frame img');
  if (plate) {
    gsap.fromTo(plate, { y: 0 }, {
      y: -26, ease: 'none', force3D: false,
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 }
    });
  }
})();
