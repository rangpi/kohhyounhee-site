/* ==========================================================================
   고현희 KOH HYOUN HEE — 포트폴리오 스크립트
   외부 라이브러리 없이 동작합니다.
   ========================================================================== */
(function () {
  'use strict';

  var doc = document;

  /* ---------- 헤더 스크롤 상태 ---------- */
  var header = doc.querySelector('.site-header');
  function onScroll() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 8);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- 모바일 내비게이션 ---------- */
  var navToggle = doc.querySelector('.nav-toggle');
  var siteNav = doc.getElementById('siteNav');
  function closeNav() {
    if (!siteNav || !navToggle) return;
    siteNav.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
  }
  if (navToggle && siteNav) {
    navToggle.addEventListener('click', function () {
      var open = siteNav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    siteNav.addEventListener('click', function (e) {
      if (e.target.closest('a')) closeNav();
    });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && siteNav.classList.contains('is-open')) {
        closeNav();
        navToggle.focus();
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 860) closeNav();
    });
  }

  /* ---------- 스크롤 등장 효과 ---------- */
  var revealEls = Array.prototype.slice.call(doc.querySelectorAll('.reveal'));
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- 작품 필터 (메인 #works 갤러리만 대상, #urban 제외) ---------- */
  var filterBtns = Array.prototype.slice.call(doc.querySelectorAll('.filter'));
  var workEls = Array.prototype.slice.call(doc.querySelectorAll('#works .work'));
  var countEl = doc.getElementById('workCount');

  function applyFilter(key) {
    var shown = 0;
    workEls.forEach(function (el) {
      var ok = key === 'all' || el.getAttribute('data-cat') === key;
      if (ok) {
        el.removeAttribute('hidden');
        shown++;
      } else {
        el.setAttribute('hidden', '');
      }
    });
    if (countEl) countEl.textContent = String(shown);
  }

  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      filterBtns.forEach(function (b) {
        var active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      applyFilter(btn.getAttribute('data-filter') || 'all');
    });
  });

  /* ---------- 라이트박스 ---------- */
  var lightbox = doc.getElementById('lightbox');
  if (!lightbox) return;

  var lbImg = doc.getElementById('lbImage');
  var lbTitle = doc.getElementById('lbTitle');
  var lbMeta = doc.getElementById('lbMeta');
  var lbDesc = doc.getElementById('lbDesc');
  var lbCount = doc.getElementById('lbCount');
  var lbClose = lightbox.querySelector('.lb-close');
  var lbPrev = lightbox.querySelector('.lb-prev');
  var lbNext = lightbox.querySelector('.lb-next');
  var lbStage = lightbox.querySelector('.lb-stage');

  var gallery = [];
  var index = 0;
  var lastFocus = null;
  var closeTimer = null;

  function collect(group) {
    var all = Array.prototype.slice.call(
      doc.querySelectorAll('[data-lightbox][data-group="' + group + '"]')
    );
    return all.filter(function (el) {
      return !el.hasAttribute('hidden') && el.offsetParent !== null;
    });
  }

  function render() {
    var el = gallery[index];
    if (!el) return;
    var full = el.getAttribute('data-full');
    var title = el.getAttribute('data-title') || '';
    var meta = el.getAttribute('data-meta') || '';
    var desc = el.getAttribute('data-desc') || '';
    var alt = el.getAttribute('data-alt') || (title ? title + ' — 고현희' : '고현희 작품');
    lbImg.src = full;
    lbImg.alt = alt;
    lbTitle.textContent = title;
    lbMeta.textContent = meta;
    if (lbDesc) {
      lbDesc.textContent = desc;
      lbDesc.hidden = !desc;
    }
    lbCount.textContent = (index + 1) + ' / ' + gallery.length;
    lbCount.hidden = gallery.length < 2;
    if (lbPrev) lbPrev.hidden = gallery.length < 2;
    if (lbNext) lbNext.hidden = gallery.length < 2;
    // 다음/이전 이미지를 미리 불러 둔다
    [index - 1, index + 1].forEach(function (i) {
      var n = gallery[(i + gallery.length) % gallery.length];
      if (n && gallery.length > 1) {
        var pre = new Image();
        pre.src = n.getAttribute('data-full');
      }
    });
  }

  function openLightbox(el) {
    var group = el.getAttribute('data-group') || 'works';
    gallery = collect(group);
    index = gallery.indexOf(el);
    if (index < 0) {
      gallery = [el];
      index = 0;
    }
    lastFocus = el;
    if (closeTimer) { clearTimeout(closeTimer); closeTimer = null; }
    if (lbImg) lbImg.hidden = false;
    lightbox.hidden = false;
    render();
    doc.body.classList.add('no-scroll');
    // 다음 프레임에 페이드 인
    window.requestAnimationFrame(function () {
      lightbox.classList.add('is-open');
    });
    if (lbClose) lbClose.focus();
  }

  function closeLightbox() {
    lightbox.classList.remove('is-open');
    doc.body.classList.remove('no-scroll');
    closeTimer = window.setTimeout(function () {
      lightbox.hidden = true;
      lbImg.removeAttribute('src');
      lbImg.hidden = true;
      closeTimer = null;
      if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
    }, 220);
  }

  function step(delta) {
    if (gallery.length < 2) return;
    index = (index + delta + gallery.length) % gallery.length;
    render();
  }

  doc.addEventListener('click', function (e) {
    var trigger = e.target.closest ? e.target.closest('[data-lightbox]') : null;
    if (trigger) {
      e.preventDefault();
      openLightbox(trigger);
    }
  });

  if (lbClose) lbClose.addEventListener('click', closeLightbox);
  if (lbPrev) lbPrev.addEventListener('click', function () { step(-1); });
  if (lbNext) lbNext.addEventListener('click', function () { step(1); });

  lightbox.addEventListener('click', function (e) {
    if (e.target === lightbox || e.target === lbStage || e.target.classList.contains('lb-bar')) {
      closeLightbox();
    }
  });

  doc.addEventListener('keydown', function (e) {
    if (lightbox.hidden) return;
    if (e.key === 'Escape') {
      closeLightbox();
    } else if (e.key === 'ArrowLeft') {
      step(-1);
    } else if (e.key === 'ArrowRight') {
      step(1);
    } else if (e.key === 'Tab') {
      // 간단한 포커스 가두기
      var focusables = [lbClose, lbPrev, lbNext].filter(function (x) {
        return x && !x.hidden;
      });
      if (!focusables.length) return;
      var first = focusables[0];
      var last = focusables[focusables.length - 1];
      if (e.shiftKey && doc.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && doc.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  // 터치 스와이프
  var touchX = 0;
  var touchY = 0;
  lightbox.addEventListener('touchstart', function (e) {
    var t = e.changedTouches[0];
    touchX = t.clientX;
    touchY = t.clientY;
  }, { passive: true });
  lightbox.addEventListener('touchend', function (e) {
    var t = e.changedTouches[0];
    var dx = t.clientX - touchX;
    var dy = t.clientY - touchY;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
      step(dx < 0 ? 1 : -1);
    }
  }, { passive: true });
})();
